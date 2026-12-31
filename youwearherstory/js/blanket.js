/* ---------- the blanket ----------
   A real cloth: 27 x 31 points tied to each other. It slides off the rod, falls, catches on the letters of the title,
   folds over them and settles; then the same fall runs backwards and it is on the rod again. */
const BLANKET=(()=>{
  const NX=26,NY=30,N=(NX+1)*(NY+1), id=(i,j)=>j*(NX+1)+i;
  function start(im,o){                                                  // o: box of the blanket and of the letters, everything in vh on the poster
    const c=document.createElement('canvas'), V=innerHeight/100, D=Math.min(devicePixelRatio||1,2), X0=o.x-14, Y0=12, CW=o.w+36, CH=88;
    c.className='blk'; c.style.cssText=`left:${X0}vh;top:${Y0}vh;width:${CW}vh;height:${CH}vh`; c.width=CW*V*D; c.height=CH*V*D;
    const g=c.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true}); if(!g) return null;
    const sh=(t,s)=>{ const x=g.createShader(t); g.shaderSource(x,s); g.compileShader(x); return x; }, pr=g.createProgram();
    g.attachShader(pr,sh(g.VERTEX_SHADER,`attribute vec3 p,n; attribute vec2 u; uniform vec4 R; varying vec2 v; varying vec3 m; varying float z; void main(){ v=u; m=n; z=p.z; vec2 q=(p.xy-R.xy)/R.zw; gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,-p.z/40.,1.); }`));
    g.attachShader(pr,sh(g.FRAGMENT_SHADER,`precision mediump float; varying vec2 v; varying vec3 m; varying float z; uniform sampler2D t; uniform float K; void main(){ vec4 c=texture2D(t,v); if(c.a<.35) discard; vec3 n=normalize(m); if(!gl_FrontFacing) c.rgb*=.97; n.z=abs(n.z);
      vec3 l=normalize(vec3(-.42,-.62,.66)); float d=dot(n,l)/l.z; float s=mix(1.,clamp(.60+.40*d,.66,1.10),K); gl_FragColor=vec4(min(c.rgb*s,vec3(c.a)),c.a); }`));
    g.linkProgram(pr); g.useProgram(pr); if(!g.getProgramParameter(pr,g.LINK_STATUS)) return null;
    const P=new Float32Array(N*3),Q=new Float32Array(N*3),NM=new Float32Array(N*3),UV=new Float32Array(N*2),E=[],L=[],F=[];
    for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++){ const k=id(i,j); UV[k*2]=i/NX; UV[k*2+1]=j/NY; P[k*3]=Q[k*3]=o.x+o.w*i/NX; P[k*3+1]=Q[k*3+1]=o.y+o.h*j/NY; P[k*3+2]=Q[k*3+2]=1.2; }
    const tie=(a,b,s)=>{ const dx=P[a*3]-P[b*3],dy=P[a*3+1]-P[b*3+1]; E.push(a,b); L.push(Math.hypot(dx,dy),s); };
    for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++){ if(i<NX) tie(id(i,j),id(i+1,j),1); if(j<NY) tie(id(i,j),id(i,j+1),1); if(i<NX&&j<NY){ tie(id(i,j),id(i+1,j+1),.35); tie(id(i+1,j),id(i,j+1),.35); } if(i<NX-1) tie(id(i,j),id(i+2,j),.10); if(j<NY-1) tie(id(i,j),id(i,j+2),.10); if(i<NX-4) tie(id(i,j),id(i+5,j),.02); if(j<NY-4) tie(id(i,j),id(i,j+5),.02); }
    for(let j=0;j<NY;j++) for(let i=0;i<NX;i++) F.push(id(i,j),id(i,j+1),id(i+1,j),id(i+1,j),id(i,j+1),id(i+1,j+1));
    const buf=(a,n,s,d)=>{ const b=g.createBuffer(), l=g.getAttribLocation(pr,n); g.bindBuffer(g.ARRAY_BUFFER,b); g.bufferData(g.ARRAY_BUFFER,a,d); g.enableVertexAttribArray(l); g.vertexAttribPointer(l,s,g.FLOAT,false,0,0); return b; };
    const bp=buf(P,'p',3,g.DYNAMIC_DRAW), bn=buf(NM,'n',3,g.DYNAMIC_DRAW); buf(UV,'u',2,g.STATIC_DRAW);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(F),g.STATIC_DRAW);
    g.bindTexture(g.TEXTURE_2D,g.createTexture()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true); g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);
    [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]].forEach(([a,b])=>g.texParameteri(g.TEXTURE_2D,a,b));
    g.enable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA); g.viewport(0,0,c.width,c.height); g.uniform4f(g.getUniformLocation(pr,'R'),X0,Y0,CW,CH); const UK=g.getUniformLocation(pr,'K');
    const HELD=new Float32Array(N*3), CAUGHT=new Uint8Array(N); const H=1/150; let time=0;
    // the letters stand out from the wall, every one a little different, so the wool catches on them
    function solid(k){ const a=k*3; if(CAUGHT[k]){ P[a]=Q[a]=HELD[a]; P[a+1]=Q[a+1]=HELD[a+1]; P[a+2]=Q[a+2]=HELD[a+2]; return; } let x=P[a],y=P[a+1],z=P[a+2]; if(z<.2){ P[a+2]=.2; z=.2; }
      for(const b of o.boxes){ if(x<b.l||x>b.r||y>b.b) continue; const top=b.t+Math.abs(Math.sin(x*.9+b.t))*b.e, d=b.d; if(y<top||z>d) continue;
        const up=y-top, front=d-z; if(up<front*2.2+.5){ P[a+1]=top; Q[a]+=(P[a]-Q[a])*.96; Q[a+2]+=(P[a+2]-Q[a+2])*.9; Q[a+1]=top;
          if(b.hold&&k>=(NX+1)*22&&(k*7919%10)<5){ CAUGHT[k]=1; HELD[a]=P[a]; HELD[a+1]=top; HELD[a+2]=z; } } else { P[a+2]=d; Q[a+1]+=(P[a+1]-Q[a+1])*.30; Q[a]+=(P[a]-Q[a])*.3; } y=P[a+1]; z=P[a+2]; }
      if(y>97.6){ P[a+1]=97.6; Q[a]=P[a]; Q[a+2]=P[a+2]; } }
    function step(){ time+=H;
      for(let k=0;k<N;k++){ const j=Math.floor(k/(NX+1)), i=k%(NX+1), a=k*3; 
        // it lets go of the rod on one side first
        const hold=j<2&&time<.10+.30*(1-i/NX); if(hold){ const s=time*2; P[a+1]=Q[a+1]=o.y+o.h*j/NY+s*(.6+.7*i/NX); continue; }
        for(let q=0;q<3;q++){ const v=(P[a+q]-Q[a+q])*(q===1?.9965:.988); Q[a+q]=P[a+q]; P[a+q]+=v; } P[a+1]+=330*H*H;
        const air=Math.sin(P[a]*.33+time*7)*Math.sin(P[a+1]*.21-time*5); P[a+2]+=(air*34+(1-j/NY)*95*(time<.8?1:0))*H*H; P[a]+=Math.sin(P[a+1]*.17+time*4)*9*H*H; }
      for(let r=0;r<9;r++){ for(let e=0,n=E.length/2;e<n;e++){ const a=E[e*2]*3,b=E[e*2+1]*3, dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2], l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-5, m=(l-L[e*2])/l*.5*L[e*2+1]; P[a]+=dx*m; P[a+1]+=dy*m; P[a+2]+=dz*m; P[b]-=dx*m; P[b+1]-=dy*m; P[b+2]-=dz*m; }
        if(r%3===2) for(let k=0;k<N;k++) solid(k); } }
    function draw(k){ NM.fill(0); for(let f=0;f<F.length;f+=3){ const a=F[f]*3,b=F[f+1]*3,d=F[f+2]*3, ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[d]-P[a],vy=P[d+1]-P[a+1],vz=P[d+2]-P[a+2], x=-(uy*vz-uz*vy),y=-(uz*vx-ux*vz),z=-(ux*vy-uy*vx); for(const q of[a,b,d]){ NM[q]+=x; NM[q+1]+=y; NM[q+2]+=z; } }
      g.bindBuffer(g.ARRAY_BUFFER,bp); g.bufferSubData(g.ARRAY_BUFFER,0,P); g.bindBuffer(g.ARRAY_BUFFER,bn); g.bufferSubData(g.ARRAY_BUFFER,0,NM); g.uniform1f(UK,k); g.clearColor(0,0,0,0); g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT); g.drawElements(g.TRIANGLES,F.length,g.UNSIGNED_SHORT,0); }
    const film=[P.slice()]; let last=0, acc=0, t=0, mode=0, pos=0, stop=false; const FALL=2.6, REST=1.7, BACK=1.25;
    function loop(now){ if(stop) return; const dt=Math.min(.034,(now-last)/1000||.016); last=now; t+=dt;
      if(mode===0){ acc+=dt; while(acc>=H*2&&film.length<FALL*75){ acc-=H*2; step(); step(); film.push(P.slice()); } draw(Math.min(1,time*5)); if(film.length>=FALL*75){ mode=1; t=0; } }
      else if(mode===1){ if(t>REST){ mode=2; t=0; o.up&&o.up(); } }
      else { const e=Math.min(1,t/BACK), s=1-(e<.5?2*e*e:1-2*(1-e)*(1-e)), n=film.length-1; pos=Math.max(0,Math.min(n,s*n*.62)); 
        // back up: the folds open first, then it flies to the rod
        const f=Math.floor(pos), w=pos-f, A=film[f], B=film[Math.min(n,f+1)], C=film[n], m=Math.max(0,1-e*4); for(let q=0;q<P.length;q++) P[q]=(A[q]+(B[q]-A[q])*w)*(1-m)+C[q]*m; draw(Math.min(1,pos/14)); if(e>=1){ end(); return; } }
      requestAnimationFrame(loop); }
    function end(){ if(stop) return; stop=true; c.remove(); const x=g.getExtension('WEBGL_lose_context'); x&&x.loseContext(); o.done(); }
    draw(0); requestAnimationFrame(n=>{ last=n; loop(n); }); return {c,end};
  }
  return {start};
})();
