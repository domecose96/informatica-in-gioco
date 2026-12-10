const root=document.documentElement,theme=document.querySelector('#theme');const sun='<svg class="dc-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#dc-sun"/></svg>',moon='<svg class="dc-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#dc-moon"/></svg>';function drawTheme(){let dark=root.dataset.theme==='dark';theme.innerHTML=dark?sun:moon;theme.title=dark?'Tema chiaro':'Tema scuro';theme.setAttribute('aria-label',theme.title)}drawTheme();theme.onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('domecose-home-theme',root.dataset.theme)}catch(e){}drawTheme()};const links=[...document.querySelectorAll('.navlinks a')],sections=links.map(a=>document.querySelector(a.getAttribute('href')));function navState(){let current=sections[0];for(const s of sections)if(s.getBoundingClientRect().top<=155)current=s; if(innerHeight+scrollY>=document.documentElement.scrollHeight-5&&scrollY>0)current=sections.at(-1);links.forEach(a=>{let active=a.hash==='#'+current.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}window.addEventListener('scroll',navState,{passive:true});window.addEventListener('resize',navState);navState();

const topics=['CREATE TABLE','Chiavi e relazioni','SELECT e FROM','WHERE e confronti','AND, OR e NOT','ORDER BY e LIMIT','DISTINCT','Funzioni di aggregazione','GROUP BY e HAVING','JOIN','Sottoquery','INSERT, UPDATE e DELETE','ALTER, TRUNCATE e DROP','Tipi di JOIN'];
const curriculum=[0,1,11,12,2,3,4,5,6,7,8,9,13,10];
const totalTasks=curriculum.length*2;
function renderStudent(){let data={},last=null,blocked=false;try{data=JSON.parse(localStorage.getItem('dilum-sql-course-v3')||'{}')||{};last=JSON.parse(localStorage.getItem('domecose-sql-resume')||'null')}catch(e){blocked=true}const c=data.completed||{};let tasks=0,lessons=0;for(const i of curriculum){const p=c[i+':practice']===true,q=c[i+':challenge']===true;tasks+=Number(p)+Number(q);lessons+=Number(p&&q)}const pct=Math.round(tasks/totalTasks*100);document.querySelector('#doneLessons').innerHTML=lessons+'<small>/14</small>';document.querySelector('#doneTasks').innerHTML=tasks+'<small>/28</small>';document.querySelector('#studentPercent').textContent=pct+'%';document.querySelector('#studentBar').value=tasks;const id=last?.lessonId??last?.lesson;const position=curriculum.indexOf(id);const valid=position>=0;const resume=document.querySelector('#resumeLink');document.querySelector('#studentNote').textContent=blocked?'Salvataggio locale non disponibile.':tasks===totalTasks?'Percorso SQL completato! Puoi ripassare le lezioni quando vuoi.':tasks||valid?'I tuoi progressi sono qui. Continua da dove eri rimasto.':'Inizia un corso e ritrova qui i tuoi progressi.';document.querySelector('#resumeLabel').textContent=valid?'ULTIMA LEZIONE':'IL PROSSIMO PASSO';document.querySelector('#resumeTitle').textContent=valid?topics[id]:'Basi di dati · SQL';document.querySelector('#resumeSub').textContent=valid?'Lezione '+(position+1)+' di '+curriculum.length+' · '+({guide:'Spiegazione',practice:'Esercitazione',challenge:'Sfida'}[last.mode]||'Spiegazione'):'14 lezioni interattive';resume.href='lezioni/sql/index.html'+(valid?'?riprendi=1':'');resume.innerHTML=(valid?'Riprendi il corso':'Inizia il corso')+' <span><svg class="dc-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#dc-arrow"/></svg></span>'}
renderStudent();window.addEventListener('pageshow',renderStudent);window.addEventListener('storage',renderStudent);window.addEventListener('focus',renderStudent);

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
