/* Noa Social — shared helpers */
const NS = 'http://www.w3.org/2000/svg';
let uid = 0;

async function svgText(url){ const r = await fetch(url); return r.text(); }

/* Insert the wordmark into every [data-logo] */
async function mountLogos(){
  const src = await svgText('assets/noa-wordmark.svg');
  document.querySelectorAll('[data-logo]').forEach(el=>{
    el.insertAdjacentHTML('afterbegin', src);
    const s = el.querySelector('svg');
    s.classList.add(el.dataset.logo || 'logo');
    if (el.dataset.fill) s.querySelector('g[fill]').setAttribute('fill', el.dataset.fill);
    if ('mark' in el.dataset){ s.querySelectorAll('.he,.nun').forEach(n=>n.remove()); s.setAttribute('viewBox','208.5 230 31 29'); }
  });
}

/* Handwriting: each letter path is revealed by a mask that grows right→left,
   at a pace that follows the letter width, so it reads like a pen moving. */
async function mountHand(el){
  el.innerHTML = await svgText(el.dataset.hand);
  const svg = el.querySelector('svg');
  svg.classList.add('hw');
  svg.setAttribute('aria-label', el.dataset.label || '');
  svg.style.visibility = 'hidden';
  return svg;
}
function writeHand(svg, { speed = 1, onDone, root, sound = true } = {}){
  const defs = document.createElementNS(NS, 'defs'); svg.prepend(defs);
  const items = [...(root || svg).querySelectorAll('path')].map(p => ({ p, b: p.getBBox() }))
    .sort((a, c) => (c.b.x + c.b.width) - (a.b.x + a.b.width));
  // timeline (in svg units): letter width + a pause for the gap before it
  let t = 0, prevLeft = null;
  const h = root ? root.getBBox().height * 1.6 : svg.viewBox.baseVal.height;
  items.forEach(it => {
    const id = 'hw' + (uid++);
    const cp = document.createElementNS(NS, 'clipPath'); cp.id = id;
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('y', it.b.y - 3); r.setAttribute('height', it.b.height + 6);
    r.setAttribute('x', it.b.x + it.b.width + 1); r.setAttribute('width', 0);
    cp.appendChild(r); defs.appendChild(cp);
    it.p.setAttribute('clip-path', `url(#${id})`);
    const right = it.b.x + it.b.width;
    if (prevLeft !== null){ const gap = Math.max(0, prevLeft - right); t += gap > h * .12 ? h * .55 : h * .08; }
    it.start = t; it.len = Math.max(it.b.width, h * .18) * 1.15; t += it.len;
    prevLeft = it.b.x; it.r = r;
  });
  const unitsPerMs = h / 260 * speed;
  svg.style.visibility = 'visible'; if (root) root.style.visibility = 'visible';
  const t0 = performance.now();
  (function frame(now){
    const pos = (now - t0) * unitsPerMs;
    let done = true;
    for (const it of items){
      let k = Math.min(1, Math.max(0, (pos - it.start) / it.len));
      if (k < 1) done = false;
      if (k > 0 && !it.played){ it.played = 1; if (sound) Pen.stroke(it.len / unitsPerMs); }
      k = 1 - Math.pow(1 - k, 1.6);
      const w = (it.b.width + 2) * k;
      it.r.setAttribute('x', it.b.x + it.b.width + 1 - w); it.r.setAttribute('width', w);
    }
    if (!done) requestAnimationFrame(frame); else onDone && onDone();
  })(t0);
}
/* write when scrolled into view */
function handOnView(){
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && e.target._svg && !e.target._w){ e.target._w = 1; writeHand(e.target._svg, { speed: 1.25, sound: false }); }
  }), { threshold: .6 });
  document.querySelectorAll('[data-hand][data-onview]').forEach(async el => { el._svg = await mountHand(el); io.observe(el); });
}

function reveals(){
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .18 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

function curtainLinks(){
  const c = document.querySelector('.curtain');
  if (sessionStorage.getItem('noaCurtain')){
    sessionStorage.removeItem('noaCurtain');
    c.style.transition = 'none'; c.classList.add('cover', 'leave');
    requestAnimationFrame(() => requestAnimationFrame(() => { c.style.transition = ''; c.classList.remove('cover'); }));
  }
  document.querySelectorAll('a[data-page]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); c.classList.remove('leave'); c.classList.add('cover');
    try { sessionStorage.setItem('noaCurtain', 1); } catch(_){}
    setTimeout(() => location.href = a.href, 650);
  }));
}

