'use strict';
/* Finale di Protocollo Orion: la stazione mostra soltanto gli eventi inviati dal programma Java dello studente.
   Usa le funzioni comuni di app.js ($, esc, bind, notify, sim, freshSim, payloadFiles…). */
const ORION_MODULES={
 40:{art:'nucleo',name:'Nucleo centrale',short:'Nucleo',icon:'<circle r="7"/><path d="M0-17v6M0 11v6M-17 0h6M11 0h6M-12-12l4 4M8 8l4 4M12-12l-4 4M-8 8l-4 4"/>'},
 60:{art:'energia',name:'Energia',short:'Energia',icon:'<path d="M4-17-9 3H0l-4 14L9-3H0z"/>'},
 20:{art:'comunicazioni',name:'Comunicazioni',short:'Comunicazioni',icon:'<path d="M-14-6a16 16 0 0 1 28 0M-8-1a9 9 0 0 1 16 0M0 4v13M-7 17H7"/><circle cy="3" r="2"/>'},
 50:{art:'laboratorio',name:'Laboratorio',short:'Laboratorio',icon:'<path d="M-6-16H6M-4-16v11l-10 18a3 3 0 0 0 3 4h22a3 3 0 0 0 3-4L4-5v-11M-9 6H9"/>'},
 10:{art:'attracco',name:'Attracco',short:'Attracco',icon:'<circle r="15"/><circle r="7"/><path d="M0-15v8M0 7v8M-15 0h8M7 0h8"/>'},
 70:{art:'trasmissione',name:'Trasmissione',short:'Trasmissione',icon:'<path d="M0-6-8 17M0-6 8 17M-5 8H5M-9-14a12 12 0 0 0 0 14M9-14a12 12 0 0 1 0 14"/><circle cy="-7" r="2.5"/>'},
 30:{art:'archivio',name:'Archivio',short:'Archivio',icon:'<ellipse cy="-11" rx="13" ry="5"/><path d="M-13-11V11c0 3 6 5 13 5s13-2 13-5v-22M-13 0c0 3 6 5 13 5s13-2 13-5"/>'}
};
const ORION_LINES={
 60:['pip','Energia ripristinata! Le batterie si stanno ricaricando.'],
 20:['pip','Comunicazioni online. Sento di nuovo il rumore delle stelle.'],
 50:['mira','Il Laboratorio è acceso. Gli esperimenti sono salvi.'],
 10:['mira','Attracco operativo: la nostra navetta è al sicuro.'],
 70:['pip','Antenna di trasmissione pronta. Manca solo il messaggio.'],
 30:['aura','Archivio riaperto. Ora ricordo.']
};
const ORION_NAMES={mira:'Mira',pip:'PIP',aura:'AURA'};
const ORION_ORDER=['40','60','20','50','10','70','30'];
const ORION_ART='assets/finale/',ORION_ART_V='?v=3';
const orionRoom=id=>`${ORION_ART}stanza-${ORION_MODULES[id].art}.webp${ORION_ART_V}`;
const orionName=id=>ORION_MODULES[id]?.name||'Modulo '+id;
let simulationEpoch=0;
function cancelSimulation(){simulationEpoch++;if(sim.busy)JavaEngine.stop?.()}
function resetSimulation(){cancelSimulation();sim=freshSim();if(view==='simulation')simulation()}
function orionData(){
 return sim.data||(sim.data={trees:{ENERGIA:[],INDICE:[]},states:new Map(),denied:'',valid:null,discarded:null,backup:false,register:'attesa',visits:new Map(),files:[],claimed:false,checked:null,charges:3,alarm:false,lost:false,log:[],room:'40',line:['aura','Protocollo… interrotto. In attesa del tuo programma.']});
}
function orionWon(d){return d.claimed&&d.checked===true}
function applyOrionEvent([key,...args]){
 const d=orionData(),say=(who,text)=>{d.line=[who,text]},log=text=>d.log.push(text);
 if(!['REGISTRO','CARICHE','ESITO','FILE','CONTROLLO_FINALE'].includes(key)){d.denied='';d.alarm=false}
 if(key==='BACKUP'||key==='ALBERO')d.room='40';
 if(key==='CONTROLLO_FINALE'&&args[0]==='true'&&d.claimed)d.room='70';
 if(key==='ARCHIVIO'){d.valid=args[0];d.discarded=args[1];log(`Registri letti: ${args[0]} validi, ${args[1]} scartati`);say('pip',`Ho recuperato ${args[0]} moduli. Righe danneggiate: ${args[1]}.`)}
 if(key==='BACKUP'){d.backup=args[0]==='OK';log('Backup iniziale: '+(d.backup?'verificato':args[0]));if(d.backup)say('mira','Il backup è verificato. Adesso possiamo lavorare sul nucleo.')}
 if(key==='ALBERO'&&d.trees[args[0]]){
  d.trees[args[0]]=args.slice(1).map(x=>x.split(',')).map(([id,left,right,state])=>({id,left,right,state}));
  for(const n of d.trees[args[0]])d.states.set(n.id,n.state);
  log(args[0]==='ENERGIA'?'Gerarchia energetica ricostruita':'Indice dei moduli costruito');
  say('aura',args[0]==='ENERGIA'?'Topologia energetica ricostruita.':'Indice dei moduli disponibile.');
 }
 if((key==='MODULO'||key==='ATTIVAZIONE_NEGATA')&&ORION_MODULES[args[0]])d.room=args[0];
 if(key==='MODULO'){d.states.set(args[0],args[1]);log(`${orionName(args[0])}: ${args[1]}`);if(args[1]==='ONLINE')say(...(ORION_LINES[args[0]]||['pip',orionName(args[0])+' è online.']))}
 if(key==='ATTIVAZIONE_NEGATA'){d.denied=args[0];log(`${orionName(args[0])} rifiutato: prima ${orionName(args[1])}`);say('pip',`${orionName(args[0])} non riceve energia: prima va attivato il modulo ${orionName(args[1])}.`)}
 if(key==='CARICHE'){
  const left=Number(args[0]),lost=left<d.charges;d.charges=left;
  if(lost){const text=left===0?'Le cariche sono finite!':left===1?'Resta 1 sola carica!':`Restano ${left} cariche.`;d.alarm=true;log(`Carica persa: ${left} su 3`);if(!d.fresh)d.denied='';d.line=d.fresh?['pip',d.line[1]+' '+text]:['pip','Trasmissione prematura: Orion non è ancora pronta. '+text]}
 }
 if(key!=='FILE')d.fresh=key==='ATTIVAZIONE_NEGATA';
 if(key==='REGISTRO'&&args[0]==='AGGIORNATO'||key==='ESITO'&&args[0]==='VITTORIA'){d.alarm=false;d.denied=''}
 if(key==='REGISTRO'){d.register=args[0]==='AGGIORNATO'?'salvato':'da salvare';if(d.register==='salvato'){log('Registro di missione salvato e verificato');say('mira','Registro salvato e verificato. Nessun dato andrà perduto.')}}
 if(key==='VISITA'){const text=args.slice(1).join(' ').replace(/[\[\]]/g,'');d.visits.set(args[0],text);log(`Visita ${args[0].toLowerCase()}: ${text}`);say('aura','Diagnostica completata: '+args[0].toLowerCase()+'.')}
 if(key==='FILE')d.files.push([args[0],args.slice(1).join('\t').replaceAll('\\n','\n')]);
 if(key==='ESITO'&&args[0]==='VITTORIA')d.claimed=true;
 if(key==='ESITO'&&args[0]==='SCONFITTA'){d.lost=true;d.alarm=true;d.room='40';log('Energia esaurita: Orion torna in silenzio');say('aura','Energia… esaurita. Orion… in silenzio.')}
 if(key==='CONTROLLO_FINALE'){
  d.checked=args[0]==='true'&&args[1]==='true';
  if(orionWon(d)){log('Trasmissione ricevuta dalla Terra');say('aura','Archivio integro. Sistemi operativi. Grazie, Mira.')}
  else if(d.claimed)say('pip','Il programma dichiara la vittoria, ma i file non lo confermano.');
 }
}
function orionTreeSvg(nodes,d){
 if(!nodes.length)return '<p class="of-empty">L’albero comparirà quando il programma chiamerà <code>OrionIO.albero</code>.</p>';
 const byId=new Map(nodes.map(n=>[n.id,n])),placed=new Map(),edges=[];let column=0,depthMax=0;
 (function visit(id,depth,parent){const n=byId.get(id);if(!n||placed.has(id))return;placed.set(id,null);if(parent)edges.push([parent,id]);visit(n.left,depth+1,id);placed.set(id,[column++,depth]);depthMax=Math.max(depthMax,depth);visit(n.right,depth+1,id)})(nodes[0].id,0,null);
 const x=id=>30+placed.get(id)[0]*50,y=id=>24+placed.get(id)[1]*54,w=60+(column-1)*50,h=48+depthMax*54;
 return `<svg class="orion-graph" viewBox="0 0 ${w} ${h}" role="img" aria-label="Albero costruito dal tuo programma">${edges.map(([a,b])=>`<path d="M${x(a)} ${y(a)}L${x(b)} ${y(b)}"/>`).join('')}${[...placed.keys()].map(id=>`<g class="${d.states.get(id)==='ONLINE'?'on':''}"><title>${esc(orionName(id))}</title><circle cx="${x(id)}" cy="${y(id)}" r="19"/><text x="${x(id)}" y="${y(id)+5}" text-anchor="middle">${esc(id)}</text></g>`).join('')}</svg>`;
}
const orionIcon=id=>`<svg viewBox="-22 -22 44 44" aria-hidden="true">${ORION_MODULES[id].icon}</svg>`;
const orionOnline=d=>[...d.states.values()].filter(x=>x==='ONLINE').length;
function orionStats(d){
 return [['MODULI ONLINE',orionOnline(d),' / 7',40],['CARICHE',d.charges,' / 3',60],['REGISTRO',{attesa:'In attesa','da salvare':'Da salvare',salvato:'Salvato'}[d.register],'',30],['TRASMISSIONE',orionWon(d)?'Inviata':'In attesa','',70]].map(([label,v,max,icon])=>`<div class="of-stat ${label==='CARICHE'&&d.charges<3?d.charges<2?'low':'warn':''}">${orionIcon(icon)}<div><span>${label}</span><strong class="${max?'':'word'}">${esc(v)}${max?` <small>${max}</small>`:''}</strong></div></div>`).join('');
}
function orionStatus(d){
 if(sim.waiting)return 'Java attende input';
 if(sim.playing)return sim.paused?'In pausa':'Riproduzione eventi Java';
 if(sim.busy)return sim.compiled?'Java in esecuzione':'Compilazione Java…';
 return sim.status||(d.lost?'Missione fallita':orionWon(d)?'Missione compiuta':'In attesa');
}
function orionPrompt(){
 const manual=sim.mode==='manual';
 if(sim.waiting)return 'Scrivi nel terminale il valore richiesto dal programma e premi Invio.';
 if(sim.busy)return manual?'Attendi il menu del programma Java.':'Il tuo Main riceve una sequenza di comandi fissa.';
 return manual?'Avvia il programma, scegli una voce del menu e inserisci il codice del modulo quando richiesto.':'Avvia il tuo programma con una sequenza automatica, ogni volta diversa: può vincere o perdere.';
}
function orionVictory(d){
 if(sim.busy||sim.closedVictory)return '';
 if(d.lost)return `<div class="mission-result-overlay" role="presentation"><section class="mission-result-popup is-defeat orion-result" role="dialog" aria-modal="true" aria-labelledby="resultTitle"><button class="result-close" id="closeResult" aria-label="Chiudi il risultato" title="Chiudi">×</button><div class="result-art"><img src="${ORION_ART}sconfitta.webp${ORION_ART_V}" alt="Mira e PIP delusi"></div><div class="result-copy"><div class="eyebrow">ESITO · SCONFITTA</div><h2 id="resultTitle">Orion è di nuovo in silenzio…</h2><p>Le cariche di emergenza sono finite e la stazione si è spenta. Il tuo codice è al sicuro: riprova seguendo il percorso dell’energia.</p><div class="result-summary"><span>${orionOnline(d)} / 7 moduli</span><i></i><span>0 / 3 cariche</span></div><button class="primary result-continue" id="continueResult">Riprova</button></div></section></div>`;
 if(!orionWon(d))return '';
 return `<div class="mission-result-overlay" role="presentation"><section class="mission-result-popup is-victory orion-result" role="dialog" aria-modal="true" aria-labelledby="resultTitle"><button class="result-close" id="closeResult" aria-label="Chiudi il risultato" title="Chiudi">×</button><div class="result-art"><img src="${ORION_ART}vittoria.webp${ORION_ART_V}" alt="Mira esulta insieme a PIP"></div><div class="result-copy"><div class="eyebrow">ESITO · VITTORIA</div><h2 id="resultTitle">Orion è di nuovo online!</h2><p>La Terra ha ricevuto la trasmissione. L’archivio è integro, i sistemi sono operativi e Mira e PIP possono finalmente tornare a casa.</p><div class="result-summary"><span>7 / 7 moduli</span><i></i><span>Registro salvato</span><i></i><span>Trasmissione inviata</span></div><button class="primary result-continue" id="continueResult">Continua</button></div></section></div>`;
}
function simulation(){
 sim.mode=sim.started||sim.chosen?sim.mode:'auto';sim.chosen=true;
 app.innerHTML=`<section class="of-game"><header class="of-heading"><div><div class="of-eyebrow">CAPITOLO FINALE · IL CODICE IN AZIONE</div><h1>Protocollo Orion<span>.</span></h1><p>Riattiva i sette moduli, salva il registro e invia la trasmissione alla Terra.</p></div><div class="of-stats" id="orionStats"></div><button class="secondary of-back" id="backfinal">← Progetto Java</button></header>
 <div class="of-grid"><section class="of-panel of-stage" id="orionStage"><div class="of-bg" id="orionBg"></div><div class="of-light"></div><div class="of-room-tag"><i></i><span id="orionRoom"></span><small id="orionRoomState"></small></div><div class="of-actors"><span class="of-shadow"></span><img class="of-mira calm" src="${ORION_ART}mira.webp${ORION_ART_V}" alt="Mira"><img class="of-mira worry" src="${ORION_ART}mira-pensa.webp${ORION_ART_V}" alt=""><img class="of-pip calm" src="${ORION_ART}pip.webp${ORION_ART_V}" alt="PIP"><img class="of-pip worry" src="${ORION_ART}pip-allarme.webp${ORION_ART_V}" alt=""></div><div class="of-spark" aria-hidden="true"></div><div class="of-speech" id="orionTalk" role="status"></div></section>
 <aside class="of-panel of-trees"><div class="of-trees-head"><div class="of-title">I TUOI ALBERI</div><div class="of-tabs" role="group" aria-label="Struttura da mostrare">${[['ENERGIA','Energia'],['INDICE','Indice'],['VISITE','Visite']].map(([id,label])=>`<button type="button" data-tree="${id}" aria-pressed="false">${label}</button>`).join('')}</div></div><div class="of-tree" id="orionTree"></div></aside>
 <section class="of-panel of-modules"><div class="of-title">I SETTE MODULI DELLA STAZIONE <small id="orionCount"></small></div><div class="of-slots" id="orionSlots"></div></section>
 <section class="of-panel of-console"><div class="of-console-head"><div><div class="of-title">RADIO · STAZIONE ORION</div><h2>Console di missione</h2></div><span class="of-java-status" id="orionStatus"></span></div><div class="of-modes" role="group" aria-label="Modalità di esecuzione"><button type="button" class="of-mode" id="orionAuto"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg><span><b>Automatica</b><small>Riproduci la missione</small></span></button><button type="button" class="of-mode" id="orionManual"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6l6 6-6 6M12 18h8"/></svg><span><b>Da terminale</b><small>Scegli i comandi</small></span></button></div><p class="of-prompt" id="orionPrompt"></p><div class="of-terminal-shell"><div class="of-terminal-bar"><span class="of-dots"><i></i><i></i><i></i></span><b>MAIN.JAVA</b><span class="of-terminal-state" id="orionTerminalState"></span></div><div class="of-terminal" id="simTerminal" aria-label="Terminale Java"><span id="orionTranscript" aria-live="polite"></span><form id="simInputForm" hidden><input id="simInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Comando Java, premi Invio"></form></div></div><div class="of-runbar"><button class="primary" id="orionStart"></button><button class="secondary" id="orionStep">Prossimo passo</button><button class="secondary" id="orionPause">Pausa</button></div><div class="of-log"><span class="of-title">DIARIO DI BORDO <span class="of-files" id="orionFiles"></span></span><p id="orionDiary"></p></div></section></div><div id="orionVictory"></div></section>`;
 const field=$('#simInput'),fit=()=>{field.style.width=Math.max(1,field.value.length+1)+'ch'};
 bind('backfinal',()=>{cancelSimulation();sim=freshSim();current='orion';startChapter()});
 const mode=next=>{if(sim.busy)return;sim.mode=next;updateSimulation()};
 bind('orionAuto',()=>mode('auto'));bind('orionManual',()=>mode('manual'));
 bind('orionStart',()=>sim.busy?stopSim():runOrion(sim.mode==='auto'));
 bind('orionStep',()=>{sim.paused=true;sim.tick?.();updateSimulation()});
 bind('orionPause',()=>{sim.paused=!sim.paused;updateSimulation()});
 app.querySelectorAll('[data-tree]').forEach(button=>button.onclick=()=>{sim.tree=button.dataset.tree;updateSimulation()});
 field.oninput=fit;
 $('#simTerminal').onclick=()=>{if(sim.waiting&&!String(getSelection()||''))field.focus({preventScroll:true})};
 $('#simInputForm').onsubmit=event=>{event.preventDefault();const value=field.value.trim();if(!sim.waiting||!sim.busy||!value)return;field.value='';fit();sim.output=orionEcho(sim.output,value);sim.waiting=false;JavaEngine.sendInput(value);updateSimulation()};
 updateSimulation();
}
// Il cursore resta accanto alla domanda del programma, come in un vero terminale.
const orionTail=text=>{const value=String(text).replace(/\s+$/,'');return value?value+(/[:?>]$/.test(value)?' ':'\n› '):'› '};
const orionEcho=(text,value)=>orionTail(text)+value+'\n';
function orionTreePanel(d){
 const tab=sim.tree||'ENERGIA';
 if(tab!=='VISITE')return orionTreeSvg(d.trees[tab],d);
 return d.visits.size?`<div class="of-visits">${[...d.visits].map(([type,list])=>`<div><small>${esc(type)}</small><code>${esc(list)}</code></div>`).join('')}</div>`:'<p class="of-empty">Le visite compariranno con la diagnostica, comando 4 del menu.</p>';
}
function orionScene(d){
 const stage=$('#orionStage'),online=!d.lost&&d.states.get(d.room)==='ONLINE',m=ORION_MODULES[d.room];
 if(stage.dataset.room!==d.room){
  stage.dataset.room=d.room;$('#orionBg').style.backgroundImage=`url('${orionRoom(d.room)}')`;
  // La stanza si vede prima spenta e poi si accende.
  stage.classList.remove('lit','arrive');void stage.offsetWidth;stage.classList.add('arrive');
 }
 if(online&&!stage.classList.contains('lit')){void stage.offsetWidth;stage.classList.add('lit')}
 if(!online)stage.classList.remove('lit');
 stage.classList.toggle('denied',d.alarm||d.denied===d.room);stage.classList.toggle('worried',!online||d.alarm);$('.of-game').classList.toggle('lost',d.lost);stage.classList.toggle('won',orionWon(d));
 $('#orionRoom').textContent=`${m.name} · modulo ${d.room}`;
 $('#orionRoomState').textContent=online?'online':d.states.has(d.room)?'spento':'in attesa';
}
function updateSimulation(){
 if(view!=='simulation'||!$('#orionStage'))return;
 const d=orionData(),set=(id,html)=>{const el=$('#'+id);if(el&&el._html!==html){el._html=html;el.innerHTML=html;return el}};
 set('orionStats',orionStats(d));set('orionStatus',esc(orionStatus(d)));orionScene(d);
 const [who,text]=d.line,talk=$('#orionTalk');talk.dataset.who=who;set('orionTalk',`<b>${ORION_NAMES[who]}</b><p>${esc(text)}</p>`);
 app.querySelectorAll('[data-tree]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tree===(sim.tree||'ENERGIA'))));
 set('orionTree',orionTreePanel(d));set('orionCount',`${orionOnline(d)} / 7`);
 set('orionSlots',ORION_ORDER.map(id=>{const state=d.states.get(id),m=ORION_MODULES[id];return `<div class="of-slot ${state==='ONLINE'?'on':''} ${d.denied===id?'denied':''} ${d.room===id?'here':''}" title="${esc(m.name)}, codice ${id}: ${esc(state||'in attesa')}"><img src="${orionRoom(id)}" alt=""><i>${orionIcon(id)}</i><b>${esc(m.short)}</b><small>${id} · ${state==='ONLINE'?'online':state?'spento':'in attesa'}</small></div>`}).join(''));
 set('orionDiary',esc(d.log.at(-1)||'Gli aggiornamenti della missione compariranno qui.'));
 set('orionFiles',d.files.map(([name,body])=>`<a download="${esc(name)}" href="data:text/plain;charset=utf-8,${encodeURIComponent(body)}" title="Scarica ${esc(name)}">↓ ${esc(name)}</a>`).join(''));
 set('orionPrompt',orionPrompt());
 const manual=sim.mode==='manual',terminal=$('#simTerminal'),output=sim.waiting?orionTail(sim.output):sim.output||(manual?'Il programma Java mostrerà qui il suo menu.':'Pronto per la sequenza di prova.');
 $('#simInputForm').hidden=!sim.waiting;
 if($('#orionTranscript').textContent!==output){$('#orionTranscript').textContent=output;terminal.scrollTop=terminal.scrollHeight}
 $('#orionTerminalState').className='of-terminal-state'+(sim.waiting?' waiting':'');
 set('orionTerminalState',`<i></i>${sim.waiting?'INPUT RICHIESTO':sim.busy?'IN ESECUZIONE':'TERMINALE'}`);
 for(const [id,on] of [['orionAuto',!manual],['orionManual',manual]]){$('#'+id).setAttribute('aria-pressed',String(on));$('#'+id).disabled=sim.busy}
 $('#backfinal').disabled=false;
 set('orionStart',sim.busy?'Interrompi esecuzione':manual?'Avvia il programma nel terminale →':'Avvia automazione →');
 $('#orionStep').hidden=$('#orionPause').hidden=manual;$('#orionStep').disabled=$('#orionPause').disabled=!sim.playing;$('#orionPause').textContent=sim.paused?'Riprendi':'Pausa';
 set('orionVictory',orionVictory(d));const dismiss=()=>{sim.closedVictory=true;updateSimulation()};if($('#closeResult')){bind('closeResult',dismiss);bind('continueResult',d.lost?()=>{const mode=sim.mode;sim=Object.assign(freshSim(),{mode,chosen:true});simulation()}:dismiss)}
}
function stopSim(){cancelSimulation();clearInterval(sim.timer);Object.assign(sim,{busy:false,waiting:false,playing:false,paused:false,status:'Interrotto'});sim.output=sim.output.replace(/\n*$/,'\n')+'Esecuzione interrotta.\n';updateSimulation()}
// Come nella missione 2, ogni avvio automatico è diverso: ordine dei moduli ed errori sono casuali e circa una volta su tre le cariche finiscono.
function orionAutoInput(){
 const parent={60:40,20:40,50:60,10:60,70:20,30:20},online=new Set(['40']),pick=list=>list[Math.floor(Math.random()*list.length)],commands=[];
 const errors=Math.random()<.35?3:Math.floor(Math.random()*3),moments=[0,1,2,3,4,5].sort(()=>Math.random()-.5).slice(0,errors);
 for(let step=0;step<6;step++){
  const off=Object.keys(parent).filter(id=>!online.has(id)),ready=off.filter(id=>online.has(String(parent[id]))),blocked=off.filter(id=>!ready.includes(id));
  if(moments.includes(step))commands.push(...(blocked.length&&Math.random()<.75?['3',pick(blocked)]:['6']));
  const id=pick(ready);commands.push('3',id);online.add(id);
 }
 if(Math.random()<.5)commands.push('4');
 return [...commands,'5','6'].join('\n')+'\n';
}
// La sequenza automatica non viene stampata da Java: si riscrive accanto alle domande del programma, solo finché corrispondono.
function orionFrames(timeline,input){
 const tokens=String(input).trim().split(/\s+/),commands=[];
 for(let i=0;i<tokens.length;i++){const code=tokens[i]==='2'||tokens[i]==='3';commands.push(['menu',tokens[i]]);if(code)commands.push(['code',tokens[++i]])}
 const ask=/(scelta|comando|opzione)[^:?>\n\d]*[:?>][ \t]*\n?|(codice|identificativo|\bid\b)[^:?>\n\d]*[:?>][ \t]*\n?|\b0\s*[.)–-]?\s*esci[^\n]*\n/gi;
 const breaks=new Set(['ARCHIVIO','BACKUP','ALBERO','MODULO','ATTIVAZIONE_NEGATA','VISITA','REGISTRO','CARICHE','CONTROLLO_FINALE']);
 const list=[],texts=[];let cursor=0,echo=true;
 for(const entry of timeline){
  if(!entry.text){texts.push(entry);continue}
  let from=0;for(const m of entry.text.matchAll(ask)){const end=m.index+m[0].length;texts.push({text:entry.text.slice(from,end),ask:m[2]?'code':m[1]?'menu':'exit'});from=end}
  if(from<entry.text.length)texts.push({text:entry.text.slice(from)});
 }
 texts.forEach((entry,i)=>{
  list.push(entry);if(!entry.ask||!echo)return;
  const later=texts.slice(i+1);let kind=entry.ask;
  if(kind==='exit'){const next=later.find(x=>x.ask);if(next?.ask==='menu')return;kind='menu'}
  if(commands[cursor]?.[0]!==kind){echo=false;return}
  const value=commands[cursor++][1];list.push({input:value});
  if(kind==='menu'&&commands[cursor]?.[0]==='code'&&later.find(x=>x.ask)?.ask!=='code')list.push({input:commands[cursor++][1]});
 });
 const frames=[];let frame=[];
 const joined=(entry,next)=>entry.event[0]==='REGISTRO'&&entry.event[1]!=='AGGIORNATO'||entry.event[0]==='CARICHE'&&entry.event[1]==='3'||entry.event[0]==='ATTIVAZIONE_NEGATA'&&next?.event?.[0]==='CARICHE'||entry.event[0]==='CARICHE'&&next?.event?.[0]==='ATTIVAZIONE_NEGATA';
 for(const [i,entry] of list.entries()){frame.push(entry);if(entry.event&&breaks.has(entry.event[0])&&!joined(entry,list[i+1])){frames.push(frame);frame=[]}}
 if(frame.length)frames.push(frame);
 return frames;
}
function playOrion(frames,valid){
 return new Promise(resolve=>{
  const run=sim;let at=0;run.playing=true;run.output='';
  const end=()=>{clearInterval(run.timer);run.playing=run.paused=false;run.tick=null;resolve()};
  run.tick=()=>{
   if(!valid()||!run.playing){end();return}
   for(const entry of frames[at++]||[]){if(entry.event)applyOrionEvent(entry.event);else run.output=entry.input!==undefined?orionEcho(run.output,entry.input):run.output+entry.text}
   updateSimulation();if(at>=frames.length)end();
  };
  run.tick();if(run.playing)run.timer=setInterval(()=>{if(!valid())end();else if(!run.paused)run.tick()},1600);
 });
}
async function runOrion(auto){
 if(sim.busy)return;if(!engineReady){notify('Runtime Java ExamLab non disponibile.');return}
 const epoch=++simulationEpoch,tree=sim.tree;sim=freshSim();Object.assign(sim,{mode:auto?'auto':'manual',started:true,busy:true,tree});updateSimulation();
 const valid=()=>epoch===simulationEpoch&&view==='simulation',demo=auto?orionAutoInput():null;
 try{
  const result=await JavaEngine.execute({chapter:'orion',track:'all',mode:'simulate',stdin:demo,files:payloadFiles(chapter('orion')),
   onOutput:text=>{if(valid()&&!auto){sim.compiled=true;sim.output+=text;updateSimulation()}},
   onEvent:event=>{if(valid()&&!auto){sim.compiled=true;applyOrionEvent(event);updateSimulation()}},
   onWaiting:()=>{if(valid()&&!auto){sim.waiting=true;updateSimulation();$('#simInput')?.focus({preventScroll:true})}}});
  if(!valid())return;
  if(!result.compiled){sim.output=result.output;sim.status='Errore Java';return}
  if(auto){sim.compiled=true;await playOrion(orionFrames(result.timeline||[],demo),valid);if(!valid())return}
  if(!result.ok){if(!auto)sim.output+='\nIl programma si è interrotto con un errore.\n';sim.status='Errore Java'}
  else if(!orionWon(orionData())&&!orionData().lost)sim.status='Terminato senza vittoria';
 }catch(error){if(valid()){sim.output+='\nErrore: '+error.message+'\n';sim.status='Errore del motore Java'}}
 finally{if(valid()){sim.busy=false;sim.waiting=false;updateSimulation();if(orionWon(orionData()))playSfx('success');else if(orionData().lost)playSfx('error')}}
}
// Solo in locale: ?completa&vittoria apre il finale già vinto, con dati di esempio, per guardarlo senza scrivere il programma.
function orionPreview(){
 const tree=(name,rows)=>applyOrionEvent(['ALBERO',name,...rows]);
 current='orion';sim=freshSim();sim.started=true;sim.output='Anteprima del finale con dati di esempio.';
 applyOrionEvent(['ARCHIVIO','7','3']);
 tree('ENERGIA',['40,60,20,ONLINE','60,50,10,ONLINE','20,70,30,ONLINE','50,-,-,ONLINE','10,-,-,ONLINE','70,-,-,ONLINE','30,-,-,ONLINE']);
 tree('INDICE',['40,20,60,ONLINE','20,10,30,ONLINE','60,50,70,ONLINE','10,-,-,ONLINE','30,-,-,ONLINE','50,-,-,ONLINE','70,-,-,ONLINE']);
 for(const e of [['VISITA','PREORDINE','40, 60, 50, 10, 20, 70, 30'],['VISITA','INORDINE','50, 60, 10, 40, 70, 20, 30'],['VISITA','POSTORDINE','50, 10, 60, 70, 30, 20, 40'],['REGISTRO','AGGIORNATO'],['ESITO','VITTORIA'],['CONTROLLO_FINALE','true','true']])applyOrionEvent(e);
 view='simulation';render();
}
