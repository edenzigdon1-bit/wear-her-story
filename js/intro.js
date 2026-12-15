/* ---------- teaser: the Friends opening, focused on Rachel ----------
   At 20.3 s the frame is pushed right and a green screen comes in from the left.
   The green is the site itself: wherever the video is green, the page shows through.
   The song keeps playing under the site until the video ends. */
const tz=$('tz'), skipB=$('skip'), SB=$('sound');
const SKIP_TO=19.9;
// how much of the frame width is green, measured from the video: [time, fraction]
const GREEN=[[20.32,0],[20.333,.35],[21.6,.968],[21.62,1]];
function greenAt(t){
  if(t<GREEN[0][0]) return 0;
  for(let i=1;i<GREEN.length;i++){ const [t1,g1]=GREEN[i]; if(t<=t1){ const [t0,g0]=GREEN[i-1]; return g0+(g1-g0)*(t-t0)/(t1-t0); } }
  return 1;
}
function revealFrame(){
  const t=tz.currentTime, g=greenAt(t);
  // the video fills the screen like object-fit:cover, so map the green edge to screen pixels
  const vw=innerWidth, vh=innerHeight, dw=Math.max(vw,vh*16/9), ox=(vw-dw)/2, edge=clamp(ox+g*dw,0,vw);
  tz.style.clipPath=edge>0?`inset(0 0 0 ${edge}px)`:'none';
  skipB.classList.toggle('on',t<SKIP_TO-.3 && !tz.paused);
  if(g>=1 && !tz.classList.contains('done')){ tz.classList.add('done'); document.body.classList.remove('locked'); }
  if(!tz.ended) requestAnimationFrame(revealFrame);
}
tz.addEventListener('ended',()=>{ SB.hidden=true; skipB.classList.remove('on'); tz.classList.add('done'); document.body.classList.remove('locked'); });

$('play').onclick=()=>{
  scrollTo(0,0); $('intro').classList.add('gone');
  tz.currentTime=0; tz.muted=false; tz.classList.add('on');
  tz.play().then(()=>{ SB.hidden=false; SB.innerHTML=S_ON; requestAnimationFrame(revealFrame); })
    .catch(()=>{ tz.classList.add('done'); document.body.classList.remove('locked'); });
};
skipB.onclick=()=>{ tz.currentTime=SKIP_TO; skipB.classList.remove('on'); };

/* ---------- sound on / off, in the site's own language ---------- */
const S_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>', S_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
SB.onclick=()=>{ tz.muted=!tz.muted; SB.innerHTML=tz.muted?S_OFF:S_ON; };
history.scrollRestoration='manual';
