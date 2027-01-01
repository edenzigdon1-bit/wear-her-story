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
  ({spill,cut,ring,kick,slip,hand,tear,beep,turn:spin,tape:flap,plate:()=>{ if(loud(d)) SFX.tick(); },flutter:flap,drape:flap}[d._act]||(()=>{}))(d);
}

/* they share one rod: what moves one of them travels along it to its neighbours, weaker and a little later */
function shake(d,w){ HZ.forEach(o=>{ if(o===d||o.parentElement!==d.parentElement) return; const g=Math.abs(o.offsetLeft-d.offsetLeft)/VW; if(g<.45) setTimeout(()=>{ o._w+=w*Math.exp(-g*6)/o._m; },g*500); }); }
/* while you stand in an opening, every few seconds one thing moves by itself */
let nextOwn=0, lastOwn=null;
function own(now,seen){ if(now<nextOwn||!seen.length) return; nextOwn=now+2400+Math.random()*1800; const c=seen.filter(d=>d!==lastOwn&&!(d._busy>now)); if(!c.length) return;
  const d=c[Math.floor(Math.random()*c.length)], dir=Math.random()<.5?-1:1; lastOwn=d; d._soft=true; d._w+=dir*(d._act==='heavy'?70:95)/d._m; shake(d,dir*30);
  ({ring,kick,slip,hand,tear,turn:spin,fall:x=>drop(x._q),sheets:x=>drop(x._s[Math.floor(Math.random()*4)]),flutter:flap,drape:flap,cut}[d._act]||(()=>{}))(d); setTimeout(()=>{ d._soft=false; },300); }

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

/* the phone is three pieces: it shakes and rings, the handset jumps off and bounces on its coiled cord until it is quiet */
const phone=HZ.find(d=>d._act==='ring');
phone.innerHTML=`<img class="cord" src="${prop('ph-cord')}?v=${VER}" alt="" draggable="false"><img class="hand" src="${prop('ph-hand')}?v=${VER}" alt="" draggable="false"><img class="base" src="${prop('ph-base')}?v=${VER}" alt="" draggable="false">`;
Object.assign(phone,{_y:0,_v:0,_r:0,_rv:0,_x:0,_xv:0,_p:[...phone.children]});
function ring(d){ d._busy=performance.now()+3600; d._p[2].classList.remove('buzz'); void d.offsetWidth; d._p[2].classList.add('buzz'); if(loud(d)) SFX.ring();
  setTimeout(()=>{ d._v+=1.15; d._rv+=260; d._xv+=.28*(Math.random()<.5?-1:1); },380); }
function cordLoop(d,dt){ const n=Math.ceil(dt*240), h=dt/n;                       // everything in heights of the picture
  for(let i=0;i<n;i++){ d._v+=(-95*d._y-1.5*d._v)*h; d._y+=d._v*h; if(d._y<-.075){ d._y=-.075; d._v*=-.4; } d._rv+=(-60*d._r-1.7*d._rv)*h; d._r+=d._rv*h; d._xv+=(-34*d._x-1.1*d._xv)*h; d._x+=d._xv*h; }
  const H=d.offsetHeight, L=.453, a=Math.atan2(d._x,L+d._y), k=Math.hypot(d._x,L+d._y)/L;
  d._p[0].style.transform=`rotate(${-a}rad) scaleY(${k})`; d._p[1].style.transform=`translate(${d._x*H}px,${d._y*H}px) rotate(${d._r}deg)`; }

/* the name plate: two chains swing, the plate stays level between them and catches the light */
const plateD=HZ.find(d=>d._act==='plate');
plateD.innerHTML=`<img class="cl" src="${prop('np-l')}?v=${VER}" alt="" draggable="false"><img class="cr" src="${prop('np-r')}?v=${VER}" alt="" draggable="false"><div class="pl"><img src="${prop('np-plate')}?v=${VER}" alt="" draggable="false"><i style="-webkit-mask-image:url(${prop('np-plate')}?v=${VER});mask-image:url(${prop('np-plate')}?v=${VER})"></i></div>`; plateD._p=[...plateD.children];
function plateLoop(d,a){ const r=a*Math.PI/180, L=d.offsetHeight*.7, x=-Math.sin(r)*L, y=(Math.cos(r)-1)*L; d._p[0].style.transform=d._p[1].style.transform=`rotate(${a}deg)`; d._p[2].style.transform=`translate(${x}px,${y}px) rotate(${-d._w*.018}deg)`; d._p[2].lastChild.style.backgroundPosition=`${18+a*11}% 0`; }

