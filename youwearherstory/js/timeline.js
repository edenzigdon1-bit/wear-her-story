/* ---------- build ---------- */
const SLOTS=[]; ERAS.forEach((e,ei)=>LOOKS.filter(l=>l[1]===ei).forEach(l=>SLOTS.push({era:ei,look:l})));
const track=$('track'), posters=[], slots=[];
ERAS.forEach((e,ei)=>{
  const p=document.createElement('div'); p.className='poster'+([1,3,4].includes(ei)?' dark':'');
  const [sm,bg,tl,tt]=PT[ei], H=HER[ei];
  p.innerHTML=`<div class="nm" style="left:${tl}vw;top:${tt}svh"><span class="the">${sm}</span>${bg}</div>`+
    HANG[ei].map(([k,l,h,how,px,act,r])=>`<div class="hz" data-k="${k}" data-do="${act}" style="left:${l}vw;top:${how==='drape'?(20.65-r*h).toFixed(2):19.9}svh;height:${h}svh;--px:${px}"><img src="${prop(k)}?v=${VER}" alt="" draggable="false"></div>`).join('')+
    (H?`<img class="her" src="assets/rachel/${H[0]}.webp?v=${VER}" alt="Rachel" style="left:${H[1]}vw;top:${H[2]}svh;height:${H[3]}svh">`:'');
  track.appendChild(p); posters.push(p);
  SLOTS.filter(s=>s.era===ei).forEach(s=>{
    const i=slots.length, k=s.look[0], d=document.createElement('div'); d.className='slot'; d.dataset.i=i;
    d.innerHTML=`<div class="g"><img class="look" src="${onRail(k)}" style="height:${(62/(1-HG[k])).toFixed(2)}svh" alt="${s.look[2].map(x=>x[2]).join(', ')}" decoding="async" draggable="false"></div>`;
    track.appendChild(d); slots.push(d);
    // if a picture fails, fetch it again
    const im=d.querySelector('.look'); let tries=0;
    im.addEventListener('load',()=>d.classList.add('ready'));
    im.addEventListener('error',()=>{ if(tries++<4) setTimeout(()=>{ im.src=onRail(k)+'&r='+tries; },600*tries); });
    if(im.complete && im.naturalWidth) d.classList.add('ready');
  });
});
// one thing stands on the floor of every era, after Rachel
const floors=FLOOR.map(([k,h,ar,at],ei)=>{ const d=document.createElement('div'); d.className='floor'; d.dataset.k=k; d.style.height=h+'svh'; d.innerHTML=`<img src="${prop(k)}?v=${VER}" alt="" draggable="false">`; track.appendChild(d); return Object.assign(d,{_ar:ar,_h:h,_at:at}); });
floors[2].insertAdjacentHTML('beforeend',`<img class="trifle" src="${prop('trifle')}?v=${VER}" alt="" draggable="false">`);
// something of the era among the clothes: it stands there, or it comes in by itself (things.js)
const mids=MID.map(([k,era,h,ar,after,room,kind])=>{ const d=document.createElement('div'); d.className='floor mid'; d.dataset.k=k; d.style.height=h+'svh'; d.innerHTML=`<img src="${prop(k)}?v=${VER}" alt="" draggable="false">`; track.appendChild(d); return Object.assign(d,{_ar:ar,_h:h,_m:{era,after,room,kind}}); });
// the things that hang on the rod
const things=THINGS.map(([k,era,h,o,ph])=>{ const d=document.createElement('div'); d.className='hang th-'+k; d.innerHTML=`<img src="${prop(k)}?v=${VER}" alt="" decoding="async" draggable="false">`; track.appendChild(d); return Object.assign(d,{_t:{k,era,h,o,ph}}); });
// the rail ends with an empty hanger: the next look is yours
const end=document.createElement('div'); end.className='poster end';
end.innerHTML=`<div class="nm"><span class="the">The One Where You</span>Take It<br>From Here</div>
  <div class="links"><a class="btn" href="story.html">The story</a></div>`;
