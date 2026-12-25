/* ---------- the fitting room: a look is cut into body, sleeves and bag, and each piece is
   stretched over the visitor's own shoulders, elbows, wrists, hips and ankles ---------- */
const Fit=(()=>{
  const cv=document.createElement('canvas'), gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true});
  let W=1,H=1,cut=null,parts=[],key=null,prog,loc,uR,uT,buf,idx;
  if(gl){
    const sh=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); return o; };
    prog=gl.createProgram();
    gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec4 p;varying vec2 uv;uniform vec2 r;void main(){gl_Position=vec4(p.x/r.x*2.-1.,1.-p.y/r.y*2.,0.,1.);uv=p.zw;}'));
    gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 uv;uniform sampler2D t;uniform vec3 tint;void main(){vec4 c=texture2D(t,uv);gl_FragColor=vec4(c.rgb*tint,c.a);}'));
    gl.linkProgram(prog); gl.useProgram(prog); loc=gl.getAttribLocation(prog,'p'); uR=gl.getUniformLocation(prog,'r'); uT=gl.getUniformLocation(prog,'tint');
    buf=gl.createBuffer(); idx=gl.createBuffer(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  }
  const image=src=>new Promise(ok=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>ok(null); i.src=src; });
  const grid=(box,nx,ny,flip)=>{ const v=[],q=[]; for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++) v.push([(box[0]+box[2]*i/nx)*(flip?-1:1),box[1]+box[3]*j/ny,i/nx,j/ny]);
    for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const a=j*(nx+1)+i,b=a+nx+1; q.push(a,a+1,b,a+1,b+1,b); } return {v,q:new Uint16Array(q),out:new Float32Array(v.length*4)}; };
  async function load(k){
    key=k; const c=CUT[k], f=s=>`assets/fit/${k}${s}.webp?v=${VER}`;
    const [b,s,g]=await Promise.all([image(f('')),c.sl?image(f('-s')):null,c.bag?image(f('-b')):null]);
    if(key!==k||!gl) return false;
    parts.forEach(p=>gl.deleteTexture(p.tex));
    const mk=(im,kind,box,nx,ny,flip)=>{ const tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
      [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(w=>gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE)); [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(w=>gl.texParameteri(gl.TEXTURE_2D,w,gl.LINEAR));
      return {kind,tex,side:flip?1:-1,...grid(box,nx,ny,flip)}; };
    alpha={body:small(b),arm:small(s),bag:small(g)}; parts=[]; if(b) parts.push(mk(b,'body',c.b,14,44)); if(s){ parts.push(mk(s,'arm',c.sl,8,30)); parts.push(mk(s,'arm',c.sl,8,30,true)); }
    if(g) parts.push(mk(g,c.held?'held':'bag',c.bag,4,14)); cut=c; return !!b;
  }
  const V=(x,y)=>({x,y}), add=(a,b,k=1)=>V(a.x+b.x*k,a.y+b.y*k), sub=(a,b)=>V(a.x-b.x,a.y-b.y), len=a=>Math.hypot(a.x,a.y), mix=(a,b,k)=>V(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k);
  const unit=a=>{ const l=len(a)||1; return V(a.x/l,a.y/l); }, dot=(a,b)=>a.x*b.x+a.y*b.y, ease=(a,b,x)=>{ x=clamp((x-a)/(b-a),0,1); return x*x*(3-2*x); };
  // standing alone in the glass, before anybody is in front of it
  const rest=(gx,gy)=>V(W/2+gx*H*.92,H*.04+gy*H*.92);
  /* J: points in window pixels. a/b = the shoulders left and right on screen, then elbow, wrist, hip, knee, ankle; chin; legs = are they really seen */
  function body(J){
    const c=cut, Hb=1-c.sy, hipY=c.sy+.36*Hb, N=mix(J.sa,J.sb,.5), sw=len(sub(J.sb,J.sa));
    const hipM=J.hips>.5?mix(J.ha,J.hb,.5):null, r0=unit(sub(J.sb,J.sa));
    let ax=V(-r0.y,r0.x); if(ax.y<0) ax=V(-ax.x,-ax.y);
    let t=sw*1.42; if(hipM){ const d=sub(hipM,N), k=ease(.5,.8,J.hips); ax=unit(mix(ax,unit(d),k)); t=t+(clamp(len(d),sw*1.05,sw*2.6)-t)*k; }
    const kx=Math.max(sw*1.2/(2*c.hs),t/(.36*Hb)*.62), lift=sw*.1, P0=add(N,ax,-lift), ky=clamp((t+lift)/(hipY-c.sy),kx*.82,kx*1.3);
    const side=V(ax.y,-ax.x), r=side.x<0?V(-side.x,-side.y):side;
    let kn=kx; if(J.chin){ const room=dot(sub(P0,J.chin),ax); kn=clamp(room*.96/c.sy,kx*.4,kx); }
    const hipP=add(P0,ax,(hipY-c.sy)*ky), dn=unit(mix(ax,V(0,1),.5));
    let K=null,A=null,sp=0; if(J.legs>.5){ K=mix(J.ka,J.kb,.5); A=mix(J.aa,J.ab,.5); sp=clamp((J.ab.x-J.aa.x)/2,0,sw*.75); }
    const map=(gx,gy)=>{
      const v=gy-c.sy, tilt=ease(.06,-.02,v), rr=unit(mix(r,r0,tilt*.9));
      if(v<=0) return add(add(P0,ax,v*kn),rr,gx*kx);
      const wide=1+.1*ease(.03,.13,v);   // a little ease around the ribs, as real clothes have
      if(gy<=hipY) return add(add(P0,ax,v*ky),rr,gx*kx*wide);
      const q=gy-hipY;
      if(!K) return add(add(hipP,dn,q*ky),r,gx*kx*wide);
      const l1=.30*Hb,l2=.285*Hb, p=q<l1?mix(hipP,K,q/l1):add(mix(K,A,Math.min(1,(q-l1)/l2)),V(0,1),Math.max(0,q-l1-l2)*kx);
      const f=c.ft?(c.ft[1]-c.ft[0])/2:.045, open=(sp-f*kx)*ease(0,l1+l2,q)*clamp(gx/.03,-1,1);
      return add(p,V(1,0),gx*kx*wide+open);
    };
    return {map,kx,ax,r};
  }
  /* a short sleeve is a patch with four corners: shoulder tip and armpit stay sewn to the shirt, the two corners of the cuff go with the arm */
  function sleeve(B,J,s){
    const c=cut, S=s<0?'a':'b', conf=J['c'+S], q=c.q, T0=V((c.hs-.004)*s,c.sy-.012), B0=V(q[0]*s,q[1]), T1=V(q[2]*s,q[3]), B1=V(q[4]*s,q[5]), O=V((c.hs-.03)*s,c.sy+.03), C=mix(T1,B1,.5), k=B.kx*1.08;
    const Oz=B.map(O.x,O.y), u=unit(sub(J['e'+S],Oz)), g=Math.sign((C.x-O.x)*(B1.y-T1.y)-(C.y-O.y)*(B1.x-T1.x)), n=V(-u.y*g,u.x*g), at=add(Oz,u,len(sub(C,O))*k), hw=len(sub(T1,B1))/2*k;
    const t0=B.map(T0.x,T0.y), b0=B.map(B0.x,B0.y), t1=add(at,n,-hw), b1=add(at,n,hw), quad=(a,b,p,q,x,y)=>mix(mix(a,p,x),mix(b,q,x),y);
    // where every point sits inside the patch, worked out once for a garment
    const off=(p,a,b)=>{ const e=unit(sub(b,a)); return ((p.x-a.x)*e.y-(p.y-a.y)*e.x)*g; };
    const loose=(gx,gy)=>{ const p=V(gx,gy), l=off(p,T0,B0), r=-off(p,T1,B1), t=-off(p,T0,T1), d=off(p,B0,B1), x=clamp(l/Math.max(l+r,.02),-.2,1.15), y=clamp(t/Math.max(t+d,.02),-.5,1.12); return [x,y<0?y*.8:y]; };
    const exact=(gx,gy)=>{ let x=.5,y=.5; for(let i=0;i<14;i++){ const e=sub(V(gx,gy),quad(T0,B0,T1,B1,x,y)), dx=mix(sub(T1,T0),sub(B1,B0),y), dy=mix(sub(B0,T0),sub(B1,T1),x), D=dx.x*dy.y-dx.y*dy.x; if(Math.abs(D)<1e-7) break; x=clamp(x+(e.x*dy.y-e.y*dy.x)/D*.8,-.4,1.25); y=clamp(y+(dx.x*e.y-dx.y*e.x)/D*.8,-.8,1.25); } return [x,y<0?y*.7:y]; };
    const find=c.loose?loose:exact;
    return (gx,gy,v)=>{
      const base=B.map(gx,gy); if(conf<=0) return base; const [x,y]=v.ab||(v.ab=find(gx,gy));
      return mix(base,quad(t0,b0,t1,b1,x,y),ease(-.05,.22,x)*conf);
    };
  }
  function arm(B,J,s){
    if(cut.q) return sleeve(B,J,s);
    const c=cut, S=s<0?'a':'b', conf=J['c'+S], g0=V((c.hs-.03)*s,c.sy+.03), g1=V(Math.abs(c.cx)*s,c.cuff);
    const gd=unit(sub(g1,g0)), gp=V(-gd.y,gd.x), L=c.cuff>.38?len(sub(g1,g0)):.365, se=.53;
    const O=B.map(g0.x,g0.y), E=J['e'+S], Wr=J['w'+S], u=unit(sub(E,O)), w=unit(sub(Wr,E)), lu=len(sub(E,O)), lw=len(sub(Wr,E)), k=B.kx*1.22;
    const pu=V(-u.y,u.x), pw=V(-w.y,w.x);
    return (gx,gy)=>{
      const base=B.map(gx,gy); if(conf<=0) return base;
      const d=sub(V(gx,gy),g0), a=dot(d,gd)/L, o=dot(d,gp)*k;
      const up=add(add(O,u,a/se*lu),pu,o), lo=add(add(E,w,(a-se)/(1-se)*lw),pw,o);
      const q=mix(up,lo,ease(se-.13,se+.13,a)); return mix(base,q,ease(-.04,.13,a)*conf);
    };
  }
  function draw(J,on,tint){
    if(!gl||!cut) return null; gl.viewport(0,0,cv.width,cv.height); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uR,W,H); gl.uniform3f(uT,...tint);
    const B=J?body(J):null, at=(gx,gy)=>B?mix(rest(gx,gy),B.map(gx,gy),on):rest(gx,gy);
    parts.forEach(p=>{
      let f=B&&B.map;
      if(B&&p.kind==='arm') f=arm(B,J,p.side);
      if(B&&p.kind==='held'){ const c=cut, top=V(c.bag[0]+c.bag[2]/2,c.bag[1]+.012), h=J.gb, k=J.cb; f=(gx,gy)=>mix(B.map(gx,gy),add(h,V(gx-top.x,gy-top.y),B.kx),k); }
      p.v.forEach((v,i)=>{ const r=rest(v[0],v[1]), q=f&&on>0?mix(r,f(v[0],v[1],v),on):r; p.out[i*4]=q.x; p.out[i*4+1]=q.y; p.out[i*4+2]=v[2]; p.out[i*4+3]=v[3]; });
      gl.bindTexture(gl.TEXTURE_2D,p.tex); gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.bufferData(gl.ARRAY_BUFFER,p.out,gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,p.q,gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES,p.q.length,gl.UNSIGNED_SHORT,0);
    });
    return at;
  }
  /* which piece is under this point of the glass, and where on the garment: used when a visitor touches what she wears */
  let kept=null; const keep=()=>{ kept=parts.map(p=>({kind:p.kind,v:p.v,q:p.q,out:p.out.slice()})); };
  function hit(x,y,old){ const L=old&&kept||parts;
    for(let n=L.length-1;n>=0;n--){ const p=L[n], o=p.out, q=p.q;
      for(let i=0;i<q.length;i+=3){ const a=q[i]*4,b=q[i+1]*4,c=q[i+2]*4, d=(o[b]-o[a])*(o[c+1]-o[a+1])-(o[c]-o[a])*(o[b+1]-o[a+1]); if(Math.abs(d)<1e-6) continue;
        const u=((x-o[a])*(o[c+1]-o[a+1])-(o[c]-o[a])*(y-o[a+1]))/d, v=((o[b]-o[a])*(y-o[a+1])-(x-o[a])*(o[b+1]-o[a+1]))/d; if(u<0||v<0||u+v>1) continue;
        const A=p.v[q[i]],B=p.v[q[i+1]],C=p.v[q[i+2]], tx=A[2]+(B[2]-A[2])*u+(C[2]-A[2])*v, ty=A[3]+(B[3]-A[3])*u+(C[3]-A[3])*v;
        if(!solid(p.kind,tx,ty)) break; return {kind:p.kind,gy:A[1]+(B[1]-A[1])*u+(C[1]-A[1])*v}; } }
    return null; }
  let alpha={}; const solid=(k,u,v)=>{ const m=alpha[k==='held'?'bag':k]; return !m||m.d[(Math.min(m.h-1,v*m.h|0)*m.w+Math.min(m.w-1,u*m.w|0))*4+3]>60; };
  const small=im=>{ if(!im) return null; const s=Math.min(1,200/im.width), c=Object.assign(document.createElement('canvas'),{width:Math.round(im.width*s),height:Math.round(im.height*s)}), x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0,c.width,c.height); return {w:c.width,h:c.height,d:x.getImageData(0,0,c.width,c.height).data}; };
  return {cv,load,draw,hit,keep,size(w,h,d){ W=w; H=h; const x=Math.round(w*d),y=Math.round(h*d); if(cv.width!==x||cv.height!==y){ cv.width=x; cv.height=y; } }};
})();
