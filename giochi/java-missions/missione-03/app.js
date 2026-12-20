'use strict';
const $=s=>document.querySelector(s),app=$('#app');
const KEY='domecose-java-missions-ghiaccio-v1';
const fresh=()=>({started:false,files:{},completed:[],results:{}});
let s;try{s={...fresh(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{s=fresh()}
let hintIndex=-1,jmCodeMirror=null;
let view='home',viewHistory=[],current='',activeFile='',pathHidden=false,infoTab='trace',termTab='terminal';
let output='Pronto. Scrivi il codice Java e verifica gli obiettivi.',busy=false,runWaiting=false,runStreamed=false,engineReady=false,toastTimer;
const freshSim=()=>({events:[],data:null,output:'',mode:'manual',busy:false,waiting:false,started:false});
let sim=freshSim();
// Replace untouched legacy starters only; preserve student work and completed chapters.
const legacyStarterHashes={"Frammento.java":"d6343ffd","Inventario.java":"f1d3ca50","Nodo.java":"81005de7","Pila.java":"19bf99c8","Coda.java":"184735f5","ListaConcatenata.java":"b284e2b2","Main.java":"8211831d"};
function starterHash(source){let h=2166136261;for(let i=0;i<source.length;i++)h=Math.imul(h^source.charCodeAt(i),16777619);return (h>>>0).toString(16)}
let migratedStarters=false;
for(const c of window.MISSIONS){if(s.completed.includes(c.id))continue;for(const f of c.files||[c.file]){const source=s.files[f];if(typeof source==='string'&&starterHash(source)===legacyStarterHashes[f]){s.files[f]=c.starters?.[f]||c.starter;migratedStarters=true}}}
if(migratedStarters){try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{notify('Salvataggio locale non disponibile.')}}
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const chapters=()=>MISSIONS;
const chapter=id=>MISSIONS.find(c=>c.id===id);
const chapterFiles=c=>c.files||[c.file];
const first=()=>chapters().find(c=>!s.completed.includes(c.id))||chapters().at(-1);
const allowed=c=>{const a=chapters(),i=a.indexOf(c);return i>=0&&a.slice(0,i).every(x=>s.completed.includes(x.id))};
const count=()=>chapters().filter(c=>s.completed.includes(c.id)).length;
function progress(){const n=count(),total=chapters().length;return `<div class="progressbox"><div class="progresslabel"><span>Avanzamento avventura</span><strong>${n} / ${total} capitoli</strong></div><div class="progress"><span style="width:${100*n/total}%"></span></div></div>`}
function notify(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600)}
function modal(title,html){$('#modalbody').innerHTML=`<h2>${esc(title)}</h2>${html}`;$('#modal').showModal()}
function bind(id,fn){const e=document.getElementById(id);if(e)e.onclick=fn}
function setView(v){if(busy)return;if(view==='simulation'&&v!=='simulation'){cancelSimulation();sim=freshSim()}if(v==='hub'){location.href='../index.html';return}if(v!==view)viewHistory.push(view);view=v;render();window.scrollTo(0,0)}
function goBack(){if(busy)return;if(view==='simulation'){cancelSimulation();sim=freshSim()}if(view==='home'){location.href='../index.html';return}const previous=viewHistory.pop()||'home';view=previous;render();window.scrollTo(0,0)}
function openChapter(id){if(busy)return;const c=chapter(id);if(!c||!allowed(c)||!s.started){notify('Completa prima il capitolo precedente.');return}current=id;setView('story')}
function fallbackStarter(file){
 const names={'Frammento.java':'Frammento','Inventario.java':'Inventario','Nodo.java':'Nodo','Pila.java':'Pila','Coda.java':'Coda','ListaConcatenata.java':'ListaConcatenata','Main.java':'Main'};
 const name=names[file]||file.replace('.java','');
 if(file==='Inventario.java')return `import java.util.ArrayList;\n\npublic class ${name} {\n\n}`;
 if(file==='Main.java')return `import java.util.Scanner;\n\npublic class ${name} {\n\n    public static void main(String[] args) {\n\n    }\n}`;
 return `public class ${name} {\n\n}`;
}
function ensureFile(c){for(const file of chapterFiles(c)){if(!(file in s.files))s.files[file]=c.starters?.[file]||(file===c.file?c.starter:fallbackStarter(file))||fallbackStarter(file)}save()}
function startChapter(){const c=chapter(current);ensureFile(c);activeFile=chapterFiles(c).includes(activeFile)?activeFile:c.file;infoTab='trace';hintIndex=-1;termTab='terminal';output=s.results[c.id]?.output||'Pronto. Il codice sarà verificato dal motore Java.';setView('work')}
function render(){if(jmCodeMirror){jmCodeMirror.toTextArea();jmCodeMirror=null}document.body.dataset.view=view;document.title='Il labirinto di ghiaccio · Java Missions';$('#navcontext').textContent='';$('#workbar').hidden=view!=='work';$('#togglePath').hidden=view!=='work';const brand=$('#brandBack');brand.setAttribute('aria-disabled',String(view==='hub'));brand.onclick=()=>{if(view!=='hub')goBack()};if(view==='home')home();else if(view==='prologue')prologue();else if(view==='story')story();else if(view==='work')work();else if(view==='simulation')simulation();syncMusicScene(view)}
function home(){let list=chapters();app.innerHTML=`<section class="shell"><div class="hero" style="--hero:url('assets/cover.webp')"><img class="hero-art" src="assets/cover.webp" alt="" fetchpriority="high"><div class="herotext"><button class="ghost hub-back" id="backcatalog">← Tutte le missioni</button><div class="eyebrow season"><span class="season-dot"></span> MISSIONE 03 <span class="thin-sep"></span> GENNAIO 2027</div><div class="hero-kicker">OGNI RICORDO LASCIA UNA TRACCIA</div><h1>Il labirinto<br><span>di ghiaccio</span></h1><p>Il Cuore della Memoria si è frantumato. Esplora il labirinto con Kai e Nix, ricostruisci i sentieri e riattiva il portale con il tuo codice Java.</p><div class="herofacts"><span><b>JAVA</b></span><span>${list.length} capitoli</span><span>Un’unica avventura</span></div><div class="heroactions"><button class="primary" id="begin">${count()===list.length?'Rivedi l’avventura':s.started?'Continua l’avventura':'Inizia l’avventura'} <span class="btnarrow">→</span></button></div></div><aside class="missionbrief glass"><div class="brief-top"><span class="eyebrow">IL TUO INCARICO</span><span class="brief-badge">GEN 2027</span></div><h2>Quattro frammenti.<br>Un solo destino.</h2><p>Recupera i frammenti, purificali e ricostruisci il Cuore della Memoria.</p><div class="brief-line"><span class="brief-icon">01</span><div><b>Memorizza</b><small>Pila e riferimenti</small></div></div><div class="brief-line"><span class="brief-icon">02</span><div><b>Purifica</b><small>Coda e inventario</small></div></div><div class="brief-line"><span class="brief-icon">03</span><div><b>Ricostruisci</b><small>Lista concatenata</small></div></div><div class="brief-progress">${progress()}</div></aside><div class="scene-tag"><span></span> MONTI DEL NORD <i>·</i> CUORE DELLA MEMORIA</div></div><section class="chapterdeck glass"><div class="overviewbar"><div><div class="eyebrow">IL TUO VIAGGIO</div><h2>I capitoli dell’avventura</h2></div><div class="deckmeta">Percorso completo<span class="thin-sep"></span>${count()} / ${list.length} completati</div></div><div class="chaptergrid">${list.map((c,i)=>`<button class="tile ${allowed(c)?'':'locked'} ${allowed(c)?'active':''} ${s.completed.includes(c.id)?'complete':''}" data-chapter="${c.id}" ${!s.started||!allowed(c)?'disabled':''}><div class="tileart"><img src="assets/${c.img}.webp" alt=""><span class="tilenum">${String(i+1).padStart(2,'0')}</span><span class="tilelock">${s.completed.includes(c.id)?'✓':allowed(c)?'<svg class="tile-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M4.5 2.5 8 6 4.5 9.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>':'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>'}</span></div><div class="tiletext"><span class="eyebrow">CAPITOLO ${String(i+1).padStart(2,'0')}</span><strong>${esc(c.title)}</strong><small>${esc(chapterFiles(c).join(' · '))}</small><span class="tilebar"><i style="width:${s.completed.includes(c.id)?'100':'0'}%"></i></span></div></button>`).join('')}</div></section><div class="footerhint"><span>JAVA MISSIONS / 03</span><span>I progressi vengono conservati in questo browser.</span><span>IL LABIRINTO DI GHIACCIO</span></div></section>`;
 bind('backcatalog',()=>setView('hub'));bind('begin',()=>{if(!s.started)setView('prologue');else openChapter(first().id)});app.querySelectorAll('[data-chapter]').forEach(x=>x.onclick=()=>openChapter(x.dataset.chapter));}
function prologue(){app.innerHTML=`<section class="storyscreen"><div class="storycard" style="--scene:url('assets/cover.webp')"><div class="storytext"><div class="eyebrow">PROLOGO · SOTTO LA NEVE</div><h1>Il Cuore si è frantumato.</h1><p>Tra le montagne del Nord, nascosto da secoli sotto la neve, sorge un antico labirinto di ghiaccio. Al suo interno è custodito il Cuore della Memoria, un cristallo capace di conservare i ricordi e mantenere in equilibrio l’intera struttura.</p><p>Durante una violenta tempesta il cristallo si è frantumato. Kai, un giovane esploratore, entra nel labirinto accompagnato da Nix, una volpe artica capace di percepire i frammenti. Non appena attraversano il portale, l’ingresso si chiude alle loro spalle.</p><p>Per ritrovare l’uscita Kai dovrà memorizzare i percorsi, tornare sui propri passi, organizzare i frammenti e ricostruire i collegamenti tra le stanze.</p><div class="prologue-action"><button class="primary" id="startAdventure">Inizia il primo capitolo <span class="btnarrow">→</span></button><span>6 capitoli · Un progetto Java completo</span></div></div></div></section>`;bind('startAdventure',()=>{s.started=true;save();openChapter(first().id)})}
function story(){const c=chapter(current),a=chapters(),i=a.indexOf(c),done=s.completed.includes(c.id);app.innerHTML=`<section class="storyscreen cinematic"><div class="storynav"><button class="map-return" id="backhome" aria-label="Torna alla mappa dell’avventura">← Mappa dell’avventura</button><div class="storynav-progress">${progress()}</div><span class="eyebrow">SCENA ${String(i+1).padStart(2,'0')} / ${a.length}</span></div><div class="storycard chapterstory" style="--scene:url('assets/${c.img}.webp')"><div class="story-artwork"><div class="story-art-tag"><span class="season-dot"></span> LABIRINTO DI GHIACCIO</div><figure class="chapter-art"><img src="assets/${c.img}.webp" alt="Illustrazione: ${esc(c.title)}"></figure></div><div class="storytext glass"><div class="eyebrow">CAPITOLO ${String(i+1).padStart(2,'0')} ${done?'· COMPLETATO':''}</div><h1>${esc(c.title)}</h1><div class="storydivider"></div><p>${esc(c.story)}</p><div class="storyactions"><button class="primary hub-enter" id="code"><span class="cta-label">${done?'Rivedi il codice':'Apri il laboratorio'}</span><span class="btnarrow">→</span></button></div></div></div><div class="storygoals glass"><div><div class="eyebrow">IL PROSSIMO PASSO</div><h2>Obiettivi del capitolo</h2><p>Scrivi e verifica il codice per far proseguire la storia.</p></div><div class="goalgrid" data-count="${c.objectives.length}">${c.objectives.map((o,j)=>`<div class="objective"><span class="circle">${done?'✓':String(j+1).padStart(2,'0')}</span>${esc(o)}</div>`).join('')}</div></div></section>`;bind('code',startChapter);bind('backhome',()=>setView('home'))}
function getFiles(c){const upto=chapters().slice(0,chapters().indexOf(c)+1);return [...new Set(upto.flatMap(chapterFiles))].filter(f=>f in s.files)}
function payloadFiles(c){return Object.fromEntries(getFiles(c).map(k=>[k,s.files[k]]))}
function updateEditor(){if(!jmCodeMirror||!$('#lines'))return;const code=jmCodeMirror.getValue();$('#lines').textContent=Array.from({length:Math.max(1,code.split('\n').length)},(_,i)=>i+1).join('\n');$('#lines').scrollTop=jmCodeMirror.getScrollInfo().top}
function bridge(){return `<p><b>GhiaccioIO</b> è fornito dal gioco. Invia gli eventi dopo ogni aggiornamento reale dello stato Java.</p><div class="objective"><code>GhiaccioIO.inizio(...)</code></div><div class="objective"><code>GhiaccioIO.mossa(...)</code></div><div class="objective"><code>GhiaccioIO.stato(...)</code></div><div class="objective"><code>GhiaccioIO.purificazione(...)</code></div><div class="objective"><code>GhiaccioIO.cuore(...)</code></div><div class="objective"><code>GhiaccioIO.fine(...)</code></div><p>Il frontend rappresenta gli eventi ricevuti; non decide le azioni al posto del programma Java.</p>`}
function showInfo(){const c=chapter(current),hints=c.hints||[];let html;if(infoTab==='hints'){if(!hints.length)html='<div class="ice-empty">I suggerimenti contestuali saranno aggiunti con i contenuti didattici.</div>';else if(hintIndex<0)html=`<div class="hint-intro"><span class="hint-symbol">✦</span><div><strong>Un aiuto alla volta</strong><p>Prova prima da solo. Se ti blocchi, scopri un indizio.</p></div><button class="hint-reveal" id="hintReveal">Mostra il primo suggerimento →</button></div>`;else html=`<div class="hint-card"><div class="hint-head"><span>INDIZIO ${String(hintIndex+1).padStart(2,'0')}</span><span>${hintIndex+1} / ${hints.length}</span></div><p>${esc(hints[hintIndex])}</p><div class="hint-controls"><button id="hintPrev" ${hintIndex===0?'disabled':''}>←</button><div class="hint-dots">${hints.map((_,i)=>`<span class="${i===hintIndex?'selected':i<hintIndex?'seen':''}"></span>`).join('')}</div><button id="hintNext" ${hintIndex===hints.length-1?'disabled':''}>→</button></div></div>`}else if(infoTab==='bridge')html=bridge();else{infoTab='trace';html=`<p>${esc(c.trace||c.story)}</p>${(c.signatures||[]).map(line=>`<p>${esc(line)}</p>`).join('')}`}$('#infobody').innerHTML=html;$('#infobody').classList.toggle('hint-mode',infoTab==='hints');$('#infotabs').querySelectorAll('button').forEach(x=>{x.classList.toggle('active',x.dataset.info===infoTab);x.setAttribute('aria-pressed',String(x.dataset.info===infoTab))});bind('hintReveal',()=>{hintIndex=0;showInfo()});bind('hintPrev',()=>{if(hintIndex>0){hintIndex--;showInfo()}});bind('hintNext',()=>{if(hintIndex<hints.length-1){hintIndex++;showInfo()}})}
function renderObjectives(){const c=chapter(current),r=s.results[c.id],n=r?.tests?.filter(x=>x.ok).length||0;$('#objectives').innerHTML=c.objectives.map((o,i)=>{const t=r?.tests?.[i];return `<div class="objective ${t?t.ok?'ok':'fail':''}"><span class="circle">${t?t.ok?'✓':'×':'·'}</span><div>${esc(o)}${t?`<span class="objdetail">${esc(t.detail)}</span>`:''}</div></div>`}).join('');$('#testcount').textContent=`${n} / ${r?.tests?.length||c.tests?.length||c.objectives.length}`;$('#next').disabled=!s.completed.includes(c.id)||busy;$('#next').parentElement.classList.toggle('chapter-cleared',s.completed.includes(c.id));$('#next').textContent=c.id==='cuore'?'Avvia il labirinto →':'Continua la storia →'}
function showTerminal(){const r=s.results[current],out=$('#terminalout');if(!out)return;out.textContent=termTab==='terminal'?output:r?.tests?.length?r.tests.map((t,i)=>`${t.ok?'✓':'✗'} ${(chapter(current).objectives[i]||'Verifica '+(i+1))} — ${t.detail}`).join('\n'):'Nessun test eseguito.';const form=$('#terminalinput');if(form)form.hidden=!(termTab==='terminal'&&runWaiting&&busy);out.scrollTop=out.scrollHeight;document.querySelectorAll('[data-term]').forEach(b=>b.classList.toggle('active',b.dataset.term===termTab))}
function sendTerminalInput(event){event.preventDefault();if(!busy||!runWaiting)return;const field=$('#terminalstdin'),value=field.value;output+=value+'\n';JavaEngine.sendInput(value);field.value='';runWaiting=false;showTerminal()}
function markEdit(c){const a=chapters(),idx=a.indexOf(c),stale=a.slice(idx).map(x=>x.id);s.completed=s.completed.filter(x=>!stale.includes(x));for(const id of stale)delete s.results[id];save();renderObjectives();$('#workprogress').innerHTML=progress();$('#savehint').textContent='Salvato · da verificare';app.querySelectorAll('.chapterbtn').forEach(x=>{const ch=chapter(x.dataset.chapter);x.disabled=!allowed(ch);const mark=x.querySelector('.num');mark.classList.toggle('passed',s.completed.includes(ch.id));mark.textContent=s.completed.includes(ch.id)?'✓':String(a.indexOf(ch)+1).padStart(2,'0')})}
function selectProjectFile(file,c){if(busy||file===activeFile)return;activeFile=file;const readonly=!chapterFiles(c).includes(activeFile),ta=$('#codeinput');app.querySelectorAll('[data-file]').forEach(button=>{const selected=button.dataset.file===activeFile;button.classList.toggle('active',selected);button.setAttribute('aria-selected',String(selected))});ta.value=s.files[activeFile]||'';ta.readOnly=readonly;jmCodeMirror?.setValue(ta.value);jmCodeMirror?.setOption('readOnly',readonly?'nocursor':false);ta.setAttribute('aria-label',`Editor ${activeFile}`);$('#savehint').textContent=readonly?'File di supporto · sola lettura':'Salvato nel browser';updateEditor()}
function installTerminalToggle(){
  const terminal=document.querySelector('body[data-view="work"] .center > .terminal');
  const work=document.querySelector('body[data-view="work"] .work');
  if(!terminal||!work||work.dataset.terminalToggleReady)return;
  work.dataset.terminalToggleReady='true';
  const footer=document.createElement('div'),button=document.createElement('button');
  let terminalVisible=localStorage.getItem('jm-terminal-visible')!=='false';
  footer.className='jm-work-footer';button.className='terminaltoggle';button.type='button';
  const update=()=>{terminal.hidden=!terminalVisible;button.textContent=terminalVisible?'Nascondi terminale':'Mostra terminale';button.setAttribute('aria-pressed',String(terminalVisible));button.title=terminalVisible?'Nascondi terminale':'Mostra terminale';};
  button.onclick=()=>{terminalVisible=!terminalVisible;localStorage.setItem('jm-terminal-visible',String(terminalVisible));update()};
  footer.append(button);work.append(footer);update();
}
function installWorkspaceSplitter(){
  const center=document.querySelector('body[data-view="work"] .center');
  const editor=center?.querySelector(':scope > .editorpanel');
  const terminal=center?.querySelector(':scope > .terminal');
  const handle=center?.querySelector(':scope > .workspace-split');
  if(!center||!editor||!terminal||!handle||center.dataset.workspaceSplitReady)return;
  center.dataset.workspaceSplitReady='true';
  const key='jm-editor-terminal-split-v1';
  const stored=Number(localStorage.getItem(key));
  let ratio=Number.isFinite(stored)&&stored>=0.25&&stored<=0.85?stored:0.58;
  const totalHeight=()=>Math.max(1,center.clientHeight-handle.offsetHeight);
  function updateAria(total,minEditor,minTerminal,editorHeight){
    const min=Math.round(minEditor/total*100),max=Math.round((total-minTerminal)/total*100);
    handle.setAttribute('aria-valuemin',String(min));
    handle.setAttribute('aria-valuemax',String(max));
    handle.setAttribute('aria-valuenow',String(Math.round(editorHeight/total*100)));
  }
  function setEditorHeight(height,persist=false){
    const total=totalHeight();
    let minEditor=220,minTerminal=125;
    if(total<minEditor+minTerminal){minEditor=total*.52;minTerminal=total*.28}
    const next=Math.max(minEditor,Math.min(total-minTerminal,height));
    ratio=next/total;
    editor.style.flex=`0 0 ${next}px`;
    terminal.style.flex='1 1 0px';
    updateAria(total,minEditor,minTerminal,next);
    if(persist)localStorage.setItem(key,String(ratio));
    requestAnimationFrame(()=>jmCodeMirror?.refresh());
  }
  const applyRatio=()=>setEditorHeight(totalHeight()*ratio);
  requestAnimationFrame(applyRatio);
  if(window.jmSplitResize)window.removeEventListener('resize',window.jmSplitResize);window.jmSplitResize=applyRatio;window.addEventListener('resize',applyRatio,{passive:true});
  let drag=null;
  handle.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    event.preventDefault();
    drag={id:event.pointerId,y:event.clientY,height:editor.getBoundingClientRect().height};
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    setEditorHeight(drag.height+event.clientY-drag.y);
  });
  const finishDrag=event=>{
    if(!drag||drag.id!==event.pointerId)return;
    drag=null;
    localStorage.setItem(key,String(ratio));
  };
  handle.addEventListener('pointerup',finishDrag);
  handle.addEventListener('pointercancel',finishDrag);
  handle.addEventListener('lostpointercapture',event=>{if(drag?.id===event.pointerId)finishDrag(event)});
  handle.addEventListener('keydown',event=>{
    const step=event.shiftKey?60:20;
    let delta=event.key==='ArrowDown'?step:event.key==='ArrowUp'?-step:0;
    if(event.key==='Home')delta=-Infinity;
    if(event.key==='End')delta=Infinity;
    if(!delta)return;
    event.preventDefault();
    const total=totalHeight();
    setEditorHeight(delta===Infinity?total:delta===-Infinity?0:editor.getBoundingClientRect().height+delta,true);
  });
  handle.addEventListener('dblclick',()=>setEditorHeight(totalHeight()*.72,true));
}
function work(){const c=chapter(current),a=chapters(),i=a.indexOf(c),files=getFiles(c);if(!files.includes(activeFile))activeFile=c.file;const readonly=!chapterFiles(c).includes(activeFile);app.innerHTML=`<section class="work${pathHidden?' path-hidden':''}"><div class="workspace"><aside class="panel side" id="chapterPath"><div class="paneltitle"><span>IL PERCORSO</span><span>${String(i+1).padStart(2,'0')}/${String(a.length).padStart(2,'0')}</span></div><div class="chapterlist">${a.map((x,j)=>`<button class="chapterbtn ${x.id===current?'active':''}" data-chapter="${x.id}" ${allowed(x)?'':'disabled'}><span class="num ${s.completed.includes(x.id)?'passed':''}">${s.completed.includes(x.id)?'✓':String(j+1).padStart(2,'0')}</span><span>${esc(x.title)}<small>${esc(chapterFiles(x).join(' · '))}</small></span></button>`).join('')}</div><div class="side-scene"><span class="eyebrow">LABIRINTO DI GHIACCIO</span><strong>Una traccia.<br>Un nuovo percorso.</strong></div><div class="sidebottom">Il codice dei capitoli precedenti rimane nel progetto. Per modificarlo, riapri il relativo capitolo.</div></aside><section class="center"><div class="panel editorpanel"><div class="editortop"><span><b class="codeinline">JAVA</b> &nbsp; / &nbsp; Il labirinto di ghiaccio</span><div class="dots"><span></span><span></span><span></span></div></div><div class="editorbody"><aside class="files"><div class="paneltitle" style="padding:8px 4px">PROGETTO</div><div class="folderlabel">⌄ &nbsp; src</div>${files.map(f=>`<button class="file ${f===activeFile?'active':''}" data-file="${f}"><span class="j">J</span>${esc(f)}</button>`).join('')}</aside><div class="editarea"><div class="filetabs">${files.map(f=>`<button class="filetab ${f===activeFile?'active':''}" data-file="${f}">${esc(f)}</button>`).join('')}</div><div class="codewrap"><div class="lines" id="lines"></div><div class="coding"><textarea id="codeinput" class="codeinput" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Editor ${esc(activeFile)}" ${readonly||busy?'readonly':''}></textarea></div></div></div></div><div class="editorfooter"><span class="saved" id="savehint">${readonly?'File di supporto · sola lettura':'Salvato nel browser'}</span><button id="compile" class="secondary" ${busy?'disabled':''}>Compila</button><button id="run" class="secondary" ${busy?'disabled':''}>▶ Esegui</button><button id="verify" class="primary" ${busy?'disabled':''}>${busy?'Verifica in corso…':'✓ Verifica obiettivi'}</button></div></div><div class="workspace-split" id="workspaceSplit" role="separator" aria-label="Ridimensiona editor e terminale" aria-orientation="horizontal" aria-controls="codeinput terminalout" tabindex="0"></div><div class="panel terminal"><div class="terminaltabs"><button data-term="terminal" class="active">Terminale</button><button data-term="tests">Risultati test</button><span style="margin-left:auto;align-self:center;font-size:10px;color:var(--muted)">JAVA · OUTPUT</span></div><pre class="output" id="terminalout"></pre><form class="terminalinput" id="terminalinput" hidden><span>›</span><input id="terminalstdin" aria-label="Comando Java" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Scrivi il comando e premi Invio"><button type="submit">Invia</button></form></div></section><aside class="right"><div class="panel workstory"><div class="workstory-art" style="--workart:url('assets/${c.img}.webp')"><img src="assets/${c.img}.webp" alt=""><div class="workstory-label"><span class="eyebrow">CAPITOLO ${String(i+1).padStart(2,'0')}</span><h2>${esc(c.title)}</h2></div></div><p>${esc(c.story)}</p></div><div class="panel"><div class="tabs" id="infotabs"><button data-info="trace">Traccia</button><button data-info="hints">Suggerimenti</button>${c.id==='cuore'?'<button data-info="bridge">Ponte grafico</button>':''}</div><div class="instructions" id="infobody"></div></div><div class="panel"><div class="paneltitle">OBIETTIVI <span class="testcount" id="testcount"></span></div><div class="objectives" id="objectives"></div></div><div class="nextbox glass"><button class="primary" id="next" disabled>Continua →</button></div></aside></div></section>`;
 $('#workprogress').innerHTML=progress();const ta=$('#codeinput');ta.value=s.files[activeFile]||'';if(window.CodeMirror){jmCodeMirror=CodeMirror.fromTextArea(ta,{lineNumbers:false,mode:'text/x-java',indentUnit:4,tabSize:4,matchBrackets:true,extraKeys:{Tab:cm=>cm.replaceSelection('    ','end','+input'),'Ctrl-Enter':()=>execute('verify'),'Cmd-Enter':()=>execute('verify')}});jmCodeMirror.setOption('readOnly',readonly||busy?'nocursor':false);jmCodeMirror.on('change',(cm,change)=>{s.files[activeFile]=cm.getValue();updateEditor();if(change.origin!=='setValue')markEdit(c)});jmCodeMirror.on('scroll',()=>$('#lines').scrollTop=jmCodeMirror.getScrollInfo().top);if(typeof javaHints==='function')javaHints(jmCodeMirror,()=>({files:s.files,active:activeFile}))}else{ta.addEventListener('input',()=>{s.files[activeFile]=ta.value;save();markEdit(c)})}updateEditor();app.querySelectorAll('[data-file]').forEach(b=>b.onclick=()=>selectProjectFile(b.dataset.file,c));app.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>openChapter(b.dataset.chapter));app.querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>{infoTab=b.dataset.info;showInfo()});app.querySelectorAll('[data-term]').forEach(b=>b.onclick=()=>{termTab=b.dataset.term;showTerminal()});showInfo();showTerminal();renderObjectives();installTerminalToggle();installWorkspaceSplitter();$('#terminalinput').addEventListener('submit',sendTerminalInput);bind('togglePath',()=>{pathHidden=!pathHidden;$('.work').classList.toggle('path-hidden',pathHidden);const b=$('#togglePath');b.setAttribute('aria-expanded',String(!pathHidden))});bind('compile',()=>execute('compile'));bind('verify',()=>execute('verify'));bind('run',()=>execute('run'));bind('next',()=>{if(!s.completed.includes(c.id))return;if(c.id==='cuore'){resetSimulation();setView('simulation')}else openChapter(a[i+1].id)})}
