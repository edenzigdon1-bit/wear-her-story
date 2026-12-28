/* ---------- her lipstick instead of the arrow ----------
   The tip of the lipstick is the point of the cursor. Every click leaves a kiss: beside the clothes it fades,
   on an outfit it stays on the fabric, so the rail remembers what you tried on. Only where there is a mouse. */
(()=>{
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const im=new Image(), kiss=new Image(); im.src='assets/props/cur-lipstick.webp'; kiss.src='assets/props/cur-kiss.webp';
  const H=82, css=document.createElement('style'); css.textContent='html.cur,html.cur *{cursor:none!important}#cur,#marks{position:fixed;left:0;top:0;pointer-events:none}#cur{z-index:9999;height:'+H+'px;width:auto;max-width:none;transform-origin:60% 0;opacity:0;transition:opacity .2s;filter:drop-shadow(2px 5px 5px rgba(20,8,20,.3));will-change:transform}#cur.on{opacity:1}#marks{z-index:9998;width:100%;height:100%;opacity:.94}'; document.head.append(css);
  const el=im, mk=document.createElement('canvas'), mx=mk.getContext('2d'); el.id='cur'; el.alt=''; mk.id='marks'; el.setAttribute('aria-hidden','true'); document.body.append(mk,el);
  im.decode().then(()=>document.documentElement.classList.add('cur')).catch(()=>{});        // the arrow leaves only when the lipstick is here
  const rail=typeof RAIL!=='undefined'?RAIL:null, worn=()=>typeof wearing!=='undefined'&&wearing!==null, lim=(v,a,b)=>Math.max(a,Math.min(b,v));
  let tx=0,ty=0,X=0,Y=0,ang=0,av=0,pop=0,pv=0,seen=false,last=0,light=null,dirty=false; const K=[];
  addEventListener('pointermove',e=>{ if(e.pointerType==='touch') return; tx=e.clientX; ty=e.clientY; if(!seen){ seen=true; X=tx; Y=ty; el.classList.add('on'); } },{passive:true,capture:true});
  const hide=()=>{ seen=false; el.classList.remove('on'); }; document.documentElement.addEventListener('pointerleave',hide); addEventListener('pointerover',e=>{ if(e.target.tagName==='IFRAME') hide(); });

  // the fabric under a point: is it there, and is it so red that the kiss needs a lighter shade
  const look=(n,u,v)=>{ if(u<0||u>1||v<0||v>1) return null; if(!n.msk){ const c=document.createElement('canvas'); c.width=80; c.height=120; const q=c.getContext('2d',{willReadFrequently:true}); q.drawImage(n.im,0,0,80,120); n.msk=q.getImageData(0,0,80,120).data; } const o=(Math.min(119,v*120|0)*80+Math.min(79,u*80|0))*4, d=n.msk; return d[o+3]>150?[d[o],d[o+1],d[o+2]]:null; };
  const pale=()=>{ if(!light){ light=document.createElement('canvas'); light.width=kiss.naturalWidth; light.height=kiss.naturalHeight; const q=light.getContext('2d'); q.drawImage(kiss,0,0); q.globalCompositeOperation='source-atop'; q.fillStyle='rgba(255,158,164,.62)'; q.fillRect(0,0,light.width,light.height); } return light; };
  addEventListener('pointerdown',e=>{ if(e.pointerType==='touch') return; tx=X=e.clientX; ty=Y=e.clientY; pv-=6; const t=performance.now(), rot=Math.random()*.5-.25, i=rail?rail.hit:-1, n=i>=0&&i<slots.length&&!worn()&&e.target.closest('.slot,.hang')?rail.N[i]:null;
    if(!n){ K.push({x:X,y:Y,t,rot}); return; }
    const v=(Y-n.Y)/n.ih; let u=(X-n.X-n.a[1]*(Y-n.Y)*.8)/n.iw+.5, c=null; for(let j=0;j<20&&!(c=look(n,u,v));j++) u+=(.5-u)*.15;
    const mine=K.filter(k=>k.n===n); if(mine.length>2) K.splice(K.indexOf(mine[0]),1);
    K.push({n,u,v,t,rot,pale:!!c&&(c[0]*.3+c[1]*.59+c[2]*.11<70||(c[0]-Math.max(c[1],c[2])>45&&c[1]<110))}); },{capture:true});

  function marks(now){
    if(!K.length&&!dirty) return; const R=Math.min(devicePixelRatio||1,2), w=Math.round(innerWidth*R), h=Math.round(innerHeight*R); if(mk.width!==w||mk.height!==h){ mk.width=w; mk.height=h; } mx.setTransform(R,0,0,R,0,0); mx.clearRect(0,0,innerWidth,innerHeight); dirty=K.length>0;
    const off=rail?rail.canvas.getBoundingClientRect().top:0;
    for(let j=K.length-1;j>=0;j--){ const k=K[j], n=k.n, age=(now-k.t)/1000; let x0=k.x, y0=k.y, o, z=44;
      if(n){ if(!n.on&&age>1) continue; o=Math.max(1-lim((age-.35)/.3,0,1),worn()?0:n.al*(.4+.6*n.lit)); x0=n.X+n.a[1]*k.v*n.ih*.8+(k.u-.5)*n.iw; y0=n.Y+k.v*n.ih+off; z*=n.s; }
      else { o=1-lim((age-.45)/.6,0,1); if(age>1.1){ K.splice(j,1); continue; } }
      if(o<.01||!kiss.naturalWidth) continue; const p=1+.55*Math.exp(-age*16); mx.save(); mx.globalAlpha=o; mx.translate(x0,y0); mx.rotate(k.rot+(n?-n.a[1]:0)); mx.scale(p,p); mx.drawImage(k.pale?pale():kiss,-z/2,-z*.31,z,z*kiss.naturalHeight/kiss.naturalWidth); mx.restore(); }
  }
  function tick(now){
    requestAnimationFrame(tick); const t=performance.now(), dt=lim((t-last)/1000,.001,.04); last=t;
    const ox=X, k=1-Math.exp(-dt*34); X+=(tx-X)*k; Y+=(ty-Y)*k; const vx=(X-ox)/dt, n=Math.ceil(dt*240), h=dt/n;
    for(let i=0;i<n;i++){ av+=(95*(lim(vx*.00025,-.4,.4)-ang)-8*av)*h; ang+=av*h; pv+=(-260*pop-14*pv)*h; pop+=pv*h; }
    el.style.transform=`translate3d(${X-el.offsetWidth*.6}px,${Y}px,0) rotate(${(-.62+ang).toFixed(4)}rad) scale(${(1+pop*.1).toFixed(4)})`; marks(t);
  }
  requestAnimationFrame(tick);
})();
