/* ---------- the mirror ---------- */
const win=$('win'), glass=$('mirCv'), gx=glass.getContext('2d');
let tags=[], worn=0, side=0, tint=[1,1,1];
function openMirror(i){
  clearTimeout(shutT); const first=wearing===null; if(!first) slots[wearing].classList.remove('taken');
  wearing=i; const s=SLOTS[i]; slots[i].classList.add('taken'); document.body.classList.add('locked');
  const tb=$('tagbox'); tb.innerHTML=''; tb.classList.remove('on');
  tags=s.look[2].map((it,k)=>{ const t=makeTag(s.look[0],it,k,it[4]); tb.appendChild(t);
    t.onclick=ev=>{ if(ev.target.closest('a')) return; const op=!t.classList.contains('open'); tb.querySelectorAll('.tag.open').forEach(x=>x.classList.remove('open')); t.classList.toggle('open',op); };
    return {el:t,y:it[3],side:it[4]==='r'?1:-1}; });
  $('whole').src=onRail(s.look[0]); $('whole').style.height=(80/(1-HG[s.look[0]])*.94)+'%';
  worn=0; side=0; if(!first) SFX.swap(); setScene(s.era); $('tryon').classList.add('on'); $('tryon').removeAttribute('inert');
  Fit.load(s.look[0]).then(()=>{ if(wearing===i) tb.classList.add('on'); });
  // keep the rail in step, so going back lands on the look you were wearing
  if(!first){ const y=yFor(i); scrollTo(0,y); cur=y; }
  else { cur=scrollY; $('back').focus({preventScroll:true}); requestAnimationFrame(mirrorLoop); }
}
let shutT=0;
function closeMirror(){
  if(wearing===null) return; const i=wearing; wearing=null; SFX.away();
  $('tryon').classList.remove('on'); $('tryon').setAttribute('inert',''); stopCam();
  slots[i].classList.remove('taken'); shutT=setTimeout(()=>document.body.classList.remove('locked'),500);
}
function wearNext(dir){ const era=SLOTS[wearing].era, same=SLOTS.map((s,i)=>i).filter(i=>SLOTS[i].era===era), k=same.indexOf(wearing); openMirror(same[(k+dir+same.length)%same.length]); }
$('back').onclick=closeMirror;

/* ---------- camera + body tracking ---------- */
const vid=document.createElement('video'); vid.playsInline=true; vid.muted=true;
const seen=document.createElement('canvas'), sx2=seen.getContext('2d');           // the exact frame the pose was read from: picture and cloth never drift apart
const mask=document.createElement('canvas'), mx2=mask.getContext('2d'); let hasMask=0, bg=0, noPose=false;   // where you are in the frame, for the scene behind you
let stream=null, pose=null, lm=null, raw=null, busy=false, lastPose=0, camOn=false, cropY=.5;
async function startCam(){
  if(camOn) return true; $('nocam').classList.remove('on');
  try{ stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},facingMode:'user'}}); vid.srcObject=stream; await vid.play(); }
  catch(e){ stream=null; $('nocam').classList.add('on'); return false; }
  camOn=true;
  if(wearing===null){ stopCam(); return false; }
  if(!pose){ try{ await poseLib(); pose=new Pose({locateFile:f=>`https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/${f}`});
    pose.setOptions({modelComplexity:1,smoothLandmarks:true,enableSegmentation:SCENES.some(Boolean),smoothSegmentation:true,minDetectionConfidence:.5,minTrackingConfidence:.5});
    pose.onResults(r=>{ if(!camOn) return; seen.width=r.image.width; seen.height=r.image.height; sx2.drawImage(r.image,0,0); if(r.segmentationMask){ mask.width=r.image.width>>1; mask.height=r.image.height>>1; mx2.drawImage(r.segmentationMask,0,0,mask.width,mask.height); hasMask=1; } else { mx2.clearRect(0,0,mask.width,mask.height); if(r.image) hasMask=1; } lastPose=performance.now(); raw=r.poseLandmarks||null; lm=raw?steady(raw,lastPose/1000):null; }); }catch(e){ pose=null; noPose=true; } }
  camLoop(); return true;
}
$('retry').onclick=startCam;
// the pose library is heavy, so it is only fetched when somebody says yes
let libP=null; function poseLib(){ return libP||(libP=new Promise((ok,no)=>{ if(typeof Pose!=='undefined') return ok(); const s=document.createElement('script'); s.crossOrigin='anonymous'; s.src='https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/pose.js'; s.onload=ok; s.onerror=()=>{ libP=null; no(); }; document.head.appendChild(s); })); }
function stopCam(){ if(stream) stream.getTracks().forEach(t=>t.stop()); stream=null; camOn=false; vid.srcObject=null; lm=null; raw=null; lastPose=0; hasMask=0; bg=0; flt={}; hold=null; $('nocam').classList.remove('on'); }
async function camLoop(){
  if(!camOn) return;
  if(pose && !busy && vid.readyState>=2){ busy=true; try{ await pose.send({image:vid}); }catch(e){ pose=null; noPose=true; } busy=false; }
  requestAnimationFrame(camLoop);
}
// one-euro filter: still when you stand still, instant when you move
let flt={};
function steady(L,t){ return L.map((p,i)=>{ const f=flt[i]||(flt[i]={}); const q={visibility:f.v=f.v===undefined?p.visibility:f.v+(p.visibility-f.v)*.3};
  ['x','y'].forEach(a=>{ const s=f[a]; if(!s||t-s.t>.5){ f[a]={v:p[a],d:0,t}; q[a]=p[a]; return; } const dt=Math.max(1e-3,t-s.t), al=c=>1/(1+1/(2*Math.PI*c*dt));
    s.d+=((p[a]-s.v)/dt-s.d)*al(1); s.v+=(p[a]-s.v)*al(1.3+9*Math.abs(s.d)); s.t=t; q[a]=s.v; }); return q; }); }

