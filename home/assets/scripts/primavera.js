/* Primavera, solo in home. Compare da sola ogni anno dal 20 marzo al 20 aprile, estremi compresi, tranne che dalla Domenica delle Palme a Pasquetta: in quei giorni c'è pasqua.js.
   Petali di ciliegio in aria, posati sui pannelli e sul logo; in basso un prato fiorito e un coniglietto che segue il mouse, fissi nello schermo.
   Il mouse alza i petali posati e attira farfalle che lo seguono: più ci si muove, più ne arrivano; quando ci si ferma si posano sui fiori.
   Con un clic si alza uno sbuffo di petali.
   Con le animazioni ridotte resta tutto fermo. I canvas non ricevono clic e nessun elemento della home si sposta.
   Anteprima fuori stagione, solo in locale: ?festa=primavera. Questo file va caricato dopo pasqua.js e prima di carnevale.js, programmatore.js, halloween.js e neve.js. */
(() => {
const festa = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && new URLSearchParams(location.search).get('festa'), prova = festa === 'primavera';
if (festa && !prova) return;
if (prova) { // finché si caricano gli script la data è un giorno di primavera: così gli altri effetti restano spenti
  const vera = Date.now, finta = new Date(new Date().getFullYear(), 3, 5, 12).getTime();
  Date.now = () => finta; addEventListener('DOMContentLoaded', () => { Date.now = vera; }, { once: true });
}
function pasqua(anno) { // calendario gregoriano
  const a = anno % 19, b = Math.floor(anno / 100), c = anno % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return Date.UTC(anno, Math.floor(n / 31) - 1, n % 31 + 1);
}
const stagione = () => { if (prova) return true; const d = new Date(Date.now()), mese = d.getMonth(), giorno = d.getDate(), dopo = Math.round((Date.UTC(d.getFullYear(), mese, giorno) - pasqua(d.getFullYear())) / 864e5); return (mese === 2 && giorno >= 20 || mese === 3 && giorno <= 20) && (dopo < -7 || dopo > 1); };
if (!stagione()) return;

const CHIAVE = 'domecose-home-primavera', TAU = Math.PI * 2;
const radice = document.documentElement, calmo = matchMedia('(prefers-reduced-motion: reduce)');
const nav = document.querySelector('.nav'), hero = document.querySelector('#home'), cubo = document.querySelector('.prism-tilt');
const pannelli = [...document.querySelectorAll('main > .glass')], piede = document.querySelector('.site-footer');
if (!nav || !hero) return;

const caso = (a, b) => a + Math.random() * (b - a), stringi = (v, a, b) => v < a ? a : v > b ? b : v, scegli = v => v[Math.floor(Math.random() * v.length)];
const crea = (tag, classe, dove) => { const e = document.createElement(tag); e.className = classe; dove.append(e); return e; };
const semi = Float32Array.from({ length: 256 }, () => caso(-1, 1)); // rumore morbido fra -1 e 1, per vento e mucchi
const onda = x => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return semi[i & 255] * (1 - s) + semi[(i + 1) & 255] * s; };

const stile = document.createElement('style');
stile.textContent = `
.fior-aria,.fior-tetto{pointer-events:none;transition:opacity .6s ease}
.fior-aria{position:fixed;inset:0;width:100%;height:100%;z-index:25}
.fior-tetti{position:absolute;top:0;left:0;width:100%;height:0;pointer-events:none}
.fior-tetto{position:absolute;left:0;top:0;max-width:none;z-index:10}
.fior-tetto.sopra{z-index:21}
.prism-tilt>.fior-tetto{transform:translateZ(1px)}
.fior-scena{position:fixed;left:0;right:0;bottom:-10px;height:0;z-index:22;pointer-events:none}
.fior-scena>*{position:absolute;left:0;bottom:0;max-width:none;transition:opacity .6s ease}
:root[data-theme=dark] .iconbtn.fior-tasto{background:linear-gradient(180deg,#ffffff2e,#ffffff0d 45%,#ffffff05),#1b376e;color:#eaf3ff}
html:not(.fior-spenti) .site-footer{border-bottom:var(--fior-fondo,0) solid transparent}
.site-footer{padding-right:var(--fior-tasto,0)}
.footer-top{flex-shrink:0}
html:not(.fior-spenti) .footer-info{padding-left:var(--fior-piede,0);line-height:var(--fior-riga,inherit)}
.fior-spenti :is(.fior-aria,.fior-tetto,.fior-scena>*){opacity:0!important}
.iconbtn.fior-tasto{position:fixed;right:18px;bottom:18px;z-index:30}
.fior-spenti .fior-tasto svg{opacity:.45}
@media print{.fior-scena,.fior-aria,.fior-tetti,.fior-tetto,.fior-tasto{display:none!important}}`;
document.head.append(stile);

const tela = crea('canvas', 'fior-aria', document.body), aria = tela.getContext('2d');
const strato = crea('div', 'fior-tetti', document.body);
tela.setAttribute('aria-hidden', 'true'); strato.setAttribute('aria-hidden', 'true');
const tasto = crea('button', 'iconbtn fior-tasto', document.body);
tasto.type = 'button';
tasto.innerHTML = '<svg class="dc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 9.700C9.300 8.200 8.700 4.300 10.900 2.500L12 3.700 13.100 2.500C15.300 4.300 14.700 8.200 12 9.700Z" transform="rotate(0 12 12)"/><path d="M12 9.700C9.300 8.200 8.700 4.300 10.900 2.500L12 3.700 13.100 2.500C15.300 4.300 14.700 8.200 12 9.700Z" transform="rotate(72 12 12)"/><path d="M12 9.700C9.300 8.200 8.700 4.300 10.900 2.500L12 3.700 13.100 2.500C15.300 4.300 14.700 8.200 12 9.700Z" transform="rotate(144 12 12)"/><path d="M12 9.700C9.300 8.200 8.700 4.300 10.900 2.500L12 3.700 13.100 2.500C15.300 4.300 14.700 8.200 12 9.700Z" transform="rotate(216 12 12)"/><path d="M12 9.700C9.300 8.200 8.700 4.300 10.900 2.500L12 3.700 13.100 2.500C15.300 4.300 14.700 8.200 12 9.700Z" transform="rotate(288 12 12)"/><circle cx="12" cy="12" r="2.200"/></svg>';

let L = 0, A = 0, dpr = 1, chiaro = false, accesa = true, giro = 0, prima = 0, tempo = 0, livello = 0;
let volanti = [], libere = [], testi = [], rottaY = scrollY;

/* ---------- Petali, fiori di ciliegio e foglioline: disegnati una volta sola, con tre luci ---------- */
const TINTE = [['#fff4f8', '#ffc6da', '#e4769f'], ['#ffe6ef', '#ffabc9', '#d65a8b'], ['#ffffff', '#ffdfea', '#ea91b3'], ['#ffd6e4', '#ff93ba', '#c4467a']];
const VERDI = ['#c8ec8a', '#6fbf4f', '#2f7a3c'];
const tracciaPetalo = g => { g.beginPath(); g.moveTo(0, .92); g.bezierCurveTo(-.78, .4, -.86, -.58, -.24, -.9); g.quadraticCurveTo(-.06, -.8, 0, -.62); g.quadraticCurveTo(.06, -.8, .24, -.9); g.bezierCurveTo(.86, -.58, .78, .4, 0, .92); g.closePath(); };
function unPetalo(g, [viva, media, orlo]) {
  tracciaPetalo(g); const s = g.createLinearGradient(0, -.9, 0, .95); s.addColorStop(0, viva); s.addColorStop(.5, media); s.addColorStop(1, orlo); g.fillStyle = s; g.fill();
  g.save(); g.clip(); g.strokeStyle = orlo; g.globalAlpha *= .3; g.lineWidth = .025; g.beginPath(); for (const x of [-.42, -.22, 0, .22, .42]) { g.moveTo(0, .85); g.quadraticCurveTo(x * 1.2, .1, x, -.6); } g.stroke(); g.restore();
  g.strokeStyle = orlo; g.save(); g.globalAlpha *= .55; g.lineWidth = .04; g.stroke(); g.restore();
}
const FORME = [
  unPetalo,
  (g, tinta) => { // fiore di ciliegio intero
    for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); g.translate(0, -.5); g.scale(.54, .5); unPetalo(g, tinta); g.restore(); }
    g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .2, d = i % 2 ? .3 : .4; g.strokeStyle = '#d4497f'; g.lineWidth = .025; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); g.stroke(); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, .05, 0, TAU); g.fill(); }
    g.fillStyle = '#c93f74'; g.beginPath(); g.arc(0, 0, .1, 0, TAU); g.fill();
  },
  g => { // fogliolina
    g.beginPath(); g.moveTo(0, .92); g.bezierCurveTo(-.62, .3, -.5, -.5, 0, -.95); g.bezierCurveTo(.5, -.5, .62, .3, 0, .92); g.closePath();
    const s = g.createLinearGradient(-.5, -.6, .5, .6); s.addColorStop(0, VERDI[0]); s.addColorStop(.5, VERDI[1]); s.addColorStop(1, VERDI[2]); g.fillStyle = s; g.fill();
    g.strokeStyle = VERDI[2]; g.lineWidth = .04; g.beginPath(); g.moveTo(0, .92); g.lineTo(0, -.8); for (const y of [-.35, 0, .35]) { g.moveTo(0, y + .15); g.lineTo(.3, y - .1); g.moveTo(0, y + .15); g.lineTo(-.3, y - .1); } g.stroke();
  }
];
const LATO = 96;
let petali = [];
function pagina(forma, tinta, rovescio, luce) {
  const c = document.createElement('canvas'); c.width = c.height = LATO;
  const g = c.getContext('2d'), r = LATO / 2 * .96; g.translate(LATO / 2, LATO / 2); g.scale(r, r); forma(g, tinta);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop'; g.fillStyle = rovescio ? 'rgba(214,92,146,.22)' : ['rgba(96,20,90,.3)', 'rgba(0,0,0,0)', 'rgba(255,255,255,.28)'][luce]; g.fillRect(-1.1, -1.1, 2.2, 2.2);
  return c;
}
function sfoca(c) { // rimpicciolita e poi ingrandita: è una sfocatura che funziona in tutti i browser
  let da = c; for (const n of [48, 20, 11]) { const p = document.createElement('canvas'); p.width = p.height = n; const g = p.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(da, n * .2, n * .2, n * .6, n * .6); da = p; }
  const f = document.createElement('canvas'); f.width = f.height = 96; const g = f.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(da, 0, 0, 96, 96); return f;
}
function prepara() {
  chiaro = radice.dataset.theme === 'light';
  if (petali.length) return;
  for (const forma of FORME) for (const tinta of TINTE) {
    const luci = [0, 1, 2].map(l => pagina(forma, tinta, false, l));
    const ombra = document.createElement('canvas'); ombra.width = ombra.height = LATO; const g = ombra.getContext('2d'); g.drawImage(luci[0], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#200a26'; g.fillRect(0, 0, LATO, LATO);
    petali.push({ luci, dietro: pagina(forma, tinta, true, 1), ombra, sfocata: sfoca(luci[1]), scala: forma === FORME[1] ? 1.5 : 1 });
  }
  corolle = COROLLE.map(corolla); ali = MANTI.map(ala);
}
// Un petalo nello spazio: `spin` gira sul suo piano, `piega` la inclina attorno all'asse `asse`. Di taglio diventa sottile, oltre si vede il rovescio.
function disegna(g, f, x, y, r, q, figura) {
  let k = Math.cos(f.piega); if (Math.abs(k) < .09) k = k < 0 ? -.09 : .09;
  const ca = Math.cos(f.asse), sa = Math.sin(f.asse), cs = Math.cos(f.spin), ss = Math.sin(f.spin), R = r * q * petali[f.specie].scala;
  g.setTransform((ca * cs - sa * k * ss) * R, (sa * cs + ca * k * ss) * R, (-ca * ss - sa * k * cs) * R, (-sa * ss + ca * k * cs) * R, x * q, y * q);
  const v = Math.sin(f.piega) * ca, specie = petali[f.specie];
  g.drawImage(figura || (k < 0 ? specie.dietro : specie.luci[f.luce ?? (v > .4 ? 2 : v < -.55 ? 0 : 1)]), -1, -1, 2, 2);
}
const specieACaso = () => { const q = Math.random(); return (q < .84 ? 0 : q < .95 ? 1 : 2) * TINTE.length + Math.floor(Math.random() * TINTE.length); };

/* ---------- Fiori del prato: corolle pronte, gambo disegnato al momento ---------- */
let corolle = [], ali = [];
const raggiera = (g, n, lungo, largo, viva, scura, giro = 0) => {
  for (let i = 0; i < n; i++) {
    g.save(); g.rotate(giro + i * TAU / n); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-largo, -lungo * .35, -largo, -lungo * .95, 0, -lungo); g.bezierCurveTo(largo, -lungo * .95, largo, -lungo * .35, 0, 0);
    const s = g.createLinearGradient(0, 0, 0, -lungo); s.addColorStop(0, scura); s.addColorStop(.55, viva); s.addColorStop(1, viva); g.fillStyle = s; g.fill(); g.strokeStyle = scura; g.lineWidth = .025; g.globalAlpha = .7; g.stroke(); g.globalAlpha = 1; g.restore();
  }
};
const bottone = (g, r, viva, scura) => { const s = g.createRadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r); s.addColorStop(0, viva); s.addColorStop(1, scura); g.fillStyle = s; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.fillStyle = scura; for (let i = 0; i < 14; i++) { const a = i * 2.4, d = r * .85 * Math.sqrt(i / 14); g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * .09, 0, TAU); g.fill(); } };
const COROLLE = [
  g => { raggiera(g, 14, .96, .17, '#ffffff', '#c9d2ea'); bottone(g, .3, '#ffe25a', '#e89a12'); }, // margherita
  g => { raggiera(g, 8, .96, .36, '#ff8fc4', '#c93884'); bottone(g, .2, '#ffe06a', '#d98a14'); }, // cosmea
  g => { raggiera(g, 4, .98, .8, '#ff5a45', '#b81a1e'); raggiera(g, 4, .8, .6, '#ff7257', '#c2221f', .78); bottone(g, .2, '#5a3a52', '#1c0f1e'); }, // papavero
  g => { raggiera(g, 10, .95, .24, '#8fa4ff', '#4a4fd0'); raggiera(g, 8, .5, .14, '#c9b2ff', '#6a3fc4', .3); bottone(g, .14, '#ffd9f2', '#8a3f9c'); }, // fiordaliso
  g => { raggiera(g, 6, .96, .34, '#ffe768', '#eba91c'); raggiera(g, 9, .42, .16, '#ffb03a', '#e2701a', .2); bottone(g, .13, '#ffd34d', '#b8560e'); }, // narciso
  g => { // tulipano, di profilo
    for (const [x, a, b] of [[-.3, '#d63a86', '#96205e'], [.3, '#d63a86', '#96205e'], [0, '#ff7fb6', '#d63a86']]) { g.beginPath(); g.moveTo(0, .62); g.bezierCurveTo(x - .62, .5, x * 1.6 - .42, -.3, x * 1.7, -.88); g.bezierCurveTo(x * 1.6 + .42, -.3, x + .62, .5, 0, .62); const s = g.createLinearGradient(0, -.9, 0, .7); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fill(); }
  }
];
function corolla(fa) {
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.translate(48, 48); g.scale(46, 46); g.lineCap = 'round'; fa(g);
  return c;
}
const FOGLIAME = ['#5cc45a', '#3fa653', '#7fd45f'];
const nuovoFiore = (x, h, r, altro) => ({ x, h, r, tipo: Math.floor(Math.random() * COROLLE.length), verde: scegli(FOGLIAME), pende: caso(-.28, .28), gira: caso(-.4, .4), lato: Math.random() < .5 ? -1 : 1, ...altro });
const punta = f => [f.h * f.pende, -f.h * (1 - .1 * Math.abs(f.pende))];
function disegnaFiore(g, f, x, y, q) {
  const [px, py] = punta(f), spesso = Math.max(1, f.r * .16);
  g.setTransform(q, 0, 0, q, x * q, y * q); g.lineCap = 'round'; g.strokeStyle = f.verde; g.lineWidth = spesso; g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(0, py * .55, px, py); g.stroke();
  if (f.h > 13) { const l = Math.min(12, f.h * .36), fy = py * .34; g.fillStyle = f.verde; g.beginPath(); g.moveTo(0, fy); g.quadraticCurveTo(f.lato * l * .4, fy - l * .8, f.lato * l, fy - l * .7); g.quadraticCurveTo(f.lato * l * .7, fy + l * .05, 0, fy); g.fill(); }
  const profilo = f.tipo === 5, a = (profilo ? 0 : f.gira) + f.pende * .9, R = f.r * q, su = profilo ? f.r * .5 : 0;
  g.setTransform(Math.cos(a) * R, Math.sin(a) * R, -Math.sin(a) * R * (profilo ? 1 : .86), Math.cos(a) * R * (profilo ? 1 : .86), (x + px) * q, (y + py - su) * q); g.drawImage(corolle[f.tipo], -1.043, -1.043, 2.086, 2.086);
}
function filo(g, x, y, h, piega, spesso, colore) { // un filo d'erba
  g.fillStyle = colore; g.beginPath(); g.moveTo(x - spesso, y); g.quadraticCurveTo(x - spesso * .6 + piega * .25, y - h * .6, x + piega, y - h); g.quadraticCurveTo(x + spesso * .8 + piega * .25, y - h * .55, x + spesso, y); g.closePath(); g.fill();
}

