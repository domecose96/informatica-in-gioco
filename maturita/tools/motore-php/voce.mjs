// Il motore è compilato per la pagina: nel worker bastano questi segnaposto.
import './segnaposto.mjs';
import { PhpBase } from './node_modules/php-wasm/PhpBase.mjs';
import modulo from './node_modules/php-wasm/php8.3-web.mjs';
// I file del motore arrivano già pronti dalla pagina: nessuna richiesta di rete.
const FILE = {}, vera = self.fetch;
self.fetch = (u, o) => { const n = String(u?.url || u).split('/').pop(); return FILE[n] ? Promise.resolve(new Response(FILE[n], { headers: { 'content-type': 'application/wasm' } })) : vera(u, o); };
const apri = async s => { const b = Uint8Array.from(atob(s), c => c.charCodeAt(0)); return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); };
let php, esce = '';
const LIB = [{ name: 'php8.3-sqlite.so', ini: true }, { name: 'php8.3-pdo-sqlite.so', ini: true }, { name: 'libsqlite3.so' }].map(l => ({ ...l, url: 'https://motore.invalid/' + l.name }));
async function avvia() {
  php = new PhpBase(Promise.resolve(modulo), { version: '8.3', wasmBinary: FILE['php.wasm'], locateFile: p => /\.wasm$/.test(p) ? 'https://motore.invalid/php.wasm' : undefined, sharedLibs: LIB, autoTransaction: false, ini: 'memory_limit=32M\ndisplay_errors=0\nsession.use_cookies=0\nsession.save_path=/tmp\ndate.timezone=Europe/Rome' });
  php.addEventListener('output', e => { if (esce.length < 5e5) esce += e.detail.join(''); });
  php.addEventListener('error', () => {});
  await php.binary;
}
self.onmessage = async e => {
  const m = e.data;
  try {
    if (m.file) { await Promise.all(Object.entries(m.file).map(async ([n, s]) => { FILE[n] = await apri(s); })); await avvia(); return self.postMessage({ pronto: true }); }
    const fatti = [];
    for (const c of m.corse) {
      for (const [p, t] of Object.entries(c.file)) await php.writeFile(p, new TextEncoder().encode(t));
      let coda = ''; esce = '';
      try { await php.run(c.avvio); } catch (x) { /* gli errori fatali passano di qui */ }
      // La chiusura della richiesta esegue le funzioni finali della pagina, svuota l'uscita e riparte da zero.
      try { await php.refresh(); php.flush(); coda = new TextDecoder().decode(await php.readFile('/fine.json')); } catch (x) { /* senza coda la pagina risulta interrotta */ }
      fatti.push([esce, coda]);
      if (!coda.includes('"finito":true')) break; // interrotta: la pagina chiude questo worker e libera la memoria
      self.postMessage({ passo: fatti.length });
    }
    self.postMessage({ fatti });
  } catch (x) { self.postMessage({ guasto: String(x?.message || x) }); }
};
