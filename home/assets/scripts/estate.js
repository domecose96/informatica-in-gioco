/* Estate, solo in home. Compare da sola ogni anno dal 15 luglio al 15 agosto, estremi compresi.
   Bolle di sapone in aria; sabbia, conchiglie e ombrelloni sui pannelli e sul logo; in basso il mare e un granchio sulla spiaggia, fissi nello schermo.
   Il mare è una superficie a molle: mouse, palloni e gocce fanno onde vere. Il mouse spazza la sabbia e scoppia le bolle.
   Nel mare galleggiano dei palloni: con un clic saltano, e si possono colpire col mouse. Dopo tre palleggi senza toccare l'acqua salta fuori un delfino.
   Con le animazioni ridotte resta tutto fermo. I canvas non ricevono clic, un clic su un pallone non apre ciò che c'è sotto, e nessun elemento della home si sposta.
   Anteprima fuori stagione, solo in locale: ?festa=estate. Questo file va caricato prima degli altri effetti, neve.js per ultimo. */
(() => {
const festa = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && new URLSearchParams(location.search).get('festa'), prova = festa === 'estate';
if (festa && !prova) return;
if (prova) { // finché si caricano gli script la data è un giorno d'estate: così gli altri effetti restano spenti
  const vera = Date.now, finta = new Date(new Date().getFullYear(), 6, 15, 12).getTime();
  Date.now = () => finta; addEventListener('DOMContentLoaded', () => { Date.now = vera; }, { once: true });
}
const stagione = () => { if (prova) return true; const d = new Date(Date.now()), m = d.getMonth(), g = d.getDate(); return m === 6 && g >= 15 || m === 7 && g <= 15; };
if (!stagione()) return;

const CHIAVE = 'domecose-home-estate', TAU = Math.PI * 2;
const radice = document.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)');
const nav = document.querySelector('.nav'), hero = document.querySelector('#home'), cubo = document.querySelector('.prism-tilt');
const pannelli = [...document.querySelectorAll('main > .glass')], piede = document.querySelector('.site-footer');
if (!nav || !hero) return;

const caso = (a, b) => a + Math.random() * (b - a), stringi = (v, a, b) => v < a ? a : v > b ? b : v, scegli = v => v[Math.floor(Math.random() * v.length)];
const crea = (tag, classe, dove) => { const e = document.createElement(tag); e.className = classe; dove.append(e); return e; };
const semi = Float32Array.from({ length: 256 }, () => caso(-1, 1)); // rumore morbido fra -1 e 1, per vento e mucchi
const onda = x => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return semi[i & 255] * (1 - s) + semi[(i + 1) & 255] * s; };
const sfuma = (a, b, x) => { const k = stringi((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

const stile = document.createElement('style');
stile.textContent = `
.mare-aria,.mare-tetto{pointer-events:none;transition:opacity .6s ease}
.mare-aria{position:fixed;inset:0;width:100%;height:100%;z-index:25}
.mare-tetti{position:absolute;top:0;left:0;width:100%;height:0;pointer-events:none}
.mare-tetto{position:absolute;left:0;top:0;max-width:none;z-index:10}
.mare-tetto.sopra{z-index:21}
.prism-tilt>.mare-tetto{transform:translateZ(1px)}
.mare-scena{position:fixed;left:0;right:0;bottom:-10px;height:0;z-index:22;pointer-events:none}
.mare-scena>*{position:absolute;left:0;bottom:0;max-width:none;transition:opacity .6s ease}
:root[data-theme=dark] .iconbtn.mare-tasto{background:linear-gradient(180deg,#ffffff2e,#ffffff0d 45%,#ffffff05),#1b376e;color:#eaf3ff}
html:not(.mare-spenti) .site-footer{border-bottom:var(--mare-fondo,0) solid transparent}
.site-footer{padding-right:var(--mare-tasto,0)}
.footer-top{flex-shrink:0}
html:not(.mare-spenti) .footer-info{padding-left:var(--mare-piede,0);line-height:var(--mare-riga,inherit)}
.mare-spenti :is(.mare-aria,.mare-tetto,.mare-scena>*){opacity:0!important}
.iconbtn.mare-tasto{position:fixed;right:18px;bottom:18px;z-index:30}
.mare-spenti .mare-tasto svg{opacity:.45}
@media print{.mare-scena,.mare-aria,.mare-tetti,.mare-tetto,.mare-tasto{display:none!important}}`;
document.head.append(stile);

const tela = crea('canvas', 'mare-aria', document.body), aria = tela.getContext('2d');
const strato = crea('div', 'mare-tetti', document.body);
tela.setAttribute('aria-hidden', 'true'); strato.setAttribute('aria-hidden', 'true');
const tasto = crea('button', 'iconbtn mare-tasto', document.body);
tasto.type = 'button';
tasto.innerHTML = '<svg class="dc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12.500a9 9 0 0 1 18 0ZM8.500 12.500c0-4 1.400-7.500 3.500-9 2.100 1.500 3.500 5 3.500 9M12 3.500V2.300M12 12.500V21M6 21h12"/></svg>';

let L = 0, A = 0, dpr = 1, chiaro = false, accesa = true, giro = 0, prima = 0, tempo = 0, livello = 0;
let bolle = [], scoppi = [], testi = [], rottaY = scrollY;

/* ---------- Disegni fatti una volta sola: bolle, palloni, delfino, cose da spiaggia ---------- */
const foglio = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let bolla = null, bollaLontana = null;
function disegnaBolla() {
  const c = foglio(160), g = c.getContext('2d'), forza = chiaro ? .95 : .85; g.translate(80, 80); g.scale(74, 74);
  let s = g.createRadialGradient(0, 0, .45, 0, 0, 1); s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.75, chiaro ? 'rgba(90,150,255,.10)' : 'rgba(150,215,255,.10)'); s.addColorStop(1, chiaro ? 'rgba(60,120,240,.34)' : 'rgba(190,235,255,.36)');
  g.fillStyle = s; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill();
  if (g.createConicGradient) { // riflessi cangianti lungo il bordo
    s = g.createConicGradient(.6, 0, 0); (chiaro ? ['#ff5fb0', '#8f6bff', '#2f9bff', '#12c7b4', '#ffb52e', '#ff5fb0'] : ['#ff9ad5', '#b9a2ff', '#7fd0ff', '#8dffe0', '#ffe59a', '#ff9ad5']).forEach((t, i, v) => s.addColorStop(i / (v.length - 1), t));
    g.strokeStyle = s; for (const [w, a, r] of [[.16, .22, .90], [.075, .5, .945], [.03, forza, .975]]) { g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
  }
  g.globalAlpha = .95; g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = .1; g.beginPath(); g.arc(0, 0, .72, 3.55, 4.35); g.stroke(); g.lineWidth = .05; g.globalAlpha = .6; g.beginPath(); g.arc(0, 0, .74, .45, 1.05); g.stroke();
  g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-.30, -.60, .06, .04, -.5, 0, TAU); g.fill();
  bolla = c; bollaLontana = foglio(160); const z = bollaLontana.getContext('2d'); // fuori fuoco: tante copie leggere un po' spostate
  z.globalAlpha = .07; for (let i = 0; i < 48; i++) { const a = i * 2.39996, d = Math.sqrt(i / 48) * 9; z.drawImage(c, 10 + Math.cos(a) * d, 10 + Math.sin(a) * d, 140, 140); }
}
const SPICCHI = [['#ff4d5e', '#ffffff', '#ffc62e', '#ffffff', '#1fa8ff', '#ffffff'], ['#ff7a2f', '#fff7e8', '#19c3a6', '#fff7e8', '#ff4f9a', '#fff7e8'], ['#2f6bff', '#ffffff', '#ff4d5e', '#ffffff', '#ffc62e', '#ffffff']];
const palloni = SPICCHI.map(tinte => { // una sfera a spicchi, calcolata punto per punto: quando rotola basta girarla
  const N = 176, c = foglio(N), g = c.getContext('2d'), d = g.createImageData(N, N), polo = [.34, -.42, .84], a = [.92, 0, -.372], b = [polo[1] * a[2] - polo[2] * a[1], polo[2] * a[0] - polo[0] * a[2], polo[0] * a[1] - polo[1] * a[0]];
  const rgb = tinte.map(t => [1, 3, 5].map(i => parseInt(t.slice(i, i + 2), 16)));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let R = 0, G = 0, B = 0, n = 0;
    for (const [ox, oy] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) {
      const u = ((x + ox) / N * 2 - 1) * 1.02, v = ((y + oy) / N * 2 - 1) * 1.02, q = 1 - u * u - v * v; if (q < 0) continue;
      const z = Math.sqrt(q), alto = u * polo[0] + v * polo[1] + z * polo[2], giro = Math.atan2(u * b[0] + v * b[1] + z * b[2], u * a[0] + v * a[1] + z * a[2]) / TAU * 6 + 6;
      let t = alto > .955 || alto < -.955 ? [255, 255, 255] : rgb[Math.floor(giro) % 6]; const orlo = Math.abs(giro - Math.round(giro)) * Math.sqrt(1 - alto * alto); if (orlo < .025 && alto < .955) t = t.map(k => k * .86); // cucitura
      R += t[0]; G += t[1]; B += t[2]; n++;
    }
    if (n) { const i = (y * N + x) * 4; d.data[i] = R / n; d.data[i + 1] = G / n; d.data[i + 2] = B / n; d.data[i + 3] = n * 63.75; }
  }
  g.putImageData(d, 0, 0); return c;
});
const luce = (() => { // luce e ombra del pallone: restano ferme mentre gira
  const c = foglio(176), g = c.getContext('2d'); g.translate(88, 88); g.scale(86, 86); g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.clip();
  let s = g.createRadialGradient(-.32, -.42, .1, -.1, -.12, 1.15); s.addColorStop(0, 'rgba(255,255,255,.34)'); s.addColorStop(.35, 'rgba(255,255,255,0)'); s.addColorStop(.62, 'rgba(20,20,90,.10)'); s.addColorStop(1, 'rgba(14,14,80,.62)'); g.fillStyle = s; g.fillRect(-1, -1, 2, 2);
  s = g.createRadialGradient(.35, .8, 0, .35, .8, .7); s.addColorStop(0, 'rgba(120,225,255,.35)'); s.addColorStop(1, 'rgba(120,225,255,0)'); g.fillStyle = s; g.fillRect(-1, -1, 2, 2);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-.42, -.52, .17, .10, -.75, 0, TAU); g.fill(); return c;
})();
function disegnaPallone(g, p, q, oy = 0) {
  const k = 1 / stringi(p.schiaccia || 1, .7, 1.3), c = Math.cos(p.ang) * p.r * q, s = Math.sin(p.ang) * p.r * q, Y = (p.y + oy) * q, h = p.schiaccia || 1;
  g.setTransform(c * k, s * h, -s * k, c * h, p.x * q, Y); g.drawImage(palloni[p.tinta], -1.02, -1.02, 2.04, 2.04);
  g.setTransform(p.r * q * k, 0, 0, p.r * q * h, p.x * q, Y); g.drawImage(luce, -1.02, -1.02, 2.04, 2.04);
}
const delfino = (() => { // di profilo, muso a destra; 150 punti per unità, origine in (187, 95)
  const c = foglio(360, 186), g = c.getContext('2d'); g.translate(187, 95); g.scale(150, 150); g.lineJoin = 'round';
  const corpo = new Path2D('M1 .06C.92-.01.84-.03.75-.07.68-.25.48-.32.25-.32-.2-.32-.6-.14-.88-.03L-.88.03C-.5.17-.1.27.25.24.5.22.68.17.78.115.87.125.95.115 1 .06Z');
  const pinna = new Path2D('M.2-.29C.1-.43-.02-.53-.17-.56-.12-.44-.12-.34-.15-.24Z'), coda = new Path2D('M-.8-.04C-.92-.11-1.02-.21-1.17-.25-1.13-.12-1.07-.05-1 0-1.08.06-1.12.14-1.15.25-1.01.21-.9.11-.8.04Z'), petto = new Path2D('M.42.14C.34.3.22.42.07.48.09.36.13.26.21.15Z');
  const s = g.createLinearGradient(0, -.5, 0, .3); s.addColorStop(0, '#2f6d9e'); s.addColorStop(.45, '#4f9ccc'); s.addColorStop(.75, '#8fcdea'); s.addColorStop(1, '#d9f3ff');
  g.fillStyle = '#2f6d9e'; g.fill(coda); g.fill(pinna); g.fillStyle = s; g.fill(corpo);
  g.save(); g.clip(corpo); g.fillStyle = '#eefaff'; g.fill(new Path2D('M1.05.075C.85.08.72.07.62.06.4.05.1.12-.3.15L-.7.1-.4.4 1 .4Z')); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(.22, -.235, .36, .045, .02, 0, TAU); g.fill(); g.restore();
  g.fillStyle = '#275f8c'; g.fill(petto); g.strokeStyle = '#1d4a70'; g.lineWidth = .014; g.lineCap = 'round'; g.stroke(new Path2D('M.985.068C.87.085.76.07.68.03'));
  g.fillStyle = '#0d2236'; g.beginPath(); g.arc(.615, -.055, .034, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(.625, -.067, .012, 0, TAU); g.fill(); return c;
})();
const RENA = ['#fff0c4', '#f7d88f', '#e8bd6a', '#c99346'];
const COSE = { // disegnate con la base in (0, 0), alte circa 2
  conchiglia(g, t) {
    const [a, b, c] = t % 2 ? ['#fff3ea', '#ffb59a', '#e0755f'] : ['#fff6fb', '#f7b6dc', '#b86bc0'], s = g.createRadialGradient(0, -.1, .1, 0, 0, 1.35); s.addColorStop(0, c); s.addColorStop(.45, b); s.addColorStop(1, a);
    g.beginPath(); g.moveTo(-.16, 0); for (let i = 0; i <= 7; i++) { const w = -Math.PI / 2 + (i - 3.5) * .33, z = w + .165; if (i) g.quadraticCurveTo(Math.cos(w - .165) * 1.36, Math.sin(w - .165) * 1.36, Math.cos(w) * 1.22, Math.sin(w) * 1.22); else g.lineTo(Math.cos(w) * 1.22, Math.sin(w) * 1.22); } g.lineTo(.16, 0); g.closePath(); g.fillStyle = s; g.fill(); g.strokeStyle = c; g.lineWidth = .05; g.lineJoin = 'round'; g.stroke();
    g.globalAlpha = .55; for (let i = 1; i < 7; i++) { const w = -Math.PI / 2 + (i - 3.5) * .33; g.beginPath(); g.moveTo(0, -.05); g.lineTo(Math.cos(w) * 1.15, Math.sin(w) * 1.15); g.stroke(); } g.globalAlpha = 1; g.fillStyle = c; g.beginPath(); g.ellipse(0, -.03, .3, .12, 0, 0, TAU); g.fill();
  },
  stella(g, t) {
    const [a, b] = t % 2 ? ['#ff9a4d', '#e2552b'] : ['#ff7d8f', '#d43a66']; g.translate(0, -.78); g.rotate(.22); g.beginPath();
    for (let i = 0; i < 5; i++) { const w = -Math.PI / 2 + i * TAU / 5, z = w + TAU / 10; g.lineTo(Math.cos(w - .11) * .9, Math.sin(w - .11) * .9); g.quadraticCurveTo(Math.cos(w) * 1.06, Math.sin(w) * 1.06, Math.cos(w + .11) * .9, Math.sin(w + .11) * .9); g.quadraticCurveTo(Math.cos(z) * .3, Math.sin(z) * .3, Math.cos(z + TAU / 10 - .11) * .9, Math.sin(z + TAU / 10 - .11) * .9); }
    const s = g.createRadialGradient(-.2, -.3, 0, 0, 0, 1); s.addColorStop(0, '#ffd2a0'); s.addColorStop(.35, a); s.addColorStop(1, b); g.fillStyle = s; g.fill(); g.strokeStyle = b; g.lineWidth = .05; g.stroke();
    g.fillStyle = 'rgba(255,240,215,.9)'; for (let i = 0; i < 5; i++) for (let k = 1; k < 5; k++) { const w = -Math.PI / 2 + i * TAU / 5; g.beginPath(); g.arc(Math.cos(w) * k * .19, Math.sin(w) * k * .19, .05 - k * .006, 0, TAU); g.fill(); }
  },
  spirale(g) {
    g.translate(-.1, -.36); g.rotate(-.32); for (let i = 0; i < 7; i++) { const x = -.72 + i * .245, r = .40 - i * .05, s = g.createLinearGradient(0, -r, 0, r); s.addColorStop(0, '#fff8ea'); s.addColorStop(.5, i % 2 ? '#f0b98a' : '#ffdcb4'); s.addColorStop(1, '#a9693f'); g.fillStyle = s; g.beginPath(); g.ellipse(x, 0, .19, r, .22, 0, TAU); g.fill(); }
    g.fillStyle = '#8a4b33'; g.beginPath(); g.ellipse(-.78, .06, .08, .2, .3, 0, TAU); g.fill();
  },
  ombrellone(g, t) {
    const c = [['#ff4d5e', '#fff'], ['#1fa8ff', '#fff'], ['#ffb21f', '#fff6e0']][t % 3]; g.rotate(.16); g.lineCap = 'round'; g.strokeStyle = '#8a5a34'; g.lineWidth = .085; g.beginPath(); g.moveTo(0, .1); g.lineTo(0, -1.9); g.stroke(); g.strokeStyle = '#d9a26a'; g.lineWidth = .035; g.stroke();
    const X = [-1.05, -.68, -.24, .24, .68, 1.05], top = -2.02, y = -1.12; // spicchi della tela, più stretti ai lati
    for (let i = 0; i < 5; i++) { const a = X[i], b = X[i + 1]; g.beginPath(); g.moveTo(0, top); g.bezierCurveTo(a * .55, top + .02, a * .98, top + .42, a, y); g.quadraticCurveTo((a + b) / 2, y + .16, b, y); g.bezierCurveTo(b * .98, top + .42, b * .55, top + .02, 0, top); g.closePath(); g.fillStyle = c[i % 2]; g.fill(); }
    const tela = new Path2D('M0-2.02C-.58-2-1.03-1.6-1.05-1.12Q-.865-.96-.68-1.12-.46-.96-.24-1.12 0-.96.24-1.12.46-.96.68-1.12.865-.96 1.05-1.12C1.03-1.6.58-2 0-2.02Z'), s = g.createLinearGradient(-.8, -2, 1, -1); s.addColorStop(0, 'rgba(255,255,255,.35)'); s.addColorStop(.4, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(30,10,70,.34)'); g.fillStyle = s; g.fill(tela);
    g.fillStyle = c[0]; g.beginPath(); g.arc(0, -2.05, .07, 0, TAU); g.fill();
  },
  secchiello(g, t) {
    const [a, b] = t % 2 ? ['#ff5a6a', '#b71f45'] : ['#2fb4ff', '#1560b8']; g.strokeStyle = '#ffc62e'; g.lineCap = 'round'; g.lineWidth = .1; g.beginPath(); g.moveTo(.42, -.8); g.lineTo(.92, -1.72); g.stroke(); g.save(); g.translate(.96, -1.8); g.rotate(.5); g.fillStyle = '#ffb21f'; g.beginPath(); g.roundRect(-.16, -.32, .32, .4, .1); g.fill(); g.restore();
    g.fillStyle = RENA[1]; g.beginPath(); g.ellipse(0, -1.05, .56, .30, 0, Math.PI, 0); g.fill(); const s = g.createLinearGradient(-.6, 0, .6, 0); s.addColorStop(0, a); s.addColorStop(.3, '#fff'); s.addColorStop(.42, a); s.addColorStop(1, b); g.fillStyle = s; g.beginPath(); g.moveTo(-.62, -1.06); g.lineTo(.62, -1.06); g.lineTo(.44, .02); g.quadraticCurveTo(0, .12, -.44, .02); g.closePath(); g.fill();
    g.fillStyle = b; g.beginPath(); g.roundRect(-.68, -1.14, 1.36, .17, .08); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = .06; g.beginPath(); g.moveTo(-.6, -1.04); g.quadraticCurveTo(0, -.1, .6, -1.04); g.stroke();
  },
  castello(g) { // solo se manca il WebGL: altrimenti c'è quello in 3D
    const s = g.createLinearGradient(-1, 0, 1, 0); s.addColorStop(0, '#fbe0a0'); s.addColorStop(.5, '#edc473'); s.addColorStop(1, '#b98440');
    const torre = (x, w, h) => { g.fillStyle = s; g.fillRect(x - w, -h, w * 2, h + .1); for (let i = 0; i < 3; i++) g.fillRect(x - w - .05 + i * (w * 2 + .1) / 2.6, -h - .17, (w * 2 + .1) / 4.4, .2); g.fillRect(x - w - .05, -h, w * 2 + .1, .09); g.fillStyle = 'rgba(110,64,20,.5)'; g.beginPath(); g.roundRect(x - .055, -h + .24, .11, .22, .055); g.fill(); };
    torre(0, .3, 1.42); torre(-.68, .27, .95); torre(.68, .27, .95); g.fillStyle = s; g.fillRect(-.7, -.58, 1.4, .68); for (let i = 0; i < 5; i++) g.fillRect(-.42 + i * .19, -.68, .1, .12); g.fillStyle = 'rgba(110,64,20,.6)'; g.beginPath(); g.moveTo(-.17, .1); g.lineTo(-.17, -.2); g.arc(0, -.2, .17, Math.PI, 0); g.lineTo(.17, .1); g.fill();
    g.strokeStyle = '#8a5a34'; g.lineWidth = .04; g.beginPath(); g.moveTo(0, -1.5); g.lineTo(0, -2.05); g.stroke(); g.fillStyle = '#ff4d5e'; g.beginPath(); g.moveTo(.02, -2.05); g.quadraticCurveTo(.2, -2.1, .42, -1.93); g.quadraticCurveTo(.2, -1.88, .02, -1.78); g.fill();
    g.fillStyle = 'rgba(255,246,214,.6)'; for (let i = 0; i < 40; i++) g.fillRect(caso(-.92, .9), caso(-.9, .05), .025, .025);
  },
};
const fatte = {};
function cosa(g, o, x, y, q) {
  const k = o.tipo + o.t, c = fatte[k] || (fatte[k] = (() => { const c = foglio(300, 270), z = c.getContext('2d'); z.translate(150, 245); z.scale(105, 105); COSE[o.tipo](z, o.t); return c; })());
  const s = o.r * q * .5, a = Math.cos(o.ang || 0) * s, b = Math.sin(o.ang || 0) * s; g.setTransform(a, b, -b, a, x * q, y * q); g.drawImage(c, -150 / 105, -245 / 105, 300 / 105, 270 / 105); // o.r è l'altezza
}
function prepara() { const era = chiaro; chiaro = radice.dataset.theme === 'light'; if (!bolla || era !== chiaro) disegnaBolla(); }

/* ---------- Bolle in aria: salgono dal mare ---------- */
function nuovaBolla(i) {
  const q = (i * .618034) % 1, f = { i, x: caso(0, L), y: caso(-40, A), fase: caso(0, TAU), ritmo: caso(.6, 1.3), vista: 0, ex: 0, ey: 0 };
  return Object.assign(f, q < .5 ? { piano: 0, z: caso(.45, .65), r: caso(4, 9), vy: caso(16, 30), a: .85 } : q < .9 ? { piano: 1, z: caso(.85, 1.15), r: caso(12, 25), vy: caso(26, 46), a: 1 } : { piano: 2, z: caso(1.6, 2.2), r: caso(46, 80), vy: caso(60, 90), a: caso(.35, .5) });
}
function popola() {
  const lento = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const n = Math.round(stringi(L * A / 36000, 12, 44) * (lento ? .7 : 1) * [1, .7, .45, .3][livello]);
  while (bolle.length < n) bolle.push(nuovaBolla(bolle.length)); bolle.length = n;
}
function misura() {
  L = innerWidth; A = innerHeight; dpr = Math.min(devicePixelRatio || 1, [2, 1.5, 1, 1][livello]);
  tela.width = Math.round(L * dpr); tela.height = Math.round(A * dpr);
  for (const f of bolle) { f.x = caso(0, L); f.y = caso(-40, A); } popola();
}
function daCapo(f) { f.x = caso(-20, L + 20); f.y = A - 20 + f.r + caso(0, 60); f.vista = 0; f.ex = f.ey = 0; }
function scoppia(x, y, r) {
  scoppi.push({ x, y, r, eta: 0 }); if (scoppi.length > 24) scoppi.shift();
  for (let i = 0, n = Math.round(4 + r / 4); i < n; i++) { const a = i / n * TAU + caso(-.2, .2), v = caso(40, 120); goccia(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.cos(a) * v, Math.sin(a) * v - 30, caso(1, 2.4)); }
}
function muoviBolle(dt, scatto) {
  const ora = performance.now(), vivo = ora - topo.t < 90, folte = scrollY > hero.offsetHeight * .75 ? .6 : 1;
  for (const f of bolle) {
    f.fase += f.ritmo * dt; f.ex *= Math.exp(-dt * 1.6); f.ey *= Math.exp(-dt * 1.6);
    if (f.i < 0) { f.x += (f.ex + Math.sin(f.fase * 2) * 14) * dt; f.y += (f.ey - f.vy) * dt - scatto; }
    else { f.x += ((10 + 16 * onda(tempo * .1 + f.i)) * f.z + Math.sin(f.fase) * 16 * f.z + f.ex) * dt; f.y -= (f.vy * (1 + .25 * Math.sin(f.fase * .7)) - f.ey) * dt + scatto * f.z; }
    if (f.piano < 2 && vivo && f.vista > .15) {
      const dx = f.x - topo.x, dy = f.y - topo.y, d = Math.hypot(dx, dy);
      if (d < f.r + 7 && ora - topo.mosso < 90) { scoppia(f.x, f.y, f.r); if (f.i < 0) f.via = true; else daCapo(f); continue; }
      if (d < f.r + 75) { const k = (1 - d / (f.r + 75)) * dt * 5; f.ex += topo.vx * .10 * k; f.ey += topo.vy * .10 * k; }
    }
    if (f.i < 0) { f.eta += dt; if (f.eta > f.vita) { if (f.y > 0 && f.y < A) scoppia(f.x, f.y, f.r); f.via = true; } }
    else { const m = f.r + 30; if (f.x < -m) f.x += L + 2 * m; else if (f.x > L + m) f.x -= L + 2 * m; if (f.y < -m) { if (Math.abs(scatto) < 2) daCapo(f); else f.y += A + 2 * m; } else if (f.y > A + 130 + f.r) f.y -= A + 160 + f.r; }
    let meta = f.i < 0 || f.i / bolle.length < folte ? 1 : 0;
    if (meta && f.i >= 0) for (const r of testi) { const y = r.fisso ? f.y : f.y + scrollY; if (f.x > r.x - f.r * .6 && f.x < r.X + f.r * .6 && y > r.y - f.r * .6 && y < r.Y + f.r * .6) { meta = .3; break; } }
    f.vista += (meta - f.vista) * Math.min(1, dt * (f.i < 0 ? 12 : 3)); if (f.vista < .02) continue;
    const m = .045 * Math.sin(f.fase * 3.1), r = f.r * dpr; aria.globalAlpha = f.a * f.vista; aria.setTransform(r * (1 + m), 0, 0, r * (1 - m), f.x * dpr, f.y * dpr); aria.drawImage(f.piano === 2 ? bollaLontana : bolla, -1.08, -1.08, 2.16, 2.16);
  }
  bolle = bolle.filter(f => !f.via);
  scoppi = scoppi.filter(s => { s.eta += dt; const k = s.eta / .22; if (k > 1) return false; aria.setTransform(dpr, 0, 0, dpr, 0, 0); aria.globalAlpha = (1 - k) * .8; aria.strokeStyle = chiaro ? '#4f9dff' : '#dff6ff'; aria.lineWidth = 1.4; aria.setLineDash([4, 5]); aria.beginPath(); aria.arc(s.x, s.y -= scatto, s.r * (1 + k * .35), 0, TAU); aria.stroke(); aria.setLineDash([]); return true; });
  aria.globalAlpha = 1;
}
function soffia(x, y, quante) { for (let i = 0; i < quante && bolle.length < 90; i++) { const a = caso(0, TAU), v = caso(30, 170); bolle.push({ i: -1, piano: 1, x, y, r: caso(5, 17), z: 1, a: 1, vy: caso(30, 60), ex: Math.cos(a) * v, ey: Math.sin(a) * v, fase: caso(0, TAU), ritmo: caso(.8, 1.6), vista: .3, eta: 0, vita: caso(1.6, 4) }); } }

/* ---------- Sabbia, conchiglie e ombrelloni su pannelli, barra e logo ---------- */
const SOPRA = 58, SOTTO = 14, PASSO = 3, tetti = [];
function tetto(el, tipo) {
  const c = crea('canvas', 'mare-tetto', tipo === 'nav' ? nav : tipo === 'cubo' ? cubo : strato); c.setAttribute('aria-hidden', 'true');
  tetti.push({ el, tipo, c, g: c.getContext('2d'), w: 0, x: 0, y: 0, sopra: tipo === 'cubo' ? 128 : SOPRA, seme: caso(0, 200), rena: null, piena: null, grani: [], cose: [], sporco: true, spazzata: false });
}
tetto(nav, 'nav'); pannelli.forEach(p => tetto(p, 'pannello')); if (cubo) tetto(cubo, 'cubo');
// Quanto è più basso il bordo vicino agli angoli arrotondati.
const curva = (t, x) => { const k = Math.max(0, t.raggio - Math.min(x, t.w - x)); return t.raggio - Math.sqrt(Math.max(0, t.raggio * t.raggio - k * k)); };
const altaRena = (t, x) => t.rena ? t.rena[stringi(Math.round(x / PASSO), 0, t.rena.length - 1)] : 0;
function modella(t, w) {
  t.w = w; t.raggio = t.tipo === 'cubo' ? w * .29 : parseFloat(getComputedStyle(t.el).borderTopLeftRadius) || 20; t.cose = []; t.grani = [];
  if (t.tipo === 'cubo') return ammucchia(t, w);
  const basso = t.tipo === 'nav', piccolo = basso ? .42 : L <= 650 ? .8 : 1, orlo = t.raggio * .5, n = Math.ceil(w / PASSO) + 1;
  t.piena = Float32Array.from({ length: n }, (_, i) => { const x = i * PASSO; return Math.max(0, 3.2 + 8.5 * onda(t.seme + x / 78) + 2.2 * onda(t.seme + 70 + x / 21)) * piccolo * sfuma(orlo * .5, orlo + 26, Math.min(x, w - x)); });
  const primo = t.el === pannelli[0]; // sotto la barra c'è meno spazio
  const passo = basso ? 190 : L <= 650 ? 120 : 165, quante = Math.max(2, Math.round(w / passo)); let grande = Math.floor(caso(0, 3));
  for (let i = 0; i < quante; i++) {
    const cx = orlo + 18 + (w - orlo * 2 - 36) * (i + caso(.2, .8)) / quante, alto = !basso && i % 3 === 1, colle = x => { for (let j = Math.max(0, Math.round((x - 30) / PASSO)); j < n && j * PASSO < x + 30; j++) t.piena[j] = Math.max(t.piena[j], 7 * piccolo * Math.exp(-(((j * PASSO - x) / 15) ** 2))); };
    if (alto) { const tipo = ['ombrellone', 'secchiello', 'castello'][grande++ % 3]; colle(cx); t.cose.push({ tipo, t: tipo === 'castello' ? 0 : Math.floor(caso(0, 6)), x: cx, r: (tipo === 'ombrellone' ? primo ? 30 : 46 : tipo === 'castello' ? primo ? 32 : 44 : primo ? 22 : 27) * piccolo, ang: tipo === 'castello' ? 0 : caso(-.1, .1), giu: 3 }); t.cose.push({ tipo: 'conchiglia', t: i, x: cx + 25 * piccolo, r: 15 * piccolo, ang: .3, giu: 1 }); }
    else { colle(cx); t.cose.push({ tipo: scegli(['stella', 'conchiglia', 'spirale', 'stella']), t: Math.floor(caso(0, 6)), x: cx, r: caso(21, 26) * piccolo, ang: caso(-.35, .35), giu: 2 }); if (Math.random() < .55) t.cose.push({ tipo: scegli(['conchiglia', 'spirale']), t: Math.floor(caso(0, 6)), x: cx + scegli([-1, 1]) * 21 * piccolo, r: caso(13, 17) * piccolo, ang: caso(-.5, .5), giu: 1 }); }
  }
  t.rena = t.piena.slice(); for (let i = 0; i < w / 2.2; i++) t.grani.push([caso(orlo, w - orlo), Math.random(), scegli([0, 0, 3, 3, 2]), caso(.7, 1.5)]);
  telaio(t, w, SOPRA + SOTTO);
}
function telaio(t, w, alto) {
  const q = Math.min(devicePixelRatio || 1, 2); t.q = q; t.c.width = Math.round(w * q); t.c.height = Math.round(alto * q);
  t.c.style.width = w + 'px'; t.c.style.height = t.c.height / q + 'px'; t.sporco = true;
}
// Sul logo grande: una duna che segue la curva del bordo, con il castello in primo piano.
let sabbiaVera = null;
function sabbiaFine() { // granelli e avvallamenti illuminati da sinistra, come quelli del castello
  if (sabbiaVera) return sabbiaVera; const N = 512, c = foglio(N), g = c.getContext('2d'), d = g.createImageData(N, N), k = Math.PI * 2 / N;
  const alto = (x, y) => Math.sin(x * k * 5 + 1.7 * Math.sin(y * k * 4)) + .7 * Math.sin(y * k * 11 + 1.4 * Math.sin(x * k * 7)) + .5 * Math.sin((x + y) * k * 17 + 2 * Math.sin(x * k * 3));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, r = Math.random(), m = (alto(x + 2, y + 2) - alto(x - 2, y - 2)) * .16, l = (.84 + .26 * Math.random() + m) * (r > .975 ? .62 : r < .025 ? 1.22 : 1); d.data[i] = 226 * l; d.data[i + 1] = 186 * l; d.data[i + 2] = 118 * l; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); return sabbiaVera = c;
}
function ammucchia(t, w) {
  const u = w / 270, n = Math.ceil(w / PASSO) + 1; t.u = u; t.sopra = Math.ceil(150 * u);
  t.piena = Float32Array.from({ length: n }, (_, i) => { const s = i * PASSO / w; return (19 * Math.exp(-(((s - .50) / .23) ** 2)) + 5 * Math.exp(-(((s - .24) / .10) ** 2)) + 4 * Math.exp(-(((s - .80) / .09) ** 2)) + 2 * onda(t.seme + s * 16)) * u * sfuma(.07, .2, Math.min(s, 1 - s)); }); t.rena = t.piena.slice();
  for (const [tipo, k, s, r, ang, giu] of [['ombrellone', 0, .235, 62, -.20, 5], ['castello', 1, .53, 96, .07, -13], ['secchiello', 1, .80, 34, .26, 3], ['conchiglia', 0, .315, 17, -.25, -9], ['stella', 1, .725, 21, .3, -12]]) if (L > 900 || tipo !== 'ombrellone') t.cose.push({ tipo, t: k, x: w * s, r: r * u * (L <= 900 && tipo === 'castello' ? .60 : 1), ang, giu: giu > 0 ? giu * u : 0, basso: giu < 0 ? -giu * u : 0 });
  for (let i = 0; i < 520; i++) t.grani.push([caso(w * .1, w * .9), Math.random(), scegli([0, 0, 3, 3, 2]), caso(.7, 1.6) * u]);
  telaio(t, w, w);
}
function posa() {
  for (const t of tetti) {
    const r = t.el.getBoundingClientRect(), w = t.tipo === 'cubo' ? t.el.offsetWidth : r.width;
    if (w > 0 && Math.abs(w - t.w) > .5) modella(t, w);
    if (t.tipo === 'pannello') { t.x = r.left + scrollX; t.y = r.top + scrollY; t.c.style.transform = `translate(${t.x}px,${t.y - SOPRA}px)`; }
    else if (t.tipo === 'nav') { t.x = r.left; t.y = r.top; t.c.style.left = '-1px'; t.c.style.top = -SOPRA - 1 + 'px'; }
    else t.c.style.top = -t.sopra + 'px';
  }
  testi = [...document.querySelectorAll('.nav,.hero > div:first-child,.section-head,.entry-copy,.future,.percorso,#progetto,.site-footer')].map(e => {
    const r = e.getBoundingClientRect(), fisso = e === nav, dy = fisso ? 0 : scrollY; return { fisso, x: r.left - 6, y: r.top + dy, X: r.right + 6, Y: r.bottom + dy };
  });
  // Il tasto resta fermo nell'angolo, anche a effetto spento: se serve, «Torna all'inizio» gli lascia il posto.
  radice.style.setProperty('--mare-tasto', piede && innerWidth > 650 ? Math.max(0, Math.round(piede.getBoundingClientRect().right - tasto.offsetLeft + 12)) + 'px' : '0px');
  scorri();
}
const bordo = t => t.tipo === 'nav' ? t.y : t.y - scrollY;
const visibile = t => { if (!t.w) return false; if (t.tipo === 'cubo') return scrollY < hero.offsetHeight + 160; const y = bordo(t); return y > -20 && y < A + 30; };
function dipingi(t) {
  const { g, q, w } = t, cuboT = t.tipo === 'cubo', giu = cuboT ? 13 * t.u : 1.5, n = t.rena.length; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, t.c.width, t.c.height);
  if (cuboT && fatte.logo) { g.imageSmoothingQuality = 'high'; g.drawImage(fatte.logo, 0, 0, w * q, w * q); t.sporco = false; return; }
  const cima = x => curva(t, x) - altaRena(t, x) + t.sopra, tutte = [...t.cose].sort((a, b) => (a.basso || 0) - (b.basso || 0));
  for (const o of tutte) if (o.giu > 2) cosa(g, o, o.x, cima(o.x) + o.giu, q); // ombrelloni, castelli e secchielli sono piantati nella sabbia
  g.setTransform(q, 0, 0, q, 0, 0);
  const strada = new Path2D(), da = cuboT ? w * .09 : t.raggio * .28; let dentro = false, inizio = 0;
  const chiudi = fine => { for (let x = fine; x >= inizio; x -= 4) strada.lineTo(x, curva(t, x) + t.sopra + giu * (cuboT ? sfuma(.07, .22, Math.min(x / w, 1 - x / w)) * (1 + .30 * onda(t.seme + x / (15 * t.u)) + .16 * onda(t.seme + 40 + x / (4 * t.u))) : 1)); strada.closePath(); dentro = false; };
  for (let i = 0; i < n; i++) { const x = i * PASSO; if (x < da || x > w - da) continue; if (t.rena[i] > .35) { if (!dentro) { dentro = true; inizio = x; strada.moveTo(x, curva(t, x) + t.sopra + .5); } strada.lineTo(x, cima(x)); } else if (dentro) chiudi(x); } if (dentro) chiudi(w - da);
  g.save(); g.shadowColor = 'rgba(20,12,40,.35)'; g.shadowBlur = 4 * q; g.shadowOffsetY = 1.5 * q; g.fillStyle = RENA[2]; g.fill(strada); g.restore();
  g.save(); g.clip(strada); let s = g.createLinearGradient(0, t.sopra - (cuboT ? 18 : 10), 0, t.sopra + (cuboT ? t.raggio * .5 : 4)); s.addColorStop(0, RENA[0]); s.addColorStop(.45, RENA[1]); s.addColorStop(1, RENA[2]); g.fillStyle = s; g.fillRect(0, 0, w, t.c.height / q);
  if (cuboT) { s = g.createLinearGradient(w * .3, 0, w * .95, 0); s.addColorStop(0, 'rgba(140,80,30,0)'); s.addColorStop(1, 'rgba(120,66,30,.42)'); g.fillStyle = s; g.fillRect(0, 0, w, t.c.height / q); }
  if (cuboT) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(sabbiaFine(), 'repeat'); g.fillRect(0, 0, t.c.width, t.c.height); g.restore();
    for (let i = 1; i < n - 1; i++) { const x = i * PASSO, m = stringi((cima(x + PASSO * 2) - cima(x - PASSO * 2)) / (PASSO * 4), -1, 1); g.globalAlpha = Math.abs(m) * .42; g.fillStyle = m > 0 ? '#5d3417' : '#fff0c4'; g.fillRect(x - PASSO / 2, 0, PASSO + .3, t.c.height / q); } // il lato verso il sole è più chiaro
    g.globalAlpha = 1; for (const [l, a] of [[16, .10], [9, .14], [4, .20]]) { g.strokeStyle = `rgba(92,50,20,${a})`; g.lineWidth = l * t.u; g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, curva(t, x) + t.sopra + giu); g.stroke(); } // in basso gira verso l'ombra
  } else for (const [x, k, tinta, r] of t.grani) { const y = cima(x); g.globalAlpha = tinta ? .5 : .9; g.fillStyle = RENA[tinta]; g.fillRect(x, y + .8 + k * (altaRena(t, x) + giu), r, r); }
  g.globalAlpha = cuboT ? .28 : .75; g.strokeStyle = '#fff7dc'; g.lineWidth = 1.6; g.stroke(strada); g.restore(); g.globalAlpha = 1;
  if (cuboT) for (const [x, k, tinta, r] of t.grani) { if (altaRena(t, x) < 2) continue; g.globalAlpha = .9 * (1 - k); g.fillStyle = ['#f3d493', '#e2ba76', '#b98a4e', '#c99a5c'][tinta]; const v = r * .62; g.fillRect(x, curva(t, x) + t.sopra + giu * (.95 + 1.1 * k * k), v, v); } // granelli sparsi sotto il bordo
  g.globalAlpha = 1;
  for (const o of tutte) if (!(o.giu > 2)) cosa(g, o, o.x, cima(o.x) + o.giu + (o.basso || 0), q);
  t.sporco = false;
}
let granelli = [];
function spazza(t, x, y, forza) { // il mouse spazza via la sabbia, che cade in mare
  const lx = x - t.x, by = bordo(t); let tolta = 0;
  for (let i = Math.max(0, Math.round((lx - 20) / PASSO)); i < t.rena.length && i * PASSO < lx + 20; i++) { const k = (1 - Math.abs(i * PASSO - lx) / 20) * forza, via = Math.min(t.rena[i], Math.max(0, k)); if (via > .05) { t.rena[i] -= via; tolta += via; } }
  if (tolta < .4) return; t.sporco = t.spazzata = true;
  for (let i = 0; i < Math.min(9, tolta * .55) && granelli.length < 220; i++) granelli.push({ x: x + caso(-14, 14), y: by + curva(t, stringi(lx, 0, t.w)) - caso(1, 9), vx: topo.vx * .13 + caso(-60, 60), vy: -caso(30, 170), r: caso(1, 2.3), tinta: scegli([0, 1, 1, 2]) });
}

