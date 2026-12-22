/* Il tuo percorso: i progressi di ogni corso, letti da ciò che i corsi salvano in questo browser. */
(() => {
const SQL_TITOLI = {2:'SELECT e FROM',3:'WHERE e confronti',4:'AND, OR e NOT',5:'ORDER BY e LIMIT',6:'DISTINCT',7:'Funzioni di aggregazione',8:'GROUP BY e HAVING',9:'JOIN',10:'Sottoquery',11:'INSERT, UPDATE e DELETE',12:'ALTER, TRUNCATE e DROP',13:'Tipi di JOIN',14:'Introduzione a SQL',15:'CREATE TABLE',16:'Chiavi e relazioni',18:'Indici',30:'Operatori insiemistici',31:'Viste logiche',32:'Funzioni scalari',33:'Utenti e privilegi',34:'Transazioni'};
const SQL_ORDINE = [14,15,16,11,12,18,2,3,4,5,6,7,8,9,13,10,30,31,32,33,34];
/* id, titolo, ha esercitazione e sfida (1) oppure solo teoria (0). Se cambiano le lezioni di Assembly va aggiornato. */
const ASSEMBLY = [
  ['cpu', 'Dentro la CPU 8086', 0],
  ['assembly', 'Che cos’è l’Assembly?', 0],
  ['registri', 'I quattro registri generali', 0],
  ['sottoregistri', 'Registri generali e sottoregistri', 0],
  ['altri-registri', 'Gli altri registri dell’8086', 0],
  ['editor', 'L’editor', 0],
  ['emulatore', 'La finestra dell’emulatore', 0],
  ['sorgente', 'La finestra Sorgente', 0],
  ['variabili', 'La finestra Variabili', 0],
  ['flag-finestra', 'La finestra Flag', 0],
  ['pila', 'La finestra Pila', 0],
  ['schermo', 'La finestra Schermo', 0],
  ['mov', 'MOV: copiare un dato', 1],
  ['add-sub', 'ADD e SUB', 1],
  ['mul-div', 'MUL e DIV', 1],
  ['primo-programma', 'Laboratorio: il primo programma', 1],
  ['dai-registri', 'Dai registri alle variabili', 0],
  ['data-segment', 'DATA SEGMENT e variabili', 1],
  ['db-dw', 'DB, DW e little-endian', 1],
  ['segmento-offset', 'Segmento + offset', 1],
  ['code-segment', 'CODE SEGMENT, START e ASSUME', 1],
  ['programma-completo', 'Il programma completo con variabili', 0],
  ['int21h', 'INT 21h: uscita e caratteri', 1],
  ['flags', 'Il registro FLAGS', 0],
  ['cmp', 'FLAGS, CMP e ZF', 1],
  ['je-jne', 'JE/JZ, JNE/JNZ ed etichette', 1],
  ['if-else', 'JMP e dal C/C++ all’Assembly: IF / ELSE', 1],
  ['carry', 'Carry Flag e numeri unsigned', 1],
  ['ja-jb', 'JA, JB, JAE e JBE', 1],
  ['else-if', 'Dal C/C++ all’Assembly: IF / ELSE IF / ELSE', 1],
  ['maggiore', 'Trovare il maggiore tra due variabili', 1],
  ['cx-inc-dec', 'CX, INC e DEC', 1],
  ['dec-jnz', 'Ciclo manuale: DEC e JNZ', 1],
  ['loop', 'LOOP: ripetere usando CX', 1],
  ['while', 'Dal C/C++ all’Assembly: WHILE', 1],
  ['do-while', 'Dal C/C++ all’Assembly: DO WHILE', 1],
  ['for', 'Dal C/C++ all’Assembly: FOR', 1],
  ['laboratorio-cicli', 'Laboratorio: confrontare WHILE, DO WHILE e FOR', 1],
  ['stampa-stringa', 'Stampare una stringa', 1],
  ['input-tasto', 'Input da tastiera', 1],
  ['input-riga', 'Leggere una stringa intera', 1],
  ['input-numero', 'Leggere un numero da tastiera', 1],
  ['stampa-numero', 'Stampare un numero', 1],
  ['negativi', 'Numeri negativi', 1],
  ['logici', 'Operatori logici', 1]
];
const oggetto = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
const leggi = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
/* Ogni corso restituisce: lezioni [2 fatta, 1 iniziata, 0 da fare], attività svolte, totale attività e punto in cui riprendere. */
const corsi = {
  sql() {
    const fatti = oggetto(oggetto(leggi('dilum-sql-course-v3')).completed), ultimo = leggi('domecose-sql-resume');
    const conta = SQL_ORDINE.map(id => Number(fatti[id + ':practice'] === true) + Number(fatti[id + ':challenge'] === true));
    const grezzo = ultimo?.lessonId ?? ultimo?.lesson, id = grezzo === 0 ? 15 : grezzo === 1 ? 16 : grezzo;
    return { lezioni: conta, attivita: conta.reduce((a, b) => a + b, 0), totale: SQL_ORDINE.length * 2, qui: SQL_ORDINE.indexOf(id), titolo: SQL_TITOLI[id], link: 'lezioni/sql/index.html?riprendi=1' };
  },
  assembly() {
    const stato = leggi('dc-assembly-course-v18'), fatti = oggetto(oggetto(stato).done), si = (id, m) => fatti[id + ':' + m] === true;
    /* Salvataggi della vecchia edizione: il corso li converte da solo alla prima apertura. */
    if (stato && !stato.v40) return { vecchio: true, lezioni: ASSEMBLY.map(() => 0), attivita: 0, totale: 60, qui: -1 };
    const conta = ASSEMBLY.map(([id, , attivita]) => attivita ? Number(si(id, 'practice')) + Number(si(id, 'challenge')) : si(id, 'guide') ? 2 : 0);
    const qui = ASSEMBLY.findIndex(l => l[0] === oggetto(stato).lessonId);
    return { lezioni: conta, attivita: conta.reduce((a, n, i) => a + (ASSEMBLY[i][2] ? n : 0), 0), totale: 60, qui, titolo: ASSEMBLY[qui]?.[1], link: 'lezioni/assembly/index.html' };
  }
};
const frase = (uno, molti, n) => n === 1 ? uno : molti;
/* La barra si riempie la prima volta che si vede; al ritorno da una lezione il numero sale da dove era. */
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
let quote = [], visto = false, mostrato = 0, conta = 0;
function riempi() {
  const totale = quote.reduce((a, [, q]) => a + q, 0), numero = document.querySelector('#totalePercento'), testa = document.querySelector('.totale-testa');
  for (const [nome, q] of quote) document.querySelector(`[data-parte="${nome}"]`).style.width = q + '%';
  testa.style.left = `clamp(17px, ${totale}%, calc(100% - 17px))`;
  const da = mostrato, a = Math.floor(totale + 1e-9), inizio = performance.now(), giro = ++conta;
  if (calmo.matches || da === a) { mostrato = a; numero.textContent = a + '%'; return; }
  const passo = ora => { if (giro !== conta) return; const t = Math.min(1, (ora - inizio) / 1200); mostrato = Math.round(da + (a - da) * (1 - (1 - t) ** 3)); numero.textContent = mostrato + '%'; if (t < 1) requestAnimationFrame(passo); };
  requestAnimationFrame(passo);
}
function disegna() {
  let blocco = false; try { localStorage.getItem('x'); } catch { blocco = true; }
  let finite = 0, svolte = 0;
  const tutti = Object.entries(corsi).map(([nome, dati]) => [nome, dati()]);
  const somma = f => tutti.reduce((a, [, d]) => a + f(d), 0), punti = d => d.lezioni.reduce((a, b) => a + b, 0);
  const lezioni = somma(d => d.lezioni.length), attivita = somma(d => d.totale), intero = lezioni * 2;
  for (const [nome, d] of tutti) {
    const box = document.querySelector(`[data-percorso="${nome}"]`); if (!box) continue;
    const n = d.lezioni.length, fatte = d.lezioni.filter(x => x === 2).length, tutto = fatte === n, iniziato = d.qui >= 0 || d.attivita > 0 || fatte > 0 || d.vecchio;
    finite += fatte; svolte += d.attivita;
    const metti = (campo, testo) => { box.querySelector(`[data-campo="${campo}"]`).textContent = testo; };
    metti('percento', Math.floor(d.lezioni.reduce((a, b) => a + b, 0) / (n * 2) * 100) + '%');
    const barra = box.querySelector('.tappe');
    const tappe = d.lezioni.map(x => `<i class="${x === 2 ? 'fatta' : x ? 'meta' : ''}"></i>`).join('');
    if (barra.dataset.stato !== tappe) { barra.dataset.stato = tappe; barra.innerHTML = tappe; }
    metti('dove', tutto ? 'Corso completato' : d.qui >= 0 ? `Lezione ${d.qui + 1} · ${d.titolo}` : d.vecchio ? 'Apri il corso per ritrovare i progressi' : box.dataset.inizio);
    metti('azione', (tutto ? 'Ripassa' : iniziato ? 'Riprendi' : 'Inizia') + ' →');
    metti('conto', `${fatte}/${n} lezioni · ${d.attivita}/${d.totale} attività`);
    box.classList.toggle('iniziato', iniziato);
    box.href = iniziato && d.link ? d.link : box.dataset.base;
  }
  quote = tutti.map(([nome, d]) => [nome, punti(d) / intero * 100]);
  if (visto) riempi();
  document.querySelector('#totaleConto').textContent = `${finite}/${lezioni} lezioni · ${svolte}/${attivita} attività`;
  document.querySelector('#studentNote').textContent = blocco ? 'Salvataggio non disponibile' : finite === lezioni ? 'Tutto completato. Complimenti!' : 'Salvati su questo browser';
}
disegna();
for (const e of ['pageshow', 'storage', 'focus']) addEventListener(e, disegna);
new IntersectionObserver((voci, o) => { if (voci.some(v => v.isIntersecting)) { o.disconnect(); visto = true; riempi(); } }, { threshold: .6 }).observe(document.querySelector('.totale-barra'));

/* Apertura: la riga del totale non si muove mai; ogni colore si stacca dalla barra, scende nel suo corso e accende le tacche. */
const sezione = document.querySelector('#percorso'), bottone = sezione.querySelector('.percorso-apri'), tenda = sezione.querySelector('.percorso-tenda');
let aperto = false, moti = [];
const CURVA = 'cubic-bezier(.3, .7, .2, 1)';
const muovi = (el, da, opzioni) => { const m = el.animate(da, { fill: 'backwards', easing: CURVA, ...opzioni }); moti.push(m); return m; };
function apri(vuoi) {
  if (vuoi === aperto) return;
  const altezza = tenda.hidden ? 0 : tenda.offsetHeight;
  moti.forEach(m => m.cancel()); moti = []; sezione.querySelectorAll('.volo').forEach(v => v.remove());
  aperto = vuoi; bottone.setAttribute('aria-expanded', vuoi);
  if (calmo.matches) { tenda.hidden = !vuoi; return; }
  tenda.hidden = false;
  if (!vuoi) { const m = muovi(tenda, [{ height: altezza + 'px', opacity: 1 }, { height: 0, opacity: 0 }], { duration: 300 }); m.onfinish = () => { tenda.hidden = true; }; return; }
  muovi(tenda, [{ height: altezza + 'px' }, { height: tenda.scrollHeight + 'px' }], { duration: 480 });
  const base = sezione.getBoundingClientRect(), rel = r => ({ left: r.left - base.left - sezione.clientLeft + 'px', top: r.top - base.top - sezione.clientTop + 'px', height: r.height + 'px' });
  tenda.querySelectorAll('.passo').forEach((box, n) => {
    const barra = box.querySelector('.tappe'), parte = sezione.querySelector(`[data-parte="${box.dataset.percorso}"]`), via = parte.getBoundingClientRect(), arrivo = barra.getBoundingClientRect();
    const ritardo = n * 110, accese = [...barra.children].filter(t => t.className), larga = accese.length ? accese.at(-1).getBoundingClientRect().right - arrivo.left : 0;
    muovi(box, [{ opacity: 0, transform: 'translateY(-26px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: ritardo });
    if (via.width > 1 && larga) {
      const volo = document.createElement('i'); volo.className = 'volo'; volo.dataset.corso = box.dataset.percorso; volo.setAttribute('aria-hidden', 'true'); sezione.append(volo);
      const m = muovi(volo, [{ ...rel(via), width: via.width + 'px', opacity: 1 }, { ...rel(arrivo), width: larga + 'px', opacity: 1, offset: .8 }, { ...rel(arrivo), width: larga + 'px', opacity: 0 }], { duration: 820, delay: ritardo, fill: 'both' });
      m.onfinish = () => volo.remove();
    }
    [...barra.children].forEach((t, i, tutte) => muovi(t, [{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(2.1)', opacity: 1, offset: .55 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: ritardo + 520 + i / tutte.length * 520 }));
  });
}
sezione.querySelector('.percorso-totale').addEventListener('click', () => apri(!aperto));
/* Chi arriva da "Area studente" o dal corso trova i percorsi già aperti. */
const daLink = () => { if (location.hash === '#percorso') apri(true); };
daLink(); addEventListener('hashchange', daLink);
document.querySelectorAll('a[href="#percorso"]').forEach(a => a.addEventListener('click', () => apri(true)));
})();
