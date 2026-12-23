/* Carnevale, solo in home. Compare da solo ogni anno dalla domenica prima del martedì grasso alla domenica dopo, estremi compresi: le date si ricavano dalla Pasqua.
   Coriandoli e stelle filanti in aria, posati sui pannelli e sul logo; in basso un tappeto di coriandoli e un giullare che segue il mouse, fissi nello schermo.
   Muovendo il mouse sui coriandoli posati si gonfia un palloncino che cresce; quando ci si ferma o si fa clic, scoppia.
   Con le animazioni ridotte resta tutto fermo. I canvas non ricevono clic e nessun elemento della home si sposta.
   Anteprima fuori stagione, solo in locale: ?festa=carnevale. Questo file va caricato prima di programmatore.js, halloween.js e neve.js. */
(() => {
const festa = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && new URLSearchParams(location.search).get('festa'), prova = festa === 'carnevale';
if (festa && !prova) return;
if (prova) { // finché si caricano gli script la data è un giorno di Carnevale: così gli altri effetti restano spenti
  const vera = Date.now, finta = new Date(2027, 1, 9, 12).getTime();
  Date.now = () => finta; addEventListener('DOMContentLoaded', () => { Date.now = vera; }, { once: true });
}
function pasqua(anno) { // calendario gregoriano
  const a = anno % 19, b = Math.floor(anno / 100), c = anno % 100, h = (19 * a + b - (b >> 2) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  return Date.UTC(anno, Math.floor(n / 31) - 1, n % 31 + 1);
}
const stagione = () => { if (prova) return true; const d = new Date(Date.now()), mancano = Math.round((pasqua(d.getFullYear()) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return mancano <= 49 && mancano >= 42; };
if (!stagione()) return;

const CHIAVE = 'domecose-home-carnevale', TAU = Math.PI * 2;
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
.cori-aria,.cori-tetto{pointer-events:none;transition:opacity .6s ease}
.cori-aria{position:fixed;inset:0;width:100%;height:100%;z-index:25}
.cori-tetti{position:absolute;top:0;left:0;width:100%;height:0;pointer-events:none}
.cori-tetto{position:absolute;left:0;top:0;max-width:none;z-index:10}
.cori-tetto.sopra{z-index:21}
.prism-tilt>.cori-tetto{transform:translateZ(1px)}
.cori-scena{position:fixed;left:0;right:0;bottom:-10px;height:0;z-index:22;pointer-events:none}
.cori-scena>*{position:absolute;left:0;bottom:0;max-width:none;transition:opacity .6s ease}
:root[data-theme=dark] .iconbtn.cori-tasto{background:linear-gradient(180deg,#ffffff2e,#ffffff0d 45%,#ffffff05),#1b376e;color:#eaf3ff}
html:not(.cori-spenti) .site-footer{border-bottom:var(--cori-fondo,0) solid transparent}
.site-footer{padding-right:var(--cori-tasto,0)}
.footer-top{flex-shrink:0}
html:not(.cori-spenti) .footer-info{padding-left:var(--cori-piede,0);line-height:var(--cori-riga,inherit)}
.cori-spenti :is(.cori-aria,.cori-tetto,.cori-scena>*){opacity:0!important}
.iconbtn.cori-tasto{position:fixed;right:18px;bottom:18px;z-index:30}
.cori-spenti .cori-tasto svg{opacity:.45}
@media print{.cori-scena,.cori-aria,.cori-tetti,.cori-tetto,.cori-tasto{display:none!important}}`;
document.head.append(stile);

const tela = crea('canvas', 'cori-aria', document.body), aria = tela.getContext('2d');
const strato = crea('div', 'cori-tetti', document.body);
tela.setAttribute('aria-hidden', 'true'); strato.setAttribute('aria-hidden', 'true');
const tasto = crea('button', 'iconbtn cori-tasto', document.body);
tasto.type = 'button';
tasto.innerHTML = '<svg class="dc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.500 7.500C6 5.500 9.500 6.500 12 8.500c2.500-2 6-3 9.500-1 .4 5.500-1.700 9.700-5.200 9.700-2.300 0-3-2.200-4.300-2.200s-2 2.200-4.300 2.200C4.200 17.200 2.100 13 2.500 7.500ZM6 11.700c1.200-1.300 2.800-1.200 3.800.2-1.300 1-2.800.9-3.800-.2ZM18 11.700c-1.200-1.300-2.800-1.200-3.800.2 1.300 1 2.800.9 3.800-.2Z"/></svg>';

let L = 0, A = 0, dpr = 1, chiaro = false, accesa = true, giro = 0, prima = 0, tempo = 0, livello = 0;
let volanti = [], nastri = [], lanci = [], libere = [], testi = [], rottaY = scrollY;

/* ---------- Coriandoli: dischetti, strisce e losanghe di carta, disegnati una volta sola con tre luci ---------- */
const TINTE = [['#ff5fa8', '#d81f78'], ['#ffd84a', '#f0a512'], ['#4fd2ff', '#1590d8'], ['#6fe08a', '#1fa85a'], ['#ff8f4a', '#e8561a'], ['#b48cff', '#7440dc'], ['#ff5a5a', '#cc1f38']];
const FORME = [g => g.arc(0, 0, .8, 0, TAU), g => g.rect(-.5, -.86, 1, 1.72), g => { g.moveTo(0, -.95); g.lineTo(.62, 0); g.lineTo(0, .95); g.lineTo(-.62, 0); g.closePath(); }];
const LATO = 64;
let carte = [];
function pagina(forma, [viva, scura], rovescio, luce) {
  const c = document.createElement('canvas'); c.width = c.height = LATO;
  const g = c.getContext('2d'), r = LATO / 2 * .96; g.translate(LATO / 2, LATO / 2); g.scale(r, r); g.beginPath(); forma(g);
  const s = g.createLinearGradient(-.6, -.8, .6, .9); s.addColorStop(0, rovescio ? scura : viva); s.addColorStop(.55, rovescio ? scura : viva); s.addColorStop(1, scura); g.fillStyle = s; g.fill();
  g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = .12; g.stroke(); g.restore();
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = ['rgba(30,6,50,.36)', 'rgba(0,0,0,0)', 'rgba(255,255,255,.26)'][luce]; g.fillRect(-1.1, -1.1, 2.2, 2.2);
  return c;
}
function sfoca(c) { // rimpicciolita e poi ingrandita: è una sfocatura che funziona in tutti i browser
  let da = c; for (const n of [48, 20, 11]) { const p = document.createElement('canvas'); p.width = p.height = n; const g = p.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(da, n * .1, n * .1, n * .8, n * .8); da = p; }
  const f = document.createElement('canvas'); f.width = f.height = 96; const g = f.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(da, 0, 0, 96, 96); return f;
}
function prepara() {
  chiaro = radice.dataset.theme === 'light';
  if (carte.length) return;
  for (const forma of FORME) for (const tinta of TINTE) {
    const luci = [0, 1, 2].map(l => pagina(forma, tinta, false, l));
    const ombra = document.createElement('canvas'); ombra.width = ombra.height = LATO; const g = ombra.getContext('2d'); g.drawImage(luci[0], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#160824'; g.fillRect(0, 0, LATO, LATO);
    carte.push({ luci, dietro: pagina(forma, tinta, true, 1), ombra, sfocata: sfoca(luci[1]) });
  }
}
// Un coriandolo nello spazio: `spin` gira sul suo piano, `piega` la inclina attorno all'asse `asse`. Di taglio diventa sottile, oltre si vede il rovescio.
function disegna(g, f, x, y, r, q, figura) {
  let k = Math.cos(f.piega); if (Math.abs(k) < .09) k = k < 0 ? -.09 : .09;
  const ca = Math.cos(f.asse), sa = Math.sin(f.asse), cs = Math.cos(f.spin), ss = Math.sin(f.spin), R = r * q;
  g.setTransform((ca * cs - sa * k * ss) * R, (sa * cs + ca * k * ss) * R, (-ca * ss - sa * k * cs) * R, (-sa * ss + ca * k * cs) * R, x * q, y * q);
  const v = Math.sin(f.piega) * ca, specie = carte[f.specie];
  g.drawImage(figura || (k < 0 ? specie.dietro : specie.luci[f.luce ?? (v > .4 ? 2 : v < -.55 ? 0 : 1)]), -1, -1, 2, 2);
}
const specieACaso = () => { const q = Math.random(); return (q < .5 ? 0 : q < .8 ? 1 : 2) * TINTE.length + Math.floor(Math.random() * TINTE.length); };
// Una stella filante: un nastro a spirale lungo la direzione `ang`. Prima i mezzi giri dietro, più scuri, poi quelli davanti.
function stella(g, n, q, alfa = 1, ombra) {
  const passi = 9, meta = Math.max(1, Math.round(n.giri * 2)), ca = Math.cos(n.ang), sa = Math.sin(n.ang), [viva, scura] = TINTE[n.tinta];
  g.setTransform(q, 0, 0, q, n.x * q, n.y * q); g.lineCap = 'butt'; g.lineJoin = 'round'; g.globalAlpha = alfa;
  const punto = u => { // u va da 0 a 1 lungo il nastro
    const a = n.fase + u * meta * Math.PI, R = n.R * (.55 + .45 * Math.sin(Math.min(1, u * 1.25 + .15) * Math.PI)), lungo = u * n.lungo + Math.sin(a) * R * .55, lato = Math.cos(a) * R + Math.sin(u * 5 + n.fase * .35) * (n.molle || 0) * u;
    return [ca * lungo - sa * lato, sa * lungo + ca * lato];
  };
  for (const davanti of [0, 1]) {
    g.beginPath();
    for (let m = 0; m <= meta; m++) { // ogni tratto va da un estremo all'altro della spirale
      const giro0 = Math.ceil(n.fase / Math.PI) + m, da = stringi(((giro0 - 1) * Math.PI - n.fase) / (meta * Math.PI), 0, 1), a = stringi((giro0 * Math.PI - n.fase) / (meta * Math.PI), 0, 1);
      if (a <= da || (giro0 & 1) !== davanti) continue;
      for (let i = 0; i <= passi; i++) { const [x, y] = punto(da + (a - da) * i / passi); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    }
    g.lineWidth = n.spesso; g.strokeStyle = ombra ? '#160824' : davanti ? viva : scura; g.stroke();
    if (davanti && !ombra) { g.lineWidth = n.spesso * .28; g.strokeStyle = 'rgba(255,255,255,.38)'; g.stroke(); }
  }
  g.globalAlpha = 1;
}
const tintaACaso = () => Math.floor(Math.random() * TINTE.length);

/* ---------- Foglie in aria ---------- */
function volante(i) {
  const q = (i * .618034) % 1, f = { i, specie: specieACaso(), x: caso(0, L), y: caso(-40, A), ex: 0, ey: 0, fase: caso(0, TAU), ritmo: caso(1.1, 1.9), asse: caso(-.5, .5), spin: caso(0, TAU), rota: caso(-.5, .5), piega: caso(0, TAU), capriola: caso(3, 8.5) * (Math.random() < .5 ? -1 : 1), vista: 0 };
  if (q < .42) Object.assign(f, { piano: 0, z: caso(.4, .6), r: caso(3.5, 5.5), vy: caso(34, 54), a: .85 });
  else if (q < .88) Object.assign(f, { piano: 1, z: caso(.85, 1.15), r: caso(6, 9.5), vy: caso(58, 92), a: 1 });
  else Object.assign(f, { piano: 2, z: caso(1.7, 2.3), r: caso(17, 30), vy: caso(130, 185), a: caso(.32, .48) });
  return f;
}
// Le stelle filanti in aria ricominciano da capo; quelle del palloncino si srotolano, cadono e spariscono.
const nastro = () => ({ x: caso(20, L - 20), y: caso(-A * .3, A), tinta: tintaACaso(), ang: Math.PI / 2 + caso(-.25, .25), base: Math.PI / 2, fase: caso(0, TAU), gira: caso(1.6, 3) * (Math.random() < .5 ? -1 : 1), giri: caso(5, 8), R: caso(7, 11), spesso: caso(4, 6), lungo: caso(90, 170), molle: caso(6, 16), vy: caso(34, 58), ritmo: caso(.5, .9), vista: 0 });
function popola() {
  const lento = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const n = Math.round(stringi(L * A / 8200, 40, 190) * (lento ? .7 : 1) * [1, .7, .45, .3][livello]);
  const m = Math.round(stringi(L / 240, 2, 7) * [1, .7, .45, .3][livello]);
  while (nastri.length < m) nastri.push(nastro()); if (nastri.length > m) nastri.length = m;
  while (volanti.length < n) volanti.push(volante(volanti.length));
  volanti.length = n;
}
function misura() {
  L = innerWidth; A = innerHeight; dpr = Math.min(devicePixelRatio || 1, [2, 1.5, 1, 1][livello]);
  tela.width = Math.round(L * dpr); tela.height = Math.round(A * dpr);
  for (const f of volanti) { f.x = caso(0, L); f.y = caso(-40, A); }
  nastri = []; popola();
}
function daCapo(f) { f.x = caso(-40, L + 40); f.y = -30 - caso(0, 90); f.ex = f.ey = 0; f.vista = 0; f.specie = specieACaso(); }

/* ---------- Foglie posate su pannelli, barra e logo ---------- */
const SOPRA = 46, SOTTO = 20, tetti = [];
function tetto(el, tipo) {
  const c = crea('canvas', 'cori-tetto', tipo === 'nav' ? nav : tipo === 'cubo' ? cubo : strato);
  c.setAttribute('aria-hidden', 'true');
  tetti.push({ el, tipo, c, g: c.getContext('2d'), w: 0, x: 0, y: 0, seme: caso(0, 200), pose: [], stelle: [], pieno: 0, sporco: true });
}
tetto(nav, 'nav'); pannelli.forEach(p => tetto(p, 'pannello')); if (cubo) tetto(cubo, 'cubo');
// Quanto è più basso il bordo vicino agli angoli arrotondati.
const curva = (t, x) => { const k = Math.max(0, t.raggio - Math.min(x, t.w - x)); return t.raggio - Math.sqrt(Math.max(0, t.raggio * t.raggio - k * k)); };
function adagia(t, x, f = {}) {
  const piccolo = t.tipo === 'nav' ? .72 : L <= 650 ? .8 : 1, r = Math.min(f.r || 99, caso(5, 8.5) * piccolo);
  const piega = caso(.85, 1.3), vicine = t.pose.filter(p => Math.abs(p.x - x) < r * .8).length;
  const p = { x, r, specie: f.specie ?? specieACaso(), spin: f.spin ?? caso(0, TAU), asse: caso(-.3, .3), piega: Math.random() < .2 ? Math.PI - piega : piega, luce: scegli([1, 1, 2]) };
  p.y = curva(t, x) - r * Math.cos(piega) * .55 - Math.min(9, vicine * 1.7) * piccolo + caso(0, 3); t.pose.push(p); t.sporco = true;
}
function modella(t, w) {
  t.w = w; t.raggio = t.tipo === 'cubo' ? w * .29 : parseFloat(getComputedStyle(t.el).borderTopLeftRadius) || 20; t.pose = [];
  t.pieno = Math.round(w / (t.tipo === 'nav' ? 15 : L <= 650 ? 7 : 8));
  if (t.tipo === 'cubo') return ammucchia(t, w);
  const orlo = t.raggio * .45;
  for (let i = 0, giri = 0; i < t.pieno && giri < 4000; giri++) { // a mucchietti: fitte in alcuni punti, rade in altri
    const x = caso(orlo, w - orlo); if (Math.random() > .08 + .92 * stringi(.42 + 1.1 * onda(t.seme + x / 85), 0, 1) ** 1.6) continue;
    adagia(t, x); i++;
  }
  // Stelle filanti cadute lungo il bordo.
  t.stelle = Array.from({ length: t.tipo === 'nav' ? 1 + (w > 700) : Math.max(1, Math.round(w / 330)) }, () => { const lungo = caso(50, 120) * (t.tipo === 'nav' ? .7 : 1), R = t.tipo === 'nav' ? 4 : caso(5, 7.5); return { x: caso(t.raggio, Math.max(t.raggio, w - t.raggio - lungo)), y: -R * .7 + 1, tinta: tintaACaso(), ang: caso(-.03, .03), fase: caso(0, TAU), giri: lungo / 13, R, spesso: caso(3.2, 4.4), lungo }; });
  telaio(t, w, SOPRA + SOTTO);
}
function telaio(t, w, alto) {
  const q = Math.min(devicePixelRatio || 1, 2); t.q = q; t.c.width = Math.round(w * q); t.c.height = Math.round(alto * q);
  t.c.style.width = w + 'px'; t.c.style.height = t.c.height / q + 'px'; t.sporco = true;
}
// Sul logo grande: un mucchio di coriandoli che segue la curva del bordo, con due stelle filanti che scendono sulla faccia.
function ammucchia(t, w) {
  const n = 190, u = w / 270;
  for (let i = 0; i < n; i++) {
    const z = i / n, s = stringi((Math.random() + Math.random() + Math.random()) / 3 * 1.5 - .25, .02, .98), x = w * (.12 + .76 * s);
    const colmo = 24 * u * Math.exp(-(((s - .42) / .22) ** 2)) + 9 * u * Math.exp(-(((s - .8) / .11) ** 2)), piega = caso(.3, 1.15);
    t.pose.push({ x, r: caso(5, 8.5) * u, y: curva(t, x) + 2 * u - colmo * (1 - z) + caso(-2, 3) * u, specie: specieACaso(), spin: caso(0, TAU), asse: (x / w - .5) + caso(-.4, .4), piega, luce: scegli(z < .3 ? [0, 1] : [1, 1, 2]) });
  }
  for (let i = 0; i < 9; i++) { const x = w * caso(.2, .8); t.pose.push({ x, r: caso(5, 7) * u, y: curva(t, x) + caso(9, 26) * u, specie: specieACaso(), spin: caso(0, TAU), asse: caso(-.3, .3), piega: caso(.2, .7), luce: 1 }); }
  t.stelle = [[.27, 0, 62], [.66, 2, 48], [.4, 5, 34]].map(([s, tinta, lungo]) => ({ x: w * s, y: curva(t, w * s) - 6 * u, tinta, ang: Math.PI / 2 + caso(-.2, .2), fase: caso(0, TAU), giri: lungo / 11, R: 6 * u, spesso: 4 * u, lungo: lungo * u, molle: 5 * u }));
  telaio(t, w, SOPRA + t.raggio * .55 + 74 * u);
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
  radice.style.setProperty('--cori-tasto', piede && innerWidth > 650 ? Math.max(0, Math.round(piede.getBoundingClientRect().right - tasto.offsetLeft + 12)) + 'px' : '0px');
  scorri();
}
const bordo = t => t.tipo === 'nav' ? t.y : t.y - scrollY;
const visibile = t => { if (!t.w) return false; if (t.tipo === 'cubo') return scrollY < hero.offsetHeight + 160; const y = bordo(t); return y > -20 && y < A + 30; };
function dipingi(t) {
  const { g, q } = t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, t.c.width, t.c.height);
  for (const p of t.pose) {
    g.globalAlpha = chiaro ? .2 : .42; disegna(g, p, p.x + 1.5, p.y + SOPRA + 2.5, p.r * 1.03, q, carte[p.specie].ombra);
    g.globalAlpha = 1; disegna(g, p, p.x, p.y + SOPRA, p.r, q);
  }
  for (const n of t.stelle) { stella(g, { ...n, x: n.x + 1.5, y: n.y + SOPRA + 2.5 }, q, chiaro ? .16 : .4, true); stella(g, { ...n, y: n.y + SOPRA }, q); }
  t.sporco = false;
}

/* ---------- Mouse: vento e palloncino ----------
   I coriandoli sfiorati finiscono in un palloncino legato al puntatore; più ci si muove, più ne raccoglie e si gonfia.
   Quando il mouse si ferma, o con un clic, scoppia: coriandoli e stelle filanti volano ovunque e cadono nel tappeto. */
const topo = { x: 0, y: 0, vx: 0, vy: 0, t: 0, mosso: 0 };
const MASSIMO = 34, FERMO = 260, palla = { x: 0, y: 0, vx: 0, vy: 0, tinta: 0, lato: 1 };
let botti = [];
let gira = [], largo = 0, strada = 0;
function solleva(f, x, y) {
  if (!gira.length) { palla.x = topo.x; palla.y = topo.y - 26; palla.vx = palla.vy = 0; palla.tinta = tintaACaso(); largo = 6; }
  const n = { specie: f.specie, x, y, r: f.r, cresce: f.cresce || f.r, spin: f.spin, asse: f.asse, piega: f.piega, vx: topo.vx * .12, vy: -40, giro: Math.atan2((y - topo.y) * 2, x - topo.x), quota: caso(-1, 1), passo: caso(.8, 1.25), rota: caso(-3, 3), capriola: caso(2.5, 6) * (Math.random() < .5 ? -1 : 1), fase: caso(0, TAU), posata: 0, resta: caso(6, 11), fondo: caso(4, 26) };
  if (gira.length < MASSIMO) gira.push(n); else spargi(n);
}
function spargi(n) { n.r = n.cresce; if (libere.length > 190) libere.shift(); n.vx += caso(-40, 40); libere.push(n); }
function apri() {
  if (!gira.length) return;
  const { x, y } = palla, forza = .5 + .5 * stringi(largo / 52, 0, 1), altri = Math.round(gira.length * 2.2);
  for (let i = 0; i < altri; i++) solleva({ specie: specieACaso(), r: caso(5, 9), spin: caso(0, TAU), asse: caso(-.5, .5), piega: caso(0, TAU) }, x, y);
  for (const n of [...gira, ...libere.slice(-altri)]) {
    const a = caso(0, TAU), v = caso(160, 860) * forza; n.x = x + Math.cos(a) * largo * .6; n.y = y + Math.sin(a) * largo * .6; n.vx = Math.cos(a) * v; n.vy = Math.sin(a) * v - 170 * forza;
  }
  for (const n of gira.splice(0)) spargi(n);
  for (let i = 0; i < Math.round(largo / 9); i++) { const a = -Math.PI / 2 + caso(-1.5, 1.5), v = caso(260, 620) * forza; lanci.push({ x, y, tinta: tintaACaso(), ang: a, fase: caso(0, TAU), gira: caso(4, 8) * (Math.random() < .5 ? -1 : 1), giri: caso(5, 8), R: caso(6, 10), spesso: caso(4, 5.5), lungo: 8, pieno: caso(70, 130), molle: 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vita: 0 }); }
  botti.push({ x, y, r: largo, tinta: palla.tinta, vita: 0 }); testa.festa = tempo + 1.6; largo = strada = 0;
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
  if (Math.abs(dx) + Math.abs(dy) > 1) topo.mosso = ora;
  // Strada facendo il vento porta altre carte: più a lungo ci si muove, più il palloncino cresce.
  if (gira.length && (strada += Math.hypot(dx, dy)) > 46 && gira.length < MASSIMO) { strada = 0; solleva({ specie: specieACaso(), r: 1, cresce: caso(5, 8.5), spin: caso(0, TAU), asse: caso(-.5, .5), piega: caso(0, TAU) }, e.clientX, e.clientY); }
  topo.x = e.clientX; topo.y = e.clientY; topo.t = ora;
}
const faiClic = () => { if (gira.length) apri(); }; // il clic arriva comunque alla pagina
function muoviPalla(dt) {
  if (!gira.length) return;
  if (performance.now() - topo.mosso > FERMO) return apri();
  largo += (9 + gira.length * 1.3 - largo) * (1 - Math.exp(-dt * 7));
  // Il palloncino insegue il puntatore come tirato da un filo elastico.
  // Sta sempre dritto sopra il puntatore; se in alto non c'è posto si sposta di fianco, senza capovolgersi né uscire dallo schermo.
  const alto = largo * 1.08 + 8, sopra = topo.y - largo - 24, stretto = stringi((alto - sopra) / (largo + 24), 0, 1), Y = Math.max(alto, sopra);
  if (topo.x > L - largo * 2 - 40) palla.lato = -1; else if (topo.x < largo * 2 + 40) palla.lato = 1;
  const X = topo.x + palla.lato * Math.sin(stretto * Math.PI / 2) * (largo + 20); palla.vx += (X - palla.x) * 190 * dt; palla.vy += (Y - palla.y) * 190 * dt; const freno = Math.exp(-dt * 15); palla.vx *= freno; palla.vy *= freno; palla.x += palla.vx * dt; palla.y += palla.vy * dt;
  for (const n of gira) {
    n.r += (n.cresce - n.r) * (1 - Math.exp(-dt * 5)); n.giro += dt * 3.2 * n.passo * Math.sign(n.rota); const d = largo * .72 * Math.sqrt(Math.abs(n.quota)), k = 1 - Math.exp(-dt * 48);
    n.x += (palla.x + Math.cos(n.giro) * d - n.x) * k; n.y += (palla.y + Math.sin(n.giro * 1.31 + n.fase) * d * .9 - n.y) * k; n.spin += n.rota * dt; n.piega += n.capriola * dt;
  }
}
function disegnaPalla() {
  if (!gira.length) return;
  const [viva, scura] = TINTE[palla.tinta], r = largo, tira = stringi(Math.hypot(palla.vx, palla.vy) / 2600, 0, .16), a = Math.atan2(palla.vy, palla.vx), trema = gira.length >= MASSIMO ? Math.sin(tempo * 55) * .9 : 0;
  aria.globalAlpha = 1; aria.setTransform(dpr, 0, 0, dpr, 0, 0); aria.strokeStyle = chiaro ? '#5a4a7a' : '#ffffffb0'; aria.lineWidth = 1.2;
  aria.beginPath(); aria.moveTo(palla.x, palla.y + r * 1.1); aria.quadraticCurveTo(palla.x + Math.sin(tempo * 7) * 5, Math.max((palla.y + topo.y) / 2 + r * .5, palla.y + r * 1.1 + 22), topo.x, topo.y); aria.stroke();
  aria.translate(palla.x + trema, palla.y); aria.rotate(a); aria.scale(1 + tira, 1 - tira); aria.rotate(-a); aria.scale(1, 1.08);
  const g = aria.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); g.addColorStop(0, viva + '40'); g.addColorStop(.62, viva + '73'); g.addColorStop(1, scura + 'd9');
  aria.fillStyle = scura; aria.beginPath(); aria.moveTo(0, r * .96); aria.lineTo(-4 - r * .05, (r + 6)); aria.lineTo(4 + r * .05, (r + 6)); aria.fill();
  aria.fillStyle = g; aria.beginPath(); aria.arc(0, 0, r, 0, TAU); aria.fill();
  aria.fillStyle = 'rgba(255,255,255,.75)'; aria.beginPath(); aria.ellipse(-r * .42, -r * .46, r * .2, r * .11, -.8, 0, TAU); aria.fill();
  aria.strokeStyle = 'rgba(255,255,255,.35)'; aria.lineWidth = Math.max(1, r * .05); aria.beginPath(); aria.arc(0, 0, r * .84, .3, 1.3); aria.stroke();
}
function disegnaBotti(dt) {
  botti = botti.filter(b => (b.vita += dt * 3.6) < 1);
  for (const b of botti) {
    const e = 1 - (1 - b.vita) ** 3; aria.setTransform(dpr, 0, 0, dpr, b.x * dpr, b.y * dpr); aria.globalAlpha = 1 - b.vita; aria.lineCap = 'round'; aria.lineWidth = 3.5 * (1 - b.vita) + .5; aria.strokeStyle = TINTE[b.tinta][0];
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .2, da = b.r * (.7 + e * 1.1), fin = b.r * (1 + e * 1.7) + 8; aria.beginPath(); aria.moveTo(Math.cos(a) * da, Math.sin(a) * da); aria.lineTo(Math.cos(a) * fin, Math.sin(a) * fin); aria.stroke(); }
  }
}
function muoviNastri(dt, scatto, vento) {
  for (const n of nastri) {
    n.fase += n.gira * dt; if (n.fase < 0) n.fase += TAU * 4; n.x += (vento * .6 + Math.sin(tempo * n.ritmo + n.giri) * 24) * dt; n.y += n.vy * dt - scatto * .8; n.ang = n.base + .28 * Math.sin(tempo * n.ritmo * 1.4 + n.R);
    if (n.y > A + 20 || n.y < -A * .7 || n.x > L + 90 || n.x < -90) Object.assign(n, nastro(), { y: -n.lungo - caso(20, 260) });
    const [x, y] = [n.x + Math.cos(n.ang) * n.lungo * .5, n.y + Math.sin(n.ang) * n.lungo * .5], Y = y + scrollY; let meta = 1; for (const r of testi) if (x > r.x && x < r.X && (r.fisso ? y > r.y && y < r.Y : Y > r.y - 30 && Y < r.Y + 30)) { meta = .2; break; }
    n.vista += (meta - n.vista) * Math.min(1, dt * 4); if (n.vista > .02) stella(aria, n, dpr, n.vista);
  }
  lanci = lanci.filter(n => {
    n.vita += dt; n.fase += n.gira * dt; if (n.fase < 0) n.fase += TAU * 4; n.lungo += (n.pieno - n.lungo) * (1 - Math.exp(-dt * 6)); n.vx *= Math.exp(-dt * 2.4); n.vy = n.vy * Math.exp(-dt * 2.4) + 230 * dt; n.x += n.vx * dt; n.y += n.vy * dt - scatto;
    let d = Math.PI / 2 - n.ang; n.ang += d * (1 - Math.exp(-dt * 1.3)); // all'inizio punta verso fuori, poi pende
    stella(aria, n, dpr, stringi((A + 10 - n.y) / 90, 0, 1)); return n.y < A + 10 && n.vita < 9;
  });
}

/* ---------- In basso: tappeto di coriandoli e giullare ----------
   Il tappeto si dipinge una volta sola, dal fondo al primo piano. Il giullare è in WebGL e si ridisegna solo quando cambia.
   Senza WebGL resta il tappeto. Il piè di pagina passa dietro al tappeto, che resta fermo. */
const GIULLARE = `precision highp float;
uniform vec2 misura,sguardo;uniform float chiaro,ciglia,balla,riso;
mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float unisci(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cono(vec3 p,vec3 a,vec3 b,float r,float q){vec3 u=p-a,v=b-a;float h=clamp(dot(u,v)/dot(v,v),0.,1.);return length(u-v*h)-mix(r,q,h);}
vec2 meno(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 capo(vec3 p){p-=vec3(0,.98,0);p.xz=gira(-sguardo.x*.62)*p.xz;p.yz=gira(sguardo.y*.38)*p.yz;p.xy=gira(balla*.07)*p.xy;return p;}
float corno(vec3 p,vec3 a,vec3 b,vec3 c,float r){return unisci(cono(p,a,b,r,r*.66),cono(p,b,c,r*.66,r*.26),.07);}
vec2 scena(vec3 w){
  vec3 t=capo(w);
  float viso=length(t*vec3(1.,.98,1.))-.5;
  vec2 r=vec2(viso,1.);
  r=meno(r,vec2(length(t-vec3(0.,-.045,.5))-.082,8.));
  // cappello a tre punte
  float o=.10*balla;
  float base=max(length(t-vec3(0,.02,-.02))-.545,.17-t.y+t.z*.22);
  float sx=corno(t,vec3(-.2,.34,0),vec3(-.66,.68+o,-.02),vec3(-.92,.24+o*1.6,.06),.25);
  float dx=corno(t,vec3(.2,.34,0),vec3(.66,.68-o,-.02),vec3(.92,.24-o*1.6,.06),.25);
  float su=corno(t,vec3(0,.36,-.04),vec3(-.04+o*.6,.86,-.08),vec3(.2+o*1.6,1.10,.02),.24);
  float c=unisci(unisci(sx,dx,.06),unisci(su,base,.08),.06);
  float quale=su<min(sx,dx)&&su<base+.06?4.:t.x<0.?2.:3.;
  r=meno(r,vec2(c,quale));
  vec3 f=t;f.y-=.18+t.z*.22;r=meno(r,vec2(length(vec2(length(f.xz)-.525,f.y))-.062,5.));
  r=meno(r,vec2(min(length(t-vec3(-.94,.15+o*1.6,.07)),min(length(t-vec3(.94,.15-o*1.6,.07)),length(t-vec3(.27+o*1.6,1.13,.03))))-.105,5.));
  // gorgiera a pieghe e corpo
  float a=atan(w.x,w.z),d=length(w.xz);
  vec3 g=w-vec3(0,.43,0);g.y+=.055*sin(a*13.)*smoothstep(.2,.6,d);
  r=meno(r,vec2((length(vec2(max(d-.46,0.),g.y*1.5))-.13)*.6,6.));
  r=meno(r,vec2(length((w-vec3(0,.0,0))*vec3(1.,1.05,1.15))-.5,7.));
  return r;
}
float occhio(vec2 q){q.y/=max(.1,ciglia);return length(q*vec2(1.,.86))-.082;}
void main(){
  vec2 s=(gl_FragCoord.xy/misura-vec2(.5,0.))*vec2(2.34*misura.x/misura.y,2.34);
  vec3 o=vec3(s.x,s.y+.0+.36,4.),v=normalize(vec3(0.,-.1,-1.));
  float t=0.;vec2 q;bool preso=false;
  for(int i=0;i<96;i++){q=scena(o+v*t);if(q.x<.0022){preso=true;break;}t+=q.x*.86;if(t>6.)break;}
  if(!preso){gl_FragColor=vec4(0);return;}
  vec3 w=o+v*t;vec2 e=vec2(.004,-.004);
  vec3 n=normalize(e.xyy*scena(w+e.xyy).x+e.yyx*scena(w+e.yyx).x+e.yxy*scena(w+e.yxy).x+e.xxx*scena(w+e.xxx).x);
  vec3 l=normalize(vec3(-.58,.7,.6));
  float ombra=1.,k=.05;for(int i=0;i<18;i++){float h=scena(w+n*.02+l*k).x;ombra=min(ombra,9.*h/k);k+=clamp(h,.03,.2);if(ombra<.02||k>2.2)break;}ombra=clamp(ombra,0.,1.);
  float occ=clamp(1.-1.5*((.08-scena(w+n*.08).x)+.6*(.2-scena(w+n*.2).x)),.3,1.);
  vec3 h=capo(w),c=vec3(1.,.80,.64);float m=q.y,lucido=.12;
  if(m<1.5&&h.z>0.){
    vec2 f=h.xy;float x=abs(f.x);
    c=mix(c,vec3(1.,.48,.50),.75*smoothstep(.12,.02,length(vec2(x-.31,f.y+.14))));
    // mascherina con le punte verso l'alto
    float alto=.125+.24*x*x+.30*max(0.,x-.25),basso=-.075+.16*smoothstep(.10,.0,x)-.10*sin(clamp((x-.06)/.4,0.,1.)*3.14)+.34*max(0.,x-.34);
    float ma=max(f.y-alto,basso-f.y);
    c=mix(c,vec3(1.,.80,.25),smoothstep(.022,.012,ma));c=mix(c,vec3(.22,.07,.42),smoothstep(.0,-.010,ma));
    vec2 oc=vec2(x-.19,f.y-.035);float d=occhio(oc);
    c=mix(c,vec3(1.),smoothstep(.006,-.006,d));
    vec2 pu=vec2(f.x-sign(f.x)*.19-sguardo.x*.035,f.y-.035+sguardo.y*.035);
    float pp=max(length(pu)-.049,d);c=mix(c,vec3(.06,.03,.12),smoothstep(.006,-.006,pp));c=mix(c,vec3(1.),smoothstep(.006,-.004,max(length(pu-vec2(-.017,.02))-.015,d)));
    // sorriso, che si apre quando è contento
    vec2 b=f-vec2(0.,-.13);float arco=length(b)-.20;float linea=max(abs(arco)-.014,b.y+.045);
    float aperta=max(arco,b.y+.085);aperta=mix(1.,aperta,step(.5,riso));
    c=mix(c,vec3(.55,.05,.14),smoothstep(.006,-.006,min(linea,aperta)));
    c=mix(c,vec3(1.,.5,.52),smoothstep(.006,-.006,max(aperta,length(b-vec2(0.,-.21))-.09)));
  }
  if(m>1.5)c=vec3(.95,.16,.52);
  if(m>2.5)c=vec3(.10,.60,.95);
  if(m>3.5)c=vec3(1.,.76,.14);
  if(m>4.5){c=vec3(1.,.72,.20);lucido=1.;}
  if(m>5.5){c=mix(vec3(1.),vec3(.98,.86,.97),.5);lucido=.05;}
  if(m>6.5){vec2 z=vec2(atan(w.x,w.z)*2.2,w.y*3.);z=vec2(z.x+z.y,z.x-z.y);float p=mod(floor(z.x)+2.*floor(z.y),3.);c=p<.5?vec3(.95,.16,.52):p<1.5?vec3(.10,.60,.95):vec3(1.,.76,.14);}
  if(m>7.5){c=vec3(1.,.26,.26);lucido=.8;}
  float dif=clamp(dot(n,l)*.82+.18,0.,1.)*mix(.22,1.,ombra);
  vec3 sole=mix(vec3(.96,.95,.95),vec3(1.03,1.,.97),chiaro),cielo=mix(vec3(.34,.36,.62),vec3(.64,.68,.82),chiaro);
  vec3 u=c*(sole*dif*.86+cielo*(.62+.38*n.y)*occ);
  float orlo=pow(1.-max(0.,dot(n,-v)),3.);
  u+=orlo*max(0.,n.x+.1)*vec3(1.,.55,.3)*mix(.45,.12,chiaro)+orlo*max(0.,-n.x)*vec3(.4,.6,1.)*mix(.35,.1,chiaro);
  if(m<1.5)u+=c*vec3(.20,.12,.06);
  u+=lucido*.75*pow(max(0.,dot(reflect(v,n),l)),26.)*ombra;
  gl_FragColor=vec4(pow(clamp(u,0.,1.),vec3(.93)),1.);
}`;
const vetrina = crea('div', 'cori-scena', document.body);
vetrina.setAttribute('aria-hidden', 'true');
const [tappeto, buffo, davanti] = ['', 'cori-buffo', ''].map(c => crea('canvas', c, vetrina));
const forno = document.createElement('canvas');
let gl = null, disegno = null, scenaPronta = false, scenaL = 0, profilo = null, buffoX = 0, buffoL = 0, buffoA = 0, buffoT = 0, vivo = false;
const testa = { x: .25, y: 0, mx: .25, my: 0, ciglia: 1, batte: 3, cambio: 0, riso: 0, fiamma: 0, festa: 0, firma: '' };

function programma(sorgente) {
  const p = gl.createProgram();
  for (const [tipo, testo] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, sorgente]]) {
    const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p;
}
function accendi() {
  const q = Math.min(devicePixelRatio || 1, 2) * 2, W = Math.round(buffoL * q), H = Math.round(buffoA * q);
  if (forno.width !== W || forno.height !== H) { forno.width = W; forno.height = H; }
  gl.viewport(0, 0, W, H); gl.useProgram(disegno); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const u = (nome, ...v) => gl[`uniform${v.length}f`](gl.getUniformLocation(disegno, nome), ...v);
  u('misura', W, H); u('sguardo', testa.x, testa.y); u('chiaro', chiaro ? 1 : 0); u('ciglia', testa.ciglia); u('balla', testa.fiamma); u('riso', testa.riso > .45 ? 1 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const g = buffo.getContext('2d'); g.clearRect(0, 0, buffo.width, buffo.height); g.drawImage(forno, 0, 0, buffo.width, buffo.height);
}
function allestisci() {
  const stretto = L <= 900, w = radice.clientWidth, h = 104, q = Math.min(devicePixelRatio || 1, 2), qm = Math.min(q, 4096 / w), scala = stretto ? .8 : 1;
  scenaL = w; buffoA = stretto ? 102 : 148; buffoL = Math.round(buffoA * .98); buffoX = stretto ? 58 : stringi((w - 1190) / 4 + 50, 78, 130);
  for (const c of [tappeto, davanti]) { c.width = Math.round(w * qm); c.height = Math.round(h * qm); c.style.width = w + 'px'; c.style.height = h + 'px'; }
  buffo.width = Math.round(buffoL * q); buffo.height = Math.round(buffoA * q);
  buffo.style.cssText = `width:${buffoL}px;height:${buffoA}px;left:${buffoX - buffoL / 2}px;bottom:24px`;
  const seme = caso(0, 200), alto = x => (28 + 9 * onda(seme + x / 150) + 5 * onda(seme + 60 + x / 47) + 13 * Math.exp(-(((x - buffoX) / (buffoL * .8)) ** 2)) + 15 * Math.exp(-(w - x) / 90)) * scala + 8;
  const g = tappeto.getContext('2d'), v = davanti.getContext('2d');
  // Terra scura sotto le carte, così non restano buchi.
  g.setTransform(qm, 0, 0, qm, 0, 0); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, h - alto(x) + 13); g.lineTo(w, h); g.closePath(); g.fillStyle = chiaro ? '#6a3aa8' : '#24114a'; g.fill();
  const n = Math.round(w / .62);
  for (let i = 0; i < n; i++) {
    const z = i / n, x = caso(-8, w + 8), cima = alto(x), r = (6.5 + 3.5 * z + caso(-1.2, 1.5)) * scala, y = h - cima * (1 - z ** 1.35) + caso(-3, 3), piega = caso(.35, 1.2);
    const f = { specie: specieACaso(), spin: caso(0, TAU), asse: caso(-.45, .45), piega: Math.random() < .16 ? Math.PI - piega : piega, luce: Math.random() < .22 + .2 * z ? 2 : Math.random() < .28 ? 0 : 1 };
    if (i % 90 === 45) { const n = { x, y: y - 2, tinta: tintaACaso(), ang: caso(-.15, .15), fase: caso(0, TAU), giri: caso(5, 9), R: caso(5, 8) * scala, spesso: 4 * scala, lungo: caso(60, 120) * scala }; for (const c of z > .42 ? [g, v] : [g]) { stella(c, { ...n, y: n.y + 3 }, qm, .4, true); stella(c, n, qm); } }
    for (const c of z > .42 ? [g, v] : [g]) { c.globalAlpha = chiaro ? .3 : .5; disegna(c, f, x + 1.5, y + 3, r * 1.06, qm, carte[f.specie].ombra); c.globalAlpha = 1; disegna(c, f, x, y, r, qm); }
  }
  for (const c of [g, v]) { // più scuro verso il basso
    c.setTransform(qm, 0, 0, qm, 0, 0); c.globalCompositeOperation = 'source-atop'; const s = c.createLinearGradient(0, h - 52, 0, h);
    s.addColorStop(0, 'rgba(18,6,40,0)'); s.addColorStop(1, chiaro ? 'rgba(50,14,90,.28)' : 'rgba(14,6,34,.6)'); c.fillStyle = s; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
  }
  profilo = alto;
  if (gl) accendi();
  const info = piede?.querySelector('.footer-info');
  if (info) { // sugli schermi larghi la scritta del piè di pagina parte a destra della buffo
    const rientro = m => radice.style.setProperty('--cori-piede', m + 'px');
    rientro(0); radice.style.removeProperty('--cori-riga'); const alta = info.offsetHeight;
    if (w > 650 && gl) {
      rientro(Math.max(0, Math.round(buffoX + buffoL * .56 - piede.getBoundingClientRect().left))); const righe = [...info.querySelectorAll('a')].map(a => a.getBoundingClientRect().top);
      if (info.offsetHeight > alta || Math.max(...righe) - Math.min(...righe) > 4) radice.style.setProperty('--cori-riga', '2.9'); // se va a capo, righe ben staccate
    }
  }
  liberaPiede(scenaL <= 650 && gl ? [tappeto, davanti, buffo] : [tappeto, davanti]);
}
function preparaScena() {
  if (scenaPronta) return;
  try {
    gl = forno.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (gl) {
      disegno = programma(GIULLARE); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
  } catch (e) { gl = null; }
  if (!gl) { buffo.remove(); }
  allestisci(); scenaPronta = true; setTimeout(provaScheda, 600);
}
function provaScheda() { // se la scheda grafica è lenta la buffo resta ferma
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
  radice.style.setProperty('--cori-fondo', '0px'); let manca = 0;
  for (const a of piede.querySelectorAll('a')) {
    const b = a.getBoundingClientRect(), vuoto = radice.scrollHeight - scrollY - b.bottom;
    for (let x = Math.max(0, Math.floor(b.left / 6)); x <= Math.min(n - 1, Math.floor(b.right / 6)); x++) manca = Math.max(manca, cima(x) + 8 - vuoto);
  }
  radice.style.setProperty('--cori-fondo', Math.ceil(manca) + 'px');
}
// Il giullare segue il mouse; se ci si avvicina, o quando scoppia il palloncino, ride e fa ballare i sonagli.
function anima(dt) {
  if (!gl || !vivo || (buffoT += dt) < .04) return;
  dt = buffoT; buffoT = 0;
  const cx = buffoX, cy = A - buffoA * .55, dx = topo.x - cx, dy = topo.y - cy, fermo = performance.now() - topo.t > 3500, vicino = !fermo && Math.hypot(dx, dy) < 150;
  if (!fermo) { testa.mx = stringi(dx / 460, -1, 1); testa.my = stringi(dy / 460, -.8, .3); }
  else if (tempo > testa.cambio) { testa.cambio = tempo + caso(2.5, 6); testa.mx = caso(-.2, .9); testa.my = caso(-.5, .1); }
  const k = 1 - Math.exp(-dt * 5); testa.x += (testa.mx - testa.x) * k; testa.y += (testa.my - testa.y) * k; testa.riso += ((vicino || tempo < testa.festa ? 1 : 0) - testa.riso) * (1 - Math.exp(-dt * 9));
  if (tempo > testa.batte + .14) testa.batte = tempo + caso(2.2, 6); testa.ciglia = tempo > testa.batte ? .12 : 1;
  testa.fiamma = Math.round((testa.riso * Math.sin(tempo * 11) + (1 - testa.riso) * .18 * Math.sin(tempo * 1.7)) * 40) / 40;
  const firma = [testa.x, testa.y, testa.riso, testa.ciglia, testa.fiamma].map(n => n.toFixed(2)).join();
  if (firma !== testa.firma) { testa.firma = firma; accendi(); }
}

/* ---------- Foglie che cadono dal palloncino e si posano nel tappeto ---------- */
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
    aria.globalAlpha = .45 * o; disegna(aria, n, n.x + 1.5, y + 3, n.r * 1.05, dpr, carte[n.specie].ombra); aria.globalAlpha = o; disegna(aria, n, n.x, y, n.r, dpr);
  }
  aria.globalAlpha = 1; for (const n of gira) disegna(aria, n, n.x, n.y, n.r, dpr);
  disegnaPalla();
}

/* ---------- Animazione ---------- */
let somma = 0, conta = 0, tettiT = 0;
function qualita(dt) {
  if (tempo < 2.5) return;
  somma += dt; if (++conta < 90) return;
  const media = somma / conta; somma = conta = 0;
  if (media > .024 && livello < 3) { livello++; misura(); }
  else if (media > .045) { ferma(); gira = []; lanci = []; libere = []; aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); } // computer troppo lento: restano i coriandoli posati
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
      if (f.piano === 1 && gira.length > 2 && gira.length < MASSIMO && f.vista > .5 && (f.x - palla.x) ** 2 + (f.y - palla.y) ** 2 < (largo + 22) ** 2) { solleva(f, f.x, f.y); daCapo(f); continue; } // il palloncino raccoglie anche quelle che cadono
      if (d2 < 22500) { const k = (1 - d2 / 22500) * scia * f.z; f.ex += topo.vx * .32 * k; f.ey += topo.vy * .32 * k; }
    }
    f.ex *= calo; f.ey *= calo; f.fase += f.ritmo * dt;
    // Ogni coriandolo fa le capriole mentre scende.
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
    aria.globalAlpha = f.a * f.vista; disegna(aria, f, f.x, f.y, f.r, dpr, f.piano === 2 ? carte[f.specie].sfocata : null);
  }
  muoviPalla(dt); muoviLibere(dt, scatto, brezza + raffica * .5); muoviNastri(dt, scatto, brezza + raffica); disegnaLibere(); disegnaBotti(dt); anima(dt);
  tettiT += dt;
  if (tettiT > .05) {
    for (const t of tetti) if (visibile(t)) { if (t.tipo !== 'cubo' && t.pose.length < t.pieno * .8 && !gira.length && Math.random() < .012) adagia(t, caso(t.raggio, t.w - t.raggio)); if (t.sporco) dipingi(t); }
    tettiT = 0; if (!stagione()) togli();
  }
}

/* ---------- Accensione, tasto e cambi della pagina ---------- */
function ferma() { cancelAnimationFrame(giro); giro = 0; }
function avvia() {
  ferma(); L = innerWidth; A = innerHeight; posa(); preparaScena(); posa();
  for (const t of tetti) if (t.w) dipingi(t);
  if (calmo.matches) { gira = []; lanci = []; libere = []; aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); return; }
  misura(); prima = performance.now(); rottaY = scrollY; tempo = somma = conta = 0; testa.batte = 3; testa.cambio = testa.festa = 0; giro = requestAnimationFrame(quadro);
}
function scrivi() { radice.classList.toggle('cori-spenti', !accesa); tasto.title = accesa ? 'Spegni i coriandoli' : 'Accendi i coriandoli'; tasto.setAttribute('aria-label', tasto.title); }
let attesa = 0;
function togli() {
  ferma(); osserva.disconnect(); tema.disconnect(); removeEventListener('pointermove', muovi); removeEventListener('pointerdown', faiClic); removeEventListener('scroll', scorri); removeEventListener('resize', adatta);
  for (const e of [vetrina, tela, strato, tasto, stile, ...tetti.map(t => t.c)]) e.remove(); radice.style.removeProperty('--cori-tasto'); tetti.length = 0; accesa = false;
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