/* ---------- Farfalle: un'ala sola, specchiata e stretta secondo il battito ---------- */
const MANTI = [['#ffb347', '#f0701a', '#2a1208'], ['#7fd8ff', '#2f7cf0', '#0c1a4a'], ['#fff08a', '#f7c21e', '#6a4208'], ['#ffb3e0', '#d24bc0', '#3d0d48'], ['#c4ffd0', '#35c08a', '#0a3a34']];
function ala([viva, media, buia]) {
  const c = document.createElement('canvas'); c.width = 96; c.height = 176; const g = c.getContext('2d'); g.translate(2, 98); g.scale(90, 90); g.lineJoin = 'round';
  for (const [traccia, punti] of [
    [() => { g.moveTo(0, .02); g.bezierCurveTo(.5, .02, .82, .3, .66, .62); g.bezierCurveTo(.52, .92, .16, .72, 0, .12); }, [[.62, .5], [.5, .66], [.34, .68]]],
    [() => { g.moveTo(0, 0); g.bezierCurveTo(.12, -.62, .72, -1.16, .96, -.94); g.bezierCurveTo(1.1, -.7, .84, -.06, 0, .08); }, [[.88, -.82], [.88, -.62], [.8, -.42], [.68, -.26]]]
  ]) {
    g.beginPath(); traccia(); g.closePath(); const s = g.createRadialGradient(.05, 0, .05, .2, -.1, 1.05); s.addColorStop(0, viva); s.addColorStop(.6, media); s.addColorStop(.95, buia); g.fillStyle = s; g.fill();
    g.save(); g.clip(); g.strokeStyle = buia; g.lineWidth = .15; g.stroke(); g.lineWidth = .028; g.globalAlpha = .75; g.beginPath(); for (const [x, y] of punti) { g.moveTo(0, .03); g.quadraticCurveTo(x * .4, y * .6, x, y); } g.stroke(); g.globalAlpha = 1; g.fillStyle = '#fff'; for (const [x, y] of punti) { g.beginPath(); g.arc(x, y, .036, 0, TAU); g.fill(); } g.restore();
  }
  return c;
}

