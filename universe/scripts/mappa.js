/* Il motore della mappa: camera, strati, percorsi, puntatore. Non conosce i singoli distretti: legge i dati. */
(() => {
'use strict';
const { U, C, proietta, COLORI, MATERIALI, misto, alfa, traccia, involucro, casuale, Gruppo, alone, disegna, strutture, percorso, morbida } = window.Universe;
const PASSO = 15, LATO = 5.7, SMUSSO = 1.1, FONDO = '#070e1f', calmo = matchMedia('(prefers-reduced-motion: reduce)');
const smorza = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, stringi = (v, a, b) => Math.max(a, Math.min(b, v));
const sagoma = (x, y, l, z = 0, s = SMUSSO) => [[-l + s, -l], [l - s, -l], [l, -l + s], [l, l - s], [l - s, l], [-l + s, l], [-l, l - s], [-l, -l + s]].map(([a, b]) => proietta(x + a, y + b, z));

class Mappa {
  constructor(tela, dati, azioni) {
    Object.assign(this, { tela, dati, azioni, ctx: tela.getContext('2d', { alpha: false }), suolo: document.createElement('canvas'), alti: document.createElement('canvas'), cam: { x: 0, y: 0, k: 1 }, meta: { x: 0, y: 0, k: 1 }, centro: [0, 0], scelto: null, sopra: null, fuoco: 0, tempo: 0, sporco: true, margini: { alto: 0, destra: 0, basso: 0 } });
    this.verticale = innerWidth < innerHeight * .8; this.costruisci(); this.ascolta(); this.misura(true);
    this.giro = this.giro.bind(this); requestAnimationFrame(this.giro);
  }

  costruisci() {
    /* sugli schermi alti la città si dispone in verticale, così resta grande */
    this.distretti = this.dati.distretti.map(d => ({ ...d, cella: this.verticale && d.cellaVerticale || d.cella })).map(d => {
      const [x, y] = d.cella.map(v => v * PASSO), g = new Gruppo(x, y, .45), colore = COLORI[d.colore] || COLORI.blu;
      if (!d.immagine) (strutture[d.struttura] || strutture.generica)(g, d);
      /* altezza apparente: il punto più alto che si vede, riportato al centro della piattaforma */
      const cima = l => Math.max(...l.map(s => s.z1 + .45 - (s.x0 + s.y0) / 2)), alto = d.immagine ? d.immagine.altezza || 9 : cima(g.solidi);
      /* la targa poggia su ciò che sta al centro, non sulle torri laterali */
      const targa = g.vetta || (d.immagine ? alto : cima(g.solidi.filter(s => Math.abs(s.x0 + s.x1 - s.y0 - s.y1) < 7)));
      const v = { ...d, x, y, g, colore, alto, targa, luce: 0, base: proietta(x, y), segni: d.immagine ? [] : g.ordina(), contorno: sagoma(x, y, LATO, .45) };
      v.area = traccia(involucro(sagoma(x, y, LATO).concat(sagoma(x, y, 2.6, alto - 2.6)))); v.bordo = traccia(v.contorno);
      if (d.immagine) for (const s of ['base', 'luci']) if (d.immagine[s]) { const im = new Image(); im.onload = () => { this.sporco = true; }; im.src = d.immagine[s]; v['img_' + s] = im; }
      return v;
    });
    const occupate = new Set(this.distretti.map(d => d.cella.join())), max = Math.max(...this.distretti.flatMap(d => d.cella.map(Math.abs))) + 2;
    this.terra = []; this.citta = [];
    /* suolo: grandi luci, lotti e strade */
    this.terra.push({ alone: [0, 0, 1150], c: '#1d4fa8', a: .34, piatto: true }, { alone: [...proietta(PASSO, PASSO * .6), 620], c: '#8a4a1c', a: .2, piatto: true });
    const griglia = new Path2D(), lim = (max + .5) * PASSO; for (let v = -lim; v <= lim + .1; v += PASSO / 6) { griglia.moveTo(...proietta(v, -lim)); griglia.lineTo(...proietta(v, lim)); griglia.moveTo(...proietta(-lim, v)); griglia.lineTo(...proietta(lim, v)); }
    this.terra.push({ p: griglia, s: '#8bbcff', l: .5, a: .055 });
    for (let i = -max; i <= max; i++) for (let j = -max; j <= max; j++) {
      const lontano = Math.max(0, Math.hypot(i, j) - 1.2) / (max - .6), vela = Math.max(0, 1 - lontano); if (vela <= .02) continue;
      const x = i * PASSO, y = j * PASSO, libero = occupate.has(i + ',' + j);
      this.terra.push({ p: traccia(sagoma(x, y, 6.15, 0, 1.3)), f: '#0b1833', a: .85 * vela, s: '#2b4a80', l: .8 });
      if (!libero) this.isolato(i, j, vela);
    }
    /* percorsi: solo dove i dati dichiarano un legame */
    const usati = new Map();
    this.vie = this.dati.collegamenti.map((l, n) => {
      const a = this.distretti.find(d => d.id === l.da), b = this.distretti.find(d => d.id === l.a); if (!a || !b) { console.warn('Collegamento ignorato, distretto sconosciuto:', l); return null; }
      const punti = morbida(percorso(a.cella, b.cella, usati), (n % 3 - 1) * .42).map(([x, y]) => proietta(x, y, .1)), tratti = [0]; punti.slice(1).forEach((p, i) => tratti.push(tratti[i] + Math.hypot(p[0] - punti[i][0], p[1] - punti[i][1])));
      return { ...l, a, b, punti, tratti, lungo: tratti.at(-1), p: traccia(punti, false), colore: a.id === 'mission-portal' ? b.colore : a.colore, forza: 0 };
    }).filter(Boolean);
    for (const v of this.vie) { this.terra.push({ p: v.p, s: v.colore, l: 9, a: .07 }, { p: v.p, s: '#0a1530', l: 4.5, a: .9 }, { p: v.p, s: v.colore, l: 1.5, a: .62 }); for (const q of [v.punti[0], v.punti.at(-1)]) this.terra.push({ alone: [...q, 26], c: v.colore, a: .5, piatto: true }); }
    /* piattaforme */
    for (const d of [...this.distretti].sort((a, b) => a.x + a.y - b.x - b.y)) {
      const futuro = d.stato === 'futuro', sotto = sagoma(d.x, d.y, LATO, 0);
      if (d.img_base) continue;
      this.terra.push({ alone: [...proietta(d.x, d.y), 330], c: d.colore, a: futuro ? .08 : .2, piatto: true });
      this.terra.push({ p: traccia(involucro(sotto.concat(d.contorno))), f: '#0b1936' }, { p: d.bordo, f: futuro ? '#0c1a37' : '#152950', s: futuro ? '#5b8fb8' : '#4a70ad', l: 1, tratti: futuro ? [7, 5] : null }, { p: traccia(sagoma(d.x, d.y, LATO - .4, .45, 1)), s: d.colore, l: .8, a: futuro ? .15 : .38 });
      const ombre = new Path2D(); d.g.ombre.forEach(o => o.forEach((p, i) => i ? ombre.lineTo(...p) : ombre.moveTo(...p))); this.terra.push({ dentro: d.bordo, segni: [{ p: ombre, f: '#040a18', a: .5 }, ...d.g.suolo] });
    }
    this.citta.sort((a, b) => a.o - b.o); this.pile = [...this.citta, ...this.distretti.map(d => ({ o: d.x + d.y, d, segni: d.segni }))].sort((a, b) => a.o - b.o);
    /* pulviscolo in primo piano: si muove un po' più della città e dà profondità */
    const caso = casuale(8086); this.polvere = Array.from({ length: 46 }, () => ({ x: (caso() - .5) * 1700, y: (caso() - .5) * 1000, z: 1.12 + caso() * .5, r: .5 + caso() * .9, v: 3 + caso() * 7, c: caso() < .3 ? COLORI.arancio : '#a9d0ff', f: caso() * 7 }));
  }

  /* Il tessuto della città: basso davanti, più alto dietro, sempre in penombra. */
  isolato(i, j, vela) {
    const caso = casuale((i + 20) * 97 + (j + 20) * 31), g = new Gruppo(i * PASSO, j * PASSO, 0), tinta = m => Object.fromEntries('tse'.split('').map(k => [k, misto(FONDO, MATERIALI[m][k], .12 + vela * .7)])), davanti = i + j > 0;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      if (caso() < .2) continue; const w = 2 + caso() * 1.3, d = 2 + caso() * 1.3, h = davanti ? .4 + caso() * 1.1 : .6 + caso() ** 1.7 * (i + j < -2 ? 4.6 : 3.2);
      const s = g.scatola(-5.4 + a * 3.8, -5.4 + b * 3.8, 0, w, d, h, tinta('sagoma'), { bordo: .1 * vela, ombra: false });
      if (h > 1 && vela > .25) for (const f of [s.s, s.e]) f.finestre(4, Math.round(h * 1.6), { seme: a * 9 + b * 3 + i, quota: .16, colore: caso() < .5 ? '#7a6a5c' : '#4f79ad', spento: '#081226', mu: .2, mv: .25 });
    }
    this.citta.push({ o: (i + j) * PASSO, base: proietta(i * PASSO, j * PASSO), segni: g.ordina() });
  }

  /* ---- misure e camera ---- */
  misura(subito) {
    const r = this.tela.getBoundingClientRect(); if (!r.width) return; const verticale = r.width < r.height * .8;
    if (verticale !== this.verticale) { this.verticale = verticale; this.costruisci(); for (const k of ['scelto', 'ultimo', 'sopra']) this[k] = this[k] && this.distretti.find(d => d.id === this[k].id); subito ||= !this.scelto; }
    Object.assign(this, { w: r.width, h: r.height }); this.risoluzione();
    this.limiti(); this.azioni.misura?.(this);
    if (subito) { this.cam = { ...this.insieme }; this.meta = { ...this.cam }; this.volo = null; this.generale = true; } else if (this.scelto) this.vola(this.vista(this.scelto), 0); else if (this.generale) this.vola(this.insieme, 0);
    if (calmo.matches) this.disegna();
  }
  /* Se un dispositivo fatica durante il movimento, si disegna a risoluzione 1 finché la camera non si ferma. */
  risoluzione(ridotta = false) {
    const dpr = ridotta ? 1 : Math.min(devicePixelRatio || 1, this.w < 700 ? 2.5 : 2); this.ridotta = ridotta; this.dpr = dpr; this.sporco = true;
    for (const c of [this.tela, this.suolo, this.alti]) { c.width = Math.round(this.w * dpr); c.height = Math.round(this.h * dpr); }
  }
  /* L'inquadratura generale contiene tutte le piattaforme e la cima delle architetture. */
  limiti() {
    const xs = [], ys = []; for (const d of this.distretti) { for (const [x, y] of d.contorno) { xs.push(x); ys.push(y); } ys.push(proietta(d.x, d.y, Math.max(d.alto + .3, d.targa + 2.4))[1]); }
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], alto = 86, basso = this.w < 700 ? 70 : 26, kx = (this.w - 24) / (x1 - x0), ky = (this.h - alto - basso) / (y1 - y0), stretto = this.w < this.h;
    const k = stretto ? Math.min(ky, kx * 1.0) : Math.min(kx, ky);
    this.area = { x0, x1, y0, y1 }; this.insieme = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - (alto - basso) / 2 / k, k }; this.kMin = k * .82; this.kMax = Math.max(4.2, k * 4);
  }
  /* Centro ottico: con il pannello aperto la scena si inquadra nello spazio libero. */
  vista(d) {
    const m = this.margini, w = this.w - m.destra, h = this.h - m.alto - m.basso, k = stringi(Math.min(w / (LATO * 2 * 2 * C * U * 1.12), h / ((LATO * 2 + d.alto + 1.6) * U * 1.02)), this.insieme.k * 1.15, 3.2), [x, y] = proietta(d.x, d.y, (d.alto + .8) / 2);
    return { x: x + m.destra / 2 / k, y: y - (m.alto - m.basso) / 2 / k, k };
  }
  vola(arrivo, durata = 950) {
    this.generale = arrivo === this.insieme; this.meta = { ...arrivo };
    if (!durata || calmo.matches) { this.cam = { ...arrivo }; this.volo = null; this.sporco = true; if (calmo.matches) this.disegna(); return; }
    const d = Math.hypot(arrivo.x - this.cam.x, arrivo.y - this.cam.y) * Math.min(arrivo.k, this.cam.k) / this.w; this.volo = { da: { ...this.cam }, a: { ...arrivo }, t: performance.now(), durata, stacco: stringi(d * .28, 0, .3) };
  }
  scegli(id) {
    const d = this.distretti.find(x => x.id === id) || null; this.scelto = d; this.sopra = null; if (d) this.ultimo = d;
    if (d) this.vola(this.vista(d)); if (calmo.matches) { this.fuoco = d ? 1 : 0; this.distretti.forEach(x => { x.luce = x === d ? 1 : 0; }); this.vie.forEach(v => { v.forza = d && (v.a === d || v.b === d) ? 1 : 0; }); this.disegna(); }
  }
  tutto() { this.vola(this.insieme); }
  zoom(f, sx = this.w / 2 - this.margini.destra / 2, sy = this.h / 2) {
    this.volo = null; this.generale = false; const m = this.meta, k = stringi(m.k * f, this.kMin, this.kMax), wx = m.x + (sx - this.w / 2) / m.k, wy = m.y + (sy - this.h / 2) / m.k;
    this.punta({ k, x: wx - (sx - this.w / 2) / k, y: wy - (sy - this.h / 2) / k });
  }
  sposta(dx, dy, subito) { this.volo = null; this.generale = false; this.punta({ k: this.meta.k, x: this.meta.x - dx / this.meta.k, y: this.meta.y - dy / this.meta.k }, subito); }
  punta(m, subito) { const a = this.area; this.meta = { k: m.k, x: stringi(m.x, a.x0, a.x1), y: stringi(m.y, a.y0, a.y1) }; if (subito || calmo.matches) this.cam = { ...this.meta }; if (calmo.matches) { this.sporco = true; this.disegna(); } }
  punto(d) { return this.schermo(proietta(d.x, d.y, d.targa + .35)); }
  entra() { this.cam = { ...this.insieme, k: this.insieme.k * 1.28 }; this.vola(this.insieme, 1500); }
  schermo([x, y]) { return [(x - this.cam.x) * this.cam.k + this.w / 2, (y - this.cam.y) * this.cam.k + this.h / 2]; }

  /* ---- disegno ---- */
  posa(ctx) { const s = this.cam.k * this.dpr; ctx.setTransform(s, 0, 0, s, (this.w / 2 - this.cam.x * this.cam.k) * this.dpr, (this.h / 2 - this.cam.y * this.cam.k) * this.dpr); }
  visibile(x, y, r = 380) { const [a, b] = this.schermo([x, y]), q = r * this.cam.k; return a > -q && b > -q * .8 && a < this.w + q && b < this.h + q * 1.1; }
  strati() {
    const a = this.suolo.getContext('2d', { alpha: false }), b = this.alti.getContext('2d'); a.setTransform(1, 0, 0, 1, 0, 0); a.fillStyle = FONDO; a.fillRect(0, 0, this.suolo.width, this.suolo.height); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, this.alti.width, this.alti.height); this.posa(a); this.posa(b);
    for (const o of this.terra) if (o.dentro) { a.save(); a.clip(o.dentro); disegna(a, o.segni); a.restore(); } else disegna(a, [o]);
    for (const p of this.pile) { if (!this.visibile(...(p.d?.base || p.base))) continue; if (p.d?.img_base) this.figura(b, p.d, p.d.img_base); else disegna(b, p.segni); }
    this.sporco = false;
  }
  /* Immagini definitive: 1600x2000, larghe 400 punti; il centro della piattaforma, a terra, sta al 50% e al 75%. Vedi ASSET.md. */
  figura(ctx, d, im) { if (!im.complete || !im.naturalWidth) return; const l = d.immagine.larghezza || 400, h = l * im.naturalHeight / im.naturalWidth, [ax, ay] = d.immagine.ancora || [.5, .75]; ctx.drawImage(im, d.base[0] - l * ax, d.base[1] - h * ay, l, h); }

  disegna() {
    const c = this.ctx, t = this.tempo; if (this.sporco) this.strati();
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(this.suolo, 0, 0); this.posa(c);
    /* percorsi vivi: scie che scorrono sotto gli edifici */
    this.vie.forEach((v, n) => {
      if (v.forza > .01) { c.globalAlpha = v.forza * .22; c.strokeStyle = v.colore; c.lineWidth = 11; c.lineJoin = 'round'; c.stroke(v.p); c.globalAlpha = v.forza; c.lineWidth = 2.6; c.strokeStyle = misto(v.colore, '#ffffff', .35); c.stroke(v.p); }
      if (calmo.matches) return; const quante = Math.max(1, Math.round(v.lungo / 330)); for (let i = 0; i < quante; i++) this.scia(c, v, ((t * 62 / v.lungo + i / quante + n * .37) % 1) * (v.lungo + 70), .7 + v.forza * .3);
    });
    for (const d of this.distretti) if (d.luce > .01) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = d.luce * .5; c.drawImage(alone(d.colore), d.base[0] - 340, d.base[1] - 200, 680, 400); c.globalCompositeOperation = 'source-over'; c.globalAlpha = d.luce; c.strokeStyle = misto(d.colore, '#ffffff', .3); c.lineWidth = 2.2; c.stroke(d.bordo); c.globalAlpha = 1; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(this.alti, 0, 0); this.posa(c);
    for (const p of this.pile) { const d = p.d; if (!d || !this.visibile(...d.base)) continue; if (d.img_luci) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75 + .25 * Math.sin(t * 1.4 + d.x); this.figura(c, d, d.img_luci); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; } else if (!d.immagine) for (const m of d.g.moti) { m(c, t, d.luce); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } }
    /* il resto della città si abbassa di luce attorno al distretto scelto */
    if (this.fuoco > .01 && this.ultimo) { const d = this.ultimo, [x, y] = this.schermo(proietta(d.x, d.y, d.alto * .32)), r = this.cam.k * U; c.setTransform(this.dpr, 0, 0, this.dpr * .86, 0, 0); const q = y / .86, g = c.createRadialGradient(x, q, r * 9.5, x, q, r * 17); g.addColorStop(0, alfa(FONDO, 0)); g.addColorStop(1, alfa(FONDO, .8)); c.globalAlpha = this.fuoco; c.fillStyle = g; c.fillRect(0, 0, this.w, this.h / .86 + 1); }
    /* pulviscolo */
    if (!calmo.matches) { c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); for (const p of this.polvere) { const y = ((p.y - t * p.v) % 1000 + 1500) % 1000 - 500, sx = (p.x - this.cam.x * p.z) * this.cam.k + this.w / 2, sy = (y - this.cam.y * p.z) * this.cam.k + this.h / 2; if (sx < 0 || sy < 0 || sx > this.w || sy > this.h) continue; c.globalAlpha = (.22 + .18 * Math.sin(t * .8 + p.f)) * Math.min(1, (500 - Math.abs(y)) / 90); c.fillStyle = p.c; c.beginPath(); c.arc(sx, sy, p.r * Math.min(2, .6 + this.cam.k * .5), 0, 7); c.fill(); } c.globalAlpha = 1; }
    this.azioni.quadro?.(this);
  }
  scia(c, v, testa, a) {
    const coda = 70, qui = s => { s = stringi(s, 0, v.lungo); let i = 1; while (i < v.tratti.length - 1 && v.tratti[i] < s) i++; const q = (s - v.tratti[i - 1]) / (v.tratti[i] - v.tratti[i - 1] || 1), A = v.punti[i - 1], B = v.punti[i]; return [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q]; };
    c.strokeStyle = misto(v.colore, '#ffffff', .45); c.lineCap = 'round'; let prima = qui(testa - coda); for (let i = 1; i <= 8; i++) { const p = qui(testa - coda + coda * i / 8); c.globalAlpha = a * (i / 8) ** 2; c.lineWidth = 1 + 1.8 * i / 8; c.beginPath(); c.moveTo(...prima); c.lineTo(...p); c.stroke(); prima = p; } c.lineCap = 'butt';
    if (testa < v.lungo) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * .8; c.drawImage(alone(v.colore), prima[0] - 15, prima[1] - 10, 30, 20); c.globalCompositeOperation = 'source-over'; }
  }
  giro(ora) {
    requestAnimationFrame(this.giro); const dt = Math.min(.05, (ora - (this.prima || ora)) / 1000); if (calmo.matches) { this.prima = ora; return; }
    const c = this.cam, m = this.meta; let mossa = false;
    if (this.volo) { const v = this.volo, q = stringi((ora - v.t) / v.durata, 0, 1), e = smorza(q), s = 1 - v.stacco * Math.sin(Math.PI * e); c.k = Math.exp(Math.log(v.da.k) + (Math.log(v.a.k) - Math.log(v.da.k)) * e) * s; c.x = v.da.x + (v.a.x - v.da.x) * e; c.y = v.da.y + (v.a.y - v.da.y) * e; mossa = true; if (q === 1) this.volo = null; }
    else if (Math.abs(m.k / c.k - 1) > 2e-4 || Math.hypot(m.x - c.x, m.y - c.y) * c.k > .08) { const q = 1 - Math.exp(-dt * 13); c.k *= (m.k / c.k) ** q; c.x += (m.x - c.x) * q; c.y += (m.y - c.y) * q; mossa = true; }
    const verso = (v, a, vel) => Math.abs(a - v) < .004 ? a : v + (a - v) * (1 - Math.exp(-dt * vel)), prima = this.fuoco;
    if (this.scelto) this.ultimo = this.scelto; this.fuoco = verso(this.fuoco, this.scelto ? 1 : 0, 6); for (const d of this.distretti) { const a = d === this.scelto ? 1 : d === this.sopra ? .6 : 0; if (d.luce !== a) mossa ||= 'luce'; d.luce = verso(d.luce, a, 9); } for (const v of this.vie) v.forza = verso(v.forza, this.scelto && (v.a === this.scelto || v.b === this.scelto) ? 1 : this.sopra && (v.a === this.sopra || v.b === this.sopra) ? .55 : 0, 6);
    if (mossa === true) { this.sporco = true; const d = ora - this.prima; if (d < 200) this.ritmo = (this.ritmo ?? 16) * .85 + d * .15; if (this.ritmo > 45 && this.dpr > 1 && !this.ridotta) this.risoluzione(true); } else { if (this.ridotta) this.risoluzione(); this.ritmo = Math.min(this.ritmo ?? 16, 34); }
    /* a camera ferma bastano 30 quadri al secondo */
    if (!mossa && !this.sporco && prima === this.fuoco && ora - this.prima < 30) return; this.tempo += dt; this.prima = ora; const inizio = performance.now(); this.disegna(); this.costo = (this.costo || 0) * .9 + (performance.now() - inizio) * .1;
  }

  /* ---- puntatore, tocco, rotella ---- */
  trascinato() { return this.mosso > 6 || this.molti; }
  sotto(sx, sy) { const x = (sx - this.w / 2) / this.cam.k + this.cam.x, y = (sy - this.h / 2) / this.cam.k + this.cam.y, c = this.ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); const d = [...this.distretti].sort((a, b) => b.x + b.y - a.x - a.y).find(v => c.isPointInPath(v.bordo, x, y)) || [...this.distretti].sort((a, b) => b.x + b.y - a.x - a.y).find(v => c.isPointInPath(v.area, x, y)); c.restore(); return d || null; }
  ascolta() {
    /* anche le targhe trasmettono i gesti: un trascinamento o un pizzico può cominciare sopra un nome */
    const t = this.tela, zone = [t, this.azioni.strato].filter(Boolean), dita = new Map(); let vel = [0, 0], pizzico = 0; this.mosso = 0; this.molti = false;
    const qui = e => { const r = t.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const giu = e => { if (e.button > 0) return; if (e.isPrimary) dita.clear(); dita.set(e.pointerId, qui(e)); if (dita.size === 1) { this.mosso = 0; this.molti = false; vel = [0, 0]; } else { this.molti = true; const [a, b] = [...dita.values()]; pizzico = Math.hypot(a[0] - b[0], a[1] - b[1]); } };
    const muovi = e => {
      const p = qui(e), da = dita.get(e.pointerId);
      if (!da) { if (e.pointerType === 'mouse' && e.currentTarget === t) { const d = this.sotto(...p); if (d !== this.sopra) { this.sopra = d; t.style.cursor = d ? 'pointer' : ''; this.azioni.sopra?.(d); } } return; }
      const dx = p[0] - da[0], dy = p[1] - da[1]; dita.set(e.pointerId, p); this.mosso += Math.hypot(dx, dy);
      if (dita.size === 2) { const [a, b] = [...dita.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pizzico) this.zoom(d / pizzico, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pizzico = d; this.sposta(dx / 2, dy / 2); this.cam = { ...this.meta }; }
      else if (this.mosso > 6) { try { if (!t.hasPointerCapture(e.pointerId)) t.setPointerCapture(e.pointerId); } catch {} t.style.cursor = 'grabbing'; this.sposta(dx, dy, true); vel = [vel[0] * .6 + dx * .4, vel[1] * .6 + dy * .4]; this.azioni.mosso?.(); }
    };
    const su = e => { if (!dita.delete(e.pointerId) || dita.size) return; t.style.cursor = ''; if (!this.molti && this.mosso > 6 && Math.hypot(...vel) > 1.5) this.sposta(vel[0] * 7, vel[1] * 7); };
    const rotella = e => { e.preventDefault(); const p = qui(e), d = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY; this.zoom(Math.exp(-stringi(d, -160, 160) * (e.ctrlKey ? .009 : .0017)), ...p); this.azioni.mosso?.(); };
    for (const z of zone) { z.addEventListener('pointerdown', giu); z.addEventListener('pointermove', muovi); z.addEventListener('wheel', rotella, { passive: false }); }
    addEventListener('pointerup', su); addEventListener('pointercancel', su); t.addEventListener('pointerleave', () => { if (!dita.size && this.sopra) { this.sopra = null; this.azioni.sopra?.(null); } });
    /* si sceglie sul click, non prima: altrimenti su telefono lo stesso tocco preme il pannello appena salito */
    t.addEventListener('click', e => { if (!this.trascinato()) this.azioni.tocco?.(this.sotto(...qui(e))); });
    new ResizeObserver(() => this.misura()).observe(t); calmo.addEventListener('change', () => { this.sporco = true; this.disegna(); });
  }
}
window.Universe.Mappa = Mappa;
})();
