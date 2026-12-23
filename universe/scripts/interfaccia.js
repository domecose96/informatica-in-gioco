/* Interfaccia: etichette, pannello, comandi, tastiera e indirizzo della pagina (#id-del-distretto). */
(() => {
'use strict';
const dati = window.UNIVERSE_DATI, P = window.UniverseProgressi, { Motore, COLORI } = window.Universe, $ = id => document.getElementById(id);
const crea = (tag, classe, testo) => { const e = document.createElement(tag); if (classe) e.className = classe; if (testo != null) e.textContent = testo; return e; };
const icona = (nome, gruppo = 'i-') => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); u.setAttribute('href', '#' + gruppo + nome); s.setAttribute('aria-hidden', 'true'); s.append(u); return s; };
const url = l => dati.radice + l, { giorno } = P;

const contenuti = P.prepara(dati), corsi = contenuti.filter(c => c.tipo === 'corso' && c.progresso && c.aperto);

/* Luci della città: seguono i progressi. ?luci=0…100 le mostra a un livello qualsiasi, solo per provarle: non salva nulla. */
const provaLuci = (v => v != null && v !== '' && +v >= 0 && +v <= 100 ? +v / 100 : null)(new URLSearchParams(location.search).get('luci'));
const luceDi = d => { const l = P.luce(d); return l != null && provaLuci != null ? provaLuci : l; };

const pannello = $('pannello'), box = $('etichette'), stretto = matchMedia('(max-width: 760px) and (orientation: portrait)');
let aperto = null, origine = null;

/* ---- etichette ---- */
const targhe = dati.distretti.map(d => {
  const b = crea('button', 'targa' + (d.stato === 'futuro' ? ' futura' : '')); b.type = 'button'; b.dataset.id = d.id; b.style.setProperty('--colore', COLORI[d.colore]);
  const placca = crea('span', 'placca'), simbolo = crea('i'), testo = crea('span', 'testo'); simbolo.append(icona(document.getElementById('d-' + d.icona) ? d.icona : 'luogo', 'd-')); testo.append(crea('strong', '', d.nome), crea('small', '', d.disciplina)); placca.append(simbolo, testo); b.append(placca); b.addEventListener('click', e => { if (e.detail === 0 || !mappa.trascinato()) apri(d.id, b); });
  b.addEventListener('focus', () => { if (b.matches(':focus-visible')) mappa.sopra = mappa.distretti.find(x => x.id === d.id); }); b.addEventListener('blur', () => { mappa.sopra = null; });
  b.addEventListener('pointerenter', () => { mappa.sopra = mappa.distretti.find(x => x.id === d.id); }); b.addEventListener('pointerleave', () => { mappa.sopra = null; });
  box.append(b); return b;
});
/* Le targhe seguono i distretti. Se due si toccano, la più lontana sale su un'asta più lunga, restando centrata; se non basta si riduce alla sola icona, poi sparisce. */
const misure = targhe.map(() => null), forme = targhe.map(() => 0), alzate = targhe.map(() => 0);
const misuraTarghe = () => { targhe.forEach(t => t.classList.remove('ridotta')); targhe.forEach((t, i) => { const p = t.firstChild; misure[i] = { w: p.offsetWidth, r: p.firstChild.offsetWidth + 10, h: p.offsetHeight, asta: t.offsetHeight - p.offsetHeight }; }); targhe.forEach((t, i) => t.classList.toggle('ridotta', forme[i] === 1)); };
function posiziona(m) {
  if (!misure[0]?.w) misuraTarghe();
  const posti = m.distretti.map((d, i) => { const [x, y, z = 0] = m.punto(d); return { d, i, x, y: y - misure[i].asta - misure[i].h / 2, base: y, z, ...misure[i] }; }), presi = [];
  posti.sort((a, b) => (b.d === m.scelto) - (a.d === m.scelto) || (b.d === m.sopra) - (a.d === m.sopra) || a.z - b.z || a.i - b.i);
  for (const p of posti) {
    /* un piccolo margine in più per tornare grande evita che la targa lampeggi al confine */
    const prima = forme[p.i], tocca = (w, gioco, su) => presi.filter(q => Math.abs(p.x - q.x) < (w + q.larga) / 2 + gioco && Math.abs(p.y - su - q.y) < (p.h + q.h) / 2 + gioco);
    /* quanto deve salire la targa perché non tocchi nessuno: null se è troppo */
    const sali = (w, gioco) => { let su = 0; for (let k = 0; k < 6; k++) { const t = tocca(w, gioco, su); if (!t.length) return su; su = Math.max(...t.map(q => p.y - q.y + (p.h + q.h) / 2 + gioco + .5)); if (su > p.h * 1.9 || p.y - su - p.h / 2 < 50) return null; } return null; };
    const fuori = p.z < 0 || (p.d === m.scelto ? m.gira : p.y - p.h / 2 < 50 || !!m.scelto && m.sotto(p.x, p.base - 6) === m.scelto);
    let su = fuori ? null : sali(p.w, prima ? 6 : alzate[p.i] ? 5 : 2); const f = forme[p.i] = fuori ? 2 : su != null ? 0 : tocca(p.r, prima > 1 ? 3 : 0, 0).length ? 2 : 1; if (f) su = 0; alzate[p.i] = su; if (f < 2) presi.push({ ...p, y: p.y - su, larga: f ? p.r : p.w });
    const t = targhe[p.i]; t.style.setProperty('--su', su.toFixed(1) + 'px'); t.style.transform = `translate(${p.x.toFixed(1)}px,${p.base.toFixed(1)}px) translate(-50%,-100%)`; t.classList.toggle('coperta', f === 2); t.classList.toggle('ridotta', f === 1);
  }
}

