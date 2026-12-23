/* Neve delle feste, solo in home. Compare da sola ogni anno dal 15 dicembre al 15 gennaio, estremi compresi.
   In basso ci sono un manto di neve in 3D, un pupazzo che segue il mouse e un cartello di legno con gli auguri.
   Fiocchi su tre piani di profondità, raffiche di vento e neve che si posa sui pannelli e sul logo.
   Passando il mouse sulla neve posata la si raccoglie in palle di neve. Con le animazioni ridotte resta solo la neve posata, ferma.
   Tutto vive in canvas sopra la pagina che non ricevono clic: nessun elemento della home si sposta. */
(() => {
const stagione = () => { const d = new Date(Date.now()), mese = d.getMonth(), giorno = d.getDate(); return mese === 11 ? giorno >= 15 : mese === 0 && giorno <= 15; };
if (!stagione()) return;

const CHIAVE = 'domecose-home-neve', TAU = Math.PI * 2;
const radice = document.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)');
const nav = document.querySelector('.nav'), hero = document.querySelector('#home'), cubo = document.querySelector('.prism-tilt');
const pannelli = [...document.querySelectorAll('main > .glass')], piede = document.querySelector('.site-footer');
if (!nav || !hero) return;

const caso = (a, b) => a + Math.random() * (b - a), stringi = (v, a, b) => v < a ? a : v > b ? b : v;
const crea = (tag, classe, dove) => { const e = document.createElement(tag); e.className = classe; dove.append(e); return e; };
// Rumore morbido a una dimensione, fra -1 e 1: serve per il vento e per il profilo dei cumuli.
const semi = Float32Array.from({ length: 256 }, () => caso(-1, 1));
const onda = x => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return semi[i & 255] * (1 - s) + semi[(i + 1) & 255] * s; };

const stile = document.createElement('style');
stile.textContent = `
.neve-tetti{pointer-events:none}
.neve-aria,.neve-tetto{pointer-events:none;transition:opacity .6s ease}
.neve-aria{position:fixed;inset:0;width:100%;height:100%;z-index:25}
.neve-tetti{position:absolute;top:0;left:0;width:100%;height:0}
.neve-tetti .neve-tetto{z-index:10}
.neve-tetti .neve-tetto.sopra{z-index:21}
.neve-tetto{position:absolute;left:0;top:0;max-width:none}
.prism-tilt>.neve-tetto{transform:translateZ(1px)}
.neve-scena{position:fixed;left:0;right:0;bottom:-10px;height:0;z-index:22;pointer-events:none}
.neve-scena canvas{position:absolute;left:0;bottom:0;max-width:none;transition:opacity .6s ease}
:root[data-theme=dark] .iconbtn.neve-tasto{background:linear-gradient(180deg,#ffffff2e,#ffffff0d 45%,#ffffff05),#1b376e;color:#eaf3ff}
html:not(.neve-spenta) .site-footer{border-bottom:var(--neve-fondo,0) solid transparent}
.site-footer{padding-right:var(--neve-tasto,0)}
.footer-top{flex-shrink:0}
html:not(.neve-spenta) .footer-info{padding-left:var(--neve-piede,0);line-height:var(--neve-riga,inherit)}
.neve-scena .neve-cartello{opacity:var(--neve-cartello,1);transition-duration:.25s}
.neve-spenta :is(.neve-aria,.neve-tetto,.neve-scena canvas){opacity:0}
.iconbtn.neve-tasto{position:fixed;right:18px;bottom:18px;z-index:30}
.neve-spenta .neve-tasto svg{opacity:.45}
@media print{.neve-scena,.neve-aria,.neve-tetti,.neve-tetto,.neve-tasto{display:none!important}}`;
document.head.append(stile);

const tela = crea('canvas', 'neve-aria', document.body), aria = tela.getContext('2d');
const strato = crea('div', 'neve-tetti', document.body);
tela.setAttribute('aria-hidden', 'true'); strato.setAttribute('aria-hidden', 'true');
const tasto = crea('button', 'iconbtn neve-tasto', document.body);
tasto.type = 'button';
tasto.innerHTML = '<svg class="dc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2 3.8 16.8M9.3 4.2 12 6.8l2.7-2.6M9.3 19.8l2.7-2.6 2.7 2.6M3.6 11l3.6-1-1-3.6M20.4 13l-3.6 1 1 3.6M20.4 11l-3.6-1 1-3.6M3.6 13l3.6 1-1 3.6"/></svg>';

let L = 0, A = 0, dpr = 1, chiaro = false, accesa = true, giro = 0, prima = 0, tempo = 0, livello = 0;
let fiocchi = [], polvere = [], luci = [], testi = [], figure = {}, rottaY = scrollY;

/* ---------- Disegni pronti: puntino, fiocco sfocato e cristalli ---------- */
function timbro(lato, disegna) {
  const c = document.createElement('canvas'); c.width = c.height = lato;
  const g = c.getContext('2d'); g.translate(lato / 2, lato / 2); disegna(g, lato / 2); return c;
}
function sfumato(tappe) {
  return (g, r) => {
    const s = g.createRadialGradient(0, 0, 0, 0, 0, r);
    for (const [p, a, colore] of tappe) s.addColorStop(p, `rgba(${colore},${a})`);
    g.fillStyle = s; g.fillRect(-r, -r, r * 2, r * 2);
  };
}
function cristallo(tratto, alone) {
  const rami = Array.from({ length: 3 }, (_, i) => [.3 + i * .2 + caso(-.04, .04), caso(.2, .36) * (1 - i * .2)]), cuore = caso(.12, .22), punta = Math.random() < .5;
  return (g, r) => {
    r *= .86; g.lineCap = g.lineJoin = 'round'; g.shadowColor = alone; g.shadowBlur = 5; g.strokeStyle = tratto;
    for (let k = 0; k < 6; k++) {
      g.save(); g.rotate(k * TAU / 6); g.beginPath(); g.lineWidth = r * .085; g.moveTo(0, 0); g.lineTo(0, -r * .95); g.stroke();
      g.lineWidth = r * .065; g.beginPath();
      for (const [dove, lungo] of rami) for (const lato of [-1, 1]) { g.moveTo(0, -r * dove); g.lineTo(lato * r * lungo * .87, -r * (dove + lungo * .5)); }
      if (punta) { g.moveTo(-r * .07, -r * .95); g.lineTo(r * .07, -r * .95); }
      g.moveTo(0, -r * cuore); g.lineTo(r * cuore * .87, -r * cuore * .5); g.stroke(); g.restore();
    }
  };
}
function prepara() {
  chiaro = radice.dataset.theme === 'light';
  const c = chiaro ? '92,137,222' : '255,255,255', bordo = chiaro ? '120,160,235' : '205,226,255';
  figure = {
    punto: timbro(40, sfumato(chiaro ? [[0, 1, '255,255,255'], [.42, 1, '255,255,255'], [.6, .75, '104,148,232'], [1, 0, '104,148,232']] : [[0, 1, c], [.45, .85, c], [1, 0, c]])),
    vicino: timbro(96, sfumato([[0, .75, c], [.55, .7, bordo], [.8, .35, bordo], [1, 0, bordo]])),
    palla: timbro(192, (g, r) => {
      r /= 1.1; const f = [caso(0, 6), caso(0, 6), caso(0, 6)]; g.beginPath();
      for (let i = 0; i < 40; i++) { const a = i * TAU / 40, q = r * (.95 + .025 * Math.sin(a * 3 + f[0]) + .018 * Math.sin(a * 7 + f[1]) + .012 * Math.sin(a * 13 + f[2])); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
      g.closePath(); g.fillStyle = '#f3f8ff'; g.fill(); g.clip();
      for (let i = 0; i < 90; i++) { const a = caso(0, TAU), q = r * Math.sqrt(Math.random()) * .95, d = r * caso(.03, .17); g.fillStyle = i % 2 ? `rgba(134,168,226,${caso(.12, .34)})` : `rgba(255,255,255,${caso(.4, .9)})`; g.beginPath(); g.ellipse(Math.cos(a) * q, Math.sin(a) * q, d, d * .6, a, 0, TAU); g.fill(); }
    }),
    volume: timbro(192, (g, r) => {
      r /= 1.1; const s = g.createRadialGradient(-r * .38, -r * .42, r * .1, -r * .12, -r * .14, r * 1.12);
      s.addColorStop(0, 'rgba(255,255,255,.75)'); s.addColorStop(.35, 'rgba(255,255,255,0)'); s.addColorStop(.7, 'rgba(74,116,198,.34)'); s.addColorStop(1, chiaro ? 'rgba(70,112,196,.72)' : 'rgba(38,72,150,.8)');
      g.fillStyle = s; g.beginPath(); g.arc(0, 0, r * .955, 0, TAU); g.fill();
    }),
    ombra: timbro(64, sfumato([[0, .9, '58,98,180'], [.5, .45, '58,98,180'], [1, 0, '58,98,180']])),
    luce: timbro(48, (g, r) => { g.fillStyle = '#fff'; g.shadowColor = chiaro ? '#3f7bea' : '#bfe0ff'; g.shadowBlur = 6; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .09 : r * .8, a = i * TAU / 8; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); }),
    cristalli: Array.from({ length: 6 }, () => timbro(96, cristallo(chiaro ? '#4f7fd9' : '#fff', chiaro ? '#ffffffcc' : '#9cc8ff99')))
  };
}

