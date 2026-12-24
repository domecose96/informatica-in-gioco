/* Etichetta «Nuova missione» sulla scheda di Rete Zero.
   Compare a chi ha finito il gioco su questo browser, quando si apre una richiesta della città che non ha ancora visto.
   Sparisce quando apre l'elenco delle richieste nel gioco. Le date sono le stesse di giochi/rete-zero/richieste.js.
   Anteprima, solo in locale: ?novita=rete-zero. */
(() => {
const PRONTE = 20; // missioni pubblicate in giochi/rete-zero/richieste.js
const arte = document.querySelector('.entry[href="giochi/rete-zero/index.html"] .art');
if (!arte) return;
const prova = (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) && new URLSearchParams(location.search).get('novita') === 'rete-zero';
function nuove() {
  if (prova) return 1;
  let s; try { s = JSON.parse(localStorage.getItem('rete-zero-city-v2') || 'null'); } catch { return 0; }
  const finale = s?.finale?.field;
  if (!Array.isArray(finale) || !Array.from({ length: 4 }, (_, i) => finale[i]).every(f => f?.complete === true && !f.medalPending)) return 0;
  // La prima è subito aperta, le altre ogni sette giorni alle 00:00.
  const da = new Date(s.requestsFrom > 0 ? s.requestsFrom : Date.now()), ora = Date.now();
  let aperte = 1; while (aperte < PRONTE && ora >= new Date(da.getFullYear(), da.getMonth(), da.getDate() + 7 * aperte).getTime()) aperte++;
  return Math.max(0, aperte - (s.requestsSeen > 0 ? s.requestsSeen : 0));
}
function mostra() {
  arte.querySelector('.new-badge')?.remove();
  const n = nuove(), voce = document.querySelector('.navlinks a[href="#arcade"]');
  voce?.classList.toggle('has-new', n > 0); // un punto nel menu, visibile senza scorrere
  if (!n) return;
  const e = document.createElement('span'); e.className = 'new-badge'; e.textContent = n === 1 ? 'Nuova missione' : n + ' nuove missioni'; arte.append(e);
}
mostra();
addEventListener('pageshow', e => { if (e.persisted) mostra(); }); // tornando indietro dal gioco
addEventListener('storage', mostra);
})();
