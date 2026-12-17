/* ---------- the posters come alive ----------
   general poster: the lamp switches on, the sofa lands, the title is typed, depth follows the mouse,
   a click on the lamp turns the night on, and the sofa travels into the first era.
   era posters: steam, a page that turns, a circled ad, sketches that fan out, a turning mobile, a blinking light. */
(()=>{
const hero=$('hero'), H1=hero.querySelector('h1');
const P=k=>document.querySelector(`.pz[data-k="${k}"]`);
const sofa=hero.querySelector('.pz[data-k="sofa"]'), lamp=hero.querySelector('.pz[data-k="lamp"]');

/* a very soft typewriter click, made in the browser (silent when the site is muted) */
let AC=null;
function tick(){
  if(typeof tz!=='undefined' && tz.muted) return;
  try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==='suspended') AC.resume();
    const len=Math.floor(AC.sampleRate*.028), b=AC.createBuffer(1,len,AC.sampleRate), d=b.getChannelData(0);
    for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,7);
    const n=AC.createBufferSource(); n.buffer=b;
    const f=AC.createBiquadFilter(); f.type='bandpass'; f.frequency.value=1900+Math.random()*900; f.Q.value=1.4;
    const g=AC.createGain(); g.gain.value=.05;
    n.connect(f); f.connect(g); g.connect(AC.destination); n.start(); }catch(e){}
}
/* split a line into letters that wait to be typed (no jumping layout) */
function prepType(el){ const s=el.textContent; el.innerHTML=[...s].map(c=>`<span class="ch">${c===' '?'&nbsp;':c}</span>`).join(''); el.classList.add('typing'); return el; }
function typeOut(el,delay=0){ const cs=[...el.querySelectorAll('.ch')]; let i=0;
  setTimeout(function step(){ const c=cs[i++]; if(!c) return; c.classList.add('on'); if(c.textContent.trim()) tick(); setTimeout(step,65+Math.random()*55); },delay); }

/* ---------- general poster ---------- */
const small=prepType(H1.querySelector('.t-small'));
lamp.insertAdjacentHTML('beforeend','<i class="glow"></i>');
hero.insertAdjacentHTML('afterbegin','<div id="night"></div><div id="warm"></div>');
const warm=$('warm');
function placeWarm(){ const r=lamp.getBoundingClientRect(), hr=hero.getBoundingClientRect();
  const x=r.left-hr.left+r.width/2, y=r.top-hr.top+r.height*.08;
  warm.style.background=`radial-gradient(circle at ${x}px ${y}px, rgba(255,190,105,.42), rgba(255,170,90,.16) 18vw, transparent 42vw)`; }
const lampOn=v=>hero.classList.toggle('lamp-on',v);
function intro(){
  if(hero.classList.contains('go')) return; hero.classList.add('go'); placeWarm();
  typeOut(small,350);
  [[900,1],[1040,0],[1180,1],[1260,0],[1520,1]].forEach(([ms,v])=>setTimeout(()=>lampOn(!!v),ms));
}
addEventListener('introdone',intro);
if(!document.body.classList.contains('locked')) setTimeout(intro,300);
// click the lamp: night falls; click again: the light comes back
// click the lamp: a click of the switch, the room falls into night and the lamp glows in the dark (like the end of the teaser); click again for day
lamp.addEventListener('click',e=>{ e.stopPropagation(); const night=!hero.classList.contains('night');
  lampOn(false); setTimeout(()=>{ hero.classList.toggle('night',night); lampOn(true); },180); });
addEventListener('resize',placeWarm);

// depth that follows the mouse
let mx=0,my=0,tx=0,ty=0;
addEventListener('pointermove',e=>{ tx=e.clientX/innerWidth*2-1; ty=e.clientY/innerHeight*2-1; });
const DEP=[[H1,-7,-5],[sofa,14,8],[lamp,24,12]];

// the sofa travels from the general poster into the first era
const e1a=P('e1a'), fly=document.createElement('img');
fly.src=sofa.querySelector('img').src; fly.className='flysofa'; fly.alt=''; document.body.appendChild(fly);
let r0=null;
function measure(){ const s=hero.style.transform; hero.style.transform='none'; r0=sofa.querySelector('img').getBoundingClientRect(); hero.style.transform=s; }
addEventListener('resize',()=>{ r0=null; });

