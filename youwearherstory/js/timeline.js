/* ---------- build ---------- */
const SLOTS=[]; ERAS.forEach((e,ei)=>LOOKS.filter(l=>l[1]===ei).forEach(l=>SLOTS.push({era:ei,look:l})));
const track=$('track'), posters=[], slots=[];
ERAS.forEach((e,ei)=>{
  const p=document.createElement('div'); p.className='poster'+([1,3,4].includes(ei)?' dark':'');
  const [sm,bg,tl,tt]=PT[ei], H=HER[ei];
  p.innerHTML=`<div class="nm" style="left:${tl}vw;top:${tt}vh"><span class="the">${sm}</span>${bg}</div>`+
    EAR[ei].map(([k,l,t,w,r,p])=>`<div class="pz${p?' p':''}" data-k="${k}" style="left:${l}vw;top:${t}vh;width:${w}vh;transform:rotate(${r}deg)${p?`;--l:${p[0]}vw;--t:${p[1]}vh;--w:${p[2]}vw`:''}"><img src="${prop(k)}?v=${VER}" alt="" draggable="false"></div>`).join('')+
    (H?`<img class="her" src="assets/rachel/${H[0]}.webp?v=${VER}" alt="Rachel" style="left:${H[1]}vw;top:${H[2]}vh;height:${H[3]}vh">`:'');
  track.appendChild(p); posters.push(p);
  SLOTS.filter(s=>s.era===ei).forEach(s=>{
    const i=slots.length, k=s.look[0], d=document.createElement('div'); d.className='slot'; d.dataset.i=i;
    d.innerHTML=`<div class="g"><img class="look" src="${onRail(k)}" style="height:${(62/(1-HG[k])).toFixed(2)}vh" alt="${s.look[2].map(x=>x[2]).join(', ')}" decoding="async" draggable="false"></div>`;
    track.appendChild(d); slots.push(d);
    // if a picture fails, fetch it again
    const im=d.querySelector('.look'); let tries=0;
    im.addEventListener('load',()=>d.classList.add('ready'));
    im.addEventListener('error',()=>{ if(tries++<4) setTimeout(()=>{ im.src=onRail(k)+'&r='+tries; },600*tries); });
    if(im.complete && im.naturalWidth) d.classList.add('ready');
  });
});
// the things that hang on the rod
const things=THINGS.map(([k,era,h,o,ph])=>{ const d=document.createElement('div'); d.className='hang th-'+k; d.innerHTML=`<img src="${prop(k)}?v=${VER}" alt="" decoding="async" draggable="false">`; track.appendChild(d); return Object.assign(d,{_t:{k,era,h,o,ph}}); });
// the rail ends with an empty hanger: the next look is yours
const end=document.createElement('div'); end.className='poster end';
end.innerHTML=`<div class="nm"><span class="the">The One Where You</span>Take It<br>From Here</div>
  <div class="yours"><img src="assets/hanger-empty.webp?v=${VER}" alt="An empty hanger" draggable="false"></div>
  <div class="links"><a class="btn" href="story.html">The story</a></div>`;
track.appendChild(end);
// general poster: the real objects of all five eras around the title
HZ.forEach(([k,l,t,w,r],n)=>{ const d=document.createElement('div'); d.className='pz'; d.dataset.d=(n%3)+1; d.dataset.k=k;
  d.style.cssText=`left:${l}vw;top:${t}vh;width:${w}vh;transform:rotate(${r}deg)`; d.innerHTML=`<img src="${prop(k)}?v=${VER}" alt="" draggable="false">`; $('hero').appendChild(d); });

