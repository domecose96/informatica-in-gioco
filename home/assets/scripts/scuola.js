/* Ritorno a scuola, solo in home. Compare da solo ogni anno dal 1° al 15 settembre, estremi compresi.
   Aeroplanini di carta e simboli di gesso in aria; righelli, libri, mele e matite sui pannelli; un cappello da diplomato sul logo; in basso il banco con un gufetto, fissi nello schermo.
   Il mouse scrive col gesso e fa saltellare gli oggetti. Un clic lancia un aeroplanino, ogni volta con un volo diverso; un clic su uno in volo gli fa fare un giro della morte.
   Ogni tanto sopra il gufetto si accende una lampadina: con un clic su di lei, o sul gufetto, esce un foglietto con un buon proposito che si spunta da sé.
   Con le animazioni ridotte resta tutto fermo. I canvas non ricevono clic e nessun elemento della home si sposta.
   Anteprima fuori stagione, solo in locale: ?festa=scuola. Questo file va caricato prima degli altri effetti, neve.js per ultimo. */
(() => {
const festa = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && new URLSearchParams(location.search).get('festa'), prova = festa === 'scuola';
if (festa && !prova) return;
if (prova) { // finché si caricano gli script la data è un giorno di inizio settembre: così gli altri effetti restano spenti
  const vera = Date.now, finta = new Date(new Date().getFullYear(), 8, 5, 12).getTime();
  Date.now = () => finta; addEventListener('DOMContentLoaded', () => { Date.now = vera; }, { once: true });
}
const stagione = () => { if (prova) return true; const d = new Date(Date.now()); return d.getMonth() === 8 && d.getDate() <= 15; };
if (!stagione()) return;

const CHIAVE = 'domecose-home-scuola', TAU = Math.PI * 2;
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
.aula-aria,.aula-tetto{pointer-events:none;transition:opacity .6s ease}
.aula-aria{position:fixed;inset:0;width:100%;height:100%;z-index:25}
.aula-tetti{position:absolute;top:0;left:0;width:100%;height:0;pointer-events:none}
.aula-tetto{position:absolute;left:0;top:0;max-width:none;z-index:10}
.aula-tetto.sopra{z-index:21}
.prism-tilt>.aula-tetto{transform:translateZ(1px)}
.aula-scena{position:fixed;left:0;right:0;bottom:-10px;height:0;z-index:22;pointer-events:none}
.aula-scena>*{position:absolute;left:0;bottom:0;max-width:none;transition:opacity .6s ease}
:root[data-theme=dark] .iconbtn.aula-tasto{background:linear-gradient(180deg,#ffffff2e,#ffffff0d 45%,#ffffff05),#1b376e;color:#eaf3ff}
html:not(.aula-spenti) .site-footer{border-bottom:var(--aula-fondo,0) solid transparent}
.site-footer{padding-right:var(--aula-tasto,0)}
.footer-top{flex-shrink:0}
html:not(.aula-spenti) .footer-info{padding-left:var(--aula-piede,0);line-height:var(--aula-riga,inherit)}
.aula-spenti :is(.aula-aria,.aula-tetto,.aula-scena>*){opacity:0!important}
.iconbtn.aula-tasto{position:fixed;right:18px;bottom:18px;z-index:30}
.aula-spenti .aula-tasto svg{opacity:.45}
@media print{.aula-scena,.aula-aria,.aula-tetti,.aula-tetto,.aula-tasto{display:none!important}}`;
document.head.append(stile);

const tela = crea('canvas', 'aula-aria', document.body), aria = tela.getContext('2d');
const strato = crea('div', 'aula-tetti', document.body);
tela.setAttribute('aria-hidden', 'true'); strato.setAttribute('aria-hidden', 'true');
const tasto = crea('button', 'iconbtn aula-tasto', document.body);
tasto.type = 'button';
stile.textContent += '\n.aula-mano,.aula-mano *{cursor:pointer!important}';
tasto.innerHTML = '<svg class="dc-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.500 1.800 9.300 12 14.100l10.200-4.800ZM6 11.500v5c3 2.700 9 2.700 12 0v-5M22.200 9.300v6"/></svg>';

let L = 0, A = 0, dpr = 1, chiaro = false, accesa = true, giro = 0, prima = 0, tempo = 0, livello = 0;
let testi = [], rottaY = scrollY;
const foglio = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ---------- Gesso: simboli in aria e scia del mouse ---------- */
const SIMBOLI = ['A', 'B', 'C', '1', '2', '3', '+', '=', 'π', '√', '?', '{ }', '</>', '∞', '%', '÷'];
let simboli = [], figure = {}, trama = null;
function tintaGesso(i) { return (chiaro ? ['#2f6bff', '#e0568a', '#d9791a', '#1a9c86'] : ['#ffffff', '#ffd98a', '#a9ffe5', '#ffb3c7'])[i % 4]; }
function preparaGesso() {
  figure = {}; const c = foglio(128), g = c.getContext('2d'), d = g.createImageData(128, 128), t = chiaro ? [47, 107, 255] : [255, 255, 255];
  for (let i = 0; i < 128 * 128; i++) { const a = Math.random(); d.data.set([...t, a < .30 ? 0 : a < .55 ? 120 : 235], i * 4); } g.putImageData(d, 0, 0); trama = aria.createPattern(c, 'repeat');
}
function figura(s, i) {
  const k = s + i % 4; if (figure[k]) return figure[k]; const c = foglio(150, 110), g = c.getContext('2d');
  g.font = '700 74px ui-rounded,"Arial Rounded MT Bold","Trebuchet MS",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = g.fillStyle = tintaGesso(i); g.globalAlpha = .9; g.strokeText(s, 75, 58); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = .2; g.fillText(s, 75, 58);
  g.globalAlpha = 1; for (let n = 0; n < 1000; n++) { const r = caso(.5, 1.7); g.fillRect(caso(0, 150), caso(0, 110), r * 1.8, r); } return figure[k] = c;
}
function misura() {
  L = innerWidth; A = innerHeight; dpr = Math.min(devicePixelRatio || 1, [2, 1.5, 1, 1][livello]); tela.width = Math.round(L * dpr); tela.height = Math.round(A * dpr); preparaGesso();
  const n = Math.round(stringi(L * A / 95000, 5, 15) * [1, .8, .5, .3][livello]);
  simboli = Array.from({ length: n }, (_, i) => ({ s: SIMBOLI[(i * 5 + 3) % SIMBOLI.length], i, x: caso(0, L), y: caso(0, A), r: caso(17, 34), v: caso(5, 13), fase: caso(0, TAU), vista: 1 }));
  const voli = Math.round((L <= 650 ? 3 : 6) * [1, .8, .6, .4][livello]); aerei = aerei.filter(a => a.lancio); for (let i = 0; i < voli; i++) aerei.push(nuovoAereo(i, true));
}
const sulTesto = (x, y) => testi.some(t => x > t.x && x < t.X && (t.fisso ? y : y + scrollY) > t.y && (t.fisso ? y : y + scrollY) < t.Y);
function muoviSimboli(dt, scatto) {
  for (const f of simboli) {
    f.y -= f.v * dt + scatto * .25; f.x += Math.sin(tempo * .5 + f.fase) * 5 * dt; if (f.y < -50) { f.y = A + 30; f.x = caso(0, L); } if (f.y > A + 60) f.y = -40;
    f.vista += ((sulTesto(f.x, f.y) ? .22 : 1) - f.vista) * Math.min(1, dt * 4); const a = Math.sin(tempo * .6 + f.fase) * .22, s = f.r / 74 * dpr; aria.globalAlpha = (chiaro ? .55 : .58) * f.vista;
    aria.setTransform(Math.cos(a) * s, Math.sin(a) * s, -Math.sin(a) * s, Math.cos(a) * s, f.x * dpr, f.y * dpr); aria.drawImage(figura(f.s, f.i), -75, -55);
  }
  aria.globalAlpha = 1;
}
let scia = [], polvere = [];
function muoviGesso(dt, scatto) {
  aria.setTransform(dpr, 0, 0, dpr, 0, 0); aria.lineCap = 'round'; aria.strokeStyle = trama; const ora = performance.now(); scia = scia.filter(p => ora - p.t < 900);
  for (let i = 1; i < scia.length; i++) { const a = scia[i - 1], b = scia[i]; a.y -= i === 1 ? scatto : 0; b.y -= scatto; if (b.via) continue; const k = 1 - (ora - b.t) / 900; aria.globalAlpha = Math.min(1, k * 1.5); aria.lineWidth = 1.5 + 3.4 * k; aria.beginPath(); aria.moveTo(a.x, a.y); aria.lineTo(b.x, b.y); aria.stroke(); }
  aria.fillStyle = chiaro ? '#2f6bff' : '#fff'; polvere = polvere.filter(p => { p.eta += dt; if (p.eta > p.vita) return false; p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt - scatto; aria.globalAlpha = .8 * (1 - p.eta / p.vita); aria.fillStyle = p.c || (chiaro ? '#2f6bff' : '#fff'); aria.fillRect(p.x, p.y, p.r, p.r); return true; }); aria.globalAlpha = 1;
}
function spolvera(x, y, quante, forza, colori) { for (let i = 0; i < quante && polvere.length < 200; i++) { const a = caso(0, TAU), v = caso(.2, 1) * forza; polvere.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - forza * .4, r: caso(1, colori ? 3.4 : 2.2), eta: 0, vita: caso(.4, .9), c: colori && scegli(colori) }); } }

/* ---------- Aeroplanini di carta ---------- */
let aerei = [];
function nuovoAereo(i, sparso) { const l = i % 2 ? -1 : 1; return { x: sparso ? caso(0, L) : l > 0 ? -50 : L + 50, y: caso(.10, .72) * A, a: l > 0 ? 0 : Math.PI, l, v: caso(48, 92), s: caso(.62, 1.05), fase: caso(0, TAU), vista: 1, giro: 0, f: l, scia: [], segna: 0, tinta: i % 3 }; }
const CARTA = [['#ffffff', '#dbe6fb', '#a9bde6'], ['#fff3d6', '#ffdf9f', '#e2b25c'], ['#e4fff7', '#b5f3e0', '#74c9b3']];
function disegnaAereo(p) {
  if (p.scia.length > 2) { aria.setTransform(dpr, 0, 0, dpr, 0, 0); aria.setLineDash([5, 7]); aria.lineWidth = 1.5; aria.strokeStyle = chiaro ? '#4f7fe0' : '#dfeaff'; for (let i = 2; i < p.scia.length; i += 2) { aria.globalAlpha = .55 * i / p.scia.length * p.vista; aria.beginPath(); aria.moveTo(...p.scia[i - 2]); aria.lineTo(...p.scia[i - 1]); aria.lineTo(...p.scia[i]); aria.stroke(); } aria.setLineDash([]); }
  const s = p.s * dpr, c = Math.cos(p.a) * s, n = Math.sin(p.a) * s, l = p.f, [su, lato, sotto] = CARTA[p.tinta], ala = 1 + .10 * Math.sin(tempo * 5 + p.fase);
  aria.setTransform(c, n, -n * l, c * l, p.x * dpr, p.y * dpr); aria.globalAlpha = p.vista; const f = (colore, ...v) => { aria.fillStyle = colore; aria.beginPath(); aria.moveTo(v[0], v[1]); for (let i = 2; i < v.length; i += 2) aria.lineTo(v[i], v[i + 1]); aria.closePath(); aria.fill(); };
  aria.shadowColor = chiaro ? 'rgba(30,60,130,.35)' : 'rgba(0,8,40,.45)'; aria.shadowBlur = 7 * dpr; aria.shadowOffsetY = 4 * dpr; f(lato, 26, 0, -20, -15 * ala, -13, -2); aria.shadowColor = 'transparent';
  f(sotto, 26, 0, -13, -2, -15, 9); f(su, 26, 0, -13, -2, -24, 5 * ala - 1, -19, 7); f(lato, 26, 0, -13, -2, -14.500, -3.200); aria.strokeStyle = 'rgba(70,100,170,.35)'; aria.lineWidth = .7; aria.beginPath(); aria.moveTo(26, 0); aria.lineTo(-13, -2); aria.stroke(); aria.globalAlpha = 1;
}
function muoviAerei(dt, scatto) {
  aerei = aerei.filter(p => {
    let v = p.v; p.y -= p.lancio ? 0 : scatto * .35;
    if (p.giro > 0) { const k = Math.min(p.giro, dt * 6.2); p.giro -= k; p.a -= k * p.l; v = 190; }
    else if (p.lancio) { // segue le sue virate, scelte a caso al lancio; poi continua a planare come gli altri
      const m = p.mosse[0]; p.eta += dt; m[0] -= dt; p.a += m[1] * dt; if (m[0] <= 0) p.mosse.shift(); v = p.v = p.v0 * (1 - .5 * Math.min(1, p.eta / p.dura)) * (1 + .25 * Math.sin(p.a));
      if (Math.abs(m[1]) < 4) { if (p.y < 60 && Math.sin(p.a) < 0 || p.y > A * .8 && Math.sin(p.a) > 0) p.a += (Math.cos(p.a) > 0 ? 1 : -1) * (p.y < 60 ? 5 : -5) * dt; if (Math.cos(p.a) * p.l < -.1) p.l = -p.l; }
      if (!p.mosse.length) { p.lancio = false; p.l = Math.cos(p.a) < 0 ? -1 : 1; p.v1 = caso(60, 100); }
    } else { const meta = (p.l > 0 ? 0 : Math.PI) + p.l * (.30 * Math.sin(tempo * .55 + p.fase) + .12 * Math.sin(tempo * 1.3 + p.fase * 2)); let m = (meta - p.a) % TAU; if (m > Math.PI) m -= TAU; if (m < -Math.PI) m += TAU; p.a += m * Math.min(1, dt * 1.6); v *= 1 + .35 * Math.sin(p.a) * p.l * p.l; }
    if (p.v1 && !p.lancio) p.v += (p.v1 - p.v) * Math.min(1, dt * 1.2); p.f += (p.l - p.f) * Math.min(1, dt * 9);
    p.x += Math.cos(p.a) * v * dt; p.y += Math.sin(p.a) * v * dt; if (!p.lancio) { if (p.y < A * .07) p.y += 14 * dt; if (p.y > A * .80) p.y -= 24 * dt; }
    if ((p.segna += dt) > .05) { p.segna = 0; p.scia.push([p.x - Math.cos(p.a) * 18 * p.s, p.y - Math.sin(p.a) * 18 * p.s]); if (p.scia.length > (p.lancio || p.giro > 0 ? 34 : 24)) p.scia.shift(); } if (scatto) for (const q of p.scia) q[1] -= p.lancio ? 0 : scatto * .35;
    p.vista += ((!p.lancio && sulTesto(p.x, p.y) ? .38 : 1) - p.vista) * Math.min(1, dt * 5);
    if (!p.lancio && (p.x < -90 || p.x > L + 90 || p.y < -140 || p.y > A + 140)) { if (p.ospite) return false; Object.assign(p, nuovoAereo(p.l > 0 ? 0 : 1, false), { tinta: p.tinta }); } disegnaAereo(p); return true;
  });
}

/* ---------- Buoni propositi: foglietti mostrati dal gufetto ---------- */
const PROPOSITI = ['Studiare un po\' ogni giorno', 'Fare domande senza paura', 'Sbagliare e riprovare', 'Aiutare un compagno', 'Preparare lo zaino la sera', 'Scrivere codice ogni settimana', 'Non rimandare i compiti', 'Imparare una cosa nuova', 'Essere curioso di tutto', 'Meno telefono, più idee'];
const FOGLIETTI = [['#fff3a3', '#ffe066'], ['#ffd0dc', '#ffaac0'], ['#c9f7e4', '#97ebc9'], ['#cfe3ff', '#a3c8ff']];
let nota = null, turno = Math.floor(caso(0, 10)), prossima = 3;
function scriviNota() {
  const q = Math.min(2, dpr * 1.25), w = L <= 650 ? 150 : 178, h = w * .74, c = foglio(Math.round((w + 24) * q), Math.round((h + 30) * q)), g = c.getContext('2d'), [chiara, scura] = FOGLIETTI[turno % 4], testo = PROPOSITI[turno++ % PROPOSITI.length];
  g.setTransform(q, 0, 0, q, 12 * q, 10 * q); const s = g.createLinearGradient(0, 0, w * .3, h); s.addColorStop(0, chiara); s.addColorStop(1, scura);
  g.save(); g.shadowColor = 'rgba(8,14,46,.45)'; g.shadowBlur = 10 * q; g.shadowOffsetY = 5 * q; g.fillStyle = s; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h - 16); g.lineTo(w - 16, h); g.lineTo(0, h); g.closePath(); g.fill(); g.restore();
  g.fillStyle = 'rgba(60,40,10,.22)'; g.beginPath(); g.moveTo(w, h - 16); g.lineTo(w - 16, h); g.lineTo(w - 14, h - 14); g.closePath(); g.fill(); // angolo piegato
  g.fillStyle = 'rgba(255,255,255,.55)'; g.save(); g.translate(w / 2, 0); g.rotate(-.04); g.fillRect(-26, -7, 52, 14); g.restore();
  g.fillStyle = '#7a5a2a'; g.font = '700 10.5px ui-rounded,"Trebuchet MS",sans-serif'; g.textAlign = 'center'; g.fillText('BUONI PROPOSITI', w / 2, 24);
  g.fillStyle = '#23305c'; g.textAlign = 'left'; const corpo = L <= 650 ? 17 : 20; g.font = `700 ${corpo}px "Bradley Hand","Segoe Print","Comic Sans MS",cursive`; const x = 40, righe = ['']; for (const p of testo.split(' ')) { const r = righe[righe.length - 1], t = r ? r + ' ' + p : p; if (r && g.measureText(t).width > w - x - 10) righe.push(p); else righe[righe.length - 1] = t; }
  const y = 24 + (h - 30) / 2 + corpo * .35 - (righe.length - 1) * corpo * .56; righe.forEach((r, i) => g.fillText(r, x, y + i * corpo * 1.12)); const cy = 24 + (h - 30) / 2; g.strokeStyle = '#23305c'; g.lineWidth = 2; g.lineJoin = 'round'; g.strokeRect(14, cy - 8, 16, 16);
  nota = { c, w: w + 24, h: h + 30, cx: 34, cy: cy + 10, eta: 0 };
}
let lampada = null;
const inFondo = () => radice.scrollHeight - innerHeight - scrollY < 74;
const doveLampada = () => { const s = gufoA * .20; return { s, x: gufoX + 2, y: A - PIANO * scala - gufoA * .90 - 4 }; }; // il piede della lampadina
const sullaLampada = (x, y) => { if (!lampada || lampada.eta > 12.4) return false; const p = doveLampada(); return Math.abs(x - p.x) < p.s * 1.1 && y < p.y + 6 && y > p.y - p.s * 2.4; };
const sulGufo = (x, y) => !!gl && Math.abs(x - gufoX) < gufoA * .42 && y > A - PIANO * scala - gufoA * .92 && y < A - PIANO * scala * .4;
function muoviLampada(dt) {
  if (!lampada) { if (nota || !gl || inFondo() || (prossima -= dt) > 0) return; lampada = { eta: 0 }; molla.v = -4; gufoGioia = tempo + .9; }
  const n = lampada; if (inFondo()) n.eta = Math.max(n.eta, 12.4); n.eta += dt; const t = n.eta; if (t > 13) { lampada = null; prossima = caso(9, 17); return; }
  const { s, x, y } = doveLampada(), e = Math.min(1, t / .5), k = (1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2) * (1 - stringi((t - 12.4) / .6, 0, 1)), su = y - 3 - 3 * Math.sin(t * 2.6), cy = su - s * 1.25, luce = .82 + .18 * Math.sin(t * 4.2), a = .07 * Math.sin(t * 2.1) + (t % 3.4 < .5 ? .16 * Math.sin(t % 3.4 * 38) * (1 - t % 3.4 * 2) : 0); // ogni tanto si scuote per farsi notare
  if (k <= .01) return; aria.setTransform(dpr, 0, 0, dpr, 0, 0); const r = s * 2.5 * k, g = aria.createRadialGradient(x, cy, s * .2, x, cy, r); g.addColorStop(0, `rgba(255,214,90,${.62 * luce})`); g.addColorStop(.45, `rgba(255,190,60,${.22 * luce})`); g.addColorStop(1, 'rgba(255,190,60,0)'); aria.fillStyle = g; aria.fillRect(x - r, cy - r, r * 2, r * 2);
  aria.strokeStyle = chiaro ? '#e89a12' : '#ffd95e'; aria.lineCap = 'round'; aria.lineWidth = 2.4; for (let i = 0; i < 7; i++) { const b = -Math.PI / 2 + (i - 3) * .56, d = s * (.84 + .06 * Math.sin(t * 5 + i)) * k, l = s * (.22 + .08 * Math.sin(t * 5 + i * 1.7)) * k; aria.globalAlpha = .55 + .4 * luce; aria.beginPath(); aria.moveTo(x + Math.cos(b) * d, cy + Math.sin(b) * d); aria.lineTo(x + Math.cos(b) * (d + l), cy + Math.sin(b) * (d + l)); aria.stroke(); }
  aria.globalAlpha = 1; const u = s * k / 105 * dpr, c = Math.cos(a) * u, n2 = Math.sin(a) * u; aria.setTransform(c, n2, -n2, c, x * dpr, su * dpr); aria.imageSmoothingQuality = 'high'; aria.drawImage(fatte.lampada, -150, -245);
}
function proposito() { if (lampada) { const p = doveLampada(); spolvera(p.x, p.y - p.s * 1.2, 18, 170, ['#ffd23f', '#fff1a8', '#ff9f43']); lampada = null; } if (!nota || nota.eta > 1.8) scriviNota(); gufoGioia = tempo + 1.3; molla.v = -5; }
function muoviNota(dt) {
  if (!nota) return;
  const n = nota; if (inFondo()) n.eta = Math.max(n.eta, 4.6); n.eta += dt; // in fondo alla pagina lascia liberi i collegamenti
  const t = n.eta; if (t > 5.2) { nota = null; prossima = caso(9, 17); return; }
  const e = Math.min(1, t / .55), k = 1 + 2.4 * (e - 1) ** 3 + 1.4 * (e - 1) ** 2, via = stringi((t - 4.6) / .6, 0, 1), s = Math.max(.01, k * (.96 + .04 * (1 - via))), bx = gufoX, by = A - PIANO * scala - gufoA * .80, a = -.05 + .025 * Math.sin(t * 2) - (1 - e) * .5;
  const x = Math.max(n.w / 2 - 4, bx + 10) * e + bx * (1 - e), y = by - (n.h * .5 + 8) * k - via * 26; aria.globalAlpha = (1 - via) * Math.min(1, t * 6); const c = Math.cos(a) * s * dpr, r = Math.sin(a) * s * dpr;
  aria.setTransform(c, r, -r, c, x * dpr, y * dpr); aria.drawImage(n.c, -n.w / 2, -n.h / 2, n.w, n.h);
  const v = stringi((t - 1.3) / .4, 0, 1); if (v) { if (!n.fatto) { n.fatto = true; gufoGioia = Math.max(gufoGioia, tempo + 1); } const px = n.cx - n.w / 2, py = n.cy - n.h / 2; aria.strokeStyle = '#12a36d'; aria.lineWidth = 3.6; aria.lineCap = aria.lineJoin = 'round'; aria.beginPath(); aria.moveTo(px - 6, py - 1); const u = Math.min(1, v * 2.6); aria.lineTo(px - 6 + 6 * u, py - 1 + 7 * u); if (v > .385) { const z = (v - .385) / .615; aria.lineTo(px + 13 * z, py + 6 - 18 * z); } aria.stroke(); }
  aria.globalAlpha = 1;
}

/* ---------- Righelli e oggetti su pannelli, barra e logo ---------- */
const SOPRA = 58, SOTTO = 14, tetti = [], TIPI = ['libri', 'mela', 'matita', 'gomma', 'barattolo', 'mondo'];
const fatte = {};
function cosa(g, o, x, y, q) { // disegnata con la base in (0, 0), alta circa 2
  const c = fatte[o.tipo + o.t]; if (!c) return; const s = o.r * q * .5, giu = (o.ang || 0) + (o.inc || 0), a = Math.cos(giu) * s, b = Math.sin(giu) * s; g.setTransform(a, b, -b, a, x * q, y * q); g.drawImage(c, -150 / 105, -245 / 105, 300 / 105, 270 / 105);
}
function prepara() { const era = chiaro; chiaro = radice.dataset.theme === 'light'; if (era !== chiaro) preparaGesso(); }
function tetto(el, tipo) {
  const c = crea('canvas', 'aula-tetto', tipo === 'nav' ? nav : tipo === 'cubo' ? cubo : strato); c.setAttribute('aria-hidden', 'true');
  tetti.push({ el, tipo, c, g: c.getContext('2d'), w: 0, x: 0, y: 0, sopra: tipo === 'cubo' ? 128 : SOPRA, seme: caso(0, 200), rena: null, piena: null, grani: [], cose: [], sporco: true, spazzata: false });
}
tetto(nav, 'nav'); pannelli.forEach(p => tetto(p, 'pannello')); if (cubo) tetto(cubo, 'cubo');
// Quanto è più basso il bordo vicino agli angoli arrotondati.
const curva = (t, x) => { const k = Math.max(0, t.raggio - Math.min(x, t.w - x)); return t.raggio - Math.sqrt(Math.max(0, t.raggio * t.raggio - k * k)); };
const RIGHELLI = [['#ffd769', '#f0b52e', '#8a5a10'], ['#8fe9d0', '#4fc7a8', '#0f6b57'], ['#ffb08a', '#f0805a', '#8a3212'], ['#a9cbff', '#6d9ff0', '#1d458f']];
function modella(t, w) {
  t.w = w; t.raggio = t.tipo === 'cubo' ? w * .29 : parseFloat(getComputedStyle(t.el).borderTopLeftRadius) || 20; t.cose = []; t.rena = true;
  if (t.tipo === 'cubo') { t.u = w / 270; t.sopra = Math.ceil(150 * t.u); t.c.style.left = -w * (TESO - 1) / 2 + 'px'; return telaio(t, w * TESO, w); }
  // Niente schema fisso: si va da sinistra a destra scegliendo a caso fra righelli, quaderni, gruppetti, oggetti da soli e spazi vuoti.
  const basso = t.tipo === 'nav', piccolo = basso ? .34 : (L <= 650 ? .8 : 1) * (t.el === pannelli[0] ? .74 : 1), fine = w - t.raggio * .9, rado = caso(.7, 1.5), m = basso ? .6 : L <= 650 ? .62 : 1; t.righe = [];
  const tipi = basso ? ['mela', 'matita', 'gomma'] : TIPI, usati = [], quale = () => { let k; do k = scegli(tipi); while (usati.slice(basso ? -1 : -3).includes(k)); usati.push(k); return k; };
  const metti = (x, h, k = quale()) => { const r = { libri: 50, mela: 42, matita: 50, gomma: 36, barattolo: 46, mondo: 46 }[k] * piccolo * caso(.82, k === 'mondo' ? 1.08 : 1.18), largo = r * { libri: .92, mela: .46, matita: 1.05, gomma: .62, barattolo: .50, mondo: .72 }[k]; t.cose.push({ tipo: k, t: Math.floor(caso(0, 3)), x: x + largo / 2, h, r, y: 0, v: 0, inc: k === 'mela' ? caso(-.22, .22) : 0 }); return largo; };
  let x = t.raggio * .9 + caso(0, 90) * m, prima = '', colore = Math.floor(caso(0, 4));
  while (x < fine - 40 * m) {
    let che; do che = scegli(['righello', 'righello', 'quaderno', 'gruppo', 'gruppo', 'solo', 'solo', 'solo']); while (che === prima && che !== 'solo' || basso && che === 'quaderno' || che === 'righello' && fine - x < 90 * m); prima = che; const resta = fine - x;
    if (che === 'righello') { const l = Math.min(resta, caso(90, 300) * m), h = basso ? 4.5 : caso(6.5, 9); t.righe.push([x, l, colore++ % 4, h]); const q = scegli([0, 1, 1, 2, 3]); let u = x + caso(.04, .5) * l; for (let i = 0; i < q && u < x + l - 34 * piccolo; i++) u += metti(u, h) + caso(2, 40) * m; x += l; }
    else if (che === 'quaderno') { const l = Math.min(resta, caso(64, 104) * m), q = Math.floor(caso(1, 3.6)); let h = 0; for (let i = 0; i < q; i++) { const a = caso(4.5, 7) * (L <= 650 ? .85 : 1), d = l * caso(.80, 1); t.righe.push([x + (l - d) * Math.random(), d, colore++ % 4, a, h]); h += a; } if (Math.random() < .65) metti(x + l * caso(.12, .4), h, scegli(['mela', 'gomma', 'barattolo'])); x += l; }
    else if (che === 'gruppo') { const q = scegli([2, 2, 3, 4]); for (let i = 0; i < q && x < fine - 40 * piccolo; i++) x += metti(x, 0) * caso(.80, 1.02); }
    else if (resta > 50 * piccolo) x += metti(x, 0);
    x += scegli([caso(14, 50), caso(50, 130), caso(130, 260)]) * m * rado;
  }
  t.cose.sort((a, b) => b.r - a.r); // i più piccoli stanno davanti
  telaio(t, w, SOPRA + SOTTO);
}
function telaio(t, w, alto) {
  const q = Math.min(devicePixelRatio || 1, 2); t.q = q; t.c.width = Math.round(w * q); t.c.height = Math.round(alto * q);
  t.c.style.width = w + 'px'; t.c.style.height = t.c.height / q + 'px'; t.sporco = true;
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
  radice.style.setProperty('--aula-tasto', piede && innerWidth > 650 ? Math.max(0, Math.round(piede.getBoundingClientRect().right - tasto.offsetLeft + 12)) + 'px' : '0px');
  scorri();
}
const bordo = t => t.tipo === 'nav' ? t.y : t.y - scrollY;
const visibile = t => { if (!t.w) return false; if (t.tipo === 'cubo') return scrollY < hero.offsetHeight + 160; const y = bordo(t); return y > -20 && y < A + 30; };
const misuraCappello = () => L > 900 ? .98 : .64; // sul telefono è più piccolo, per non coprire le scritte sopra il logo
const TESO = 2.2; // il disegno sul logo è più largo del logo, così il cappello può sporgere
let pendolo = .10, pendoloV = 0; // la nappa del cappello, l'unica parte che si muove
function nappa(g, w) {
  const m = misuraCappello(), u = w / 2.7, k = u * m, punto = (...v) => { const [a, b] = sulCappello(m, ...v); return [(1.35 * TESO + a) * u, (1.5 - b) * u]; };
  // Una corda sola: dal bottone alla punta del cappello, poi giù fino alla nappa.
  const via = []; for (let i = 0; i <= 14; i++) { const x = .06 + .85 * i / 14; via.push(punto(x, .352 - .058 * x * x, .02 * Math.sin(Math.PI * i / 14))); }
  const [px, py] = via[via.length - 1], a0 = pendolo + .17, l = .42 * k, giu = (t, a = a0 - pendolo * .35 * (1 - t)) => [px - Math.sin(a) * l * t + .035 * k * Math.sin(Math.PI * Math.min(1, t * 1.6)) * (1 - t), py + Math.cos(a) * l * t]; for (let i = 1; i <= 14; i++) via.push(giu(i / 14));
  const traccia = () => { g.beginPath(); g.moveTo(...via[0]); for (let i = 1; i < via.length - 1; i++) g.quadraticCurveTo(...via[i], (via[i][0] + via[i + 1][0]) / 2, (via[i][1] + via[i + 1][1]) / 2); g.lineTo(...via[via.length - 1]); };
  g.save(); g.lineCap = g.lineJoin = 'round'; g.shadowColor = 'rgba(5,8,34,.55)'; g.shadowBlur = .04 * k; g.shadowOffsetX = .02 * k; g.shadowOffsetY = .03 * k; g.strokeStyle = '#9a5f0c'; g.lineWidth = .048 * k; traccia(); g.stroke(); g.shadowColor = 'transparent'; g.strokeStyle = '#f0ad2c'; g.lineWidth = .036 * k; traccia(); g.stroke();
  let resto = 0; const passo = .030 * k; for (const [colore, largo, sposta] of [['#a9690f', .010, 0], ['#ffe9a6', .011, .5]]) { // fili intrecciati, uguali per tutta la lunghezza
    g.strokeStyle = colore; g.lineWidth = largo * k; g.beginPath(); resto = passo * sposta; for (let i = 1; i < via.length; i++) { const [x0, y0] = via[i - 1], [x1, y1] = via[i], d = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / d, dy = (y1 - y0) / d; let t = resto; for (; t < d; t += passo) { const x = x0 + dx * t, y = y0 + dy * t, a = .012 * k, b = .015 * k; g.moveTo(x - dx * a - dy * b, y - dy * a + dx * b); g.lineTo(x + dx * a + dy * b, y + dy * a - dx * b); } resto = t - d; } g.stroke(); }
  g.translate(...via[via.length - 1]); g.rotate(a0 + pendolo * .5); const s = g.createLinearGradient(-.09 * k, 0, .09 * k, 0); s.addColorStop(0, '#ffe08a'); s.addColorStop(.45, '#f7b733'); s.addColorStop(1, '#b8750f'); g.fillStyle = s; g.shadowColor = 'rgba(5,8,34,.45)';
  g.beginPath(); g.moveTo(-.045 * k, .04 * k); g.quadraticCurveTo(-.075 * k, .16 * k, -.085 * k, .33 * k); for (let i = 0; i <= 8; i++) g.lineTo((-.085 + .17 * i / 8) * k, (.33 + (i % 2 ? .025 : 0)) * k); g.quadraticCurveTo(.075 * k, .16 * k, .045 * k, .04 * k); g.closePath(); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(120,66,4,.45)'; g.lineWidth = .007 * k; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * .012 * k, .07 * k); g.lineTo(i * .023 * k, .32 * k); g.stroke(); }
  g.beginPath(); g.arc(0, .025 * k, .052 * k, 0, TAU); g.fillStyle = s; g.fill(); g.fillStyle = '#c9811a'; g.fillRect(-.05 * k, .065 * k, .10 * k, .022 * k); g.restore();
}
function dondola(dt) { const vento = .10 * Math.sin(tempo * 1.7) + .04 * Math.sin(tempo * 3.1); pendoloV += ((vento - pendolo) * 26 - pendoloV * 1.6 + spintaN) * dt; spintaN *= Math.exp(-dt * 9); pendolo = stringi(pendolo + pendoloV * dt, -.75, .75); }
let spintaN = 0;
function dipingi(t) {
  const { g, q, w } = t; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, t.c.width, t.c.height); t.sporco = false;
  if (t.tipo === 'cubo') { if (fatte.logo) { g.imageSmoothingQuality = 'high'; g.drawImage(fatte.logo, 0, 0, w * TESO * q, w * q); nappa(g, w * q); } return; }
  g.setTransform(q, 0, 0, q, 0, 0);
  for (const [x, l, k, h, su] of t.righe) {
    if (su !== undefined) { // quaderno chiuso, visto di costa
      const [c, d] = RIGHELLI[k], y = SOPRA - su - h; g.save(); g.shadowColor = 'rgba(10,16,50,.4)'; g.shadowBlur = 4 * q; g.shadowOffsetY = 2 * q; g.fillStyle = d; g.beginPath(); g.roundRect(x, y, l, h, 1.6); g.fill(); g.restore();
      g.fillStyle = '#fffaf0'; g.fillRect(x + 3, y + 1.3, l - 3, h - 2.6); g.fillStyle = 'rgba(90,110,160,.35)'; for (let i = 2.2; i < h - 1.6; i += 1.2) g.fillRect(x + 3, y + i, l - 3.500, .4); g.fillStyle = c; g.fillRect(x + 1, y, l - 1.500, 1); continue;
    } // righello appoggiato sul bordo
    const [c, d, segno] = RIGHELLI[k], s = g.createLinearGradient(0, SOPRA - h, 0, SOPRA); s.addColorStop(0, '#fff8e6'); s.addColorStop(.18, c); s.addColorStop(1, d); g.save(); g.shadowColor = 'rgba(10,16,50,.4)'; g.shadowBlur = 4 * q; g.shadowOffsetY = 2 * q; g.fillStyle = s; g.beginPath(); g.roundRect(x, SOPRA - h, l, h + 1, 2); g.fill(); g.restore();
    g.fillStyle = segno; for (let i = 1, m = 5; i * m < l - 4; i++) { g.globalAlpha = i % 5 ? .55 : .9; g.fillRect(x + i * m, SOPRA - h + .6, .9, h * (i % 10 ? i % 5 ? .34 : .5 : .68)); } g.globalAlpha = 1;
  }
  for (const o of t.cose) cosa(g, o, o.x, SOPRA - o.h + .8 + o.y, q);
}
function saltella(lista, dt) { let mosso = false; for (const o of lista) if (o.y || o.v) { o.v += 1000 * dt; o.y += o.v * dt; if (o.y >= 0) { o.y = 0; o.v = o.v > 90 ? -o.v * .38 : 0; } o.ang = o.y ? (o.ang || 0) + (o.gira || 0) * dt : 0; mosso = true; } return mosso; }
function tocca(o, forza) { if (o.y > -2) { o.v = -forza; o.y = -.1; o.gira = caso(-.9, .9); } }

/* ---------- Mouse ---------- */
const topo = { x: 0, y: 0, t: 0 };
function muovi(e) {
  if (!giro || e.pointerType !== 'mouse') return;
  const ora = performance.now(), passo = Math.hypot(e.clientX - topo.x, e.clientY - topo.y);
  if (passo > 1.5) {
    if (cubo && ora - topo.t < 200) { const r = cubo.getBoundingClientRect(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top - 60 && e.clientY < r.bottom) spintaN = stringi(spintaN - (e.clientX - topo.x) * .5, -26, 26); }
    scia.push({ x: e.clientX, y: e.clientY, t: ora, via: ora - topo.t > 160 || passo > 420 }); if (scia.length > 90) scia.shift(); if (Math.random() < passo / 40) spolvera(e.clientX, e.clientY, 1, 26);
    if (ora - topo.t < 200) {
      const x1 = Math.min(topo.x, e.clientX), x2 = Math.max(topo.x, e.clientX);
      for (const t of tetti) if (t.tipo !== 'cubo' && t.w && visibile(t)) { const by = bordo(t); if (Math.min(topo.y, e.clientY) > by + 12 || Math.max(topo.y, e.clientY) < by - 40) continue; for (const o of t.cose) if (t.x + o.x > x1 - 13 && t.x + o.x < x2 + 13) tocca(o, t.tipo === 'nav' ? 75 : 145); }
      for (const o of sulBanco) if (e.clientY > A - (PIANO + 40) * scala && o.x > x1 - 16 && o.x < x2 + 16) tocca(o, 230);
    }
  }
  topo.x = e.clientX; topo.y = e.clientY; topo.t = ora; manina(sullaLampada(topo.x, topo.y) || sulGufo(topo.x, topo.y));
}
const manina = si => { if (radice.classList.contains('aula-mano') !== si) radice.classList.toggle('aula-mano', si); };
let preso = false; // un clic sulla lampadina non deve aprire anche ciò che c'è sotto
const fermaClic = e => { if (preso && e.detail) { e.preventDefault(); e.stopPropagation(); } preso = false; };
const verso = () => Math.random() < .5 ? -1 : 1;
function lancia(x, y) { // direzione, velocità e acrobazie cambiano a ogni lancio
  const l = verso(), mosse = [], giri = Math.random() < .55 ? Math.floor(caso(1, 2.6)) : 0, q = Math.floor(caso(3, 6)), dove = Math.floor(caso(0, q));
  for (let i = 0; i < q; i++) { mosse.push([caso(.22, .75), verso() * caso(.3, 3.4)]); if (giri && i === dove) { const w = verso() * caso(5, 8.5); mosse.push([TAU * giri / Math.abs(w), w]); } }
  aerei.push({ ...nuovoAereo(0, true), x, y, l, f: l, a: -Math.PI / 2 + l * caso(.15, 1.75), s: caso(.75, 1.1), tinta: Math.floor(caso(0, 3)), v0: caso(260, 480), mosse, dura: mosse.reduce((t, m) => t + m[0], 0), lancio: true, ospite: true, eta: 0 });
}
const faiClic = e => { // gli altri clic arrivano sempre alla pagina
  preso = false; if (!giro) return; const x = e.clientX, y = e.clientY; if (e.target.closest?.('.iconbtn')) return;
  const p = aerei.find(p => !p.lancio && Math.hypot(p.x - x, p.y - y) < 34); if (p) { if (p.giro <= 0) p.giro = TAU; spolvera(p.x, p.y, 8, 90); return; }
  if (sullaLampada(x, y)) { preso = !e.target.closest?.('.site-footer,.nav'); proposito(); return; }
  if (sulGufo(x, y)) { if (piroetta <= 0) piroetta = TAU; proposito(); return; }
  if (e.pointerType === 'mouse') spolvera(x, y, 14, 110);
  if (aerei.filter(p => p.ospite).length < 12) lancia(x, y);
};
/* ---------- Oggetti di scuola in WebGL: stessa luce per tutti, disegnati una volta sola ---------- */
const COMUNE = `precision highp float;
uniform vec2 misura;
vec3 loc,dim;
float caso(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float rumore(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(caso(i),caso(i+vec3(1,0,0)),f.x),mix(caso(i+vec3(0,1,0)),caso(i+vec3(1,1,0)),f.x),f.y),mix(mix(caso(i+vec3(0,0,1)),caso(i+vec3(1,0,1)),f.x),mix(caso(i+vec3(0,1,1)),caso(i+vec3(1,1,1)),f.x),f.y),f.z);}
float unisci(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
mat2 gira(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float barra(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,l=b-a;return length(q-l*clamp(dot(q,l)/dot(l,l),0.,1.))-r;}
float uovo(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),.001);}
float scatola(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
void metti(inout vec2 r,float d,float m,vec3 l){if(d<r.x){r=vec2(d,m);loc=l;}}
`, COSE3D = `
void libro(inout vec2 r,vec3 p,vec3 b,float a,float m,float k){p.xz=gira(a)*p.xz;p.y-=b.y;float d=scatola(p,b,.035);
  d=max(d,-scatola(p-vec3(b.x+.02,0.,-.04),vec3(.05,b.y-.045,b.z),.01));if(d*k<r.x){dim=b;}metti(r,d*k,m,p);}
void mela(inout vec2 r,vec3 p,float k){float g=length(p.xz);float d=length(vec2(g-.21,(p.y-.42)*(.96+.10*(.42-p.y))))-.40;d+=.012*cos(atan(p.x,p.z)*5.)*smoothstep(.45,.0,p.y);
  metti(r,d*k*.9,20.,p);metti(r,barra(p,vec3(0.,.58,0.),vec3(.06,.98,.02),.028)*k,21.,p);vec3 q=p-vec3(.24,.93,.03);q.xy=gira(.35)*q.xy;q.y+=q.x*q.x*.9;metti(r,uovo(q,vec3(.20,.035,.10))*k*.8,22.,q);}
void matita(inout vec2 r,vec3 p,float l,float m,float k){ // lungo x, con la punta a destra
  float g=max(abs(p.z)*.866+abs(p.y)*.5,abs(p.y)),raggio=min(.10,(l-p.x)*.34);float d=max(max(g-raggio,-p.x),p.x-l)-.004;if(d*k<r.x)dim=vec3(l,0.,0.);metti(r,d*k*.85,m,p);}
void gomma(inout vec2 r,vec3 p,float k){vec3 q=p-vec3(0.,.24,0.);q.xz=gira(.35)*q.xz;metti(r,scatola(q,vec3(.56,.23,.26),.07)*k,40.,q);metti(r,scatola(q-vec3(.20,0.,0.),vec3(.37,.243,.273),.05)*k,41.,q);}
void barattolo(inout vec2 r,vec3 p,float t,float k){float g=length(p.xz),d=max(max(g-.36,abs(p.y-.42)-.42),-max(g-.32,.10-p.y))-.012;metti(r,d*k,50.+t,p);
  vec3 q=p-vec3(-.12,.12,.05);q.xy=gira(1.75)*q.xy;matita(r,q,1.50,30.,k);q=p-vec3(.13,.12,.08);q.xy=gira(1.38)*q.xy;matita(r,q,1.36,31.,k);q=p-vec3(.02,.12,-.14);q.xy=gira(1.57)*q.xy;matita(r,q,1.66,32.,k);
  q=p-vec3(.10,.80,-.16);q.xy=gira(-.10)*q.xy;metti(r,scatola(q,vec3(.10,.72,.018),.012)*k,60.,q);}
void mondo(inout vec2 r,vec3 p,float k){vec3 q=p-vec3(0.,1.06,0.);q.xy=gira(-.41)*q.xy;metti(r,(length(q)-.60)*k,70.,q);
  metti(r,max(length(vec2(length(q.xy)-.71,q.z))-.035,q.x-.10)*k,71.,q);metti(r,barra(q,vec3(0.,-.74,0.),vec3(0.,.74,0.),.03)*k,71.,q);
  float g=length(p.xz);metti(r,barra(p,vec3(0.,.06,0.),vec3(-.10,.36,0.),.05)*k,71.,p);metti(r,(max(g-.40+.5*p.y,abs(p.y-.05)-.05)-.012)*k,72.,p);}
vec3 tinta(float m,vec3 q,vec3 b,vec3 n,out float lucido){
  lucido=.12;
  if(m<9.5){ // foglio di quaderno
    lucido=.0;return vec3(.985,.98,.955);}
  if(m<13.5){vec3 c=m<10.5?vec3(.86,.17,.20):m<11.5?vec3(.10,.42,.86):m<12.5?vec3(.98,.66,.12):vec3(.10,.62,.48);
    if(q.x>b.x-.055&&abs(q.y)<b.y-.036)return vec3(.97,.94,.86)*(.86+.14*step(.35,fract(q.y*46.)));
    lucido=.3;float f=abs(abs(q.x)-b.x*.62);if(q.z>b.z-.08)c=mix(c,vec3(1.,.90,.62),smoothstep(.026,.018,f)+smoothstep(.030,.022,abs(q.y))*step(abs(q.x),b.x*.34));return c;}
  if(m<20.5){lucido=.8;float a=atan(q.x,q.z);vec3 c=mix(vec3(.88,.07,.10),vec3(.98,.30,.14),smoothstep(.35,.9,rumore(vec3(a*3.,q.y*2.5,1.)))*.7);return mix(c,vec3(.95,.80,.30),smoothstep(.16,.02,length(q.xz))*step(.5,q.y)*.8);}
  if(m<21.5)return vec3(.38,.22,.10);
  if(m<22.5)return vec3(.28,.72,.22);
  if(m<34.5){lucido=.35;vec3 c=m<30.5?vec3(1.,.72,.08):m<31.5?vec3(.93,.20,.24):m<32.5?vec3(.12,.62,.88):vec3(.18,.72,.45);float x=q.x,l=b.x;
    if(x<.13)return vec3(1.,.52,.58);if(x<.23){lucido=.9;return vec3(.80,.82,.86)*(.75+.25*step(.5,fract(x*40.)));}
    float w=l-.30+.022*cos(atan(q.y,q.z)*6.);if(x>l-.10)return m<30.5?vec3(.16,.16,.19):c*.8;if(x>w)return vec3(.96,.78,.54);return c*(.88+.12*step(.0,n.y));}
  if(m<40.5)return vec3(.99,.98,.96);
  if(m<41.5){lucido=.2;vec3 c=vec3(.12,.40,.86);c=mix(c,vec3(1.),smoothstep(.02,.012,abs(abs(q.y)-.10)-.018));return c;}
  if(m<53.5){lucido=.5;vec3 c=m<50.5?vec3(.34,.86,.72):m<51.5?vec3(.98,.46,.32):vec3(.36,.50,.95);return mix(c,vec3(1.,.98,.92),smoothstep(.02,.01,abs(abs(q.y-.42)-.20)-.03));}
  if(m<60.5){lucido=.3;vec3 c=vec3(1.,.86,.42);float y=q.y+.72;return mix(c,vec3(.45,.28,.05),step(.80,fract(y*16.))*step(q.x,-.02+.04*step(.8,fract(y*3.2+.2))));}
  if(m<70.5){lucido=.55;float t=rumore(q*3.3+vec3(4.,1.,2.))+.45*rumore(q*8.)-.22;vec3 c=mix(vec3(.10,.46,.90),vec3(.20,.62,.98),q.y+.5);c=mix(c,mix(vec3(.36,.76,.28),vec3(.95,.82,.42),rumore(q*5.+3.)),smoothstep(.50,.54,t));return mix(c,vec3(1.),smoothstep(.49,.53,abs(q.y)+.05*rumore(q*9.)));}
  if(m>89.5){lucido=.9;return m<90.5?vec3(1.,.85,.35):m<91.5?vec3(.72,.76,.84):vec3(.20,.22,.30);}
  if(m<71.5){lucido=.9;return vec3(.93,.74,.34);}
  return vec3(.52,.29,.14);
}
`, LUCE = `
float forma(vec3 p){return scena(p).x;}
float buio(vec3 o,vec3 l,float k0,float fine){float s=1.,k=k0;for(int i=0;i<34;i++){float h=forma(o+l*k);s=min(s,12.*h/k);k+=clamp(h,k0*.6,fine*.05);if(s<.01||k>fine)break;}return clamp(s,0.,1.);}
vec3 illumina(vec3 p,vec3 v,vec3 l,vec3 c,vec3 n,float lucido,float g){
  float b=buio(p+n*.008*g,l,.02*g,1.5*g),occ=0.,f=1.;for(int i=1;i<6;i++){float h=.03*g*float(i);occ+=(h-forma(p+n*h))*f;f*=.72;}occ=clamp(1.-3.*occ/g,.2,1.);
  vec3 u=c*(vec3(1.16,1.05,.90)*max(0.,dot(n,l))*b+vec3(.50,.56,.70)*(.62+.38*n.y)*occ+vec3(.34,.27,.20)*max(0.,.55-.45*n.y)*occ);
  u+=lucido*pow(max(0.,dot(reflect(v,n),l)),40.)*b*.8;u+=c*vec3(.35,.48,.70)*pow(1.-max(0.,dot(n,-v)),3.)*.35*occ;
  u=u/(1.+max(vec3(0.),u-.75)*.45);return pow(clamp(u,0.,1.),vec3(.90));}
vec3 normale(vec3 p,float k){vec2 e=vec2(k,-k);return normalize(e.xyy*forma(p+e.xyy)+e.yyx*forma(p+e.yyx)+e.yxy*forma(p+e.yxy)+e.xxx*forma(p+e.xxx));}
`, OGGETTO = COMUNE + COSE3D + `
uniform float quale,tono;
vec2 scena(vec3 p){vec2 r=vec2(9.,0.);
  if(quale<.5){libro(r,p,vec3(.86,.17,.50),.12,10.+mod(tono,4.),1.);libro(r,p-vec3(.03,.34,0.),vec3(.76,.14,.46),-.16,10.+mod(tono+1.,4.),1.);libro(r,p-vec3(-.04,.62,0.),vec3(.66,.12,.42),.22,10.+mod(tono+2.,4.),1.);}
  else if(quale<1.5)mela(r,p*1.0,1.);
  else if(quale<2.5){vec3 q=p-vec3(-.95,.10,.05);q.xz=gira(-.12)*q.xz;matita(r,q,1.95,30.+tono,1.);q=p-vec3(-.70,.10,-.32);q.xz=gira(.10)*q.xz;matita(r,q,1.60,31.+tono,1.);}
  else if(quale<3.5)gomma(r,p,1.);
  else if(quale<4.5)barattolo(r,p,tono,1.);
  else if(quale<5.5)mondo(r,p,1.);
  else{float g=length(p.xz);metti(r,unisci(length(p-vec3(0.,1.30,0.))-.56,max(g-.20-.22*smoothstep(.45,1.05,p.y),abs(p.y-.68)-.26),.16)*.8,90.,p);
    metti(r,(max(g-.215,abs(p.y-.28)-.17)-.02+.018*sin(p.y*58.+atan(p.x,p.z)))*.7,91.,p);metti(r,uovo(p-vec3(0.,.09,0.),vec3(.13,.09,.13)),92.,p);}
  return r;}
`+LUCE+`
void main(){
  vec2 s=vec2((gl_FragCoord.x/misura.x*300.-150.)/105.,(gl_FragCoord.y/misura.y*270.-25.)/105.);
  vec3 v=normalize(vec3(0.,-.26,-1.)),su=normalize(vec3(0.,1.,-.26)),o=vec3(s.x,0.,0.)+su*s.y-v*2.6,l=normalize(vec3(-.55,.78,.85));
  float t=0.;vec2 d;for(int i=0;i<120;i++){d=scena(o+v*t);if(d.x<.0015)break;t+=d.x*.85;if(t>5.)break;}
  if(d.x>.006){gl_FragColor=vec4(0);return;}
  vec3 p=o+v*t;d=scena(p);vec3 q=loc,b=dim,n=normale(p,.003);float lucido;vec3 c=tinta(d.y,q,b,n,lucido);vec3 u=illumina(p,v,l,c,n,lucido,1.);
  if(d.y>89.5&&d.y<90.5){ // lampadina accesa: luce dal centro, filamento e riflesso sul vetro
    float g=length(q.xy-vec2(0.,1.22));u=mix(vec3(1.,.97,.70),vec3(1.,.72,.12),smoothstep(.05,.66,g));float x=abs(q.x),y=.98+.40*smoothstep(.02,.20,x)-.10*abs(fract(x*9.)-.5)*step(x,.17);
    float filo=min(abs(length(vec2(q.x*.8,q.y-1.28))-.15),max(abs(x-.10),abs(q.y-.90)-.24));u=mix(u,vec3(1.,.45,.05),smoothstep(.030,.012,filo)*.85);u=mix(u,vec3(1.),smoothstep(.13,.07,length((q.xy-vec2(-.24,1.56))*vec2(1.,1.5)))*.85);}
  gl_FragColor=vec4(u,1.);
}`, CAPPELLO = COMUNE + `
uniform float quanto;
float logo(vec3 p){vec2 q=abs(p.xy+vec2(0.,1.35))-1.35+.78;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.78;vec2 w=vec2(d,abs(p.z+.19)-.19)+.05;return length(max(w,0.))+min(max(w.x,w.y),0.)-.05;}
vec3 posto(vec3 p){p-=vec3(1.020,-0.130,-0.150);p.xy=gira(-0.620)*p.xy;p.yz=gira(0.320)*p.yz;return p;}
vec2 scena(vec3 w){vec2 r=vec2(9.,0.);float k=quanto;vec3 p=posto(w)/k;
  float g=length(p.xz*vec2(1.,1.15)),calotta=max(g-(.56-.10*p.y),abs(p.y-.0)-.27)-.02;metti(r,calotta*.85,80.,p);
  metti(r,(length(vec2(g-.585,p.y+.235))-.028)*.85,81.,p);
  vec3 q=p-vec3(0.,.305,0.);q.xz=gira(.785)*q.xz;q.y+=.05*dot(q.xz,q.xz);metti(r,scatola(q,vec3(.66,.026,.66),.018)*.85,82.,q);
  metti(r,uovo(p-vec3(0.,.345,0.),vec3(.075,.045,.075)),81.,p);
  r.x*=k;return r;}
`+LUCE+`
void main(){
  vec2 s=vec2((gl_FragCoord.x-misura.x*.5)/misura.y*2.7,gl_FragCoord.y/misura.y*2.7-1.2);if(s.x<-.2){gl_FragColor=vec4(0);return;}
  vec3 v=normalize(vec3(0.,-.24,-1.)),o=vec3(s,0.)-v*1.6,l=normalize(vec3(-.55,.78,.95));
  float t=0.,c0=9.;vec2 d;for(int i=0;i<220;i++){vec3 p=o+v*t;d=scena(p);if(d.x<.0008)break;t+=d.x*.9;if(t>3.2)break;} // il cappello si disegna sempre intero, davanti al logo
  if(d.x>.004){t=0.;for(int i=0;i<90;i++){c0=logo(o+v*t);if(c0<.0008)break;t+=c0;if(t>3.2)break;}}
  vec3 p=o+v*t;
  if(d.x>.004){ // il vetro del logo resta com'è: prende solo l'ombra
    if(c0>.004||p.y<-1.16||p.z<-.03){gl_FragColor=vec4(0);return;}
    float b=buio(p+vec3(0.,0.,.004),l,.012,.9),v0=clamp(1.-forma(p+vec3(0.,0.,.02))/.05,0.,1.);gl_FragColor=vec4(.05,.05,.16,1.)*((1.-b)*.50+.25*v0*v0)*smoothstep(-1.1,-.6,p.y);return;}
  d=scena(p);vec3 q=loc,n=normale(p,.0016),c;float m=d.y,lucido=.10;
  vec3 blu=vec3(.13,.20,.46);float trama=.93+.07*sin(q.x*260.)*sin((q.y+q.z)*260.);
  if(m<80.5)c=blu*.92*trama;
  else if(m<81.5){c=vec3(.98,.70,.20);lucido=.6;}
  else if(m<82.5){c=blu*1.12*trama;float f=max(abs(q.x),abs(q.z));c=mix(c,vec3(.98,.72,.24),smoothstep(.560,.566,f)*smoothstep(.596,.590,f));}
  else{c=vec3(.98,.72,.22)*(.8+.2*sin((q.x+q.y)*150.));lucido=.3;}
  gl_FragColor=vec4(illumina(p,v,l,c,n,lucido,.6),1.);
}`, GUFO = COMUNE + `
uniform vec2 sguardo,braccia;uniform float ciglia,riso,molle,piroetta;
vec3 corpo(vec3 p){p.y-=.33;float k=1.-molle*.45;p.y/=k;p.xz*=sqrt(k);p.y+=.33;return p;}
float cono(vec3 p,vec3 a,vec3 b,float r,float q){vec3 u=p-a,v=b-a;float h=clamp(dot(u,v)/dot(v,v),0.,1.);return length(u-v*h)-mix(r,q,h);}
vec3 capo(vec3 p){p-=vec3(0.,1.13,0.);p.xz=gira(-sguardo.x*.75-piroetta)*p.xz;p.yz=gira(-sguardo.y*.22)*p.yz;p.xy=gira(.10*sguardo.x)*p.xy;return p;}
vec2 scena(vec3 w){vec2 r=vec2(9.,0.);vec3 p=corpo(w),m=vec3(abs(p.x),p.yz),t=capo(p),e=vec3(abs(t.x),t.yz);float l=p.x<0.?-1.:1.;
  vec3 q=w-vec3(0.,.085,0.);q.xz=gira(.10)*q.xz;dim=vec3(.56,.085,.36);metti(r,scatola(q,dim,.03),20.,q);
  q=w-vec3(.02,.245,0.);q.xz=gira(-.14)*q.xz;metti(r,scatola(q,vec3(.50,.075,.33),.03),21.,q);
  float busto=uovo(p-vec3(0.,.72,0.),vec3(.40,.44,.34));busto=unisci(busto,uovo(p-vec3(0.,.52,-.26),vec3(.16,.22,.16)),.10);
  float testa=uovo(t-vec3(0.,.06,0.),vec3(.445,.335,.35));testa=unisci(testa,cono(e,vec3(.25,.22,.02),vec3(.375,.45,.0),.12,.012),.07);
  float d=unisci(busto,testa,.09);metti(r,d*.85,testa<busto?2.:1.,testa<busto?t:p);
  q=e-vec3(.165,.07,.265);q.xz=gira(.30)*q.xz;metti(r,uovo(q,vec3(.205,.215,.095))*.85,3.,vec3(q.xy,l)); // disco chiaro attorno agli occhi
  q=e-vec3(.163,.075,.300);metti(r,length(q)-.112,4.,vec3((t.x<0.?-1.:1.)*q.x,q.yz));
  q=e-vec3(.168,.075,.365);q.xz=gira(.26)*q.xz;metti(r,length(vec2(length(q.xy)-.158,q.z))-.016,5.,q);
  metti(r,barra(e,vec3(0.,.115,.405),vec3(.035,.108,.400),.015),5.,e);metti(r,barra(e,vec3(.318,.10,.325),vec3(.44,.12,.06),.013),5.,e);
  q=t-vec3(0.,-.045,.385);metti(r,uovo(q,vec3(.050,.085,.065))*.85,6.,q);metti(r,uovo(t-vec3(0.,-.10-.03*riso,.355),vec3(.036,.045,.045))*.85,7.,t);
  q=m-vec3(.355,.93,.0);q.xy=gira((l<0.?braccia.x:braccia.y)+.12)*q.xy;metti(r,uovo(q-vec3(.03,-.26,.0),vec3(.095,.315,.225))*.85,8.,q);
  for(int i=0;i<3;i++)metti(r,barra(m,vec3(.15,.355,.20),vec3(.075+.075*float(i),.335,.355),.034),9.,m);
  return r;}
float penne(vec2 q,float k){q*=k;float riga=floor(q.y);q.x+=mod(riga,2.)*.5;vec2 f=vec2(fract(q.x)-.5,fract(q.y));return smoothstep(.10,.0,abs(length(f*vec2(1.,.8)-vec2(0.,.62))-.50))*step(f.y,.62);}
`+LUCE+`
void main(){
  vec2 s=(gl_FragCoord.xy/misura-vec2(.5,0.))*vec2(1.72*misura.x/misura.y,1.72);
  vec3 v=normalize(vec3(0.,-.12,-1.)),o=vec3(s.x,s.y+.34,3.),l=normalize(vec3(-.55,.78,.95));o.y-=.06;
  float t=1.8;vec2 d;for(int i=0;i<100;i++){d=scena(o+v*t);if(d.x<.002)break;t+=d.x*.88;if(t>4.6)break;}
  if(d.x>.008){gl_FragColor=vec4(0);return;}
  vec3 p=o+v*t;d=scena(p);vec3 q=loc,b=dim,n=normale(p,.003),c;float m=d.y,lucido=.08;
  vec3 bruno=vec3(.62,.36,.18),scuro=vec3(.40,.21,.10),panna=vec3(1.,.90,.72);
  if(m<1.5){float pancia=smoothstep(.02,-.03,length(vec2(q.x,(q.y-.66)*.80))-.265)*step(0.,q.z),a=penne(q.xy+vec2(.5,0.),9.);c=mix(bruno,panna,pancia);c=mix(c,mix(scuro,vec3(.80,.52,.28),pancia),a*.75);}
  else if(m<2.5){c=bruno;c=mix(c,scuro,smoothstep(.10,.34,q.y-.35*abs(q.x))*.75);c*=.93+.14*rumore(vec3(q.x*26.,q.y*9.,q.z*26.));}
  else if(m<3.5){float g=length(q.xy);c=mix(panna,vec3(.93,.66,.38),smoothstep(.13,.21,g)*.75);c*=.94+.06*sin(atan(q.x,q.y)*34.);}
  else if(m<4.5){lucido=1.;vec2 k=q.xy-vec2(.030,.024)*sguardo*vec2(1.,-1.);float g=length(k);c=mix(vec3(1.,.70,.12),vec3(1.,.50,.05),smoothstep(.05,.095,g));c=mix(c,vec3(.05,.04,.07),smoothstep(.066,.060,g));c=mix(c,vec3(.25,.12,.03),smoothstep(.094,.102,g));c=mix(c,vec3(1.),smoothstep(.022,.016,length(k-vec2(-.026,.030)))+.8*smoothstep(.012,.007,length(k-vec2(.026,-.024))));
    float palpebra=mix(-1.,.80,ciglia);if(q.y/.112>palpebra||q.y/.112<-1.+.55*riso-3.*riso*q.x*q.x/.05*.2){c=vec3(.86,.60,.34);lucido=.05;}}
  else if(m<5.5){c=vec3(.10,.13,.30);lucido=1.;}
  else if(m<6.5){c=vec3(1.,.62,.14);lucido=.5;}
  else if(m<7.5)c=vec3(.86,.40,.10);
  else if(m<8.5){c=mix(bruno*.86,scuro,smoothstep(-.20,-.52,q.y)*.6);c=mix(c,vec3(.92,.70,.44),penne(q.zy+vec2(.5,0.),8.)*.55);}
  else if(m<9.5){c=vec3(1.,.62,.16);lucido=.3;}
  else{bool su=m>20.5;vec3 z=su?vec3(.50,.075,.33):b;c=su?vec3(.12,.60,.52):vec3(.88,.24,.24);if(q.x>z.x-.04&&abs(q.y)<z.y-.022)c=panna*(.88+.12*step(.35,fract(q.y*60.)));else if(q.z>z.z-.05)c=mix(c,vec3(1.,.88,.55),smoothstep(.018,.012,abs(abs(q.x)-z.x*.66)));lucido=.3;}
  gl_FragColor=vec4(illumina(p,v,l,c,n,lucido,1.),1.);
}`;
// Un punto del cappello, con le stesse rotazioni dello shader, riportato sul piano del logo.
const sulCappello = (k, x, y, z) => { const cp = Math.cos(0.320), sp = Math.sin(0.320), ct = Math.cos(-0.620), st = Math.sin(-0.620), v = cp * y - sp * z, w = sp * y + cp * z; return [1.02 + k * (ct * x - st * v), -.13 + k * (st * x + ct * v) - .24 * (k * w - .15)]; };
function scolpisci() {
  const lancia = (p, W, H, ...u) => { forno.width = W; forno.height = H; gl.viewport(0, 0, W, H); gl.useProgram(p); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(gl.getUniformLocation(p, 'misura'), W, H); for (const [n, v] of u) gl.uniform1f(gl.getUniformLocation(p, n), v); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const riduci = (w, h) => { const c = foglio(w, h), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(forno, 0, 0, w, h); return c; };
  let p = programma(OGGETTO); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) { if (k && (i === 1 || i === 3 || i === 5)) { fatte[TIPI[i] + k] = fatte[TIPI[i] + 0]; continue; } lancia(p, 600, 540, ['quale', i], ['tono', k]); fatte[TIPI[i] + k] = riduci(300, 270); }
  lancia(p, 600, 540, ['quale', 6], ['tono', 0]); fatte.lampada = riduci(300, 270); gl.deleteProgram(p);
  const t = tetti.find(t => t.tipo === 'cubo'); if (t) { p = programma(CAPPELLO); const W = Math.round(Math.min(1500, (t.el.offsetWidth || 300) * Math.min(2, devicePixelRatio || 1) * 2)); const Z = Math.round(W * TESO); lancia(p, Z, W, ['quanto', misuraCappello()]); fatte.logo = riduci(Math.round(Z / 2), Math.round(W / 2)); gl.deleteProgram(p); }
  for (const t of tetti) t.sporco = true;
}

/* ---------- Banco e gufetto, fissi in basso ---------- */
const vetrina = crea('div', 'aula-scena', document.body);
vetrina.setAttribute('aria-hidden', 'true');
const [banco, gran, davanti] = ['', 'aula-gufo', ''].map(c => crea('canvas', c, vetrina)), forno = document.createElement('canvas');
const PIANO = 30, ALTO = 52, ALTOCOSE = 170;
let gl = null, disegno = null, scenaPronta = false, scenaL = 0, scala = 1, gufoX = 90, gufoA = 126, gufoT = 0, gufoGioia = 0, vivo = false, sulBanco = [];
let piroetta = 0;
const molla = { y: 0, v: 0 }, testa = { x: .25, y: 0, mx: .25, my: 0, ciglia: 1, batte: 3, cambio: 0, riso: 0, sx: 0, dx: 0, firma: '' };
function programma(sorgente) {
  const p = gl.createProgram();
  for (const [tipo, testo] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'], [gl.FRAGMENT_SHADER, sorgente]]) {
    const s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p;
}
const LARGO = 1.3;
function accendi() {
  const q = Math.min(devicePixelRatio || 1, 2) * 2, W = Math.round(gufoA * LARGO * q), H = Math.round(gufoA * q);
  if (forno.width !== W || forno.height !== H) { forno.width = W; forno.height = H; }
  gl.viewport(0, 0, W, H); gl.useProgram(disegno); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const u = (nome, ...v) => gl[`uniform${v.length}f`](gl.getUniformLocation(disegno, nome), ...v);
  u('misura', W, H); u('sguardo', testa.x, testa.y); u('ciglia', testa.ciglia); u('riso', testa.riso); u('braccia', testa.sx, testa.dx); u('molle', molla.y); u('piroetta', piroetta); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const g = gran.getContext('2d'); g.clearRect(0, 0, gran.width, gran.height); g.drawImage(forno, 0, 0, gran.width, gran.height);
}
function dipingiBanco(q) {
  const g = banco.getContext('2d'), h = ALTO, w = scenaL, su = h - PIANO * scala - 10; g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, w, h);
  let s = g.createLinearGradient(0, su, 0, h); s.addColorStop(0, '#f3c98e'); s.addColorStop(.42, '#dfa765'); s.addColorStop(.43, '#b97d42'); s.addColorStop(1, '#8a5528'); g.save(); g.shadowColor = 'rgba(8,14,46,.45)'; g.shadowBlur = 12 * q; g.fillStyle = s; g.fillRect(-20, su, w + 40, h); g.restore();
  const piano = (h - su) * .42; g.save(); g.beginPath(); g.rect(0, su, w, h - su); g.clip();
  for (let i = 0; i < w / 9; i++) { const x = caso(-60, w), y = su + caso(1, h - su), l = caso(40, 260), giu = y > su + piano; g.globalAlpha = caso(.06, .20); g.strokeStyle = Math.random() < .7 ? '#6d3f18' : '#ffe6bd'; g.lineWidth = caso(.5, 1.3); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + caso(-1.500, 1.500), x + l * .7, y + caso(-1.500, 1.500), x + l, y); g.stroke(); if (giu) i += .3; }
  g.globalAlpha = .8; g.fillStyle = '#ffe9c4'; g.fillRect(0, su, w, 1.3); g.globalAlpha = .55; g.fillRect(0, su + piano - .5, w, 1.5); g.globalAlpha = .35; g.fillStyle = '#4d2a0e'; g.fillRect(0, su + piano + 1, w, 2);
  s = g.createRadialGradient(gufoX, su + piano * .62, 4, gufoX, su + piano * .62, gufoA * .46); s.addColorStop(0, 'rgba(50,22,6,.62)'); s.addColorStop(1, 'rgba(50,22,6,0)'); g.globalAlpha = 1; g.fillStyle = s; g.fillRect(0, su, gufoX + gufoA, piano); g.restore();
}
function dipingiCose() { const g = davanti.getContext('2d'), q = davanti.width / scenaL; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, davanti.width, davanti.height); for (const o of sulBanco) { const y = ALTOCOSE - (PIANO - 1) * scala; g.setTransform(q, 0, 0, q * .22, o.x * q, y * q); const s = g.createRadialGradient(0, 0, 2, 0, 0, o.r * .62); s.addColorStop(0, `rgba(50,22,6,${.55 / (1 - o.y / 26)})`); s.addColorStop(1, 'rgba(50,22,6,0)'); g.fillStyle = s; g.fillRect(-o.r, -o.r, o.r * 2, o.r * 2); cosa(g, o, o.x, y + 1 + o.y, q); } }
const mettiGufo = () => { gran.style.transform = `translate(${(gufoX - gufoA * LARGO / 2).toFixed(1)}px,${(-(PIANO - 7) * scala).toFixed(1)}px)`; };
function allestisci() {
  const stretto = L <= 900, q = Math.min(devicePixelRatio || 1, livello ? 1.5 : 2); scenaL = radice.clientWidth; scala = stretto ? .82 : 1; gufoA = stretto ? 100 : 146; gufoX = stretto ? 54 : 88;
  const qm = Math.min(q, 4096 / scenaL); for (const [c, h] of [[banco, ALTO], [davanti, ALTOCOSE]]) { c.width = Math.round(scenaL * qm); c.height = Math.round(h * qm); c.style.width = scenaL + 'px'; c.style.height = h + 'px'; }
  gran.width = Math.round(gufoA * LARGO * q); gran.height = Math.round(gufoA * q); gran.style.width = gufoA * LARGO + 'px'; gran.style.height = gufoA + 'px';
  sulBanco = (stretto ? [['mela', 1, .58, 50], ['gomma', 0, .58, 40, 34]] : [['matita', 0, .23, 66], ['libri', 1, .49, 78], ['mela', 0, .49, 54, 54], ['gomma', 0, .49, 44, 98], ['barattolo', 2, .785, 72], ['matita', 1, .785, 60, -62]]).map(([tipo, t, x, r, dx = 0]) => ({ tipo, t, x: scenaL * x + dx, r, y: 0, v: 0 }));
  dipingiBanco(qm); dipingiCose(); mettiGufo(); if (gl) accendi();
  const info = piede?.querySelector('.footer-info');
  if (info) { const rientro = m => radice.style.setProperty('--aula-piede', m + 'px'); rientro(0); radice.style.removeProperty('--aula-riga'); const alta = info.offsetHeight; if (scenaL > 650 && gl) {
      rientro(Math.max(0, Math.round(gufoX + gufoA * .62 - piede.getBoundingClientRect().left))); const righe = [...info.querySelectorAll('a')].map(a => a.getBoundingClientRect().top);
      if (info.offsetHeight > alta || Math.max(...righe) - Math.min(...righe) > 4) radice.style.setProperty('--aula-riga', '2.9'); // se va a capo, righe ben staccate
    } }
  liberaPiede(scenaL <= 650 && gl ? [banco, davanti, gran] : [banco, davanti]);
}
function preparaScena() {
  if (scenaPronta) return;
  try {
    gl = forno.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' });
    if (gl) { disegno = programma(GUFO); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); scolpisci(); }
  } catch (e) { gl = null; if (prova) console.error(e); }
  if (!gl) gran.remove(); scala = 1; allestisci(); scenaPronta = true; setTimeout(provaScheda, 600);
}
function provaScheda() { // se la scheda grafica è lenta il gufetto resta fermo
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
  radice.style.setProperty('--aula-fondo', '0px'); let manca = 0;
  for (const a of piede.querySelectorAll('a')) {
    const b = a.getBoundingClientRect(), vuoto = radice.scrollHeight - scrollY - b.bottom;
    for (let x = Math.max(0, Math.floor(b.left / 6)); x <= Math.min(n - 1, Math.floor(b.right / 6)); x++) manca = Math.max(manca, cima(x) + 8 - vuoto);
  }
  radice.style.setProperty('--aula-fondo', Math.ceil(manca) + 'px');
}
// Il gufetto gira la testa verso il mouse, segue gli aeroplanini lanciati e saluta con un'ala; con un clic fa un giro completo con la testa.
function anima(dt) {
  if (!gl || !vivo || (gufoT += dt) < .033) return;
  dt = gufoT; gufoT = 0; const cy = A - gufoA * .8, dx = topo.x - gufoX, dy = topo.y - cy, fermo = performance.now() - topo.t > 3500, vicino = !fermo && Math.hypot(dx, dy) < 130, gioia = tempo < gufoGioia, preda = aerei.findLast(p => p.lancio);
  if (preda) { testa.mx = stringi((preda.x - gufoX) / 300, -1, 1); testa.my = stringi((preda.y - cy) / 300, -.9, .3); }
  else if (!fermo) { testa.mx = stringi(dx / 460, -1, 1); testa.my = stringi(dy / 460, -.8, .3); } else if (tempo > testa.cambio) { testa.cambio = tempo + caso(2.5, 6); testa.mx = caso(-.4, .9); testa.my = caso(-.5, .1); }
  const k = 1 - Math.exp(-dt * 7), svelto = 1 - Math.exp(-dt * 14); testa.x += (testa.mx - testa.x) * k; testa.y += (testa.my - testa.y) * k; testa.riso += ((vicino || gioia ? 1 : 0) - testa.riso) * svelto;
  if (tempo > testa.batte + .14) testa.batte = tempo + caso(2.2, 6); testa.ciglia = tempo > testa.batte ? 0 : 1;
  testa.sx += ((gioia ? 1.0 + .45 * Math.sin(tempo * 16) : .03 * Math.sin(tempo * 1.4)) - testa.sx) * svelto; testa.dx += ((gioia ? 1.0 + .45 * Math.sin(tempo * 16) : vicino ? 1.1 + .45 * Math.sin(tempo * 9) : .03 * Math.sin(tempo * 1.4 + 1)) - testa.dx) * svelto;
  if (piroetta > 0) piroetta = Math.max(0, piroetta - dt * (2.5 + 7 * Math.sin(Math.PI * Math.min(1, piroetta / TAU))));
  molla.v += (-150 * molla.y - 7 * molla.v) * dt; molla.y = stringi(molla.y + molla.v * dt, -.5, .5);
  const firma = [testa.x, testa.y, testa.riso, testa.ciglia, testa.sx, testa.dx, molla.y, piroetta].map(n => n.toFixed(2)).join(); if (firma !== testa.firma) { testa.firma = firma; accendi(); }
}

/* ---------- Animazione ---------- */
let somma = 0, conta = 0, tettiT = 0, nappaT = 0;
function qualita(dt) {
  if (tempo < 2.5) return;
  somma += dt; if (++conta < 90) return;
  const media = somma / conta; somma = conta = 0;
  if (media > .024 && livello < 3) { livello++; misura(); }
  else if (media > .045) { ferma(); svuota(); aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); } // computer troppo lento: restano gli oggetti e il banco
}
function quadro(ora) {
  giro = requestAnimationFrame(quadro);
  const passato = (ora - prima) / 1000; if (passato < .01) return;
  prima = ora; const dt = Math.min(passato, .05); tempo += dt;
  if (passato < .25) qualita(passato);
  if (!giro) return;
  const scatto = scrollY - rottaY; rottaY = scrollY;
  aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height);
  muoviSimboli(dt, scatto); muoviAerei(dt, scatto); muoviGesso(dt, scatto); muoviLampada(dt); muoviNota(dt); anima(dt); if (saltella(sulBanco, dt)) dipingiCose();
  dondola(dt); nappaT += dt; if (nappaT > .03) { nappaT = 0; const t = tetti.find(t => t.tipo === 'cubo'); if (t) t.sporco = true; }
  for (const t of tetti) if (t.cose?.length && saltella(t.cose, dt)) t.sporco = true;
  for (const t of tetti) if (t.sporco && visibile(t)) dipingi(t);
  if ((tettiT += dt) > 1) { tettiT = 0; if (!stagione()) togli(); }
}

/* ---------- Accensione, tasto e cambi della pagina ---------- */
const svuota = () => { nota = lampada = null; prossima = 3; aerei = []; scia = []; polvere = []; };
function ferma() { cancelAnimationFrame(giro); giro = 0; manina(false); }
function avvia() {
  ferma(); L = innerWidth; A = innerHeight; posa(); preparaScena(); posa(); svuota(); for (const t of tetti) if (t.w) dipingi(t);
  if (calmo.matches) { aria.setTransform(1, 0, 0, 1, 0, 0); aria.clearRect(0, 0, tela.width, tela.height); return; }
  misura(); prima = performance.now(); rottaY = scrollY; tempo = somma = conta = 0; testa.batte = 3; testa.cambio = gufoGioia = 0; giro = requestAnimationFrame(quadro);
}
function scrivi() { radice.classList.toggle('aula-spenti', !accesa); tasto.title = accesa ? 'Spegni il ritorno a scuola' : 'Accendi il ritorno a scuola'; tasto.setAttribute('aria-label', tasto.title); }
let attesa = 0;
function togli() {
  ferma(); osserva.disconnect(); tema.disconnect(); removeEventListener('pointermove', muovi); removeEventListener('pointerdown', faiClic); removeEventListener('click', fermaClic, true); removeEventListener('scroll', scorri); removeEventListener('resize', adatta);
  for (const e of [vetrina, tela, strato, tasto, stile, ...tetti.map(t => t.c)]) e.remove(); radice.style.removeProperty('--aula-tasto'); tetti.length = 0; accesa = false;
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


