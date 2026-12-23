/* Le architetture dei distretti. Ogni funzione riceve il gruppo g (origine al centro della piattaforma, raggio utile 5)
   e le informazioni del distretto; aggiunge solidi e, in g.moti, le animazioni leggere (ctx, tempo in secondi, vivo da 0 a 1). */
(() => {
'use strict';
const { U, COLORI, luce, misto, alfa, traccia, involucro, sfuma, casuale, alone, strutture } = window.Universe;
const O = COLORI.arancio, K = COLORI.ciano, B = COLORI.blu, CALDA = '#ffd3a1', FREDDA = '#a9d8ff';

const punto = (ctx, [x, y], r, colore, a = 1) => { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * .7; ctx.drawImage(alone(colore), x - r * 4, y - r * 4, r * 8, r * 8); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; ctx.fillStyle = misto(colore, '#ffffff', .6); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; };
const lungo = (punti, q) => { let tot = 0; const l = punti.slice(1).map((p, i) => { const d = Math.hypot(p[0] - punti[i][0], p[1] - punti[i][1]); tot += d; return d; }); let r = q * tot; for (let i = 0; i < l.length; i++) { if (r <= l[i]) { const t = r / l[i]; return [punti[i][0] + (punti[i + 1][0] - punti[i][0]) * t, punti[i][1] + (punti[i + 1][1] - punti[i][1]) * t]; } r -= l[i]; } return punti.at(-1); };

strutture.examlab = g => {
  g.alone(0, 0, 0, 9, B, .34);
  g.scatola(-4.3, -4.3, 0, 8.2, 7.6, .45, 'scuro');
  /* ala dietro e ala destra */
  const ala = g.scatola(1.3, -3.9, .45, 2.3, 4.6, 3.3, 'acciaio'); ala.e.finestre(7, 4, { seme: 4, colore: FREDDA, quota: .5 }); ala.s.finestre(3, 4, { seme: 5, quota: .4 });
  const torre = g.scatola(-3.4, -3.6, .45, 4.4, 4.4, 8.2, 'chiaro');
  /* schermo con il codice: il primo programma di chiunque */
  torre.s.riempi(.45, .5, 3.5, 5.1, '#071226').riempi(.45, .5, 3.5, .42, '#14294f');
  [[O, .7], [K, .95], [B, 1.2]].forEach(([c, u]) => torre.s.cerchio(u, .71, .07, { f: c }));
  const righe = [['int', 'main', 0], ['cout', '<< "Ciao"', 1], ['for', '(i < 8)', 1], ['prova', '(i);', 2], ['return', '0;', 1]];
  righe.forEach(([a, b, r], i) => { const v = 1.42 + i * .78; torre.s.testo(a, .7 + r * .3, v, .4, i % 2 ? K : O).testo(b, .7 + r * .3 + a.length * .245 + .16, v, .4, '#d9e8ff', { peso: 500 }); });
  torre.s.testo('EXAM LAB', 2.2, 6.35, .62, '#f7faff', { allinea: 'center', peso: 800 }).riempi(.9, 6.85, 2.6, .07, O);
  torre.e.finestre(5, 11, { seme: 9, colore: FREDDA, quota: .42 });
  g.scatola(-2.9, -3.1, 8.65, 3.4, 3.4, .3, luce(B), { ombra: false });
  const corona = g.scatola(-3.1, -3.3, 8.95, 3.8, 3.8, .75, 'acciaio', { ombra: false }); corona.s.riempi(.3, .3, 3.2, .1, O); corona.e.riempi(.3, .3, 3.2, .1, O);
  g.cilindro(-1.2, -1.4, 9.7, .5, .35, 'metallo', { ombra: false }); g.cilindro(-1.2, -1.4, 10.05, .09, 1.7, 'metallo', { cima: .04, ombra: false, bordo: 0 });
  const atrio = g.scatola(-3.6, 1.2, .45, 4.4, 1.5, 1.25, 'acciaio'); atrio.s.finestre(8, 1, { quota: 1, pieno: .7, mv: .25 }); atrio.e.finestre(2, 1, { quota: 1, mv: .25 });
  /* un cippo per ogni linguaggio che Exam Lab esegue davvero */
  ['C', 'C++', 'PY', 'JAVA', 'SQL'].forEach((n, i) => { const c = g.scatola(-4.6 + i * 1.5, 4.1, 0, 1.25, .5, .95, 'acciaio'); c.s.testo(n, .625, .46, .46, i % 2 ? K : O, { allinea: 'center' }); c.t.riempi(.1, .12, 1.05, .1, i % 2 ? K : O); });
  const antenna = g.p(-1.2, -1.4, 11.8), cursore = torre.s.rett(2.0, 4.4, .2, .4);
  g.moti.push((ctx, t) => { punto(ctx, antenna, 1.7, O, .55 + .45 * Math.sin(t * 2)); if (t % 1.2 < .7) { ctx.fillStyle = '#d9e8ff'; ctx.fill(traccia(cursore)); } });
};

strutture.foundry = g => {
  g.alone(-1, 2.6, 0, 7, O, .5); g.alone(3.4, -.8, 0, 4, O, .35);
  /* ciminiere a tronchi, con due anelli incandescenti */
  for (const [x, r, quote] of [[2.9, .62, [0, 4.6, 5.4, 7]], [4.35, .52, [0, 3.5, 4.2, 5.6]]]) quote.slice(1).forEach((q, i) => {
    const giu = quote[i] + (i ? .14 : 0), raggio = r - i * .06; g.cilindro(x, -3.9, giu, raggio, q - giu, 'acciaio', { cima: raggio - .05, ombra: !i });
    if (i < 2) g.cilindro(x, -3.9, q, raggio, .14, luce(O), { ombra: false, bordo: 0 });
  });
  const corpo = g.scatola(-4.6, -3.4, 0, 6.6, 5, 2.9, 'acciaio');
  /* tetto a shed: le vetrate guardano verso chi osserva */
  for (let i = 0; i < 4; i++) { const x = -4.6 + i * 1.65, X = x + 1.65, z = 2.9, Z = 4.2, y = -3.4, Y = 1.6;
    g.libero([x, y, z, X, Y, Z], Object.assign([
      { punti: [[x, y, z], [X, y, Z], [X, Y, Z], [x, Y, z]], f: sfuma(g.p(x, Y, z), g.p(X, y, Z), '#1d3460', '#456aa6'), s: 'rgba(190,215,255,.25)', l: .6 },
      { punti: [[x, Y, z], [X, Y, Z], [X, Y, z]], f: '#1b315c' },
      { punti: [[X, Y, Z], [X, y, Z], [X, y, z], [X, Y, z]], f: sfuma(g.p(X, Y, Z), g.p(X, Y, z), '#ffc58c', '#b8622a') },
      ...[1, 2, 3, 4].map(n => ({ punti: [[X, y + n, Z], [X, y + n, z]], s: '#1b2c50', l: 1.4, chiuso: false }))
    ], { senzaOmbra: true }));
  }
  corpo.s.riempi(3.75, .55, 2.3, 2.35, '#2a1420').riempi(3.9, .7, 2, 2.2, sfuma(corpo.s.punto(4.9, .7), corpo.s.punto(4.9, 2.9), '#ff8a2b', '#ffe0ac'));
  for (let i = 1; i < 5; i++) corpo.s.linea([[3.9, .7 + i * .24], [5.9, .7 + i * .24]], '#5b2c1c', .045);
  corpo.s.testo('C/C++', .45, 1.15, 1.02, '#f7faff', { peso: 800 }).riempi(.5, 1.85, 2.7, .08, O); corpo.e.finestre(6, 2, { colore: CALDA, seme: 2, quota: .7 });
  /* crogiolo */
  g.cilindro(3.7, -.9, 0, 1.15, .4, 'scuro'); const cr = g.cilindro(3.7, -.9, .4, .85, 1.35, 'metallo', { cima: 1.02 }); g.cilindro(3.7, -.9, 1.6, .84, .17, luce('#ffa550'), { ombra: false, bordo: 0 });
  /* nastro: porta i pezzi dalla fornace al braccio */
  const nastro = g.scatola(-4.5, 3.15, .35, 7.4, 1.05, .28, 'scuro'); for (let i = 0; i < 5; i++) g.scatola(-4.2 + i * 1.65, 3.35, 0, .25, .65, .35, 'metallo', { bordo: .1 });
  nastro.s.riempi(0, .1, 7.4, .06, O);
  g.cilindro(3.95, 3.3, 0, .72, .45, 'chiaro');
  const cassa = (ctx, x, a) => { const y = 3.4, z = .63, l = .56, P = (i, j, k) => g.p(x + i * l, y + j * l, z + k * l); ctx.globalAlpha = a; for (const [q, c] of [[[P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)], '#ffc996'], [[P(0, 1, 1), P(1, 1, 1), P(1, 1, 0), P(0, 1, 0)], '#d57d38'], [[P(1, 1, 1), P(1, 0, 1), P(1, 0, 0), P(1, 1, 0)], '#7d431f']]) { ctx.fillStyle = c; ctx.fill(traccia(q)); } ctx.globalAlpha = 1; };
  const asta = (ctx, a, b, l, c) => { ctx.lineCap = 'round'; ctx.strokeStyle = '#0c1730'; ctx.lineWidth = l + 2.4; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); ctx.strokeStyle = c; ctx.lineWidth = l; ctx.stroke(); ctx.lineCap = 'butt'; };
  const bocca = g.p(.3, 1.7, 1), fuso = cr.cima;
  g.moti.push((ctx, t) => {
    for (let i = 0; i < 3; i++) { const q = (t * .06 + i / 3) % 1; cassa(ctx, -4.4 + q * 6.6, Math.min(1, q * 12, (1 - q) * 12)); }
    const f = (t * .18) % 1, s = f < .5 ? 0 : 1, m = .5 - .5 * Math.cos(f * Math.PI * 2);
    const spalla = g.p(3.95, 3.3, .5), gomito = g.p(3.95 - .5 - m * .3, 3.3 - .1, 2.3 - m * .15), mano = g.p(3.95 - 1.5 + m * 1.2, 3.55 - m * 1.6, 1.35 + Math.sin(f * Math.PI * 2) ** 2 * .7);
    asta(ctx, spalla, gomito, 5.5, '#c9793a'); asta(ctx, gomito, mano, 3.6, '#f0a35c'); asta(ctx, mano, [mano[0], mano[1] + 6], 2, '#b9cdec'); for (const [q, r] of [[spalla, 5], [gomito, 4]]) { ctx.fillStyle = '#0c1730'; ctx.beginPath(); ctx.arc(...q, r + 1.2, 0, 7); ctx.fill(); ctx.fillStyle = '#b9cdec'; ctx.beginPath(); ctx.arc(...q, r - .6, 0, 7); ctx.fill(); } punto(ctx, [mano[0], mano[1] + 8], 1.5, O, .9);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .32 + .1 * Math.sin(t * 3.1) + .05 * Math.sin(t * 7.3); ctx.drawImage(alone(O), bocca[0] - 60, bocca[1] - 50, 120, 100); ctx.drawImage(alone(O), fuso[0] - 45, fuso[1] - 40, 90, 70); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  });
};

