/* ---------- a trial cursor: ?cursor=mirror or ?cursor=scrunchie ----------
   mirror: a hand mirror that swings from the hand and reflects the outfit under it; on a click it grows into the big mirror.
   scrunchie: stretches with the movement; on an outfit it gathers the fabric like a ponytail; on a click it snaps. */
(()=>{
  const kind=new URLSearchParams(location.search).get('cursor'); if(!['mirror','scrunchie'].includes(kind)||!RAIL||!matchMedia('(hover:hover)').matches) return;
  const S=520, R=2, el=document.createElement('canvas'); el.id='cur'; el.width=el.height=S*R; document.body.append(el); const x=el.getContext('2d');
  const im=new Image(); im.src='assets/props/cur-'+kind+'.webp'; document.documentElement.classList.add('cur');
  let tx=0,ty=0,X=0,Y=0,vx=0,vy=0,ang=0,av=0,st=0,sv=0,dir=0,seen=false,pop=0,pv=0,grow=0,hold=0,g=0,gv=0,last=0,shine=0;
  addEventListener('pointermove',e=>{ if(e.pointerType==='touch') return; tx=e.clientX; ty=e.clientY; if(!seen){ seen=true; X=tx; Y=ty; el.classList.add('on'); } },{passive:true});
  document.addEventListener('pointerleave',()=>{ seen=false; el.classList.remove('on'); });
  addEventListener('pointerdown',()=>{ pv-=7; if(kind==='mirror'&&RAIL.hit>=0&&RAIL.hit<slots.length) grow=.001; });
  const spring=(p,v,t,k,c,h)=>{ v+=(k*(t-p)-c*v)*h; return [p+v*h,v]; };

  // how wide each outfit is at every height, once
  const prof=new Map(); function width(n,v){ let p=prof.get(n.i); if(!p){ const c=document.createElement('canvas'); c.width=40; c.height=50; const q=c.getContext('2d',{willReadFrequently:true}); q.drawImage(n.im,0,0,40,50); const d=q.getImageData(0,0,40,50).data; p=[];
      for(let j=0;j<50;j++){ let a=40,b=0; for(let i=0;i<40;i++) if(d[(j*40+i)*4+3]>120){ a=Math.min(a,i); b=Math.max(b,i+1); } p.push(b>a?[a/40-.5,b/40-.5]:null); } prof.set(n.i,p); }
    return p[clamp(Math.round(v*50),0,49)]; }

  function mirror(dt,h){
    const W=100, k=W/236, gx=117*k, gy=119*k, r=92*k;                   // the glass inside the picture
    x.rotate(ang); const z=1+pop*.12+grow*1.4; x.scale(z,z); x.globalAlpha=1-clamp((grow-.12)/.5,0,1);
    x.shadowColor='rgba(20,8,20,.32)'; x.shadowBlur=14*R; x.shadowOffsetX=4*R; x.shadowOffsetY=9*R; x.drawImage(im,-gx,-gy,W,im.naturalHeight*k); x.shadowColor='transparent';
    x.save(); x.beginPath(); x.arc(0,0,r,0,7); x.clip();
    const sky=x.createLinearGradient(-r,-r,r,r); sky.addColorStop(0,'#e9ecee'); sky.addColorStop(1,'#b9c0c4'); x.fillStyle=sky; x.fillRect(-r,-r,2*r,2*r);
    // the reflection: what hangs behind the mirror, turned around and a little closer
    const Z=1.35, c=RAIL.canvas, d=c.width/innerWidth, s=r/Z; if(wearing===null&&c.width>0){ x.save(); x.rotate(-ang); x.scale(-1,1);
      const ry=innerHeight*.2; x.fillStyle='#dfae35'; x.fillRect(-r*1.5,(ry-Y)*Z,r*3,innerHeight*.013*Z);
      x.drawImage(c,(X-s*1.45)*d,(Y-s*1.45)*d,s*2.9*d,s*2.9*d,-r*1.45,-r*1.45,r*2.9,r*2.9); x.restore(); }
    x.globalCompositeOperation='screen'; x.rotate(.6); const o=((shine%1)*4-2)*r; for(const [a,w,q] of [[0,.42,.34],[.62,.13,.26]]){ x.fillStyle=`rgba(255,255,255,${q})`; x.fillRect(o+a*r,-r*1.5,w*r,r*3); }
    x.restore();
    const e=x.createRadialGradient(0,0,r*.72,0,0,r); e.addColorStop(0,'rgba(40,25,20,0)'); e.addColorStop(1,'rgba(40,25,20,.30)'); x.fillStyle=e; x.beginPath(); x.arc(0,0,r,0,7); x.fill();
  }

  function scrunchie(){
    const f=clamp(g,0,1), n=RAIL.N[hold], W=72, H=W*im.naturalHeight/im.naturalWidth; let bw=W, cx=0;
    if(n&&f>.01){ const p=width(n,RAIL.gather.v); if(p){ const q=1-clamp(n.gx||0,0,.8), sw=n.iw*(p[1]-p[0])*q; bw=W+(sw*1.16+20-W)*f; cx=(n.X+n.a[1]*(Y-n.Y)*.8+n.iw*(p[0]+p[1])/2*q-X)*f; } }
    x.translate(cx,0); x.rotate(ang*(1-f)); const s=st*(1-f); x.rotate(dir); x.scale(1+s,1/(1+s*.8)); x.rotate(-dir);
    const z=1+pop*.22; x.scale(z,z); const w=bw, hh=H*(1-.52*f);
    if(f>.5){ x.beginPath(); x.rect(-S,-S,2*S,2*S); x.moveTo(-w*.36,-hh); x.lineTo(-w*.36,-hh*.02); x.quadraticCurveTo(0,hh*.24,w*.36,-hh*.02); x.lineTo(w*.36,-hh); x.closePath(); x.clip('evenodd'); }   // the far side of the band is behind the fabric
    x.shadowColor='rgba(20,8,20,.34)'; x.shadowBlur=10*R; x.shadowOffsetX=2*R; x.shadowOffsetY=6*R; x.drawImage(im,-w/2,-hh/2,w,hh);
  }

  const draw=RAIL.draw; RAIL.draw=function(...a){ const r=draw.apply(RAIL,a); tick(performance.now()); return r; };
  function tick(now){
    const dt=clamp((now-last)/1000,.001,.04); last=now; if(!im.complete||!im.naturalWidth) return;
    const ox=X, oy=Y, k=1-Math.exp(-dt*26); X+=(tx-X)*k; Y+=(ty-Y)*k; vx=(X-ox)/dt; vy=(Y-oy)/dt; const sp=Math.hypot(vx,vy);
    const n=Math.ceil(dt*240), h=dt/n, hit=RAIL.hit, onLook=kind==='scrunchie'&&hit>=0&&hit<slots.length&&wearing===null;
    if(onLook){ hold=hit; const N=RAIL.N[hit]; RAIL.gather.i=hit; RAIL.gather.v=clamp(N.v,.14,.72); RAIL.gather.t=.5; } else RAIL.gather.t=0;
    for(let i=0;i<n;i++){ [ang,av]=spring(ang,av,clamp(vx*.00042,-.75,.75),95,6.5,h); [st,sv]=spring(st,sv,clamp(sp*.00042,0,.75),240,11,h); [pop,pv]=spring(pop,pv,0,260,12,h); [g,gv]=spring(g,gv,onLook?1:0,190,19,h); }
    if(sp>60) dir=Math.atan2(vy,vx); shine+=dt*.16+Math.abs(vx)*dt*.0011;
    if(grow>0){ grow+=dt*2.1; if(grow>.75) grow=0; }
    x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,el.width,el.height); x.globalAlpha=1; x.setTransform(R,0,0,R,S*R/2,S*R/2);
    x.save(); kind==='mirror'?mirror(dt,h):scrunchie(); x.restore();
    el.style.transform=`translate3d(${X-S/2}px,${Y-S/2}px,0)`;
  }
})();
