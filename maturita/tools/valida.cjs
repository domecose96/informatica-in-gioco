/* Controlla ogni traccia: node tools/valida.cjs. Con --testo <file> confronta anche il testo ufficiale. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const base = path.join(__dirname, '..');
global.window = global;
const C = require('../controlli.js');
vm.runInThisContext(fs.readFileSync(path.join(base, 'tracce/indice.js'), 'utf8'));
let errori = 0;
const prova = (ok, m) => { if (!ok) { errori++; console.log('ERRORE', m); } };
(async () => {
  const SQL = await require('../vendor/sql-wasm-inline.js')();
  const viste = new Set();
  for (const t of window.INDICE_TRACCE) {
    const nome = `${t.anno} ${t.indirizzo || ''}`;
    prova(t.materie?.length && (t.tema || !t.id), nome + ': riga incompleta');
    prova(/^https:\/\/www\.istruzione\.it\/.+\.pdf$/.test(t.pdf), nome + ': PDF non ufficiale');
    prova(!viste.has(t.pdf), nome + ': PDF ripetuto'); viste.add(t.pdf);
  }
  for (const { id, attivita, soluzione } of window.INDICE_TRACCE.filter(t => t.id)) {
    vm.runInThisContext(fs.readFileSync(path.join(base, `tracce/${id}.js`), 'utf8'));
    const T = window.TRACCE[id], L = C.leggiTesto(T);
    prova(T, id + ': manca');
    L.bersagli.forEach(b => prova(T.bersagli[b.id], `${id}: senza domanda guida ${b.id}`));
    Object.keys(T.bersagli).forEach(k => prova(L.bersagli.some(b => b.id === k), `${id}: domanda senza testo ${k}`));
    const tutti = {}; L.bersagli.forEach(b => b.posti.forEach(o => o.parole.forEach(k => tutti[k] = b.tipo)));
    prova(C.valutaEvidenze(L, tutti).trovati === L.bersagli.length, id + ': evidenze di riferimento');
    const att = T.fasi.flatMap(f => f.attivita);
    prova(!soluzione || fs.existsSync(path.join(base, `tracce/${id}-soluzione.pdf`)), id + ': manca il PDF della soluzione');
    prova(att.length === attivita, `${id}: nell’indice ${attivita} attività, nel percorso ${att.length}`);
    prova(new Set(att.map(a => a.id)).size === att.length, id + ': attività doppie');
    // Ogni attività si controlla con tutte le combinazioni di ipotesi, compresa «non ho ancora scelto».
    const temi = att.flatMap(a => a.ipotesi ? a.domande.filter(q => q.chiave) : []);
    temi.forEach(q => { const v = q.opzioni.map(o => o.valore); prova(q.opzioni.every(o => o.esito === 'no' ? !o.valore : o.valore && o.breve) && (!q.comune || v.includes(q.comune)), `${id}: valori dell’ipotesi ${q.chiave}`); });
    const combinazioni = temi.reduce((c, q) => c.flatMap(x => [undefined, ...q.opzioni.map(o => o.valore).filter(Boolean)].map(v => ({ ...x, [q.chiave]: v }))), [{}]);
    const condizioni = x => !x || typeof x !== 'object' ? [] : [x.se, x.solo].filter(y => y && typeof y === 'object' && !Array.isArray(y)).concat(Object.values(x).flatMap(condizioni));
    const versioni = att.flatMap(a => {
      if (a.tipo === 'evidenzia') return [[a, '']];
      condizioni(a).forEach(se => Object.entries(se).forEach(([k, v]) => prova(temi.find(q => q.chiave === k)?.opzioni.some(o => o.valore === v), `${id}/${a.id}: ipotesi inesistente ${k}=${v}`)));
      return [...new Map(combinazioni.map(ip => [JSON.stringify(C.secondo(a, ip)), [C.secondo(a, ip), Object.values(ip).filter(Boolean).join(', ')]]).reverse()).values()];
    });
    for (const [a, con] of versioni) {
      const chi = `${id}/${a.id}${con ? ` (${con})` : ''}`;
      prova(a.tipo === 'evidenzia' || a.aiuti?.length, chi + ': mancano gli aiuti');
      if (a.tipo === 'abbina') a.voci.forEach(v => { const o = v.opzioni || a.opzioni; prova(o.includes(v.ok) && Object.keys(v.accetta || {}).every(x => o.includes(x)), `${chi}: opzioni di ${v.t}`); });
      if (a.tipo === 'er') a.associazioni.forEach(s => s.rami.forEach(r => prova([...r.ok, ...Object.keys(r.accetta || {})].every(v => a.valori.includes(v)) && a.entita.some(e => e.id === r.e), `${chi}: ${s.id}`)));
      if (a.tipo === 'scelte') a.domande.forEach(q => prova(q.opzioni.some(o => o.esito === 'ok'), `${chi}: ${q.t}`));
      const punti = [a.dove, ...(a.piano || []).map(p => p[2]), ...(a.voci || []).map(v => v.dove)].filter(Boolean);
      prova(punti.every(d => L.bersagli.some(b => b.id === d)), `${chi}: punto del testo inesistente`);
      if (['sql', 'php', 'tempo'].includes(a.tipo)) prova(a.piano?.every(p => p[0] && p[1]), `${chi}: mancano i passi`);
      const reti = ['apparati', 'rete', 'reti', 'indirizzi'].includes(a.tipo); // attività delle tracce di Sistemi e reti
      if (a.tipo === 'rete') a.apparati.forEach(v => {
        prova(v.guida && v.bene && L.bersagli.some(b => b.id === v.dove), `${chi}: guida, spiegazione o punto del testo di ${v.id}`);
        [v.ok, ...Object.keys(v.accetta || {})].forEach(k => { const [d, c] = k.split('|'); prova(a.destinazioni.includes(d) && a.canali.includes(c), `${chi}: ${v.id}, collegamento ${k}`); });
      });
      if (a.tipo === 'tabella') a.voci.forEach(v => a.colonne.forEach(c => { const r = v[c.k], detti = [r?.ok, ...Object.keys(r?.accetta || {}), ...Object.keys(r?.no || {})].filter(Boolean); prova(r?.guida && r.bene && detti.every(o => c.opzioni.includes(o)) && (r.no?.[''] || c.opzioni.every(o => detti.includes(o))), `${chi}: ${v.t}, ${c.t}`); }));
      if (a.tipo === 'percorsi') a.voci.forEach(v => { const si = v.passi.filter(x => !x.no); prova(v.domanda && v.bene && si.every((x, i) => (!i || x.prima) && (x.senza || x.cerca)) && v.passi.slice(0, si.length).every(x => !x.no), `${chi}: passaggi di ${v.t}`); });
      if (a.tipo === 'calcolo') { // il conto d’esempio deve dare un numero, e le stime d’esempio essere accettate
        const conti = b => { const c = { n: () => 4, ip: {}, ha: () => false, scrivi: String, x: k => Object.fromEntries(b.voci.find(v => v.id === k).campi.map(f => [f.k, f.es])) }; c.r = k => b.voci.find(v => v.id === k).calcola(c, c.x(k)); c.di = (id, r, k) => { const o = conti(att.find(x => x.id === id)); return k ? o.x(r)[k] : o.r(r); }; return c; }, c = conti(a);
        a.voci.forEach(v => prova(c.r(v.id) > 0 && v.campi.every(f => !f.fuori?.(f.es, c)) && !v.stop?.(c, c.x(v.id), c.r(v.id)) && !v.nota?.(c, c.x(v.id), c.r(v.id)) && v.formula && v.svolgi(c, c.x(v.id)) && v.bene(c, c.x(v.id), c.r(v.id)), `${chi}: conto di ${v.t}`));
        prova(!a.quantita || att.some(x => x.id === a.quantita), `${chi}: quantita`);
      }
      if (['tabella', 'calcolo', 'percorsi'].includes(a.tipo)) prova(a.regge && a.poi && a.riepilogo, `${chi}: messaggi finali`);
      if (a.unaDi) prova(a.unaDi.every(([l, m]) => m && l.every(x => a.scelte.some(s => s.id === x))), `${chi}: unaDi`);
      if (a.fili) { const c = [...a.fissi || [], ...a.scelte].map(x => x.id); prova([...a.inizio, ...a.fili.flatMap(l => [l[0], ...l[1], ...(Array.isArray(l[2]) ? l[2] : [])])].every(x => c.includes(x)), `${chi}: apparato inesistente nei fili`); }
      if (a.tipo === 'rete') a.prove.forEach(p => prova([p.da, ...p.a].every(x => a.nodi.some(n => n.id === x)), `${chi}: prova ${p.t}`));
      if (a.tipo === 'apparati') a.scelte.forEach(v => prova(v.d && v.m && (v.no || (a.fili ? a.fili.some(l => l[0] === v.id) || a.fili.some(l => Array.isArray(l[2]) && l[2].includes(v.id) || l[3] === v.id) : att.find(x => x.id === a.rete)?.nodi.some(n => n.id === v.id))), `${chi}: ${v.id}`));
      if (['reti', 'indirizzi'].includes(a.tipo)) prova(T.reti?.assegna && T.reti.motiva && T.reti.gruppi && a.poi && att.some(x => x.id === a.rete && x.tipo === 'rete') && (a.tipo === 'reti' || a.sede && a.modi?.length), `${chi}: dati incompleti`);
      if (a.guidata && !['apparati', 'reti', 'indirizzi'].includes(a.tipo)) prova(a.unita, `${chi}: manca unita`);
      if (a.tipo === 'progetto') {
        a.pagine.forEach(v => prova(a.destinatari.includes(v.ok) && Object.keys(v.accetta || {}).every(x => a.destinatari.includes(x)) && v.no && v.d, `${chi}: pagina ${v.t}`));
        prova(a.passaggi.every(x => x.t && x.no) && L.bersagli.some(b => b.id === a.dovePassaggi), `${chi}: passaggi`);
        a.domande.forEach(q => prova(q.opzioni.some(o => o.esito === 'ok'), `${chi}: ${q.t}`));
      }
      if (a.guidata && !reti) [...(a.voci || a.domande || a.associazioni), ...(a.pagine || [])].forEach(v => {
        prova((v.guida || a.guida || a.colonne) && (a.guida || L.bersagli.some(b => b.id === v.dove)), `${chi}: guida o punto del testo di ${v.t || v.id}`);
        if (a.associazioni) prova(v.no, `${chi}: aiuto sul collegamento di ${v.id}`);
        if (a.tipo === 'abbina') prova(v.bene, `${chi}: spiegazione di ${v.t}`);
        if (v.metti) prova(v.opzioni.every(o => v.metti[o]), `${chi}: tabelle di ${v.t}`);
        else if (a.ipotesi) v.opzioni.forEach(o => prova(o.esito === 'no' || o.esempio, `${chi}: esempio per ${o.t}`));
      });
      if (a.tipo === 'tempo') prova(a.voci.reduce((s, v) => s + v.v, 0) === T.minuti, chi + ': minuti');
      if (a.modo === 'ddl') { const r = C.verificaTabelle(SQL, T, a, a.soluzioneSql); prova(r.esito === 'ok', `${chi}: ${r.m}`); }
      if (a.modo === 'query') {
        const v = q => C.verificaQuery(SQL, T, a, q);
        prova(v(a.soluzioneSql).esito === 'ok', `${chi}: soluzione ${v(a.soluzioneSql).m}`);
        (a.accetta || []).forEach(x => prova(v(x.sql).esito === (x.m ? 'si' : 'ok') && (!x.m || v(x.sql).m === x.m), `${chi}: accetta ${v(x.sql).m}`));
        (a.diagnosi || []).forEach(x => prova(v(x.sql).esito === 'no' && v(x.sql).m === x.m, `${chi}: diagnosi «${x.m}» dà «${v(x.sql).m}»`));
      }
    }
    const i = process.argv.indexOf('--testo');
    if (i > 0) {
      const norma = s => s.replace(/¹/g, '1').replace(/[’'“”"]/g, '').replace(/\s+/g, '').toLowerCase(), uff = norma(fs.readFileSync(process.argv[i + 1], 'utf8'));
      T.testo.forEach(p => prova(uff.includes(norma(p.t.replace(/\{\w:[\w-]+\|([^}]+)\}/g, '$1'))), `${id}: testo diverso: ${p.t.slice(0, 60)}`));
    }
    console.log(id, L.bersagli.length, 'bersagli,', att.length, 'attività,', versioni.length, 'versioni');
  }
  const guida = fs.readFileSync(path.join(__dirname, '../docenti/index.html'), 'utf8');
  INDICE_TRACCE.filter(t => t.id).forEach(t => prova(guida.includes(`href="../index.html#${t.id}"`) && guida.includes(t.tema), `${t.id}: manca nella guida per i docenti`));
  console.log(errori ? errori + ' errori' : 'Tutto a posto'); process.exit(errori ? 1 : 0);
})();
