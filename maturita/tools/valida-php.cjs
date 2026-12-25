/* Prova le pagine PHP di una traccia in un browser vero: CHROMIUM=<percorso> node tools/valida-php.cjs <id> (serve playwright-core). */
const path = require('path'), { chromium } = require('playwright-core');
(async () => {
  const id = process.argv[2], base = path.join(__dirname, '..'), b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const p = await b.newPage(); let errori = 0;
  await p.goto('file://' + path.join(base, 'index.html'));
  await p.evaluate(id => new Promise(ok => { if (window.TRACCE?.[id]) return ok(); const s = document.createElement('script'); s.src = `tracce/${id}.js`; s.onload = ok; document.head.append(s); }), id);
  const s = await p.evaluate(id => TRACCE[id].fasi.flatMap(f => f.attivita).find(a => a.tipo === 'php').soluzioneCodice, id);
  for (const [nome, atteso, parte, codice] of require(`./soluzioni/${id}/pagine.js`)(s)) {
    const t = Date.now(), r = await p.evaluate(async ([id, codice]) => {
      const T = TRACCE[id], a = T.fasi.flatMap(f => f.attivita).find(a => a.tipo === 'php'), C = window.Controlli;
      const x = await MotorePhp.esegui('vendor/php-wasm-inline.js', a.pagina, codice, C.richiestePhp(T, a.prove));
      return x.lento ? { esito: 'lento', m: '' } : C.verificaPhp(a, codice, x.fatti);
    }, [id, codice]).catch(e => ({ esito: 'guasto', m: e.message }));
    const ok = r.esito === atteso && r.m.includes(parte); if (!ok) errori++;
    console.log(ok ? 'ok    ' : 'ERRORE', nome.padEnd(26), r.esito, `${Date.now() - t} ms`, r.m);
  }
  await b.close(); process.exit(errori ? 1 : 0);
})();
