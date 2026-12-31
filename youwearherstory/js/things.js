/* ---------- the things of each era hang from the rod ----------
   Every thing is a little pendulum that holds on where it really holds on (a hook, a string, a clip, the fold over the rod).
   Scrolling makes them lag, the cursor pushes them, and touching one makes it do its own thing:
   the coffee spills, the scissors cut the card, the phone rings, the tape flutters, the booties kick.
   The veil, apron, price tag, sweater, bodysuit and keys are cloth and swing in rail.js. */
(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, vh=v=>v*VH/100, vw=v=>v*VW/100;
const HZ=[...document.querySelectorAll('.poster .hz')];
HZ.forEach(d=>{ const h=parseFloat(d.style.height), act=d.dataset.do;
  Object.assign(d,{_a:0,_w:0,_t:0,_tw:0,_act:act,_px:parseFloat(d.style.getPropertyValue('--px')),
    _k:clamp(46/Math.sqrt(h),5,22), _c:act==='heavy'?2.6:act==='drape'?3.4:1.5, _m:act==='heavy'?3.2:act==='drape'?1.6:1});
  d.addEventListener('pointerenter',e=>touch(d,e)); });
const loud=d=>!d._soft;                                                  // things that move by themselves are silent
const pos=d=>{ const p=d.parentElement; return {x:d.offsetLeft,y:d.offsetTop,W:d.offsetWidth,H:d.offsetHeight,p}; };
// a point of the picture, on the poster, after the swing
function at(d,u,v){ const {x,y,W,H}=pos(d), a=(d._a+d._t)*Math.PI/180, dx=(u-d._px)*W, dy=v*H; return {x:x+dx*Math.cos(a)-dy*Math.sin(a), y:y+dx*Math.sin(a)+dy*Math.cos(a)}; }

/* ---------- touch ---------- */
let mvx=0, last=0;
addEventListener('pointermove',e=>{ mvx=e.movementX||0; },{passive:true});
function touch(d,e){ const dir=Math.sign(mvx)||1, now=performance.now();
  d._w+=dir*clamp(Math.abs(mvx)*6+55,55,190)/d._m; shake(d,dir*46); d._soft=false;
  if(d._busy&&now<d._busy) return;
  ({spill,cut,ring,tape:flutterTape,kick,flutter:flap,drape:flap,turn:()=>{},swing:()=>{},heavy:()=>{ SFX.tick(); }}[d._act]||(()=>{}))(d);
}

/* they share one rod: what moves one of them travels along it to its neighbours, weaker and a little later */
function shake(d,w){ HZ.forEach(o=>{ if(o===d||o.parentElement!==d.parentElement) return; const g=Math.abs(o.offsetLeft-d.offsetLeft)/VW; if(g<.45) setTimeout(()=>{ o._w+=w*Math.exp(-g*6)/o._m; },g*500); }); }
/* while you stand in an opening, every few seconds one thing moves by itself */
let nextOwn=0, lastOwn=null;
function own(now,seen){ if(now<nextOwn||!seen.length) return; nextOwn=now+2400+Math.random()*1800; const c=seen.filter(d=>d!==lastOwn&&!(d._busy>now)); if(!c.length) return;
  const d=c[Math.floor(Math.random()*c.length)], dir=Math.random()<.5?-1:1; lastOwn=d; d._soft=true; d._w+=dir*(d._act==='heavy'?70:95)/d._m; shake(d,dir*30);
  ({ring,tape:flutterTape,kick,flutter:flap,drape:flap,cut}[d._act]||(()=>{}))(d); setTimeout(()=>{ d._soft=false; },300); }

/* the coffee: the mug tips and pours, the drops fall to the floor and leave a stain that dries */
function spill(d){ d._busy=performance.now()+2600; d._tw=26; setTimeout(()=>{ d._tw=0; },1300); if(loud(d)) SFX.pour();
  const p=d.parentElement; let n=0;
  const drip=setInterval(()=>{ if(n++>36){ clearInterval(drip); return; }
    const o=at(d,.93,.80), q=document.createElement('i'); q.className='drop'; p.appendChild(q);
    let x=o.x+(Math.random()-.5)*vh(.4), y=o.y, vx=vh(2)+Math.random()*vh(2.5), vy=-vh(1)*Math.random(), t0=performance.now();
    (function fall(t){ const dt=Math.min(.04,(t-t0)/1000); t0=t; vy+=vh(260)*dt; x+=vx*dt; y+=vy*dt; q.style.transform=`translate(${x}px,${y}px) scaleY(${1+Math.min(vy/vh(200),1.4)})`;
      if(y<vh(95.5)) requestAnimationFrame(fall); else { q.remove(); stain(p,x); } })(t0);
  },28); }
function stain(p,x){ let s=p.querySelector('.stain'); if(!s){ s=document.createElement('i'); s.className='stain'; p.appendChild(s); s.style.left=x+'px'; s._w=0; }
  s._w=Math.min(s._w+vh(.55),vh(9)); s.style.width=s._w+'px'; s.classList.remove('dry'); clearTimeout(s._t); s._t=setTimeout(()=>{ s.classList.add('dry'); setTimeout(()=>{ if(s.classList.contains('dry')) s.remove(); },2600); },1800); }

/* the scissors: the blades close on the card, the card falls in two halves, then it is back */
HZ.filter(d=>d._act==='cut').forEach(d=>{ const src=d.querySelector('img').src, c=prop('h-card')+'?v='+VER;
  d.classList.add('scissors');
  d.innerHTML=`<img class="b1" src="${src}" alt="" draggable="false"><img class="hd" src="${src}" alt="" draggable="false">`+
    `<div class="card"><img class="l" src="${c}" alt="" draggable="false"><img class="r" src="${c}" alt="" draggable="false"></div><img class="b2" src="${src}" alt="" draggable="false">`; });
function cut(d){ d._busy=performance.now()+3200; d.classList.add('snip'); const hear=loud(d); setTimeout(()=>{ if(hear) SFX.snip(); d.classList.add('fall'); },150);
  setTimeout(()=>d.classList.remove('snip'),650);
  setTimeout(()=>{ d.classList.add('back'); d.classList.remove('fall'); requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.remove('back'))); },2700); }

