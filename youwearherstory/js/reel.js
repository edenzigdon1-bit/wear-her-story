/* ---------- a film that goes round ----------
   The films do not end where they begin, so the last picture stays for a moment and melts into the first one.
   Silent, and never fetched before somebody is near it. Used by Rachel on the posters (her.js) and by the place in the mirror (mirror.js). */
function reel(src,hold,fade){
  const v=document.createElement('video'); v.muted=true; v.playsInline=true; v.preload='none'; v.src=`${src}?v=${VER}`;
  const snap=document.createElement('canvas'); let want=false, end=0, back=0, bad=false, shown=false;
  v.addEventListener('error',()=>{ bad=true; });
  let asked=0; const go=()=>{ asked=performance.now(); const p=v.play(); if(p) p.catch(()=>{}); };
  addEventListener('pointerup',()=>{ if(want&&v.paused&&!end) go(); });                        // a phone that saves battery lets a film start only from a touch
  return {v,snap,
    load(){ if(v.preload==='none'){ v.preload='auto'; v.load(); } },
    play(){ if(want){ if(v.paused&&!v.ended&&!end&&performance.now()-asked>1500) go(); return; } want=true; this.load(); if(!end) go(); },
    pause(){ if(!want) return; want=false; v.pause(); },
    rewind(){ end=back=0; if(v.readyState>0&&v.currentTime>0) v.currentTime=0; },
    get ready(){ return !bad&&(shown||v.readyState>=2&&(shown=true)); },
    // call it every frame: how much of the last picture (snap) still covers the film, 1 to 0
    tick(now){
      if(!end&&v.ended){ snap.width=v.videoWidth; snap.height=v.videoHeight; snap.getContext('2d').drawImage(v,0,0); end=now; }
      if(!end) return 0;
      if(!back){ if(want&&now-end>=hold){ back=-1; v.currentTime=0; go(); } return 1; }
      if(back<0){ if(v.seeking||v.ended||v.readyState<2) return 1; back=now; }
      const k=1-(now-back)/fade; if(k<=0){ end=back=0; return 0; } return k; }};
}