/* ---------- Fiocchi in aria ---------- */
function fiocco(i) {
  const q = (i * .618034) % 1, f = { i, x: caso(0, L), y: caso(0, A), ex: 0, ey: 0, fase: caso(0, TAU), ritmo: caso(.5, 1.3), giro: caso(0, TAU), rota: caso(-.7, .7), cade: caso(.6, 1.6), vista: 0 };
  if (q < .52) Object.assign(f, { tipo: 0, z: caso(.3, .5), r: caso(.9, 1.7), vy: caso(20, 34), a: caso(.45, .75) });
  else if (q < .76) Object.assign(f, { tipo: 0, z: caso(.8, 1), r: caso(1.9, 3.3), vy: caso(40, 62), a: caso(.75, .95) });
  else if (q < .93) Object.assign(f, { tipo: 1, z: caso(.85, 1.15), r: 5.5 + 8.5 * Math.random() ** 2, vy: caso(34, 54), a: caso(.8, 1), forma: i % 6 });
  else Object.assign(f, { tipo: 2, z: caso(1.7, 2.4), r: caso(9, 24), vy: caso(95, 145), a: caso(.16, .32) });
  return f;
}
function popola() {
  const lento = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const n = Math.round(stringi(L * A / 5200, 46, 230) * (lento ? .65 : 1) * [1, .65, .4, .25][livello]);
  while (fiocchi.length < n) fiocchi.push(fiocco(fiocchi.length));
  fiocchi.length = n;
}
function misura() {
  L = innerWidth; A = innerHeight; dpr = Math.min(devicePixelRatio || 1, [2, 1.5, 1, 1][livello]);
  tela.width = Math.round(L * dpr); tela.height = Math.round(A * dpr);
  for (const f of fiocchi) { f.x = caso(0, L); f.y = caso(0, A); }
  popola();
}

/* ---------- Neve posata ---------- */
const PASSO = 3, SOPRA = 26, SOTTO = 12;
const tetti = [];
function tetto(el, tipo) {
  const c = crea('canvas', 'neve-tetto', tipo === 'nav' ? nav : tipo === 'cubo' ? cubo : strato);
  c.setAttribute('aria-hidden', 'true');
  tetti.push({ el, tipo, c, g: c.getContext('2d'), w: 0, x: 0, y: 0, seme: caso(0, 200), sporco: true });
}
tetto(nav, 'nav'); pannelli.forEach(p => tetto(p, 'pannello')); if (cubo) tetto(cubo, 'cubo');

function modella(t, w) {
  t.w = w;
  const n = Math.ceil(w / PASSO) + 1, cubico = t.tipo === 'cubo', stretto = L <= 650;
  const raggio = cubico ? w * .29 : parseFloat(getComputedStyle(t.el).borderTopLeftRadius) || 20;
  const alto = cubico ? w * .07 : t.tipo === 'nav' ? (stretto ? 6 : 10) : (stretto ? 13 : 18);
  t.sotto = cubico ? Math.ceil(raggio * .6) : SOTTO + 6;
  t.base = new Float32Array(n); t.max = new Float32Array(n); t.h = new Float32Array(n); t.labbro = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = Math.min(i * PASSO, w), d = Math.min(x, w - x), k = Math.max(0, raggio - d);
    t.base[i] = raggio - Math.sqrt(Math.max(0, raggio * raggio - k * k));
    const orlo = stringi((d - raggio * (cubico ? .3 : .2)) / (raggio * (cubico ? .75 : 1.5)), 0, 1), s = x / 1000 * (cubico ? 3 : 1);
    const cumulo = cubico ? .85 + .15 * onda(t.seme + s * 9) : .56 + .32 * onda(t.seme + s * 5) + .15 * onda(t.seme + 70 + s * 17) + .05 * onda(t.seme + 140 + s * 60);
    t.max[i] = alto * stringi(cumulo, .16, 1) * orlo * orlo * (3 - 2 * orlo);
    t.labbro[i] = 1.4 + 1.6 * (1 + onda(t.seme + 30 + s * 24)) + 1.6 * Math.max(0, onda(t.seme + 90 + s * 55));
    t.h[i] = t.max[i] * (calmo.matches ? 1 : .5);
  }
  t.grani = Array.from({ length: Math.round(w / 9) }, () => [Math.random(), Math.random(), caso(.4, .9)]);
  const q = Math.min(devicePixelRatio || 1, 2);
  t.c.width = Math.round(w * q); t.c.height = Math.round((SOPRA + t.sotto) * q);
  t.c.style.width = w + 'px'; t.c.style.height = SOPRA + t.sotto + 'px';
  t.q = q; t.sporco = true;
}
// Chiamata anche a ogni cambio di misura (per esempio quando si apre "Il tuo percorso"), prima che la pagina venga ridisegnata.
function posa() {
  for (const t of tetti) {
    const r = t.el.getBoundingClientRect(), w = t.tipo === 'cubo' ? t.el.offsetWidth : r.width;
    if (w > 0 && Math.abs(w - t.w) > .5) modella(t, w);
    if (t.tipo === 'pannello') {
      t.x = r.left + scrollX; t.y = r.top + scrollY;
      t.c.style.transform = `translate(${t.x}px,${t.y - SOPRA}px)`;
    } else if (t.tipo === 'nav') {
      t.x = r.left; t.y = r.top;
      t.c.style.left = '-1px'; t.c.style.top = -SOPRA - 1 + 'px';
    } else t.c.style.top = -SOPRA + 'px';
  }
  testi = [...document.querySelectorAll('.nav,.hero > div:first-child,.section-head,.entry-copy,.future,.percorso,#progetto,.site-footer')].map(e => {
    const r = e.getBoundingClientRect(), fisso = e === nav, dy = fisso ? 0 : scrollY; return { fisso, x: r.left - 6, y: r.top + dy, X: r.right + 6, Y: r.bottom + dy };
  });
  // Il tasto resta fermo nell'angolo, anche a neve spenta: se serve, «Torna all'inizio» gli lascia il posto.
  radice.style.setProperty('--neve-tasto', piede && innerWidth > 650 ? Math.max(0, Math.round(piede.getBoundingClientRect().right - tasto.offsetLeft + 12)) + 'px' : '0px');
  scorri();
}
const bordo = t => t.tipo === 'nav' ? t.y : t.y - scrollY;
const visibile = t => { if (!t.w) return false; if (t.tipo === 'cubo') return scrollY < hero.offsetHeight + 160; const y = bordo(t); return y > -20 && y < A + 30; };

