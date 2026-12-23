/* Giornata del programmatore, solo in home. Compare da sola ogni anno dal 16 al 23 settembre, estremi compresi: la giornata vera è il giorno numero 256, il 13, ma fino al 15 c'è il ritorno a scuola.
   Pioggia di 0 e 1 su più piani, cifre posate sui pannelli e sul logo, in basso un mucchio di bit e un robot che segue il mouse, fissi nello schermo.
   Muovendo il mouse sulle cifre posate si raccolgono bit: ogni 8 bit formano un byte, che diventa la lettera ASCII corrispondente e vola dal robot.
   Lettera dopo lettera si compone una parola. Se il mouse si ferma, o con un clic, i bit cadono nel mucchio.
   Con le animazioni ridotte resta tutto fermo. I canvas non ricevono clic e nessun elemento della home si sposta.
   Anteprima fuori stagione, solo in locale: ?festa=programmatore. Questo file va caricato prima di halloween.js e di neve.js. */
(() => {
const festa = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && new URLSearchParams(location.search).get('festa'), prova = festa === 'programmatore';
if (festa && !prova) return;
if (prova) { // finché si caricano gli script la data è il 18 settembre: così gli altri effetti restano spenti
  const vera = Date.now, finta = new Date(2027, 8, 18, 12).getTime();
  Date.now = () => finta; addEventListener('DOMContentLoaded', () => { Date.now = vera; }, { once: true });
}
const stagione = () => { if (prova) return true; const d = new Date(Date.now()), g = d.getDate(); return d.getMonth() === 8 && g >= 16 && g <= 23; };
if (!stagione()) return;

const CHIAVE = 'domecose-home-programmatore', TAU = Math.PI * 2;
const radice = document.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)');
const nav = document.querySelector('.nav'), hero = document.querySelector('#home'), cubo = document.querySelector('.prism-tilt');
const pannelli = [...document.querySelectorAll('main > .glass')], piede = document.querySelector('.site-footer');
if (!nav || !hero) return;

const caso = (a, b) => a + Math.random() * (b - a), stringi = (v, a, b) => v < a ? a : v > b ? b : v, scegli = v => v[Math.floor(Math.random() * v.length)];
const crea = (tag, classe, dove) => { const e = document.createElement(tag); e.className = classe; dove.append(e); return e; };
const semi = Float32Array.from({ length: 256 }, () => caso(-1, 1)); // rumore morbido fra -1 e 1, per i mucchi
const onda = x => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return semi[i & 255] * (1 - s) + semi[(i + 1) & 255] * s; };

const stile = document.createElement('style');
stile.textContent = `
.bit-aria,.bit-tetto{pointer-events:none;transition:opacity .6s ease}
.bit-aria{position:fixed;inset:0;width:100%;height:100%;z-index:25}
.bit-tetti{position:absolute;top:0;left:0;width:100%;height:0;pointer-events:none}
.bit-tetto{position:absolute;left:0;top:0;max-width:none;z-index:10}
.bit-tetto.sopra{z-index:21}
.prism-tilt>.bit-tetto{transform:translateZ(1px)}
.bit-scena{position:fixed;left:0;right:0;bottom:-10px;height:0;z-index:22;pointer-events:none}
.bit-scena>*{position:absolute;left:0;bottom:0;max-width:none;transition:opacity .6s ease}
.bit-scena .bit-video{left:auto;padding:6px 11px 7px;border:1px solid #a6ffe566;border-radius:10px 10px 10px 2px;background:#071329ee;color:#a6ffe5;font:700 15px/1.2 ui-monospace,Menlo,Consolas,monospace;white-space:pre;box-shadow:0 6px 18px #0005,0 0 14px #a6ffe52e;opacity:0;transition:opacity .3s ease}
.bit-scena .bit-video.acceso{opacity:1}
.bit-video i{display:inline-block;width:.55em;height:1em;margin-left:2px;vertical-align:-.12em;background:#ffa04d;animation:bit-cursore 1s steps(1) infinite}
@keyframes bit-cursore{50%{opacity:0}}
:root[data-theme=dark] .iconbtn.bit-tasto{background:linear-gradient(180deg,#ffffff2e,#ffffff0d 45%,#ffffff05),#1b376e;color:#eaf3ff}
html:not(.bit-spenti) .site-footer{border-bottom:var(--bit-fondo,0) solid transparent}
.site-footer{padding-right:var(--bit-tasto,0)}
.footer-top{flex-shrink:0}
html:not(.bit-spenti) .footer-info{padding-left:var(--bit-piede,0);line-height:var(--bit-riga,inherit)}
.bit-spenti :is(.bit-aria,.bit-tetto,.bit-scena>*){opacity:0!important}
.iconbtn.bit-tasto{position:fixed;right:18px;bottom:18px;z-index:30}
.iconbtn.bit-tasto svg{width:22px;height:14px;fill:currentColor;stroke:none}
.bit-spenti .bit-tasto svg{opacity:.45}
@media print{.bit-scena,.bit-aria,.bit-tetti,.bit-tetto,.bit-tasto{display:none!important}}`;
document.head.append(stile);

const tela = crea('canvas', 'bit-aria', document.body), aria = tela.getContext('2d');
const strato = crea('div', 'bit-tetti', document.body);
tela.setAttribute('aria-hidden', 'true'); strato.setAttribute('aria-hidden', 'true');
const tasto = crea('button', 'iconbtn bit-tasto', document.body);
tasto.type = 'button';
tasto.innerHTML = '<svg viewBox="0 0 22 14" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 0h6v2h-6zM0 2h4v2h-4zM6 2h4v2h-4zM0 4h4v2h-4zM6 4h4v2h-4zM0 6h4v2h-4zM6 6h4v2h-4zM0 8h4v2h-4zM6 8h4v2h-4zM0 10h4v2h-4zM6 10h4v2h-4zM2 12h6v2h-6zM16 0h4v2h-4zM14 2h6v2h-6zM12 4h8v2h-8zM16 6h4v2h-4zM16 8h4v2h-4zM16 10h4v2h-4zM12 12h10v2h-10z"/></svg>'; // stesse cifre a pixel della pioggia

let L = 0, A = 0, dpr = 1, chiaro = false, accesa = true, giro = 0, prima = 0, tempo = 0, livello = 0;
let volanti = [], colonne = [], libere = [], testi = [], rottaY = scrollY;