/* ---------- Mouse: sabbia spazzata, acqua mossa, palloni ---------- */
const topo = { x: 0, y: 0, vx: 0, vy: 0, t: 0, mosso: 0 };
let palle = [], gocce = [], scintille = [];
function butta(p) { palle.push({ rota: 0, schiaccia: 1, dentro: false, eta: 0, colpi: 0, ...p }); }
function brilla(x, y, quante, largo) { for (let i = 0; i < quante && scintille.length < 90; i++) { const a = caso(0, TAU), v = quante > 1 ? caso(40, 190) : caso(5, 26); scintille.push({ x: x + Math.cos(a) * largo * .7, y: y + Math.sin(a) * largo * .7, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, r: caso(2.5, 6), eta: 0, vita: caso(.45, .95) }); } }
function goccia(x, y, vx, vy, r) { if (gocce.length > 260) gocce.shift(); gocce.push({ x, y, vx, vy, r }); }
function muovi(e) {
  if (!giro || e.pointerType !== 'mouse') return;
  const ora = performance.now(), dt = (ora - topo.t) / 1000, dx = e.clientX - topo.x, dy = e.clientY - topo.y, passo = Math.hypot(dx, dy);
  if (dt > 0 && dt < .2) {
    topo.vx = stringi(dx / Math.max(dt, .008), -1500, 1500); topo.vy = stringi(dy / Math.max(dt, .008), -1500, 1500);
    if (passo > 1 && passo < 500) {
      for (const t of tetti) if (t.tipo !== 'cubo' && t.rena && visibile(t)) {
        const by = bordo(t); if (Math.min(topo.y, e.clientY) > by + 14 || Math.max(topo.y, e.clientY) < by - 22 || e.clientX < t.x - 10 || e.clientX > t.x + t.w + 10) continue;
        for (let k = 0, n = Math.ceil(passo / 22); k < n; k++) spazza(t, topo.x + dx * (k + 1) / n, by, Math.min(6, 1.5 + passo * .12));
      }
      if (profilo) { // il mouse muove l'acqua
        const y = A + 10 - profilo(e.clientX); if (e.clientY > y - 12) {
          for (let k = 0, n = Math.ceil(passo / 12); k < n; k++) spinta(topo.x + dx * k / n, stringi(topo.vy * .22 + Math.abs(topo.vx) * .10, -230, 230) / Math.sqrt(n), 16);
          if (Math.abs(e.clientY - y) < 26) for (let i = 0; i < Math.min(5, passo / 14); i++) goccia(e.clientX + caso(-8, 8), y - 2, topo.vx * .22 + caso(-60, 60), -caso(60, 150) - Math.abs(topo.vx) * .09, caso(1.2, 3));
        }
      }
    }
  } else topo.vx = topo.vy = 0;
  if (passo > 1) topo.mosso = ora;
  topo.x = e.clientX; topo.y = e.clientY; topo.t = ora;
}
let preso = false; // clic su un pallone: non deve aprire anche ciò che c'è sotto
const fermaClic = e => { if (preso && e.detail) { e.preventDefault(); e.stopPropagation(); } preso = false; };
const faiClic = e => { // gli altri clic arrivano sempre alla pagina
  preso = false; if (!giro) return;
  let p = null, vicino = 1e9; for (const b of palle) { const d = Math.hypot(b.x - e.clientX, b.y - e.clientY) - b.r; if (d < 16 && d < vicino) { p = b; vicino = d; } }
  preso = vicino < 0 && !e.target.closest?.('.site-footer,.iconbtn,.nav');
  if (p) { // un clic, o un tocco, su un pallone lo fa sempre saltare
    if (p.dentro) tuffo(p.x, p.r, 330);
    p.vy = -caso(690, 780); p.vx = p.vx * .3 + stringi((p.x - e.clientX) * 5, -110, 110); p.rota = (p.vx < 0 ? -1 : 1) * caso(4, 7); p.schiaccia = .74; p.dentro = false; p.salta = tempo + .22; p.colpito = tempo + .5; brilla(p.x, p.y, 7, p.r * .7);
    if (++p.colpi === 3) { prossimo = tempo; granGioia = tempo + 1.8; brilla(p.x, p.y, 24, p.r); } // tre palleggi senza toccare l'acqua: salta il delfino
  }
  if (e.pointerType !== 'mouse') return;
  topo.x = e.clientX; topo.y = e.clientY; if (p) return; soffia(topo.x, topo.y, 7);
  for (let i = 0; i < 12; i++) { const a = caso(0, TAU), v = caso(60, 260); goccia(topo.x, topo.y, Math.cos(a) * v, Math.sin(a) * v - 110, caso(1.2, 3)); }
};

