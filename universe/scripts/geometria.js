/* Geometria isometrica: proiezione, materiali, solidi e ordine di disegno.
   Assi: x scende verso destra, y scende verso sinistra, z sale. 1 unità del mondo = U punti a zoom 1. */
(() => {
'use strict';
const U = 20, C = Math.sqrt(3) / 2;
const proietta = (x, y, z = 0) => [(x - y) * C * U, ((x + y) / 2 - z) * U];

const COLORI = { arancio: '#ff9b44', ciano: '#5fd0f5', blu: '#6aa2ff' };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const misto = (a, b, q) => { const p = rgb(a), s = rgb(b); return '#' + p.map((v, i) => Math.round(v + (s[i] - v) * q).toString(16).padStart(2, '0')).join(''); };
const alfa = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };

/* t = sopra, s = faccia verso sinistra (in luce), e = faccia verso destra (in ombra). */
const MATERIALI = {
  acciaio: { t: '#35558c', s: '#21396a', e: '#13244a' },
  scuro: { t: '#243b68', s: '#172a50', e: '#0d1b38' },
  chiaro: { t: '#7d9fd2', s: '#45669d', e: '#284472' },
  metallo: { t: '#b9cdec', s: '#7f9ac4', e: '#4a6491' },
  caldo: { t: '#c98a55', s: '#8c5733', e: '#55331f' },
  sagoma: { t: '#15264a', s: '#0f1d3b', e: '#0a152c' }
};
const luce = colore => ({ t: misto(colore, '#ffffff', .45), s: colore, e: misto(colore, '#0a1630', .3), piatto: true });

const traccia = (punti, chiuso = true) => { const p = new Path2D(); punti.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); if (chiuso) p.closePath(); return p; };
const aggiungi = (p, punti) => { punti.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); };
function involucro(punti) {
  const p = [...punti].sort((a, b) => a[0] - b[0] || a[1] - b[1]), giro = lista => {
    const r = []; for (const q of lista) { while (r.length > 1 && (r.at(-1)[0] - r.at(-2)[0]) * (q[1] - r.at(-2)[1]) - (r.at(-1)[1] - r.at(-2)[1]) * (q[0] - r.at(-2)[0]) <= 0) r.pop(); r.push(q); } r.pop(); return r;
  };
  return giro(p).concat(giro(p.reverse()));
}
const pennello = document.createElement('canvas').getContext('2d');
const sfuma = (a, b, ...fermate) => { const g = pennello.createLinearGradient(...a, ...b); fermate.forEach((c, i) => g.addColorStop(i / (fermate.length - 1), c)); return g; };
const casuale = seme => () => { seme = seme + 0x6D2B79F5 | 0; let t = Math.imul(seme ^ seme >>> 15, 1 | seme); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* Una faccia sa trasformare le proprie misure (u a destra, v in basso) in punti dello schermo. */
class Faccia {
  constructor(angoli, larga, alta, segni) { Object.assign(this, { angoli, larga, alta, segni }); }
  punto(u, v) {
    const [a, b, c, d] = this.angoli, p = u / this.larga, q = v / this.alta;
    return [0, 1].map(i => (a[i] * (1 - p) + b[i] * p) * (1 - q) + (d[i] * (1 - p) + c[i] * p) * q);
  }
  rett(u, v, w, h) { return [this.punto(u, v), this.punto(u + w, v), this.punto(u + w, v + h), this.punto(u, v + h)]; }
  riempi(u, v, w, h, colore, extra) { this.segni.push({ p: traccia(this.rett(u, v, w, h)), f: colore, ...extra }); return this; }
  linea(punti, colore, spessore = .05, extra) { this.segni.push({ p: traccia(punti.map(q => this.punto(...q)), false), s: colore, l: spessore * U, ...extra }); return this; }
  cerchio(u, v, r, extra) { this.segni.push({ p: traccia(Array.from({ length: 28 }, (_, i) => this.punto(u + Math.cos(i * Math.PI / 14) * r, v + Math.sin(i * Math.PI / 14) * r))), ...extra }); return this; }
  finestre(colonne, righe, { mu = .3, mv = .35, pieno = .55, quota = .55, colore = '#ffd3a1', spento = '#0a1733', seme = 1, basso = mv } = {}) {
    const caso = casuale(seme), accese = new Path2D(), buie = new Path2D(), pu = (this.larga - mu * 2) / colonne, pv = (this.alta - mv - basso) / righe;
    for (let i = 0; i < colonne; i++) for (let j = 0; j < righe; j++) aggiungi(caso() < quota ? accese : buie, this.rett(mu + pu * (i + (1 - pieno) / 2), mv + pv * (j + .2), pu * pieno, pv * .6));
    this.segni.push({ p: buie, f: spento, a: .75 }, { p: accese, f: colore, a: .88 });
    return this;
  }
  testo(scritta, u, v, altezza, colore, extra = {}) {
    const [ox, oy] = this.punto(u, v), [ax, ay] = this.punto(u + 1, v), [bx, by] = this.punto(u, v + 1);
    this.segni.push({ testo: scritta, m: [(ax - ox) / 100, (ay - oy) / 100, (bx - ox) / 100, (by - oy) / 100, ox, oy], corpo: altezza * 100, f: colore, peso: extra.peso || 750, allinea: extra.allinea || 'left', a: extra.a });
    return this;
  }
}

/* Un gruppo raccoglie i solidi di un distretto e li ordina da dietro in avanti. */
class Gruppo {
  constructor(ox = 0, oy = 0, oz = 0) { Object.assign(this, { ox, oy, oz, solidi: [], suolo: [], moti: [], ombre: [] }); }
  p(x, y, z = 0) { return proietta(x + this.ox, y + this.oy, z + this.oz); }
  solido(x0, y0, z0, x1, y1, z1, segni, ombra = true) {
    const s = { x0, y0, z0, x1, y1, z1, segni }; this.solidi.push(s);
    if (ombra && z0 < 1.2) { const k = .5, alto = z1, giu = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; this.ombre.push(involucro(giu.concat(giu.map(([x, y]) => [x + k * alto, y - k * alto])).map(([x, y]) => this.p(x, y, 0)))); }
    return s;
  }
  scatola(x, y, z, w, d, h, mat = 'acciaio', { rientro = 0, ombra = true, bordo = .34 } = {}) {
    const m = typeof mat === 'string' ? MATERIALI[mat] : mat, r = rientro, X = x + w, Y = y + d, Z = z + h, segni = [];
    const a = this.p(x + r, y + r, Z), b = this.p(X - r, y + r, Z), c = this.p(X - r, Y - r, Z), q = this.p(x + r, Y - r, Z), g = this.p(X, Y, z), l = this.p(x, Y, z), n = this.p(X, y, z);
    const giu = c0 => m.piatto ? c0 : misto(c0, '#060d1e', .5);
    segni.push({ p: traccia([q, c, g, l]), f: sfuma(q, [q[0], l[1]], m.s, giu(m.s)) }, { p: traccia([c, b, n, g]), f: sfuma(c, [c[0], g[1]], m.e, giu(m.e)) }, { p: traccia([a, b, c, q]), f: sfuma(q, b, m.t, misto(m.t, m.e, .35)) });
    if (bordo) segni.push({ p: traccia([q, c, b], false), s: `rgba(190,215,255,${bordo})`, l: .7 }, { p: traccia([c, g], false), s: `rgba(190,215,255,${bordo * .4})`, l: .6 });
    this.solido(x, y, z, X, Y, Z, segni, ombra);
    return { segni, s: new Faccia([q, c, g, l], w, h, segni), e: new Faccia([c, b, n, g], d, h, segni), t: new Faccia([a, b, c, q], w, d, segni) };
  }
  cilindro(cx, cy, z, r, h, mat = 'acciaio', { cima = r, ombra = true, bordo = .34 } = {}) {
    const m = typeof mat === 'string' ? MATERIALI[mat] : mat, [bx, by] = this.p(cx, cy, z), [, ty] = this.p(cx, cy, z + h), A = Math.sqrt(1.5) * U, B = Math.SQRT1_2 * U, corpo = new Path2D(), sopra = new Path2D(), orlo = new Path2D(), segni = [];
    corpo.ellipse(bx, by, r * A, r * B, 0, Math.PI, 0, true); corpo.lineTo(bx + cima * A, ty); corpo.ellipse(bx, ty, cima * A, cima * B, 0, 0, Math.PI); corpo.closePath();
    sopra.ellipse(bx, ty, cima * A, cima * B, 0, 0, 7); orlo.ellipse(bx, ty, cima * A, cima * B, 0, .1, Math.PI - .1);
    const g = pennello.createLinearGradient(bx - r * A, 0, bx + r * A, 0);
    [[0, misto(m.s, m.e, .5)], [.24, misto(m.s, m.t, .4)], [.55, m.s], [1, m.e]].forEach(([q, c]) => g.addColorStop(q, c));
    segni.push({ p: corpo, f: g }, { p: sopra, f: sfuma([bx - cima * A, ty], [bx + cima * A, ty], m.t, misto(m.t, m.e, .4)) });
    if (!m.piatto && h > .8) segni.splice(1, 0, { p: corpo, f: sfuma([0, ty], [0, by + r * B], 'rgba(6,13,30,0)', 'rgba(6,13,30,.55)') });
    if (bordo) segni.push({ p: orlo, s: `rgba(190,215,255,${bordo})`, l: .7 });
    this.solido(cx - r, cy - r, z, cx + r, cy + r, z + h, segni, ombra);
    return { segni, cima: [bx, ty], A, B };
  }
  cupola(cx, cy, z, r, mat = 'chiaro') {
    const m = MATERIALI[mat], [x, y] = this.p(cx, cy, z), A = Math.sqrt(1.5) * U * r, B = Math.SQRT1_2 * U * r, p = new Path2D(), segni = [];
    p.arc(x, y, A, Math.PI, 0); p.ellipse(x, y, A, B, 0, 0, Math.PI); p.closePath();
    const g = pennello.createRadialGradient(x - A * .4, y - A * .55, A * .05, x, y - A * .1, A * 1.2);
    g.addColorStop(0, misto(m.t, '#ffffff', .25)); g.addColorStop(.4, m.s); g.addColorStop(1, m.e);
    segni.push({ p, f: g });
    for (const q of [-.62, -.22, .22, .62]) { const c = new Path2D(); c.ellipse(x, y, A * Math.abs(q), A, 0, q < 0 ? Math.PI : -Math.PI / 2, q < 0 ? Math.PI * 1.5 : 0); segni.push({ p: c, s: 'rgba(190,215,255,.22)', l: .8 }); }
    this.solido(cx - r, cy - r, z, cx + r, cy + r, z + r, segni, false); return { segni };
  }
  /* Solido libero: ogni faccia è una lista di punti [x, y, z] con il suo colore. */
  libero([x0, y0, z0, x1, y1, z1], facce) {
    const segni = facce.map(f => ({ p: traccia(f.punti.map(q => this.p(...q)), f.chiuso !== false), f: f.f, s: f.s, l: f.l, a: f.a, tratti: f.tratti }));
    this.solido(x0, y0, z0, x1, y1, z1, segni, !facce.senzaOmbra); return { segni };
  }
  alone(x, y, z, raggio, colore, a = .5, dove) { const [X, Y] = this.p(x, y, z); (dove || this.suolo).push({ alone: [X, Y, raggio * U], c: colore, a, piatto: !dove }); }
  aTerra(punti, colore, spessore = .06, a = 1) { this.suolo.push({ p: traccia(punti.map(q => this.p(q[0], q[1], 0)), false), s: colore, l: spessore * U, a }); }
  /* A sta dietro B se finisce prima lungo un asse: da qui un ordinamento topologico. */
  ordina() {
    const s = this.solidi, dietro = (a, b) => a.x1 <= b.x0 + 1e-6 || a.y1 <= b.y0 + 1e-6 || a.z1 <= b.z0 + 1e-6, prima = s.map(() => []);
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) { const ab = dietro(s[i], s[j]), ba = dietro(s[j], s[i]); if (ab && !ba) prima[j].push(i); else if (ba && !ab) prima[i].push(j); }
    const visti = new Uint8Array(s.length), fuori = [], visita = i => { if (visti[i]) return; visti[i] = 1; prima[i].forEach(visita); fuori.push(s[i]); };
    s.map((_, i) => i).sort((a, b) => (s[a].x0 + s[a].y0 + s[a].z0) - (s[b].x0 + s[b].y0 + s[b].z0)).forEach(visita);
    return fuori.flatMap(x => x.segni);
  }
}