track.appendChild(end);
/* ---------- layout along the timeline ---------- */
const PACE=1.35;                       // how far the rail travels for every pixel of scrolling
let tall=false;                         // a phone held upright
/* VH is the height with the address bar of a phone showing (100svh): it stays the same while the bar comes and goes. SH is the stage as it is now */
const probe=document.createElement('div'); probe.style.cssText='position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none'; document.body.appendChild(probe);
let VW,VH,SH,range,ERA_AT=[],endX=0;
/* on a phone she fills the first screen, and the things of her era get a room of their own right after it:
   the same things in the same order on the same rod, and the one from the floor stands under them. RK is their size there */
const RK=.85;
function room(ei){
  const d=[...posters[ei].querySelectorAll('.hz')]; let c=0, last=0; const at=HANG[ei].map(([k,l],j)=>{ if(k==='h-pass') return last; c+=j?Math.min(l-HANG[ei][j-1][1],16)*1.778*RK:0; return last=c; });
  const w=tall?Math.max(last+30,FLOOR[ei][1]*RK*FLOOR[ei][2]+8)*VH/100:0;
  d.forEach((q,j)=>{ const [,l,h,how,,,r]=HANG[ei][j], k=tall?RK:1; q.style.left=tall?VW+w/2+(at[j]-last/2)*VH/100+'px':l+'vw'; q.style.height=h*k+'svh'; q.style.top=(how==='drape'?20.65-r*h*k:19.9).toFixed(2)+'svh'; });
  return w; }
function layout(){
  VW=innerWidth; VH=probe.offsetHeight||innerHeight; SH=$('stage').clientHeight; tall=matchMedia('(max-aspect-ratio:1/1)').matches; const PW=VW*1.04, SW=Math.max(VH*.36,VW*.22), GAP=VW*.42;
  let x=0; ERA_AT=[];
  ERAS.forEach((e,ei)=>{
    const p=posters[ei], RW=room(ei); p.style.left=x+'px'; p.style.width=VW+RW+'px';
    const ps=x; x+=tall?VW+RW+SW*.5:PW+SW*.5;
    // the floor thing: a little after Rachel, half of it still outside the screen
    const F=floors[ei], fw=VH*F._h*(tall?RK:1)/100*F._ar, fl=tall?ps+VW+(RW-fw)/2+(F.dataset.k==='table'?VH*.21:0):F._at?ps+VW*F._at/100:Math.max(ps+VW*.93,ps+VW-fw/2); F.style.left=fl+'px'; F.style.width=fw+'px'; F.style.height=F._h*(tall?RK:1)+'svh'; F._c=fl+fw/2;
    if(!tall) x=Math.max(x,fl+fw+SW*.62);
    things.forEach(d=>{ const {era,h,o,ph}=d._t; if(era!==ei) return; d._h=tall&&ph?ph[1]:h; d.firstChild.style.height=d._h+'svh'; if(o.at===undefined||o.end) return; d._c=ps+(tall&&ph?ph[0]:o.at)*VW/100; const w=VH*d._h/100*.7; d.style.left=(d._c-w/2)+'px'; d.style.width=w+'px'; });
    const mine=slots.filter((d,i)=>SLOTS[i].era===ei);
    let first=null,last=null;
    // looks share the rod, and the keys come after the last one
    let half=SW/2; x-=half; const put=(d,w)=>{ x+=w/2; d.style.left=(x-w/2)+'px'; d.style.width=w+'px'; d._c=x; if(first===null) first=x; last=x; x+=w/2; }, extra=n=>things.forEach(d=>{ if(d._t.era===ei&&d._t.o.after===n){ x+=SW*(d._t.o.pad||0); put(d,SW*d._t.o.room); } });
    const mid=n=>mids.forEach(d=>{ const m=d._m; if(m.era!==ei||m.after!==n) return; const w=VH*d._h/100*d._ar; x+=SW*m.room/2; d._c=x; d.style.left=(x-w/2)+'px'; d.style.width=w+'px'; x+=SW*m.room/2; });
    extra(-1); mine.forEach((d,n)=>{ put(d,SW); extra(n); mid(n); });
    ERA_AT.push({ps,first,last});
    x=last+(ei<ERAS.length-1?GAP:0);
  });
  endX=ERA_AT[ERAS.length-1].last+SW*.75; end.style.left=endX+'px'; end.style.width=VW+'px'; range=endX;
  things.forEach(d=>{ const o=d._t.o; if(!o.end) return; d._c=endX+(tall?d._t.ph[0]:o.at)*VW/100; const w=VH*d._h/100*1.8; d.style.left=(d._c-w/2)+'px'; d.style.width=w+'px'; });
  track.style.width=(range+VW)+'px';
  $('spacer').style.height=`calc(100lvh + ${range/PACE}px)`;
}
layout();

