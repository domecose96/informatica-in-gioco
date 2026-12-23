/* La città 3D. I modelli e le luci arrivano da Blender (modelli/), i contenuti e i percorsi da dati/distretti.js.
   Tutta la parte fissa è una sola mesh: due chiamate di disegno, anche nel riflesso. */
(() => {
'use strict';
const T = window.THREE, B = window.UNIVERSE_CITTA, { COLORI, percorso, morbida, casuale } = window.Universe;
const PASSO = 15, FONDO = new T.Color('#070e1f'), calmo = matchMedia('(prefers-reduced-motion: reduce)');
const smorza = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, stringi = (v, a, b) => Math.max(a, Math.min(b, v)), misto = (a, b, q) => a + (b - a) * q, tinta = c => new T.Color(COLORI[c] || COLORI.blu);
const NG = B.distretti.length + 1; let flussi = null, luci = null;

/* ---- lettura dei file generati ---- */
const byte = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
/* Ogni finestra ha un numero suo tra 0 e 1: si accende quando i progressi del distretto lo superano.
   Bordi, scritte e insegne valgono -1 e crescono tutti insieme. */
function sorti(pos, mg, ix) {
  const n = pos.count, padre = new Int32Array(n).map((_, i) => i), capo = i => { while (padre[i] !== i) i = padre[i] = padre[padre[i]]; return i; }, caso = casuale(97);
  for (let i = 0; i < ix.length; i += 3) { const a = capo(ix[i]); padre[capo(ix[i + 1])] = a; padre[capo(ix[i + 2])] = a; }
  const min = new Float32Array(n * 3).fill(1e9), max = new Float32Array(n * 3).fill(-1e9), valore = new Float32Array(n).fill(-2), out = new Float32Array(n), finestra = ['calda', 'fredda', 'fioca', 'ambra'].map(x => B.nomiLuci.indexOf(x));
  for (let i = 0; i < n; i++) { const c = capo(i) * 3; for (let k = 0; k < 3; k++) { const v = pos.array[i * 4 + k] / B.quota; if (v < min[c + k]) min[c + k] = v; if (v > max[c + k]) max[c + k] = v; } }
  for (let i = 0; i < n; i++) { const c = capo(i); if (valore[c] === -2) valore[c] = finestra.includes(mg.array[c * 4]) && Math.max(max[c * 3] - min[c * 3], max[c * 3 + 1] - min[c * 3 + 1], max[c * 3 + 2] - min[c * 3 + 2]) < 1.3 ? caso() : -1; out[i] = valore[c]; }
  return new T.BufferAttribute(out, 1);
}
async function prepara() {
  const dati = new Uint8Array(await new Response(new Blob([byte(B.dati)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); B.dati = null; let q = 0;
  const canali = (n, k, Tipo, passo = k) => { const l = Tipo.BYTES_PER_ELEMENT, src = new Tipo(dati.slice(q, q + n * k * l).buffer), out = new Tipo(n * passo); q += n * k * l; for (let c = 0; c < k; c++) for (let i = 0; i < n; i++) out[i * passo + c] = src[c * n + i]; return new T.BufferAttribute(out, passo, false); };
  flussi = {};
  for (const [nome, uv] of [['solidi', true], ['luci', false]]) {
    const n = B[nome + 'V'], g = { position: canali(n, 3, Int16Array, 4), normal: canali(n, 3, Int8Array, 4), mg: canali(n, 2, Uint8Array, 4) }; if (uv) g.luce = canali(n, 2, Uint16Array);
    const m = B[nome + 'I'], d = new Int32Array(dati.slice(q, q + m * 4).buffer), ix = new Uint32Array(m); q += m * 4; let s = 0; for (let i = 0; i < m; i++) ix[i] = s += d[i]; if (!uv) g.sorte = sorti(g.position, g.mg, ix); flussi[nome] = { attributi: g, indice: new T.BufferAttribute(ix, 1) };
  }
  const foto = await createImageBitmap(new Blob([byte(window.UNIVERSE_LUCI)], { type: 'image/webp' }), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); window.UNIVERSE_LUCI = null;
  luci = new T.Texture(foto); Object.assign(luci, { flipY: false, colorSpace: T.NoColorSpace, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, needsUpdate: true });
}

/* ---- materiali ---- */
const comuni = { tempo: { value: 0 }, avvio: { value: 0 }, fuoco: { value: 0 }, centro: { value: new T.Vector2() }, acceso: { value: new Float32Array(NG) }, vita: { value: new Float32Array(NG).fill(1) }, celle: { value: B.distretti.map(id => new T.Vector2(B.celle[id][0] * PASSO, B.celle[id][1] * PASSO)) }, occhio: { value: new T.Vector3() }, fondo: { value: FONDO.clone() } };
const COMUNE = `
uniform float tempo, avvio, fuoco; uniform vec2 centro; uniform vec3 occhio, fondo;
float caso(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rumore(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(caso(i), caso(i + vec2(1, 0)), f.x), mix(caso(i + vec2(0, 1)), caso(i + vec2(1, 1)), f.x), f.y); }
/* la corrente parte dal centro e raggiunge la periferia */
float corrente(vec3 p) { return smoothstep(0., 7., avvio * 100. - length(p.xz)); }
/* attorno al distretto scelto la città si abbassa di luce */
float scena(vec3 p) { return 1. - fuoco * .82 * smoothstep(7.5, 15., length(p.xz - centro)); }
vec3 cielo(vec3 d) { float o = exp(-max(d.y, 0.) * 5.), v = d.x * -.86 + d.z * .3; return mix(vec3(.012, .026, .066), mix(vec3(.05, .10, .25), vec3(.42, .17, .055), smoothstep(.35, 1., v)), o); }
vec3 nebbia(vec3 c, vec3 p) { float l = length(p.xz), f = smoothstep(36., 74., l) , h = exp(-max(p.y, 0.) * .16); vec3 d = normalize(p - occhio); float v = d.x * -.86 + d.z * .3; vec3 aria = mix(fondo, vec3(.030, .052, .115), .5 * h); aria += vec3(.05, .018, .003) * smoothstep(.1, 1., v) * h; return mix(mix(c, aria * mix(1., .55, fuoco), f * (.55 + .45 * h)), fondo, smoothstep(50., 69., l)); }
`;
const VERTICI = `
uniform float quota; uniform float acceso[${NG}], vita[${NG}]; attribute vec2 mg; varying vec3 vP, vN; varying float vA, vSfondo, vVita;
#ifdef SOLIDI
uniform vec3 colori[${B.materiali.length}]; uniform vec2 finitura[${B.materiali.length}]; attribute vec2 luce; varying vec2 vL, vF; varying vec3 vC; varying float vTerra;
#else
uniform vec3 colori[${B.tinte.length}]; uniform vec2 finitura[${B.tinte.length}]; attribute float sorte; varying vec2 vF; varying vec3 vC;
#endif
void main() { int m = int(mg.x + .5), g = int(mg.y + .5); vec4 p = modelMatrix * vec4(position / quota, 1.); vP = p.xyz; vN = mat3(modelMatrix) * normal; vC = colori[m]; vF = finitura[m]; vA = acceso[g]; vVita = vita[g]; vSfondo = g == ${NG - 1} && position.y / quota > .02 ? 1. : 0.;
#ifdef SOLIDI
vL = vec2(luce.x, luce.y) / 65535.; vL.y = 1. - vL.y; vTerra = m == ${B.nomiMateriali.indexOf('asfalto')} ? 1. : 0.;
#else
if (sorte >= 0.) vVita = smoothstep(sorte * .94, sorte * .94 + .06, vVita);
#endif
gl_Position = projectionMatrix * viewMatrix * p; }`;
const solido = specchio => new T.ShaderMaterial({ defines: specchio ? { SOLIDI: 1, SPECCHIO: 1 } : { SOLIDI: 1 }, uniforms: { ...comuni, quota: { value: B.quota }, mappaLuci: { value: luci }, lato: { value: luci.image.width }, massima: { value: B.massima }, riflesso: { value: null }, schermo: { value: new T.Vector2(1, 1) }, bagnato: { value: 1 }, colori: { value: B.materiali.map(m => new T.Vector3(...m)) }, finitura: { value: B.materiali.map(m => new T.Vector2(m[3], m[4])) } }, vertexShader: VERTICI, fragmentShader: COMUNE + `
uniform sampler2D mappaLuci, riflesso; uniform float lato, massima, bagnato; uniform vec2 schermo; uniform float vita[${NG}]; uniform vec2 celle[${NG - 1}]; varying vec3 vP, vN, vC; varying vec2 vL, vF; varying float vA, vTerra, vSfondo, vVita;
void main() {
  #ifdef SPECCHIO
  if (vTerra > .5 || vP.y > -.02) discard;
  #endif
  vec3 n = normalize(vN), v = normalize(occhio - vP); vec2 q = vL * lato; float lod = .5 * log2(max(dot(dFdx(q), dFdx(q)), dot(dFdy(q), dFdy(q))) + 1e-6);
  vec3 l = textureLod(mappaLuci, vL, clamp(lod - .4, 0., 1.6)).rgb; l = l * l * massima; float lum = dot(l, vec3(.3, .5, .2)), k = corrente(vP);
  /* la luce calcolata in Blender segue i progressi: in penombra resta quella fredda della luna */
  float vt = vVita; if (vTerra > .5) for (int i = 0; i < ${NG - 1}; i++) { vec2 q = abs(vP.xz - celle[i]); vt = min(vt, mix(vita[i], 1., smoothstep(6.2, 7.5, max(q.x, q.y)))); }
  vt = max(vt, vA * .35); l = mix(vec3(dot(l, vec3(.3, .5, .2))) * vec3(.36, .47, .72), l, .12 + .88 * vt) * mix(.72, 1., vt);
  l *= mix(.16, 1., k); float nv = clamp(dot(n, v), 0., 1.), ruv = vF.y, met = vF.x; vec3 r = reflect(-v, n), base = vC;
  float grana = rumore(vP.xz * 3.1 + vP.y * 2.3) * .6 + rumore(vP.xz * 11. + vP.y * 7.) * .4; base *= .86 + .28 * grana;
  l = l / (1. + l * .30); vec3 c = base * (1. - met * .55) * l * 1.3;
  /* riflessi: cielo, una grande luce fredda e una calda radente */
  vec3 f0 = mix(vec3(.045), base, met), f = f0 + (max(vec3(1. - ruv), f0) - f0) * pow(1. - nv, 5.); float e = mix(240., 5., sqrt(ruv));
  vec3 amb = cielo(r) * 1.5 + vec3(.42, .62, 1.) * pow(max(dot(r, normalize(vec3(-.52, .60, -.30))), 0.), e) * mix(3.2, .55, ruv) + vec3(1., .46, .18) * pow(max(dot(r, normalize(vec3(.84, .30, -.42))), 0.), e) * mix(2.4, .35, ruv);
  c += amb * f * clamp(lum * 1.5 + .12, 0., 1.) * mix(.4, 1., k);
  c += vA * (base * .22 + vec3(.05, .09, .16) * pow(1. - nv, 3.)) * (lum + .25);
  #ifndef SPECCHIO
  if (vTerra > .5) {
    float pozza = smoothstep(.42, .62, rumore(vP.xz * .23 + 7.) * .7 + rumore(vP.xz * .9) * .3), asciutto = 1. - pozza; vec2 s = gl_FragCoord.xy / schermo; s += (vec2(rumore(vP.xz * 9.), rumore(vP.xz * 9. + 31.)) - .5) * .010 * asciutto;
    vec3 m = textureLod(riflesso, s, .6 + asciutto * 2.6).rgb; float fr = mix(.16, .34, pozza) + .5 * pow(1. - nv, 3.); c = c * mix(1., .72, pozza) + m * fr * bagnato * mix(.55, 1., pozza);
  }
  #endif
  c *= mix(1., .5, vSfondo); c *= scena(vP); gl_FragColor = vec4(nebbia(c, vec3(vP.x, abs(vP.y), vP.z)), 1.);
}` });
const lume = () => new T.ShaderMaterial({ uniforms: { ...comuni, quota: { value: B.quota }, colori: { value: B.tinte.map(m => new T.Vector3(...m)) }, finitura: { value: B.tinte.map(m => new T.Vector2(m[3], m[4])) } }, vertexShader: VERTICI, fragmentShader: COMUNE + `
varying vec3 vP, vC; varying vec2 vF; varying float vA, vSfondo, vVita;
void main() { float t = vF.y, k = corrente(vP), f = vF.x, h = abs(vP.y);
  if (t > 2.5) f *= .12 + pow(.5 + .5 * sin(tempo * 2.1 + vP.x * 1.7 + vP.z), 10.) * 1.3; else if (t > 1.5) f *= .5 + .9 * pow(.5 + .5 * sin(tempo * 1.5 - h * 1.3 - (vP.x + vP.z) * .55), 5.); else if (t > .5) f *= .84 + .16 * sin(tempo * 1.7 + vP.x * .8 + sin(tempo * 3.1) * .5);
  f *= mix(.03, 1., k) * (1. + (1. - k) * k * 3.) * (1. + vA * .22) * mix(1., .38, vSfondo) * mix(.07, 1., vVita); gl_FragColor = vec4(nebbia(vC * f * mix(scena(vP), 1., .1), vec3(vP.x, h, vP.z)), 1.); }`, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
/* nastri di luce: percorsi a terra e collegamenti tra le antenne */
const NASTRO = `attribute float s, t, via; varying float vS, vT, vV; varying vec3 vP, vC; varying vec2 vI; attribute vec3 color; attribute vec2 info; void main() { vS = s; vT = t; vV = via; vC = color; vI = info; vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`;
const nastro = (n, aria) => new T.ShaderMaterial({ uniforms: { ...comuni, forza: { value: new Float32Array(Math.max(1, n)) }, vitaVia: { value: new Float32Array(Math.max(1, n)).fill(1) } }, vertexShader: NASTRO.replace('void main() {', `uniform float forza[${Math.max(1, n)}], vitaVia[${Math.max(1, n)}]; varying float vF, vVita; void main() { vF = forza[int(via + .5)]; vVita = max(vitaVia[int(via + .5)], vF);`), fragmentShader: COMUNE + `varying float vS, vT, vV, vF, vVita; varying vec3 vP, vC; varying vec2 vI;
void main() { float d = abs(vT), nucleo = smoothstep(${aria ? '.9, .0' : '.16, .07'}, d), alone = pow(max(0., 1. - d), 2.6), q = fract((vS - tempo * ${aria ? '2.6' : '3.6'}) / vI.y + vI.x), treno = pow(q, 9.) * smoothstep(1., .985, q);
  float bordi = smoothstep(0., .5, vS); vec3 c = vC * (nucleo * (${aria ? '.08' : '.34'} + vF * 1.6) + alone * (${aria ? '.0' : '.05'} + vF * .34)) + mix(vC, vec3(1.), .45) * treno * (nucleo * 2.8 + alone * .3) * (.7 + vF * .5);
  c *= mix(.3, 1., vVita) * bordi * corrente(vP) * mix(scena(vP), 1., vF); gl_FragColor = vec4(c, 1.); }`, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide });
const striscia = (g, punti, meta, colore, via, info, su) => { /* punti [x, y, z] del browser */
  const b = g.p.length / 3; let s = 0; punti.forEach((p, i) => { const a = punti[Math.max(0, i - 1)], c = punti[Math.min(punti.length - 1, i + 1)], d = new T.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize(), l = new T.Vector3().crossVectors(d, su).normalize().multiplyScalar(meta); if (i) s += Math.hypot(p[0] - punti[i - 1][0], p[1] - punti[i - 1][1], p[2] - punti[i - 1][2]); for (const v of [-1, 1]) { g.p.push(p[0] + l.x * v, p[1] + l.y * v, p[2] + l.z * v); g.s.push(s); g.t.push(v); g.v.push(via); g.c.push(colore.r, colore.g, colore.b); g.i.push(info, 0); } if (i) { const q = b + i * 2; g.x.push(q - 2, q - 1, q, q - 1, q + 1, q); } }); const n = g.i.length; for (let i = b * 2 + 1; i < n; i += 2) g.i[i] = Math.max(7, s / Math.max(1, Math.round(s / 15))); };
const chiudi = g => { const o = new T.BufferGeometry(); for (const [k, a, n] of [['position', g.p, 3], ['s', g.s, 1], ['t', g.t, 1], ['via', g.v, 1], ['color', g.c, 3], ['info', g.i, 2]]) o.setAttribute(k, new T.Float32BufferAttribute(a, n)); o.setIndex(g.x); return o; }, vuoto = () => ({ p: [], s: [], t: [], v: [], c: [], i: [], x: [] });
const VELO = `varying vec2 vU; varying vec3 vP; void main() { vU = uv * 2. - 1.; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;

/* Movimento delle parti: angolo attorno al perno, oppure spostamento. */
const MOTI = {
  braccio: t => ({ a: Math.sin(t * .55) * .75 + Math.sin(t * 1.3) * .08 }), radar: t => ({ a: t * .9 }), parabola: t => ({ a: Math.sin(t * .16) * .7 }), gru: t => ({ a: Math.sin(t * .1) * .5 - .15 }),
  anello: (t, n) => ({ a: t * (n % 2 ? -.55 : .4) * (1 + n * .25), y: Math.sin(t * .9 + n) * .06 }), gemma: (t, n) => ({ a: t * .8 + n, y: Math.sin(t * 1.4 + n * 1.3) * .08 }),
  cassa: (t, n) => { const q = (n * 1.75 + t * .45) % 7; return { x: q - n * 1.75, k: Math.min(1, q * 5 + .001, (7 - q) * 5 + .001) }; }
};

class Citta {
  constructor(tela, dati, azioni) {
    Object.assign(this, { tela, dati, azioni, cam: null, meta: null, scelto: null, sopra: null, fuoco: 0, tempo: 0, generale: true, margini: { alto: 0, destra: 0, basso: 0 }, telaio: { x: 0, y: 0 } });
    this.gl = new T.WebGLRenderer({ canvas: tela, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false }); this.gl.autoClear = false; this.gl.outputColorSpace = T.LinearSRGBColorSpace; this.gl.toneMapping = T.NoToneMapping;
    tela.addEventListener('webglcontextlost', e => { e.preventDefault(); window.Universe.ripiega?.(); });
    this.occhio = new T.PerspectiveCamera(26, 1, 4, 260); this.scena = new T.Scene(); this.scena.matrixWorldAutoUpdate = true; this.mondo = new T.Group(); this.scena.add(this.mondo); this.livello = 0;
    /* un distretto aggiunto ai dati ma non ancora modellato appare come ologramma, finché non si rigenera la città */
    for (const d of dati.distretti) if (!B.celle[d.id]) { B.celle[d.id] = d.cella; B.altezze[d.id] = { alto: 6, centro: 6 }; B.effetti[d.id] = [{ tipo: 'ologramma', p: [d.cella[0] * PASSO - 3, d.cella[1] * PASSO - 3, .4], m: [6, 6, 5.6] }]; }
    this.distretti = dati.distretti.map(d => { const c = B.celle[d.id], a = B.altezze[d.id]; return { ...d, x: c[0] * PASSO, z: c[1] * PASSO, alto: a.alto, cima: d.cima ? [d.cima[0], d.cima[1]] : [0, 0], targa: d.cima ? d.cima[2] : Math.max(5, a.centro, ...(B.effetti[d.id] || []).filter(e => e.tipo === 'ologramma').map(e => e.p[2] + e.m[2])) + .7, g: B.distretti.indexOf(d.id), luce: 0, vita: 1, vitaMeta: 1 }; });
    this.costruisci(); this.postproduzione(); this.ascolta(); this.misura(true); if (calmo.matches) comuni.avvio.value = 1;
    this.giro = this.giro.bind(this); requestAnimationFrame(this.giro);
  }

  costruisci() {
    this.matSolido = solido(false); this.matSpecchio = solido(true); const matLume = lume(); this.pezzi = []; this.parti = [];
    for (const nome of ['solidi', 'luci']) for (const b of B[nome]) {
      const g = new T.BufferGeometry(); for (const [k, a] of Object.entries(flussi[nome].attributi)) g.setAttribute(k, a); g.setIndex(flussi[nome].indice); g.setDrawRange(b.da, b.n);
      const m = new T.Mesh(g, nome === 'solidi' ? this.matSolido : matLume); m.frustumCulled = false; m.renderOrder = nome === 'solidi' ? 0 : 1; this.mondo.add(m); if (nome === 'solidi') this.pezzi.push(m);
      if (b.parte) { const p = B.parti.find(x => x.distretto === b.parte[0] && x.nome === b.parte[1]), [, tipo, n] = p.nome.match(/^(\D+)(\d*)$/); m.matrixAutoUpdate = false; if (MOTI[tipo]) this.parti.push({ m, moto: MOTI[tipo], n: +n || 0, perno: new T.Vector3(p.perno[0], p.perno[2], p.perno[1]) }); }
    }
    this.extra = new T.Group(); this.scena.add(this.extra);
    /* percorsi: solo dove i dati dichiarano un legame */
    const usati = new Map(), terra = vuoto(), perId = id => this.distretti.find(d => d.id === id), su = new T.Vector3(0, 1, 0);
    this.vie = this.dati.collegamenti.map((l, n) => { const a = perId(l.da), b = perId(l.a); if (!a || !b) return null; const punti = morbida(percorso(B.celle[a.id], B.celle[b.id], usati), (n % 3 - 1) * .42).map(([x, z]) => [x, .05 + n * .002, z]); return { a, b, punti, forza: 0, colore: tinta(a.id === 'mission-portal' ? b.colore : a.colore) }; }).filter(Boolean);
    this.vie.forEach((v, i) => { const fitti = []; v.punti.forEach((p, k) => { if (k) { const q = v.punti[k - 1], n = Math.ceil(Math.hypot(p[0] - q[0], p[2] - q[2]) / 1.2); for (let j = 1; j < n; j++) fitti.push(p.map((a, c) => misto(q[c], a, j / n))); } fitti.push(p); }); striscia(terra, fitti, .62, v.colore, i, i * .37, su); });
    this.matVie = nastro(this.vie.length); const mv = new T.Mesh(chiudi(terra), this.matVie); mv.frustumCulled = false; mv.renderOrder = 2; this.extra.add(mv);
    this.effetti = []; const aria = vuoto(); let archi = 0;
    for (const [id, lista] of Object.entries(B.effetti)) for (const e of lista) {
      const d = perId(id); if (!d) continue; const P = p => new T.Vector3(p[0], p[2], p[1]);
      if (e.tipo === 'arco') { const a = P(e.a), b = P(e.b), m = a.clone().lerp(b, .5); m.y = Math.max(a.y, b.y) + a.distanceTo(b) * .42; const c = new T.QuadraticBezierCurve3(a, m, b).getPoints(28).map(p => p.toArray()); for (const v of [su, new T.Vector3(1, 0, 1).normalize()]) striscia(aria, c, .045, tinta('ciano'), archi, archi * .29, v); (this.archiDi ||= []).push(d); archi++; }
      if (e.tipo === 'vortice') this.vortice(e, d, P); if (e.tipo === 'ologramma') this.ologramma(e, d); if (e.tipo === 'treno') this.treno(e, d); if (e.tipo === 'vapore') (this.fumi ||= []).push(P(e.p));
    }
    if (archi) { this.matArchi = nastro(archi, true); const m = new T.Mesh(chiudi(aria), this.matArchi); m.frustumCulled = false; m.renderOrder = 3; this.extra.add(m); }
    this.particelle(); this.traffico();
  }
  velo(geo, frag, uniforms = {}) { const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: { ...comuni, ...uniforms }, vertexShader: VELO, fragmentShader: COMUNE + 'varying vec2 vU; varying vec3 vP;' + frag, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 3; return m; }
  vortice(e, d, P) {
    const g = new T.CircleGeometry(e.r, 72), forza = { value: 0 }, vita = { value: 1 }; const m = this.velo(g, `uniform float forza, vita; void main() { float r = length(vU), a = atan(vU.y, vU.x), t = tempo * (.35 + forza * .35); float tw = a + 5.2 * log(r + .13) + t * 2.; float n = rumore(vec2(tw * 1.6, r * 6. - t * 2.)) , br = pow(.5 + .5 * sin(tw * 3.), 2.4), fi = pow(.5 + .5 * sin(tw * 7. + n * 4.), 5.);
      vec3 c = mix(vec3(.01, .07, .42), vec3(.05, .42, .95), br) * (br * .62 + .10) + vec3(1., .36, .07) * fi * smoothstep(.95, .4, r) * .42; c *= .3 + n * .95; c += vec3(.55, .82, 1.) * exp(-r * 9.) * 1.5; c += vec3(.10, .55, 1.) * pow(r, 9.) * .45; c *= smoothstep(1., .97, r) * (1. + forza * .5) * corrente(vP) * mix(scena(vP), 1., .08); gl_FragColor = vec4(c * 1.25 * mix(.2, 1., max(vita, forza * .5)), 1.); }`, { forza, vita });
    m.position.copy(P(e.p)); m.lookAt(m.position.clone().add(P(e.n))); this.mondo.add(m); const scuro = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#020610', transparent: true, opacity: .55, depthWrite: false, side: T.DoubleSide })); scuro.renderOrder = 2; m.add(scuro); this.effetti.push(() => { forza.value = d.luce; vita.value = d.vita; });
  }
  ologramma(e, d) {
    const [w, l, h] = e.m, forza = { value: 0 }, g = new T.BoxGeometry(w, h, l), m = this.velo(g, `uniform float forza; void main() { vec2 q = 1. - abs(vU); vec2 w = fwidth(vU) * 1.4; float filo = max(smoothstep(w.x * 1.6, 0., q.x), smoothstep(w.y * 1.6, 0., q.y)), piani = smoothstep(.06, 0., abs(fract(vP.y * 1.45) - .5)), scan = pow(fract(vP.y * .16 - tempo * .09), 12.); gl_FragColor = vec4(vec3(.10, .52, 1.) * (filo * 1.1 + piani * .09 + .018 + scan * .3) * (.75 + forza * .8) * corrente(vP) * scena(vP), 1.); }`, { forza });
    m.position.set(e.p[0] + w / 2, e.p[2] + h / 2, e.p[1] + l / 2); this.extra.add(m); this.effetti.push(() => { forza.value = d.luce; });
  }
  treno(e, d) {
    const via = e.via, lungo = [0]; via.slice(1).forEach((p, i) => lungo.push(lungo[i] + Math.hypot(p[0] - via[i][0], p[1] - via[i][1]))); const tot = lungo.at(-1), base = tinta(e.colore), mat = new T.MeshBasicMaterial({ color: base }), m = new T.Mesh(new T.CapsuleGeometry(.12, .5, 4, 12).rotateZ(Math.PI / 2), mat); this.mondo.add(m); const n = this.effetti.length;
    this.effetti.push(t => { const s = (t * 1.5 + n * 1.7) % (tot + 2) - 1, q = stringi(s, 0, tot); let i = 1; while (i < via.length - 1 && lungo[i] < q) i++; const a = via[i - 1], b = via[i], k = (q - lungo[i - 1]) / (lungo[i] - lungo[i - 1] || 1); m.position.set(misto(a[0], b[0], k), a[2] + .1, misto(a[1], b[1], k)); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); m.scale.setScalar(stringi(Math.min(s, tot - s) * 3, .001, 1)); const lontano = stringi((Math.hypot(d.x - comuni.centro.value.x, d.z - comuni.centro.value.y) - 7) / 8, 0, 1); mat.color.copy(base).multiplyScalar(5 * (1 - this.fuoco * .85 * lontano) * comuni.avvio.value * misto(.12, 1, d.vita)); });
  }
  particelle() {
    const caso = casuale(8086), p = [], a = []; for (let i = 0; i < 60; i++) { p.push((caso() - .5) * 64, 1 + caso() * 17, (caso() - .5) * 64); a.push(caso(), caso() < .3 ? 1 : 0, 0); } for (const f of this.fumi || []) for (let i = 0; i < 12; i++) { p.push(f.x, f.y, f.z); a.push(i / 12, caso(), 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('info', new T.Float32BufferAttribute(a, 3)); this.matPolvere = new T.ShaderMaterial({ uniforms: { ...comuni, scala: { value: 1 } }, vertexShader: `uniform float tempo, scala; attribute vec3 info; varying float vA, vS; varying vec3 vC, vP; void main() { vec3 p = position; float s; vS = info.z; if (info.z > .5) { float q = fract(info.x + tempo * .07); p += vec3(sin(q * 5. + info.y * 6.) * .35 * q + q * 1.6, q * 4.2, -q * .7); s = .7 + q * 2.6; vA = smoothstep(0., .12, q) * pow(1. - q, 1.6) * .085; vC = mix(vec3(1., .5, .22), vec3(.32, .45, .75), smoothstep(0., .4, q)); } else { p.y = mod(p.y + tempo * (.12 + info.x * .25), 18.); p.x += sin(tempo * .25 + info.x * 40.) * .8; s = .05 + info.x * .05; vA = (.4 + .4 * sin(tempo * .9 + info.x * 50.)) * smoothstep(0., 2., p.y) * smoothstep(18., 14., p.y); vC = info.y > .5 ? vec3(1., .5, .18) : vec3(.4, .7, 1.); } vP = p; vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = s * scala / -m.z; }`, fragmentShader: COMUNE + 'varying float vA, vS; varying vec3 vC, vP; void main() { float r = length(gl_PointCoord * 2. - 1.); gl_FragColor = vec4(vC * vA * pow(max(0., 1. - r), vS > .5 ? 1.3 : 2.) * scena(vP) * corrente(vec3(vP.x, 0., vP.z)), 1.); }', blending: T.AdditiveBlending, transparent: true, depthWrite: false }); const m = new T.Points(g, this.matPolvere); m.frustumCulled = false; m.renderOrder = 4; this.extra.add(m);
  }
  /* poche luci che scorrono lungo le strade, fuori dalle corsie dei percorsi */
  traffico() {
    const caso = casuale(31), n = 36, g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), dati = [], dir = [], max = Math.max(...Object.values(B.celle).flat().map(Math.abs)); g.index = q.index; g.setAttribute('position', q.getAttribute('position')); g.setAttribute('uv', q.getAttribute('uv'));
    for (let i = 0; i < n; i++) { const s = Math.floor(caso() * (max * 2 + 4)) - max - 2 + .5, verso = caso() < .5 ? 1 : -1; dati.push(s * PASSO + verso * 1.28, caso(), 1.6 + caso() * 1.8, verso); dir.push(caso() < .5 ? 1 : 0); } g.setAttribute('auto', new T.InstancedBufferAttribute(new Float32Array(dati), 4)); g.setAttribute('asse', new T.InstancedBufferAttribute(new Float32Array(dir), 1)); g.instanceCount = n;
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: comuni, vertexShader: `uniform float tempo; attribute vec4 auto1; attribute float asse; varying vec2 vU; varying vec3 vP; void main() { vU = uv; float s = (fract(auto1.y + tempo * auto1.z / 120.) - .5) * 120. * auto1.w; vec3 p = vec3(s + position.x * 1.5 * auto1.w, .07, auto1.x + position.y * .24); if (asse > .5) p = vec3(-p.z, p.y, p.x); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`.replace(/auto1/g, 'auto'), fragmentShader: COMUNE + 'varying vec2 vU; varying vec3 vP; void main() { float y = 1. - abs(vU.y * 2. - 1.); vec3 c = mix(vec3(1., .10, .03) * smoothstep(0., .25, vU.x), vec3(1., .82, .6) * 1.6, smoothstep(.42, .6, vU.x)) * y * y * smoothstep(1., .55, vU.x); gl_FragColor = vec4(c * 1.1 * scena(vP) * corrente(vP) * smoothstep(58., 40., length(vP.xz)), 1.); }', blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = 2; this.extra.add(m);
  }

  /* ---- immagine finale: riflesso, aloni, tono ---- */
  postproduzione() {
    const op = { type: T.HalfFloatType, format: T.RGBAFormat, colorSpace: T.NoColorSpace, depthBuffer: false }; this.quadro = new T.WebGLRenderTarget(4, 4, { ...op, depthBuffer: true, samples: 4 }); this.specchio = new T.WebGLRenderTarget(4, 4, { ...op, depthBuffer: true, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true }); this.gradini = Array.from({ length: 6 }, () => new T.WebGLRenderTarget(4, 4, op));
    const v = 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', mat = (f, u, extra) => new T.ShaderMaterial({ uniforms: u, vertexShader: v, fragmentShader: 'varying vec2 vU; uniform sampler2D foto; uniform vec2 px;' + f, depthTest: false, depthWrite: false, ...extra });
    this.giu = mat('uniform float prima; void main() { vec3 s = vec3(0.); float w = 0.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec3 c = min(texture2D(foto, vU + vec2(i, j) * px * 1.1).rgb, 24.); if (prima > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.75, 2.2, l); } float k = (i == 0 ? 2. : 1.) * (j == 0 ? 2. : 1.); if (prima > .5) k /= 1. + max(c.r, max(c.g, c.b)) * .4; s += c * k; w += k; } gl_FragColor = vec4(s / w, 1.); }', { foto: { value: null }, px: { value: new T.Vector2() }, prima: { value: 0 } });
    this.suM = mat('uniform float k; void main() { vec3 s = vec3(0.); for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) s += texture2D(foto, vU + vec2(i, j) * px).rgb * (i == 0 ? 2. : 1.) * (j == 0 ? 2. : 1.); gl_FragColor = vec4(s / 16. * k, 1.); }', { foto: { value: null }, px: { value: new T.Vector2() }, k: { value: .8 } }, { blending: T.AdditiveBlending, transparent: true });
    this.fine = mat(`uniform sampler2D alone; uniform float tempo; vec3 tono(vec3 x) { x *= .92; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main() { vec3 c = texture2D(foto, vU).rgb + texture2D(alone, vU).rgb * .095; vec2 q = vU - .5; c *= 1. - dot(q, q) * .85; c = tono(c * 1.25); c = mix(12.92 * c, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + tempo) * 43758.5453) - .5) / 160.; gl_FragColor = vec4(c, 1.); }`, { foto: { value: null }, alone: { value: null }, px: { value: new T.Vector2() }, tempo: comuni.tempo });
    this.foglio = new T.Mesh(new T.PlaneGeometry(2, 2)); this.foglio.frustumCulled = false; this.teatro = new T.Scene(); this.teatro.add(this.foglio); this.piano = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  passa(mat, dove) { this.foglio.material = mat; this.gl.setRenderTarget(dove); this.gl.render(this.teatro, this.piano); }
  disegna() {
    const g = this.gl, o = this.occhio; comuni.occhio.value.copy(o.position); comuni.tempo.value = this.tempo; g.setClearColor(FONDO, 1);
    if (this.livello < 3) { this.extra.visible = false; this.pezzi.forEach(m => { m.material = this.matSpecchio; }); this.mondo.scale.y = -1; g.setRenderTarget(this.specchio); g.clear(); g.render(this.scena, o); this.mondo.scale.y = 1; this.pezzi.forEach(m => { m.material = this.matSolido; }); this.extra.visible = true; }
    this.matSolido.uniforms.riflesso.value = this.specchio.texture; this.matSolido.uniforms.bagnato.value = this.livello < 3 ? 1 : 0;
    g.setRenderTarget(this.quadro); g.clear(); g.render(this.scena, o);
    let da = this.quadro; for (const q of this.gradini) { this.giu.uniforms.foto.value = da.texture; this.giu.uniforms.px.value.set(1 / da.width, 1 / da.height); this.giu.uniforms.prima.value = da === this.quadro ? 1 : 0; this.passa(this.giu, q); da = q; }
    for (let i = this.gradini.length - 1; i > 0; i--) { const q = this.gradini[i]; this.suM.uniforms.foto.value = q.texture; this.suM.uniforms.px.value.set(1 / q.width, 1 / q.height); this.passa(this.suM, this.gradini[i - 1]); }
    this.fine.uniforms.foto.value = this.quadro.texture; this.fine.uniforms.alone.value = this.gradini[0].texture; this.passa(this.fine, null); this.azioni.quadro?.(this);
  }

  /* ---- misure e camera: bersaglio (x, y, z), distanza d, giro a, altezza e ---- */
  misura(subito) {
    const r = this.tela.getBoundingClientRect(); if (!r.width) return; this.w = r.width; this.h = r.height; this.verticale = this.w < this.h * .8; this.risoluzione(); this.azioni.misura?.(this); this.limiti();
    if (subito) { this.cam = { ...this.insieme }; this.meta = { ...this.cam }; this.volo = null; this.generale = true; } else if (this.scelto) this.vola(this.vista(this.scelto), 0); else if (this.generale) this.vola(this.insieme, 0);
    this.telaio = this.scarto(); this.inquadra(); this.disegna();
  }
  /* livelli di qualità: 0 pieno, 1 e 2 meno punti, 3 senza riflesso */
  risoluzione(livello = this.livello) {
    this.livello = livello; document.documentElement.classList.toggle('leggera', livello > 1); const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / (this.w * this.h))) * [1, .8, .64, .56][livello], W = Math.round(this.w * d), H = Math.round(this.h * d); this.dpr = d;
    this.gl.setPixelRatio(1); this.gl.setSize(W, H, false); this.quadro.setSize(W, H); this.specchio.setSize(W >> 1, H >> 1); let k = 1; for (const q of this.gradini) { k *= 2; q.setSize(Math.max(2, Math.round(W / k)), Math.max(2, Math.round(H / k))); } this.matSolido.uniforms.schermo.value.set(W, H); this.matPolvere.uniforms.scala.value = H / Math.tan(this.occhio.fov * Math.PI / 360); this.occhio.aspect = this.w / this.h;
  }
  scarto() { const m = this.margini; return { x: m.destra / 2, y: (m.basso - m.alto) / 2 }; }
  posa(c, o = this.occhio) { const q = Math.cos(c.e); o.position.set(c.x + Math.sin(c.a) * q * c.d, c.y + Math.sin(c.e) * c.d, c.z + Math.cos(c.a) * q * c.d); o.lookAt(c.x, c.y, c.z); o.updateMatrixWorld(); return o; }
  inquadra() { const s = this.telaio, o = this.occhio; o.near = Math.max(1, this.cam.d - 75); o.far = this.cam.d + 110; if (Math.abs(s.x) + Math.abs(s.y) > .3) o.setViewOffset(this.w, this.h, s.x, s.y, this.w, this.h); else { o.view = null; o.updateProjectionMatrix(); } this.posa(this.cam); }
  /* distanza minima perché tutti i punti stiano nel riquadro indicato (in pixel, attorno al centro) */
  distanza(c, punti, larga, alta) { const o = this.prova ||= new T.PerspectiveCamera(); o.fov = this.occhio.fov; o.aspect = this.w / this.h; o.near = 1; o.far = 900; o.updateProjectionMatrix(); const v = new T.Vector3(); let a = 8, b = 400; for (let i = 0; i < 22; i++) { const d = (a + b) / 2; this.posa({ ...c, d }, o); o.matrixWorldInverse.copy(o.matrixWorld).invert(); const dentro = punti.every(p => { v.set(...p).project(o); return Math.abs(v.x) * this.w <= larga && Math.abs(v.y) * this.h <= alta && v.z < 1; }); if (dentro) b = d; else a = d; } return b; }
  limiti() {
    const giro = this.verticale ? .07 : Math.PI / 4, c = { x: 0, y: 1.5, z: 0, a: giro, e: this.verticale ? .92 : this.h < 520 ? .62 : .66 }, punti = this.distretti.flatMap(d => [[d.x - 5, 0, d.z + 5], [d.x + 5, 0, d.z - 5], [d.x + 5, 0, d.z + 5], [d.x - 5, 0, d.z - 5], [d.x, d.targa + 1, d.z]]);
    const basso = this.verticale ? 90 : 14, alto = this.h < 520 ? 84 : 106; c.d = this.distanza(c, punti, this.w - 20, this.h - (basso + alto)); const s = (alto - basso) / 2 / this.h * 2 * c.d * Math.tan(this.occhio.fov * Math.PI / 360); c.x += Math.sin(giro) * -s * .75; c.z += Math.cos(giro) * -s * .75; this.insieme = c; this.dMin = 13; this.dMax = c.d * 1.25; this.raggio = Math.max(...this.distretti.map(d => Math.hypot(d.x, d.z))) + 4;
  }
  vista(d) {
    const m = this.margini, y = d.alto * .42, giro = d.giro != null ? d.giro * Math.PI / 180 : this.verticale ? .5 : Math.PI / 4, c = { x: d.x, y, z: d.z, a: giro, e: this.verticale ? .52 : .42 }, l = 5.2, punti = [[-l, l], [l, -l], [l, l], [-l, -l]].map(([a, b]) => [d.x + a, 0, d.z + b]); punti.push([d.x, d.alto + 1.2, d.z]);
    /* si arriva dal lato in cui si guarda già: niente mezzi giri inutili */
    const q = this.cam ? Math.round((this.cam.a - giro) / (Math.PI * 2)) * Math.PI * 2 : 0; c.a += q; c.d = Math.max(this.dMin + 6, this.distanza(c, punti, this.w - m.destra - 40, this.h - m.alto - m.basso - 40)); return c;
  }
  vola(arrivo, durata = 1500) {
    this.generale = arrivo === this.insieme; const c = this.cam; arrivo = { ...arrivo }; if (this.generale) arrivo.a += Math.round((c.a - arrivo.a) / (Math.PI * 2)) * Math.PI * 2; this.meta = { ...arrivo }; this.fermo = 0; this.perno = arrivo.a;
    if (!durata || calmo.matches) { this.cam = { ...arrivo }; this.volo = null; this.telaio = this.scarto(); this.inquadra(); if (calmo.matches) this.disegna(); return; }
    const l = Math.hypot(arrivo.x - c.x, arrivo.z - c.z); this.volo = { da: { ...c }, a: arrivo, s: { ...this.telaio }, t: performance.now(), durata, stacco: stringi(l / 60, 0, .3), curva: stringi(l / 90, 0, .28) * (arrivo.x - arrivo.z > c.x - c.z ? 1 : -1) };
  }
  entra() { const i = this.insieme; this.cam = { ...i, d: i.d * .62, a: i.a - .75, e: .3, y: 4 }; this.vola(i, 3200); this.inizio = performance.now(); }
  scegli(id) { const d = this.distretti.find(x => x.id === id) || null; this.scelto = d; this.sopra = null; if (d) { comuni.centro.value.set(d.x, d.z); this.vola(this.vista(d)); } if (calmo.matches) { this.fuoco = d ? 1 : 0; this.distretti.forEach(x => { x.luce = x === d ? 1 : 0; }); this.vie.forEach(v => { v.forza = d && (v.a === d || v.b === d) ? 1 : 0; }); this.stati(); this.disegna(); } }
  tutto() { this.vola(this.insieme); }
  tocca() { if (this.volo) { this.volo = null; this.meta = { ...this.cam }; } this.generale = false; this.fermo = -1; }
  limita() { const m = this.meta; m.d = stringi(m.d, this.dMin, this.dMax); m.e = stringi(m.e, .16, 1.42); const l = Math.hypot(m.x, m.z); if (l > this.raggio) { m.x *= this.raggio / l; m.z *= this.raggio / l; } if (calmo.matches) { this.cam = { ...m }; this.telaio = this.scarto(); this.inquadra(); this.disegna(); } }
  zoom(f, sx, sy) { this.tocca(); const m = this.meta, prima = m.d; m.d = stringi(m.d / f, this.dMin, this.dMax); if (sx != null && m.d < prima) { const p = this.aTerra(sx, sy); if (p) { const q = 1 - m.d / prima; m.x += (p.x - m.x) * q; m.z += (p.z - m.z) * q; } } this.limita(); }
  gira(a, e = 0) { this.tocca(); this.meta.a += a; this.meta.e += e; this.limita(); }
  sposta(dx, dy) { this.tocca(); const m = this.meta, k = 2 * m.d * Math.tan(this.occhio.fov * Math.PI / 360) / this.h, v = dy * k / Math.max(.35, Math.sin(m.e)); m.x -= Math.cos(m.a) * dx * k + Math.sin(m.a) * v; m.z -= -Math.sin(m.a) * dx * k + Math.cos(m.a) * v; m.y += (1.5 - m.y) * .06; this.limita(); }
  raggioDa(sx, sy) { const r = this.lancio ||= new T.Raycaster(); r.setFromCamera(new T.Vector2(sx / this.w * 2 - 1, 1 - sy / this.h * 2), this.occhio); return r.ray; }
  aTerra(sx, sy) { return this.raggioDa(sx, sy).intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3()); }
  punto(d) { const v = new T.Vector3(d.x + d.cima[0], d.targa, d.z + d.cima[1]).project(this.occhio), z = Math.hypot(d.x - this.occhio.position.x, d.z - this.occhio.position.z); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h, v.z < 1 ? z : -1]; }
  sotto(sx, sy) { const r = this.raggioDa(sx, sy), b = new T.Box3(), p = new T.Vector3(); let meglio = null, vicino = 1e9; for (const d of this.distretti) for (const [l, h] of [[5.7, .5], [3.6, d.alto * .86]]) { b.min.set(d.x - l, 0, d.z - l); b.max.set(d.x + l, h, d.z + l); if (r.intersectBox(b, p)) { const q = p.distanceTo(r.origin); if (q < vicino) { vicino = q; meglio = d; } } } return meglio; }
  trascinato() { return this.mosso > 6 || this.molti; }

  stati() { comuni.fuoco.value = this.fuoco; for (const d of this.distretti) if (d.g >= 0) { comuni.acceso.value[d.g] = d.luce; comuni.vita.value[d.g] = d.vita; } this.vie.forEach((v, i) => { this.matVie.uniforms.forza.value[i] = v.forza; this.matVie.uniforms.vitaVia.value[i] = (v.a.vita + v.b.vita) / 2; }); this.archiDi?.forEach((d, i) => { this.matArchi.uniforms.vitaVia.value[i] = d.vita; }); }
  /* quanto è acceso ogni distretto, da 0 a 1: { id: valore }. Con subito a vero il passaggio non si vede. */
  accendi(valori, subito) { for (const d of this.distretti) { d.vitaMeta = valori[d.id] ?? 1; if (subito || calmo.matches) d.vita = d.vitaMeta; } this.stati(); if (calmo.matches) this.disegna(); }
  anima() {
    const A = this.mA ||= new T.Matrix4(), C = this.mC ||= new T.Matrix4();
    for (const p of this.parti) { const { a = 0, x = 0, y = 0, k = 1 } = p.moto(this.tempo, p.n), o = p.perno; p.m.matrix.makeTranslation(o.x + x, o.y + y, o.z).multiply(A.makeRotationY(a)).multiply(A.makeScale(k, k, k)).multiply(C.makeTranslation(-o.x, -o.y, -o.z)); p.m.matrixWorldNeedsUpdate = true; }
    this.effetti.forEach(f => f(this.tempo));
  }
  giro(ora) {
    requestAnimationFrame(this.giro); const passato = ora - (this.prima ?? ora - 16), dt = Math.min(.05, passato / 1000); if (calmo.matches) { this.prima = ora; return; }
    const c = this.cam, m = this.meta, verso = (v, a, vel) => Math.abs(a - v) < .003 ? a : v + (a - v) * (1 - Math.exp(-dt * vel)); let mossa = false;
    if (this.volo) { const v = this.volo, q = stringi((ora - v.t) / v.durata, 0, 1), e = smorza(q), arco = Math.sin(Math.PI * e), s = this.scarto(); for (const k of ['x', 'y', 'z', 'a', 'e']) c[k] = misto(v.da[k], v.a[k], e); c.d = Math.exp(misto(Math.log(v.da.d), Math.log(v.a.d), e)) * (1 + v.stacco * arco); c.a += v.curva * arco; this.telaio = { x: misto(v.s.x, s.x, e), y: misto(v.s.y, s.y, e) }; mossa = true; if (q === 1) { this.volo = null; this.fermo = 0; } }
    else {
      /* sul distretto scelto la camera respira appena, finché non la si tocca */
      if (this.scelto && this.fermo >= 0) { this.fermo += dt; m.a = this.perno + Math.sin(this.fermo * .16) * .3 * Math.min(1, this.fermo / 4); }
      const q = 1 - Math.exp(-dt * 11); for (const k of ['x', 'y', 'z', 'a', 'e', 'd']) { const s = m[k] - c[k]; if (Math.abs(s) > 1e-4) { c[k] += s * q; if (Math.abs(s) > 3e-3) mossa = true; } } const s = this.scarto(); this.telaio = { x: verso(this.telaio.x, s.x, 9), y: verso(this.telaio.y, s.y, 9) };
    }
    if (comuni.avvio.value < 1) { comuni.avvio.value = this.inizio ? Math.min(1, (ora - this.inizio) / 3000) : Math.min(1, comuni.avvio.value + dt / 1.6); mossa = true; }
    if (comuni.avvio.value === 1) for (const d of this.distretti) if (d.vita !== d.vitaMeta) { d.vita += stringi(d.vitaMeta - d.vita, -dt * .45, dt * .45); mossa = true; }
    this.fuoco = verso(this.fuoco, this.scelto ? 1 : 0, 4); for (const d of this.distretti) { const a = d === this.scelto ? 1 : d === this.sopra ? .75 : 0; if (d.luce !== a) mossa = true; d.luce = verso(d.luce, a, 9); } for (const v of this.vie) v.forza = verso(v.forza, this.scelto && (v.a === this.scelto || v.b === this.scelto) ? 1 : this.sopra && (v.a === this.sopra || v.b === this.sopra) ? .6 : 0, 6);
    /* a camera ferma bastano 30 quadri al secondo */
    if (!mossa && passato < 30) return; this.prima = ora; this.tempo += Math.min(.05, passato / 1000);
    /* se il dispositivo fatica davvero, si scende di un livello e ci si resta */
    if (mossa && passato < 400) { this.ritmo = (this.ritmo ?? 20) * .92 + passato * .08; if (this.ritmo > 45 && this.livello < 3 && ora - (this.cambio || 0) > 1200) { this.cambio = ora; this.ritmo = 24; this.risoluzione(this.livello + 1); } }
    this.stati(); this.anima(); this.inquadra(); this.disegna();
  }

  /* ---- puntatore, tocco, rotella: un dito gira, due dita spostano e ingrandiscono ---- */
  ascolta() {
    const t = this.tela, zone = [t, this.azioni.strato].filter(Boolean), dita = new Map(); let vel = [0, 0], coppia = null, destro = false, ultimo = 0; this.mosso = 0; this.molti = false;
    const qui = e => { const r = t.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, due = () => { const [a, b] = [...dita.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, l: Math.hypot(a[0] - b[0], a[1] - b[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
    const giu = e => { if (e.isPrimary) dita.clear(); destro = e.button > 0 || e.shiftKey; dita.set(e.pointerId, qui(e)); if (dita.size === 1) { this.mosso = 0; this.molti = false; vel = [0, 0]; } else { this.molti = true; coppia = due(); } };
    const muovi = e => {
      const p = qui(e), da = dita.get(e.pointerId);
      if (!da) { if (e.pointerType === 'mouse' && e.currentTarget === t) { const d = this.sotto(...p); if (d !== this.sopra) { this.sopra = d; t.style.cursor = d ? 'pointer' : ''; this.azioni.sopra?.(d); } } return; }
      const dx = p[0] - da[0], dy = p[1] - da[1]; dita.set(e.pointerId, p); this.mosso += Math.hypot(dx, dy); if (this.mosso > 6) { try { if (!t.hasPointerCapture(e.pointerId)) t.setPointerCapture(e.pointerId); } catch {} this.azioni.mosso?.(); }
      if (dita.size === 2) { const n = due(); if (coppia) { this.zoom(n.l / Math.max(1, coppia.l), n.x, n.y); this.sposta(n.x - coppia.x, n.y - coppia.y); let a = n.a - coppia.a; if (Math.abs(a) > Math.PI) a -= Math.sign(a) * Math.PI * 2; this.gira(a); } coppia = n; }
      else if (dita.size === 1 && this.mosso > 6) { t.style.cursor = 'grabbing'; if (destro) this.sposta(dx, dy); else this.gira(-dx * .0052, dy * .0042); vel = [vel[0] * .6 + dx * .4, vel[1] * .6 + dy * .4]; ultimo = e.timeStamp; }
    };
    const su = e => { if (!dita.delete(e.pointerId)) return; if (dita.size) { coppia = null; return; } t.style.cursor = ''; if (!this.molti && !destro && this.mosso > 6 && e.timeStamp - ultimo < 60 && Math.hypot(...vel) > 1.5) this.gira(-vel[0] * .03, vel[1] * .012); };
    const rotella = e => { e.preventDefault(); const p = qui(e), d = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY; this.zoom(Math.exp(-stringi(d, -160, 160) * (e.ctrlKey ? .009 : .0015)), ...p); this.azioni.mosso?.(); };
    for (const z of zone) { z.addEventListener('pointerdown', giu); z.addEventListener('pointermove', muovi); z.addEventListener('wheel', rotella, { passive: false }); z.addEventListener('contextmenu', e => e.preventDefault()); }
    addEventListener('pointerup', su); addEventListener('pointercancel', su); t.addEventListener('pointerleave', () => { if (!dita.size && this.sopra) { this.sopra = null; this.azioni.sopra?.(null); } });
    t.addEventListener('click', e => { if (!this.trascinato()) this.azioni.tocco?.(this.sotto(...qui(e))); });
    new ResizeObserver(() => { const r = t.getBoundingClientRect(); if (r.width !== this.w || r.height !== this.h) this.misura(); }).observe(t); calmo.addEventListener('change', () => { comuni.avvio.value = 1; this.disegna(); });
  }
}
Citta.prepara = prepara; window.Universe.Citta = Citta;
})();