/* ---------- Mare: onde lunghe più una fila di molle che risponde a ciò che ci cade dentro ---------- */
const CELLA = 6, ALTO = 132, ALTOMEZZO = 460;
let molla = new Float32Array(2), slancio = new Float32Array(2), rivaX = 300, scala = 1, puntini = [], riflessi = [];
const mollaIn = x => { const i = stringi(x / CELLA, 0, molla.length - 1.001), a = i | 0; return molla[a] + (molla[a + 1] - molla[a]) * (i - a); };
function spinta(x, forza, largo) { for (let i = Math.max(0, Math.floor((x - largo * 2) / CELLA)); i < molla.length && i * CELLA < x + largo * 2; i++) slancio[i] -= forza * Math.exp(-(((i * CELLA - x) / largo) ** 2)); }
const spiaggia = x => (66 * (1 - sfuma(rivaX - 150 * scala, rivaX + 70 * scala, x)) + 3 * Math.sin(x / 31) - 6) * scala; // altezza della sabbia dal fondo
const marea = x => sfuma(rivaX - 210 * scala, rivaX + 60 * scala, x);
const livelloMare = x => { const m = marea(x); return (26 + 34 * m) * scala + ((3.4 * Math.sin(x / 74 - tempo * 1.25) + 2.1 * Math.sin(x / 33 + tempo * 1.7 + 1)) * (.35 + .65 * m) + 3.5 * Math.sin(tempo * .75) * (1 - m * .7)) * scala + stringi(mollaIn(x), -26, 46) * (.3 + .7 * m); };
function muoviMare(dt) {
  const n = molla.length, passi = 2, h = dt / passi;
  for (let k = 0; k < passi; k++) {
    for (let i = 0; i < n; i++) { const a = molla[i ? i - 1 : 0], b = molla[i < n - 1 ? i + 1 : n - 1]; slancio[i] += ((a + b - 2 * molla[i]) * 1150 - molla[i] * 26 - slancio[i] * 1.5) * h; }
    for (let i = 0; i < n; i++) molla[i] += slancio[i] * h;
  }
}
function tuffo(x, r, vel) { // schizzo quando qualcosa entra in acqua
  const y = A + 10 - profilo(x), f = stringi(vel / 600, .15, 1.4); spinta(x, 270 * f * Math.min(1.5, r / 26), r * .9 + 5);
  for (let i = 0, n = Math.round((8 + r * .8) * f); i < n; i++) { const k = caso(-1, 1); goccia(x + k * r * .9, y - 2, k * caso(60, 210) * f, -caso(130, 430) * f * (1 - Math.abs(k) * .45), caso(.9, 3.1) * Math.min(1.2, .6 + r / 60)); }
}
function strada(g, h, altezza, da = 0, a = scenaL) { g.beginPath(); g.moveTo(da, h); for (let x = da; x < a + CELLA; x += CELLA) g.lineTo(x, h - altezza(x)); g.lineTo(a + CELLA, h); g.closePath(); }
function disegnaMare() {
  const q = fondo.width / scenaL, h = ALTO, g = fondo.getContext('2d'), v = davanti.getContext('2d'), notte = !chiaro;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fondo.width, fondo.height); g.setTransform(q, 0, 0, q, 0, 0);
  // Due file di onde lontane.
  for (const [su, passo, vel, tinte] of [[19, 92, .6, notte ? ['#2a7fc0', '#134a86'] : ['#9be3f7', '#4cb9e6']], [9, 63, -.9, notte ? ['#1c8fc4', '#0e4f8c'] : ['#6fd8ee', '#2aa5dc']]]) {
    const a = x => { const m = marea(x); return ((26 + 34 * m) + su * (.25 + .75 * m) + 3 * Math.sin(x / passo + tempo * vel) + 1.8 * Math.sin(x / passo * 2.7 - tempo * vel * 1.6)) * scala + mollaIn(x) * .35; };
    strada(g, h, a); const s = g.createLinearGradient(0, h - 90 * scala, 0, h - 20); s.addColorStop(0, tinte[0]); s.addColorStop(1, tinte[1]); g.globalAlpha = .82; g.fillStyle = s; g.fill(); g.globalAlpha = .5; g.strokeStyle = '#eafcff'; g.lineWidth = 1.2; g.beginPath(); for (let x = 0; x <= scenaL + 8; x += 8) g.lineTo(x, h - a(x)); g.stroke(); g.globalAlpha = 1;
  }
  g.setTransform(1, 0, 0, 1, 0, 0); if (riva.width) g.drawImage(riva, 0, 0); g.setTransform(q, 0, 0, q, 0, 0);
  { const n = Math.round(30 * scala); g.globalAlpha = .28; for (let i = 0; i < 1; i++) { const x = granX; g.fillStyle = '#4a2410'; g.beginPath(); g.ellipse(x, h - spiaggia(x) + 7 * scala, n * 1.75, 5.5 * scala, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; } // ombra del granchio
  // Onda davanti, più trasparente vicino alla riva.
  v.setTransform(1, 0, 0, 1, 0, 0); v.clearRect(0, 0, davanti.width, davanti.height); v.setTransform(q, 0, 0, q, 0, 0);
  strada(v, h, livelloMare); let s = v.createLinearGradient(0, h - 72 * scala, 0, h); (notte ? [[0, 'rgba(74,214,232,.86)'], [.22, 'rgba(26,150,204,.90)'], [.65, 'rgba(14,82,150,.95)'], [1, 'rgba(8,40,92,.98)']] : [[0, 'rgba(150,240,244,.84)'], [.25, 'rgba(58,200,230,.88)'], [.7, 'rgba(24,146,212,.94)'], [1, 'rgba(18,112,190,.97)']]).forEach(([k, t]) => s.addColorStop(k, t)); v.fillStyle = s; v.fill();
  v.save(); v.clip(); v.lineCap = 'round';
  v.strokeStyle = '#d8fbff'; for (const [giu, a, l] of [[9, .30, 2.2], [20, .15, 1.6], [33, .09, 1.4]]) { v.globalAlpha = a; v.lineWidth = l; v.beginPath(); for (let x = 0; x <= scenaL + 10; x += 10) { const y = h - livelloMare(x) * (1 - giu / 95) + giu * .35 + 2.6 * Math.sin(x / 23 + tempo * 1.4 + giu); if (onda(x / 70 + giu - tempo * .25) > -.15) v.lineTo(x, y); else v.moveTo(x, y); } v.stroke(); }
  for (const r of riflessi) { const k = Math.sin(tempo * r.ritmo + r.fase); if (k < .1) continue; const x = (r.x * scenaL + tempo * 7) % scenaL, y = h - livelloMare(x) * r.k; v.globalAlpha = k * (.75 * r.k); v.fillStyle = '#fff'; v.beginPath(); v.ellipse(x, y, r.l * k, 1.1, 0, 0, TAU); v.fill(); }
  v.restore();
  // Schiuma sulla cresta.
  v.lineJoin = 'round'; for (const [a, l, giu] of [[.30, 6, 2.5], [.95, 2.3, .6]]) { v.globalAlpha = a; v.strokeStyle = '#f4feff'; v.lineWidth = l * scala; v.beginPath(); for (let x = 0; x <= scenaL + CELLA; x += CELLA) v.lineTo(x, h - livelloMare(x) + giu); v.stroke(); }
  v.fillStyle = '#fff'; for (const p of puntini) { const x = (p.x * scenaL + tempo * p.v + 4 * Math.sin(tempo + p.fase) + scenaL) % scenaL; v.globalAlpha = p.a * (.6 + .4 * Math.sin(tempo * 1.3 + p.fase)); v.beginPath(); v.arc(x, h - livelloMare(x) + p.giu, p.r, 0, TAU); v.fill(); }
  v.globalAlpha = 1; v.globalCompositeOperation = 'destination-out'; s = v.createLinearGradient(rivaX - 190 * scala, 0, rivaX + 40 * scala, 0); s.addColorStop(0, 'rgba(0,0,0,.42)'); s.addColorStop(1, 'rgba(0,0,0,0)'); v.fillStyle = s; v.fillRect(0, h - 46 * scala, rivaX + 40 * scala, 46 * scala); v.globalCompositeOperation = 'source-over';
}
function dipingiRiva(q) { // la spiaggia si dipinge una volta sola
  riva.width = Math.round(scenaL * q); riva.height = Math.round(ALTO * q); const g = riva.getContext('2d'), h = ALTO, fine = rivaX + 72 * scala; g.setTransform(q, 0, 0, q, 0, 0);
  strada(g, h, spiaggia, 0, fine); let s = g.createLinearGradient(0, h - 66 * scala, 0, h); s.addColorStop(0, '#ffe9b4'); s.addColorStop(.4, '#f3cf85'); s.addColorStop(1, '#c08a48'); g.fillStyle = s; g.fill(); g.save(); g.clip();
  s = g.createLinearGradient(rivaX - 130 * scala, 0, rivaX + 20 * scala, 0); s.addColorStop(0, 'rgba(120,72,34,0)'); s.addColorStop(1, 'rgba(120,72,34,.55)'); g.fillStyle = s; g.fillRect(0, 0, fine, h); // sabbia bagnata
  if (!chiaro) { g.fillStyle = 'rgba(40,30,90,.16)'; g.fillRect(0, 0, fine, h); }
  for (let i = 0; i < fine * 4; i++) { const x = caso(0, fine); g.globalAlpha = caso(.25, .8); g.fillStyle = scegli(RENA); g.fillRect(x, h - spiaggia(x) + caso(0, 1) ** 1.6 * 60, caso(.7, 1.6), caso(.7, 1.4)); }
  g.globalAlpha = .8; g.strokeStyle = '#fff6da'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < rivaX - 90 * scala; x += 6) g.lineTo(x, h - spiaggia(x) + .8); g.stroke(); g.restore(); g.globalAlpha = 1;
  for (const [x, tipo, t, r, ang] of L > 900 ? [[.045, 'secchiello', 0, 40, -.1], [.60, 'stella', 1, 25, .1], [.71, 'conchiglia', 0, 19, -.2]] : [[.62, 'stella', 1, 22, .1]]) cosa(g, { tipo, t, r: r * scala, ang }, rivaX * x + 14, h - spiaggia(rivaX * x + 14) + 6, q);
}