function contorno(g, t, spinta) {
  const y = i => t.base[i] - t.h[i] * spinta, n = t.h.length;
  g.moveTo(0, y(0));
  for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(i * PASSO, y(i), (i + .5) * PASSO, (y(i) + y(i + 1)) / 2);
  g.lineTo(t.w, y(n - 1));
}
function fondo(g, t) {
  for (let i = t.h.length - 1; i >= 0; i--) g.lineTo(Math.min(i * PASSO, t.w), t.base[i] + t.labbro[i] * stringi(t.h[i] / 4, 0, 1));
  g.closePath();
}
function dipingi(t) {
  const { g, q } = t, cubico = t.tipo === 'cubo';
  g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, t.w, SOPRA + t.sotto); g.translate(0, SOPRA);
  const s = g.createLinearGradient(0, cubico ? -14 : -9, 0, cubico ? t.sotto * .7 : 7);
  if (chiaro) { s.addColorStop(0, '#ffffff'); s.addColorStop(.5, '#edf4ff'); s.addColorStop(1, '#bcd3f7'); }
  else { s.addColorStop(0, '#ffffff'); s.addColorStop(.5, '#e6f0ff'); s.addColorStop(1, '#8fb2e8'); }
  g.save(); g.shadowColor = chiaro ? 'rgba(52,92,170,.5)' : 'rgba(2,9,30,.6)'; g.shadowBlur = 5 * q; g.shadowOffsetY = 2 * q;
  g.beginPath(); contorno(g, t, 1); fondo(g, t); g.fillStyle = s; g.fill(); g.restore();
  // Seconda piega più in basso: dà spessore al cumulo.
  g.save(); g.beginPath(); contorno(g, t, 1); fondo(g, t); g.clip();
  g.beginPath(); contorno(g, t, .42); fondo(g, t); g.fillStyle = chiaro ? 'rgba(110,152,226,.26)' : 'rgba(96,142,215,.28)'; g.fill();
  for (const [px, py, a] of t.grani) {
    const i = Math.floor(px * (t.h.length - 1)); if (t.h[i] < 2.5) continue;
    g.fillStyle = py > .5 ? `rgba(255,255,255,${a})` : `rgba(96,138,214,${a * .4})`; g.fillRect(px * t.w, t.base[i] - t.h[i] * py * .9, 1, 1);
  }
  g.restore();
  g.beginPath();
  for (let i = 1, su = false; i < t.h.length - 1; i++) { // il filo di luce segue solo dove c'è neve
    if (t.h[i] < .8) { su = false; continue; }
    const y = t.base[i] - t.h[i]; if (su) g.lineTo(i * PASSO, y); else g.moveTo(i * PASSO, y); su = true;
  }
  g.lineWidth = chiaro ? .8 : 1; g.strokeStyle = chiaro ? 'rgba(84,128,208,.45)' : 'rgba(255,255,255,.85)'; g.stroke();
  t.sporco = false;
}
function cresci(t, dt) {
  let mosso = false; const { h, max } = t, k = 1 - Math.exp(-dt / 24);
  for (let i = 1; i < h.length - 1; i++) {
    const liscio = (h[i - 1] + h[i + 1]) / 2 - h[i], d = (max[i] - h[i]) * k + stringi(liscio, -1, 1) * .22 * (Math.abs(liscio) > .7 ? 1 : 0);
    if (Math.abs(d) > .002) { h[i] = Math.max(0, h[i] + d); mosso = true; }
  }
  if (mosso) t.sporco = true;
}
function deposita(t, x, quanto) {
  const c = Math.round(x / PASSO);
  for (let i = Math.max(0, c - 3); i <= Math.min(t.h.length - 1, c + 3); i++) t.h[i] = Math.min(t.max[i] * 1.3, t.h[i] + quanto * Math.exp(-((i - c) ** 2) / 4));
  t.sporco = true;
}
function sbuffo(x, y, vx, vy, r) { if (polvere.length < 90) polvere.push({ x, y, vx, vy, r, vita: 1, dura: caso(.6, 1.2) }); }

/* ---------- Mouse: sposta i fiocchi e spazza la neve posata ---------- */
const topo = { x: 0, y: 0, vx: 0, vy: 0, t: 0 };
function muovi(e) {
  if (!giro || e.pointerType !== 'mouse') return;
  const ora = performance.now(), dt = (ora - topo.t) / 1000, dx = e.clientX - topo.x, dy = e.clientY - topo.y;
  if (dt > 0 && dt < .2) {
    topo.vx = stringi(dx / Math.max(dt, .008), -1500, 1500); topo.vy = stringi(dy / Math.max(dt, .008), -1500, 1500);
    const tratti = Math.min(30, Math.ceil(Math.hypot(dx, dy) / 9));
    if (!rotola) for (const t of tetti) if (t.tipo !== 'cubo' && visibile(t)) for (let k = 1; k <= tratti && !rotola; k++) {
      const x = topo.x + dx * k / tratti, y = topo.y + dy * k / tratti;
      if (Math.abs(dx) >= Math.abs(dy)) { if (Math.abs(dx) > 1 && Math.abs(y - bordo(t) + 5) < 15) avviaPalla(t, x, Math.sign(dx)); } else spazza(t, x, y);
    }
  } else topo.vx = topo.vy = 0;
  topo.x = e.clientX; topo.y = e.clientY; topo.t = ora;
}
const faiClic = () => { if (rotola) rotola.clic = true; }; // il clic arriva comunque alla pagina
function spazza(t, x, y) {
  const by = bordo(t); if (x < t.x || x > t.x + t.w || y < by - 18 || y > by + 7) return;
  const c = Math.round((x - t.x) / PASSO); let tolta = 0;
  for (let i = Math.max(0, c - 6); i <= Math.min(t.h.length - 1, c + 6); i++) { const via = t.h[i] * .55 * Math.exp(-((i - c) ** 2) / 12); t.h[i] -= via; tolta += via; }
  if (tolta < 1.5) return;
  t.sporco = true; grumo += tolta * PASSO;
  if (grumo > soglia) { lanciaPalla(x, by, grumo); grumo = 0; soglia = caso(90, 420); }
  for (let k = Math.min(3, 1 + tolta / 8); k > 0; k--) sbuffo(x + caso(-10, 10), by - caso(1, 9), topo.vx * caso(.04, .16) + caso(-26, 26), Math.min(0, topo.vy * .08) - caso(15, 75), caso(.9, 2.6));
}

/* ---------- In basso: manto di neve in 3D e pupazzo ----------
   Disegnati in WebGL calcolando luce, ombre e rilievo, poi copiati in canvas normali: il manto si calcola una volta sola,
   il pupazzo solo quando si muove. Senza WebGL la scena non compare e il resto della neve funziona lo stesso.
   Restano sempre fissi in basso nello schermo, anche scorrendo. Il piè di pagina le passa dietro come tutto il resto,
   con la scritta accanto al cartello; la pagina si allunga giusto dell'altezza della neve, così in fondo i collegamenti restano fuori. */