/* ---------- drawing: you, then the look over you, then your own hands back in front ---------- */
let WW=1,WH=1,DP=1,hold=null,lastT=0;
function frameOf(w,h){ const sc=Math.max(WW/w,WH/h), dw=w*sc, dh=h*sc; return {x:(WW-dw)/2,y:-(dh-WH)*cropY,dw,dh}; }
function points(L,F){
  const P=i=>({x:F.x+(1-L[i].x)*F.dw,y:F.y+L[i].y*F.dh}), v=(...i)=>Math.min(...i.map(k=>L[k].visibility)), k=x=>clamp((x-.35)/.35,0,1);
  const mouth={x:(P(9).x+P(10).x)/2,y:(P(9).y+P(10).y)/2}, nose=P(0), m=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  const J={sa:P(11),sb:P(12),ea:P(13),eb:P(14),wa:P(15),wb:P(16),ha:P(23),hb:P(24),ka:P(25),kb:P(26),aa:P(27),ab:P(28),gb:m(P(18),P(20)),
    ca:k(v(13)),cb:k(v(14)),hips:v(23,24)*(L[23].y<1.02?1:.5),chin:{x:mouth.x+(mouth.x-nose.x)*1.1,y:mouth.y+(mouth.y-nose.y)*1.1}};
  J.legs=v(25,26,27,28)>.6 && (J.aa.y+J.ab.y-J.ha.y-J.hb.y)/2>1.1*((J.ha.y+J.hb.y-J.sa.y-J.sb.y)/2)?1:0;
  // a wrist out of the picture: keep the lower arm in line with the upper one
  [['a',15],['b',16]].forEach(([s,i])=>{ if(L[i].visibility<.35){ const S=J['s'+s],E=J['e'+s]; J['w'+s]={x:E.x+(E.x-S.x)*.85,y:E.y+(E.y-S.y)*.85}; } });
  return J;
}
function readLight(src){ const c=readLight.c||(readLight.c=Object.assign(document.createElement('canvas'),{width:16,height:9})), x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(src,0,0,16,9);
  const d=x.getImageData(0,0,16,9).data; let r=0,g=0,b=0; for(let i=0;i<d.length;i+=4){ r+=d[i]; g+=d[i+1]; b+=d[i+2]; } const n=d.length/4*255; r/=n; g/=n; b/=n;
  const l=(r+g+b)/3||.01, k=clamp(.7+l*.62,.72,1.04); return [r,g,b].map(c=>clamp(k*(1+(c/l-1)*.16),.6,1.1)); }