const aloni = {};
function alone(colore) {
  if (aloni[colore]) return aloni[colore];
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), s = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  s.addColorStop(0, alfa(colore, 1)); s.addColorStop(.25, alfa(colore, .45)); s.addColorStop(.6, alfa(colore, .1)); s.addColorStop(1, alfa(colore, 0));
  g.fillStyle = s; g.fillRect(0, 0, 128, 128); return aloni[colore] = c;
}
const FONT = 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
function disegna(ctx, segni) {
  for (const o of segni) {
    ctx.globalAlpha = o.a ?? 1;
    if (o.alone) { const [x, y, r] = o.alone, q = o.piatto ? .58 : 1; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(alone(o.c), x - r, y - r * q, r * 2, r * 2 * q); ctx.globalCompositeOperation = 'source-over'; continue; }
    if (o.testo) { ctx.save(); ctx.transform(...o.m); ctx.font = `${o.peso} ${o.corpo}px ${FONT}`; ctx.textAlign = o.allinea; ctx.textBaseline = 'middle'; ctx.fillStyle = o.f; ctx.fillText(o.testo, 0, 0); ctx.restore(); continue; }
    if (o.f) { ctx.fillStyle = o.f; ctx.fill(o.p); }
    if (o.s) { ctx.strokeStyle = o.s; ctx.lineWidth = o.l || 1; if (o.tratti) ctx.setLineDash(o.tratti); ctx.stroke(o.p); if (o.tratti) ctx.setLineDash([]); }
  }
  ctx.globalAlpha = 1;
}
window.Universe = { U, C, proietta, COLORI, MATERIALI, luce, misto, alfa, traccia, involucro, sfuma, casuale, Gruppo, alone, disegna, FONT, strutture: {} };
})();