const RUMORE = `precision highp float;
float caso(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rumore(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(caso(i),caso(i+vec2(1,0)),f.x),mix(caso(i+vec2(0,1)),caso(i+vec2(1,1)),f.x),f.y);}
uniform vec2 misura;uniform float scala;uniform float chiaro;`;
const MANTO = RUMORE + `
uniform float fine;uniform vec3 omino;uniform vec3 palo;
const float PENDE=.42;
float quota(vec2 p){
  float lati=exp(-p.x/130.)+exp(-(misura.x-p.x)/110.);
  float h=5.+15.*rumore(vec2(p.x/170.+3.,p.y/46.+4.))+7.*rumore(vec2(p.x/58.,p.y/24.+9.))+2.*rumore(p/15.)+9.*lati;
  float d=length((p-omino.xy)*vec2(1.,1.5))/omino.z;
  float c=length((p-palo.xy)*vec2(1.,1.4))/palo.z;
  return h+omino.z*.16*exp(-pow(d-1.05,2.)*7.)+palo.z*.75*exp(-c*c*1.1);
}
void main(){
  vec2 s=gl_FragCoord.xy/scala;float z=-100.,passo=(fine+100.)/72.,prima=z;bool dentro=false;
  for(int i=0;i<73;i++){if(quota(vec2(s.x,z))>s.y-z*PENDE){dentro=true;break;}prima=z;z+=passo;}
  if(!dentro){gl_FragColor=vec4(0);return;}
  float a=prima,b=z;for(int i=0;i<6;i++){float m=(a+b)*.5;if(quota(vec2(s.x,m))>s.y-m*PENDE)b=m;else a=m;}
  z=b;vec2 p=vec2(s.x,z);float h=quota(p);
  vec3 n=normalize(vec3(quota(p-vec2(1.5,0))-quota(p+vec2(1.5,0)),3.,quota(p-vec2(0,1.5))-quota(p+vec2(0,1.5))));
  n=normalize(n+.16*(vec3(caso(floor(p*1.7)),0,caso(floor(p*1.7)+7.))-vec3(.5,0,.5)));
  vec3 l=normalize(vec3(-.62,.62,-.42));
  float ombra=1.;for(int i=1;i<12;i++){float t=float(i)*4.;vec3 q=vec3(p.x,h,p.y)+l*t;ombra=min(ombra,clamp((q.y-quota(q.xz))/(t*.22)+.75,0.,1.));}
  vec2 o=(p-omino.xy)/omino.z;o.x-=.75;ombra*=1.-.62*exp(-dot(o*vec2(.75,1.5),o*vec2(.75,1.5))*1.3);
  o=(p-palo.xy)/palo.z;o.x-=1.3;ombra*=1.-.5*exp(-dot(o*vec2(.45,1.3),o*vec2(.45,1.3)));
  float luce=clamp(dot(n,l)*.85+.22,0.,1.)*ombra;
  vec3 buio=mix(vec3(.27,.41,.72),vec3(.61,.74,.96),chiaro),pieno=mix(vec3(.93,.965,1.),vec3(1.),chiaro);
  vec3 c=mix(buio,pieno,smoothstep(.0,.82,luce));
  c+=vec3(.55,.30,.12)*(1.-chiaro)*.30*max(0.,dot(n,normalize(vec3(.8,.35,-.3))))*smoothstep(misura.x*.45,misura.x,s.x);
  c=mix(c,mix(vec3(.52,.68,.97),vec3(.78,.87,1.),chiaro),.42*max(z,0.)/70.);
  float g=caso(floor(s*1.6)+3.);c+=step(.9965,g)*luce*.5;
  float orlo=clamp((quota(p)-(s.y-z*PENDE))*1.+1.,0.,1.);
  gl_FragColor=vec4(clamp(c,0.,1.),1.)*orlo;
}`;
const PUPAZZO = RUMORE + `
uniform vec2 sguardo;uniform float ciglia;uniform float saluto;
mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float capsula(vec3 p,vec3 a,vec3 b,float r,float q){vec3 u=p-a,v=b-a;float h=clamp(dot(u,v)/dot(v,v),0.,1.);return length(u-v*h)-mix(r,q,h);}
float cilindro(vec3 p,float r,float h,float t){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h)+t;return min(max(d.x,d.y),0.)+length(max(d,0.))-t;}
float unisci(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec2 meno(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 scena(vec3 p){
  p.xz=gira(-sguardo.x*.22)*p.xz;
  float grumi=.007*sin(p.x*13.+1.)*sin(p.y*14.+1.)*sin(p.z*12.+2.)+.0025*sin(p.x*41.)*sin(p.y*37.)*sin(p.z*39.);
  float neve=unisci(length((p-vec3(0,.5,0))*vec3(1.,1.08,1.))-.66,length(p-vec3(0,1.3,0))-.47,.07);
  vec3 t=p-vec3(0,2.,0);t.xz=gira(-sguardo.x*.75)*t.xz;t.yz=gira(sguardo.y*.5)*t.yz;t.xy=gira(saluto*.09)*t.xy;
  neve=min(neve,length(t*vec3(1.,1.04,1.))-.365);
  vec2 r=vec2(neve+grumi,1.);
  // occhi, sorriso e bottoni di carbone
  vec3 e=vec3(abs(t.x)-.13,t.y-.1,t.z-.32);e.y/=max(.12,ciglia);float nero=(length(e)-.048)*max(.3,ciglia);
  for(int i=0;i<5;i++){float a=(float(i)-2.)*.36;vec3 b=vec3(sin(a)*.2,-.05-cos(a)*.11,.0);b.z=sqrt(.132-b.x*b.x-b.y*b.y);nero=min(nero,length(t-b)-.024);}
  for(int i=0;i<3;i++){float y=1.52-float(i)*.2;float dy=y-1.3;nero=min(nero,length(p-vec3(0,y,sqrt(.221-dy*dy)))-.042);}
  r=meno(r,vec2(nero,2.));
  r=meno(r,vec2(capsula(t,vec3(0,.02,.3),vec3(.03,-.01,.72),.068,.014)+.004*sin(t.z*70.),3.));
  // sciarpa
  vec3 s=p-vec3(0,1.645,0);s.y+=.05*s.z;float giro=atan(s.z,s.x);
  float sc=length(vec2(length(s.xz)-.315,s.y*.85))-.1;
  vec3 k=p;k.x-=.05*sin(p.y*6.);sc=min(sc,max(capsula(k,vec3(.2,1.6,.36),vec3(.3,1.12,.47),.085,.1),abs(dot(k-vec3(.25,1.36,.42),normalize(vec3(.35,.2,1.))))-.045));
  r=meno(r,vec2(sc*.85+.006*sin(giro*46.),4.));
  // cilindro storto, con un po' di neve sopra
  vec3 c=t-vec3(.03,.27,-.02);c.xy=gira(.16)*c.xy;
  r=meno(r,vec2(cilindro(c,.4,.026,.02),5.));
  r=meno(r,vec2(cilindro(c-vec3(0,.23,0),.235+.05*c.y,.23,.03),5.));
  r=meno(r,vec2(cilindro(c-vec3(0,.085,0),.258,.055,.01),6.));
  r=meno(r,vec2((length((c-vec3(-.02,.47,0))*vec3(1.,3.,1.))-.215)*.5+grumi,1.));
  // braccia di legno: la destra saluta
  float al=saluto;vec3 m=vec3(1.02,1.62+al*.42,.12);
  float br=capsula(p,vec3(.38,1.4,.05),m,.036,.024);
  br=min(br,capsula(p,m-vec3(.12,.05,0),m+vec3(.03,.2,.03),.02,.012));br=min(br,capsula(p,m-vec3(.1,.04,0),m+vec3(.17,-.02,.05),.02,.012));
  br=min(br,capsula(p,vec3(-.38,1.4,.05),vec3(-.98,1.12,.2),.036,.024));
  br=min(br,capsula(p,vec3(-.84,1.18,.16),vec3(-1.02,1.32,.22),.02,.012));br=min(br,capsula(p,vec3(-.86,1.18,.17),vec3(-1.06,.98,.28),.02,.012));
  return meno(r,vec2(br,7.));
}
void main(){
  vec2 s=(gl_FragCoord.xy/misura-vec2(.5,0.))*vec2(3.2*misura.x/misura.y,3.2);
  vec3 o=vec3(s.x,s.y+.06+.55,4.),v=normalize(vec3(0,-.14,-1.));
  float t=0.;vec2 q;bool preso=false;
  for(int i=0;i<76;i++){q=scena(o+v*t);if(q.x<.0025){preso=true;break;}t+=q.x*.85;if(t>6.5)break;}
  if(!preso){gl_FragColor=vec4(0);return;}
  vec3 p=o+v*t;vec2 e=vec2(.004,-.004);
  vec3 n=normalize(e.xyy*scena(p+e.xyy).x+e.yyx*scena(p+e.yyx).x+e.yxy*scena(p+e.yxy).x+e.xxx*scena(p+e.xxx).x);
  vec3 l=normalize(vec3(-.62,.68,.55));
  float ombra=1.,d=.04;for(int i=0;i<18;i++){float h=scena(p+n*.02+l*d).x;ombra=min(ombra,9.*h/d);d+=clamp(h,.03,.2);if(ombra<.02||d>2.4)break;}ombra=clamp(ombra,0.,1.);
  float occ=clamp(1.-1.6*((.08-scena(p+n*.08).x)+.6*(.2-scena(p+n*.2).x)),.25,1.);
  vec3 c=vec3(.95,.97,1.);float m=q.y,lucido=.0;
  if(m>1.5)c=vec3(.045,.05,.075);if(m>1.5&&m<2.5)lucido=.7;
  if(m>2.5)c=vec3(1.,.42,.09);
  if(m>3.5){float f=p.y>1.5?sin(atan(p.z,p.x)*9.):sin(p.y*42.);c=mix(vec3(1.,.50,.17),vec3(.98,.86,.72),smoothstep(-.15,.15,f-.45));}
  if(m>4.5){c=vec3(.075,.08,.15);lucido=.22;}
  if(m>5.5){c=vec3(.52,1.,.86);lucido=.1;}
  if(m>6.5)c=vec3(.30,.19,.12);
  float dif=clamp(dot(n,l)*.86+.14,0.,1.)*mix(.12,1.,ombra);
  vec3 sole=mix(vec3(.98,.97,.95),vec3(1.02,1.,.97),chiaro),cielo=mix(vec3(.23,.37,.70),vec3(.56,.68,.92),chiaro);
  vec3 u=c*(sole*dif*.86+cielo*(.62+.38*n.y)*occ);
  float orlo=pow(1.-max(0.,dot(n,-v)),3.);
  u+=c*orlo*max(0.,n.x+.2)*mix(vec3(1.,.55,.25)*.75,vec3(1.,.75,.5)*.2,chiaro)+orlo*max(0.,-n.x)*vec3(.35,.55,1.)*.22;
  if(m<1.5)u+=step(.985,caso(floor(p.xy*70.)))*dif*.12;
  u+=lucido*pow(max(0.,dot(reflect(v,n),l)),26.);
  gl_FragColor=vec4(pow(clamp(u,0.,1.),vec3(.92)),1.);
}`;

