/* ---------- the small sounds of the closet ----------
   All of them are made in the browser. They belong to the things on the screen, not to the song,
   so the sound button (which is for the song) does not silence them. */
const SFX=(()=>{
  let A=null, out=null, noise=null, scr=null, rub=null, lastC=0;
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
  function ring(freqs,len,v,at=0){ if(!ok()) return; const t=A.currentTime+at; freqs.forEach((fr,i)=>{ const o=A.createOscillator(), g=A.createGain(), l=len/(1+i*.7); o.frequency.value=fr;
    g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(v/(1+i),t+.0015); g.gain.exponentialRampToValueAtTime(.0001,t+l); o.connect(g); g.connect(out); o.start(t); o.stop(t+l+.02); }); }
  function loop(type,f,q){ const n=A.createBufferSource(), b=A.createBiquadFilter(), g=A.createGain(); n.buffer=noise; n.loop=true; b.type=type; b.frequency.value=f; b.Q.value=q; g.gain.value=0; n.connect(b); b.connect(g); g.connect(out); n.start(); return {b,g}; }
  const FAB={leather:[900,1.1],denim:[1500,1.2],knit:[2100,.6],silk:[5200,.8],cotton:[3200,.9]};
  return {
    wake, get ctx(){ return A; },
    tick(){ burst({f:1900+Math.random()*900,q:1.4,len:.03,v:.12}); },
    // hangers sliding along a metal rod: the faster the rail, the louder and brighter
    rail(speed){ if(!ok()) return; if(!scr) scr=[loop('bandpass',3400,1.6),loop('bandpass',760,2.2)]; const s=Math.min(1,speed/3.2), t=A.currentTime;
      scr[0].g.gain.setTargetAtTime(s<.02?0:.012+s*.075,t,.05); scr[0].b.frequency.setTargetAtTime(2300+s*3000,t,.08); scr[1].g.gain.setTargetAtTime(s<.02?0:s*.05,t,.05); },
    // one hook passing: a little metal tick, never twice the same
    hook(speed){ if(!ok()) return; const t=A.currentTime; if(t-lastC<.045) return; lastC=t; const k=.92+Math.random()*.2, v=.018+Math.min(.04,speed*.014); ring([2650*k,4180*k,6930*k],.13,v); burst({f:4200*k,q:2,len:.035,v:v*2}); },
    // the cursor in the fabric
    cloth(mat,speed){ if(!ok()) return; if(!rub) rub=loop('bandpass',3000,.8); const [f,v]=FAB[mat]||FAB.cotton, s=Math.min(1,speed), t=A.currentTime; rub.b.frequency.setTargetAtTime(f*(.85+s*.4),t,.05); rub.g.gain.setTargetAtTime(s<.03?0:s*.085*v,t,.045); },
    lift(){ ring([2380,3720,6100],.3,.05); burst({f:3000,q:2,len:.06,v:.09}); burst({f:2600,to:900,q:.7,len:.32,rise:.09,v:.09,at:.05}); },
    mirror(){ burst({f:500,to:180,q:.6,len:.7,rise:.35,v:.10}); burst({type:'lowpass',f:170,q:1,len:.22,v:.75,at:.62}); ring([118,212],.26,.16,.62); burst({f:1300,q:1.5,len:.07,v:.07,at:.63}); },
    away(){ burst({f:260,to:900,q:.6,len:.5,rise:.2,v:.09}); },
    swap(){ burst({f:3800,to:1300,q:.7,len:.28,rise:.07,v:.10}); ring([2500,4010],.16,.03,.12); },
    count(){ ring([880],.09,.09); },
    shutter(){ burst({f:2600,q:.9,len:.05,v:.34}); burst({f:1500,q:.9,len:.09,v:.26,at:.075}); ring([310],.05,.06,.075); },
    lamp(){ burst({f:2300,q:2.4,len:.02,v:.4}); burst({f:1250,q:2,len:.045,v:.28,at:.012}); }
  };
})();