/* ---------- Petali in aria ---------- */
function volante(i) {
  const q = (i * .618034) % 1, f = { i, specie: specieACaso(), x: caso(0, L), y: caso(-40, A), ex: 0, ey: 0, fase: caso(0, TAU), ritmo: caso(1.1, 1.9), asse: caso(-.5, .5), spin: caso(0, TAU), rota: caso(-.5, .5), piega: caso(0, TAU), capriola: Math.random() < .28 ? caso(2, 4.2) * (Math.random() < .5 ? -1 : 1) : 0, vista: 0 };
  if (q < .42) Object.assign(f, { piano: 0, z: caso(.4, .6), r: caso(4.5, 6.5), vy: caso(24, 38), a: .8 });
  else if (q < .88) Object.assign(f, { piano: 1, z: caso(.85, 1.15), r: caso(7.5, 12), vy: caso(40, 64), a: 1 });
  else Object.assign(f, { piano: 2, z: caso(1.7, 2.3), r: caso(27, 44), vy: caso(95, 140), a: caso(.32, .48) });
  return f;
}
function popola() {
  const lento = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const n = Math.round(stringi(L * A / 12500, 28, 130) * (lento ? .7 : 1) * [1, .7, .45, .3][livello]);
  while (volanti.length < n) volanti.push(volante(volanti.length));
  volanti.length = n;
}
function misura() {
  L = innerWidth; A = innerHeight; dpr = Math.min(devicePixelRatio || 1, [2, 1.5, 1, 1][livello]);
  tela.width = Math.round(L * dpr); tela.height = Math.round(A * dpr);
  for (const f of volanti) { f.x = caso(0, L); f.y = caso(-40, A); }
  popola();
}
function daCapo(f) { f.x = caso(-40, L + 40); f.y = -30 - caso(0, 90); f.ex = f.ey = 0; f.vista = 0; f.specie = specieACaso(); }

