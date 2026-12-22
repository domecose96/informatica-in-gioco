/* Java Missions adapter for the shared ExamLab Java runtime.
   It keeps the original {compiled,ok,output,tests,events} contract. */
'use strict';

const engineBase = new URL('./', document.currentScript?.src || document.baseURI);
const runtimeUrl = new URL('../../../exam-lab/vendor/java-runtime.js?v=010-2', engineBase);
const manifestUrl = new URL('missions.json', engineBase);
let runtimeLoad;
let manifestLoad;
let activeWorker;

function loadScriptOnce() {
  if (window.examJavaSource) return Promise.resolve(window.examJavaSource);
  if (runtimeLoad) return runtimeLoad;
  runtimeLoad = new Promise((resolve, reject) => {
    const old = document.querySelector('script[data-examlab-java-runtime]');
    if (old) {
      old.addEventListener('load', () => resolve(window.examJavaSource), {once:true});
      old.addEventListener('error', () => reject(new Error('Runtime Java ExamLab non disponibile.')), {once:true});
      return;
    }
    const script = document.createElement('script');
    script.dataset.examlabJavaRuntime = 'true';
    script.src = runtimeUrl.href;
    script.onload = () => window.examJavaSource
      ? resolve(window.examJavaSource)
      : reject(new Error('Il runtime Java ExamLab non ha esposto il Worker.'));
    script.onerror = () => reject(new Error('Impossibile caricare il runtime Java condiviso di ExamLab.'));
    document.head.append(script);
  });
  return runtimeLoad;
}

function loadManifest() {
  if (!manifestLoad) manifestLoad = fetch(manifestUrl, {cache:'no-store'}).then(r => {
    if (!r.ok) throw new Error('Definizioni delle missioni non disponibili.');
    return r.json();
  });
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
      if (activeWorker === worker) activeWorker = null;
      URL.revokeObjectURL(bootstrapUrl);
      if (kind === 'ok') resolve({code:value, output:output.join(''), problems});
      else if (kind === 'timeout') resolve({code:124, output:output.join('')+'\n'+value, problems, timeout:true});
      else reject(new Error(value));
    };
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
  return makeWorker(await loadScriptOnce(), {main, files, check, input}, 45000, hooks);
}

// Un print senza a capo ("Scelta: ") può precedere un evento sulla stessa riga: qui li si separa.
const splitEvents = text => String(text).replace(/([^\n])@JM\t/g, '$1\n@JM\t');
const parseEvents = text => splitEvents(text).split(/\r?\n/)
  .filter(line => line.startsWith('@JM\t'))
  .map(line => line.split('\t').slice(1));
const parseTimeline = text => (String(text).match(/[^\n]*\n|[^\n]+$/g) || []).flatMap(line => {
  const at = line.indexOf('@JM\t');
  if (at < 0) return [{text:line}];
  return [...(at ? [{text:line.slice(0, at)}] : []), {event:line.slice(at + 4).replace(/\r?\n$/, '').split('\t')}];
});
const select = (list, key) => list.filter(e => e[0] === key);
const state = e => [e[1], ...e.slice(2,6).map(Number)];
const outcome = list => select(list, 'ESITO').map(e => e[1]);
const requireValue = (condition, message) => { if (!condition) throw new Error(message); };

async function scenarioResult(files, mode, input) {
  const source = (files['Scenario.java'] || '').replace(
    'String mode=args.length==0?"demo":args[0];',
    `String mode=${JSON.stringify(mode)};`
  );
  const result = await javaJob({...files, 'Scenario.java':source}, 'Scenario.java', input, false);
  if (result.code !== 0) throw new Error(result.output || 'Esecuzione dello scenario interrotta.');
  return {events:parseEvents(result.output), output:result.output};
}

async function scenario(files, mode, input) {
  return (await scenarioResult(files, mode, input)).events;
}

