/* ---------- teaser → doors → poster ---------- */
const teaser=$('teaser');
const CUTS=ERAS.map((e,ei)=>`<div class="cut" style="background:${e.c}"><span class="ss">${e.ss}</span><img class="obj" src="${prop(EAR[ei][0][0])}" alt=""><img class="obj2" src="${prop(EAR[ei][1][0])}" alt=""><div class="huge">${e.nm.replace(/^The One\s*/,'')}</div></div>`);
teaser.innerHTML=CUTS.join('')+`<div class="cut title"><h1><span class="t-small">The One Where You</span><span class="t-big">Wear Her Story</span></h1></div>`;
function runTeaser(){
  const cuts=[...teaser.children]; let t=200;
  cuts.forEach((c,i)=>{ const last=i===cuts.length-1; setTimeout(()=>{ cuts.forEach(x=>x.classList.remove('on')); c.classList.add('on'); },t); t+=last?2600:1150; });
  setTimeout(()=>{ teaser.classList.add('gone'); setTimeout(()=>$('doors').classList.add('open'),500); },t);
  setTimeout(()=>{ $('doors').classList.add('gone'); document.body.classList.remove('locked'); },t+2300);
}
$('play').onclick=()=>{ playTheme(); $('intro').classList.add('gone'); scrollTo(0,0); runTeaser(); };

/* ---------- opening theme: plays if an audio file named theme.mp3 sits next to this page ---------- */
const A=$('theme'), SB=$('sound');
const S_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>', S_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
function playTheme(){ A.volume=.6; A.play().then(()=>{ SB.hidden=false; SB.innerHTML=S_ON; }).catch(()=>{}); }
SB.onclick=()=>{ if(A.paused){ A.play(); SB.innerHTML=S_ON; } else { A.pause(); SB.innerHTML=S_OFF; } };
history.scrollRestoration='manual';
