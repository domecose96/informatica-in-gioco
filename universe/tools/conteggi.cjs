/* Conta lezioni, livelli, capitoli, quadri e casi leggendo i file dei corsi e dei giochi, e scrive dati/conteggi.js.
   node universe/tools/conteggi.cjs                aggiorna dati/conteggi.js
   node universe/tools/conteggi.cjs --controlla    dice solo se è da aggiornare
   node universe/tools/conteggi.cjs --in cartella  scrive conteggi.js in un'altra cartella (lo usa la pubblicazione)
   Se un file non si riesce a leggere resta il conteggio di prima, con un avviso: la pubblicazione non si ferma. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const qui = path.join(__dirname, '..'), FILE = path.join(qui, 'dati', 'conteggi.js');

function conta(sito = path.join(qui, '..')) {
  const leggi = f => fs.readFileSync(path.join(sito, f), 'utf8'), esegui = (testo, mondo = {}) => { const c = vm.createContext({ console, ...mondo }); return { c, valore: vm.runInContext(testo, c, { timeout: 8000 }) }; };
  const trova = (testo, regola, cosa) => { const m = testo.match(regola); if (!m) throw new Error('non trovo ' + cosa); return m[1]; };
  /* di ogni lezione: id e attività che la completano (p esercitazione, c sfida, niente se è solo da leggere) */
  const lezione = l => [l.id, (l.practice || l.esercitazione ? 'p' : '') + (l.challenge || l.sfida ? 'c' : '')];
  const lettori = {
    sql() { const doc = { documentElement: { lang: 'it' } }, m = { document: doc, localStorage: { getItem: () => null }, navigator: { language: 'it' }, location: { search: '', href: 'https://x/' }, URLSearchParams, URL }; m.window = m; return esegui(['i18n', 'engine', 'lessons'].map(f => leggi(`lezioni/sql/${f}.js`)).join('\n;') + '\n;lessons', m).valore.map(lezione); },
    assembly() { const m = {}; m.window = m; esegui(leggi('lezioni/assembly/corso-v2.js'), m); return m.CORSO_V2.lessons.map(lezione); },
    git() { if (!fs.existsSync(path.join(sito, 'lezioni/git/lezioni.js'))) return attuali().git; /* corso non ancora pubblicato: resta l'ultimo conteggio */ return require(path.join(sito, 'lezioni/git/lezioni.js')).lezioni.map(l => [l.id, 'pc']); },
    robot() { const v = esegui(leggi('giochi/programma-il-robot/robot-revision-content.js') + '\n;' + leggi('giochi/programma-il-robot/robot-levels.js') + '\n;ROBOT_LEVELS', { ROBOT_TEACHER_TEXT: {}, window: {}, document: undefined }).valore; return v.map(l => l.progressKey); },
    atelier() { const t = leggi('giochi/atelier-java/atelier.js'), b = trova(t, /const frames = \[([\s\S]*?)\n\];/, 'i quadri'); return [...b.matchAll(/(completedKey|storagePrefix): '([^']+)'/g)].map(m => m[1] === 'completedKey' ? m[2] : m[2] + ':completed'); },
    archivio() { const t = leggi('giochi/archivio-ombra/app.js'), casi = esegui('(' + trova(t, /const investigationNumbers = (\{[^}]*\})/, 'i casi') + ')').valore; return { casi: Math.max(...Object.values(casi)), partite: ['training', ...Object.keys(casi)] }; },
    /* l'ultimo capitolo è quello con il numero più alto tra i corsi del gioco: è finito quando lo sono tutte le sue missioni; il finale conta come un capitolo, ma nei testi ha il suo nome */
    rete() {
      const dove = 'giochi/rete-zero/', t = leggi(dove + 'game.js'), capitoli = +trova(t, /raw\.highestChapter<=(\d+)/, 'i capitoli');
      const c = [...t.matchAll(/\bnumber:(\d+),\s*key:'(\w+)',\s*rules:(\w+)/g)].find(m => +m[1] === capitoli); if (!c) throw new Error('non trovo il capitolo ' + capitoli);
      const nome = trova(t, new RegExp(`[ ,]${c[3]}=(RZ\\w+)`), 'le regole dell’ultimo capitolo'), file = fs.readdirSync(path.join(sito, dove)).filter(f => f.endsWith('.js') && f !== 'game.js').map(f => leggi(dove + f)), m = vm.createContext({ console });
      /* carica il modulo e, quando gliene serve un altro, prima quello */
      const carica = (n, giri = 0) => {
        const f = file.find(x => new RegExp(`(root|window|globalThis)\\.${n}\\s*=[^=]`).test(x)); if (!f || giri > 12) throw new Error('non trovo ' + n);
        for (const [, altro] of f.matchAll(/=\s*root\.(RZ\w+)/g)) if (altro !== n && !m[altro]) carica(altro, giri + 1);
        try { vm.runInContext(f, m, { timeout: 8000 }); } catch (e) { const manca = /^(\w+) is not defined/.exec(e.message)?.[1]; if (!manca) throw e; carica(manca, giri + 1); carica(n, giri + 1); }
      };
      carica(nome); const n = m[nome]?.missions?.length; if (!n) throw new Error('non trovo le missioni di ' + nome); return { capitoli, ultimo: [c[2], n - 1], finale: c[2] === 'finale' };
    },
    missioni() { return JSON.parse(JSON.stringify(esegui('(' + trova(leggi('giochi/java-missions/catalogo.js'), /const ADVENTURES = (\[[\s\S]*?\n\]);/, 'le missioni') + ')').valore)).map(m => ({ id: m.id, titolo: m.title, testo: m.description, link: 'giochi/java-missions/' + m.href, immagine: 'giochi/java-missions/' + m.cover, dal: m.releaseAt, argomenti: m.topics, chiave: m.storageKey, capitoli: m.chapterIds || m.chapters })); }
  };
  const nuovi = {}, errori = [];
  for (const [nome, f] of Object.entries(lettori)) try { const v = JSON.parse(JSON.stringify(f())); if (Array.isArray(v) && !v.length) throw new Error('elenco vuoto'); nuovi[nome] = v; } catch (e) { errori.push(`${nome}: ${e.message}`); }
  return { nuovi, errori };
}
const attuali = () => { const w = {}; try { vm.runInNewContext(fs.readFileSync(FILE, 'utf8'), { window: w }); } catch {} return JSON.parse(JSON.stringify(w.UNIVERSE_CONTEGGI || {})); };
const scrivi = d => '/* Generato da tools/conteggi.cjs, che legge corsi e giochi: non modificare a mano. */\nwindow.UNIVERSE_CONTEGGI = {\n' + Object.entries(d).map(([k, v]) => `  ${k}: ${JSON.stringify(v)}`).join(',\n') + '\n};\n';
module.exports = { conta, attuali, scrivi };

if (require.main === module) {
  const { nuovi, errori } = conta(), prima = attuali(), uniti = { ...prima, ...nuovi }, dove = process.argv.indexOf('--in'), diversi = Object.keys(uniti).filter(k => JSON.stringify(uniti[k]) !== JSON.stringify(prima[k]));
  for (const e of errori) console.warn('Avviso, conteggio non aggiornato · ' + e);
  if (process.argv.includes('--controlla')) { console.log(diversi.length ? 'Da aggiornare: ' + diversi.join(', ') : 'Conteggi aggiornati.'); process.exitCode = diversi.length || errori.length ? 1 : 0; }
  else { fs.writeFileSync(dove > 0 ? path.join(process.argv[dove + 1], 'conteggi.js') : FILE, scrivi(uniti)); console.log(diversi.length ? 'Aggiornati: ' + diversi.join(', ') : 'Nessun cambiamento.'); }
}
