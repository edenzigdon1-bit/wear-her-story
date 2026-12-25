/* ---------- the things of each era: only what has a reason to move, moves ----------
   veil, apron, price tag, sweater, bodysuit and keys swing on the rod by themselves (rail.js).
   Here: the card she cuts, the paper plane that circles in front of the clouds and never crosses her,
   the suitcase that leans when you hurry, the pram that rocks (css), the phone that shakes, the coffee that steams. */
(()=>{
const T=k=>document.querySelector(`.poster .pz[data-k="${k}"]`), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* the credit card: whole, then cut */
const card=document.createElement('div'); card.className='pz card'; card.dataset.k='card'; card.innerHTML=['a','b'].map(s=>`<img class="${s}" src="${prop('card-'+s)}?v=${VER}" alt="" draggable="false">`).join(''); posters[0].appendChild(card);
let cutT=0; const cut=()=>{ clearTimeout(cutT); card.classList.remove('cut'); cutT=setTimeout(()=>{ card.classList.add('cut'); if(cur>VH*.6&&wearing===null) SFX.snip(); },calm?0:750); };
let wasIn=false; card.addEventListener('pointerenter',cut);

/* the paper plane takes off, flies one wide circle and lands where it started. The circle always ends before Rachel */
const plane=T('plane'), TH=235*Math.PI/180, REST=3.2, FLY=7.5; let pT=0;
function circle(e){ const a=tall?VH*.022:clamp((VW*.625-plane.offsetLeft-plane.offsetWidth)/1.574,0,VH*.21), b=tall?VH*.02:VH*.10, th=TH+e*2*Math.PI;
  const tilt=q=>Math.atan2(b*Math.cos(q),-a*Math.sin(q)); return `translate(${a*(Math.cos(th)-Math.cos(TH))}px,${b*(Math.sin(th)-Math.sin(TH))}px) rotate(${a?tilt(th)-tilt(TH):0}rad)`; }

const kase=T('case'), phone=T('phone'); let last=0, lx=0, sp=0, rung=false, kicked=false;
T('tray').insertAdjacentHTML('beforeend','<div class="steam"><i></i><i></i><i></i></div>');
function loop(now){ requestAnimationFrame(loop); const dt=Math.min(.05,(now-last)/1000||.016); last=now; if(cur<VH*.3||wearing!==null) return;
  const x=railX(cur), s=clamp((x-lx)/VH/dt,-6,6); lx=x; sp+=(s-sp)*Math.min(1,dt*6);
  const r=card.getBoundingClientRect(), isIn=r.width>0&&r.left<innerWidth*.8&&r.right>innerWidth*.05; if(isIn!==wasIn){ wasIn=isIn; if(isIn) cut(); else { clearTimeout(cutT); card.classList.remove('cut'); } }
  const pr=posters[4].getBoundingClientRect(), on=pr.left<innerWidth*.7&&pr.right>0;
  if(!calm&&on){ pT+=dt; const c=pT%(REST+FLY), k=clamp((c-REST)/FLY,0,1), e=k<.12?k*k/.24/.88:k>.88?1-(1-k)*(1-k)/.24/.88:(k-.06)/.88;   // slow start, steady flight, soft landing
    plane.style.transform=k>0&&k<1?circle(e):'none'; }
  if(!calm&&on) kase.firstChild.style.transform=`rotate(${clamp(-sp*1.7,-6,6)}deg)`;
  const h=phone.getBoundingClientRect(), pn=(h.left+h.width/2)/innerWidth; if(pn>.05&&pn<.85&&!rung){ rung=true; phone.classList.remove('ring'); void phone.offsetWidth; phone.classList.add('ring'); } if(pn<-.4||pn>1.4) rung=false;
  // six keys, one after the other
  if(RAIL){ const K=RAIL.N.filter(n=>n.ring), d=Math.abs(K[2].d._c-x-VW/2)/slots[0].offsetWidth; if(d<.7&&!kicked){ kicked=true; K.forEach((n,i)=>setTimeout(()=>{ n.w[0]+=1.5; },i*130)); } if(d>1.6) kicked=false; }
}
requestAnimationFrame(loop);
})();
