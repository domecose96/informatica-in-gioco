const root=document.documentElement,theme=document.querySelector('#theme');const sun='<svg class="dc-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#dc-sun"/></svg>',moon='<svg class="dc-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#dc-moon"/></svg>';function drawTheme(){let dark=root.dataset.theme==='dark';theme.innerHTML=dark?sun:moon;theme.title=dark?'Tema chiaro':'Tema scuro';theme.setAttribute('aria-label',theme.title)}drawTheme();theme.onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('domecose-home-theme',root.dataset.theme)}catch(e){}drawTheme()};const links=[...document.querySelectorAll('.navlinks a')],sections=links.map(a=>document.querySelector(a.getAttribute('href')));function navState(){let current=sections[0];for(const s of sections)if(s.getBoundingClientRect().top<=155)current=s; if(innerHeight+scrollY>=document.documentElement.scrollHeight-5&&scrollY>0)current=sections.at(-1);links.forEach(a=>{let active=a.hash==='#'+current.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}let navFrame=0;function queueNavState(){if(!navFrame)navFrame=requestAnimationFrame(()=>{navFrame=0;navState()})}window.addEventListener('scroll',queueNavState,{passive:true});window.addEventListener('resize',queueNavState);navState();

// Hero-only interaction; no additional dependencies.
(()=>{const stage=document.querySelector('.dc-prism-stage');const logo=stage.querySelector('img');
 const updateLogo=()=>{stage.querySelector('.prism-brand').classList.toggle('asset-unavailable',!logo.naturalWidth)};
 logo.addEventListener('load',updateLogo);logo.addEventListener('error',updateLogo);if(logo.complete)updateLogo();
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 stage.addEventListener('pointermove',e=>{if(motion.matches||e.pointerType==='touch')return;const r=stage.getBoundingClientRect();const x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));stage.style.setProperty('--rx',`${(0.5-y)*14}deg`);stage.style.setProperty('--ry',`${(x-0.5)*18}deg`);stage.style.setProperty('--lx',`${x*100}%`);stage.style.setProperty('--ly',`${y*100}%`)});
 stage.addEventListener('pointerleave',()=>{for(const key of ['--rx','--ry','--lx','--ly'])stage.style.removeProperty(key)});
})();



const reducePreviewMotion=matchMedia('(prefers-reduced-motion: reduce)');
const hasHoverPointer=matchMedia('(hover: hover) and (pointer: fine)');
let stopActiveCardPreview;

for(const card of document.querySelectorAll('[data-card-preview]')){
 const video=card.querySelector('.card-preview-video');
 let startTimer, playAttempt;

 function stopPreview(){
   clearTimeout(startTimer);
   playAttempt=null;
   card.classList.remove('preview-playing');
   video.pause();
   if(stopActiveCardPreview===stopPreview)stopActiveCardPreview=null;
 }

 function requestPreview(){
   if(reducePreviewMotion.matches||stopActiveCardPreview===stopPreview)return;
   stopActiveCardPreview?.();
   stopActiveCardPreview=stopPreview;
   startTimer=setTimeout(()=>{
     if(!video.hasAttribute('src'))video.src=video.dataset.src;
     if(video.readyState>0)video.currentTime=0;
     const attempt=video.play();
     playAttempt=attempt;
     attempt.catch(()=>{if(playAttempt===attempt)stopPreview();});
   },180);
 }

 video.addEventListener('playing',()=>{
   if(stopActiveCardPreview===stopPreview)card.classList.add('preview-playing');
 });
 video.addEventListener('ended',stopPreview);
 card.addEventListener('pointerenter',event=>{
   if(event.pointerType==='mouse'&&hasHoverPointer.matches)requestPreview();
 });
 card.addEventListener('pointerleave',stopPreview);
 card.addEventListener('focus',()=>{
   if(card.matches(':focus-visible'))requestPreview();
 });
 card.addEventListener('blur',stopPreview);
}

reducePreviewMotion.addEventListener('change',()=>stopActiveCardPreview?.());
window.addEventListener('pagehide',()=>stopActiveCardPreview?.());
