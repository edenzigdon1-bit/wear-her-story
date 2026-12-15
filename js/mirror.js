/* ---------- the mirror ---------- */
function openMirror(i){
  wearing=i; const s=SLOTS[i]; slots[i].classList.add('taken'); document.body.classList.add('locked');
  $('wearImg').src=look(s.look[0]);
  const tb=$('tagbox'); tb.innerHTML='';
  s.look[2].forEach(([it,br,q,y,side],k)=>{
    const t=document.createElement('div'); t.className='tag '+side+(WORKED.has(br)?' worked':''); t.setAttribute('data-dwell','');
    t.style.top=(y*100)+'%';
    const note=WORKED.has(br)?`<span class="w">${br===LV?'Her Paris job offer':'Rachel worked here'}</span>`:'';
    const href=PROD[s.look[0]+':'+k]||URL[br](encodeURIComponent(q));
    t.innerHTML=`<span class="str"></span><span class="tk"><img class="lg${TALL.has(br)?' tall':''}" src="${logo(br)}" alt="${br}"><span class="more"><span class="it">${q}</span>${note}<a class="go" data-dwell href="${href}" target="_blank" rel="noopener">${PROD[s.look[0]+':'+k]?'Shop it':'Find it'} at ${br} →</a></span></span>`;
    t.onclick=ev=>{ if(ev.target.closest('a')) return; const o=!t.classList.contains('open'); tb.querySelectorAll('.tag.open').forEach(x=>x.classList.remove('open')); t.classList.toggle('open',o); };
    tb.appendChild(t);
  });
  const go=()=>{ placeDefault(); $('tryon').classList.add('on'); };
  if($('wearImg').complete) go(); else $('wearImg').onload=go;
}
function closeMirror(){
  $('tryon').classList.remove('on'); const i=wearing; wearing=null;
  setTimeout(()=>{ if(i!==null) slots[i].classList.remove('taken'); document.body.classList.remove('locked'); },700);
}
$('back').onclick=closeMirror;
function setBox(L,T,W,H,rot){ [$('wear'),$('tagbox')].forEach(el=>{ el.style.left=L+'px'; el.style.top=T+'px'; el.style.width=W+'px'; el.style.height=H+'px'; el.style.rotate=(rot||0)+'rad'; }); }
function placeDefault(){ const w=$('win'), im=$('wearImg'); const H=w.offsetHeight*.94, W=H*((im.naturalWidth||330)/(im.naturalHeight||900)); setBox(w.offsetWidth/2-W/2,w.offsetHeight*.03,W,H,0); }

/* ---------- camera + body tracking ---------- */
const vid=document.createElement('video'); vid.playsInline=true; vid.muted=true;
let stream=null, pose=null, lm=null, busy=false, sm=null;
async function startCam(){
  if(stream) return true;
  try{ stream=await navigator.mediaDevices.getUserMedia({video:{width:1280,height:720,facingMode:'user'}}); vid.srcObject=stream; await vid.play(); }
  catch(e){ stream=null; return false; }
  try{ if(typeof Pose!=='undefined'){ pose=new Pose({locateFile:f=>`https://cdn.jsdelivr.net/npm/@mediapipe/pose/${f}`});
       pose.setOptions({modelComplexity:1,smoothLandmarks:true,minDetectionConfidence:.5,minTrackingConfidence:.5});
       pose.onResults(r=>{ lm=r.poseLandmarks||null; }); } }catch(e){ pose=null; }
  camLoop(); return true;
}
async function camLoop(){
  if(wearing!==null){ drawMirror(); followBody(); }
  if(pose && !busy && vid.readyState>=2){ busy=true; try{ await pose.send({image:vid}); }catch(e){ pose=null; } busy=false; }
  hands(); requestAnimationFrame(camLoop);
}
function drawMirror(){ const c=$('mirCv'); if(!vid.videoWidth) return;
  if(c.width!==vid.videoWidth){ c.width=vid.videoWidth; c.height=vid.videoHeight; }
  const x=c.getContext('2d'); x.save(); x.translate(c.width,0); x.scale(-1,1); x.drawImage(vid,0,0); x.restore(); }
