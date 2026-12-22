// Finale del Labirinto di ghiaccio: stessa struttura dei finali delle missioni 1, 2 e 4. Mostra soltanto ciò che comunica il programma Java.
const ICE_WALK=1500,ICE_POINT=1800;
const ICE_ART='assets/finale/',ICE_ART_V='?v=5',ICE_LIGHT=30;
const ICE_ICONS={
 portal:'<path d="M-17 13V-6L0-21 17-6V13M-10 13V-4L0-13 10-4V13"/>',
 ingress:'<path d="M-20 12h40M-15 12V-9L0-18 15-9V12M0-9v21"/>',
 crystal:'<path d="M0-23 13-9 10 12 0 23-10 12-13-9ZM0-23V23M-13-9 0-3 13-9"/>',
 altar:'<path d="M-22 15h44M-16 15v-9h32v9M-12 6 0-19 12 6M-12-10h24"/>',
 bridge:'<path d="M-24 13h18l7-9 5 9h18M-24 3h18l7-9 5 9h18M-18 3v10M18 3v10"/>',
 temple:'<path d="M-24 14h48M-19 14V-6L0-23 19-6V14M-8 14V0L0-9 8 0V14"/>',
 lamp:'<path d="M-7-16a7 6 0 0 1 14 0M-10-14h20l3 6h-26ZM-11-8l-2 22h26l-2-22M-14 14h28v5h-28ZM0-3c5 6 4 12 0 12s-5-6 0-12Z"/>'
};
const ICE_ROOMS=[
 {id:'Portale',short:'Portale',art:'portale',icon:'portal',x:55,y:85,say:['kai','Eccoci davanti al portale.']},
 {id:'Ingresso',short:'Ingresso',art:'ingresso',icon:'ingress',x:180,y:85,say:['nix','Tre corridoi. Scegli bene, Kai.']},
 {id:'Galleria Ovest',short:'Ovest',art:'galleria-ovest',icon:'crystal',x:310,y:28,say:['kai','Questa galleria porta verso l’altare.']},
 {id:'Galleria Est',short:'Est',art:'galleria-est',icon:'crystal',x:310,y:85,say:['kai','Da qui si raggiunge il ponte.']},
 {id:'Vicolo Cieco',short:'Vicolo',art:'vicolo',icon:'crystal',x:310,y:142,say:['nix','Un vicolo cieco! Si può solo tornare indietro.']},
 {id:'Altare',short:'Altare',art:'altare',icon:'altar',x:440,y:28,say:['nix','L’altare. Qui i cristalli possono essere purificati.']},
 {id:'Ponte Spezzato',short:'Ponte',art:'ponte',icon:'bridge',x:440,y:85,say:['kai','Il ponte è spezzato: serve ricostruire il sentiero.']},
 {id:'Tempio',short:'Tempio',art:'tempio',icon:'temple',x:570,y:57,say:['nix','Il Cuore della Memoria è qui.']}
];
const ICE_LINKS=[[0,1],[1,2],[1,3],[1,4],[2,5],[3,6],[5,7],[6,7]];
// Stanze vicine nell'ordine del menu indicato nella traccia.
const ICE_NEAR=[[1],[2,3,4,0],[5,1],[6,1],[1],[2,7],[3,7],[5,6]];
const ICE_NAMES={kai:'Kai',nix:'Nix',voce:'Labirinto'};
const ICE_TABS=[['mappa','Mappa'],['pila','Pila'],['coda','Coda'],['lista','Lista'],['zaino','Zaino']];
const iceRoom=index=>`${ICE_ART}stanza-${ICE_ROOMS[index].art}.webp${ICE_ART_V}`;
const iceIcon=name=>`<svg viewBox="-27 -27 54 54" aria-hidden="true">${ICE_ICONS[name]}</svg>`;
const iceSplit=(value,separator)=>String(value||'').split(separator).map(x=>x.trim()).filter(Boolean);
const iceIndex=value=>{const n=Number(value);return ICE_ROOMS[n]?n:0};