strutture.academy = (g, info) => {
  g.alone(-.5, 1.5, 0, 8, O, .3); g.alone(0, -1, 0, 8, B, .25);
  g.scatola(-4.6, -4, 0, 8.4, 7.3, .3, 'acciaio'); g.scatola(-4.3, -3.7, .3, 7.8, 6.7, .3, 'chiaro');
  const cella = g.scatola(-3.7, -3.1, .6, 6.4, 4.3, 3, 'acciaio');
  cella.s.riempi(2.55, .75, 1.3, 2.25, sfuma(cella.s.punto(3, .75), cella.s.punto(3, 3), '#ffb469', '#ffe6c2')); for (const u of [.75, 4.45]) cella.s.riempi(u, 1, 1.2, 1.3, '#ffcf98', { a: .8 });
  for (let i = 0; i < 7; i++) { const x = -3.75 + i * 1.1; g.cilindro(x, 2.3, .6, .24, 3, 'metallo', { cima: .2, bordo: 0 }); }
  for (let i = 0; i < 4; i++) g.cilindro(2.85, -2.7 + i * 1.22, .6, .24, 3, 'metallo', { cima: .2, bordo: 0 });
  const fregio = g.scatola(-4.2, -3.6, 3.6, 7.5, 6.4, .8, 'chiaro', { ombra: false }); fregio.s.testo('JAVA ACADEMY', 3.75, .42, .56, '#f7faff', { allinea: 'center', peso: 800 }); fregio.e.riempi(.3, .35, 5.8, .09, O);
  g.scatola(-3.7, -3.1, 4.4, 6.5, 5.4, .3, 'acciaio', { ombra: false });
  const tamburo = g.cilindro(-.45, -.4, 4.7, 2.1, 1.1, 'chiaro', { ombra: false }), [tx, ty] = g.p(-.45, -.4, 5.15);
  for (let i = -4; i <= 4; i++) { const a = i * .33, x = tx + Math.sin(a) * 2.1 * tamburo.A, y = ty + Math.cos(a) * 2.1 * tamburo.B; tamburo.segni.push({ p: traccia([[x - 3.6 * Math.cos(a), y - 9], [x + 3.6 * Math.cos(a), y - 9], [x + 3.6 * Math.cos(a), y + 3], [x - 3.6 * Math.cos(a), y + 3]]), f: CALDA, a: .9 }); }
  g.cupola(-.45, -.4, 5.8, 1.95); g.cilindro(-.45, -.4, 8.05, .38, .55, luce(O), { ombra: false, bordo: 0 }); g.cilindro(-.45, -.4, 8.6, .5, .55, 'chiaro', { cima: .03, ombra: false });
  /* un obelisco per missione: acceso se è aperta, spento se deve ancora uscire */
  const missioni = info.contenuti.filter(c => c.tipo === 'missione');
  missioni.forEach((m, i) => { const y = 3.6 - i * 2.25, o = g.scatola(4.3, y - .3, 0, .7, .7, 2.1, m.aperto ? 'chiaro' : 'scuro', { rientro: .16 }), cima = g.p(4.65, y + .05, 2.35); if (m.aperto) { g.alone(4.65, y, 0, 2, O, .4); g.moti.push((ctx, t) => punto(ctx, cima, 2.6, O, .75 + .25 * Math.sin(t * 1.6 + i))); } else o.segni.push({ p: traccia([[-.13, -.13], [.13, -.13], [.13, .13], [-.13, .13]].map(([a, b]) => g.p(4.65 + a, y + .05 + b, 2.45))), s: '#7f9ac4', l: .8 }); });
  const lanterna = g.p(-.45, -.4, 8.35); g.moti.push((ctx, t) => { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55 + .1 * Math.sin(t * 1.3); ctx.drawImage(alone(O), lanterna[0] - 46, lanterna[1] - 46, 92, 92); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; });
};