/* ---------- Petali posate su pannelli, barra e logo ---------- */
const SOPRA = 46, SOTTO = 20, tetti = [];
function tetto(el, tipo) {
  const c = crea('canvas', 'fior-tetto', tipo === 'nav' ? nav : tipo === 'cubo' ? cubo : strato);
  c.setAttribute('aria-hidden', 'true');
  tetti.push({ el, tipo, c, g: c.getContext('2d'), w: 0, x: 0, y: 0, sopra: tipo === 'cubo' ? 96 : SOPRA, seme: caso(0, 200), pose: [], fiori: [], erba: [], pieno: 0, sporco: true });
}
tetto(nav, 'nav'); pannelli.forEach(p => tetto(p, 'pannello')); if (cubo) tetto(cubo, 'cubo');
// Quanto è più basso il bordo vicino agli angoli arrotondati.
const curva = (t, x) => { const k = Math.max(0, t.raggio - Math.min(x, t.w - x)); return t.raggio - Math.sqrt(Math.max(0, t.raggio * t.raggio - k * k)); };
function adagia(t, x, f = {}) {
  const piccolo = t.tipo === 'nav' ? .72 : L <= 650 ? .8 : 1, r = Math.min(f.r || 99, caso(6, 10) * piccolo);
  const piega = caso(.85, 1.3), vicine = t.pose.filter(p => Math.abs(p.x - x) < r * .8).length;
  const p = { x, r, specie: f.specie ?? specieACaso(), spin: f.spin ?? caso(0, TAU), asse: caso(-.3, .3), piega: Math.random() < .2 ? Math.PI - piega : piega, luce: scegli([1, 1, 2]) };
  p.y = curva(t, x) - r * Math.cos(piega) * .55 - Math.min(8, vicine * 1.8) * piccolo + caso(0, 3); t.pose.push(p); t.sporco = true;
}
function modella(t, w) {
  t.w = w; t.raggio = t.tipo === 'cubo' ? w * .29 : parseFloat(getComputedStyle(t.el).borderTopLeftRadius) || 20; t.pose = []; t.fiori = []; t.erba = [];
  t.pieno = Math.round(w / (t.tipo === 'nav' ? 22 : L <= 650 ? 11 : 12.5));
  if (t.tipo === 'cubo') return ammucchia(t, w);
  const orlo = t.raggio * .45;
  for (let i = 0, giri = 0; i < t.pieno && giri < 4000; giri++) { // a mucchietti: fitte in alcuni punti, rade in altri
    const x = caso(orlo, w - orlo); if (Math.random() > .08 + .92 * stringi(.42 + 1.1 * onda(t.seme + x / 85), 0, 1) ** 1.6) continue;
    adagia(t, x); i++;
  }
  // Ciuffi d'erba con qualche fiore già sbocciato.
  const basso = t.tipo === 'nav', piccolo = basso ? .32 : L <= 650 ? .8 : 1;
  for (let i = 0, n = Math.max(2, Math.round(w / (basso ? 210 : 190))); i < n; i++) {
    const cx = orlo + 14 + (w - orlo * 2 - 28) * (i + caso(.15, .85)) / n;
    for (let j = 0; j < 11; j++) { const x = cx + caso(-17, 17) * (.4 + piccolo * .6); t.erba.push({ x, h: caso(7, 19) * piccolo * (1 - Math.abs(x - cx) / 40), piega: (x - cx) * .3 + caso(-4, 4) * piccolo, spesso: caso(.9, 1.5) * (.5 + piccolo * .5), colore: scegli(PRATO) }); }
    for (let j = scegli([1, 2, 2, 3]); j--;) t.fiori.push(nuovoFiore(cx + caso(-13, 13), caso(12, 27) * piccolo, caso(6, 9) * (.45 + piccolo * .55)));
  }
  telaio(t, w, SOPRA + SOTTO);
}
function telaio(t, w, alto) {
  const q = Math.min(devicePixelRatio || 1, 2); t.q = q; t.c.width = Math.round(w * q); t.c.height = Math.round(alto * q);
  t.c.style.width = w + 'px'; t.c.style.height = t.c.height / q + 'px'; t.sporco = true;
}
// Sul logo grande: un cumulo folto di petali e fiori di ciliegio che segue la curva del bordo, con qualche fiore di campo che spunta.
function ammucchia(t, w) {
  const n = 150, u = w / 270, z4 = TINTE.length;
  for (let i = 0; i < n; i++) {
    const z = i / n, s = stringi((Math.random() + Math.random() + Math.random()) / 3 * 1.5 - .25, .02, .98), x = w * (.12 + .76 * s);
    const colmo = 24 * u * Math.exp(-(((s - .4) / .23) ** 2)) + 9 * u * Math.exp(-(((s - .8) / .12) ** 2)), intero = Math.random() < .12 + .3 * z, piega = intero ? caso(.15, .75) : caso(.35, 1.15);
    t.pose.push({ x, r: caso(6, 9.5) * u * (intero ? .95 : 1), y: curva(t, x) + 2 * u - colmo * (1 - z) + caso(-2, 3) * u, specie: (intero ? z4 : Math.random() < .06 ? z4 * 2 : 0) + Math.floor(Math.random() * z4), spin: caso(0, TAU), asse: (x / w - .5) + caso(-.35, .35), piega, luce: scegli(z < .3 ? [0, 1] : [1, 1, 2]) });
  }
  for (const [s, giu, r] of [[.22, 16, 9], [.34, 22, 8], [.47, 15, 10], [.62, 20, 8], [.74, 17, 9]]) t.pose.push({ x: w * s, r: r * u, y: curva(t, w * s) + giu * u, specie: Math.random() < .4 ? z4 + 1 : Math.floor(Math.random() * z4), spin: caso(0, TAU), asse: caso(-.3, .3), piega: caso(.2, .6), luce: 1 });
  for (const [s, h, tipo] of [[.27, 27, 0], [.36, 38, 4], [.44, 43, 1], [.53, 36, 3], [.75, 25, 0]]) t.fiori.push(nuovoFiore(w * s, h * u, caso(9, 11) * u, { tipo, y: curva(t, w * s) - 4 * u, pende: (s - .45) * .9 }));
  telaio(t, w, t.sopra + t.raggio * .55 + 34 * u);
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
  radice.style.setProperty('--fior-tasto', piede && innerWidth > 650 ? Math.max(0, Math.round(piede.getBoundingClientRect().right - tasto.offsetLeft + 12)) + 'px' : '0px');
  scorri();
}
const bordo = t => t.tipo === 'nav' ? t.y : t.y - scrollY;
const visibile = t => { if (!t.w) return false; if (t.tipo === 'cubo') return scrollY < hero.offsetHeight + 160; const y = bordo(t); return y > -20 && y < A + 30; };
function dipingi(t) {
  const { g, q } = t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, t.c.width, t.c.height);
  g.setTransform(q, 0, 0, q, 0, t.sopra * q); for (const e of t.erba) filo(g, e.x, curva(t, e.x) + 1, e.h, e.piega, e.spesso, e.colore);
  for (const f of t.fiori) disegnaFiore(g, f, f.x, (f.y ?? curva(t, f.x)) + t.sopra, q);
  for (const p of t.pose) {
    g.globalAlpha = chiaro ? .2 : .42; disegna(g, p, p.x + 1.5, p.y + t.sopra + 2.5, p.r * 1.03, q, petali[p.specie].ombra);
    g.globalAlpha = 1; disegna(g, p, p.x, p.y + t.sopra, p.r, q);
  }
  t.sporco = false;
}

/* ---------- Mouse: vento, petali sollevati e farfalle ----------
   Il mouse alza i petali che sfiora; più a lungo ci si muove, più farfalle arrivano. Quando si ferma, si posano sui fiori vicini.
   Con un clic i petali volano via e le farfalle si alzano. */
