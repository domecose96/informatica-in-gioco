/* Java Missions adapter for the shared ExamLab Java runtime.
   It keeps the original {compiled,ok,output,tests,events} contract. */
'use strict';

const engineBase = new URL('./', document.currentScript?.src || document.baseURI);
const runtimeUrl = new URL('../../../exam-lab/vendor/java-runtime.js?v=010-2', engineBase);
const manifestUrl = new URL('halloween-missions.json', engineBase);
let runtimeLoad;
let manifestLoad;
let activeWorker;
let stopActive;
let cancelled=false;

function loadScriptOnce() {
  if (window.examJavaSource) return Promise.resolve(window.examJavaSource);
  if (runtimeLoad) return runtimeLoad;
  runtimeLoad = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.dataset.examlabJavaRuntime = 'true';
    script.src = runtimeUrl.href;
    const fail = message => { clearTimeout(timer); script.remove(); reject(new Error(message+' — '+runtimeUrl.href)); };
    const timer = setTimeout(() => fail('Timeout caricamento runtime Java'), 20000);
    script.onload = () => { clearTimeout(timer); if(window.examJavaSource) resolve(window.examJavaSource); else fail('Il runtime non ha esposto examJavaSource'); };
    script.onerror = () => fail('Impossibile caricare java-runtime.js');
    document.head.append(script);
  }).catch(error => {runtimeLoad=undefined;throw error;});
  return runtimeLoad;
}

function loadManifest() {
  if (!manifestLoad) manifestLoad = fetch(manifestUrl, {cache:'no-store'}).then(async r => {
    if (!r.ok) throw new Error('HTTP '+r.status);
    const data=await r.json();
    if(!Array.isArray(data)) throw new Error('Formato JSON non valido');
    return data;
  }).catch(error=>{manifestLoad=undefined;throw new Error('Manifest Halloween: '+manifestUrl.href+' — '+error.message);});
  return manifestLoad;
}

function makeWorker(source, job, timeoutMs=45000, hooks={}) {
  return new Promise((resolve, reject) => {
    const bootstrap = `self.onmessage=({data})=>{try{new Function(data)();}catch(error){postMessage({type:'error',text:String(error&&error.message||error)});}}`;
    const bootstrapUrl = URL.createObjectURL(new Blob([bootstrap], {type:'text/javascript'}));
    const worker = new Worker(bootstrapUrl);
    activeWorker = worker;
    const output = [];
    const problems = [];
    let displayBuffer = '';
    let eventBuffer = '';
    const streamEvents = text => {
      eventBuffer += text;
      const lines = eventBuffer.split(/\r?\n/);
      eventBuffer = lines.pop() || '';
      for (const line of lines) {
        const at = line.indexOf('@JM\t');
        if (at >= 0) hooks.onEvent?.(line.slice(at + 4).split('\t'));
      }
    };
    const streamDisplay = (text='', flush=false) => {
      displayBuffer += text;
      const lines = displayBuffer.split('\n');
      displayBuffer = lines.pop() || '';
      const visible = lines.map(line => {
        const at = line.indexOf('@JM\t');
        return at < 0 ? line+'\n' : line.slice(0, at);
      }).join('');
      if (visible) hooks.onOutput?.(visible);
      if (flush && displayBuffer) {
        if (!displayBuffer.startsWith('@JM\t')) hooks.onOutput?.(displayBuffer);
        displayBuffer = '';
      }
    };
    let timer = setTimeout(() => finish('timeout', 'Tempo massimo di esecuzione superato.'), timeoutMs);
    let finished = false;
    const finish = (kind, value) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      worker.terminate();
      if (activeWorker === worker) {activeWorker = null;stopActive=null;}
      URL.revokeObjectURL(bootstrapUrl);
      if (kind === 'ok') resolve({code:value, output:output.join(''), problems});
      else if (kind === 'timeout') resolve({code:124, output:output.join('')+'\n'+value, problems, timeout:true});
      else reject(new Error(value));
    };
    stopActive=()=>finish('timeout','Esecuzione interrotta dall’utente.');
    worker.onerror = event => finish('error', event.message || 'Errore del Worker Java.');
    worker.onmessage = ({data}) => {
      if (!data || finished) return;
      if (data.type === 'output') {
        const text = String(data.text || '');
        output.push(text);
        streamEvents(text);
        streamDisplay(text);
      }
      else if (data.type === 'problems') problems.push(...(data.items || []));
      else if (data.type === 'running') {
        clearTimeout(timer);
        timer = setTimeout(() => finish('timeout', 'Tempo massimo di esecuzione superato.'), 15000);
      } else if (data.type === 'waiting') {
        streamDisplay('', true);
        clearTimeout(timer);
        timer = setTimeout(() => finish('timeout', 'Tempo massimo di attesa superato.'), 300000);
        hooks.onWaiting?.();
      } else if (data.type === 'done') { streamDisplay('', true); finish('ok', Number(data.code) || 0); }
      else if (data.type === 'limit') finish('timeout', 'Limite di output superato.');
      else if (data.type === 'error') {
        const text = '\n'+String(data.text || 'Errore Java.')+'\n';
        output.push(text);
        streamDisplay(text, true);
        finish('ok', 1);
      }
    };
    worker.postMessage(source);
    worker.addEventListener('message', () => URL.revokeObjectURL(bootstrapUrl), {once:true});
    worker.postMessage(job);
  });
}

