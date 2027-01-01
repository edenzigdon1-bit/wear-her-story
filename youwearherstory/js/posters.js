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
    t.onclick=ev=>{ if(ev.target.closest('a')) return; const o=!t.classList.contains('open'); shut(); if(o){ t.classList.add('open','still'); inside(t); t.classList.remove('open'); void t.offsetWidth; t.classList.remove('still'); t.classList.add('open'); } };
    box.appendChild(t); });
  pin();
  // a ticket near the edge, or an open one, moves in until all of it is on the screen
  function inside(t){ t.style.translate='none'; const r=t.getBoundingClientRect(), P=p.getBoundingClientRect(), dx=r.left-P.left<8?8-(r.left-P.left):Math.min(0,innerWidth-8-(r.right-P.left)); t.style.translate=dx?dx+'px 0':'none'; }
  function shut(){ box.querySelectorAll('.tag.open').forEach(x=>{ x.classList.remove('open'); x.classList.add('still'); inside(x); x.classList.remove('still'); }); }
  let hideT=0; const show=()=>{ clearTimeout(hideT); place(); [...box.children].forEach(t=>{ if(!t.classList.contains('open')) inside(t); }); box.classList.add('on'); }, hide=()=>{ hideT=setTimeout(()=>{ box.classList.remove('on'); shut(); },350); };
  const mouse=f=>e=>{ if(e.pointerType!=='touch') f(); };
  [her,box,film].forEach(el=>{ if(!el) return; el.addEventListener('pointerenter',mouse(show)); el.addEventListener('pointerleave',mouse(hide)); });
  // a finger cannot hover: the tickets come out by themselves when she stands in front of you, and a touch on her puts them away or brings them back
  if(PHONE){ let t0=0, off=false; [her,film].forEach(el=>el&&el.addEventListener('click',()=>{ off=box.classList.contains('on'); off?hide():show(); }));
    setInterval(()=>{ const d=Math.abs(p.getBoundingClientRect().left)/innerWidth, free=wearing===null&&!document.body.classList.contains('locked'), on=box.classList.contains('on');
      if(!free||d>.4){ t0=0; off=false; if(on) hide(); } else if(d<.2&&!on&&!off){ t0++; if(t0>3) show(); } },200); }
});
})();
