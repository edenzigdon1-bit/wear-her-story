/* ---------- build ---------- */
const SLOTS=[]; ERAS.forEach((e,ei)=>LOOKS.filter(l=>l[1]===ei).forEach(l=>SLOTS.push({era:ei,look:l})));
const track=$('track'), posters=[], slots=[];
ERAS.forEach((e,ei)=>{
  const p=document.createElement('div'); p.className='poster';
  const [a,...rest]=e.nm.split(' '); const tail=e.nm.replace(/^The One\s*/,'');
  p.innerHTML=`<div class="nm"><span class="the">The One</span>${tail}</div>`+
    EAR[ei].map(([k,l,t,w,r])=>`<div class="pz" style="left:${l}vw;top:${t}vh;width:${w}vh;transform:rotate(${r}deg)"><img src="${prop(k)}" alt="" draggable="false"></div>`).join('')+
    (HER[ei]?`<img class="her" src="assets/rachel/${HER[ei]}.webp" alt="Rachel" style="left:60vw">`:'');
  track.appendChild(p); posters.push(p);
  SLOTS.filter(s=>s.era===ei).forEach(s=>{
    const i=slots.length, d=document.createElement('div'); d.className='slot'; d.dataset.i=i; d.setAttribute('data-dwell','');
    const [cx,t,sw]=FIT[s.look[0]]||[.5,0,.6];
    d.innerHTML=`<div class="g"><div class="fig" data-cx="${cx}" data-t="${t}" data-sw="${sw}"><img class="hgr" src="assets/hanger-body.png" alt="" draggable="false"><svg class="hook" aria-hidden="true"><path class="h1"/><path class="h2"/></svg><img class="look" src="${look(s.look[0])}" alt="" draggable="false"></div></div>`;
    track.appendChild(d); slots.push(d);
    const im=d.querySelector('.look'); if(im.complete) hang(d); else im.onload=()=>hang(d);
  });
});
// general poster: the real objects of all five eras around the title
HZ.forEach(([k,l,t,w,r],n)=>{ const d=document.createElement('div'); d.className='pz'; d.dataset.d=(n%3)+1;
  d.style.cssText=`left:${l}vw;top:${t}vh;width:${w}vh;transform:rotate(${r}deg)`; d.innerHTML=`<img src="${prop(k)}" alt="" draggable="false">`; $('hero').appendChild(d); });

/* ---------- the hanger: a black wooden hanger hidden behind the garment, and its silver hook
   rising from the collar and curling over the rod, so every look really hangs on the rail ---------- */
const NECK=0.496, DROP=3.4, ROD_C=0.25, ROD_TOP=-0.4, R=0.5;   // vh: collar below rod centre, rod centre and rod top in .g, curl radius
function hang(d){
  const fig=d.querySelector('.fig'), im=fig.querySelector('.look'), body=fig.querySelector('.hgr'), hook=fig.querySelector('.hook'); if(!im.offsetWidth) return;
  const vh=innerHeight/100, cx=+fig.dataset.cx, t=+fig.dataset.t, sw=+fig.dataset.sw;
  const W=im.offsetWidth, Wh=sw*0.94*W, gTop=t*im.offsetHeight, x=cx*W;
  const mt=ROD_C*vh+DROP*vh-gTop; fig.style.marginTop=mt+'px';
  const woodTop=gTop+0.5*vh; body.style.width=Wh+'px'; body.style.left=(x-NECK*Wh)+'px'; body.style.top=woodTop+'px';
  // the hook: the wire comes up in front of the rod, curls over its top and disappears behind it
  const yt=ROD_TOP*vh-mt, r=R*vh, top=yt-r-0.3*vh, hgt=woodTop+0.6*vh-top, left=x-2*r-0.3*vh, wid=2*r+0.6*vh;
  hook.style.left=left+'px'; hook.style.top=top+'px'; hook.setAttribute('width',wid); hook.setAttribute('height',hgt); hook.setAttribute('viewBox',`0 0 ${wid} ${hgt}`);
  const X=x-left, Yt=yt-top;
  const p=`M${X} ${hgt} L${X} ${Yt} A${r} ${r} 0 0 0 ${X-2*r} ${Yt+0.15*vh}`;
  hook.querySelectorAll('path').forEach(e=>e.setAttribute('d',p));
}
addEventListener('resize',()=>slots.forEach(hang));

/* ---------- layout along the timeline ---------- */
let VW,VH,range,G=[],ERA_AT=[];
function layout(){
  VW=innerWidth; VH=innerHeight; const PW=VW*.86, SW=Math.max(VH*.36,VW*.22), GAP=VW*.42;
  let x=0; G=[]; ERA_AT=[];
  ERAS.forEach((e,ei)=>{
    const p=posters[ei]; p.style.left=x+'px'; p.style.width=VW+'px';
    const ps=x; x+=PW+SW*.5;
    const mine=slots.filter((d,i)=>SLOTS[i].era===ei);
    let first=null,last=null;
    mine.forEach(d=>{ d.style.left=(x-SW/2)+'px'; d.style.width=SW+'px'; d._c=x; if(first===null) first=x; last=x; x+=SW; });
    ERA_AT.push({ps,first,last});
    x=last+(ei<ERAS.length-1?GAP:0);
  });
  range=ERA_AT[ERAS.length-1].last-VW/2;
  track.style.width=(range+VW)+'px';
  $('spacer').style.height=(VH*2+range)+'px';
}
layout();

