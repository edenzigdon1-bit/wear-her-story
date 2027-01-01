/* ---------- the posters come alive ----------
   the site opens straight on the first era, right after the teaser scrolls away.
   the things that hang in each era move in things.js. */
(()=>{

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
/* ---------- Rachel's outfit: hover to see where it is from ---------- */
posters.forEach((p,ei)=>{
  const her=p.querySelector('.her'), [id,at]=HERLOOK[ei], L=LOOKS.find(l=>l[0]===id); if(!her||!L) return;
  const box=document.createElement('div'); box.className='htags'; p.appendChild(box);
  const film=p.querySelector('.herv'), now=()=>film&&p.classList.contains('live');      // the film of her, when it is the one you see (her.js)
  const place=()=>{ const s=(now()?film:her).style; box.style.left=s.left; box.style.top=s.top; box.style.height=s.height; box.style.width=now()?s.width:(her.offsetWidth||her.getBoundingClientRect().width)+'px'; pin(); };
  const pin=()=>[...box.children].forEach((t,k)=>{ const [x,y]=now()?HERV[ei].at[k]:at[k], side=at[k][2]; t.style.top=y*100+'%'; t.style[side==='l'?'right':'left']=(side==='l'?1-x:x)*100+'%'; });
  p._tags=()=>place();
  her.complete?place():her.addEventListener('load',place); addEventListener('resize',place);
  L[2].forEach((it,k)=>{ const t=makeTag(id,it,k,at[k][2]);
    t.onclick=ev=>{ if(ev.target.closest('a')) return; const o=!t.classList.contains('open'); box.querySelectorAll('.tag.open').forEach(x=>x.classList.remove('open')); t.classList.toggle('open',o); };
    box.appendChild(t); });
  pin();
  let hideT=0; const show=()=>{ clearTimeout(hideT); place(); box.classList.add('on'); }, hide=()=>{ hideT=setTimeout(()=>{ box.classList.remove('on'); box.querySelectorAll('.tag.open').forEach(x=>x.classList.remove('open')); },350); };
  [her,box,film].forEach(el=>{ if(!el) return; el.addEventListener('pointerenter',show); el.addEventListener('pointerleave',hide); });
});
})();
