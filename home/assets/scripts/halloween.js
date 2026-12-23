/* Foglie di Halloween, solo in home. Compaiono da sole ogni anno dal 15 ottobre al 2 novembre, estremi compresi.
   Foglie su tre piani di profondità che ondeggiano e si girano, foglie posate sui pannelli e sul logo,
   in basso un tappeto di foglie e una zucca accesa che segue il mouse, sempre fissi nello schermo.
   Passando il mouse sulle foglie posate si alza un mulinello che cresce; quando ci si ferma o si fa clic, le foglie cadono nel tappeto.
   Con le animazioni ridotte resta tutto fermo. I canvas non ricevono clic e nessun elemento della home si sposta.
   Anteprima fuori stagione, solo in locale: aggiungere ?festa=halloween all'indirizzo. Questo file va caricato prima di neve.js. */
(() => {
const prova = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && new URLSearchParams(location.search).get('festa') === 'halloween';
if (prova) { // finché si caricano gli script la data è il 31 ottobre: così la neve, se è la sua stagione, resta spenta
  const vera = Date.now, finta = new Date(new Date().getFullYear(), 9, 31, 12).getTime();
  Date.now = () => finta; addEventListener('DOMContentLoaded', () => { Date.now = vera; }, { once: true });
}
const stagione = () => { if (prova) return true; const d = new Date(Date.now()), mese = d.getMonth(), giorno = d.getDate(); return mese === 9 ? giorno >= 15 : mese === 10 && giorno <= 2; };
if (!stagione()) return;

const CHIAVE = 'domecose-home-halloween', TAU = Math.PI * 2;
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
.foglie-aria,.foglie-tetto{pointer-events:none;transition:opacity .6s ease}
.foglie-aria{position:fixed;inset:0;width:100%;height:100%;z-index:25}
.foglie-tetti{position:absolute;top:0;left:0;width:100%;height:0;pointer-events:none}
.foglie-tetto{position:absolute;left:0;top:0;max-width:none;z-index:10}
.foglie-tetto.sopra{z-index:21}
.prism-tilt>.foglie-tetto{transform:translateZ(1px)}
.foglie-scena{position:fixed;left:0;right:0;bottom:-10px;height:0;z-index:22;pointer-events:none}
.foglie-scena>*{position:absolute;left:0;bottom:0;max-width:none;transition:opacity .6s ease}
.foglie-scena .foglie-lume{transition:none;border-radius:50%;background:radial-gradient(closest-side,#ffa53c9c,#ff7a1f4d 42%,#ff6a1000);mix-blend-mode:screen}
:root[data-theme=light] .foglie-lume{background:radial-gradient(closest-side,#ffb0528c,#ff9a3c33 45%,#ff8a2000);mix-blend-mode:normal}
:root[data-theme=dark] .iconbtn.foglie-tasto{background:linear-gradient(180deg,#ffffff2e,#ffffff0d 45%,#ffffff05),#1b376e;color:#eaf3ff}
html:not(.foglie-spente) .site-footer{border-bottom:var(--foglie-fondo,0) solid transparent}
.site-footer{padding-right:var(--foglie-tasto,0)}
.footer-top{flex-shrink:0}
html:not(.foglie-spente) .footer-info{padding-left:var(--foglie-piede,0);line-height:var(--foglie-riga,inherit)}
.foglie-spente :is(.foglie-aria,.foglie-tetto,.foglie-scena>*){opacity:0!important}
.iconbtn.foglie-tasto{position:fixed;right:18px;bottom:18px;z-index:30}
.foglie-spente .foglie-tasto svg{opacity:.45}
@media print{.foglie-scena,.foglie-aria,.foglie-tetti,.foglie-tetto,.foglie-tasto{display:none!important}}`;
document.head.append(stile);

const tela = crea('canvas', 'foglie-aria', document.body), aria = tela.getContext('2d');
const strato = crea('div', 'foglie-tetti', document.body);
tela.setAttribute('aria-hidden', 'true'); strato.setAttribute('aria-hidden', 'true');
const tasto = crea('button', 'iconbtn foglie-tasto', document.body);
tasto.type = 'button';
tasto.innerHTML = '<svg class="dc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500 14 6.300 16.200 5.200 15.700 9.500 18.300 7.700 19 9.500 21.700 9.300 20.500 12 21.700 13.200 16.600 16.300 17 18 12 17.300 7 18 7.400 16.300 2.300 13.200 3.500 12 2.300 9.300 5 9.500 5.700 7.700 8.300 9.500 7.800 5.200 10 6.300ZM12 21.700V11.500M12 14.800l3-2.600M12 14.800l-3-2.600"/></svg>';

let L = 0, A = 0, dpr = 1, chiaro = false, accesa = true, giro = 0, prima = 0, tempo = 0, livello = 0;
let volanti = [], libere = [], testi = [], rottaY = scrollY;

/* ---------- Le foglie: disegnate una volta sola, con venature, macchie e tre luci ---------- */
const TINTE = [['#f0a02c', '#c9571a', '#7a2a10'], ['#e8622a', '#b7301a', '#6a1712'], ['#f6c647', '#dc8f22', '#8a4a12'], ['#cf4a26', '#8e2418', '#4d1110'], ['#d8904a', '#a05a26', '#5a2e14'], ['#c9b045', '#8f8a2c', '#4f4a18']];
const specchia = m => [...m, ...m.slice().reverse().filter(([x]) => x > 0).map(([x, y]) => [-x, y])];
function lamina(fa, n) { const m = []; for (let i = 0; i <= n; i++) { const t = i / n; m.push([Math.max(0, fa(t)), -.92 + t * 1.42]); } m[0][0] = 0; return m; }
const FORME = [
  { // acero
    punte: true, base: .3, punti: specchia([[0, -.95], [.1, -.68], [.25, -.72], [.2, -.36], [.47, -.6], [.53, -.46], [.82, -.5], [.71, -.27], [.88, -.13], [.47, .1], [.52, .25], [.14, .2], [0, .3]]),
    vene: [[0, -.88], [.72, -.42], [-.72, -.42], [.46, .19], [-.46, .19]], rametti: [[0, -.2, .17, -.55], [0, -.2, -.17, -.55], [.32, -.04, .74, -.15], [-.32, -.04, -.74, -.15]]
  },
  { // quercia
    base: .5, punti: specchia(lamina(t => .5 * Math.sin(Math.PI * Math.min(1, t ** .85)) ** .7 * (.7 + .3 * Math.cos(TAU * (t * 4.1 - .35))), 44)),
    vene: [[0, -.86]], rametti: [-.55, -.2, .14].flatMap(y => [[0, y + .16, .36, y - .06], [0, y + .16, -.36, y - .06]])
  },
  { // faggio, con il bordo seghettato
    base: .5, punti: specchia(lamina(t => .54 * Math.sin(Math.PI * t ** 1.12) ** .95 + .022 * (t * 13 % 1) * (t < .96 ? 1 : 0), 78)),
    vene: [[0, -.88]], rametti: [-.5, -.28, -.06, .16].flatMap(y => [[0, y + .2, .38, y - .06], [0, y + .2, -.38, y - .06]])
  }
];
const LATO = 128;
let foglie = [];
function pagina(forma, [viva, scura, orlo], rovescio, luce, macchie) {
  const c = document.createElement('canvas'); c.width = c.height = LATO;
  const g = c.getContext('2d'), r = LATO / 2 * .94; g.translate(LATO / 2, LATO / 2); g.scale(r, r); g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = orlo; g.lineWidth = .05; g.beginPath(); g.moveTo(0, forma.base - .06); g.quadraticCurveTo(.02, .7, .13, .95); g.stroke();
  g.beginPath();
  forma.punti.forEach(([x, y], i, v) => {
    if (!i) return g.moveTo(x, y);
    const [a, b] = v[i - 1]; if (forma.punte) g.quadraticCurveTo((a + x) / 2 * .95, (b + y) / 2 * .97 - .008, x, y); else g.lineTo(x, y);
  });
  g.closePath();
  const s = g.createRadialGradient(0, .1, .05, 0, -.1, .98); s.addColorStop(0, viva); s.addColorStop(.45, viva); s.addColorStop(.85, scura); s.addColorStop(1, orlo);
  g.fillStyle = s; g.fill(); g.save(); g.clip();
  for (const [x, y, d, a, buia] of macchie) { const m = g.createRadialGradient(x, y, 0, x, y, d); m.addColorStop(0, buia ? orlo : viva); m.addColorStop(1, (buia ? orlo : viva) + '00'); g.globalAlpha = a; g.fillStyle = m; g.fillRect(x - d, y - d, d * 2, d * 2); }
  g.globalAlpha = 1; g.fillStyle = 'rgba(40,8,0,.2)'; g.fillRect(0, -1, 1, 2); // metà in ombra: la foglia sembra piegata lungo la nervatura
  const b = forma.base;
  for (const [colore, sposta, spesso] of [['rgba(50,14,4,.42)', .018, 1.25], [rovescio ? 'rgba(255,240,205,.8)' : 'rgba(255,222,150,.72)', 0, 1]]) {
    g.strokeStyle = colore; g.lineWidth = .036 * spesso; g.beginPath(); for (const [x, y] of forma.vene) { g.moveTo(sposta, b); g.quadraticCurveTo(x * .4 + sposta, b + (y - b) * .5, x + sposta, y); } g.stroke();
    g.lineWidth = .02 * spesso; g.beginPath(); for (const [x, y, X, Y] of forma.rametti) { g.moveTo(x + sposta, y); g.quadraticCurveTo((x + X) / 2 + sposta, (y + Y) / 2 + .03, X + sposta, Y); } g.stroke();
  }
  g.restore(); g.strokeStyle = orlo; g.globalAlpha = .6; g.lineWidth = .025; g.stroke(); g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = rovescio ? 'rgba(226,190,140,.34)' : ['rgba(26,8,14,.44)', 'rgba(0,0,0,0)', 'rgba(255,214,130,.24)'][luce]; g.fillRect(-1.1, -1.1, 2.2, 2.2);
  return c;
}
function sfoca(c) { // rimpicciolita e poi ingrandita: è una sfocatura che funziona in tutti i browser
  let da = c; for (const n of [48, 20, 11]) { const p = document.createElement('canvas'); p.width = p.height = n; const g = p.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(da, n * .1, n * .1, n * .8, n * .8); da = p; }
  const f = document.createElement('canvas'); f.width = f.height = 96; const g = f.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(da, 0, 0, 96, 96); return f;
}
function prepara() {
  chiaro = radice.dataset.theme === 'light';
  if (foglie.length) return;
  for (const forma of FORME) for (const tinta of TINTE) {
    const macchie = Array.from({ length: 16 }, (_, i) => [caso(-.7, .7), caso(-.8, .4), caso(.06, .3), caso(.15, .5), i % 3 > 0]);
    const luci = [0, 1, 2].map(l => pagina(forma, tinta, false, l, macchie));
    const ombra = document.createElement('canvas'); ombra.width = ombra.height = LATO; const g = ombra.getContext('2d'); g.drawImage(luci[0], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#120509'; g.fillRect(0, 0, LATO, LATO);
    foglie.push({ luci, dietro: pagina(forma, tinta, true, 1, macchie), ombra, sfocata: sfoca(luci[1]) });
  }
}
// Una foglia nello spazio: `spin` gira sul suo piano, `piega` la inclina attorno all'asse `asse`. Di taglio diventa sottile, oltre si vede il rovescio.
function disegna(g, f, x, y, r, q, figura) {
  let k = Math.cos(f.piega); if (Math.abs(k) < .09) k = k < 0 ? -.09 : .09;
  const ca = Math.cos(f.asse), sa = Math.sin(f.asse), cs = Math.cos(f.spin), ss = Math.sin(f.spin), R = r * q;
  g.setTransform((ca * cs - sa * k * ss) * R, (sa * cs + ca * k * ss) * R, (-ca * ss - sa * k * cs) * R, (-sa * ss + ca * k * cs) * R, x * q, y * q);
  const v = Math.sin(f.piega) * ca, specie = foglie[f.specie];
  g.drawImage(figura || (k < 0 ? specie.dietro : specie.luci[f.luce ?? (v > .4 ? 2 : v < -.55 ? 0 : 1)]), -1, -1, 2, 2);
}
const specieACaso = () => { const q = Math.random(); return (q < .45 ? 0 : q < .72 ? 1 : 2) * TINTE.length + Math.floor(Math.random() * (Math.random() < .8 ? 5 : 6)); };

/* ---------- Foglie in aria ---------- */
function volante(i) {
  const q = (i * .618034) % 1, f = { i, specie: specieACaso(), x: caso(0, L), y: caso(-40, A), ex: 0, ey: 0, fase: caso(0, TAU), ritmo: caso(1.1, 1.9), asse: caso(-.5, .5), spin: caso(0, TAU), rota: caso(-.5, .5), piega: caso(0, TAU), capriola: Math.random() < .28 ? caso(2, 4.2) * (Math.random() < .5 ? -1 : 1) : 0, vista: 0 };
  if (q < .42) Object.assign(f, { piano: 0, z: caso(.4, .6), r: caso(8, 12), vy: caso(30, 46), a: .8 });
  else if (q < .88) Object.assign(f, { piano: 1, z: caso(.85, 1.15), r: caso(14, 23), vy: caso(50, 76), a: 1 });
  else Object.assign(f, { piano: 2, z: caso(1.7, 2.3), r: caso(34, 58), vy: caso(115, 160), a: caso(.32, .48) });
  return f;
}
function popola() {
  const lento = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const n = Math.round(stringi(L * A / 19000, 18, 92) * (lento ? .7 : 1) * [1, .7, .45, .3][livello]);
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

/* ---------- Foglie posate su pannelli, barra e logo ---------- */
const SOPRA = 46, SOTTO = 20, tetti = [];
function tetto(el, tipo) {
  const c = crea('canvas', 'foglie-tetto', tipo === 'nav' ? nav : tipo === 'cubo' ? cubo : strato);
  c.setAttribute('aria-hidden', 'true');
  tetti.push({ el, tipo, c, g: c.getContext('2d'), w: 0, x: 0, y: 0, seme: caso(0, 200), pose: [], pieno: 0, sporco: true });
}
tetto(nav, 'nav'); pannelli.forEach(p => tetto(p, 'pannello')); if (cubo) tetto(cubo, 'cubo');
// Quanto è più basso il bordo vicino agli angoli arrotondati.
const curva = (t, x) => { const k = Math.max(0, t.raggio - Math.min(x, t.w - x)); return t.raggio - Math.sqrt(Math.max(0, t.raggio * t.raggio - k * k)); };
function adagia(t, x, f = {}) {
  const piccolo = t.tipo === 'nav' ? .72 : L <= 650 ? .8 : 1, r = Math.min(f.r || 99, caso(10.5, 17.5) * piccolo);
  const piega = caso(.85, 1.3), vicine = t.pose.filter(p => Math.abs(p.x - x) < r * .8).length;
  const p = { x, r, specie: f.specie ?? specieACaso(), spin: f.spin ?? caso(0, TAU), asse: caso(-.3, .3), piega: Math.random() < .2 ? Math.PI - piega : piega, luce: scegli([1, 1, 2]) };
  p.y = curva(t, x) - r * Math.cos(piega) * .55 - Math.min(9, vicine * 2.4) * piccolo + caso(0, 3); t.pose.push(p); t.sporco = true;
}
function modella(t, w) {
  t.w = w; t.raggio = t.tipo === 'cubo' ? w * .29 : parseFloat(getComputedStyle(t.el).borderTopLeftRadius) || 20; t.pose = [];
  t.pieno = Math.round(w / (t.tipo === 'nav' ? 34 : L <= 650 ? 17 : 19));
  if (t.tipo === 'cubo') return ammucchia(t, w);
  const orlo = t.raggio * .45;
  for (let i = 0, giri = 0; i < t.pieno && giri < 4000; giri++) { // a mucchietti: fitte in alcuni punti, rade in altri
    const x = caso(orlo, w - orlo); if (Math.random() > .08 + .92 * stringi(.42 + 1.1 * onda(t.seme + x / 85), 0, 1) ** 1.6) continue;
    adagia(t, x); i++;
  }
  telaio(t, w, SOPRA + SOTTO);
}
function telaio(t, w, alto) {
  const q = Math.min(devicePixelRatio || 1, 2); t.q = q; t.c.width = Math.round(w * q); t.c.height = Math.round(alto * q);
  t.c.style.width = w + 'px'; t.c.style.height = t.c.height / q + 'px'; t.sporco = true;
}
// Sul logo grande: un cumulo folto che segue la curva del bordo, più alto da una parte, con qualche foglia che scivola sulla faccia.
function ammucchia(t, w) {
  const n = 58, u = w / 270;
  for (let i = 0; i < n; i++) {
    const z = i / n, s = stringi((Math.random() + Math.random() + Math.random()) / 3 * 1.5 - .25, .02, .98), x = w * (.13 + .74 * s);
    const colmo = 21 * u * Math.exp(-(((s - .4) / .24) ** 2)) + 7 * u * Math.exp(-(((s - .8) / .12) ** 2)), piega = caso(.45, 1.12), pende = (x / w - .5) * 1.5;
    t.pose.push({ x, r: caso(10, 17) * u, y: curva(t, x) + 3 * u - colmo * (1 - z) + caso(-2, 3) * u, specie: specieACaso(), spin: caso(0, TAU), asse: pende * Math.abs(pende) + caso(-.3, .3), piega: Math.random() < .15 ? Math.PI - piega : piega, luce: scegli(z < .35 ? [0, 1] : [1, 1, 2]) });
  }
  for (const [s, giu, r] of [[.24, 17, 14], [.47, 15, 16], [.71, 18, 13]]) t.pose.push({ x: w * s, r: r * u, y: curva(t, w * s) + giu * u, specie: specieACaso(), spin: Math.PI + caso(-.7, .7), asse: caso(-.3, .3), piega: caso(.25, .6), luce: 1 });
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
  radice.style.setProperty('--foglie-tasto', piede && innerWidth > 650 ? Math.max(0, Math.round(piede.getBoundingClientRect().right - tasto.offsetLeft + 12)) + 'px' : '0px');
  scorri();
}
const bordo = t => t.tipo === 'nav' ? t.y : t.y - scrollY;
const visibile = t => { if (!t.w) return false; if (t.tipo === 'cubo') return scrollY < hero.offsetHeight + 160; const y = bordo(t); return y > -20 && y < A + 30; };
function dipingi(t) {
  const { g, q } = t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, t.c.width, t.c.height);
  for (const p of t.pose) {
    g.globalAlpha = chiaro ? .2 : .42; disegna(g, p, p.x + 1.5, p.y + SOPRA + 2.5, p.r * 1.03, q, foglie[p.specie].ombra);
    g.globalAlpha = 1; disegna(g, p, p.x, p.y + SOPRA, p.r, q);
  }
  t.sporco = false;
}

/* ---------- Mouse: vento, foglie sollevate e mulinello ----------
   Le foglie posate che il mouse sfiora gli girano intorno; muovendosi se ne aggiungono altre e il mulinello si allarga.
   Quando il mouse si ferma, o con un clic, il mulinello si apre e le foglie cadono nel tappeto. */
const topo = { x: 0, y: 0, vx: 0, vy: 0, t: 0, mosso: 0 };
const MASSIMO = 26, FERMO = 230;
let gira = [], largo = 0, strada = 0;
function solleva(f, x, y) {
  const n = { specie: f.specie, x, y, r: f.r, cresce: f.cresce || f.r, spin: f.spin, asse: f.asse, piega: f.piega, vx: topo.vx * .12, vy: -40, giro: Math.atan2((y - topo.y) * 2, x - topo.x), quota: caso(-1, 1), passo: caso(.8, 1.25), rota: caso(-3, 3), capriola: caso(2.5, 6) * (Math.random() < .5 ? -1 : 1), fase: caso(0, TAU), posata: 0, resta: caso(6, 11), fondo: caso(4, 26) };
  if (gira.length < MASSIMO) gira.push(n); else spargi(n);
}
function spargi(n) { n.r = n.cresce; if (libere.length > 80) libere.shift(); n.vx += caso(-70, 70); n.vy -= caso(20, 120); libere.push(n); }
function apri() {
  for (const n of gira) { n.vx = -Math.sin(n.giro) * caso(60, 190) + Math.cos(n.giro) * 90; n.vy = -caso(60, 210); spargi(n); }
  gira = []; largo = strada = 0;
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
  // Strada facendo il vento porta altre foglie: più a lungo ci si muove, più il mulinello cresce.
  if (gira.length && (strada += Math.hypot(dx, dy)) > 60 && gira.length < MASSIMO) { strada = 0; solleva({ specie: specieACaso(), r: 1, cresce: caso(11, 18), spin: caso(0, TAU), asse: caso(-.5, .5), piega: caso(0, TAU) }, e.clientX, e.clientY); }
  topo.x = e.clientX; topo.y = e.clientY; topo.t = ora;
}
const faiClic = () => { if (gira.length) apri(); }; // il clic arriva comunque alla pagina
function muoviMulinello(dt) {
  if (!gira.length) return;
  if (performance.now() - topo.mosso > FERMO) return apri();
  largo += (20 + gira.length * 2.3 - largo) * (1 - Math.exp(-dt * 6));
  const molla = 1 - Math.exp(-dt * 20);
  for (const n of gira) {
    n.r += (n.cresce - n.r) * (1 - Math.exp(-dt * 5)); n.giro += dt * (7.5 - largo * .035) * n.passo;
    const d = largo * (.75 + .3 * n.passo) * (1 + .22 * n.quota), x = topo.x + Math.cos(n.giro) * d, y = topo.y - 6 + Math.sin(n.giro) * d * .42 - n.quota * largo * .5;
    n.x += (x - n.x) * molla; n.y += (y - n.y) * molla; n.spin += n.rota * dt; n.piega += n.capriola * dt;
  }
}

/* ---------- In basso: tappeto di foglie e zucca ----------
   Il tappeto si dipinge una volta sola, dal fondo al primo piano. La zucca è in WebGL e si ridisegna solo quando cambia.
   Senza WebGL resta il tappeto. Il piè di pagina passa dietro al tappeto, che resta fermo. */
const ZUCCA = `precision highp float;
uniform vec2 misura,sguardo;uniform float chiaro,ciglia,fiamma,riso;
mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float caso(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rumore(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(caso(i),caso(i+vec2(1,0)),f.x),mix(caso(i+vec2(0,1)),caso(i+vec2(1,1)),f.x),f.y);}
float faccia(vec2 q){
  vec2 e=vec2(abs(q.x)-.33,q.y-.17);e.y-=e.x*.28;e.y=(e.y+.02)/max(.1,ciglia);
  float o=max(-e.y-.09,dot(vec2(abs(e.x+.02),e.y),vec2(.80,.60))-.115)*max(.3,ciglia);
  vec2 n=q-vec2(0.,.0);float d=min(o,max(-n.y-.055,dot(vec2(abs(n.x),n.y),vec2(.83,.55))-.04));
  vec2 m=vec2(q.x/(1.08+.1*riso),q.y+.035-.03*riso);
  float b=max(length(m-vec2(0.,.10))-.5,.6+.0-length(m-vec2(0.,.42)));
  float su=max(abs(abs(m.x)-.17)-.055,-(m.y+.255+.04*riso));
  float giu=max(abs(m.x)-.06,m.y+.30);
  b=max(b,-min(su,giu));
  return min(d,b);
}
vec3 locale(vec3 p){p.y-=.55;p.xz=gira(-sguardo.x*.6)*p.xz;p.yz=gira(sguardo.y*.32)*p.yz;return p;}
float buccia(vec3 p){
  float r=length(p.xz),a=atan(p.x,p.z);
  float solco=1.-pow(abs(cos(a*5.+.25*sin(a*2.))),.55);
  return length(vec2(r-.36,p.y*1.06))-.555+.085*solco*smoothstep(.05,.5,r)+.004*sin(p.y*19.+a*7.)*sin(a*23.);
}
vec2 scena(vec3 w){
  vec3 p=locale(w);float d=buccia(p),guscio=max(d,-(d+.12));
  guscio=max(guscio,-max(faccia(p.xy),.12-p.z));
  vec2 r=vec2(guscio*.62,d<-.012?2.:1.);
  vec3 g=p-vec3(.0,.36,0.);g.x-=.34*g.y*g.y;float h=clamp(g.y/.42,0.,1.),an=atan(g.z,g.x);
  float gambo=max(length(g.xz)-mix(.13,.075,smoothstep(0.,.6,h))-.012*cos(an*6.)-.03*smoothstep(.85,1.,h),abs(g.y-.18)-.23);
  if(gambo*.7<r.x)r=vec2(gambo*.7,3.);
  return r;
}
void main(){
  vec2 s=(gl_FragCoord.xy/misura-vec2(.5,0.))*vec2(1.78*misura.x/misura.y,1.78);
  vec3 o=vec3(s.x,s.y-.05+.42,3.),v=normalize(vec3(0.,-.14,-1.));
  float t=0.;vec2 q;bool preso=false;
  for(int i=0;i<110;i++){q=scena(o+v*t);if(q.x<.0022){preso=true;break;}t+=q.x;if(t>5.)break;}
  if(!preso){gl_FragColor=vec4(0);return;}
  vec3 w=o+v*t,p=locale(w);vec2 e=vec2(.004,-.004);
  vec3 n=normalize(e.xyy*scena(w+e.xyy).x+e.yyx*scena(w+e.yyx).x+e.yxy*scena(w+e.yxy).x+e.xxx*scena(w+e.xxx).x);
  float d=buccia(p);vec3 c;
  if(q.y>1.5&&q.y<2.5){
    float dentro=smoothstep(.01,.12,-d),lume=1.15-.55*length((p-vec3(0.,-.18,0.))*vec3(.8,.9,.7));
    c=mix(vec3(1.,.42,.06),vec3(1.,.80,.30),dentro*clamp(lume+.25,0.,1.));
    c=mix(c,vec3(1.,.96,.72),dentro*smoothstep(.38,.0,length((p.xy-vec2(0.,-.12))*vec2(1.2,.8)))*.8);
    c*=(.45+.65*fiamma)*mix(.78,1.12,clamp(lume,0.,1.));
  }else{
    vec3 l=normalize(vec3(-.6,.72,.5));
    float ombra=1.,k=.05;for(int i=0;i<16;i++){float h=scena(w+n*.02+l*k).x;ombra=min(ombra,9.*h/k);k+=clamp(h,.03,.16);if(ombra<.02||k>1.6)break;}ombra=clamp(ombra,0.,1.);
    float occ=clamp(1.-2.4*(.1-scena(w+n*.1).x/.62)*1.3,.3,1.);
    float a=atan(p.x,p.z),solco=1.-pow(abs(cos(a*5.+.25*sin(a*2.))),.55);
    if(q.y<1.5){c=mix(vec3(1.,.47,.09),vec3(.74,.22,.03),clamp(solco*1.2+.35*rumore(vec2(a*9.,p.y*3.)),0.,1.));c=mix(c,vec3(1.,.66,.22),.35*rumore(vec2(a*26.,p.y*5.+4.))*(1.-solco));}
    else c=mix(vec3(.40,.44,.17),vec3(.24,.20,.09),rumore(vec2(atan(p.z,p.x)*8.,p.y*6.)));
    float dif=clamp(dot(n,l)*.85+.15,0.,1.)*mix(.18,1.,ombra);
    vec3 sole=mix(vec3(.98,.95,.93),vec3(1.05,1.,.95),chiaro),cielo=mix(vec3(.30,.32,.58),vec3(.66,.66,.74),chiaro);
    vec3 u=c*(sole*dif*.95+cielo*(.55+.4*n.y)*occ);
    float orlo=pow(1.-max(0.,dot(n,-v)),3.);
    u+=orlo*max(0.,-n.x)*vec3(.35,.5,1.)*mix(.4,.12,chiaro)+orlo*max(0.,n.x)*vec3(1.,.5,.2)*.35;
    u+=pow(max(0.,dot(reflect(v,n),l)),22.)*ombra*vec3(1.,.9,.75)*(q.y<1.5?.34:.05);
    if(q.y<1.5&&p.z>.0)u+=vec3(1.,.42,.06)*exp(-max(0.,faccia(p.xy))*17.)*.42*fiamma;
    c=u;
  }
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.94)),1.);
}`;
const vetrina = crea('div', 'foglie-scena', document.body);
vetrina.setAttribute('aria-hidden', 'true');
const [tappeto, zucca, davanti] = ['', 'foglie-zucca', ''].map(c => crea('canvas', c, vetrina)), lume = crea('div', 'foglie-lume', vetrina);
const forno = document.createElement('canvas');
let gl = null, disegno = null, scenaPronta = false, scenaL = 0, profilo = null, zuccaX = 0, zuccaL = 0, zuccaA = 0, zuccaT = 0, vivo = false;
const testa = { x: .25, y: 0, mx: .25, my: 0, ciglia: 1, batte: 3, cambio: 0, riso: 0, fiamma: 1, colpo: 0, firma: '' };

function programma(sorgente) {
  const p = gl.createProgram();
  for (const [tipo, testo] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, sorgente]]) {
    const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p;
}
function accendi() {
  const q = Math.min(devicePixelRatio || 1, 2) * 2, W = Math.round(zuccaL * q), H = Math.round(zuccaA * q);
  if (forno.width !== W || forno.height !== H) { forno.width = W; forno.height = H; }
  gl.viewport(0, 0, W, H); gl.useProgram(disegno); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const u = (nome, ...v) => gl[`uniform${v.length}f`](gl.getUniformLocation(disegno, nome), ...v);
  u('misura', W, H); u('sguardo', testa.x, testa.y); u('chiaro', chiaro ? 1 : 0); u('ciglia', testa.ciglia); u('fiamma', testa.fiamma); u('riso', testa.riso);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const g = zucca.getContext('2d'); g.clearRect(0, 0, zucca.width, zucca.height); g.drawImage(forno, 0, 0, zucca.width, zucca.height);
  lume.style.opacity = (.35 + .5 * testa.fiamma).toFixed(3);
}
function allestisci() {
  const stretto = L <= 900, w = radice.clientWidth, h = 104, q = Math.min(devicePixelRatio || 1, 2), qm = Math.min(q, 4096 / w), scala = stretto ? .8 : 1;
  scenaL = w; zuccaA = stretto ? 84 : 122; zuccaL = Math.round(zuccaA * 1.26); zuccaX = stretto ? 58 : stringi((w - 1190) / 4 + 50, 78, 130);
  for (const c of [tappeto, davanti]) { c.width = Math.round(w * qm); c.height = Math.round(h * qm); c.style.width = w + 'px'; c.style.height = h + 'px'; }
  zucca.width = Math.round(zuccaL * q); zucca.height = Math.round(zuccaA * q);
  zucca.style.cssText = `width:${zuccaL}px;height:${zuccaA}px;left:${zuccaX - zuccaL / 2}px;bottom:22px`;
  lume.style.cssText = `width:${zuccaL * 2.1}px;height:${zuccaA * 1.25}px;left:${zuccaX - zuccaL * 1.05}px;bottom:${-zuccaA * .3}px`;
  const seme = caso(0, 200), alto = x => (28 + 9 * onda(seme + x / 150) + 5 * onda(seme + 60 + x / 47) + 13 * Math.exp(-(((x - zuccaX) / (zuccaL * .8)) ** 2)) + 15 * Math.exp(-(w - x) / 90)) * scala + 8;
  const g = tappeto.getContext('2d'), v = davanti.getContext('2d');
  // Terra scura sotto le foglie, così non restano buchi.
  g.setTransform(qm, 0, 0, qm, 0, 0); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, h - alto(x) + 13); g.lineTo(w, h); g.closePath(); g.fillStyle = chiaro ? '#7d3f1c' : '#341611'; g.fill();
  const n = Math.round(w / 1.25);
  for (let i = 0; i < n; i++) {
    const z = i / n, x = caso(-8, w + 8), cima = alto(x), r = (11 + 7 * z + caso(-2.5, 3)) * scala, y = h - cima * (1 - z ** 1.35) + caso(-3, 3), piega = caso(.35, 1.2);
    const f = { specie: specieACaso(), spin: caso(0, TAU), asse: caso(-.45, .45), piega: Math.random() < .16 ? Math.PI - piega : piega, luce: Math.random() < .22 + .2 * z ? 2 : Math.random() < .28 ? 0 : 1 };
    for (const c of z > .42 ? [g, v] : [g]) { c.globalAlpha = chiaro ? .3 : .5; disegna(c, f, x + 1.5, y + 3, r * 1.06, qm, foglie[f.specie].ombra); c.globalAlpha = 1; disegna(c, f, x, y, r, qm); }
  }
  for (const c of [g, v]) { // più scuro verso il basso
    c.setTransform(qm, 0, 0, qm, 0, 0); c.globalCompositeOperation = 'source-atop'; const s = c.createLinearGradient(0, h - 52, 0, h);
    s.addColorStop(0, 'rgba(18,6,16,0)'); s.addColorStop(1, chiaro ? 'rgba(60,22,8,.32)' : 'rgba(16,7,24,.62)'); c.fillStyle = s; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over';
  }
  profilo = alto;
  if (gl) accendi();
  const info = piede?.querySelector('.footer-info');
  if (info) { // sugli schermi larghi la scritta del piè di pagina parte a destra della zucca
    const rientro = m => radice.style.setProperty('--foglie-piede', m + 'px');
    rientro(0); radice.style.removeProperty('--foglie-riga'); const alta = info.offsetHeight;
    if (w > 650 && gl) {
      rientro(Math.max(0, Math.round(zuccaX + zuccaL * .56 - piede.getBoundingClientRect().left))); const righe = [...info.querySelectorAll('a')].map(a => a.getBoundingClientRect().top);
      if (info.offsetHeight > alta || Math.max(...righe) - Math.min(...righe) > 4) radice.style.setProperty('--foglie-riga', '2.9'); // se va a capo, righe ben staccate
    }
  }
  liberaPiede(scenaL <= 650 && gl ? [tappeto, davanti, zucca] : [tappeto, davanti]);
}
function preparaScena() {
  if (scenaPronta) return;
  try {
    gl = forno.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (gl) {
      disegno = programma(ZUCCA); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
  } catch (e) { gl = null; }
  if (!gl) { zucca.remove(); lume.remove(); }
  allestisci(); scenaPronta = true; setTimeout(provaScheda, 600);
}
function provaScheda() { // se la scheda grafica è lenta la zucca resta ferma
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
  radice.style.setProperty('--foglie-fondo', '0px'); let manca = 0;
  for (const a of piede.querySelectorAll('a')) {
    const b = a.getBoundingClientRect(), vuoto = radice.scrollHeight - scrollY - b.bottom;
    for (let x = Math.max(0, Math.floor(b.left / 6)); x <= Math.min(n - 1, Math.floor(b.right / 6)); x++) manca = Math.max(manca, cima(x) + 8 - vuoto);
  }
  radice.style.setProperty('--foglie-fondo', Math.ceil(manca) + 'px');
}
// La zucca segue il mouse; se ci si avvicina la fiamma si alza e il sorriso si allarga.
function anima(dt) {
  if (!gl || !vivo || (zuccaT += dt) < .04) return;
  dt = zuccaT; zuccaT = 0;
  const cx = zuccaX, cy = A - zuccaA * .55, dx = topo.x - cx, dy = topo.y - cy, fermo = performance.now() - topo.t > 3500, vicino = !fermo && Math.hypot(dx, dy) < 150;
  if (!fermo) { testa.mx = stringi(dx / 460, -1, 1); testa.my = stringi(dy / 460, -.8, .3); }
  else if (tempo > testa.cambio) { testa.cambio = tempo + caso(2.5, 6); testa.mx = caso(-.2, .9); testa.my = caso(-.5, .1); }
  const k = 1 - Math.exp(-dt * 5); testa.x += (testa.mx - testa.x) * k; testa.y += (testa.my - testa.y) * k; testa.riso += ((vicino ? 1 : 0) - testa.riso) * k;
  if (tempo > testa.batte + .14) testa.batte = tempo + caso(2.2, 6); testa.ciglia = tempo > testa.batte || tempo < testa.colpo ? .12 : 1;
  testa.fiamma = Math.round((.86 + .13 * onda(tempo * 5.5) + .08 * onda(tempo * 13 + 40) + .32 * testa.riso) * 40) / 40;
  const firma = [testa.x, testa.y, testa.riso, testa.ciglia, testa.fiamma].map(n => n.toFixed(2)).join();
  if (firma !== testa.firma) { testa.firma = firma; accendi(); }
}

/* ---------- Foglie che cadono dal mulinello e si posano nel tappeto ---------- */
function muoviLibere(dt, scatto, vento) {
  libere = libere.filter(n => {
    if (n.posata) return (n.posata += dt) < n.resta + 1.5;
    n.fase += dt * 5; const plana = Math.cos(n.fase);
    n.vy += (n.vy < 0 ? 420 : 260) * dt; n.vy *= Math.exp(-dt * 1.9); n.vx += (vento + plana * 95 - n.vx) * (1 - Math.exp(-dt * 1.7));
    n.x += n.vx * dt; n.y += n.vy * dt - scatto; n.spin += n.rota * dt * .6; n.piega += n.capriola * dt * .75;
    if (gl && n.vy > 0 && Math.abs(n.x - zuccaX) < zuccaL * .33 && n.y > A - zuccaA * .72 && n.y < A - zuccaA * .4) { n.vx = (n.x < zuccaX ? -1 : 1) * 130; n.vy = -30; testa.colpo = tempo + .3; } // rimbalza sulla zucca, che strizza gli occhi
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
    aria.globalAlpha = .45 * o; disegna(aria, n, n.x + 1.5, y + 3, n.r * 1.05, dpr, foglie[n.specie].ombra); aria.globalAlpha = o; disegna(aria, n, n.x, y, n.r, dpr);
  }
  aria.globalAlpha = 1; for (const n of gira) disegna(aria, n, n.x, n.y, n.r, dpr);
}

/* ---------- Animazione ---------- */
let somma = 0, conta = 0, tettiT = 0;
function qualita(dt) {
  if (tempo < 2.5) return;
  somma += dt; if (++conta < 90) return;
  const media = somma / conta; somma = conta = 0;
  if (media > .024 && livello < 3) { livello++; misura(); }
  else if (media > .045) { ferma(); gira = []; libere = []; aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); } // computer troppo lento: restano le foglie posate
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
      if (f.piano === 1 && gira.length > 2 && gira.length < MASSIMO && f.vista > .5 && d2 < (largo + 45) ** 2) { solleva(f, f.x, f.y); daCapo(f); continue; } // il mulinello raccoglie anche quelle che cadono
      if (d2 < 22500) { const k = (1 - d2 / 22500) * scia * f.z; f.ex += topo.vx * .32 * k; f.ey += topo.vy * .32 * k; }
    }
    f.ex *= calo; f.ey *= calo; f.fase += f.ritmo * dt;
    // Plana di lato inclinandosi e rallenta alla fine di ogni oscillazione, come una foglia vera; alcune invece fanno le capriole.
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
    aria.globalAlpha = f.a * f.vista; disegna(aria, f, f.x, f.y, f.r, dpr, f.piano === 2 ? foglie[f.specie].sfocata : null);
  }
  muoviMulinello(dt); muoviLibere(dt, scatto, brezza + raffica * .6); disegnaLibere(); anima(dt);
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
  if (calmo.matches) { gira = []; libere = []; aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); return; }
  misura(); prima = performance.now(); rottaY = scrollY; tempo = somma = conta = 0; testa.batte = 3; testa.cambio = testa.colpo = 0; giro = requestAnimationFrame(quadro);
}
function scrivi() { radice.classList.toggle('foglie-spente', !accesa); tasto.title = accesa ? 'Spegni le foglie' : 'Accendi le foglie'; tasto.setAttribute('aria-label', tasto.title); }
let attesa = 0;
function togli() {
  ferma(); osserva.disconnect(); tema.disconnect(); removeEventListener('pointermove', muovi); removeEventListener('pointerdown', faiClic); removeEventListener('scroll', scorri); removeEventListener('resize', adatta);
  for (const e of [vetrina, tela, strato, tasto, stile, ...tetti.map(t => t.c)]) e.remove(); radice.style.removeProperty('--foglie-tasto'); tetti.length = 0; accesa = false;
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
