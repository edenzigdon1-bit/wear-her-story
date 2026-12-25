/* the yellow marker: five strokes, drawn when the words come into view */
(()=>{
const D={ // shape: [path in a 100 x 100 box, thickness as a share of the letter height]
  swipe:['M3 56 C 25 47, 60 60, 97 50',.86],
  zig:['M3 36 C 40 28, 70 32, 97 27 C 70 44, 30 46, 5 58 C 40 52, 70 56, 96 52 C 70 70, 35 70, 8 78',.42],
  under:['M2 92 C 30 84, 62 97, 98 86',.2],
  twice:['M2 88 C 35 82, 70 86, 98 82 C 74 92, 45 93, 20 100',.13],
  ring:['M58 6 C 22 -2, 0 22, 1 52 C 2 88, 34 104, 62 99 C 92 94, 102 66, 98 42 C 94 12, 62 0, 34 7',.12]
};
const seen=new IntersectionObserver(E=>E.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('on'); seen.unobserve(e.target); } }),{rootMargin:'0px 0px -12% 0px'});
function draw(m){ const [d,w]=D[m.dataset.m||'swipe'], fs=parseFloat(getComputedStyle(m).fontSize), W=m.offsetWidth, H=fs*1.25, px=fs*(m.dataset.m==='ring'?.34:.12), T=fs*w;
  let i=0; const p=d.replace(/-?\d+(\.\d+)?/g,n=>(i++%2? +n/100*H : +n/100*(W+2*px)).toFixed(1));   // real pixels, so the stroke keeps its thickness and length
  let s=m.querySelector('svg'); if(!s){ m.insertAdjacentHTML('afterbegin','<svg aria-hidden="true"><path/></svg>'); s=m.querySelector('svg'); }
  s.style.cssText=`left:${-px}px;top:${(m.offsetHeight-H)/2}px;width:${W+2*px}px;height:${H}px`; const q=s.firstChild; q.setAttribute('d',p); q.style.strokeWidth=T.toFixed(1)+'px'; const l=Math.ceil(q.getTotalLength())+2; q.style.setProperty('--l',l); }
const all=[...document.querySelectorAll('.mk')], go=()=>all.forEach(draw);
document.fonts.ready.then(()=>{ go(); all.forEach(m=>seen.observe(m)); }); addEventListener('resize',go);
})();