/* ---------- colour between worlds ---------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const COL=ERAS.map(e=>hex(e.c)), DOOR=hex(tok('--door'));
function eraColor(c){
  for(let i=0;i<ERAS.length-1;i++){
    const a=ERA_AT[i], b=ERA_AT[i+1];
    if(c<=a.last) return [COL[i],i];
    if(c<b.ps+VW*.5){ const t=clamp((c-a.last)/(b.ps+VW*.5-a.last),0,1), k=t*t*(3-2*t);
      return [COL[i].map((v,j)=>v+(COL[i+1][j]-v)*k), k<.5?i:i+1]; }
  }
  // after the last look the colour returns to the purple door
  const L=ERAS.length-1, z=ERA_AT[L].last, e=clamp((c-z)/(endX+VW*.4-z),0,1), k=e*e*(3-2*e);
  return [COL[L].map((v,j)=>v+(DOOR[j]-v)*k),L,k];
}

/* the rod changes with the era, like the colour */
const RODC=ROD.map(r=>r.map(hex));
function rodAt(c){ let i=ERAS.length-1,k=0;
  for(let j=0;j<ERAS.length-1;j++){ const a=ERA_AT[j], b=ERA_AT[j+1]; if(c<=a.last){ i=j; break; } if(c<b.ps+VW*.5){ const t=clamp((c-a.last)/(b.ps+VW*.5-a.last),0,1); i=j; k=t*t*(3-2*t); break; } }
  const m=n=>RODC[i][n].map((v,q)=>Math.round(v+((RODC[Math.min(i+1,ERAS.length-1)][n][q])-v)*k)).join(',');
  return `linear-gradient(rgb(${m(0)}),rgb(${m(1)}) 50%,rgb(${m(2)}))`; }