/* ---------- Palloni che galleggiano, delfino, gocce ---------- */
let salto = null, prossimo = 9;
function muoviPalle(dt, scatto) {
  const ora = performance.now(), vivo = ora - topo.t < 80, destra = L - 74; // mai davanti al tasto che spegne l'effetto
  for (const p of palle) {
    p.eta += dt; const y = A + 10 - profilo(p.x), giu = p.y + p.r * .62 - y; p.vy += 1150 * dt; p.y -= p.nuota ? 0 : scatto;
    if (giu > 0 && tempo > (p.salta || 0)) {
      if (!p.dentro) { p.dentro = p.nuota = true; if (p.vy > 90) { tuffo(p.x, p.r, p.vy); p.colpi = 0; } }
      const k = stringi(giu / p.r, 0, 1.5), pende = (profilo(p.x + 9) - profilo(p.x - 9)) / 18;
      p.vy -= 3900 * k * dt; p.vy *= Math.exp(-dt * 4.2); p.vx += (-pende * 420 + onda(tempo * .12 + p.tinta * 9) * 22) * dt; p.vx *= Math.exp(-dt * .75);
      if (p.x < rivaX + 30 * scala) p.vx += 210 * dt; if (p.x > destra - p.r - 40) p.vx -= 150 * dt; p.rota += (p.vx / p.r * .55 - p.rota) * Math.min(1, dt * 3);
      if (Math.abs(p.vy) > 70) spinta(p.x, p.vy * dt * 3, p.r * .8);
    } else { if (p.dentro && giu < -16) p.dentro = false; p.rota += (p.vx / p.r * .7 - p.rota) * Math.min(1, dt * 2); }
    p.schiaccia += (1 - p.schiaccia) * Math.min(1, dt * 9);
    // Il granchio lo rilancia con le chele.
    if (gl && p.vy > 0 && !p.dentro && Math.abs(p.x - granX) < granA * .5 && p.y > A + 10 - spiaggia(granX) - granA * .74 - p.r * .4) { p.vy = -caso(520, 640); p.vx = caso(170, 290); p.schiaccia = .78; granGioia = tempo + 1.3; granColpo = tempo + .3; brilla(p.x, p.y + p.r * .6, 8, p.r * .5); }
    // Anche il mouse lo può colpire, se arriva veloce: piano no, così si riesce a cliccarlo.
    if (vivo && p.eta > .6 && tempo > (p.colpito || 0)) { const dx = p.x - topo.x, dy = p.y - topo.y, d = Math.hypot(dx, dy) || 1, v = Math.hypot(topo.vx, topo.vy); if (d < p.r + 10 && v > 650) { const f = Math.min(620, 150 + v * .55); p.vx = dx / d * f * .7 + topo.vx * .22; p.vy = Math.min(-170, dy / d * f + topo.vy * .25 - 150); p.vy = Math.max(p.vy, -820); p.schiaccia = .82; p.colpito = tempo + .16; } }
    p.x += p.vx * dt; p.y += p.vy * dt; p.ang += p.rota * dt;
    if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx) * .7; } if (p.x > destra - p.r) { p.x = destra - p.r; p.vx = -Math.abs(p.vx) * .7; }
  }
  for (let i = 0; i < palle.length; i++) for (let j = i + 1; j < palle.length; j++) { const a = palle[i], b = palle[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (a.r + b.r) * .94 - d; if (k > 0) { const nx = dx / d, ny = dy / d; a.x -= nx * k * .5; b.x += nx * k * .5; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += v * nx * .8; b.vx -= v * nx * .8; a.vy += v * ny * .5; b.vy -= v * ny * .5; } } }
  // Ogni tanto salta un delfino; subito, dopo tre palleggi.
  if (!salto && tempo > prossimo) { prossimo = tempo + caso(17, 27); const l = scegli([-1, 1]), g = 760, alto = caso(620, 720) * (L <= 900 ? .72 : 1), dura = alto * 2 / g, da = rivaX + 60 * scala, a = L - 60, corsa = Math.min(caso(300, 380), (a - da) / dura), arco = corsa * dura, inizio = caso(da, a - arco); salto = { l, corsa, alto, g, x: l > 0 ? inizio : inizio + arco, t: -.35, dura, fuori: false, rientro: false, lungo: L <= 900 ? 50 : 76 }; }
  if (salto) {
    const s = salto; s.t += dt; if (!s.fuori && s.t > -.02) { s.fuori = true; tuffo(s.x, 34, 430); } if (!s.rientro && s.t > s.dura - .06) { s.rientro = true; tuffo(s.x + s.l * s.corsa * s.dura, 40, 640); }
    for (const p of palle) { const [x, y] = rotta(s, s.t + .16); if (s.t > 0 && Math.hypot(p.x - x, p.y - y) < p.r + 26) { p.vy = -caso(480, 620); p.vx = s.l * caso(90, 200); p.schiaccia = .8; } } // colpisce i palloni col muso
    if (s.t > s.dura + .5) salto = null;
  }
}
const rotta = (s, t) => [s.x + s.l * s.corsa * t, A + 10 - 48 * scala - (s.alto * t - s.g * t * t / 2)];
function disegnaDelfino(g, q, oy) { // a fette lungo la traiettoria: così il corpo si piega nel salto
  const s = salto, N = 40, k = s.lungo / 150, tempi = new Array(N), v = t => Math.hypot(s.corsa, s.alto - s.g * t), fetta = 360 / N * k, meta = Math.round(187 / 360 * N);
  tempi[meta] = s.t; for (let i = meta + 1; i < N; i++) tempi[i] = tempi[i - 1] + fetta / v(tempi[i - 1]); for (let i = meta - 1; i >= 0; i--) tempi[i] = tempi[i + 1] - fetta / v(tempi[i + 1]); // fette alla stessa distanza
  for (let i = 0; i < N; i++) {
    const px = 360 * i / N, [x, y] = rotta(s, tempi[i]), [X, Y] = rotta(s, tempi[i] + .01), d = Math.hypot(X - x, Y - y), cx = (X - x) / d, cy = (Y - y) / d, f = k * q;
    g.setTransform(cx * f, cy * f, -cy * s.l * f, cx * s.l * f, x * q, (y + oy) * q); g.drawImage(delfino, px, 0, 360 / N, 186, -180 / N - .9, -95, 360 / N + 1.8, 186);
  }
}
let mezzoPieno = false;
function disegnaMezzo() { // tra le onde lontane e quella davanti
  const q = mezzo.width / scenaL, g = mezzo.getContext('2d'), oy = ALTOMEZZO - (A + 10), cima = -oy + 60, giu = palle.filter(p => p.y > cima);
  if (mezzoPieno) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, mezzo.width, mezzo.height); } mezzoPieno = giu.length > 0 || !!salto;
  if (salto) disegnaDelfino(g, q, oy); for (const p of giu) disegnaPallone(g, p, q, oy);
  for (const p of palle) if (p.y <= cima) disegnaPallone(aria, p, dpr);
}
function muoviGocce(dt, scatto) {
  aria.setTransform(dpr, 0, 0, dpr, 0, 0); aria.globalAlpha = .92; aria.fillStyle = chiaro ? '#4cc3ee' : '#c4f3ff';
  gocce = gocce.filter(p => { p.vy += 980 * dt; p.x += p.vx * dt; p.y += p.vy * dt - scatto; if (p.vy > 0 && p.y > A + 10 - profilo(p.x)) { if (p.r > 2) spinta(p.x, p.r * 7, 6); return false; } const l = Math.min(2.2, 1 + Math.hypot(p.vx, p.vy) / 420), a = Math.atan2(p.vy, p.vx); aria.beginPath(); aria.ellipse(p.x, p.y, p.r * l, p.r / Math.sqrt(l), a, 0, TAU); aria.fill(); return p.x > -40 && p.x < L + 40; });
  aria.globalAlpha = 1; granelli = granelli.filter(p => { p.vy += 900 * dt; p.vx *= Math.exp(-dt * .8); p.x += p.vx * dt; p.y += p.vy * dt - scatto; if (p.y > A + 10 - Math.max(profilo(p.x), spiaggia(p.x))) { if (Math.random() < .3) spinta(p.x, 9, 5); return false; } aria.fillStyle = RENA[p.tinta]; aria.fillRect(p.x, p.y, p.r, p.r); return true; });
  scintille = scintille.filter(p => { p.eta += dt; p.x += p.vx * dt; p.y += p.vy * dt - scatto; p.vx *= Math.exp(-dt * 3); p.vy = p.vy * Math.exp(-dt * 3) + 60 * dt; return p.eta < p.vita; });
  aria.fillStyle = chiaro ? '#ffa800' : '#fff2b0'; for (const p of scintille) { const k = Math.sin(Math.PI * p.eta / p.vita) * p.r; aria.setTransform(k * dpr, 0, 0, k * dpr, p.x * dpr, p.y * dpr); aria.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, d = i % 2 ? .24 : 1; aria.lineTo(Math.cos(a) * d, Math.sin(a) * d); } aria.closePath(); aria.fill(); }
}