/* the phone rings and the handset bounces on its coiled cord */
function ring(d){ d._busy=performance.now()+1900; d.classList.remove('ringing'); void d.offsetWidth; d.classList.add('ringing'); if(loud(d)) SFX.ring(); d._w+=60; }
/* the booties kick, one and then the other */
function kick(d){ d._busy=performance.now()+700; d._w+=110; setTimeout(()=>{ d._w-=150; },260); if(loud(d)) SFX.tick(); }
/* paper and cloth flutter */
function flap(d){ d._busy=performance.now()+900; d.classList.remove('flap'); void d.offsetWidth; d.classList.add('flap'); }

/* ---------- the tape of the answering machine: out of the cassette, over the rod, down the other side ---------- */
const machine=HZ.find(d=>d._act==='tape'); let tapeAmp=1, tapeSvg=null, tapePath=null;
if(machine){ const p=machine.parentElement; p.insertAdjacentHTML('beforeend','<svg class="tape" aria-hidden="true"><path/></svg><i class="led"></i>'); tapeSvg=p.querySelector('svg.tape'); tapePath=tapeSvg.firstChild; }
function flutterTape(d){ d._busy=performance.now()+1500; tapeAmp=3.2; if(loud(d)) SFX.beep(); d.parentElement.querySelector('.led').classList.add('on'); setTimeout(()=>d.parentElement.querySelector('.led').classList.remove('on'),1600); }
function drawTape(t){ if(!machine) return; const s=at(machine,.86,.6), R={x:s.x+vw(2.6),y:vh(20)}, w=k=>Math.sin(t*1.7+k)*vh(.9)*tapeAmp;
  tapePath.setAttribute('d',`M${s.x},${s.y} C${s.x+vw(.5)+w(0)},${s.y-vh(9)} ${R.x-vw(1.2)+w(1)},${R.y+vh(5)} ${R.x-vw(.15)},${R.y-vh(.25)}`+
    ` Q${R.x+vw(.35)},${R.y-vh(1.3)} ${R.x+vw(.8)},${R.y+vh(.3)} C${R.x+vw(1.3)+w(2)},${R.y+vh(8)} ${R.x+vw(.2)+w(3)},${R.y+vh(16)} ${R.x+vw(.9)+w(4)},${R.y+vh(25)}`);
  const l=at(machine,.62,.27), led=machine.parentElement.querySelector('.led'); led.style.transform=`translate(${l.x}px,${l.y}px)`; tapeAmp+=(1-tapeAmp)*.02; }

/* ---------- the floor ---------- */
document.querySelectorAll('.floor').forEach(f=>f.addEventListener('pointerenter',()=>{ if(f._busy>performance.now()) return; f._busy=performance.now()+1200; f.classList.remove('wob'); void f.offsetWidth; f.classList.add('wob'); }));

