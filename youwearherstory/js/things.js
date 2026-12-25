/* ---------- the things of each era: only what has a reason to move, moves ----------
   veil, apron, price tag, sweater, bodysuit and keys swing on the rod by themselves (rail.js).
   Here: the card she cuts, the paper plane that comes back, the suitcase that walks along with you,
   the pram that rocks (css), the phone that shakes, and the coffee that steams. */
(()=>{
const T=k=>things.find(d=>d._t.k===k), calm=matchMedia('(prefers-reduced-motion:reduce)').matches, near=d=>{ const c=railX(cur)+VW/2; return (d._c-c)/slots[0].offsetWidth; };

/* the credit card: whole, then cut */
const card=document.createElement('div'); card.className='pz card'; card.dataset.k='card'; card.innerHTML=['a','b'].map(s=>`<img class="${s}" src="${prop('card-'+s)}?v=${VER}" alt="" draggable="false">`).join(''); posters[0].appendChild(card);
let cutT=0; const cut=()=>{ clearTimeout(cutT); card.classList.remove('cut'); cutT=setTimeout(()=>{ card.classList.add('cut'); if(cur>VH*.6&&wearing===null) SFX.snip(); },calm?0:750); };
let wasIn=false; card.addEventListener('pointerenter',cut);

/* the paper plane takes off, loops behind her, and lands where it started */
const plane=posters[4].querySelector('.pz[data-k="plane"]'), P=[[0,0],[22,-5],[43,-6],[57,-1],[63,9],[52,17],[34,14],[20,2],[4,-13],[-16,-17],[-30,-9],[-27,3],[-13,5]];
const at=u=>{ const n=P.length, f=((u%1)+1)%1*n, i=Math.floor(f), t=f-i, p=k=>P[(i+k+n)%n], h=a=>.5*(2*p(0)[a]+(p(1)[a]-p(-1)[a])*t+(2*p(-1)[a]-5*p(0)[a]+4*p(1)[a]-p(2)[a])*t*t+(3*p(0)[a]-p(-1)[a]-3*p(1)[a]+p(2)[a])*t*t*t); return [h(0),h(1)]; };
const REST=3.2, FLY=7.5; let pT=0;

const kase=T('case'), phone=T('phone'), pram=T('pram'), stands=things.filter(d=>!d._t.o.hang); let last=0, lx=0, sp=0, rung=false, kicked=false;
T('tray').insertAdjacentHTML('beforeend','<div class="steam"><i></i><i></i><i></i></div>');
function loop(now){ requestAnimationFrame(loop); const dt=Math.min(.05,(now-last)/1000||.016); last=now; if(cur<VH*.3||wearing!==null) return;
  const x=railX(cur), s=clamp((x-lx)/VH/dt,-6,6); lx=x; sp+=(s-sp)*Math.min(1,dt*6);
  const r=card.getBoundingClientRect(), isIn=r.left<innerWidth*.8&&r.right>innerWidth*.05; if(isIn!==wasIn){ wasIn=isIn; if(isIn) cut(); else { clearTimeout(cutT); card.classList.remove('cut'); } }
  const pr=posters[4].getBoundingClientRect();
  if(!calm&&pr.left<innerWidth*.7&&pr.right>0){ pT+=dt; const c=pT%(REST+FLY), k=clamp((c-REST)/FLY,0,1), e=k<.12?k*k/.24/.88:k>.88?1-(1-k)*(1-k)/.24/.88:(k-.06)/.88;   // slow start, steady flight, soft landing
    const a=at(e), b=at(e+.004), z=at(.004); let g=Math.atan2(b[1]-a[1],b[0]-a[0])-Math.atan2(z[1],z[0]); plane.style.transform=k>0&&k<1?`translate(${a[0]}vh,${a[1]}vh) rotate(${g}rad)`:'none'; }
  // standing things take the light like the clothes do
  stands.forEach(d=>{ const n=Math.abs(near(d)); if(n<4) d.firstChild.style.filter=`brightness(${.66+.34*Math.max(0,1-n*.7)})`; });
  // the suitcase stays with you for a few steps, leaning back when you hurry
  const kn=near(kase); if(!calm&&Math.abs(kn)<4) kase.firstChild.style.transform=`translateX(${clamp(-kn*.3,-.28,.28)*slots[0].offsetWidth}px) rotate(${clamp(-sp*1.7,-6,6)}deg)`;
  const pn=Math.abs(near(phone)); if(pn<.55&&!rung){ rung=true; phone.classList.remove('ring'); void phone.offsetWidth; phone.classList.add('ring'); } if(pn>1.6) rung=false;
  // six keys, one after the other
  if(RAIL){ const K=RAIL.N.filter(n=>n.ring), d=Math.abs(near(K[2].d)); if(d<.7&&!kicked){ kicked=true; K.forEach((n,i)=>setTimeout(()=>{ n.w[0]+=1.5; },i*130)); } if(d>1.6) kicked=false; }
}
requestAnimationFrame(loop);
})();