strutture.data = g => {
  g.alone(-1, 0, 0, 8.5, K, .32);
  const anelli = [];
  const silo = (x, y, r, n, h) => { g.cilindro(x, y, 0, r + .3, .3, 'scuro'); let z = .3; for (let i = 0; i < n; i++) { const c = g.cilindro(x, y, z, r, h, 'acciaio', { ombra: i === 0 }); const [cx, cy] = g.p(x, y, z + h * .5); for (let k = 0; k < 3; k++) { const a = .35 + k * .16, X = cx + Math.sin(a) * r * c.A, Y = cy + Math.cos(a) * r * c.B; c.segni.push({ p: traccia([[X - 1.5, Y - 1.5], [X + 1.5, Y - 1.5], [X + 1.5, Y + 1.5], [X - 1.5, Y + 1.5]]), f: k === (i + n) % 3 ? O : FREDDA }); } z += h; if (i < n - 1) { g.cilindro(x, y, z, r * .93, .2, luce(K), { ombra: false, bordo: 0 }); anelli.push([g.p(x, y, z), r * .95, i / n]); z += .2; } } g.cilindro(x, y, z, r * .72, .14, luce(misto(K, '#0d2145', .35)), { ombra: false, bordo: 0 }); };
  silo(-2.4, -2.3, 2.05, 4, 1.45); silo(2.4, -2.9, 1.6, 3, 1.35); silo(-2.7, 2.7, 1.5, 2, 1.25);
  /* armadi dei server */
  for (let i = 0; i < 3; i++) { const x = .3 + i * 1.6, a = g.scatola(x, .2, 0, .95, 3, 2.1, 'scuro'); for (let r = 0; r < 6; r++) { a.e.riempi(.25, .25 + r * .3, 2.5, .05, r % 3 ? '#2d5c8f' : K, { a: .9 }); a.s.riempi(.15, .25 + r * .3, .65, .14, '#0a1733'); a.s.riempi(.2, .29 + r * .3, .1, .06, (r + i) % 4 ? K : O); } a.t.riempi(.2, .3, .55, 2.4, '#1a3158'); }
  const banco = g.scatola(-.4, 4, 0, 4.8, .55, .95, 'acciaio'); banco.s.testo('SELECT * FROM', .25, .46, .46, K);
  g.moti.push((ctx, t) => { for (const [[x, y], r, f] of anelli) { const a = Math.max(0, Math.sin(t * 1.1 - f * 4)) ** 3; ctx.globalAlpha = .15 + a * .85; ctx.strokeStyle = '#c9f2ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - .1 * U, r * Math.sqrt(1.5) * U, r * Math.SQRT1_2 * U, 0, .05, Math.PI - .05); ctx.stroke(); } ctx.globalAlpha = 1; });
};

strutture.cpu = g => {
  g.alone(0, 0, 0, 9, O, .42);
  /* piste sulla piattaforma */
  for (let i = 0; i < 7; i++) { const a = -3 + i, f = i % 2 ? O : misto(O, '#0b1730', .35), q = a * 1.32; g.aTerra([[a, 3.9], [a, 4.4 + Math.abs(a) * .08], [q, 5.05]], f, .07); g.aTerra([[3.9, a], [4.4 + Math.abs(a) * .08, a], [5.05, q]], f, .07); g.aTerra([[a, -3.9], [q, -5.05]], f, .07); g.aTerra([[-3.9, a], [-5.05, q]], f, .07); }
  for (let i = 0; i < 9; i++) { const a = -3.35 + i * .8; for (const [x, y, w, d] of [[a, 3.5, .36, .75], [3.5, a, .75, .36]]) { g.scatola(x, y, 0, w, d, .55, 'metallo', { bordo: .2 }); } }
  g.scatola(-3.3, -3.3, .15, 6.6, 6.6, .3, luce(O), { bordo: 0, ombra: false });
  const corpo = g.scatola(-3.6, -3.6, .45, 7.2, 7.2, 1.5, 'scuro'); corpo.s.riempi(.4, .62, 6.4, .05, '#3d5f99').riempi(.4, .85, 6.4, .05, '#2a4676'); corpo.e.riempi(.4, .62, 6.4, .05, '#2a4676').riempi(.4, .85, 6.4, .05, '#1f365f');
  for (const [u, v] of [[.55, .55], [6.65, .55], [.55, 6.65], [6.65, 6.65]]) corpo.t.cerchio(u, v, .24, { f: '#0c1a36', s: '#7d9fd2', l: .8 });
  g.scatola(-2.5, -2.5, 1.95, 5, 5, .22, luce(O), { bordo: 0, ombra: false });
  g.scatola(-2.75, -2.75, 2.17, 5.5, 5.5, 1, 'acciaio', { ombra: false }).s.testo('AX BX CX DX', 2.75, .52, .5, O, { allinea: 'center' });
  g.scatola(-1.85, -1.85, 3.17, 3.7, 3.7, .22, luce(O), { bordo: 0, ombra: false });
  const cap = g.scatola(-2.05, -2.05, 3.39, 4.1, 4.1, .95, 'chiaro', { ombra: false }); cap.t.riempi(.3, .3, 3.5, 3.5, '#101f40').testo('8086', 2.05, 2.08, 1.45, '#ffb066', { allinea: 'center', peso: 800 });
  cap.t.linea([[.3, .3], [3.8, .3], [3.8, 3.8], [.3, 3.8], [.3, .3]], O, .06);
  /* quattro piloni reggono il campo sopra il nucleo */
  const cime = [[-3.05, -3.05], [3.05, -3.05], [3.05, 3.05], [-3.05, 3.05]].map(([x, y]) => { const h = g.scatola(x - .28, y - .28, 1.95, .56, .56, 4.2, 'metallo', { rientro: .1, ombra: false }); h.s.riempi(.24, .5, .08, 3.1, O); h.e.riempi(.24, .5, .08, 3.1, O); return g.p(x, y, 6.25); });
  const cuore = g.p(0, 0, 4.4), piste = [];
  for (let i = 0; i < 7; i++) { const a = -3 + i, q = a * 1.32; piste.push([[a, 4.25], [a, 4.4 + Math.abs(a) * .08], [q, 5.05]].map(p => g.p(...p)), [[4.25, a], [4.4 + Math.abs(a) * .08, a], [5.05, q]].map(p => g.p(...p))); }
  g.moti.push((ctx, t) => {
    ctx.globalAlpha = .5; ctx.strokeStyle = O; ctx.lineWidth = 1.2; ctx.stroke(traccia(cime)); ctx.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const q = (t * .16 + i / 4) % 1, a = cime[i], b = cime[(i + 1) % 4]; punto(ctx, [a[0] + (b[0] - a[0]) * ((t * .35) % 1), a[1] + (b[1] - a[1]) * ((t * .35) % 1)], 2, O, .9); const s = 2.05 * (1 - q * .25), z = 4.4 + q * 2.6; ctx.globalAlpha = Math.sin(q * Math.PI) * .5; ctx.strokeStyle = '#ffbe85'; ctx.lineWidth = 1.1; ctx.stroke(traccia([[-s, -s], [s, -s], [s, s], [-s, s]].map(([x, y]) => g.p(x, y, z)))); }
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .28 + .08 * Math.sin(t * 2); ctx.drawImage(alone(O), cuore[0] - 90, cuore[1] - 65, 180, 130); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    piste.forEach((p, i) => { const q = (t * .5 + i * .37) % 2.4; if (q < 1) punto(ctx, lungo(p, q), 1.3, O, .9); });
  });
};

strutture.network = g => {
  g.alone(0, 0, 0, 9, K, .3); g.alone(2, 3, 0, 5, B, .3);
  const T = [[-4.6, -4.5, 2.1, 2, 6.4, 3], [-1.7, -4.6, 1.7, 1.9, 4.4, 5], [.9, -4.5, 2, 2.1, 7.6, 7], [3.4, -3.9, 1.5, 1.6, 3.6, 8], [-4.5, -1.5, 1.8, 1.9, 4.6, 11], [-1.5, -1.4, 2.2, 2.2, 5.4, 13], [2.2, -1.1, 2.3, 1.9, 2.7, 17], [-4.4, 1.6, 1.9, 2.1, 3, 19], [-1.3, 2, 1.7, 1.7, 2, 23], [1.9, 2, 2.3, 2.2, 1.5, 29]];
  const tetti = T.map(([x, y, w, d, h, seme], i) => {
    const b = g.scatola(x, y, 0, w, d, h, ['acciaio', 'scuro', 'chiaro'][i % 3]); const c = i % 4 === 1 ? CALDA : FREDDA;
    if (h > 1.8) { b.s.finestre(Math.round(w * 2), Math.round(h * 1.7), { seme, colore: c, quota: .46, mu: .2, mv: .3 }); b.e.finestre(Math.round(d * 2), Math.round(h * 1.7), { seme: seme + 1, colore: c, quota: .36, mu: .2, mv: .3 }); }
    b.s.riempi(0, .06, w, .07, K, { a: .8 }); b.e.riempi(0, .06, d, .07, K, { a: .55 });
    g.scatola(x + w * .28, y + d * .28, h, w * .44, d * .44, .3, 'metallo', { ombra: false, bordo: .15 });
    const antenna = [0, 2, 5, 7].includes(i) ? 1.7 : 0; if (antenna) { g.cilindro(x + w / 2, y + d / 2, h + .3, .07, antenna, 'metallo', { cima: .03, ombra: false, bordo: 0 }); }
    return g.p(x + w / 2, y + d / 2, h + .3 + antenna);
  });
  /* parabola sul tetto basso */
  const [px, py] = g.p(3.05, 3.1, 2.75), q = new Path2D(), r = new Path2D(); q.ellipse(px, py, 19, 13, -.55, 0, 7); r.ellipse(px + 2, py + 1.5, 14, 9, -.55, 0, 7);
  g.solidi.at(-1).segni.push({ p: q, f: sfuma([px - 18, py], [px + 18, py], '#d5e4fa', '#5c7bac') }, { p: r, f: sfuma([px - 12, py], [px + 14, py], '#33548a', '#a9c3e8') }, { p: traccia([[px, py], [px + 11, py - 15]], false), s: '#d5e4fa', l: 1.6 });
  const archi = [[0, 2], [2, 5], [5, 7], [0, 5], [5, 9], [2, 3], [7, 8], [8, 9]].map(([a, b]) => { const A = tetti[a], Z = tetti[b], m = [(A[0] + Z[0]) / 2, Math.min(A[1], Z[1]) - Math.hypot(A[0] - Z[0], A[1] - Z[1]) * .22]; const p = new Path2D(); p.moveTo(...A); p.quadraticCurveTo(...m, ...Z); return { A, Z, m, p }; });
  const su = ({ A, Z, m }, t) => [0, 1].map(i => (1 - t) ** 2 * A[i] + 2 * t * (1 - t) * m[i] + t * t * Z[i]);
  g.moti.push((ctx, t) => { ctx.strokeStyle = K; ctx.lineWidth = 1; ctx.globalAlpha = .42; archi.forEach(a => ctx.stroke(a.p)); ctx.globalAlpha = 1; archi.forEach((a, i) => { const q = (t * .28 + i * .31) % 1; punto(ctx, su(a, i % 2 ? 1 - q : q), 1.7, i % 3 ? K : O, Math.min(1, q * 8, (1 - q) * 8)); }); [0, 2, 5, 7].forEach((n, i) => punto(ctx, tetti[n], 1.8, K, .5 + .5 * Math.sin(t * 2 + i * 1.7))); });
};

strutture.git = g => {
  g.alone(0, 0, 0, 8.5, O, .28); g.alone(1, 3, 0, 5, K, .28);
  const torre = g.scatola(-4.5, -4.7, 0, 2.3, 2.1, 5.4, 'acciaio'); torre.s.finestre(3, 7, { seme: 3, quota: .35, basso: .4 }); torre.e.finestre(3, 7, { seme: 6, quota: .35, colore: FREDDA });
  g.scatola(-4.75, -4.95, 5.4, 2.8, 2.6, .18, luce(O), { ombra: false, bordo: 0 }); const vetro = g.scatola(-4.9, -5.1, 5.58, 3.1, 2.9, 1.25, 'scuro', { ombra: false }); vetro.s.riempi(.15, .25, 2.8, .7, '#ffcf98', { a: .92 }); vetro.e.riempi(.15, .25, 2.6, .7, '#e39b5c', { a: .9 }); for (let i = 1; i < 4; i++) { vetro.s.linea([[i * .75, .25], [i * .75, .95]], '#172a50', .06); vetro.e.linea([[i * .7, .25], [i * .7, .95]], '#0d1b38', .06); }
  g.scatola(-4.6, -4.8, 6.83, 2.5, 2.3, .3, 'chiaro', { ombra: false });
  const depo = g.scatola(-1.2, -4.8, 0, 5.8, 2, 2, 'acciaio'); depo.s.testo('main', .35, 1.02, .85, O, { peso: 800 }); for (let i = 0; i < 4; i++) depo.s.riempi(2.75 + i * .75, .75, .5, 1.25, '#ffcf98', { a: .85 }); depo.e.finestre(3, 2, { seme: 2 });
  /* i tre rami, su viadotti: partono da main, avanzano e si riuniscono */
  const z = 1.5, rami = [
    { c: O, l: .3, p: [[-4.7, .1], [4.7, .1]], nodi: [[-3.9, .1], [-2.4, .1], [1, .1], [2.7, .1], [4.1, .1]] },
    { c: K, l: .22, p: [[-2.4, .1], [-.9, 2.3], [1.3, 2.3], [2.7, .1]], nodi: [[-.6, 2.3], [1, 2.3]] },
    { c: B, l: .22, p: [[-3.9, .1], [-2.1, 4.1], [2.3, 4.1], [4.1, .1]], nodi: [[-1.7, 4.1], [.2, 4.1], [2, 4.1]] }];
  const largo = (a, b, l) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / d * l, (b[0] - a[0]) / d * l]; return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]]; };
  for (const q of [[-4.4, 0], [-.8, 0], [4.2, 0], [-.3, 2.2], [.9, 2.2], [-1.5, 4], [2, 4]]) g.scatola(q[0], q[1] - .1, 0, .3, .4, z - .28, 'scuro', { bordo: .15 });
  /* i binari sono un unico solido piatto: tutto il resto gli sta dietro o sotto */
  const segni = [];
  for (const r of [rami[0], rami[1], rami[2]]) for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], b = r.p[i + 1], q = largo(a, b, r.l + .14); segni.push({ p: traccia(involucro(q.map(p => g.p(...p, z)).concat(q.map(p => g.p(...p, z - .28))))), f: '#0f1f40' }); }
  for (const r of [rami[2], rami[1], rami[0]]) { const via = r.p.map(p => g.p(...p, z)); segni.push({ p: traccia(via, false), s: '#4b6da6', l: (r.l + .14) * 2 * U * .8 }, { p: traccia(via, false), s: '#14264a', l: r.l * 2 * U * .8 }, { p: traccia(via, false), s: r.c, l: 2.4 }); }
  for (const r of [rami[0], rami[1], rami[2]]) for (const n of r.nodi) { const [x, y] = g.p(...n, z), k = new Path2D(), s = new Path2D(), d = new Path2D(); k.ellipse(x, y + 3, 11.5, 6.8, 0, 0, 7); s.ellipse(x, y - 2, 11.5, 6.8, 0, 0, 7); d.ellipse(x, y - 2, 6.4, 3.8, 0, 0, 7); segni.push({ p: k, f: '#0b1834' }, { p: s, f: '#9db7df' }, { p: d, f: r.c }, { alone: [x, y - 2, 26], c: r.c, a: .5 }); }
  g.solido(-4.8, -.4, z - .28, 4.8, 4.5, z + .2, segni, false);
  const corse = rami.map(r => r.p.map(p => g.p(...p, z + .08)));
  g.moti.push((ctx, t) => corse.forEach((c, i) => { for (let k = 0; k < 2; k++) { const q = (t * (.11 + i * .015) + k * .5 + i * .2) % 1; punto(ctx, lungo(c, q), 2.5, rami[i].c, Math.min(1, q * 10, (1 - q) * 10)); } }));
};