function freshSimData(){return{current:0,visited:new Set([0]),inventory:[],pile:'',queue:'',path:'',heart:false,portal:false,light:ICE_LIGHT,alarm:false,outcome:null,focus:'mappa',log:[],line:['nix','Il portale si è chiuso. Aspetto il tuo programma, Kai.']}}
function simData(){if(!sim.data)sim.data=freshSimData();return sim.data}
const iceWon=d=>d.outcome==='VITTORIA'&&d.heart&&d.portal&&d.current===0;
const iceLost=d=>d.outcome==='SCONFITTA';
const iceClean=d=>d.inventory.filter(f=>f.purificato).length;
function applySimEvent([key,...args]){
 const d=simData(),log=text=>d.log.push(text),say=(who,text)=>{d.line=[who,text]};
 if(!['STATO','INVENTARIO','FRAMMENTO','LANTERNA','STANZA'].includes(key))d.alarm=false;
 if(key==='INIZIO'){d.current=iceIndex(args[0]);d.visited.add(d.current);log('Il portale si è chiuso alle vostre spalle.');say('nix','Il portale si è chiuso. Troviamo i quattro frammenti prima che la lanterna si spenga!')}
 if(key==='INVENTARIO')d.inventory=[];
 if(key==='FRAMMENTO'){const item={id:args[0],purificato:args[1]==='true'},old=d.inventory.find(f=>f.id===item.id);if(old)old.purificato=item.purificato;else d.inventory.push(item)}
 if(key==='STATO'){d.current=iceIndex(args[0]);d.pile=args[1]||'';d.queue=args[2]||'';d.path=args[3]||'';d.heart=args[4]==='true';d.portal=args[5]==='true'}
 if(key==='MOSSA'||key==='INDIETRO'){
  const back=key==='INDIETRO',from=iceIndex(args[0]);d.current=iceIndex(args[1]);
  // Kai cammina a ogni spostamento; nelle partite a mano indica le stanze nuove che annuncia lui, poi torna a pensare.
  d.walkEnd=Date.now()+ICE_WALK;d.pointEnd=!d.visited.has(d.current)&&ICE_ROOMS[d.current].say[0]==='kai'&&sim.mode==='manual'?d.walkEnd+ICE_POINT:0;
  d.visited.add(d.current);d.focus=back?'pila':'mappa';
  log(`${back?'Ritorno':'Movimento'}: ${ICE_ROOMS[from].id} → ${ICE_ROOMS[d.current].id}`);
  if(d.heart)say('kai',d.current===0?'Il portale è aperto. Siamo salvi!':'Il Cuore è attivo: corriamo al portale!');
  else if(back)say('kai',`Torniamo sui nostri passi: ${ICE_ROOMS[d.current].id}.`);
  else say(...ICE_ROOMS[d.current].say);
 }
 if(key==='RACCOLTA'){d.focus='zaino';log('Frammento recuperato: '+args[0]);say('nix',`Un frammento! ${args[1]||args[0]}.`)}
 if(key==='DEPOSITO'){d.focus='coda';log('Deposito all’altare: '+(args[0]||'vuoto'));say('kai','I frammenti sono in coda sull’altare.')}
 if(key==='PURIFICATO'){d.focus='coda';log('Purificato: '+args[0]);say('nix',`${args[0]}: il ricordo è di nuovo limpido.`);const item=d.inventory.find(f=>f.id===args[0]);if(item)item.purificato=true}
 if(key==='PERCORSO'){d.path=args[0]||'';d.focus='lista';log('Sentiero ricostruito: '+d.path);say('kai','Il sentiero è di nuovo intero!')}
 if(key==='CUORE'){d.heart=args[0]==='true';d.portal=args[1]==='true';log(d.heart?'Il Cuore della Memoria è attivo.':'Il Cuore è ancora incompleto.');if(d.heart){d.walkEnd=0;d.pointEnd=Date.now()+ICE_POINT;say('voce','Il Cuore batte ancora. Il portale vi aspetta.')}}
 if(key==='AVVISO'){d.alarm=true;log('Avviso: '+args[0]);say('nix',args[0]||'Così non si può.')}
 if(key==='LANTERNA'){
  const left=Number(args[0]);if(Number.isFinite(left))d.light=Math.max(0,left);
  if(!d.heart&&[10,5].includes(d.light)){d.alarm=true;say('nix',`La lanterna si sta spegnendo: restano ${d.light} passi!`)}
 }
 if(key==='ESITO'){
  d.outcome=args[0];log('Esito: '+args[0]);d.alarm=false;
  if(iceWon(d))say('kai','Siamo fuori! La memoria del labirinto è salva.');
  if(iceLost(d))say('voce','La luce si è spenta. Il labirinto si richiude…');
 }
}
function labirintoSvg(d){
 const links=ICE_LINKS.map(([a,b])=>{const p=ICE_ROOMS[a],q=ICE_ROOMS[b];return `<path class="${a===3&&b===6&&!d.path?'broken':d.visited.has(a)&&d.visited.has(b)?'seen':''}" d="M${p.x} ${p.y}L${q.x} ${q.y}"/>`}).join('');
 const nodes=ICE_ROOMS.map((room,i)=>`<g data-room="${i}" class="ice-node ${d.visited.has(i)?'visited ':''}${d.current===i?'current ':''}${i===7&&d.heart||i===0&&d.portal?'bright':''}"><title>${esc(room.id)}</title><rect x="${room.x-46}" y="${room.y-17}" width="92" height="34" rx="11"/><text x="${room.x}" y="${room.y+5}" text-anchor="middle">${esc(room.short)}</text></g>`).join('');
 return `<svg class="ice-graph" viewBox="0 0 625 170" role="img" aria-label="Mappa del labirinto. Kai e Nix sono in: ${esc(ICE_ROOMS[d.current].id)}">${links}${nodes}</svg>`;
}
function iceCells(kind,value){
 const list=iceSplit(value,kind==='lista'?' -> ':' | ');
 const empty={pila:'La Pila è vuota: siete al punto di partenza.',coda:'La Coda dell’altare è vuota.',lista:'La Lista comparirà quando ricostruirai il sentiero.'}[kind];
 if(!list.length)return `<p class="of-empty">${empty}</p>`;
 const label=i=>i===0?(kind==='pila'?'CIMA':'TESTA'):kind==='coda'&&i===list.length-1?'CODA':i+1;
 return `<div class="ice-cells ${kind} ${list.length>10?'many':''}">${list.map((name,i)=>`<div class="${i?'':'first'}"><small>${label(i)}</small><b>${esc(name)}</b></div>`).join(kind==='lista'?'<i>→</i>':'')}${kind==='lista'?'<i>→ null</i>':''}</div>`;
}
function icePanel(d){
 const tab=sim.tab||d.focus;
 if(tab==='mappa')return labirintoSvg(d);
 if(tab==='zaino')return d.inventory.length?`<div class="ice-cells zaino">${d.inventory.map(f=>`<div class="${f.purificato?'clean':''}">${iceIcon('crystal')}<b>${esc(f.id)}</b><small>${f.purificato?'Purificato':'Da purificare'}</small></div>`).join('')}</div>`:'<p class="of-empty">Nessun frammento raccolto.</p>';
 return iceCells(tab,d[{pila:'pile',coda:'queue',lista:'path'}[tab]]);
}
// Una struttura troppo lunga per il riquadro mostra i primi elementi e quanti altri ne restano.
function iceFit(panel){
 const box=panel.querySelector('.ice-cells.pila,.ice-cells.coda'),size=panel.clientWidth+'x'+panel.clientHeight;
 if(!box||box.dataset.size===size)return;
 box.dataset.size=size;box.querySelector('.more')?.remove();
 const items=[...box.children];items.forEach(item=>{item.hidden=false});
 if(panel.scrollHeight<=panel.clientHeight)return;
 const more=box.appendChild(document.createElement('div'));more.className='more';
 for(let i=items.length-1;i>0&&panel.scrollHeight>panel.clientHeight;i--){items[i].hidden=true;more.textContent=`+ ${items.length-i} ${box.classList.contains('pila')?'più sotto':'in attesa'}`}
}
window.addEventListener('resize',()=>{const panel=$('#icePanel');if(panel)iceFit(panel)});
function iceStats(d){
 return [['FRAMMENTI',d.inventory.length,'/ 4','crystal'],['PURIFICATI',iceClean(d),'/ 4','altar'],['LANTERNA',d.light,'/ '+ICE_LIGHT,'lamp'],['PORTALE',d.portal?'Aperto':'Chiuso','','portal']].map(([label,v,max,icon])=>`<div class="of-stat ${label==='LANTERNA'&&d.light<=10?d.light<=5?'low':'warn':''}">${iceIcon(icon)}<div><span>${label}</span><strong class="${max?'':'word'}">${esc(v)}${max?` <small>${max}</small>`:''}</strong></div></div>`).join('');
}
function iceStatus(d){
 if(sim.busy){
  if(!sim.compiled)return 'Compilazione Java…';
  if(sim.mode==='auto')return sim.paused?'In pausa':'Partita automatica';
  return sim.waiting?'Java attende input':'Java in esecuzione';
 }
 return sim.status||(iceWon(d)?'Missione compiuta':iceLost(d)?'Missione fallita':d.outcome==='ABBANDONO'?'Avventura interrotta':d.outcome?'Terminato senza vittoria':'In attesa');
}
function icePrompt(){
 const manual=sim.mode==='manual';
 if(sim.busy)return manual?(sim.waiting?'Scrivi nel terminale il valore richiesto dal programma e premi Invio.':'Attendi il menu del programma Java.'):'Il tuo Main riceve i comandi uno alla volta, come se li scrivessi tu.';
 return manual?'Avvia il programma, scegli una voce del menu e inserisci il numero della stanza quando richiesto.':'Avvia il tuo programma con un percorso automatico, ogni volta diverso: può vincere o perdere.';
}
function iceResult(d){
 if(sim.busy||sim.closedResult||!(iceWon(d)||iceLost(d)))return '';
 const won=iceWon(d);
 return `<div class="mission-result-overlay" role="presentation"><section class="mission-result-popup ${won?'is-victory':'is-defeat'}" role="dialog" aria-modal="true" aria-labelledby="resultTitle"><button class="result-close" id="closeResult" aria-label="Chiudi il risultato" title="Chiudi">×</button><div class="result-art"><img src="${ICE_ART}${won?'vittoria':'sconfitta'}.webp${ICE_ART_V}" alt="${won?'Kai e Nix esultano':'Kai e Nix al freddo, con la lanterna spenta'}"></div><div class="result-copy"><div class="eyebrow">ESITO · ${won?'VITTORIA':'SCONFITTA'}</div><h2 id="resultTitle">${won?'Il Cuore è salvo!':'La lanterna si è spenta…'}</h2><p>${won?'I ricordi sono tornati al loro posto, il portale si è riaperto e Kai e Nix sono di nuovo all’aperto, sotto l’aurora.':'Il labirinto si è richiuso prima che Kai e Nix raggiungessero il portale. Il tuo codice è al sicuro: riprova con un percorso più breve.'}</p><div class="result-summary"><span>${d.inventory.length} / 4 frammenti</span><i></i><span>${iceClean(d)} / 4 purificati</span><i></i><span>${d.light} / ${ICE_LIGHT} passi di luce</span></div><button class="primary result-continue" id="continueResult">${won?'Continua':'Riprova'}</button></div></section></div>`;
}
function simulation(){
 if(!sim.chosen&&!sim.started)sim.mode='auto';sim.chosen=true;
 const img=(who,mood,file,alt)=>`<img class="ice-${who} ${mood}" src="${ICE_ART}${file}.webp${ICE_ART_V}" alt="${alt}">`;
 // Quattro pose affiancate in una sola immagine: il CSS le mostra una alla volta.
 const steps=who=>`<div class="ice-steps ${who}"><i style="background-image:url('${ICE_ART}${who}-passi.webp${ICE_ART_V}')"></i></div>`;
 app.innerHTML=`<section class="of-game"><header class="of-heading"><div><div class="of-eyebrow">CAPITOLO FINALE · IL CODICE IN AZIONE</div><h1>Il Cuore della Memoria<span>.</span></h1><p>Recupera i frammenti, attiva il Cuore ed esci dal portale prima che la lanterna si spenga.</p></div><div class="of-stats" id="iceStats"></div><button class="secondary of-back" id="backfinal">← Progetto Java</button></header>
 <div class="of-grid"><section class="of-panel of-stage" id="iceStage"><div class="of-bg" id="iceBg"></div><div class="of-light"></div><div class="of-room-tag"><i></i><span id="iceRoomName"></span><small id="iceRoomState"></small></div><div class="of-actors"><span class="of-shadow"></span>${img('nix','calm','nix','Nix')}${img('nix','worry','nix-allarme','')}${steps('nix')}${img('kai','calm','kai','Kai')}${img('kai','worry','kai-pensa','')}${steps('kai')}</div><div class="of-spark" aria-hidden="true"></div><div class="of-speech" id="iceTalk" role="status"></div></section>
 <aside class="of-panel of-trees"><div class="of-trees-head"><div class="of-title">STRUTTURE</div><div class="of-tabs" role="group" aria-label="Struttura da mostrare">${ICE_TABS.map(([id,label])=>`<button type="button" data-tab="${id}" aria-pressed="false">${label}</button>`).join('')}</div></div><div class="of-tree" id="icePanel"></div></aside>
 <section class="of-panel of-modules"><div class="of-title">LE OTTO STANZE DEL LABIRINTO <small id="iceCount"></small></div><div class="of-slots" id="iceSlots"></div></section>
 <section class="of-panel of-console"><div class="of-console-head"><div><div class="of-title">DIARIO · MONTI DEL NORD</div><h2>Console di missione</h2></div><span class="of-java-status" id="iceStatus"></span></div><div class="of-modes" role="group" aria-label="Modalità di esecuzione"><button type="button" class="of-mode" id="iceAuto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg><span><b>Automatica</b><small>Riproduci la missione</small></span></button><button type="button" class="of-mode" id="iceManual"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6l6 6-6 6M12 18h8"/></svg><span><b>Da terminale</b><small>Scegli i comandi</small></span></button></div><p class="of-prompt" id="icePrompt"></p><div class="of-terminal-shell"><div class="of-terminal-bar"><span class="of-dots"><i></i><i></i><i></i></span><b>MAIN.JAVA</b><span class="of-terminal-state" id="iceTerminalState"></span></div><div class="of-terminal" id="simTerminal" aria-label="Terminale Java"><span id="iceTranscript" aria-live="polite"></span><form id="simInputForm" hidden><input id="simInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Comando Java, premi Invio"></form></div></div><div class="of-runbar"><button class="primary" id="iceStart"></button><button class="secondary" id="iceStep">Prossimo passo</button><button class="secondary" id="icePause">Pausa</button></div><div class="of-log"><span class="of-title">DIARIO DI BORDO</span><p id="iceDiary"></p></div></section></div><div id="iceResult"></div></section>`;
 const field=$('#simInput'),fit=()=>{field.style.width=Math.max(1,field.value.length+1)+'ch'};
 bind('backfinal',()=>{cancelSimulation();sim=freshSim();current='cuore';startChapter()});
 const mode=next=>{if(sim.busy)return;sim.mode=next;updateSimulation()};
 bind('iceAuto',()=>mode('auto'));bind('iceManual',()=>mode('manual'));
 bind('iceStart',()=>sim.busy?stopSim():runIce(sim.mode==='auto'));
 bind('iceStep',()=>{sim.paused=true;iceSend();updateSimulation()});
 bind('icePause',()=>{sim.paused=!sim.paused;iceSchedule();updateSimulation()});
 app.querySelectorAll('[data-tab]').forEach(button=>button.onclick=()=>{sim.tab=button.dataset.tab;updateSimulation()});
 field.oninput=fit;
 $('#simTerminal').onclick=()=>{if(sim.waiting&&!String(getSelection()||''))field.focus({preventScroll:true})};
 $('#simInputForm').onsubmit=event=>{event.preventDefault();const value=field.value.trim();if(!sim.waiting||!sim.busy||!value)return;field.value='';fit();sim.waiting=false;iceInput(value)};
 updateSimulation();
}
// Il cursore resta accanto alla domanda del programma, come in un vero terminale.
const iceTail=text=>{const value=String(text).replace(/\s+$/,'');return value?value+(/[:?>]$/.test(value)?' ':'\n› '):'› '};
function iceInput(value){sim.output=iceTail(sim.output)+value+'\n';JavaEngine.sendInput(value);updateSimulation()}
let icePoseTimer=0;
// Sceglie la posa di Kai: cammina, indica per un attimo oppure riflette con la mano sul mento.
function icePose(d){
 const now=Date.now(),free=!iceLost(d)&&!d.alarm,walk=free&&!iceWon(d)&&now<(d.walkEnd||0)&&!matchMedia('(prefers-reduced-motion:reduce)').matches,point=iceWon(d)||free&&!walk&&now<(d.pointEnd||0);
 if(walk&&d.walkEnd!==d.walkShown){d.walkShown=d.walkEnd;$('#iceStage').classList.remove('walking');void $('#iceStage').offsetWidth}
 $('#iceStage').classList.toggle('walking',walk);$('#iceStage').classList.toggle('pointing',point);clearTimeout(icePoseTimer);
 const next=[d.walkEnd,d.pointEnd].filter(end=>end>now);
 if(next.length)icePoseTimer=setTimeout(()=>{if(view==='simulation'&&$('#iceStage')&&sim.data===d)icePose(d)},Math.min(...next)-now+20);
}
function iceScene(d){
 icePose(d);
 const stage=$('#iceStage'),lit=!iceLost(d),room=ICE_ROOMS[d.current];
 if(stage.dataset.room!==String(d.current)){
  stage.dataset.room=d.current;$('#iceBg').style.backgroundImage=`url('${iceRoom(d.current)}')`;
  // La stanza si vede prima buia e poi illuminata dalla lanterna.
  stage.classList.remove('lit','arrive');void stage.offsetWidth;stage.classList.add('arrive');
 }
 if(lit&&!stage.classList.contains('lit')){void stage.offsetWidth;stage.classList.add('lit')}
 if(!lit)stage.classList.remove('lit');
 stage.style.setProperty('--luce',(.5+.45*Math.min(1,d.light/18)).toFixed(2));
 stage.classList.toggle('denied',d.alarm);stage.classList.toggle('worried',!lit||d.alarm||!sim.started||!d.heart&&d.light<=10);stage.classList.toggle('won',iceWon(d));
 $('.of-game').classList.toggle('lost',iceLost(d));
 $('#iceRoomName').textContent=room.id;$('#iceRoomState').textContent=!lit?'al buio':d.heart?'Cuore attivo':`${d.light} passi di luce`;
}
function updateSimulation(){
 if(view!=='simulation'||!$('#iceStage'))return;
 const d=simData(),set=(id,html)=>{const el=$('#'+id);if(el&&el._html!==html){el._html=html;el.innerHTML=html}};
 set('iceStats',iceStats(d));set('iceStatus',esc(iceStatus(d)));iceScene(d);
 const [who,text]=d.line,talk=$('#iceTalk');talk.dataset.who=who;set('iceTalk',`<b>${ICE_NAMES[who]}</b><p>${esc(text)}</p>`);
 app.querySelectorAll('[data-tab]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tab===(sim.tab||d.focus))));
 set('icePanel',icePanel(d));iceFit($('#icePanel'));set('iceCount',`${d.visited.size} / 8 visitate`);
 set('iceSlots',ICE_ROOMS.map((room,i)=>{const on=d.visited.has(i),found=d.inventory.find(f=>f.id===room.id);return `<div class="of-slot ${on?'on':''} ${d.current===i?'here':''} ${found?found.purificato?'clean':'found':''}" title="${esc(room.id)}"><img src="${iceRoom(i)}" alt=""><i>${iceIcon(room.icon)}</i><b>${esc(room.short)}</b><small>${found?found.purificato?'purificato':'raccolto':d.current===i?'siete qui':on?'visitata':'da scoprire'}</small></div>`}).join(''));
 set('iceDiary',esc(d.log.at(-1)||'Gli aggiornamenti della missione compariranno qui.'));set('icePrompt',icePrompt());
 const manual=sim.mode==='manual',terminal=$('#simTerminal'),output=sim.waiting?iceTail(sim.output):sim.output||(manual?'Il programma Java mostrerà qui il suo menu.':'Pronto per il percorso automatico.');
 $('#simInputForm').hidden=!sim.waiting;
 if($('#iceTranscript').textContent!==output){$('#iceTranscript').textContent=output;terminal.scrollTop=terminal.scrollHeight}
 $('#iceTerminalState').className='of-terminal-state'+(sim.waiting?' waiting':'');
 set('iceTerminalState',`<i></i>${sim.waiting?'INPUT RICHIESTO':sim.busy?'IN ESECUZIONE':'TERMINALE'}`);
 for(const [id,on] of [['iceAuto',!manual],['iceManual',manual]]){$('#'+id).setAttribute('aria-pressed',String(on));$('#'+id).disabled=sim.busy}
 set('iceStart',sim.busy?'Interrompi esecuzione':manual?'Avvia il programma nel terminale →':'Avvia automazione →');
 $('#iceStep').hidden=$('#icePause').hidden=manual;$('#iceStep').disabled=$('#icePause').disabled=!(sim.busy&&sim.compiled&&sim.commands);$('#icePause').textContent=sim.paused?'Riprendi':'Pausa';
 set('iceResult',iceResult(d));
 const dismiss=()=>{sim.closedResult=true;updateSimulation()};
 if($('#closeResult')){bind('closeResult',dismiss);bind('continueResult',iceLost(d)?()=>{const mode=sim.mode;sim=Object.assign(freshSim(),{mode,chosen:true});simulation()}:dismiss)}
}
let simulationEpoch=0;
function cancelSimulation(){simulationEpoch++;clearTimeout(sim.timer);if(sim.busy)JavaEngine.stop?.()}
function stopSim(){cancelSimulation();Object.assign(sim,{busy:false,waiting:false,paused:false,commands:null,status:'Interrotto'});sim.output=sim.output.replace(/\n*$/,'\n')+'Esecuzione interrotta.\n';updateSimulation()}
// Percorso automatico: ordine dei frammenti e giri a vuoto sono casuali; circa una volta su tre la luce non basta.
function iceRoute(){
 const pick=list=>list[Math.floor(Math.random()*list.length)],lose=Math.random()<.34;
 for(;;){
  const commands=[],stack=[],seen=new Set([0]);let at=0,steps=0,built=false;
  const go=to=>{
   const back=stack.length>1?stack.at(-2):0;
   if(stack.length&&back===to&&Math.random()<.6){stack.pop();commands.push(['2'])}
   else{commands.push(['1',String(ICE_NEAR[at].indexOf(to)+1)]);stack.push(to)}
   at=to;steps++;seen.add(at);
   if(at===6&&!built&&(seen.has(2)||seen.has(3))){built=true;commands.push(['6'])}
  };
  const reach=to=>{
   const from=new Map([[at,null]]),queue=[at];
   while(queue.length){const x=queue.shift();for(const y of ICE_NEAR[x])if(!from.has(y)){from.set(y,x);queue.push(y)}}
   const path=[];for(let x=to;x!==at;x=from.get(x))path.unshift(x);path.forEach(go);
  };
  const wander=n=>{for(let i=0;i<n;i++)go(pick(ICE_NEAR[at]))};
  const targets=[2,3,4,6].sort(()=>Math.random()-.5),stop=Math.floor(Math.random()*4),extra=lose?6+Math.floor(Math.random()*14):Math.floor(Math.random()*6);
  targets.forEach((room,i)=>{if(!seen.has(room))reach(room);if(i===stop)wander(extra)});
  if(!built)reach(6);
  if(Math.random()<.3){reach(7);commands.push(['7'])}
  reach(5);commands.push(['4'],['5'],['5'],['5'],['5']);reach(7);commands.push(['7']);reach(0);
  if(steps>ICE_LIGHT===lose&&steps<=ICE_LIGHT+16)return commands;
 }
}
// In automatico i comandi arrivano al programma quando li chiede, uno alla volta.
function iceSchedule(){
 clearTimeout(sim.timer);if(!sim.busy||!sim.ready)return;
 const inside=sim.commands?.inside;if(sim.paused&&!inside)return;
 const run=sim;sim.timer=setTimeout(()=>{if(sim===run)iceSend()},inside?300:Math.max(1300,(sim.data?.walkEnd||0)-Date.now()+500));
}
function iceSend(){
 if(!sim.busy||!sim.ready||!sim.commands)return;
 clearTimeout(sim.timer);
 const {list}=sim.commands,command=list[0];
 if(!command){sim.status='Terminato senza vittoria';JavaEngine.stop();return}
 const value=command.shift();sim.commands.inside=command.length>0;if(!command.length)list.shift();
 sim.ready=false;iceInput(value);
}
async function runIce(auto){
 if(sim.busy)return;if(!engineReady){notify('Runtime Java ExamLab non disponibile.');return}
 const epoch=++simulationEpoch,tab=sim.tab;sim=Object.assign(freshSim(),{mode:auto?'auto':'manual',chosen:true,started:true,busy:true,tab,commands:auto?{list:iceRoute(),inside:false}:null});updateSimulation();
 const run=sim,valid=()=>epoch===simulationEpoch&&view==='simulation';
 try{
  const result=await JavaEngine.execute({chapter:'cuore',track:'all',mode:'run',stdin:null,files:payloadFiles(chapter('cuore')),mainFile:'Main.java',
   onOutput:text=>{if(valid()){run.compiled=true;run.output+=text;updateSimulation()}},
   onEvent:event=>{if(valid()){run.compiled=true;applySimEvent(event);updateSimulation()}},
   onWaiting:()=>{if(!valid())return;if(auto){run.ready=true;iceSchedule()}else{run.waiting=true;updateSimulation();$('#simInput')?.focus({preventScroll:true})}}});
  if(!valid())return;
  if(!result.compiled){run.output=result.output;run.status='Errore Java'}
  else if(!result.ok&&!run.status){run.output+='\n'+(simData().outcome?'':'Il programma si è interrotto con un errore.\n');run.status='Errore Java'}
  // Prima si vede l'ultima scena, poi il risultato.
  else if(simData().outcome)await new Promise(resolve=>setTimeout(resolve,900));
 }catch(error){if(valid()){run.output+='\nErrore: '+error.message+'\n';run.status='Errore del motore Java'}}
 finally{if(valid()){Object.assign(run,{busy:false,waiting:false,ready:false,paused:false,commands:null});updateSimulation();const d=simData();if(iceWon(d))playSfx('success');else if(iceLost(d))playSfx('error')}}
}
// Solo in locale: ?completa&vittoria e ?completa&sconfitta aprono il risultato con dati di esempio.
function icePreview(won){
 const rooms=['Galleria Ovest','Galleria Est','Ponte Spezzato','Vicolo Cieco'];
 current='cuore';sim=Object.assign(freshSim(),{started:true,chosen:true,mode:'auto',output:'Anteprima del finale con dati di esempio.'});
 applySimEvent(['INIZIO','0']);[1,4,2,5,7,6,3].forEach((to,i,all)=>applySimEvent(['MOSSA',String(all[i-1]||0),String(to)]));
 applySimEvent(['STATO',won?'0':'3',won?'':'Galleria Est | Ingresso','','Ingresso -> Galleria Est -> Ponte Spezzato -> Tempio',String(won),String(won)]);
 rooms.forEach(id=>applySimEvent(['FRAMMENTO',id,String(won)]));applySimEvent(['LANTERNA',won?'8':'0']);applySimEvent(['ESITO',won?'VITTORIA':'SCONFITTA']);
 view='simulation';render();
}
