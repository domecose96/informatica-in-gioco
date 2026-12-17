/* Villa Hollow — the scene is a projection of actual HollowIO events.
   Graphical controls only submit stdin to Java; no game decisions are made here. */
window.HollowSim=(()=>{
 const base='assets/hollow/', art=base+'finale/';
 const rooms=[
 {name:'Biblioteca',guardian:'Edgar',role:'Il bibliotecario',art:'library',gem:'#69aafc'},
 {name:'Cucina',guardian:'Gustav',role:'Il cuoco',art:'kitchen',gem:'#67df9a'},
 {name:'Sala della musica',guardian:'Melody',role:'La musicista',art:'music',gem:'#bd8cfd'},
 {name:'Armeria',guardian:'Arthur',role:'Il guardiano',art:'armory',gem:'#ef777c'},
 {name:'Soffitta',guardian:'Oliver',role:'Il piccolo custode',art:'attic',gem:'#ffc35d'}];
 const gemNames=['blu','verde','viola','rossa','ambra'];
 // Mouth positions measured on the original unmirrored guardian portraits.
 const faceAnchors=[[.47,.255],[.495,.278],[.554,.223],[.55,.145],[.568,.30]];
 // Bounds of each head in the original, unmirrored portrait.
 const headBounds=[[.10,.01,.58,.35],[.17,.03,.65,.36],[.24,.005,.70,.31],[.29,.005,.65,.24],[.20,.02,.70,.39]];
 const items={libro:'Antico libro',ricettario:'Ricettario',carillon:'Carillon',medaglia:'Medaglia d’onore',orsacchiotto:'Orsacchiotto'};
 const example='1\n1\n2\n1\n2\n2\n1\n3\n2\n1\n4\n2\n1\n5\n2\n1\n1\n4\n2\n1\n2\n4\n5\n1\n3\n4\n1\n1\n4\n4\n3\n1\n5\n4\n4\n5\n';
 const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const roomArt=i=>i===5?art+'room-lab.webp':rooms[i]?art+'room-'+rooms[i].art+'.webp':base+'cover_6.webp';
 const itemArt=code=>Object.hasOwn(items,code)?art+'item-'+code+'.webp':'';
 const icons={ghost:'<path d="M5 19V9a7 7 0 0 1 14 0v10l-4-3-3 3-3-3z"/><path d="M9 10h.01M15 10h.01"/>',bag:'<rect x="5" y="7" width="14" height="14" rx="3"/><path d="M9 7V5a3 3 0 0 1 6 0v2M5 12h14M9 15h6"/>',shield:'<path d="M12 22S3 17 3 9V5l9-3 9 3v4c0 8-9 13-9 13Z"/><path d="m9 12 2 2 4-5"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4M12 14v3"/>',check:'<path d="m5 12 4 4L19 6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',door:'<path d="M4 21h16M7 21V4h10v17M13 12h.01"/>',terminal:'<path d="m4 7 5 5-5 5M12 17h8"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',play:'<path d="m7 4 14 8-14 8z"/>',spark:'<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>'};
 const icon=(name)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.spark}</svg>`;
 const medallion=()=>`<svg class="hv-med-svg" viewBox="0 0 240 240" aria-label="Medaglione a cinque gemme"><defs><linearGradient id="hvGold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff1bb"/><stop offset=".26" stop-color="#b37a33"/><stop offset=".5" stop-color="#f3ca74"/><stop offset=".8" stop-color="#80501f"/><stop offset="1" stop-color="#f7cb76"/></linearGradient><radialGradient id="hvDisk"><stop stop-color="#392339"/><stop offset="1" stop-color="#161020"/></radialGradient>${rooms.map((r,i)=>`<radialGradient id="hvGem${i}" cx="33%" cy="25%"><stop stop-color="#fff"/><stop offset=".25" stop-color="${r.gem}"/><stop offset="1" stop-color="#241035"/></radialGradient>`).join('')}</defs><circle cx="120" cy="120" r="109" fill="url(#hvDisk)" stroke="#50311b" stroke-width="7"/><circle cx="120" cy="120" r="104" fill="none" stroke="url(#hvGold)" stroke-width="6"/><circle cx="120" cy="120" r="92" fill="none" stroke="#b38143" stroke-width="1.3"/>${Array.from({length:60},(_,i)=>`<path d="M120 17v${i%5===0?8:4}" transform="rotate(${i*6} 120 120)" stroke="#bb8b4e" stroke-width="${i%5===0?2:1}"/>`).join('')}${rooms.map((r,i)=>`<g transform="rotate(${i*72} 120 120)" class="hv-gem" data-gem="${i}"><path d="M120 26Q145 27 151 43L145 68Q134 80 120 82Q105 80 95 68L89 43Q97 27 120 26Z" fill="#3b2a34" stroke="url(#hvGold)" stroke-width="3"/><path d="M120 31l23 13-6 23-17 10-17-10-6-23z" class="hv-gem-dark" fill="#31283d" stroke="#715779"/><path d="M120 31l23 13-6 23-17 10-17-10-6-23z" class="hv-gem-light" fill="url(#hvGem${i})" stroke="${r.gem}" stroke-width="1.5"/><path class="hv-facets" d="M120 31l-10 15 10 31 10-31zM97 44h46M103 67l7-21h20l7 21" stroke="#fff" stroke-opacity=".36" fill="none"/></g>`).join('')}<circle cx="120" cy="120" r="34" fill="#231829" stroke="url(#hvGold)" stroke-width="5"/><circle cx="120" cy="120" r="27" fill="none" stroke="#8c6034"/><g id="hvMedLock" fill="url(#hvGold)"><path d="M111 118v-8a9 9 0 0 1 18 0v8h-4v-8a5 5 0 0 0-10 0v8z"/><rect x="107" y="116" width="26" height="23" rx="5"/><circle cx="120" cy="124" r="3" fill="#21182b"/><path d="M120 125v7" stroke="#21182b" stroke-width="2"/></g><path id="hvMedCheck" d="m107 120 9 9 18-21" stroke="#ffe0a2" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" style="display:none"/></svg>`;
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

 function mount({root,files,ready,busy,back,notify,playSfx}){
  jmTerminalStyle();
  let working=false,waiting=false,playing=false,paused=false,timer=null,queue=[],pos=0,mode='auto',stopped=false,terminal='',lastMessage='Gli aggiornamenti dell’indagine compariranno qui.',lastPrompt='',promptBuffer='',lastRoom=-2,clock=false,complete=false,freed='00000',collected='00000',bagItems=[],slotItems=Array(5).fill(null),visited=new Set();
  let visualEpoch=0,frameBusy=false,manualChain=Promise.resolve(),rewardFlight=null;
  const clues=new Map();
  const $=s=>root.querySelector(s);
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  root.innerHTML=`<section class="hv-game"><header class="hv-heading"><div><div class="eyebrow">CAPITOLO FINALE · IL CODICE IN AZIONE</div><h1>L’orologio dei ricordi<span>.</span></h1><p>Restituisci i ricordi ai custodi e riattiva l’Orologio dei Ricordi.</p></div><div class="hv-stats">${[['ghost','CUSTODI LIBERATI','hsFreed','0','5'],['bag','OGGETTI RECUPERATI','hsCollected','0','5'],['shield','TENTATIVI RIMASTI','hsAttempts','3','3']].map(([ic,name,id,v,max])=>`<div class="hv-stat" data-stat="${ic}"><img class="hv-stat-art" src="${art}stat-${ic}.webp" alt="" aria-hidden="true" width="36" height="36"><div><span>${name}</span><strong id="${id}">${v} <small>/ ${max}</small></strong></div></div>`).join('')}</div><button id="hsBack" class="secondary hv-back">← Progetto Java</button></header>
  <div class="hv-grid"><section class="hv-stage hv-panel" id="hvStage" data-room="-1"><div class="hv-bg" id="hvBg"></div><div class="hv-light"></div><div class="hv-room-tag"><span class="hv-dot"></span><span id="hsRoomLabel">Ingresso della villa</span><small id="hvVisit">0 / 5 esplorate</small></div><div class="hv-actors"><img class="hv-detective" src="${art}detective.webp" alt="Investigatore"><img class="hv-boo" src="${art}boo.webp" alt="Boo"><img class="hv-guardian" id="hvGuardian" hidden alt=""><div class="hv-freed" id="hvFreed" hidden>${icon('check')}<span id="hvFreedLabel">Ricordo restituito</span></div><div class="hv-spark" id="hvSpark" aria-hidden="true"></div><div id="hvItem" class="hv-item" hidden><img alt="" id="hvItemImage"><span id="hvItemName"></span></div></div><div id="hvGhostSpeech" class="hv-ghost-speech" hidden role="status"><span class="hv-speech-name" id="hvSpeechName"></span><p id="hvSpeechText"></p><small id="hvSpeechHint" hidden></small></div><div id="hvGemAward" class="hv-gem-award" hidden><span class="hv-award-crystal" aria-hidden="true"></span><div><small>RICOMPENSA DEL CUSTODE</small><strong id="hvGemAwardText"></strong></div></div></section>
  <aside class="hv-panel hv-sidebar"><div class="hv-panel-title">IL MEDAGLIONE DEI RICORDI</div><div class="hv-medallion">${medallion()}<div class="hv-med-info"><span>Gemme raccolte</span><strong id="hsGemCount">0 / 5</strong><small id="hsDialStatus">Medaglione incompleto</small></div></div></aside>
  <section class="hv-panel hv-inventory"><div class="hv-panel-title">${icon('bag')} INVENTARIO DELL’INVESTIGATORE <small id="hvBagCount">0 / 5</small></div><div id="hsBag" class="hv-slots"></div><p id="hvBagHint">Gli oggetti raccolti appariranno qui.</p></section>
  <section class="hv-panel hv-console"><div class="hv-console-head"><div><div class="hv-panel-title">RADIO · VILLA HOLLOW</div><h2>Console dell’indagine</h2></div><span class="hv-java-status" id="hsStatus">In attesa</span></div><div class="hv-mode-switch" role="group" aria-label="Modalità di esecuzione"><button type="button" class="hv-mode" id="hsAuto" aria-pressed="true">${icon('play')}<span><b>Automatica</b><small>Riproduci l’indagine</small></span></button><button type="button" class="hv-mode" id="hsManual" aria-pressed="false">${icon('terminal')}<span><b>Da terminale</b><small>Scegli i comandi</small></span></button></div><p id="hsPrompt" class="hv-prompt">Avvia il tuo programma con una sequenza di prova automatica.</p><div class="hv-terminal-shell"><div class="hv-terminal-bar"><span class="hv-terminal-dots"><i></i><i></i><i></i></span><b>MAIN.JAVA</b><span class="hv-terminal-state" id="hvTerminalState"><i></i><span>TERMINALE</span></span></div><div id="hsTerminal" class="jm-inline-terminal" aria-label="Terminale Java"><span id="hsTranscript" aria-live="polite">Pronto per la sequenza di prova.</span><form id="hsForm" class="jm-inline-form" hidden><input id="hsInput" class="jm-inline-input" type="text" inputmode="numeric" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="Comando Java, premi Invio" disabled></form></div></div><div class="hv-runbar"><button class="primary" id="hsStart">Avvia automazione ${icon('arrow')}</button><button class="secondary" id="hsStep" disabled>Prossimo passo</button><button class="secondary" id="hsPause" disabled>Pausa</button></div><div class="hv-log"><span class="hv-panel-title">DIARIO DELL’INDAGINE</span><p id="hsMessage" role="status">${safe(lastMessage)}</p></div></section></div>
  <div class="hv-result" id="hsResult" hidden><div class="hv-result-card"><div id="hvResultArt" class="hv-result-art"></div><div class="hv-result-content"><span id="hsResultKicker" class="eyebrow"></span><h2 id="hsResultTitle"></h2><p id="hsResultText"></p><button class="primary" id="hsCloseResult">Continua →</button></div></div></div></section>`;
  const manualReady=()=>working&&waiting&&mode==='manual';
  function updateControls(){
   const active=working||playing,manual=mode==='manual',live=manualReady();
   $('#hsManual').disabled=active;$('#hsAuto').disabled=active;$('#hsBack').disabled=active;
   $('#hsManual').setAttribute('aria-pressed',String(manual));$('#hsAuto').setAttribute('aria-pressed',String(!manual));
   $('#hsStart').disabled=false;$('#hsStart').innerHTML=active?'Interrompi esecuzione':manual?'Avvia il programma nel terminale '+icon('arrow'):'Avvia automazione '+icon('arrow');
   $('#hsForm').hidden=!live;$('#hsInput').disabled=!live;
   if(live){$('#hsTranscript').textContent=jmPromptTail(terminal);jmFitInput($('#hsInput'));$('#hsTerminal').scrollTop=$('#hsTerminal').scrollHeight;}else if(terminal){$('#hsTranscript').textContent=terminal;}
   const state=$('#hvTerminalState');state.classList.toggle('waiting',live);state.lastElementChild.textContent=live?'INPUT RICHIESTO':active?'IN ESECUZIONE':'TERMINALE';
   $('#hsStep').hidden=manual;$('#hsPause').hidden=manual;$('#hsStep').disabled=!playing||frameBusy;$('#hsPause').disabled=!playing;
   $('#hsPause').textContent=paused?'Riprendi':'Pausa';
   $('#hvBagHint').textContent='Gli oggetti vengono aggiornati dal programma Java.';
  }
  function selectMode(next){if(working||playing)return;mode=next;if(!terminal)$('#hsTranscript').textContent=next==='manual'?'Avvia il terminale: il programma Java mostrerà qui il suo menu.':'Pronto per la sequenza di prova.';$('#hsPrompt').textContent=next==='auto'?'Avvia il tuo programma con una sequenza di prova automatica e osserva l’indagine.':'Scegli una voce del menu, poi inserisci il numero della stanza o il numero dell’oggetto richiesto.';updateControls();}
  function setMessage(t){lastMessage=t;$('#hsMessage').textContent=t;}
  function terminalUpdate(text,append=true){terminal=append?terminal+String(text):String(text);if(terminal.length>60000)terminal=terminal.slice(-60000);$('#hsTranscript').textContent=terminal;$('#hsTerminal').scrollTop=$('#hsTerminal').scrollHeight;}
  function bag(str){bagItems=String(str||'').split('|').filter(Boolean).map(x=>{const i=x.indexOf(':');return {code:x.slice(0,i),label:x.slice(i+1)}});const remaining=new Map(bagItems.map(a=>[a.code,a]));slotItems=slotItems.map(a=>{if(!a||!remaining.has(a.code))return null;const item=remaining.get(a.code);remaining.delete(a.code);return item;});for(const item of remaining.values()){const slot=slotItems.indexOf(null);if(slot>=0)slotItems[slot]=item;}$('#hvBagCount').textContent=`${bagItems.length} / 5`;$('#hsBag').innerHTML=Array.from({length:5},(_,i)=>{const a=slotItems[i];return a?`<div class="hv-slot filled" data-item="${safe(a.code)}" title="Codice: ${safe(a.code)}">${itemArt(a.code)?`<img src="${itemArt(a.code)}" alt="">`:icon('bag')}<b>${i+1}. ${safe(a.label)}</b></div>`:`<div class="hv-slot"><span>+</span><small>${i+1}. Slot libero</small></div>`}).join('');}
  function hideSpeech(){ $('#hvGhostSpeech').hidden=true; }
  function positionSpeech(){
   const box=$('#hvGhostSpeech'),guardian=$('#hvGuardian'),stage=$('#hvStage');
   if(!box||!guardian||!stage||box.hidden||guardian.hidden||!rooms[lastRoom])return;
   const sw=stage.clientWidth,sh=stage.clientHeight;if(!sw||!sh)return;
   const clamp=(v,min,max)=>Math.max(min,Math.min(Math.max(min,max),v));
   // Use layout coordinates, not the current frame of the floating animation.
   const rect=(el,sprite=false)=>{
    let x=0,y=0,node=el;
    while(node&&node!==stage){x+=node.offsetLeft;y+=node.offsetTop;node=node.offsetParent;}
    let w=el.offsetWidth,h=el.offsetHeight;
    if(node!==stage){
     const g=el.getBoundingClientRect(),r=stage.getBoundingClientRect();
     x=g.left-r.left-stage.clientLeft;y=g.top-r.top-stage.clientTop;w=g.width;h=g.height;
    }
    if(sprite&&el.naturalWidth&&el.naturalHeight){
     const k=Math.min(w/el.naturalWidth,h/el.naturalHeight),iw=el.naturalWidth*k,ih=el.naturalHeight*k;
     x+=(w-iw)/2;y+=h-ih;w=iw;h=ih;
    }
    return {x,y,w,h};
   };
   const g=rect(guardian,true),b=rect($('.hv-boo'),true),detective=rect($('.hv-detective'),true),tag=rect($('.hv-room-tag'));
   if(!g.w||!g.h)return;
   const a=faceAnchors[lastRoom],hb=headBounds[lastRoom],fx=g.x+g.w*(1-a[0]),fy=g.y+g.h*a[1];
   const head={x:g.x+g.w*(1-hb[2])-5,y:g.y+g.h*hb[1]-9,w:g.w*(hb[2]-hb[0])+10,h:g.h*(hb[3]-hb[1])+14};
   const boo={x:b.x+b.w*.07-5,y:b.y+b.h*.14-10,w:b.w*.89+10,h:b.h*.65+15};
   const overlap=(p,q)=>Math.max(0,Math.min(p.x+p.w,q.x+q.w)-Math.max(p.x,q.x))*Math.max(0,Math.min(p.y+p.h,q.y+q.h)-Math.max(p.y,q.y));
   const m=9,max=Math.min(sw-2*m,245,sw<400?175:sw<560?205:245);
   box.style.maxHeight='none';box.style.maxWidth=max+'px';
   const w=box.offsetWidth,h=box.offsetHeight;if(!w||!h)return;
   const xs=[fx-w*.5,fx-w*.7,fx-w*.3,head.x-w-12,head.x+head.w+12,sw-w-m,tag.x+tag.w+8,boo.x+boo.w+10,boo.x-w-10];
   const ys=[head.y-h-12,fy-h-16,fy-h*.5,fy-h*.8,m,tag.y+tag.h+8,boo.y-h-12];
   let best=null;
   for(const xx of xs)for(const yy of ys){
    const x=clamp(xx,m,sw-w-m),y=clamp(yy,m,sh-h-m),p={x,y,w,h};
    const tx=clamp(fx-x,15,w-15),ty=clamp(fy-y,13,h-13);
    const tails=[
     {side:'bottom',x:x+tx,y:y+h,offset:tx,valid:fy>=y+h+3},
     {side:'right',x:x+w,y:y+ty,offset:ty,valid:fx>=x+w+3},
     {side:'left',x:x,y:y+ty,offset:ty,valid:fx<=x-3}
    ];
    for(const t of tails){
     if(!t.valid)continue;
     const dist=Math.hypot(fx-t.x,fy-t.y);
     const tip={x:t.x+(t.side==='right'?0:-5),y:t.y+(t.side==='bottom'?0:-5),w:10,h:10};
     const score=overlap(p,tag)*25+overlap(p,boo)*28+overlap(p,head)*32+overlap(p,detective)*3+overlap(p,g)*.20+
      overlap(tip,boo)*18+overlap(tip,tag)*18+dist*5+(t.side==='bottom'?0:16)+Math.max(0,y-fy)*14;
     if(!best||score<best.score)best={x,y,t,score};
    }
   }
   if(!best){
    const x=clamp(fx-w*.5,m,sw-w-m),y=m;
    best={x,y,t:{side:'bottom',offset:clamp(fx-x,15,w-15)}};
   }
   box.style.left=best.x+'px';box.style.top=best.y+'px';
   box.dataset.tail=best.t.side;
   box.style.setProperty(best.t.side==='bottom'?'--speech-tail-x':'--speech-tail-y',best.t.offset+'px');
  }
  const speechObserver=typeof ResizeObserver==='function'?new ResizeObserver(()=>{
   if(!root.isConnected||!$('#hvStage')){speechObserver.disconnect();return;}
   positionSpeech();
  }):null;
  speechObserver?.observe($('#hvStage'));
  speechObserver?.observe($('#hvGuardian'));
  $('#hvGuardian').addEventListener('load',positionSpeech);
  function showSpeech(n,message,hint=''){
   const r=rooms[n];if(!r||n!==lastRoom)return;
   const box=$('#hvGhostSpeech');
   box.style.setProperty('--gem-color',r.gem);
   $('#hvSpeechName').textContent=clues.get(n)?.name||r.guardian;
   $('#hvSpeechText').textContent=message;
   $('#hvSpeechHint').textContent=hint;
   $('#hvSpeechHint').hidden=!hint;
   box.hidden=false;positionSpeech();
  }
  function setFreedBadge(n){
   if(!rooms[n])return;
   $('#hvFreed').style.setProperty('--gem-color',rooms[n].gem);
   $('#hvFreedLabel').textContent='Gemma '+gemNames[n]+' ottenuta';
  }
  function cancelVisuals(){
   visualEpoch++;frameBusy=false;
   if(rewardFlight){rewardFlight.cancel();rewardFlight=null;}
   $('#hvGemAward').hidden=true;hideSpeech();
   root.querySelectorAll('.hv-flight').forEach(x=>x.remove());
   root.querySelectorAll('.hv-med-celebrate').forEach(x=>x.classList.remove('hv-med-celebrate'));
  }
  async function awardGem(n,code){
   const epoch=visualEpoch,r=rooms[n],name=clues.get(n)?.name||r.guardian;
   const valid=()=>epoch===visualEpoch&&root.isConnected&&lastRoom===n;
   if(!valid())return;
   hideSpeech();
   setMessage('Stai restituendo il ricordo a '+name+'…');
   fly(code,[...root.querySelectorAll('[data-item]')].find(x=>x.dataset.item===code),$('#hvGuardian'),'release');
   await delay(reduced()?250:700);if(!valid())return;
   showSpeech(n,'Grazie, investigatore! Finalmente ricordo. Accetta questa gemma.');
   setMessage(name+' ha ritrovato il suo ricordo e ti offre una gemma '+gemNames[n]+'.');
   effect('release');playSfx('success');
   await delay(750);if(!valid())return;
   const award=$('#hvGemAward');award.style.setProperty('--gem-color',r.gem);
   $('#hvGemAwardText').textContent='Gemma '+gemNames[n]+' ricevuta';
   award.hidden=false;
   await delay(2200);if(!valid())return;
   const crystal=award.querySelector('.hv-award-crystal'),target=$('[data-gem="'+n+'"]');
   const a=crystal.getBoundingClientRect(),b=target?.getBoundingClientRect();
   if(!reduced()&&b&&b.width&&a.width&&b.top>=0&&b.bottom<=window.innerHeight&&typeof crystal.animate==='function'){
    const copy=crystal.cloneNode(true);copy.classList.add('hv-award-flight');copy.style.setProperty('--gem-color',r.gem);
    Object.assign(copy.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});
    document.body.appendChild(copy);
    const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
    const animation=copy.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx*.45+'px,'+(dy*.45-36)+'px) scale(1.2)',opacity:1,offset:.5},{transform:'translate('+dx+'px,'+dy+'px) scale(.38)',opacity:.9}],{duration:720,easing:'ease-in-out',fill:'forwards'});
    rewardFlight=animation;
    try{await animation.finished;}catch(e){}finally{copy.remove();if(rewardFlight===animation)rewardFlight=null;}
   }else{await delay(reduced()?250:400);}
   if(!valid())return;
   award.hidden=true;
   // The next real STATO event, not this animation, lights the gem and frees the guardian.
   setMessage('Gemma '+gemNames[n]+' ricevuta da '+name+'.');
  }
  function roomItem(label){const code=Object.keys(items).find(k=>items[k].toLowerCase().replace(/’/g,"'")===String(label).toLowerCase().replace(/’/g,"'"));$('#hvItem').hidden=!label;$('#hvItemName').textContent=label||'';const img=$('#hvItemImage');img.hidden=!itemArt(code);if(itemArt(code))img.src=itemArt(code);}
  function move(n){if(!Number.isInteger(n)||n<-1||n>5)n=-1;if(clock&&n!==5)return;if(n===lastRoom)return;hideSpeech();$('#hvGemAward').hidden=true;lastRoom=n;const r=rooms[n],stage=$('#hvStage');stage.dataset.room=n;stage.classList.toggle('detail-room',n>=2&&n<=4);$('#hvBg').style.backgroundImage=`url('${roomArt(n)}')`;stage.classList.remove('arrive');void stage.offsetWidth;stage.classList.add('arrive');$('#hsRoomLabel').textContent=n===5?'Laboratorio segreto':r?.name||'Ingresso della villa';const g=$('#hvGuardian');g.hidden=!r||freed[n]==='1';g.classList.toggle('departed',!r||freed[n]==='1');if(r){g.src=art+'guardian-'+r.guardian.toLowerCase()+'.webp';g.alt=r.guardian;}$('#hvFreed').hidden=!r||freed[n]!=='1';if(r&&freed[n]==='1')setFreedBadge(n);roomItem('');}
  function fly(code,from,to,kind){
   if(!from||!to||!itemArt(code)||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();if(!a.width||!b.width)return;
   const img=document.createElement('img');img.src=itemArt(code);img.alt='';img.className='hv-flight';const size=Math.min(78,Math.max(45,a.width));
   Object.assign(img.style,{left:(a.left+a.width/2-size/2)+'px',top:(a.top+a.height/2-size/2)+'px',width:size+'px',height:size+'px'});root.appendChild(img);
   const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);const anim=img.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx*.4}px,${dy*.4-45}px) scale(1.13)`,opacity:1,offset:.46},{transform:`translate(${dx}px,${dy}px) scale(.5)`,opacity:0}],{duration:kind==='release'?660:580,easing:'ease-in-out',fill:'forwards'});anim.onfinish=()=>img.remove();anim.oncancel=()=>img.remove();
  }
  function effect(name){const el=$('#hvStage');el.classList.remove('collect','release','reject','clock-on');void el.offsetWidth;el.classList.add(name);}
  function apply(event){let [k,...a]=event;let n=Number(a[0]);
   if(k==='INIZIO')setMessage('Il dispositivo è operativo. Inizia l’indagine!');
   if(k==='STANZA'&&rooms[n]){
    const firstVisit=!visited.has(n),name=a[1]||rooms[n].guardian;
    visited.add(n);clues.set(n,{name,hint:a[2]});
    $('#hvVisit').textContent=visited.size+' / 5 esplorate';
    hideSpeech();move(n);roomItem(a[3]);
    if(freed[n]==='1')setMessage(name+' è già libero.');
    else if(firstVisit){showSpeech(n,a[2]);setMessage(a[2]+(a[3]?' · Oggetto presente: '+a[3]:''));}
    else setMessage(name+' attende il suo ricordo.'+(a[3]?' · Oggetto presente: '+a[3]:''));
   }
   if(k==='RACCOLTA'&&rooms[n]){setMessage(`Hai raccolto: ${a[2]}`);fly(a[1],$('#hvItem'),root.querySelector('.hv-slot:not(.filled)'),'collect');effect('collect');roomItem('');playSfx('tap');}
   if(k==='CONSEGNA'&&rooms[n]&&freed[n]!=='1'){return awardGem(n,a[1]);}
   if(k==='RIFIUTO'&&rooms[n]){showSpeech(n,'No, questo non è il mio ricordo…');setMessage((clues.get(n)?.name||rooms[n].guardian)+' non riconosce questo oggetto.');effect('reject');playSfx('error');}
   if(k==='AVVISO')setMessage(a[0]||'');
   if(k==='STATO'){
     const previouslyComplete=complete;
     freed=a[3]||'00000';collected=a[4]||'00000';if(!clock)move(n);$('#hsFreed').innerHTML=`${safe(a[2])} <small>/ 5</small>`;$('#hsCollected').innerHTML=`${collected.split('').filter(x=>x==='1').length} <small>/ 5</small>`;$('#hsAttempts').innerHTML=`${safe(3-Number(a[1]))} <small>/ 3</small>`;$('#hsGemCount').textContent=`${a[2]} / 5`;
     rooms.forEach((r,i)=>{const free=freed[i]==='1';$(`[data-gem="${i}"]`).classList.toggle('lit',free);});
     if(rooms[lastRoom]){const isFree=freed[lastRoom]==='1';$('#hvGuardian').classList.toggle('departed',isFree);$('#hvFreed').hidden=!isFree;if(isFree){hideSpeech();setFreedBadge(lastRoom);}if(collected[lastRoom]==='1')roomItem('');}
     bag(a[5]);complete=freed==='11111';$('#hsDialStatus').textContent=complete?'Medaglione completo':'Medaglione incompleto';$('#hvMedLock').style.display=complete?'none':'';$('#hvMedCheck').style.display=complete?'':'none';if(complete&&!previouslyComplete){const med=$('.hv-sidebar');med.classList.remove('hv-med-celebrate');void med.offsetWidth;med.classList.add('hv-med-celebrate');setMessage('Cinque gemme recuperate! Il medaglione è completo. Ora puoi attivare l’Orologio dei Ricordi.');}
   }
   if(k==='OROLOGIO'){move(5);clock=true;effect('clock-on');setMessage('L’Orologio dei Ricordi riparte. Boo ricorda finalmente chi è!');}
   if(k==='ESITO'){
    const result=a[0];$('#hsStatus').textContent=result==='VITTORIA'?'Missione compiuta':result==='SCONFITTA'?'Missione fallita':result==='ABBANDONO'?'Missione interrotta':'Esecuzione conclusa';
    if(result==='VITTORIA'||result==='SCONFITTA'){
     const victory=result==='VITTORIA';$('#hsResult').classList.toggle('victory',victory);$('#hvResultArt').style.backgroundImage=`url('${base+(victory?'clock':'cover_6')}.webp')`;$('#hsResultKicker').textContent=victory?'MISSIONE COMPIUTA':'MISSIONE FALLITA';$('#hsResultTitle').textContent=victory?'Il mistero è risolto!':'Il mistero continua…';$('#hsResultText').textContent=victory?'L’orologio riparte: Boo ricorda di essere stato il primo custode e tutti sono finalmente liberi.':'Tre ricordi sbagliati hanno bloccato il meccanismo. Puoi riprovare senza perdere il codice.';$('#hsResult').hidden=false;playSfx(victory?'success':'error');
    }
   }
   updateControls();
  }
  function clear(){cancelVisuals();clues.clear();manualChain=Promise.resolve();visited=new Set();slotItems=Array(5).fill(null);lastRoom=-2;lastPrompt='';promptBuffer='';clock=false;complete=false;freed='00000';collected='00000';$('#hvVisit').textContent='0 / 5 esplorate';$('#hsResult').hidden=true;$('#hvStage').classList.remove('clock-on','release','reject','collect');$('#hvGuardian').classList.remove('departed');move(-1);apply(['STATO','-1','0','0','00000','00000','']);setMessage('In attesa del programma Java.');terminalUpdate('',false);}
  // The fixed stdin sequence is not echoed by Java. Reconstruct the visible
  // input lines at the corresponding prompts, without modifying stdout or events.
  function playbackFrames(timeline, stdin=example){
   const tokens=String(stdin).trim().split(/\s+/).filter(Boolean);
   const commands=[];
   for(let i=0;i<tokens.length;i++){
    const value=tokens[i];commands.push({kind:'menu',value});
    if(value==='1'||value==='4'){
     if(i+1<tokens.length)commands.push({kind:value==='1'?'room':'item',value:tokens[++i]});
    }
   }
   const frames=[];let frame=[],cursor=0,echo=true;
   for(let i=0;i<timeline.length;i++){
    const entry=timeline[i];frame.push(entry);
    if(entry.text){
     let kind=detectPrompt(entry.text);
     if(kind==='menu'&&/^(?:inserisci|digita|scegli|indica).*scelta\s*[:?]?$/i.test(timeline[i+1]?.text?.trim()||''))kind='';
     if(kind&&echo){
      const command=commands[cursor];
      // Do not guess if the student's menu diverges from the reference sequence.
      if(!command||command.kind!==kind){echo=false;}
      else{
       cursor++;
       const next=timeline[i+1]?.text?.trim();
       if(next!==command.value&&next!=='> '+command.value){
        frame.push({input:command.value});
       }
      }
     }
    }
    if(entry.event?.[0]==='STATO'||entry.event?.[0]==='ESITO'){
     frames.push(frame);frame=[];
    }
   }
   if(frame.length)frames.push(frame);
   return frames;
  }
  function finishPlayback(interrupted=false){if(interrupted)cancelVisuals();playing=false;paused=false;clearInterval(timer);timer=null;busy(false);updateControls();if(interrupted)$('#hsStatus').textContent='Riproduzione interrotta';else if(!queue.some(frame=>frame.some(x=>x.event?.[0]==='ESITO')))$('#hsStatus').textContent='Esecuzione conclusa senza esito';}
  async function tick(){
   if(!playing||frameBusy)return;
   if(pos>=queue.length){finishPlayback();return;}
   frameBusy=true;const epoch=visualEpoch;updateControls();
   try{
    for(const entry of queue[pos++]){
     if(!playing||epoch!==visualEpoch)return;
     if(entry.event)await apply(entry.event);
     else if(entry.input!==undefined)terminalUpdate(jmEcho(terminal,entry.input),false);
     else if(entry.text)terminalUpdate(entry.text);
    }
    if(playing&&epoch===visualEpoch&&pos>=queue.length)finishPlayback();
   }catch(e){if(epoch===visualEpoch){finishPlayback(true);setMessage('Errore nella riproduzione: '+e.message);}}
   finally{if(epoch===visualEpoch){frameBusy=false;updateControls();}}
  }
  function enqueueManual(action){
   const epoch=visualEpoch;
   manualChain=manualChain.then(()=>{if(!stopped&&epoch===visualEpoch)return action();}).catch(e=>{if(!stopped&&epoch===visualEpoch){setMessage('Errore nella scena: '+e.message);}});
  }
  function startPlayback(){playing=true;paused=false;pos=0;busy(true);updateControls();tick();if(playing)timer=setInterval(()=>{if(!paused)tick()},1100);}
  function detectPrompt(text){
   const lines=String(text).trim().split(/\r?\n/);const last=lines.at(-1)||'';
   if(/codice.*(?:ricordo|oggetto)|(?:ricordo|oggetto).*consegnare/i.test(last))return 'item';
   if(/stanza\s*\(|numero (?:della )?stanza/i.test(last))return 'room';
   if(/1\s*[.·:-]?\s*esplora.*2\s*[.·:-]?\s*raccogli/i.test(last)||/^(?:inserisci|digita|scegli|indica).*scelta\s*[:?]?$/i.test(last))return 'menu';
   return '';
  }
  function send(text){
   if(!manualReady()||!String(text).trim())return;
   const value=String(text).trim();
   waiting=false;promptBuffer='';lastPrompt='';terminalUpdate(jmEcho(terminal,value),false);$('#hsInput').value='';jmFitInput($('#hsInput'));updateControls();
   try{JavaEngine.sendInput(value);}catch(e){waiting=true;terminalUpdate('\nErrore invio: '+e.message+'\n');updateControls();}
  }
  async function run(m){if(working||playing)return;mode=m;working=true;waiting=false;stopped=false;queue=[];clear();busy(true);$('#hsStatus').textContent='Compilazione Java…';$('#hsPrompt').textContent=m==='auto'?'Esecuzione del tuo Main con una sequenza di comandi fissa.':'Attendi il menu del programma Java.';updateControls();
   try{
    const health=await ready();if(!health.ready)throw new Error(health.error||'Motore Java non disponibile');
    if(stopped){$('#hsStatus').textContent='Interrotto';return;}
    const result=await JavaEngine.execute({chapter:'finale',track:'advanced',mode:'simulate',files,stdin:m==='auto'?example:null,
     onOutput:text=>{if(m==='manual'&&!stopped){terminalUpdate(text);promptBuffer=(promptBuffer+text).slice(-6000);lastPrompt=detectPrompt(promptBuffer);}},
     onEvent:e=>{if(m==='manual'&&!stopped)enqueueManual(()=>apply(e))},
     onWaiting:()=>{if(m==='manual'&&!stopped)enqueueManual(()=>{
      waiting=true;$('#hsStatus').textContent='Java attende input';
      $('#hsPrompt').textContent=lastPrompt==='room'?'Inserisci una stanza da 1 a 5.':lastPrompt==='item'?'Inserisci il numero indicato nell’inventario Java (0 per annullare).' :'Inserisci il comando richiesto dal tuo Main.';
      updateControls();$('#hsInput').focus({preventScroll:true});
     })}
    });
    if(m==='manual')await manualChain;
    if(stopped){$('#hsStatus').textContent='Interrotto';setMessage('Esecuzione interrotta. Puoi riavviare la missione.');return;}
    if(!result.compiled||!result.ok){
     terminalUpdate(result.output||terminal,false);$('#hsStatus').textContent='Errore Java';setMessage('Controlla il terminale: il programma non ha concluso correttamente l’esecuzione.');return;
    }
    if(m==='auto'){
     if(!result.events?.length){terminalUpdate(result.output||'',false);$('#hsStatus').textContent='Nessun evento';setMessage('Il Main non ha emesso eventi HollowIO.');return;}
     if(!Array.isArray(result.timeline)){throw new Error('Aggiorna anche halloween-engine.js e ricarica la pagina.');}
     queue=playbackFrames(result.timeline,example);terminalUpdate('',false);$('#hsStatus').textContent='Riproduzione eventi Java';startPlayback();
    }else{
     // Do not replace the live transcript: it contains the user's submitted commands.
     if(!terminal)terminalUpdate(result.output||'',false);
     if(!(result.events||[]).some(e=>e[0]==='ESITO')){$('#hsStatus').textContent='Nessun esito';setMessage('Il Main è terminato senza comunicare un esito.');}
    }
   }catch(e){if(!stopped){terminalUpdate('\nErrore: '+e.message);$('#hsStatus').textContent='Errore del motore Java';}}
   finally{working=false;waiting=false;if(!playing)busy(false);updateControls();}
  }
  $('#hsBack').onclick=()=>{speechObserver?.disconnect();back();};$('#hsManual').onclick=()=>selectMode('manual');$('#hsAuto').onclick=()=>selectMode('auto');$('#hsStart').onclick=()=>{if(!working&&!playing){run(mode);return;}if(working){stopped=true;cancelVisuals();JavaEngine.stop();waiting=false;updateControls();}else if(playing){finishPlayback(true);}};
  $('#hsStep').onclick=()=>{paused=true;tick();updateControls()};$('#hsPause').onclick=()=>{paused=!paused;updateControls()};$('#hsForm').onsubmit=e=>{e.preventDefault();send($('#hsInput').value)};$('#hsInput').oninput=e=>jmFitInput(e.target);$('#hsTerminal').addEventListener('click',()=>{if(manualReady()&&!String(window.getSelection?.()||''))$('#hsInput').focus({preventScroll:true});});$('#hsCloseResult').onclick=()=>{$('#hsResult').hidden=true};
  // All game commands come from the Java terminal; the scene reflects HollowIO events.
  move(-1);bag('');updateControls();
 }
 return {mount};
})();