// Cartello: due assi inchiodate a un palo. La scritta è una texture dipinta sul legno.
const CARTELLO = RUMORE + `
uniform sampler2D scritta;
mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float scatola(vec3 p,vec3 b,float r){vec3 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.)-r;}
vec3 asse1(vec3 p){p-=vec3(0.,2.42,.17);p.xy=gira(-.035)*p.xy;return p;}
vec3 asse2(vec3 p){p-=vec3(.03,1.79,.17);p.xy=gira(.03)*p.xy;return p;}
vec3 ruota(vec3 p){p.xz=gira(-.2)*p.xz;p.xy=gira(.025)*p.xy;return p;}
float coltre(vec3 p,float largo,float alto){float x=p.x/largo;float g=alto*(.75+.35*sin(p.x*5.+1.)+.2*sin(p.x*11.));return (length(vec3(max(abs(p.x)-largo+.1,0.),p.y/max(g,.02)*.1,p.z*.62))-.1)*.55;}
vec2 meno(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 scena(vec3 p){
  p=ruota(p);
  float vena=.006*sin(p.y*9.+sin(p.y*3.)*2.);
  vec2 r=vec2(scatola(p-vec3(vena,1.2,0),vec3(.115,1.64,.1),.03),1.);
  vec3 a=asse1(p),b=asse2(p);
  float ta=.02*sin(a.y*17.)+.012*sin(a.y*41.),tb=.02*sin(b.y*15.+2.)+.012*sin(b.y*37.);
  r=meno(r,vec2(scatola(a-vec3(ta,0,0),vec3(1.32,.285,.065),.03),2.));
  r=meno(r,vec2(scatola(b-vec3(tb,0,0),vec3(1.27,.285,.065),.03),3.));
  float chiodo=min(length(vec3(abs(a.x)-1.2,a.y,a.z-.065)),length(vec3(abs(b.x)-1.15,b.y,b.z-.065)))-.035;
  r=meno(r,vec2(chiodo,4.));
  float neve=min(coltre(a-vec3(0,.3,0),1.3,.1),coltre(b-vec3(-.75,.295,.03),.34,.05));
  neve=min(neve,length((p-vec3(0,2.86,0))*vec3(1.,1.35,1.))-.17);
  return meno(r,vec2(neve+.004*sin(p.x*37.)*sin(p.z*31.),5.));
}
void main(){
  vec2 s=(gl_FragCoord.xy/misura-vec2(.5,0.))*vec2(3.2*misura.x/misura.y,3.2);
  vec3 o=vec3(s.x,s.y+.61,4.),v=normalize(vec3(0,-.14,-1.));
  float t=2.8;vec2 q;bool preso=false;
  for(int i=0;i<90;i++){q=scena(o+v*t);if(q.x<.0025){preso=true;break;}t+=q.x*.8;if(t>6.)break;}
  if(!preso){gl_FragColor=vec4(0);return;}
  vec3 p=o+v*t;vec2 e=vec2(.004,-.004);
  vec3 n=normalize(e.xyy*scena(p+e.xyy).x+e.yyx*scena(p+e.yyx).x+e.yxy*scena(p+e.yxy).x+e.xxx*scena(p+e.xxx).x);
  vec3 l=normalize(vec3(-.62,.68,.55));
  float ombra=1.,d=.04;for(int i=0;i<18;i++){float h=scena(p+n*.02+l*d).x;ombra=min(ombra,9.*h/d);d+=clamp(h,.03,.2);if(ombra<.02||d>2.4)break;}ombra=clamp(ombra,0.,1.);
  float occ=clamp(1.-1.6*((.08-scena(p+n*.08).x)+.6*(.2-scena(p+n*.2).x)),.3,1.);
  vec3 w=ruota(p),c=vec3(.95,.97,1.);float m=q.y;
  if(m<3.5){
    vec2 g=m<1.5?w.yx:(m<2.5?asse1(w).xy:asse2(w).xy+vec2(7.,3.));
    float onde=rumore(vec2(g.x*1.3,g.y*7.)),anelli=.5+.5*sin((g.y*26.+onde*9.)+g.x*.8),fibra=rumore(vec2(g.x*5.,g.y*70.));
    c=mix(vec3(.30,.16,.075),vec3(.56,.33,.16),anelli*.55+fibra*.45);
    if(m<1.5)c*=.78;
    if(m>1.5&&n.z>.5){
      vec2 u=(m<2.5?asse1(w).xy/vec2(1.32,.285):asse2(w).xy/vec2(1.27,.285))*.5+.5;
      u.y=u.y*.5+(m<2.5?.5:0.);
      float testo=texture2D(scritta,u).a,bordo=texture2D(scritta,u+vec2(-.006,.018)).a;
      c*=1.-.55*bordo*(1.-testo);
      c=mix(c,vec3(1.45,1.36,1.18)*(.9+.1*fibra),testo);
    }
  }else if(m<4.5)c=vec3(.16,.17,.21);
  float dif=clamp(dot(n,l)*.86+.14,0.,1.)*mix(.15,1.,ombra);
  vec3 sole=mix(vec3(.98,.97,.95),vec3(1.02,1.,.97),chiaro),cielo=mix(vec3(.23,.37,.70),vec3(.56,.68,.92),chiaro);
  if(m<4.5)cielo=mix(cielo,vec3(.62),.55);
  vec3 u=c*(sole*dif*.95+cielo*(.62+.38*n.y)*occ);
  u+=c*pow(1.-max(0.,dot(n,-v)),3.)*max(0.,n.x+.2)*vec3(1.,.55,.25)*mix(.6,.2,chiaro);
  gl_FragColor=vec4(pow(clamp(u,0.,1.),vec3(.92)),1.);
}`;
function dipingiScritta() {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1024; c.height = 512;
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.font = "900 200px ui-rounded,'Arial Rounded MT Bold','Trebuchet MS',system-ui,sans-serif";
  ['BUONE', 'FESTE'].forEach((parola, i) => { // ogni parola riempie la sua asse, qualunque carattere ci sia nel computer
    const m = g.measureText(parola), alta = m.actualBoundingBoxAscent;
    g.setTransform(690 / m.width, 0, 0, 158 / alta, 512, i * 256 + 128 + 79); g.fillText(parola, 0, 0);
  });
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  for (const lato of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, lato, gl.CLAMP_TO_EDGE);
}

const vetrina = crea('div', 'neve-scena', document.body);
vetrina.setAttribute('aria-hidden', 'true');
const [manto, cartello, omino, davanti] = ['', 'neve-cartello', 'neve-omino', ''].map(c => crea('canvas', c, vetrina));
const forno = document.createElement('canvas');
let gl = null, disegni = null, scenaPronta = false, scenaL = 0, omoT = 0, omoL = 0, omoA = 0, vivo = false, copre = false;
const testa = { x: 0, y: 0, mx: 0, my: 0, saluto: 0, ciglia: 1, cambio: 0, batte: 3, saluta: 1.2, fino: 3.4, firma: '', colpo: 0 };

