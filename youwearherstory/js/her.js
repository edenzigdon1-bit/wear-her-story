/* ---------- Rachel moves ----------
   On every poster her picture gives its place to a short film of her in the same clothes. The films were shot on a green
   screen, and the green is taken out here, while they play. Until a film is ready (or if it cannot play) the picture stays. */
/* pic: her head, her feet and her middle in the picture; film: the same in the film, as shares of each. off: how blue the screen may be.
   at: where every item of hers is in the film [x, y], in the order of HERLOOK. rod: the film has a rod of its own, and it sits on ours */
const HERV=[
 {pic:[.064,.967,.502],film:[.07,.961,.501],off:0,at:[[.32,.31],[.33,.52],[.38,.925]]},
 {pic:[.069,.971,.501],film:[.078,.955,.516],off:.16,at:[[.32,.36],[.36,.54],[.76,.5],[.33,.925]]},
 {pic:[.062,.965,.5],film:[.094,.954,.503],off:0,at:[[.32,.32],[.35,.53],[.39,.8]]},
 {pic:[.065,.957,.506],film:[.073,.94,.508],off:0,at:[[.39,.33],[.36,.72],[.35,.49],[.76,.53],[.36,.905]]},
 {pic:[.061,.957,.501],film:[.16,.941,.582],off:0,at:[[.44,.36],[.43,.57],[.46,.475],[.52,.82]],rod:.0875}];
