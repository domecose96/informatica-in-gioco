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
function loadManifest(){if(!manifestLoad)manifestLoad=fetch(manifestUrl,{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error('Definizioni delle missioni non disponibili.');return r.json()}).catch(error=>{manifestLoad=undefined;throw new Error('Manifest Labirinto: '+error.message)});return manifestLoad}
function makeWorker(source,job,timeoutMs=45000,hooks={}){
 return new Promise((resolve,reject)=>{
  const bootstrap=`self.onmessage=({data})=>{try{new Function(data)();}catch(error){postMessage({type:'error',text:String(error&&error.message||error)});}}`;
  const bootstrapUrl=URL.createObjectURL(new Blob([bootstrap],{type:'text/javascript'}));
  const worker=new Worker(bootstrapUrl);activeWorker=worker;
  const output=[],problems=[];let displayBuffer='',eventBuffer='',finished=false;
  const streamEvents=text=>{eventBuffer+=text;const lines=eventBuffer.split(/\r?\n/);eventBuffer=lines.pop()||'';for(const line of lines){if(line.startsWith('@JM\t'))hooks.onEvent?.(line.slice(4).split('\t'))}};
  const streamDisplay=(text='',flush=false)=>{displayBuffer+=text;const lines=displayBuffer.split('\n');displayBuffer=lines.pop()||'';const visible=lines.filter(line=>!line.startsWith('@JM\t'));if(visible.length)hooks.onOutput?.(visible.join('\n')+'\n');if(flush&&displayBuffer){if(!displayBuffer.startsWith('@JM\t'))hooks.onOutput?.(displayBuffer);displayBuffer=''}};
  let timer=setTimeout(()=>finish('timeout','Tempo massimo di esecuzione superato.'),timeoutMs);
  const finish=(kind,value)=>{if(finished)return;finished=true;clearTimeout(timer);worker.terminate();if(activeWorker===worker){activeWorker=null;stopActive=null}URL.revokeObjectURL(bootstrapUrl);if(kind==='ok')resolve({code:value,output:output.join(''),problems});else if(kind==='timeout')resolve({code:124,output:output.join('')+'\n'+value,problems,timeout:true});else reject(new Error(value))};
  stopActive=()=>finish('timeout','Esecuzione interrotta dall’utente.');
  worker.onerror=event=>finish('error',event.message||'Errore del Worker Java.');
  worker.onmessage=({data})=>{if(!data||finished)return;if(data.type==='output'){const text=String(data.text||'');output.push(text);streamEvents(text);streamDisplay(text)}else if(data.type==='problems')problems.push(...(data.items||[]));else if(data.type==='running'){clearTimeout(timer);timer=setTimeout(()=>finish('timeout','Tempo massimo di esecuzione superato.'),15000)}else if(data.type==='waiting'){streamDisplay('',true);clearTimeout(timer);timer=setTimeout(()=>finish('timeout','Tempo massimo di attesa superato.'),300000);hooks.onWaiting?.()}else if(data.type==='done'){streamDisplay('',true);finish('ok',Number(data.code)||0)}else if(data.type==='limit')finish('timeout','Limite di output superato.');else if(data.type==='error'){const text='\n'+String(data.text||'Errore Java.')+'\n';output.push(text);streamDisplay(text,true);finish('ok',1)}};
  worker.postMessage(source);worker.addEventListener('message',()=>URL.revokeObjectURL(bootstrapUrl),{once:true});worker.postMessage(job);
 });
}
async function javaJob(files,main,input,check=false,hooks={}){const source=await loadScriptOnce();if(cancelled)return{code:124,output:'Esecuzione interrotta dall’utente.',problems:[]};return makeWorker(source,{main,files,check,input},45000,hooks)}
const parseEvents=text=>String(text).split(/\r?\n/).filter(line=>line.startsWith('@JM\t')).map(line=>line.split('\t').slice(1));
const parseTimeline=text=>(String(text).match(/[^\n]*\n|[^\n]+$/g)||[]).map(line=>line.startsWith('@JM\t')?{event:line.replace(/\r?\n$/,'').slice(4).split('\t')}:{text:line});
async function scenarioResult(files,mode,input){
 const source=(files['Scenario.java']||'').replace('String mode=args.length==0?"demo":args[0];',`String mode=${JSON.stringify(mode)};`);
 const result=await javaJob({...files,'Scenario.java':source},'Scenario.java',input,false);
 if(result.code!==0)throw new Error(result.output||'Esecuzione dello scenario interrotta.');
 return{events:parseEvents(result.output),output:result.output};
}
const select=(list,key)=>list.filter(e=>e[0]===key);
async function finalChecks(files){
 const results=[];
 const test=async fn=>{try{await fn();results.push({ok:true,detail:'Verifica superata'})}catch(error){results.push({ok:false,detail:String(error.message||error).slice(0,500)})}};
 const run=async mode=>scenarioResult(files,mode,'');
 await test(async()=>{
  const{events}=await run('normal');
  const esito=select(events,'ESITO').at(-1);
  if(!esito||esito[1]!=='VITTORIA')throw new Error('Il percorso di vittoria non termina con VITTORIA.');
  if(select(events,'RACCOLTA').length!==4)throw new Error('Attesi quattro frammenti recuperati.');
  const purificati=select(events,'PURIFICATO').map(e=>e[1]).join(',');
  if(purificati!=='Galleria Ovest,Galleria Est,Ponte Spezzato,Vicolo Cieco')throw new Error('Purificazione FIFO non corretta: '+purificati);
  if(!select(events,'CUORE').some(e=>e[1]==='true'&&e[2]==='true'))throw new Error('Cuore e portale non attivati.');
  if(select(events,'INDIETRO').length<14)throw new Error('Il ritorno fisico non usa la Pila.');
  const ultimo=select(events,'STATO').at(-1);
  if(!ultimo||ultimo[1]!=='0'||ultimo[5]!=='true'||ultimo[6]!=='true')throw new Error('Stato finale non coerente con il ritorno al Portale.');
  if(!select(events,'PERCORSO').length)throw new Error('Il sentiero non è stato ricostruito.');
 });
 await test(async()=>{
  const{events}=await run('missing');
  if(select(events,'CUORE').length)throw new Error('Il Cuore non deve attivarsi con frammenti mancanti.');
  if(!select(events,'AVVISO').some(e=>e[1].includes('Frammenti')))throw new Error('Manca il diagnostico sui frammenti.');
  const esito=select(events,'ESITO').at(-1);
  if(!esito||esito[1]!=='ABBANDONO')throw new Error('Lo scenario missing deve terminare con ABBANDONO.');
 });
 await test(async()=>{
  const invalid=await run('invalid'),eof=await run('eof');
  if(!select(invalid.events,'AVVISO').length)throw new Error('Input non valido non diagnosticato.');
  const a=select(invalid.events,'ESITO').at(-1),b=select(eof.events,'ESITO').at(-1);
  if(!a||a[1]!=='IN_CORSO'||!b||b[1]!=='IN_CORSO')throw new Error('EOF deve terminare con IN_CORSO.');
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
 if(chapter.id==='cuore'||mode==='simulate')files=addFile(files,'GhiaccioIO.java',await getRuntimeFile('GhiaccioIO.java'));
 if(mode==='verify'){
  const harness=await getRuntimeFile('CheckHarness.java');
  const tests=(chapter.tests||[]).map((test,i)=>`test(${i},()->{${test.replaceAll('Class.forName(','clazz(')}});`).join('\n');
  files=addFile(files,'CheckHarness.java',harness.replace('// INSERT_BRIDGE',reflectionBridge(files)).replace('// INSERT_TESTS',keepProjectClasses(files)+'\n        '+tests));
  if(chapter.id==='cuore')files=addFile(files,'Scenario.java',await getRuntimeFile('Scenario.java'));
 }
 if(mode==='simulate')files=addFile(files,'Scenario.java',await getRuntimeFile('Scenario.java'));
 const compiled=await javaJob(files,'Main.java','',true);
 if(mode==='verify'&&compiled.code!==0&&harnessOnly(compiled.problems))return missingMembers(chapter,compiled.problems,prefix);
 if(compiled.code!==0||(compiled.problems||[]).some(x=>x.kind==='error'))return{compiled:false,ok:false,output:prefix+(compiled.output||'')+(compiled.problems?.length?'\n'+formatProblems(compiled.problems):''),tests:[],events:[],problems:compiled.problems||[]};
 if(mode==='compile')return{compiled:true,ok:true,output:prefix+'✓ Compilazione riuscita.\n',tests:[],events:[],problems:compiled.problems||[]};
 if(mode==='verify'&&chapter.id!=='cuore'){
  const result=await javaJob(files,'CheckHarness.java','',false);
  const tests=(chapter.tests||[]).map(()=>({ok:false,detail:'Test non completato.'}));
  for(const line of result.output.split(/\r?\n/)){if(!line.startsWith('@TEST\t'))continue;const[,i,ok,detail]=line.split('\t');if(tests[Number(i)])tests[Number(i)]={ok:ok==='OK',detail}}
  return{compiled:true,ok:result.code===0&&tests.every(x=>x.ok),output:prefix+'✓ Compilazione riuscita.\n',tests,events:[]};
 }
 if(mode==='verify'&&chapter.id==='cuore'){
  const result=await javaJob(files,'CheckHarness.java','',false);
  const methodTests=(chapter.tests||[]).map(()=>({ok:false,detail:'Test non completato.'}));
  for(const line of result.output.split(/\r?\n/)){if(!line.startsWith('@TEST\t'))continue;const[,i,ok,detail]=line.split('\t');if(methodTests[Number(i)])methodTests[Number(i)]={ok:ok==='OK',detail}}
  const tests=[...methodTests,...await finalChecks(files)];
  return{compiled:true,ok:result.code===0&&tests.every(x=>x.ok),output:prefix+'✓ Compilazione riuscita.\n',tests,events:[]};
 }
 let main=mode==='simulate'?'Scenario.java':'Main.java';
 if(mode==='run'){
  const candidates=[...new Set([payload.mainFile,'Main.java',...Object.keys(files)]).values()].filter(Boolean);
  main=candidates.find(name=>typeof files[name]==='string'&&/(?:public\s+static|static\s+public)\s+void\s+main\s*\(\s*(?:java\.lang\.)?String\s*(?:\[\s*\]|\.\.\.)\s*\w+/.test(files[name]));
  if(!main)return{compiled:true,ok:false,output:prefix+'✓ Compilazione riuscita.\nNessun metodo main trovato. Aggiungi public static void main(String[] args) a un file Java del progetto, poi premi Esegui.',tests:[],events:[]};
 }
 const input=(mode==='run'&&payload.stdin==null)||(mode==='simulate'&&payload.stdin===null)?null:payload.stdin||'';
 if(mode==='run'&&input===null)payload.onOutput?.('✓ Compilazione riuscita.\n');
 const result=await javaJob(files,main,input,false,{onOutput:payload.onOutput,onWaiting:payload.onWaiting,onEvent:payload.onEvent});
 const rawEvents=parseEvents(result.output),display=result.output.split(/\r?\n/).filter(line=>!line.startsWith('@JM\t')).join('\n');
 return{compiled:true,ok:result.code===0,output:prefix+display,tests:[],events:rawEvents,timeline:[{text:prefix},...parseTimeline(result.output)]};
}
window.JavaEngine={async health(){try{await Promise.all([loadScriptOnce(),loadManifest()]);return{ready:true,engine:'ExamLab Java · TeaVM/WebAssembly'}}catch(error){return{ready:false,engine:'Motore Java ExamLab non collegato',error:String(error.message||error)}}},execute,sendInput(text){activeWorker?.postMessage({type:'input',text:String(text)})},stop(){cancelled=true;stopActive?.()}};