const topo = { x: 0, y: 0, vx: 0, vy: 0, t: 0, mosso: 0 };
const MASSIMO = 6, FERMO = 420;
let farfalle = [], richiamo = 0;
function solleva(f, x, y, vx = topo.vx * .16, vy = -caso(40, 150)) {
  if (libere.length > 130) libere.shift();
  libere.push({ specie: f.specie, x, y, r: f.r, spin: f.spin, asse: f.asse, piega: f.piega, vx: vx + caso(-50, 50), vy, rota: caso(-3, 3), capriola: caso(2.5, 6) * (Math.random() < .5 ? -1 : 1), fase: caso(0, TAU), posata: 0, resta: caso(6, 11), fondo: caso(4, 26) });
}
const petaloNuovo = () => ({ specie: Math.floor(Math.random() * TINTE.length), r: caso(6, 10), spin: caso(0, TAU), asse: caso(-.5, .5), piega: caso(0, TAU) });
function sbuffo() { // clic: volano petali dal mouse
  for (let i = 0; i < 16; i++) { const a = caso(0, TAU), v = caso(60, 330); solleva(petaloNuovo(), topo.x, topo.y, Math.cos(a) * v, Math.sin(a) * v - 120); }
  for (const f of farfalle) { f.vx += caso(-420, 420); f.vy -= caso(180, 420); f.posto = null; f.libera = tempo + caso(.7, 1.3); }
}
function muovi(e) {
  if (!giro || e.pointerType !== 'mouse') return;
  const ora = performance.now(), dt = (ora - topo.t) / 1000, dx = e.clientX - topo.x, dy = e.clientY - topo.y;
  if (dt > 0 && dt < .2) {
    topo.vx = stringi(dx / Math.max(dt, .008), -1500, 1500); topo.vy = stringi(dy / Math.max(dt, .008), -1500, 1500);
    const lungo = dx * dx + dy * dy;
    if (lungo > 1) for (const t of tetti) if (t.tipo !== 'cubo' && visibile(t)) {
      const by = bordo(t); if (Math.min(topo.y, e.clientY) > by + 16 || Math.max(topo.y, e.clientY) < by - 28) continue;
      const restano = t.pose.filter(p => {
        const px = t.x + p.x, py = by + p.y, k = stringi(((px - topo.x) * dx + (py - topo.y) * dy) / lungo, 0, 1);
        if (Math.hypot(topo.x + dx * k - px, (topo.y + dy * k - py) * .8) > 23) return true;
        solleva(p, px, py); return false;
      });
      if (restano.length < t.pose.length) { t.pose = restano; t.sporco = true; }
    }
  } else topo.vx = topo.vy = 0;
  const passo = Math.hypot(dx, dy); if (passo > 1) topo.mosso = ora;
  if (passo < 400) { // strada facendo ogni tanto arriva un'altra farfalla
    richiamo += passo;
    if (richiamo > 520 && farfalle.length < MASSIMO) { richiamo = 0; farfalle.push(farfalla(e.clientX < L / 2 ? -30 : L + 30, stringi(e.clientY + caso(-160, 60), 20, A - 40))); }
  }
  topo.x = e.clientX; topo.y = e.clientY; topo.t = ora;
}
const faiClic = e => { if (giro && e.pointerType === 'mouse') { topo.x = e.clientX; topo.y = e.clientY; sbuffo(); } }; // il clic arriva comunque alla pagina
let manto = Math.floor(Math.random() * MANTI.length);
const farfalla = (x, y) => ({ x, y, vx: 0, vy: 0, r: caso(12, 17), manto: manto++ % MANTI.length, fase: caso(0, TAU), passo: caso(.8, 1.25), giro: caso(0, TAU), ang: 0, posto: null, posata: 0, libera: 0, meta: null, cambia: 0 });
function vetta(p) { // dove sta adesso la corolla su cui è posata una farfalla
  if (p.orecchio) return [coniX - coniA * .30, A - coniA * .87];
  const f = p.f;
  if (!visibile(p.t) || !p.t.fiori.includes(f)) return null;
  const [x, y] = punta(f); return [p.t.x + f.x + x, bordo(p.t) + curva(p.t, f.x) + y - f.r * .5];
}
function cercaPosto(b) {
  const occupati = new Set(farfalle.map(f => f.posto?.f).filter(Boolean)); let meglio = null, vicino = 330;
  const prova = (f, t) => { if (occupati.has(f)) return; const v = vetta({ f, t }); if (!v || v[1] < 12) return; const d = Math.hypot(v[0] - topo.x, v[1] - topo.y) + Math.random() * 60; if (d < vicino) { vicino = d; meglio = { f, t }; } };
  for (const t of tetti) if (t.tipo !== 'cubo' && visibile(t)) for (const f of t.fiori) prova(f, t);
  b.posto = meglio;
}
function muoviFarfalle(dt, scatto) {
  const ora = performance.now(), mouse = topo.t && ora - topo.t < 9000, fermo = ora - topo.mosso > FERMO;
  farfalle.forEach((b, i) => {
    b.giro += dt * 2.1 * b.passo; let X, Y, v = b.posto && vetta(b.posto); if (b.posto && !v) { b.posto = null; b.posata = 0; }
    if (mouse) {
      if (!fermo) { b.posto = null; v = null; } else if (!b.posto && tempo > b.libera && !(b.cerca > tempo)) { b.cerca = tempo + .4; cercaPosto(b); v = b.posto && vetta(b.posto); }
      const d = 34 + i * 13; X = topo.x + Math.cos(b.giro + i * 2.4) * d; Y = topo.y - 16 + Math.sin(b.giro * 1.3 + i * 1.7) * d * .7;
    } else if (i) { X = b.x + (b.x < L / 2 ? -300 : 300); Y = b.y - 160; b.posto = null; v = null; } // le altre se ne vanno
    else {
      if (tempo > b.cambia) { const riposa = !b.posto && gl && Math.random() < .6; b.posto = riposa ? { orecchio: true } : null; b.cambia = tempo + (riposa ? caso(5, 9) : caso(2, 4)); b.meta = [caso(L * .08, L * .92), caso(A * .12, A * .8)]; v = b.posto && vetta(b.posto); }
      [X, Y] = b.meta;
    }
    if (v) { X = v[0]; Y = v[1]; }
    const dx = X - b.x, dy = Y - b.y, dist = Math.hypot(dx, dy);
    if (v && (b.posata || dist < 7)) { b.posata += dt; b.x = X; b.y = Y; b.vx = b.vy = 0; b.ang += (.25 * Math.sin(b.giro * .2 + i) - b.ang) * dt * 5; b.fase += dt * 2.6; return; }
    b.posata = 0; b.y -= scatto; const vel = Math.min(v ? 60 + dist * 4 : 90 + dist * 3.4, 950), k = 1 - Math.exp(-dt * 5.5);
    b.vx += (dx / (dist || 1) * vel - b.vx) * k; b.vy += (dy / (dist || 1) * vel - b.vy) * k; b.fase += dt * (19 + Math.min(10, Math.hypot(b.vx, b.vy) * .02)) * b.passo;
    b.x += b.vx * dt + (v && dist < 40 ? 0 : Math.sin(b.giro * 3.7) * 26 * dt); b.y += b.vy * dt + Math.cos(b.fase) * 44 * dt;
    b.ang += (stringi(b.vx / 420, -1, 1) * 1.05 - b.ang) * dt * 6;
  });
  farfalle = farfalle.filter((b, i) => !i || b.x > -60 && b.x < L + 60 && b.y > -80);
}
function disegnaFarfalle() {
  aria.globalAlpha = 1; aria.lineCap = 'round';
  for (const b of farfalle) {
    const apre = b.posata ? .3 + .62 * (.5 + .5 * Math.cos(b.fase)) : .16 + .84 * Math.abs(Math.cos(b.fase * .5)), R = b.r * dpr, c = Math.cos(b.ang), s = Math.sin(b.ang), buio = MANTI[b.manto][2];
    for (const lato of [-1, 1]) { const k = lato * apre * (1 - lato * b.ang * .12); aria.setTransform(c * k * R, s * k * R, -s * R, c * R, b.x * dpr, b.y * dpr); aria.drawImage(ali[b.manto], -.022, -1.09, 1.067, 1.956); }
    aria.setTransform(c * R, s * R, -s * R, c * R, b.x * dpr, b.y * dpr); aria.fillStyle = aria.strokeStyle = chiaro ? buio : '#3a2a4a'; aria.beginPath(); aria.ellipse(0, .06, .085, .46, 0, 0, TAU); aria.fill(); aria.beginPath(); aria.arc(0, -.42, .11, 0, TAU); aria.fill();
    aria.lineWidth = .05; aria.beginPath(); aria.moveTo(0, -.48); aria.quadraticCurveTo(-.08, -.8, -.3, -.92); aria.moveTo(0, -.48); aria.quadraticCurveTo(.08, -.8, .3, -.92); aria.stroke();
  }
}

/* ---------- In basso: prato fiorito e coniglietto ----------
   Il prato si dipinge una volta sola, dal fondo al primo piano. Il coniglietto è in WebGL e si ridisegna solo quando cambia.
   Senza WebGL resta il prato. Il piè di pagina passa dietro al prato, che resta fermo. */