/* ---------- Le cifre: a pixel come la D del logo, con spessore e tre luci ---------- */
const PIXEL = [['01110', '11011', '11011', '11011', '11011', '11011', '01110'], ['00110', '01110', '11110', '00110', '00110', '00110', '11111']];
const TINTE = { // faccia, fianco, ombra: menta, blu, chiaro, arancio
  scuro: [['#a6ffe5', '#38b494', '#0f4f44'], ['#8bbcff', '#3a6dd0', '#17306c'], ['#f2f7ff', '#93a9d8', '#3f5286'], ['#ffb066', '#db6c1e', '#6e2f0e']],
  chiaro: [['#35d3a8', '#169473', '#0b4d3d'], ['#5a92f7', '#2b5fc8', '#14306e'], ['#33508f', '#1d3468', '#0d1a38'], ['#ff9c4a', '#d8661a', '#6e2f0e']]
};
const LATO = 112;
let cifre = [], fili = [];
const nuova = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function sagoma(g, val, u, dx, dy, colore, bordo = .4) { g.fillStyle = colore; PIXEL[val].forEach((riga, y) => { for (let x = 0; x < 5; x++) if (riga[x] === '1') g.fillRect((x - 2.5) * u + dx, (y - 3.5) * u + dy, u + bordo, u + bordo); }); }
function cifra(val, [faccia, fianco, buio], luce) {
  const c = nuova(LATO), g = c.getContext('2d'), u = LATO * .117; g.translate(LATO * .47, LATO * .47);
  for (let i = 9; i > 0; i--) sagoma(g, val, u, i, i, i > 6 ? buio : fianco);
  sagoma(g, val, u, 0, 0, faccia);
  g.save(); g.globalCompositeOperation = 'source-atop'; // spigoli illuminati in alto a sinistra di ogni pixel esterno
  PIXEL[val].forEach((riga, y) => { for (let x = 0; x < 5; x++) if (riga[x] === '1') {
    const X = (x - 2.5) * u, Y = (y - 3.5) * u; g.fillStyle = 'rgba(255,255,255,.6)';
    if (PIXEL[val][y - 1]?.[x] !== '1') g.fillRect(X, Y, u + .4, 2.4); if (riga[x - 1] !== '1') g.fillRect(X, Y, 2.4, u + .4);
  } });
  g.setTransform(1, 0, 0, 1, 0, 0); if (luce !== 1) { g.fillStyle = luce ? 'rgba(255,255,255,.18)' : 'rgba(4,10,32,.5)'; g.fillRect(0, 0, LATO, LATO); } g.restore();
  return c;
}
function alone(c, colore) { const f = nuova(LATO * 1.5), g = f.getContext('2d'); g.shadowColor = colore; g.shadowBlur = 20; g.drawImage(c, LATO * .25, LATO * .25); return f; }
function sfoca(c) { let da = c; for (const n of [48, 20, 12]) { const p = nuova(n), g = p.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(da, n * .08, n * .08, n * .84, n * .84); da = p; } const f = nuova(96), g = f.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(da, 0, 0, 96, 96); return f; }
function prepara() {
  chiaro = radice.dataset.theme === 'light';
  cifre = TINTE[chiaro ? 'chiaro' : 'scuro'].map(t => [0, 1].map(v => {
    const luci = [0, 1, 2].map(l => cifra(v, t, l)), ombra = nuova(LATO), g = ombra.getContext('2d'); g.drawImage(luci[1], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#020817'; g.fillRect(0, 0, LATO, LATO);
    return { luci, ombra, acceso: alone(luci[1], t[0]), sfocata: sfoca(luci[1]) };
  }));
  // Cifre piatte delle colonne in lontananza: normale e di testa.
  fili = (chiaro ? ['#2f6fe0', '#0b8f6c'] : ['#5f9bff', '#c9fff0']).map((colore, testa) => [0, 1].map(v => { const c = nuova(48), g = c.getContext('2d'); g.translate(24, 24); if (testa) { g.shadowColor = chiaro ? '#35d3a8' : '#a6ffe5'; g.shadowBlur = 9; } sagoma(g, v, 4.4, 0, 0, colore); return c; }));
}
// `spin` gira la cifra sul piano, `volta` la fa ruotare come una moneta: sul retro di uno 0 c'è un 1. `piatta` la schiaccia quando è sdraiata nel mucchio.
function disegna(g, b, x, y, r, q, tipo) {
  const k = b.volta ? Math.cos(b.volta) : 1, val = k < 0 ? 1 - b.val : b.val, sx = Math.max(.14, Math.abs(k)), sy = b.piatta || 1, c = Math.cos(b.spin), s = Math.sin(b.spin), R = r * q, f = cifre[b.tinta][val];
  g.setTransform(c * sx * R, s * sx * sy * R, -s * R, c * sy * R, x * q, y * q);
  if (tipo === 'acceso') g.drawImage(f.acceso, -1.5, -1.5, 3, 3); else g.drawImage(tipo ? f[tipo] : f.luci[b.luce ?? (Math.abs(k) > .8 ? 2 : Math.abs(k) < .35 ? 0 : 1)], -1, -1, 2, 2);
}
const tintaACaso = () => { const q = Math.random(); return q < .38 ? 0 : q < .72 ? 1 : q < .85 ? 2 : 3; }, bit = () => Math.random() < .5 ? 0 : 1;

/* ---------- Cifre in aria: colonne lontane, bit che girano, bit sfocati vicinissimi ---------- */
function volante(i) {
  const q = (i * .618034) % 1, f = { i, val: bit(), tinta: tintaACaso(), x: caso(0, L), y: caso(-40, A), ex: 0, ey: 0, fase: caso(0, TAU), ritmo: caso(.5, 1.1), spin: caso(-.35, .35), dondola: caso(.1, .35), volta: caso(0, TAU), gira: caso(1.1, 2.8) * (Math.random() < .5 ? -1 : 1), vista: 0 };
  if (q < .4) Object.assign(f, { piano: 0, z: caso(.5, .7), r: caso(6.5, 9), vy: caso(46, 70), a: .85 });
  else if (q < .87) Object.assign(f, { piano: 1, z: caso(.9, 1.15), r: caso(11, 17), vy: caso(74, 112), a: 1 });
  else Object.assign(f, { piano: 2, z: caso(1.7, 2.3), r: caso(32, 54), vy: caso(170, 230), a: caso(.24, .4) });
  return f;
}
const CELLA = 17;
function colonna(c = {}) { return Object.assign(c, { x: Math.round(caso(0, L) / 22) * 22 + 6, y: caso(-A * .7, 0), v: caso(90, 230), lunga: Math.floor(caso(7, 18)), a: caso(.22, .55), r: caso(5, 8), seme: Math.floor(caso(0, 997)) }); }
function popola() {
  const lento = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4, k = (lento ? .7 : 1) * [1, .7, .45, .3][livello];
  const n = Math.round(stringi(L * A / 21000, 16, 84) * k), m = Math.round(stringi(L / 44, 8, 44) * k);
  while (volanti.length < n) volanti.push(volante(volanti.length)); volanti.length = n;
  while (colonne.length < m) { const c = colonna(); c.y = caso(0, A * 1.2); colonne.push(c); } colonne.length = m;
}
function misura() {
  L = innerWidth; A = innerHeight; dpr = Math.min(devicePixelRatio || 1, [2, 1.5, 1, 1][livello]);
  tela.width = Math.round(L * dpr); tela.height = Math.round(A * dpr);
  for (const f of volanti) { f.x = caso(0, L); f.y = caso(-40, A); }
  for (const c of colonne) { colonna(c); c.y = caso(0, A * 1.2); }
  popola();
}
function daCapo(f) { f.x = caso(-20, L + 20); f.y = -30 - caso(0, 90); f.ex = f.ey = 0; f.vista = 0; f.val = bit(); f.tinta = tintaACaso(); }

/* ---------- Cifre posate su pannelli, barra e logo ---------- */
const SOPRA = 46, SOTTO = 20, tetti = [];
function tetto(el, tipo) {
  const c = crea('canvas', 'bit-tetto', tipo === 'nav' ? nav : tipo === 'cubo' ? cubo : strato);
  c.setAttribute('aria-hidden', 'true');
  tetti.push({ el, tipo, c, g: c.getContext('2d'), w: 0, x: 0, y: 0, seme: caso(0, 200), pose: [], pieno: 0, sporco: true });
}
tetto(nav, 'nav'); pannelli.forEach(p => tetto(p, 'pannello')); if (cubo) tetto(cubo, 'cubo');
// Quanto è più basso il bordo vicino agli angoli arrotondati.
const curva = (t, x) => { const k = Math.max(0, t.raggio - Math.min(x, t.w - x)); return t.raggio - Math.sqrt(Math.max(0, t.raggio * t.raggio - k * k)); };
const mezza = (spin, r) => r * (.86 * Math.abs(Math.cos(spin)) + .62 * Math.abs(Math.sin(spin))); // metà altezza della cifra girata
const inclina = () => Math.random() < .3 ? Math.PI / 2 * (Math.random() < .5 ? -1 : 1) + caso(-.12, .12) : caso(-.32, .32); // in piedi o sdraiata
function adagia(t, x, f = {}) {
  const piccolo = t.tipo === 'nav' ? .72 : L <= 650 ? .82 : 1, r = Math.min(f.r || 99, caso(8, 12.5) * piccolo), spin = inclina(), vicine = t.pose.filter(p => Math.abs(p.x - x) < r * .9);
  const sopra = vicine.length ? Math.min(t.tipo === 'nav' ? 0 : 20 * piccolo, vicine.length * r * .72) : 0;
  t.pose.push({ x, r, spin, val: f.val ?? bit(), tinta: f.tinta ?? tintaACaso(), luce: 1, y: curva(t, x) - mezza(spin, r) + 2 - sopra }); t.sporco = true;
}
function modella(t, w) {
  t.w = w; t.raggio = t.tipo === 'cubo' ? w * .29 : parseFloat(getComputedStyle(t.el).borderTopLeftRadius) || 20; t.pose = [];
  t.pieno = Math.round(w / (t.tipo === 'nav' ? 32 : L <= 650 ? 16 : 20));
  if (t.tipo === 'cubo') return ammucchia(t, w);
  const orlo = t.raggio * .5;
  for (let i = 0, giri = 0; i < t.pieno && giri < 4000; giri++) {
    const x = caso(orlo, w - orlo); if (Math.random() > .06 + .94 * stringi(.4 + 1.1 * onda(t.seme + x / 80), 0, 1) ** 1.6) continue;
    adagia(t, x); i++;
  }
  telaio(t, w, SOPRA + SOTTO);
}
function telaio(t, w, alto) {
  const q = Math.min(devicePixelRatio || 1, 2); t.q = q; t.c.width = Math.round(w * q); t.c.height = Math.round(alto * q);
  t.c.style.width = w + 'px'; t.c.style.height = t.c.height / q + 'px'; t.sporco = true;
}
// Sul logo grande: un mucchio folto che segue la curva del bordo, con qualche cifra che scivola sulla faccia.
function ammucchia(t, w) {
  const n = 54, u = w / 270;
  for (let i = 0; i < n; i++) {
    const z = i / n, s = stringi((Math.random() + Math.random() + Math.random()) / 3 * 1.5 - .25, .03, .97), x = w * (.13 + .74 * s), pende = (x / w - .5) * 1.5;
    const colmo = 23 * u * Math.exp(-(((s - .42) / .22) ** 2)) + 8 * u * Math.exp(-(((s - .8) / .11) ** 2));
    t.pose.push({ x, r: caso(8.5, 12.5) * u, y: curva(t, x) - 3 * u - colmo * (1 - z) + caso(-2, 2) * u, val: bit(), tinta: tintaACaso(), spin: inclina() + pende * Math.abs(pende), luce: z < .3 ? 0 : scegli([1, 1, 2]) });
  }
  for (const [s, giu, r, spin] of [[.25, 14, 10, -.5], [.5, 13, 11, .3], [.7, 16, 10, 1.2]]) t.pose.push({ x: w * s, r: r * u, y: curva(t, w * s) + giu * u, val: bit(), tinta: tintaACaso(), spin, luce: 1 });
  telaio(t, w, SOPRA + t.raggio * .55 + 34 * u);
}
function posa() {
  for (const t of tetti) {
    const r = t.el.getBoundingClientRect(), w = t.tipo === 'cubo' ? t.el.offsetWidth : r.width;
    if (w > 0 && Math.abs(w - t.w) > .5) modella(t, w);
    if (t.tipo === 'pannello') { t.x = r.left + scrollX; t.y = r.top + scrollY; t.c.style.transform = `translate(${t.x}px,${t.y - SOPRA}px)`; }
    else if (t.tipo === 'nav') { t.x = r.left; t.y = r.top; t.c.style.left = '-1px'; t.c.style.top = -SOPRA - 1 + 'px'; }
    else t.c.style.top = -SOPRA + 'px';
  }
  testi = [...document.querySelectorAll('.nav,.hero > div:first-child,.section-head,.entry-copy,.future,.percorso,#progetto,.site-footer')].map(e => {
    const r = e.getBoundingClientRect(), fisso = e === nav, dy = fisso ? 0 : scrollY; return { fisso, x: r.left - 6, y: r.top + dy, X: r.right + 6, Y: r.bottom + dy };
  });
  // Il tasto resta fermo nell'angolo, anche a effetto spento: se serve, «Torna all'inizio» gli lascia il posto.
  radice.style.setProperty('--bit-tasto', piede && innerWidth > 650 ? Math.max(0, Math.round(piede.getBoundingClientRect().right - tasto.offsetLeft + 12)) + 'px' : '0px');
  scorri();
}
const bordo = t => t.tipo === 'nav' ? t.y : t.y - scrollY;
const visibile = t => { if (!t.w) return false; if (t.tipo === 'cubo') return scrollY < hero.offsetHeight + 160; const y = bordo(t); return y > -20 && y < A + 30; };
function dipingi(t) {
  const { g, q } = t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, t.c.width, t.c.height);
  for (const p of t.pose) { g.globalAlpha = chiaro ? .16 : .4; disegna(g, p, p.x + 1.5, p.y + SOPRA + 2, p.r * 1.03, q, 'ombra'); g.globalAlpha = 1; disegna(g, p, p.x, p.y + SOPRA, p.r, q); }
  t.sporco = false;
}