async function javaJob(files, main, input, check=false, hooks={}) {
  const source=await loadScriptOnce();
  if(cancelled)return {code:124,output:'Esecuzione interrotta dall’utente.',problems:[]};
  return makeWorker(source, {main, files, check, input}, 45000, hooks);
}

// Un print senza a capo ("Scelta: ") può precedere un evento sulla stessa riga: qui li si separa.
const splitEvents = text => String(text).replace(/([^\n])@JM\t/g, '$1\n@JM\t');
const parseEvents = text => splitEvents(text).split(/\r?\n/)
  .filter(line => line.startsWith('@JM\t'))
  .map(line => line.split('\t').slice(1));
// Preserve the exact stdout order for the automatic replay. Protocol records
// are never displayed as terminal text.
const parseTimeline = text => (String(text).match(/[^\n]*\n|[^\n]+$/g) || []).flatMap(line => {
  const at = line.indexOf('@JM\t');
  if (at < 0) return [{text:line}];
  return [...(at ? [{text:line.slice(0, at)}] : []), {event:line.slice(at + 4).replace(/\r?\n$/, '').split('\t')}];
});
const select=(list,key)=>list.filter(x=>x[0]===key);
const requireValue=(condition,message)=>{if(!condition)throw new Error(message)};
const WIN_INPUT='1\n1\n2\n1\n2\n2\n1\n3\n2\n1\n4\n2\n1\n5\n2\n1\n1\n4\n2\n1\n2\n4\n5\n1\n3\n4\n1\n1\n4\n4\n3\n1\n5\n4\n4\n5\n';
async function finalChecks(files){
 const results=[];
 const test=async fn=>{try{await fn();results.push({ok:true,detail:'Verifica superata'})}catch(error){results.push({ok:false,detail:String(error.message||error).slice(0,300)})}};
 const run=async input=>{const r=await javaJob(files,'Main.java',input,false);requireValue(r.code===0,'Esecuzione interrotta: '+r.output.slice(-200));return {events:parseEvents(r.output),output:r.output}};
 const state=r=>select(r.events,'STATO').at(-1)||[];
 const esito=r=>select(r.events,'ESITO').map(e=>e[1]).join(',');
 await test(async()=>{let r=await run('1\n99\n1\n2\n0\n');requireValue(select(r.events,'INIZIO').length===1,'Invia un solo evento INIZIO');requireValue(select(r.events,'STANZA').map(e=>e[1]).join(',')==='1','Navigazione: rifiuta indici fuori intervallo');requireValue(state(r)[1]==='1'&&state(r)[2]==='0'&&esito(r)==='ABBANDONO','Stato finale o abbandono non corretti')});
 await test(async()=>{let r=await run('1\n1\n2\n2\n3\n0\n');requireValue(select(r.events,'RACCOLTA').length===1,'Raccogli una sola volta per stanza');requireValue(state(r)[5]==='10000'&&state(r)[6]==='carillon:Carillon','Inventario/stato raccolte non coerenti');requireValue(r.output.includes('carillon'),'Mostra inventario in terminale')});
 await test(async()=>{let r=await run('1\n2\n2\n1\n1\n4\n2\n4\n1\n4\n0\n');requireValue(select(r.events,'CONSEGNA').length===1&&select(r.events,'RIFIUTO').length===0,'Consegna corretta e protezione degli oggetti assenti');requireValue(state(r)[2]==='0'&&state(r)[3]==='1'&&state(r)[4]==='10000'&&state(r)[6]==='','Aggiorna custode, inventario e errori')});
 await test(async()=>{let r=await run('1\n1\n2\n4\n1\n4\n1\n4\n1\n5\n');requireValue(select(r.events,'RIFIUTO').length===3&&esito(r)==='SCONFITTA','Tre consegne sbagliate devono terminare la partita');requireValue(state(r)[2]==='3'&&state(r)[3]==='0'&&state(r)[6]==='carillon:Carillon','Un rifiuto non modifica inventario o custode');requireValue(!select(r.events,'OROLOGIO').length,'Orologio ancora bloccato')});
 await test(async()=>{let early=await run('5\n0\n');requireValue(!select(early.events,'OROLOGIO').length&&esito(early)==='ABBANDONO','Non aprire il laboratorio prima dei cinque ricordi');let r=await run(WIN_INPUT);requireValue(select(r.events,'CONSEGNA').length===5&&state(r)[3]==='5'&&state(r)[4]==='11111'&&state(r)[6]==='','Attesi cinque ricordi restituiti e inventario vuoto');requireValue(select(r.events,'OROLOGIO').length===1&&esito(r)==='VITTORIA','Attiva l’orologio e comunica la vittoria')});
 return results;
}
const addFile = (files, name, source) => ({...files, [name]:source});
const getRuntimeFile = name => fetch(new URL('runtime/'+name, engineBase), {cache:'no-store'}).then(r => {
  if (!r.ok) throw new Error('Runtime di supporto non disponibile: '+name);
  return r.text();
});
const classNames = files => Object.keys(files)
  .filter(name => name.endsWith('.java') && !name.endsWith('/CheckHarness.java'))
  .map(name => name.split('/').pop().slice(0, -5))
  .filter(name => /^[A-Za-z_$][\w$]*$/.test(name));
