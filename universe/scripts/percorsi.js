/* Il tracciato dei percorsi luminosi: lo usano sia la città 3D sia la mappa disegnata. */
(() => {
'use strict';
const PASSO = 15, LATO = 5.7;
/* Percorsi lungo le strade: coordinate raddoppiate, celle pari = distretti, dispari = strade e incroci. */
function percorso(da, a, usati) {
  const inizio = da.map(v => v * 2), fine = a.map(v => v * 2), coda = [{ p: inizio, d: -1, costo: 0, via: [inizio] }], visti = new Set(), lim = 2 * Math.max(...inizio.concat(fine).map(Math.abs)) + 3;
  while (coda.length) {
    coda.sort((x, y) => x.costo - y.costo); const n = coda.shift(), chiave = n.p + '|' + n.d; if (visti.has(chiave)) continue; visti.add(chiave);
    if (n.p[0] === fine[0] && n.p[1] === fine[1]) { n.via.slice(1).forEach((q, i) => usati.set(n.via[i] + '>' + q, 1).set(q + '>' + n.via[i], 1)); return n.via; }
    [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach((v, d) => { const q = [n.p[0] + v[0], n.p[1] + v[1]]; if (Math.max(Math.abs(q[0]), Math.abs(q[1])) > lim || (q[0] % 2 === 0 && q[1] % 2 === 0 && (q[0] !== fine[0] || q[1] !== fine[1]))) return; coda.push({ p: q, d, costo: n.costo + 1 + (n.d >= 0 && n.d !== d ? .6 : 0) + (usati.has(n.p + '>' + q) ? .5 : 0), via: [...n.via, q] }); });
  }
  return [inizio, fine];
}
function morbida(via, corsia) {
  const m = via.map(([a, b]) => [a * PASSO / 2 + corsia, b * PASSO / 2 + corsia]), fuori = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), k = (LATO - .55) / d; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
  const inizio = fuori(m[0], m[1]), fine = fuori(m.at(-1), m.at(-2)); m[0] = inizio; m[m.length - 1] = fine;
  const r = [m[0]];
  for (let i = 1; i < m.length - 1; i++) { const [a, b, c] = [m[i - 1], m[i], m[i + 1]]; if ((a[0] === b[0] && b[0] === c[0]) || (a[1] === b[1] && b[1] === c[1])) continue; const verso = (p, q, k) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), t = Math.min(k, d / 2) / d; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }, s = verso(b, a, 1.3), e = verso(b, c, 1.3); for (let t = 0; t <= 1.001; t += .2) r.push([0, 1].map(j => (1 - t) ** 2 * s[j] + 2 * t * (1 - t) * b[j] + t * t * e[j])); }
  r.push(m.at(-1)); return r;
}
Object.assign(window.Universe, { percorso, morbida });
})();