/* ---------- layout along the timeline ---------- */
const PACE=1.35;                       // how far the rail travels for every pixel of scrolling
let tall=false;                         // a phone held upright
let VW,VH,range,ERA_AT=[],endX=0;
function layout(){
  VW=innerWidth; VH=innerHeight; tall=VW<=VH; const PW=VW*1.04, SW=Math.max(VH*.36,VW*.22), GAP=VW*.42;
  let x=0; ERA_AT=[];
  ERAS.forEach((e,ei)=>{
    const p=posters[ei]; p.style.left=x+'px'; p.style.width=VW+'px';
    const ps=x; x+=PW+SW*.5;
    things.forEach(d=>{ const {era,h,o,ph}=d._t; if(era!==ei) return; d._h=tall&&ph?ph[1]:h; d.firstChild.style.height=d._h+'vh'; if(o.at===undefined) return; d._c=ps+(tall&&ph?ph[0]:o.at)*VW/100; const w=VH*d._h/100*.7; d.style.left=(d._c-w/2)+'px'; d.style.width=w+'px'; });
    const mine=slots.filter((d,i)=>SLOTS[i].era===ei);
    let first=null,last=null;
    // looks share the rod, and the keys come after the last one
    let half=SW/2; x-=half; const put=(d,w)=>{ x+=w/2; d.style.left=(x-w/2)+'px'; d.style.width=w+'px'; d._c=x; if(first===null) first=x; last=x; x+=w/2; }, extra=n=>things.forEach(d=>{ if(d._t.era===ei&&d._t.o.after===n){ x+=SW*(d._t.o.pad||0); put(d,SW*d._t.o.room); } });
    extra(-1); mine.forEach((d,n)=>{ put(d,SW); extra(n); });
    ERA_AT.push({ps,first,last});
    x=last+(ei<ERAS.length-1?GAP:0);
  });
  endX=ERA_AT[ERAS.length-1].last+SW*.75; end.style.left=endX+'px'; end.style.width=VW+'px'; range=endX;
  track.style.width=(range+VW)+'px';
  $('spacer').style.height=(VH*2+range/PACE)+'px';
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

/* ---------- smooth scroll loop ---------- */
let cur=0, lastEra=-1, pend=-1, frT=0, wearing=null, centerI=-1, peek=0;
const railX=y=>clamp((y-VH)*PACE,0,range), yOf=x=>VH+x/PACE;   // scroll position <-> place on the rail
const hero=$('hero'), stage=$('stage'), cone=document.querySelector('#light .cone'), vig=document.querySelector('#light .vig');
const hz=[...hero.querySelectorAll('.pz')];
function frame(now){
  const dt=Math.min(.1,(now-frT)/1000||.016); frT=now;
  const target=scrollY; cur+=(target-cur)*(1-Math.exp(-dt*5.2)); if(Math.abs(target-cur)<.1) cur=target;
  const h=clamp(cur+peek*VH,0,VH);
  hero.style.transform=`translate3d(0,${-h}px,0)`;
  hz.forEach(d=>d.style.translate=`0 ${-(cur*.18*d.dataset.d)}px`);
  stage.style.transform=`translate3d(0,${VH-h}px,0)`;
  const x=railX(cur); track.style.transform=`translate3d(${-x}px,0,0)`;
  const c=x+VW/2, [rgb,ei,out=0]=eraColor(c);
  stage.style.background=`rgb(${rgb.map(Math.round).join(',')})`;
  document.documentElement.style.setProperty('--era',`rgb(${rgb.map(Math.round).join(',')})`);
  if(ei!==lastEra){ lastEra=ei; labels.forEach((b,i)=>b.classList.toggle('now',i===ei)); }
  $('label').classList.toggle('on',cur>VH*.6&&out<.5&&wearing===null);
  // spotlight: the look in the middle steps forward
  const SW=slots[0].offsetWidth; let best=1e9; centerI=-1;
  const cloth=typeof RAIL!=='undefined'&&RAIL&&RAIL.draw(x,dt,now,h/VH);
  slots.forEach((d,i)=>{ const dd=Math.abs(d._c-c)/SW; if(dd<best){best=dd;centerI=i;}
    if(cloth||dd>2.6) return;
    const k=Math.max(0,1-dd), s=.84+.2*k, b=.58+.42*k;
    d.firstChild.style.transform=`translateX(-50%) scale(${s})`; d.firstChild.style.filter=`brightness(${b}) saturate(${.75+.25*k})`; });
  const lit=clamp(1.3-best,0,1); cone.style.opacity=lit; vig.style.opacity=.35+.65*lit;
  if(pend>=0 && Math.abs(slots[pend]._c-c)<SW*.04){ const i=pend; pend=-1; wear(i); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
addEventListener('wheel',()=>{ pend=-1; },{passive:true});   // scrolling on changes your mind
// a resize keeps you in front of the same look
addEventListener('resize',()=>{ const i=wearing!==null?wearing:centerI, on=i>=0&&cur>VH&&Math.abs(slots[i]._c-railX(cur)-VW/2)<slots[0].offsetWidth*.5, part=range?railX(cur)/range:0, past=cur>VH; layout();
  if(past){ cur=on?yFor(i):yOf(part*range); scrollTo(0,cur); } });

// settle gently onto the nearest look when the scrolling stops
let idleT=0;
addEventListener('scroll',()=>{ clearTimeout(idleT); idleT=setTimeout(snap,220); },{passive:true});
function yFor(i){ return yOf(slots[i]._c-VW/2); }
function snap(){ if(document.body.classList.contains('locked')||cur<VH) return; const SW=slots[0].offsetWidth, c=railX(scrollY)+VW/2;
  let bi=-1,bd=1e9; slots.forEach((d,i)=>{ const dd=Math.abs(d._c-c); if(dd<bd){bd=dd;bi=i;} });
  if(bi>=0 && bd<SW*.55 && bd>2) scrollTo({top:yFor(bi),behavior:'smooth'}); }
// horizontal trackpad gestures move the rail too
addEventListener('wheel',ev=>{ if(Math.abs(ev.deltaX)>Math.abs(ev.deltaY)&&!document.body.classList.contains('locked')) scrollBy(0,ev.deltaX); },{passive:true});
addEventListener('keydown',ev=>{ if(document.body.classList.contains('locked')) { if(wearing!==null){ if(ev.key==='Escape') closeMirror(); if(ev.key==='ArrowRight') wearNext(1); if(ev.key==='ArrowLeft') wearNext(-1); } return; }
  if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ ev.preventDefault(); step(ev.key==='ArrowRight'?1:-1); }
  if(ev.key==='Enter'&&document.activeElement===document.body&&centerI>=0&&cur>VH&&Math.abs(slots[centerI]._c-railX(cur)-VW/2)<slots[0].offsetWidth*.3){ ev.preventDefault(); wear(centerI); }
  if(ev.key==='Escape') pend=-1; });
let aim=-1, aimT=0;                    // quick presses add up instead of getting lost
function step(dir){ pend=-1; if(scrollY<VH*.9){ if(dir>0) scrollTo({top:VH,behavior:'smooth'}); return; }
  const now=performance.now(), c=railX(scrollY)+VW/2; let i=now-aimT<900&&aim>=0?aim+dir:(Math.abs(slots[centerI]._c-c)<4||dir*(slots[centerI]._c-c)<0?centerI+dir:centerI);
  aimT=now; if(i>=slots.length){ aim=-1; scrollTo({top:yOf(range),behavior:'smooth'}); return; } aim=Math.max(i,0); scrollTo({top:yFor(aim),behavior:'smooth'}); }

/* ---------- the seasons: the label opens into all five, and takes you there ---------- */
const labels=ERAS.map((e,i)=>{ const b=document.createElement('button'); b.textContent=e.ss; b.onclick=()=>{ pend=-1; b.blur(); scrollTo({top:yOf(ERA_AT[i].ps),behavior:'smooth'}); }; $('label').appendChild(b); return b; });

/* ---------- choose a look: it goes straight to the mirror ---------- */
track.addEventListener('click',ev=>{
  const d=ev.target.closest('.slot'); if(!d||document.body.classList.contains('locked')) return; const i=+d.dataset.i;
  if(Math.abs(slots[i]._c-railX(cur)-VW/2)>slots[0].offsetWidth*.12){ pend=i; scrollTo({top:yFor(i),behavior:'smooth'}); return; }
  wear(i);
});
function wear(i){ pend=-1; SFX.lift(); setTimeout(SFX.mirror,120); openMirror(i); startCam(); }