/* ---------- Granchio, in WebGL: si ridisegna solo quando cambia ---------- */
const GRANCHIO = `precision highp float;
uniform vec2 misura,sguardo;uniform float chiaro,ciglia,passo,cammina,chela,riso;uniform vec2 braccia;
mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float unisci(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cono(vec3 p,vec3 a,vec3 b,float r,float q){vec3 u=p-a,v=b-a;float h=clamp(dot(u,v)/dot(v,v),0.,1.);return length(u-v*h)-mix(r,q,h);}
float uovo(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),.001);}
vec2 meno(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 corpo(vec3 p){p.y-=.03*sin(passo*2.)*cammina+.03*riso;p.xz=gira(-sguardo.x*.38)*p.xz;return p;}
vec2 scena(vec3 w){
  vec3 p=corpo(w),m=vec3(abs(p.x),p.yz);float l=p.x<0.?-1.:1.;
  float d=unisci(uovo(m-vec3(0.,.62,0.),vec3(.56,.36,.42)),uovo(m-vec3(.27,.68,-.02),vec3(.36,.27,.34)),.10);
  d=unisci(d,cono(m,vec3(.17,.86,.18),vec3(.215,1.10,.22),.062,.055),.07);
  vec2 r=vec2(d,1.);
  r=meno(r,vec2(length(m-vec3(.225,1.22,.24))-.165,2.));
  vec3 b=m-vec3(.52,.66,.12);float alza=l<0.?braccia.x:braccia.y;b.xy=gira(alza)*b.xy;
  float arto=min(cono(b,vec3(0.),vec3(.25,.06,.07),.085,.075),cono(b,vec3(.25,.06,.07),vec3(.33,.30,.12),.078,.07));
  vec3 q=b-vec3(.32,.56,.14);q.xy=gira(.18)*q.xy;float a=.16+.34*chela,k=abs(q.x+.035)*cos(a)-(q.y+.0)*sin(a);
  float pinza=-unisci(-uovo(q,vec3(.225,.29,.16)),k,.025);
  r=meno(r,vec2(unisci(arto,pinza,.03),3.));
  float z=9.;
  for(int i=0;i<3;i++){float f=float(i),g=passo+f*2.1+(l>0.?0.:3.14),su=max(0.,sin(g))*.10*cammina,av=cos(g)*.09*cammina*l;
    vec3 s=vec3(.40+.03*f,.46,.24-.22*f),n=vec3(.70+.09*f+av*.5,.47+.07*f+su,.30-.26*f),t=vec3(.80+.16*f+av,.035+su,.34-.28*f);
    z=min(z,min(cono(m,s,n,.065,.055),cono(m,n,t,.055,.022)));}
  return meno(r,vec2(z,4.));
}
void main(){
  vec2 s=(gl_FragCoord.xy/misura-vec2(.5,0.))*vec2(1.94*misura.x/misura.y,1.94);
  vec3 o=vec3(s.x,s.y+.36,4.),v=normalize(vec3(0.,-.1,-1.));
  float t=2.4;vec2 q;bool preso=false;
  for(int i=0;i<90;i++){q=scena(o+v*t);if(q.x<.0022){preso=true;break;}t+=q.x*.84;if(t>5.6)break;}
  if(!preso){gl_FragColor=vec4(0);return;}
  vec3 w=o+v*t;vec2 e=vec2(.004,-.004);
  vec3 n=normalize(e.xyy*scena(w+e.xyy).x+e.yyx*scena(w+e.yyx).x+e.yxy*scena(w+e.yxy).x+e.xxx*scena(w+e.xxx).x);
  vec3 l=normalize(vec3(-.55,.75,.6));
  float ombra=1.,k=.05;for(int i=0;i<16;i++){float h=scena(w+n*.02+l*k).x;ombra=min(ombra,9.*h/k);k+=clamp(h,.03,.2);if(ombra<.02||k>1.8)break;}ombra=clamp(ombra,0.,1.);
  float occ=clamp(1.-1.5*((.08-scena(w+n*.08).x)+.6*(.2-scena(w+n*.2).x)),.35,1.);
  vec3 p=corpo(w),c=vec3(1.,.30,.17);float m=q.y,lucido=.38;vec2 f=p.xy;
  if(m<1.5){
    c=mix(vec3(1.,.66,.42),c,smoothstep(.36,.56,f.y+.10*abs(f.x)));
    c=mix(c,vec3(1.,.55,.30),smoothstep(.055,.03,length(vec2(abs(f.x)-.36,f.y-.86)))+smoothstep(.04,.02,length(vec2(abs(f.x)-.47,f.y-.78)))+smoothstep(.045,.02,length(vec2(f.x,f.y-.93))));
    if(p.z>0.&&f.y<.95){
      c=mix(c,vec3(1.,.50,.52),.8*smoothstep(.11,.03,length(vec2(abs(f.x)-.33,(f.y-.62)*1.25))));
      if(riso>.5){float b=max(length((f-vec2(0.,.665))*vec2(1.,.9))-.135,f.y-.665);vec3 z=mix(vec3(.45,.05,.12),vec3(1.,.45,.5),smoothstep(.10,.07,length((f-vec2(0.,.545))*vec2(.8,1.))));c=mix(c,z,smoothstep(.006,-.006,b));}
      else{float a=abs(length(f-vec2(0.,.74))-.155)-.015;a=max(a,f.y-.665);c=mix(c,vec3(.40,.05,.08),smoothstep(.007,-.005,a));}
    }
  }else if(m<2.5){
    vec3 g=normalize(p-vec3(sign(p.x)*.225,1.22,.24)),mira=normalize(vec3(sguardo.x*.42,-sguardo.y*.75+.04,1.));
    c=vec3(1.);lucido=.9;float d=acos(clamp(dot(g,mira),-1.,1.));c=mix(c,vec3(.10,.07,.16),smoothstep(.56,.50,d));
    vec3 z=normalize(mira+vec3(-.24,.26,0.));c=mix(c,vec3(1.),smoothstep(.17,.12,acos(clamp(dot(g,z),-1.,1.)))*step(d,.6));
    float palpebra=ciglia;if(g.y>mix(-1.,.86,palpebra)){c=vec3(1.,.30,.17);lucido=.3;}
    if(riso>.5&&g.y<-.42){c=vec3(1.,.42,.25);lucido=.3;}
  }else if(m<3.5)c=mix(vec3(1.,.26,.15),vec3(1.,.62,.40),smoothstep(1.28,1.5,f.y)*.6);
  else c=mix(vec3(.98,.40,.20),vec3(1.,.74,.48),smoothstep(.28,.02,f.y));
  float dif=clamp(dot(n,l)*.78+.22,0.,1.)*mix(.35,1.,ombra);
  vec3 sole=mix(vec3(1.,.93,.84),vec3(1.,.97,.90),chiaro),cielo=mix(vec3(.46,.48,.62),vec3(.60,.66,.76),chiaro);
  vec3 u=c*(sole*dif*.86+cielo*(.58+.34*n.y)*occ);
  u+=c*vec3(.18,.13,.05)*max(0.,-n.y)*occ;
  float orlo=pow(1.-max(0.,dot(n,-v)),3.);
  u+=orlo*max(0.,n.x+.1)*vec3(1.,.75,.35)*mix(.36,.12,chiaro)+orlo*max(0.,-n.x)*vec3(.45,.8,1.)*mix(.34,.1,chiaro);
  u+=lucido*.7*pow(max(0.,dot(reflect(v,n),l)),30.)*ombra;
  gl_FragColor=vec4(pow(clamp(u,0.,1.),vec3(.95)),1.);
}`;
/* ---------- Castello di sabbia: in WebGL, disegnato una volta sola e poi usato come figura ---------- */
const CASTELLO = `precision highp float;
uniform vec2 misura;
float caso(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float rumore(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(caso(i),caso(i+vec3(1,0,0)),f.x),mix(caso(i+vec3(0,1,0)),caso(i+vec3(1,1,0)),f.x),f.y),mix(mix(caso(i+vec3(0,0,1)),caso(i+vec3(1,0,1)),f.x),mix(caso(i+vec3(0,1,1)),caso(i+vec3(1,1,1)),f.x),f.y),f.z);}
float unisci(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float scava(float a,float b,float k){return -unisci(-a,b,k);}
float arco(vec3 p,float w,float h,float z){vec2 q=vec2(abs(p.x),max(p.y-h,0.));float d=p.y>h?length(q)-w:q.x-w;return max(max(d,-p.y),abs(p.z)-z);}
float torre(vec3 p,float r,float h,float n){
  float g=length(p.xz),s=r*(1.09-.13*clamp(p.y/h,0.,1.));
  float d=max(g-s,p.y-h);
  d=unisci(d,max(g-r*1.10,abs(p.y-h+.03)-.035),.03);
  float a=atan(p.x,p.z),u=6.2832/n;a=mod(a+.5*u,u)-.5*u;
  float m=max(max(g-r*1.09,r*.74-g),max(abs(p.y-h-.05)-.075,abs(a)*g-r*1.7/n));
  return min(d,m);
}
float muro(vec3 p,float l,float h){ // lungo x, con i merli
  float d=max(max(abs(p.x)-l,abs(p.z)-.085),p.y-h),x=mod(p.x+.075,.15)-.075;
  return min(d,max(max(max(abs(x)-.043,abs(p.z)-.085),abs(p.y-h-.03)-.055),abs(p.x)-l));
}
float scena(vec3 p){
  float r=rumore(p*5.)-.5,e=.040*r+.016*(rumore(p*17.)-.5);
  vec3 q=vec3(abs(p.x),p.yz);
  float d=torre(q-vec3(.66,0.,.30),.225,.80,7.);
  d=min(d,torre(q-vec3(.50,0.,-.42),.20,1.02,7.));
  d=min(d,muro(p-vec3(0.,0.,.32),.62,.50));
  d=min(d,muro(vec3(p.z+.05,p.y,q.x-.62),.36,.50));
  float mastio=torre(p-vec3(0.,0.,-.12),.33,1.22,9.);
  mastio=min(mastio,torre(p-vec3(0.,1.18,-.12),.17,.36,6.));
  d=min(d,mastio);
  d=scava(d,arco(p-vec3(0.,.04,.40),.135,.20,.16),.02);
  d=scava(d,arco(p-vec3(0.,.84,.22),.055,.10,.09),.012);
  d=scava(d,arco(q-vec3(.16,.62,.17),.040,.075,.09),.012);
  d=scava(d,arco(p-vec3(0.,1.32,.04),.035,.07,.06),.01);
  d=scava(d,arco(q-vec3(.66,.46,.53),.042,.08,.08),.012);
  float cumulo=(length((p-vec3(0.,-.20,.05))/vec3(1.22,.36,.86))-1.)*.34;
  d=unisci(d,cumulo,.10);
  d=min(d,max(max(abs(p.x)-.12-.10*clamp((p.z-.4)*2.,0.,1.),p.y-.17+.5*max(0.,p.z-.42)),abs(p.z-.58)-.17)); // rampa davanti al portone
  return d*.8+e*smoothstep(1.7,.0,p.y)*.7+e*.3;
}
void main(){
  vec2 s=vec2((gl_FragCoord.x/misura.x*300.-150.)/105.,(gl_FragCoord.y/misura.y*270.-25.)/105.);
  vec3 v=normalize(vec3(0.,-.30,-1.)),su=normalize(vec3(0.,1.,-.30)),o=vec3(s.x,0.,0.)+su*s.y-v*2.6;
  float giro=.20,t=0.,d=9.;mat2 g=mat2(cos(giro),-sin(giro),sin(giro),cos(giro));o.xz=g*o.xz;v.xz=g*v.xz;
  for(int i=0;i<150;i++){d=scena(o+v*t);if(d<.0015)break;t+=d*.8;if(t>5.)break;}
  if(d>.006){gl_FragColor=vec4(0);return;}
  vec3 p=o+v*t;vec2 e=vec2(.005,-.005);
  vec3 n=normalize(e.xyy*scena(p+e.xyy)+e.yyx*scena(p+e.yyx)+e.yxy*scena(p+e.yxy)+e.xxx*scena(p+e.xxx));
  n=normalize(n+.42*(vec3(caso(floor(p*95.)),caso(floor(p*95.)+7.),caso(floor(p*95.)+19.))-.5)); // granelli
  vec3 l=normalize(vec3(-.72,.72,.52));l.xz=g*l.xz;
  float ombra=1.,k=.04;for(int i=0;i<34;i++){float h=scena(p+n*.012+l*k);ombra=min(ombra,11.*h/k);k+=clamp(h,.02,.12);if(ombra<.02||k>2.4)break;}ombra=clamp(ombra,0.,1.);
  float occ=0.,f=1.;for(int i=1;i<6;i++){float h=.05*float(i);occ+=(h-scena(p+n*h))*f;f*=.72;}occ=clamp(1.-2.1*occ,.12,1.);
  float grana=caso(floor(p*120.)),chiazze=rumore(p*7.);
  vec3 c=mix(vec3(.90,.69,.40),vec3(1.,.86,.58),.35+.65*chiazze)*(.86+.24*grana);
  c=mix(c,vec3(.56,.36,.20),step(.965,grana)*.6);c=mix(c,vec3(1.,.96,.84),step(grana,.035)*.7);
  c*=mix(.74,1.,smoothstep(-.02,.34,p.y+.10*chiazze)); // in basso la sabbia è bagnata
  float riga=abs(fract(p.y*7.5+.12*chiazze)-.5);c*=1.-.16*smoothstep(.07,.0,riga)*step(.22,p.y)*step(abs(n.y),.5); // corsi di mattoni segnati a mano
  float luce=max(0.,dot(n,l))*ombra;
  vec3 u=c*(vec3(1.34,1.20,.96)*luce+vec3(.50,.49,.56)*(.55+.45*n.y)*occ+vec3(.36,.23,.10)*(.6-.4*n.y)*occ);
  gl_FragColor=vec4(pow(clamp(u,0.,1.),vec3(.90)),1.);
}`;
function scolpisciCastello() {
  const p = programma(CASTELLO), W = 900, H = 810; forno.width = W; forno.height = H; gl.viewport(0, 0, W, H); gl.useProgram(p); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(gl.getUniformLocation(p, 'misura'), W, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
  let c = forno; for (const k of [.6, 1 / 1.8]) { const d = foglio(Math.round(c.width * k), Math.round(c.height * k)), g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, d.width, d.height); c = d; }
  const g = c.getContext('2d'); g.setTransform(105, 0, 0, 105, 150, 245); g.lineCap = 'round'; g.strokeStyle = '#7a4e2c'; g.lineWidth = .032; g.beginPath(); g.moveTo(-.02, -1.52); g.lineTo(-.02, -1.94); g.stroke(); // stecchino e bandierina di carta
  const s = g.createLinearGradient(0, 0, .46, 0); s.addColorStop(0, '#d92f45'); s.addColorStop(.45, '#ff6673'); s.addColorStop(1, '#e23a50'); g.fillStyle = s; g.beginPath(); g.moveTo(0, -1.94); g.quadraticCurveTo(.18, -1.99, .40, -1.83); g.quadraticCurveTo(.18, -1.79, 0, -1.69); g.closePath(); g.fill();
  gl.deleteProgram(p); fatte.castello0 = c;
  const d = foglio(c.width, c.height), z = d.getContext('2d'); z.drawImage(c, 0, 0); z.globalCompositeOperation = 'destination-out'; z.setTransform(105, 0, 0, 105, 150, 245); // per il logo: la base sfuma nella duna
  const m = z.createLinearGradient(0, -.06, 0, .20); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); z.fillStyle = m; z.fillRect(-1.5, -.06, 3, .4);
  for (const l of [-1, 1]) { const m = z.createLinearGradient(l * .92, 0, l * 1.22, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); z.fillStyle = m; z.fillRect(l > 0 ? .92 : -1.5, -.34, .58, .7); }
  fatte.castello1 = d;
}
/* ---------- Spiaggia sul logo grande: tutta in WebGL e con la stessa luce, disegnata una volta sola ---------- */
const SPIAGGIA = `precision highp float;
uniform vec2 misura;uniform float grande;
float caso(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float rumore(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(caso(i),caso(i+vec3(1,0,0)),f.x),mix(caso(i+vec3(0,1,0)),caso(i+vec3(1,1,0)),f.x),f.y),mix(mix(caso(i+vec3(0,0,1)),caso(i+vec3(1,0,1)),f.x),mix(caso(i+vec3(0,1,1)),caso(i+vec3(1,1,1)),f.x),f.y),f.z);}
float unisci(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float scava(float a,float b,float k){return -unisci(-a,b,k);}
mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float barra(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,l=b-a;return length(q-l*clamp(dot(q,l)/dot(l,l),0.,1.))-r;}
float arco(vec3 p,float w,float h,float z){vec2 q=vec2(abs(p.x),max(p.y-h,0.));float d=p.y>h?length(q)-w:q.x-w;return max(max(d,-p.y),abs(p.z)-z);}
float torre(vec3 p,float r,float h,float n){ // fatta col secchiello: più stretta in alto, col cordolo e i merli
  float g=length(p.xz),s=r*(1.10-.14*clamp(p.y/h,0.,1.));
  float d=max(g-s,p.y-h)-.008;
  d=unisci(d,max(g-r*1.10,abs(p.y-h+.03)-.04),.03);
  float a=atan(p.x,p.z),u=6.2832/n;a=mod(a+.5*u,u)-.5*u;
  float m=max(max(g-r*1.08,r*.72-g),max(abs(p.y-h-.05)-.075,abs(a)*g-r*1.75/n))-.006;
  return min(d,m);
}
float cono(vec3 p,float r,float h){float g=length(p.xz);return max((g-r*(1.-p.y/h))*h/sqrt(h*h+r*r),-p.y)-.012;} // tetto a punta
float muro(vec3 p,float l,float h){
  float d=max(max(abs(p.x)-l,abs(p.z)-.085),p.y-h)-.006,x=mod(p.x+.085,.17)-.085;
  return min(d,max(max(max(abs(x)-.048,abs(p.z)-.085),abs(p.y-h-.03)-.06),abs(p.x)-l)-.006);
}
float castello(vec3 p){ // torri davanti con i merli, tetti a punta dietro
  float fuori=length((p-vec3(0.,.75,-.1))/vec3(1.2,1.25,1.))-1.;if(fuori>.35)return fuori*.8;
  vec3 q=vec3(abs(p.x),p.yz);
  float d=torre(q-vec3(.64,0.,.28),.26,.62,6.);
  d=min(d,muro(p-vec3(0.,0.,.30),.56,.38));
  d=min(d,muro(vec3(p.z+.05,p.y,q.x-.62),.34,.38));
  d=min(d,torre(p-vec3(0.,0.,-.06),.35,1.02,8.));
  d=min(d,cono(p-vec3(0.,1.04,-.06),.27,.52));
  d=min(d,torre(p-vec3(-.56,0.,-.42),.20,1.00,6.));d=min(d,cono(p-vec3(-.56,1.02,-.42),.165,.40));
  d=min(d,torre(p-vec3(.58,0.,-.42),.22,1.22,6.));d=min(d,cono(p-vec3(.58,1.24,-.42),.18,.44));
  d=scava(d,arco(p-vec3(0.,.0,.38),.15,.17,.17),.02);
  d=scava(d,arco(p-vec3(0.,.62,.28),.07,.11,.10),.015);
  d=scava(d,arco(q-vec3(.64,.28,.53),.05,.08,.08),.012);
  d=scava(d,arco(p-vec3(.58,.92,-.21),.045,.08,.07),.012);
  d=scava(d,arco(p-vec3(-.56,.74,-.23),.04,.07,.07),.012);
  d=max(d,-p.y-.14);
  return d+.010*(rumore(p*8.)-.5);
}
float bordo(float x){float k=max(0.,.78-(1.35-abs(x)));return -(.78-sqrt(max(0.,.6084-k*k)));}
float logo(vec3 p){vec2 q=abs(p.xy+vec2(0.,1.35))-1.35+.78;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.78;vec2 w=vec2(d,abs(p.z+.18)-.18);return length(max(w,0.))+min(max(w.x,w.y),0.);}
float dentro(vec2 p){vec2 q=abs(p+vec2(0.,1.35))-1.35+.78;return .78-length(max(q,0.))-min(max(q.x,q.y),0.);} // distanza dal bordo del logo
float sabbia(vec3 p){ // un solo strato morbido, come la neve posata
  float x=p.x,n=rumore(vec3(x*2.1,1.7,2.+p.z*2.))-.5,s=smoothstep(-.74,-.12,p.y+.10*n),e=dentro(p.xy);
  float alta=(.082+.050*exp(-(x-.30)*(x-.30)/.10)+.035*exp(-(x+.52)*(x+.52)/.07)+.035*n)*s*(1.-.72*smoothstep(-.02,-.32,p.z)); // dietro si abbassa
  float orlo=.135+.050*sin(x*7.3+.6)+.030*sin(x*12.7+2.);
  float t=alta*sqrt(max(0.,1.-smoothstep(-.04,orlo*1.5,e)))-.10*smoothstep(orlo*1.2,orlo*1.5+.05,e)-.03*(1.-s);
  t+=.0022*sin((p.x*.8+p.z*1.6-p.y*.9)*44.+4.*rumore(p*3.))*smoothstep(.05,.09,t);
  return (logo(p)-t)*.5;
}
const float CAST=.40;
vec3 inCastello(vec3 p){float k=mix(.165,CAST,grande);p-=vec3(.25,.10,-.20);p.xy=gira(-.12)*p.xy;p.xz=gira(.24)*p.xz;return p/k;}
vec3 inOmbrello(vec3 p){p-=vec3(-.56,.05,-.34);p.xy=gira(.10)*p.xy;p.yz=gira(-.16)*p.yz;return p/mix(.62,1.06,grande);}
vec3 inSecchio(vec3 p){p-=vec3(.93,.0,-.20);p.xy=gira(-.36)*p.xy;return p/mix(.66,.92,grande);}
vec3 inStella(vec3 p){p-=vec3(-.42,.06,.09);p.xy=gira(.30)*p.xy;p.yz=gira(1.05)*p.yz;return p;}
float telo(vec3 p){ // tela a otto spicchi, tesa fra le stecche
  p-=vec3(0.,.245,0.);float a=atan(p.x,p.z)+.25,f=abs(sin(a*4.));
  float r=.405-.012*f*smoothstep(.36,.12,p.y);
  return max(abs(length(p)-r)-.006,.165+.020*f-p.y)*.8;
}
float stella(vec3 p){float a=atan(p.x,p.z);a=mod(a+.6283,1.2566)-.6283;float g=length(p.xz);vec2 q=vec2(cos(a),abs(sin(a)))*g;
  float t=clamp(q.x/.105,0.,1.);float d=length(vec3(q.x-t*.105,p.y,q.y))-mix(.036,.014,t);return d+.002*sin(q.x*170.)*sin(q.y*170.);}
vec2 meno(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 scena(vec3 p){
  float k=mix(.165,CAST,grande);vec3 c=inCastello(p);
  float s=unisci(sabbia(p),castello(c)*k*.8,.035);
  vec2 d=vec2(s,1.);
  float o1=mix(.62,1.06,grande);vec3 o=inOmbrello(p);
  d=meno(d,vec2(barra(o,vec3(0.,-.1,0.),vec3(0.,.665,0.),.0125)*o1,6.));
  d=meno(d,vec2((length(o-vec3(0.,.67,0.))-.021)*o1,3.));
  d=meno(d,vec2(telo(o)*o1,2.));
  float w0=mix(.66,.92,grande);vec3 e=inSecchio(p);float g=length(e.xz),r=.082+.16*e.y;
  if(length(e-vec3(0.,.12,0.))<.40){
    float w=max(max(g-r,abs(e.y-.10)-.12),-max(g-r+.012,-e.y+.0));
    w=min(w,length(vec2(g-.119,e.y-.217))-.010);
    d=meno(d,vec2(w*.8*w0,4.));
    d=meno(d,vec2((length((e-vec3(0.,.195,0.))/vec3(.105,.060,.105))-1.)*.05*w0,1.));
    vec3 m=e-vec3(0.,.217,0.);m.yz=gira(-.85)*m.yz;d=meno(d,vec2(max(length(vec2(length(m.xy)-.122,m.z))-.0055,-m.y)*w0,7.)); // manico
    vec3 z=e-vec3(.03,.20,-.02);z.xy=gira(-.42)*z.xy;
    d=meno(d,vec2(barra(z,vec3(0.),vec3(0.,.20,0.),.0105)*w0,8.));
    d=meno(d,vec2(max(length(vec2(length((z-vec3(0.,.225,0.)).xy)-.028,z.z))-.0105,-1.)*w0,8.));
  }
  d=meno(d,vec2(barra(c,vec3(0.,1.5,-.06),vec3(0.,1.86,-.06),.017)*k,5.));
  vec3 b=c-vec3(.17,1.75,-.06);b.z+=.030*sin(b.x*15.);
  d=meno(d,vec2(max(max(abs(b.x)-.17,abs(b.y)-.10*(1.-(b.x+.17)/.40)),abs(b.z)-.010)*k*.7,3.));
  d=meno(d,vec2(stella(inStella(p))*.8,9.));
  return d;
}
float forma(vec3 p){return scena(p).x;}
float buio(vec3 o,vec3 l){float s=1.,k=.015;for(int i=0;i<40;i++){float h=forma(o+l*k);s=min(s,13.*h/k);k+=clamp(h,.008,.06);if(s<.01||k>1.5)break;}return clamp(s,0.,1.);}
void main(){
  vec2 s=vec2(gl_FragCoord.x/misura.x*2.7-1.35,gl_FragCoord.y/misura.x*2.7-(misura.y/misura.x*2.7-1.5));
  float in_=.24;vec3 v=normalize(vec3(0.,-in_,-1.)),su=vec3(0.,1.,0.),o=vec3(s.x,s.y,0.)-v*1.6,l=normalize(vec3(-.55,.74,1.0));
  float t=0.;vec2 d=vec2(9.,0.);float c0=9.;
  for(int i=0;i<170;i++){vec3 p=o+v*t;d=scena(p);c0=logo(p);if(d.x<.0008||c0<.0008)break;t+=min(d.x,c0)*.9;if(t>3.2)break;}
  vec3 p=o+v*t;
  if(d.x>.004||c0<d.x){ // il vetro del logo resta com'è: prende solo l'ombra
    if(c0>.004||p.y<-1.16||p.z<-.03){gl_FragColor=vec4(0);return;}
    float b=buio(p+vec3(0.,0.,.004),l),v0=clamp(1.-forma(p+vec3(0.,0.,.02))/.045,0.,1.),bas=smoothstep(-.88,-.36,p.y);v0*=bas; // ombra, riflesso caldo e granelli rimasti sul vetro
    vec4 u=vec4(.10,.07,.16,1.)*((1.-b)*.40*smoothstep(-.50,-.12,p.y)+.34*v0*v0)+vec4(1.,.72,.38,0.)*.10*v0;
    float folto=.55*v0*v0*v0;
    for(int i=0;i<2;i++){float m=i==0?150.:235.;vec2 q=p.xy*m+float(i)*7.3,g=floor(q);float r=caso(vec3(g,3.)),r2=caso(vec3(g,9.));
      if(r<folto){vec2 z=fract(q)-.5-.35*(vec2(r2,caso(vec3(g,5.)))-.5);u=mix(u,vec4(mix(vec3(.72,.50,.26),vec3(1.,.88,.62),r2),1.),smoothstep(.42,.20,length(z)));}}
    gl_FragColor=u;return;
  }
  vec2 e=vec2(.0016,-.0016);
  vec3 n=normalize(e.xyy*forma(p+e.xyy)+e.yyx*forma(p+e.yyx)+e.yxy*forma(p+e.yxy)+e.xxx*forma(p+e.xxx));
  float m=d.y,lucido=0.,filtra=0.;vec3 c=vec3(1.);
  if(m<1.5){
    float a=caso(floor(p*230.)),b=rumore(p*6.);
    c=mix(vec3(.97,.79,.51),vec3(1.,.88,.62),b)*(.94+.10*a);c=mix(c,vec3(.72,.48,.27),step(.975,a)*.55);c=mix(c,vec3(1.,.97,.88),step(a,.03)*.6);
    n=normalize(n+.20*(vec3(a,caso(floor(p*230.)+7.),caso(floor(p*230.)+19.))-.5));
    vec3 q=inCastello(p);c*=1.-.10*smoothstep(.10,.22,q.y)*step(length(q.xz),1.1)*step(abs(n.y),.55)*smoothstep(.09,.0,abs(fract(q.y*7.)-.5)); // corsi di mattoni appena accennati
  }
  else if(m<2.5){vec3 q=inOmbrello(p);float a=atan(q.x,q.z)+.25;c=mod(floor(a*4./3.14159),2.)<.5?vec3(.93,.16,.20):vec3(1.,.97,.92);filtra=.35;}
  else if(m<3.5){c=vec3(.92,.14,.20);filtra=.3;}
  else if(m<4.5){c=vec3(.08,.50,.90);lucido=.6;vec3 q=inSecchio(p);c=mix(c,vec3(1.,.95,.85),smoothstep(.012,.006,abs(q.y-.12)-.004));}
  else if(m<5.5)c=vec3(.50,.31,.17);
  else if(m<6.5){c=vec3(.95,.93,.90);lucido=.5;}
  else if(m<7.5){c=vec3(.96);lucido=.4;}
  else if(m<8.5){c=vec3(1.,.74,.10);lucido=.6;}
  else{vec3 q=inStella(p);c=mix(vec3(1.,.42,.16),vec3(1.,.66,.34),smoothstep(.02,.045,q.y));}
  float b=buio(p+n*.006,l),occ=0.,f=1.;for(int i=1;i<6;i++){float h=.022*float(i);occ+=(h-forma(p+n*h))*f;f*=.75;}occ=clamp(1.-4.2*occ,.18,1.);
  float dif=max(0.,dot(n,l))*b;dif+=filtra*max(0.,dot(-n,l))*.8;
  vec3 u=c*(vec3(1.22,1.08,.86)*dif+vec3(.46,.53,.68)*(.62+.38*n.y)*occ+vec3(.56,.40,.22)*max(0.,.55-.45*n.y)*occ);
  u+=lucido*pow(max(0.,dot(reflect(v,n),l)),38.)*b;
  u+=c*vec3(.35,.50,.70)*pow(1.-max(0.,dot(n,-v)),3.)*.35*occ; // riflesso del cielo sui bordi
  u=u/(1.+max(vec3(0.),u-.75)*.45);
  gl_FragColor=vec4(pow(clamp(u,0.,1.),vec3(.88)),1.);
}`;
function scolpisciLogo() {
  const t = tetti.find(t => t.tipo === 'cubo'); if (!t) return;
  const p = programma(SPIAGGIA), largo = Math.round(Math.min(1500, (t.el.offsetWidth || 300) * Math.min(2, devicePixelRatio || 1) * 2)), W = largo, H = largo; forno.width = W; forno.height = H; gl.viewport(0, 0, W, H); gl.useProgram(p); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform2f(gl.getUniformLocation(p, 'misura'), W, H); gl.uniform1f(gl.getUniformLocation(p, 'grande'), L > 900 ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const c = foglio(Math.round(W / 2), Math.round(H / 2)), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(forno, 0, 0, c.width, c.height);
  gl.deleteProgram(p); fatte.logo = c; t.sporco = true;
}
const vetrina = crea('div', 'mare-scena', document.body);
vetrina.setAttribute('aria-hidden', 'true');
const [fondo, gran, mezzo, davanti] = ['', 'mare-gran', '', ''].map(c => crea('canvas', c, vetrina)), riva = document.createElement('canvas');
const forno = document.createElement('canvas');
let gl = null, disegno = null, scenaPronta = false, scenaL = 0, profilo = null, granX = 90, granA = 0, granT = 0, granMeta = 90, granPasso = 0, granVa = 0, granGioia = 0, granColpo = 0, vivo = false;
const testa = { x: .25, y: 0, mx: .25, my: 0, ciglia: 1, batte: 3, cambio: 0, riso: 0, chela: .3, sx: .15, dx: .15, firma: '' };
function programma(sorgente) {
  const p = gl.createProgram();
  for (const [tipo, testo] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, sorgente]]) {
    const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p;
}
const LARGO = 1.42;
function accendi() {
  const q = Math.min(devicePixelRatio || 1, 2) * 2, W = Math.round(granA * LARGO * q), H = Math.round(granA * q);
  if (forno.width !== W || forno.height !== H) { forno.width = W; forno.height = H; }
  gl.viewport(0, 0, W, H); gl.useProgram(disegno); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const u = (nome, ...v) => gl[`uniform${v.length}f`](gl.getUniformLocation(disegno, nome), ...v);
  u('misura', W, H); u('sguardo', testa.x, testa.y); u('chiaro', chiaro ? 1 : 0); u('ciglia', testa.ciglia); u('riso', testa.riso); u('passo', granPasso); u('cammina', granVa); u('chela', testa.chela); u('braccia', testa.sx, testa.dx);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const g = gran.getContext('2d'); g.clearRect(0, 0, gran.width, gran.height); g.drawImage(forno, 0, 0, gran.width, gran.height);
}
const mettiGranchio = () => { gran.style.transform = `translate(${(granX - granA * LARGO / 2).toFixed(1)}px,${(-spiaggia(granX) + 13 * scala).toFixed(1)}px)`; };
const confini = () => L <= 900 ? [48, 70] : [84, 142];
function allestisci() {
  const stretto = L <= 900, q = Math.min(devicePixelRatio || 1, livello ? 1.5 : 2); scenaL = radice.clientWidth; scala = stretto ? .78 : 1; rivaX = stretto ? 150 : stringi(scenaL * .22, 260, 330); granA = stretto ? 88 : 126;
  const qm = Math.min(q, 4096 / scenaL), qz = Math.min(q, 1.5, 4096 / scenaL);
  for (const [c, h, k] of [[fondo, ALTO, qm], [davanti, ALTO, qm], [mezzo, ALTOMEZZO, qz]]) { c.width = Math.round(scenaL * k); c.height = Math.round(h * k); c.style.width = scenaL + 'px'; c.style.height = h + 'px'; }
  gran.width = Math.round(granA * LARGO * q); gran.height = Math.round(granA * q); gran.style.width = granA * LARGO + 'px'; gran.style.height = granA + 'px';
  const n = Math.ceil(scenaL / CELLA) + 3; molla = new Float32Array(n); slancio = new Float32Array(n);
  puntini = Array.from({ length: Math.round(scenaL / 17) }, () => ({ x: Math.random(), v: caso(3, 10), fase: caso(0, TAU), r: caso(.8, 2.4), a: caso(.35, .9), giu: caso(0, 7) }));
  riflessi = Array.from({ length: Math.round(scenaL / 26) }, () => ({ x: Math.random(), k: caso(.25, .9), l: caso(3, 11), ritmo: caso(.7, 2), fase: caso(0, TAU) }));
  const [a, b] = confini(); granX = granMeta = stringi(granX, a, b); profilo = livelloMare; dipingiRiva(qm); disegnaMare(); mettiGranchio(); if (gl) accendi();
  const info = piede?.querySelector('.footer-info');
  if (info) { // sugli schermi larghi la scritta del piè di pagina parte a destra della spiaggia
    const rientro = m => radice.style.setProperty('--mare-piede', m + 'px');
    rientro(0); radice.style.removeProperty('--mare-riga'); const alta = info.offsetHeight;
    if (scenaL > 650 && gl) {
      rientro(Math.max(0, Math.round(rivaX - 10 - piede.getBoundingClientRect().left))); const righe = [...info.querySelectorAll('a')].map(a => a.getBoundingClientRect().top);
      if (info.offsetHeight > alta || Math.max(...righe) - Math.min(...righe) > 4) radice.style.setProperty('--mare-riga', '2.9'); // se va a capo, righe ben staccate
    }
  }
  liberaPiede(scenaL <= 650 && gl ? [fondo, davanti, gran] : [fondo, davanti]);
}
function preparaScena() {
  if (scenaPronta) return;
  try {
    gl = forno.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (gl) {
      disegno = programma(GRANCHIO); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); scolpisciCastello(); scolpisciLogo();
    }
  } catch (e) { gl = null; if (prova) console.error(e); }
  if (!gl) gran.remove();
  allestisci(); scenaPronta = true; setTimeout(provaScheda, 600);
}
function provaScheda() { // se la scheda grafica è lenta il granchio resta fermo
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
  // 36 punti in più: lo spazio dei palloni che galleggiano.
  const d = g.getImageData(0, 0, n, alto).data, cima = x => { let y = 0; while (y < alto && d[(y * n + x) * 4 + 3] < 120) y++; return alto - y - 10; };
  radice.style.setProperty('--mare-fondo', '0px'); let manca = 0;
  for (const a of piede.querySelectorAll('a')) {
    const b = a.getBoundingClientRect(), vuoto = radice.scrollHeight - scrollY - b.bottom;
    for (let x = Math.max(0, Math.floor(b.left / 6)); x <= Math.min(n - 1, Math.floor(b.right / 6)); x++) manca = Math.max(manca, cima(x) + 8 + 36 * scala - vuoto);
  }
  radice.style.setProperty('--mare-fondo', Math.ceil(manca) + 'px');
}
// Il granchio segue il mouse camminando di lato, saluta se ci si avvicina e rilancia i palloni.
function anima(dt) {
  if (!gl || !vivo || (granT += dt) < .033) return;
  dt = granT; granT = 0; const [a, b] = confini();
  const cy = A - spiaggia(granX) - granA * .6, dx = topo.x - granX, dy = topo.y - cy, fermo = performance.now() - topo.t > 3500, vicino = !fermo && Math.hypot(dx, dy) < 120, gioia = tempo < granGioia;
  if (!fermo) { testa.mx = stringi(dx / 460, -1, 1); testa.my = stringi(dy / 460, -.8, .3); if (!vicino) granMeta = stringi(topo.x, a, b); }
  else if (tempo > testa.cambio) { testa.cambio = tempo + caso(2.5, 6); testa.mx = caso(-.4, .9); testa.my = caso(-.5, .1); granMeta = caso(a, b); }
  const manca = granMeta - granX, va = Math.abs(manca) > 4 && !vicino; granVa += ((va ? 1 : 0) - granVa) * Math.min(1, dt * 9); if (granVa < .02) granVa = 0;
  if (va) { const v = Math.sign(manca) * Math.min(95, 25 + Math.abs(manca) * 2) * dt; granX += Math.abs(v) > Math.abs(manca) ? manca : v; granPasso += v * .17; mettiGranchio(); }
  const k = 1 - Math.exp(-dt * 6); testa.x += (testa.mx - testa.x) * k; testa.y += (testa.my - testa.y) * k; testa.riso = vicino || gioia ? 1 : 0;
  if (tempo > testa.batte + .14) testa.batte = tempo + caso(2.2, 6); testa.ciglia = tempo > testa.batte ? 0 : 1;
  const su = tempo < granColpo ? .70 : gioia ? .30 + .22 * Math.sin(tempo * 13) : 0, molle = 1 - Math.exp(-dt * 16);
  testa.sx += ((su || .10 + .07 * Math.sin(tempo * 1.4)) - testa.sx) * molle; testa.dx += ((su || (vicino ? .22 + .30 * Math.sin(tempo * 9) : .10 + .07 * Math.sin(tempo * 1.4 + 1.6))) - testa.dx) * molle;
  const scatta = Math.max(0, Math.sin(tempo * 1.1)) ** 12; testa.chela += ((vicino || gioia ? .55 + .45 * Math.sin(tempo * 15) : .45 - .4 * scatta * Math.abs(Math.sin(tempo * 14))) - testa.chela) * molle;
  const firma = [testa.x, testa.y, testa.riso, testa.ciglia, testa.sx, testa.dx, testa.chela, granPasso, granVa].map(n => n.toFixed(2)).join();
  if (firma !== testa.firma) { testa.firma = firma; accendi(); }
}

