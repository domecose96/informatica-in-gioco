/* Controlli indipendenti dalla traccia: evidenziazione, risposte e SQL (SQLite in locale). */
(function (radice) {
  'use strict';
  const NOMI = { e: 'entità', a: 'attributo', v: 'vincolo', r: 'richiesta' };
  const PLURALI = { e: 'entità', a: 'attributi', v: 'vincoli', r: 'richieste' };

  // Divide la traccia in parole e ricorda quali appartengono a ogni bersaglio.
  function leggiTesto(traccia) {
    const paragrafi = [], bersagli = {};
    let k = 0;
    traccia.testo.forEach((p, pi) => {
      const parole = [], re = /\{([eavr]):([\w-]+)\|([^}]+)\}/g;
      let da = 0, m, incolla = false;
      const metti = (s, b) => {
        const pezzi = s.split(/\s+/);
        pezzi.forEach((w, i) => {
          if (!w) return;
          const attaccata = i === 0 && !/^\s/.test(s) && parole.length > 0 && !incolla;
          parole.push({ k, w, attaccata });
          if (b && /[\wÀ-ÿ]/.test(w)) b.push(k);
          k++;
        });
        incolla = /\s$/.test(s);
      };
      while ((m = re.exec(p.t))) {
        if (m.index > da) metti(p.t.slice(da, m.index));
        const occ = [];
        metti(m[3], occ);
        const b = bersagli[m[2]] = bersagli[m[2]] || { id: m[2], tipo: m[1], posti: [] };
        b.posti.push({ p: pi, parole: occ });
        da = re.lastIndex;
      }
      if (da < p.t.length) metti(p.t.slice(da));
      paragrafi.push({ n: p.n || '', parole });
    });
    return { paragrafi, bersagli: Object.values(bersagli), totale: k };
  }

  function valutaEvidenze(letto, segni) {
    const mancano = [], altroColore = [];
    let trovati = 0;
    letto.bersagli.forEach(b => {
      const coperti = (o, f) => o.parole.filter(f).length * 2 >= o.parole.length;
      if (b.posti.some(o => coperti(o, k => segni[k] === b.tipo))) { trovati++; return; }
      const o = b.posti.find(o => coperti(o, k => segni[k]));
      (o ? altroColore : mancano).push({ id: b.id, tipo: b.tipo, p: (o || b.posti[0]).p });
    });
    const quota = Object.keys(segni).length / letto.totale;
    return { trovati, totale: letto.bersagli.length, mancano, altroColore, quota };
  }

  // Le ipotesi dello studente cambiano il resto del percorso. `ip` è { chiave: valore }.
  // `varianti` sostituisce alcuni campi (o toglie la voce) quando le ipotesi corrispondono, `solo` tiene la voce solo in quel caso.
  function secondo(x, ip) {
    if (Array.isArray(x)) return x.map(v => secondo(v, ip)).filter(v => v !== undefined);
    if (!x || typeof x !== 'object') return x;
    const vale = se => Object.entries(se).every(([k, v]) => ip[k] === v), { varianti = [], solo, ...r } = x;
    if (solo && !vale(solo)) return undefined;
    for (const { se, togli, ...cambi } of varianti) if (vale(se)) { if (togli) return undefined; Object.assign(r, cambi); }
    for (const k in r) r[k] = secondo(r[k], ip);
    return r;
  }

  function valutaVoce(v, scelta) {
    if (scelta == null) return { esito: 'manca' };
    const ok = [].concat(v.ok);
    if (ok.includes(scelta)) return { esito: 'ok' };
    if (v.accetta && v.accetta[scelta]) return { esito: 'si', m: v.accetta[scelta] };
    return { esito: 'no', m: v.no || v.d };
  }

  /* ---------- SQL ---------- */
  let motore;
  function caricaSql(url) {
    if (!motore) motore = new Promise((ok, no) => {
      if (radice.initSqlJs) return radice.initSqlJs().then(ok, no);
      const s = document.createElement('script');
      s.src = url;
      s.onload = () => radice.initSqlJs().then(ok, no);
      s.onerror = () => { motore = null; no(new Error('Il motore SQL non si è caricato. Controlla la connessione e riprova.')); };
      document.head.append(s);
    });
    return motore;
  }

  function soluzioneTabelle(traccia) {
    for (const f of traccia.fasi) for (const a of f.attivita) if (a.modo === 'ddl') return adatta(a.soluzioneSql);
    return '';
  }

  function apri(SQL, traccia, conRisposte, variante) {
    const db = new SQL.Database();
    funzioniData(db, traccia.oggi);
    db.run('PRAGMA foreign_keys=ON');
    db.run(traccia.schemaSql);
    if (conRisposte) { db.run(soluzioneTabelle(traccia)); db.run(traccia.datiQuery); }
    if (variante) db.run(traccia.varianteSql);
    return db;
  }

  /* Le date come in MySQL. `oggi` nella traccia ferma il giorno: così «nell’ultimo anno» dà sempre lo stesso risultato. */
  function funzioniData(db, oggi) {
    const adesso = new Date(), due = n => String(n).padStart(2, '0');
    const giorno = oggi || `${adesso.getFullYear()}-${due(adesso.getMonth() + 1)}-${due(adesso.getDate())}`;
    const parti = x => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(x ?? ''); return m && [+m[1], +m[2], +m[3]]; };
    const scrivi = (a, m, g) => new Date(Date.UTC(a, m - 1, g)).toISOString().slice(0, 10), ultimo = (a, m) => new Date(Date.UTC(a, m, 0)).getUTCDate();
    const sposta = (x, n, u) => {
      const p = parti(x); if (!p) return null;
      const [a, m, g] = p, mesi = { MONTH: 1, QUARTER: 3, YEAR: 12 }[u], giorni = { DAY: 1, WEEK: 7 }[u];
      if (giorni) return scrivi(a, m, g + n * giorni);
      if (!mesi) return null;
      const t = a * 12 + m - 1 + n * mesi, a2 = Math.floor(t / 12), m2 = t % 12 + 1;
      return scrivi(a2, m2, Math.min(g, ultimo(a2, m2)));
    };
    // Data e ora in secondi, oppure solo un’ora «HH:MM:SS» (anche oltre le 24, come in MySQL).
    const secondi = x => { const d = /^(\d{4}-\d\d-\d\d)(?:[ T](\d\d):(\d\d)(?::(\d\d))?)?/.exec(x ?? ''); return d && Date.parse(d[1] + 'T00:00:00Z') / 1000 + 3600 * (d[2] || 0) + 60 * (d[3] || 0) + +(d[4] || 0); };
    const orario = x => { const o = /(?:^|[ T])(-?)(\d+):(\d\d)(?::(\d\d))?/.exec(x ?? ''); return o && (o[1] ? -1 : 1) * (3600 * o[2] + 60 * o[3] + +(o[4] || 0)); };
    const inOre = s => { if (s == null) return null; const a = Math.abs(Math.trunc(s)); return `${s < 0 ? '-' : ''}${due(Math.floor(a / 3600))}:${due(Math.floor(a / 60) % 60)}:${due(a % 60)}`; };
    const scarto = (x, y) => { const [a, b] = secondi(x) != null && secondi(y) != null ? [secondi(x), secondi(y)] : [orario(x), orario(y)]; return a == null || b == null ? null : a - b; };
    const pezzo = i => x => parti(x)?.[i] ?? null, numero = x => { const p = parti(x); return p && Date.UTC(p[0], p[1] - 1, p[2]) / 864e5; };
    const f = {
      CURDATE: () => giorno, YEAR: pezzo(0), MONTH: pezzo(1), DAY: pezzo(2),
      DATE_SUB: (x, n, u) => sposta(x, -n, u), DATE_ADD: (x, n, u) => sposta(x, n, u),
      DATEDIFF: (x, y) => numero(x) == null || numero(y) == null ? null : numero(x) - numero(y),
      LAST_DAY: x => { const p = parti(x); return p && scrivi(p[0], p[1], ultimo(p[0], p[1])); },
      HOUR: x => { const o = orario(x); return o == null ? null : Math.floor(Math.abs(o) / 3600); }, MINUTE: x => { const o = orario(x); return o == null ? null : Math.floor(Math.abs(o) / 60) % 60; },
      TIMEDIFF: (x, y) => inOre(scarto(x, y)), TIME_TO_SEC: orario, SEC_TO_TIME: inOre, UNIX_TIMESTAMP: secondi,
      TIMESTAMPDIFF: (u, x, y) => {
        const passo = { SECOND: 1, MINUTE: 60, HOUR: 3600 }[u], s = passo && scarto(y, x); if (passo) return s == null ? null : Math.trunc(s / passo);
        const a = parti(x), b = parti(y); if (!a || !b) return null;
        const g = numero(y) - numero(x), mesi = Math.trunc((b[0] - a[0]) * 12 + b[1] - a[1] + (b[2] - a[2]) / 100);
        return { DAY: g, WEEK: Math.trunc(g / 7), MONTH: mesi, YEAR: Math.trunc(mesi / 12) }[u] ?? null;
      },
      DATE_FORMAT: (x, m) => { const p = parti(x); return p && m.replace(/%([Ymdc])/g, (_, c) => ({ Y: p[0], m: due(p[1]), d: due(p[2]), c: p[1] }[c])); }
    };
    Object.entries(f).forEach(([n, g]) => db.create_function(n, g));
  }
  const dateMysql = sql => sql
    .replace(/\b(?:CURRENT_DATE|CURRENT_TIMESTAMP)\b(?:\s*\(\s*\))?|\b(?:NOW|SYSDATE)\s*\(\s*\)|'now'/gi, 'CURDATE()')
    .replace(/,\s*INTERVAL\s+'?(\d+)'?\s+(\w+)\s*\)/gi, (_, n, u) => `, ${n}, '${u.toUpperCase()}')`)
    .replace(/([\w.]+(?:\s*\(\s*\))?)\s*([-+])\s*INTERVAL\s+'?(\d+)'?\s+(\w+)/gi, (_, x, s, n, u) => `${s === '-' ? 'DATE_SUB' : 'DATE_ADD'}(${x}, ${n}, '${u.toUpperCase()}')`)
    .replace(/\bTIMESTAMPDIFF\s*\(\s*(\w+)\s*,/gi, (_, u) => `TIMESTAMPDIFF('${u.toUpperCase()}',`);

  // Un solo risultato, con un tetto a righe e tempo: una query senza fine non blocca la pagina.
  function interroga(db, sql, max = 500) {
    let cols = null, righe = [], comandi = 0;
    const fine = Date.now() + 2000;
    if (/[<>=]\s*(ALL|ANY|SOME)\s*\(/i.test(sql)) throw new Error('quantificatori');
    for (const st of db.iterateStatements(dateMysql(sql))) {
      comandi++;
      if (comandi > 1) throw new Error('una sola query');
      cols = st.getColumnNames();
      while (st.step()) {
        righe.push(st.get());
        if (righe.length > max || Date.now() > fine) throw new Error('troppe righe');
      }
    }
    if (!comandi) throw new Error('vuota');
    return { cols, righe };
  }

  function senzaCommenti(sql) { return sql.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/--[^\n]*/g, ' ').trim(); }

  // Piccole differenze di MySQL che negli esercizi non cambiano il significato.
  function adatta(sql) {
    return sql
      .replace(/\b(?:INT|INTEGER)\s+(?:NOT\s+NULL\s+)?AUTO_INCREMENT\s+PRIMARY\s+KEY/gi, 'INTEGER PRIMARY KEY')
      .replace(/\b(\w+)\s+(?:TINY|SMALL|MEDIUM|BIG)?INT(?:EGER)?(?:\s*\(\d+\))?\s+UNSIGNED\b/gi, '$1 INT CHECK ($1 >= 0)')
      .replace(/\bAUTO_INCREMENT\b/gi, '')
      .replace(/\)\s*ENGINE\s*=\s*\w+[^;]*/gi, ')');
  }

  // SQLite accetta un riferimento a una tabella non ancora creata, MySQL no: conta l'ordine.
  function fuoriOrdine(sql, esistenti) {
    const viste = new Set(esistenti.map(t => t.toLowerCase()));
    for (const pezzo of senzaCommenti(sql).split(/(?=\bCREATE\s+TABLE\b)/i)) {
      const nome = (pezzo.match(/^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?[`"]?(\w+)/i) || [])[1];
      if (!nome) continue;
      viste.add(nome.toLowerCase());
      for (const m of pezzo.matchAll(/\bREFERENCES\s+[`"]?(\w+)/gi)) if (!viste.has(m[1].toLowerCase())) return { nome, manca: m[1] };
    }
    return null;
  }

  function spiega(e) {
    const m = String(e && e.message || e); let r;
    if (m === 'vuota') return 'Scrivi prima la query.';
    if (m === 'quantificatori') return 'Qui ALL e ANY dopo un confronto non sono disponibili. Prova con MAX in una sottoquery.';
    if (m === 'una sola query') return 'Scrivi una sola query alla volta.';
    if (m === 'troppe righe') return 'Il risultato ha troppe righe. Manca forse il collegamento tra due tabelle?';
    if ((r = m.match(/no such table: (\S+)/))) return `La tabella «${r[1]}» non esiste.`;
    if ((r = m.match(/no such column: (.+)/))) return `La colonna «${r[1]}» non esiste. Controlla il nome e l’alias della tabella.`;
    if ((r = m.match(/ambiguous column name: (.+)/))) return `La colonna «${r[1]}» è in più tabelle: indica quale con l’alias.`;
    if ((r = m.match(/near "(.+?)": syntax error/))) return `Errore di sintassi vicino a «${r[1]}». Guarda anche la parola subito prima.`;
    if (/incomplete input/.test(m)) return 'Il comando sembra incompleto: controlla parentesi e parola finale.';
    if ((r = m.match(/misuse of aggregate(?: function)?:? ?(.*)/))) return 'Una funzione di aggregazione non può stare in quel punto.';
    if ((r = m.match(/table (\S+) already exists/))) return `La tabella «${r[1]}» c’è già.`;
    if ((r = m.match(/no such function: (.+)/))) return `La funzione «${r[1]}» non è disponibile qui.`;
    if (/foreign key mismatch/.test(m)) return 'Una chiave esterna fa riferimento a colonne che non sono chiave nell’altra tabella.';
    if ((r = m.match(/unknown column "(.+?)" in foreign key/))) return `Una chiave esterna usa la colonna «${r[1]}», che nella tabella non c’è.`;
    if ((r = m.match(/has no column named (\S+)/))) return `Manca la colonna «${r[1]}».`;
    return 'SQLite segnala: ' + m;
  }

  const testo = v => v === null ? '\u0000' : typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6) : String(v);

  // Cerca le colonne attese tra quelle dello studente: nomi, alias e colonne in più non contano.
  function confronta(avuto, atteso, ordine) {
    if (avuto.righe.length !== atteso.righe.length) return 'no';
    const n = atteso.cols.length, firma = (r, idx) => JSON.stringify(idx.map(i => testo(r[i])));
    const tutte = [...Array(n).keys()];
    const obiettivo = atteso.righe.map(r => firma(r, tutte)).sort().join('\n');
    const candidati = tutte.map(c => {
      const s = atteso.righe.map(r => testo(r[c])).sort().join('\n');
      return avuto.cols.map((_, i) => i).filter(i => avuto.righe.map(r => testo(r[i])).sort().join('\n') === s);
    });
    let esito = 'no';
    (function prova(idx) {
      if (esito === 'ok') return;
      if (idx.length === n) {
        if (avuto.righe.map(r => firma(r, idx)).sort().join('\n') !== obiettivo) return;
        const inOrdine = !ordine || atteso.righe.every((r, i) => ordine.every(c => testo(r[c]) === testo(avuto.righe[i][idx[c]])));
        esito = inOrdine ? 'ok' : 'ordine';
        return;
      }
      candidati[idx.length].forEach(i => { if (!idx.includes(i)) prova([...idx, i]); });
    })([]);
    return esito;
  }

  function verificaQuery(SQL, traccia, att, sql) {
    const pulita = senzaCommenti(sql);
    if (!pulita) return { esito: 'manca', m: 'Scrivi prima la query.' };
    if (!/^(SELECT|WITH)\b/i.test(pulita)) return { esito: 'no', m: 'Qui serve un’interrogazione: comincia da SELECT.' };
    const basi = [apri(SQL, traccia, true, false), apri(SQL, traccia, true, true)];
    try {
      let miei;
      try { miei = basi.map(db => interroga(db, sql)); } catch (e) { return { esito: 'no', m: spiega(e) }; }
      const contro = (q, ordine) => {
        const attesi = basi.map(db => interroga(db, q)), confronti = f => basi.map((_, i) => confronta(miei[i], f(attesi[i]), ordine));
        let r = confronti(x => x);
        // Nome e cognome possono stare in una colonna sola, nei due ordini.
        if (r.includes('no') && att.nominativo) for (const [a, b] of [att.nominativo, [...att.nominativo].reverse()]) {
          const unite = confronti(x => { const via = v => v.filter((_, i) => i !== a && i !== b); return { cols: ['nominativo', ...via(x.cols)], righe: x.righe.map(v => [v[a] + ' ' + v[b], ...via(v)]) }; });
          if (!unite.includes('no')) { r = unite; break; }
        }
        return r.includes('no') ? 'no' : r.includes('ordine') ? 'ordine' : 'ok';
      };
      const possibili = [{ sql: att.attesa, m: '' }, ...(att.accetta || [])];
      let ordine = false;
      for (const p of possibili) {
        const r = contro(p.sql, att.ordine);
        if (r === 'ok') return p.m ? { esito: 'si', m: p.m } : { esito: 'ok', m: 'Il risultato è quello richiesto, anche con altri dati.' };
        if (r === 'ordine') ordine = true;
      }
      if (ordine) return { esito: 'no', m: 'Le righe sono giuste, l’ordine no. Rileggi che cosa chiede la traccia.' };
      for (const d of att.diagnosi || []) if (contro(d.sql, null) === 'ok') return { esito: 'no', m: d.m };
      const primo = confronta(miei[0], interroga(basi[0], att.attesa), null);
      if (primo !== 'no') return { esito: 'no', m: 'Con questi dati torna, con altri no. Hai scritto a mano qualche valore?' };
      const at = interroga(basi[0], att.attesa);
      if (miei[0].righe.length !== at.righe.length) return { esito: 'no', m: `Il risultato ha ${miei[0].righe.length} ${miei[0].righe.length === 1 ? 'riga' : 'righe'}, ne servono ${at.righe.length}. Quali mancano o sono di troppo?` };
      return { esito: 'no', m: 'Il numero di righe torna, i valori no. Controlla le colonne richieste.' };
    } finally { basi.forEach(d => d.close()); }
  }

  function tabelleBase(SQL, traccia) {
    const db = apri(SQL, traccia, false, false);
    try { return interroga(db, "SELECT name FROM sqlite_master WHERE type='table'").righe.map(r => r[0]); } finally { db.close(); }
  }

  // Le tabelle nate dal testo dello studente: colonne, vincoli e righe inserite dalla prova.
  function descrivi(db, base) {
    const q = s => interroga(db, s).righe, n = s => '"' + s.replace(/"/g, '""') + '"';
    return q("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid").map(r => r[0]).filter(t => !base.includes(t)).map(nome => {
      const fk = {};
      q(`PRAGMA foreign_key_list(${n(nome)})`).forEach(f => (fk[f[3]] = fk[f[3]] || []).push(f[2]));
      const righe = q(`PRAGMA table_info(${n(nome)})`).map(([, col, tipo, obbl, , pk]) => [col, tipo || 'nessuno', [pk && 'chiave primaria', fk[col] && 'chiave esterna verso ' + [...new Set(fk[col])].join(' e '), obbl && !pk && 'obbligatoria'].filter(Boolean).join(', ') || 'nessuno']);
      return { nome, struttura: { cols: ['colonna', 'tipo', 'vincoli'], righe }, dati: interroga(db, 'SELECT * FROM ' + n(nome)) };
    });
  }

  // Il risultato porta con sé anche le tabelle create, da mostrare allo studente.
  function verificaTabelle(SQL, traccia, att, sql) {
    const note = {}, r = provaTabelle(SQL, traccia, att, sql, note);
    return { ...r, create: note.create || [] };
  }

  function provaTabelle(SQL, traccia, att, sql, note) {
    const pulita = senzaCommenti(sql);
    if (!pulita) return { esito: 'manca', m: 'Scrivi prima almeno una tabella.' };
    if (!/^CREATE\s+TABLE\b/i.test(pulita)) return { esito: 'no', m: 'Qui servono comandi CREATE TABLE.' };
    const db = apri(SQL, traccia, false, false);
    try {
      try { db.run(adatta(sql)); } catch (e) { return { esito: 'no', m: spiega(e) }; }
      db.run('PRAGMA foreign_keys=ON');
      const base = tabelleBase(SQL, traccia), ordine = fuoriOrdine(sql, base);
      note.create = descrivi(db, base);
      if (ordine) return { esito: 'no', m: `«${ordine.nome}» fa riferimento a «${ordine.manca}», che in quel punto non esiste ancora. Controlla il nome o l’ordine in cui crei le tabelle.` };
      const errori = [], consigli = [];
      for (const p of att.prove) {
        let errore = null;
        db.run('SAVEPOINT prova');
        try { db.run(p.sql); } catch (e) { errore = e; db.run('ROLLBACK TO prova'); }
        if (p.deve === 'riuscire' && errore) {
          const m = String(errore.message);
          const strutturale = /no such table|no column|mismatch|NOT NULL/.test(m);
          return { esito: 'no', m: strutturale ? (/NOT NULL constraint failed: (\S+)/.test(m) ? `La colonna «${RegExp.$1}» è obbligatoria ma non era richiesta.` : spiega(errore)) : p.m };
        }
        if (p.deve === 'fallire' && !errore) { db.run('ROLLBACK TO prova'); (p.consiglio ? consigli : errori).push(p.m); }
        db.run('RELEASE prova');
        if (p.deve === 'riuscire') note.create = descrivi(db, base);
      }
      if (errori.length) return { esito: 'no', m: errori[0], altri: errori.length - 1 };
      if (consigli.length) return { esito: 'si', m: consigli[0] };
      return { esito: 'ok', m: 'Le tabelle accettano i dati giusti e rifiutano quelli sbagliati.' };
    } finally { db.close(); }
  }

  /* ---------- PHP ---------- */
  // Le richieste da fare alla pagina dello studente, ognuna con il proprio database appena creato.
  const richiestePhp = (traccia, casi) => casi.map(c => ({ get: c.get, post: c.post, sessione: c.sessione, controllo: c.controllo,
    sql: [traccia.schemaSql, soluzioneTabelle(traccia), traccia.datiQuery, c.variante ? traccia.varianteSql : '', c.sql || ''].join('\n') }));

  // Nomi di tabelle e colonne, letti dai CREATE TABLE della soluzione di riferimento.
  function colonne(traccia) {
    return [...(traccia.schemaSql + '\n' + soluzioneTabelle(traccia)).matchAll(/CREATE TABLE\s+(\w+)\s*\(([\s\S]*?)\)\s*;/gi)].map(([, t, corpo]) => {
      let livello = 0, pezzo = '';
      const pezzi = []; for (const x of corpo) { if (x === '(') livello++; if (x === ')') livello--; if (x === ',' && !livello) { pezzi.push(pezzo); pezzo = ''; } else pezzo += x; }
      return [t, [...pezzi, pezzo].map(x => x.trim().split(/\s+/)[0]).filter(x => x && !/^(PRIMARY|FOREIGN|UNIQUE|CHECK|CONSTRAINT)\b/i.test(x))];
    });
  }

  function spiegaPhp(e) {
    const m = String(e.m), dove = e.r ? `Riga ${e.r}: ` : ''; let r, t;
    if (/SQLSTATE\[HY093\]|number of (bound variables|variables|elements)|column index out of range/i.test(m)) t = 'i valori passati alla query non corrispondono ai segnaposto.';
    else if (/SQLSTATE|mysqli_sql/.test(m + (e.tipo || ''))) t = 'errore nella query. ' + spiega(m.replace(/^SQLSTATE\[\w+\](?: \[\d+\]|: [\w ]+?: \d+)? ?/, ''));
    else if (/unexpected end of file|Unclosed/.test(m)) t = 'il codice finisce prima del previsto. Controlla parentesi graffe, virgolette e blocchi rimasti aperti.';
    else if ((r = m.match(/syntax error, unexpected (?:identifier |token |variable |string content |integer |[\w-]+ string )?"?(.+?)"?(?:, expecting (.+))?$/))) t = `errore di sintassi vicino a «${r[1]}». Guarda anche la riga prima: spesso manca un punto e virgola.`;
    else if ((r = m.match(/Undefined variable (\S+)/))) t = `la variabile «${r[1]}» non ha ancora un valore.`;
    else if ((r = m.match(/Undefined (?:array key|property:?) (.+)/))) t = `manca l’elemento ${r[1].replace(/"(.+)"/, '«$1»')}: controlla il nome e se esiste prima di usarlo.`;
    else if ((r = m.match(/Call to undefined (?:function|method) (.+?)\(?\)?$/))) t = `«${r[1]}» non esiste, oppure qui non è disponibile.`;
    else if ((r = m.match(/Call to a member function (\w+)\(\) on (\w+)/))) t = `chiami «${r[1]}» su un valore che non è un oggetto (${r[2]}).`;
    else if (/Failed opening|Failed to open stream/.test(m)) t = 'qui esiste solo questa pagina: scrivi tutto nello stesso file.';
    else if (/memory size/.test(m)) t = 'la pagina si è interrotta: forse usa troppa memoria. C’è un ciclo che non finisce?';
    else t = 'PHP segnala: ' + m;
    return dove + (dove ? t : t[0].toUpperCase() + t.slice(1));
  }

  const soloTesto = h => h.replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, ' ').replace(/&#0?39;|&rsquo;/g, '’').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
  const parola = (t, p) => t.search(new RegExp('(?<![\\p{L}\\d])' + p + '(?![\\p{L}\\d])', 'iu'));

  // Ogni riga attesa è [nome, valore]: conta il testo della pagina, non i tag scelti per mostrarlo.
  function valutaRighe(t, c, conOrdine) {
    const facoltative = c.facoltative || [], trovate = c.righe.map(([n, v]) => ({ n, v, i: parola(t, n) }));
    if (trovate.some(x => x.i < 0 && !facoltative.includes(x.n))) return 'manca';
    const qui = trovate.filter(x => x.i >= 0), posti = qui.slice().sort((a, b) => a.i - b.i);
    const pezzo = (x, prima) => { const k = posti.indexOf(x); return prima ? t.slice(k ? posti[k - 1].i + posti[k - 1].n.length : 0, x.i) : t.slice(x.i, posti[k + 1]?.i); };
    if (![false, true].some(prima => qui.every(x => parola(pezzo(x, prima), x.v) >= 0))) return 'valori';
    if (conOrdine && qui.some((x, k) => x !== posti[k])) return 'ordine';
    return qui.length < trovate.length ? 'facoltative' : 'ok';
  }

  function verificaPhp(att, codice, fatti) {
    const consigli = [], no = m => ({ esito: 'no', m });
    for (const [i, c] of att.prove.entries()) {
      const f = fatti[i], t = soloTesto(f.corpo), grave = f.errori.find(e => e.grave), chi = c.t + ': ';
      if (f.interrotta) return no(chi + spiegaPhp(grave));
      // Un dato ricevuto non deve mai arrivare al database come pezzo di comando.
      if (c.attacco && f.errori.some(e => /syntax error|unrecognized token|incomplete input/.test(e.m) && /SQL/i.test(e.m + (e.tipo || '')))) return no(c.m);
      // Che cosa è rimasto nel database dopo la pagina: `controllo` è la query, `atteso` le sue righe.
      if (c.controllo) {
        if (grave) return no(c.gestisci ? c.m : chi + spiegaPhp(grave));
        if (JSON.stringify(f.db) !== JSON.stringify(c.atteso)) return no(f.errori.length ? chi + spiegaPhp(f.errori[0]) : c.m);
      }
      if (c.cerca) {
        if (grave) return no(chi + spiegaPhp(grave));
        if (f.codice >= 400 || c.cerca.some(p => !f.corpo.toLowerCase().includes(p.toLowerCase()))) return no(c.m);
        if (f.errori.length) return no(chi + spiegaPhp(f.errori[0]));
      }
      if (c.righe) {
        if (grave) return no(chi + spiegaPhp(grave));
        const r = f.codice >= 400 ? 'manca' : valutaRighe(t, c, !!att.messaggi.ordine);
        if (r !== 'ok' && r !== 'facoltative') {
          if (f.errori.length) return no(chi + spiegaPhp(f.errori[0]));
          return no(chi + (f.codice >= 400 ? `la pagina risponde con il codice ${f.codice}, ma la richiesta è valida.` : c.messaggi?.[r] || att.messaggi[r]));
        }
        if (r === 'facoltative' && att.messaggi.facoltative) consigli.push(att.messaggi.facoltative);
      }
      if ((c.vieta || []).some(p => parola(t, p) >= 0)) return no(c.m);
      if ((c.vietaCodice || []).some(p => f.corpo.includes(p))) return no(c.m); // anche dentro i tag: nomi di file, collegamenti
      if (c.grezzo && f.corpo.includes(c.grezzo)) consigli.push(c.m);
      if (c.rifiuta && f.codice === 200 && !grave) consigli.push(c.rifiuta);
      if (f.errori.length && !c.attacco) consigli.push(chi + spiegaPhp(f.errori[0]));
    }
    const unici = [...new Set(consigli)];
    return unici.length ? { esito: 'si', m: unici.slice(0, 2).join(' ') } : { esito: 'ok', m: att.messaggi.ok };
  }

  const API = { colonne, richiestePhp, spiegaPhp, verificaPhp, NOMI, PLURALI, leggiTesto, secondo, valutaEvidenze, valutaVoce, caricaSql, apri, interroga, adatta, spiega, confronta, verificaQuery, verificaTabelle };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else radice.Controlli = API;
})(typeof window !== 'undefined' ? window : globalThis);