/* ---- pannello ---- */
const TIPI = { corso: 'Corso', gioco: 'Gioco', missione: 'Missione', strumento: 'Strumento' };
const azione = (c, p) => c.azione || (p?.finito ? 'Rivedi' : p?.iniziato ? 'Riprendi' : 'Inizia');
function riga(c) {
  const p = c.progresso ? P.leggi(c.progresso) : null, a = crea(c.aperto ? 'a' : 'div', 'riga' + (c.aperto ? '' : ' chiusa')); if (c.aperto) a.href = url(p?.link || c.link);
  const im = crea('img'); im.src = url(c.immagine); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.width = 100; im.height = 56;
  const t = crea('div', 'corpo'), capo = crea('div', 'capo'); capo.append(crea('strong', '', c.titolo), crea('small', '', TIPI[c.tipo])); t.append(capo, crea('p', '', c.testo));
  const piede = crea('div', 'piede');
  if (!c.aperto) piede.append(crea('span', 'attesa', c.prossimamente ? 'Prossimamente' : 'Apre il ' + giorno(c.dal)));
  else {
    if (p?.daConvertire) piede.append(crea('span', '', 'Apri il corso per ritrovare i progressi'));
    else if (p?.frase) piede.append(crea('span', '', p.frase));
    else if (p) { const b = crea('i', 'filo'), q = crea('b'); q.style.width = p.fatte / p.totale * 100 + '%'; b.append(q); b.setAttribute('aria-hidden', 'true'); piede.append(crea('span', '', `${p.fatte}/${p.totale} ${p.unita}`), b); }
    else piede.append(crea('span'));
    const v = crea('em', '', azione(c, p)); v.append(icona('freccia')); piede.append(v);
  }
  t.append(piede); a.append(im, t); const li = crea('li'); li.append(a);
  return li;
}
function sezione(titolo, figli) { const s = crea('section'); s.append(crea('h3', '', titolo), ...figli); return s; }
function componi(d) {
  const testa = crea('header'), chiudi = crea('button', 'chiudi'), scorri = crea('div', 'scorri'), nome = crea('h2', '', d.nome); nome.id = 'pannelloNome'; nome.tabIndex = -1;
  chiudi.type = 'button'; chiudi.setAttribute('aria-label', 'Chiudi il pannello'); chiudi.append(icona('chiudi')); chiudi.addEventListener('click', chiudiPannello);
  const titoli = crea('div'); titoli.append(nome, crea('span', '', d.disciplina)); testa.append(titoli, chiudi);
  if (mappa.accendi && d.stato !== 'futuro') {
    const attesa = d.contenuti.length && d.contenuti.every(c => c.prossimamente), l = attesa ? 0 : luceDi(d), r = crea('div', 'luci'), cento = l > 0 && l < .01 ? 1 : Math.floor((l ?? 1) * 100 + 1e-9);
    r.append(icona('luce'), crea('span', '', attesa ? 'Si accende quando apre il corso' : l == null ? 'Sempre acceso' : l === 0 ? 'Si accende con i tuoi progressi' : l >= 1 ? 'Tutto acceso' : 'Luci del distretto')); r.classList.toggle('spenta', l === 0);
    if (l != null && !attesa) { const b = crea('i'), q = crea('b'); q.style.width = l * 100 + '%'; b.append(q); b.setAttribute('role', 'progressbar'); b.setAttribute('aria-label', 'Luci del distretto'); b.setAttribute('aria-valuenow', cento); b.setAttribute('aria-valuemin', 0); b.setAttribute('aria-valuemax', 100); r.append(crea('strong', '', cento + '%'), b); }
    scorri.append(r);
  } scorri.append(crea('p', 'descrizione', d.descrizione));
  if (d.contenuti.length) { const l = crea('ul', 'righe'); l.append(...d.contenuti.map(riga)); scorri.append(l); }
  /* competenze: accese solo quando il contenuto che le insegna è stato completato davvero */
  const comp = d.id === 'mission-portal' ? [] : d.contenuti.filter(c => c.competenze).flatMap(c => { const f = c.aperto && P.leggi(c.progresso)?.finito; return c.competenze.map(n => Array.isArray(n) ? [n[0], n[1].some(m => P.leggi(m)?.finito)] : [n, f]); });
  if (comp.length) { const l = crea('ul', 'competenze'); l.append(...comp.map(([n, f]) => { const li = crea('li', f ? 'acquisita' : '', n); if (f) li.append(crea('span', 'nascosto', ' (acquisita)')); return li; })); scorri.append(sezione('Competenze', [l])); }
  if (d.inArrivo?.length) { const l = crea('ul', 'futuri'); l.append(...d.inArrivo.map(f => { const li = crea('li'); li.append(crea('span', '', f.titolo)); if (f.distretto) { const b = crea('button', '', dati.distretti.find(x => x.id === f.distretto).nome); b.type = 'button'; b.addEventListener('click', () => apri(f.distretto)); li.append(b); } else li.append(crea('small', '', f.quando)); return li; })); scorri.append(sezione('In preparazione', [l])); }
  const legami = dati.collegamenti.filter(l => l.da === d.id || l.a === d.id);
  if (legami.length) { const l = crea('ul', 'legami'); l.append(...legami.map(v => { const x = dati.distretti.find(q => q.id === (v.da === d.id ? v.a : v.da)), li = crea('li'), b = crea('button'); b.type = 'button'; b.style.setProperty('--colore', COLORI[x.colore]); b.append(crea('strong', '', x.nome), crea('span', '', v.motivo)); b.addEventListener('click', () => apri(x.id)); li.append(b); return li; })); scorri.append(sezione('Collegato a', [l])); }
  const programmi = d.contenuti.filter(c => c.programma && c.aperto); if (programmi.length) { const n = crea('p', 'altro'); programmi.forEach(c => { const a = crea('a', '', 'Programma del ' + c.titolo.replace(/^Corso/, 'corso')); a.href = url(c.programma); n.append(a); }); scorri.append(n); }
  /* un solo ingresso principale: ciò che è in corso, altrimenti il primo contenuto aperto */
  const piede = crea('footer'), usabili = d.contenuti.filter(c => c.aperto), stati = usabili.map(c => c.progresso ? P.leggi(c.progresso) : null), n = Math.max(0, stati.findIndex(p => p?.iniziato && !p.finito)), c = usabili[n];
  if (c) { const a = crea('a', 'principale', `${azione(c, stati[n])}: ${c.titolo}`); a.href = url(stati[n]?.link || c.link); a.append(icona('freccia')); piede.append(a); } else { const b = crea('button', 'principale', 'Torna alla vista generale'); b.type = 'button'; b.addEventListener('click', chiudiPannello); piede.append(b); }
  pannello.style.setProperty('--colore', COLORI[d.colore]); pannello.replaceChildren(testa, scorri, piede);
}
const spazio = (m = window.Universe.mappa) => { if (!m) return; const r = pannello; m.margini = !aperto ? { alto: 0, destra: 0, basso: 0 } : stretto.matches ? { alto: 56, destra: 0, basso: r.offsetHeight } : { alto: 56, destra: r.offsetWidth + 16, basso: 0 }; };
function apri(id, da) {
  const d = dati.distretti.find(x => x.id === id); if (!d) return; if (!aperto) origine = da || targhe.find(t => t.dataset.id === id);
  aperto = id; componi(d); pannello.inert = false; document.body.classList.add('con-pannello'); $('invito').classList.add('via'); targhe.forEach(t => { const si = t.dataset.id === id; t.classList.toggle('scelta', si); t.setAttribute('aria-pressed', String(si)); });
  spazio(); mappa.scegli(id); history.replaceState(null, '', '#' + id); pannello.querySelector('h2').focus({ preventScroll: true });
}
function chiudiPannello() {
  if (!aperto) return; aperto = null; pannello.inert = true; document.body.classList.remove('con-pannello'); targhe.forEach(t => { t.classList.remove('scelta'); t.setAttribute('aria-pressed', 'false'); });
  spazio(); mappa.scegli(null); mappa.tutto(); history.replaceState(null, '', location.pathname + location.search); (origine || $('mappa')).focus({ preventScroll: true }); origine = null;
}

