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
const pos=d=>{ const p=d.parentElement; return {x:d.offsetLeft,y:d.offsetTop,W:d.offsetWidth,H:d.offsetHeight,p}; };
// a point of the picture, on the poster, after the swing
function at(d,u,v){ const {x,y,W,H}=pos(d), a=(d._a+d._t)*Math.PI/180, dx=(u-d._px)*W, dy=v*H; return {x:x+dx*Math.cos(a)-dy*Math.sin(a), y:y+dx*Math.sin(a)+dy*Math.cos(a)}; }

/* ---------- touch ---------- */
let mvx=0, last=0;
addEventListener('pointermove',e=>{ mvx=e.movementX||0; },{passive:true});
function touch(d,e){ const dir=Math.sign(mvx)||1, now=performance.now();
  d._w+=dir*clamp(Math.abs(mvx)*6+40,40,160)/d._m;
  if(d._busy&&now<d._busy) return;
  ({spill,cut,ring,tape:flutterTape,kick,flutter:flap,drape:flap,turn:()=>{},swing:()=>{},heavy:()=>{ SFX.tick(); }}[d._act]||(()=>{}))(d);
}

/* the coffee: the mug tips and pours, the drops fall to the floor and leave a stain that dries */
function spill(d){ d._busy=performance.now()+2600; d._tw=26; setTimeout(()=>{ d._tw=0; },1300); SFX.pour();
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
function cut(d){ d._busy=performance.now()+3200; d.classList.add('snip'); setTimeout(()=>{ SFX.snip(); d.classList.add('fall'); },150);
  setTimeout(()=>d.classList.remove('snip'),650);
  setTimeout(()=>{ d.classList.add('back'); d.classList.remove('fall'); requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.remove('back'))); },2700); }

/* the phone rings and the handset bounces on its coiled cord */
function ring(d){ d._busy=performance.now()+1900; d.classList.remove('ringing'); void d.offsetWidth; d.classList.add('ringing'); SFX.ring(); d._w+=60; }
/* the booties kick, one and then the other */
function kick(d){ d._busy=performance.now()+700; d._w+=110; setTimeout(()=>{ d._w-=150; },260); SFX.tick(); }
/* paper and cloth flutter */
function flap(d){ d._busy=performance.now()+900; d.classList.remove('flap'); void d.offsetWidth; d.classList.add('flap'); }

/* ---------- the tape of the answering machine: out of the cassette, over the rod, down the other side ---------- */
const machine=HZ.find(d=>d._act==='tape'); let tapeAmp=1, tapeSvg=null, tapePath=null;
if(machine){ const p=machine.parentElement; p.insertAdjacentHTML('beforeend','<svg class="tape" aria-hidden="true"><path/></svg><i class="led"></i>'); tapeSvg=p.querySelector('svg.tape'); tapePath=tapeSvg.firstChild; }
function flutterTape(d){ d._busy=performance.now()+1500; tapeAmp=3.2; SFX.beep(); d.parentElement.querySelector('.led').classList.add('on'); setTimeout(()=>d.parentElement.querySelector('.led').classList.remove('on'),1600); }
function drawTape(t){ if(!machine) return; const s=at(machine,.86,.6), R={x:s.x+vw(2.6),y:vh(20)}, w=k=>Math.sin(t*1.7+k)*vh(.9)*tapeAmp;
  tapePath.setAttribute('d',`M${s.x},${s.y} C${s.x+vw(.5)+w(0)},${s.y-vh(9)} ${R.x-vw(1.2)+w(1)},${R.y+vh(5)} ${R.x-vw(.15)},${R.y-vh(.25)}`+
    ` Q${R.x+vw(.35)},${R.y-vh(1.3)} ${R.x+vw(.8)},${R.y+vh(.3)} C${R.x+vw(1.3)+w(2)},${R.y+vh(8)} ${R.x+vw(.2)+w(3)},${R.y+vh(16)} ${R.x+vw(.9)+w(4)},${R.y+vh(25)}`);
  const l=at(machine,.62,.27), led=machine.parentElement.querySelector('.led'); led.style.transform=`translate(${l.x}px,${l.y}px)`; tapeAmp+=(1-tapeAmp)*.02; }

/* the suitcase hangs by its handle right on the rod */
const suit=HZ.find(d=>d.dataset.k==='h-suitcase'), rf=document.createElement('i'); rf.className='rodfront'; if(suit) suit.parentElement.appendChild(rf);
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
  HZ.forEach(d=>{ const r=d.getBoundingClientRect(); if(r.right<-50||r.left>innerWidth+50){ d._a=d._w=0; return; }
    if(!calm){ const idle=Math.sin(now/1900+d.offsetLeft)*.25;
      d._w+=(-d._k*d._k*(d._a-idle)-d._c*2*d._w-sp*40/d._m)*dt; d._a+=d._w*dt; d._a=clamp(d._a,-28,28);
      d._t+=(d._tw-d._t)*Math.min(1,dt*(d._tw?3:2)); }
    const a=d._a+d._t;
    d.style.transform=d._act==='drape'?`translateX(${-d._px*100}%) skewX(${clamp(a*.7,-9,9)}deg)`:`translateX(${-d._px*100}%) rotate(${a}deg)`; });
  drawTape(now/1000);
  if(suit){ const W=suit.offsetWidth; rf.style.left=(suit.offsetLeft-W*.17)+'px'; rf.style.width=(W*.34)+'px'; }
  // six keys, one after the other
  if(RAIL){ const K=RAIL.N.filter(n=>n.ring), k=K[2]; if(k){ const g=Math.abs(k.d._c-x-VW/2)/slots[0].offsetWidth; if(g<.7&&!kicked){ kicked=true; K.forEach((n,i)=>setTimeout(()=>{ n.w[0]+=1.5; },i*130)); } if(g>1.6) kicked=false; } }
}
let kicked=false;
requestAnimationFrame(loop);
})();
