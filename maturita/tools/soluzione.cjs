/* Crea il PDF della soluzione: node tools/soluzione.cjs <id>. Serve playwright-core; CHROMIUM indica il browser.
   Prende ipotesi, schemi, query e codice da tracce/<id>.js e il resto da tools/soluzioni/<id>/.
   Se c’è tools/soluzioni/<id>/punti.js, le parti sono quelle elencate lì (Sistemi e reti 2016, 2018 e 2024).
   Per Sistemi e reti 2026 il progetto d’esempio è in tools/soluzioni/<id>/stato.js. */
const fs = require('fs'), path = require('path'), vm = require('vm'), { pathToFileURL } = require('url');
const { chromium } = require('playwright-core');
const id = process.argv[2], base = path.join(__dirname, '..'), extra = f => fs.readFileSync(path.join(__dirname, 'soluzioni', id, f), 'utf8').trim();
global.window = global;
vm.runInThisContext(fs.readFileSync(path.join(base, `tracce/${id}.js`), 'utf8'));
vm.runInThisContext(fs.readFileSync(path.join(base, 'tracce/indice.js'), 'utf8'));
const pdfUfficiale = window.INDICE_TRACCE.find(t => t.id === id).pdf;
const T = window.TRACCE[id], tutte = T.fasi.flatMap((f, i) => f.attivita.map((a, j) => ({ ...a, i, j })));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pre = s => `<pre>${esc(s)}</pre>`, // i blocchi brevi non si spezzano tra due pagine
  interi = h => h.replace(/<pre>([\s\S]*?)<\/pre>/g, (m, c) => c.split('\n').length < 32 ? `<pre class="intero">${c}</pre>` : m), prima = f => tutte.find(f);
