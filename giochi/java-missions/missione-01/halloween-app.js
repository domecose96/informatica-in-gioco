'use strict';
const $=s=>document.querySelector(s), app=$('#app');
const KEY='domecose-java-missions-halloween-v1';
const fresh=()=>({track:null,files:{},completed:[],results:{},finalPrepared:false});
let s;try{s={...fresh(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{s=fresh()}
let hintIndex=-1,jmCodeMirror=null;
let view='home',viewHistory=[],current='',activeFile='',pathHidden=false,infoTab='trace',termTab='terminal',output='Pronto. Scrivi il codice e verifica gli obiettivi.',busy=false,runWaiting=false,runStreamed=false,engineReady=false,events=[],simIndex=-1,simTimer=null,simOutput='',simMode='auto',simWaiting=false,simStarted=false,lastMapDelivered=-1,sleighMotion=null,sleighFrame=0,toastTimer;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{notify('Salvataggio locale non disponibile.')}};
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
// Percorso unico: include la gestione individuale delle quattro renne.
const TRACK='advanced';
const chapters=()=>MISSIONS.filter(c=>c.track==='all'||c.track===TRACK);
const storyBackgrounds = Object.fromEntries(MISSIONS.map((c, i) => [c.id, i === 0 ? 'hollow/cover' : `hollow/cover_${i + 1}`]));
const chapter=id=>MISSIONS.find(c=>c.id===id);
const first=()=>chapters().find(c=>!s.completed.includes(c.id))||chapters().at(-1);
const allowed=c=>{const a=chapters(),i=a.indexOf(c);return i>=0&&a.slice(0,i).every(x=>s.completed.includes(x.id))};
const count=()=>chapters().filter(c=>s.completed.includes(c.id)).length;
function progress(){let n=count(),total=chapters().length;return `<div class="progressbox"><div class="progresslabel"><span>Avanzamento avventura</span><strong>${n} / ${total} capitoli</strong></div><div class="progress"><span style="width:${100*n/total}%"></span></div></div>`}
function notify(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2500)}
function modal(title,html){$('#modalbody').innerHTML=`<h2>${esc(title)}</h2>${html}`;$('#modal').showModal()}
function setView(v){if(busy)return;if(v==='hub'){location.href='../index.html';return}if(v!==view)viewHistory.push(view);clearInterval(simTimer);simTimer=null;view=v;render();window.scrollTo(0,0)}
function goBack(){if(busy)return;if(view==='home'){location.href='../index.html';return}const previous=viewHistory.pop()||'home';clearInterval(simTimer);simTimer=null;view=previous;render();window.scrollTo(0,0)}
function openChapter(id){if(busy)return;let c=chapter(id);if(!allowed(c)){notify('Completa prima il capitolo precedente.');return}current=id;setView('story')}
function ensureFile(c){
 if(c.id==='presenze'||c.id==='ricordi'){
   s.extended=s.extended||{};
   if(!s.extended[c.id]){let base=s.files[c.file]||'';const pos=base.lastIndexOf('}');if(pos>=0)s.files[c.file]=base.slice(0,pos)+c.starter+'\n}'+base.slice(pos+1);s.extended[c.id]=true;}
 }else if(!(c.file in s.files))s.files[c.file]=c.starter;
 save();
}
function startChapter(){const c=chapter(current);ensureFile(c);activeFile=c.file;infoTab='trace';hintIndex=-1;termTab='terminal';output=s.results[c.id]?.output||'Pronto. Il codice sarà verificato dal motore Java.';setView('work')}
function render(){document.body.dataset.view=view;document.title='Il mistero di Villa Hollow · Java Missions';$('#navcontext').textContent='';$('#workbar').hidden=view!=='work';$('#togglePath').hidden=view!=='work';const brand=$('#brandBack');brand.setAttribute('aria-disabled',String(view==='hub'));brand.onclick=()=>{if(view!=='hub')goBack()};if(view==='home')home();else if(view==='prologue')prologue();else if(view==='story')story();else if(view==='work')work();else if(view==='simulation')simulation();syncMusicScene(view);}
function bind(id,fn){const e=document.getElementById(id);if(e)e.onclick=fn}
function home(){let list=chapters();app.innerHTML=`<section class="shell"><div class="hero" style="--hero:url('assets/hollow/cover.webp')"><img class="hero-art" src="assets/hollow/cover.webp" alt="" fetchpriority="high"><div class="herotext"><button class="ghost hub-back" id="backcatalog">← Tutte le missioni</button><div class="eyebrow season"><span class="season-dot"></span> MISSIONE 01 <span class="thin-sep"></span> OTTOBRE</div><div class="hero-kicker">L’orologio dei ricordi</div><h1>Il mistero di<br><span>Villa Hollow</span></h1><p>Cinque custodi hanno perduto i loro ricordi. Ricostruisci il dispositivo del professor Hollow e scopri il segreto della villa, una classe Java alla volta.</p><div class="herofacts"><span><b>JAVA</b></span><span>${list.length} capitoli</span><span>Un’unica avventura</span></div><div class="heroactions"><button class="primary" id="begin">${count()===list.length?'Rivedi l’avventura':s.track?'Continua l’avventura':'Inizia l’avventura'} <span class="btnarrow">→</span></button></div></div><aside class="missionbrief glass"><div class="brief-top"><span class="eyebrow">IL TUO INCARICO</span><span class="brief-badge">31 OTT</span></div><h2>Cinque ricordi.<br>Un ultimo segreto.</h2><p>Esplora la villa, ritrova gli oggetti smarriti e riattiva l’Orologio dei Ricordi.</p><div class="brief-line"><span class="brief-icon">01</span><div><b>Costruisci</b><small>Classi e costruttori</small></div></div><div class="brief-line"><span class="brief-icon">02</span><div><b>Verifica</b><small>Metodi e comportamenti</small></div></div><div class="brief-line"><span class="brief-icon">03</span><div><b>Libera i custodi</b><small>Progetto Java completo</small></div></div><div class="brief-progress">${progress()}</div></aside><div class="scene-tag"><span></span> HOLLOW CREEK <i>·</i> VILLA HOLLOW</div></div><section class="chapterdeck glass"><div class="overviewbar"><div><div class="eyebrow">IL TUO VIAGGIO</div><h2>I capitoli dell’avventura</h2></div><div class="deckmeta">Percorso completo<span class="thin-sep"></span>${count()} / ${list.length} completati</div></div><div class="chaptergrid">${list.map((c,i)=>`<button class="tile ${allowed(c)?'':'locked'} ${allowed(c)?'active':''} ${s.completed.includes(c.id)?'complete':''}" data-chapter="${c.id}" ${!s.track||!allowed(c)?'disabled':''}><div class="tileart"><img src="assets/${c.img}.webp" alt=""><span class="tilenum">${String(i+1).padStart(2,'0')}</span><span class="tilelock">${s.completed.includes(c.id)?'✓':allowed(c)?'<svg class="tile-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M4.5 2.5 8 6 4.5 9.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>':'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>'}</span></div><div class="tiletext"><span class="eyebrow">CAPITOLO ${String(i+1).padStart(2,'0')}</span><strong>${esc(c.title)}</strong><small>${esc(c.file)}</small><span class="tilebar"><i style="width:${s.completed.includes(c.id)?'100':'0'}%"></i></span></div></button>`).join('')}</div></section><div class="footerhint"><span>JAVA MISSIONS / 01</span><span>I progressi vengono conservati in questo browser.</span><span>Il mistero di Villa Hollow</span></div></section>`;
 bind('backcatalog',()=>setView('hub'));bind('begin',()=>{if(!s.track)setView('prologue');else openChapter(first().id)});app.querySelectorAll('[data-chapter]').forEach(x=>x.onclick=()=>openChapter(x.dataset.chapter));}
function prologue(){app.innerHTML=`<section class="storyscreen"><div class="storycard" style="--scene:url('assets/hollow/cover.webp')"><div class="storytext"><div class="eyebrow">PROLOGO · 31 OTTOBRE</div><h1>L’orologio dei ricordi.</h1><p>Ogni notte di Halloween la villa del professor Hollow si illumina. Quest’anno le finestre sono buie. Un piccolo fantasma di nome Boo ti porge una lettera: «I cinque custodi sono intrappolati. Ritrova ciò che hanno perduto e ricomponi il medaglione.»</p><p>Varcato il cancello, il portone si chiude. Hai un rilevatore da programmare e una villa da esplorare. L’ultimo ricordo è ancora un mistero.</p><div class="prologue-action"><button class="primary" id="startAdventure">Inizia il primo capitolo <span class="btnarrow">→</span></button><span>7 capitoli · Un progetto Java completo</span></div></div></div></section>`;bind('startAdventure',()=>{s.track=TRACK;save();openChapter(first().id)})}
function story(){const c=chapter(current),i=chapters().indexOf(c),done=s.completed.includes(c.id);app.innerHTML=`<section class="storyscreen cinematic"><div class="storynav"><button class="map-return" id="backhome" aria-label="Torna alla mappa dell’avventura"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15m6-12v15"/></svg><span>Mappa dell’avventura</span></button><div class="storynav-progress">${progress()}</div><span class="eyebrow">SCENA ${String(i+1).padStart(2,'0')} / ${chapters().length}</span></div><div class="storycard chapterstory" style="--scene:url('assets/${storyBackgrounds[c.id]||'prologue'}.webp');--chapter-scene:url('assets/${c.img}.webp')"><div class="story-artwork"><div class="story-art-tag"><span class="season-dot"></span> VILLA HOLLOW · ${i===6?'LABORATORIO SEGRETO':i===0?'INGRESSO':'INDAGINE'}</div><figure class="chapter-art"><img src="assets/${c.img}.webp" alt="Illustrazione: ${esc(c.title)}"></figure></div><div class="storytext glass"><div class="eyebrow">CAPITOLO ${String(i+1).padStart(2,'0')} ${done?'· COMPLETATO':''}</div><h1>${esc(c.title)}</h1><div class="storydivider"></div><p>${esc(c.story)}</p><div class="storyactions"><button class="primary hub-enter" id="code"><span class="cta-label">${done?'Rivedi il codice':'Apri il laboratorio'}</span><span class="btnarrow" aria-hidden="true">→</span></button>${c.id==='finale'&&done?'<button class="secondary simulation-cta" id="goSim"><span>Simulazione finale</span><span class="btnarrow" aria-hidden="true">→</span></button>':''}</div></div></div><div class="storygoals glass"><div><div class="eyebrow">IL PROSSIMO PASSO</div><h2>Obiettivi del capitolo</h2><p>Scrivi e verifica il codice per far proseguire la storia.</p></div><div class="goalgrid" data-count="${c.objectives.length}">${c.objectives.map((o,j)=>`<div class="objective"><span class="circle">${done?'✓':String(j+1).padStart(2,'0')}</span>${esc(o)}</div>`).join('')}</div></div></section>`;bind('code',startChapter);bind('backhome',()=>setView('home'));bind('goSim',()=>{events=[];simIndex=-1;simOutput='';simStarted=false;simWaiting=false;simMode='auto';lastMapDelivered=-1;setView('simulation')})}
function getFiles(c){const upto=chapters().slice(0,chapters().indexOf(c)+1);return [...new Set(upto.map(x=>x.file))].filter(f=>f in s.files)}
function payloadFiles(c){return Object.fromEntries(getFiles(c).map(k=>[k,s.files[k]]))}
function formatCode(code){let re=/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:public|private|protected|class|static|void|int|boolean|double|return|new|if|else|for|while|do|switch|case|break|continue|extends|super|this|import|true|false|null|final)\b|\b(?:String|ArrayList|Scanner|LocalTime|DateTimeFormatter|Math|System|Regalo\w*|Slitta|Renna|MissioneIO|Main)\b|\b\d+(?:\.\d+)?\b)/g;let out='',last=0;for(let m of code.matchAll(re)){let a=m[0],k=a.startsWith('/')?'comment':a.startsWith('"')||a.startsWith("'")?'str':/^\d/.test(a)?'numlit':/^[A-Z]/.test(a)?'type':'kw';out+=esc(code.slice(last,m.index))+`<span class="${k}">${esc(a)}</span>`;last=m.index+a.length}return out+esc(code.slice(last))+'\n'}
function updateEditor(){if(!jmCodeMirror)return;const code=jmCodeMirror.getValue();$('#lines').textContent=Array.from({length:Math.max(1,code.split('\n').length)},(_,i)=>i+1).join('\n');$('#lines').scrollTop=jmCodeMirror.getScrollInfo().top;}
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
function bridge(){return `<p><b>HollowIO</b> è fornito dal gioco. Invia gli eventi al termine di ciascuna azione Java, non implementare la grafica.</p><div class="objective"><code>HollowIO.inizio(villa, inv, stanza, errori)</code></div><div class="objective"><code>HollowIO.esplora(stanza, fantasma, oggetto)</code></div><div class="objective"><code>HollowIO.raccolta(stanza, oggetto)</code></div><div class="objective"><code>HollowIO.consegna(stanza, codice)</code></div><div class="objective"><code>HollowIO.rifiuto(stanza, codice)</code></div><div class="objective"><code>HollowIO.avviso("Messaggio")</code></div><div class="objective"><code>HollowIO.orologio()</code></div><div class="objective"><code>HollowIO.stato(villa, inv, stanza, errori)</code></div><div class="objective"><code>HollowIO.fine(esito, villa, inv, stanza, errori)</code></div><p>Usa indici 0–4; -1 è l’ingresso. Invia stato dopo ogni scelta. Nel Main il menu e le richieste devono essere leggibili nel terminale. Per attivare i comandi rapidi stampa il menu iniziando con «1 Esplora | 2 Raccogli»; per scegliere una stanza stampa «Stanza (1 Biblioteca…)». Esito: VITTORIA, SCONFITTA, ABBANDONO, IN_CORSO. La simulazione non prende decisioni al posto tuo.</p>`}
function showInfo(){const c=chapter(current);const hints=c.hints;let html;if(infoTab==='hints'){if(hintIndex<0){html=`<div class="hint-intro"><span class="hint-symbol" aria-hidden="true">✦</span><div><strong>Un aiuto alla volta</strong><p>Prova prima da solo. Se ti blocchi, scopri un indizio.</p></div><button class="hint-reveal" id="hintReveal">Mostra il primo suggerimento <span>→</span></button></div>`;}else{html=`<div class="hint-card"><div class="hint-head"><span>INDIZIO ${String(hintIndex+1).padStart(2,'0')}</span><span>${hintIndex+1} / ${hints.length}</span></div><p>${esc(hints[hintIndex])}</p><div class="hint-controls"><button id="hintPrev" aria-label="Suggerimento precedente" ${hintIndex===0?'disabled':''}>←</button><div class="hint-dots">${hints.map((_,i)=>`<span class="${i===hintIndex?'selected':i<hintIndex?'seen':''}"></span>`).join('')}</div><button id="hintNext" aria-label="Suggerimento successivo" ${hintIndex===hints.length-1?'disabled':''}>→</button></div></div>`;}}else if(infoTab==='bridge'){html=bridge()}else{infoTab='trace';html=`<p>${esc(c.trace)}</p>`}$('#infobody').innerHTML=html;$('#infobody').classList.toggle('hint-mode',infoTab==='hints');$('#infotabs').querySelectorAll('button').forEach(x=>{x.classList.toggle('active',x.dataset.info===infoTab);x.setAttribute('aria-pressed',String(x.dataset.info===infoTab))});bind('hintReveal',()=>{hintIndex=0;showInfo()});bind('hintPrev',()=>{if(hintIndex>0){hintIndex--;showInfo()}});bind('hintNext',()=>{if(hintIndex<hints.length-1){hintIndex++;showInfo()}})}
function renderObjectives(){let c=chapter(current),r=s.results[c.id],n=r?.tests?.filter(x=>x.ok).length||0;$('#objectives').innerHTML=c.objectives.map((o,i)=>{let t=r?.tests?.[i];return `<div class="objective ${t?t.ok?'ok':'fail':''}"><span class="circle">${t?t.ok?'✓':'×':'·'}</span><div>${esc(o)}${t?`<span class="objdetail">${esc(t.detail)}</span>`:''}</div></div>`}).join('');$('#testcount').textContent=`${n} / ${c.objectives.length}`;$('#next').disabled=!s.completed.includes(c.id)||busy;$('#next').parentElement.classList.toggle('chapter-cleared',s.completed.includes(c.id));$('#next').textContent=c.id==='finale'?'Avvia la simulazione →':'Continua la storia →';}
function showTerminal(){let r=s.results[current];$('#terminalout').textContent=termTab==='terminal'?output:r?.tests?.length?r.tests.map((t,i)=>`${t.ok?'✓':'✗'} ${chapter(current).objectives[i]} — ${t.detail}`).join('\n'):'Nessun test eseguito.';const form=$('#terminalinput');if(form)form.hidden=!(termTab==='terminal'&&runWaiting&&busy);const out=$('#terminalout');if(out)out.scrollTop=out.scrollHeight;document.querySelectorAll('[data-term]').forEach(b=>b.classList.toggle('active',b.dataset.term===termTab))}
function sendTerminalInput(event){event.preventDefault();if(!busy||!runWaiting)return;const field=$('#terminalstdin'),value=field.value;output+=value+'\n';JavaEngine.sendInput(value);field.value='';runWaiting=false;showTerminal()}
function markEdit(c){let a=chapters(),idx=a.indexOf(c);let stale=a.slice(idx).map(x=>x.id);s.completed=s.completed.filter(x=>!stale.includes(x));for(let id of stale)delete s.results[id];save();renderObjectives();$('#workprogress').innerHTML=progress();$('#savehint').textContent='Salvato · da verificare';app.querySelectorAll('.chapterbtn').forEach(x=>{let ch=chapter(x.dataset.chapter);x.disabled=!allowed(ch);let mark=x.querySelector('.num');mark.classList.toggle('passed',s.completed.includes(ch.id));mark.textContent=s.completed.includes(ch.id)?'✓':String(a.indexOf(ch)+1).padStart(2,'0')});}
function selectProjectFile(file,c){
  if(busy||file===activeFile)return;
  activeFile=file;
  const readonly=activeFile!==c.file,ta=$('#codeinput');
  app.querySelectorAll('[data-file]').forEach(button=>{
    const selected=button.dataset.file===activeFile;
    button.classList.toggle('active',selected);
    button.setAttribute('aria-selected',String(selected));
  });
  ta.value=s.files[activeFile]||'';
  ta.readOnly=readonly;
  jmCodeMirror?.setValue(ta.value);
  jmCodeMirror?.setOption('readOnly',readonly?'nocursor':false);
  ta.setAttribute('aria-label',`Editor ${activeFile}`);
  $('#savehint').textContent=readonly?'File precedente · sola lettura':'Salvato nel browser';
  updateEditor();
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
  window.addEventListener('resize',applyRatio,{passive:true});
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
function work(){let c=chapter(current),a=chapters(),i=a.indexOf(c),files=getFiles(c);if(!files.includes(activeFile))activeFile=c.file;let readonly=activeFile!==c.file;app.innerHTML=`<section class="work${pathHidden?' path-hidden':''}"><div class="workspace"><aside class="panel side" id="chapterPath"><div class="paneltitle"><span>IL PERCORSO</span><span>${String(i+1).padStart(2,'0')}/${String(a.length).padStart(2,'0')}</span></div><div class="chapterlist">${a.map((x,j)=>`<button class="chapterbtn ${x.id===current?'active':''}" data-chapter="${x.id}" ${allowed(x)?'':'disabled'}><span class="num ${s.completed.includes(x.id)?'passed':''}">${s.completed.includes(x.id)?'✓':String(j+1).padStart(2,'0')}</span><span>${esc(x.title)}<small>${esc(x.file)}</small></span></button>`).join('')}</div><div class="side-scene"><span class="eyebrow">VILLA HOLLOW</span><strong>Una classe.<br>Un passo avanti.</strong></div><div class="sidebottom">Il codice dei capitoli precedenti rimane nel progetto. Per modificarlo, riapri il relativo capitolo.</div></aside><section class="center"><div class="panel editorpanel"><div class="editortop"><span><b class="codeinline">JAVA</b> &nbsp; / &nbsp; Il mistero di Villa Hollow</span><div class="dots"><span></span><span></span><span></span></div></div><div class="editorbody"><aside class="files"><div class="paneltitle" style="padding:8px 4px">PROGETTO</div><div class="folderlabel">⌄ &nbsp; src</div>${files.map(f=>`<button class="file ${f===activeFile?'active':''}" data-file="${f}"><span class="j">J</span>${esc(f)}</button>`).join('')}</aside><div class="editarea"><div class="filetabs">${files.map(f=>`<button class="filetab ${f===activeFile?'active':''}" data-file="${f}">${esc(f)}</button>`).join('')}</div><div class="codewrap"><div class="lines" id="lines"></div><div class="coding"><textarea id="codeinput" class="codeinput" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Editor ${esc(activeFile)}" ${readonly||busy?'readonly':''}></textarea></div></div></div></div><div class="editorfooter"><span class="saved" id="savehint">${readonly?'File precedente · sola lettura':'Salvato nel browser'}</span><button id="compile" class="secondary" ${busy?'disabled':''}>Compila</button><button id="run" class="secondary" ${busy?'disabled':''}>▶ Esegui</button><button id="verify" class="primary" ${busy?'disabled':''}>${busy?'Verifica in corso…':'✓ Verifica obiettivi'}</button></div></div><div class="workspace-split" id="workspaceSplit" role="separator" aria-label="Ridimensiona editor e terminale" aria-orientation="horizontal" aria-controls="codeinput terminalout" tabindex="0"></div><div class="panel terminal"><div class="terminaltabs"><button data-term="terminal" class="active">Terminale</button><button data-term="tests">Risultati test</button><span style="margin-left:auto;align-self:center;font-size:10px;color:var(--muted)">JAVA · OUTPUT</span></div><pre class="output" id="terminalout"></pre><form class="terminalinput" id="terminalinput" hidden><span aria-hidden="true">›</span><input id="terminalstdin" aria-label="Comando Java" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Scrivi il comando e premi Invio"><button type="submit">Invia</button></form></div></section><aside class="right"><div class="panel workstory"><div class="workstory-art" style="--workart:url('assets/${c.img}.webp')"><img src="assets/${c.img}.webp" alt=""><div class="workstory-label"><span class="eyebrow">CAPITOLO ${String(i+1).padStart(2,'0')}</span><h2>${esc(c.title)}</h2></div></div><p>${esc(c.story)}</p></div><div class="panel"><div class="tabs" id="infotabs"><button data-info="trace">Traccia</button><button data-info="hints">Suggerimenti</button>${c.id==='finale'?'<button data-info="bridge">Ponte grafico</button>':''}</div><div class="instructions" id="infobody"></div></div><div class="panel"><div class="paneltitle">OBIETTIVI <span class="testcount" id="testcount"></span></div><div class="objectives" id="objectives"></div></div><div class="nextbox glass"><button class="primary" id="next" disabled>Continua →</button></div></aside></div></section>`;$('#workprogress').innerHTML=progress();let ta=$('#codeinput');ta.value=s.files[activeFile]||'';jmCodeMirror=CodeMirror.fromTextArea(ta,{lineNumbers:false,mode:'text/x-java',indentUnit:4,tabSize:4,matchBrackets:true,extraKeys:{Tab:cm=>cm.replaceSelection('    ','end','+input'),'Ctrl-Enter':()=>execute('verify'),'Cmd-Enter':()=>execute('verify')}});jmCodeMirror.setOption('readOnly',readonly||busy?'nocursor':false);jmCodeMirror.on('change',(cm,change)=>{s.files[activeFile]=jmCodeMirror.getValue();updateEditor();if(change.origin!=='setValue')markEdit(c)});jmCodeMirror.on('scroll',()=>$('#lines').scrollTop=jmCodeMirror.getScrollInfo().top);javaHints(jmCodeMirror,()=>activeFile.endsWith('.java')?{files:s.files,active:activeFile}:null);updateEditor();app.querySelectorAll('[data-file]').forEach(b=>b.onclick=()=>selectProjectFile(b.dataset.file,c));app.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>openChapter(b.dataset.chapter));app.querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>{infoTab=b.dataset.info;showInfo()});app.querySelectorAll('[data-term]').forEach(b=>b.onclick=()=>{termTab=b.dataset.term;showTerminal()});showInfo();showTerminal();renderObjectives();installTerminalToggle();installWorkspaceSplitter();$('#terminalinput').addEventListener('submit',sendTerminalInput);bind('togglePath',()=>{pathHidden=!pathHidden;$('.work').classList.toggle('path-hidden',pathHidden);const b=$('#togglePath');b.setAttribute('aria-expanded',String(!pathHidden));b.setAttribute('aria-label',pathHidden?'Mostra percorso':'Nascondi percorso');b.title=pathHidden?'Mostra percorso':'Nascondi percorso'});bind('compile',()=>execute('compile'));bind('verify',()=>execute('verify'));bind('run',()=>execute('run'));bind('next',()=>{if(!s.completed.includes(c.id))return;if(c.id==='finale'){events=[];simIndex=-1;simOutput='';simStarted=false;simWaiting=false;simMode='auto';lastMapDelivered=-1;setView('simulation')}else openChapter(a[i+1].id)});}
// Aggiorna soltanto i controlli del laboratorio: l'editor non viene ricreato.
function refreshExecutionControls(){
  const c=chapter(current),ta=$('#codeinput');
  if(!ta)return;
  ta.readOnly=busy||activeFile!==c.file;
  jmCodeMirror?.setOption('readOnly',busy||activeFile!==c.file?'nocursor':false);
  for(const id of ['compile','verify','run','backstory']){
    const button=$('#'+id);if(!button)continue;
    button.disabled=busy;
    if(id!=='backstory')button.setAttribute('aria-busy',String(busy));
  }
  $('#next').disabled=busy||!s.completed.includes(c.id);
  app.querySelectorAll('.chapterbtn').forEach(button=>{
    const ch=chapter(button.dataset.chapter),done=s.completed.includes(ch.id),mark=button.querySelector('.num');
    button.disabled=busy||!allowed(ch);
    mark.classList.toggle('passed',done);
    mark.textContent=done?'✓':String(chapters().indexOf(ch)+1).padStart(2,'0');
  });
  app.querySelectorAll('[data-file]').forEach(button=>{button.disabled=busy;});
}
function refreshExecutionResults(){
  const panel=$('#objectives'),scroll=panel.scrollTop;
  renderObjectives();
  panel.scrollTop=scroll;
  $('#workprogress').innerHTML=progress();
  showTerminal();
  refreshExecutionControls();
}
async function execute(mode,stdin=null){
  if(busy)return;
  if(mode==='verify'||mode==='run'){
    const terminal=document.querySelector('body[data-view=work] .center > .terminal');
    if(terminal?.hidden)document.querySelector('.jm-work-footer .terminaltoggle')?.click();
  }
  const c=chapter(current);
  busy=true;
  const health=await checkEngine();
  if(!health.ready){busy=false;modal('Motore Java non collegato','<p>'+esc(health.error)+'</p><p>Apri la missione dal sito o dal server HTTP del repository completo, quindi riprova.</p>');return;}
  runWaiting=false;runStreamed=false;
  output=mode==='run'?'$ javac progetto Java\n':'Compilazione ed esecuzione Java in corso…';
  termTab='terminal';
  refreshExecutionControls();
  showTerminal();
  try{
    const r=await JavaEngine.execute({chapter:c.id,track:TRACK,mode,stdin,files:payloadFiles(c),mainFile:activeFile,onOutput:mode==='run'?text=>{runStreamed=true;output+=text;showTerminal()}:undefined,onWaiting:mode==='run'?()=>{runWaiting=true;showTerminal();$('#terminalstdin')?.focus()}:undefined});
    if(mode==='run'){if(!runStreamed)output=r.output||'';else output+='\n'+(r.ok?'✓ Esecuzione completata.':'Esecuzione terminata con errori.')+'\n'}else output=r.output||'';
    if(mode==='verify'){
      s.results[c.id]=r;
      if(r.ok){if(!s.completed.includes(c.id))s.completed.push(c.id);playSfx('success');notify('Capitolo superato!')}
      else{
        playSfx('error');
        const idx=chapters().indexOf(c),stale=chapters().slice(idx).map(x=>x.id);
        s.completed=s.completed.filter(x=>!stale.includes(x));
        notify('Controlla i risultati dei test.');
      }
      save();
    }
  }catch(e){output='Errore: '+e.message;notify('Motore Java ExamLab non disponibile.')}
  finally{
    busy=false;runWaiting=false;
    refreshExecutionResults();
  }
}
function simulation(){HollowSim.mount({root:app,files:payloadFiles(chapter('finale')),ready:checkEngine,busy:v=>{busy=v},back:()=>setView('work'),notify,playSfx});}
function resetAdventure(){if(busy)return;$('#modal').close();modal('Ricominciare l’avventura?','<p>Tutti i file Java e i progressi salvati in questo browser saranno cancellati.</p><button class="primary" id="confirmReset">Elimina i progressi</button>');bind('confirmReset',()=>{$('#modal').close();s=fresh();save();events=[];simIndex=-1;setView('home')})}
bind('howto',()=>{if($('#modal').open)return;modal('Come si gioca',`<div class="jm-guide"><p class="guide-lead">Costruisci il progetto Java un capitolo alla volta: ogni missione ti guida dalla prima classe alla simulazione conclusiva.</p><div class="guide-steps"><article><span>01</span><div><b>Leggi la scena</b><p>La storia introduce il problema; traccia e obiettivi indicano cosa deve fare il codice.</p></div></article><article><span>02</span><div><b>Scrivi nel laboratorio</b><p>Completa la classe richiesta. I suggerimenti sono disponibili accanto all’editor.</p></div></article><article><span>03</span><div><b>Compila e verifica</b><p>La compilazione mostra gli errori Java. La verifica esegue i controlli funzionali sul tuo progetto.</p></div></article><article><span>04</span><div><b>Avanza nella missione</b><p>Supera gli obiettivi per sbloccare il capitolo seguente. Nel finale, la simulazione usa il tuo programma Java.</p></div></article></div><div class="guide-controls"><b>Barra e controlli</b><p>Il logo identifica Java Missions. La casa torna alla home dei giochi. Musica ed effetti si regolano dal pulsante audio.</p></div><button class="ghost guide-reset" id="reset">Azzera i progressi di Il mistero di Villa Hollow</button></div>`);bind('reset',resetAdventure)});
// Audio contestuale: tema spy-jazz originale nel catalogo, colonna natalizia nell’avventura.
const soundtrack=new Audio('assets/villa-hollow-l-orologio-dei-ricordi.mp3');soundtrack.loop=true;soundtrack.preload='none';
let volume=20,effectsVolume=22,audioMasterEnabled=false,musicEnabled=false,musicScene='hub',audioContext=null,musicMaster=null,effectsMaster=null,spyTimer=null,spyStep=0;
try{const stored=localStorage.getItem('jm-music-volume');if(stored!==null&&Number.isFinite(Number(stored)))volume=Math.max(0,Math.min(100,Number(stored)));const fx=Number(localStorage.getItem('jm-effects-volume'));if(Number.isFinite(fx)&&localStorage.getItem('jm-effects-volume')!==null)effectsVolume=Math.max(0,Math.min(100,fx))}catch{}
$('#volume').value=volume;$('#volumeValue').value=volume+'%';$('#effectsVolume').value=effectsVolume;$('#effectsVolumeValue').value=effectsVolume+'%';soundtrack.volume=volume/100;
function getAudioContext(){if(!audioContext){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return null;audioContext=new Ctx();musicMaster=audioContext.createGain();musicMaster.gain.value=volume/100*.55;musicMaster.connect(audioContext.destination);effectsMaster=audioContext.createGain();effectsMaster.gain.value=effectsVolume/100;effectsMaster.connect(audioContext.destination)}return audioContext}
function playTone(freq,duration,wave='triangle',level=.035,destination=musicMaster,detune=0){const ctx=getAudioContext();if(!ctx||!destination)return;const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();osc.type=wave;osc.frequency.value=freq;osc.detune.value=detune;filter.type='lowpass';filter.frequency.value=wave==='sawtooth'?1450:2600;gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,level),ctx.currentTime+.025);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);osc.connect(filter);filter.connect(gain);gain.connect(destination);osc.start();osc.stop(ctx.currentTime+duration+.03)}
function stopSpyMusic(){if(spyTimer){clearInterval(spyTimer);spyTimer=null}}
function startSpyMusic(){const ctx=getAudioContext();if(!ctx)return;ctx.resume();stopSpyMusic();spyStep=0;const roots=[65.41,55,51.91,49],chords=[[261.63,311.13,392,523.25],[220,261.63,329.63,440],[207.65,261.63,311.13,415.3],[196,246.94,293.66,392]],melody=[523.25,0,587.33,0,622.25,0,587.33,0,466.16,0,523.25,0,392,0,493.88,0];const tick=()=>{const chord=Math.floor(spyStep/4)%4,step=spyStep%16;if(step%4===0)chords[chord].forEach((n,i)=>playTone(n,1.25,'triangle',i===0?.017:.009));if(step%2===0)playTone(roots[chord],.32,'triangle',.055);if(melody[step])playTone(melody[step],.23,'triangle',.018);spyStep=(spyStep+1)%16};tick();spyTimer=setInterval(tick,60000/74/2)}
async function startSelectedMusic() {musicEnabled = true;if (!audioMasterEnabled) {audioUI();return;}stopSpyMusic();soundtrack.volume = volume / 100;try {await soundtrack.play();} catch (error) {console.error('Errore musica:', error);musicEnabled = false;notify('Impossibile avviare la musica.');}audioUI();}
function stopMusic() {musicEnabled = false;stopSpyMusic();soundtrack.pause();audioUI();}
function syncMusicScene(view){musicScene='mission';$('#audioTrack').textContent='L’orologio dei ricordi · Tema originale';audioUI()}
function audioUI(){const on=musicEnabled;$('#music').classList.toggle('playing',on&&audioMasterEnabled);const master=$('#audioMaster');master.setAttribute('aria-pressed',String(audioMasterEnabled));master.setAttribute('aria-label',audioMasterEnabled?'Disattiva audio generale':'Attiva audio generale');master.querySelector('.speaker-wave').style.display=audioMasterEnabled?'block':'none';master.querySelector('.speaker-muted').style.display=audioMasterEnabled?'none':'block';$('#audioStatus').textContent=audioMasterEnabled?'Audio attivo':'Audio disattivato'}
function playSfx(kind='tap'){if(!audioMasterEnabled)return;const ctx=getAudioContext();if(!ctx)return;ctx.resume();if(kind==='success'){playTone(659.25,.13,'sine',.065,effectsMaster);setTimeout(()=>playTone(830.61,.2,'sine',.065,effectsMaster),100)}else if(kind==='error'){playTone(293.66,.2,'triangle',.06,effectsMaster);setTimeout(()=>playTone(220,.25,'triangle',.055,effectsMaster),110)}else playTone(740,.055,'sine',.028,effectsMaster)}
function showAudio(on){$('#audioPanel').hidden=!on;$('#music').setAttribute('aria-expanded',String(on))}
bind('music',()=>showAudio($('#audioPanel').hidden));bind('audioClose',()=>showAudio(false));bind('audioMaster',()=>{audioMasterEnabled=!audioMasterEnabled;if(!audioMasterEnabled){musicEnabled=false;stopSpyMusic();soundtrack.pause()}else startSelectedMusic();audioUI()});
$('#volume').oninput=e=>{volume=Number(e.target.value);soundtrack.volume=volume/100;if(musicMaster)musicMaster.gain.value=volume/100*.55;$('#volumeValue').value=volume+'%';try{localStorage.setItem('jm-music-volume',String(volume))}catch{}};
$('#effectsVolume').oninput=e=>{effectsVolume=Number(e.target.value);if(effectsMaster)effectsMaster.gain.value=effectsVolume/100;$('#effectsVolumeValue').value=effectsVolume+'%';try{localStorage.setItem('jm-effects-volume',String(effectsVolume))}catch{}};
soundtrack.addEventListener('play',audioUI);soundtrack.addEventListener('pause',()=>{if(musicScene==='mission')audioUI()});document.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled),a.jm-control'))playSfx()});document.addEventListener('pointerdown',e=>{if(!$('#audioPanel').hidden&&!e.target.closest('#audioPanel,#music'))showAudio(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape')showAudio(false)});
async function checkEngine(){const h=await JavaEngine.health();engineReady=h.ready;const el=$('#engine');if(el){el.classList.toggle('ready',h.ready);el.innerHTML=`<i></i> ${esc(h.ready?h.engine:'Motore Java ExamLab non collegato')}`;el.title=h.error||h.engine;}return h;}
checkEngine();render();