let rodLast='';
/* ---------- smooth scroll loop ---------- */
let cur=0, lastEra=-1, pend=-1, frT=0, wearing=null, centerI=-1, peek=0;
const railX=y=>clamp(y*PACE,0,range), yOf=x=>x/PACE;   // scroll position <-> place on the rail (the first era opens the site)
const stage=$('stage'), cone=document.querySelector('#light .cone'), vig=document.querySelector('#light .vig');
function frame(now){
  const dt=Math.min(.1,(now-frT)/1000||.016); frT=now;
  const target=scrollY; cur+=(target-cur)*(1-Math.exp(-dt*5.2)); if(Math.abs(target-cur)<.1) cur=target;
  const x=railX(cur); track.style.transform=`translate3d(${-x}px,0,0)`;
  const c=x+VW/2, [rgb,ei,out=0]=eraColor(c);
  stage.style.background=`rgb(${rgb.map(Math.round).join(',')})`;
  document.documentElement.style.setProperty('--era',`rgb(${rgb.map(Math.round).join(',')})`);
  if(ei!==lastEra){ lastEra=ei; labels.forEach((b,i)=>b.classList.toggle('now',i===ei)); }
  $('label').classList.toggle('on',out<.5&&wearing===null&&!document.body.classList.contains('locked'));
  // spotlight: the look in the middle steps forward
  const SW=slots[0].offsetWidth; let best=1e9; centerI=-1;
  const cloth=typeof RAIL!=='undefined'&&RAIL&&RAIL.draw(x,dt,now,1);
  slots.forEach((d,i)=>{ const dd=Math.abs(d._c-c)/SW; if(dd<best){best=dd;centerI=i;}
    if(cloth||dd>2.6) return;
    const k=Math.max(0,1-dd), s=.84+.2*k, b=.58+.42*k;
    d.firstChild.style.transform=`translateX(-50%) scale(${s})`; d.firstChild.style.filter=`brightness(${b}) saturate(${.75+.25*k})`; });
  const lit=clamp(1.3-best,0,1); cone.style.opacity=lit; vig.style.opacity=.35+.65*lit;
  if(pend>=0 && Math.abs(slots[pend]._c-c)<SW*.04){ const i=pend; pend=-1; wear(i); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
addEventListener('wheel',()=>{ pend=-1; goal=null; },{passive:true}); addEventListener('pointerdown',()=>{ goal=null; cancelAnimationFrame(glide); gliding=false; },true);   // scrolling on changes your mind
// a resize keeps you in front of the same look
addEventListener('resize',()=>{ if(innerWidth===VW&&probe.offsetHeight===VH){ SH=$('stage').clientHeight; return; }   // only the address bar: nothing moves
  const i=wearing!==null?wearing:centerI, on=i>=0&&Math.abs(slots[i]._c-railX(cur)-VW/2)<slots[0].offsetWidth*.5, part=range?railX(cur)/range:0; layout();
  cur=on?yFor(i):yOf(part*range); scrollTo(0,cur); });

/* ---------- a finger pushes the rail itself, left and right ----------
   The rail stays under the finger, and a flick lets it run on and come to rest. Up and down is still the scrolling of the page (touch-action:pan-y). */
let drag=null, glide=0, gliding=false, dragEnd=0;
const view=$('view'), push=y=>{ const m=document.documentElement.scrollHeight-innerHeight; y=clamp(y,0,Math.min(m,range/PACE)); scrollTo(0,y); cur=y; return y; };
view.addEventListener('pointerdown',e=>{ if(e.pointerType!=='touch'||!e.isPrimary) return; cancelAnimationFrame(glide); gliding=false; drag=null; if(wearing!==null||document.body.classList.contains('locked')) return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:0,on:false,t:[[e.timeStamp,e.clientX]]}; });
addEventListener('pointermove',e=>{ const d=drag; if(!d||e.pointerId!==d.id) return; const dx=e.clientX-d.x, dy=e.clientY-d.y;
  if(!d.on){ if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)) return; d.on=true; d.x=e.clientX; d.from=cur; pend=-1; d.t=[]; }
  d.t.push([e.timeStamp,e.clientX]); while(d.t.length>2&&e.timeStamp-d.t[0][0]>90) d.t.shift();
  push(d.from-(e.clientX-d.x)/PACE); });
const letGo=e=>{ const d=drag; if(!d||e.pointerId!==d.id) return; drag=null; if(!d.on) return; dragEnd=performance.now();
  const a=d.t[0], dt=(e.timeStamp-a[0])/1000, v=e.type==='pointerup'&&d.t.length>1&&dt>.005?clamp(-(d.t[d.t.length-1][1]-a[1])/dt/PACE,-3200,3200):0, y=cur, last=performance.now();
  // where it would come to rest; if a look hangs close to that place, it rests exactly in front of the look
  let to=clamp(y+v/2.4,0,range/PACE), best=-1, bd=slots[0].offsetWidth*.55; const c=to*PACE+VW/2; slots.forEach((q,i)=>{ const dd=Math.abs(q._c-c); if(dd<bd){ bd=dd; best=i; } }); if(best>=0) to=yFor(best);
  const far=to-y, k=clamp(v/far||4,2.2,5); if(Math.abs(far)<1) return; gliding=true;
  (function run(){ glide=requestAnimationFrame(now=>{ if(wearing!==null){ gliding=false; return; } const left=far*Math.exp(-k*Math.max(0,now-last)/1000); if(Math.abs(left)<.6){ push(to); gliding=false; return; } push(to-left); run(); }); })(); };
