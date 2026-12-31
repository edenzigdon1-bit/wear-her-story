/* ---------- the small sounds of the closet ----------
   All of them are made in the browser. They belong to the things on the screen, not to the song,
   so the sound button (which is for the song) does not silence them. */
const SFX=(()=>{
  let A=null, out=null, noise=null, scr=null, rub=null;
  function wake(){
    try{
      if(!A){ A=new (window.AudioContext||window.webkitAudioContext)(); out=A.createDynamicsCompressor(); out.threshold.value=-16; const g=A.createGain(); g.gain.value=.9; out.connect(g); g.connect(A.destination);
        noise=A.createBuffer(1,A.sampleRate*2,A.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
      if(A.state==='suspended') A.resume();
    }catch(e){}
  }
  // a browser lets a page make sound only after a click or a key
  ['pointerdown','keydown','touchend'].forEach(e=>addEventListener(e,wake,{passive:true,capture:true}));
  const ok=()=>A&&A.state==='running';
  function burst(o){ if(!ok()) return; const t=A.currentTime+(o.at||0), n=A.createBufferSource(), f=A.createBiquadFilter(), g=A.createGain();
    n.buffer=noise; f.type=o.type||'bandpass'; f.frequency.setValueAtTime(o.f,t); if(o.to) f.frequency.exponentialRampToValueAtTime(o.to,t+o.len); f.Q.value=o.q||1;
    g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(o.v,t+(o.rise||.002)); g.gain.exponentialRampToValueAtTime(.0001,t+o.len);
    n.connect(f); f.connect(g); g.connect(out); n.start(t,Math.random()*1.5); n.stop(t+o.len+.02); }
  function loop(type,f,q){ const n=A.createBufferSource(), b=A.createBiquadFilter(), g=A.createGain(); n.buffer=noise; n.loop=true; b.type=type; b.frequency.value=f; b.Q.value=q; g.gain.value=0; n.connect(b); b.connect(g); g.connect(out); n.start(); return {b,g}; }
  const FAB={leather:[900,1.1],denim:[1500,1.2],knit:[2100,.6],silk:[5200,.8],cotton:[3200,.9]};
  return {
    wake, get ctx(){ return A; },
    tick(){ burst({f:1900+Math.random()*900,q:1.4,len:.03,v:.12}); },
    // hangers sliding along a metal rod: the faster the rail, the louder and brighter
    rail(speed){ if(!ok()) return; if(!scr) scr=[loop('bandpass',3400,1.6),loop('bandpass',760,2.2)]; const s=Math.min(1,speed/3.2), t=A.currentTime;
      scr[0].g.gain.setTargetAtTime(s<.02?0:(.0012+s*.011)*.45,t,.09); scr[0].b.frequency.setTargetAtTime(1500+s*1100,t,.08); scr[1].g.gain.setTargetAtTime(s<.02?0:s*.0036,t,.12); },
    // the cursor in the fabric
    cloth(mat,speed){ if(!ok()) return; if(!rub) rub=loop('bandpass',3000,.8); const [f,v]=FAB[mat]||FAB.cotton, s=Math.min(1,speed), t=A.currentTime; rub.b.frequency.setTargetAtTime(f*(.55+s*.2),t,.05); rub.g.gain.setTargetAtTime(s<.03?0:s*.0055*v,t,.12); },
    lift(){ burst({f:3000,q:2,len:.06,v:.045}); burst({f:2600,to:900,q:.7,len:.32,rise:.09,v:.04,at:.05}); },
    mirror(){ burst({f:500,to:180,q:.6,len:.7,rise:.35,v:.10}); burst({type:'lowpass',f:170,q:1,len:.22,v:.75,at:.62}); burst({f:1300,q:1.5,len:.07,v:.07,at:.63}); },
    away(){ burst({f:260,to:900,q:.6,len:.5,rise:.2,v:.09}); },
    swap(){ burst({f:3800,to:1300,q:.7,len:.28,rise:.07,v:.045}); },
    snip(){ burst({f:3600,to:2100,q:1.6,len:.07,v:.16}); burst({f:4300,to:2500,q:1.8,len:.06,v:.26,at:.13}); },
    // a bell rings twice, like an office phone
    ring(){ if(!ok()) return; [0,.42].forEach(o=>{ for(let i=0;i<9;i++){ const t=A.currentTime+o+i*.035; [1180,1420].forEach((f,j)=>{ const s=A.createOscillator(), g=A.createGain(); s.type='triangle'; s.frequency.value=f;
      g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.035,t+.004); g.gain.exponentialRampToValueAtTime(.0001,t+.06); s.connect(g); g.connect(out); s.start(t); s.stop(t+.07); }); } }); },
    // the answering machine beeps
    beep(){ if(!ok()) return; const t=A.currentTime, s=A.createOscillator(), g=A.createGain(); s.type='sine'; s.frequency.value=1000; g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.06,t+.01); g.gain.setValueAtTime(.06,t+.42); g.gain.exponentialRampToValueAtTime(.0001,t+.48); s.connect(g); g.connect(out); s.start(t); s.stop(t+.5); },
    // a guitar: every note is a plucked string (noise in a loop as long as the string, that softens as it rings)
    pluck(f,at,v=.5){ if(!ok()) return; const R=A.sampleRate, n=Math.round(R/f-.5), len=Math.round(R*2.6), b=A.createBuffer(1,len,R), d=b.getChannelData(0); let q=0;
      for(let i=0;i<n;i++){ q+=((Math.random()*2-1)-q)*.55; d[i]=q; } const p=Math.max(1,Math.round(n*.18)); for(let i=n-1;i>=p;i--) d[i]-=d[i-p]*.6;
      const k=Math.pow(.001,1/(f*2.9)); for(let i=n;i<len;i++) d[i]=k*(.5*d[i-n]+.5*d[i-n+1>i-1?i-n:i-n+1]);
      const s=A.createBufferSource(), g=A.createGain(), l=A.createBiquadFilter(), w=A.createBiquadFilter(); s.buffer=b; s.playbackRate.value=f*(n+.5)/R; l.type='lowpass'; l.frequency.value=3600; w.type='peaking'; w.frequency.value=190; w.gain.value=5; w.Q.value=.8; g.gain.value=v*1.7; g.gain.setTargetAtTime(0,A.currentTime+at+2.1,.12);
      s.connect(l); l.connect(w); w.connect(g); g.connect(out); s.start(A.currentTime+at); s.stop(A.currentTime+at+2.6); },
    // a little fingerpicked tune, written for this site
    tune(){ if(!ok()) return; const N={C3:130.8,E3:164.8,F3:174.6,G2:98,G3:196,A2:110,A3:220,B3:246.9,C4:261.6,D4:293.7,E4:329.6,F4:349.2,G4:392,A4:440,B4:493.9,C5:523.3};
      const bars=[['C3',['G3','E4','C4','G4','E4','C4','D4']],['A2',['E3','C4','A3','E4','C4','A3','B3']],['F3',['C4','F4','A3','A4','F4','C4','E4']],['G2',['D4','G3','B3','D4','G4','B4','D4']]], t=.215;
      bars.forEach(([lo,up],i)=>{ this.pluck(N[lo],i*8*t,.62); up.forEach((n,j)=>this.pluck(N[n],(i*8+j+1)*t+(j%2?.012:0),.34+(j%2?.1:0))); }); ['C3','G3','C4','E4','G4','C5'].forEach((n,i)=>this.pluck(N[n],32*t+i*.045,.42)); },
    paper(){ burst({f:3400,to:1900,q:.7,len:.2,rise:.05,v:.05}); burst({f:4200,q:.9,len:.09,v:.04,at:.14}); },
    thud(){ burst({type:'lowpass',f:190,q:1,len:.18,v:.4}); burst({f:900,q:1,len:.06,v:.05}); },
    // coffee pouring out
    pour(){ burst({type:'lowpass',f:900,to:500,q:.8,len:1.1,rise:.15,v:.07}); for(let i=0;i<7;i++) burst({f:1800+Math.random()*900,q:6,len:.05,v:.05,at:.15+i*.12}); },
    lamp(){ burst({f:2300,q:2.4,len:.02,v:.4}); burst({f:1250,q:2,len:.045,v:.28,at:.012}); }
  };
})();