/* ---------- colour between worlds ---------- */
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const COL=ERAS.map(e=>hex(e.c));
function eraColor(c){
  for(let i=0;i<ERAS.length-1;i++){
    const a=ERA_AT[i], b=ERA_AT[i+1];
    if(c<=a.last) return [COL[i],i];
    if(c<b.ps+VW*.5){ const t=clamp((c-a.last)/(b.ps+VW*.5-a.last),0,1), k=t*t*(3-2*t);
      return [COL[i].map((v,j)=>v+(COL[i+1][j]-v)*k), k<.5?i:i+1]; }
  }
  return [COL[ERAS.length-1],ERAS.length-1];
}

/* ---------- smooth scroll loop ---------- */
let cur=0, lastEra=-1, sel=-1, wearing=null, centerI=-1;
const hero=$('hero'), stage=$('stage'), cone=document.querySelector('#light .cone'), vig=document.querySelector('#light .vig');
const hz=[...hero.querySelectorAll('.pz')];
function frame(){
  const target=scrollY; cur+=(target-cur)*.085; if(Math.abs(target-cur)<.1) cur=target;
  const h=clamp(cur,0,VH);
  hero.style.transform=`translate3d(0,${-h}px,0)`;
  hz.forEach(d=>d.style.translate=`0 ${-(cur*.18*d.dataset.d)}px`);
  stage.style.transform=`translate3d(0,${VH-h}px,0)`;
  const x=clamp(cur-VH,0,range); track.style.transform=`translate3d(${-x}px,0,0)`;
  const c=x+VW/2, [rgb,ei]=eraColor(c);
  stage.style.background=`rgb(${rgb.map(Math.round).join(',')})`;
  document.documentElement.style.setProperty('--era',`rgb(${rgb.map(Math.round).join(',')})`);
  if(ei!==lastEra){ lastEra=ei; $('lSS').textContent=ERAS[ei].ss; $('lNM').textContent=ERAS[ei].nm; }
  $('label').style.opacity=cur>VH*.6?1:0;
  // spotlight: the look in the middle steps forward
  const SW=slots[0].offsetWidth; let best=1e9; centerI=-1;
  slots.forEach((d,i)=>{ const dd=Math.abs(d._c-c)/SW; if(dd<best){best=dd;centerI=i;}
    if(dd>2.6) return;
    const k=Math.max(0,1-dd), s=.84+.2*k, b=.58+.42*k;
    d.firstChild.style.transform=`translateX(-50%) scale(${s})`; d.firstChild.style.filter=`brightness(${b}) saturate(${.75+.25*k})`; });
  const lit=clamp(1.3-best,0,1); cone.style.opacity=lit; vig.style.opacity=.35+.65*lit;
  if(sel>=0 && Math.abs(slots[sel]._c-c)>SW*.4) closeAsk();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
addEventListener('resize',()=>{ layout(); });

// settle gently onto the nearest look when the scrolling stops
let idleT=0;
addEventListener('scroll',()=>{ clearTimeout(idleT); idleT=setTimeout(snap,220); },{passive:true});
function yFor(i){ return VH+slots[i]._c-VW/2; }
function snap(){ if(document.body.classList.contains('locked')||cur<VH) return; const SW=slots[0].offsetWidth, c=scrollY-VH+VW/2;
  let bi=-1,bd=1e9; slots.forEach((d,i)=>{ const dd=Math.abs(d._c-c); if(dd<bd){bd=dd;bi=i;} });
  if(bi>=0 && bd<SW*.55 && bd>2) scrollTo({top:yFor(bi),behavior:'smooth'}); }
// horizontal trackpad gestures move the rail too
addEventListener('wheel',ev=>{ if(Math.abs(ev.deltaX)>Math.abs(ev.deltaY)&&!document.body.classList.contains('locked')) scrollBy(0,ev.deltaX); },{passive:true});
addEventListener('keydown',ev=>{ if(document.body.classList.contains('locked')) { if(ev.key==='Escape'&&wearing!==null) closeMirror(); return; }
  if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ ev.preventDefault(); step(ev.key==='ArrowRight'?1:-1); }
  if(ev.key==='Escape') closeAsk(); });
function step(dir){ if(scrollY<VH*.9){ if(dir>0) scrollTo({top:VH,behavior:'smooth'}); return; }
  const c=scrollY-VH+VW/2; let i=centerI; if(i<0) i=0; else if(Math.abs(slots[i]._c-c)<4||dir*(slots[i]._c-c)<0) i+=dir; scrollTo({top:yFor(clamp(i,0,slots.length-1)),behavior:'smooth'}); }

/* ---------- choose a look ---------- */
track.addEventListener('click',ev=>{
  const d=ev.target.closest('.slot'); if(!d) return; const i=+d.dataset.i;
  const c=scrollY-VH+VW/2;
  if(Math.abs(slots[i]._c-c)>8){ closeAsk(); scrollTo({top:yFor(i),behavior:'smooth'}); setTimeout(()=>openAsk(i),700); return; }
  openAsk(i);
});
function openAsk(i){ sel=i; const a=$('ask');
  // the question sits just under the look, never on it
  const r=slots[i].querySelector('.look').getBoundingClientRect(), half=a.offsetHeight/2||28;
  a.style.top=Math.min(r.bottom+half+0.025*innerHeight, innerHeight-half-0.02*innerHeight)+'px'; a.classList.add('on'); }
function closeAsk(){ sel=-1; $('ask').classList.remove('on'); }
$('no').onclick=closeAsk;
$('yes').onclick=async()=>{ const i=sel; closeAsk(); startCam(); openMirror(i); };