/* ---------- Mouse: si raccolgono bit, ogni 8 si compone una lettera ----------
   I bit sfiorati si mettono in fila sopra il puntatore e si voltano sul valore giusto per la prossima lettera della parola.
   All'ottavo la fila si illumina, diventa la lettera ASCII e vola nel fumetto del robot. */
const PAROLE = ['CIAO', 'DOMECOSE', 'JAVA', 'SQL', 'HELLO'], PASSO = 20, FERMO = 650;
const topo = { x: 0, y: 0, vx: 0, vy: 0, t: 0, mosso: 0 };
let fila = [], strada = 0, parola = 0, scritte = 0, lettere = [], byte = null, sopraMano = 1, attiva = false; // attiva: la raccolta è partita da un bordo e il mouse non si è più fermato
const codice = () => PAROLE[parola][(scritte + lettere.length + (byte ? 1 : 0)) % PAROLE[parola].length].charCodeAt(0);
const completa = () => scritte + lettere.length + (byte ? 1 : 0) >= PAROLE[parola].length; // la parola è già tutta in viaggio
function raccogli(b, x, y) {
  if (byte || completa()) return false;
  const giusto = codice() >> (7 - fila.length) & 1, volta = b.volta ? b.volta % TAU : 0;
  // Si volta con due giri e finisce mostrando il valore giusto.
  fila.push({ x, y, r: b.r, spin: b.spin || 0, tinta: b.tinta, val: giusto, volta: volta + TAU * 2, vx: 0, vy: 0 });
  if (fila.length === 8) { byte = { bit: fila, vita: 0, lettera: String.fromCharCode(codice()) }; fila = []; strada = 0; }
  return true;
}
function lascia(b, vx, vy) {
  if (libere.length > 90) libere.shift();
  libere.push({ x: b.x, y: b.y, r: b.r, spin: b.spin, val: b.val, tinta: b.tinta, volta: b.volta || 0, vx, vy, rota: caso(-5, 5), gira: caso(-7, 7), posata: 0, resta: caso(6, 11), fondo: caso(4, 24), salti: 2 });
}
function sparpaglia() { for (const b of fila) lascia(b, caso(-130, 130), -caso(60, 230)); fila = []; strada = 0; attiva = false; }
function muovi(e) {
  if (!giro || e.pointerType !== 'mouse') return;
  const ora = performance.now(), dt = (ora - topo.t) / 1000, dx = e.clientX - topo.x, dy = e.clientY - topo.y;
  if (dt > 0 && dt < .2) {
    topo.vx = stringi(dx / Math.max(dt, .008), -1500, 1500); topo.vy = stringi(dy / Math.max(dt, .008), -1500, 1500);
    const lungo = dx * dx + dy * dy;
    if (lungo > 1) for (const t of tetti) if (t.tipo !== 'cubo' && visibile(t)) {
      const by = bordo(t); if (Math.min(topo.y, e.clientY) > by + 16 || Math.max(topo.y, e.clientY) < by - 34) continue;
      const restano = t.pose.filter(p => {
        const px = t.x + p.x, py = by + p.y, k = stringi(((px - topo.x) * dx + (py - topo.y) * dy) / lungo, 0, 1);
        if (Math.hypot(topo.x + dx * k - px, (topo.y + dy * k - py) * .8) > 19) return true;
        if (raccogli(p, px, py)) attiva = true; else lascia({ ...p, x: px, y: py }, topo.vx * .16 + caso(-60, 60), -caso(80, 220));
        return false;
      });
      if (restano.length < t.pose.length) { t.pose = restano; t.sporco = true; }
    }
    // Strada facendo se ne aggiungono altri, finché il mouse resta in movimento.
    if (attiva && !byte && (strada += Math.sqrt(lungo)) > 42) { strada = 0; raccogli({ r: 2, tinta: tintaACaso(), spin: caso(-2, 2) }, e.clientX, e.clientY); }
  } else topo.vx = topo.vy = 0;
  if (Math.abs(dx) + Math.abs(dy) > 1) topo.mosso = ora;
  topo.x = e.clientX; topo.y = e.clientY; topo.t = ora;
}
const faiClic = () => { if (attiva) sparpaglia(); }; // il clic arriva comunque alla pagina
const posto = i => [stringi(topo.x, 92, L - 92) + (i - 3.5) * PASSO, topo.y + sopraMano * -44];
function casella(x, y, a, piena) {
  aria.setTransform(dpr, 0, 0, dpr, 0, 0); aria.globalAlpha = a; aria.beginPath(); aria.roundRect(x - 8.5, y - 12.5, 17, 25, 4);
  aria.fillStyle = chiaro ? 'rgba(255,255,255,.82)' : 'rgba(7,19,41,.8)'; aria.fill(); aria.lineWidth = 1; aria.strokeStyle = piena ? (chiaro ? '#169473' : '#a6ffe5') : (chiaro ? '#5a92f7aa' : '#8bbcff77'); aria.stroke();
}
function segno(testo, x, y, lato, a) {
  aria.setTransform(dpr, 0, 0, dpr, 0, 0); aria.globalAlpha = a; aria.font = `800 ${lato}px ui-monospace,Menlo,Consolas,monospace`; aria.textAlign = 'center'; aria.textBaseline = 'middle';
  aria.shadowColor = chiaro ? '#fff' : '#a6ffe5'; aria.shadowBlur = 14 * dpr; aria.fillStyle = chiaro ? '#0b7a5d' : '#d9fff4'; aria.fillText(testo, x, y); aria.shadowBlur = 0;
}
function muoviFila(dt) {
  sopraMano += ((topo.y < 90 ? -1 : 1) - sopraMano) * Math.min(1, dt * 8);
  const segui = (b, i, forza) => {
    const [X, Y] = posto(i), k = 1 - Math.exp(-dt * forza); b.x += (X - b.x) * k; b.y += (Y - b.y) * k; b.r += (9.5 - b.r) * k; b.spin += (0 - b.spin) * k; b.volta += (0 - b.volta) * (1 - Math.exp(-dt * 6)); if (b.volta < .02) b.volta = 0;
  };
  if (attiva && !byte && performance.now() - topo.mosso > FERMO) sparpaglia();
  if (fila.length) {
    for (let i = 0; i < 8; i++) { const [X, Y] = posto(i); casella(X, Y, .8, i < fila.length); }
    fila.forEach((b, i) => { segui(b, i, 17 - i * .7); aria.globalAlpha = 1; disegna(aria, b, b.x, b.y, b.r, dpr); });
  }
  if (byte) {
    byte.vita += dt; const v = byte.vita, unisci = stringi((v - 1.05) / .28, 0, 1), [cx, cy] = posto(3.5);
    if (v < 1.05) { byte.bit.forEach((b, i) => { segui(b, i, 16); if (v > .3) b.volta = 0; casella(b.x, b.y, .9, true); }); const luce = stringi((v - .3) * 5, 0, 1); byte.bit.forEach(b => { aria.globalAlpha = 1; disegna(aria, b, b.x, b.y, b.r, dpr, luce > .5 ? 'acceso' : ''); }); if (luce) { const lato = cx + 4 * PASSO + 46 > L ? 0 : 7, b = byte.bit[lato]; segno((lato ? '= ' : '') + byte.lettera + (lato ? '' : ' ='), b.x + (lato ? 40 : -40), b.y, 22, luce); } }
    else byte.bit.forEach(b => { aria.globalAlpha = 1 - unisci; const e = unisci * unisci; disegna(aria, b, b.x + (cx - b.x) * e, b.y + (cy - b.y) * e, b.r, dpr, 'acceso'); });
    if (unisci >= 1) { lettere.push({ c: byte.lettera, x: cx, y: cy, da: [cx, cy], vita: 0 }); byte = null; }
  }
  lettere = lettere.filter(l => {
    l.vita += dt / 1.05; const v = l.vita, e = v < .2 ? 0 : ((v - .2) / .8) ** 1.7, X = robotX + robotL * .62, Y = A - robotA * .72, [x, y] = l.da;
    if (v < 1) { segno(l.c, x + (X - x) * e, y + (Y - y) * e - Math.sin(Math.min(1, e) * Math.PI) * 90, 22 + 24 * Math.sin(Math.min(1, v * 2.2) * Math.PI / 2) - 26 * e, 1); return true; }
    scritte++; scrivono(); testa.gioia = Math.max(testa.gioia, tempo + .8);
    if (scritte >= PAROLE[parola].length) festeggia();
    return false;
  });
  if (tempo > spegni) { if (fine) { fine = false; scritte = 0; parola = (parola + 1) % PAROLE.length; } video.classList.remove('acceso'); }
}
let spegni = Infinity, fine = false;
function scrivono() { video.innerHTML = `<span></span><i></i>`; video.firstChild.textContent = '> ' + PAROLE[parola].slice(0, scritte) + (scritte >= PAROLE[parola].length ? '!' : ''); video.classList.add('acceso'); spegni = tempo + 9; }
function festeggia() {
  attiva = false; fine = true; spegni = tempo + 3.6; testa.festa = tempo + 3;
  for (let i = 0; i < 46; i++) { const a = -Math.PI / 2 + caso(-.75, .95), v = caso(420, 980); lascia({ x: robotX + caso(-12, 12), y: A - robotA * .7, r: caso(7, 13), spin: caso(0, TAU), val: bit(), tinta: tintaACaso(), volta: caso(0, TAU) }, Math.cos(a) * v, Math.sin(a) * v); }
}

