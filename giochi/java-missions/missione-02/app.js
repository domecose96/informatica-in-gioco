'use strict';
const $=s=>document.querySelector(s), app=$('#app');
const KEY='domecose-java-missions-natale-v1';
const fresh=()=>({track:null,files:{},completed:[],results:{},finalPrepared:false});
let s;try{s={...fresh(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{s=fresh()}
let hintIndex=-1,jmCodeMirror=null;
let view='home',viewHistory=[],current='',activeFile='',pathHidden=false,infoTab='trace',termTab='terminal',output='Pronto. Scrivi il codice e verifica gli obiettivi.',busy=false,runWaiting=false,runStreamed=false,engineReady=false,events=[],simIndex=-1,simTimer=null,simOutput='',simMode='auto',simWaiting=false,simStarted=false,lastMapDelivered=-1,sleighMotion=null,sleighFrame=0,toastTimer;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{notify('Salvataggio locale non disponibile.')}};
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
// Percorso unico: include la gestione individuale delle quattro renne.
const TRACK='advanced';
const chapters=()=>MISSIONS.filter(c=>c.track==='all'||c.track===TRACK);
// Conserva il lavoro comune e archivia i sorgenti del vecchio percorso base.
if(s.track==='basic'){
  const common=new Set(['regalo','normale','gigante','magico','difettoso']);
  s.legacyBasic={files:{...s.files},completed:[...s.completed],results:{...s.results},finalPrepared:s.finalPrepared};
  delete s.files['Slitta.java'];
  // Il Main già esteso per il finale dipende dal ponte MissioneIO,
  // non disponibile durante la verifica di generaRegali. Archivialo.
  if(s.finalPrepared){delete s.files['Main.java'];s.finalPrepared=false;}
  s.completed=s.completed.filter(id=>common.has(id));
  s.results=Object.fromEntries(Object.entries(s.results).filter(([id])=>common.has(id)));
  s.track=TRACK;save();
}
const storyBackgrounds={regalo:'prologue',normale:'prologue',gigante:'normal',magico:'gift',difettoso:'bg-defect',renna:'bg-reindeer','slitta-av':'sleigh',magazzino:'bg-warehouse',finale:'bg-final'};
const chapter=id=>MISSIONS.find(c=>c.id===id);
const first=()=>chapters().find(c=>!s.completed.includes(c.id))||chapters().at(-1);
const allowed=c=>{const a=chapters(),i=a.indexOf(c);return i>=0&&a.slice(0,i).every(x=>s.completed.includes(x.id))};
const count=()=>chapters().filter(c=>s.completed.includes(c.id)).length;
function progress(){let n=count(),total=chapters().length;return `<div class="progressbox"><div class="progresslabel"><span>Avanzamento avventura</span><strong>${n} / ${total} capitoli</strong></div><div class="progress"><span style="width:${100*n/total}%"></span></div></div>`}
function notify(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2500)}
function modal(title,html){$('#modalbody').innerHTML=`<h2>${esc(title)}</h2>${html}`;$('#modal').showModal()}
function setView(v){if(v==='hub'){location.href='../index.html';return;}if(v!==view)viewHistory.push(view);clearInterval(simTimer);simTimer=null;view=v;render();window.scrollTo(0,0)}
function goBack(){if(view==='home'||view==='hub'){location.href='../index.html';return;}const previous=viewHistory.pop()||'hub';clearInterval(simTimer);simTimer=null;view=previous;render();window.scrollTo(0,0)}
function openChapter(id){if(busy)return;let c=chapter(id);if(!allowed(c)){notify('Completa prima il capitolo precedente.');return}current=id;setView('story')}
function ensureFile(c){if(c.id==='finale'){if(!s.finalPrepared||!(/\bvoid\s+gioca\s*\(/.test(s.files['Main.java']||''))){let base=s.files['Main.java']||chapter('magazzino').starter;const pos=base.lastIndexOf('}');s.files['Main.java']=pos<0?base+'\n'+c.starter+'\n}':base.slice(0,pos)+c.starter+'\n}';s.finalPrepared=true}}else if(!(c.file in s.files))s.files[c.file]=c.starter;save()}
function startChapter(){const c=chapter(current);ensureFile(c);activeFile=c.file;infoTab='trace';hintIndex=-1;termTab='terminal';output=s.results[c.id]?.output||'Pronto. Il codice sarà verificato dal motore Java.';setView('work')}
function render(){document.body.dataset.view=view;document.title=view==='hub'?'Java Missions · DomeCose':'Operazione Natale · Java Missions';$('#navcontext').textContent='';$('#workbar').hidden=view!=='work';$('#togglePath').hidden=view!=='work';const brand=$('#brandBack');brand.setAttribute('aria-disabled',String(view==='hub'));brand.onclick=()=>{if(view!=='hub')goBack()};if(view==='hub'){location.href='../index.html';return;}else if(view==='home')home();else if(view==='prologue')prologue();else if(view==='story')story();else if(view==='work')work();else if(view==='simulation')simulation();syncMusicScene(view);}
function bind(id,fn){const e=document.getElementById(id);if(e)e.onclick=fn}
function home(){let list=chapters();app.innerHTML=`<section class="shell"><div class="hero" style="--hero:url('assets/prologue.webp')"><img class="hero-art" src="assets/prologue.webp" alt="" fetchpriority="high"><div class="herotext"><button class="ghost hub-back" id="backcatalog">← Tutte le missioni</button><div class="eyebrow season"><span class="season-dot"></span> MISSIONE 02 <span class="thin-sep"></span> DICEMBRE 2026</div><div class="hero-kicker">UNA VIGILIA DA SALVARE</div><h1>Operazione<br><span>Natale</span></h1><p>Il sistema delle consegne non è pronto. Ricostruiscilo in Java, classe dopo classe, e aiuta Babbo Natale a partire prima di mezzanotte.</p><div class="herofacts"><span><b>JAVA</b></span><span>${list.length} capitoli</span><span>Un’unica avventura</span></div><div class="heroactions"><button class="primary" id="begin">${count()===list.length?'Rivedi l’avventura':s.track?'Continua l’avventura':'Inizia l’avventura'} <span class="btnarrow">→</span></button></div></div><aside class="missionbrief glass"><div class="brief-top"><span class="eyebrow">IL TUO INCARICO</span><span class="brief-badge">24 DIC</span></div><h2>Il conto alla<br>rovescia è iniziato.</h2><p>Costruisci il software che renderà possibile la notte delle consegne.</p><div class="brief-line"><span class="brief-icon">01</span><div><b>Costruisci</b><small>Classi e costruttori</small></div></div><div class="brief-line"><span class="brief-icon">02</span><div><b>Verifica</b><small>Metodi e comportamenti</small></div></div><div class="brief-line"><span class="brief-icon">03</span><div><b>Salva il Natale</b><small>Progetto Java completo</small></div></div><div class="brief-progress">${progress()}</div></aside><div class="scene-tag"><span></span> POLO NORD <i>·</i> OFFICINA DELLE CONSEGNE</div></div><section class="chapterdeck glass"><div class="overviewbar"><div><div class="eyebrow">IL TUO VIAGGIO</div><h2>I capitoli dell’avventura</h2></div><div class="deckmeta">Percorso completo<span class="thin-sep"></span>${count()} / ${list.length} completati</div></div><div class="chaptergrid">${list.map((c,i)=>`<button class="tile ${allowed(c)?'':'locked'} ${allowed(c)?'active':''} ${s.completed.includes(c.id)?'complete':''}" data-chapter="${c.id}" ${!s.track||!allowed(c)?'disabled':''}><div class="tileart"><img src="assets/${c.img}.webp" alt=""><span class="tilenum">${String(i+1).padStart(2,'0')}</span><span class="tilelock">${s.completed.includes(c.id)?'✓':allowed(c)?'<svg class="tile-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M4.5 2.5 8 6 4.5 9.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>':'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>'}</span></div><div class="tiletext"><span class="eyebrow">CAPITOLO ${String(i+1).padStart(2,'0')}</span><strong>${esc(c.title)}</strong><small>${esc(c.file)}</small><span class="tilebar"><i style="width:${s.completed.includes(c.id)?'100':'0'}%"></i></span></div></button>`).join('')}</div></section><div class="footerhint"><span>JAVA MISSIONS / 02</span><span>I progressi vengono conservati in questo browser.</span><span>OPERAZIONE NATALE</span></div></section>`;
 bind('backcatalog',()=>setView('hub'));bind('begin',()=>{if(!s.track)setView('prologue');else openChapter(first().id)});app.querySelectorAll('[data-chapter]').forEach(x=>x.onclick=()=>openChapter(x.dataset.chapter));}
function prologue(){app.innerHTML=`<section class="storyscreen"><div class="storycard" style="--scene:url('assets/prologue.webp')"><div class="storytext"><div class="eyebrow">PROLOGO · 24 DICEMBRE</div><h1>Una vigilia imprevista.</h1><p>«Abbiamo finito di impacchettare tutti i regali, ma il programma delle consegne non è ancora operativo!», esclama l’elfo. Babbo Natale guarda l’orologio. «Alle 20:00 dobbiamo partire. Puoi aiutarci?»</p><p>Il tuo incarico è costruire il progetto Java, verificare ogni classe e far funzionare il sistema prima di mezzanotte.</p><div class="prologue-action"><button class="primary" id="startAdventure">Inizia il primo capitolo <span class="btnarrow">→</span></button><span>9 capitoli · Un progetto Java completo</span></div></div></div></section>`;bind('startAdventure',()=>{s.track=TRACK;save();openChapter(first().id)})}
function story(){const c=chapter(current),i=chapters().indexOf(c),done=s.completed.includes(c.id);app.innerHTML=`<section class="storyscreen cinematic"><div class="storynav"><button class="map-return" id="backhome" aria-label="Torna alla mappa dell’avventura"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15m6-12v15"/></svg><span>Mappa dell’avventura</span></button><div class="storynav-progress">${progress()}</div><span class="eyebrow">SCENA ${String(i+1).padStart(2,'0')} / ${chapters().length}</span></div><div class="storycard chapterstory" style="--scene:url('assets/${storyBackgrounds[c.id]||'prologue'}.webp');--chapter-scene:url('assets/${c.img}.webp')"><div class="story-artwork"><div class="story-art-tag"><span class="season-dot"></span> POLO NORD · ${i<5?'OFFICINA':c.img==='reindeer'?'STALLA':c.img.startsWith('sleigh')?'HANGAR':c.img==='final'?'NOTTE DELLE CONSEGNE':'CENTRALE OPERATIVA'}</div><figure class="chapter-art"><img src="assets/${c.img}.webp" alt="Illustrazione: ${esc(c.title)}"></figure></div><div class="storytext glass"><div class="eyebrow">CAPITOLO ${String(i+1).padStart(2,'0')} ${done?'· COMPLETATO':''}</div><h1>${esc(c.title)}</h1><div class="storydivider"></div><p>${esc(c.story)}</p><div class="storyactions"><button class="primary hub-enter" id="code"><span class="cta-label">${done?'Rivedi il codice':'Apri il laboratorio'}</span><span class="btnarrow" aria-hidden="true">→</span></button>${c.id==='finale'&&done?'<button class="secondary simulation-cta" id="goSim"><span>Simulazione finale</span><span class="btnarrow" aria-hidden="true">→</span></button>':''}</div></div></div><div class="storygoals glass"><div><div class="eyebrow">IL PROSSIMO PASSO</div><h2>Obiettivi del capitolo</h2><p>Scrivi e verifica il codice per far proseguire la storia.</p></div><div class="goalgrid" data-count="${c.objectives.length}">${c.objectives.map((o,j)=>`<div class="objective"><span class="circle">${done?'✓':String(j+1).padStart(2,'0')}</span>${esc(o)}</div>`).join('')}</div></div></section>`;bind('code',startChapter);bind('backhome',()=>setView('home'));bind('goSim',()=>{simFrames=[];simFramePos=0;simAutoPaused=false;events=[];simIndex=-1;simOutput='';simStarted=false;simWaiting=false;simMode='auto';lastMapDelivered=-1;setView('simulation')})}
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
function bridge(){return `<p>Questi metodi sono forniti dal gioco: non devi implementarli. Invocali <strong>dopo aver aggiornato il tuo stato Java</strong>.</p><div class="objective"><code>MissioneIO.inizio(regali, slitta, orario)</code></div><div class="objective"><code>MissioneIO.consegna(r, slitta, orario, minuti, consegnati, regali.size())</code></div><div class="objective"><code>MissioneIO.riposo(slitta, orario, minuti, consegnati, regali.size())</code></div><div class="objective"><code>MissioneIO.stato(slitta, orario, minuti, consegnati, regali.size())</code></div><div class="objective"><code>MissioneIO.elenco(regali)</code></div><div class="objective"><code>MissioneIO.avviso("Energia insufficiente")</code></div><div class="objective"><code>MissioneIO.fine(esito, slitta, orario, minuti, consegnati, regali.size())</code></div><p>Esito: VITTORIA, SCONFITTA, ABBANDONO o IN_CORSO. La simulazione riceve i valori effettivi del tuo programma.</p>`}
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
function work(){let c=chapter(current),a=chapters(),i=a.indexOf(c),files=getFiles(c);if(!files.includes(activeFile))activeFile=c.file;let readonly=activeFile!==c.file;app.innerHTML=`<section class="work${pathHidden?' path-hidden':''}"><div class="workspace"><aside class="panel side" id="chapterPath"><div class="paneltitle"><span>IL PERCORSO</span><span>${String(i+1).padStart(2,'0')}/${String(a.length).padStart(2,'0')}</span></div><div class="chapterlist">${a.map((x,j)=>`<button class="chapterbtn ${x.id===current?'active':''}" data-chapter="${x.id}" ${allowed(x)?'':'disabled'}><span class="num ${s.completed.includes(x.id)?'passed':''}">${s.completed.includes(x.id)?'✓':String(j+1).padStart(2,'0')}</span><span>${esc(x.title)}<small>${esc(x.file)}</small></span></button>`).join('')}</div><div class="side-scene"><span class="eyebrow">POLO NORD</span><strong>Una classe.<br>Un passo avanti.</strong></div><div class="sidebottom">Il codice dei capitoli precedenti rimane nel progetto. Per modificarlo, riapri il relativo capitolo.</div></aside><section class="center"><div class="panel editorpanel"><div class="editortop"><span><b class="codeinline">JAVA</b> &nbsp; / &nbsp; Operazione Natale</span><div class="dots"><span></span><span></span><span></span></div></div><div class="editorbody"><aside class="files"><div class="paneltitle" style="padding:8px 4px">PROGETTO</div><div class="folderlabel">⌄ &nbsp; src</div>${files.map(f=>`<button class="file ${f===activeFile?'active':''}" data-file="${f}"><span class="j">J</span>${esc(f)}</button>`).join('')}</aside><div class="editarea"><div class="filetabs">${files.map(f=>`<button class="filetab ${f===activeFile?'active':''}" data-file="${f}">${esc(f)}</button>`).join('')}</div><div class="codewrap"><div class="lines" id="lines"></div><div class="coding"><textarea id="codeinput" class="codeinput" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Editor ${esc(activeFile)}" ${readonly||busy?'readonly':''}></textarea></div></div></div></div><div class="editorfooter"><span class="saved" id="savehint">${readonly?'File precedente · sola lettura':'Salvato nel browser'}</span><button id="compile" class="secondary" ${busy?'disabled':''}>Compila</button><button id="run" class="secondary" ${busy?'disabled':''}>▶ Esegui</button><button id="verify" class="primary" ${busy?'disabled':''}>${busy?'Verifica in corso…':'✓ Verifica obiettivi'}</button></div></div><div class="workspace-split" id="workspaceSplit" role="separator" aria-label="Ridimensiona editor e terminale" aria-orientation="horizontal" aria-controls="codeinput terminalout" tabindex="0"></div><div class="panel terminal"><div class="terminaltabs"><button data-term="terminal" class="active">Terminale</button><button data-term="tests">Risultati test</button><span style="margin-left:auto;align-self:center;font-size:10px;color:var(--muted)">JAVA · OUTPUT</span></div><pre class="output" id="terminalout"></pre><form class="terminalinput" id="terminalinput" hidden><span aria-hidden="true">›</span><input id="terminalstdin" aria-label="Comando Java" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Scrivi il comando e premi Invio"><button type="submit">Invia</button></form></div></section><aside class="right"><div class="panel workstory"><div class="workstory-art" style="--workart:url('assets/${c.img}.webp')"><img src="assets/${c.img}.webp" alt=""><div class="workstory-label"><span class="eyebrow">CAPITOLO ${String(i+1).padStart(2,'0')}</span><h2>${esc(c.title)}</h2></div></div><p>${esc(c.story)}</p></div><div class="panel"><div class="tabs" id="infotabs"><button data-info="trace">Traccia</button><button data-info="hints">Suggerimenti</button>${c.id==='finale'?'<button data-info="bridge">Ponte grafico</button>':''}</div><div class="instructions" id="infobody"></div></div><div class="panel"><div class="paneltitle">OBIETTIVI <span class="testcount" id="testcount"></span></div><div class="objectives" id="objectives"></div></div><div class="nextbox glass"><button class="primary" id="next" disabled>Continua →</button></div></aside></div></section>`;$('#workprogress').innerHTML=progress();let ta=$('#codeinput');ta.value=s.files[activeFile]||'';jmCodeMirror=CodeMirror.fromTextArea(ta,{lineNumbers:false,mode:'text/x-java',indentUnit:4,tabSize:4,matchBrackets:true,extraKeys:{Tab:cm=>cm.replaceSelection('    ','end','+input'),'Ctrl-Enter':()=>execute('verify'),'Cmd-Enter':()=>execute('verify')}});jmCodeMirror.setOption('readOnly',readonly||busy?'nocursor':false);jmCodeMirror.on('change',(cm,change)=>{s.files[activeFile]=jmCodeMirror.getValue();updateEditor();if(change.origin!=='setValue')markEdit(c)});jmCodeMirror.on('scroll',()=>$('#lines').scrollTop=jmCodeMirror.getScrollInfo().top);javaHints(jmCodeMirror,()=>activeFile.endsWith('.java')?{files:s.files,active:activeFile}:null);updateEditor();app.querySelectorAll('[data-file]').forEach(b=>b.onclick=()=>selectProjectFile(b.dataset.file,c));app.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>openChapter(b.dataset.chapter));app.querySelectorAll('[data-info]').forEach(b=>b.onclick=()=>{infoTab=b.dataset.info;showInfo()});app.querySelectorAll('[data-term]').forEach(b=>b.onclick=()=>{termTab=b.dataset.term;showTerminal()});showInfo();showTerminal();renderObjectives();installTerminalToggle();installWorkspaceSplitter();$('#terminalinput').addEventListener('submit',sendTerminalInput);bind('togglePath',()=>{pathHidden=!pathHidden;$('.work').classList.toggle('path-hidden',pathHidden);const b=$('#togglePath');b.setAttribute('aria-expanded',String(!pathHidden));b.setAttribute('aria-label',pathHidden?'Mostra percorso':'Nascondi percorso');b.title=pathHidden?'Mostra percorso':'Nascondi percorso'});bind('compile',()=>execute('compile'));bind('verify',()=>execute('verify'));bind('run',()=>execute('run'));bind('next',()=>{if(!s.completed.includes(c.id))return;if(c.id==='finale'){simFrames=[];simFramePos=0;simAutoPaused=false;events=[];simIndex=-1;simOutput='';simStarted=false;simWaiting=false;simMode='auto';lastMapDelivered=-1;setView('simulation')}else openChapter(a[i+1].id)});}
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
  if(!engineReady){modal('Motore Java non collegato','<p>Il runtime Java condiviso di ExamLab non è disponibile. Controlla la connessione e riprova.</p>');return}
  busy=true;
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
function simData(){let d={time:'20:00',minutes:0,energy:null,delivered:0,remaining:8,gifts:[],initialGifts:[],deliveredTo:[],log:[],outcome:null,renne:{}};let p=null;for(let e of events.slice(0,simIndex+1)){let [k,...a]=e;if(k==='INIZIO'){d.gifts=[];d.log.push('La slitta è pronta.');}if(k==='PACCO')p=a;if(['INIZIO','CONSEGNA','RIPOSO','STATO','FINE'].includes(k)){d.time=a[0];d.minutes=Number(a[1]);d.energy=Number(a[2]);d.delivered=Number(a[3]);d.remaining=Number(a[4]);if(k==='CONSEGNA'){const name=p?.[0]||'regalo';d.deliveredTo.push(name);d.log.push('Consegna: '+name+' · '+d.time)}if(k==='RIPOSO')d.log.push('Riposo completato · '+d.time)}if(k==='ELENCO')d.gifts=[];if(k==='REGALO'){d.gifts.push(a);if(!d.initialGifts.some(g=>g[0]===a[0]))d.initialGifts.push(a)}if(k==='RENNA')d.renne[a[0]]=a[1];if(k==='AVVISO')d.log.push(a[0]);if(k==='ESITO')d.outcome=a[0]}return d}
const routeStops=[
 {x:18,y:52},{x:37.5,y:45},{x:61.5,y:48},{x:84,y:52},
 {x:41,y:66},{x:63.5,y:70},{x:17.5,y:79},{x:84,y:79}
];
function mapSvg(d){
 const fallbackNames=['Luca','Mia','Nora','Leo','Emma','Anna','Noah','Sofia'];
 const visited=new Set(),deliveryStops=[];
 for(const name of d.deliveredTo){
  let stop=d.initialGifts.findIndex((gift,i)=>gift[0]===name&&!visited.has(i));
  if(stop<0)stop=fallbackNames.findIndex((gift,i)=>gift===name&&!visited.has(i));
  if(stop<0)stop=Array.from({length:8},(_,i)=>i).find(i=>!visited.has(i))??7;
  visited.add(stop);deliveryStops.push(stop);
 }
 const destination=deliveryStops.length?deliveryStops[deliveryStops.length-1]:-1;
 const position=destination<0?{x:7,y:46}:routeStops[destination];
 if(!sleighMotion||sleighMotion.destination!==destination){
  const from=lastMapDelivered<0?{x:7,y:46}:routeStops[lastMapDelivered];
  sleighMotion={destination,from:{...from},to:{...position},started:performance.now(),duration:1000};
 }
 const from=sleighMotion.from,to=sleighMotion.to;
 const moving=destination>=0&&performance.now()-sleighMotion.started<sleighMotion.duration;
 const flip=to.x<from.x?-1:1;
 const route='M 180 290 C 245 260 305 230 375 250 S 540 275 615 270 S 780 270 840 292 C 760 330 520 350 410 370 S 545 400 635 392 S 330 455 175 443 S 560 440 840 443';
 const stops=routeStops.map((point,i)=>{
  const recipient=d.initialGifts[i]?.[0]||fallbackNames[i];
  const state=visited.has(i)?'delivered':'';
  return `<div class="route-stop ${state}" style="--stop-x:${point.x}%;--stop-y:${point.y}%" aria-label="Tappa ${i+1}: ${esc(recipient)}" title="${esc(recipient)}"><span>${String(i+1).padStart(2,'0')}</span></div>`;
 }).join('');
 const targetName=destination>=0?(d.initialGifts[destination]?.[0]||fallbackNames[destination]):'Polo Nord';
 lastMapDelivered=destination;
 return `<div class="village-world" role="img" aria-label="Paesaggio innevato con otto case. La slitta è diretta verso ${esc(targetName)}.">
  <img class="village-backdrop" src="assets/paesaggio.webp" alt="">
  <div class="village-shade"></div>
  <div class="sleigh-trail" aria-hidden="true">${Array.from({length:13},()=>'<i class="sleigh-star"></i>').join('')}</div>
  <div class="route-stops">${stops}</div>
  <div class="sleigh-flight ${moving?'is-flying':''}" style="left:${from.x}%;top:${from.y}%;--flip:${flip};--sleigh-angle:0deg" aria-hidden="true"><img src="assets/slitta.webp" alt=""></div>
  <div class="map-caption"><span class="season-dot"></span> ROTTA DELLE CONSEGNE <b>08 TAPPE</b></div>
  <div class="map-compass" aria-hidden="true">✦</div>
 </div>`;
}
function syncSleighAnimation(){
 cancelAnimationFrame(sleighFrame);
 const world=$('.village-world'),sleigh=$('.sleigh-flight'),stars=[...app.querySelectorAll('.sleigh-star')],motion=sleighMotion;
 if(!world||!sleigh||!motion)return;
 const duration=motion.duration,dx=motion.to.x-motion.from.x,dy=motion.to.y-motion.from.y;
 const angle=Math.max(-13,Math.min(13,Math.atan2(dy*world.clientHeight,Math.abs(dx)*world.clientWidth||1)*180/Math.PI));
 const flip=dx<0?-1:1;
 const tick=now=>{
  if(!sleigh.isConnected)return;
  const raw=Math.max(0,Math.min(1,(now-motion.started)/duration));
  const progress=raw*raw*(3-2*raw),x=motion.from.x+dx*progress,y=motion.from.y+dy*progress;
  sleigh.style.left=`${x}%`;sleigh.style.top=`${y}%`;
  sleigh.style.setProperty('--flip',flip);sleigh.style.setProperty('--sleigh-angle',`${angle}deg`);
  stars.forEach((star,i)=>{
   const trailProgress=Math.max(0,Math.min(1,(now-motion.started-i*95)/duration));
   const eased=trailProgress*trailProgress*(3-2*trailProgress);
   const visible=raw>0&&raw<1&&now-motion.started>=i*95&&now-motion.started-i*95<1150;
   star.style.left=`${motion.from.x+dx*eased}%`;star.style.top=`${motion.from.y+dy*eased}%`;
   star.style.opacity=visible?String(.54*(1-i/stars.length)*(1-(now-motion.started-i*95)/1150)):0;
   star.style.transform=`translate(-50%,-50%) scale(${.45+(i%3)*.17}) rotate(${i*31}deg)`;
  });
  if(raw<1)sleighFrame=requestAnimationFrame(tick);
 };
 tick(performance.now());
}
function randomAutoInput(){
 const roll=Math.random();
 let rests;
 if(roll<.3)rests=[1,5];
 else if(roll<.55){rests=[];while(rests.length<2){const n=1+Math.floor(Math.random()*7);if(!rests.includes(n))rests.push(n)}}
 else if(roll<.78)rests=[1+Math.floor(Math.random()*7)];
 else{rests=[];while(rests.length<3){const n=1+Math.floor(Math.random()*7);if(!rests.includes(n))rests.push(n)}}
 const commands=[];
 let remaining=8;
 for(let i=1;i<=8;i++){
  commands.push('1');
  commands.push(String(1+Math.floor(Math.random()*remaining)));
  remaining--;
  if(rests.includes(i))commands.push('2');
  if(Math.random()<.14)commands.push('3');
 }
 commands.push('5');
 return commands.join('\n')+'\n';
}
// Terminal echo: preserve the Java output and put the submitted input on the prompt line.
function jmPromptTail(text){
 const value=String(text);const last=value.replace(/[\r\n]+$/,'').split(/\r?\n/).at(-1)||'';
 if(/[:?>]\s*$/.test(last))return value.replace(/[\r\n]+$/,'').replace(/[ \t]+$/,'')+' ';
 if(!/[\r\n]$/.test(value)&&value)return value+(/\s$/.test(value)?'':' ');
 return value+(value&&!value.endsWith('\n')?'\n':'')+'Inserisci la tua scelta: ';
}
function jmEcho(text,value){return jmPromptTail(text)+String(value)+'\n';}
function jmFitInput(field){if(field)field.style.width=Math.max(1,Array.from(field.value).length+1)+'ch';}
function jmTerminalStyle(){if(document.getElementById('jm-inline-terminal-style'))return;const style=document.createElement('style');style.id='jm-inline-terminal-style';style.textContent=`
.hv-console .hv-terminal-shell,.hv-console .hv-terminal-shell:has(.jm-inline-terminal){grid-template-rows:32px minmax(0,1fr)!important}
.jm-inline-terminal{box-sizing:border-box;min-width:0;min-height:0;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;cursor:text;background:#000!important;color:#ededed!important;font:12px/1.65 var(--mono,monospace)!important;tab-size:4;}
.hv-console .hv-terminal-shell .jm-inline-terminal{height:100%;margin:0;padding:12px;border:0;}
.jm-inline-terminal .jm-inline-form{display:inline!important;margin:0!important;padding:0!important;border:0!important;background:none!important;}
.jm-inline-terminal .jm-inline-form[hidden]{display:none!important;}
.jm-inline-terminal .jm-inline-form .jm-inline-input{display:inline-block!important;box-sizing:content-box!important;width:1ch;max-width:100%;min-width:1ch!important;height:1.55em!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;color:inherit!important;caret-color:#fff!important;font:inherit!important;line-height:inherit!important;vertical-align:baseline;outline:none!important;box-shadow:none!important;}
.jm-inline-terminal .jm-inline-input:focus{outline:none!important;box-shadow:none!important;}
@media(min-width:1101px) and (max-height:790px){.hv-console .hv-terminal-shell:has(.jm-inline-terminal){grid-template-rows:24px minmax(0,1fr)!important}.jm-inline-terminal{font-size:11px!important;}}
`;document.head.appendChild(style);}

let simFrames=[],simFramePos=0,simAutoPaused=false;
function christmasFrames(timeline,stdin){
 const tokens=String(stdin||'').trim().split(/\s+/).filter(Boolean), commands=[];
 for(let i=0;i<tokens.length;i++){const value=tokens[i];commands.push({kind:'menu',value});if(value==='1'&&i+1<tokens.length)commands.push({kind:'gift',value:tokens[++i]});}
 let cursor=0,echo=true,frame=[],frames=[];
 const primary=new Set(['INIZIO','CONSEGNA','RIPOSO','AVVISO','ESITO','STATO','ELENCO','FINE']);
 for(let i=0;i<timeline.length;i++){
  const entry=timeline[i];frame.push(entry);
  if(entry.text){const line=entry.text.trim();const explicit=/^(?:inserisci|digita|scegli|indica).*scelta\s*[:?]?$/i;const nextLine=timeline[i+1]?.text?.trim()||'';const kind=/numero.*regalo.*consegnare/i.test(line)?'gift':explicit.test(line)||(/1\s*[.·:-]?\s*consegna.*2\s*[.·:-]?\s*riposo/i.test(line)&&!explicit.test(nextLine))?'menu':'';
   if(kind&&echo){const cmd=commands[cursor];if(!cmd||cmd.kind!==kind)echo=false;else{cursor++;const next=timeline[i+1]?.text?.trim();if(next!==cmd.value&&next!=='> '+cmd.value)frame.push({input:cmd.value});}}
  }
  if(entry.event&&primary.has(entry.event[0])){
   // Keep related state records together, including the final outcome.
   while(timeline[i+1]?.event&&['RENNA','REGALO','ELENCO','FINE','ESITO'].includes(timeline[i+1].event[0]))frame.push(timeline[++i]);
   frames.push(frame);frame=[];
  }
 }
 if(frame.length)frames.push(frame);return frames;
}
function replayChristmasStep(){
 if(simFramePos>=simFrames.length)return;
 for(const entry of simFrames[simFramePos++]){if(entry.event)simIndex++;else if(entry.input!==undefined)simOutput=jmEcho(simOutput,entry.input);else if(entry.text)simOutput+=entry.text;}
 if(simFramePos>=simFrames.length){clearInterval(simTimer);simTimer=null;simAutoPaused=false;}
 simulation();
}
function simulation(){
 jmTerminalStyle();
 const oldField=$('#terminalInput'),draft=simWaiting?oldField?.value||'':'';
 const d=simData();
 const manual=simMode==='manual';
 const waiting=manual&&simWaiting&&busy;
 const running=busy||Boolean(simTimer)||(simMode==='auto'&&simFramePos<simFrames.length&&simStarted);
 const terminalText=simOutput|| (manual?'Avvia il terminale: il programma Java mostrerà qui il suo menu.':'Pronto per la sequenza di consegna.');
 const status=waiting?'IN ATTESA DELLA TUA SCELTA':busy?'JAVA IN ESECUZIONE':simTimer?'ROTTA IN CORSO':d.outcome?'MISSIONE CONCLUSA':'SISTEMA PRONTO';
 const showResult=['VITTORIA','SCONFITTA','ABBANDONO'].includes(d.outcome);
 const victory=d.outcome==='VITTORIA';
 app.innerHTML=`<section class="sim sim-wow">
  <header class="sim-hero">
   <div class="sim-heading">
    <div class="sim-kicker"><span class="season-dot"></span> OPERAZIONE NATALE <i></i> CENTRO DI CONTROLLO</div>
    <h1>La notte delle consegne</h1>
    <p>La slitta segue la rotta tracciata dal tuo programma Java, tappa dopo tappa.</p>
   </div>
   <button class="secondary sim-back" id="backfinal"><span aria-hidden="true">←</span> Rivedi il progetto</button>
  </header>
  <div class="sim-stats">
   <div class="sim-stat"><span class="sim-stat-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/></svg></span><div><small>ORA DEL POLO NORD</small><strong>${esc(d.time)}</strong></div><span class="sim-stat-note">24 DICEMBRE</span></div>
   <div class="sim-stat"><span class="sim-stat-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 2.8 5.8 13h5.1l-.5 8.2L18.2 11h-5.1l.1-8.2Z"/></svg></span><div><small>ENERGIA SLITTA</small><strong>${d.energy===null?'—':d.energy+'%'}</strong></div><span class="sim-energy-meter"><i style="width:${d.energy===null?0:Math.max(0,Math.min(100,d.energy))}%"></i></span></div>
   <div class="sim-stat sim-stat-progress"><span class="sim-stat-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 8 8-4 8 4-8 4-8-4Z"/><path d="M4 8v9l8 4 8-4V8M12 12v9M8 6l8 4"/></svg></span><div><small>REGALI CONSEGNATI</small><strong>${d.delivered}<em> / 8</em></strong></div><div class="sim-mini-progress"><i style="width:${d.delivered/8*100}%"></i></div></div>
  </div>
  <div class="sim-workbench">
   <article class="route-card">
    <div class="route-card-head"><div><div class="eyebrow">LA ROTTA · POLO NORD</div><h2>Un villaggio, otto tappe.</h2></div><span class="sim-live ${running?'is-live':''}"><i></i>${status}</span></div>
    ${mapSvg(d)}
    <div class="route-card-foot"><span class="route-count">${String(Math.max(d.delivered,1)).padStart(2,'0')} <i>/</i> 08</span></div>
   </article>
   <aside class="mission-console">
    <div class="console-head"><div><div class="eyebrow">RADIO · POLO NORD</div><h2>Console di bordo</h2></div><span class="console-signal"><i></i> JAVA</span></div>
    <div class="execution-modes" role="group" aria-label="Modalità di esecuzione">
     <button type="button" class="mode-card ${manual?'':'active'}" data-sim-mode="auto" aria-pressed="${!manual}" ${running?'disabled':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 4 14 8-14 8z"/></svg><span><b>Automatica</b><small>Riproduci la rotta</small></span></button>
     <button type="button" class="mode-card ${manual?'active':''}" data-sim-mode="manual" aria-pressed="${manual}" ${running?'disabled':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 7 5 5-5 5M12 17h8"/></svg><span><b>Da terminale</b><small>Scegli i comandi</small></span></button>
    </div>
    <p class="mode-intro">${manual?'Scegli una voce del menu; per una consegna, inserisci poi il numero del regalo nell’elenco.':'Avvia il tuo programma con una sequenza di prova automatica e guarda la slitta completare il percorso.'}</p>
    <div class="java-terminal">
     <div class="terminal-chrome"><span class="terminal-lights"><i></i><i></i><i></i></span><b>MAIN.JAVA</b><span class="terminal-state ${waiting?'waiting':''}"><i></i>${waiting?'INPUT RICHIESTO':busy?'IN ESECUZIONE':'TERMINALE'}</span></div>
     <div class="terminal-output jm-inline-terminal" id="simTerminal" aria-label="Terminale Java"><span id="simTranscript" aria-live="polite">${esc(waiting?jmPromptTail(terminalText):terminalText)}</span>${manual?`<form class="jm-inline-form" id="terminalForm" ${waiting?'':'hidden'}><input id="terminalInput" class="jm-inline-input" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" aria-label="Comando Java, premi Invio" ${waiting?'':'disabled'}></form>`:''}</div>
    </div>
    ${manual?'':`<div class="auto-controls"><button class="primary auto-launch" id="autosim" ${running?'disabled':''}>${busy?'Esecuzione Java…':simTimer?'Rotta in corso…':'Avvia automazione'}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></button><button class="secondary sim-step" id="step" ${busy||simFramePos>=simFrames.length?'disabled':''}>Prossimo passo</button><button class="secondary sim-pause" id="pause" ${busy||simFramePos>=simFrames.length?'disabled':''}>${simAutoPaused?'Riprendi':'Pausa'}</button><div class="auto-note"><span class="season-dot"></span> Scenario fisso · 8 regali</div></div>`}
    ${manual&&!busy?`<button class="primary manual-launch" id="manualStart">${simStarted?'Ricomincia dal terminale':'Avvia il programma nel terminale'}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></button>`:''}
    ${manual&&waiting?`<div class="waiting-hint"><span class="waiting-pulse"></span> Il programma è in attesa: digita nel terminale il numero richiesto dal menu Java.</div>`:''}
    <div class="mission-feed"><div class="eyebrow">DIARIO DI BORDO</div>${d.log.length?d.log.slice(-3).reverse().map(line=>`<div class="feed-line"><i></i>${esc(line)}</div>`).join(''):'<div class="feed-empty">Gli aggiornamenti della rotta compariranno qui.</div>'}</div>
   </aside>
  </div>
  <div class="sim-festive-frame" aria-hidden="true">
   <img class="sim-festive-art" src="assets/sim-cornice-natale.webp" alt="">
  </div>
  ${showResult?`<div class="mission-result-overlay" role="presentation"><section class="mission-result-popup ${victory?'is-victory':'is-defeat'}" role="dialog" aria-modal="true" aria-labelledby="resultTitle"><button class="result-close" id="closeResult" aria-label="Chiudi il risultato" title="Chiudi">×</button><div class="result-art"><img src="assets/${victory?'vittoria':'sconfitta'}.webp" alt="${victory?'Babbo Natale e l’elfo festeggiano':'Babbo Natale e l’elfo sono dispiaciuti'}"></div><div class="result-copy"><div class="eyebrow">ESITO · ${victory?'VITTORIA':d.outcome==='SCONFITTA'?'SCONFITTA':'MISSIONE INTERROTTA'}</div><h2 id="resultTitle">${victory?'Natale è salvo!':d.outcome==='SCONFITTA'?'La notte è finita.':'La consegna si è fermata.'}</h2><p>${victory?'Gli otto regali sono arrivati a destinazione prima che la notte finisse.':d.outcome==='SCONFITTA'?'Il tempo è scaduto e restano regali da consegnare. Riprova con una rotta più attenta.':'La sequenza è terminata prima di completare tutte le consegne.'}</p><div class="result-summary"><span>${d.delivered} / 8 regali</span><i></i><span>${d.time}</span><i></i><span>Energia ${d.energy===null?'—':d.energy+'%'}</span></div><button class="primary result-continue" id="continueResult">Continua</button></div></section></div>`:''}
 </section>`;
 app.querySelectorAll('[data-sim-mode]').forEach(button=>button.addEventListener('click',()=>{if(running||simMode===button.dataset.simMode)return;simMode=button.dataset.simMode;simFrames=[];simFramePos=0;simAutoPaused=false;events=[];simIndex=-1;simOutput='';simStarted=false;simWaiting=false;lastMapDelivered=-1;simulation()}));
 const terminalOutput=$('#simTerminal');
 if(terminalOutput)terminalOutput.scrollTop=terminalOutput.scrollHeight;
 syncSleighAnimation();
 const terminalForm=$('#terminalForm');
 if(terminalForm){const field=$('#terminalInput');field.value=draft;jmFitInput(field);field.oninput=()=>jmFitInput(field);terminalForm.addEventListener('submit',event=>{event.preventDefault();submitTerminalChoice(field.value)});if(waiting){field.focus({preventScroll:true});terminalOutput.scrollTop=terminalOutput.scrollHeight;}}
 if(terminalOutput)terminalOutput.addEventListener('click',()=>{if(simWaiting&&!String(window.getSelection?.()||''))$('#terminalInput')?.focus({preventScroll:true});});
 bind('backfinal',()=>{if(!busy){current='finale';startChapter()}});
 bind('autosim',()=>runSim(randomAutoInput(),'auto'));
 bind('manualStart',()=>runSim(null,'manual'));
 bind('step',()=>{clearInterval(simTimer);simTimer=null;simAutoPaused=true;replayChristmasStep()});
 bind('pause',()=>{if(simFramePos>=simFrames.length)return;if(simTimer){clearInterval(simTimer);simTimer=null;simAutoPaused=true;}else{simAutoPaused=false;simTimer=setInterval(replayChristmasStep,1100);}simulation()});
 const dismissResult=()=>$('.mission-result-overlay')?.remove();
 bind('closeResult',dismissResult);bind('continueResult',dismissResult);
}
function submitTerminalChoice(input){
 if(!simWaiting||!busy)return;
 const value=String(input||'').trim();
 if(!value)return; // Java validates all commands and gift numbers, including 6–8.
 simOutput=jmEcho(simOutput,value);
 simWaiting=false;
 const field=$('#terminalInput');if(field)field.value='';
 JavaEngine.sendInput(value);
 simulation();
}
function advanceSim(){if(simIndex>=events.length-1)return;do{simIndex++}while(simIndex<events.length-1&&!['INIZIO','CONSEGNA','RIPOSO','AVVISO','ESITO','STATO'].includes(events[simIndex][0]));while(simIndex+1<events.length&&['RENNA','ELENCO','REGALO'].includes(events[simIndex+1][0]))simIndex++;}
async function runSim(stdin,mode=simMode){
 if(busy||!s.completed.includes('finale'))return;
 if(!engineReady){notify('Runtime Java ExamLab non disponibile.');return}
 clearInterval(simTimer);simTimer=null;simFrames=[];simFramePos=0;simAutoPaused=false;simMode=mode;simWaiting=false;simStarted=true;busy=true;simIndex=-1;events=[];lastMapDelivered=-1;
 simOutput=mode==='manual'?'':'Automazione in preparazione…\n';
 simulation();
 try{
  const result=await JavaEngine.execute({chapter:'finale',track:TRACK,mode:'simulate',files:payloadFiles(chapter('finale')),stdin,
   onOutput:text=>{if(mode!=='manual')return;simOutput+=text;const terminal=$('#simTerminal');if(terminal){$('#simTranscript').textContent=simOutput;terminal.scrollTop=terminal.scrollHeight}},
   onEvent:event=>{events.push(event);if(mode==='manual'){simIndex=events.length-1;simulation()}},
   onWaiting:()=>{if(mode==='manual'){simWaiting=true;simulation();$('#terminalInput')?.focus()}}
  });
  events=result.events||events;
  if(mode==='auto'&&events.length&&result.ok){
   if(!Array.isArray(result.timeline))throw new Error('Aggiorna anche engine.js e ricarica la pagina.');
   simFrames=christmasFrames(result.timeline,stdin);simFramePos=0;simOutput='';simIndex=-1;
   replayChristmasStep();if(simFramePos<simFrames.length)simTimer=setInterval(replayChristmasStep,1100);
  }else if(mode==='auto'||!result.ok||!simOutput){if(mode==='manual'&&simOutput){if(!result.ok)simOutput+='\nEsecuzione Java non completata.\n';}else simOutput=result.output||simOutput;}

 }catch(error){simOutput=error.message||'Errore durante l’esecuzione Java.';simWaiting=false}
 finally{busy=false;simWaiting=false;simulation()}
}
function resetAdventure(){if(busy)return;$('#modal').close();modal('Ricominciare l’avventura?','<p>Tutti i file Java e i progressi salvati in questo browser saranno cancellati.</p><button class="primary" id="confirmReset">Elimina i progressi</button>');bind('confirmReset',()=>{$('#modal').close();s=fresh();save();events=[];simIndex=-1;setView('home')})}
bind('howto',()=>{if($('#modal').open)return;modal('Come si gioca',`<div class="jm-guide"><p class="guide-lead">Costruisci il progetto Java un capitolo alla volta: ogni missione ti guida dalla prima classe alla simulazione conclusiva.</p><div class="guide-steps"><article><span>01</span><div><b>Leggi la scena</b><p>La storia introduce il problema; traccia e obiettivi indicano cosa deve fare il codice.</p></div></article><article><span>02</span><div><b>Scrivi nel laboratorio</b><p>Completa la classe richiesta. I suggerimenti sono disponibili accanto all’editor.</p></div></article><article><span>03</span><div><b>Compila e verifica</b><p>La compilazione mostra gli errori Java. La verifica esegue i controlli funzionali sul tuo progetto.</p></div></article><article><span>04</span><div><b>Avanza nella missione</b><p>Supera gli obiettivi per sbloccare il capitolo seguente. Nel finale, la simulazione usa il tuo programma Java.</p></div></article></div><div class="guide-controls"><b>Barra e controlli</b><p>Il logo identifica Java Missions. La casa torna alla home dei giochi. Musica ed effetti si regolano dal pulsante audio.</p></div><button class="ghost guide-reset" id="reset">Azzera i progressi di Operazione Natale</button></div>`);bind('reset',resetAdventure)});
// Audio contestuale: tema spy-jazz originale nel catalogo, colonna natalizia nell’avventura.
const soundtrack=new Audio('assets/natale-la-magia-delle-stelle.mp3');soundtrack.loop=true;soundtrack.preload='none';
let volume=20,effectsVolume=22,audioMasterEnabled=false,musicEnabled=false,musicScene='hub',audioContext=null,musicMaster=null,effectsMaster=null,spyTimer=null,spyStep=0;
try{const stored=localStorage.getItem('jm-music-volume');if(stored!==null&&Number.isFinite(Number(stored)))volume=Math.max(0,Math.min(100,Number(stored)));const fx=Number(localStorage.getItem('jm-effects-volume'));if(Number.isFinite(fx)&&localStorage.getItem('jm-effects-volume')!==null)effectsVolume=Math.max(0,Math.min(100,fx))}catch{}
$('#volume').value=volume;$('#volumeValue').value=volume+'%';$('#effectsVolume').value=effectsVolume;$('#effectsVolumeValue').value=effectsVolume+'%';soundtrack.volume=volume/100;
function getAudioContext(){if(!audioContext){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return null;audioContext=new Ctx();musicMaster=audioContext.createGain();musicMaster.gain.value=volume/100*.55;musicMaster.connect(audioContext.destination);effectsMaster=audioContext.createGain();effectsMaster.gain.value=effectsVolume/100;effectsMaster.connect(audioContext.destination)}return audioContext}
function playTone(freq,duration,wave='triangle',level=.035,destination=musicMaster,detune=0){const ctx=getAudioContext();if(!ctx||!destination)return;const osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();osc.type=wave;osc.frequency.value=freq;osc.detune.value=detune;filter.type='lowpass';filter.frequency.value=wave==='sawtooth'?1450:2600;gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,level),ctx.currentTime+.025);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);osc.connect(filter);filter.connect(gain);gain.connect(destination);osc.start();osc.stop(ctx.currentTime+duration+.03)}
function stopSpyMusic(){if(spyTimer){clearInterval(spyTimer);spyTimer=null}}
function startSpyMusic(){const ctx=getAudioContext();if(!ctx)return;ctx.resume();stopSpyMusic();spyStep=0;const roots=[73.42,58.27,65.41,55],chords=[[293.66,349.23,440,523.25],[233.08,293.66,349.23,440],[261.63,311.13,392,466.16],[220,277.18,329.63,415.3]],melody=[587.33,0,698.46,659.25,0,523.25,587.33,0,783.99,0,698.46,659.25,0,523.25,493.88,0];const tick=()=>{const chord=Math.floor(spyStep/4)%4,step=spyStep%16;if(step%4===0)chords[chord].forEach((n,i)=>playTone(n,1.05,'sawtooth',i===0?.017:.009));if(step%2===0)playTone(roots[chord],.32,'triangle',.055);if(melody[step])playTone(melody[step],.23,'triangle',.018);spyStep=(spyStep+1)%16};tick();spyTimer=setInterval(tick,60000/92/2)}
async function startSelectedMusic(){musicEnabled=true;if(!audioMasterEnabled){audioUI();return}const ctx=getAudioContext();if(musicScene==='hub'){soundtrack.pause();startSpyMusic()}else{stopSpyMusic();if(ctx)await ctx.resume();soundtrack.volume=volume/100;try{await soundtrack.play()}catch{musicEnabled=false;notify('Impossibile avviare la musica in questo browser.')}}audioUI()}
function stopMusic(){musicEnabled=false;stopSpyMusic();soundtrack.pause();audioUI()}
function syncMusicScene(view){const next=view==='hub'?'hub':'mission',changed=next!==musicScene;musicScene=next;$('#audioTrack').textContent=next==='hub'?'Tema spy-jazz originale · Catalogo':'Notte di stelle · Operazione Natale';if(changed&&musicEnabled)startSelectedMusic();audioUI()}
function audioUI(){const on=musicEnabled;$('#music').classList.toggle('playing',on&&audioMasterEnabled);const master=$('#audioMaster');master.setAttribute('aria-pressed',String(audioMasterEnabled));master.setAttribute('aria-label',audioMasterEnabled?'Disattiva audio generale':'Attiva audio generale');master.querySelector('.speaker-wave').style.display=audioMasterEnabled?'block':'none';master.querySelector('.speaker-muted').style.display=audioMasterEnabled?'none':'block';$('#audioStatus').textContent=audioMasterEnabled?'Audio attivo':'Audio disattivato'}
function playSfx(kind='tap'){if(!audioMasterEnabled)return;const ctx=getAudioContext();if(!ctx)return;ctx.resume();if(kind==='success'){playTone(659.25,.13,'sine',.065,effectsMaster);setTimeout(()=>playTone(830.61,.2,'sine',.065,effectsMaster),100)}else if(kind==='error'){playTone(293.66,.2,'triangle',.06,effectsMaster);setTimeout(()=>playTone(220,.25,'triangle',.055,effectsMaster),110)}else playTone(740,.055,'sine',.028,effectsMaster)}
function showAudio(on){$('#audioPanel').hidden=!on;$('#music').setAttribute('aria-expanded',String(on))}
bind('music',()=>showAudio($('#audioPanel').hidden));bind('audioClose',()=>showAudio(false));bind('audioMaster',()=>{audioMasterEnabled=!audioMasterEnabled;if(!audioMasterEnabled){musicEnabled=false;stopSpyMusic();soundtrack.pause()}else startSelectedMusic();audioUI()});
$('#volume').oninput=e=>{volume=Number(e.target.value);soundtrack.volume=volume/100;if(musicMaster)musicMaster.gain.value=volume/100*.55;$('#volumeValue').value=volume+'%';try{localStorage.setItem('jm-music-volume',String(volume))}catch{}};
$('#effectsVolume').oninput=e=>{effectsVolume=Number(e.target.value);if(effectsMaster)effectsMaster.gain.value=effectsVolume/100;$('#effectsVolumeValue').value=effectsVolume+'%';try{localStorage.setItem('jm-effects-volume',String(effectsVolume))}catch{}};
soundtrack.addEventListener('play',audioUI);soundtrack.addEventListener('pause',()=>{if(musicScene==='mission')audioUI()});document.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled),a.jm-control'))playSfx()});document.addEventListener('pointerdown',e=>{if(!$('#audioPanel').hidden&&!e.target.closest('#audioPanel,#music'))showAudio(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape')showAudio(false)});
JavaEngine.health().then(h=>{engineReady=h.ready;$('#engine').classList.toggle('ready',h.ready);$('#engine').innerHTML=`<i></i> ${esc(h.ready?h.engine:'Motore Java ExamLab non collegato')}`});render();