(()=>{
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c=document.createElement('canvas'), g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true}); if(!g) return;
  const VS=`attribute vec2 p; varying vec2 uv; void main(){ uv=vec2(p.x,-p.y)*.5+.5; gl_Position=vec4(p,0.,1.); }`;
  const FS=`precision mediump float; varying vec2 uv; uniform sampler2D a,b; uniform float M,O,R; uniform vec2 E;
  vec4 cut(sampler2D t){
    vec3 c=texture2D(t,uv).rgb, n=(texture2D(t,uv+vec2(E.x,0.)).rgb+texture2D(t,uv-vec2(E.x,0.)).rgb+texture2D(t,uv+vec2(0.,E.y)).rgb+texture2D(t,uv-vec2(0.,E.y)).rgb)*.25;
    vec3 s=mix(c,n,.5), w=texture2D(t,vec2(.04,uv.y)).rgb;                                       // w: the clean screen, at this height
    float K=s.g-max(s.r,s.b-O), Kw=max(w.g-max(w.r,w.b-O),.05), f=min(1.-clamp((K/Kw-.10)/.52,0.,1.),1.-smoothstep(.10,.22,K/(s.g+.08)));   // green against the other two, so the shadow on the floor goes too
    f=max(f,1.-smoothstep(.17,.25,s.g));                                                          // black boots shine green, but no screen is ever that dark
    c=clamp(c+(c-n)*.5,0.,1.);                                                                    // a little sharper: the film is small
    c=clamp((c-(1.-f)*w)/max(f,.12),0.,1.); c.g=min(c.g,mix((c.r+c.b)*.5,max(c.r,c.b),smoothstep(.75,1.,f))+.02);   // on the edge, take back what came from the screen
    if(R>0.){ float clip=step(.255,uv.x)*step(uv.x,.30)*step(.077,uv.y); if(uv.y<.108) f*=clip*(1.-smoothstep(.08,.2,c.r-c.b)); }   // its rod goes, the clip on it stays
    vec2 e=smoothstep(vec2(0.),vec2(.006),uv)*smoothstep(vec2(0.),vec2(.006),1.-uv); f*=e.x*e.y;
    return vec4(c*f,f); }
  void main(){ vec4 o=cut(a); if(M>0.) o=mix(o,cut(b),M); gl_FragColor=o; }`;
  const sh=(ty,s)=>{ const x=g.createShader(ty); g.shaderSource(x,s); g.compileShader(x); return x; }, pr=g.createProgram();
  g.attachShader(pr,sh(g.VERTEX_SHADER,VS)); g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS)); g.linkProgram(pr); if(!g.getProgramParameter(pr,g.LINK_STATUS)) return; g.useProgram(pr);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW); const l=g.getAttribLocation(pr,'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  const U={}; ['a','b','M','O','R','E'].forEach(k=>U[k]=g.getUniformLocation(pr,k)); g.uniform1i(U.a,0); g.uniform1i(U.b,1);
  const TX=[0,1].map(i=>{ const t=g.createTexture(); g.activeTexture(g.TEXTURE0+i); g.bindTexture(g.TEXTURE_2D,t); [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T].forEach(w=>g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE)); [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER].forEach(w=>g.texParameteri(g.TEXTURE_2D,w,g.LINEAR)); g.texImage2D(g.TEXTURE_2D,0,g.RGB,1,1,0,g.RGB,g.UNSIGNED_BYTE,null); return t; });
  const put=(i,s)=>{ g.activeTexture(g.TEXTURE0+i); g.bindTexture(g.TEXTURE_2D,TX[i]); g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,s); };
  let lost=false; c.addEventListener('webglcontextlost',()=>{ lost=true; posters.forEach(p=>p.classList.remove('live')); });

  const all=posters.map((p,i)=>{ const her=p.querySelector('.her'), H=HERV[i]; if(!her||!H) return null;
    const cv=document.createElement('canvas'); cv.className='herv'; her.after(cv); return {p,her,H,cv,x:cv.getContext('2d'),r:reel(`assets/video/her${i+1}.mp4`,1400,700),ct:-1,seen:false}; }).filter(Boolean);
  // her feet stand where they stood in the picture, and she is as tall; where the film has a rod, it lies on the rod of the site
  function place(o){ const {p,her,H,cv}=o, P=p.getBoundingClientRect(), B=her.getBoundingClientRect(); if(!B.width||!B.height) return false;
    const [pt,pf,pc]=H.pic,[t,f,m]=H.film, bar=rod.getBoundingClientRect(), head=B.top-P.top+pt*B.height;
    let foot=B.top-P.top+pf*B.height; if(tall) foot=Math.min(foot,p.querySelector('.nm').getBoundingClientRect().top-P.top-VH*.012);      // on a phone she stands above the title
    const h=H.rod?(foot-(bar.top+bar.height/2-P.top))/(f-H.rod):(foot-head)/(f-t), w=h*480/848, D=Math.min(devicePixelRatio||1,2);
    cv.style.cssText=`left:${B.left-P.left+pc*B.width-m*w}px;top:${foot-f*h}px;width:${w}px;height:${h}px`; const W=Math.round(w*D),K=Math.round(h*D); if(cv.width!==W||cv.height!==K){ cv.width=W; cv.height=K; o.ct=-1; } if(p.classList.contains('live')&&p._tags) p._tags(); return true; }
  const again=()=>all.forEach(o=>{ o.sized=false; }); addEventListener('resize',again); if(document.fonts) document.fonts.ready.then(again);
  let steam=null; const rod=document.querySelector('#stage .rod');
  function loop(now){ requestAnimationFrame(loop); if(lost) return;
    all.forEach(o=>{ const b=o.p.getBoundingClientRect(), W=innerWidth, right=b.left+W, near=b.left<W*2.2&&right>-W*.6, seen=b.left<W&&right>0&&wearing===null;   // she stands on the first screen of the poster
      if(near) o.r.load();
      if(!seen){ o.r.pause(); if(o.seen&&wearing===null){ o.r.rewind(); o.ct=-1; } if(wearing===null) o.seen=false; if(b.left>=W*2.2||right<=0) return; }
      else { o.seen=true; if(!document.body.classList.contains('locked')) o.r.play(); }
      if(!o.r.ready) return; if(!o.sized){ o.sized=place(o); if(!o.sized) return; }
      const m=o.r.tick(now), v=o.r.v; if(m===0&&v.currentTime===o.ct&&o.p.classList.contains('live')||v.readyState<2&&m<1) return; o.ct=v.currentTime;
      if(c.width!==o.cv.width||c.height!==o.cv.height){ c.width=o.cv.width; c.height=o.cv.height; } g.viewport(0,0,c.width,c.height);
      put(0,m>=1?o.r.snap:v); if(m>0) put(1,o.r.snap); g.uniform1f(U.M,m); g.uniform1f(U.O,o.H.off); g.uniform1f(U.R,o.H.rod||0); g.uniform2f(U.E,1/480,1/848);
      g.clearColor(0,0,0,0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLE_STRIP,0,4);
      o.x.clearRect(0,0,o.cv.width,o.cv.height); o.x.drawImage(c,0,0);
      if(!o.p.classList.contains('live')){ o.p.classList.add('live'); if(o.p._tags) o.p._tags(); }
      // the steam belongs to the cup, and it waits while she drinks
      if(o===all[0]&&(steam=steam||posters[0].querySelector('.steam1'))){ steam.style.left=o.cv.offsetLeft+o.cv.offsetWidth*.5-steam.offsetWidth/2+'px'; steam.style.top=o.cv.offsetTop+o.cv.offsetHeight*.34-steam.offsetHeight+'px'; steam.style.opacity=v.currentTime<1.5||v.currentTime>v.duration-.3||m>0?1:0; } });
  }
  requestAnimationFrame(loop);
})();