/* ---------- Animazione ---------- */
let somma = 0, conta = 0, tettiT = 0;
function qualita(dt) {
  if (tempo < 2.5) return;
  somma += dt; if (++conta < 90) return;
  const media = somma / conta; somma = conta = 0;
  if (media > .024 && livello < 3) { livello++; misura(); }
  else if (media > .045) { ferma(); svuota(); aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); } // computer troppo lento: restano la sabbia e il mare fermo
}
function quadro(ora) {
  giro = requestAnimationFrame(quadro);
  const passato = (ora - prima) / 1000; if (passato < .01) return;
  prima = ora; const dt = Math.min(passato, .05); tempo += dt;
  if (passato < .25) qualita(passato);
  if (!giro) return;
  const scatto = scrollY - rottaY; rottaY = scrollY;
  aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height);
  muoviBolle(dt, scatto); muoviMare(dt); muoviPalle(dt, scatto); disegnaMare(); disegnaMezzo(); muoviGocce(dt, scatto); anima(dt);
  tettiT += dt;
  if (tettiT > .04) {
    for (const t of tetti) if (visibile(t) && t.rena) {
      if (t.spazzata) { let resta = false; for (let i = 0; i < t.rena.length; i++) { const m = t.piena[i] - t.rena[i]; if (m > .15) { t.rena[i] += Math.min(m, tettiT * (.35 + m * .10)); resta = true; } } t.spazzata = resta; t.sporco = true; } // la sabbia torna piano piano
      if (t.sporco) dipingi(t);
    }
    tettiT = 0; if (!stagione()) togli();
  }
}

