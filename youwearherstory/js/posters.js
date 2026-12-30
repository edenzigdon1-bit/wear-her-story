/* ---------- the posters come alive ----------
   the site opens straight on the first era, right after the teaser scrolls away.
   era posters: steam, a page that turns, a circled ad, sketches that fan out, a turning mobile, a blinking light. */
(()=>{
const P=k=>document.querySelector(`.pz[data-k="${k}"]`);

const tick=SFX.tick;
/* split a line into letters that wait to be typed (no jumping layout) */
function prepType(el){ const s=el.textContent; el.innerHTML=[...s].map(c=>`<span class="ch">${c===' '?'&nbsp;':c}</span>`).join(''); el.classList.add('typing'); return el; }
function typeOut(el,delay=0){ const cs=[...el.querySelectorAll('.ch')]; let i=0;
  setTimeout(function step(){ const c=cs[i++]; if(!c) return; c.classList.add('on'); if(c.textContent.trim()) tick(); setTimeout(step,65+Math.random()*55); },delay); }

function loop(){
  if(document.body.classList.contains('locked')&&wearing===null){ requestAnimationFrame(loop); return; }   // wait for the teaser to leave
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
posters.forEach((p,ei)=>{
  const her=p.querySelector('.her'), [id,at]=HERLOOK[ei], L=LOOKS.find(l=>l[0]===id); if(!her||!L) return;
  const box=document.createElement('div'); box.className='htags'; p.appendChild(box);
  const place=()=>{ box.style.left=her.style.left; box.style.top=her.style.top; box.style.height=her.style.height; box.style.width=(her.offsetWidth||her.getBoundingClientRect().width)+'px'; };
  her.complete?place():her.addEventListener('load',place); addEventListener('resize',place);
  L[2].forEach((it,k)=>{ const [x,y,side]=at[k], t=makeTag(id,it,k,side); t.style.top=y*100+'%'; t.style[side==='l'?'right':'left']=(side==='l'?1-x:x)*100+'%';
    t.onclick=ev=>{ if(ev.target.closest('a')) return; const o=!t.classList.contains('open'); box.querySelectorAll('.tag.open').forEach(x=>x.classList.remove('open')); t.classList.toggle('open',o); };
    box.appendChild(t); });
  let hideT=0; const show=()=>{ clearTimeout(hideT); place(); box.classList.add('on'); }, hide=()=>{ hideT=setTimeout(()=>{ box.classList.remove('on'); box.querySelectorAll('.tag.open').forEach(x=>x.classList.remove('open')); },350); };
  [her,box].forEach(el=>{ el.addEventListener('pointerenter',show); el.addEventListener('pointerleave',hide); });
});
})();