function mirrorLoop(now){
  if(wearing===null) return; requestAnimationFrame(mirrorLoop);
  WW=win.clientWidth; WH=win.clientHeight; DP=Math.min(devicePixelRatio||1,1.5); const w=Math.round(WW*DP),h=Math.round(WH*DP);
  if(glass.width!==w||glass.height!==h){ glass.width=w; glass.height=h; } Fit.size(WW,WH,DP);
  const dt=Math.min(.1,(now-lastT)/1000||.016); lastT=now;
  const live=camOn&&vid.readyState>=2, src=live?(now-lastPose<(sceneOn&&hasMask?2500:400)&&seen.width>1?seen:vid):null; let J=null, F=null;
  gx.setTransform(DP,0,0,DP,0,0); gx.clearRect(0,0,WW,WH);
  // the place is there from the first moment, so your own room never flashes; you walk in as soon as you are found
  const place=sceneOn&&!noPose; if(place) gx.drawImage(scene(w,h),0,0,WW,WH);
  if(src){ const sw=src.videoWidth||src.width, sh=src.videoHeight||src.height;
    if(lm){ // keep the whole head in the glass
      const sc=Math.max(WW/sw,WH/sh), dh=sh*sc, over=dh-WH, eye=(lm[2].y+lm[5].y)/2, m=(lm[9].y+lm[10].y)/2, top=eye-(m-eye)*2.1, want=over>1?clamp((top*dh-WH*.05)/over,0,1):.5; cropY+=(want-cropY)*Math.min(1,dt*2.5); }
    F=frameOf(sw,sh); if(!place){ gx.save(); gx.translate(WW,0); gx.scale(-1,1); gx.drawImage(src,WW-F.x-F.dw,F.y,F.dw,F.dh); gx.restore(); } else behind(src,F,w,h,dt);
    if(now-(readLight.t||0)>300){ readLight.t=now; let q=readLight(src); if(place){ const z=readLight(scene(w,h)); q=q.map((v,i)=>v*.6+z[i]*.4); }   // the clothes take some of the light of the place
      tint=tint.map((v,i)=>v+(q[i]-v)*.25); }
    if(lm&&Math.min(lm[11].visibility,lm[12].visibility)>.5) hold=J=points(lm,F); }
  const body=!!J; worn=clamp(worn+(body?dt/.55:-dt/.4),0,1); const e=worn*worn*(3-2*worn);
  const at=Fit.draw(J||hold,(J||hold)?e:0,src?tint:[1,1,1]);
  if(at){
    if(J){ // hands stay in front of the clothes
      const g2=layer(w,h); g2.setTransform(1,0,0,1,0,0); g2.globalCompositeOperation='copy'; g2.drawImage(Fit.cv,0,0); g2.globalCompositeOperation='destination-out'; g2.setTransform(DP,0,0,DP,0,0);
      const q=i=>({x:F.x+(1-lm[i].x)*F.dw,y:F.y+lm[i].y*F.dh}), sw=Math.hypot(J.sa.x-J.sb.x,J.sa.y-J.sb.y);
      [[15,17,19,21],[16,18,20,22]].forEach(I=>{ if(Math.min(...I.map(i=>lm[i].visibility))<.6) return; const [r0,p,i,t]=I.map(q), a={x:r0.x+(i.x-r0.x)*.35,y:r0.y+(i.y-r0.y)*.35}, far=k=>({x:k.x+(k.x-r0.x)*.55,y:k.y+(k.y-r0.y)*.55}), A=far(p), B2=far(i);
        g2.beginPath(); g2.moveTo(a.x,a.y); [t,i,B2,A,p].forEach(k=>g2.lineTo(k.x,k.y)); g2.closePath(); g2.lineJoin='round'; g2.lineWidth=sw*.06; g2.filter=`blur(${Math.max(1,sw*.008)}px)`; g2.fill(); g2.stroke(); g2.filter='none'; });
      paint(g2.canvas);
    } else paint(Fit.cv);
    // close to the camera only the top fits in the glass: the whole look hangs beside you, and the tickets move to it
    side=clamp(side+((J&&!J.legs)?dt/.6:-dt/.4),0,1); const ws=$('whole'), k=side*side*(3-2*side); ws.style.opacity=k; ws.style.transform=`translate3d(${(1-k)*18}%,0,0)`;
    const id=SLOTS[wearing].look[0], ih=ws.offsetHeight, iw=ws.offsetWidth, ox=ws.offsetLeft+iw*CUT[id].hx, oy=ws.offsetTop+ih*HG[id], u=ih*(1-HG[id]);
    placeTags(side>.5?(gx,gy)=>({x:ox+gx*u,y:oy+gy*u}):at);
  }
}
/* ---------- the place behind you ----------
   Like a video call background: you are cut out of your room and stand in the world of the era.
   It is used only for an era that has a photograph (SCENES in data.js); without one you see your own room. */
