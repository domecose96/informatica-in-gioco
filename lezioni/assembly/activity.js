// Esercitazione e Sfida: il pannello del corso comanda l'emulatore. I pulsanti non cambiano mai posto.
const DCActivity=(()=>{'use strict';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ico={play:'<path d="M7 5l12 7-12 7z"/>',back:'<path d="M15 6l-6 6 6 6"/>',step:'<path d="M9 6l6 6-6 6"/>',run:'<path d="M5 6l6 6-6 6M12 6l6 6-6 6"/>',stop:'<path d="M7 7h10v10H7z"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',edit:'<path d="M4 20l1-4L16.5 4.5l3 3L8 19z"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ico[n]}</svg>`;
let box,cover,frame,ctx,timer,tries=0,shown=0,example=false;
const rich=t=>esc(t).replace(/`([^`]+)`/g,'<code>$1</code>');
/* Supporto all'esercizio, come nel corso SQL: tre comandi fissi in basso e un solo riquadro per la risposta.
   I suggerimenti si aprono uno alla volta, la soluzione solo dopo un tentativo verificato. */
function say(title,text){const h=box.querySelector('.act-help');h.hidden=!text;h.innerHTML=text?`${title?`<small>${esc(title)}</small>`:''}<p>${rich(text)}</p>`:'';if(text)h.scrollIntoView({block:'nearest'})}
function buttons(){const b=box.querySelector('[data-help=solution]');b.textContent=example?'Il mio codice':'Mostra soluzione';b.classList.toggle('locked',!tries&&!example);b.title=tries||example?'':'Si sblocca dopo la prima verifica'}
function support(what){
 const a=ctx.lesson.activities[ctx.mode];
 if(what==='hint'){const n=a.hints.length,i=shown++%n;say(n>1?`Suggerimento ${i+1} di ${n}`:'Suggerimento',a.hints[i]);return}
 if(what==='solution'){
  if(example){example=false;send('mine');say('','Nell’editor c’è di nuovo il tuo codice.')}
  else if(!tries){say('','La soluzione si sblocca dopo la prima verifica: prova a scrivere il programma, premi Emula, eseguilo e verifica il risultato.');return}
  else{example=true;send('solution',a.solution);say('','Soluzione di esempio mostrata nell’editor. Puoi provare a riscriverla o usare una variante equivalente.')}
  buttons();return}
 if(!confirm(ASM_I18N.t('Vuoi ricominciare dal codice iniziale? Quello che hai scritto verrà cancellato.')))return;
 example=false;shown=0;send('restore');say('','');buttons();
}
const send=(command,source)=>frame?.contentWindow?.postMessage({type:'assembly-command',command,source},location.origin);
const flag=n=>/^[A-Z]F$/.test(n);
function show(name,v){if(v===null||v===undefined)return'<i>—</i>';if(typeof v==='string')return v?`<b>${esc(v)}</b>`:'<i>vuoto</i>';return flag(name)?`<b>${v}</b>`:`<b>${v}</b><small>${v.toString(16).toUpperCase().padStart(v>255?4:2,'0')}h</small>`}
function unmount(){box?.remove();cover?.remove();box=cover=null;clearTimeout(timer)}
function mount(c){
 unmount();ctx=c;frame=c.frame;const practice=c.mode==='practice',l=c.lesson,goal=practice?l.expected:l.goal;
 box=document.createElement('section');box.className='act';box.id='activityPanel';
 box.innerHTML=`<div class="act-body"><div class="act-top"><span>Consegna</span><b class="act-done" ${c.done?'':'hidden'}>${svg('check')}Completata</b></div>
 <p class="act-task">${rich(practice?l.practice:l.challenge)}</p>
 <div class="act-goal"><header><span>Risultato</span><span>Atteso</span><span>Ora</span></header><div class="act-rows">${Object.entries(goal).map(([n,v])=>row({name:n,expected:v,value:null})).join('')}</div></div>
 <div class="act-help" role="status" aria-live="polite" hidden></div></div>
 <div class="act-dock">
 <div class="act-status" role="status"><strong></strong><span></span></div>
 <button type="button" data-cmd="check">${svg('check')}Verifica il risultato</button>
 <div class="act-support" role="group" aria-labelledby="actSupport"><span id="actSupport">Supporto all’esercizio</span><button type="button" data-help="hint">Suggerimento</button><button type="button" data-help="solution"></button><button type="button" data-help="restart">Ricomincia</button></div></div>`;
 document.querySelector('.lesson-panel').append(box);
 box.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>send(b.dataset.cmd));box.querySelectorAll('[data-help]').forEach(b=>b.onclick=()=>support(b.dataset.help));
 tries=c.tries||0;shown=0;example=false;buttons();
 cover=document.createElement('div');cover.className='act-cover';cover.innerHTML='<div><span>Apro l’editor</span><i></i></div>';document.querySelector('#workspace').append(cover);
 paint({phase:'loading',errors:[],rows:[]});
 timer=setTimeout(()=>cover?.classList.add('gone'),9000);
}
const IT=[[/^unknown instruction or directive '(.+?)' \(labels/,"«$1» non è un’istruzione. Le etichette finiscono con i due punti."],[/^unknown instruction(?: or directive)? '(.+?)'/,"«$1» non è un’istruzione conosciuta."],[/^undefined symbol '(.+?)'/,"«$1» non è definito: manca la variabile o l’etichetta."],[/^missing operand (\d+) for (\w+)/,"$2: manca l’operando $1."],[/^wrong parameters: cannot use segment/,"Un valore non può andare diretto in un registro di segmento: passa da AX."],[/^wrong parameters: (\w+).*/,"$1: numero di operandi sbagliato."],[/^operands do not match: (\w+) is (\d+)-bit, (\w+) is (\d+)-bit/,"$1 è a $2 bit, $3 è a $4 bit: devono essere uguali."],[/^operands do not match: second operand is over 8 bits.*/,"Il valore è troppo grande per 8 bit."],[/^operands do not match.*/,"I due operandi hanno dimensioni diverse."],[/^duplicate declaration of: (\S+).*/,"«$1» è dichiarato due volte."],[/memory to memory|two memory operands/,"Non puoi usare due variabili insieme: passa da un registro."],[/^no ENDS for segment (\S+).*/,"Manca «$1 ENDS» per chiudere il segmento."],[/^code or data outside a segment/,"Codice o dati fuori da un segmento."],[/^value (\S+) does not fit in a byte/,"Il valore $1 non sta in un byte (DB)."],[/^value (\S+) does not fit/,"Il valore $1 è troppo grande."],[/^names cannot start with a digit: '(.+?)'/,"I nomi non possono iniziare con una cifra: «$1»."],[/^'(.+?)' is a reserved word.*/,"«$1» è una parola riservata: scegli un altro nome."],[/destination cannot be an immediate/,"La destinazione deve essere un registro o una variabile, non un numero."]];
function ita(m){for(const[r,t]of IT){const x=m.match(r);if(x)return t.replace(/\$(\d)/g,(_,n)=>x[n])}return m}
function row(r,miss,good){return `<div class="${miss?'miss':good?'good':''}"><code>${r.name==='output'?'Schermo':esc(r.name)}</code><span>${show(r.name,r.expected)}</span><span>${show(r.name,r.value)}</span></div>`}
function paint(s){
 if(!box)return;const c=s.checked,first=s.errors[0];
 const text={loading:['Un attimo','L’editor si sta aprendo.'],edit:['Scrivi il programma','Quando è pronto, premi Emula (F5) nell’editor.'],stale:['Codice modificato','Premi Emula (F5) per provare le modifiche.'],
  error:[first?`Errore alla riga ${first.line}`:'Errore nel codice',first?ita(first.message)+(s.errors.length>1?` (e altri ${s.errors.length-1})`:''):''],ready:[`Prossima istruzione · riga ${s.line??'—'}`,s.code||'Servizio di sistema'],
  running:['Programma in esecuzione','Usa Esegui (F9) per interromperlo.'],waiting:['Il programma aspetta un tasto','Clicca sulla finestra Schermo e digita'+(s.running?'.':', poi premi Passo singolo (F8).')],
  end:['Programma terminato','Ora premi Verifica il risultato.'],fault:['Il programma si è fermato','Controlla il codice: forse manca RET o INT 21h.']}[s.phase]||['',''];
 let kind=s.phase;if(c&&c.text&&s.phase==='end'){kind=c.ok?'good':'bad';text[0]=c.ok?'Corretto!':'Non ancora';text[1]=c.ok?(/serie/.test(c.text)?c.text+' ':'')+(ctx.mode==='practice'?'Premi Continua per la sfida.':ctx.lesson.extra?'Missione compiuta!':'Premi Continua per la prossima lezione.'):c.text}
 const st=box.querySelector('.act-status');st.dataset.kind=kind;st.classList.toggle('code',s.phase==='ready');st.children[0].textContent=text[0];st.children[1].textContent=text[1];
 const on={check:s.phase==='end'};box.querySelectorAll('[data-help]').forEach(b=>{b.disabled=s.phase==='loading'});
 box.querySelectorAll('[data-cmd]').forEach(b=>{
   const k=b.dataset.cmd;
   b.disabled=!on[k];
   b.classList.toggle('next',k==='check'&&s.phase==='end'&&!c?.ok);
 });
 if(s.rows.length)box.querySelector('.act-rows').innerHTML=s.rows.map(r=>row(r,c&&c.misses.includes(r.name),c?.ok)).join('');
 if(c?.ok)box.querySelector('.act-done').hidden=false;
}
window.addEventListener('message',e=>{if(e.origin!==location.origin||!frame||!box||e.source!==frame.contentWindow)return;if(e.data?.type==='assembly-attempt'){tries++;buttons();return}if(e.data?.type!=='assembly-state')return;clearTimeout(timer);cover?.classList.add('gone');paint(e.data)});
/* Verifica da tastiera: solo quando il pulsante è attivo. */
function key(command){if(!box)return;const b=box.querySelector(`[data-cmd=${command}]`);if(!b||!b.disabled)send(command)}
return{mount,unmount,key};
})();