async function finalChecks(files, track) {
  const results = [];
  const test = async fn => {
    try { await fn(); results.push({ok:true, detail:'Verifica superata'}); }
    catch (error) { results.push({ok:false, detail:String(error.message || error).slice(0,500)}); }
  };
  const run = (mode, input) => scenario(files, mode, input);
  await test(async () => {
    let es = await run('magic', '5\n'), a = state(select(es, 'INIZIO')[0]);
    requireValue(a[0] === '20:00' && a[1] === 0 && a[3] === 0 && a[4] === 8, 'Avvio atteso: 20:00, zero consegnati, otto regali.');
    requireValue(track === 'basic' ? a[2] === 100 : a[2] >= 70 && a[2] <= 100, 'Energia iniziale non valida.');
    requireValue(select(es, 'REGALO').length === 8, 'Invia gli otto regali al gioco.');
    const main = await javaJob(files, 'Main.java', '5\n');
    requireValue(main.code === 0 && select(parseEvents(main.output), 'REGALO').length === 8, 'main() deve avviare la partita con otto regali.');
  });
  await test(async () => {
    const result = await scenarioResult(files, 'normal', '1\n3\n1\n2\n1\n1\n1\n1\n');
    const es = result.events, ds = select(es, 'CONSEGNA').map(state);
    requireValue(JSON.stringify(select(es, 'PACCO').map(e=>e[1])) === JSON.stringify(['Nora','Mia','Luca','Leo']), 'Permetti di scegliere i regali in un ordine diverso da quello della lista.');
    requireValue(['1. Luca - RegaloNormale','2. Mia - RegaloGigante','3. Nora - RegaloMagico'].every(x=>result.output.includes(x)), 'Mostra l’elenco numerato con le caratteristiche dei regali disponibili.');
    requireValue(ds.length === 4, 'Attese quattro consegne.');
    requireValue(JSON.stringify(ds.map(d=>d[1])) === JSON.stringify([0,24,34,58]), 'Tempo di consegna non coerente con le sottoclassi.');
    requireValue(JSON.stringify(ds.map(d=>d.slice(3))) === JSON.stringify([[1,3],[2,2],[3,1],[4,0]]), 'Aggiorna i contatori e rimuovi il regalo selezionato.');
    requireValue(ds[3][0] === '20:58' && JSON.stringify(outcome(es)) === JSON.stringify(['VITTORIA']), 'Esito o orario finale non validi.');
    if (track === 'basic') requireValue(JSON.stringify(ds.map(d=>d[2])) === JSON.stringify([100,78,68,60]), 'Aggiorna l’energia usando il consumo polimorfico.');
  });
  await test(async () => {
    const es = await run('energy', '1\n1\n'.repeat(5)+'2\n3\n5\n'), rs = select(es,'RIPOSO'), ds = select(es,'CONSEGNA');
    requireValue(rs.length === 1 && ds.length < 5, 'Una consegna senza energia deve essere impedita.');
    requireValue(select(es,'AVVISO').length > 0, 'Mostra un avviso per energia insufficiente.');
    const prev = state(ds.at(-1)), now = state(rs[0]);
    requireValue(now[1] === prev[1] + 20 && now[3] === prev[3] && now[4] === prev[4], 'Il riposo dura 20 minuti e non consegna regali.');
    requireValue(now[2] === Math.min(100, prev[2] + 40), 'Il riposo deve recuperare 40 punti, massimo 100.');
  });
  await test(async () => {
    const es = await run('normal', '3\n4\n5\n');
    requireValue(select(es,'STATO').length > 0 && select(es,'ELENCO').length >= 2, 'Implementa visualizza situazione ed elenco.');
    requireValue(JSON.stringify(outcome(es)) === JSON.stringify(['ABBANDONO']) && !select(es,'CONSEGNA').length, 'Il menu non rispetta situazione, elenco e abbandono.');
    const invalid = await run('normal', '1\n99\n3\n5\n');
    const finalState = state(select(invalid,'FINE')[0]);
    requireValue(!select(invalid,'CONSEGNA').length && select(invalid,'AVVISO').some(e=>e[1].includes('Numero')), 'Rifiuta un numero che non corrisponde a un regalo disponibile.');
    requireValue(finalState[1] === 0 && finalState[3] === 0 && finalState[4] === 4, 'Una scelta non valida non deve modificare la partita.');
  });
  await test(async () => {
    let es = await run('deadline', '2\n'.repeat(12));
    requireValue(JSON.stringify(outcome(es)) === JSON.stringify(['SCONFITTA']), 'Alla mezzanotte, con regali residui, la partita deve terminare.');
    let end = state(select(es,'FINE')[0]);
    requireValue(end[0] === '00:00' && end[1] === 240, 'Mezzanotte: 240 minuti.');
    es = await run('late', '2\n'.repeat(11)+'1\n1\n');
    end = state(select(es,'FINE')[0]);
    requireValue(JSON.stringify(outcome(es)) === JSON.stringify(['SCONFITTA']) && !select(es,'PACCO').length, 'Una consegna che supera la mezzanotte deve fallire senza rimuovere il regalo.');
    requireValue(end[1] === 220 && end[3] === 0 && end[4] === 1, 'Il tentativo fuori tempo non deve aggiornare l’orario o i contatori.');
    es = await run('midnight', ('1\n1\n').repeat(7)+'2\n'.repeat(11)+'1\n1\n');
    requireValue(JSON.stringify(outcome(es)) === JSON.stringify(['VITTORIA']), 'Ultima consegna esattamente a mezzanotte: vittoria.');
    end = state(select(es,'FINE')[0]);
    requireValue(end[0] === '00:00' && end[1] === 240, 'Verifica il caso limite.');
  });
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
  const manifest = await loadManifest();
  const chapter = manifest.find(x => x.id === payload.chapter);
  const track = payload.track || 'basic', mode = payload.mode || 'verify';
  if (!chapter || !['basic','advanced'].includes(track) || !['verify','compile','run','simulate'].includes(mode)) throw new Error('Richiesta non valida.');
  if (!payload.files || typeof payload.files !== 'object') throw new Error('Progetto Java non valido.');
  let files = {...payload.files};
  const prefix = '$ javac progetto Java\n';
  const formatProblems = items => (items || []).map(x => `${x.kind === 'warning' ? 'Avviso' : 'Errore'} ${x.file || ''}:${x.line || 0}:${x.col || 0} — ${x.message || 'Diagnostica Java'}`).join('\n');
  if (chapter.id === 'finale' || mode === 'simulate') files = addFile(files, 'MissioneIO.java', await getRuntimeFile('MissioneIO.java'));
  if (mode === 'verify' && chapter.id !== 'finale') {
    const harness = await getRuntimeFile('CheckHarness.java');
    const tests = (chapter.tests || []).map((test, i) => `test(${i},()->{${test.replaceAll('Class.forName(', 'clazz(')}});`).join('\n');
    files = addFile(files, 'CheckHarness.java', harness
      .replace('// INSERT_BRIDGE', reflectionBridge(files))
      .replace('// INSERT_TESTS', keepProjectClasses(files)+'\n        '+tests));
  }
  if ((chapter.id === 'finale' && mode === 'verify') || mode === 'simulate') files = addFile(files, 'Scenario.java', await getRuntimeFile('Scenario.java'));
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
    if (!/\bLocalTime\b/.test(payload.files['Main.java'] || '') || !/\bDateTimeFormatter\b/.test(payload.files['Main.java'] || '')) tests[0] = {ok:false,detail:'Usa LocalTime e DateTimeFormatter come da consegna.'};
    return {compiled:true,ok:tests.every(x=>x.ok),output:prefix+'✓ Compilazione riuscita.\n',tests,events:[]};
  }
  let main = mode === 'simulate' ? 'Scenario.java' : 'Main.java';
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
    : payload.stdin || (mode === 'simulate' ? '1\n1\n1\n2\n1\n1\n1\n2\n1\n1\n1\n5\n' : '');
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
  stop() { activeWorker?.terminate(); activeWorker = null; }
};