/* ---------- Accensione, tasto e cambi della pagina ---------- */
const svuota = () => { bolle = bolle.filter(f => f.i >= 0); palle = []; gocce = []; granelli = []; scintille = []; scoppi = []; salto = null; };
function ferma() { cancelAnimationFrame(giro); giro = 0; }
function avvia() {
  ferma(); L = innerWidth; A = innerHeight; posa(); preparaScena(); posa();
  for (const t of tetti) if (t.w) dipingi(t);
  if (calmo.matches) { svuota(); aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); disegnaMezzo(); return; }
  misura(); prima = performance.now(); rottaY = scrollY; tempo = somma = conta = 0; testa.batte = 3; testa.cambio = granGioia = granColpo = 0; prossimo = 5; svuota();
  for (const [k, r, tinta] of L > 650 ? [[.40, 32, 0], [.62, 25, 1], [.83, 38, 2]] : [[.72, 22, 0]]) butta({ x: L * k, y: A - 60 * scala - r * .3, r, ang: caso(0, TAU), tinta, vx: 0, vy: 0, dentro: true, nuota: true });
  giro = requestAnimationFrame(quadro);
}
function scrivi() { radice.classList.toggle('mare-spenti', !accesa); tasto.title = accesa ? 'Spegni l\'estate' : 'Accendi l\'estate'; tasto.setAttribute('aria-label', tasto.title); }
let attesa = 0;
function togli() {
  ferma(); osserva.disconnect(); tema.disconnect(); removeEventListener('pointermove', muovi); removeEventListener('pointerdown', faiClic); removeEventListener('click', fermaClic, true); removeEventListener('scroll', scorri); removeEventListener('resize', adatta);
  for (const e of [vetrina, tela, strato, tasto, stile, ...tetti.map(t => t.c)]) e.remove(); radice.style.removeProperty('--mare-tasto'); tetti.length = 0; accesa = false;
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
addEventListener('click', fermaClic, true);
addEventListener('scroll', scorri, { passive: true });
addEventListener('resize', adatta);
calmo.addEventListener('change', () => { if (accesa) avvia(); });
if (accesa) avvia(); else posa();
})();