const CONIGLIO = `precision highp float;
uniform vec2 misura,sguardo;uniform float chiaro,ciglia,balla,riso;
mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float unisci(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cono(vec3 p,vec3 a,vec3 b,float r,float q){vec3 u=p-a,v=b-a;float h=clamp(dot(u,v)/dot(v,v),0.,1.);return length(u-v*h)-mix(r,q,h);}
vec2 meno(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 capo(vec3 p){p-=vec3(0,.80,0);p.xz=gira(-sguardo.x*.62)*p.xz;p.yz=gira(sguardo.y*.36)*p.yz;return p;}
// orecchie larghe e tonde, aperte a V, con la conca rosa davanti: la sinistra dritta, la destra ripiegata in avanti con la punta che pende verso l'esterno
vec3 orecchio(vec3 t,float l){vec3 q=vec3(t.x*l-.20,t.y-.30,t.z+.06);q.xy=gira(-(l>0.?.42:.46)+.06*balla*l)*q.xy;
  if(l>0.){float a=2.65+.15*balla,g=.12;q.y-=.49;q.xy=gira(.40)*q.xy;vec2 k=vec2(q.y,q.z-g);float u=atan(k.x,-k.y);if(u<a*.5-3.1416)u+=6.2832;u=clamp(u,0.,a);q.y=g*u+k.x*cos(u)+k.y*sin(u);q.z=g-k.x*sin(u)+k.y*cos(u);q.xy=gira(-.40)*q.xy;q.y+=.49;q.y*=.78;}
  q.z+=.08*q.y*q.y;q.y-=.44;q.x/=1.+.42*q.y;return q;}
float foglia(vec3 q,vec3 r){float k=length(q/r);return k*(k-1.)/length(q/(r*r));}
float orecchie(vec3 t){vec3 q=orecchio(t,-1.),p=orecchio(t,1.);float c=foglia(q-vec3(0.,.01,.115),vec3(.140,.40,.066));
  return min(-unisci(-foglia(q,vec3(.195,.50,.085)),max(c,-.035),.03),foglia(p,vec3(.200,.50,.070)));}
vec2 scena(vec3 w){
  vec3 t=capo(w),m=vec3(abs(t.x),t.yz);
  float testa=length(t*vec3(.95,1.04,1.))-.46;
  testa=unisci(testa,length(m-vec3(.19,-.15,.22))-.24,.12);
  testa=unisci(testa,orecchie(t)*.5,.04);
  float muso=length(m-vec3(.082,-.135,.445))-.105;
  vec2 r=vec2(unisci(testa,muso,.025),1.);
  r=meno(r,vec2(length((t-vec3(0,-.045,.545))*vec3(.8,1.15,1.))-.043,2.));
  vec3 d=abs(t-vec3(0,-.245,.49))-vec3(.036,.040+.015*riso,.012);r=meno(r,vec2(length(max(d,0.))-.012,3.));
  float corpo=length((w-vec3(0,.02,-.04))*vec3(1.,.9,1.))-.46;
  r=meno(r,vec2(corpo,4.));
  vec3 z=vec3(abs(w.x)-.25,w.y-.25,w.z-.40);r=meno(r,vec2(length(z*vec3(1.,.85,1.))-.115,1.5));
  return r;
}
void main(){
  vec2 s=(gl_FragCoord.xy/misura-vec2(.5,0.))*vec2(2.06*misura.x/misura.y,2.06);
  vec3 o=vec3(s.x,s.y+.40,4.),v=normalize(vec3(0.,-.1,-1.));
  float t=0.;vec2 q;bool preso=false;
  for(int i=0;i<96;i++){q=scena(o+v*t);if(q.x<.0022){preso=true;break;}t+=q.x*.86;if(t>6.)break;}
  if(!preso){gl_FragColor=vec4(0);return;}
  vec3 w=o+v*t;vec2 e=vec2(.004,-.004);
  vec3 n=normalize(e.xyy*scena(w+e.xyy).x+e.yyx*scena(w+e.yyx).x+e.yxy*scena(w+e.yxy).x+e.xxx*scena(w+e.xxx).x);
  vec3 l=normalize(vec3(-.58,.7,.6));
  float ombra=1.,k=.05;for(int i=0;i<18;i++){float h=scena(w+n*.02+l*k).x;ombra=min(ombra,9.*h/k);k+=clamp(h,.03,.2);if(ombra<.02||k>2.)break;}ombra=clamp(ombra,0.,1.);
  float occ=clamp(1.-1.5*((.08-scena(w+n*.08).x)+.6*(.2-scena(w+n*.2).x)),.35,1.);
  vec3 h=capo(w),c=vec3(1.,.965,.94);float m=q.y,lucido=.04;
  if(m<1.2){
    vec3 qo=orecchio(h,-1.),qd=orecchio(h,1.);if(foglia(qd,vec3(.200,.50,.070))<foglia(qo,vec3(.195,.50,.085)))qo=qd;
    c=mix(c,vec3(1.,.62,.70),smoothstep(1.02,.80,length((qo.xy-vec2(0.,.03))/vec2(.128,.37)))*smoothstep(.46,.56,h.y)*step(.0,qo.z));
    if(h.z>0.){
      vec2 f=h.xy;float x=abs(f.x);
      c=mix(c,vec3(1.,.58,.66),.72*smoothstep(.13,.02,length(vec2(x-.32,(f.y+.11)*1.2))));
      vec2 oc=vec2(x-.195,f.y-.055);
      if(riso>.5){float a=abs(length(oc+vec2(0.,.045))-.075)-.016;a=max(a,-oc.y-.03);c=mix(c,vec3(.13,.07,.12),smoothstep(.007,-.005,a));}
      else{
        vec2 u=vec2(oc.x,oc.y/max(.1,ciglia));float d=length(u*vec2(1.,.76))-.066;c=mix(c,vec3(.11,.06,.12),smoothstep(.006,-.006,d));
        if(d<0.)lucido=.5;
        vec2 p=vec2(f.x-sign(f.x)*.195-sguardo.x*.018,oc.y+sguardo.y*.018);
        if(ciglia>.5){c=mix(c,vec3(1.),smoothstep(.006,-.004,length(p-vec2(-.020,.036))-.021));c=mix(c,vec3(.85,.8,1.),smoothstep(.006,-.004,length(p-vec2(.020,-.030))-.011));}
      }
    }
  }
  if(m>1.2)c=vec3(1.,.95,.92);
  if(m>1.8){c=vec3(1.,.42,.56);lucido=.6;}
  if(m>2.5){c=vec3(1.)*mix(.72,1.,smoothstep(.0,.007,abs(h.x)));lucido=.3;}
  if(m>3.5)c=vec3(1.,.95,.92);
  float dif=clamp(dot(n,l)*.78+.22,0.,1.)*mix(.3,1.,ombra);
  vec3 sole=mix(vec3(.98,.93,.88),vec3(1.,.97,.93),chiaro),cielo=mix(vec3(.47,.46,.58),vec3(.62,.64,.74),chiaro);
  vec3 u=c*(sole*dif*.80+cielo*(.60+.36*n.y)*occ);
  u+=c*vec3(.05,.10,.03)*max(0.,-n.y)*occ;
  float orlo=pow(1.-max(0.,dot(n,-v)),3.);
  u+=orlo*max(0.,n.x+.1)*vec3(1.,.6,.7)*mix(.34,.1,chiaro)+orlo*max(0.,-n.x)*vec3(.5,.7,1.)*mix(.3,.08,chiaro);
  u+=lucido*.75*pow(max(0.,dot(reflect(v,n),l)),26.)*ombra;
  gl_FragColor=vec4(pow(clamp(u,0.,1.),vec3(.95)),1.);
}`;
const PRATO = ['#3f9f50', '#56b957', '#7bcb5c', '#a0d968', '#2f8a4d'];
const vetrina = crea('div', 'fior-scena', document.body);
vetrina.setAttribute('aria-hidden', 'true');
const [tappeto, coni, davanti] = ['', 'fior-coni', ''].map(c => crea('canvas', c, vetrina));
const forno = document.createElement('canvas');
let gl = null, disegno = null, scenaPronta = false, scenaL = 0, profilo = null, coniX = 0, coniL = 0, coniA = 0, coniT = 0, vivo = false;
const testa = { x: .25, y: 0, mx: .25, my: 0, ciglia: 1, batte: 3, cambio: 0, riso: 0, fiamma: 0, firma: '' };

