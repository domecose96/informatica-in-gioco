/* Avvio: carica la città 3D. Se il dispositivo non può mostrarla (o con ?vista=piatta) usa la mappa disegnata. */
(() => {
'use strict';
const barra = document.getElementById('carico'), carica = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('File non caricato: ' + src)); document.head.append(s); });
const quota = q => barra.style.setProperty('--quota', q), vista = new URLSearchParams(location.search).get('vista');
const puo3d = () => { if (vista === 'piatta' || !window.DecompressionStream) return false; try { const g = document.createElement('canvas').getContext('webgl2'); if (!g || !g.getExtension('EXT_color_buffer_float') && !g.getExtension('EXT_color_buffer_half_float') || g.getParameter(g.MAX_TEXTURE_SIZE) < 2048) return false; g.getExtension('WEBGL_lose_context')?.loseContext(); return true; } catch { return false; } };
async function citta() {
  const piccolo = Math.min(screen.width, screen.height) < 700 || (navigator.deviceMemory || 8) < 4, file = ['vendor/three.min.js', 'modelli/citta.js', `modelli/luci-${piccolo ? 2048 : 4096}.js`, 'scripts/citta3d.js']; let fatti = 0;
  /* il motore dipende da three: gli altri file possono arrivare in qualunque ordine */
  const avvisi = console.warn; console.warn = () => {}; try { await Promise.all(file.slice(0, 3).map(f => carica(f).then(() => quota(++fatti / 5)))); } finally { console.warn = avvisi; }
  await carica(file[3]); await window.Universe.Citta.prepara(); quota(1); window.Universe.Motore = window.Universe.Citta;
}
async function piatta() { document.body.classList.add('piatta'); await carica('scripts/strutture.js'); await carica('scripts/mappa.js'); window.Universe.Motore = window.Universe.Mappa; }
window.Universe.ripiega = () => { const u = new URL(location.href); if (u.searchParams.get('vista') !== 'piatta') { u.searchParams.set('vista', 'piatta'); location.replace(u); } };
(async () => { if (puo3d()) try { await citta(); } catch (e) { console.warn('Città 3D non disponibile, uso la mappa disegnata.', e); await piatta(); } else await piatta(); await carica('scripts/interfaccia.js'); })();
})();
