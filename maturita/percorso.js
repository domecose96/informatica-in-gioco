/* Il percorso: disegna le attività descritte nella traccia e salva i progressi nel browser. */
{
  'use strict';
  const C = window.Controlli, $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.TRACCE = window.TRACCE || {};
  const pronte = INDICE_TRACCE.filter(t => t.id).map(t => t.id);
  const daHash = () => pronte.find(id => id === location.hash.slice(1));
  let T, L, S, att, colore = 'e', zoom = null, mie = [];

  /* ---------- progressi ---------- */
  const chiave = () => 'domecose-traccia-' + T.id;
  const nuovo = () => ({ segni: {}, fatte: {}, att: {}, fase: 0, qui: 0 });
  function carica() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(chiave())); } catch (e) {}
    S = Object.assign(nuovo(), s && typeof s === 'object' ? s : {});
    Object.keys(S.fatte).forEach(id => { if (!elenco().some(x => x.a.id === id)) delete S.fatte[id]; }); // attività che non ci sono più
    if (!T.fasi[S.fase]?.attivita[S.qui]) S.fase = S.qui = 0;
  }
  function salva() { try { localStorage.setItem(chiave(), JSON.stringify(S)); } catch (e) {} }
  const dati = (a = att) => S.att[a.id] = S.att[a.id] || { scelte: {}, testi: {}, tentativi: 0, aiuti: 0, q: 0 };
  const elenco = () => T.fasi.flatMap((f, i) => f.attivita.map((a, j) => ({ f: i, j, a: adattata(a) })));
  /* Le ipotesi scelte dallo studente guidano le attività che hanno `varianti` o `solo`. */
  const attIpotesi = () => T.fasi.flatMap(f => f.attivita).find(a => a.ipotesi);
  const sceltaIpotesi = q => q.opzioni[S.att[attIpotesi().id]?.scelte[attIpotesi().domande.indexOf(q)]];
  const ipotesi = () => Object.fromEntries((attIpotesi()?.domande || []).filter(q => q.chiave).map(q => [q.chiave, sceltaIpotesi(q)?.valore]));
  const cambia = a => a.cambia ??= !['evidenzia', 'scelte'].includes(a.tipo) && /"(varianti|solo)":/.test(JSON.stringify(a));
  const versioni = new Map(); // la stessa attività con le stesse ipotesi è sempre lo stesso oggetto
  function adattata(a, ip = ipotesi()) {
    if (!cambia(a)) return a;
    const k = T.id + a.id + JSON.stringify(ip);
    if (!versioni.has(k)) { const x = C.secondo(a, ip), nodi = Object.getOwnPropertyDescriptor(a, 'nodi'); if (nodi?.get) Object.defineProperty(x, 'nodi', nodi); versioni.set(k, x); } // gli apparati disegnati dipendono dalle scelte: si conserva la funzione
    return versioni.get(k);
  }
  // Cambiata un’ipotesi, le attività che ne dipendono vanno ricontrollate. Le risposte restano, tranne quelle che non esistono più.
  function dopoIpotesi(prima) {
    const dopo = ipotesi(), rifare = [];
    T.fasi.flatMap(f => f.attivita).filter(cambia).forEach(a => {
      const x = adattata(a, prima), y = adattata(a, dopo), d = S.att[a.id];
      if (!d || JSON.stringify(x) === JSON.stringify(y)) return;
      delete d.segno; d.passo = 0;
      if (a.tipo === 'er') {
        x.associazioni.forEach(v => { const w = y.associazioni.find(z => z.id === v.id); if (!w || w.rami.map(r => r.e).join() !== v.rami.map(r => r.e).join()) v.rami.forEach((_, i) => delete d.scelte[v.id + '.' + i]); if (!w && d.collega) delete d.collega[v.id]; });
        d.q = 0; d.scrivi = false;
      }
      if (a.tipo === 'abbina') y.voci.forEach((v, i) => { if (!(v.opzioni || y.opzioni).includes(d.scelte[i])) delete d.scelte[i]; });
      if (S.fatte[a.id]) { delete S.fatte[a.id]; rifare.push(a.nome); }
    });
    return rifare.concat(daRifare(a => a.usa?.some(k => prima[k] !== dopo[k] && k in dopo)));
  }
  // Tabelle, query e PHP usano un database uguale per tutti: qui si dice quali ipotesi segue, e dove lo studente ha deciso altro.
  function databaseComune() {
    const q = (attIpotesi()?.domande || []).filter(x => x.comune); if (!q.length) return '';
    const diverse = q.map(x => [x, sceltaIpotesi(x)]).filter(([x, o]) => o?.valore && o.valore !== x.comune).map(([, o]) => o.breve);
    return `<p class="vuoto">Da qui il database è uguale per tutti: ${q.map(x => x.opzioni.find(o => o.valore === x.comune).breve).join(', ')}.${diverse.length ? ` <b>Tu hai deciso: ${diverse.join(', ')}.</b> Va bene: nel tuo elaborato scrivi le tue tabelle, qui esercitati con queste.` : ''}</p>`;
  }

  /* ---------- riscontro e finestra ---------- */
  function dico(html, tono = '') { const r = $('riscontro'); $('fascia').className = 'riscontro ' + tono; r.innerHTML = html; r.scrollTop = 0; $('chiudiRiscontro').hidden = false; }
  // Guida di «Leggi»: un passo alla volta, con Indietro e Avanti della barra in basso. Nel primo si legge soltanto.
  let PASSI = [
    ['', 'leggi senza fare nulla', 'Arriva fino in fondo: prima capisci la situazione, poi cerchi i pezzi. Quando hai letto tutto, vai avanti.'],
    ['e', 'le entità', 'Di chi e di che cosa vanno conservati i dati? Tocca quelle parole, poi vai avanti.'],
    ['a', 'gli attributi', 'Che cosa bisogna sapere di ogni entità? Nomi, codici, descrizioni, quantità.'],
    ['v', 'i vincoli', 'Dove dice quanti, almeno, al massimo, uno o più? Trascina su tutta l’espressione.'],
    ['r', 'le richieste', 'Che cosa devi consegnare o calcolare? Guarda soprattutto i punti numerati.'],
    ['', 'controlla', 'Rileggi gli appunti, correggi ciò che non ti convince, poi premi Verifica.']
  ];
  // Una traccia di reti usa gli stessi quattro colori con altri nomi: li dà lei, in `colori`.
  let NOMI = C.NOMI, PLURALI = C.PLURALI, comuni = null;
  function nomiColori() {
    comuni = comuni || { PASSI, SEZIONI };
    const k = T.colori, da = (f, base) => k ? Object.fromEntries(Object.entries(k).map(([c, v]) => [c, f(v)])) : base;
    PASSI = comuni.PASSI.map(p => k?.[p[0]] ? [p[0], k[p[0]].passo, k[p[0]].guida] : p);
    SEZIONI = da(v => [v.nome, v.che], comuni.SEZIONI); NOMI = da(v => v.uno, C.NOMI); PLURALI = da(v => v.molti, C.PLURALI);
  }
  const LAMPADINA = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17.5h6M10 21h4M9 17.5c0-2-3.5-3.8-3.5-8a6.5 6.5 0 0 1 13 0c0 4.2-3.5 6-3.5 8"/></svg>';
  const passo = () => S.passo ?? (S.fatte[att.id] ? PASSI.length - 1 : 0);
  // Attività guidate di «Ragiona»: una parola, o un’ipotesi, alla volta. Ogni ipotesi ha due momenti: prima si sceglie, poi si scrive.
  const scelta = (d, q) => att.domande[q].opzioni[d.scelte[q]];
  const siScrive = (d, q) => att.ipotesi && ['ok', 'si'].includes(scelta(d, q)?.esito);
  const libera = d => !!att.libera && d.q >= att.domande.length; // l’ultima tappa delle ipotesi: una tutta dello studente, facoltativa
  function tappa(verso) { // la tappa prima o dopo quella aperta, se resta nella stessa attività
    if (att.tipo === 'evidenzia') return PASSI[passo() + verso] && { passo: passo() + verso };
    if (att.piano && !S.fatte[att.id] && att.piano[(dati().passo || 0) + verso]) return { passo: (dati().passo || 0) + verso };
    if (!att.guidata) return;
    const d = dati(), t = att.apparati ? att.apparati.flatMap((a, q) => d.dove?.[a.id] ? [{ q }, { q, scrivi: true }] : [{ q }]).concat({ q: att.apparati.length }) : att.pagine ? tappePr().map((_, q) => ({ q })) : att.associazioni ? att.associazioni.flatMap((a, q) => giusta(d, a) ? [{ q }, { q, scrivi: true }] : [{ q }]) : att.colonne ? att.voci.flatMap((_, q) => att.colonne.map((_, k) => ({ q, scrivi: !!k }))) : att.voci ? [...att.voci, ...(att.sento ? [0] : [])].map((_, q) => ({ q })) : att.domande.flatMap((_, q) => siScrive(d, q) ? [{ q }, { q, scrivi: true }] : [{ q }]).concat(att.libera ? [{ q: att.domande.length }] : []);
    return t[t.findIndex(x => x.q === d.q && !!x.scrivi === !!d.scrivi) + verso];
  }
  function vaiTappa({ q, scrivi }) { const d = dati(); d.q = q; d.scrivi = !!scrivi; salva(); disegna(); pulsanti(); invito(); illumina(); if (att.tipo === 'er') { inquadra(); spiegaEr(); } if (att.tipo === 'rete') spiegaRete(); if (att.casa) spiegaIp(); if (VALUTA[att.tipo]) spiegaRiga(); }
  function vaiPiano(n) { dati().passo = n; salva(); pulsanti(); invito(); illumina(); } // l’editor resta com’è
  // Progetto web: la mappa delle pagine, i passaggi in ordine, poi una domanda alla volta. Le scelte delle domande stanno al numero della loro tappa.
  const tappePr = () => [att.pagine[dati().pag || 0], { dove: att.dovePassaggi }, ...att.domande];
  const pezzi = () => att.pagine ? tappePr() : att.apparati || att.voci || att.domande || att.associazioni;
  // Schema E-R: le entità che lo studente ha collegato a un’associazione, e se sono quelle giuste.
  const collegate = (d, a) => d.collega?.[a.id] || (a.rami.some((_, i) => d.scelte[a.id + '.' + i]) ? a.rami.map(x => x.e) : []);
  const dentro = (d, a) => collegate(d, a).every(e => a.rami.some(x => x.e === e));
  const giusta = (d, a) => collegate(d, a).length === a.rami.length && dentro(d, a);
  const soloLettura = () => att.tipo === 'evidenzia' && passo() === 0 && !S.letto; // solo la prima volta: chi torna indietro rilegge senza blocchi
  function indicazione() {
    if (att.guidata) {
      const d = dati(), v = pezzi()[d.q];
      if (att.tipo === 'apparati') return `<b class="passo">${LAMPADINA}${esc(att.titolo || 'Scegli gli apparati')}</b>${esc(att.guida)}`;
      if (att.casa) return guidaIp();
      if (att.apparati) return !att.apparati.length ? `<b class="passo">${LAMPADINA}Prima scegli gli apparati</b>La rete si costruisce con quelli che hai scelto tu.` : !v ? `<b class="passo">${LAMPADINA}Metti alla prova la rete</b>Scegli una situazione e segui i dati nel disegno. Funziona anche se la rete non è finita.` : `<b class="passo">${LAMPADINA}${esc(eti(v.id))}: ${d.scrivi ? 'con quale canale?' : 'a chi si collega?'}</b>${esc(d.scrivi ? `Hai scelto ${eti(d.dove[v.id])}. Pensa a distanza, quantità di dati e corrente.` : v.guida)}`;
      if (senzaApparati()) return `<b class="passo">${LAMPADINA}Prima scegli gli apparati</b>I conti si fanno con quelli che hai scelto tu.`;
      if (att.colonne) { const k = att.colonne[+!!d.scrivi]; return `<b class="passo">${LAMPADINA}${esc(v.t)}: ${esc(k.chiede)}</b>${esc(v[k.k].guida || v.guida)}`; }
      if (att.tipo === 'calcolo') return `<b class="passo">${LAMPADINA}${esc(v.t)}</b>${esc(v.guida)}`;
      if (att.associazioni) return `<b class="passo">${LAMPADINA}Associazione ${d.q + 1} di ${att.associazioni.length}: ${v.id}</b>${d.scrivi ? 'Parti da ogni entità: può restare senza (minimo 0)? Quante volte al massimo partecipa?' : v.guida}`;
      if (att.pagine) {
        const n = att.domande.length, vuote = att.pagine.filter((_, i) => !d.mappa?.[i]).length;
        const [t, m] = d.q === 0 ? ['1 di 3: quali pagine, e per chi', vuote ? `<b>${esc(v.t)}.</b> ${v.guida}` : 'La mappa è piena. Tocca una pagina per cambiarla, oppure vai avanti.']
          : d.q === 1 ? ['2 di 3: che cosa succede', 'Tocca i passaggi dal primo all’ultimo. Se sbagli, toccane uno di nuovo per toglierlo.'] : [`3 di 3: che cosa può andare storto (${d.q - 1} di ${n})`, v.guida];
        return `<b class="passo">${LAMPADINA}Passo ${t}</b>${m}`;
      }
      if (libera(d)) return `<b class="passo">${LAMPADINA}Un’altra ipotesi tua (facoltativa)</b>${att.libera}`;
      const testa = v ? `${att.unita} ${d.q + 1} di ${pezzi().length}${att.ipotesi ? (d.scrivi ? ': scrivi' : ': scegli') : ''}` : 'Ora scegli';
      const m = !v ? `Tocca ${att.quanti} quesiti e scrivi perché. Scegli quelli che sai portare in fondo, non i più brevi.` : d.scrivi ? 'Comincia con «Si suppone che…» e arriva fino al perché. Poi confronta con un esempio.' : v.guida || att.guida;
      return `<b class="passo">${LAMPADINA}${testa}</b>${m}`;
    }
    if (att.piano) { const n = dati().passo || 0, [t, m] = att.piano[n]; return `<b class="passo">${LAMPADINA}Passo ${n + 1} di ${att.piano.length}: ${t}</b>${m}`; }
    const n = passo(), [, t, m] = PASSI[n];
    return `<b class="passo">${LAMPADINA}Passo ${n + 1} di ${PASSI.length}: ${t}</b>${m}`;
  }
  function vaiPasso(n) {
    S.passo = n; if (n) S.letto = true; if (PASSI[n][0]) colore = PASSI[n][0];
    $('area').classList.toggle('sola-lettura', soloLettura());
    salva(); disegnaColori(); pulsanti(); invito();
  }
  // Una parola toccata durante la sola lettura: si richiama l’attenzione sul passo.
  function richiamo() { invito(); const b = $('riscontro').querySelector('.passo'); b.classList.remove('richiamo'); void b.offsetWidth; b.classList.add('richiamo'); }
  function invito() { // messaggio di partenza: non c’è nulla da chiudere
    dico(att.tipo === 'evidenzia' || att.guidata || att.piano ? indicazione() : 'Prova, poi premi Verifica. Se ti blocchi, apri un aiuto alla volta.');
    $('chiudiRiscontro').hidden = true;
  }
  $('chiudiRiscontro').onclick = () => { invito(); $('aiuto').focus(); };
  addEventListener('keydown', e => { if (att && daHash() && e.key === 'Escape' && !$('finestra').open && !$('chiudiRiscontro').hidden) invito(); });
  const TONO = { ok: 'bene', si: 'forse', no: 'male', manca: '' };
  function finestra(titolo, html, tipo = '') { $('finestra').className = tipo; $('finestraTitolo').textContent = titolo; $('finestraCorpo').innerHTML = html; $('finestra').showModal(); $('finestra').scrollTop = 0; }
  $('chiudi').onclick = () => $('finestra').close();
  $('finestra').onclick = e => { if (e.target === $('finestra')) $('finestra').close(); };

  /* ---------- testo della traccia ---------- */
  // Il testo del Ministero è CC BY 3.0: vanno sempre citati fonte, indirizzo e licenza.
  const fonte = () => `<footer class="fonte">Testo: ${esc(T.fonte)} <a href="${esc(INDICE_TRACCE.find(t => t.id === T.id).pdf)}" target="_blank" rel="noopener">Originale</a>, licenza <a href="https://creativecommons.org/licenses/by/3.0/it/" target="_blank" rel="noopener">CC BY 3.0</a>. Evidenziazioni, aiuti e soluzioni sono di DomeCose, non del Ministero.</footer>`;
  function disegnaTesto() {
    $('testo').innerHTML = L.paragrafi.map((p, i) => `<p><span class="num${p.n ? ' punto' : ''}">${esc(p.n || (i + 1))}</span>` +
      p.parole.map((w, j) => `${j && !w.attaccata ? `<span class="sp" data-dopo="${w.k}"> </span>` : ''}<span class="p" data-k="${w.k}">${esc(w.w)}</span>`).join('') + '</p>').join('') + fonte();
    const prima = $('testo').querySelector('.p'); if (prima) prima.tabIndex = 0;
    colora();
  }
  function colora() {
    $('testo').querySelectorAll('.p').forEach(el => { const c = S.segni[el.dataset.k]; el.className = 'p' + (c ? ' c-' + c : '') + (luci.has(+el.dataset.k) ? ' luce' : ''); });
    $('testo').querySelectorAll('.sp').forEach(el => { const k = +el.dataset.dopo, c = S.segni[k]; el.className = 'sp' + (c && S.segni[k - 1] === c ? ' c-' + c : '') + (luci.has(k) && luci.has(k - 1) ? ' luce' : ''); });
  }
  // Il punto della traccia da rileggere, per la parola o l’ipotesi aperta.
  let luci = new Set();
  function illumina() {
    const id = att.luceDopo && !dati().segno?.[dati().q] ? '' : att.piano ? att.piano[dati().passo || 0][2] || att.dove : att.guidata && pezzi()[dati().q]?.dove, b = id && L.bersagli.find(x => x.id === id);
    luci = new Set(b ? b.posti.flatMap(o => o.parole) : []); colora();
    $('testo').querySelectorAll('p').forEach((p, i) => p.classList.toggle('qui', !!b && i === b.posti[0].p));
    if (b) scorri($('testo'), $('testo').querySelector(`[data-k="${b.posti[0].parole[0]}"]`), () => {});
  }
  function disegnaColori() {
    $('colori').innerHTML = [...Object.entries(SEZIONI).map(([k, s]) => [k, s[0]]), ['x', 'Togli']].map(([k, n]) =>
      `<button type="button" data-c="${k}" aria-pressed="${k === colore && !soloLettura()}"${soloLettura() ? ' disabled' : ''}${k === 'x' ? '' : ` style="--c:var(--${k})"`}>${n}</button>`).join('');
  }
  $('colori').onclick = e => { const b = e.target.closest('button'); if (!b) return; colore = b.dataset.c; disegnaColori();
    // Scegliere un altro colore porta al suo passo; nell’ultimo si correggono tutti liberamente.
    const n = PASSI.findIndex(p => p[0] === colore); if (att.tipo === 'evidenzia' && n > 0 && passo() < PASSI.length - 1) vaiPasso(n); };
  // Un tocco colora una parola (o la libera, se ha già quel colore); trascinando si colora il tratto.
  let tratto = null;
  function segna(da, a, prima) {
    S.segni = { ...prima };
    const togli = colore === 'x' || (da === a && prima[da] === colore);
    for (let k = Math.min(da, a); k <= Math.max(da, a); k++) togli ? delete S.segni[k] : S.segni[k] = colore;
    colora();
  }
  function fineTratto() { if (!tratto) return; tratto = null; salva(); if (att.tipo === 'evidenzia') conta(); }
  $('testo').addEventListener('pointerdown', e => {
    const w = e.target.closest('.p'); if (!w || e.button) return;
    if (soloLettura()) { if (e.pointerType === 'mouse') richiamo(); return; }
    tratto = { da: +w.dataset.k, a: +w.dataset.k, prima: { ...S.segni }, tocco: e.pointerType !== 'mouse', x: e.clientX, y: e.clientY };
    if (!tratto.tocco) segna(tratto.da, tratto.da, tratto.prima);
  });
  addEventListener('pointermove', e => {
    if (!tratto) return;
    if (tratto.tocco && Math.hypot(e.clientX - tratto.x, e.clientY - tratto.y) < 8) return;
    const w = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.p');
    if (w && +w.dataset.k !== tratto.a) { tratto.a = +w.dataset.k; segna(tratto.da, tratto.a, tratto.prima); }
  });
  addEventListener('pointerup', () => { if (tratto?.tocco && tratto.a === tratto.da) segna(tratto.da, tratto.da, tratto.prima); fineTratto(); });
  addEventListener('pointercancel', () => { if (tratto) { S.segni = tratto.prima; colora(); tratto = null; } });
  $('testo').addEventListener('keydown', e => {
    const w = e.target.closest('.p'); if (!w) return;
    const k = +w.dataset.k, passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (passo) {
      const n = $('testo').querySelector(`[data-k="${k + passo}"]`);
      if (n) { w.tabIndex = -1; n.tabIndex = 0; n.focus(); if (e.shiftKey && colore !== 'x' && !soloLettura()) { S.segni[k] = S.segni[k + passo] = colore; colora(); salva(); if (att.tipo === 'evidenzia') conta(); } }
      e.preventDefault();
    } else if (e.key === 'Enter' || e.key === ' ') { if (soloLettura()) { e.preventDefault(); return richiamo(); } segna(k, k, { ...S.segni }); salva(); if (att.tipo === 'evidenzia') conta(); e.preventDefault(); }
  });

  /* ---------- navigazione ---------- */
  function vai(f, j, fuoco) {
    S.fase = f; S.qui = j; att = adattata(T.fasi[f].attivita[j]); zoom = null;
    if (att.tipo === 'er' && dati().q >= att.associazioni.length) { dati().q = 0; dati().scrivi = false; }
    salva();
    $('area').classList.toggle('vedi-traccia', att.tipo === 'evidenzia');
    $('apriAppunti').hidden = att.tipo === 'evidenzia'; if (att.tipo === 'evidenzia') lato(false);
    if (att.tipo === 'evidenzia' && PASSI[passo()][0]) colore = PASSI[passo()][0];
    $('area').classList.toggle('sola-lettura', soloLettura()); disegnaColori(); etichettaTraccia(); menu(); disegna();
    invito(); illumina(); ultima = null; giro = null; if (att.tipo === 'rete') spiegaRete(); if (VALUTA[att.tipo]) spiegaRiga(); if (att.tipo === 'er') { inquadra(); spiegaEr(); }
    if (fuoco) $('lavoro').querySelector('button,textarea')?.focus({ preventScroll: true });
  }
  function menu() {
    $('fasi').innerHTML = T.fasi.map((f, i) => `<button type="button" data-f="${i}"${i === S.fase ? ' aria-current="step"' : ''}>${esc(f.nome)}</button>`).join('');
    $('attivita').innerHTML = T.fasi[S.fase].attivita.map((a, i) => `<button type="button" data-j="${i}" class="${S.fatte[a.id] ? 'fatta' : ''}"${i === S.qui ? ' aria-current="true"' : ''}>${esc(a.nome)}${S.fatte[a.id] ? '<span hidden> (fatta)</span>' : ''}</button>`).join('');
    const cor = $('attivita').querySelector('[aria-current]'), box = $('attivita');
    if (cor) box.scrollLeft = cor.offsetLeft - box.offsetLeft - 40;
    pulsanti();
  }
  function pulsanti() {
    const d = dati(), n = (att.aiuti || []).length, e = elenco(), i = e.findIndex(x => x.a === att);
    $('aiuto').textContent = `Aiuto ${Math.min(d.aiuti, n)}/${n}`;
    $('aiuto').disabled = !n || soloLettura(); $('verifica').disabled = soloLettura();
    const ha = haSoluzione();
    $('soluzione').disabled = !ha || soloLettura();
    $('soluzione').classList.toggle('chiusa', ha && !d.tentativi); // resta da toccare: spiega come si apre
    $('soluzione').title = !ha ? 'Qui non c’è una soluzione unica' : '';
    $('indietro').disabled = i === 0 && !tappa(-1); 
    // Quando «Avanti» cambia sezione lo dice: prende il nome della prossima e un altro aspetto.
    const dopo = e[i + 1], esce = !tappa(1) && (!dopo || dopo.f !== S.fase), meta = dopo ? T.fasi[dopo.f].nome : 'Riepilogo'; // in fondo al percorso c’è il riepilogo
    $('avanti').classList.toggle('esce', !!esce);
    $('avanti').querySelector('i').textContent = esce ? meta : 'Avanti';
    $('avanti').setAttribute('aria-label', esce ? (dopo ? 'Vai alla sezione ' : 'Apri il ') + meta : 'Avanti');
  }
  const haSoluzione = () => att.tipo in SOLUZIONI;
  $('fasi').onclick = e => { const b = e.target.closest('button'); if (b) vai(+b.dataset.f, 0); };
  $('attivita').onclick = e => { const b = e.target.closest('button'); if (b) vai(S.fase, +b.dataset.j); };
  const sposta = d => { if (d > 0 && att.tipo === 'er' && !dati().scrivi && collegate(dati(), att.associazioni[dati().q]).length && !giusta(dati(), att.associazioni[dati().q])) return diCollegamento(true); const t = tappa(d); if (t) return att.guidata ? vaiTappa(t) : att.piano ? vaiPiano(t.passo) : vaiPasso(t.passo); const e = elenco(), n = e[e.findIndex(x => x.a === att) + d]; if (n) vai(n.f, n.j); else if (d > 0) $('riepilogoBtn').click(); };
  $('indietro').onclick = () => sposta(-1); $('avanti').onclick = () => sposta(1);
  $('mostraTraccia').onclick = () => { $('area').classList.toggle('vedi-traccia'); etichettaTraccia(); if (luci.size) { lato(false); illumina(); } };
  $('apriAppunti').onclick = () => lato($('lato').hidden);
  $('lato').onclick = e => { const b = e.target.closest('[data-nota]'); if (b) ritrova(b); };

  /* ---------- attività ---------- */
  const testa = () => `<p class="consegna">${att.consegna}</p>`;
  const premuto = b => `aria-pressed="${!!b}"`;
  // I numeri in alto dicono a che punto sei: segnati quelli già fatti, colorati dopo la verifica.
  const numeri = (nomi, segni) => { const d = dati(); return `<div class="numeri" role="group" aria-label="${esc(att.unita || 'Domande')}">${nomi.map((t, i) => {
    const s = att.guidata && d.segno?.[i], fatta = att.pagine ? fattaPr(d, i) : att.guidata && (att.sento ? d.sento?.[i] : d.scelte[i]) != null && (!att.ipotesi || scritta(d.testi[i])) || !!att.libera && i === att.domande.length && scritta(d.testi.altra);
    return `<button type="button" data-q="${i}" class="${s || ''}${fatta ? ' piena' : ''}" aria-label="${esc(t)}${s ? ', ' + { bene: 'giusta', forse: 'accettabile', male: 'da rivedere' }[s] : fatta ? ', fatta' : ''}"${i === d.q ? ' aria-current="true"' : ''}>${segni ? segni[i] : i + 1}</button>`;
  }).join('')}</div>`; };
  const fattaPr = (d, q) => q === 0 ? att.pagine.every((_, i) => d.mappa?.[i]) : q === 1 ? (d.ordine || []).length === att.passaggi.length : d.scelte[q] != null;
  const rispostePr = (d, q, v) => { d.seme = d.seme || 1 + Math.floor(Math.random() * 1e6); return mescola(v.length, d.seme + q * 7919); };
  const effetto = (t, tono) => `<p class="effetto ${tono || ''}" role="status">${esc(t)}</p>`; // lo spazio c’è sempre, anche vuoto
  // Un testo vero ha almeno cinque parole diverse. Il contenuto lo giudica lo studente, con il confronto.
  const scritta = t => new Set(String(t || '').toLowerCase().match(/[a-zà-ÿ]{2,}/g) || []).size >= 5;
  const DOMANDE_IPOTESI = ['Dice che cosa ho deciso', 'Riprende il testo', 'Spiega il perché'];
  const confronto = (o, si) => `<blockquote>${esc(o.esempio)}</blockquote><p>Ora rileggi la tua. Che cosa c’è già?</p><div class="gruppo">${DOMANDE_IPOTESI.map((t, i) => `<button type="button" data-c-e="${i}" ${premuto(si[i])}>${t}</button>`).join('')}</div>`;
  // Le risposte cambiano ordine da uno studente all’altro, ma restano ferme mentre lavora.
  function mescola(n, seme) {
    const v = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { seme = (seme * 1103515245 + 12345) % 2147483648; const j = Math.floor(seme / 65536) % (i + 1); [v[i], v[j]] = [v[j], v[i]]; }
    return v;
  }
  const VISTE = {
    evidenzia() {
      visti = null;
      $('lavoro').innerHTML = testa() + '<div class="appunti" id="appunti"></div>';
      conta();
    },
    abbina() {
      const d = dati();
      if (att.guidata) {
        const v = att.voci[d.q], e = d.segno?.[d.q] && C.valutaVoce(v, d.scelte[d.q]);
        const corpo = `<p class="domanda" id="parola">${esc(v.t)}</p><div class="ruoli" role="group" aria-labelledby="parola">${(v.opzioni || att.opzioni).map((o, k) =>
          `<button type="button" class="opzione" data-i="${d.q}" data-o="${k}" ${premuto(d.scelte[d.q] === o)}>${esc(o)}</button>`).join('')}</div>${effetto(e && (e.esito === 'ok' ? v.bene : e.m), e && TONO[e.esito])}`;
        $('lavoro').innerHTML = testa() + numeri(att.voci.map(x => x.t)) + `<div class="scorri${att.schema ? ' con-schema' : ''}">${att.schema ? `<div>${corpo}</div>${schemaVivo(d)}` : corpo}</div>`;
        return;
      }
      $('lavoro').innerHTML = testa() + `<div class="scorri${att.schema ? ' con-schema' : ''}"><ul class="lista">${att.voci.map((v, i) => `<li><h3 id="voce${i}">${esc(v.t)}</h3><div class="gruppo" role="group" aria-labelledby="voce${i}">${(v.opzioni || att.opzioni).map((o, k) =>
        `<button type="button" data-i="${i}" data-o="${k}" class="${(d.segno || {})[i] || ''}" ${premuto(d.scelte[i] === o)}>${esc(o)}</button>`).join('')}</div></li>`).join('')}</ul>${att.schema ? schemaVivo(d) : ''}</div>`;
    },
    scelte() {
      const d = dati(), n = [att.domande.map((_, i) => (att.unita || 'Domanda') + ' ' + (i + 1)).concat(att.libera ? ['Un’altra ipotesi tua'] : []), att.domande.map((_, i) => i + 1).concat('+')];
      if (libera(d)) {
        $('lavoro').innerHTML = testa() + numeri(...n) + `<div class="scorri"><label for="ipotesi">Un’altra ipotesi mia</label><textarea id="ipotesi" rows="4" maxlength="600" placeholder="Si suppone che…">${esc(d.testi.altra)}</textarea><p>Il sito non la controlla e gli schemi non cambiano. La ritrovi nel Riepilogo: falla leggere al tuo docente.</p></div>`;
        return;
      }
      const q = att.domande[d.q] || att.domande[0], o = q.opzioni[d.scelte[d.q]];
      d.seme = d.seme || 1 + Math.floor(Math.random() * 1e6);
      const opzioni = mescola(q.opzioni.length, d.seme + d.q * 7919).map(k => `<button type="button" class="opzione" data-s="${k}" ${premuto(d.scelte[d.q] === k)}>${esc(q.opzioni[k].t)}</button>`).join('');
      const corpo = d.scrivi ? `<p class="scelto">${esc(q.t)} <b>${esc(o.t)}.</b></p><label for="ipotesi">La tua ipotesi, come la scriveresti nell’elaborato</label><textarea id="ipotesi" rows="4" maxlength="600">${esc(d.testi[d.q])}</textarea>
        <button type="button" id="confronta"${scritta(d.testi[d.q]) ? '' : ' disabled'}>Confronta con un esempio</button><div id="confronto">${d.confronto?.[d.q] ? confronto(o, d.confronto[d.q]) : ''}</div>`
        : `<p class="domanda">${esc(q.t)}</p>${opzioni}${att.guidata ? effetto(o?.e, o && TONO[o.esito]) : ''}`;
      $('lavoro').innerHTML = testa() + numeri(...n) + `<div class="scorri">${corpo}</div>`;
    },
    progetto() {
      const d = dati(), n = numeri(['Pagine', 'Passaggi', ...att.domande.map((_, i) => 'Domanda ' + (i + 1))], ['Pagine', 'Passaggi', ...att.domande.map((_, i) => i + 1)]);
      if (d.q === 0) {
        const p = d.pag || 0, v = att.pagine[p], m = d.mappa || {}, segno = i => d.segno?.['p' + i] || '';
        $('lavoro').innerHTML = testa() + n + `<div class="mappa">${att.destinatari.map(x => `<section aria-label="${esc(x)}"><h3>${esc(x)}</h3>${att.pagine.map((y, i) => m[i] === x ? `<button type="button" data-pag="${i}" class="${segno(i)}${appena === 'p' + i ? ' appena' : ''}" ${premuto(i === p)}>${esc(y.t)}</button>` : '').join('')}</section>`).join('')}</div>
          <div class="associazioni" role="group" aria-label="Pagina da sistemare">${att.pagine.map((y, i) => `<button type="button" data-pag="${i}" class="${segno(i)}${m[i] ? ' piena' : ''}" ${premuto(i === p)}>${esc(y.t)}</button>`).join('')}</div>
          <div class="rami chi"><p><b>${esc(v.t)}.</b> ${esc(v.d)}</p><div class="gruppo tre" role="group" aria-label="Chi usa questa pagina">${att.destinatari.map((x, k) => `<button type="button" data-dest="${k}" class="${segno(p)}" ${premuto(m[p] === x)}>${esc(x)}</button>`).join('')}</div></div>`;
      } else if (d.q === 1) {
        const o = d.ordine || [];
        $('lavoro').innerHTML = testa() + n + `<div class="scorri"><p class="domanda">${esc(att.titoloPassaggi)}</p>${rispostePr(d, 1, att.passaggi).map(k => { const x = o.indexOf(k); return `<button type="button" class="opzione passaggio${d.segno?.['o' + k] ? ' ' + d.segno['o' + k] : ''}" data-pas="${k}" ${premuto(x >= 0)}><i>${x >= 0 ? x + 1 : ''}</i>${esc(att.passaggi[k].t)}</button>`; }).join('')}</div>`;
      } else {
        const q = att.domande[d.q - 2], o = q.opzioni[d.scelte[d.q]];
        $('lavoro').innerHTML = testa() + n + `<div class="scorri"><p class="domanda">${esc(q.t)}</p>${rispostePr(d, d.q, q.opzioni).map(k => `<button type="button" class="opzione" data-s="${k}" ${premuto(d.scelte[d.q] === k)}>${esc(q.opzioni[k].t)}</button>`).join('')}${effetto(o?.e, o && TONO[o.esito])}</div>`;
      }
    },
    er() {
      const d = dati(), a = att.associazioni[d.q] || att.associazioni[0];
      $('lavoro').innerHTML = testa() + `<div class="disegno"><button type="button" id="ripristina" class="icona ripristina" aria-label="Vedi tutto lo schema" title="Vedi tutto lo schema"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg></button>${svgEr(d.scelte, a.id)}</div><div class="associazioni" role="group" aria-label="Associazione da completare">${att.associazioni.map(s => `<button type="button" data-ass="${s.id}" class="${segnoEr(d, s)}${giusta(d, s) && s.rami.every((_, i) => d.scelte[s.id + '.' + i]) ? ' piena' : ''}" ${premuto(s === a)}>${s.id}</button>`).join('')}</div><div class="rami${d.scrivi ? '' : att.entita.length > 6 ? ' entita fitta' : ' entita'}">${!d.scrivi ? att.entita.map(e => `<button type="button" data-ent="${e.id}" ${premuto(collegate(d, a).includes(e.id))}>${e.id}</button>`).join('') : a.rami.map((r, i) =>
        `<div class="ramo"><b id="ramo${i}">${esc(r.e)}</b><div class="gruppo" role="group" aria-labelledby="ramo${i}">${att.valori.map(v => `<button type="button" data-ramo="${a.id}.${i}" data-v="${v}" class="${(d.segno || {})[a.id + '.' + i] || ''}" ${premuto(d.scelte[a.id + '.' + i] === v)}>${v}</button>`).join('')}</div></div>`).join('')}</div>`;
    },
    apparati() {
      const d = dati(); if (att.inizio && !d.iniziata) { att.inizio.forEach(id => { d.scelte[id] = 1; }); d.iniziata = true; } d.seme = d.seme || 1 + Math.floor(Math.random() * 1e6);
      $('lavoro').innerHTML = testa() + `<div class="disegno rete"><button type="button" id="ripristina" class="icona ripristina" aria-label="Vedi tutto il disegno" title="Vedi tutto il disegno"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg></button>${svgRete()}</div><div class="tavolozza" role="group" aria-label="Apparati da scegliere">${mescola(att.scelte.length, d.seme).map(k => att.scelte[k]).map(a => `<button type="button" data-app="${a.id}" class="${d.segno?.[a.id] || ''}${a.id === d.attivo ? ' attivo' : ''}" ${premuto(d.scelte[a.id])}>${esc(a.t || a.id)}</button>`).join('')}${[[-1, '−', 'Uno in meno'], [1, '+', 'Uno in più']].map(([v, t, n]) => { const a = att.scelte.find(x => x.id === d.attivo); return `<button type="button" class="quanti" data-quanti="${v}" aria-label="${n}${a ? ': ' + esc(a.t || a.id) : ''}"${!a || (v < 0 ? !d.scelte[a.id] : quantiApp(a.id) >= (a.max || 1)) ? ' disabled' : ''}>${t}</button>`; }).join('')}</div>`;
    },
    rete() {
      const d = dati(), v = att.apparati[d.q], scelta = v && (d.scrivi ? d.canale?.[v.id] : d.dove?.[v.id]), chip = (t, dato, su, k = '') => `<button type="button" ${dato} class="${k}" ${premuto(su)}>${esc(t.startsWith('Cambia: ') ? 'Cambia: ' + eti(t.slice(8)) : eti(t))}</button>`;
      const righe = !v ? att.prove.map((p, i) => chip(p.t, `data-prova="${i}"`, giro?.i === i)) : d.scrivi ? [chip('Cambia: ' + (d.dove?.[v.id] || '…'), 'data-cambia="1" aria-label="Cambia a chi si collega"', false), ...att.canali.map(c => chip(c, `data-canale="${c}"`, scelta === c))] : att.destinazioni.filter(x => x !== v.id).map(x => chip(x, `data-dove="${x}"`, scelta === x));
      if (!att.apparati.length) righe.splice(0, righe.length, chip('Scegli gli apparati', 'data-vai-apparati', false));
      $('lavoro').innerHTML = testa() + `<div class="disegno rete"><button type="button" id="ripristina" class="icona ripristina" aria-label="Vedi tutta la rete" title="Vedi tutta la rete"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg></button>${svgRete()}</div>
        <div class="associazioni" role="group" aria-label="Apparato da collegare">${att.apparati.map((a, i) => chip(a.id, `data-nodo="${a.id}"`, i === d.q, (d.segno?.[a.id] || '') + (d.dove?.[a.id] && d.canale?.[a.id] ? ' piena' : ''))).join('')}${!att.apparati.length ? '' : chip('Prova', `data-q="${att.apparati.length}"`, !v)}</div>
        <div class="rami entita" role="group" aria-label="${v ? esc(eti(v.id)) + (d.scrivi ? ', canale' : ', a chi si collega') : 'Situazioni di prova'}">${righe.join('')}</div>`;
      // La riga scorre in orizzontale: l’apparato scelto resta sempre in vista.
      const fila = $('lavoro').querySelector('.associazioni'), su = fila.querySelector('[data-nodo][aria-pressed=true]');
      if (su) fila.scrollLeft = su.offsetLeft - fila.offsetLeft - fila.clientWidth / 2 + su.offsetWidth / 2;
    },
    reti() { tabellaReti(['Dispositivi'], g => `<td>${esc(elencoChi(g)) || '…'}</td>`, v => `<div class="rete-ip"><label>Nome<input type="text" data-ip="nome" value="${esc(v.dati.nome || '')}" placeholder="${v.n}" maxlength="24" autocomplete="off"></label><div class="chi-ip" role="group" aria-label="Dispositivi: ${esc(v.t)}">${tipiIp().map(id => `<button type="button" data-chi="${id}" ${premuto(v.chi.includes(id))}>${esc(nomeApp(id))}</button>`).join('')}</div></div>`, true); },
    indirizzi() {
      const campo = (v, k, t, n) => `<label>${t}<input type="text" data-ip="${k}" value="${esc(v.dati[k] || '')}" maxlength="${n}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"${k === 'vlan' ? ' inputmode="numeric"' : ''}></label>`;
      tabellaReti(['VLAN', 'Indirizzi', 'Gateway'], g => ['vlan', 'rete', 'gw'].map(k => `<td data-cella="${k}">${esc(breveIp(g.dati[k]))}</td>`).join(''), v => `<div class="due">${campo(v, 'vlan', 'VLAN', 4)}${campo(v, 'rete', 'Rete e prefisso', 34)}${campo(v, 'gw', 'Gateway', 15)}</div><div class="tre" role="group" aria-label="Come si assegnano gli indirizzi">${att.modi.map((m, i) => `<button type="button" data-modo="${i}" ${premuto(v.dati.modo === m)}>${m}</button>`).join('')}</div>`);
    },
    tabella() { // una riga per ogni cosa da decidere, una scelta per colonna
      const d = dati(), v = att.voci[d.q], c = att.colonne[+!!d.scrivi], x = d.celle?.[v.id] || {};
      $('lavoro').innerHTML = testa() + `<div class="scorri piano righe"><table><thead><tr>${[att.unita, ...att.colonne.map(k => k.t)].map(t => `<th scope="col">${esc(t)}</th>`).join('')}</tr></thead><tbody>${att.voci.map((r, i) => `<tr data-q="${i}" class="${i === d.q ? 'scelta ' : ''}${d.segno?.[i] || ''}"><th scope="row"><button type="button" data-q="${i}" ${premuto(i === d.q)}>${esc(r.t)}</button></th>${att.colonne.map((k, n) => `<td><button type="button" data-q="${i}" data-col="${n}" class="${i === d.q && n === +!!d.scrivi ? 'qui' : ''}" aria-label="${esc(r.t)}, ${esc(k.t)}">${esc(d.celle?.[r.id]?.[k.k] || '…')}</button></td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <div class="campi celle${c.opzioni.length < 10 && c.opzioni.some(o => o.split(' ').some(w => w.length > 11)) ? ' lunghe' : ''}" role="group" aria-label="${esc(v.t)}: ${esc(c.t)}">${c.opzioni.map((o, i) => `<button type="button" data-cel="${i}" ${premuto(x[c.k] === o)}>${esc(o)}</button>`).join('')}</div>`;
      inVista();
    },
    calcolo() { // stime e conti: i risultati li scrive lo studente
      const d = dati(), v = att.voci[d.q];
      if (senzaApparati()) { $('lavoro').innerHTML = testa() + '<div class="scorri"><button type="button" data-vai-apparati>Scegli gli apparati</button></div>'; return; }
      const campo = (k, t, invito, tipo) => `<label class="${tipo}"><small>${tipo === 'conto' ? 'Calcola' : 'Stima'}</small>${esc(t)}<input type="text" inputmode="decimal" data-num="${k}" value="${esc(d.num?.[v.id]?.[k] || '')}" maxlength="12" autocomplete="off" placeholder="${esc(invito)}"></label>`;
      $('lavoro').innerHTML = testa() + `<div class="scorri piano righe conti"><table><thead><tr>${att.titoli.map(t => `<th scope="col">${esc(t)}</th>`).join('')}</tr></thead><tbody>${att.voci.map((r, i) => `<tr data-q="${i}" class="${i === d.q ? 'scelta ' : ''}${d.segno?.[i] || ''}"><th scope="row"><button type="button" data-q="${i}" ${premuto(i === d.q)}>${esc(r.t)}</button></th><td>${esc(r.base(conto()))}</td><td data-ris>${esc(d.num?.[r.id]?.ris?.trim() || '…')} ${esc(r.ris.u)}</td></tr>`).join('')}</tbody></table></div>
        <div class="campi stime">${v.domanda ? `<p>${esc(v.domanda(conto()))}</p>` : ''}<div class="numeri-c">${v.campi.map(c => campo(c.k, c.t, c.invito || 'decidi tu', 'stima')).join('')}${campo('ris', `${v.ris.t} (${v.ris.u})`, 'il tuo conto', 'conto')}</div></div>`;
      inVista();
    },
    percorsi() { // passaggi da scegliere e mettere in ordine, un caso alla volta
      const d = dati(), v = att.voci[d.q], o = d.ordini?.[v.id] || [];
      $('lavoro').innerHTML = testa() + numeri(att.voci.map(x => x.t)) + `<div class="scorri"><p class="domanda">${esc(v.domanda)}</p>${rispostePr(d, d.q, v.passi).map(k => { const x = o.indexOf(k); return `<button type="button" class="opzione passaggio${d.segno?.[v.id + '.' + k] ? ' ' + d.segno[v.id + '.' + k] : ''}" data-pp="${k}" ${premuto(x >= 0)}><i>${x >= 0 ? x + 1 : ''}</i>${esc(v.passi[k].t)}</button>`; }).join('')}</div>`;
    },
    sql() {
      const d = dati();
      $('lavoro').innerHTML = testa() + `<div class="sql"><textarea id="editor" aria-label="Editor SQL" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" placeholder="${att.modo === 'ddl' ? 'CREATE TABLE …' : 'SELECT …'}">${esc(d.testo)}</textarea>
        <div class="schede" id="schede">${att.modo === 'query' ? '<button type="button" id="esegui">Esegui</button>' : '<span>Già pronte</span>'}${att.tabelle.map(t => `<button type="button" data-t="${t}" aria-pressed="false">${t}</button>`).join('')}${att.modo === 'ddl' ? '<span>Da creare</span>' + schedeMie() : ''}</div>
        <div class="dati" id="dati" tabindex="0" aria-label="Dati"><p class="vuoto">${att.modo === 'query' ? 'Qui le tabelle sono già pronte. Aprine una per guardare i dati, poi scrivi la query e premi Esegui (Ctrl+Invio).' : `Le prime ${att.tabelle.length} tabelle esistono già: aprile per vedere le colonne a cui collegare le tue. Quelle tratteggiate le crei tu: si accendono dopo Verifica, che ci inserisce righe giuste e sbagliate.`}</p>${databaseComune()}</div></div>`;
    },
    php() {
      const d = dati();
      $('lavoro').innerHTML = testa() + `<div class="sql"><textarea id="editor" aria-label="Editor PHP" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" placeholder="&lt;?php …">${esc(d.testo)}</textarea>
        <div class="schede" id="schede" role="group" aria-label="Richiesta di prova"><button type="button" id="esegui">Esegui</button>${att.casi.map((c, i) => `<button type="button" data-caso="${i}" ${premuto(i === (d.q || 0))}>${esc(c.t)}</button>`).join('')}<button type="button" id="nomi">Tabelle</button></div>
        <div class="dati risposta" id="dati" tabindex="0" aria-label="Risposta della pagina"><p class="vuoto">Scrivi la pagina, scegli chi la apre e premi Esegui (Ctrl+Invio). Qui vedi quello che arriva al browser.</p>${databaseComune()}${nomiTabelle()}</div></div>`;
    },
    quesiti() {
      const d = dati(), v = att.voci[d.q], sento = d.sento || {}, tab = v?.tabella;
      const corpo = v ? `<p class="quesito-testo"><b>${v.n}.</b> ${esc(v.testo)}</p>${tab ? `<div class="scorrix tab-quesito" tabindex="0" aria-label="Tabella del quesito">${griglia({ cols: tab[0], righe: tab.slice(1) })}</div>` : ''}<div class="gruppo tre" role="group" aria-label="Come ti senti su questo quesito">${att.sento.map((t, k) => `<button type="button" data-se="${k}" ${premuto(sento[d.q] === k)}>${esc(t)}</button>`).join('')}</div>${effetto(sento[d.q] == null ? '' : v.c, sento[d.q] == null ? '' : 'nota-c')}`
        : `${att.voci.map((x, i) => `<button type="button" class="quesito" data-qz="${i}" ${premuto(d.scelte[i])}><b>${x.n}.</b> ${esc(x.t)}<i>${sento[i] == null ? 'Non ancora letto' : esc(att.sento[sento[i]])}</i></button>`).join('')}<label for="perche">Perché proprio questi?</label><textarea id="perche" rows="3" maxlength="400">${esc(d.testo)}</textarea>`;
      $('lavoro').innerHTML = testa() + numeri([...att.voci.map(x => 'Quesito ' + x.n), 'La tua scelta'], [...att.voci.map(x => x.n), 'Scegli']) + `<div class="scorri">${corpo}</div>`;
    },
    tempo() {
      const d = dati(); if (!d.minuti) d.minuti = att.voci.map(() => 0);
      const tot = d.minuti.reduce((a, b) => a + b, 0), resta = T.minuti - tot;
      // Il conto dei minuti resta sempre in vista, sopra l’elenco.
      $('lavoro').innerHTML = testa() + `<p class="totale" role="status">${resta === 0 ? 'Hai distribuito tutte le 6 ore.' : resta > 0 ? `Restano ${resta} minuti da distribuire.` : `Hai superato il tempo di ${-resta} minuti.`}</p><div class="scorri">${att.voci.map((v, i) => `<div class="minuti${d.segno?.[i] ? ' corto' : ''}"><span>${esc(v.t)}</span><button type="button" data-min="${i}" data-d="-5" aria-label="Togli 5 minuti a ${esc(v.t)}">−</button><output>${d.minuti[i]}</output><button type="button" data-min="${i}" data-d="5" aria-label="Aggiungi 5 minuti a ${esc(v.t)}">+</button></div>`).join('')}</div>`;
    },
    valuta() {
      const d = dati(), v = att.voci[d.q] || att.voci[0], k = d.scelte[d.q];
      $('lavoro').innerHTML = testa() + numeri(att.voci.map(x => x.t)) + `<div class="scorri"><p class="domanda" id="ind">${esc(v.t)} <span class="punti">fino a ${v.p} punti</span></p><p class="quesito-testo">${esc(v.d)}</p><div class="gruppo tre" role="group" aria-labelledby="ind">${att.livelli.map((l, x) => `<button type="button" data-ind="${d.q}" data-l="${x}" ${premuto(k === x)}>${l}</button>`).join('')}</div>${effetto(k == null ? '' : k === 2 ? 'Mettiti alla prova. ' + v.prova : v.c, k == null ? '' : k === 2 ? 'bene' : 'forse')}</div>`;
    }
  };
  // Le tabelle che risultano dalle scelte fatte finora.
  function tabelleDa(scelte) {
    const t = att.schema.map(r => Array.isArray(r) ? [r[0], [r[1]]] : [r.n, [r.c]]);
    att.voci.forEach((v, i) => ((v.metti || {})[scelte[i]] || []).forEach(([n, c]) => {
      let x = t.find(y => y[0] === n); if (!x) t.push(x = [n, []]); x[1].push(c);
    }));
    return `<ul class="schema">${t.map(([n, c]) => `<li>${n} (${c.join(', ')})</li>`).join('')}</ul>`;
  }
  function schemaVivo(d) {
    return `<div class="anteprima" aria-live="polite"><h3>Le tue tabelle</h3>${tabelleDa(d.scelte)}<p>In grassetto le chiavi primarie, in corsivo le chiavi esterne. Si aggiornano a ogni scelta.</p></div>`;
  }
  // Ridisegna senza perdere scorrimento e fuoco.
  function disegna(mantieni) {
    const s = $('lavoro').querySelector('.scorri'), y = s && mantieni ? s.scrollTop : 0;
    const dis = $('lavoro').querySelector('.disegno'), dx = dis && mantieni ? [dis.scrollLeft, dis.scrollTop] : [0, 0];
    const f = mantieni && document.activeElement?.closest?.('#lavoro button'), sel = f && [...f.attributes].filter(a => a.name.startsWith('data-')).map(a => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
    misuraEr.disconnect();
    VISTE[att.tipo]();
    if (att.tipo === 'er' && svgVivo()) misuraEr.observe(svgVivo());
    const n = $('lavoro').querySelector('.scorri'); if (n) n.scrollTop = y;
    const nd = $('lavoro').querySelector('.disegno'); if (nd) { nd.scrollLeft = dx[0]; nd.scrollTop = dx[1]; }
    const sch = $('lavoro').querySelector('.associazioni [aria-pressed=true]'); if (sch) sch.parentNode.scrollLeft = sch.offsetLeft - sch.parentNode.offsetLeft - 40;
    if (sel) $('lavoro').querySelector(sel)?.focus({ preventScroll: true });
  }
  /* ---------- appunti: le parole evidenziate, raccolte per colore ---------- */
  let SEZIONI = { e: ['Entità', 'Ciò di cui devi conservare dati.'], a: ['Attributi', 'Le caratteristiche di un’entità.'], v: ['Vincoli', 'Quantità, limiti e regole.'], r: ['Richieste', 'Ciò che devi consegnare o calcolare.'] };
  let visti = null; // le note già mostrate: solo quelle nuove si fanno notare
  function note() {
    const n = { e: [], a: [], v: [], r: [] };
    L.paragrafi.forEach((p, i) => {
      let g = null;
      const chiudi = () => {
        if (!g) return;
        const t = g.t.replace(/^[\s(«“"]+|[\s,;:.)»”"…]+$/g, ''), c = t.toLowerCase(), dove = p.n ? 'punto ' + p.n.replace(/[.)]/g, '') : 'par. ' + (i + 1);
        const gia = n[g.c].find(x => x.chiave === c);
        if (gia) { gia.posti.push(g.k); if (!gia.dove.includes(dove)) gia.dove.push(dove); } else if (t) n[g.c].push({ t, chiave: c, dove: [dove], posti: [g.k] });
        g = null;
      };
      p.parole.forEach(w => {
        const c = S.segni[w.k];
        if (g && g.c !== c) chiudi();
        if (c) { if (g) { g.t += (w.attaccata ? '' : ' ') + w.w; g.k.push(w.k); } else g = { c, t: w.w, k: [w.k] }; }
      });
      chiudi();
    });
    return n;
  }
  function disegnaAppunti(box) {
    const n = note(), ora = new Set(), alto = [...box.querySelectorAll('ul')].map(u => u.scrollTop);
    box.innerHTML = Object.entries(SEZIONI).map(([c, [nome, che]]) => `<section aria-label="${nome}"><h3><span class="c-${c}">${nome}</span><i>${n[c].length || ''}</i></h3><p>${che}</p><ul>${n[c].map(x => {
      const id = c + x.chiave; ora.add(id);
      return `<li><button type="button" class="nota-t${visti && !visti.has(id) ? ' nuova' : ''}" data-nota="${x.posti.flat().join(' ')}" title="Ritrova nel testo"><span class="c-${c}">${esc(x.t)}</span><i>${esc(x.dove.join(', ').replace(/, par\. /g, ', '))}</i></button></li>`;
    }).join('')}</ul></section>`).join('');
    box.querySelectorAll('ul').forEach((u, i) => { u.scrollTop = alto[i] || 0; });
    visti = ora; box.querySelector('.nuova')?.scrollIntoView({ block: 'nearest', behavior: fermo.matches ? 'auto' : 'smooth' });
  }
  function conta() { if ($('appunti')) disegnaAppunti($('appunti')); }
  // Nelle altre attività gli appunti prendono il posto del testo, e viceversa.
  function lato(appunti) {
    $('lato').hidden = !appunti; $('testo').hidden = appunti;
    $('apriAppunti').setAttribute('aria-pressed', String(appunti));
    if (appunti) { visti = null; disegnaAppunti($('lato')); }
  }
  const fermo = matchMedia('(prefers-reduced-motion: reduce)');
  // Porta la parola al centro del testo scorrendo: parte e arriva piano, e si ferma se chi legge scorre da sé.
  let corsa = 0;
  function scorri(box, el, fine) {
    cancelAnimationFrame(corsa);
    const b = box.getBoundingClientRect(), e = el.getBoundingClientRect(), da = box.scrollTop;
    const a = Math.max(0, Math.min(box.scrollHeight - box.clientHeight, da + e.top - b.top - (box.clientHeight - e.height) / 2)), via = a - da;
    if (Math.abs(via) < 2) return fine();
    if (fermo.matches) { box.scrollTop = a; return fine(); }
    const durata = Math.min(1100, 450 + Math.abs(via) * .5);
    let inizio = 0;
    const basta = () => { cancelAnimationFrame(corsa); pulisci(); };
    const pulisci = () => ['wheel', 'touchstart', 'pointerdown'].forEach(t => box.removeEventListener(t, basta));
    ['wheel', 'touchstart', 'pointerdown'].forEach(t => box.addEventListener(t, basta, { passive: true }));
    const passo = ora => {
      inizio = inizio || ora;
      const x = Math.min(1, (ora - inizio) / durata);
      box.scrollTop = da + via * (x < .5 ? 4 * x * x * x : 1 - Math.pow(2 - 2 * x, 3) / 2);
      if (x < 1) corsa = requestAnimationFrame(passo); else { pulisci(); fine(); }
    };
    corsa = requestAnimationFrame(passo);
  }
  function ritrova(b) {
    const k = b.dataset.nota.split(' ');
    lato(false);
    if (att.tipo === 'evidenzia') { $('area').classList.add('vedi-traccia'); etichettaTraccia(); }
    const w = k.map(x => $('testo').querySelector(`[data-k="${x}"]`));
    $('testo').querySelectorAll('.trovata').forEach(x => x.classList.remove('trovata'));
    scorri($('testo'), w[0], () => { void w[0].offsetWidth; w.forEach(x => x.classList.add('trovata')); });
  }
  // Sul telefono, mentre si evidenzia, lo stesso pulsante passa dal testo agli appunti.
  function etichettaTraccia() {
    const v = $('area').classList.contains('vedi-traccia'), ev = att.tipo === 'evidenzia';
    $('mostraTraccia').textContent = ev && v ? 'Appunti' : 'Traccia';
    if (ev) $('mostraTraccia').removeAttribute('aria-pressed'); else $('mostraTraccia').setAttribute('aria-pressed', String(v));
  }
  // Riquadro del disegno: tutto lo schema, oppure solo l’associazione scelta con le sue entità.
  function vista(a) {
    if (['rete', 'apparati'].includes(att.tipo)) return vistaRete();
    if (!a) return `15 18 735 ${att.altezza - 36}`;
    const xs = [a.x - a.w, a.x + a.w], ys = [a.y - 32, a.y + 32];
    a.rami.forEach(r => { const e = att.entita.find(x => x.id === r.e); if (e) { xs.push(e.x - 65, e.x + 65); ys.push(e.y - 24, e.y + 24); } xs.push(r.x); ys.push(r.y - 14); });
    const p = 24, x0 = Math.min(...xs) - p, y0 = Math.min(...ys) - p;
    return `${x0} ${y0} ${Math.max(...xs) + p - x0} ${Math.max(...ys) + p - y0}`;
  }
  function svgEr(scelte, attiva, soluzione) {
    // `soluzione` è true per lo schema intero, oppure l'associazione di cui mostrare solo quel pezzo.
    const d = dati(), una = soluzione && soluzione !== true && soluzione, ass = una ? [una] : att.associazioni.filter(a => soluzione || a.id === attiva || collegate(d, a).length);
    const ent = att.entita.filter(e => soluzione === true || ass.some(a => una ? a.rami.some(x => x.e === e.id) : collegate(d, a).includes(e.id))), va = a => soluzione || giusta(d, a);
    return `<svg viewBox="${!soluzione && zoom || vista(una)}" role="img" aria-label="Schema E-R">${ass.map(a => va(a) ? a.linee.map(l => `<path class="linea" d="${l}"/>`).join('')
        : collegate(d, a).map(id => { const e = att.entita.find(x => x.id === id); return `<path class="linea prova-linea" d="M${a.x} ${a.y}L${e.x} ${e.y}"/>`; }).join('')).join('')}
      ${ent.map(e => `<g${e.id === appena ? ' class="appena"' : ''}><rect class="forma" x="${e.x - 65}" y="${e.y - 24}" width="130" height="48" rx="4"/><text class="nome" x="${e.x}" y="${e.y + 5}" text-anchor="middle">${e.id}</text></g>`).join('')}
      ${ass.map(a => `<g class="rombo${a.id === attiva ? ' attiva' : ''}"${soluzione ? '' : ` data-ass="${a.id}" tabindex="0" role="button" aria-label="Associazione ${a.id}"`}><polygon class="forma" points="${a.x - a.w},${a.y} ${a.x},${a.y - 32} ${a.x + a.w},${a.y} ${a.x},${a.y + 32}"/><text x="${a.x}" y="${a.y + 4}" text-anchor="middle">${a.id}</text></g>${a.nota ? `<text x="${a.x + 10}" y="${a.y + 52}">${a.nota}</text>` : ''}` +
        (va(a) ? a.rami.map((r, i) => `<text class="card" x="${r.x}" y="${r.y}" text-anchor="${r.a || 'start'}">(${soluzione ? r.ok[0] : scelte[a.id + '.' + i] || '?'})</text>`).join('') : '')).join('')}</svg>`;
  }
  /* ---------- rete: ogni apparato ha un solo collegamento verso il centro, scelto dallo studente ---------- */
  const vistaRete = () => att.vista ? att.vista : att.tipo === 'apparati' ? '-6 6 927 463' : `-6 6 737 ${att.nodi.some(n => n.y > 400) ? 463 : 338}`, ICONE = {
    nuvola: 'M7 18h10a4 4 0 0 0 .6-7.9A6 6 0 0 0 6 9.2 4.4 4.4 0 0 0 7 18z', router: 'M4 13h16v6H4zM8 13V6M16 13V6M8 16h.01M12 16h4', switch: 'M3 8h18v8H3zM7 12h.01M11 12h.01M15 12h.01M18 12h.01',
    sirena: 'M6 18v-5a6 6 0 0 1 12 0v5M4 20h16M12 4V2M4.5 6 3 4.5M19.5 6 21 4.5', server: 'M5 4h14v7H5zM5 13h14v7H5zM8.5 7.5h.01M8.5 16.5h.01', antenna: 'M12 12v9M8 21h8M8.5 14.5a5 5 0 1 1 7 0M5.6 17a9 9 0 1 1 12.8 0',
    foto: 'M3 8h4l2-3h6l2 3h4v11H3zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', gateway: 'M4 14h16v6H4zM12 14V9M8.8 8a4.5 4.5 0 0 1 6.4 0M6.5 5.2a8 8 0 0 1 11 0M8 17h.01', tablet: 'M6 3h12v18H6zM11 18h2', computer: 'M3 5h18v11H3zM9 20h6M12 16v4', firewall: 'M12 3l8 3v5c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10V6zM9 12l2 2 4-4', disco: 'M5 6c0-1.7 3-3 7-3s7 1.3 7 3-3 3-7 3-7-1.3-7-3zM5 6v12c0 1.7 3 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3 3 7 3s7-1.3 7-3', sensore: 'M12 14V5a2 2 0 1 0-4 0v9a4 4 0 1 0 4 0zM16 7h3M16 11h3' };
  let giro = null; // l’ultima prova fatta: quali collegamenti percorre e dove si ferma
  const inFrase = c => ['Cavo', 'Fibra'].includes(c) ? c.toLowerCase() : c;
  const nodo = id => att.nodi.find(n => n.id === id);
  // Una linea che passerebbe sopra un altro apparato gli gira intorno.
  function curva(da, a) {
    const p = nodo(da), q = nodo(a), dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy), altri = att.nodi.filter(n => n !== p && n !== q), basso = +vistaRete().split(' ')[3];
    const via = v => [p.x + dx / 2 - dy / l * v, p.y + dy / 2 + dx / l * v], in_ = (c, t) => [(1 - t) ** 2 * p.x + 2 * t * (1 - t) * c[0] + t * t * q.x, (1 - t) ** 2 * p.y + 2 * t * (1 - t) * c[1] + t * t * q.y];
    const urti = v => { const c = via(v); let n = 0; for (let t = .04; t < 1; t += .04) { const [x, y] = in_(c, t); if (y < 12 || y > basso || x < 0 || x > 725) n++; altri.forEach(o => { if (Math.abs(x - o.x) < 70 && Math.abs(y - o.y) < 38) n++; }); } return n; };
    const v = [0, 70, -70, 125, -125, 180, -180, 240, -240].reduce((m, x) => urti(x) < urti(m) ? x : m), c = via(v);
    return { d: `M${p.x} ${p.y}Q${c[0]} ${c[1]} ${q.x} ${q.y}`, inv: `M${q.x} ${q.y}Q${c[0]} ${c[1]} ${p.x} ${p.y}`, x: in_(c, l > 240 ? .3 : .5)[0], y: in_(c, l > 240 ? .3 : .5)[1], piana: !dy && !v };
  }
  // Nello schema da completare ogni filo va al primo apparato presente; il canale è fisso, oppure la prima linea scelta.
  const filiPronti = () => att.fili.flatMap(([id, verso, c, solo]) => { if (solo && !dati().scelte[solo]) return []; const a = nodo(id) && verso.find(nodo), l = Array.isArray(c) ? c.find(x => dati().scelte[x]) : c; return a ? [{ id, a, c: Array.isArray(c) ? l && voce(l, att).canale || l : c }] : []; });
  function svgRete(solo) {
    const d = dati(), attivo = solo ? solo.id : att.apparati[d.q]?.id, fatti = solo ? [{ id: solo.id, a: consigliata(solo).split('|')[0], c: consigliata(solo).split('|')[1] }] : att.fili ? filiPronti() : att.apparati.filter(x => d.dove?.[x.id]).map(x => ({ id: x.id, a: d.dove[x.id], c: d.canale?.[x.id] }));
    const usati = new Set(['Internet', ...fatti.flatMap(f => [f.id, f.a])]), via = solo || att.tipo !== 'rete' ? null : giro;
    const linee = fatti.map(f => { const k = curva(f.id, f.a), larga = f.c ? f.c.length * 11 + 10 : 24, y = k.piana ? k.y - 13 : k.y;
      return [`<path class="linea ${f.c ? 'l-' + f.c.replace('-', '') : 'prova-linea'}${via?.passa.includes(f.id) ? ' viva' : ''}${via && f.a === 'Internet' && via.isolata ? ' spenta' : ''}" d="${k.d}"/>`, `<g class="canale"><rect x="${k.x - larga / 2}" y="${y - 12}" width="${larga}" height="23" rx="4"/><text x="${k.x}" y="${y + 6}" text-anchor="middle">${esc(f.c || '?')}</text></g>`]; });
    return `<svg viewBox="${!solo && zoom || vistaRete()}" role="img" aria-label="Schema della rete">${linee.map(l => l[0]).join('')}${via ? `<circle class="dato" id="dato" r="9" visibility="hidden"><animateMotion id="viaggio" dur="${.5 * Math.max(1, via.tratti.length)}s" begin="indefinite" fill="freeze" path="${via.tratti.length ? via.tratti.map(([a, b]) => d.dove[a] === b ? curva(a, b).d : curva(b, a).inv).join('') : 'M0 0'}"/></circle>` : ''}
      ${att.nodi.map(n => { const q = att.apparati.some(a => a.id === n.id), cl = `${n.id === attivo ? ' attiva' : ''}${usati.has(n.id) || att.tipo === 'apparati' ? '' : ' attesa'}${via?.stop === n.id ? via.bene ? ' arrivo' : ' fermo' : ''}${n.id === appena ? ' appena' : ''}`, quanti = solo || !gruppo(n.id) ? 0 : quantiApp(n.id);
        return `<g class="apparato${cl}"${!solo && q ? ` data-nodo="${n.id}" tabindex="0" role="button" aria-label="${esc(eti(n.id))}${quanti > 1 ? ', ' + quanti : ''}"` : ''}>${quanti > 1 ? `<rect class="forma" x="${n.x - 62}" y="${n.y - 42}" width="136" height="72" rx="8"/>` : ''}<rect class="forma" x="${n.x - 68}" y="${n.y - 36}" width="136" height="72" rx="8"/><g transform="translate(${n.x - 14} ${n.y - 32}) scale(1.17)"><path class="icona-rete" d="${ICONE[n.i]}"/></g><text${eti(n.id).length > 11 ? ' class="lungo"' : ''} x="${n.x}" y="${n.y + 25}" text-anchor="middle">${esc(eti(n.id))}</text>${quanti > 1 ? `<text class="molti" x="${n.x + 60}" y="${n.y - 12}" text-anchor="end">×${quanti}</text>` : ''}</g>`; }).join('')}${linee.map(l => l[1]).join('')}</svg>`;
  }
  // Gli apparati li sceglie lo studente: la rete contiene solo quelli. L’ultima colonna è per quelli che qui non servono.
  const POSTI = [[845, 50], [845, 175], [845, 300], [845, 425]];
  function legaApparati() {
    const tutte = T.fasi.flatMap(f => f.attivita);
    tutte.filter(a => a.quantita).forEach(a => { a.scelta = tutte.find(x => x.id === a.quantita); });
    tutte.filter(a => a.tipo === 'apparati' && a.fili && !a.nodi).forEach(p => { // schema da completare: gli apparati hanno già il loro posto
      p.apparati = []; Object.defineProperty(p, 'nodi', { get: () => [...p.fissi || [], ...p.scelte.filter(a => a.x != null && S.att[p.id]?.scelte?.[a.id])] });
    });
    tutte.filter(a => a.tipo === 'apparati' && a.rete && !a.nodi).forEach(p => {
      const r = tutte.find(a => a.id === p.rete), nodi = r.nodi, app = r.apparati, dest = r.destinazioni, presi = () => S.att[p.id]?.scelte || {};
      // Ogni apparato di rete ha il suo riquadro: «Switch», «Switch 2»… I dispositivi senza `posti` restano un gruppo.
      const altri = x => (p.scelte.find(a => a.id === x.id)?.posti || []).map(([px, py], i) => ({ ...x, id: `${x.id} ${i + 2}`, ...(x.x ? { x: px, y: py } : {}) })), tutti = l => l.flatMap(x => [x, ...altri(x)]);
      const c = id => id === 'Internet' || +(presi()[tipo(id)] || 0) >= +(id.match(/ (\d)$/)?.[1] || 1), nodi2 = tutti(nodi), app2 = tutti(app), dest2 = tutti(dest.map(id => ({ id }))).map(x => x.id);
      Object.defineProperty(r, 'nodi', { get: () => nodi2.filter(n => c(n.id)) });
      Object.defineProperty(r, 'apparati', { get: () => app2.filter(a => c(a.id)) });
      Object.defineProperty(r, 'destinazioni', { get: () => dest2.filter(c) });
      Object.defineProperty(p, 'nodi', { get: () => [...nodi2.filter(n => c(n.id)), ...p.scelte.filter(a => a.no && c(a.id)).map((a, i) => ({ id: a.id, i: a.i, x: POSTI[i][0], y: POSTI[i][1] }))] });
      p.apparati = []; r.tuttiApparati = app; r.scelta = p;
      // Gli indirizzi seguono la rete dello studente: chi esce con una SIM non è nella rete locale, e i sensori LoRa non hanno un indirizzo IP.
      const ind = tutte.find(a => a.tipo === 'indirizzi' && a.rete === r.id); if (!ind || ind.voci) return;
      // Le reti le crea lo studente in «Reti»: «Indirizzi IP» usa le stesse, senza gli apparati che ha tolto.
      [ind, ...tutte.filter(a => a.tipo === 'reti' && a.rete === r.id)].forEach(a => {
        a.scelta = p; a.casa = ind.id;
        Object.defineProperty(a, 'voci', { get: () => (S.att[ind.id]?.reti || []).map((x, i) => ({ id: x.id, t: x.nome?.trim() || 'Rete ' + (i + 1), n: 'Rete ' + (i + 1), dati: x, chi: x.chi.filter(id => quantiApp(id, p)), dove: a.dove })) });
      });
    });
  }
  // Quanti ne ha messi lo studente, e come si chiama ognuno: il primo diventa «Switch 1» quando ce n’è un altro.
  const tipo = id => id.replace(/ \d$/, ''), voce = (id, p) => p?.scelte?.find?.(a => a.id === id);
  const quantiApp = (id, p = att.scelta || att) => Math.min(voce(id, p)?.max || 1, +(S.att[p.id]?.scelte?.[id] || 0));
  const gruppo = id => { const a = voce(id, att.scelta || att); return a && !a.posti; };
  const eti = (id, p = att.scelta || att) => voce(id, p)?.posti && quantiApp(id, p) > 1 ? id + ' 1' : id;
  function mettiApparato(id, verso) {
    const d = dati(), a = att.scelte.find(x => x.id === id), prima = quantiApp(id), k = a.passo || 1, r = S.att[att.rete];
    const n = verso > 0 ? Math.min(a.max || 1, prima && prima < k ? k : prima ? prima + k : 1) : verso < 0 ? prima > k ? prima - k : prima > 1 ? 1 : 0 : prima;
    d.attivo = id;
    if (n) d.scelte[id] = n; else delete d.scelte[id];
    if (n !== prima) { delete S.fatte[att.id]; if (d.segno) delete d.segno[id]; }
    if (r && (a.posti ? n !== prima : !n !== !prima)) { // tolto un apparato spariscono i suoi collegamenti, e la rete va ricontrollata
      const c = new Set(att.nodi.map(x => x.id)); Object.keys(r.dove || {}).forEach(k => { if (!c.has(k) || !c.has(r.dove[k])) { delete r.dove[k]; delete r.canale?.[k]; } });
      r.q = 0; r.scrivi = false; delete r.segno; if (!a.no) delete S.fatte[att.rete];
    }
    if (n !== prima) { rivediIp(); daRifare(a => a.usa?.includes(att.id)); }
    appena = n > prima && (a.posti || !prima) ? (n > 1 ? `${id} ${n}` : id) : ''; salva(); disegna(true); appena = ''; menu();
    dico(`<b>${esc(a.t || id)}: ${n || 'tolto'}.</b> ${esc(a.d)}`);
  }
  // Numeri che non tornano: non sono errori, vanno cambiati o motivati.
  function noteQuantita() {
    const n = quantiApp, note = att.scelte.filter(a => a.pochi && n(a.id) && n(a.id) < a.pochi[0]).map(a => a.pochi[1]);
    note.push(...T.reti?.numeri?.(n) || []);
    return note;
  }
  // Cambiata la rete, il piano degli indirizzi va ricontrollato.
  function rivediIp() { T.fasi.flatMap(f => f.attivita).filter(a => a.casa && a.scelta === (att.scelta || att)).forEach(a => { if (S.att[a.id]) delete S.att[a.id].segno; delete S.fatte[a.id]; }); }
  /* ---------- tabella, calcolo, percorsi: ogni riga ha il suo esito ---------- */
  function inVista() { const su = $('lavoro').querySelector('tr.scelta'), box = $('lavoro').querySelector('.piano'); if (su) requestAnimationFrame(() => { const a = su.getBoundingClientRect(), b = box.getBoundingClientRect(), alto = b.top + box.querySelector('thead').offsetHeight; if (a.bottom > b.bottom) box.scrollTop += a.bottom - b.bottom; else if (a.top < alto) box.scrollTop -= alto - a.top; }); }
  function leggiNumero(t) { // «1,5», «1.5», «1.500»: il punto separa le migliaia solo se seguono tre cifre
    const s = String(t || '').trim().replace(/\s/g, ''), x = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(',', '.');
    return /^\d+(\.\d+)?$/.test(x) ? { n: +x, cifre: (x.split('.')[1] || '').length } : null;
  }
  const senzaApparati = () => att.tipo === 'calcolo' && att.quantita && !tipiIp().length; // un conto può anche non dipendere dagli apparati
  const scriviNumero = n => !Number.isFinite(n) ? '…' : n.toLocaleString('it-IT', { maximumFractionDigits: n < 1 ? 3 : n < 100 ? 1 : 0 });
  // Che cosa può usare un conto: gli apparati e le ipotesi dello studente, le sue stime e i risultati giusti delle righe prima.
  function conto(a = att, esempio) {
    const stime = v => Object.fromEntries(v.campi.map(c => [c.k, leggiNumero(S.att[a.id]?.num?.[v.id]?.[c.k])?.n ?? (esempio ? c.es : NaN)]));
    const c = { n: id => Math.max(1, quantiApp(id, a.scelta)), ip: ipotesi(), ha: (att2, id) => !!S.att[att2]?.scelte?.[id], x: id => stime(a.voci.find(v => v.id === id)), scrivi: scriviNumero };
    c.r = id => a.voci.find(v => v.id === id).calcola(c, c.x(id));
    c.di = (id, riga, k) => { const o = conto(T.fasi.flatMap(f => f.attivita).find(x => x.id === id), esempio); return k ? o.x(riga)[k] : o.r(riga); }; // un risultato, o una stima, di un’altra attività
    return c;
  }
  const minuscolo = t => /^[A-Z]{2}/.test(t) ? t : t[0].toLowerCase() + t.slice(1); // le sigle restano maiuscole
  const PESO = ['no', 'manca', 'si', 'ok'], peggiore = l => l.reduce((m, x) => PESO.indexOf(x.esito) < PESO.indexOf(m.esito) ? x : m);
  const VALUTA = {
    tabella(v) {
      const x = dati().celle?.[v.id] || {};
      const e = att.colonne.map((c, k) => { const r = v[c.k], s = x[c.k]; return !s ? { esito: 'manca', m: `Manca ancora: ${c.t.toLowerCase()}.`, k } : s === r.ok ? { esito: 'ok', m: r.bene, k } : r.accetta?.[s] ? { esito: 'si', m: r.accetta[s], k } : { esito: 'no', m: r.no?.[s] || r.no?.[''], k }; });
      const p = peggiore(e); return p.esito === 'ok' ? { esito: 'ok', m: e.map(y => y.m).join(' ') } : p;
    },
    calcolo(v) {
      const d = dati(), t = d.num?.[v.id] || {}, c = conto(), campi = [...v.campi, { k: 'ris', t: v.ris.t }], manca = campi.filter(f => !(t[f.k] || '').trim());
      const male = campi.find(f => (t[f.k] || '').trim() && !leggiNumero(t[f.k])); if (male) return { esito: 'no', m: `${male.t}: scrivi solo un numero, per esempio 2,5.` };
      const x = c.x(v.id); for (const f of v.campi) { const m = Number.isFinite(x[f.k]) && f.fuori?.(x[f.k], c); if (m) return { esito: 'no', m }; }
      if (manca.length) return { esito: 'manca', m: `Manca ancora: ${manca.map(f => minuscolo(f.t)).join(', ')}.` };
      const giusto = v.calcola(c, x), r = leggiNumero(t.ris); if (!Number.isFinite(giusto)) return { esito: 'manca', m: 'Questo conto usa risultati che mancano: completa prima le righe sopra e le schede precedenti.' };
      const margine = att.margine ?? .05, vicino = g => Math.abs(r.n - g) <= Math.max(margine * g, .5 * 10 ** -r.cifre * (r.n ? 1 : 0)) + 1e-9;
      if (!vicino(giusto)) return { esito: 'no', m: (v.errori || []).find(([f]) => { const g = f(giusto, c, x); return Number.isFinite(g) && Math.abs(g - giusto) > margine * giusto && vicino(g); })?.[1] || `Il risultato non torna. ${v.formula}` };
      const no = v.stop?.(c, x, giusto); if (no) return { esito: 'no', m: no };
      const nota = v.nota?.(c, x, giusto); return nota ? { esito: 'si', m: nota } : { esito: 'ok', m: v.bene(c, x, giusto) };
    },
    percorsi(v) {
      const o = dati().ordini?.[v.id] || []; if (!o.length) return { esito: 'manca', m: 'Tocca il primo passaggio.' };
      const via = o.find(k => v.passi[k].no); if (via != null) return { esito: 'no', m: v.passi[via].no, passo: via };
      const giro = o.findIndex((k, i) => i && k < o[i - 1]); if (giro > 0) return { esito: 'no', m: `${giro > 1 ? `Fino al numero ${giro - 1} va bene.` : 'Riparti dal primo.'} ${v.passi[o[giro - 1]].prima}`, passo: o[giro - 1] };
      const manca = v.passi.filter((x, k) => !x.no && !x.senza && !o.includes(k)); if (manca.length) return { esito: 'manca', m: `${manca.length === 1 ? 'Manca un passaggio' : `Mancano ${manca.length} passaggi`}. ${manca[0].cerca}` };
      const senza = v.passi.find((x, k) => x.senza && !o.includes(k)); return senza ? { esito: 'si', m: senza.senza } : { esito: 'ok', m: v.bene };
    }
  };
  function verificaRighe() {
    if (senzaApparati()) return dico('Scegli prima gli apparati.');
    const d = dati(), e = att.voci.map((v, i) => ({ v, i, ...VALUTA[att.tipo](v) })), con = t => e.filter(x => x.esito === t), no = con('no'), manca = con('manca'), si = con('si'), dentro = { tabella: d.celle, calcolo: d.num, percorsi: d.ordini }[att.tipo];
    if (!Object.values(dentro || {}).some(x => Object.values(x).some(Boolean))) return dico(att.tipo === 'calcolo' ? 'Scrivi prima almeno una stima.' : 'Fai prima almeno una scelta.');
    d.segno = {}; e.forEach(x => { if (TONO[x.esito]) d.segno[x.i] = TONO[x.esito]; if (x.passo != null) d.segno[x.v.id + '.' + x.passo] = 'male'; });
    const g = no.length ? no : manca.length ? manca : si, x = g.find(x => x.i === d.q) || g[0]; if (x) { d.q = x.i; d.scrivi = !!x.k; }
    disegna(); pulsanti(); illumina();
    const nomi = l => l.map(y => esc(y.v.t)).join(', '), nota = !x ? '' : g.length === 1 ? ' ' + esc(x.m) : `<br><b>${esc(x.v.t)}.</b> ${esc(x.m)}`, bene = e.length - no.length - manca.length;
    if (no.length) return esito('no', `<b>${bene} su ${e.length}. Da rivedere: ${no.length > 2 ? 'le righe in rosso' : nomi(no)}.</b>${nota}`);
    if (manca.length) return esito('manca', `<b>${bene ? `Fin qui va bene: ${bene} su ${e.length}.` : 'Non ci sono errori, ma non è finita.'} Da completare: ${manca.length > 2 ? manca.length + ' righe' : nomi(manca)}.</b>${nota}`);
    esito(si.length ? 'si' : 'ok', si.length ? `<b>${esc(att.regge)} Da motivare: ${si.length > 2 ? 'le righe in giallo' : nomi(si)}.</b>${nota}` : `<b>${esc(att.regge)}</b> ${esc(att.poi)}`);
  }
  function spiegaRiga() { const v = att.voci[dati().q], s = dati().segno?.[dati().q]; if (!v || !s) return; const e = VALUTA[att.tipo](v); if (TONO[e.esito]) dico(`<b>${esc(v.t)}.</b> ${esc(e.m)}`, TONO[e.esito]); }
  // Una scelta cambiata toglie il segno della sua riga; un conto lo toglie anche a quelle dopo, che lo usano.
  function toccata(dopo) { const d = dati(); delete S.fatte[att.id]; if (d.segno) Object.keys(d.segno).forEach(k => { const i = +k.split('.')[0]; if (k === String(d.q) || k.startsWith(att.voci[d.q].id + '.') || dopo && i > d.q) delete d.segno[k]; }); }
  // Gli apparati o le ipotesi sono cambiati: ciò che li usa va ricontrollato.
  function daRifare(prova) { const l = []; T.fasi.flatMap(f => f.attivita).filter(prova).forEach(a => { if (S.att[a.id]) delete S.att[a.id].segno; if (S.fatte[a.id]) { delete S.fatte[a.id]; l.push(a.nome); } }); return l; }
  /* ---------- indirizzi IP: si controlla il ragionamento, non un testo fisso ---------- */
  const leggiIp = t => { const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(t || '').trim()); return m && m.slice(1).every(x => +x < 256) ? m.slice(1).reduce((n, x) => n * 256 + +x, 0) : null; };
  function leggiRete(t) { // «10.1.10.0/24», oppure con la maschera scritta per esteso
    const [a, b, ...altro] = String(t || '').trim().split(/\s*\/\s*|\s+/), ip = leggiIp(a); if (ip == null || !b || altro.length) return null;
    let p = /^\d{1,2}$/.test(b) ? +b : null;
    if (p == null) { const m = leggiIp(b), bit = m == null ? '' : m.toString(2).padStart(32, '0'); if (/^1+0*$/.test(bit)) p = bit.lastIndexOf('1') + 1; }
    if (p == null || p > 32) return null;
    const n = 2 ** (32 - p), base = Math.floor(ip / n) * n; return { ip, p, base, fine: base + n - 1, utili: Math.max(0, n - 2) };
  }
  const breveIp = t => { const r = /\s/.test(String(t || '').trim()) && leggiRete(t); return r ? `${t.trim().split(/\s/)[0]}/${r.p}` : String(t || '').trim() || '…'; }; // nella tabella la maschera diventa prefisso
  const siToccano = (a, b) => a.base <= b.fine && b.base <= a.fine;
  const PRIVATI = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].map(leggiRete);
  const quale = v => v.dati.nome?.trim() ? `rete «${v.t}»` : v.t.toLowerCase();
  const nomeApp = id => voce(id, att.scelta)?.t || id;
  // Chi fa da gateway non è nell’elenco: ha un indirizzo in ogni rete.
  const tipiIp = () => att.scelta.scelte.filter(a => !a.no && a.id !== (T.reti?.gateway || 'Router') && quantiApp(a.id)).map(a => a.id);
  // Chi non ha un indirizzo in questa rete: lo dice la traccia, guardando i collegamenti dello studente.
  const senzaIp = id => { const q = S.att[att.rete] || {}; return T.reti.senzaIndirizzo?.(id, { dove: q.dove?.[id], canale: q.canale?.[id], quanti: quantiApp, nome: nomeApp(id) }); };
  const elencoChi = v => v.chi.map(id => nomeApp(id) + (quantiApp(id) > 1 ? ' ×' + quantiApp(id) : '')).join(', ');
  function tabellaReti(colonne, celle, pannello, crea) { // la stessa tabella per «Reti» e «Indirizzi IP»: cambiano le colonne e il pannello sotto
    const d = dati(), l = att.voci; d.scrivi = false; const vuoto = (dato, t) => { $('lavoro').innerHTML = testa() + `<div class="scorri"><button type="button" ${dato}>${t}</button></div>`; };
    if (!tipiIp().length) return vuoto('data-vai-apparati', 'Scegli gli apparati');
    if (!l.length && !crea) return vuoto('data-vai-reti', 'Crea le reti');
    if (d.q >= l.length) d.q = Math.max(0, l.length - 1);
    const righe = l.map((g, i) => `<tr data-q="${i}" class="${i === d.q ? 'scelta ' : ''}${d.segno?.[g.id] || ''}"><th scope="row"><button type="button" data-q="${i}" ${premuto(i === d.q)} data-cella="nome">${esc(g.t)}</button></th>${celle(g)}${crea ? `<td class="togli"><button type="button" data-togli="${i}" aria-label="Elimina ${esc(g.t)}" title="Elimina"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></td>` : ''}</tr>`);
    const nuova = crea && l.length < 6 ? `<button type="button" class="nuova-rete" data-nuova>+ ${l.length ? 'Aggiungi una rete' : 'Aggiungi la prima rete'}</button>` : '';
    $('lavoro').innerHTML = testa() + `<div class="scorri piano${crea ? ' reti' : ''}">${righe.length ? `<table><thead><tr>${['Rete', ...colonne].map(c => `<th scope="col">${c}</th>`).join('')}${crea ? '<td></td>' : ''}</tr></thead><tbody>${righe.join('')}</tbody></table>` : ''}${nuova}</div><div class="campi">${l[d.q] ? pannello(l[d.q]) : ''}</div>`;
    const su = $('lavoro').querySelector('tr.scelta'), box = $('lavoro').querySelector('.piano'); if (su) requestAnimationFrame(() => { const a = su.getBoundingClientRect(), b = box.getBoundingClientRect(), alto = b.top + box.querySelector('thead').offsetHeight; if (a.bottom > b.bottom) box.scrollTop += a.bottom - b.bottom; else if (a.top < alto) box.scrollTop -= alto - a.top; });
  }
  function guidaIp() {
    const v = att.voci[dati().q], g = (t, m) => `<b class="passo">${LAMPADINA}${t}</b>${m}`;
    if (!tipiIp().length) return g('Prima scegli gli apparati', 'Le reti si fanno con quelli che hai scelto tu.');
    if (att.tipo === 'reti') return v ? g(`${esc(v.t)}: chi ne fa parte?`, 'Tocca i dispositivi e, se vuoi, dai un nome alla rete. Il router non c’è perché sta in ogni rete.') : g('Quante reti servono?', 'Una per tutti, oppure più di una per tenere separati i dispositivi: decidi tu.');
    if (!v) return g('Prima crea le reti', 'Gli indirizzi si danno alle reti che hai deciso tu.');
    return g(`${esc(v.t)}: quali indirizzi?`, `${v.chi.length ? `Ne fanno parte: ${esc(elencoChi(v))}. ` : ''}${att.voci.length > 1 ? 'Compila i campi e scegli come si assegnano.' : 'Con una rete sola la VLAN è facoltativa.'}`);
  }
  const casa = () => dati({ id: att.casa }); // qui sono salvate le reti, comuni alle due attività
  function scegliIp(x) {
    const d = dati(), c = casa(), v = att.voci[d.q], fatto = () => { rivediIp(); salva(); disegna(true); menu(); invito(); };
    if (x.nuova != null) { (c.reti = c.reti || []).push({ id: 'r' + (c.serie = (c.serie || 0) + 1), chi: [] }); rivediIp(); vaiTappa({ q: c.reti.length - 1 }); return menu(); }
    if (x.togli != null) { // si può sempre tornare indietro: la rete tolta resta da parte finché il messaggio è aperto
      const k = +x.togli, t = esc(att.voci[k].t), [via] = c.reti.splice(k, 1), di = att;
      if (d.q > k || d.q >= c.reti.length) d.q = Math.max(0, d.q - 1); fatto(); pulsanti(); illumina();
      dico(`<b>${t}: eliminata.</b> ${c.reti.slice(k).some(z => !z.nome?.trim()) ? 'Le reti senza nome hanno cambiato numero. ' : ''}<button type="button" id="annulla">Annulla</button>`);
      $('annulla').onclick = () => { if (att !== di) return; via.chi = via.chi.filter(id => !c.reti.some(z => z.chi.includes(id))); c.reti.splice(k, 0, via); d.q = k; fatto(); pulsanti(); illumina(); };
      return;
    }
    if (x.chi != null) { const l = v.dati, ha = l.chi.includes(x.chi); c.reti.forEach(z => { z.chi = z.chi.filter(id => id !== x.chi); }); if (!ha) l.chi.push(x.chi); return fatto(); }
    if (x.modo != null) { v.dati.modo = att.modi[x.modo]; delete d.segno?.[v.id]; delete S.fatte[att.id]; salva(); disegna(true); menu(); return invito(); }
    if (x.q != null) return vaiTappa({ q: +x.q });
  }
  function valutaGruppo(i) {
    const v = att.voci[i], fuori = v.chi.map(senzaIp).find(Boolean); if (fuori) return { esito: 'no', m: fuori };
    if (!v.chi.length) return { esito: 'manca', m: 'Scegli almeno un dispositivo, oppure elimina la rete.' };
    const n = v.chi.reduce((t, id) => t + quantiApp(id), 0); return { esito: 'ok', m: `${n === 1 ? 'Un dispositivo' : n + ' dispositivi'} in questa rete: ti serve per scegliere il prefisso.` };
  }
  // Come assegnare gli indirizzi dipende da chi c’è nella rete.
  function valutaModo(chi, modo) { const [esito, m] = T.reti.assegna(chi, modo); return { esito, m }; }
  function valutaIp(i) {
    const v = att.voci[i], x = v.dati, di = g => leggiRete(g.dati.rete), testo = k => (x[k] || '').trim(), no = m => ({ esito: 'no', m }), piu = att.voci.length > 1;
    const fuori = v.chi.map(senzaIp).find(Boolean); if (fuori) return no(fuori);
    const n = v.chi.filter(id => !senzaIp(id)).reduce((t, id) => t + quantiApp(id), 0);
    if (testo('vlan')) {
      const k = Number(testo('vlan')); if (!Number.isInteger(k) || k < 1 || k > 4094) return no('Il numero di una VLAN va da 1 a 4094.');
      const u = att.voci.slice(0, i).find(g => Number(g.dati.vlan || 0) === k); if (u) return no(`La VLAN ${k} è già della ${quale(u)}. Con lo stesso numero lo switch le tratta come una rete sola.`);
    }
    if (testo('rete')) {
      const r = di(v); if (!r) return no('La rete si scrive con quattro numeri da 0 a 255 e il prefisso, per esempio 172.20.5.0/24.');
      if (!PRIVATI.some(y => r.base >= y.base && r.fine <= y.fine)) return no('Questa rete non sta tutta in un blocco privato. In una rete locale si usano 10.0.0.0/8, 172.16.0.0/12 o 192.168.0.0/16.');
      if (r.ip !== r.base) return no(`Questo è l’indirizzo di un dispositivo, non della rete. Con /${r.p} gli ultimi ${32 - r.p} bit devono essere tutti 0.`);
      if (siToccano(r, leggiRete(att.sede))) return no(`Si sovrappone alla rete della sede, ${att.sede}. Quando i due luoghi sono collegati, il router non sa più da che parte mandare i pacchetti.`);
      const urto = att.voci.slice(0, i).find(g => { const y = di(g); return y && siToccano(r, y); });
      if (urto) return no(`Si sovrappone alla ${quale(urto)}. Due reti devono avere indirizzi diversi, altrimenti il router non le distingue.`);
      if (n && r.utili < n + 1) return no(`Con /${r.p} hai ${r.utili} indirizzi utili. Qui ne servono ${n + 1}, contando il gateway: non bastano.`);
      if (testo('gw')) {
        const g = leggiIp(testo('gw')); if (g == null) return no('Il gateway è un solo indirizzo: quattro numeri da 0 a 255, senza prefisso.');
        if (g < r.base || g > r.fine) return no('Il gateway è fuori da questa rete: i dispositivi non riuscirebbero a raggiungerlo.');
        if (g === r.base) return no('Come gateway hai scritto l’indirizzo della rete: non si può dare a un dispositivo.');
        if (g === r.fine) return no('Come gateway hai scritto l’indirizzo di broadcast, l’ultimo della rete: non si può dare a un dispositivo.');
      }
    }
    const m = v.chi.length && x.modo ? valutaModo(v.chi, x.modo) : null;
    if (m?.esito === 'no') return m;
    const manca = [!v.chi.length && 'i dispositivi, che si scelgono in «Reti»', piu && !testo('vlan') && 'il numero della VLAN', !testo('rete') && 'la rete', !testo('gw') && 'il gateway', !x.modo && 'come si assegnano gli indirizzi'].filter(Boolean);
    if (manca.length) return { esito: 'manca', m: `Manca ancora: ${manca.join(', ')}.` };
    const r = di(v), conto = ` Con /${r.p} hai ${r.utili} indirizzi utili e ne servono ${n + 1}, contando il gateway.`;
    if (m.esito === 'si') return m;
    if (r.utili < Math.ceil(n * 1.5) + 1) return { esito: 'si', m: `Ci stanno, ma quasi giusti.${conto} Se arrivano altri dispositivi devi rifare il piano.` };
    if (r.p < 20) return { esito: 'si', m: `Regge, ma è molto grande.${conto} Lascia posto alle altre reti.` };
    return { esito: 'ok', m: m.m + conto };
  }
  // Il piano nel suo insieme: scelte che reggono, ma vanno motivate.
  const pianoIp = () => T.reti.motiva(id => att.voci.findIndex(v => v.chi.includes(id)), att.voci.length);
  function verificaReti(valuta) {
    const gruppi = att.tipo === 'reti'; if (!tipiIp().length) return dico('Scegli prima gli apparati.');
    if (!att.voci.length) return dico(gruppi ? 'Aggiungi prima una rete e scegli chi ne fa parte.' : 'Crea prima le reti, in «Reti».');
    const d = dati(), e = att.voci.map((v, i) => ({ v, i, ...valuta(i) })), con = t => e.filter(x => x.esito === t), no = con('no'), manca = con('manca'), si = con('si');
    d.segno = {}; e.forEach(x => { if (TONO[x.esito]) d.segno[x.v.id] = TONO[x.esito]; });
    const g = no.length ? no : manca.length ? manca : si; if (g.length) d.q = (g.find(x => x.i === d.q) || g[0]).i;
    disegna(); pulsanti(); illumina();
    const x = g.find(x => x.i === d.q), nota = !x ? '' : g.length === 1 ? ' ' + esc(x.m) : `<br><b>${esc(x.v.t)}.</b> ${esc(x.m)}`, nomi = l => l.map(x => esc(x.v.t)).join(', '), bene = e.length - no.length - manca.length;
    const soli = gruppi ? tipiIp().filter(id => !senzaIp(id) && !e.some(x => x.v.chi.includes(id))).map(id => esc(nomeApp(id))).join(', ') : '';
    if (no.length) return esito('no', `<b>${bene} su ${e.length}. Da rivedere: ${no.length > 3 ? 'le righe in rosso' : nomi(no)}.</b>${nota}`);
    if (soli) return esito('manca', `<b>${bene ? 'Fin qui va bene, ma qualcuno è rimasto fuori.' : 'Non ci sono errori, ma non è finita.'}</b> Senza una rete: ${soli}.`);
    if (manca.length) return esito('manca', `<b>${bene ? `Fin qui va bene: ${bene} su ${e.length}.` : 'Non ci sono errori, ma non è finita.'} Da completare: ${nomi(manca)}.</b>${nota}`);
    if (si.length) return esito('si', `<b>Gli indirizzi reggono. Da motivare: ${si.length > 3 ? 'le righe in giallo' : nomi(si)}.</b>${nota}`);
    const p = gruppi && pianoIp(); esito(p ? 'si' : 'ok', p ? `<b>La divisione regge, da motivare.</b> ${esc(p)}` : `<b>${gruppi ? 'La divisione regge.' : 'Gli indirizzi sono a posto.'}</b> ${esc(att.poi)}`);
  }
  function spiegaIp() { const v = att.voci[dati().q]; if (!v || !dati().segno?.[v.id]) return; const e = (att.tipo === 'reti' ? valutaGruppo : valutaIp)(dati().q); if (TONO[e.esito]) dico(`<b>${esc(v.t)}.</b> ${esc(e.m)}`, TONO[e.esito]); }
  // Il collegamento da mostrare nella soluzione: quello di riferimento o, se manca l’apparato, il primo che regge con ciò che c’è.
  const consigliata = a => [a.ok, ...Object.keys(a.accetta || {})].find(k => k.split('|')[0] !== tipo(a.id) && nodo(k.split('|')[0])) || a.ok;
  // Un canale funziona solo se lo hanno tutti e due gli apparati.
  const guasto = (da, a, c) => { const x = [nodo(da), nodo(a)].find(n => !n.porte.includes(c)); return x && (x.senza || `${eti(x.id)} non ha un collegamento di tipo ${c}.`); };
  function valutaRete(a) {
    const d = dati(), x = d.dove?.[a.id], c = d.canale?.[a.id]; if (!x || !c) return { esito: 'manca' };
    const giraIn = [a.id]; if (tipo(x) === tipo(a.id)) for (let y = x; y; y = d.dove?.[y]) { if (y === a.id) return { esito: 'no', m: `I collegamenti girano in tondo: ${giraIn.map(z => eti(z)).join(', ')} e di nuovo ${eti(a.id)}. Uno di loro deve andare verso l’uscita.` }; if (giraIn.includes(y)) break; giraIn.push(y); }
    const t = tipo(x), k = t + '|' + c; if (k === a.ok) return { esito: 'ok', m: a.bene };
    if (a.accetta?.[k]) return { esito: 'si', m: a.accetta[k] };
    const reggeAltro = [a.ok, ...Object.keys(a.accetta || {})].some(y => y.split('|')[0] === t);
    return { esito: 'no', m: a.no?.[k] || (reggeAltro ? guasto(a.id, x, c) || `Il collegamento con ${eti(x)} va bene, il canale no. Pensa a distanza, quantità di dati e corrente.` : a.no?.[t] || a.no?.[''] || guasto(a.id, x, c)) };
  }
  function spiegaRete() {
    const d = dati(), a = att.apparati[d.q]; if (!a || !d.segno?.[a.id]) return;
    const v = valutaRete(a); if (TONO[v.esito]) dico(`<b>${esc(eti(a.id))}.</b> ${esc(v.m)}`, TONO[v.esito]);
  }
  // Segue i dati sui collegamenti veri dello studente, giusti o sbagliati.
  function viaggio(da, a, isolata) {
    const assente = [da, a].find(x => !nodo(x)); if (assente) return { tratti: [], stop: '', m: `Tra i tuoi apparati manca: ${att.scelta.scelte.find(x => x.id === assente).t || assente}. ${att.scelta.scelte.find(x => x.id === assente).m}` };
    const d = dati(), sale = x => { const v = [x]; while (d.dove?.[v.at(-1)] && !v.includes(d.dove[v.at(-1)])) v.push(d.dove[v.at(-1)]); return v; };
    const su = sale(da), giu = sale(a), c = su.find(x => giu.includes(x)), nodi = c ? [...su.slice(0, su.indexOf(c) + 1), ...giu.slice(0, giu.indexOf(c)).reverse()] : su, tratti = [];
    for (let i = 1; i < nodi.length; i++) {
      const [x, y] = [nodi[i - 1], nodi[i]], figlio = d.dove?.[x] === y ? x : y, ch = d.canale?.[figlio];
      if (!ch) return { tratti, stop: x, m: `Tra ${eti(x)} e ${eti(y)} non hai ancora scelto il canale.` };
      const g = guasto(figlio, d.dove[figlio], ch); if (g) return { tratti, stop: x, m: `Tra ${eti(x)} e ${eti(y)} il collegamento non funziona. ${g}` };
      if (isolata && (x === 'Internet' || y === 'Internet')) return { tratti, stop: x, m: `Da ${eti(x)} si passa per Internet, che ora non c’è. Serve una strada che non passi da lì.` };
      tratti.push([x, y]);
    }
    return c ? { tratti, stop: a, bene: true } : { tratti, stop: nodi.at(-1), m: nodi.length < 2 ? `${eti(da)}: non hai ancora scelto a chi si collega.` : d.dove?.[nodi.at(-1)] ? 'I collegamenti girano in tondo e i dati non arrivano mai.' : `Da ${eti(nodi.at(-1))} non si va più avanti verso ${eti(a)}.` };
  }
  const MBIT_BASE = { Cavo: 1000, Fibra: 1000, 'Wi-Fi': 200, '5G': 50, LoRa: .005 };
  const durata = s => s < 1.5 ? 'circa un secondo' : s < 90 ? `circa ${Math.round(s)} secondi` : s < 5400 ? `circa ${Math.round(s / 60)} minuti` : s < 172800 ? `circa ${Math.round(s / 3600)} ore` : `circa ${Math.round(s / 86400)} giorni`;
  function provaRete(i) {
    const MBIT = { ...MBIT_BASE, ...T.reti?.mbit }, d = dati(), p = att.prove[i], uguali = id => { const l = att.nodi.filter(n => tipo(n.id) === id).map(n => n.id); return l.length ? l : [id]; };
    // Con due server basta che la strada funzioni per uno: si prova con ognuno.
    const segui = tappe => { let r = { tratti: [], bene: true, stop: tappe[0] }; for (let k = 1; k < tappe.length && r.bene; k++) { const v = viaggio(tappe[k - 1], tappe[k], p.isolata); r = { ...v, tratti: [...r.tratti, ...v.tratti] }; } return r; };
    const giri = p.a.reduce((l, id) => l.flatMap(t => uguali(id).map(u => [...t, u])), [[p.da]]).map(segui), r = giri.find(g => g.bene) || giri[0];
    const figli = [...new Set(r.tratti.map(([a, b]) => d.dove[a] === b ? a : b))], lento = figli.map(f => d.canale[f]).sort((a, b) => MBIT[a] - MBIT[b])[0];
    giro = { ...r, i, isolata: p.isolata, passa: figli };
    disegna(true); if (!fermo.matches && r.tratti.length) { $('dato').setAttribute('visibility', 'visible'); $('viaggio').beginElement(); }
    if (!r.bene) return dico(`<b>${esc(p.chi)}</b> ${esc(r.m)}`, 'male');
    if (p.isolata) return dico(`<b>${esc(p.arriva || 'Arriva.')}</b> I dati non escono dalla rete locale: ${esc([...new Set([p.da, ...r.tratti.map(t => t[1])])].map(x => eti(x)).join(', '))}. Internet non serve.`, 'bene');
    const s = p.gb * 8000 / MBIT[lento], piano = s > 3600, n = quantiApp(p.da);
    const tutti = n > 1 && !(r.tratti.length === 1) ? ` Con ${n} ${p.insieme} insieme: ${durata(s * n)}.` : '';
    dico(`<b>${piano ? 'Arriva, ma troppo tardi.' : esc(p.arriva || 'Arriva.')}</b> ${esc(p.chi)} Il tratto più lento è ${esc(lento)} (qui ${String(MBIT[lento]).replace('.', ',')} Mbit/s): ${durata(s)}.${tutti}`, piano ? 'forse' : 'bene');
  }
  let appena = '', volo = 0; // l’entità appena aggiunta, e lo spostamento in corso dell’inquadratura
  // Mentre si collega si vede tutto ciò che è già disegnato; con minimo e massimo ci si avvicina all’associazione.
  function inquadra() { vola(dati().scrivi ? vista(att.associazioni[dati().q]) : cornice()); }
  function cornice() { // tutto ciò che è già disegnato, al centro
    const d = dati(), a = att.associazioni[d.q];
    const xs = [a.x - a.w, a.x + a.w], ys = [a.y - 32, a.y + 32], fatte = att.associazioni.filter(x => collegate(d, x).length);
    fatte.forEach(x => { xs.push(x.x - x.w, x.x + x.w); ys.push(x.y - 32, x.y + 32); collegate(d, x).forEach(id => { const e = att.entita.find(y => y.id === id); xs.push(e.x - 65, e.x + 65); ys.push(e.y - 24, e.y + 24); }); });
    const x0 = Math.min(...xs) - 20, y0 = Math.min(...ys) - 20, w = Math.max(...xs) + 20 - x0, h = Math.max(...ys) + 20 - y0, W = Math.max(w, 420), H = Math.max(h, 180);
    return `${x0 - (W - w) / 2} ${y0 - (H - h) / 2} ${W} ${H}`;
  }
  let ultima = null; // l’inquadratura da cui si parte
  // Compensa solo l'ingrandimento automatico. Lo zoom manuale continua
  // a ingrandire anche le etichette e la vista completa resta proporzionata.
  let vistaAuto = null;
  function adattaTestoEr(svg) {
    if (!vistaAuto) return;
    const fattore = Math.min(1, unita(svg, vistaAuto));
    svg.style.setProperty('--scala-er', fattore);
  }
  const misuraEr = new ResizeObserver(() => {
    const svg = svgVivo();
    if (svg) adattaTestoEr(svg);
  });
  function vola(meta) {
    cancelAnimationFrame(volo); zoom = meta;
    const s = svgVivo(); if (!s) return;
    const a = meta.split(' ').map(Number), da = ultima; ultima = a;
    vistaAuto = a;
    adattaTestoEr(s);
    if (!da || fermo.matches) return s.setAttribute('viewBox', meta);
    let t0 = 0;
    const passo = t => {
      t0 = t0 || t; const x = Math.min(1, (t - t0) / 420), k = 1 - Math.pow(1 - x, 3), v = da.map((n, i) => n + (a[i] - n) * k);
      const vivo = svgVivo(); if (!vivo || !['er', 'rete', 'apparati'].includes(att.tipo)) return;
      vivo.setAttribute('viewBox', v.join(' ')); if (x < 1) volo = requestAnimationFrame(passo);
    };
    s.setAttribute('viewBox', da.join(' ')); volo = requestAnimationFrame(passo);
  }
  // Riscontro sul collegamento: arriva subito, appena le entità scelte sono abbastanza.
  function diCollegamento(insisti) {
    const d = dati(), a = att.associazioni[d.q], n = collegate(d, a).length;
    if (giusta(d, a)) return dico(`<b>Collegamento giusto: ${a.rami.map(x => x.e).join(', ')}.</b> Vai avanti e metti minimo e massimo.`, 'bene');
    if (dentro(d, a) && (n > 1 || insisti)) return dico(esc(a.manca || 'Fin qui va bene, ma un’associazione collega almeno due entità.'), 'forse');
    if (n > 1 || insisti) return dico(esc(a.no), 'male');
    invito();
  }
  const segniEr = (d, a) => a.rami.map((_, i) => d.segno?.[a.id + '.' + i]).concat(d.segno?.[a.id]);
  const segnoEr = (d, a) => { const s = segniEr(d, a); return s.includes('male') ? 'male' : s.includes('forse') ? 'forse' : s.includes('bene') ? 'bene' : ''; };
  // Le spiegazioni della sola associazione aperta.
  function noteEr(d, a) {
    if (d.segno?.[a.id]) return esc(a.no);
    // Una alla volta, prima gli errori: così si legge senza scorrere.
    const n = a.rami.map((r, i) => ({ r, s: d.segno?.[a.id + '.' + i], v: C.valutaVoce(r, d.scelte[a.id + '.' + i]) })).filter(x => x.s === 'male' || x.s === 'forse').sort((x, y) => (y.s === 'male') - (x.s === 'male'));
    return n.length ? `${n[0].r.e}: ${esc(n[0].v.m)}${n.length > 1 ? ` Poi guarda anche ${n.slice(1).map(x => x.r.e).join(' e ')}.` : ''}` : '';
  }
  function spiegaEr() {
    const d = dati(), a = att.associazioni[d.q], n = noteEr(d, a);
    if (n) dico(`<b>${esc(a.id)}.</b> ${n}`, segnoEr(d, a));
  }

  /* ---------- schema E-R: trascina, ingrandisci, ripristina ---------- */
  const vb = s => s.split(' ').map(Number), dita = new Map();
  let mano = null, zitto = false;
  const svgVivo = () => $('lavoro').querySelector('.disegno>svg');
  function metti(v) { const s = svgVivo(); if (!s) return; cancelAnimationFrame(volo); ultima = v; zoom = v.map(n => Math.round(n * 10) / 10).join(' '); s.setAttribute('viewBox', zoom); }
  const unita = (s, v) => { const r = s.getBoundingClientRect(); return Math.max(v[2] / r.width, v[3] / r.height); };
  function puntoSvg(s, v, cx, cy) {
    const r = s.getBoundingClientRect(), k = unita(s, v), ox = r.left + (r.width - v[2] / k) / 2, oy = r.top + (r.height - v[3] / k) / 2;
    return [v[0] + (cx - ox) * k, v[1] + (cy - oy) * k];
  }
  function scala(f, cx, cy) {
    const s = svgVivo(); if (!s) return;
    const v = vb(s.getAttribute('viewBox')), [px, py] = puntoSvg(s, v, cx, cy), w = Math.min(Math.max(v[2] * f, 120), 1600), g = w / v[2];
    metti([px - (px - v[0]) * g, py - (py - v[1]) * g, w, v[3] * g]);
  }
  $('lavoro').addEventListener('pointerdown', e => {
    if (e.button || !e.target.closest('.disegno>svg')) return;
    dita.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (dita.size === 1) mano = { x: e.clientX, y: e.clientY, mosso: false };
  });
  addEventListener('pointermove', e => {
    if (!dita.has(e.pointerId) || !mano) return;
    const s = svgVivo(); if (!s) return;
    const prima = [...dita.values()];
    dita.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const ora = [...dita.values()];
    if (ora.length === 1) {
      if (!mano.mosso && Math.hypot(e.clientX - mano.x, e.clientY - mano.y) < 6) { dita.set(e.pointerId, prima[0]); return; }
      mano.mosso = true;
      const v = vb(s.getAttribute('viewBox')), k = unita(s, v);
      metti([v[0] - (ora[0].x - prima[0].x) * k, v[1] - (ora[0].y - prima[0].y) * k, v[2], v[3]]);
    } else if (ora.length === 2) {
      mano.mosso = true;
      const d = p => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, m = p => [(p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2];
      const [ax, ay] = m(prima), [bx, by] = m(ora), v = vb(s.getAttribute('viewBox')), k = unita(s, v);
      metti([v[0] - (bx - ax) * k, v[1] - (by - ay) * k, v[2], v[3]]);
      scala(d(prima) / d(ora), bx, by);
    }
  });
  const lascia = e => {
    if (!dita.delete(e.pointerId) || dita.size) return;
    if (mano?.mosso) { zitto = true; setTimeout(() => { zitto = false; }, 30); }
    mano = null;
  };
  addEventListener('pointerup', lascia); addEventListener('pointercancel', lascia);
  $('lavoro').addEventListener('click', e => { if (zitto && e.target.closest('.disegno')) { e.stopPropagation(); zitto = false; } }, true);
  $('lavoro').addEventListener('wheel', e => { if (!e.target.closest('.disegno>svg')) return; e.preventDefault(); scala(Math.exp(e.deltaY * 0.0015), e.clientX, e.clientY); }, { passive: false });

  /* ---------- azioni dentro l'attività ---------- */
  function scegli(b) {
    const d = dati(), x = b.dataset;
    if (x.nodo != null) { const q = att.apparati.findIndex(a => a.id === x.nodo); return q < 0 ? undefined : vaiTappa({ q, scrivi: !!d.dove?.[x.nodo] }); }
    if (x.dove != null || x.canale != null) {
      const id = att.apparati[d.q].id; giro = null; if (d.segno) delete d.segno[id];
      if (x.dove != null) { (d.dove = d.dove || {})[id] = x.dove; rivediIp(); appena = id; salva(); disegna(true); appena = ''; pulsanti(); return invito(); }
      (d.canale = d.canale || {})[id] = x.canale; rivediIp(); salva(); disegna(true); pulsanti(); return invito();
    }
    if (x.cambia != null) return vaiTappa({ q: d.q, scrivi: false });
    if (x.prova != null) return provaRete(+x.prova);
    if (x.vaiReti != null) return vai(S.fase, T.fasi[S.fase].attivita.findIndex(a => a.tipo === 'reti' && a.scelta === att.scelta));
    if (x.vaiApparati != null) return vai(S.fase, T.fasi[S.fase].attivita.findIndex(a => a === att.scelta));
    if (x.app != null) return mettiApparato(x.app, dati().scelte[x.app] ? 0 : 1);
    if (x.quanti != null) return mettiApparato(d.attivo, +x.quanti);
    if (att.casa) return scegliIp(x);
    if (VALUTA[att.tipo] && x.q != null) return vaiTappa({ q: +x.q, scrivi: !!+(x.col || 0) });
    if (x.cel != null) { const v = att.voci[d.q], c = att.colonne[+!!d.scrivi]; ((d.celle = d.celle || {})[v.id] = d.celle[v.id] || {})[c.k] = c.opzioni[x.cel]; toccata(); salva(); disegna(true); menu(); return invito(); }
    if (x.pp != null) { const v = att.voci[d.q], o = (d.ordini = d.ordini || {})[v.id] = d.ordini[v.id] || [], k = +x.pp; o.includes(k) ? o.splice(o.indexOf(k), 1) : o.push(k); if (o.length) d.scelte[d.q] = true; else delete d.scelte[d.q]; toccata(); salva(); disegna(true); menu(); return invito(); }
    if (x.o != null) { const v = att.voci[x.i]; d.scelte[x.i] = (v.opzioni || att.opzioni)[x.o]; if (d.segno) delete d.segno[x.i]; if (att.guidata) invito(); }
    else if (x.q != null && att.guidata) return vaiTappa({ q: +x.q });
    else if (x.cE != null) { const c = d.confronto[d.q]; c[x.cE] = !c[x.cE]; }
    else if (x.q != null) { d.q = +x.q; dico('Scegli una risposta e guarda che cosa comporta.'); mostraEffetto(); }
    else if (x.s != null) { const prima = ipotesi(); if (d.scelte[d.q] !== +x.s && d.confronto) delete d.confronto[d.q]; d.scelte[d.q] = +x.s; if (d.segno) delete d.segno[d.q]; att.guidata ? invito() : mostraEffetto(); const rifare = att.ipotesi ? dopoIpotesi(prima) : []; if (rifare.length) { menu(); dico(`<b>Hai cambiato ipotesi.</b> Il percorso la segue: ricontrolla ${esc(rifare.join(', '))}.`, 'forse'); } }
    else if (x.ass != null) { const q = att.associazioni.findIndex(a => a.id === x.ass); return vaiTappa({ q, scrivi: giusta(d, att.associazioni[q]) }); }
    else if (x.pag != null) { d.pag = +x.pag; salva(); disegna(true); illumina(); invito(); return spiegaPagina(); }
    else if (x.dest != null) {
      const p = d.pag || 0; (d.mappa = d.mappa || {})[p] = att.destinatari[x.dest];
      if (d.segno) { delete d.segno['p' + p]; delete d.segno[0]; }
      const poi = att.pagine.map((_, i) => (p + 1 + i) % att.pagine.length).find(i => !d.mappa[i]); if (poi != null) d.pag = poi; // passa alla prossima ancora da sistemare
      appena = 'p' + p; salva(); disegna(true); appena = ''; if (poi != null) illumina(); return invito();
    }
    else if (x.pas != null) {
      const o = d.ordine = d.ordine || [], k = +x.pas; o.includes(k) ? o.splice(o.indexOf(k), 1) : o.push(k);
      if (d.segno) { delete d.segno[1]; att.passaggi.forEach((_, i) => delete d.segno['o' + i]); }
      invito();
    }
    else if (x.ent != null) {
      const a = att.associazioni[d.q], c = collegate(d, a), via = c.includes(x.ent);
      (d.collega = d.collega || {})[a.id] = via ? c.filter(e => e !== x.ent) : [...c, x.ent];
      if (d.segno) [a.id, ...a.rami.map((_, i) => a.id + '.' + i)].forEach(k => delete d.segno[k]);
      appena = via ? '' : x.ent; salva(); disegna(true); appena = ''; inquadra(); pulsanti(); return diCollegamento();
    }
    else if (x.ramo != null) { d.scelte[x.ramo] = x.v; if (d.segno) delete d.segno[x.ramo]; invito(); }
    else if (x.qz != null) {
      if (d.scelte[x.qz]) delete d.scelte[x.qz];
      else if (Object.keys(d.scelte).length >= att.quanti) return dico(`Ne puoi scegliere ${att.quanti}. Togline uno per cambiarlo.`, 'forse');
      else { d.scelte[x.qz] = true; invito(); }
    }
    else if (x.se != null) { (d.sento = d.sento || {})[d.q] = +x.se; invito(); }
    else if (x.min != null) { d.minuti[x.min] = Math.max(0, d.minuti[x.min] + +x.d); if (d.segno) delete d.segno[x.min]; }
    else if (x.l != null) { d.scelte[x.ind] = +x.l; invito(); }
    else return;
    salva(); disegna(true); if (att.guidata) pulsanti();
  }
  function spiegaPagina() {
    const d = dati(), p = d.pag || 0, v = C.valutaVoce(att.pagine[p], d.mappa?.[p]), s = d.segno?.['p' + p];
    if (s === 'male' || s === 'forse') dico(`<b>${esc(att.pagine[p].t)}.</b> ${esc(v.m)}`, s);
  }
  function mostraEffetto() {
    const d = dati(), o = att.domande[d.q].opzioni[d.scelte[d.q]];
    if (o) dico(esc(o.e), TONO[o.esito]);
  }
  $('lavoro').addEventListener('click', e => {
    const b = e.target.closest('button,[data-ass],[data-nodo],tr[data-q]'); if (!b) return;
    if (b.id === 'confronta') {
      const d = dati(); (d.confronto = d.confronto || {})[d.q] = d.confronto[d.q] || [];
      salva(); disegna(true); return scorri($('lavoro').querySelector('.scorri'), $('confronto'), () => {});
    }
    if (b.id === 'esegui') return att.tipo === 'php' ? eseguiPhp() : esegui();
    if (b.dataset.nota) return ritrova(b);
    if (b.id === 'ripristina') { if (att.tipo === 'er') vola(cornice()); else { vola(vista()); zoom = null; } return $('lavoro').querySelector('.associazioni [aria-pressed=true]')?.focus({ preventScroll: true }); }
    if (b.dataset.mia) return mostraMia(+b.dataset.mia);
    if (b.dataset.t) return tabella(b.dataset.t);
    if (b.id === 'nomi') { $('dati').innerHTML = nomiTabelle(); $('dati').scrollTop = 0; return; }
    if (b.dataset.caso) { dati().q = +b.dataset.caso; $('schede').querySelectorAll('[data-caso]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); salva(); return eseguiPhp(); }
    scegli(b);
  });
  $('lavoro').addEventListener('keydown', e => {
    const g = e.target.closest("g[data-ass],g[data-nodo]");
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const k = g.dataset.nodo ? 'nodo' : 'ass', id = g.dataset[k]; scegli(g); $('lavoro').querySelector(`g[data-${k}="${id}"]`)?.focus(); }
    if (e.target.id !== 'editor') return;
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); att.tipo === 'php' ? eseguiPhp() : att.modo === 'query' ? esegui() : verifica(); }
    // Tab rientra; dopo Esc il tasto Tab torna a spostare il fuoco.
    if (e.key === 'Escape') e.target.dataset.esci = '1';
    else if (e.key === 'Tab' && !e.shiftKey && !e.target.dataset.esci) { e.preventDefault(); e.target.setRangeText('  ', e.target.selectionStart, e.target.selectionEnd, 'end'); e.target.dispatchEvent(new Event('input', { bubbles: true })); }
    else if (e.key !== 'Shift') delete e.target.dataset.esci;
  });
  $('lavoro').addEventListener('input', e => {
    const d = dati();
    if (e.target.id === 'ipotesi') { d.testi[libera(d) ? 'altra' : d.q] = e.target.value; if ($('confronta')) $('confronta').disabled = !scritta(e.target.value); } else if (e.target.id === 'editor' || e.target.id === 'perche') d.testo = e.target.value;
    else if (e.target.dataset.num) { const v = att.voci[d.q], k = e.target.dataset.num; ((d.num = d.num || {})[v.id] = d.num[v.id] || {})[k] = e.target.value; toccata(true); daRifare(a => a.tipo === 'calcolo' && a.usa?.includes(att.id)); $('lavoro').querySelectorAll('tbody tr').forEach((r, i) => { r.className = `${i === d.q ? 'scelta ' : ''}${d.segno?.[i] || ''}`; }); if (k === 'ris') $('lavoro').querySelector('tr.scelta [data-ris]').textContent = `${e.target.value.trim() || '…'} ${v.ris.u}`; }
    else if (e.target.dataset.ip) { const v = att.voci[d.q], k = e.target.dataset.ip; v.dati[k] = e.target.value; if (k === 'nome') { $('lavoro').querySelector('tr.scelta [data-cella=nome]').textContent = e.target.value.trim() || v.n; return salva(); } delete S.fatte[att.id]; if (d.segno) delete d.segno[v.id]; const riga = $('lavoro').querySelector('tr.scelta'); riga.className = 'scelta'; riga.querySelector(`[data-cella="${k}"]`).textContent = breveIp(e.target.value); }
    salva();
  });

  /* ---------- SQL ---------- */
  async function sql() {
    if (!window.initSqlJs) dico('Carico il motore SQL. La prima volta serve qualche secondo.');
    return C.caricaSql('vendor/sql-wasm-inline.js');
  }
  const griglia = r => `<table><thead><tr>${r.cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.righe.map(x => `<tr>${x.map(v => `<td>${v === null ? '<i>NULL</i>' : esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>${r.righe.length ? '' : '<p class="vuoto">Nessuna riga.</p>'}`;
  function scheda(id) { $('schede')?.querySelectorAll('.mia').forEach(b => b.setAttribute('aria-pressed', 'false')); $('schede')?.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === id))); }
  async function conSql(f) {
    const qui = att;
    try { const SQL = await sql(); if (att === qui) f(SQL); } catch (e) { if (att === qui) dico(esc(e.message), 'male'); }
  }
  // Le tabelle create dallo studente, come erano all’ultima verifica.
  // Le tabelle da creare hanno già il loro posto, spento: si accendono quando Verifica le crea.
  const daCreare = () => [...att.soluzioneSql.matchAll(/CREATE TABLE (\w+)/gi)].map(m => m[1]);
  const schedeMie = () => {
    const nomi = daCreare(), una = (t, i) => `<button type="button" class="mia" ${i < 0 ? 'disabled title="La crei tu"' : `data-mia="${i}" aria-pressed="false"`}>${esc(t)}</button>`;
    return nomi.map(n => una(n, mie.findIndex(t => t.nome.toLowerCase() === n.toLowerCase()))).join('') + mie.map((t, i) => nomi.some(n => n.toLowerCase() === t.nome.toLowerCase()) ? '' : una(t.nome, i)).join('');
  };
  function mostraMia(i) {
    const t = mie[i]; scheda('');
    $('schede').querySelectorAll('.mia').forEach(b => { const si = +b.dataset.mia === i; b.setAttribute('aria-pressed', si); if (si) $('schede').scrollLeft = b.offsetLeft - $('schede').offsetLeft - 60; });
    $('dati').innerHTML = `<p class="titoletto">La tua tabella <b>${esc(t.nome)}</b></p>${griglia(t.struttura)}<p class="titoletto">Righe inserite dalla prova</p>${griglia(t.dati)}`;
    $('dati').scrollTop = 0;
  }
  function aggiornaMie(create) {
    mie = create; $('schede').querySelectorAll('.mia').forEach(b => b.remove());
    $('schede').insertAdjacentHTML('beforeend', schedeMie());
    if (mie.length) mostraMia(0); else { scheda(''); $('dati').innerHTML = '<p class="vuoto">Nessuna tabella creata: correggi l’errore e verifica di nuovo.</p>'; }
  }
  const tabella = t => conSql(SQL => {
    const db = C.apri(SQL, T, att.modo === 'query');
    try { $('dati').innerHTML = griglia(C.interroga(db, 'SELECT * FROM ' + t)); scheda(t); if (/Carico/.test($('riscontro').textContent)) dico('Questi sono i dati di esempio.'); } finally { db.close(); }
  });
  const esegui = () => conSql(SQL => {
    const testo = $('editor').value, db = C.apri(SQL, T, true);
    provato();
    scheda('');
    try {
      if (testo.trim() && !/^\s*(--[^\n]*\n|\/\*[\s\S]*?\*\/|\s)*(SELECT|WITH)\b/i.test(testo)) throw new Error('solo select');
      const r = C.interroga(db, testo); $('dati').innerHTML = griglia(r);
      dico(`${r.righe.length} ${r.righe.length === 1 ? 'riga' : 'righe'}. È quello che chiede la traccia? Premi Verifica.`);
    } catch (e) { $('dati').innerHTML = ''; dico(esc(e.message === 'solo select' ? 'Qui serve un’interrogazione: comincia da SELECT.' : C.spiega(e)), 'male'); } finally { db.close(); }
  });

  /* ---------- PHP ---------- */
  const nomiTabelle = () => `<p class="titoletto">Le tabelle del database, le stesse delle query</p><ul class="nomi">${C.colonne(T).map(([t, c]) => `<li><b>${esc(t)}</b> (${esc(c.join(', '))})</li>`).join('')}</ul>`;
  async function conPhp(casi, f) {
    const qui = att, testo = $('editor').value;
    if (!testo.trim()) return dico('Scrivi prima la pagina.');
    if (!/<\?(php|=)/i.test(testo)) return dico('Manca <code>&lt;?php</code>: senza, il server manda il codice al browser come testo.', 'male');
    dico(window.PHP_MOTORE ? 'La pagina è in esecuzione.' : 'Carico PHP: circa 4 MB, solo la prima volta.');
    try {
      const r = await MotorePhp.esegui('vendor/php-wasm-inline.js', att.pagina, testo, C.richiestePhp(T, casi));
      if (att !== qui || !$('editor')) return;
      if (r.lento) { $('dati').innerHTML = '<p class="vuoto">Nessuna risposta.</p>'; return dico('Ho fermato la pagina: dopo 8 secondi non aveva ancora finito. C’è un ciclo che non termina?', 'male'); }
      f(r.fatti, testo);
    } catch (e) { if (att === qui && e.message !== 'annullata') dico(esc(e.message), 'male'); }
  }
  function mostraRisposta(c, r) {
    const vai = r.intestazioni.find(x => /^Location:/i.test(x));
    $('dati').innerHTML = `<p class="titoletto">${esc(c.d)}. Codice <b>${r.codice}</b>${vai ? `, rimanda a <b>${esc(vai.slice(9).trim())}</b>` : ''}</p><iframe sandbox title="Pagina ricevuta dal browser"></iframe>`;
    $('dati').querySelector('iframe').srcdoc = '<!DOCTYPE html><meta charset="utf-8"><style>body{font:16px/1.5 system-ui,sans-serif;margin:12px;color:#1c1a16;background:#fff}td,th{padding:2px 14px 2px 0;text-align:left}</style>' + (r.corpo.trim() ? r.corpo : '<i>La pagina è vuota.</i>');
  }
  const eseguiPhp = () => { const c = att.casi[dati().q || 0]; conPhp([c], ([r]) => {
    provato();
    mostraRisposta(c, r);
    if (r.errori.length) dico(esc(C.spiegaPhp(r.errori.find(e => e.grave) || r.errori[0])), 'male'); else dico('È la risposta giusta per questa richiesta? Prova anche le altre, poi premi Verifica.');
  }); };

  /* ---------- verifica ---------- */
  function esito(tono, html, vale = true) {
    const d = dati();
    if (vale) d.tentativi++;
    const prima = mancano().length;
    if (tono === 'ok' || tono === 'si') S.fatte[att.id] = true;
    else if (tono === 'no') delete S.fatte[att.id];
    if (prima && !mancano().length && haPdf()) html += '<p><b>Prova completata.</b> Ora puoi scaricare la soluzione dal Riepilogo.</p>';
    dico(html, TONO[tono]); salva(); menu();
  }
  const mancano = () => elenco().filter(x => !S.fatte[x.a.id]).map(x => x.a.nome), haPdf = () => INDICE_TRACCE.some(t => t.id === T.id && t.soluzione);
  const quanti = (n, uno, molti) => `${n} ${n === 1 ? uno : molti}`;
  const VERIFICHE = {
    evidenzia() {
      const r = C.valutaEvidenze(L, S.segni);
      if (!Object.keys(S.segni).length) return dico('Evidenzia prima qualcosa nel testo.');
      if (r.quota > .55) return esito('no', 'Hai evidenziato più di metà del testo. Scegli solo le parole che portano un’informazione.');
      if (r.trovati === r.totale) return esito('ok', att.poi || 'Hai trovato tutto ciò che serve. Ora passa alle scelte.');
      const per = {};
      r.mancano.forEach(m => { const p = per[m.p] = per[m.p] || {}; p[m.tipo] = (p[m.tipo] || 0) + 1; });
      const nome = p => T.testo[p].n ? 'Punto ' + T.testo[p].n.replace(/[.)]/g, '') : 'Paragrafo ' + (+p + 1);
      const righe = Object.keys(per).map(p => `<li>${nome(p)}: ${Object.entries(per[p]).map(([t, n]) => quanti(n, NOMI[t], PLURALI[t])).join(', ')}</li>`).join('');
      const colori = [...new Set(r.altroColore.map(m => nome(m.p).toLowerCase()))];
      const buono = r.trovati / r.totale >= .8;
      esito(buono ? 'si' : 'no', `<b>Trovate ${r.trovati} informazioni su ${r.totale}.</b> ${buono ? 'Puoi già proseguire. ' : ''}${colori.length ? `Rivedi il colore in: ${colori.join(', ')}. ` : ''}${righe ? 'Mancano:<ul>' + righe + '</ul>' : ''}`);
    },
    abbina() { valutaVoci(att.voci.map((v, i) => [i, v, v.t])); },
    er() {
      const d = dati(), tutte = att.associazioni;
      if (!tutte.some(a => collegate(d, a).length)) return dico('Collega prima almeno un’associazione.');
      d.segno = {};
      const stato = tutte.map(a => {
        if (!collegate(d, a).length) return 'manca';
        if (!giusta(d, a)) { d.segno[a.id] = 'male'; return 'no'; }
        const e = a.rami.map((r, i) => { const v = C.valutaVoce(r, d.scelte[a.id + '.' + i]).esito; if (TONO[v]) d.segno[a.id + '.' + i] = TONO[v]; return v; });
        return ['no', 'manca', 'si'].find(x => e.includes(x)) || 'ok';
      });
      const con = e => tutte.filter((_, i) => stato[i] === e), nomi = v => v.map(a => esc(a.id)).join(', '), no = con('no'), manca = con('manca'), si = con('si');
      const vaiA = v => { if (!v.includes(tutte[d.q])) d.q = tutte.indexOf(v[0]); d.scrivi = giusta(d, tutte[d.q]); };
      if (no.length) vaiA(no); else if (manca.length) vaiA(manca); else if (si.length) vaiA(si);
      disegna(); pulsanti(); illumina(); inquadra();
      const qui = noteEr(d, tutte[d.q]), nota = qui ? `<br>${esc(tutte[d.q].id)}, ${qui}` : '', bene = tutte.length - no.length - manca.length;
      if (no.length) return esito('no', `<b>${bene} su ${tutte.length}. Da rivedere: ${no.length > 3 ? 'le associazioni in rosso' : nomi(no)}.</b>${nota}`);
      if (manca.length) return esito('manca', `<b>${bene ? `Fin qui va bene: ${bene} su ${tutte.length}.` : 'Non ci sono errori, ma non è finito.'}</b> Da completare: ${nomi(manca)}.`);
      esito(si.length ? 'si' : 'ok', si.length ? `<b>Lo schema regge. Da motivare: ${si.length > 2 ? 'quelle in giallo' : nomi(si)}.</b>${nota}` : '<b>Lo schema è completo e coerente con la traccia.</b>');
    },
    apparati() {
      const d = dati(), ha = a => d.scelte[a.id], nome = a => a.t || a.id, scelti = att.scelte.filter(ha);
      if (!scelti.length) return dico('Scegli prima almeno un apparato.');
      const no = scelti.filter(a => a.no), manca = att.scelte.filter(a => a.serve && !ha(a)), forse = att.scelte.filter(a => a.senza && !ha(a) || a.tenuto && ha(a)), motivo = a => ha(a) ? a.tenuto : a.senza;
      d.segno = {}; scelti.forEach(a => { d.segno[a.id] = a.no ? 'male' : a.tenuto ? 'forse' : 'bene'; });
      disegna(true);
      if (no.length) return esito('no', `<b>Qui ${no.length === 1 ? 'non serve' : 'non servono'}: ${no.map(nome).map(esc).join(', ')}.</b> ${no.length > 1 ? esc(nome(no[0])) + ': ' : ''}${esc(no[0].m)}`);
      if (manca.length) return esito('manca', `<b>Fin qui va bene, ma manca ancora qualcosa.</b> ${manca.length === 1 ? 'Un apparato indispensabile non c’è' : `${manca.length} apparati indispensabili non ci sono`}: rileggi che cosa chiede il testo.`);
      const una = (att.unaDi || []).find(([l]) => !l.some(id => d.scelte[id])); if (una) return esito('manca', `<b>Fin qui va bene, ma manca ancora qualcosa.</b> ${esc(una[1])}`);
      const note = att.note?.(id => !!d.scelte[id], ipotesi()) || []; if (note.length) return esito('si', `<b>Può reggere, da motivare tra le ipotesi.</b> ${esc(note[0])}${forse.length ? ` Motiva anche: ${forse.map(nome).map(esc).join(', ')}.` : ''}`);
      const numeri = noteQuantita();
      if (!forse.length && numeri.length) return esito('si', `<b>Gli apparati ci sono. Controlla i numeri, o motivali tra le ipotesi.</b> ${esc(numeri[0])}`);
      esito(forse.length ? 'si' : 'ok', forse.length ? `<b>Può reggere, da motivare tra le ipotesi.</b> ${esc(motivo(forse[0]))}${forse.length > 1 ? ` Motiva anche: ${forse.slice(1).map(nome).map(esc).join(', ')}.` : ''}` : `<b>C’è tutto quello che serve.</b> ${esc(att.poi)}`);
    },
    rete() {
      if (!att.apparati.length) return dico('Scegli prima gli apparati.');
      const d = dati(), r = att.apparati.map((a, q) => ({ a, q, ...valutaRete(a) })), con = e => r.filter(x => x.esito === e), no = con('no'), manca = con('manca'), si = con('si');
      if (!att.apparati.some(a => d.dove?.[a.id])) return dico('Collega prima almeno un apparato.');
      d.segno = {}; giro = null; r.forEach(x => { if (TONO[x.esito]) d.segno[x.a.id] = TONO[x.esito]; });
      const v = no.length ? no : manca.length ? manca : si.length ? si : null, nomi = l => l.map(x => esc(eti(x.a.id))).join(', ');
      if (v) { const x = v.find(x => x.q === d.q) || v[0]; d.q = x.q; d.scrivi = !!d.dove?.[x.a.id]; }
      disegna(); pulsanti(); illumina();
      const nota = v && v !== manca ? (x => `<br><b>${esc(eti(x.a.id))}.</b> ${esc(x.m)}`)(v.find(x => x.q === d.q)) : '', bene = r.length - no.length - manca.length;
      if (no.length) return esito('no', `<b>${bene} su ${r.length}. Da rivedere: ${no.length > 3 ? 'quelli in rosso' : nomi(no)}.</b>${nota}`);
      if (manca.length) return esito('manca', `<b>${bene ? `Fin qui va bene: ${bene} su ${r.length}.` : 'Non ci sono errori, ma non è finita.'}</b> Da completare: ${manca.length > 4 ? manca.length + ' apparati' : nomi(manca)}.`);
      const assenti = att.scelta.scelte.filter(a => a.serve && !att.scelta.nodi.some(n => n.id === a.id));
      if (assenti.length) return esito('manca', `<b>I collegamenti vanno bene, ma manca un apparato.</b> Apri «Prova» e guarda dove si fermano i dati, poi torna a «Apparati».`);
      esito(si.length ? 'si' : 'ok', si.length ? `<b>La rete regge. Da motivare: ${si.length > 2 ? 'quelli in giallo' : nomi(si)}.</b>${nota}` : `<b>La rete è completa e coerente con la traccia.</b> ${esc(att.poi)}`);
    },
    reti: () => verificaReti(valutaGruppo),
    indirizzi: () => verificaReti(valutaIp),
    tabella: verificaRighe, calcolo: verificaRighe, percorsi: verificaRighe,
    scelte() {
      const d = dati(), senza = att.domande.map((_, i) => i).filter(i => d.scelte[i] == null);
      if (senza.length === att.domande.length) return dico('Rispondi prima ad almeno una domanda.');
      // Si controllano solo le domande con una risposta: le altre restano da completare.
      const date = att.domande.map((_, i) => i).filter(i => d.scelte[i] != null), male = date.filter(i => att.domande[i].opzioni[d.scelte[i]].esito === 'no');
      const resta = senza.length ? ` Da completare: ${senza.length === 1 ? 'la domanda' : 'le domande'} ${senza.map(i => i + 1).join(', ')}.` : '';
      if (att.guidata) { d.segno = {}; date.forEach(i => d.segno[i] = TONO[scelta(d, i).esito]); if (male.length && !male.includes(d.q)) { d.q = male[0]; d.scrivi = false; } else if (male.length) d.scrivi = false; disegna(); illumina(); }
      if (male.length) return esito('no', `Rivedi ${male.length === 1 ? 'la domanda' : 'le domande'} ${male.map(i => i + 1).join(', ')}: la conseguenza crea un problema.${resta}`);
      if (resta) return esito('manca', `<b>Fin qui va bene: ${date.length} su ${date.length}.</b>${resta}`);
      const vuote = att.ipotesi ? att.domande.map((_, i) => i).filter(i => !scritta(d.testi[i])) : [];
      if (vuote.length && att.guidata) { if (!vuote.includes(d.q)) d.q = vuote[0]; d.scrivi = true; disegna(); illumina(); }
      if (vuote.length) return esito('manca', `Le scelte reggono. Ora scrivi l’ipotesi per ${vuote.length === 1 ? 'la domanda' : 'le domande'} ${vuote.map(i => i + 1).join(', ')}: all’esame conta anche il motivo.`);
      const daRileggere = att.ipotesi ? att.domande.map((_, i) => i).filter(i => (d.confronto?.[i] || []).filter(Boolean).length < DOMANDE_IPOTESI.length) : [];
      esito('ok', att.ipotesi ? 'Le scelte sono coerenti e le ipotesi sono scritte: le ritrovi nel Riepilogo. ' + (daRileggere.length ? `Come sono scritte lo giudichi tu: confronta con l’esempio ${daRileggere.length === 1 ? 'la numero' : 'le numero'} ${daRileggere.map(i => i + 1).join(', ')}.` : 'Le hai anche confrontate tutte con un esempio.') : 'Tutte le scelte reggono.');
    },
    progetto() {
      const d = dati(), esiti = att.pagine.map((v, i) => C.valutaVoce(v, d.mappa?.[i]).esito), o = d.ordine || [];
      if (esiti.every(e => e === 'manca') && !o.length && !Object.keys(d.scelte).length) return dico('Comincia dalle pagine: scegli chi usa la prima.');
      const primo = o.findIndex((k, i) => k !== i), stato = [['no', 'manca', 'si'].find(e => esiti.includes(e)) || 'ok', primo >= 0 ? 'no' : o.length < att.passaggi.length ? 'manca' : 'ok', ...att.domande.map((q, i) => q.opzioni[d.scelte[i + 2]]?.esito || 'manca')];
      d.segno = {}; stato.forEach((e, q) => { if (TONO[e]) d.segno[q] = TONO[e]; }); esiti.forEach((e, i) => { if (TONO[e]) d.segno['p' + i] = TONO[e]; });
      if (primo >= 0) d.segno['o' + o[primo]] = 'male';
      if (stato.includes('no') && stato[d.q] !== 'no') d.q = stato.indexOf('no');
      if (d.q === 0 && stato[0] === 'no' && esiti[d.pag || 0] !== 'no') d.pag = esiti.indexOf('no');
      disegna(); pulsanti(); illumina();
      const p = att.pagine[d.pag || 0], quante = e => esiti.filter(x => x === e).length;
      if (stato[d.q] === 'no') return esito('no', d.q === 0 ? `<b>${esc(p.t)}.</b> ${esc(p.no)}${quante('no') > 1 ? ` Poi guarda le altre in rosso: ${quante('no') - 1}.` : ''}`
        : d.q === 1 ? `<b>${primo ? `Fino al numero ${primo} va bene.` : 'Riparti dal primo.'}</b> ${esc(att.passaggi[primo].no)}` : 'Questa scelta crea un problema: la spiegazione è sotto le risposte.');
      const restano = [stato[0] === 'manca' && 'le pagine', stato[1] === 'manca' && 'i passaggi', stato.slice(2).includes('manca') && 'le domande'].filter(Boolean);
      if (restano.length) return esito('manca', `<b>Fin qui va bene.</b> Da completare: ${restano.join(', ')}.`);
      const note = att.pagine.filter((_, i) => esiti[i] === 'si').map(v => esc(v.t));
      esito(note.length ? 'si' : 'ok', `<b>Il progetto regge.</b> ${note.length ? `Da motivare tra le ipotesi: ${note.join(', ')}. ` : ''}Lo ritrovi nel Riepilogo. ${esc(att.poi)}`);
    },
    sql() {
      const testo = $('editor').value;
      conSql(SQL => {
        const r = att.modo === 'ddl' ? C.verificaTabelle(SQL, T, att, testo) : C.verificaQuery(SQL, T, att, testo);
        if (r.create && r.esito !== 'manca') aggiornaMie(r.create);
        esito(r.esito, `${r.esito === 'ok' ? '<b>Corretto.</b> ' : r.esito === 'si' ? '<b>Accettabile.</b> ' : ''}${esc(r.m)}${r.altri ? ` Poi ${r.altri === 1 ? 'c’è un altro controllo che non passa' : `ci sono altri ${r.altri} controlli che non passano`}.` : ''}`, r.esito !== 'manca');
      });
    },
    php() {
      conPhp(att.prove, (fatti, testo) => {
        const r = C.verificaPhp(att, testo, fatti);
        esito(r.esito, `${r.esito === 'ok' ? '<b>Corretto.</b> ' : r.esito === 'si' ? '<b>Funziona.</b> Da migliorare: ' : ''}${esc(r.m)}`);
      });
    },
    quesiti() {
      const d = dati(), s = Object.keys(d.scelte), sento = d.sento || {}, n = v => v.map(i => att.voci[i].n).join(' e ');
      const salta = q => { d.q = q; disegna(); pulsanti(); };
      const daLeggere = att.voci.findIndex((_, i) => sento[i] == null);
      if (daLeggere >= 0) { salta(daLeggere); return dico(`Prima di scegliere leggili tutti: qui di’ come ti senti sul quesito ${att.voci[daLeggere].n}.`); }
      salta(att.voci.length);
      if (s.length < att.quanti) return dico(`Scegli ${att.quanti} quesiti.`);
      const duri = s.filter(i => sento[i] === 2), facili = att.voci.map((_, i) => String(i)).filter(i => !s.includes(i) && sento[i] === 0);
      if (duri.length && facili.length) return esito('si', `<b>Pensaci ancora.</b> Hai scelto il ${n(duri)}, che non sapresti iniziare, e lasciato il ${n(facili)}, che sai fare. Se hai un motivo, scrivilo.`);
      esito('ok', duri.length ? `<b>Scelta fatta.</b> Il ${n(duri)} è da preparare: comincia a studiarlo adesso.` : '<b>Scelta coerente con come ti senti.</b> All’esame segna subito i due quesiti e i minuti che dai a ognuno.');
    },
    tempo() {
      const d = dati(), tot = d.minuti.reduce((a, b) => a + b, 0);
      if (!tot) return dico('Distribuisci prima i minuti.');
      const corti = att.voci.filter((v, i) => d.minuti[i] < v.min);
      if (tot > T.minuti) return esito('no', `Il piano supera le 6 ore di ${tot - T.minuti} minuti.`);
      d.segno = {}; corti.forEach(v => { d.segno[att.voci.indexOf(v)] = 'male'; }); disegna(true);
      if (corti.length) return esito('no', `<b>${esc(corti[0].t)}.</b> ${esc(corti[0].m)}${corti.length > 1 ? ' Guarda anche le altre voci in rosso.' : ''}`);
      esito(tot === T.minuti ? 'ok' : 'si', tot === T.minuti ? 'Il piano regge. All’esame scrivi l’ora di fine accanto a ogni fase.' : `Il piano regge e lascia ${T.minuti - tot} minuti liberi: assegnali alla parte in cui ti senti meno sicuro.`);
    },
    valuta() {
      const d = dati();
      if (Object.keys(d.scelte).length < att.voci.length) { d.q = att.voci.findIndex((_, i) => d.scelte[i] == null); disegna(); pulsanti(); illumina(); return dico('Indica un livello per ogni indicatore: qui manca.'); }
      const min = Math.min(...Object.values(d.scelte)), v = att.voci.filter((_, i) => d.scelte[i] === min);
      esito('ok', min === 2 ? 'Ti senti sicuro su tutto. Prova a spiegare lo schema a voce, senza guardarlo.' : `<b>Comincia da: ${v.map(x => esc(x.t.toLowerCase())).join(', ')}.</b> Il consiglio è sotto ogni indicatore. Poi apri il Riepilogo e copia il tuo lavoro.`);
    }
  };
  function valutaVoci(voci) {
    const d = dati(), r = voci.map(([k, v, nome]) => ({ k, nome, ...C.valutaVoce(v, d.scelte[k]) }));
    const n = e => r.filter(x => x.esito === e);
    if (n('manca').length === r.length) return dico('Fai prima almeno una scelta.');
    d.segno = {}; r.forEach(x => { if (TONO[x.esito]) d.segno[x.k] = TONO[x.esito]; });
    if (att.guidata) { // la spiegazione sta sotto la parola: qui solo il conto
      const no = n('no'), bene = r.length - no.length - n('manca').length, fatte = r.length - n('manca').length;
      if (no.length && !no.some(x => x.k === d.q)) d.q = no[0].k;
      disegna(); illumina();
      const resta = n('manca').length ? ` Da completare: ${n('manca').length}.` : '';
      if (no.length) return esito('no', `<b>${bene} su ${fatte}.</b> ${no.length > 2 ? `Ripensa ai ${no.length} numeri segnati in rosso` : `Ripensa a: ${no.map(x => esc(x.nome)).join(', ')}`}. La spiegazione è sotto le risposte.${resta}`);
      if (resta) return esito('manca', `<b>Fin qui va bene: ${bene} su ${fatte}.</b>${resta}`);
      return esito(n('si').length ? 'si' : 'ok', n('si').length ? `<b>Va bene.</b> ${att.accettato ? esc(att.accettato) : `Da motivare tra le ipotesi: ${n('si').map(x => esc(x.nome)).join(', ')}.`}` : '<b>Tutto coerente con la traccia.</b> ' + esc(att.poi));
    }
    disegna(true);
    const riga = x => `<li>${esc(x.nome)}: ${esc(x.m)}</li>`;
    const bene = n('ok').length + n('si').length;
    if (bene === r.length) return esito(n('si').length ? 'si' : 'ok', n('si').length ? `Va bene, con queste note:<ul>${n('si').map(riga).join('')}</ul>` : 'Tutto coerente con la traccia.');
    esito('no', `<b>${bene} su ${r.length}.</b> ${n('manca').length ? `Da completare: ${n('manca').length}. ` : ''}${n('no').length ? `Ripensa a:<ul>${n('no').map(riga).join('')}</ul>` : ''}${n('si').length ? `Da motivare:<ul>${n('si').map(riga).join('')}</ul>` : ''}`);
  }
  function verifica() { VERIFICHE[att.tipo](); }
  $('verifica').onclick = verifica;

  /* ---------- aiuti e soluzioni ---------- */
  $('aiuto').onclick = () => {
    const d = dati(), n = att.aiuti.length;
    d.giro = (d.giro || 0) >= n ? 1 : (d.giro || 0) + 1; // dopo l’ultimo si ricomincia dal primo
    d.aiuti = Math.max(d.aiuti, d.giro);
    dico(`<b>Aiuto ${d.giro}.</b> ${esc(att.aiuti[d.giro - 1])}`, 'forse'); salva(); pulsanti();
  };
  function aiutiLeggi() { // Le domande guida nascono da ciò che manca davvero.
    const r = C.valutaEvidenze(L, S.segni);
    const d = [...new Set([...r.mancano, ...r.altroColore].map(m => T.bersagli[m.id]))].filter(Boolean);
    return d.length ? d.slice(0, 3) : ['Hai già trovato tutto: premi Verifica.'];
  }
  // Prima della soluzione ci si ferma a pensare: serve un secondo clic, ogni volta.
  // Anche una query o una pagina eseguita è un tentativo, non solo Verifica.
  function provato() { const d = dati(); if (d.testo?.trim() && !d.tentativi) { d.tentativi = 1; salva(); pulsanti(); } }
  const PRIMA = () => att.tipo === 'php' ? 'Scrivi la pagina e premi Esegui o Verifica, anche se non sei sicuro.' : att.modo === 'query' ? 'Scrivi la tua query e premi Esegui o Verifica, anche se non sei sicuro.' : att.modo === 'ddl' ? 'Scrivi almeno una tabella e premi Verifica, anche se non sei sicuro.' : 'Dai una risposta e premi Verifica, anche se non sei sicuro.';
  $('soluzione').onclick = () => {
    if (!dati().tentativi) return dico(`<b>Prima prova tu.</b> ${PRIMA()} Poi la soluzione si apre.`, 'forse');
    const d = dati(), resta = (att.aiuti || []).length - (d.aiuti || 0);
    finestra('Vuoi davvero aprirla?', `<p class="forte-testo">All’esame questo pulsante non c’è.</p><p>${S.fatte[att.id] ? 'Qui sei già arrivato in fondo. Prima di guardarla, prova a rispiegare a voce le tue scelte.' : 'Se la guardi adesso, ti sembrerà facile. Se ci arrivi con la tua testa, te la ricorderai. Prova ancora una volta, anche sbagliando.'}</p>${resta > 0 && !S.fatte[att.id] ? `<p>${resta === 1 ? 'Hai ancora un aiuto' : `Hai ancora ${resta} aiuti`} da aprire: comincia da lì.</p>` : ''}<div class="gruppo"><button type="button" id="riprovo" class="forte">Ci riprovo</button><button type="button" id="mostraSol">Mostra la soluzione</button></div>`, 'sicuro');
    $('riprovo').onclick = () => $('finestra').close(); $('riprovo').focus();
    $('mostraSol').onclick = () => { $('finestra').close(); mostraSoluzione(); };
  };
  // La soluzione è sempre quella del punto aperto: gli altri restano da scoprire.
  const anche = v => Object.entries(v.accetta || {}).map(([x, m]) => `<p><b>In alternativa, ${esc(x)}.</b> ${esc(m)}</p>`).join('');
  const partecipa = c => {
    const [min, max] = c.split(','), volte = max === 'N' ? 'anche molte volte' : max === '1' ? 'al massimo una volta' : `al massimo ${{ 2: 'due', 3: 'tre' }[max] || max} volte`;
    return c === '1,1' ? 'partecipa sempre, una volta sola' : min === '0' ? `può non partecipare, oppure partecipare ${volte}` : `partecipa sempre, ${volte}`;
  };
  const SOLUZIONI = { // [titolo, contenuto]
    evidenzia() {
      const n = passo(), [tipo, titolo] = PASSI[n], una = '<p>Un’analisi possibile. Altre evidenziazioni possono andare bene, se sai spiegarle.</p>';
      if (!n) return ['passo 1', '<p>Qui si legge soltanto: non c’è niente da trovare. Prova a dire in una frase di che cosa parla la traccia.</p>'];
      const segna = t => esc(t).replace(/\{([eavr]):[\w-]+\|([^}]+)\}/g, (_, c, x) => !tipo || c === tipo ? `<span class="c-${c}">${x}</span>` : x);
      return [tipo ? titolo : 'tutta l’analisi', una + T.testo.filter(p => !tipo || p.t.includes(`{${tipo}:`)).map(p => `<p>${p.n ? `<b>${esc(p.n)}</b> ` : ''}${segna(p.t)}</p>`).join('')];
    },
    abbina() {
      const v = att.voci[dati().q || 0], righe = att.schema ? (v.metti?.[v.ok] || []).map(([n, c]) => `<li>${n} (…, ${c})</li>`).join('') : '';
      return [v.t, `<p class="risposta">${esc(v.ok)}</p><p>${esc(v.bene || '')}</p>${righe ? `<ul class="schema">${righe}</ul><p>In grassetto le chiavi primarie, in corsivo le chiavi esterne.</p>` : ''}${anche(v)}`];
    },
    scelte() { // tutte le scelte che reggono, con un esempio scritto
      const q = att.domande[dati().q];
      if (!q) return ['la tua ipotesi', '<p>Questa ipotesi è tua: qui non c’è una soluzione da confrontare. Controlla che dica che cosa hai deciso e perché.</p>'];
      const reggono = q.opzioni.filter(o => o.esito !== 'no');
      return [`ipotesi ${dati().q + 1}`, `<p class="forte-testo">${esc(q.t)}</p><p>${reggono.length === 1 ? 'Questa scelta regge.' : 'Più di una scelta regge.'} Conta che tu scriva quale e perché.</p>` + reggono.map(o => `<h3>${esc(o.t)}</h3><p>${esc(o.e)}</p>${o.esempio ? `<blockquote>${esc(o.esempio)}</blockquote>` : ''}`).join('')];
    },
    er() {
      const a = att.associazioni[dati().q || 0];
      return [a.id, `<div class="scorrix disegno pezzo">${svgEr({}, '', a)}</div>` + a.rami.map(x => `<p><b>${x.e} (${x.ok[0]}):</b> ${partecipa(x.ok[0])}.</p>${Object.entries(x.accetta || {}).map(([c, m]) => `<p><b>In alternativa, (${c}).</b> ${esc(m)}</p>`).join('')}`).join('') + (a.consiglio ? `<p>${esc(a.consiglio)}</p>` : '')];
    },
    reti() {
      const gruppi = T.reti.gruppi.map(([l, m]) => [l.filter(id => tipiIp().includes(id) && !senzaIp(id)), m]).filter(x => x[0].length);
      return ['come dividere la rete', `<p>${esc(T.reti.premessa)} Una divisione possibile:</p>${gruppi.map(([l, m]) => `<p><b>${esc(l.map(nomeApp).join(', '))}.</b> ${esc(m)}</p>`).join('')}<p><b>In alternativa, una rete unica.</b> ${esc(T.reti.unica)}</p>`];
    },
    indirizzi() {
      const d = dati(), v = att.voci[d.q]; if (!v?.chi.length) return ['gli indirizzi', '<p>L’esempio dipende dalle tue reti. Prima scegli in «Reti» chi ne fa parte.</p>'];
      const k = 10 * (d.q + 1), m = ['DHCP', 'Fissi', 'Prenotati', 'Misti'].find(x => valutaModo(v.chi, x).esito === 'ok') || 'Misti';
      return [v.t, `<p>Un esempio. Il tuo può usare altri numeri ed essere giusto.</p><p class="risposta">VLAN ${k}, 10.1.${k}.0/24, gateway 10.1.${k}.1, ${m === 'DHCP' ? m : m.toLowerCase()}</p><p>${esc(valutaModo(v.chi, m).m)} Il numero della VLAN torna nell’indirizzo: così si riconosce a colpo d’occhio.</p>`];
    },
    apparati: () => ['gli apparati', `${att.scelte.filter(a => !a.no).map(a => `<p><b>${esc(a.t || a.id)}.</b> ${esc(a.m)}${a.senza ? ' ' + esc(a.senza) : ''}</p>`).join('')}<h3>Qui non servono</h3>${att.scelte.filter(a => a.no).map(a => `<p><b>${esc(a.t || a.id)}.</b> ${esc(a.m)}</p>`).join('')}`],
    rete() {
      const a = att.apparati[dati().q]; if (!a) return ['la prova', '<p>Qui non c’è una risposta da scoprire. Fai partire le prove e guarda dove si fermano i dati.</p>'];
      const k0 = consigliata(a), [x, c] = k0.split('|');
      return [eti(a.id), `<div class="scorrix disegno rete pezzo">${svgRete(a)}</div><p class="risposta">${esc(x)}, con ${esc(inFrase(c))}</p><p>${esc(k0 === a.ok ? a.bene : a.accetta[k0])}</p>${Object.entries(a.accetta || {}).filter(([k]) => k !== k0 && (k.split('|')[0] === tipo(a.id) ? quantiApp(tipo(a.id)) > 1 : nodo(k.split('|')[0]))).map(([k, m]) => `<p><b>In alternativa, ${esc(k.split('|')[0] + ' con ' + inFrase(k.split('|')[1]))}.</b> ${esc(m)}</p>`).join('')}`];
    },
    progetto() {
      const d = dati();
      if (d.q === 1) return ['i passaggi', `<p class="forte-testo">${esc(att.titoloPassaggi)}</p><ol>${att.passaggi.map(x => `<li>${esc(x.t)}</li>`).join('')}</ol>`];
      if (d.q > 1) { const q = att.domande[d.q - 2]; return [`domanda ${d.q - 1}`, `<p class="forte-testo">${esc(q.t)}</p>` + q.opzioni.filter(o => o.esito !== 'no').map(o => `<h3>${esc(o.t)}</h3><p>${esc(o.e)}</p>`).join('')]; }
      const v = att.pagine[d.pag || 0];
      return [`pagina «${v.t}»`, `<p>${esc(v.d)}</p><p class="risposta">La usa: ${esc(v.ok)}</p><p>${esc(v.bene)}</p>${anche(v)}`];
    },
    tabella() {
      const v = att.voci[dati().q], c = att.colonne[+!!dati().scrivi], r = v[c.k];
      return [v.t, `<p class="risposta">${esc(c.t)}: ${esc(r.ok)}</p><p>${esc(r.bene)}</p>${anche(r)}`];
    },
    calcolo() {
      if (senzaApparati()) return ['il conto', '<p>Prima scegli gli apparati: il conto dipende da quanti sono.</p>'];
      const v = att.voci[dati().q], c = conto(att, true), x = c.x(v.id);
      return [v.t, `<p>${esc(v.formula)}</p><p class="risposta">${esc(v.svolgi(c, x))}</p><p>${v.campi.map(f => `${esc(f.t)}: ${scriviNumero(x[f.k])}. `).join('')}Dove non hai ancora scritto una stima c’è un esempio. ${esc(v.perche || '')}</p>`];
    },
    percorsi() {
      const v = att.voci[dati().q], p = v.passi.filter(x => !x.no);
      return [v.t, `<ol>${p.map(x => `<li>${esc(x.t)}</li>`).join('')}</ol>${p.filter(x => x.senza).map(x => `<p>${esc(x.senza)}</p>`).join('')}<h3>Da evitare</h3>${v.passi.filter(x => x.no).map(x => `<p><b>${esc(x.t)}.</b> ${esc(x.no)}</p>`).join('')}`];
    },
    tempo: () => [att.nome, '<p>Una divisione possibile:</p><table><tbody>' + att.voci.map(v => `<tr><td style="white-space:normal">${esc(v.t)}</td><td>${v.v} min</td></tr>`).join('') + '</tbody></table>'],
    sql: () => [att.nome, `<p>Una soluzione possibile. La tua può essere diversa e giusta.</p><pre>${esc(att.soluzioneSql)}</pre>${att.commento || ''}`],
    php: () => [att.nome, `<p>${att.premessa || 'Una pagina completa, in PHP. Controlla l’accesso, usa query preparate e mostra il risultato.'}</p><pre>${esc(att.soluzioneCodice)}</pre>${att.commento || ''}`]
  };
  function mostraSoluzione() {
    const [titolo, h] = SOLUZIONI[att.tipo]();
    const seguite = cambia(T.fasi[S.fase].attivita[S.qui]) && (att.tipo === 'er' || att.schema) ? attIpotesi().domande.filter(q => q.comune).map(q => sceltaIpotesi(q)?.breve).filter(Boolean) : [];
    finestra('Soluzione: ' + titolo, (seguite.length ? `<p>Segue le tue ipotesi: ${seguite.join(', ')}.</p>` : '') + h);
  }
  // Per tools/soluzione.cjs: lo schema intero, o tutte le tabelle, dell'attività aperta.
  window.soluzioneIntera = () => att.tipo === 'er' ? svgEr({}, '', true) : tabelleDa(att.voci.map(v => v.ok)) + '<p>In grassetto le chiavi primarie, in corsivo le chiavi esterne.</p>';

  /* ---------- riepilogo, tracce, tema, ricomincia ---------- */
  function riepilogo() {
    const righe = [], tutte = elenco();
    righe.push(`${T.titolo}: ${T.sottotitolo}`, `Attività completate: ${tutte.filter(x => S.fatte[x.a.id]).length} su ${tutte.length}`);
    tutte.forEach(({ a }) => {
      const d = S.att[a.id]; if (!d) return;
      if (a.ipotesi) { const h = [...a.domande.keys(), 'altra'].map(i => (d.testi[i] || '').trim()).filter(Boolean); if (h.length) righe.push('', 'Le mie ipotesi', ...h.map(x => '- ' + x)); }
      if ((a.tipo === 'sql' || a.tipo === 'php') && (d.testo || '').trim()) righe.push('', a.nome, d.testo.trim());
      if (a.tipo === 'progetto' && (d.mappa || d.ordine?.length)) {
        righe.push('', 'Il mio progetto web', ...a.destinatari.map(x => [x, a.pagine.filter((_, i) => d.mappa?.[i] === x).map(v => v.t)]).filter(x => x[1].length).map(([x, v]) => `- ${x}: ${v.join(', ')}`));
        (d.ordine || []).forEach((k, i) => righe.push(`${i + 1}. ${a.passaggi[k].t}`));
      }
      if (a.tipo === 'apparati' && Object.keys(d.scelte).length) righe.push('', a.riepilogo || 'Gli apparati', ...a.scelte.filter(x => d.scelte[x.id]).map(x => `- ${x.t || x.id}${x.max > 1 ? ': ' + quantiApp(x.id, a) : ''}`));
      if (a.tipo === 'indirizzi') { const l = a.voci.filter(v => v.chi.length); if (l.length) righe.push('', 'Le reti e gli indirizzi', ...l.map(v => `- ${v.t} (${v.chi.map(id => voce(id, a.scelta).t || id).join(', ')}): ${[v.dati.vlan && 'VLAN ' + v.dati.vlan.trim(), v.dati.rete?.trim(), v.dati.gw && 'gateway ' + v.dati.gw.trim(), v.dati.modo].filter(Boolean).join(', ') || 'indirizzi da scrivere'}`)); }
      if (a.tipo === 'rete' && d.dove) righe.push('', 'I collegamenti', ...a.apparati.filter(x => d.dove[x.id]).map(x => `- ${eti(x.id, a.scelta)}: ${eti(d.dove[x.id], a.scelta)}${d.canale?.[x.id] ? ', ' + d.canale[x.id] : ''}`));
      if (a.tipo === 'tabella' && d.celle) righe.push('', a.riepilogo, ...a.voci.filter(v => d.celle[v.id]).map(v => `- ${v.t}: ${a.colonne.map(c => d.celle[v.id][c.k]).filter(Boolean).join(', ')}`));
      if (a.tipo === 'calcolo' && d.num) righe.push('', a.riepilogo, ...a.voci.filter(v => d.num[v.id]).map(v => `- ${v.t}: ${[...v.campi, { k: 'ris', t: v.ris.t }].filter(c => d.num[v.id][c.k]).map(c => `${minuscolo(c.t)} ${d.num[v.id][c.k]}${c.k === 'ris' ? ' ' + v.ris.u : ''}`).join(', ')}`));
      if (a.tipo === 'percorsi' && d.ordini) a.voci.filter(v => d.ordini[v.id]?.length).forEach(v => righe.push('', `${a.riepilogo}: ${v.t.toLowerCase()}`, ...d.ordini[v.id].map((k, i) => `${i + 1}. ${v.passi[k].t}`)));
      if (a.tipo === 'quesiti' && Object.keys(d.scelte).length) righe.push('', 'Quesiti scelti: ' + Object.keys(d.scelte).map(i => a.voci[i].n).join(', '), ...(d.testo ? [d.testo] : []));
      if (a.tipo === 'tempo' && d.minuti?.some(Boolean)) righe.push('', 'Il mio piano', ...a.voci.map((v, i) => `- ${v.t}: ${d.minuti[i]} min`));
      if (a.tipo === 'valuta' && Object.keys(d.scelte).length) righe.push('', 'Come mi valuto', ...a.voci.map((v, i) => `- ${v.t}: ${a.livelli[d.scelte[i]] || 'da indicare'}`));
    });
    const usati = tutte.filter(x => S.att[x.a.id]?.aiuti).map(x => `${x.a.nome} (${S.att[x.a.id].aiuti})`);
    if (usati.length) righe.push('', 'Aiuti aperti: ' + usati.join(', '));
    return righe.join('\n');
  }
  async function scaricaSoluzione() {
    const file = `tracce/${T.id}-soluzione.pdf`, nome = `soluzione-${T.id}.pdf`;
    try {
      // Dentro l’anteprima di Claude il salvataggio passa dal visualizzatore; sul sito basta un collegamento.
      const salva = window.claude?.use && await window.claude.use('downloads');
      if (salva) { const r = await fetch(file); if (!r.ok) throw new Error('file'); await salva.save({ filename: nome, data: await r.blob() }); return; }
      const a = document.createElement('a'); a.href = file; a.download = nome; a.target = '_blank'; document.body.append(a); a.click(); a.remove();
    } catch (e) { if (e?.code !== 'declined' && $('notaPdf')) $('notaPdf').textContent = 'Il PDF non si è scaricato. Riprova tra poco.'; }
  }
  // In locale (file o localhost) il docente scarica sempre la soluzione; sul sito si sblocca a prova completata.
  const inLocale = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  $('riepilogoBtn').onclick = () => {
    const resta = mancano(), chiusa = resta.length && !inLocale;
    finestra('Riepilogo', `<p>Il lavoro resta salvato in questo browser. Copialo se vuoi conservarlo altrove.</p><div class="gruppo"><button type="button" id="copia">Copia il testo</button>${haPdf() ? `<button type="button" id="scarica"${chiusa ? ' disabled' : ''}>Scarica la soluzione (PDF)</button>` : ''}</div>${haPdf() ? `<p id="notaPdf" role="status">${resta.length && inLocale ? 'Sei in locale: la soluzione è già aperta per la prova. Sul sito si sblocca solo a prova completata.' : resta.length ? `La soluzione si sblocca a prova completata. ${resta.length === 1 ? 'Manca' : 'Mancano'}: ${esc(resta.join(', '))}.` : 'Hai completato la prova: la soluzione è pronta da scaricare e confrontare con la tua.'}</p>` : ''}<pre id="testoRiepilogo" style="white-space:pre-wrap"></pre>`);
    $('testoRiepilogo').textContent = riepilogo();
    if ($('scarica')) $('scarica').onclick = scaricaSoluzione;
    $('copia').onclick = async () => {
      try { await navigator.clipboard.writeText($('testoRiepilogo').textContent); $('copia').textContent = 'Copiato'; }
      catch (e) { getSelection().selectAllChildren($('testoRiepilogo')); $('copia').textContent = 'Testo selezionato: copialo'; }
    };
  };
  $('ricomincia').onclick = () => {
    finestra('Ricominciare?', `<p>«${esc(att.nome)}» cancella solo il lavoro di questa attività. «Tutta la prova» cancella tutto.</p><div class="gruppo"><button type="button" id="r1">${esc(att.nome)}</button><button type="button" id="r2">Tutta la prova</button></div>`);
    $('r1').onclick = () => { delete S.att[att.id]; delete S.fatte[att.id]; if (att.tipo === 'evidenzia') { S.segni = {}; S.passo = 0; S.letto = false; colora(); } $('finestra').close(); vai(S.fase, S.qui); };
    $('r2').onclick = () => { S = nuovo(); mie = []; colora(); $('finestra').close(); vai(0, 0); };
  };
  /* ---------- finestra delle prove ---------- */
  let filtro = 'Tutte';
  function avanzamento(t) {
    let s = null;
    try { s = JSON.parse(localStorage.getItem('domecose-traccia-' + t.id)); } catch (e) {}
    const n = Object.values(s?.fatte || {}).filter(Boolean).length;
    return n >= t.attivita ? 'Completata' : n ? `${n} di ${t.attivita}` : s ? 'Riprendi' : 'Inizia';
  }
  function rigaProva(t) {
    const chi = `${t.indirizzo ? t.indirizzo + ', ' : ''}${t.materie.join(' e ')}`, nome = `${chi} ${t.anno}`, testo = `<b>${esc(t.tema || 'Traccia del ' + t.anno)}</b><span>${esc(chi)}</span>`;
    return `<li>${t.id ? `<a class="prova" href="#${t.id}"${T && t.id === T.id ? ' aria-current="true"' : ''}><span class="prova-testo">${testo}</span><span class="stato pronta">${avanzamento(t)}</span></a>`
      : `<div class="prova"><span class="prova-testo">${testo}</span><span class="stato">In preparazione</span></div>`}<a class="pdf" href="${esc(t.pdf)}" target="_blank" rel="noopener" aria-label="PDF ufficiale: ${esc(nome)}" title="Apri il PDF ufficiale"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11V3.5h9.5L19 8v3M14.5 3.5V8H19M5 20.5h14"/><text x="12" y="18.3" text-anchor="middle" font-size="7.6" font-weight="700" font-family="Arial,sans-serif" fill="currentColor" stroke="none">PDF</text></svg></a></li>`;
  }
  function disegnaProve() {
    const scelte = INDICE_TRACCE.filter(t => filtro === 'Tutte' || (filtro === 'SIA' ? t.indirizzo === 'SIA' : t.materie.includes(filtro))), anni = [...new Set(scelte.map(t => t.anno))].sort((a, b) => b - a);
    $('prove').innerHTML = anni.map(a => `<section><h3>${a}</h3><ul>${scelte.filter(t => t.anno === a).sort((x, y) => (x.indirizzo ? 1 : 0) - (y.indirizzo ? 1 : 0)).map(rigaProva).join('')}</ul></section>`).join('');
    $('prove').scrollTop = 0;
    document.querySelectorAll('#filtri button').forEach(b => b.setAttribute('aria-pressed', b.textContent === filtro));
  }
  function apriArchivio() {
    finestra('Tracce', `<div id="filtri" class="gruppo" role="group" aria-label="Materia o indirizzo">${['Tutte', 'Informatica', 'Sistemi e reti', 'SIA'].map(m => `<button type="button">${esc(m)}</button>`).join('')}</div><div id="prove" tabindex="-1"></div><p class="nota">Sessioni ordinarie, con i PDF ufficiali del Ministero. SIA: Sistemi informativi aziendali.</p>`, 'prove');
    $('filtri').onclick = e => { const b = e.target.closest('button'); if (b) { filtro = b.textContent; disegnaProve(); } };
    $('prove').onclick = e => { const a = e.target.closest('a.prova'); if (a && a.getAttribute('href') === '#' + T?.id) { e.preventDefault(); $('finestra').close(); } };
    disegnaProve();
    const qui = $('prove').querySelector('[aria-current]'), p = $('prove'); // si apre sulla prova in corso
    if (qui) p.scrollTop = qui.getBoundingClientRect().top - p.getBoundingClientRect().top - p.clientHeight / 2 + qui.offsetHeight / 2;
  };
  $('apriTracce').onclick = apriArchivio;
  function aggiornaIconaTema() {
    const chiaro = document.documentElement.dataset.theme === 'light';
    $('sole').setAttribute('display', chiaro ? 'none' : 'inline');
    $('luna').setAttribute('display', chiaro ? 'inline' : 'none');
    const pulsante = $('tema');
    pulsante.title = chiaro ? 'Passa al tema scuro' : 'Passa al tema chiaro';
    pulsante.setAttribute('aria-label', pulsante.title);
  }
  aggiornaIconaTema();
  $('tema').onclick = () => {
    const r = document.documentElement, scuro = r.dataset.theme !== 'light';
    r.dataset.theme = scuro ? 'light' : 'dark';
    aggiornaIconaTema();
    try { localStorage.setItem('domecose-home-theme', r.dataset.theme); } catch (e) {}
  };

  // Ogni prova si carica solo quando serve: con tante prove la pagina resta leggera.
  const caricaProva = id => TRACCE[id] ? Promise.resolve() : new Promise((si, no) => {
    const s = document.createElement('script');
    s.src = `tracce/${id}.js`; s.onload = si; s.onerror = () => { s.remove(); no(); };
    document.head.append(s);
  });
  async function apriTraccia() {
    const id = daHash();
    try { await caricaProva(id); } catch (e) {
      if (id !== daHash()) return;
      history.replaceState(null, '', '#home');
      naviga();
      return finestra('Prova non caricata', '<p>Controlla la connessione e riprova.</p>');
    }
    if (id !== daHash()) return; // nel frattempo è stata scelta un’altra prova
    try { localStorage.setItem('domecose-traccia-ultima', id); } catch (e) {}
    T = TRACCE[id]; nomiColori(); mie = []; L = C.leggiTesto(T); legaApparati(); carica();
    const leggi = T.fasi[0].attivita[0];
    if (leggi.tipo === 'evidenzia') Object.defineProperty(leggi, 'aiuti', { get: aiutiLeggi, configurable: true });
    const selettore = $('apriTracce');
    const anno = T.titolo.match(/\b\d{4}$/)?.[0];
    const materia = anno ? T.titolo.slice(0, -4).trim() : T.titolo;
    selettore.innerHTML = `<span class="materia-traccia">${esc(materia)}${anno ? ` <b>${anno}</b>` : ''}</span>
      <span class="titolo-traccia">${esc(T.sottotitolo)}</span>`;
    selettore.title = `Cambia traccia · ${T.titolo} · ${T.sottotitolo}`;
    selettore.setAttribute('aria-label', selettore.title);
    att = adattata(T.fasi[S.fase].attivita[S.qui]);
    disegnaColori(); disegnaTesto(); vai(S.fase, S.qui);
  }
  function home() {
    T = null;
    $('ingresso').scrollTop = 0;
    let ultimaProva;
    try { ultimaProva = localStorage.getItem('domecose-traccia-ultima'); } catch {}
    const prove = INDICE_TRACCE.filter(t => t.id).sort((a,b) => b.anno - a.anno);
    const prova = prove.find(t => t.id === ultimaProva) || prove[0];
    const stato = avanzamento(prova);
    const iniziata = stato !== 'Inizia';
    const info = !iniziata || stato === 'Riprendi' ? prova.attivita + ' attività' : stato;
    $('statoProva').textContent = prova.materie.join(' e ') + ' ' + prova.anno + ' · ' + info;
    $('nomeProva').textContent = prova.tema;
    $('entraProva').href = '#' + prova.id;
    $('entraProva').textContent = stato === 'Completata' ? 'Rivedi la prova' : iniziata ? 'Riprendi' : 'Inizia la prova';
  }
  $('archivioHome').onclick = apriArchivio;
  const schermo = $('schermo');
  schermo.hidden = !document.fullscreenEnabled;
  schermo.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { schermo.hidden = true; }
  };
  document.addEventListener('fullscreenchange', () => {
    schermo.title = document.fullscreenElement ? 'Esci da schermo intero' : 'Schermo intero';
    schermo.setAttribute('aria-label', schermo.title);
  });
  async function naviga(evento) {
    $('finestra').close();
    const id = daHash();
    document.body.classList.toggle('in-home', !id);
    document.querySelector(id ? '.testata' : '#ingresso header').append(schermo);
    if (id) {
      await apriTraccia();
      if (evento && id === daHash()) $('apriTracce').focus();
    } else {
      home();
      if (evento) $('titoloHome').focus();
    }
  }
  addEventListener('hashchange', naviga);
  naviga();
}
