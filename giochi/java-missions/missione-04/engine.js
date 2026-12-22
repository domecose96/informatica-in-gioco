'use strict';
const engineBase=new URL('./',document.currentScript?.src||document.baseURI);
const runtimeUrl=new URL('../../../exam-lab/vendor/java-runtime.js?v=010-2',engineBase);
const manifestUrl=new URL('missions.json',engineBase);
let runtimeLoad,manifestLoad,activeWorker,stopActive,cancelled=false;
function loadScriptOnce(){
 if(window.examJavaSource)return Promise.resolve(window.examJavaSource);
 if(runtimeLoad)return runtimeLoad;
 runtimeLoad=new Promise((resolve,reject)=>{
  const old=document.querySelector('script[data-examlab-java-runtime]');
  if(old){old.addEventListener('load',()=>resolve(window.examJavaSource),{once:true});old.addEventListener('error',()=>reject(new Error('Runtime Java ExamLab non disponibile.')),{once:true});return}
  const script=document.createElement('script');
  script.dataset.examlabJavaRuntime='true';script.src=runtimeUrl.href;
  const timer=setTimeout(()=>{script.remove();reject(new Error('Timeout caricamento runtime Java'))},20000);
  script.onload=()=>{clearTimeout(timer);if(window.examJavaSource)resolve(window.examJavaSource);else reject(new Error('Il runtime non ha esposto examJavaSource'))};
  script.onerror=()=>{clearTimeout(timer);reject(new Error('Impossibile caricare java-runtime.js'))};
  document.head.append(script);
 }).catch(error=>{runtimeLoad=undefined;throw error});
 return runtimeLoad;
}
function loadManifest(){if(!manifestLoad)manifestLoad=fetch(manifestUrl,{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('Definizioni delle missioni non disponibili.');return r.json()}).catch(error=>{manifestLoad=undefined;throw new Error('Manifest Orion: '+error.message)});return manifestLoad}
function makeWorker(source,job,timeoutMs=45000,hooks={}){
 return new Promise((resolve,reject)=>{
  const bootstrap=`self.onmessage=({data})=>{try{new Function(data)();}catch(error){postMessage({type:'error',text:String(error&&error.message||error)});}}`;
  const bootstrapUrl=URL.createObjectURL(new Blob([bootstrap],{type:'text/javascript'}));
  const worker=new Worker(bootstrapUrl);activeWorker=worker;
  const output=[],problems=[];let displayBuffer='',eventBuffer='',finished=false;
  const streamEvents=text=>{eventBuffer+=text;const lines=eventBuffer.split(/\r?\n/);eventBuffer=lines.pop()||'';for(const line of lines){const at=line.indexOf('@JM\t');if(at>=0)hooks.onEvent?.(line.slice(at+4).split('\t'))}};
  const streamDisplay=(text='',flush=false)=>{displayBuffer+=text;const lines=displayBuffer.split('\n');displayBuffer=lines.pop()||'';const visible=lines.map(line=>{const at=line.indexOf('@JM\t');return at<0?line+'\n':line.slice(0,at)}).join('');if(visible)hooks.onOutput?.(visible);if(flush&&displayBuffer){if(!displayBuffer.startsWith('@JM\t'))hooks.onOutput?.(displayBuffer);displayBuffer=''}};
  let timer=setTimeout(()=>finish('timeout','Tempo massimo di esecuzione superato.'),timeoutMs);
  const finish=(kind,value)=>{if(finished)return;finished=true;clearTimeout(timer);worker.terminate();if(activeWorker===worker){activeWorker=null;stopActive=null}URL.revokeObjectURL(bootstrapUrl);if(kind==='ok')resolve({code:value,output:output.join(''),problems});else if(kind==='timeout')resolve({code:124,output:output.join('')+'\n'+value,problems,timeout:true});else reject(new Error(value))};
  stopActive=()=>finish('timeout','Esecuzione interrotta dall’utente.');
  worker.onerror=event=>finish('error',event.message||'Errore del Worker Java.');
  worker.onmessage=({data})=>{if(!data||finished)return;if(data.type==='output'){const text=String(data.text||'');output.push(text);streamEvents(text);streamDisplay(text)}else if(data.type==='problems')problems.push(...(data.items||[]));else if(data.type==='running'){clearTimeout(timer);timer=setTimeout(()=>finish('timeout','Tempo massimo di esecuzione superato.'),15000)}else if(data.type==='waiting'){streamDisplay('',true);clearTimeout(timer);timer=setTimeout(()=>finish('timeout','Tempo massimo di attesa superato.'),300000);hooks.onWaiting?.()}else if(data.type==='done'){streamDisplay('',true);finish('ok',Number(data.code)||0)}else if(data.type==='limit')finish('timeout','Limite di output superato.');else if(data.type==='error'){const text='\n'+String(data.text||'Errore Java.')+'\n';output.push(text);streamDisplay(text,true);finish('ok',1)}};
  worker.postMessage(source);worker.addEventListener('message',()=>URL.revokeObjectURL(bootstrapUrl),{once:true});worker.postMessage(job);
 });
}
async function javaJob(files,main,input,check=false,hooks={}){const source=await loadScriptOnce();if(cancelled)return{code:124,output:'Esecuzione interrotta dall’utente.',problems:[]};return makeWorker(source,{main,files,check,input},45000,hooks)}
// Un evento può seguire un testo stampato con System.out.print (per esempio «Scelta: »): si separa sempre dal testo.
const splitEvents=text=>String(text).replace(/([^\n])@JM\t/g,'$1\n@JM\t');
const parseEvents=text=>splitEvents(text).split(/\r?\n/).filter(line=>line.startsWith('@JM\t')).map(line=>line.split('\t').slice(1));
const parseTimeline=text=>(String(text).match(/[^\n]*\n|[^\n]+$/g)||[]).flatMap(line=>{const at=line.indexOf('@JM\t');return at<0?[{text:line}]:[...(at?[{text:line.slice(0,at)}]:[]),{event:line.slice(at+4).replace(/\r?\n$/,'').split('\t')}]});
// Scenario della verifica: un'attivazione negata, le attivazioni in ordine, la diagnostica e un invio anticipato: due errori su tre, poi la vittoria.
const automaticInput='3\n50\n3\n60\n3\n50\n3\n10\n3\n20\n3\n70\n5\n3\n30\n4\n6\n5\n6\n';
async function finalChecks(files){
 const scenario=async input=>{
  const r=await javaJob(files,'Scenario.java',input);
  if(r.timeout)throw new Error('Il programma non termina: controlla il ciclo del menu e la fine dell’input.');
  const events=parseEvents(r.output),check=events.find(e=>e[0]==='CONTROLLO_FINALE');
  if(r.code!==0||!check)throw new Error('Il programma si è interrotto con un errore durante lo scenario.');
  return{events,saved:check[1]==='true',sent:check[2]==='true',won:events.some(e=>e[0]==='ESITO'&&e[1]==='VITTORIA')};
 };
 const refuse=async(input,message)=>{const r=await scenario(input);if(r.won||r.sent)throw new Error(message);return r};
 const need=(events,ok,message)=>{if(!events.some(ok))throw new Error(message)};
 const results=[];
 const test=async fn=>{try{await fn();results.push({ok:true,detail:'Scenario verificato'})}catch(error){results.push({ok:false,detail:String(error.message||error).slice(0,500)})}};
 await test(async()=>{
  const r=await scenario(automaticInput);
  if(!r.saved)throw new Error('registro_missione.txt non contiene i sette moduli ONLINE: controlla attivazioni, salvataggio e condizioni di invio.');
  if(!r.sent)throw new Error('trasmissione.txt non contiene ORION ONLINE.');
  if(!r.won)throw new Error('Dopo l’invio riuscito manca l’evento ESITO VITTORIA.');
 });
 await test(async()=>{
  const r=await refuse('3\n50\n6\n0\n','La trasmissione parte con i moduli ancora offline.');
  need(r.events,e=>e[0]==='ATTIVAZIONE_NEGATA'&&e[1]==='50'&&e[2]==='60','Il Laboratorio (50) va rifiutato finché Energia (60) è offline, con l’evento ATTIVAZIONE_NEGATA.');
  const quasi='3\n60\n3\n50\n3\n10\n3\n20\n3\n70\n5\n';
  await refuse(quasi+'6\n0\n','La trasmissione parte anche se l’Archivio (30) è ancora offline.');
  await refuse(quasi+'3\n30\n6\n0\n','Dopo una nuova attivazione il registro va salvato di nuovo prima di trasmettere.');
 });
 await test(async()=>{
  const r=await refuse('x\n3\nabc\n3\n99\n2\n99\n1\n','Un input non valido non può completare la missione.');
  need(r.events,e=>e[0]==='ARCHIVIO','All’avvio manca l’evento ARCHIVIO con i moduli validi e scartati.');
  need(r.events,e=>e[0]==='ALBERO'&&e[1]==='ENERGIA','All’avvio manca OrionIO.albero("ENERGIA", radice).');
  need(r.events,e=>e[0]==='ALBERO'&&e[1]==='INDICE','All’avvio manca OrionIO.albero("INDICE", radice).');
 });
 await test(async()=>{
  const cariche=events=>events.filter(e=>e[0]==='CARICHE').map(e=>Number(e[1])),persa=events=>events.some(e=>e[0]==='ESITO'&&e[1]==='SCONFITTA');
  const neutri=await scenario('x\n3\nabc\n3\n99\n3\n40\n2\n99\n0\n'),iniziali=cariche(neutri.events);
  if(iniziali[0]!==3)throw new Error('All’avvio manca l’evento CARICHE con valore 3.');
  if(iniziali.some(n=>n!==3)||persa(neutri.events))throw new Error('Comandi non validi, codici inesistenti e moduli già attivi non devono consumare cariche.');
  for(const [input,caso] of [['3\n50\n3\n10\n3\n70\n3\n60\n','tre attivazioni rifiutate'],['6\n3\n50\n6\n3\n60\n','due trasmissioni anticipate e un’attivazione rifiutata']]){
   const {events}=await scenario(input),valori=cariche(events).filter((n,i,a)=>i===0||n!==a[i-1]).join(' ');
   if(valori!=='3 2 1 0')throw new Error(`Con ${caso} le cariche devono passare da 3 a 2, 1 e 0, con un evento CARICHE ogni volta. Ricevuto: ${valori||'nessun evento'}.`);
   if(!persa(events))throw new Error('A 0 cariche manca l’evento ESITO SCONFITTA.');
   if(events.some(e=>e[0]==='MODULO'))throw new Error('Dopo la sconfitta il programma deve terminare senza accettare altri comandi.');
  }
 });
 return results;
}
const addFile=(files,name,source)=>({...files,[name]:source});
const getRuntimeFile=name=>fetch(new URL('runtime/'+name,engineBase),{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('Runtime di supporto non disponibile: '+name);return r.text()});
const classNames=files=>Object.keys(files).filter(name=>name.endsWith('.java')&&!name.endsWith('/CheckHarness.java')).map(name=>name.split('/').pop().slice(0,-5)).filter(name=>/^[A-Za-z_$][\w$]*$/.test(name));
const keepProjectClasses=files=>{const refs=classNames(files).map(name=>`${name}.class`).join(',');return `\n        Class<?>[] projectClasses = new Class<?>[]{${refs}};\n        if (System.currentTimeMillis() == Long.MIN_VALUE) System.out.println(projectClasses);\n`};
const reflectionBridge=files=>{const cases=classNames(files).map(name=>`if (n.equals("${name}")) return ${name}.class;`).join('\n        ');return `static Class<?> clazz(String n)throws Exception { ${cases} return Class.forName(n); }`};
// Se il codice dello studente compila ma i test no, mancano metodi o costruttori: lo spieghiamo senza mostrare il file interno dei test.
const harnessOnly=problems=>{const errors=(problems||[]).filter(x=>x.kind==='error');return errors.length>0&&errors.every(x=>/(^|\/)CheckHarness\.java$/.test(x.file||''))};
function describeMissing(problem){
 const text=String(problem.message||'');
 let m=text.match(/constructor (\w+) in class \w+ cannot be applied to given types;[\s\S]*?found:\s*([^\n]*)/);
 if(m)return `costruttore ${m[1]}(${m[2].replace(/java\.lang\.|java\.util\./g,'').replace(/no arguments/,'').trim()})`;
 m=text.match(/symbol:\s*method (\w+)\(([^)]*)\)[\s\S]*?location:\s*(?:variable \w+ of type|class) (\w+)/);
 if(m)return `metodo ${m[1]}(${m[2].replace(/java\.lang\.|java\.util\./g,'')}) in ${m[3]}`;
 m=text.match(/symbol:\s*class (\w+)/);
 if(m)return `classe ${m[1]}`;
 m=text.match(/symbol:\s*variable (\w+)/);
 if(m)return `campo o variabile ${m[1]}`;
 return 'firma diversa da quella richiesta dalla traccia';
}
function missingMembers(chapter,problems,prefix){
 const items=[...new Set((problems||[]).filter(x=>x.kind==='error').map(describeMissing).filter(x=>!x.includes('<nulltype>')))];
 const tests=(chapter.tests||[]).map(source=>{
  const own=items.filter(item=>{const name=(item.match(/^(?:costruttore|metodo|classe|campo o variabile) (\w+)/)||[])[1];return name&&new RegExp('\\b'+name+'\\s*\\(|new\\s+'+name+'\\b|\\b'+name+'\\b').test(source)});
  return{ok:false,detail:own.length?'Manca: '+own.join(', ')+'.':'Qui non manca nulla: la verifica partirà quando avrai aggiunto gli elementi elencati nel terminale.'};
 });
 return{compiled:true,ok:false,output:prefix+'✓ Il tuo codice compila.\n✗ Per verificare gli obiettivi mancano ancora alcuni elementi richiesti dalla traccia:\n'+items.map(x=>'  • '+x).join('\n')+'\nControlla nomi, parametri e tipi di ritorno indicati nella traccia, poi riprova.',tests,events:[]};
}
async function execute(payload){
 cancelled=false;
 const manifest=await loadManifest(),chapter=manifest.find(x=>x.id===payload.chapter),track=payload.track||'all',mode=payload.mode||'verify';
 if(!chapter||!['all','basic','advanced'].includes(track)||!['verify','compile','run','simulate'].includes(mode))throw new Error('Richiesta non valida.');
 if(!payload.files||typeof payload.files!=='object')throw new Error('Progetto Java non valido.');
 let files={...payload.files};
 const prefix='$ javac progetto Java\n';
 const formatProblems=items=>(items||[]).map(x=>`${x.kind==='warning'?'Avviso':'Errore'} ${x.file||''}:${x.line||0}:${x.col||0} — ${x.message||'Diagnostica Java'}`).join('\n');
 let helper=await getRuntimeFile('OrionIO.java');
 const tree=files['NodoModulo.java']&&chapter.id==='orion'?`public static void albero(String tipo,NodoModulo radice){java.util.ArrayList<Object> dati=new java.util.ArrayList<>();dati.add(tipo);serializza(radice,dati,new java.util.HashSet<Integer>());evento("ALBERO",dati.toArray());}
 private static void serializza(NodoModulo n,java.util.ArrayList<Object> dati,java.util.HashSet<Integer> v){if(n==null||!v.add(n.getModulo().getId()))return;dati.add(n.getModulo().getId()+","+(n.getSinistro()==null?"-":n.getSinistro().getModulo().getId())+","+(n.getDestro()==null?"-":n.getDestro().getModulo().getId())+","+n.getModulo().getStato());serializza(n.getSinistro(),dati,v);serializza(n.getDestro(),dati,v);}`:'';
 files=addFile(files,'OrionIO.java',helper.replace('// INSERT_TREE',tree));
 if(mode==='verify'){
  const harness=await getRuntimeFile('CheckHarness.java');
  const tests=(chapter.tests||[]).map((test,i)=>`test(${i},()->{${test.replaceAll('Class.forName(','clazz(')}});`).join('\n');
  files=addFile(files,'CheckHarness.java',harness.replace('// INSERT_BRIDGE',reflectionBridge(files)).replace('// INSERT_TESTS',keepProjectClasses(files)+'\n        '+tests));
  if(chapter.id==='orion')files=addFile(files,'Scenario.java',await getRuntimeFile('Scenario.java'));
 }
 if(mode==='simulate')files=addFile(files,'Scenario.java',await getRuntimeFile('Scenario.java'));
 const compiled=await javaJob(files,'Main.java','',true);
 if(mode==='verify'&&compiled.code!==0&&harnessOnly(compiled.problems))return missingMembers(chapter,compiled.problems,prefix);
 if(compiled.code!==0||(compiled.problems||[]).some(x=>x.kind==='error'))return{compiled:false,ok:false,output:prefix+(compiled.output||'')+(compiled.problems?.length?'\n'+formatProblems(compiled.problems):''),tests:[],events:[],problems:compiled.problems||[]};
 if(mode==='compile')return{compiled:true,ok:true,output:prefix+'✓ Compilazione riuscita.\n',tests:[],events:[],problems:compiled.problems||[]};
 if(mode==='verify'&&chapter.id!=='orion'){
  const result=await javaJob(files,'CheckHarness.java','',false);
  const tests=(chapter.tests||[]).map(()=>({ok:false,detail:'Test non completato.'}));
  for(const line of result.output.split(/\r?\n/)){if(!line.startsWith('@TEST\t'))continue;const[,i,ok,detail]=line.split('\t');if(tests[Number(i)])tests[Number(i)]={ok:ok==='OK',detail}}
  return{compiled:true,ok:result.code===0&&tests.every(x=>x.ok),output:prefix+'✓ Compilazione riuscita.\n',tests,events:[]};
 }
 if(mode==='verify'&&chapter.id==='orion'){
  const result=await javaJob(files,'CheckHarness.java','',false);
  const methodTests=(chapter.tests||[]).map(()=>({ok:false,detail:'Test non completato.'}));
  for(const line of result.output.split(/\r?\n/)){if(!line.startsWith('@TEST\t'))continue;const[,i,ok,detail]=line.split('\t');if(methodTests[Number(i)])methodTests[Number(i)]={ok:ok==='OK',detail}}
  const tests=[...methodTests,...await finalChecks(files)];
  return{compiled:true,ok:result.code===0&&tests.every(x=>x.ok),output:prefix+'✓ Compilazione riuscita.\n',tests,events:[]};
 }
 let main=mode==='simulate'?'Scenario.java':'Main.java';
 if(mode==='run'){
  const candidates=[...new Set([payload.mainFile,'Main.java',...Object.keys(files)]).values()].filter(Boolean);
  main=candidates.find(name=>name!=='Scenario.java'&&name!=='OrionIO.java'&&typeof files[name]==='string'&&/(?:public\s+static|static\s+public)\s+void\s+main\s*\(\s*(?:java\.lang\.)?String\s*(?:\[\s*\]|\.\.\.)\s*\w+/.test(files[name]));
  if(!main&&chapter.id==='segnale'){files=addFile(files,'ProvaSegnale.java',await getRuntimeFile('ProvaSegnale.java'));main='ProvaSegnale.java'}
  if(!main)return{compiled:true,ok:false,output:prefix+'✓ Compilazione riuscita.\nNessun metodo main trovato. Aggiungi public static void main(String[] args) a un file Java del progetto, poi premi Esegui.',tests:[],events:[]};
 }
 if(mode==='run'&&main!=='OrionIO.java'){
 const name=main.split('/').pop().replace(/\.java$/,'');
 files=addFile(files,'OrionRun.java','public class OrionRun { public static void main(String[] args) throws Exception { OrionIO.prepara(); '+name+'.main(args); } }');
 main='OrionRun.java';
 }
 const input=(mode==='run'&&payload.stdin==null)||(mode==='simulate'&&payload.stdin===null)?null:payload.stdin||'';
 if(mode==='run'&&input===null)payload.onOutput?.('✓ Compilazione riuscita.\n');
 const result=await javaJob(files,main,input,false,{onOutput:payload.onOutput,onWaiting:payload.onWaiting,onEvent:payload.onEvent});
 const rawEvents=parseEvents(result.output),display=splitEvents(result.output).split(/\r?\n/).filter(line=>!line.startsWith('@JM\t')).join('\n');
 return{compiled:true,ok:result.code===0,output:prefix+display,tests:[],events:rawEvents,timeline:[{text:prefix},...parseTimeline(result.output)]};
}
window.JavaEngine={async health(){try{await Promise.all([loadScriptOnce(),loadManifest()]);return{ready:true,engine:'ExamLab Java · TeaVM/WebAssembly'}}catch(error){return{ready:false,engine:'Motore Java ExamLab non collegato',error:String(error.message||error)}}},execute,sendInput(text){activeWorker?.postMessage({type:'input',text:String(text)})},stop(){cancelled=true;stopActive?.()}};