function programma(sorgente) {
  const p = gl.createProgram();
  for (const [tipo, testo] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, sorgente]]) {
    const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p;
}
function cuoci(p, dove, w, h, q, valori) {
  const W = Math.round(w * q), H = Math.round(h * q);
  if (forno.width !== W || forno.height !== H) { forno.width = W; forno.height = H; }
  gl.viewport(0, 0, W, H); gl.useProgram(p); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const u = (nome, ...v) => gl[`uniform${v.length}f`](gl.getUniformLocation(p, nome), ...v);
  u('chiaro', chiaro ? 1 : 0); for (const nome in valori) u(nome, ...valori[nome](W, H, q));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const g = dove.getContext('2d'); g.clearRect(0, 0, dove.width, dove.height); g.drawImage(forno, 0, 0, dove.width, dove.height);
}
function pupazzo() {
  const q = Math.min(devicePixelRatio || 1, 2);
  cuoci(disegni.omino, omino, omoL, omoA, q * 2, { misura: (W, H) => [W, H], sguardo: () => [testa.x, testa.y], ciglia: () => [testa.ciglia], saluto: () => [testa.saluto] });
}
function allestisci() {
  if (!gl) return;
  const stretto = L <= 900, q = Math.min(devicePixelRatio || 1, 2), w = document.documentElement.clientWidth, h = 104, qm = Math.min(q, 4096 / w);
  omoA = stretto ? 96 : 134; omoL = Math.round(omoA * .86); scenaL = w;
  const x = stretto ? 54 : stringi((w - 1190) / 4 + 42, 62, 120), fondoOmo = 25, z = 30, unita = omoA / 3.2 * (stretto ? .78 : .68), cartL = Math.round(unita * 3.1), cartA = Math.round(unita * 3.2), cartX = Math.round(x + omoA * .36 + unita * 1.4);
  for (const c of [manto, davanti]) { c.width = Math.round(w * qm); c.height = Math.round(h * qm); c.style.width = w + 'px'; c.style.height = h + 'px'; }
  omino.width = Math.round(omoL * q); omino.height = Math.round(omoA * q);
  omino.style.cssText = `width:${omoL}px;height:${omoA}px;left:${x - omoL / 2}px;bottom:${fondoOmo}px`;
  cartello.width = Math.round(cartL * q); cartello.height = Math.round(cartA * q);
  cartello.style.cssText = `width:${cartL}px;height:${cartA}px;left:${cartX - cartL / 2}px;bottom:${fondoOmo - 9}px`;
  const comuni = fine => ({ misura: () => [w, h], scala: () => [qm], fine: () => [fine], omino: () => [x, z, omoA * .24], palo: () => [cartX, z, unita * .3] });
  cuoci(disegni.manto, manto, w, h, qm, comuni(70)); cuoci(disegni.manto, davanti, w, h, qm, comuni(z - 6));
  cuoci(disegni.cartello, cartello, cartL, cartA, q * 2, { misura: (W, H) => [W, H] }); pupazzo(); leggiProfilo(w, h);
  if (piede?.querySelector('.footer-info')) { // sugli schermi larghi la scritta del piè di pagina parte a destra del cartello
const info = piede.querySelector('.footer-info'), rientro = v => radice.style.setProperty('--neve-piede', v + 'px');
    const lato = piede.getBoundingClientRect().left, entra = da => {
      rientro(0); const alta = info.offsetHeight; rientro(Math.max(0, Math.round(da - lato)));
      const righe = [...info.querySelectorAll('a')].map(a => a.getBoundingClientRect().top);
      return info.offsetHeight <= alta && Math.max(...righe) - Math.min(...righe) < 5;
    };
    radice.style.removeProperty('--neve-riga');
    copre = w <= 650 || !entra(cartX + unita * 1.5); // se non c'è posto il cartello sparisce in fondo alla pagina
    if (w <= 650) rientro(0);
    else if (copre && !entra(x + omoL * .44)) radice.style.setProperty('--neve-riga', '2.9'); // va a capo accanto al pupazzo, con le righe ben staccate
  }
  if (piede) {
    radice.style.setProperty('--neve-fondo', '0px'); let manca = 0;
    for (const a of piede.querySelectorAll('a')) { // quanto manca perché ogni collegamento stia sopra la neve
      const b = a.getBoundingClientRect(), neve = Math.max(0, ...profilo.slice(Math.max(0, Math.floor(b.left / 6)), Math.ceil(b.right / 6) + 1)) - 10;
      manca = Math.max(manca, neve + 10 - (radice.scrollHeight - scrollY - b.bottom));
    }
    radice.style.setProperty('--neve-fondo', Math.ceil(manca) + 'px');
  }
  velaCartello();
}
// Se la scheda grafica è lenta il pupazzo resta fermo.
function provaScheda() {
  if (!gl) return;
  let costo = 99; // conta il disegno più veloce
  for (let i = 0; i < 5; i++) { const t0 = performance.now(); pupazzo(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); costo = Math.min(costo, performance.now() - t0); if (costo < 14 || i && costo > 60) break; }
  vivo = costo < 14;
}
function preparaScena() {
  if (gl || scenaPronta) return;
  try {
    gl = forno.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return;
    disegni = { manto: programma(MANTO), omino: programma(PUPAZZO), cartello: programma(CARTELLO) }; dipingiScritta();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    allestisci();
    scenaPronta = true; setTimeout(provaScheda, 600);
  } catch (e) { gl = null; vetrina.remove(); }
}
forno.addEventListener('webglcontextlost', () => { gl = null; });
function velaCartello() {
  if (gl && piede) radice.style.setProperty('--neve-cartello', copre ? stringi((radice.scrollHeight - innerHeight - scrollY - 60) / 80, 0, 1).toFixed(2) : 1);
}
// Il pupazzo segue il mouse, saluta quando ci si avvicina e, se nessuno si muove, si guarda intorno.
function anima(dt) {
  if (!gl || !vivo || !scenaPronta || (omoT += dt) < .032) return;
  dt = omoT; omoT = 0;
  const r = omino.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .36, dx = topo.x - cx, dy = topo.y - cy, fermo = performance.now() - topo.t > 3500;
  if (!fermo) { testa.mx = stringi(dx / 420, -1, 1); testa.my = stringi(dy / 420, -.75, .35); if (Math.hypot(dx, dy) < 130) testa.fino = Math.max(testa.fino, tempo + .9); }
  else if (tempo > testa.cambio) { testa.cambio = tempo + caso(2.5, 6); testa.mx = caso(-.25, 1); testa.my = caso(-.5, .15); if (Math.random() < .2) testa.fino = tempo + 1.8; }
  const k = 1 - Math.exp(-dt * 5); testa.x += (testa.mx - testa.x) * k; testa.y += (testa.my - testa.y) * k;
  const su = tempo > testa.saluta && tempo < testa.fino ? .75 + .35 * Math.sin(tempo * 11) : 0; testa.saluto += (su - testa.saluto) * (1 - Math.exp(-dt * 12));
  if (tempo > testa.batte + .14) testa.batte = tempo + caso(2, 5.5); testa.ciglia = tempo > testa.batte || tempo < testa.colpo ? .1 : 1;
  if (tempo < testa.colpo) testa.x += Math.sin(tempo * 38) * .07; // si scrolla la neve di dosso
  const firma = [testa.x, testa.y, testa.saluto, testa.ciglia].map(v => v.toFixed(2)).join();
  if (firma !== testa.firma) { testa.firma = firma; pupazzo(); }
}

/* ---------- Palle di neve ----------
   Muovendo il mouse lungo un bordo innevato nasce una palla che gli rotola insieme, raccoglie la neve e cresce.
   Cade quando il mouse si ferma, torna indietro o fa clic, e anche se si allontana dal bordo o arriva in fondo; poi si pianta nel manto e piano affonda. */
