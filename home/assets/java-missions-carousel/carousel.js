/* Java Missions – modifica solo questo elenco per aggiungere nuove copertine. */
(() => {
  'use strict';
  const assetBase = new URL('./assets/', document.currentScript.src);
  const missions = [
    { src: 'natale.webp', name: 'Operazione Natale', position: '76% center' },
    { src: 'halloween.webp', name: 'Il mistero di Villa Hollow', position: '72% center' }
    // ,{ src: 'nuova-missione.webp', name: 'Nuova missione' }
  ];
  const preview = { src: 'labirinto.webp', name: 'Anteprima di un mondo futuro', position: 'center 18%' };
  // La terza card è un'anticipazione grafica, non una missione pubblicata.
  const deck = missions.length >= 3 ? missions.slice() : [...missions, preview];
  const mod = (n, m) => ((n % m) + m) % m;
  for (const root of document.querySelectorAll('[data-jm-carousel]')) {
    if (root.dataset.ready) continue;
    root.dataset.ready = 'true';
    const bg = document.createElement('img');
    bg.className = 'jm-book'; bg.src = new URL('libro.webp', assetBase); bg.alt = ''; bg.draggable = false; bg.loading = 'lazy'; bg.decoding = 'async';
    const ray = document.createElement('div'); ray.className = 'jm-ray'; ray.setAttribute('aria-hidden','true');
    ray.innerHTML = `<svg viewBox="0 0 800 417" preserveAspectRatio="none"><defs><linearGradient id="jm-g"><stop stop-color="#ffb766" stop-opacity="0"/><stop offset=".48" stop-color="#ffc47b" stop-opacity=".85"/><stop offset="1" stop-color="#ffb766" stop-opacity="0"/></linearGradient></defs><path d="M400 325 C395 267 100 284 76 211 S170 82 360 65 S746 72 725 161 S558 280 400 325" fill="none" stroke="url(#jm-g)" stroke-width="1.25"/><path d="M400 325 Q313 243 213 226 M400 325 Q417 244 400 180 M400 325 Q479 247 589 226" fill="none" stroke="#ffc17a" stroke-opacity=".35" stroke-width="1.25"/></svg>`;
    const particles = document.createElement('div'); particles.className = 'jm-particles'; particles.setAttribute('aria-hidden','true');
    for (let i=0;i<24;i++) { const p=document.createElement('i');p.className='jm-particle'; const f=((i*37)%97)/97; const side=Math.sin(i*12.98); p.style.cssText=`--x:${side*(4+22*f)}cqw;--y:${-f*35}cqw;--o:${.18+.45*Math.sin(f*Math.PI)};--end:${side*32}cqw;--duration:${3+(i%7)*.34}s;--delay:${-f*4}s`;particles.append(p); }
    const orbit=document.createElement('div'); orbit.className='jm-orbit'; orbit.setAttribute('aria-hidden','true');
    root.append(bg,ray,particles,orbit);
    let center=0, timer=null, moving=false, hovered=false;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const DURATION=1050, DWELL=1700;
    function make(slot) {
      const data=deck[mod(center+slot,deck.length)];
      const card=document.createElement('div');card.className='jm-cover jm-new';card.dataset.slot=String(slot);card.style.setProperty('--jm-position',data.position||'center');
      const img=document.createElement('img');img.src=new URL(data.src,assetBase);img.alt=data.name;img.draggable=false;img.loading='lazy';img.decoding='async';card.append(img);orbit.append(card);
      requestAnimationFrame(()=>requestAnimationFrame(()=>card.classList.remove('jm-new')));
      return card;
    }
    for(let i=-2;i<=2;i++)make(i);
    function schedule(delay=DWELL){clearTimeout(timer); if(hovered&&!reduce.matches&&!moving&&deck.length>1)timer=setTimeout(advance,delay);}
    function advance(){
      if(moving||!hovered||reduce.matches)return;
      moving=true;
      for(const card of orbit.children) card.dataset.slot=String(Number(card.dataset.slot)-1);
      // La rotazione in corso termina sempre, anche se il puntatore esce: così le copertine restano allineate.
      setTimeout(()=>{
        center=mod(center+1,deck.length);
        orbit.querySelector('[data-slot="-3"]')?.remove();
        make(2);moving=false;
        root.dataset.active=missions.includes(deck[center])?deck[center].name:preview.name;
        schedule();
      },DURATION+40);
    }
    root.dataset.active=deck[0].name;
    // Parte da tutta la scheda, come le anteprime degli altri giochi; fuori da una scheda, dal carosello.
    const area=root.closest('.entry')||root;
    const start=()=>{if(reduce.matches||hovered)return;hovered=true;root.classList.add('jm-running');schedule(650);};
    const stop=()=>{hovered=false;root.classList.remove('jm-running');clearTimeout(timer);};
    area.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')start();});
    area.addEventListener('pointerleave',stop);
    area.addEventListener('focus',()=>{if(area.matches(':focus-visible'))start();});
    area.addEventListener('blur',stop);
    reduce.addEventListener?.('change',()=>{if(reduce.matches){hovered=false;root.classList.remove('jm-running');clearTimeout(timer);}});
  }
})();
