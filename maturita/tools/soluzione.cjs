/* Crea il PDF della soluzione: node tools/soluzione.cjs <id>. Serve playwright-core; CHROMIUM indica il browser.
   Prende ipotesi, schemi, query e codice da tracce/<id>.js e il resto da tools/soluzioni/<id>/. */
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
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] }), p = await b.newPage();
  const er = prima(a => a.tipo === 'er'), web = prima(a => a.soluzioneCodice), logico = prima(a => a.id === 'logico'), aperta = { scelte: {}, testi: {}, tentativi: 1, aiuti: 0, q: 0 };
  // Il disegno è quello del percorso: si apre l'attività e si copia lo schema intero.
  await p.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) {} }, ['domecose-traccia-' + id, JSON.stringify({ fase: er.i, qui: er.j, att: { [er.id]: aperta, [logico.id]: aperta } })]);
  await p.goto(pathToFileURL(path.join(base, 'index.html')) + '#' + id);
  const svg = await p.evaluate(() => soluzioneIntera());
  await p.evaluate(([f, a]) => { document.querySelectorAll('#fasi button')[f].click(); document.querySelectorAll('#attivita button')[a].click(); }, [logico.i, logico.j]);
  const tabelle = await p.evaluate(() => soluzioneIntera());
  const parti = [
    ['Ipotesi aggiuntive', scelte(prima(a => a.ipotesi))],
    ['Schema E-R', `<div class="er">${svg}</div><p>Le cardinalità (minimo, massimo) sono accanto all’entità a cui si riferiscono.</p>`],
    ['Schema logico', tabelle],
    ['Tabelle', extra('tabelle.sql').split(/\n+(?=CREATE TABLE)/).map(pre).join('') + (prima(a => a.modo === 'ddl').commento || '')],
    ['Query', tutte.filter(a => a.modo === 'query').map(a => `<h3>${esc(a.nome)}</h3><p>${a.consegna}</p>${pre(a.soluzioneSql)}${a.commento || ''}`).join('')],
    ['Applicazione web', extra('applicazione.html') + pre(web.soluzioneCodice)],
    ['Seconda parte: i quattro quesiti', '<p>All’esame se ne svolgono due.</p>' + extra('quesiti.html')],
    ['Se hai scelto diversamente', extra('varianti.html')]
  ];
  const nota = 'Una soluzione possibile, non quella ufficiale del Ministero. La tua può essere diversa e giusta, se le ipotesi sono motivate.';
  const logo = 'data:image/svg+xml;base64,' + fs.readFileSync(path.join(__dirname, 'domecose.svg')).toString('base64'); // firma in fondo a ogni pagina
  await p.goto('about:blank');
  await p.setContent(`<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><title>Soluzione, ${esc(T.titolo)}</title><style>
*{box-sizing:border-box}body{margin:0;font:11pt/1.5 Georgia,"DejaVu Serif",serif;color:#1c1a16}h1{font-size:22pt;line-height:1.2;margin:0}h2{font-size:15pt;margin:22pt 0 6pt;padding-top:8pt;border-top:1px solid #d8d0c0;break-after:avoid}h3{font-size:12pt;margin:14pt 0 4pt;break-after:avoid}p{margin:0 0 6pt;orphans:3;widows:3}ul{margin:0 0 6pt;padding-left:16pt}li{margin-bottom:2pt}
.sotto{font-size:13pt;color:#5c564a;margin:2pt 0 10pt}.nota{background:#fbe3d2;border-radius:6px;padding:8pt 11pt}pre,code{font-family:"DejaVu Sans Mono",Consolas,monospace}code{font-size:9pt}pre{font-size:8.4pt;line-height:1.45;background:#f6f3ec;border:1px solid #d8d0c0;border-radius:6px;padding:8pt 10pt;margin:4pt 0 8pt;white-space:pre-wrap;-webkit-box-decoration-break:clone}
.intero{break-inside:avoid}table{border-collapse:collapse;width:100%}td{vertical-align:top;border-bottom:1px solid #d8d0c0;padding:5pt 10pt 5pt 0}td:first-child{width:38%}tr{break-inside:avoid}.er{break-inside:avoid}.er svg{width:100%;height:auto}
.forma{fill:#fff;stroke:#5c564a;stroke-width:1.3}.linea{fill:none;stroke:#5c564a;stroke-width:1.3}svg text{font:15px Georgia,"DejaVu Serif",serif}svg .nome{font-weight:bold}svg .card{font:13px "DejaVu Sans Mono",monospace;fill:#b94f0a}</style></head><body>
<h1>${esc(T.titolo)}: la soluzione</h1><p class="sotto">${esc(T.sottotitolo)}. ${esc(T.fonte)} Testo della traccia da <a href="${esc(pdfUfficiale)}">istruzione.it</a>, licenza CC BY 3.0.</p><p class="nota">${nota}</p>${parti.map(([t, h], i) => `<h2>${i + 1}. ${t}</h2>${interi(h)}`).join('')}</body></html>`);
  await p.pdf({ path: path.join(base, `tracce/${id}-soluzione.pdf`), format: 'A4', printBackground: true, tagged: true, displayHeaderFooter: true, margin: { top: '18mm', bottom: '18mm', left: '18mm', right: '18mm' }, headerTemplate: '<span></span>', footerTemplate: `<div style="width:100%;margin:0 18mm;padding-top:5px;border-top:1px solid #d8d0c0;font:8pt Georgia,serif;color:#5c564a;display:flex;align-items:center;-webkit-print-color-adjust:exact"><img src="${logo}" style="width:20px;height:20px;margin-right:7px"><span style="flex:1"><b style="color:#1c1a16">DomeCose</b>, www.domecose.it</span><span>${esc(T.titolo)}, pagina <span class="pageNumber"></span> di <span class="totalPages"></span></span></div>` });
  await b.close();
})();