function toast(msg){
  let t = document.querySelector('.toast');
  if (!t){ t = document.createElement('div'); t.className = 'toast'; document.body.append(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3200);
}

/* Soft pen-on-paper sound, made in the browser (no files). Quiet by design. */
const Pen = {
  ctx: null, on: false, buf: null,
  start(){
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      this.ctx.resume(); this.on = true;
      const n = this.ctx.sampleRate * 2, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
      let last = 0; for (let i = 0; i < n; i++){ const w = Math.random() * 2 - 1; last = (last + .04 * w) / 1.04; d[i] = w * .6 + last * 3; }
      this.buf = b;
    } catch(_){ this.on = false; }
  },
  stroke(ms){
    if (!this.on || !this.buf) return;
    const c = this.ctx, t = c.currentTime, dur = Math.min(.9, Math.max(.12, ms / 1000));
    const src = c.createBufferSource(); src.buffer = this.buf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600 + Math.random() * 1400; bp.Q.value = .9;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    const g = c.createGain(); const v = .05;
    g.gain.setValueAtTime(0, t);
    // a few small pressure changes inside one letter, like a real pen
    const steps = Math.max(2, Math.round(dur / .07));
    for (let i = 1; i <= steps; i++) g.gain.linearRampToValueAtTime(v * (.45 + Math.random() * .55), t + dur * i / steps * .95);
    g.gain.linearRampToValueAtTime(0, t + dur + .04);
    src.connect(bp).connect(hp).connect(g).connect(c.destination);
    src.start(t, Math.random() * 1.2); src.stop(t + dur + .1);
  }
};

/* keep at least two words on the last line of any paragraph */
function noWidows(sel = 'p, h2, h3, li, label, .lede'){
  document.querySelectorAll(sel).forEach(el => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let lastText = null, n;
    while ((n = walker.nextNode())) if (n.nodeValue.trim()) lastText = n;
    if (!lastText) return;
    const v = lastText.nodeValue.replace(/\s+$/, ''), words = v.split(' ');
    if (words.length < 3) return;
    const tail = words.slice(-2).join('\u00A0'), keep = words.slice(0, -2).join(' ');
    lastText.nodeValue = keep + ' ' + tail + lastText.nodeValue.slice(v.length);
  });
}

/* Build running text from Noa's own handwritten alphabet */
let GLYPHS = null;
async function loadGlyphs(){ if (!GLYPHS) GLYPHS = await (await fetch('js/noa-glyphs.json?v=1')).json(); return GLYPHS; }
function handText(el, text, { unit = 48, gap = .13, space = .55, lineH = 2.05, align = 'right' } = {}){
  const G = GLYPHS, maxW = el.clientWidth / unit;
  const words = text.trim().split(/\s+/).map(w => {
    const chars = [...w].filter(c => G[c]); let wd = 0;
    chars.forEach((c, i) => { wd += G[c].w + (i ? gap : 0); });
    return { chars, w: wd };
  });
  const lines = [[]]; let lw = 0;
  words.forEach(w => { const add = (lines[lines.length - 1].length ? space : 0) + w.w;
    if (lw + add > maxW && lines[lines.length - 1].length){ lines.push([w]); lw = w.w; } else { lines[lines.length - 1].push(w); lw += add; } });
  let paths = '', n = 0; const H = lines.length * lineH;
  lines.forEach((ln, li) => {
    const lineW = ln.reduce((s, w, i) => s + w.w + (i ? space : 0), 0);
    let x = align === 'center' ? maxW - (maxW - lineW) / 2 : maxW; const y = 1.45 + li * lineH;
    ln.forEach((w, wi) => {
      if (wi) x -= space;
      w.chars.forEach((c, ci) => { if (ci) x -= gap; paths += `<path class="gl" style="--i:${n++}" transform="translate(${x.toFixed(3)} ${y})" d="${G[c].d}"/>`; x -= G[c].w; });
    });
  });
  el.innerHTML = `<svg viewBox="0 0 ${maxW.toFixed(3)} ${H}" style="width:100%;overflow:visible;display:block" fill="currentColor" role="img" aria-label="${text}">${paths}</svg>`;
  return [...el.querySelectorAll('.gl')];
}