function toWin(p){ const w=$('win'), W=w.offsetWidth, H=w.offsetHeight, vw=vid.videoWidth, vh=vid.videoHeight, sc=Math.max(W/vw,H/vh), dw=vw*sc, dh=vh*sc;
  return [(W-dw)/2+(1-p.x)*dw, (H-dh)/2+p.y*dh]; }
// the garment follows shoulders, hips and ankles, smoothed so it sits on the body instead of jittering
function followBody(){
  const im=$('wearImg'); if(!lm||!im.naturalWidth) return;
  const L=lm[11], R=lm[12]; if(!(L.visibility>.5&&R.visibility>.5)) return;
  const [lx,ly]=toWin(L), [rx,ry]=toWin(R); const sw=Math.hypot(lx-rx,ly-ry), sx=(lx+rx)/2, sy=(ly+ry)/2;
  const [,fx,tw]=FIT[SLOTS[wearing].look[0]]||[.5,0,.7];
  const ar=im.naturalWidth/im.naturalHeight; let W=sw/(tw*.92), H=W/ar;
  const A=lm[27],B=lm[28]; if(A.visibility>.6&&B.visibility>.6){ const ay=(toWin(A)[1]+toWin(B)[1])/2; const H2=(ay-sy)/.9; if(H2>H*.7&&H2<H*1.4) H=(H+H2)/2, W=H*ar; }
  const cx=(FIT[SLOTS[wearing].look[0]]||[.5])[0];
  const rot=Math.atan2(ly-ry,lx-rx); const n={L:sx-W*cx,T:sy-H*.07,W,H,r:Math.abs(rot)>Math.PI/2?rot-Math.sign(rot)*Math.PI:rot};
  sm=sm?{L:sm.L+(n.L-sm.L)*.35,T:sm.T+(n.T-sm.T)*.35,W:sm.W+(n.W-sm.W)*.25,H:sm.H+(n.H-sm.H)*.25,r:sm.r+(n.r-sm.r)*.3}:n;
  setBox(sm.L,sm.T,sm.W,sm.H,sm.r*.6);
}

/* ---------- hands: index finger is the pointer, hold to click, swipe to move ---------- */
const cursor=$('cursor'); let hx=-1, hy=-1, dwellEl=null, dwellT=0, hist=[], lastSwipe=0;
function hands(){
  if(!lm){ cursor.classList.remove('on'); return; }
  const cand=[[lm[20],lm[16],lm[12]],[lm[19],lm[15],lm[11]]].filter(([f,wr,sh])=>f.visibility>.6 && wr.y<sh.y+0.25);
  if(!cand.length){ cursor.classList.remove('on'); dwellEl=null; return; }
  const f=cand.sort((a,b)=>a[0].y-b[0].y)[0][0];
  const tx=clamp(((1-f.x)-.15)/.7,0,1)*innerWidth, ty=clamp((f.y-.1)/.6,0,1)*innerHeight;
  hx=hx<0?tx:hx+(tx-hx)*.35; hy=hy<0?ty:hy+(ty-hy)*.35;
  cursor.style.left=hx+'px'; cursor.style.top=hy+'px'; cursor.classList.add('on');
  const now=performance.now(); hist.push([now,1-f.x]); hist=hist.filter(h=>now-h[0]<320);
  if(hist.length>4 && now-lastSwipe>900){ const dx=hist[hist.length-1][1]-hist[0][1];
    if(Math.abs(dx)>.22){ lastSwipe=now; hist=[]; dwellEl=null; onSwipe(dx<0?1:-1); return; } }
  const el=document.elementFromPoint(hx,hy); const t=el&&el.closest('[data-dwell]');
  if(t!==dwellEl){ dwellEl=t; dwellT=now; cursor.style.setProperty('--p','0%'); }
  else if(t){ const p=Math.min(1,(now-dwellT)/1200); cursor.style.setProperty('--p',(p*100)+'%'); if(p>=1){ dwellT=now+600; t.click(); } }
}
function onSwipe(dir){
  if(wearing===null){ step(dir); return; }
  const era=SLOTS[wearing].era, same=SLOTS.map((s,i)=>i).filter(i=>SLOTS[i].era===era);
  const k=same.indexOf(wearing), nx=same[(k+dir+same.length)%same.length];
  slots[wearing].classList.remove('taken'); sm=null; openMirror(nx);
}