function refreshExecutionControls(){const c=chapter(current),ta=$('#codeinput');if(!ta)return;ta.readOnly=busy||!chapterFiles(c).includes(activeFile);jmCodeMirror?.setOption('readOnly',busy||!chapterFiles(c).includes(activeFile)?'nocursor':false);for(const id of ['compile','verify','run']){const b=$('#'+id);if(b)b.disabled=busy}$('#next').disabled=busy||!s.completed.includes(c.id);app.querySelectorAll('.chapterbtn').forEach(button=>{const ch=chapter(button.dataset.chapter),done=s.completed.includes(ch.id),mark=button.querySelector('.num');button.disabled=busy||!allowed(ch);mark.classList.toggle('passed',done);mark.textContent=done?'✓':String(chapters().indexOf(ch)+1).padStart(2,'0')});app.querySelectorAll('[data-file]').forEach(b=>b.disabled=busy)}
function refreshExecutionResults(){renderObjectives();$('#workprogress').innerHTML=progress();showTerminal();refreshExecutionControls()}
async function execute(mode,stdin=null){if(busy)return;const c=chapter(current);const validationReady=(c.tests||[]).length>0;if(mode==='verify'&&!validationReady){output='La validazione di questo capitolo sarà completata con i contenuti didattici.';termTab='terminal';showTerminal();notify('Validazione ancora in preparazione.');return}if(!window.JavaEngine||!engineReady){modal('Motore Java non collegato','<p>Il runtime Java condiviso di ExamLab non è disponibile. Apri la missione tramite HTTP e riprova.</p>');return}busy=true;runWaiting=false;runStreamed=false;output=mode==='run'?'$ javac progetto Java\n':'Compilazione ed esecuzione Java in corso…';termTab='terminal';refreshExecutionControls();showTerminal();try{const r=await JavaEngine.execute({chapter:c.id,track:'all',mode,stdin,files:payloadFiles(c),mainFile:activeFile,onOutput:mode==='run'?text=>{runStreamed=true;output+=text;showTerminal()}:undefined,onWaiting:mode==='run'?()=>{runWaiting=true;showTerminal();$('#terminalstdin')?.focus()}:undefined});if(mode==='run'){if(!runStreamed)output=r.output||'';else output+='\n'+(r.ok?'✓ Esecuzione completata.':'Esecuzione terminata con errori.')+'\n'}else output=r.output||'';if(mode==='verify'){s.results[c.id]=r;if(r.ok){if(!s.completed.includes(c.id))s.completed.push(c.id);notify('Capitolo superato!')}else{const idx=chapters().indexOf(c),stale=chapters().slice(idx).map(x=>x.id);s.completed=s.completed.filter(x=>!stale.includes(x));notify('Controlla i risultati dei test.')}save()}}catch(e){output='Errore: '+e.message;notify('Motore Java ExamLab non disponibile.')}finally{busy=false;runWaiting=false;refreshExecutionResults()}}
const ROOM_DEFS=[
 {id:'Portale',short:'Portale',x:70,y:260},{id:'Ingresso',short:'Ingresso',x:220,y:260},
 {id:'Galleria Ovest',short:'Ovest',x:390,y:110},{id:'Galleria Est',short:'Est',x:390,y:410},
 {id:'Vicolo Cieco',short:'Vicolo',x:220,y:450},{id:'Altare',short:'Altare',x:590,y:110},
 {id:'Ponte Spezzato',short:'Ponte',x:590,y:410},{id:'Tempio',short:'Tempio',x:850,y:260}
];
const ROOM_LINKS=[[0,1],[1,2],[1,3],[1,4],[2,5],[3,6],[5,7],[6,7]];
function freshSimData(){return{rooms:[],current:0,visited:new Set([0]),inventory:[],pile:'',queue:'',path:'',heart:false,portal:false,outcome:null,log:[]}}
function simData(){if(!sim.data)sim.data=freshSimData();return sim.data}
function roomName(index){const d=simData();return d.rooms[index]?.[0]||ROOM_DEFS[index]?.id||'Sconosciuta'}
function roomShort(index){const d=simData();return ROOM_DEFS[index]?.short||d.rooms[index]?.[0]||String(index)}
function applySimEvent(event){
 const d=simData(),[key,...args]=event;
 if(key==='INIZIO'){d.current=Number(args[0])||0;d.visited.add(d.current);d.log.push('Il portale si è chiuso alle vostre spalle.')}
 if(key==='STANZA'&&!d.rooms.some(room=>room[0]===args[0]))d.rooms.push(args);
 if(key==='INVENTARIO')d.inventory=[];
 if(key==='FRAMMENTO'){const item={id:args[0],purificato:args[1]==='true'},existing=d.inventory.find(f=>f.id===item.id);if(existing)existing.purificato=item.purificato;else d.inventory.push(item)}
 if(key==='STATO'){d.current=Number(args[0])||0;d.pile=args[1]||'';d.queue=args[2]||'';d.path=args[3]||'';d.heart=args[4]==='true';d.portal=args[5]==='true'}
 if(key==='MOSSA'){d.current=Number(args[1]);d.visited.add(d.current);d.log.push(`Movimento: ${roomName(args[0])} → ${roomName(args[1])}`)}
 if(key==='INDIETRO'){d.current=Number(args[1]);d.visited.add(d.current);d.log.push(`Ritorno: ${roomName(args[0])} → ${roomName(args[1])}`)}
 if(key==='RACCOLTA')d.log.push('Frammento recuperato: '+args[0]);
 if(key==='DEPOSITO')d.log.push('Deposito all’altare: '+(args[0]||'vuoto'));
 if(key==='PURIFICATO'){d.log.push('Purificato: '+args[0]);const item=d.inventory.find(f=>f.id===args[0]);if(item)item.purificato=true}
 if(key==='PERCORSO'){d.path=args[0];d.log.push('Sentiero ricostruito: '+args[0])}
 if(key==='CUORE'){d.heart=args[0]==='true';d.portal=args[1]==='true';d.log.push(d.heart?'Il Cuore della Memoria è attivo.':'Il Cuore è ancora incompleto.')}
 if(key==='AVVISO')d.log.push('Avviso: '+args[0]);
 if(key==='ESITO'){d.outcome=args[0];d.log.push('Esito: '+args[0])}
}
let simulationEpoch=0;
function cancelSimulation(){simulationEpoch++;if(sim.busy)JavaEngine.stop?.();}
function resetSimulation(){cancelSimulation();sim=freshSim();if(view==='simulation')simulation()}
const iceIcons={
 portal:'<path d="M-17 13V-6L0-21 17-6V13M-10 13V-4L0-13 10-4V13"/>',
 ingress:'<path d="M-20 12h40M-15 12V-9L0-18 15-9V12M0-9v21"/>',
 crystal:'<path d="M0-23 13-9 10 12 0 23-10 12-13-9ZM0-23V23M-13-9 0-3 13-9"/>',
 altar:'<path d="M-22 15h44M-16 15v-9h32v9M-12 6 0-19 12 6M-12-10h24"/>',
 bridge:'<path d="M-24 13h18l7-9 5 9h18M-24 3h18l7-9 5 9h18M-18 3v10M18 3v10"/>',
 temple:'<path d="M-24 14h48M-19 14V-6L0-23 19-6V14M-8 14V0L0-9 8 0V14"/>'
};
function labirintoSvg(d){
 const visited=d.visited instanceof Set?d.visited:new Set(d.visited||[0]);
 const links=ROOM_LINKS.map(([a,b],i)=>{const p=ROOM_DEFS[a],q=ROOM_DEFS[b];return '<g class="ice-link" data-link="'+i+'"><path class="ice-link-bed" d="M'+p.x+' '+p.y+'L'+q.x+' '+q.y+'"/><path class="ice-link-route '+(a===3&&b===6&&!d.path?'broken':'')+'" d="M'+p.x+' '+p.y+'L'+q.x+' '+q.y+'"/></g>'}).join('');
 const nodes=ROOM_DEFS.map((room,index)=>{const kind=['portal','ingress','crystal','crystal','crystal','altar','bridge','temple'][index];return '<g data-room="'+index+'" class="ice-node '+(visited.has(index)?'visited ':'')+(d.current===index?'current ':'')+(index===7&&d.heart?'heart ':'')+(index===0&&d.portal?'portal':'')+'" transform="translate('+room.x+' '+room.y+')"><rect class="ice-tile-shadow" x="-54" y="-35" width="108" height="75" rx="14"/><rect class="ice-tile" x="-54" y="-41" width="108" height="75" rx="14"/><g class="ice-room-icon" transform="translate(0 -10)">'+iceIcons[kind]+'</g><text y="23">'+esc(roomShort(index))+'</text></g>'}).join('');
 const position=ROOM_DEFS[d.current]||ROOM_DEFS[0];
 return '<svg class="ice-map" viewBox="0 0 1000 520" role="img" aria-label="Mappa del labirinto, posizione di Kai e Nix"><defs><linearGradient id="iceTile" x2="0" y2="1"><stop stop-color="#214b68"/><stop offset="1" stop-color="#102941"/></linearGradient><pattern id="iceGrid" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M38 0H0V38" fill="none" stroke="#90d5f0" stroke-opacity=".06"/></pattern><radialGradient id="iceField"><stop stop-color="#153d55"/><stop offset="1" stop-color="#071624"/></radialGradient></defs><rect width="1000" height="520" rx="18" fill="url(#iceField)"/><rect width="1000" height="520" rx="18" fill="url(#iceGrid)"/><g opacity=".18" fill="none" stroke="#81cde8" stroke-width="2"><path d="M20 95H166V25H303V67H515V22H727V84H978V184H936V390H980V496H752V463H492V495H65V404H20ZM110 155H190V195H290M430 240H525V180H690V260H780M430 460V335H510M690 460V350H835"/></g>'+links+nodes+'<g id="iceActors" class="ice-players" style="transform:translate('+position.x+'px,'+(position.y-57)+'px)"><rect x="-49" y="-21" width="98" height="29" rx="14"/><circle cx="-31" cy="-7" r="5"/><text x="8" y="-3">Kai · Nix</text></g></svg>';
}
function splitIce(value,separator){return String(value||'').split(separator).map(x=>x.trim()).filter(Boolean)}
function iceStructure(kind,value){
 const list=splitIce(value,kind==='chain'?' -> ':' | ');
 if(!list.length)return '<span class="ice-structure-empty">Vuota</span>';
 const title=kind==='stack'?'CIMA':kind==='queue'?'TESTA':'TESTA';
 return '<div class="ice-flow '+kind+'">'+list.map((name,i)=>'<div class="ice-cell"><small>'+(i===0?title:kind==='queue'&&i===list.length-1?'CODA':kind==='chain'?'NODO '+(i+1):'')+'</small><b>'+esc(name)+'</b></div>').join(kind==='chain'?'<span class="ice-arrow">→</span>':'')+(kind==='chain'?'<span class="ice-null">→ null</span>':'')+'</div>';
}
function iceInventory(d){return d.inventory.length?d.inventory.map(f=>'<div class="ice-fragment '+(f.purificato?'clean':'')+'"><svg viewBox="-25 -28 50 56" aria-hidden="true">'+iceIcons.crystal+'</svg><div><b>'+esc(f.id)+'</b><small>'+(f.purificato?'Purificato':'Da purificare')+'</small></div></div>').join(''):'<span class="ice-structure-empty">Nessun frammento raccolto</span>'}
function iceStatus(d){return sim.busy?(sim.waiting?'IN ATTESA DEL COMANDO':sim.mode==='auto'?'RIPRODUZIONE JAVA':'JAVA IN ESECUZIONE'):(d.outcome||'PRONTO')}
function iceStats(d){return [['FRAMMENTI',d.inventory.length,' / 4','crystal'],['PURIFICATI',d.inventory.filter(f=>f.purificato).length,' / 4','altar'],['CUORE',d.heart?'Attivo':'Inattivo','','temple'],['PORTALE',d.portal?'Aperto':'Chiuso','','portal']].map(([label,v,max,icon])=>'<div class="ice-stat"><svg viewBox="-27 -27 54 54" aria-hidden="true">'+iceIcons[icon]+'</svg><div><small>'+label+'</small><strong>'+esc(v)+'<em>'+max+'</em></strong></div></div>').join('')}
function iceControls(){
 if(!sim.started)return '<button class="primary" id="startManual">Avvia manuale →</button><button class="secondary" id="startAuto">Riproduci scenario →</button>';
 if(sim.busy)return '<button class="secondary" id="stopSim">Ferma esecuzione</button>';
 return '<button class="primary" id="resetSim">Nuova partita →</button>';
}
function simulation(){
 const d=simData();
 app.innerHTML='<section class="ice-sim ice-premium"><header class="sim-hero"><div class="sim-heading"><div class="sim-kicker"><span class="season-dot"></span> CAPITOLO FINALE · IL CODICE IN AZIONE</div><h1>Il Cuore della Memoria<span>.</span></h1><p>Esplora il labirinto, recupera i frammenti e riapri il portale.</p></div><div class="ice-stats" id="iceStats">'+iceStats(d)+'</div><button class="secondary" id="backfinal">← Progetto Java</button></header><div class="ice-workbench"><section class="ice-world-column"><article class="panel ice-map-panel"><div class="ice-panel-head"><div><span class="eyebrow">MONTI DEL NORD</span><h2>Il labirinto</h2></div><span class="ice-status" id="iceStatus"><i></i>'+esc(iceStatus(d))+'</span></div><div class="ice-map-wrap">'+labirintoSvg(d)+'</div><div class="ice-legend"><span><i class="visited"></i> Visitata</span><span><i class="current"></i> Posizione</span><span><i class="heart"></i> Cuore attivo</span><strong id="iceLocation">'+esc(roomName(d.current))+'</strong></div></article><section class="panel ice-console"><div class="ice-panel-head"><div><span class="eyebrow">EXAMLAB · RUNTIME JAVA</span><h2>Console di missione</h2></div><span class="console-signal"><i></i> JAVA</span></div><div class="ice-execution"><div class="ice-mode"><b>Manuale</b><small>Invia i comandi al tuo programma</small></div><div class="ice-mode"><b>Automatica</b><small>Riproduci gli eventi dello scenario Java</small></div></div><pre class="output" id="simTerminal">'+esc(sim.output||'Avvia il programma Java per esplorare il labirinto.')+'</pre><form class="terminalinput" id="simInputForm" '+(sim.waiting?'':'hidden')+'><span>›</span><input id="simInput" aria-label="Comando Java" autocomplete="off" spellcheck="false" placeholder="Numero del menu"><button type="submit">Invia</button></form><div class="ice-controls" id="iceControls">'+iceControls()+'</div></section></section><aside class="panel ice-state-panel"><div class="ice-panel-head"><div><span class="eyebrow">MEMORIA IN TEMPO REALE</span><h2>Strutture dati</h2></div><span class="ice-live-tag">STATO JAVA</span></div><div class="ice-memory"><section><div class="ice-memory-head"><b>Pila</b><small>LIFO · percorso</small></div><div id="icePile">'+iceStructure('stack',d.pile)+'</div></section><section><div class="ice-memory-head"><b>Coda</b><small>FIFO · altare</small></div><div id="iceQueue">'+iceStructure('queue',d.queue)+'</div></section><section><div class="ice-memory-head"><b>Lista concatenata</b><small>nodi · riferimenti</small></div><div id="icePath">'+iceStructure('chain',d.path)+'</div></section><section><div class="ice-memory-head"><b>Inventario</b><small>ArrayList</small></div><div class="ice-inventory" id="iceInventory">'+iceInventory(d)+'</div></section></div><div class="ice-diary"><div class="eyebrow">DIARIO DI BORDO</div><div id="iceDiary" aria-live="polite"></div></div><div id="iceResult" class="ice-result" hidden></div></aside></div></section>';
 bind('backfinal',()=>{cancelSimulation();sim=freshSim();current='cuore';startChapter()});
 const form=$('#simInputForm');if(form)form.onsubmit=event=>{event.preventDefault();const field=$('#simInput');submitSimInput(field.value);field.value=''};
 updateSimulation();
}
function updateSimulation(){
 if(view!=='simulation')return;
 const d=simData(),set=(id,html)=>{const el=$('#'+id);if(el&&el.innerHTML!==html)el.innerHTML=html};
 set('iceStats',iceStats(d));
 set('iceStatus','<i></i>'+esc(iceStatus(d)));
 set('iceLocation',esc(roomName(d.current)));
 set('icePile',iceStructure('stack',d.pile));set('iceQueue',iceStructure('queue',d.queue));set('icePath',iceStructure('chain',d.path));set('iceInventory',iceInventory(d));
 set('iceDiary',d.log.length?d.log.slice(-3).reverse().map(line=>'<div class="ice-log-line">'+esc(line)+'</div>').join(''):'<div class="ice-log-empty">In attesa degli eventi del programma.</div>');
 const pos=ROOM_DEFS[d.current]||ROOM_DEFS[0],actors=$('#iceActors');if(actors?.style)actors.style.transform='translate('+pos.x+'px,'+(pos.y-57)+'px)';
 if(typeof document!=='undefined'){
 document.querySelectorAll('[data-room]').forEach(node=>{const n=Number(node.dataset.room);node.classList.toggle('visited',d.visited.has(n));node.classList.toggle('current',d.current===n);node.classList.toggle('heart',n===7&&d.heart);node.classList.toggle('portal',n===0&&d.portal)});
 document.querySelector('[data-link="5"] .ice-link-route')?.classList.toggle('broken',!d.path);
 }
 const terminal=$('#simTerminal');if(terminal){terminal.textContent=sim.output||'Avvia il programma Java per esplorare il labirinto.';terminal.scrollTop=terminal.scrollHeight}
 const form=$('#simInputForm');if(form)form.hidden=!sim.waiting;
 set('iceControls',iceControls());bind('startManual',startManualSim);bind('startAuto',startAutoSim);bind('stopSim',stopSim);bind('resetSim',resetSimulation);
 const result=$('#iceResult');if(result){result.hidden=!d.outcome;result.classList?.toggle('victory',d.outcome==='VITTORIA');result.innerHTML=d.outcome?'<strong>'+(d.outcome==='VITTORIA'?'Il Cuore è salvo!':d.outcome==='ABBANDONO'?'Avventura interrotta':'Esecuzione conclusa')+'</strong><span>'+esc(d.outcome==='VITTORIA'?'Kai e Nix hanno raggiunto il portale.':d.outcome)+'</span>':''}
}
async function startManualSim(){
 if(sim.busy)return;if(!engineReady){notify('Runtime Java ExamLab non disponibile.');return}
 const epoch=++simulationEpoch;sim=freshSim();sim.mode='manual';sim.started=true;sim.busy=true;sim.output='Avvio del programma Java...\n';simulation();
 const valid=()=>epoch===simulationEpoch&&view==='simulation';
 try{const result=await JavaEngine.execute({chapter:'cuore',track:'all',mode:'run',stdin:null,files:payloadFiles(chapter('cuore')),mainFile:'Main.java',onOutput:text=>{if(valid()){sim.output+=text;updateSimulation()}},onEvent:event=>{if(valid()){sim.events.push(event);applySimEvent(event);updateSimulation()}},onWaiting:()=>{if(valid()){sim.waiting=true;updateSimulation();$('#simInput')?.focus({preventScroll:true})}}});
 if(valid()){if(!result.ok)sim.output+='\n'+(result.output||'Esecuzione Java non completata.');else if(!sim.output)sim.output=result.output||'';}
 }catch(error){if(valid())sim.output+='\nErrore: '+error.message}finally{if(valid()){sim.busy=false;sim.waiting=false;updateSimulation()}}
}
async function startAutoSim(){
 if(sim.busy)return;if(!engineReady){notify('Runtime Java ExamLab non disponibile.');return}
 const epoch=++simulationEpoch;sim=freshSim();sim.mode='auto';sim.started=true;sim.busy=true;sim.output='Compilazione ed esecuzione dello scenario Java...\n';simulation();
 const valid=()=>epoch===simulationEpoch&&view==='simulation';
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 try{
 const result=await JavaEngine.execute({chapter:'cuore',track:'all',mode:'simulate',stdin:'',files:payloadFiles(chapter('cuore'))});
 if(!valid())return;
 if(!result.ok){sim.output=result.output||'Scenario Java non completato.';return}
 sim.output='';const timeline=result.timeline||[];
 for(const frame of timeline){if(!valid())return;
 if(frame.text)sim.output+=frame.text.endsWith('\n')?frame.text:frame.text+'\n';
 if(frame.event){sim.events.push(frame.event);applySimEvent(frame.event)}
 updateSimulation();
 if(frame.event&&['STATO','PURIFICATO','PERCORSO','CUORE','ESITO'].includes(frame.event[0]))await sleep(frame.event[0]==='STATO'?340:220);
 }
 if(!timeline.length){for(const event of result.events||[]){if(!valid())return;sim.events.push(event);applySimEvent(event);updateSimulation();if(event[0]==='STATO')await sleep(340)}sim.output=result.output||''}
 }catch(error){if(valid())sim.output+='\nErrore: '+error.message}finally{if(valid()){sim.busy=false;sim.waiting=false;updateSimulation()}}
}
function submitSimInput(value){if(!sim.waiting||!sim.busy)return;const input=String(value||'').trim();if(!input)return;sim.output+=input+'\n';sim.waiting=false;JavaEngine.sendInput(input);updateSimulation()}
function stopSim(){cancelSimulation();sim.busy=false;sim.waiting=false;sim.output+='\nEsecuzione interrotta.\n';updateSimulation()}
function resetAdventure(){if(busy)return;$('#modal').close();modal('Ricominciare l’avventura?','<p>Tutti i file Java e i progressi salvati in questo browser saranno cancellati.</p><button class="primary" id="confirmReset">Elimina i progressi</button>');bind('confirmReset',()=>{$('#modal').close();s=fresh();save();setView('home')})}
bind('howto',()=>{if($('#modal').open)return;modal('Come si gioca',`<div class="jm-guide"><p class="guide-lead">Costruisci il progetto Java un capitolo alla volta: ogni missione ti guida dalla prima classe alla simulazione conclusiva.</p><div class="guide-steps"><article><span>01</span><div><b>Leggi la scena</b><p>La storia introduce il problema; traccia e obiettivi indicano cosa deve fare il codice.</p></div></article><article><span>02</span><div><b>Scrivi nel laboratorio</b><p>Completa la classe richiesta. I suggerimenti sono disponibili accanto all’editor.</p></div></article><article><span>03</span><div><b>Compila e verifica</b><p>La compilazione mostra gli errori Java. La verifica esegue i controlli funzionali sul tuo progetto.</p></div></article><article><span>04</span><div><b>Avanza nella missione</b><p>Supera gli obiettivi per sbloccare il capitolo seguente. Nel finale, il labirinto usa il tuo programma Java.</p></div></article></div><button class="ghost guide-reset" id="reset">Azzera i progressi del labirinto di ghiaccio</button></div>`);bind('reset',resetAdventure)});
let audioMasterEnabled=false,audioContext=null,effectsVolume=22,volume=20;
const soundtrack=new Audio('../shared/assets/audio/il-libro-delle-avventure.mp3');soundtrack.loop=true;soundtrack.preload='none';
try{for(const [key,assign] of [['jm-music-volume',v=>volume=v],['jm-effects-volume',v=>effectsVolume=v]]){const val=localStorage.getItem(key);if(val!==null&&Number.isFinite(Number(val)))assign(Math.max(0,Math.min(100,Number(val))))}}catch{}
soundtrack.volume=volume/100;$('#volume').value=volume;$('#volumeValue').value=volume+'%';$('#effectsVolume').value=effectsVolume;$('#effectsVolumeValue').value=effectsVolume+'%';
function getAudioContext(){if(!audioContext){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return null;audioContext=new Ctx()}return audioContext}
function playSfx(kind='tap'){if(!audioMasterEnabled||effectsVolume===0)return;const ctx=getAudioContext();if(!ctx)return;ctx.resume();const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=kind==='error'?'triangle':'sine';osc.frequency.value=kind==='success'?660:kind==='error'?220:740;gain.gain.setValueAtTime(Math.max(.0002,.12*effectsVolume/100),ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.18);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.2)}
function showAudio(on){$('#audioPanel').hidden=!on;$('#music').setAttribute('aria-expanded',String(on))}
function audioUI(){const master=$('#audioMaster');master.setAttribute('aria-pressed',String(audioMasterEnabled));master.setAttribute('aria-label',audioMasterEnabled?'Disattiva audio generale':'Attiva audio generale');master.querySelector('.speaker-wave').style.display=audioMasterEnabled?'block':'none';master.querySelector('.speaker-muted').style.display=audioMasterEnabled?'none':'block';$('#music').classList.toggle('playing',audioMasterEnabled&&!soundtrack.paused);$('#audioStatus').textContent=audioMasterEnabled?'Audio attivo':'Audio disattivato'}
bind('music',()=>showAudio($('#audioPanel').hidden));bind('audioClose',()=>showAudio(false));bind('audioMaster',async()=>{audioMasterEnabled=!audioMasterEnabled;if(audioMasterEnabled){try{await soundtrack.play()}catch{notify('Musica non disponibile; gli effetti restano attivi.')}}else soundtrack.pause();audioUI()});
$('#volume').oninput=e=>{volume=Number(e.target.value);soundtrack.volume=volume/100;$('#volumeValue').value=volume+'%';try{localStorage.setItem('jm-music-volume',String(volume))}catch{}};
$('#effectsVolume').oninput=e=>{effectsVolume=Number(e.target.value);$('#effectsVolumeValue').value=effectsVolume+'%';try{localStorage.setItem('jm-effects-volume',String(effectsVolume))}catch{}};
function syncMusicScene(){$('#audioTrack').textContent='Il libro delle avventure · Tema condiviso';audioUI()}
soundtrack.addEventListener('play',audioUI);soundtrack.addEventListener('pause',audioUI);
document.addEventListener('pointerdown',e=>{if(!$('#audioPanel').hidden&&!e.target.closest('#audioPanel,#music'))showAudio(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')showAudio(false)});
window.addEventListener('pagehide',()=>soundtrack.pause());
document.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled),a.jm-control'))playSfx()});
if(window.JavaEngine){JavaEngine.health().then(h=>{engineReady=h.ready;const el=$('#engine');el.classList.toggle('ready',h.ready);el.innerHTML=`<i></i> ${esc(h.ready?h.engine:'Motore Java ExamLab non collegato')}`;el.title=h.error||h.engine})}else{$('#engine').innerHTML='<i></i> Motore Java in attesa'}
render();