let sceneOn=false, scEra=-1, scCv=null; const scImg={};
const pic=u=>scImg[u]||(scImg[u]=(()=>{ const i=new Image(); i.onload=()=>{ scCv=null; if(SCENES[scEra]===u) sceneOn=true; }; i.src=u; return i; })()), good=i=>i.complete&&i.naturalWidth;
function setScene(e){ if(scEra===e) return; scEra=e; scCv=null; sceneOn=!!SCENES[e]&&!!good(pic(SCENES[e])); }
function scene(w,h){
  if(scCv&&scCv.width===w&&scCv.height===h) return scCv; const c=scCv=Object.assign(document.createElement('canvas'),{width:w,height:h}), i=SCENES[scEra]&&pic(SCENES[scEra]); if(!i||!good(i)) return c;
  const s=Math.max(w/i.naturalWidth,h/i.naturalHeight); c.getContext('2d').drawImage(i,(w-i.naturalWidth*s)/2,(h-i.naturalHeight*s)*.6,i.naturalWidth*s,i.naturalHeight*s); return c;
}
let youCv=null, youX=null;
function behind(src,F,w,h,dt){ // the place is already drawn; put you in it
  bg=clamp(bg+(sceneOn&&hasMask&&src===seen?dt/.5:-dt/.35),0,1); if(bg<=0||!hasMask) return;
  if(!youCv){ youCv=document.createElement('canvas'); youX=youCv.getContext('2d'); } if(youCv.width!==w||youCv.height!==h){ youCv.width=w; youCv.height=h; }
  const y=youX, X=WW-F.x-F.dw; y.setTransform(1,0,0,1,0,0); y.globalCompositeOperation='copy'; y.setTransform(-DP,0,0,DP,WW*DP,0); y.filter=`blur(${Math.max(1,WH*.0022*DP)}px)`; y.drawImage(mask,X,F.y,F.dw,F.dh); y.globalCompositeOperation='destination-in'; for(let i=0;i<3;i++) y.drawImage(mask,X,F.y,F.dw,F.dh); y.filter='none';   // each pass tightens the edge, so no halo of the real room stays
  y.globalCompositeOperation='source-in'; y.drawImage(src,X,F.y,F.dw,F.dh);
  gx.save(); gx.globalAlpha=bg*bg*(3-2*bg); gx.shadowColor='rgba(15,8,20,.5)'; gx.shadowBlur=WH*.03*DP; gx.shadowOffsetX=WH*.012*DP; gx.drawImage(youCv,0,0,WW,WH); gx.restore(); }
function layer(w,h){ const c=layer.c||(layer.c=document.createElement('canvas')); if(c.width!==w||c.height!==h){ c.width=w; c.height=h; } return layer.x||(layer.x=c.getContext('2d')); }
function paint(c){ gx.save(); gx.shadowColor='rgba(15,8,20,.42)'; gx.shadowBlur=WH*.022*DP; gx.shadowOffsetY=WH*.008*DP; gx.drawImage(c,0,0,WW,WH); gx.restore(); }
// every ticket hangs from its own item; items out of the picture wait at the edge of the glass
function placeTags(at){ const m=WH*.075, lo=WH-WH*.06; [1,-1].forEach(s=>{ let last=-1e9; const T=tags.filter(t=>t.side===s).map(t=>({t,p:at(s*.085,t.y)})).sort((a,b)=>a.p.y-b.p.y);
    T.forEach(o=>{ o.y=Math.max(clamp(o.p.y,m,lo),last+WH*.12); last=o.y; }); for(let i=T.length-1,c=lo;i>=0;i--){ T[i].y=Math.min(T[i].y,c); c=T[i].y-WH*.12; }
    T.forEach(({t,p,y})=>{ const w=t.el.offsetWidth, x=clamp(p.x,s<0?w+8:8,s<0?WW-8:WW-w-8); t.el.style.transform=`translate(${s<0?x-w:x}px,${y}px) translateY(-50%)`; }); }); }
// have the place of this era ready before anybody asks for it
setInterval(()=>{ if(cur>VH*.5&&lastEra>=0&&SCENES[lastEra]) pic(SCENES[lastEra]); },1200);