addEventListener('pointerup',letGo); addEventListener('pointercancel',letGo);
view.addEventListener('click',e=>{ if(performance.now()-dragEnd<350){ e.stopPropagation(); e.preventDefault(); } },true);      // the end of a push is not a press

// settle gently onto the nearest look when the scrolling stops
let idleT=0, goal=null, goalT=0;     // goal: the season you asked for. Nothing stops you on the way to it, only your own hand
addEventListener('scroll',()=>{ clearTimeout(idleT); idleT=setTimeout(snap,220); },{passive:true});
function yFor(i){ return yOf(slots[i]._c-VW/2); }
function snap(){ if(gliding||drag||document.body.classList.contains('locked')) return; const SW=slots[0].offsetWidth, c=railX(scrollY)+VW/2;
  if(goal!==null){ if(Math.abs(scrollY-goal)>4&&performance.now()<goalT){ scrollTo({top:goal,behavior:'smooth'}); return; } goal=null; }
  let bi=-1,bd=1e9; slots.forEach((d,i)=>{ const dd=Math.abs(d._c-c); if(dd<bd){bd=dd;bi=i;} });
  if(bi>=0 && bd<SW*.55 && bd>2) scrollTo({top:yFor(bi),behavior:'smooth'}); }
// horizontal trackpad gestures move the rail too
addEventListener('wheel',ev=>{ if(Math.abs(ev.deltaX)>Math.abs(ev.deltaY)&&!document.body.classList.contains('locked')) scrollBy(0,ev.deltaX); },{passive:true});
addEventListener('keydown',ev=>{ if(document.body.classList.contains('locked')) { if(wearing!==null){ if(ev.key==='Escape') closeMirror(); if(ev.key==='ArrowRight') wearNext(1); if(ev.key==='ArrowLeft') wearNext(-1); } return; }
  if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ ev.preventDefault(); step(ev.key==='ArrowRight'?1:-1); }
  if(ev.key==='Enter'&&document.activeElement===document.body&&centerI>=0&&Math.abs(slots[centerI]._c-railX(cur)-VW/2)<slots[0].offsetWidth*.3){ ev.preventDefault(); wear(centerI); }
  if(ev.key==='Escape') pend=-1; });
let aim=-1, aimT=0;                    // quick presses add up instead of getting lost
function step(dir){ pend=-1;
  const now=performance.now(), c=railX(scrollY)+VW/2; let i=now-aimT<900&&aim>=0?aim+dir:(Math.abs(slots[centerI]._c-c)<4||dir*(slots[centerI]._c-c)<0?centerI+dir:centerI);
  aimT=now; if(i>=slots.length){ aim=-1; scrollTo({top:yOf(range),behavior:'smooth'}); return; } aim=Math.max(i,0); scrollTo({top:yFor(aim),behavior:'smooth'}); }

/* ---------- the seasons: the label opens into all five, and takes you there ---------- */
const labels=ERAS.map((e,i)=>{ const b=document.createElement('button'); b.textContent=e.ss; b.onclick=()=>{ pend=-1; b.blur(); const L=$('label'); if(PHONE&&!L.classList.contains('open')){ L.classList.add('open'); return; } L.classList.remove('open'); goal=yOf(ERA_AT[i].ps); goalT=performance.now()+6000; scrollTo({top:goal,behavior:'smooth'}); }; $('label').appendChild(b); return b; });

addEventListener('pointerdown',ev=>{ if(!ev.target.closest('#label')) $('label').classList.remove('open'); });   // on a phone the first touch opens the seasons, a touch elsewhere closes them

/* ---------- choose a look: it goes straight to the mirror ---------- */
track.addEventListener('click',ev=>{
  const d=ev.target.closest('.slot'); if(!d||document.body.classList.contains('locked')) return; const i=+d.dataset.i;
  if(Math.abs(slots[i]._c-railX(cur)-VW/2)>slots[0].offsetWidth*.12){ pend=i; scrollTo({top:yFor(i),behavior:'smooth'}); return; }
  wear(i);
});
function wear(i){ pend=-1; SFX.lift(); setTimeout(SFX.mirror,120); openMirror(i); startCam(); }