let palle = [], grumo = 0, soglia = 130, profilo = null, rotola = null;
function lanciaPalla(x, y, area) {
  if (palle.length > 26) return;
  const r = stringi(Math.sqrt(area / Math.PI) * caso(.95, 1.2), 4.5, 14);
  palle.push({ x, y: y - r * .6, r, vx: stringi(topo.vx * caso(.12, .3), -300, 300) + caso(-30, 30), vy: caso(-90, -20), giro: caso(0, TAU), rota: 0, salti: r < 9 ? 1 : 0, posata: 0, resta: caso(5, 9), fondo: caso(7, 24) });
}
const GRANDE = 44, FERMO = 170;
function avviaPalla(t, x, dir) {
  const i = Math.round((x - t.x) / PASSO);
  if (i < 3 || i > t.h.length - 4 || t.h[i] < 2) return;
  rotola = { t, x, y: 0, r: 4, area: 0, dir, estremo: topo.x, clic: false, mosso: performance.now(), da: topo.x, giro: caso(0, TAU), max: t.tipo === 'nav' ? 15 : GRANDE };
}
function rotolaPalla(dt) {
  const p = rotola, t = p.t, by = bordo(t), prima = p.x;
  if (Math.abs(topo.x - p.da) > .5) { p.da = topo.x; p.mosso = performance.now(); }
  p.estremo = p.dir > 0 ? Math.max(p.estremo, topo.x) : Math.min(p.estremo, topo.x);
  p.x += (topo.x - p.x) * (1 - Math.exp(-dt * 22));
  // Raccoglie tutta la neve che trova sotto di sé.
  const a = Math.round((Math.min(prima, p.x) - t.x) / PASSO), b = Math.round((Math.max(prima, p.x) - t.x) / PASSO); let presa = 0;
  for (let i = Math.max(0, a - 1); i <= Math.min(t.h.length - 1, b + 1); i++) { const via = t.h[i] * .9; t.h[i] -= via; presa += via * PASSO; }
  p.area += Math.abs(p.x - prima) * 1.3; // cresce un poco anche dove la neve è già stata raccolta
  if (presa > .5) { p.area += presa; t.sporco = true; if (Math.random() < .5) sbuffo(p.x + p.dir * p.r * .5, by - 2, p.dir * caso(10, 60), caso(-55, -10), caso(.7, 1.7)); }
  const cresce = Math.min(p.max, 4 + Math.sqrt(p.area / Math.PI) * .66); p.r += (cresce - p.r) * (1 - Math.exp(-dt * 14));
  p.giro += (p.x - prima) / p.r;
  const lx = stringi(p.x - t.x, 0, t.w); p.y = by + t.base[Math.min(t.base.length - 1, Math.round(lx / PASSO))] - p.r + 1.5;
  const fermo = performance.now() - p.mosso > FERMO, indietro = (p.estremo - topo.x) * p.dir > 10, lontano = topo.y < by - 34 - p.r * 1.6 || topo.y > by + 34, fine = p.x < t.x + 10 || p.x > t.x + t.w - 10;
  if (!(fermo || indietro || p.clic || lontano || fine)) return;
  rotola = null; if (p.r < 4.6 && p.area < 8) return;
  palle.push({ x: p.x, y: p.y, r: p.r, giro: p.giro, vx: fine ? p.dir * caso(90, 150) : p.dir * caso(5, 40), vy: fine ? -20 : -60, salti: p.r < 9 ? 1 : 0, posata: 0, resta: caso(6, 10), fondo: caso(9, 22) + p.r * .25 });
  if (palle.length > 26) palle.shift();
}
// Altezza del manto lungo lo schermo, letta dal disegno già pronto.
function leggiProfilo(w, h) {
  const n = Math.ceil(w / 6), c = document.createElement('canvas'); c.width = n; c.height = h;
  const g = c.getContext('2d'); g.drawImage(manto, 0, 0, n, h); const d = g.getImageData(0, 0, n, h).data;
  profilo = Array.from({ length: n }, (_, x) => { let y = 0; while (y < h && d[(y * n + x) * 4 + 3] < 128) y++; return h - y; });
}
const suolo = x => A + 10 - profilo[stringi(Math.floor(x / 6), 0, profilo.length - 1)];
function colpisciPupazzo(p) {
  if (!scenaPronta || p.vy < 0) return false;
  const r = omino.getBoundingClientRect(), cx = r.left + r.width / 2;
  return p.y > r.top + r.height * .06 && p.y < r.bottom - r.height * .3 && Math.abs(p.x - cx) < r.width * .16 + p.r * .5;
}
function schizzo(p, quanti) { for (let k = 0; k < quanti; k++) sbuffo(p.x + caso(-p.r, p.r), p.y + p.r * .4, caso(-95, 95) + p.vx * .2, caso(-150, -30), caso(.9, 2.4)); }
function muoviPalle(dt, scatto) {
  if (rotola) rotolaPalla(dt);
  if (grumo > 45 && performance.now() - topo.t > 110) { lanciaPalla(topo.x, topo.y, grumo); grumo = 0; }
  palle = palle.filter(p => {
    if (p.posata) return (p.posata += dt) < p.resta + 2.5;
    p.vy += 1050 * dt; p.vx *= 1 - dt * .35; p.x += p.vx * dt; p.y += p.vy * dt - scatto; p.giro += p.vx / p.r * dt * .8 + dt * (p.vx < 0 ? -1.5 : 1.5);
    if (Math.random() < dt * 14) sbuffo(p.x, p.y - p.r, caso(-12, 12), p.vy * .25, caso(.6, 1.3));
    if (colpisciPupazzo(p)) { schizzo(p, 16); testa.colpo = tempo + .7; testa.fino = Math.max(testa.fino, tempo + 1.9); testa.saluta = tempo + .8; return false; }
    if (profilo) {
      const terra = suolo(p.x) + p.fondo;
      if (p.y + p.r * .45 > terra && p.vy > 0) {
        p.y = terra - p.r * .45;
        if (p.salti-- > 0 && p.vy > 380) { schizzo(p, 5); p.vy *= -.24; p.vx *= .5; }
        else { schizzo(p, 6 + p.r * .8); p.posata = .001; p.quota = terra - A; }
      }
    }
    return p.x > -60 && p.x < L + 60 && p.y < A + 60;
  });
}
function disegnaPalle() {
  for (const p of rotola ? [...palle, rotola] : palle) {
    const r = p.r * dpr; let y = p.y;
    aria.globalAlpha = 1; aria.setTransform(1, 0, 0, 1, 0, 0);
    if (p.posata) {
      const linea = A + p.quota; y = linea - p.r * .45 + Math.max(0, p.posata - p.resta) / 2.5 * p.r * 1.7; // affonda piano
      const o = Math.max(0, 1 - Math.max(0, p.posata - p.resta) / 2.2);
      aria.globalAlpha = .5 * o; aria.drawImage(figure.ombra, (p.x - p.r * .7) * dpr, (linea - p.r * .5) * dpr, r * 3.1, r * 1.1);
      aria.save(); aria.globalAlpha = 1; aria.beginPath(); aria.ellipse(p.x * dpr, linea * dpr, r * 1.3, r * .34, 0, 0, Math.PI); aria.lineTo((p.x - p.r * 1.3) * dpr, 0); aria.lineTo((p.x + p.r * 1.3) * dpr, 0); aria.closePath(); aria.clip();
    }
    aria.setTransform(Math.cos(p.giro) * r, Math.sin(p.giro) * r, -Math.sin(p.giro) * r, Math.cos(p.giro) * r, p.x * dpr, y * dpr); aria.drawImage(figure.palla, -1.1, -1.1, 2.2, 2.2);
    aria.setTransform(r, 0, 0, r, p.x * dpr, y * dpr); aria.drawImage(figure.volume, -1.1, -1.1, 2.2, 2.2);
    if (p.posata) aria.restore();
  }
}

