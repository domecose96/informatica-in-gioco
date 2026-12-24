/* node universe/tests/verifica.cjs · controlla dati, collegamenti e lettura dei progressi, senza browser. */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const qui = path.join(__dirname, '..'), sito = path.join(qui, '..'), leggi = f => fs.readFileSync(path.join(sito, f), 'utf8');
const memoria = {}, c = { window: {}, console, localStorage: { getItem: k => memoria[k] ?? null } }; vm.createContext(c);
for (const f of ['dati/conteggi.js', 'dati/distretti.js', 'scripts/progressi.js']) vm.runInContext(fs.readFileSync(path.join(qui, f), 'utf8'), c);
const D = c.window.UNIVERSE_DATI, P = c.window.UniverseProgressi, ids = new Set(D.distretti.map(d => d.id)), contenuti = D.distretti.flatMap(d => d.contenuti), propri = new Set(contenuti.map(x => x.id).filter(Boolean));
assert.equal(ids.size, D.distretti.length, 'id dei distretti ripetuti');
for (const campo of ['cella', 'cellaVerticale']) assert.equal(new Set(D.distretti.map(d => (d[campo] || d.cella).join())).size, D.distretti.length, 'due distretti nella stessa ' + campo);
for (const x of contenuti) { if (x.rif) { assert(propri.has(x.rif), 'rif sconosciuto: ' + x.rif); continue; } for (const k of x.prossimamente ? ['immagine'] : ['link', 'immagine', 'programma']) if (x[k]) assert(fs.existsSync(path.join(sito, x[k])), `file mancante: ${x[k]}`); if (x.progresso) assert(P.lettori[x.progresso], 'lettore mancante: ' + x.progresso); }
for (const l of D.collegamenti) assert(ids.has(l.da) && ids.has(l.a) && l.motivo, 'collegamento non valido');
for (const f of D.distretti.flatMap(d => d.inArrivo || [])) if (f.distretto) assert(ids.has(f.distretto));
/* la città 3D deve corrispondere ai dati: altrimenti va rigenerata con tools/blender/citta.py */
vm.runInContext(fs.readFileSync(path.join(qui, 'modelli/citta.js'), 'utf8'), c); const B = c.window.UNIVERSE_CITTA;
for (const d of D.distretti) { assert(B.celle[d.id], 'manca il modello 3D di ' + d.id); assert.equal(B.celle[d.id].join(), d.cella.join(), 'cella diversa dal modello 3D: ' + d.id); }
for (const f of ['modelli/luci-4096.js', 'modelli/luci-2048.js', 'vendor/three.min.js']) assert(fs.existsSync(path.join(qui, f)), 'file mancante: ' + f);
/* i conteggi devono essere quelli dei corsi e dei giochi di adesso, e gli stessi della home */
const { conta, attuali } = require('../tools/conteggi.cjs'), { nuovi, errori } = conta(), N = attuali(); assert.equal(errori.join(), '');
for (const k in nuovi) assert.equal(JSON.stringify(N[k]), JSON.stringify(nuovi[k]), `${k} è cambiato: esegui node universe/tools/conteggi.cjs`);
const home = leggi('home/assets/scripts/percorso.js'), prendi = n => vm.runInNewContext(home.match(new RegExp('const ' + n + ' = (\\[[\\s\\S]*?\\]);\\r?\\n'))[1]), uguali = (a, b, m) => assert.equal(JSON.stringify(a), JSON.stringify(b), m);
uguali(N.sql.map(l => l[0]), prendi('SQL_ORDINE'), 'lezioni SQL diverse nella home'); uguali(N.assembly.map(l => [l[0], l[1] ? 1 : 0]), prendi('ASSEMBLY').map(l => [l[0], l[2]]), 'lezioni Assembly diverse nella home'); if (/const GIT = \[/.test(home)) uguali(N.git.map(l => l[0]), prendi('GIT').map(l => l[0]), 'lezioni Git diverse nella home');
/* date e salvataggi delle missioni: quelli del catalogo */
const tutti = P.prepara(D); assert(!tutti.concat(D.distretti).some(x => /[{}]/.test(x.testo || x.descrizione)), 'numero mancante in un testo');
for (const m of N.missioni) {
  assert(fs.existsSync(path.join(sito, m.link)) && fs.existsSync(path.join(sito, m.immagine)), 'file mancante: ' + m.id);
  const ids = Array.isArray(m.capitoli) ? m.capitoli : Array.from({ length: m.capitoli }, (_, i) => 'c' + i); assert.equal(P.leggi('missione-' + m.id).fatte, 0); memoria[m.chiave] = JSON.stringify({ completed: ids }); const p = P.leggi('missione-' + m.id); assert(p.finito && p.totale === ids.length, 'progressi diversi: ' + m.id);
}
for (const c of tutti.filter(c => c.prossimamente)) assert.equal(c.aperto, false, 'deve restare chiuso: ' + c.id);
/* luci: zero senza progressi, uno a tutto finito; i contenuti ancora chiusi non contano */
{ const tieni = { ...memoria }; for (const k in memoria) delete memoria[k]; const di = id => { const d = D.distretti.find(x => x.id === id); return P.luce({ contenuti: d.contenuti.map(x => ({ ...x, aperto: !x.dal })) }); };
  for (const d of D.distretti) { const l = di(d.id); assert(l === null || l === 0, 'luce senza progressi: ' + d.id); } assert.equal(di('examlab-hq'), null);
  memoria['domecose-git-corso-v1'] = JSON.stringify({ fatti: Object.fromEntries(N.git.map(l => [l[0] + ':practice', true])) }); assert.equal(di('version-control'), .5);
  const { capitoli, ultimo: [parte, n] } = N.rete, rete = x => { memoria['rete-zero-city-v2'] = JSON.stringify({ highestChapter: capitoli, ...x }); return di('network-city'); };
  assert.equal(rete(), (capitoli - 1) / capitoli); assert.equal(rete({ [parte]: { field: Array.from({ length: n + 1 }, () => ({ complete: true })) } }), 1);
  if (n) assert(rete({ [parte]: { field: Array.from({ length: n + 1 }, (_, i) => i ? { complete: true } : null) } }) < 1, 'il finale non è completo se manca un intervento');
  memoria['ao-case-progress-v1'] = String(N.archivio.casi); assert.equal(di('data-district'), .5); for (const k in memoria) delete memoria[k]; Object.assign(memoria, tieni); }
/* salvataggi rovinati: nessun errore, nessun numero inventato */
for (const k of ['dilum-sql-course-v3', 'dc-assembly-course-v18', 'domecose-git-corso-v1', 'rete-zero-city-v2', 'ao-case-progress-v1']) memoria[k] = '{rotto';
for (const n of ['sql', 'assembly', 'git', 'archivio-ombra']) assert.equal(P.leggi(n).fatte, 0); assert.equal(P.leggi('rete-zero'), null);
console.log(`Tutto a posto: ${ids.size} distretti, ${propri.size} contenuti, ${D.collegamenti.length} collegamenti.`);