const scelte = a => `<table><tbody>${a.domande.map(q => { const o = q.opzioni.find(x => x.esito === 'ok'); return `<tr><td>${esc(q.t)}</td><td><b>${esc(o.t)}.</b> ${esc(o.e)}</td></tr>`; }).join('')}</tbody></table>`;
// Tracce di Sistemi e reti: il progetto d’esempio (stato.js) si carica nel percorso, si controlla con Verifica e se ne copiano gli schemi.
async function partiReti(p) {
  const E = require(path.join(__dirname, 'soluzioni', id, 'stato.js')), A = t => tutte.find(a => a.tipo === t), di = k => tutte.find(a => a.id === k), vuota = { testi: {}, tentativi: 1, aiuti: 0, q: 0, scelte: {} };
  const app = tutte.find(a => a.tipo === 'apparati' && a.rete), rete = A('rete'), prot = A('tabella'), conti = A('calcolo'), acc = A('percorsi'), ipo = tutte.find(a => a.ipotesi), n = k => E.apparati[k] || 1;
  const piu = rete.apparati.flatMap(a => Array.from({ length: app.scelte.find(x => x.id === a.id).posti ? E.apparati[a.id] || 0 : 1 }, (_, i) => [i ? `${a.id} ${i + 1}` : a.id, a.ok.split('|')]));
  const att = { [app.id]: { ...vuota, scelte: E.apparati }, [rete.id]: { ...vuota, dove: Object.fromEntries(piu.map(([k, v]) => [k, v[0]])), canale: Object.fromEntries(piu.map(([k, v]) => [k, v[1]])) },
    [A('indirizzi').id]: { ...vuota, reti: E.reti }, sede: { ...vuota, scelte: E.sede, iniziata: true }, linea: { ...vuota, scelte: E.linea, iniziata: true }, [conti.id]: { ...vuota, num: E.banda },
    [ipo.id]: { ...vuota, scelte: ipo.domande.map(q => q.opzioni.findIndex(o => o.esito === 'ok')) },
    [prot.id]: { ...vuota, celle: Object.fromEntries(prot.voci.map(v => [v.id, Object.fromEntries(prot.colonne.map(c => [c.k, v[c.k].ok]))])) }, [acc.id]: { ...vuota, ordini: Object.fromEntries(acc.voci.map(v => [v.id, v.passi.flatMap((x, i) => x.no ? [] : [i])])) } };
  await p.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) {} }, ['domecose-traccia-' + id, JSON.stringify({ fase: app.i, qui: app.j, att })]);
  await p.goto(pathToFileURL(path.join(base, 'index.html')) + '#' + id); await p.waitForSelector('#attivita button');
  const svg = {};
  for (const a of [app, rete, A('reti'), A('indirizzi'), prot, di('sede'), di('linea'), conti, acc]) {
    await p.evaluate(([f, j]) => { document.querySelectorAll('#fasi button')[f].click(); document.querySelectorAll('#attivita button')[j].click(); document.getElementById('verifica').click(); }, [a.i, a.j]);
    const [tono, m] = await p.evaluate(() => [document.getElementById('fascia').className, document.getElementById('riscontro').textContent]);
    if (!/bene/.test(tono)) throw new Error(`Il progetto d’esempio non passa «${a.nome}»: ${m}`);
    svg[a.id] = await p.evaluate(() => document.querySelector('#lavoro .disegno>svg')?.outerHTML);
  }
  const fig = k => `<div class="er rete">${svg[k]}</div>`, tab = (testa, righe) => `<table><thead><tr>${testa.map(t => `<th>${esc(t)}</th>`).join('')}</tr></thead><tbody>${righe.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`, nome = a => esc(a.t || a.id);
  const c = { n, ip: Object.fromEntries(ipo.domande.map(q => [q.chiave, q.opzioni.find(o => o.esito === 'ok').valore])), ha: (a, x) => !!E[a]?.[x], scrivi: x => x.toLocaleString('it-IT', { maximumFractionDigits: x < 1 ? 3 : x < 100 ? 1 : 0 }), x: k => Object.fromEntries(conti.voci.find(v => v.id === k).campi.map(f => [f.k, +E.banda[k][f.k].replace(',', '.')])) };
  c.r = k => conti.voci.find(v => v.id === k).calcola(c, c.x(k));
  return [
    ['Ipotesi aggiuntive', scelte(ipo)],
    ['Punto 1: la rete del cantiere', `<p>L’esempio è un cantiere medio.</p>${fig(rete.id)}<h3>Apparati</h3>${tab(['Apparato', 'Quanti', 'Perché'], app.scelte.filter(a => E.apparati[a.id]).map(a => [`<b>${nome(a)}</b>`, E.apparati[a.id], esc(a.m)]))}
      <h3>Canali</h3>${tab(['Da', 'A', 'Canale', 'Perché'], rete.apparati.map(a => [`<b>${esc(app.scelte.find(x => x.id === a.id).t || a.id)}</b>`, ...a.ok.split('|').map(esc), esc(a.bene)]))}
      <h3>Reti e indirizzi</h3>${tab(['Rete', 'VLAN', 'Indirizzi', 'Gateway', 'Assegnati'], E.reti.map(r => [`<b>${esc(r.nome)}</b><br>${esc(r.chi.map(k => app.scelte.find(x => x.id === k).t || k).join(', '))}`, r.vlan, r.rete, r.gw, esc({ Fissi: 'fissi', DHCP: 'con DHCP', Prenotati: 'con DHCP e prenotazione', Misti: 'in parte fissi' }[r.modo])]))}${extra('indirizzi.html')}
      <h3>Protocolli e servizi</h3>${tab([prot.unita, ...prot.colonne.map(k => k.t), 'Perché'], prot.voci.map(v => [`<b>${esc(v.t)}</b>`, ...prot.colonne.map(k => esc(v[k.k].ok)), prot.colonne.map(k => esc(v[k.k].bene)).join(' ')]))}`],
    ['Punto 2: la sede centrale', extra('sede.html') + fig('sede') + tab(['Elemento', 'Che cosa proponiamo'], di('sede').scelte.filter(a => E.sede[a.id]).map(a => [`<b>${nome(a)}</b>`, esc(a.m)]))],
    ['Punto 3: il collegamento e la banda', extra('linea.html') + fig('linea') + tab(['Elemento', 'Perché'], di('linea').scelte.filter(a => E.linea[a.id]).map(a => [`<b>${nome(a)}</b>`, esc(a.m)])) + `<h3>La stima della banda</h3><p>I numeri di partenza sono stime: all’esame scrivi le tue e mostra i passaggi.</p>` +
      tab(['Che cosa', 'Stime', 'Conto'], conti.voci.map(v => [`<b>${esc(v.t)}</b>`, v.campi.map(f => `${esc(f.t)}: ${E.banda[v.id][f.k]}`).join('<br>'), `${esc(v.svolgi(c, c.x(v.id)))}<br>${esc(v.bene(c, c.x(v.id), c.r(v.id)))}`]))],
    ['Punto 4: l’autenticazione', acc.voci.map(v => `<h3>${esc(v.t)}</h3><p>${esc(v.domanda)}</p><ol>${v.passi.filter(x => !x.no).map(x => `<li>${esc(x.t)}.</li>`).join('')}</ol><p>${esc(v.bene)}</p>`).join('') + extra('accessi.html')],
    ['Seconda parte: i quattro quesiti', '<p>All’esame se ne svolgono due.</p>' + extra('quesiti.html')],
    ['Se hai scelto diversamente', extra('varianti.html')]
  ];
}
// Conti (attività `calcolo`) con i valori d’esempio della traccia e le ipotesi di riferimento.
const ipotesiOk = () => Object.fromEntries(prima(a => a.ipotesi).domande.filter(q => q.chiave).map(q => [q.chiave, q.opzioni.find(o => o.esito === 'ok').valore]));
function contiDi(a) {
  const riga = k => a.voci.find(v => v.id === k), c = { ip: ipotesiOk(), ha: () => false, scrivi: n => n.toLocaleString('it-IT', { maximumFractionDigits: n < 1 ? 3 : n < 100 ? 1 : 0 }), x: k => Object.fromEntries(riga(k).campi.map(f => [f.k, f.es])) };
  c.r = k => riga(k).calcola(c, c.x(k)); c.di = (id, k, campo) => { const o = contiDi(tutte.find(x => x.id === id)); return campo ? o.x(k)[campo] : o.r(k); }; return c;
}
const passaggi = a => { const c = contiDi(a); return `<table class="conti"><tbody>${a.voci.map(v => `<tr><td><b>${esc(v.t)}</b></td><td>${esc(v.formula)}<br>${esc(v.svolgi(c, c.x(v.id)))}</td></tr>`).join('')}</tbody></table>`; };
// In un file .html {{d('attività', 'riga')}} diventa il numero calcolato, {{passaggi('attività')}} la tabella dei conti.
const conNumeri = h => h.replace(/\{\{([\s\S]+?)\}\}/g, (_, e) => { const c = contiDi(prima(a => a.tipo === 'calcolo')), v = new Function('d', 'passaggi', 'return ' + e)(c.di, k => passaggi(tutte.find(a => a.id === k))); return typeof v === 'number' ? c.scrivi(v) : v; });
async function partiDatabase(p) {
  const er = prima(a => a.tipo === 'er'), web = prima(a => a.soluzioneCodice), logico = prima(a => a.id === 'logico'), aperta = { scelte: {}, testi: {}, tentativi: 1, aiuti: 0, q: 0 };
  // Il disegno è quello del percorso: si apre l'attività e si copia lo schema intero.
  await p.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) {} }, ['domecose-traccia-' + id, JSON.stringify({ fase: er.i, qui: er.j, att: { [er.id]: aperta, [logico.id]: aperta } })]);
  await p.goto(pathToFileURL(path.join(base, 'index.html')) + '#' + id);
  const svg = await p.evaluate(() => soluzioneIntera());
  await p.evaluate(([f, a]) => { document.querySelectorAll('#fasi button')[f].click(); document.querySelectorAll('#attivita button')[a].click(); }, [logico.i, logico.j]);
  const tabelle = await p.evaluate(() => soluzioneIntera());
  return [
    ['Ipotesi aggiuntive', scelte(prima(a => a.ipotesi))],
    // Facoltativo: un punto da discutere a parole. La prima riga di punto.html è il titolo.
    ...(fs.existsSync(path.join(__dirname, 'soluzioni', id, 'punto.html')) ? [[extra('punto.html').split('\n')[0], conNumeri(extra('punto.html').split('\n').slice(1).join('\n'))]] : []),
    ['Schema E-R', `<div class="er">${svg}</div><p>Le cardinalità (minimo, massimo) sono accanto all’entità a cui si riferiscono.</p>`],
    ['Schema logico', tabelle],
    ['Tabelle', (prima(a => a.modo === 'ddl') ? '' : '<p>La prima parte di questa traccia non chiede i comandi CREATE TABLE: all’esame non serve scriverli. Qui ci sono per provare le query sul tuo computer.</p>') + extra('tabelle.sql').split(/\n+(?=CREATE TABLE)/).map(pre).join('') + (prima(a => a.modo === 'ddl')?.commento || '')],
    ['Query', tutte.filter(a => a.modo === 'query').map(a => `<h3>${esc(a.nome)}</h3><p>${a.consegna}</p>${pre(a.soluzioneSql)}${a.commento || ''}`).join('')],
    ['Applicazione web', extra('applicazione.html') + pre(web.soluzioneCodice)],
    ['Seconda parte: i quattro quesiti', '<p>All’esame se ne svolgono due.</p>' + conNumeri(extra('quesiti.html'))],
    ['Se hai scelto diversamente', extra('varianti.html')]
  ];
}
// Prova mista di Informatica e Sistemi e reti: la rete, il database, le pagine e le analisi del punto 4.
const tabella = (testa, righe) => `<table><thead><tr>${testa.map(t => `<th>${esc(t)}</th>`).join('')}</tr></thead><tbody>${righe.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
async function partiMiste(p) {
  const di = k => tutte.find(a => a.id === k), app = prima(a => a.tipo === 'apparati'), web = prima(a => a.tipo === 'progetto'), php = prima(a => a.soluzioneCodice), vuota = { testi: {}, tentativi: 1, aiuti: 0, q: 0, scelte: {} };
  const tab = a => tabella([a.unita, ...a.colonne.map(k => k.t), 'Perché'], a.voci.map(v => [`<b>${esc(v.t)}</b>`, ...a.colonne.map(k => esc(v[k.k].ok)), a.colonne.map(k => esc(v[k.k].bene)).join(' ')]));
  const passi = a => a.voci.map(v => `<h3>${esc(v.t)}</h3><p>${esc(v.domanda)}</p><ol>${v.passi.filter(x => !x.no).map(x => `<li>${esc(x.t)}.</li>`).join('')}</ol><p>${esc(v.bene)}</p>`).join('');
  const scelteApp = app.scelte.filter(a => !a.no);
  await p.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) {} }, ['domecose-traccia-' + id, JSON.stringify({ fase: app.i, qui: app.j, att: { [app.id]: { ...vuota, scelte: Object.fromEntries(scelteApp.map(a => [a.id, 1])) }, er: vuota, logico: vuota } })]);
  await p.goto(pathToFileURL(path.join(base, 'index.html')) + '#' + id); await p.waitForSelector('#attivita button');
  const apri = a => p.evaluate(([f, j]) => { document.querySelectorAll('#fasi button')[f].click(); document.querySelectorAll('#attivita button')[j].click(); }, [a.i, a.j]);
  await apri(app); const rete = await p.evaluate(() => { document.getElementById('verifica').click(); return [document.getElementById('fascia').className, document.querySelector('#lavoro .disegno>svg').outerHTML, document.getElementById('riscontro').textContent]; });
  if (!/bene/.test(rete[0])) throw new Error('La rete d’esempio non passa Verifica: ' + rete[2]);
  await apri(di('er')); const svg = await p.evaluate(() => soluzioneIntera());
  await apri(di('logico')); const tabelle = await p.evaluate(() => soluzioneIntera());
  return [
    ['Ipotesi aggiuntive', scelte(prima(a => a.ipotesi))],
    ['Punto 1a: la rete e i server', `<div class="er rete">${rete[1]}</div>` + tabella(['Elemento', 'Perché'], scelteApp.map(a => [`<b>${esc(a.t || a.id)}</b>`, esc(a.m)])) + extra('server.html')],
    ['Punto 1b: come comunicano server e minitablet', tab(di('protocolli')) + extra('protocolli.html')],
    ['Punto 1c: le pagine solo vicino al POI', passi(di('vicinanza')) + extra('vicinanza.html')],
    ['Punto 2: schema E-R', `<div class="er">${svg}</div><p>Le cardinalità (minimo, massimo) sono accanto all’entità a cui si riferiscono.</p>` + extra('vincoli.html')],
    ['Punto 2: schema logico', tabelle + '<p>La traccia non chiede i comandi CREATE TABLE. Qui ci sono per provare la pagina sul tuo computer.</p>' + extra('tabelle.sql').split(/\n+(?=CREATE TABLE)/).map(pre).join('')],
    ['Punto 3: le pagine web', tabella(['Pagina', 'Chi la usa', 'Che cosa contiene'], web.pagine.map(x => [`<b>${esc(x.t)}</b>`, esc(x.ok), esc(x.d)])) + `<h3>${esc(web.titoloPassaggi)}</h3><ol>${web.passaggi.map(x => `<li>${esc(x.t)}.</li>`).join('')}</ol>` + extra('applicazione.html') + pre(php.soluzioneCodice)],
    ['Punto 4: tariffe, POI e lingua', tab(di('tariffe')) + passi(di('opzioni')) + extra('tariffe.html')],
    ['Seconda parte: i quattro quesiti', '<p>All’esame se ne svolgono due.</p>' + extra('quesiti.html')],
    ['Se hai scelto diversamente', extra('varianti.html')]
  ];
}
// Composizione libera: tools/soluzioni/<id>/punti.js elenca i titoli e, per ognuno, i pezzi: l'id di un'attività oppure un file .html.
// Ogni attività di «Svolgi» si riempie con la risposta di riferimento e passa da Verifica: se non regge, il PDF non viene creato.
async function partiPunti(p) {
  const E = require(path.join(__dirname, 'soluzioni', id, 'punti.js')), di = k => tutte.find(a => a.id === k), vuota = { testi: {}, tentativi: 1, aiuti: 0, q: 0, scelte: {} }, ipo = prima(a => a.ipotesi);
  const scelteDi = a => a.scelte.filter(x => !x.no && !E.senza?.[a.id]?.includes(x.id)), daFare = tutte.filter(a => ['apparati', 'tabella', 'percorsi', 'calcolo', 'abbina'].includes(a.tipo)), att = { [ipo.id]: { ...vuota, scelte: ipo.domande.map(q => q.opzioni.findIndex(o => o.esito === 'ok')) } };
  const testo = n => String(n).replace('.', ',');
  daFare.forEach(a => {
    const c = a.tipo === 'calcolo' && contiDi(a);
    att[a.id] = { ...vuota, ...{
      apparati: () => ({ scelte: Object.fromEntries([...scelteDi(a).map(x => x.id), ...(a.inizio || [])].map(k => [k, 1])), iniziata: true }),
      tabella: () => ({ celle: Object.fromEntries(a.voci.map(v => [v.id, Object.fromEntries(a.colonne.map(k => [k.k, v[k.k].ok]))])) }),
      percorsi: () => ({ ordini: Object.fromEntries(a.voci.map(v => [v.id, v.passi.flatMap((x, i) => x.no ? [] : [i])])) }),
      calcolo: () => ({ num: Object.fromEntries(a.voci.map(v => [v.id, { ...Object.fromEntries(v.campi.map(f => [f.k, testo(f.es)])), ris: testo(+c.r(v.id).toPrecision(8)) }])) }),
      abbina: () => ({ scelte: Object.fromEntries(a.voci.map((v, i) => [i, v.ok])) })
    }[a.tipo]() };
  });
  await p.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) {} }, ['domecose-traccia-' + id, JSON.stringify({ fase: 0, qui: 0, att })]);
  await p.goto(pathToFileURL(path.join(base, 'index.html')) + '#' + id); await p.waitForSelector('#attivita button');
  const svg = {}, guasti = [];
  for (const a of daFare) {
    const [tono, m, s] = await p.evaluate(([f, j]) => { document.querySelectorAll('#fasi button')[f].click(); document.querySelectorAll('#attivita button')[j].click(); document.getElementById('verifica').click(); return [document.getElementById('fascia').className, document.getElementById('riscontro').textContent, document.querySelector('#lavoro .disegno>svg')?.outerHTML]; }, [a.i, a.j]);
    if (!/bene/.test(tono)) guasti.push(`«${a.nome}»: ${m}`); svg[a.id] = s;
  }
  if (guasti.length) throw new Error('La soluzione d’esempio non passa Verifica.\n' + guasti.join('\n'));
  const PEZZI = {
    apparati: a => `<div class="er rete">${svg[a.id]}</div>` + tabella(['Elemento', 'Perché'], scelteDi(a).map(x => [`<b>${esc(x.t || x.id)}</b>`, esc(x.m)])),
    tabella: a => tabella([a.unita, ...a.colonne.map(k => k.t), 'Perché'], a.voci.map(v => [`<b>${esc(v.t)}</b>`, ...a.colonne.map(k => esc(v[k.k].ok)), a.colonne.map(k => esc(v[k.k].bene)).join(' ')])),
    percorsi: a => a.voci.map(v => `<h3>${esc(v.t)}</h3><p>${esc(v.domanda)}</p><ol>${v.passi.filter(x => !x.no).map(x => `<li>${esc(x.t)}.</li>`).join('')}</ol><p>${esc(v.bene)}</p>`).join(''),
    calcolo: a => { const c = contiDi(a); return tabella(['Che cosa', 'Partenza', 'Conto'], a.voci.map(v => [`<b>${esc(v.t)}</b>`, v.campi.map(f => `${esc(f.t)}: ${c.scrivi(f.es)}`).join('<br>') || esc(v.base(c)), `${esc(v.svolgi(c, c.x(v.id)))}<br>${esc(v.bene(c, c.x(v.id), c.r(v.id)))}`])); },
    abbina: a => tabella([a.unita, 'Scelta', 'Perché'], a.voci.map(v => [`<b>${esc(v.t)}</b>`, esc(v.ok), esc(v.bene)])),
    scelte
  };
  return E.parti.map(([t, pezzi]) => [t, pezzi.map(x => /\.html$/.test(x) ? extra(x) : PEZZI[di(x).tipo](di(x))).join('').replace(/<table>/g, pezzi.includes(ipo.id) ? '<table>' : '<table style="--prima:21%">')]);
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] }), p = await b.newPage();
  const parti = await (fs.existsSync(path.join(__dirname, 'soluzioni', id, 'punti.js')) ? partiPunti : tutte.some(a => a.tipo === 'rete') ? partiReti : tutte.some(a => a.tipo === 'apparati') ? partiMiste : partiDatabase)(p);
  const nota = 'Una soluzione possibile, non quella ufficiale del Ministero. La tua può essere diversa e giusta, se le ipotesi sono motivate.';
  const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(__dirname, 'domecose.svg')).toString('base64'); // firma in fondo a ogni pagina
  await p.goto('about:blank');
  await p.setContent(`<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>Soluzione, ${esc(T.titolo)}</title><style>
