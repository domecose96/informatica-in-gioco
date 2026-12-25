/* Il percorso: disegna le attività descritte nella traccia e salva i progressi nel browser. */
{
  'use strict';
  const C = window.Controlli, $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.TRACCE = window.TRACCE || {};
  const pronte = INDICE_TRACCE.filter(t => t.id).map(t => t.id);
  // Senza indicazioni nell'indirizzo si riapre l'ultima prova usata.
  const ultimaProva = () => { try { return localStorage.getItem('domecose-traccia-ultima'); } catch (e) { return null; } };
  const daHash = () => [location.hash.slice(1), ultimaProva()].find(id => pronte.includes(id)) || pronte[0];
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
    if (!versioni.has(k)) versioni.set(k, C.secondo(a, ip));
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
    return rifare;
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
  const PASSI = [
    ['', 'leggi senza fare nulla', 'Arriva fino in fondo: prima capisci la situazione, poi cerchi i pezzi. Quando hai letto tutto, vai avanti.'],
    ['e', 'le entità', 'Di chi e di che cosa vanno conservati i dati? Tocca quelle parole, poi vai avanti.'],
    ['a', 'gli attributi', 'Che cosa bisogna sapere di ogni entità? Nomi, codici, descrizioni, quantità.'],
    ['v', 'i vincoli', 'Dove dice quanti, almeno, al massimo, uno o più? Trascina su tutta l’espressione.'],
    ['r', 'le richieste', 'Che cosa devi consegnare o calcolare? Guarda soprattutto i punti numerati.'],
    ['', 'controlla', 'Rileggi gli appunti, correggi ciò che non ti convince, poi premi Verifica.']
  ];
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
    const d = dati(), t = att.pagine ? tappePr().map((_, q) => ({ q })) : att.associazioni ? att.associazioni.flatMap((a, q) => giusta(d, a) ? [{ q }, { q, scrivi: true }] : [{ q }]) : att.voci ? [...att.voci, ...(att.sento ? [0] : [])].map((_, q) => ({ q })) : att.domande.flatMap((_, q) => siScrive(d, q) ? [{ q }, { q, scrivi: true }] : [{ q }]).concat(att.libera ? [{ q: att.domande.length }] : []);
    return t[t.findIndex(x => x.q === d.q && !!x.scrivi === !!d.scrivi) + verso];
  }
  function vaiTappa({ q, scrivi }) { const d = dati(); d.q = q; d.scrivi = !!scrivi; salva(); disegna(); pulsanti(); invito(); illumina(); if (att.tipo === 'er') { inquadra(); spiegaEr(); } }
  function vaiPiano(n) { dati().passo = n; salva(); pulsanti(); invito(); illumina(); } // l’editor resta com’è
  // Progetto web: la mappa delle pagine, i passaggi in ordine, poi una domanda alla volta. Le scelte delle domande stanno al numero della loro tappa.
  const tappePr = () => [att.pagine[dati().pag || 0], { dove: att.dovePassaggi }, ...att.domande];
  const pezzi = () => att.pagine ? tappePr() : att.voci || att.domande || att.associazioni;
  // Schema E-R: le entità che lo studente ha collegato a un’associazione, e se sono quelle giuste.
  const collegate = (d, a) => d.collega?.[a.id] || (a.rami.some((_, i) => d.scelte[a.id + '.' + i]) ? a.rami.map(x => x.e) : []);
  const dentro = (d, a) => collegate(d, a).every(e => a.rami.some(x => x.e === e));
  const giusta = (d, a) => collegate(d, a).length === a.rami.length && dentro(d, a);
  const soloLettura = () => att.tipo === 'evidenzia' && passo() === 0 && !S.letto; // solo la prima volta: chi torna indietro rilegge senza blocchi
  function indicazione() {
    if (att.guidata) {
      const d = dati(), v = pezzi()[d.q];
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
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('finestra').open && !$('chiudiRiscontro').hidden) invito(); });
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
    $('colori').innerHTML = Object.entries({ e: 'Entità', a: 'Attributi', v: 'Vincoli', r: 'Richieste', x: 'Togli' }).map(([k, n]) =>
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
    invito(); illumina(); ultima = null; if (att.tipo === 'er') { inquadra(); spiegaEr(); }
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
      $('lavoro').innerHTML = testa() + `<div class="disegno"><button type="button" id="ripristina" class="icona ripristina" aria-label="Vedi tutto lo schema" title="Vedi tutto lo schema"${zoom ? '' : ' hidden'}><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg></button>${svgEr(d.scelte, a.id)}</div><div class="associazioni" role="group" aria-label="Associazione da completare">${att.associazioni.map(s => `<button type="button" data-ass="${s.id}" class="${segnoEr(d, s)}${giusta(d, s) && s.rami.every((_, i) => d.scelte[s.id + '.' + i]) ? ' piena' : ''}" ${premuto(s === a)}>${s.id}</button>`).join('')}</div><div class="rami${d.scrivi ? '' : att.entita.length > 6 ? ' entita fitta' : ' entita'}">${!d.scrivi ? att.entita.map(e => `<button type="button" data-ent="${e.id}" ${premuto(collegate(d, a).includes(e.id))}>${e.id}</button>`).join('') : a.rami.map((r, i) =>
        `<div class="ramo"><b id="ramo${i}">${esc(r.e)}</b><div class="gruppo" role="group" aria-labelledby="ramo${i}">${att.valori.map(v => `<button type="button" data-ramo="${a.id}.${i}" data-v="${v}" class="${(d.segno || {})[a.id + '.' + i] || ''}" ${premuto(d.scelte[a.id + '.' + i] === v)}>${v}</button>`).join('')}</div></div>`).join('')}</div>`;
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
    VISTE[att.tipo]();
    const n = $('lavoro').querySelector('.scorri'); if (n) n.scrollTop = y;
    const nd = $('lavoro').querySelector('.disegno'); if (nd) { nd.scrollLeft = dx[0]; nd.scrollTop = dx[1]; }
    const sch = $('lavoro').querySelector('.associazioni [aria-pressed=true]'); if (sch) sch.parentNode.scrollLeft = sch.offsetLeft - sch.parentNode.offsetLeft - 40;
    if (sel) $('lavoro').querySelector(sel)?.focus({ preventScroll: true });
  }
  /* ---------- appunti: le parole evidenziate, raccolte per colore ---------- */
  const SEZIONI = { e: ['Entità', 'Ciò di cui devi conservare dati.'], a: ['Attributi', 'Le caratteristiche di un’entità.'], v: ['Vincoli', 'Quantità, limiti e regole.'], r: ['Richieste', 'Ciò che devi consegnare o calcolare.'] };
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
  let appena = '', volo = 0; // l’entità appena aggiunta, e lo spostamento in corso dell’inquadratura
  // Mentre si collega si vede tutto ciò che è già disegnato; con minimo e massimo ci si avvicina all’associazione.
  function inquadra() {
    const d = dati(), a = att.associazioni[d.q];
    if (d.scrivi) return vola(vista(a));
    const xs = [a.x - a.w, a.x + a.w], ys = [a.y - 32, a.y + 32], fatte = att.associazioni.filter(x => collegate(d, x).length);
    fatte.forEach(x => { xs.push(x.x - x.w, x.x + x.w); ys.push(x.y - 32, x.y + 32); collegate(d, x).forEach(id => { const e = att.entita.find(y => y.id === id); xs.push(e.x - 65, e.x + 65); ys.push(e.y - 24, e.y + 24); }); });
    const x0 = Math.min(...xs) - 20, y0 = Math.min(...ys) - 20, w = Math.max(...xs) + 20 - x0, h = Math.max(...ys) + 20 - y0, W = Math.max(w, 420), H = Math.max(h, 180);
    vola(`${x0 - (W - w) / 2} ${y0 - (H - h) / 2} ${W} ${H}`);
  }
  let ultima = null; // l’inquadratura da cui si parte
  function vola(meta) {
    cancelAnimationFrame(volo); zoom = meta;
    const s = svgVivo(); if (!s) return;
    $('ripristina').hidden = false;
    const a = meta.split(' ').map(Number), da = ultima; ultima = a;
    if (!da || fermo.matches) return s.setAttribute('viewBox', meta);
    let t0 = 0;
    const passo = t => {
      t0 = t0 || t; const x = Math.min(1, (t - t0) / 420), k = 1 - Math.pow(1 - x, 3), v = da.map((n, i) => n + (a[i] - n) * k);
      const vivo = svgVivo(); if (!vivo || att.tipo !== 'er') return;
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
  function metti(v) { const s = svgVivo(); if (!s) return; cancelAnimationFrame(volo); ultima = v; zoom = v.map(n => Math.round(n * 10) / 10).join(' '); s.setAttribute('viewBox', zoom); const b = $('ripristina'); if (b) b.hidden = false; }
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
    const b = e.target.closest('button,[data-ass]'); if (!b) return;
    if (b.id === 'confronta') {
      const d = dati(); (d.confronto = d.confronto || {})[d.q] = d.confronto[d.q] || [];
      salva(); disegna(true); return scorri($('lavoro').querySelector('.scorri'), $('confronto'), () => {});
    }
    if (b.id === 'esegui') return att.tipo === 'php' ? eseguiPhp() : esegui();
    if (b.dataset.nota) return ritrova(b);
    if (b.id === 'ripristina') { vola(vista()); zoom = null; $('ripristina').hidden = true; return $('lavoro').querySelector('.associazioni [aria-pressed=true]')?.focus({ preventScroll: true }); }
    if (b.dataset.mia) return mostraMia(+b.dataset.mia);
    if (b.dataset.t) return tabella(b.dataset.t);
    if (b.id === 'nomi') { $('dati').innerHTML = nomiTabelle(); $('dati').scrollTop = 0; return; }
    if (b.dataset.caso) { dati().q = +b.dataset.caso; $('schede').querySelectorAll('[data-caso]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); salva(); return eseguiPhp(); }
    scegli(b);
  });
  $('lavoro').addEventListener('keydown', e => {
    const g = e.target.closest("g[data-ass]");
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const id = g.dataset.ass; scegli(g); $('lavoro').querySelector(`g[data-ass="${id}"]`)?.focus(); }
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
      if (r.trovati === r.totale) return esito('ok', 'Hai trovato tutto ciò che serve. Ora passa alle scelte.');
      const per = {};
      r.mancano.forEach(m => { const p = per[m.p] = per[m.p] || {}; p[m.tipo] = (p[m.tipo] || 0) + 1; });
      const nome = p => T.testo[p].n ? 'Punto ' + T.testo[p].n.replace(/[.)]/g, '') : 'Paragrafo ' + (+p + 1);
      const righe = Object.keys(per).map(p => `<li>${nome(p)}: ${Object.entries(per[p]).map(([t, n]) => quanti(n, C.NOMI[t], C.PLURALI[t])).join(', ')}</li>`).join('');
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
    progetto() {
      const d = dati();
      if (d.q === 1) return ['i passaggi', `<p class="forte-testo">${esc(att.titoloPassaggi)}</p><ol>${att.passaggi.map(x => `<li>${esc(x.t)}</li>`).join('')}</ol>`];
      if (d.q > 1) { const q = att.domande[d.q - 2]; return [`domanda ${d.q - 1}`, `<p class="forte-testo">${esc(q.t)}</p>` + q.opzioni.filter(o => o.esito !== 'no').map(o => `<h3>${esc(o.t)}</h3><p>${esc(o.e)}</p>`).join('')]; }
      const v = att.pagine[d.pag || 0];
      return [`pagina «${v.t}»`, `<p>${esc(v.d)}</p><p class="risposta">La usa: ${esc(v.ok)}</p><p>${esc(v.bene)}</p>${anche(v)}`];
    },
    tempo: () => [att.nome, '<p>Una divisione possibile:</p><table><tbody>' + att.voci.map(v => `<tr><td style="white-space:normal">${esc(v.t)}</td><td>${v.v} min</td></tr>`).join('') + '</tbody></table>'],
    sql: () => [att.nome, `<p>Una soluzione possibile. La tua può essere diversa e giusta.</p><pre>${esc(att.soluzioneSql)}</pre>${att.commento || ''}`],
    php: () => [att.nome, `<p>Una pagina completa, in PHP. Controlla l’accesso, usa query preparate e mostra il risultato.</p><pre>${esc(att.soluzioneCodice)}</pre>${att.commento || ''}`]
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
  $('riepilogoBtn').onclick = () => {
    const resta = mancano();
    finestra('Riepilogo', `<p>Il lavoro resta salvato in questo browser. Copialo se vuoi conservarlo altrove.</p><div class="gruppo"><button type="button" id="copia">Copia il testo</button>${haPdf() ? `<button type="button" id="scarica"${resta.length ? ' disabled' : ''}>Scarica la soluzione (PDF)</button>` : ''}</div>${haPdf() ? `<p id="notaPdf" role="status">${resta.length ? `La soluzione si sblocca a prova completata. ${resta.length === 1 ? 'Manca' : 'Mancano'}: ${esc(resta.join(', '))}.` : 'Hai completato la prova: la soluzione è pronta da scaricare e confrontare con la tua.'}</p>` : ''}<pre id="testoRiepilogo" style="white-space:pre-wrap"></pre>`);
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
    return n >= t.attivita ? 'Completata' : n ? `${n} di ${t.attivita}` : 'Inizia';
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
  $('apriTracce').onclick = () => {
    finestra('Tracce', `<div id="filtri" class="gruppo" role="group" aria-label="Materia o indirizzo">${['Tutte', 'Informatica', 'Sistemi e reti', 'SIA'].map(m => `<button type="button">${esc(m)}</button>`).join('')}</div><div id="prove" tabindex="-1"></div><p class="nota">Sessioni ordinarie, con i PDF ufficiali del Ministero. SIA: Sistemi informativi aziendali.</p>`, 'prove');
    $('filtri').onclick = e => { const b = e.target.closest('button'); if (b) { filtro = b.textContent; disegnaProve(); } };
    $('prove').onclick = e => { const a = e.target.closest('a.prova'); if (a && a.getAttribute('href') === '#' + T.id) { e.preventDefault(); $('finestra').close(); } };
    disegnaProve();
    const qui = $('prove').querySelector('[aria-current]'), p = $('prove'); // si apre sulla prova in corso
    if (qui) p.scrollTop = qui.getBoundingClientRect().top - p.getBoundingClientRect().top - p.clientHeight / 2 + qui.offsetHeight / 2;
  };
  $('tema').onclick = () => {
    const r = document.documentElement, scuro = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
    r.dataset.theme = scuro ? 'light' : 'dark';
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
    try { await caricaProva(id); } catch (e) { return finestra('Prova non caricata', '<p>Controlla la connessione e ricarica la pagina.</p>'); }
    if (id !== daHash()) return; // nel frattempo è stata scelta un’altra prova
    try { localStorage.setItem('domecose-traccia-ultima', id); } catch (e) {}
    T = TRACCE[id]; mie = []; L = C.leggiTesto(T); carica();
    const leggi = T.fasi[0].attivita[0];
    if (leggi.tipo === 'evidenzia') Object.defineProperty(leggi, 'aiuti', { get: aiutiLeggi, configurable: true });
    $('apriTracce').innerHTML = `${esc(T.titolo)}<i>: ${esc(T.sottotitolo)}</i>`; $('apriTracce').title = 'Scegli la traccia';
    att = adattata(T.fasi[S.fase].attivita[S.qui]);
    disegnaColori(); disegnaTesto(); vai(S.fase, S.qui);
  }
  addEventListener('hashchange', () => { if (pronte.includes(location.hash.slice(1))) { $('finestra').close(); apriTraccia(); } });
  apriTraccia();
}
