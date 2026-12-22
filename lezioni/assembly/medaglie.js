/* Medaglie dei moduli e striscia dei passaggi in basso, come nel corso SQL.
   Un modulo dà la medaglia quando tutte le sue lezioni sono completate. */
(()=>{'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function medal(n,size=18){return `<svg class="dc-medal" viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true"><path d="M10 2h5l3 9h-5z" fill="#c23b22"/><path d="M22 2h-5l-3 9h5z" fill="#3f6fb0"/><circle cx="16" cy="20" r="10" fill="#e0a93a" stroke="#a8761c" stroke-width="1.5"/><circle cx="16" cy="20" r="7" fill="none" stroke="#fbe7b5" stroke-width="1"/><text x="16" y="24" text-anchor="middle" font-family="Georgia,serif" font-size="10" font-weight="bold" fill="#5a3d08">${n}</text></svg>`}
const folderName=d=>(d.querySelector('.folder-name')?.textContent||'').replace(/^\d+\s*·\s*/,'');
function modulesState(){return [...document.querySelectorAll('#lessonList details.module:not(.extra)')].map(d=>{const [a,b]=(d.querySelector('.group-count')?.textContent||'0/1').split('/').map(Number);return {name:folderName(d),done:b>0&&a===b,el:d}})}
let known=null,busy=false;
function drawMedals(){if(busy)return;busy=true;try{
 const mods=modulesState();if(!mods.length)return;
 mods.forEach((m,g)=>{const has=m.el.querySelector('.tree-medal');if(m.done&&!has){m.el.querySelector('.group-count')?.insertAdjacentHTML('beforebegin',`<span class="tree-medal" title="${esc('Medaglia ottenuta: modulo '+m.name)}">${medal(g+1,16)}</span>`)}else if(!m.done&&has)has.remove()});
 document.querySelectorAll('#progressGroups .progress-line').forEach((line,g)=>{const m=mods[g];if(!m)return;const c=line.querySelector('.progress-check');if(m.done&&c)c.outerHTML=`<span class="progress-medal" title="${esc('Medaglia ottenuta: modulo '+m.name)}">${medal(g+1,15)}</span>`});
 let shelf=$('#medalShelf');if(!shelf){shelf=document.createElement('div');shelf.id='medalShelf';shelf.className='medal-shelf';$('#progressGroups')?.before(shelf)}
 const earned=mods.filter(m=>m.done).length,html=`<div class="medal-shelf-title">Medaglie <b>${earned}/${mods.length}</b></div><div class="medal-row">${mods.map((m,i)=>`<span class="medal-slot ${m.done?'earned':''}" title="${esc((m.done?'':'Da ottenere: ')+m.name)}">${medal(i+1,22)}</span>`).join('')}</div>`;
 if(shelf.innerHTML!==html)shelf.innerHTML=html;
 const now=mods.map(m=>m.done);if(known)now.forEach((d,g)=>{if(d&&!known[g])celebrate(g,mods[g].name)});known=now;
}finally{busy=false}}
function celebrate(g,name){$('.medal-toast')?.remove();const t=document.createElement('div');t.className='medal-toast';t.setAttribute('role','status');t.innerHTML=`${medal(g+1,44)}<div><b>Medaglia ottenuta!</b><span>${esc('Hai completato il modulo '+name)}</span></div>`;document.body.append(t);setTimeout(()=>t.classList.add('leaving'),4500);setTimeout(()=>t.remove(),5000)}

/* Striscia in basso: modulo → passaggi della lezione, con il passo attuale evidenziato. */
const taskSteps=['Leggi la consegna','Scrivi il codice','Emula','Controlla'];
function drawStrip(){
 const strip=$('#orderStrip');if(!strip)return;
 const mode=document.body.dataset.lessonMode||'guide',eyebrow=($('.lesson-header .eyebrow')?.textContent||'').split('·').pop().trim();
 let label=eyebrow||'Assembly 8086',chips;
 if(mode!=='guide'){label=mode==='challenge'?'Sfida':'Esercitazione';chips=taskSteps.map(n=>({n,c:''}))}
 else{const phases=[...document.querySelectorAll('.g18-progress [data-phase]')],steps=phases.length?phases:[...document.querySelectorAll('.g18-progress [data-gstep]')];
  const cur=steps.findIndex(b=>b.classList.contains('active'));
  chips=steps.map((b,i)=>({n:b.title||('Passo '+(i+1)),c:i===cur?'on':i<cur?'past':'',i}));}
 const html=`<span class="label">${esc(label)} →</span>`+(chips||[]).map(x=>`<span class="chip ${x.c}" ${x.c==='on'?'aria-current="step"':''}>${esc(x.n)}</span>`).join('');
 if(strip.dataset.src===html)return;strip.dataset.src=html;strip.innerHTML=html;fitStrip(strip);
}
/* Se i passaggi non stanno nella striscia, restano quelli vicini al passo attuale e ai lati compare "…". */
function fitStrip(strip){
 const main=strip.parentElement,cs=getComputedStyle(main);
 strip.style.marginLeft='-'+cs.paddingLeft;strip.style.marginRight='-'+cs.paddingRight;strip.style.marginBottom='-'+cs.paddingBottom;
 strip.classList.remove('tight');const over=()=>strip.scrollWidth>strip.clientWidth+1;
 if(!over())return;strip.classList.add('tight');if(!over())return;
 const chips=[...strip.querySelectorAll('.chip')];let cur=chips.findIndex(c=>c.classList.contains('on'));if(cur<0)cur=0;
 let lo=0,hi=chips.length-1;const more=side=>{const m=document.createElement('span');m.className='chip more';m.textContent='…';m.dataset.side=side;return m};
 let left=null,right=null;
 while(over()&&hi>lo){if(hi-cur>=cur-lo){chips[hi].remove();hi--;if(!right){right=more('r');strip.append(right)}}else{chips[lo].remove();lo++;if(!left){left=more('l');strip.querySelector('.label').after(left)}}}
}
addEventListener('resize',()=>{const s=$('#orderStrip');if(s){delete s.dataset.src;drawStrip()}});
let queued=false;const tick=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;drawMedals();drawStrip()})};
new MutationObserver(tick).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-lesson-mode']});
tick();
})();