const mappa = new Motore($('mappa'), dati, { strato: box, quadro: posiziona, tocco: d => { if (d) { if (d.id !== aperto) apri(d.id); } else chiudiPannello(); }, misura: () => { spazio(); misuraTarghe(); }, mosso: () => $('invito').classList.add('via'), sopra: d => targhe.forEach(t => t.classList.toggle('sopra', t.dataset.id === d?.id)) });
window.Universe.mappa = mappa;

/* ---- progresso complessivo ---- */
/* La città ricorda com'era l'ultima volta: riparte da lì e, se nel frattempo si è andati avanti, si accende sotto gli occhi. */
const RICORDO = 'domecose-universe-luci-v1';
function illumina(prima) {
  if (!mappa.accendi) return; const ora = Object.fromEntries(dati.distretti.map(d => [d.id, luceDi(d) ?? 1]));
  if (prima) { let r = null; try { r = JSON.parse(localStorage.getItem(RICORDO)); } catch {} mappa.accendi(provaLuci != null ? ora : Object.fromEntries(Object.entries(ora).map(([id, v]) => [id, Math.min(v, Number.isFinite(r?.[id]) ? r[id] : v)])), true); }
  mappa.accendi(ora); if (provaLuci == null) try { localStorage.setItem(RICORDO, JSON.stringify(ora)); } catch {}
}
illumina(true);
function aggiorna() { illumina(); const t = P.totale(corsi.map(c => c.progresso)); $('totaleTesto').textContent = `${t.fatte}/${t.totale} lezioni`; $('totaleBarra').style.width = t.percento + '%'; if (aperto) { const s = pannello.querySelector('.scorri').scrollTop; const fuoco = pannello.contains(document.activeElement); if (!fuoco) { componi(dati.distretti.find(d => d.id === aperto)); pannello.querySelector('.scorri').scrollTop = s; } } }
aggiorna(); for (const e of ['pageshow', 'storage', 'focus']) addEventListener(e, aggiorna);