function programma(sorgente) {
  const p = gl.createProgram();
  for (const [tipo, testo] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, sorgente]]) {
    const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p;
}
function accendi() {
  const q = Math.min(devicePixelRatio || 1, 2) * 2, W = Math.round(coniA * 1.2 * q), H = Math.round(coniA * q);
  if (forno.width !== W || forno.height !== H) { forno.width = W; forno.height = H; }
  gl.viewport(0, 0, W, H); gl.useProgram(disegno); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const u = (nome, ...v) => gl[`uniform${v.length}f`](gl.getUniformLocation(disegno, nome), ...v);
  u('misura', W, H); u('sguardo', testa.x, testa.y); u('chiaro', chiaro ? 1 : 0); u('ciglia', testa.ciglia); u('balla', testa.fiamma); u('riso', testa.riso);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const g = coni.getContext('2d'); g.clearRect(0, 0, coni.width, coni.height); g.drawImage(forno, 0, 0, coni.width, coni.height);
}
function allestisci() {
  const stretto = L <= 900, w = radice.clientWidth, h = 124, q = Math.min(devicePixelRatio || 1, 2), qm = Math.min(q, 4096 / w), scala = stretto ? .8 : 1;
  scenaL = w; coniA = stretto ? 106 : 152; coniL = Math.round(coniA * .86); coniX = stretto ? 58 : stringi((w - 1190) / 4 + 50, 78, 130);
  for (const c of [tappeto, davanti]) { c.width = Math.round(w * qm); c.height = Math.round(h * qm); c.style.width = w + 'px'; c.style.height = h + 'px'; }
  coni.width = Math.round(coniA * 1.2 * q); coni.height = Math.round(coniA * q);
  coni.style.cssText = `width:${coniA * 1.2}px;height:${coniA}px;left:${coniX - coniA * .6}px;bottom:10px`;
  const seme = caso(0, 200), alto = x => (28 + 9 * onda(seme + x / 150) + 5 * onda(seme + 60 + x / 47) + 13 * Math.exp(-(((x - coniX) / (coniL * .8)) ** 2)) + 15 * Math.exp(-(w - x) / 90)) * scala + 8;
  const g = tappeto.getContext('2d'), v = davanti.getContext('2d');
  // Fondo verde sotto l'erba, così non restano buchi.
  g.setTransform(qm, 0, 0, qm, 0, 0); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, h - alto(x) + 8); g.lineTo(w, h); g.closePath(); g.fillStyle = chiaro ? '#2f7d3e' : '#0f3d2a'; g.fill();
  const n = Math.round(w / 1.15), fila = Array.from({ length: n }, (_, i) => ({ z: i / n })), ogni = Math.round(n / (w / 17));
  fila.forEach((e, i) => {
    const { z } = e, x = caso(-8, w + 8), y = h - alto(x) * (1 - z ** 1.2) + 14, sullo = z > .4 ? [g, v] : [g], libero = Math.abs(x - coniX) > coniL * .36;
    const tono = scegli(z < .35 ? [4, 4, 0] : z < .7 ? [0, 1, 1, 2] : [1, 2, 2, 3]), alta = caso(15, 32) * scala * (libero ? 1 : 1.1);
    for (const c of sullo) { c.setTransform(qm, 0, 0, qm, 0, 0); filo(c, x, y, alta, onda(seme + x / 60) * 9 + caso(-7, 7), caso(1.3, 2.3) * scala, PRATO[tono]); }
    if (i % ogni === 0 && z > .12) { const f = nuovoFiore(x, caso(20, 44) * scala * (libero || z < .4 ? 1 : .45), caso(7, 11.5) * (.75 + .35 * z) * scala); for (const c of sullo) disegnaFiore(c, f, x, y, qm); }
    if (i % 9 === 4) { const f = { ...petaloNuovo(), piega: caso(.5, 1.1), luce: 1 }; for (const c of sullo) disegna(c, f, x, y - alta * .55, f.r * .8 * scala, qm); }
  });
  for (const c of [g, v]) { // più scuro verso il basso
    c.setTransform(qm, 0, 0, qm, 0, 0); c.globalCompositeOperation = 'source-atop'; const s = c.createLinearGradient(0, h - 52, 0, h);
    s.addColorStop(0, 'rgba(4,30,30,0)'); s.addColorStop(1, chiaro ? 'rgba(10,70,40,.3)' : 'rgba(4,22,36,.62)'); c.fillStyle = s; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
  }
  profilo = alto;
  if (gl) accendi();
  const info = piede?.querySelector('.footer-info');
  if (info) { // sugli schermi larghi la scritta del piè di pagina parte a destra della coni
    const rientro = m => radice.style.setProperty('--fior-piede', m + 'px');
    rientro(0); radice.style.removeProperty('--fior-riga'); const alta = info.offsetHeight;
    if (w > 650 && gl) {
      rientro(Math.max(0, Math.round(coniX + coniL * .56 - piede.getBoundingClientRect().left))); const righe = [...info.querySelectorAll('a')].map(a => a.getBoundingClientRect().top);
      if (info.offsetHeight > alta || Math.max(...righe) - Math.min(...righe) > 4) radice.style.setProperty('--fior-riga', '2.9'); // se va a capo, righe ben staccate
    }
  }
  liberaPiede(scenaL <= 650 && gl ? [tappeto, davanti, coni] : [tappeto, davanti]);
}
function preparaScena() {
  if (scenaPronta) return;
  try {
    gl = forno.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (gl) {
      disegno = programma(CONIGLIO); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
  } catch (e) { gl = null; }
  if (!gl) { coni.remove(); }
  allestisci(); scenaPronta = true; setTimeout(provaScheda, 600);
}
function provaScheda() { // se la scheda grafica è lenta la coni resta ferma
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
  radice.style.setProperty('--fior-fondo', '0px'); let manca = 0;
  for (const a of piede.querySelectorAll('a')) {
    const b = a.getBoundingClientRect(), vuoto = radice.scrollHeight - scrollY - b.bottom;
    for (let x = Math.max(0, Math.floor(b.left / 6)); x <= Math.min(n - 1, Math.floor(b.right / 6)); x++) manca = Math.max(manca, cima(x) + 8 - vuoto);
  }
  radice.style.setProperty('--fior-fondo', Math.ceil(manca) + 'px');
}
// Il coniglietto segue il mouse e muove le orecchie; se ci si avvicina è contento e chiude gli occhi.
function anima(dt) {
  if (!gl || !vivo || (coniT += dt) < .04) return;
  dt = coniT; coniT = 0;
  const cx = coniX, cy = A - coniA * .55, dx = topo.x - cx, dy = topo.y - cy, fermo = performance.now() - topo.t > 3500, vicino = !fermo && Math.hypot(dx, dy) < 125;
  if (!fermo) { testa.mx = stringi(dx / 460, -1, 1); testa.my = stringi(dy / 460, -.8, .3); }
  else if (tempo > testa.cambio) { testa.cambio = tempo + caso(2.5, 6); testa.mx = caso(-.2, .9); testa.my = caso(-.5, .1); }
  const k = 1 - Math.exp(-dt * 5); testa.x += (testa.mx - testa.x) * k; testa.y += (testa.my - testa.y) * k; testa.riso = vicino ? 1 : 0;
  if (tempo > testa.batte + .14) testa.batte = tempo + caso(2.2, 6); testa.ciglia = tempo > testa.batte ? .12 : 1;
  const scossa = Math.max(0, Math.sin(tempo * .9)) ** 14; testa.fiamma = Math.round((testa.riso * Math.sin(tempo * 10) + (1 - testa.riso) * (.15 * Math.sin(tempo * 1.3) + scossa * Math.sin(tempo * 26))) * 30) / 30;
  const firma = [testa.x, testa.y, testa.riso, testa.ciglia, testa.fiamma].map(n => n.toFixed(2)).join();
  if (firma !== testa.firma) { testa.firma = firma; accendi(); }
}

/* ---------- Petali sollevati che ricadono nel prato ---------- */
function muoviLibere(dt, scatto, vento) {
  libere = libere.filter(n => {
    if (n.posata) return (n.posata += dt) < n.resta + 1.5;
    n.fase += dt * 5; const plana = Math.cos(n.fase);
    n.vy += (n.vy < 0 ? 420 : 260) * dt; n.vy *= Math.exp(-dt * 1.9); n.vx += (vento + plana * 95 - n.vx) * (1 - Math.exp(-dt * 1.7));
    n.x += n.vx * dt; n.y += n.vy * dt - scatto; n.spin += n.rota * dt * .6; n.piega += n.capriola * dt * .75;
    if (profilo && n.vy > 0) {
      const terra = A + 10 - profilo(n.x) + n.fondo;
      if (n.y > terra) { n.y = terra; n.posata = .001; n.quota = terra - A; n.piega = Math.cos(n.piega) < 0 ? Math.PI - caso(.7, 1.15) : caso(.7, 1.15); n.asse = caso(-.4, .4); }
    }
    return n.x > -80 && n.x < L + 80 && n.y < A + 80;
  });
}
function disegnaLibere() {
  for (const n of libere) {
    if (!n.posata) { aria.globalAlpha = 1; disegna(aria, n, n.x, n.y, n.r, dpr); continue; }
    const o = stringi((n.resta + 1.5 - n.posata) / 1.5, 0, 1), y = A + n.quota;
    aria.globalAlpha = .45 * o; disegna(aria, n, n.x + 1.5, y + 3, n.r * 1.05, dpr, petali[n.specie].ombra); aria.globalAlpha = o; disegna(aria, n, n.x, y, n.r, dpr);
  }
  aria.globalAlpha = 1;
}

/* ---------- Animazione ---------- */
let somma = 0, conta = 0, tettiT = 0;
function qualita(dt) {
  if (tempo < 2.5) return;
  somma += dt; if (++conta < 90) return;
  const media = somma / conta; somma = conta = 0;
  if (media > .024 && livello < 3) { livello++; misura(); }
  else if (media > .045) { ferma(); farfalle = []; libere = []; aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); } // computer troppo lento: restano i petali posati
}
function quadro(ora) {
  giro = requestAnimationFrame(quadro);
  const passato = (ora - prima) / 1000; if (passato < .01) return;
  prima = ora; const dt = Math.min(passato, .05); tempo += dt;
  if (passato < .25) qualita(passato);
  if (!giro) return;

  const scatto = scrollY - rottaY; rottaY = scrollY;
  const raffica = Math.max(0, onda(tempo * .17 + 11)) ** 1.4 * 190, brezza = 16 + onda(tempo * .08) * 26;
  const folte = scrollY > hero.offsetHeight * .75 ? .6 : 1, posabili = tetti.filter(t => t.tipo !== 'cubo' && visibile(t));
  const calo = Math.exp(-dt * 2), scia = performance.now() - topo.t < 90 ? Math.min(1, dt * 9) : 0;

  aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height);
  for (const f of volanti) {
    if (scia && f.piano < 2) {
      const dx = f.x - topo.x, dy = f.y - topo.y, d2 = dx * dx + dy * dy;
      if (d2 < 22500) { const k = (1 - d2 / 22500) * scia * f.z; f.ex += topo.vx * .32 * k; f.ey += topo.vy * .32 * k; }
    }
    f.ex *= calo; f.ey *= calo; f.fase += f.ritmo * dt;
    // Plana di lato inclinandosi e rallenta alla fine di ogni oscillazione; alcuni invece fanno le capriole.
    const c = Math.cos(f.fase), s = Math.sin(f.fase), vento = (brezza + raffica * (.7 + .5 * onda(f.y * .004 + tempo * .3))) * f.z, yPrima = f.y;
    f.x += (vento + (f.capriola ? 14 : 62) * c * f.z + f.ex) * dt;
    const cade = (f.vy * (f.capriola ? 1.1 : .62 + .75 * c * c) + f.ey) * dt; f.y += cade - scatto * f.z;
    f.spin += (f.rota + (f.capriola ? .4 : .55 * c) + raffica * .004) * dt;
    if (f.capriola) f.piega += f.capriola * dt * (1 + raffica * .006); else { f.piega = .75 + .62 * s; f.asse += (c * .55 - f.asse) * dt * 2; }
    if (f.piano === 1 && cade > 0 && f.vista > .3) for (const t of posabili) {
      const lx = f.x - t.x; if (lx < t.raggio * .5 || lx > t.w - t.raggio * .5 || t.pose.length > t.pieno * 1.15) continue;
      const quota = bordo(t) - 4, y0 = yPrima - scatto * f.z;
      if (y0 < quota && f.y >= quota && Math.random() < (t.tipo === 'nav' ? .25 : .7)) { adagia(t, lx, f); daCapo(f); break; }
    }
    const m = 70; if (f.x < -m) f.x += L + 2 * m; else if (f.x > L + m) f.x -= L + 2 * m;
    if (f.y > A + m) { if (Math.abs(scatto) < 2) daCapo(f); else f.y -= A + 2 * m; } else if (f.y < -140) f.y += A + 200;

    let meta = f.i / volanti.length < folte ? 1 : 0;
    if (meta) for (const r of testi) { const y = r.fisso ? f.y : f.y + scrollY; if (f.x > r.x && f.x < r.X && y > r.y && y < r.Y) { meta = f.piano === 1 ? .3 : .24; break; } }
    f.vista += (meta - f.vista) * Math.min(1, dt * 4);
    if (f.vista < .02) continue;
    aria.globalAlpha = f.a * f.vista; disegna(aria, f, f.x, f.y, f.r, dpr, f.piano === 2 ? petali[f.specie].sfocata : null);
  }
  muoviLibere(dt, scatto, brezza + raffica * .6); disegnaLibere(); muoviFarfalle(dt, scatto); disegnaFarfalle(); anima(dt);
  tettiT += dt;
  if (tettiT > .05) {
    for (const t of tetti) if (visibile(t)) { if (t.tipo !== 'cubo' && t.pose.length < t.pieno * .8 && Math.random() < .02) adagia(t, caso(t.raggio, t.w - t.raggio)); if (t.sporco) dipingi(t); }
    tettiT = 0; if (!stagione()) togli();
  }
}