/* ---------- In basso: mucchio di bit e robot ----------
   Il mucchio si dipinge una volta sola, dal fondo al primo piano. Il robot è in WebGL e si ridisegna solo quando si muove.
   Senza WebGL resta il mucchio. Il piè di pagina passa dietro al mucchio, che resta fermo. */
const ROBOT = `precision highp float;
uniform vec2 misura,sguardo;uniform float chiaro,ciglia,gioia,destra,sinistra,luce;
mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float scatola(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float capsula(vec3 p,vec3 a,vec3 b,float r){vec3 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.))-r;}
float piano(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float disco(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.yz),p.x))-vec2(r,h)+.03;return min(max(d.x,d.y),0.)+length(max(d,0.))-.03;}
vec2 meno(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 capo(vec3 p){p-=vec3(0,1.32,0);p.xz=gira(-sguardo.x*.62)*p.xz;p.yz=gira(sguardo.y*.38)*p.yz;return p;}
vec3 corpo(vec3 p){p.xz=gira(-sguardo.x*.25)*p.xz;return p;}
vec2 braccio(vec3 p,float su){
  vec3 s=vec3(.5,.64,0.),m=mix(vec3(.80,.24,.22),vec3(.98,1.42,.12),su),g=mix(s,m,.5)+mix(vec3(.13,.0,-.06),vec3(.16,-.12,0.),su);
  float b=min(capsula(p,s,g,.062),capsula(p,g,m,.062));vec2 r=vec2(b,3.);
  r=meno(r,vec2(length(p-g)-.085,4.));r=meno(r,vec2(length(p-s)-.12,4.));
  vec3 d=normalize(m-g);vec3 h=p-m-d*.07;float mano=length(h)-.13;mano=max(mano,-(length(h-d*.12)-.085));
  return meno(r,vec2(mano,1.));
}
vec2 scena(vec3 w){
  vec3 t=capo(w),c=corpo(w);
  vec2 r=vec2(scatola(t,vec3(.66,.47,.44),.2),1.);
  float schermo=max(piano(t.xy,vec2(.52,.33),.15),abs(t.z-.45)-.08);
  r.x=max(r.x,-schermo);r=meno(r,vec2(max(piano(t.xy,vec2(.55,.36),.17),abs(t.z-.33)-.055),2.));
  vec3 o=t;o.x=abs(o.x)-.69;r=meno(r,vec2(disco(o,.19,.075),4.));r=meno(r,vec2(disco(o-vec3(.07,0,0),.1,.05),1.));
  r=meno(r,vec2(capsula(t,vec3(0,.44,0),vec3(0,.68,0),.028),3.));r=meno(r,vec2(length(t-vec3(0,.76,0))-.095,5.));
  r=meno(r,vec2(capsula(c,vec3(0,.7,0),vec3(0,.95,0),.13),3.));
  float b=scatola(c-vec3(0,.42,0),vec3(.46,.39,.35),.17);r=meno(r,vec2(b,1.));
  r=meno(r,vec2(max(piano(c.xy-vec2(0,.47),vec2(.25,.17),.05),abs(c.z-.34)-.028)-.006,6.));
  vec3 a=c;a.x=abs(a.x);r=meno(r,braccio(a,c.x>0.?destra:sinistra));
  return r;
}
float rettangolo(vec2 p,vec2 b){vec2 q=abs(p)-b;return max(q.x,q.y);}
void main(){
  vec2 s=(gl_FragCoord.xy/misura-vec2(.5,0.))*vec2(2.42*misura.x/misura.y,2.42);
  vec3 o=vec3(s.x,s.y+.02+.4,4.),v=normalize(vec3(0.,-.12,-1.));
  float t=0.;vec2 q;bool preso=false;
  for(int i=0;i<90;i++){q=scena(o+v*t);if(q.x<.0022){preso=true;break;}t+=q.x*.9;if(t>6.)break;}
  if(!preso){gl_FragColor=vec4(0);return;}
  vec3 w=o+v*t;vec2 e=vec2(.004,-.004);
  vec3 n=normalize(e.xyy*scena(w+e.xyy).x+e.yyx*scena(w+e.yyx).x+e.yxy*scena(w+e.yxy).x+e.xxx*scena(w+e.xxx).x);
  vec3 l=normalize(vec3(-.58,.7,.55));
  float ombra=1.,k=.05;for(int i=0;i<18;i++){float h=scena(w+n*.02+l*k).x;ombra=min(ombra,9.*h/k);k+=clamp(h,.03,.2);if(ombra<.02||k>2.2)break;}ombra=clamp(ombra,0.,1.);
  float occ=clamp(1.-1.7*((.08-scena(w+n*.08).x)+.6*(.2-scena(w+n*.2).x)),.25,1.);
  float m=q.y,lucido=.5;vec3 c=vec3(.93,.96,1.),acceso=vec3(0.);vec3 menta=vec3(.65,1.,.90);
  vec3 h=capo(w),b=corpo(w);
  if(m<1.5){if(abs(b.y-.2)<.012&&w.y<.8)c*=.55;if(abs(h.y+.36)<.010&&w.y>.85)c*=.6;}
  if(m>1.5&&m<2.5){c=vec3(.025,.04,.09);lucido=.9;
    vec2 f=h.xy-vec2(sguardo.x*.07,-sguardo.y*.06);
    vec2 g=vec2(abs(f.x)-.2,f.y-.05);float occhio=length(max(abs(g)-vec2(.022,.055*ciglia),0.))-.052*mix(.35,1.,ciglia);
    float arco=max(abs(length(g+vec2(0.,.05))-.10)-.026,-(g.y+.02));
    float bocca=max(abs(length(f-vec2(0.,.0))-.17)-.018,f.y+.115-.03*gioia);
    float d=min(mix(occhio,arco,step(.5,gioia)),bocca);
    acceso=menta*(smoothstep(.008,-.008,d)*1.05+.30*exp(-max(d,0.)*20.));acceso*=.93+.07*sin(h.y*190.);}
  if(m>2.5)c=vec3(.33,.40,.55);
  if(m>3.5)c=vec3(.24,.50,.95);
  if(m>4.5){c=vec3(1.,.5,.15);acceso=vec3(1.,.48,.12)*luce;}
  if(m>5.5){c=vec3(.03,.06,.13);vec2 d=b.xy-vec2(0.,.47);
    // la D a pixel del logo
    float u=.036;vec2 z=d+vec2(.03,0.);float D=min(min(rettangolo(z+vec2(u*2.,0.),vec2(u*.9,u*3.)),rettangolo(z+vec2(0.,-u*2.3),vec2(u*2.2,u*.75))),min(rettangolo(z+vec2(0.,u*2.3),vec2(u*2.2,u*.75)),rettangolo(z-vec2(u*2.2,0.),vec2(u*.8,u*1.9))));
    float P=rettangolo(z-vec2(u*4.6,-u*2.3),vec2(u*.7));acceso=menta*smoothstep(.006,-.006,D)*.95+vec3(1.,.72,.38)*smoothstep(.006,-.006,P);}
  float dif=clamp(dot(n,l)*.86+.14,0.,1.)*mix(.16,1.,ombra);
  vec3 sole=mix(vec3(.96,.96,.98),vec3(1.04,1.,.97),chiaro),cielo=mix(vec3(.25,.38,.72),vec3(.60,.70,.92),chiaro);
  vec3 u=c*(sole*dif*.86+cielo*(.62+.38*n.y)*occ);
  float orlo=pow(1.-max(0.,dot(n,-v)),3.);
  u+=orlo*max(0.,n.x+.1)*vec3(1.,.55,.25)*mix(.55,.15,chiaro)+orlo*max(0.,-n.x)*vec3(.35,.65,1.)*mix(.4,.1,chiaro);
  u+=lucido*.5*pow(max(0.,dot(reflect(v,n),l)),30.)*ombra+acceso;
  gl_FragColor=vec4(pow(clamp(u,0.,1.),vec3(.93)),1.);
}`;
const vetrina = crea('div', 'bit-scena', document.body);
vetrina.setAttribute('aria-hidden', 'true');
const [tappeto, robot, davanti] = ['', 'bit-robot', ''].map(c => crea('canvas', c, vetrina)), video = crea('div', 'bit-video', vetrina);
const forno = document.createElement('canvas');
let gl = null, disegno = null, scenaPronta = false, scenaL = 0, profilo = null, robotX = 0, robotL = 0, robotA = 0, robotT = 0, vivo = false;
const testa = { x: .25, y: 0, mx: .25, my: 0, ciglia: 1, batte: 3, cambio: 0, destra: 0, sinistra: 0, gioia: 0, festa: 0, saluta: 1, fino: 3, luce: .8, firma: '', salto: 0 };