/* the paper plane: when the clothes of the last era come in, it flies in, circles over them and lands under them */
const pf=document.querySelector('.floor[data-k="plane"]'), plane=document.createElement('img');
plane.className='plane'; plane.src=pf.querySelector('img').src; plane.alt=''; stage.appendChild(plane); pf.style.visibility='hidden';
const PATH=[[.62,-.82],[.34,-.6],[.1,-.62],[-.14,-.5],[-.08,-.32],[.14,-.36],[.16,-.54],[-.04,-.62],[-.22,-.44],[-.16,-.2],[-.05,-.07],[0,0]];
function cr(p0,p1,p2,p3,t){ const t2=t*t,t3=t2*t; return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3); }
function along(e){ const n=PATH.length-1, f=Math.min(e*n,n-1e-6), i=Math.floor(f), t=f-i, P=k=>PATH[clamp(k,0,n)];
  return [0,1].map(j=>cr(P(i-1)[j],P(i)[j],P(i+1)[j],P(i+2)[j],t)); }
let flight=-1, landed=false;
function fly(dt){ const x=pf._c-railX(cur), on=x<innerWidth*.9&&x>-innerWidth*.2;
  if(flight<0&&!landed&&on&&wearing===null&&!document.body.classList.contains('locked')) flight=0;
  if(x>innerWidth*1.6||x<-innerWidth*1.2){ flight=-1; landed=false; }
  const W=pf.offsetWidth, H=pf.offsetHeight, by=VH-H-vh(1.5);
  if(flight>=0&&!calm){ flight+=dt/6.5; const e=Math.min(flight,1), k=e<.85?e:.85+(1-Math.pow(1-(e-.85)/.15,2))*.15, [a,b]=along(k), [a2,b2]=along(Math.min(k+.01,1));
    const ang=e>=1?0:Math.atan2(VH*(b2-b),VW*(a2-a))*180/Math.PI, settle=e>.9?(e-.9)/.1:0;
    plane.style.transform=`translate(${x-W/2+a*VW}px,${by+b*VH}px) rotate(${ang*(1-settle)}deg)`; plane.style.opacity=1;
    if(flight>=1){ flight=-1; landed=true; SFX.tick(); } }
  else if(landed||calm){ plane.style.transform=`translate(${x-W/2}px,${by}px)`; plane.style.opacity=landed||calm?1:0; }
  else plane.style.opacity=0;
  plane.style.width=W+'px'; }

/* ---------- the loop ---------- */
let lastT=0, lx=null, sp=0;
function loop(now){ requestAnimationFrame(loop); const dt=Math.min(.05,(now-lastT)/1000||.016); lastT=now;
  fly(dt); if(wearing!==null) return;
  const x=railX(cur); if(lx===null) lx=x; const s=clamp((x-lx)/VH/dt,-6,6); lx=x; sp+=(s-sp)*Math.min(1,dt*6);
  const seen=[], gust=Math.sin(now/5200)*.5+.5;                              // a light draught that comes and goes
  HZ.forEach((d,i)=>{ const r=d.getBoundingClientRect(); if(r.right<-50||r.left>innerWidth+50||r.bottom<0||r.top>innerHeight){ d._a=d._w=0; d._in=false; return; }
    if(!d._in&&r.left<innerWidth*.93&&r.top<innerHeight*.75){ d._in=true; if(!calm) d._w+=(i%2?-1:1)*(70+i%3*22)/d._m; }     // it comes in swinging and settles
    if(r.left>innerWidth*.04&&r.right<innerWidth*.96&&r.top<innerHeight*.5) seen.push(d);
    if(!calm){ const idle=(Math.sin(now/1500+i*1.7)*.9+Math.sin(now/2300+i*2.9)*.6)*(.55+gust)/d._m;
      d._w+=(-d._k*d._k*(d._a-idle)-d._c*2*d._w-sp*62/d._m)*dt; d._a+=d._w*dt; d._a=clamp(d._a,-28,28);
      d._t+=(d._tw-d._t)*Math.min(1,dt*(d._tw?3:2)); }
    const a=d._a+d._t;
    d.style.transform=d._act==='drape'?`translateX(${-d._px*100}%) skewX(${clamp(a*1.8,-10,10)}deg)`:`translateX(${-d._px*100}%) rotate(${a}deg)`; });
  if(!calm&&Math.abs(sp)<.15) own(now,seen);
  drawTape(now/1000);
  // six keys, one after the other
  if(RAIL){ const K=RAIL.N.filter(n=>n.ring), k=K[2]; if(k){ const g=Math.abs(k.d._c-x-VW/2)/slots[0].offsetWidth; if(g<.7&&!kicked){ kicked=true; K.forEach((n,i)=>setTimeout(()=>{ n.w[0]+=1.5; },i*130)); } if(g>1.6) kicked=false; } }
}
let kicked=false;
requestAnimationFrame(loop);
})();
