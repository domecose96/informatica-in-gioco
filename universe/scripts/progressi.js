/* Progressi: sola lettura di ciò che corsi e giochi salvano già in questo browser. Nessun dato inventato:
   se un salvataggio manca o non si può leggere, il lettore restituisce null e l'interfaccia non mostra nulla.
   Ogni lettore restituisce { fatte, totale, unita, iniziato, finito, dettaglio?, link? }. */
(() => {
'use strict';
const testo = k => { try { return localStorage.getItem(k); } catch { return null; } };
const json = k => { try { return JSON.parse(testo(k) || 'null'); } catch { return null; } };
const oggetto = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
/* Quante lezioni, livelli, capitoli e missioni esistono lo dice dati/conteggi.js, letto dai file di corsi e giochi. */
const N = window.UNIVERSE_CONTEGGI, somma = l => l.reduce((a, b) => a + b, 0), NOMI = { p: ':practice', c: ':challenge' };

/* Una lezione è completa quando le sue attività sono svolte (o la guida è letta, se è solo teoria). */
const corso = (lezioni, fatti, iniziato, link) => {
  const svolte = lezioni.map(([id, a]) => a ? [...a].filter(x => fatti[id + NOMI[x]] === true).length / a.length : Number(fatti[id + ':guide'] === true)), attivita = somma(lezioni.map(([, a], i) => a.length * svolte[i])), fatte = svolte.filter(x => x === 1).length;
  return { fatte, totale: lezioni.length, unita: 'lezioni', quota: somma(svolte) / lezioni.length, iniziato: iniziato || svolte.some(Boolean), finito: fatte === lezioni.length, dettaglio: `${Math.round(attivita)}/${somma(lezioni.map(l => l[1].length))} attività`, link };
};
const parti = (fatte, totale, unita, iniziato = false) => ({ fatte, totale, unita, iniziato: iniziato || fatte > 0, finito: fatte === totale });
const missione = m => {
  const fatti = json(m.chiave)?.completed, ids = new Set(Array.isArray(fatti) ? fatti : []), totale = Array.isArray(m.capitoli) ? m.capitoli.length : m.capitoli;
  return parti(Math.min(totale, Array.isArray(m.capitoli) ? m.capitoli.filter(i => ids.has(i)).length : ids.size), totale, 'capitoli');
};
const aperta = x => !x.dal || Date.now() >= Date.parse(x.dal), giorno = d => new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Rome' }).format(new Date(d));
const lettori = {
  sql: () => corso(N.sql, oggetto(oggetto(json('dilum-sql-course-v3')).completed), !!json('domecose-sql-resume'), 'lezioni/sql/index.html?riprendi=1'),
  assembly() {
    const stato = json('dc-assembly-course-v18');
    /* Salvataggio della vecchia edizione: lo converte il corso alla prima apertura. */
    return stato && !stato.v40 ? { ...corso(N.assembly, {}, true), daConvertire: true } : corso(N.assembly, oggetto(oggetto(stato).done), !!oggetto(stato).lessonId);
  },
  git() { const stato = oggetto(json('domecose-git-corso-v1')); return corso(N.git, oggetto(stato.fatti), !!stato.lezione); },
  robot: () => parti(N.robot.filter(k => testo(k)).length, N.robot.length, 'livelli'),
  'archivio-ombra'() { const n = Number(testo('ao-case-progress-v1')), { casi, partite } = N.archivio; return parti(Number.isInteger(n) && n >= 1 && n <= casi ? n : 0, casi, 'casi risolti', partite.some(m => testo('ao-case-run-v1-' + m))); },
  atelier: () => parti(N.atelier.filter(k => testo(k) === 'yes').length, N.atelier.length, 'quadri', !!testo('atelier-java:la-casa-di-sera:progress')),
  /* Il gioco ricorda il capitolo più alto raggiunto: quelli prima sono fatti, l'ultimo lo è quando si chiudono tutti i suoi interventi, in qualsiasi ordine. */
  'rete-zero'() {
    const s = json('rete-zero-city-v2'); if (!s) return null; const { capitoli, ultimo: [parte, n], finale } = N.rete, c = Number.isInteger(s.highestChapter) ? Math.min(capitoli, Math.max(1, s.highestChapter)) : 1, campo = s[parte]?.field, tutto = c === capitoli && Array.isArray(campo) && Array.from({ length: n + 1 }, (_, i) => campo[i]?.complete === true).every(Boolean);
    return { iniziato: true, finito: tutto, quota: (tutto ? c : c - 1) / capitoli, frase: tutto ? `Tutti i ${capitoli - !!finale} capitoli${finale ? ' e il finale' : ''}` : finale && c === capitoli ? 'Finale raggiunto' : `Capitolo raggiunto: ${c}` };
  },
/* Contano le missioni già aperte; la luce segue i loro capitoli, così sale anche a missione iniziata. */
  'java-missions'() { const m = N.missioni.filter(aperta).map(missione); return { ...parti(m.filter(x => x.finito).length, m.length, 'missioni', m.some(x => x.iniziato)), quota: somma(m.map(x => x.fatte / x.totale)) / m.length }; }
};
for (const m of N?.missioni || []) lettori['missione-' + m.id] = () => missione(m);
const leggi = id => { try { return lettori[id] ? lettori[id]() : null; } catch { return null; } };
/* Totale in alto: le lezioni di tutti i corsi sulla mappa, con lo stesso conto della home. */
const totale = corsi => { const c = corsi.map(leggi).filter(Boolean), lezioni = somma(c.map(x => x.totale)); return { fatte: somma(c.map(x => x.fatte)), totale: lezioni, percento: lezioni ? Math.floor(somma(c.map(x => x.quota * x.totale)) / lezioni * 100 + 1e-9) : 0 }; };
/* Quanto è acceso un distretto, da 0 a 1: la media dei suoi contenuti aperti che salvano un progresso.
   Nei corsi conta anche mezza lezione, come nella home. null: niente da misurare, il distretto resta acceso. */
const quota = p => !p ? 0 : p.quota ?? p.fatte / p.totale;
const luce = d => { const l = d.contenuti.filter(c => c.aperto && c.progresso).map(c => quota(leggi(c.progresso))); return l.length ? somma(l) / l.length : d.contenuti.some(c => c.prossimamente) ? 0 : null; };
/* Prepara i contenuti: numeri scritti nei testi, rimandi, catalogo delle missioni e date di apertura. */
const PAROLE = ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci', 'undici', 'dodici'], parola = n => PAROLE[n] || String(n), grande = t => t[0].toUpperCase() + t.slice(1);
const numeri = (t, v) => t.replace(/\{(\w+)\}/g, (tutto, k) => { const n = v[k.toLowerCase()]; return n == null ? tutto : /^(lezioni|attivita)$/.test(k) ? n : /^[A-Z]/.test(k) ? grande(parola(n)) : parola(n); });
function prepara(dati) {
  const tutti = new Map(dati.distretti.flatMap(d => d.contenuti).filter(c => c.id).map(c => [c.id, c]));
  const quante = { robot: N.robot.length, atelier: N.atelier.length, 'archivio-ombra': N.archivio.casi, 'rete-zero': N.rete.capitoli - !!N.rete.finale };
  for (const c of tutti.values()) { const l = c.tipo === 'corso' && N[c.progresso]; c.testo = numeri(c.testo, l ? { lezioni: l.length, attivita: somma(l.map(x => x[1].length)) } : { numero: quante[c.progresso] }); c.aperto = !c.prossimamente && aperta(c);
    if (c.catalogo) { /* ogni argomento si acquisisce finendo una delle missioni che lo insegnano */
      const temi = new Map(); for (const m of N.missioni) for (const t of m.argomenti) temi.set(t, [...temi.get(t) || [], 'missione-' + m.id]); c.competenze = [...temi];
      const poi = N.missioni.filter(m => !aperta(m)).sort((a, b) => Date.parse(a.dal) - Date.parse(b.dal))[0]; if (poi) c.testo += ` La prossima missione apre il ${giorno(poi.dal)}.`;
    } }
  for (const d of dati.distretti) { d.contenuti = d.contenuti.map(c => c.rif ? tutti.get(c.rif) : c).filter(Boolean); d.descrizione = numeri(d.descrizione, { contenuti: d.contenuti.length }); }
  return [...tutti.values()];
}
window.UniverseProgressi = { leggi, totale, luce, lettori, prepara, giorno };
})();