/* ---------- Accensione, tasto e cambi della pagina ---------- */
function ferma() { cancelAnimationFrame(giro); giro = 0; }
function avvia() {
  ferma(); L = innerWidth; A = innerHeight; posa(); preparaScena(); posa();
  for (const t of tetti) if (t.w) dipingi(t);
  if (calmo.matches) { farfalle = []; libere = []; aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); return; }
  misura(); prima = performance.now(); rottaY = scrollY; tempo = somma = conta = 0; testa.batte = 3; testa.cambio = 0; farfalle = [farfalla(L * .62, A * .3)]; giro = requestAnimationFrame(quadro);
}
function scrivi() { radice.classList.toggle('fior-spenti', !accesa); tasto.title = accesa ? 'Spegni la primavera' : 'Accendi la primavera'; tasto.setAttribute('aria-label', tasto.title); }
let attesa = 0;
function togli() {
  ferma(); osserva.disconnect(); tema.disconnect(); removeEventListener('pointermove', muovi); removeEventListener('pointerdown', faiClic); removeEventListener('scroll', scorri); removeEventListener('resize', adatta);
  for (const e of [vetrina, tela, strato, tasto, stile, ...tetti.map(t => t.c)]) e.remove(); radice.style.removeProperty('--fior-tasto'); tetti.length = 0; accesa = false;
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
