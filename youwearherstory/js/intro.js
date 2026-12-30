/* ---------- teaser: the Friends opening, focused on Rachel ----------
   It starts by itself when the site opens. At 26.4 s the frame is pushed right and a green
   screen comes in from the left: the canvas drops every green pixel, so the poster behind
   shows through and the green itself is never seen. The song keeps playing under the site
   until the video ends. */
/* ---------- sound on / off, in the site's own language ---------- */
const S_ON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>', S_OFF='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
const tz=$('tz'), wrap=$('tzWrap'), cv=$('tzCv'), skipB=$('skip'), SB=$('sound');
const SKIP_TO=26.4, GREEN_IN=26.43, ALL_GREEN=28.42;

/* WebGL chroma key: transparent where the pixel is screen green, with a soft edge and no green fringe */
const gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true});
let prog=null, tex=null, uScale, uOff;
if(gl){
  const vs=`attribute vec2 p;varying vec2 uv;uniform vec2 sc,of;void main(){gl_Position=vec4(p,0.,1.);uv=(vec2(p.x,-p.y)*.5+.5)*sc+of;}`;
  const fs=`precision mediump float;varying vec2 uv;uniform sampler2D t;void main(){
    vec2 e=clamp(uv,vec2(.002),vec2(.998)); vec3 c=texture2D(t,e).rgb; float k=c.g-max(c.r,c.b);
    float a=1.-smoothstep(.12,.28,k);
    c.g=min(c.g,max(c.r,c.b)+.04);            // remove green spill on the edge
    if(uv.y<0.||uv.y>1.) c=vec3(0.);           // on an upright phone the film keeps its own shape, on black that leaves together with it
    gl_FragColor=vec4(c*a,a);}`;
  const sh=(type,src)=>{ const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s); return s; };
  prog=gl.createProgram(); gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs)); gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs)); gl.linkProgram(prog); gl.useProgram(prog);
  const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(prog,'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  tex=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,tex);
  [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(p=>gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  uScale=gl.getUniformLocation(prog,'sc'); uOff=gl.getUniformLocation(prog,'of');
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
}
function fit(){ // fill the screen like object-fit: cover; an upright phone shows the whole film
  const dpr=Math.min(devicePixelRatio||1,2), W=innerWidth, H=innerHeight;
  cv.width=W*dpr; cv.height=H*dpr; if(!gl) return; gl.viewport(0,0,cv.width,cv.height);
  const va=16/9, sa=W/H; let sx=1, sy=1; if(sa>va||sa<=1) sy=va/sa; else sx=sa/va;
  gl.uniform2f(uScale,sx,sy); gl.uniform2f(uOff,(1-sx)/2,(1-sy)/2);
}
fit(); addEventListener('resize',fit);

let finished=false, opened=false;
function reveal(){ if(opened) return; opened=true; wrap.classList.add('gone'); tz.classList.add('done'); document.body.classList.remove('locked'); dispatchEvent(new Event('introdone')); }
function finish(slide){ if(finished) return; finished=true; quit(); skipB.classList.remove('on'); skipB.hidden=true; skipB.blur();
  if(slide!==true||!$('tzEnd').naturalWidth) return reveal();
  // Skip: the same ending as the full teaser. The last picture of the sofa comes up and scrolls up, like the video.
  // It is a still, so nothing waits for the video to load, and the song goes on underneath.
  wrap.classList.add('end','slide'); setTimeout(()=>{ cv.style.visibility='hidden'; tz.classList.add('done'); },290); setTimeout(reveal,2060); }
function tzFrame(){
  if(finished) return;
  const t=tz.currentTime;
  if(gl && tz.readyState>=2){
    gl.bindTexture(gl.TEXTURE_2D,tex); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,tz);
    gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
  const k=t>=GREEN_IN-.05; wrap.classList.toggle('keyed',k); tz.classList.toggle('keyed',k);
  skipB.classList.toggle('on',t<SKIP_TO-.3 && !tz.paused);
  if(t>=ALL_GREEN || !gl && t>=GREEN_IN) finish();
  requestAnimationFrame(tzFrame);
}
tz.addEventListener('ended',()=>{ SB.hidden=true; tz.heard=true; quit(); finish(); });
tz.addEventListener('error',()=>finish());

/* start by itself, with sound. Some browsers refuse sound until the visitor clicks or presses a key:
   then the teaser plays silently and the first click anywhere brings the song in. Once the teaser is over
   only the icon can do that, so choosing a look never makes the song suddenly begin. */
scrollTo(0,0);
const face=()=>{ SB.hidden=tz.ended; SB.innerHTML=tz.muted?S_OFF:S_ON; SB.classList.toggle('off',tz.muted); SB.setAttribute('aria-label',tz.muted?'Turn the song on':'Turn the song off'); };
function soundOn(e){ if(e.target&&e.target.closest&&e.target.closest('#sound')) return; quit(); tz.volume=0; tz.muted=false; face(); const t0=performance.now(); (function up(n){ const k=clamp((n-t0)/500,0,1); tz.volume=k; if(k<1) requestAnimationFrame(up); })(t0); }
const EV=['pointerdown','keydown']; function quit(){ EV.forEach(k=>removeEventListener(k,soundOn,true)); }
async function start(){
  try{ tz.muted=false; await tz.play(); face(); }
  catch(e){
    try{ tz.muted=true; await tz.play(); face(); EV.forEach(k=>addEventListener(k,soundOn,true)); }
    catch(e2){ finish(); return; }
  }
  requestAnimationFrame(tzFrame);
}
start();
setTimeout(()=>{ if(tz.currentTime<.2) finish(); },5000);
// skip: no jump inside the video (a jump waits on the network and freezes the picture).
function skip(){ finish(true); }
setTimeout(()=>finish(),48000);      // and the site always opens, whatever the video does
skipB.onclick=e=>{ e.stopPropagation(); skip(); };
// trying to scroll during the teaser skips straight to the reveal, and the page never stays locked
addEventListener('wheel',skip,{passive:true}); addEventListener('touchmove',skip,{passive:true});
addEventListener('keydown',e=>{ if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','PageDown','PageUp',' '].includes(e.key)) skip(); });

// the icon is for the song: off, and on again from where the song is now, until it ends
SB.onclick=e=>{ e.stopPropagation(); quit(); tz.muted=!tz.muted; tz.volume=1; face(); };
// opening the camera can make a browser stop the song: carry on from the same second, never from the start
let songAt=0; tz.addEventListener('timeupdate',()=>{ if(tz.currentTime>songAt) songAt=tz.currentTime; });
tz.addEventListener('pause',()=>{ if(finished&&!tz.ended) setTimeout(()=>{ if(!tz.paused||tz.ended) return; if(tz.currentTime<songAt-1) tz.currentTime=songAt; tz.play().catch(()=>{}); },250); });
history.scrollRestoration='manual';
