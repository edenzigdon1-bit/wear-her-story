/* ---------- the clothes on the rail, as cloth ----------
   Every look is a soft mesh hanging from its hook. The hanger swings first, the waist follows, the hem comes last;
   fast scrolling smears it, the cursor pushes into the fabric, lights its folds and throws a shadow behind it.
   Without WebGL2 the plain pictures stay on the rail. */
const RAIL=(()=>{
  const c=document.createElement('canvas'); c.id='cloth'; const g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true}); if(!g) return null;
  const NX=10,NY=30, MX=.24, MY=.04;
  const VS=`#version 300 es
  in vec2 p; uniform vec2 C,S,R,M,D,O; uniform vec3 A; uniform float T,F,B,H; uniform vec2 G; out vec2 uv; out vec2 q;
  float r(float d){ d=max(d,0.); return d*d/(d+.22); }
  void main(){ uv=vec2(mix(-${MX}-B,1.+${MX}+B,p.x),mix(-${MY},1.+${MY},p.y));
    float v=max(uv.y,0.), x=(uv.x-.5)*S.x, h=S.y;
    float gd=v-G.y; x*=1.-G.x*(gd<0.?exp(-gd*gd/.006):exp(-gd*gd/.016));              // the fabric gathered in a band
    float bend=A.x*v+(A.y-A.x)*r(v-.10)+(A.z-A.y)*r(v-.46);
    float tilt=mix(A.x,A.y*.55,smoothstep(.1,.7,v));
    vec2 P=vec2(x+bend*h, uv.y*h-x*tilt);
    float low=v*v;
    P.x+=(sin(v*8.-T*7.+uv.x*2.5)*F)*low*S.x*.10; P.y-=abs(bend)*h*.10*v;
    q=(uv-M)*S/h;                                           // from the cursor, in garment heights
    float n=exp(-dot(q,q)/.022)*H*smoothstep(.05,.2,v);
    P+=D*n*(.45+.55*v);
    P+=O; P+=C; gl_Position=vec4(P.x/R.x*2.-1.,1.-P.y/R.y*2.,0.,1.); }`;
  const FS=`#version 300 es
  precision highp float; in vec2 uv; in vec2 q; uniform sampler2D t; uniform vec2 S; uniform float B,H,L,Z,K,W; uniform vec4 J; uniform vec2 G; out vec4 o;
  vec4 at(vec2 u,float l){ vec2 e=step(vec2(0.),u)*step(u,vec2(1.)); return (l<0.?texture(t,u):textureLod(t,u,l))*e.x*e.y; }
  vec2 lum(vec2 u){ vec4 k=textureLod(t,u,1.2); return vec2(dot(k.rgb,vec3(.33))/max(k.a,.05),k.a); }
  void main(){
    // the far side of the hook passes behind the rod: J = rod top and bottom on the screen, where the hook ends, where its stem is
    if(uv.y<J.z&&uv.x<J.w&&gl_FragCoord.y<J.x&&gl_FragCoord.y>J.y) discard;
    if(W>0.){ float a=0.; for(int i=-2;i<=2;i++) for(int j=-1;j<=1;j++) a+=at(uv+vec2(float(i)*(.035+B*.5),float(j)*.012),3.2).a; o=vec4(vec3(.09,.05,.13),1.)*(a/15.*W*K); return; }
    vec4 c=vec4(0.);
    if(B<.004) c=at(uv,-1.); else { float w=0.; for(int i=-7;i<=7;i++){ float f=float(i)/7., k=1.-.55*f*f; c+=at(uv+vec2(f*B,0.),1.+B*4.)*k; w+=k; } c/=w; }
    float y=dot(c.rgb,vec3(.3,.59,.11)); c.rgb=mix(vec3(y),c.rgb,Z)*L;
    if(H>.002&&c.a>.01){
      float d=dot(q,q), near=exp(-d/.012), wide=exp(-d/.075);
      vec2 s=q-vec2(.022,.04); float sh=exp(-dot(s,s)/.016);          // the soft shadow under the cursor
      vec2 e=vec2(2.5)/vec2(textureSize(t,0)); vec2 a1=lum(uv+vec2(e.x,0.)),a2=lum(uv-vec2(e.x,0.)),a3=lum(uv+vec2(0.,e.y)),a4=lum(uv-vec2(0.,e.y)); vec2 gr=vec2(a1.x-a2.x,a3.x-a4.x)*smoothstep(.93,1.,min(min(a1.y,a2.y),min(a3.y,a4.y)));   // only inside the fabric, never a bright edge
     
      vec2 dir=q/(length(q)+.02);
      float fold=clamp(dot(gr,-dir)*2.6,-.38,.38)*wide;                // folds catch light from where the cursor is
      float dent=dot(q,vec2(.62,.78))/.11*near;                        // the fabric gives way
      c.rgb*=1.+H*(fold*.55-dent*.09+wide*.06); c.rgb*=1.-H*sh*.07; c.rgb=min(c.rgb,vec3(c.a)); }
    if(G.x>.01){ float gd=uv.y-G.y; c.rgb*=1.-G.x*.42*exp(-gd*gd/.007)*(.5+.5*sin(uv.x*70.+sin(uv.y*30.)*.6)); }
    o=c*K; }`;
  const sh=(ty,s)=>{ const x=g.createShader(ty); g.shaderSource(x,s); g.compileShader(x); if(!g.getShaderParameter(x,g.COMPILE_STATUS)) console.warn(g.getShaderInfoLog(x)); return x; };
  const pr=g.createProgram(); g.attachShader(pr,sh(g.VERTEX_SHADER,VS)); g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS)); g.bindAttribLocation(pr,0,'p'); g.linkProgram(pr); if(!g.getProgramParameter(pr,g.LINK_STATUS)) return null; g.useProgram(pr);
  const U={}; ['C','S','R','M','D','O','A','T','F','B','H','L','Z','K','W','J','G'].forEach(k=>U[k]=g.getUniformLocation(pr,k));
  const v=[],ix=[]; for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++) v.push(i/NX,j/NY);
  for(let j=0;j<NY;j++) for(let i=0;i<NX;i++){ const a=j*(NX+1)+i,b=a+NX+1; ix.push(a,b,a+1,a+1,b,b+1); }
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),g.STATIC_DRAW);
  g.enable(g.BLEND); g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  stage.appendChild(c);
  let live=true; c.addEventListener('webglcontextlost',()=>{ live=false; c.remove(); slots.forEach(d=>d.classList.remove('gl')); });

  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fabric=L=>{ const s=L[2].slice(0,2).map(x=>x[2]).join(' '); return /leather|suede/.test(s)?'leather':/denim|jeans|overalls|corduroy/.test(s)?'denim':/satin|slip|silk|velvet|lace/.test(s)?'silk':/knit|sweater|cardigan|turtleneck|wool/.test(s)?'knit':'cotton'; };
  const mk=(d,i,o)=>Object.assign({d,i,im:d.querySelector('img'),tex:null,a:[0,0,0],w:[0,0,0],lag:0,lw:0,h:0,mx:.5,my:.4,dx:0,dy:0,k:.88+((i*37)%25)/100,al:1,flex:1,soft:1,flutter:1,lazy:0},o);
  const N=slots.map((d,i)=>{ const L=SLOTS[i].look; return mk(d,i,{mat:fabric(L),hv:62/(1-HG[L[0]]),hg:HG[L[0]]}); }); things.forEach(d=>N.push(mk(d,N.length,{mat:d._t.k==='veil'?'silk':d._t.k==='sweater'||d._t.k==='body'?'knit':'cotton',hg:{sweater:.089,body:.143}[d._t.k]||0,...d._t.o})));
  /* every hanger gets the same wire hook, drawn to the size of the rod: it goes up in front of it, over the top, and down behind it */
  const WIRE=.36, NECK=.02;
  function hooked(n){ const im=n.im, w=im.naturalWidth, h=im.naturalHeight, c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0);
    const hg=Math.round(n.hg*h), u=h/(n.d._h||n.hv), d=x.getImageData(0,Math.max(0,hg-3),w,2).data; let m=0,k=0; for(let i=0;i<w*2;i++){ const a=d[i*4+3]; m+=(i%w)*a; k+=a; } const X=k>200?m/k:w/2; n.stem=X/w;
    x.clearRect(0,0,w,hg-1);
    const r=1.02*u, cy=WIRE*u/2+r, e=hg+NECK*h*.25; x.save(); x.globalCompositeOperation='destination-over'; x.lineCap='round'; x.lineJoin='round';
    const line=()=>{ x.beginPath(); x.moveTo(X-r,cy+r*.12); x.lineTo(X-r,cy); x.arc(X,cy,r,Math.PI,Math.PI*2.12); x.bezierCurveTo(X+r*.72,cy+r*1.0,X,cy+r*.95,X,Math.max(cy+r*1.7,hg-u*.25)); x.lineTo(X,e); };
    [[.13,'#f4f2ee',-.05],[.25,'#a9a7a6',0],[WIRE,'#39373b',0]].forEach(([t,col,o])=>{ x.save(); x.translate(o*u,o*u); line(); x.lineWidth=t*u; x.strokeStyle=col; x.stroke(); x.restore(); }); x.restore(); return c; }
  function load(n){ const t=g.createTexture(), pic=n.hg?hooked(n):n.im; g.bindTexture(g.TEXTURE_2D,t); g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,pic); g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR); [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T].forEach(w=>g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE)); n.tex=t; n.d.classList.add('gl'); }

  /* the mouse */
  let px=-1,py=-1,vx=0,vy=0,on=-1,over=false;
  addEventListener('pointermove',e=>{ if(e.pointerType==='touch') return; if(px>=0){ vx+=e.clientX-px; vy+=e.clientY-py; } px=e.clientX; py=e.clientY; over=!!e.target.closest&&!!e.target.closest('.slot,.hang'); },{passive:true});
  document.addEventListener('pointerleave',()=>{ over=false; });

  const gather={i:-1,t:0,v:.4};
  let lx=null,sp=0,blur=0,dead=true,quiet=true;
  function draw(x,dt,now,up){
    if(!live) return false; dt=clamp(dt,.001,.04);
    if(lx===null) lx=x; let s=(x-lx)/VH/dt; lx=x; if(Math.abs(s)>14) s=0;              // a jump is not a swing
    sp+=(s-sp)*Math.min(1,dt*14); const a=Math.abs(sp);
    const seen=up>.01&&wearing===null;
    if(seen||!quiet){ SFX.rail(seen?a:0); quiet=!seen; }
    if(up<.005){ if(!dead){ g.clear(g.COLOR_BUFFER_BIT); dead=true; } return true; }
    const dpr=Math.min(devicePixelRatio||1,1.75), W=Math.round(VW*dpr), H=Math.round(VH*dpr); if(c.width!==W||c.height!==H){ c.width=W; c.height=H; } dead=false;
    g.viewport(0,0,W,H); g.clearColor(0,0,0,0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(U.R,VW,VH); g.uniform1f(U.T,now/1000);
    blur+=((calm?0:clamp((a-.4)*.045,0,.11))-blur)*Math.min(1,dt*12);
    const cx=x+VW/2, SW=slots[0].offsetWidth, my=py-(1-up)*VH; let hit=-1, best=1e9, m=-1;
    // steps of 1/120 keep the springs steady on a slow computer
    const st=Math.max(1,Math.ceil(dt*120)), h=dt/st, near=[]; let up1=0;
    N.forEach(n=>{ n.on=false; const dd=(n.d._c-cx)/SW, ad=Math.abs(dd); if(ad<best){ best=ad; m=n.i; } if(ad>3.4){ n.a=[0,0,0]; n.w=[0,0,0]; n.lag=0; n.h=0; return; }
      if(!n.tex){ if(n.im.complete&&n.im.naturalWidth&&up1++<1) load(n); if(!n.tex) return; }
      near.push(n); n.dd=dd; n.on=true;
      const drag=clamp(sp*.042,-.17,.17)*n.k, tl=clamp(-sp*.02,-.045,.045)*dd;
      if(!calm) for(let j=0;j<st;j++){ const w=n.w,q=n.a;
        const S=n.soft, R=n.ring?.32:Math.sqrt(S); w[0]+=(62*S*(drag*.55-q[0])-4.6*R*w[0])*h; q[0]+=w[0]*h;
        w[1]+=(46*S*(q[0]+drag*.75-q[1])-4.2*R*w[1])*h; q[1]+=w[1]*h;
        w[2]+=(34*S*(q[1]+drag*.7-q[2])-3.9*R*w[2])*h; q[2]+=w[2]*h;
        n.lw+=(70*(tl-n.lag)-11*n.lw)*h; n.lag+=n.lw*h; }
      for(let j=0;j<3;j++) n.a[j]=clamp(n.a[j],-.42,.42);
      const still=n.at!==undefined, k=still?1:Math.max(0,1-ad); n.lit=k; n.s=still?1:.84+.2*k; n.ih=(n.d._h||n.hv)/100*VH*n.s; n.iw=n.ih*n.im.naturalWidth/n.im.naturalHeight;
      n.X=n.d._c-x+n.lag*VH; n.Y=VH*(.20-(n.hg?WIRE*n.s:n.i>=slots.length&&!n.ring&&n.d._t.k!=='tag'?.4:.12)/100);      // the hook, the strap or the string lies on top of the rod
      const u=(px-n.X-n.a[1]*(my-n.Y)*.8)/n.iw+.5, v=(my-n.Y)/n.ih; n.u=u; n.v=v;
      if(over&&seen&&u>-.04&&u<1.04&&v>.03&&v<1.01) hit=n.i; });
    const ms=Math.hypot(vx,vy)/VH/dt;
    near.forEach(n=>{ const o=n.i===hit; n.h+=((o?1:0)-n.h)*Math.min(1,dt*(o?9:4)); 
      if(o){ if(on!==n.i){ n.mx=n.u; n.my=n.v; } n.mx+=(n.u-n.mx)*Math.min(1,dt*16); n.my+=(n.v-n.my)*Math.min(1,dt*16);
        if(!calm){ const f=clamp(vx/VH/dt,-3,3); n.w[0]+=f*.030*dt*60*.16*(.4+n.v); n.w[1]+=f*.07*dt*60*.16*n.v; n.w[2]+=f*.12*dt*60*.16*Math.max(0,n.v-.3); } 
        n.dx+=vx*.5; n.dy+=vy*.35; }
      const r=Math.exp(-dt*7), mxd=n.ih*.045; n.dx=clamp(n.dx*r,-mxd,mxd); n.dy=clamp(n.dy*r,-mxd,mxd);
      n.al+=((n.d.classList.contains('taken')?0:1)-n.al)*Math.min(1,dt*7); });
    SFX.cloth(hit>=0?N[hit].mat:'cotton',hit>=0?ms*.5:0); on=hit; vx=vy=0;
    // far ones first, the look in the middle on top
    near.sort((p,q)=>Math.abs(q.dd)-Math.abs(p.dd)).forEach(n=>{
      const kx=over?clamp((n.X-px)/VW,-.5,.5):0, idle=calm?0:Math.sin(now/1700+n.i*1.9)*.0035, fl=calm?0:clamp(a*.09+Math.abs(n.w[2])*.10,0,.35)*n.flutter+(n.flutter>1&&!calm?.12:0), A0=n.a[0], A1=A0+(n.a[1]-A0)*n.flex, A2=A1+(n.a[2]-n.a[1])*n.flex;
      g.bindTexture(g.TEXTURE_2D,n.tex); g.uniform2f(U.C,n.X,n.Y); g.uniform2f(U.S,n.iw,n.ih); g.uniform2f(U.M,n.mx,n.my); g.uniform2f(U.D,n.dx,n.dy); g.uniform3f(U.A,A0+idle*.5,A1+idle*(.5+.5*n.flex),A2+idle*(.5+1.1*n.flex));
      const ry=c.height; g.uniform4f(U.J,ry-VH*.2*dpr+.5,ry-VH*.213*dpr-.5,n.hg||0,(n.stem||0)-.004);
      { const t=n.i===gather.i?gather.t:0; n.gw=(n.gw||0)+(210*(t-(n.gx||0))-15*(n.gw||0))*Math.min(dt,.03); n.gx=(n.gx||0)+n.gw*Math.min(dt,.03); if(n.i===gather.i) n.gy=gather.v; g.uniform2f(U.G,clamp(n.gx,0,.8),n.gy||.4); }
      g.uniform1f(U.F,fl); g.uniform1f(U.B,blur); g.uniform1f(U.H,n.h); g.uniform1f(U.K,n.al); g.uniform1f(U.L,.58+.42*n.lit); g.uniform1f(U.Z,.75+.25*n.lit);
      // its shadow on the wall leans away from the cursor
      g.uniform1f(U.W,(.16+.11*n.lit+.02*n.h)); g.uniform2f(U.O,VH*(.012+kx*.09),VH*(.016+.012*n.h)); g.drawElements(g.TRIANGLES,ix.length,g.UNSIGNED_SHORT,0);
      g.uniform1f(U.W,0); g.uniform2f(U.O,0,0); g.drawElements(g.TRIANGLES,ix.length,g.UNSIGNED_SHORT,0); });
    return true;
  }
  return {draw, get hit(){ return on; }, N, gather, canvas:c};
})();