function programma(sorgente) {
  const p = gl.createProgram();
  for (const [tipo, testo] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, sorgente]]) {
    const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p;
}
function accendi() {
  const q = Math.min(devicePixelRatio || 1, 2) * 2, W = Math.round(robotL * q), H = Math.round(robotA * q);
  if (forno.width !== W || forno.height !== H) { forno.width = W; forno.height = H; }
  gl.viewport(0, 0, W, H); gl.useProgram(disegno); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const u = (nome, ...v) => gl[`uniform${v.length}f`](gl.getUniformLocation(disegno, nome), ...v);
  u('misura', W, H); u('sguardo', testa.x, testa.y); u('chiaro', chiaro ? 1 : 0); u('ciglia', testa.ciglia); u('gioia', tempo < testa.gioia || tempo < testa.festa ? 1 : 0); u('destra', testa.destra); u('sinistra', testa.sinistra); u('luce', testa.luce);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const g = robot.getContext('2d'); g.clearRect(0, 0, robot.width, robot.height); g.drawImage(forno, 0, 0, robot.width, robot.height);
}
function allestisci() {
  const stretto = L <= 900, w = radice.clientWidth, h = 104, q = Math.min(devicePixelRatio || 1, 2), qm = Math.min(q, 4096 / w), scala = stretto ? .8 : 1;
  scenaL = w; robotA = stretto ? 100 : 142; robotL = Math.round(robotA * .98); robotX = stretto ? 56 : stringi((w - 1190) / 4 + 46, 74, 126);
  for (const c of [tappeto, davanti]) { c.width = Math.round(w * qm); c.height = Math.round(h * qm); c.style.width = w + 'px'; c.style.height = h + 'px'; }
  robot.width = Math.round(robotL * q); robot.height = Math.round(robotA * q);
  robot.style.cssText = `width:${robotL}px;height:${robotA}px;left:${robotX - robotL / 2}px;bottom:24px`;
  video.style.left = robotX + robotL * .46 + 'px'; video.style.bottom = 24 + robotA * .62 + 'px';
  const seme = caso(0, 200), alto = x => (28 + 9 * onda(seme + x / 150) + 5 * onda(seme + 60 + x / 47) + 12 * Math.exp(-(((x - robotX) / (robotL * .75)) ** 2)) + 15 * Math.exp(-(w - x) / 90)) * scala + 8;
  const g = tappeto.getContext('2d'), v = davanti.getContext('2d');
  g.setTransform(qm, 0, 0, qm, 0, 0); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, h - alto(x) + 13); g.lineTo(w, h); g.closePath(); g.fillStyle = chiaro ? '#2a4a8c' : '#0a1a3c'; g.fill();
  const n = Math.round(w / 1.9);
  for (let i = 0; i < n; i++) {
    const z = i / n, x = caso(-8, w + 8), r = (11.5 + 5 * z + caso(-1.5, 2)) * scala, y = h - alto(x) * (1 - z ** 1.35) + caso(-3, 3);
    const f = { val: bit(), tinta: tintaACaso(), spin: Math.random() < .3 ? caso(0, TAU) : caso(-.75, .75), piatta: caso(.82, 1), luce: Math.random() < .2 + .2 * z ? 2 : Math.random() < .3 ? 0 : 1 };
    for (const c of z > .42 ? [g, v] : [g]) { c.globalAlpha = chiaro ? .3 : .5; disegna(c, f, x + 1.5, y + 3, r * 1.06, qm, 'ombra'); c.globalAlpha = 1; disegna(c, f, x, y, r, qm); }
  }
  for (const c of [g, v]) {
    c.setTransform(qm, 0, 0, qm, 0, 0); c.globalCompositeOperation = 'source-atop'; const s = c.createLinearGradient(0, h - 52, 0, h);
    s.addColorStop(0, 'rgba(6,14,40,0)'); s.addColorStop(1, chiaro ? 'rgba(20,44,110,.34)' : 'rgba(4,10,32,.66)'); c.fillStyle = s; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
  }
  profilo = alto;
  if (gl) accendi();
  const info = piede?.querySelector('.footer-info');
  if (info) { // sugli schermi larghi la scritta del piè di pagina parte a destra del robot
    const rientro = m => radice.style.setProperty('--bit-piede', m + 'px');
    rientro(0); radice.style.removeProperty('--bit-riga'); const alta = info.offsetHeight;
    if (w > 650 && gl) {
      rientro(Math.max(0, Math.round(robotX + robotL * .56 - piede.getBoundingClientRect().left))); const righe = [...info.querySelectorAll('a')].map(a => a.getBoundingClientRect().top);
      if (info.offsetHeight > alta || Math.max(...righe) - Math.min(...righe) > 4) radice.style.setProperty('--bit-riga', '2.9'); // se va a capo, righe ben staccate
    }
  }
  liberaPiede(scenaL <= 650 && gl ? [tappeto, davanti, robot] : [tappeto, davanti]);
}
function preparaScena() {
  if (scenaPronta) return;
  try {
    gl = forno.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (gl) {
      disegno = programma(ROBOT); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
  } catch (e) { gl = null; }
  if (!gl) { robot.remove(); video.remove(); }
  allestisci(); scenaPronta = true; setTimeout(provaScheda, 600);
}
function provaScheda() { // se la scheda grafica è lenta il robot resta fermo
  if (!gl) return;
  let costo = 99;
  for (let i = 0; i < 5; i++) { const t0 = performance.now(); accendi(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); costo = Math.min(costo, performance.now() - t0); if (costo < 14 || i && costo > 60) break; }
  vivo = costo < 14;
}
forno.addEventListener('webglcontextlost', () => { gl = null; });
// Il piè di pagina passa dietro alla scena: la pagina si allunga giusto quanto serve perché in fondo i collegamenti restino fuori.
function liberaPiede(strati) {
  if (!piede) return;
  const n = Math.ceil(scenaL / 6), alto = 220, c = document.createElement('canvas'), g = c.getContext('2d'), base = vetrina.getBoundingClientRect().bottom; c.width = n; c.height = alto;
  for (const s of strati) { const r = s.getBoundingClientRect(); g.drawImage(s, r.left / 6, alto - (base - r.top), r.width / 6, r.height); }
  const d = g.getImageData(0, 0, n, alto).data, cima = x => { let y = 0; while (y < alto && d[(y * n + x) * 4 + 3] < 120) y++; return alto - y - 10; };
  radice.style.setProperty('--bit-fondo', '0px'); let manca = 0;
  for (const a of piede.querySelectorAll('a')) {
    const b = a.getBoundingClientRect(), vuoto = radice.scrollHeight - scrollY - b.bottom;
    for (let x = Math.max(0, Math.floor(b.left / 6)); x <= Math.min(n - 1, Math.floor(b.right / 6)); x++) manca = Math.max(manca, cima(x) + 8 - vuoto);
  }
  radice.style.setProperty('--bit-fondo', Math.ceil(manca) + 'px');
}
// Il robot segue il mouse, saluta quando ci si avvicina ed esulta quando la parola è completa.
function anima(dt) {
  if (!gl || !vivo || (robotT += dt) < .032) return;
  dt = robotT; robotT = 0;
  const cx = robotX, cy = A - robotA * .65, dx = topo.x - cx, dy = topo.y - cy, fermo = performance.now() - topo.t > 3500, esulta = tempo < testa.festa;
  if (!fermo) { testa.mx = stringi(dx / 440, -1, 1); testa.my = stringi(dy / 440, -.8, .35); if (Math.hypot(dx, dy) < 140) { testa.fino = Math.max(testa.fino, tempo + .9); testa.gioia = Math.max(testa.gioia, tempo + .5); } }
  else if (tempo > testa.cambio) { testa.cambio = tempo + caso(2.5, 6); testa.mx = caso(-.2, .9); testa.my = caso(-.6, .1); if (Math.random() < .2) testa.fino = tempo + 1.8; }
  const k = 1 - Math.exp(-dt * 5), kb = 1 - Math.exp(-dt * 12); testa.x += (testa.mx - testa.x) * k; testa.y += (testa.my - testa.y) * k;
  const onde = .82 + .18 * Math.sin(tempo * 12); testa.destra += ((esulta || tempo > testa.saluta && tempo < testa.fino ? onde : 0) - testa.destra) * kb; testa.sinistra += ((esulta ? .82 - .18 * Math.sin(tempo * 12) : 0) - testa.sinistra) * kb;
  if (tempo > testa.batte + .14) testa.batte = tempo + caso(2, 5.5); testa.ciglia = tempo > testa.batte ? .08 : 1;
  testa.luce = Math.round((.55 + .45 * Math.sin(tempo * (esulta ? 14 : 2.4))) * 12) / 12;
  const salto = esulta ? Math.abs(Math.sin(tempo * 7)) * 13 : 0; if (salto !== testa.salto) { testa.salto = salto; robot.style.transform = salto ? `translateY(${-salto.toFixed(1)}px)` : ''; }
  const firma = [testa.x, testa.y, testa.destra, testa.sinistra, testa.ciglia, testa.luce, tempo < testa.gioia || esulta ? 1 : 0].map(n => n.toFixed(2)).join();
  if (firma !== testa.firma) { testa.firma = firma; accendi(); }
}

/* ---------- Bit che cadono nel mucchio: rimbalzano, poi restano un poco ---------- */
function muoviLibere(dt, scatto) {
  libere = libere.filter(n => {
    if (n.posata) return (n.posata += dt) < n.resta + 1.5;
    n.vy += 1150 * dt; n.vx *= 1 - dt * .7; n.x += n.vx * dt; n.y += n.vy * dt - scatto; n.spin += n.rota * dt; n.volta += n.gira * dt;
    if (profilo && n.vy > 0) {
      const terra = A + 10 - profilo(n.x) + n.fondo;
      if (n.y > terra) { n.y = terra; if (n.salti-- > 0 && n.vy > 170) { n.vy *= -.36; n.vx = n.vx * .6 + caso(-40, 40); n.rota *= .6; } else { n.posata = .001; n.quota = terra - A; n.volta = Math.cos(n.volta) < 0 ? Math.PI : 0; n.piatta = .85; } }
    }
    return n.x > -80 && n.x < L + 80 && n.y < A + 80;
  });
}
function disegnaLibere() {
  for (const n of libere) {
    if (!n.posata) { aria.globalAlpha = 1; disegna(aria, n, n.x, n.y, n.r, dpr); continue; }
    const o = stringi((n.resta + 1.5 - n.posata) / 1.5, 0, 1), y = A + n.quota;
    aria.globalAlpha = .45 * o; disegna(aria, n, n.x + 1.5, y + 3, n.r * 1.05, dpr, 'ombra'); aria.globalAlpha = o; disegna(aria, n, n.x, y, n.r, dpr);
  }
}

/* ---------- Animazione ---------- */
let somma = 0, conta = 0, tettiT = 0;
function qualita(dt) {
  if (tempo < 2.5) return;
  somma += dt; if (++conta < 90) return;
  const media = somma / conta; somma = conta = 0;
  if (media > .024 && livello < 3) { livello++; misura(); }
  else if (media > .045) { ferma(); fila = []; lettere = []; byte = null; libere = []; aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); } // computer troppo lento: restano le cifre posate
}
const copre = (x, y) => { const Y = y + scrollY; for (const r of testi) if (x > r.x && x < r.X && (r.fisso ? y > r.y && y < r.Y : Y > r.y && Y < r.Y)) return true; return false; };
function quadro(ora) {
  giro = requestAnimationFrame(quadro);
  const passato = (ora - prima) / 1000; if (passato < .01) return;
  prima = ora; const dt = Math.min(passato, .05); tempo += dt;
  if (passato < .25) qualita(passato);
  if (!giro) return;

  const scatto = scrollY - rottaY; rottaY = scrollY;
  const folte = scrollY > hero.offsetHeight * .75 ? .6 : 1, posabili = tetti.filter(t => t.tipo !== 'cubo' && visibile(t));
  const calo = Math.exp(-dt * 2), scia = performance.now() - topo.t < 90 ? Math.min(1, dt * 9) : 0;
  aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height);

  // Colonne in lontananza: la testa scende a scatti di una cella e le cifre dietro sfumano, cambiando ogni tanto.
  for (let n = 0; n < colonne.length; n++) {
    const c = colonne[n]; c.y += c.v * dt - scatto * .3; if (c.y - c.lunga * CELLA > A || c.y < -A) colonna(c);
    if (n / colonne.length > folte) continue;
    const capo = Math.floor(c.y / CELLA), r = c.r * dpr * 1.6;
    for (let i = 0; i < c.lunga; i++) {
      const y = (capo - i) * CELLA; if (y < -10 || y > A) continue;
      const a = (i ? c.a * (1 - i / c.lunga) : Math.min(1, c.a * 1.9)) * (copre(c.x, y) ? .22 : 1), h = (capo - i) * 7919 + c.seme * 31 + ((capo - i + c.seme) % 5 ? 0 : Math.floor(tempo * 5));
      aria.globalAlpha = a; aria.setTransform(r, 0, 0, r, c.x * dpr, y * dpr); aria.drawImage(fili[i ? 0 : 1][(h ^ h >> 3) & 1], -1, -1, 2, 2);
    }
  }
  for (const f of volanti) {
    if (scia && f.piano < 2) {
      const dx = f.x - topo.x, dy = f.y - topo.y, d2 = dx * dx + dy * dy;
      if (f.piano === 1 && fila.length && f.vista > .5 && d2 < 2500 && raccogli(f, f.x, f.y)) { daCapo(f); continue; } // si prendono anche al volo
      if (d2 < 19600) { const k = (1 - d2 / 19600) * scia * f.z; f.ex += topo.vx * .28 * k; f.ey += topo.vy * .28 * k; }
    }
    f.ex *= calo; f.ey *= calo; f.fase += f.ritmo * dt; const yPrima = f.y;
    f.x += (Math.sin(f.fase) * 9 * f.z + f.ex) * dt; const cade = (f.vy + f.ey) * dt; f.y += cade - scatto * f.z;
    f.volta += f.gira * dt; const spin = f.spin + Math.sin(f.fase * 1.3) * f.dondola;
    if (f.piano === 1 && cade > 0 && f.vista > .3) for (const t of posabili) {
      const lx = f.x - t.x; if (lx < t.raggio * .5 || lx > t.w - t.raggio * .5 || t.pose.length > t.pieno * 1.12) continue;
      const quota = bordo(t) - 9, y0 = yPrima - scatto * f.z;
      if (y0 < quota && f.y >= quota && Math.random() < (t.tipo === 'nav' ? .25 : .7)) { adagia(t, lx, { r: f.r, tinta: f.tinta, val: Math.cos(f.volta) < 0 ? 1 - f.val : f.val }); daCapo(f); break; }
    }
    const m = 60; if (f.x < -m) f.x += L + 2 * m; else if (f.x > L + m) f.x -= L + 2 * m;
    if (f.y > A + m) { if (Math.abs(scatto) < 2) daCapo(f); else f.y -= A + 2 * m; } else if (f.y < -140) f.y += A + 200;
    const meta = f.i / volanti.length >= folte ? 0 : copre(f.x, f.y) ? .24 : 1;
    f.vista += (meta - f.vista) * Math.min(1, dt * 5); if (f.vista < .02) continue;
    aria.globalAlpha = f.a * f.vista; disegna(aria, { ...f, spin }, f.x, f.y, f.r, dpr, f.piano === 2 ? 'sfocata' : f.piano === 1 && !chiaro ? 'acceso' : '');
  }
  muoviLibere(dt, scatto); disegnaLibere(); muoviFila(dt); anima(dt);
  tettiT += dt;
  if (tettiT > .05) {
    for (const t of tetti) if (visibile(t)) { if (t.tipo !== 'cubo' && t.pose.length < t.pieno * .8 && !fila.length && Math.random() < .02) adagia(t, caso(t.raggio, t.w - t.raggio)); if (t.sporco) dipingi(t); }
    tettiT = 0; if (!stagione()) togli();
  }
}