const keepProjectClasses = files => {
  const refs = classNames(files).map(name => `${name}.class`).join(',');
  return `\n        Class<?>[] projectClasses = new Class<?>[]{${refs}};\n        if (System.currentTimeMillis() == Long.MIN_VALUE) System.out.println(projectClasses);\n`;
};
const reflectionBridge = files => {
  const cases = classNames(files).map(name => `if (n.equals("${name}")) return ${name}.class;`).join('\n        ');
  return `static Class<?> clazz(String n)throws Exception { ${cases} return Class.forName(n); }`;
};

async function execute(payload) {
  cancelled=false;
  const manifest = await loadManifest();
  const chapter = manifest.find(x => x.id === payload.chapter);
  const track = payload.track || 'basic', mode = payload.mode || 'verify';
  if (!chapter || !['basic','advanced'].includes(track) || !['verify','compile','run','simulate'].includes(mode)) throw new Error('Richiesta non valida.');
  if (!payload.files || typeof payload.files !== 'object') throw new Error('Progetto Java non valido.');
  let files = {...payload.files};
  const prefix = '$ javac progetto Java\n';
  const formatProblems = items => (items || []).map(x => `${x.kind === 'warning' ? 'Avviso' : 'Errore'} ${x.file || ''}:${x.line || 0}:${x.col || 0} — ${x.message || 'Diagnostica Java'}`).join('\n');
  if (chapter.id === 'finale' || mode === 'simulate') files = addFile(files, 'HollowIO.java', await getRuntimeFile('HollowIO.java'));
  if (mode === 'verify' && chapter.id !== 'finale') {
    const harness = await getRuntimeFile('CheckHarness.java');
    const tests = (chapter.tests || []).map((test, i) => `test(${i},()->{${test.replaceAll('Class.forName(', 'clazz(')}});`).join('\n');
    files = addFile(files, 'CheckHarness.java', harness
      .replace('// INSERT_BRIDGE', reflectionBridge(files))
      .replace('// INSERT_TESTS', keepProjectClasses(files)+'\n        '+tests));
  }
  const compiled = await javaJob(files, 'Main.java', '', true);
  if (compiled.code !== 0 || (compiled.problems || []).some(x => x.kind === 'error')) return {compiled:false,ok:false,output:prefix+(compiled.output || '')+(compiled.problems?.length ? '\n'+formatProblems(compiled.problems) : ''),tests:[],events:[],problems:compiled.problems || []};
  if (mode === 'compile') return {compiled:true,ok:true,output:prefix+'✓ Compilazione riuscita.\n',tests:[],events:[],problems:compiled.problems || []};
  if (mode === 'verify' && chapter.id !== 'finale') {
    const result = await javaJob(files, 'CheckHarness.java', '', false);
    const tests = (chapter.tests || []).map(() => ({ok:false,detail:'Test non completato.'}));
    for (const line of result.output.split(/\r?\n/)) {
      if (!line.startsWith('@TEST\t')) continue;
      const [, i, ok, detail] = line.split('\t');
      if (tests[Number(i)]) tests[Number(i)] = {ok:ok === 'OK',detail};
    }
    return {compiled:true,ok:result.code === 0 && tests.every(x=>x.ok),output:prefix+'✓ Compilazione riuscita.\n',tests,events:[]};
  }
  if (mode === 'verify' && chapter.id === 'finale') {
    const tests = await finalChecks(files, track);
    return {compiled:true,ok:tests.every(x=>x.ok),output:prefix+'✓ Compilazione riuscita.\n',tests,events:[]};
  }
  let main = 'Main.java';
  if (mode === 'run') {
    const candidates = [...new Set([payload.mainFile, 'Main.java', ...Object.keys(files)].filter(Boolean))];
    main = candidates.find(name => typeof files[name] === 'string'
      && /(?:public\s+static|static\s+public)\s+void\s+main\s*\(\s*(?:java\.lang\.)?String\s*(?:\[\s*\]|\.\.\.)\s*\w+/.test(files[name]));
    if (!main) return {
      compiled: true,
      ok: false,
      output: prefix + '✓ Compilazione riuscita.\nNessun metodo main trovato. Aggiungi public static void main(String[] args) a un file Java del progetto, poi premi Esegui.',
      tests: [], events: []
    };
  }
  const input = (mode === 'run' && payload.stdin == null) || (mode === 'simulate' && payload.stdin === null)
    ? null
    : payload.stdin || (mode === 'simulate' ? WIN_INPUT : '');
  if (mode === 'run' && input === null) payload.onOutput?.('✓ Compilazione riuscita.\n');
  const result = await javaJob(files, main, input, false, {
    onOutput: payload.onOutput,
    onWaiting: payload.onWaiting,
    onEvent: payload.onEvent
  });
  const rawEvents = parseEvents(result.output);
  const display = splitEvents(result.output).split(/\r?\n/).filter(line => !line.startsWith('@JM\t')).join('\n');
  return {compiled:true,ok:result.code === 0,output:prefix+display,tests:[],events:rawEvents,timeline:[{text:prefix},...parseTimeline(result.output)]};
}

window.JavaEngine = {
  async health() {
    try { await Promise.all([loadScriptOnce(),loadManifest()]); return {ready:true,engine:'ExamLab Java · TeaVM/WebAssembly'}; }
    catch (error) { return {ready:false,engine:'Motore Java ExamLab non collegato',error:String(error.message || error)}; }
  },
  execute,
  sendInput(text) { activeWorker?.postMessage({type:'input',text:String(text)}); },
  stop() { cancelled=true;stopActive?.(); }
};