/* ---------- Animazione ---------- */
let somma = 0, conta = 0, tettiT = 0, luceT = 0;
function qualita(dt) {
  if (tempo < 2.5) return;
  somma += dt; if (++conta < 90) return;
  const media = somma / conta; somma = conta = 0;
  if (media > .024 && livello < 3) { livello++; misura(); }
  else if (media > .045) { ferma(); aria.clearRect(0, 0, tela.width, tela.height); } // computer troppo lento: resta solo la neve posata
}
function quadro(ora) {
  giro = requestAnimationFrame(quadro);
  const passato = (ora - prima) / 1000; if (passato < .01) return; // al massimo circa 60 al secondo
  prima = ora; const dt = Math.min(passato, .05); tempo += dt;
  if (passato < .25) qualita(passato);

  const scatto = scrollY - rottaY; rottaY = scrollY;
  const raffica = Math.max(0, onda(tempo * .16 + 11)) ** 1.5 * Math.sign(onda(tempo * .03 + 50)) * 150, brezza = onda(tempo * .07) * 24 + 7;
  const folti = scrollY > hero.offsetHeight * .75 ? .55 : 1, posabili = tetti.filter(t => t.tipo !== 'cubo' && visibile(t));
  const calo = Math.exp(-dt * 2.4), scia = performance.now() - topo.t < 90 ? Math.min(1, dt * 9) : 0;

  aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height);
  for (const f of fiocchi) {
    if (scia) { const dx = f.x - topo.x, dy = f.y - topo.y, d2 = dx * dx + dy * dy; if (d2 < 19600) { const k = (1 - d2 / 19600) * scia * f.z; f.ex += topo.vx * .3 * k; f.ey += topo.vy * .3 * k; } }
    f.ex *= calo; f.ey *= calo;
    const vento = (brezza + raffica * (.7 + .5 * onda(f.y * .004 + tempo * .3))) * f.z, yPrima = f.y;
    f.x += (vento + Math.sin(tempo * f.ritmo + f.fase) * 15 * f.z + f.ex) * dt;
    const cade = (f.vy + Math.cos(tempo * f.ritmo * 1.7 + f.fase) * 7 + f.ey) * dt;
    f.y += cade - scatto * f.z;
    if (f.z > .75 && f.z < 1.2 && cade > 0 && f.vista > .1) for (const t of posabili) {
      const lx = f.x - t.x; if (lx < 4 || lx > t.w - 4) continue;
      const i = Math.round(lx / PASSO), quota = bordo(t) + t.base[i] - t.h[i], y0 = yPrima - scatto * f.z;
      if (y0 < quota && f.y >= quota && Math.random() < (t.tipo === 'nav' ? .16 : .5)) {
        deposita(t, lx, f.tipo ? 1.5 : .8); if (f.tipo) for (let k = 0; k < 3; k++) sbuffo(f.x, quota - 1, caso(-22, 22), caso(-26, -8), caso(.6, 1.1));
        f.y = -20 - caso(0, 60); f.x = caso(0, L); f.vista = 0; break;
      }
    }
    const m = 40; if (f.x < -m) f.x += L + 2 * m; else if (f.x > L + m) f.x -= L + 2 * m;
    if (f.y > A + m) { f.y = (f.y + m) % (A + 2 * m) - m; if (Math.abs(scatto) < 2) f.x = caso(-m, L + m); } else if (f.y < -100) f.y = A + m - (-f.y % (A + 2 * m)) + 60;

    let meta = f.i / fiocchi.length < folti ? 1 : 0;
    if (meta) for (const r of testi) { const y = r.fisso ? f.y : f.y + scrollY; if (f.x > r.x && f.x < r.X && y > r.y && y < r.Y) { meta = f.tipo ? .24 : .38; break; } }
    f.vista += (meta - f.vista) * Math.min(1, dt * 4);
    if (f.vista < .02) continue;
    aria.globalAlpha = f.a * f.vista;
    if (f.tipo === 1) {
      f.giro += (f.rota + raffica * .006) * dt;
      const c = Math.cos(f.giro), s = Math.sin(f.giro), k = .35 + .65 * Math.abs(Math.cos(tempo * f.cade + f.fase)), r = f.r * dpr;
      aria.setTransform(c * k * r, s * k * r, -s * r, c * r, f.x * dpr, f.y * dpr); aria.drawImage(figure.cristalli[f.forma], -1, -1, 2, 2);
    } else {
      // Con le raffiche i fiocchi si allungano un poco nella direzione del vento.
      const r = f.r * dpr * (f.tipo ? 1 : 1.35), va = Math.atan2(f.vy, vento + f.ex), su = 1 + Math.min(.9, Math.hypot(vento + f.ex, f.ey) / 260), c = Math.cos(va), s = Math.sin(va);
      aria.setTransform(c * r * su, s * r * su, -s * r, c * r, f.x * dpr, f.y * dpr); aria.drawImage(f.tipo ? figure.vicino : figure.punto, -1, -1, 2, 2);
    }
  }
  muoviPalle(dt, scatto); disegnaPalle();
  polvere = polvere.filter(p => (p.vita -= dt / p.dura) > 0);
  for (const p of polvere) {
    p.vy += 210 * dt; p.vx += (raffica * .5 - p.vx) * dt * 1.6; p.vy *= 1 - dt * 1.4; p.x += p.vx * dt; p.y += p.vy * dt - scatto;
    aria.globalAlpha = Math.min(1, p.vita * 1.6) * .9; const r = p.r * 1.4 * dpr; aria.setTransform(r, 0, 0, r, p.x * dpr, p.y * dpr); aria.drawImage(figure.punto, -1, -1, 2, 2);
  }
  // Scintille sulla neve posata.
  if (tempo > luceT && posabili.length) {
    luceT = tempo + caso(.25, .9); const t = posabili[Math.floor(Math.random() * posabili.length)], i = Math.floor(caso(4, t.h.length - 4));
    if (t.h[i] > 4) luci.push({ t, i, vita: 0, r: caso(4, 7) });
  }
  luci = luci.filter(l => (l.vita += dt * 1.5) < 1);
  for (const l of luci) {
    const r = l.r * Math.sin(l.vita * Math.PI) * dpr; if (r <= 0) continue; aria.globalAlpha = Math.sin(l.vita * Math.PI);
    aria.setTransform(r, 0, 0, r, (l.t.x + l.i * PASSO) * dpr, (bordo(l.t) + l.t.base[l.i] - l.t.h[l.i] * .75) * dpr); aria.drawImage(figure.luce, -1, -1, 2, 2);
  }
  anima(dt);
  tettiT += dt;
  if (tettiT > .1) { for (const t of tetti) if (visibile(t)) { cresci(t, tettiT); if (t.sporco) dipingi(t); } tettiT = 0; if (!stagione()) togli(); }
}

/* ---------- Accensione, tasto e cambi della pagina ---------- */
function ferma() { cancelAnimationFrame(giro); giro = 0; }
function avvia() {
  ferma(); posa(); L = innerWidth;
  if (!scenaPronta) preparaScena(); // subito: neve e pupazzo sono già al loro posto quando la pagina compare
  if (calmo.matches) { aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); for (const t of tetti) if (t.w) { t.h.set(t.max); dipingi(t); } return; }
  for (const t of tetti) if (t.w) dipingi(t);
  misura(); prima = performance.now(); rottaY = scrollY; tempo = somma = conta = 0; luceT = 0; giro = requestAnimationFrame(quadro);
}
function scrivi() {
  radice.classList.toggle('neve-spenta', !accesa); tasto.title = accesa ? 'Spegni la neve' : 'Accendi la neve'; tasto.setAttribute('aria-label', tasto.title);
}
let attesa = 0;
function togli() { ferma(); osserva.disconnect(); tema.disconnect(); removeEventListener('pointermove', muovi); removeEventListener('pointerdown', faiClic); removeEventListener('scroll', scorri); for (const e of [vetrina, tela, strato, tasto, stile, ...tetti.map(t => t.c)]) e.remove(); radice.style.removeProperty('--neve-tasto'); tetti.length = 0; }
tasto.onclick = () => {
  accesa = !accesa; try { localStorage.setItem(CHIAVE, accesa ? 'si' : 'no'); } catch (e) {}
  clearTimeout(attesa); scrivi(); if (accesa) avvia(); else attesa = setTimeout(ferma, 650);
};
function scorri() {
  velaCartello();
  // L'ombra della barra in alto ingrigirebbe la neve: i cumuli le stanno sopra finché non ci scorrono sotto.
  const sotto = nav.getBoundingClientRect().bottom + 16;
  for (const t of tetti) if (t.tipo === 'pannello') t.c.classList.toggle('sopra', t.y - scrollY > sotto);
}
const osserva = new ResizeObserver(() => { posa(); if (!giro && accesa) for (const t of tetti) if (t.w && t.sporco) dipingi(t); });
const tema = new MutationObserver(() => { const era = chiaro; prepara(); if (era !== chiaro) allestisci(); if (era !== chiaro) for (const t of tetti) if (t.w) dipingi(t); });
try { accesa = localStorage.getItem(CHIAVE) !== 'no'; } catch (e) {}
prepara(); scrivi();
[nav, document.body, ...pannelli].forEach(e => osserva.observe(e));
tema.observe(radice, { attributes: true, attributeFilter: ['data-theme'] });
addEventListener('pointermove', muovi, { passive: true });
addEventListener('pointerdown', faiClic, { passive: true });
addEventListener('scroll', scorri, { passive: true });
addEventListener('resize', () => { if (giro && (innerWidth !== L || Math.abs(innerHeight - A) > 120)) misura(); posa(); if (scenaPronta && document.documentElement.clientWidth !== scenaL) { L = innerWidth; allestisci(); } });
calmo.addEventListener('change', () => { if (accesa) avvia(); });
if (accesa) avvia(); else posa();
})();
