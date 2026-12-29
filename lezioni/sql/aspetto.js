/* Tema chiaro/scuro e medaglie dei moduli. Caricato dopo course.js e prima di boot.js. */
const dcText=(it,en,fr)=>({it,en,fr})[SQL_I18N.lang]||it;

// Tema: stessa preferenza della home (chiave domecose-home-theme); il corso parte chiaro se non è mai stata scelta.
const dcSun='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const dcMoon='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
function dcDrawTheme(){
  const button=document.getElementById('themeToggle');if(!button)return;
  const dark=document.documentElement.dataset.theme==='dark';
  button.innerHTML=dark?dcSun:dcMoon;
  button.title=dark?dcText('Tema chiaro','Light theme','Thème clair'):dcText('Tema scuro','Dark theme','Thème sombre');
  button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(dark));
}
document.getElementById('themeToggle')?.addEventListener('click',()=>{
  const root=document.documentElement;root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
  try{localStorage.setItem('domecose-home-theme',root.dataset.theme);}catch(e){}
  dcDrawTheme();
});

// Medaglie: un modulo è completato quando tutte le sue attività (esercitazione e sfida) sono superate.
function dcMedal(n,size=18){
  return `<svg class="dc-medal" viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true"><path d="M10 2h5l3 9h-5z" fill="#c23b22"/><path d="M22 2h-5l-3 9h5z" fill="#3f6fb0"/><circle cx="16" cy="20" r="10" fill="#e0a93a" stroke="#a8761c" stroke-width="1.5"/><circle cx="16" cy="20" r="7" fill="none" stroke="#fbe7b5" stroke-width="1"/><text x="16" y="24" text-anchor="middle" font-family="Georgia,serif" font-size="10" font-weight="bold" fill="#5a3d08">${n}</text></svg>`;
}
function dcModulesDone(){return groups.map(([,start,end])=>lessons.slice(start,end).every((_,j)=>lessonDone(start+j)));}
function dcMedalTitle(g){return dcText('Medaglia ottenuta: modulo ','Medal earned: module ','Médaille obtenue : module ')+groups[g][0];}
const dcRefreshTree=refreshTree;
refreshTree=function(...args){
  dcRefreshTree(...args);
  const done=dcModulesDone();
  document.querySelectorAll('#sqlTree details').forEach(d=>{const g=+d.dataset.group;if(!done[g])return;const count=d.querySelector('.group-count');if(count&&!d.querySelector('.dc-medal')){count.insertAdjacentHTML('beforebegin',`<span class="tree-medal" title="${esc(dcMedalTitle(g))}">${dcMedal(g+1,16)}</span>`);}});
};
let dcKnownMedals=null;
const dcUpdateProgress=updateProgress;
updateProgress=function(...args){
  dcUpdateProgress(...args);
  const done=dcModulesDone();
  document.querySelectorAll('#progressGroups .progress-line').forEach((line,g)=>{if(done[g]){const check=line.querySelector('.progress-check');if(check)check.outerHTML=`<span class="progress-medal" title="${esc(dcMedalTitle(g))}">${dcMedal(g+1,15)}</span>`;}});
  const shelf=document.getElementById('medalShelf');
  if(shelf){const earned=done.filter(Boolean).length;shelf.innerHTML=`<div class="medal-shelf-title">${esc(dcText('Medaglie','Medals','Médailles'))} <b>${earned}/${groups.length}</b></div><div class="medal-row">${groups.map((g,i)=>`<span class="medal-slot ${done[i]?'earned':''}" title="${esc((done[i]?'':dcText('Da ottenere: ','To earn: ','À obtenir : '))+g[0])}">${dcMedal(i+1,22)}</span>`).join('')}</div>`;}
  if(dcKnownMedals){done.forEach((d,g)=>{if(d&&!dcKnownMedals[g])dcCelebrate(g);});}
  dcKnownMedals=done;
};
function dcCelebrate(g){
  document.querySelector('.medal-toast')?.remove();
  const toast=document.createElement('div');toast.className='medal-toast';toast.setAttribute('role','status');
  toast.innerHTML=`${dcMedal(g+1,44)}<div><b>${esc(dcText('Medaglia ottenuta!','Medal earned!','Médaille obtenue !'))}</b><span>${esc(dcText('Hai completato il modulo ','You completed module ','Tu as terminé le module ')+groups[g][0])}</span></div>`;
  document.body.append(toast);
  setTimeout(()=>toast.classList.add('leaving'),4500);setTimeout(()=>toast.remove(),5000);
}
dcDrawTheme();

// Classe per le modalità Esercitazione e Sfida: sul telefono la consegna occupa solo lo spazio che serve.
const dcRender=render;
render=function(...args){const r=dcRender(...args);document.body.classList.toggle('task-mode',mode!=='guide');dcTablesPanel();return r;};

// Prova: riquadro "Tabelle da usare" sotto la consegna (Esercitazione e Sfida delle interrogazioni, solo da computer).
// Mostra le colonne delle tabelle citate nella soluzione; un clic inserisce il nome nella query (o nello spazio ___ selezionato).
function dcTableColumns(name){if(name==='inventario')return initialInventory().cols;return Object.hasOwn(DB,name)?DB[name].cols:null;}
function dcTablesPanel(){
  document.getElementById('tablesPanel')?.remove();
  const lesson=currentLesson(),task=currentTask();
  if(mode==='guide'||lesson.kind!=='queryBasics'||!task?.sql||!document.getElementById('sqlInput'))return;
  const names=[...new Set((task.sql.toLowerCase().match(/[a-z_]+/g)||[]).filter(w=>dcTableColumns(w)))];
  if(!names.length)return;
  const panel=document.createElement('section');panel.id='tablesPanel';panel.className='tables-panel';
  const label=dcText('Tabella da usare','Table to use','Table à utiliser'),attrs=dcText('Attributi','Attributes','Attributs');
  panel.innerHTML=names.map(n=>`<div class="tables-block"><div class="tables-head"><span class="small">${esc(label)}</span><button type="button" class="tables-name" data-insert="${n}">${n}</button></div><div class="tables-attrs-label">${esc(attrs)}</div><div class="tables-row">${dcTableColumns(n).map(c=>`<button type="button" data-insert="${c}">${c}</button>`).join('')}</div></div>`).join('')+`<p class="tables-tip">${esc(dcText('Clic su un nome per inserirlo nella query.','Click a name to insert it into the query.','Clique sur un nom pour l’insérer dans la requête.'))}</p>`;
  panel.querySelectorAll('[data-insert]').forEach(b=>b.addEventListener('click',()=>{const t=document.getElementById('sqlInput');if(!t)return;if(t.selectionStart===t.selectionEnd)selectBlank(t);t.setRangeText(b.dataset.insert,t.selectionStart,t.selectionEnd,'end');t.dispatchEvent(new Event('input'));t.focus();}));
  document.getElementById('explain').after(panel);
}
dcDrawTheme();