/* ---------- Accensione, tasto e cambi della pagina ---------- */
function ferma() { cancelAnimationFrame(giro); giro = 0; }
function avvia() {
  ferma(); L = innerWidth; A = innerHeight; posa(); preparaScena(); posa();
  for (const t of tetti) if (t.w) dipingi(t);
  if (calmo.matches) { fila = []; lettere = []; byte = null; libere = []; aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); return; }
  misura(); prima = performance.now(); rottaY = scrollY; tempo = somma = conta = 0; testa.batte = 3; testa.cambio = testa.gioia = testa.festa = 0; testa.saluta = 1; testa.fino = 3; spegni = Infinity; fine = false; scritte = 0; video.classList.remove('acceso'); giro = requestAnimationFrame(quadro);
}
function scrivi() { radice.classList.toggle('bit-spenti', !accesa); tasto.title = accesa ? 'Spegni la pioggia di bit' : 'Accendi la pioggia di bit'; tasto.setAttribute('aria-label', tasto.title); }
let attesa = 0;
function togli() {
  ferma(); osserva.disconnect(); tema.disconnect(); removeEventListener('pointermove', muovi); removeEventListener('pointerdown', faiClic); removeEventListener('scroll', scorri); removeEventListener('resize', adatta);
  for (const e of [vetrina, tela, strato, tasto, stile, ...tetti.map(t => t.c)]) e.remove(); radice.style.removeProperty('--bit-tasto'); tetti.length = 0; accesa = false;
}
tasto.onclick = () => {
  accesa = !accesa; try { localStorage.setItem(CHIAVE, accesa ? 'si' : 'no'); } catch (e) {}
  clearTimeout(attesa); scrivi(); if (accesa) avvia(); else attesa = setTimeout(ferma, 650);
};
function scorri() {
  const sotto = nav.getBoundingClientRect().bottom + 16;
  for (const t of tetti) if (t.tipo === 'pannello') t.c.classList.toggle('sopra', t.y - scrollY > sotto);
}
function adatta() {
  if (giro && (innerWidth !== L || Math.abs(innerHeight - A) > 120)) misura(); posa();
  if (scenaPronta && radice.clientWidth !== scenaL) { L = innerWidth; allestisci(); }
}
const osserva = new ResizeObserver(() => { posa(); if (!giro && accesa) for (const t of tetti) if (t.w && t.sporco) dipingi(t); });
const tema = new MutationObserver(() => { const era = chiaro; prepara(); if (era === chiaro) return; if (scenaPronta) allestisci(); for (const t of tetti) if (t.w) dipingi(t); });
try { accesa = localStorage.getItem(CHIAVE) !== 'no'; } catch (e) {}
prepara(); scrivi();
[nav, document.body, ...pannelli].forEach(e => osserva.observe(e));
tema.observe(radice, { attributes: true, attributeFilter: ['data-theme'] });
addEventListener('pointermove', muovi, { passive: true });
addEventListener('pointerdown', faiClic, { passive: true });
addEventListener('scroll', scorri, { passive: true });
addEventListener('resize', adatta);
calmo.addEventListener('change', () => { if (accesa) avvia(); });
if (accesa) avvia(); else posa();
})();