function loop(){
  mx+=(tx-mx)*.06; my+=(ty-my)*.06;
  DEP.forEach(([el,ax,ay])=>{ el.style.transform=`translate(${mx*ax}px,${my*ay}px)`; });
  const p=clamp(cur/VH,0,1);
  if(p<=.002||p>=.999||!e1a){ fly.style.opacity=0; sofa.style.visibility=''; if(e1a) e1a.style.opacity=''; }
  else{
    if(!r0) measure();
    const t=e1a.getBoundingClientRect(), h=clamp(cur,0,VH);
    const tw=t.width*.96, th=tw*(r0.height/r0.width), tl=t.left+t.width*.02, tt=t.top-(VH-h)+t.height*.80-th;
    const e=p*p*(3-2*p), L=(a,b)=>a+(b-a)*e;
    Object.assign(fly.style,{left:L(r0.left,tl)+'px',top:L(r0.top,tt)+'px',width:L(r0.width,tw)+'px',height:L(r0.height,th)+'px'});
    const f=clamp((p-.78)/.2,0,1);
    fly.style.opacity=1-f; e1a.style.opacity=f; sofa.style.visibility='hidden';
  }
  // era posters: type "The One Where" when the poster arrives
  document.querySelectorAll('.poster .nm .the.typing:not(.done)').forEach(el=>{ const r=el.getBoundingClientRect();
    if(r.left<innerWidth*.75 && r.right>0 && r.top<innerHeight){ el.classList.add('done'); typeOut(el,250); } });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- era posters ---------- */
document.querySelectorAll('.poster .nm .the').forEach(prepType);
const add=(k,html)=>{ const d=P(k); if(d) d.insertAdjacentHTML('beforeend',html); return d; };
// era 1: steam from the cup, the waitress pad turns a page
add('e1a','<div class="steam" style="left:64%;top:33%"><i></i><i></i><i></i></div>');
const pad=add('e1b','<div class="page"></div>');
// all of these play by themselves, quietly in the background
const visible=el=>{ const r=el.getBoundingClientRect(); return r.right>0 && r.left<innerWidth; };
if(pad) setInterval(()=>{ if(!visible(pad)) return; const pg=pad.querySelector('.page'); pg.classList.remove('turn'); void pg.offsetWidth; pg.classList.add('turn'); },4800);
// era 2: a job ad gets circled, again and again
const paper=add('e2a',`<svg class="circle" viewBox="0 0 100 100" preserveAspectRatio="none"><path pathLength="1" vector-effect="non-scaling-stroke" d="M40.5 58.5 C 39 52, 30 51, 25.5 54.5 C 21 58, 22.5 65.5, 29 67.5 C 35.5 69.5, 42 66.5, 41.5 60.5 C 41.2 57.5, 38 55, 34 55.2"/></svg>`);
if(paper) setInterval(()=>{ if(!visible(paper)) return; paper.classList.remove('circled','fade'); void paper.offsetWidth; paper.classList.add('circled');
  setTimeout(()=>paper.classList.add('fade'),4600); },6200);
// era 3: the sketches fan out and close (CSS loop)
const sk=P('e3a');
if(sk){ const src=sk.querySelector('img').src; sk.insertAdjacentHTML('afterbegin',`<img class="fan f1" src="${src}" alt=""><img class="fan f2" src="${src}" alt="">`); }
// era 4: the mobile keeps turning (CSS); era 5: the answering machine light blinks
add('e5b','<i class="led" style="left:67.4%;top:49.5%"></i>');

/* ---------- Rachel's outfit: hover to see where it is from ---------- */
const HERLOOK=['21','08','62','27','07'];   // the rail look Rachel wears on each era poster
document.querySelectorAll('.poster').forEach((p,ei)=>{
  const her=p.querySelector('.her'), L=LOOKS.find(l=>l[0]===HERLOOK[ei]); if(!her||!L) return;
  const box=document.createElement('div'); box.className='htags'; p.appendChild(box);
  const place=()=>{ box.style.left=her.style.left; box.style.top=her.style.top; box.style.height=her.style.height; box.style.width=(her.offsetWidth||her.getBoundingClientRect().width)+'px'; };
  her.complete?place():her.addEventListener('load',place); addEventListener('resize',place);
  L[2].forEach(([it,br,q,y],k)=>{
    const t=document.createElement('div'); t.className='tag l'+(WORKED.has(br)?' worked':''); t.style.top=((.17+y*.78)*100)+'%';
    const href=PROD[L[0]+':'+k]||URL[br](encodeURIComponent(q));
    const note=WORKED.has(br)?`<span class="w">${br===LV?'Her Paris job offer':'Rachel worked here'}</span>`:'';
    t.innerHTML=`<span class="str"></span><span class="tk"><img class="lg${TALL.has(br)?' tall':''}" src="${logo(br)}" alt="${br}"><span class="more"><span class="it">${q}</span>${note}<a class="go" href="${href}" target="_blank" rel="noopener">${PROD[L[0]+':'+k]?'Shop it':'Find it'} at ${br} →</a></span></span>`;
    t.onclick=ev=>{ if(ev.target.closest('a')) return; const o=!t.classList.contains('open'); box.querySelectorAll('.tag.open').forEach(x=>x.classList.remove('open')); t.classList.toggle('open',o); };
    box.appendChild(t); });
  let hideT=0; const show=()=>{ clearTimeout(hideT); place(); box.classList.add('on'); }, hide=()=>{ hideT=setTimeout(()=>{ box.classList.remove('on'); box.querySelectorAll('.tag.open').forEach(x=>x.classList.remove('open')); },350); };
  [her,box].forEach(el=>{ el.addEventListener('pointerenter',show); el.addEventListener('pointerleave',hide); });
});
})();