/* the sketches: one of them slips out of its pegs by accident, sails down to the floor, and later it is back in its place. The rest stay */
const line=HZ.find(d=>d._act==='sheets'), SK=[[0,.1363,.2542,.8263],[.2585,.1834,.2354,.807],[.5055,.1834,.2373,.8094],[.7458,.1351,.2536,.8323]];
line.insertAdjacentHTML('afterbegin',SK.map((r,i)=>`<img class="sk" src="${prop('sk-'+(i+1))}?v=${VER}" alt="" draggable="false" style="left:${r[0]*100}%;top:${r[1]*100}%;width:${r[2]*100}%;height:${r[3]*100}%">`).join(''));
line._s=[...line.querySelectorAll('.sk')]; line.lastChild.classList.add('ln'); line._s.forEach(q=>{ q._d=line; q.addEventListener('pointerenter',()=>drop(q)); });
// her résumé slips out of its clip, the clip stays on the rod
const cv=HZ.find(d=>d._act==='fall'); cv.innerHTML=`<img class="rp" src="${prop('res-p')}?v=${VER}" alt="" draggable="false"><img class="rc" src="${prop('res-c')}?v=${VER}" alt="" draggable="false">`; cv._q=cv.firstChild; cv._q._d=cv; cv._q.addEventListener('pointerenter',()=>drop(cv._q));
function drop(q){ const d=q._d; if(calm||d._gone) return; q._gone=d._gone=true; if(loud(d)) SFX.paper();
  const y=VH*.982-d.offsetTop-q.offsetTop-q.offsetHeight*.2, s=Math.random()<.5?-1:1, X=vh(7)*s;
  const T=(x,k,r,sk=0,sy=1)=>`translate(${x}px,${y*k}px) rotate(${r}deg) skewX(${sk}deg) scaleY(${sy})`;
  const A=q.animate([{transform:T(0,0,0),easing:'cubic-bezier(.5,0,.8,.6)'},{transform:T(0,.015,7*s),offset:.09,easing:'cubic-bezier(.4,0,.6,1)'},{transform:T(X,.22,-19*s,-6*s,.86),offset:.3,easing:'cubic-bezier(.45,0,.55,1)'},{transform:T(-X*.8,.5,17*s,7*s,.72),offset:.53,easing:'cubic-bezier(.45,0,.55,1)'},{transform:T(X*.6,.72,-12*s,-9*s,.55),offset:.76,easing:'cubic-bezier(.45,0,.55,1)'},{transform:T(X*.1,1,0,-34,.2)}],{duration:3300,fill:'forwards'});
  A.onfinish=()=>setTimeout(()=>{ const B=q.animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'}); B.onfinish=()=>{ A.cancel(); B.cancel(); q.animate([{opacity:0,transform:'translateY(-6%)'},{opacity:1,transform:'none'}],{duration:500,easing:'ease-out'}); q._gone=d._gone=false; d._w+=d===cv?70:0; }; },2200); }

/* the blanket slides off the rod, falls and folds over the title (blanket.js); a moment later it is back on the rod */
function slip(d){ if(calm||d._down) return; if(tall){ flap(d); return; }   // on a phone the title is not under it
  const im=d.querySelector('img'), p=d.parentElement, u=VH/100, P=p.getBoundingClientRect(), hear=loud(d);
  const nm=p.querySelector('.nm'), a=nm.querySelector('.the').getBoundingClientRect(), rg=document.createRange(); rg.selectNodeContents(nm); rg.setStartAfter(nm.querySelector('.the')); const b=rg.getBoundingClientRect();
  const V=(r,t,m,z,e)=>({l:(r.left-P.left)/u-.5,r:(r.right-P.left)/u+.5,t:(r.top-P.top+r.height*t)/u,b:(r.top-P.top+r.height*m)/u,d:z,e});
  const w=d.offsetWidth/u, x=(d.offsetLeft-d.offsetWidth*d._px)/u, y=d.offsetTop/u, B=BLANKET.start(im,{x,y,w,h:d.offsetHeight/u,boxes:[{...V(a,.22,.8,4.6,.8),hold:1},V(b,.24,.82,5.4,1.2)],up:()=>hear&&SFX.lift(),done:()=>{ im.style.visibility=''; d._down=false; d._w+=50; d._busy=performance.now()+700; }});
  if(!B) return; d._down=true; d._busy=Infinity; p.appendChild(B.c); d._a=d._w=0; im.style.visibility='hidden'; if(hear){ SFX.lift(); setTimeout(()=>SFX.thud(),620); } }

/* on a string: it turns around itself and turns back */
function spin(d){ if(calm||d._sp) return; const im=d.querySelector('img'); if(d.dataset.k==='e4b') return; d._sp=true; d._busy=performance.now()+2300;
  im.animate([{transform:'perspective(90svh) rotateY(0deg)',easing:'cubic-bezier(.3,0,.5,1)'},{transform:'perspective(90svh) rotateY(720deg)',offset:.52,easing:'cubic-bezier(.4,0,.5,1)'},{transform:'perspective(90svh) rotateY(640deg)',offset:.76,easing:'cubic-bezier(.4,0,.4,1)'},{transform:'perspective(90svh) rotateY(720deg)'}],{duration:2200}).onfinish=()=>{ d._sp=false; }; }
/* the waitress pad: it spins on its string and a check tears off and sails down */
function tear(d){ if(calm) return; d._busy=performance.now()+3600; const hear=loud(d); if(hear) SFX.paper(); spin(d); d._busy=performance.now()+3600;
  const q=document.createElement('i'), H=d.offsetHeight, s=Math.random()<.5?-1:1; q.className='check'; q.innerHTML='<b>GUEST CHECK</b>'; d.parentElement.appendChild(q); q.style.left=d.offsetLeft-d.offsetWidth*.5+'px'; q.style.top=d.offsetTop+H*.62+'px'; const y=VH*.975-q.offsetTop-q.offsetHeight*.5, X=vh(6)*s;
  if(hear) setTimeout(()=>SFX.paper(),260);
  const T=(x,k,r,sk=0,sy=1)=>`translate(${x}px,${y*k}px) rotate(${r}deg) skewX(${sk}deg) scaleY(${sy})`;
  q.animate([{transform:T(0,0,0),opacity:0},{transform:T(0,.01,3*s),opacity:1,offset:.05,easing:'cubic-bezier(.5,0,.8,.6)'},{transform:T(X,.26,-24*s,-8*s,.85),offset:.27,easing:'cubic-bezier(.45,0,.55,1)'},{transform:T(-X*.8,.55,20*s,8*s,.72),offset:.48,easing:'cubic-bezier(.45,0,.55,1)'},{transform:T(X*.5,.82,-14*s,-9*s,.5),offset:.66,easing:'cubic-bezier(.45,0,.55,1)'},{transform:T(0,1,0,-34,.24),opacity:1,offset:.78},{transform:T(0,1,0,-34,.24),opacity:1,offset:.93},{transform:T(0,1,0,-34,.24),opacity:0}],{duration:4200,fill:'both'}).onfinish=()=>q.remove(); }

/* the answering machine has a message: the red light blinks, it beeps */
const mach=HZ.find(d=>d._act==='beep'); mach.insertAdjacentHTML('beforeend','<i class="msg"></i>');
function beep(d){ d._busy=performance.now()+2200; if(loud(d)) SFX.beep(); d.classList.add('talk'); setTimeout(()=>d.classList.remove('talk'),2000); }

/* the boarding pass leaves its clip, sails into her hand behind the ticket she holds, and comes back to the rod */
function hand(d){ if(calm) return; d._busy=performance.now()+5400; const im=d.firstElementChild, x=vw(65.4)-d.offsetLeft-d.offsetWidth*(.5-d._px)-d.offsetWidth*.0, y=vh(24)-d.offsetTop-d.offsetHeight/2; if(loud(d)) SFX.paper(); d.style.zIndex=0;
  const T=(a,b,r,s=1)=>`translate(${a}px,${b}px) rotate(${r}deg) scale(${s})`;
  im.animate([{transform:'none',easing:'cubic-bezier(.4,0,.5,1)'},{transform:T(vw(1),vh(9),-16),offset:.12,easing:'cubic-bezier(.4,0,.5,1)'},{transform:T(x*.5,vh(17),14),offset:.25,easing:'cubic-bezier(.3,0,.3,1)'},{transform:T(x,y,-72,.96),offset:.4},{transform:T(x,y,-70,.96),offset:.7,easing:'cubic-bezier(.5,0,.5,1)'},{transform:T(x*.5,vh(12),-20),offset:.85,easing:'cubic-bezier(.4,0,.3,1)'},{transform:'none'}],{duration:5200}).onfinish=()=>{ d.style.zIndex=''; d._w+=80; }; }

/* the booties kick, one and then the other */
function kick(d){ d._busy=performance.now()+700; d._w+=110; setTimeout(()=>{ d._w-=150; },260); if(loud(d)) SFX.tick(); }
/* paper and cloth flutter */
function flap(d){ d._busy=performance.now()+900; d.classList.remove('flap'); void d.offsetWidth; d.classList.add('flap'); }

/* ---------- the floor ---------- */
document.querySelectorAll('.floor').forEach(f=>{ const k=f.dataset.k; f.addEventListener('pointerenter',()=>{ const t=performance.now(); if(f._busy>t) return; f._busy=t+(k==='h-box'?2600:k==='horse'?2400:1300); f.classList.remove('wob'); void f.offsetWidth; f.classList.add('wob');
  if(k==='h-box') papers(f); if(k==='guitar'){ if(!(f._t>t)){ f._t=t+7600; SFX.tune(); } } if(k==='horse'||k==='table') SFX.tick(); }); });
/* the box of the day she quit: the lamp goes on and her papers fly out of it */
const box=document.querySelector('.floor[data-k="h-box"]'); box.insertAdjacentHTML('beforeend','<i class="lamp"></i>');
function papers(f){ SFX.lamp(); setTimeout(()=>SFX.paper(),180); if(calm) return; const W=f.offsetWidth, H=f.offsetHeight;
  for(let i=0;i<7;i++){ const q=document.createElement('i'), s=i%2?1:-1, x=(i-3)*vh(7)+vh(2)*Math.random(), up=vh(17+Math.random()*20), r=s*(120+Math.random()*200); q.className='sheet'; f.insertBefore(q,f.firstChild); q.style.left=W*(.36+i*.05)+'px'; q.style.top=H*.36+'px';
    q.animate([{transform:'translate(0,0) rotate(0) scale(.7)',easing:'cubic-bezier(.1,.7,.4,1)'},{transform:`translate(${x*.6}px,${-up}px) rotate(${r*.5}deg) skewX(${12*s}deg)`,offset:.3,easing:'cubic-bezier(.5,0,.6,1)'},{transform:`translate(${x+vh(4)*s}px,${-up*.3}px) rotate(${r*.75}deg) skewX(${-20*s}deg) scaleY(.7)`,offset:.6,easing:'cubic-bezier(.5,0,.8,.8)'},{transform:`translate(${x*1.5}px,${H*.60}px) rotate(${r>0?360:-360}deg) skewX(-34deg) scaleY(.26)`,offset:.86,opacity:1},{transform:`translate(${x*1.5}px,${H*.60}px) rotate(${r>0?360:-360}deg) skewX(-34deg) scaleY(.26)`,opacity:0}],{duration:2500+i*110,delay:i*45,fill:'both'}).onfinish=()=>q.remove(); } }

/* what comes in by itself, once the clothes of its era are here: a paper plane, her sketches, a pram.
   Every path is [across, up] from the place where it stops, as shares of the screen */
const COME={
  fly:{T:6.5,p:[[.62,-.82],[.34,-.6],[.1,-.62],[-.14,-.5],[-.08,-.32],[.14,-.36],[.16,-.54],[-.04,-.62],[-.22,-.44],[-.16,-.2],[-.05,-.07],[0,0]],a:(k,t)=>t,end:0},
  leaf:{T:5.6,p:[[.3,-1.1],[.14,-.86],[-.12,-.7],[.1,-.5],[-.1,-.32],[.07,-.16],[0,0]],a:k=>Math.sin(k*15)*26,end:0,flat:1,sink:.31,from:.86},
  roll:{T:3.4,p:[[.85,0],[.6,0],[.36,0],[.15,0],[.01,0],[-.03,0],[-.01,0],[0,0]],a:k=>Math.sin(k*34)*1.1*(1-k*.6),end:0}};
function cr(p0,p1,p2,p3,t){ const t2=t*t,t3=t2*t; return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3); }
function along(PATH,e){ const n=PATH.length-1, f=Math.min(e*n,n-1e-6), i=Math.floor(f), t=f-i, P=k=>PATH[clamp(k,0,n)];
  return [0,1].map(j=>cr(P(i-1)[j],P(i)[j],P(i+1)[j],P(i+2)[j],t)); }
const COMERS=mids.filter(d=>d._m.kind!=='stand').map(d=>{ const im=document.createElement('img'), o={d,im,c:COME[d._m.kind],k:d._m.kind,t:-1,done:false,a:0,av:0,y:0,yv:0,x:0,xv:0};
  im.className='comer '+o.k; im.src=d.querySelector('img').src; im.alt=''; im.draggable=false; stage.appendChild(im); d.style.visibility='hidden';
  im.addEventListener('pointerenter',()=>{ const s=Math.sign(mvx)||1; if(o.t>=0) return; ({fly:()=>{ o.t=.08; o.done=false; SFX.paper(); },leaf:()=>{ o.yv-=75; o.av+=s*90; SFX.paper(); },roll:()=>{ o.xv+=s*46; o.av+=s*16; SFX.tick(); }}[o.k])(); }); return o; });
function comeIn(o,dt){ const {d,im,c}=o, W=d.offsetWidth, H=d.offsetHeight, x=d._c-railX(cur), on=x<innerWidth*.92&&x>-innerWidth*.2, by=VH-H-vh(1.5);
  if(x>innerWidth*1.6||x<-innerWidth*1.2){ o.t=-1; o.done=false; im.style.opacity=0; im.style.pointerEvents='none'; return; }
  if(o.t<0&&!o.done&&on&&!calm&&wearing===null&&!document.body.classList.contains('locked')) o.t=0;
  if(calm) o.done=true;
  // a small spring of its own, for the cursor
  o.av+=(-52*o.a-3.2*o.av)*dt; o.a+=o.av*dt; o.yv+=(o.y<0?230:0)*dt; o.y+=o.yv*dt; if(o.y>0){ if(o.yv>30) SFX.tick(); o.y=0; o.yv*=-.3; if(Math.abs(o.yv)<14) o.yv=0; } o.xv+=(-9*o.x-2.6*o.xv)*dt; o.x+=o.xv*dt;
  let k=1, px=0, py=0, ang=c.end, st=1;
  if(o.t>=0){ o.t+=dt/c.T; const e=Math.min(o.t,1), q=c.from||.9; k=o.k==='roll'?1-Math.pow(1-e,2.2):e<.85?e:.85+(1-Math.pow(1-(e-.85)/.15,2))*.15; const [a,b]=along(c.p,k), [a2,b2]=along(c.p,Math.min(k+.01,1)), tan=e>=1?0:Math.atan2(VH*(b2-b),VW*(a2-a))*180/Math.PI;
    st=clamp((k-q)/(1-q),0,1); st=st*st*(3-2*st); px=a*VW; py=Math.min(b,0)*VH; ang=c.a(k,tan)*(1-st)+c.end*st; if(o.t>=1){ o.t=-1; o.done=true; if(o.k!=='roll') SFX.tick(); } }
  else if(!o.done){ im.style.opacity=0; im.style.pointerEvents='none'; return; }
  im.style.opacity=1; im.style.pointerEvents=o.done?'auto':'none'; im.style.width=W+'px';
  im.style.transform=`translate(${x-W/2+px+vh(o.x)}px,${by+py+(c.sink||0)*H*st+vh(o.y)}px) rotate(${ang+o.a}deg)`+(c.flat?` skewX(${-34*st}deg) scaleY(${1-.74*st})`:''); }

/* ---------- steam from the cup in her hands ---------- */
posters[0].insertAdjacentHTML('beforeend','<div class="steam1" aria-hidden="true"><i></i><i></i><i></i></div>');

/* ---------- the loop ---------- */
let lastT=0, lx=null, sp=0;
function loop(now){ requestAnimationFrame(loop); const dt=Math.min(.05,(now-lastT)/1000||.016); lastT=now;
  COMERS.forEach(o=>comeIn(o,dt)); if(wearing!==null) return;
  const x=railX(cur); if(lx===null) lx=x; const s=clamp((x-lx)/VH/dt,-6,6); lx=x; sp+=(s-sp)*Math.min(1,dt*6);
  const seen=[], gust=Math.sin(now/5200)*.5+.5;                              // a light draught that comes and goes
  HZ.forEach((d,i)=>{ const r=d.getBoundingClientRect(); if(r.right<-50||r.left>innerWidth+50||r.bottom<0||r.top>innerHeight){ d._a=d._w=0; d._in=false; return; }
    if(!d._in&&r.left<innerWidth*.93&&r.top<innerHeight*.75){ d._in=true; if(!calm) d._w+=(i%2?-1:1)*(70+i%3*22)/d._m; }     // it comes in swinging and settles
    if(r.left>innerWidth*.04&&r.right<innerWidth*.96&&r.top<innerHeight*.5) seen.push(d);
    if(!calm){ const idle=(Math.sin(now/1500+i*1.7)*.9+Math.sin(now/2300+i*2.9)*.6)*(.55+gust)/d._m;
      d._w+=(-d._k*d._k*(d._a-idle)-d._c*2*d._w-sp*62/d._m)*dt; d._a+=d._w*dt; d._a=clamp(d._a,-28,28);
      d._t+=(d._tw-d._t)*Math.min(1,dt*(d._tw?3:2)); }
    if(d===cv&&d._gone){ d._a*=.9; d._w*=.9; } const a=d._a+d._t;
    if(d===phone&&!calm) cordLoop(d,dt);
    if(d===plateD){ d.style.transform=`translateX(${-d._px*100}%)`; plateLoop(d,a); return; }
    if(d===line){ d.style.transform=`translateX(${-d._px*100}%) skewX(${clamp(a*.35,-2,2)}deg)`; return; }
    d.style.transform=d._act==='drape'?`translateX(${-d._px*100}%) skewX(${clamp(a*1.8,-10,10)}deg)`:`translateX(${-d._px*100}%) rotate(${a}deg)`; });
  if(!calm&&Math.abs(sp)<.15) own(now,seen);
  // six keys, one after the other
  if(RAIL){ const K=RAIL.N.filter(n=>n.ring), k=K[2]; if(k){ const g=Math.abs(k.d._c-x-VW/2)/slots[0].offsetWidth; if(g<.7&&!kicked){ kicked=true; K.forEach((n,i)=>setTimeout(()=>{ n.w[0]+=1.5; },i*130)); } if(g>1.6) kicked=false; } }
}
let kicked=false;
requestAnimationFrame(loop);
})();