strutture.portal = (g, info) => {
  g.vetta = 9.3;
  g.alone(0, 1, 0, 9.5, B, .5); g.alone(0, 2, 0, 6, K, .3);
  g.cilindro(0, 0, 0, 4.9, .35, 'scuro'); g.cilindro(0, 0, .35, 4.2, .3, 'acciaio', { ombra: false });
  for (let i = 0; i < 3; i++) g.scatola(-1.5, 3.9 - i * .35, 0, 3, .95, .25 + i * .2, 'chiaro', { ombra: false });
  /* anello in piedi, nel piano x-z */
  const zc = 4.35, R = 3.6, r = 2.75, y0 = -.75, y1 = .55, giro = (raggio, y) => Array.from({ length: 72 }, (_, i) => { const a = i * Math.PI / 36; return g.p(Math.cos(a) * raggio, y, zc + Math.sin(a) * raggio); });
  const segni = [], fuori = giro(R, y1), dentro = giro(r, y1), fondo = giro(r, y0), corona = new Path2D(); for (const l of [fuori, [...dentro].reverse()]) { l.forEach((p, i) => i ? corona.lineTo(...p) : corona.moveTo(...p)); corona.closePath(); }
  const [a1] = [fuori[36]], b1 = fuori[0], buco = traccia(dentro), retro = traccia(fondo);
  segni.push({ p: traccia(involucro(fuori.concat(giro(R, y0)))), f: sfuma(a1, b1, '#2b4a80', '#0d1b38') }, { p: buco, f: sfuma(a1, b1, '#16305e', '#5e86c4') }, { p: corona, f: sfuma(fuori[18], fuori[54], '#93b3e2', '#2c4a80') }, { p: traccia(fuori), s: 'rgba(210,228,255,.5)', l: .8 }, { p: traccia(dentro), s: K, l: 2.2 }, { p: traccia(giro(3.2, y1)), s: '#16294f', l: 5 });
  g.solido(-R, y0, .65, R, y1, zc + R, segni, false);
  /* cinque tacche e cinque basamenti: uno per gioco */
  const giochi = info.contenuti.length, tacche = Array.from({ length: giochi }, (_, i) => { const a = Math.PI * (1.12 - 1.24 * i / Math.max(1, giochi - 1)); return g.p(Math.cos(a) * 3.2, y1, zc + Math.sin(a) * 3.2); });
  for (let i = 0; i < giochi; i++) { const a = Math.PI * (.93 - .86 * i / Math.max(1, giochi - 1)) , x = Math.cos(a) * 4.5, y = Math.max(1.1, Math.sin(a) * 4.5 * .55 + .4); if (Math.abs(x) < 1.7) continue; g.cilindro(x, y, .35, .42, .75, 'chiaro', { ombra: false }); g.cilindro(x, y, 1.1, .3, .12, luce(i % 2 ? K : O), { ombra: false, bordo: 0 }); }
  g.scatola(-4.6, -1.1, .35, 1.3, 1.9, 1.9, 'acciaio', { ombra: false, rientro: .12 }); g.scatola(3.3, -1.1, .35, 1.3, 1.9, 1.9, 'acciaio', { ombra: false, rientro: .12 });
  const spira = (raggio, a) => g.p(Math.cos(a) * raggio, (y0 + y1) / 2, zc + Math.sin(a) * raggio), centro = g.p(0, 0, zc);
  g.moti.push((ctx, t, vivo) => {
    ctx.save(); ctx.clip(buco); ctx.clip(retro); ctx.globalAlpha = 1; const f = ctx.createRadialGradient(...centro, 4, ...centro, 62); f.addColorStop(0, '#d9efff'); f.addColorStop(.16, '#69b4ff'); f.addColorStop(.5, '#1f4fa8'); f.addColorStop(1, '#0a1c44'); ctx.fillStyle = f; ctx.fill(retro);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { ctx.beginPath(); for (let k = 0; k <= 26; k++) { const q = k / 26, p = spira(2.75 * q, i * Math.PI * 2 / 7 + q * 2.6 - t * .5); k ? ctx.lineTo(...p) : ctx.moveTo(...p); } ctx.strokeStyle = i % 3 ? 'rgba(125,205,255,.4)' : 'rgba(255,170,95,.55)'; ctx.lineWidth = 1.6; ctx.stroke(); }
    for (let i = 0; i < 16; i++) { const q = 1 - (t * .12 + i * .618) % 1; const [x, y] = spira(2.7 * q, i * 2.4 + q * 2.6 - t * .5); ctx.globalAlpha = q * .9; ctx.fillStyle = '#d9efff'; ctx.beginPath(); ctx.arc(x, y, 1.1, 0, 7); ctx.fill(); }
    ctx.restore(); tacche.forEach((p, i) => punto(ctx, p, 2.6, i % 2 ? K : O, .7 + .3 * Math.sin(t * 1.5 + i)));
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .2 + .2 * vivo; ctx.drawImage(alone(B), centro[0] - 150, centro[1] - 150, 300, 300); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  });
};