*{box-sizing:border-box}body{margin:0;font:11pt/1.5 Georgia,"DejaVu Serif",serif;color:#1c1a16}h1{font-size:22pt;line-height:1.2;margin:0}h2{font-size:15pt;margin:22pt 0 6pt;padding-top:8pt;border-top:1px solid #d8d0c0;break-after:avoid}h3{font-size:12pt;margin:14pt 0 4pt;break-after:avoid}p{margin:0 0 6pt;orphans:3;widows:3}ul{margin:0 0 6pt;padding-left:16pt}li{margin-bottom:2pt}
.sotto{font-size:13pt;color:#5c564a;margin:2pt 0 10pt}.nota{background:#fbe3d2;border-radius:6px;padding:8pt 11pt}pre,code{font-family:"DejaVu Sans Mono",Consolas,monospace}code{font-size:9pt}pre{font-size:8.4pt;line-height:1.45;background:#f6f3ec;border:1px solid #d8d0c0;border-radius:6px;padding:8pt 10pt;margin:4pt 0 8pt;white-space:pre-wrap;-webkit-box-decoration-break:clone}
.intero{break-inside:avoid}table{border-collapse:collapse;width:100%;margin-bottom:6pt}td{vertical-align:top;border-bottom:1px solid #d8d0c0;padding:5pt 10pt 5pt 0}td:first-child{width:var(--prima,38%)}.rete~*{--prima:22%}.conti{--prima:30%}.bilancio td:last-child{text-align:right;white-space:nowrap}.bilancio{--prima:72%}.bilancio .somma td{font-weight:bold;border-bottom:1.5px solid #5c564a}tr{break-inside:avoid}th{text-align:left;font-size:10pt;border-bottom:1.5px solid #5c564a;padding:4pt 10pt 4pt 0}.rete svg{max-height:300px}.rete text{font:bold 17px Georgia,"DejaVu Serif",serif!important}.rete .lungo{font-size:15px!important}.rete .molti,.canale text{fill:#b94f0a}.canale rect{fill:#fff}.icona-rete{fill:none;stroke:#1c1a16;stroke-width:1.5}.l-WiFi{stroke-dasharray:9 6}.l-LoRa{stroke-dasharray:2 6}.l-5G,.l-4G{stroke-dasharray:14 5 3 5}.l-Fibra{stroke-width:3.5}.er{break-inside:avoid}.er svg{width:100%;height:auto}
.forma{fill:#fff;stroke:#5c564a;stroke-width:1.3}.linea{fill:none;stroke:#5c564a;stroke-width:1.3}svg text{font:15px Georgia,"DejaVu Serif",serif}svg .nome{font-weight:bold;font-size:12.5px}svg .card{font:13px "DejaVu Sans Mono",monospace;fill:#b94f0a}</style></head><body>
<h1>${esc(T.titolo)}: la soluzione</h1><p class="sotto">${esc(T.sottotitolo)}. ${esc(T.fonte)} Testo della traccia da <a href="${esc(pdfUfficiale)}">istruzione.it</a>, licenza CC BY 3.0.</p><p class="nota">${nota}</p>${parti.map(([t, h], i) => `<h2>${i + 1}. ${t}</h2>${interi(h)}`).join('')}</body></html>`);
  await p.pdf({ path: path.join(base, `tracce/${id}-soluzione.pdf`), format: 'A4', printBackground: true, tagged: true, displayHeaderFooter: true, margin: { top: '18mm', bottom: '18mm', left: '18mm', right: '18mm' }, headerTemplate: '<span></span>', footerTemplate: `<div style="width:100%;margin:0 18mm;padding-top:5px;border-top:1px solid #d8d0c0;font:8pt Georgia,serif;color:#5c564a;display:flex;align-items:center;-webkit-print-color-adjust:exact"><img src="${logo}" style="width:20px;height:20px;margin-right:7px"><span style="flex:1"><b style="color:#1c1a16">DomeCose</b>, www.domecose.it</span><span>${esc(T.titolo)}, pagina <span class="pageNumber"></span> di <span class="totalPages"></span></span></div>` });
  await b.close();
})();