/* ---- comandi ---- */
$('piu').onclick = () => mappa.zoom(1.45); $('meno').onclick = () => mappa.zoom(1 / 1.45); $('centra').onclick = () => aperto ? chiudiPannello() : mappa.tutto();
if (document.documentElement.requestFullscreen) { $('schermo').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); document.addEventListener('fullscreenchange', () => $('schermo').setAttribute('aria-pressed', String(!!document.fullscreenElement))); } else $('schermo').hidden = true;
$('apriGuida').onclick = () => $('guida').showModal(); $('guida').addEventListener('click', e => { if (e.target === $('guida')) $('guida').close(); });
addEventListener('keydown', e => {
  if ($('guida').open || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') { chiudiPannello(); return; } if (pannello.contains(document.activeElement) && e.key.startsWith('Arrow')) return;
  const passi = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key];
  if (passi) { mappa.sposta(...passi); e.preventDefault(); } else if (e.key === '+' || e.key === '=') mappa.zoom(1.3); else if (e.key === '-') mappa.zoom(1 / 1.3); else if (mappa.gira && 'qe'.includes(e.key.toLowerCase())) mappa.gira(e.key.toLowerCase() === 'q' ? -.35 : .35); else if (e.key === '0') $('centra').click();
});
addEventListener('hashchange', () => { const id = decodeURIComponent(location.hash.slice(1)); if (id && id !== aperto) apri(id); });

/* ---- apertura: la città si accende mentre la camera si avvicina ---- */
const richiesto = decodeURIComponent(location.hash.slice(1));
if (dati.distretti.some(d => d.id === richiesto)) apri(richiesto);
else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) mappa.entra();
requestAnimationFrame(() => document.body.classList.add('pronta'));
})();