/* Distretto futuro: fondamenta reali, edificio solo progettato (linee tratteggiate). */
strutture.cantiere = g => {
  g.vetta = 9.2;
  g.alone(0, 0, 0, 7, K, .16);
  g.scatola(-3.4, -2.6, 0, 5.4, 5, .35, 'scuro'); for (const [x, y] of [[-3.1, -2.3], [1.2, -2.3], [-3.1, 1.6], [1.2, 1.6]]) g.scatola(x, y, .35, .5, .5, 1.1, 'acciaio');
  const s = 'rgba(120,205,240,.62)', filo = (x, y, z, w, d, h) => { const P = (a, b, c) => [x + a * w, y + b * d, z + c * h], f = [[P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)], [P(0, 1, 1), P(1, 1, 1), P(1, 1, 0), P(0, 1, 0)], [P(1, 1, 1), P(1, 0, 1), P(1, 0, 0), P(1, 1, 0)]]; g.libero([x, y, z, x + w, y + d, z + h], Object.assign(f.map(punti => ({ punti, f: 'rgba(60,130,190,.07)', s, l: .9, tratti: [4, 3] })), { senzaOmbra: true })); };
  filo(-3.1, -2.3, 1.45, 4.8, 4.4, 1.5); filo(-2.5, -1.8, 2.95, 3.4, 3.2, 1.7);
  /* gru */
  g.scatola(3, -3.6, 0, 1, 1, .3, 'acciaio'); g.scatola(3.3, -3.3, .3, .4, .4, 4.9, 'caldo'); const base = g.solidi.at(-1).segni;
  const a = g.p(3.5, -3.1, 5.2), b = g.p(-2.6, -3.1, 5.2), c = g.p(5, -3.1, 5.2), d = g.p(3.5, -3.1, 6.2);
  base.push({ p: traccia([b, c], false), s: '#e59a57', l: 4 }, { p: traccia([b, d, c], false), s: '#b9cdec', l: .9 }, { p: traccia([a, d], false), s: '#e59a57', l: 3 });
  g.moti.push((ctx, t) => { const q = .5 + .5 * Math.sin(t * .35), x = -2 + q * 4, z = 4.1 + .3 * Math.sin(t * .5), h = g.p(x, -3.1, 5.15), k = g.p(x, -3.1, z); ctx.strokeStyle = '#b9cdec'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(...h); ctx.lineTo(...k); ctx.stroke(); punto(ctx, k, 2, O, .9); punto(ctx, d, 1.8, O, .5 + .5 * Math.sin(t * 2.4)); });
};

/* Struttura di riserva per un distretto nuovo che non ha ancora la sua architettura o la sua immagine. */
strutture.generica = (g, info) => {
  const c = COLORI[info.colore] || B; g.alone(0, 0, 0, 8, c, .32); g.scatola(-3.8, -3.8, 0, 7.6, 7.6, .4, 'scuro');
  const b = g.scatola(-2.8, -2.8, .4, 5.4, 5.4, 3, 'acciaio'); b.s.finestre(8, 4, { seme: 2 }).riempi(0, .1, 5.4, .08, c); b.e.finestre(8, 4, { seme: 3 }).riempi(0, .1, 5.4, .08, c);
  g.scatola(-1.9, -1.9, 3.4, 3.6, 3.6, .2, luce(c), { ombra: false, bordo: 0 }); const t = g.scatola(-2, -2, 3.6, 3.8, 3.8, 2.4, 'chiaro', { ombra: false }); t.s.finestre(6, 3, { seme: 5 }); t.e.finestre(6, 3, { seme: 7 });
};
})();
