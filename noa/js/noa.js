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
function writeHand(svg, { speed = 1, onDone, root } = {}){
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
    if (e.isIntersecting && e.target._svg && !e.target._w){ e.target._w = 1; writeHand(e.target._svg, { speed: 1.25 }); }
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
