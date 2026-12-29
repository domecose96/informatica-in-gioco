# Dentro la traccia

Percorso guidato sulla seconda prova. Si apre `index.html` (anche con doppio clic).

- `tracce/<id>.js`: contenuti di una prova. `tracce/indice.js`: elenco di tutte le prove, con il PDF ufficiale.
- `controlli.js`: verifica di evidenziazione, scelte e SQL. `percorso.js`: interfaccia.
- `vendor/sql-wasm-inline.js`: SQLite (sql.js 1.17.0, licenza accanto). Si carica solo quando serve.
- `motore-php.js` e `vendor/php-wasm-inline.js`: PHP 8.3 nel browser (php-wasm 0.2.0, licenza accanto, circa 4 MB compressi). Si carica solo quando si esegue una pagina. Ogni richiesta gira in un worker con un database SQLite nuovo; `new PDO('mysql:…')` e mysqli vengono collegati a quello. Dopo 8 secondi la pagina viene fermata.

Per aprire una prova in preparazione: copiare un file in `tracce/`, aggiungere `id` e `attivita` alla sua riga in `indice.js` (niente da toccare in `index.html`, il file si carica da solo), poi eseguire
`node tools/valida.cjs --testo <testo-ufficiale.txt>` (con `--testo` si controlla una sola prova alla volta).
Attività guidate: con `guidata: true` si lavora su una voce alla volta. Servono `unita` (il nome della voce), e per ogni voce `guida` (la domanda della lampadina) e `dove` (l’id del punto della traccia da illuminare). `piano` è l’elenco dei passi di metodo per SQL, PHP e tempo: `[titolo, domanda, punto]`. `tools/valida.cjs` segnala ciò che manca.
Ipotesi che guidano il percorso: nelle domande di «Le tue ipotesi» `chiave` è il nome dell’ipotesi, ogni opzione accettabile ha `valore` e `breve`, `comune` è il valore seguito dal database uguale per tutti. Nelle attività dopo, qualunque voce può avere `varianti: [{ se: { chiave: 'valore' }, … }]`, che sostituisce i campi indicati (o la toglie, con `togli: true`), e `solo: { chiave: 'valore' }`, che la tiene solo in quel caso. `tools/valida.cjs` prova tutte le combinazioni. Le scelte diverse vanno spiegate anche nel PDF, in `tools/soluzioni/<id>/varianti.html`.
`luceDopo: true` illumina il punto della traccia solo dopo Verifica (serve quando è la risposta). `libera` aggiunge in fondo alle ipotesi uno spazio facoltativo per una dello studente.

Altre opzioni usate dalla 2025: `oggi: 'AAAA-MM-GG'` ferma il giorno del database di prova (CURDATE, DATE_SUB e simili funzionano come in MySQL); `nominativo: [i, j]` in una query accetta nome e cognome in una o due colonne, in qualsiasi ordine; `cerca: ['<form', …]` in una prova PHP indica che cosa deve esserci nella pagina; una riga di `schema` può essere `{ n, c, varianti }`. Senza una prova nell’indirizzo si apre la home. Un link come `index.html#informatica-2025` apre direttamente il percorso con i progressi salvati.
Attività `progetto` (punto sull’applicazione web): `pagine` con chi le usa, `passaggi` nell’ordine giusto, `domande` sui rischi.
Le soluzioni stanno nel file della prova: su un sito statico sono leggibili nel sorgente.
PDF della soluzione: `node tools/soluzione.cjs <id>` (serve playwright-core), con tabelle, applicazione e quesiti in `tools/soluzioni/<id>/`. In fondo a ogni pagina c’è la firma DomeCose (`tools/domecose.svg`, copia di `home/assets/brand/domecose.svg`). Va rifatto quando cambiano i contenuti.
Attività PHP: `casi` sono le richieste che lo studente può provare, `prove` quelle di Verifica. Pagine giuste e sbagliate stanno in `tools/soluzioni/<id>/pagine.js` e si controllano con `CHROMIUM=<percorso> node tools/valida-php.cjs <id>` (serve playwright-core). Per rifare il motore: istruzioni in `tools/motore-php/costruisci.mjs`.
`tools/` non va pubblicata.

Il pulsante Soluzione si apre dopo un tentativo (Verifica, oppure Esegui con qualcosa di scritto); prima spiega che cosa fare. Mostra solo il punto aperto e lo ricava dai contenuti: `ok`, `bene` e `accetta` per le voci, `esempio` per le ipotesi, `rami` (e `consiglio`) per le associazioni, `bene` per le pagine del progetto.

Prima di «Tabelle» ogni traccia ha «Quali tabelle?» (`id: 'quali'`): il punto 3 chiede un sottoinsieme, e lo studente decide quali tabelle conviene scrivere. Quelle con «Conviene scriverla» devono essere le stesse da creare in «Tabelle». `accettato` è il messaggio finale quando c’è una scelta accettabile.
Se la prima parte non chiede i CREATE TABLE (come nel 2017) si tolgono «Quali tabelle?» e «Tabelle»: `schemaSql` contiene allora tutte le tabelle.

Se la prima parte chiede di discutere un tema (come i pagamenti nel SIA 2018) si usa un’attività `abbina` con `opzioni` diverse per ogni voce, e il testo per il PDF va in `tools/soluzioni/<id>/punto.html` (prima riga: il titolo). Nelle pagine PHP `CURDATE()` e `NOW()` danno il giorno vero, non `oggi`: le date dei casi si spostano con `sql`. Con `premessa` si cambia la frase sopra la soluzione PHP. Per una pagina che scrive nel database, in `prove` si usano `controllo` (la query da fare dopo la pagina) e `atteso` (le righe, come testi); `gestisci: true` se la pagina non deve interrompersi, come con un’email già usata.

I testi del Ministero sono CC BY 3.0 (note legali del sito, lette il 25/12/2026): `fonte` nella traccia e `pdf` nell’indice compaiono sotto il testo e nel PDF. Loghi e immagini di terzi non sono compresi.

Tracce di Sistemi e reti (`sistemi-2026`): `colori` cambia nome e guida ai quattro colori di «Leggi». Tipi di attività:
- `apparati`: lo studente sceglie gli apparati e quanti. `scelte` con `d` (che cosa fa) e `m` (perché serve); `no: true` se qui non serve; `posti` se ogni apparato ha il suo riquadro, altrimenti è un gruppo.
- `rete` («Collegamenti»): per ogni apparato `ok` è la scelta di riferimento, «dove|canale»; `accetta` le altre che reggono, `no` gli errori spiegati. `prove` sono i dati da seguire nel disegno.
- `reti` e `indirizzi`: le reti le crea lo studente, uguali nelle due attività. Il controllo fa i calcoli, quindi vale qualunque piano corretto. `sede` è la rete già usata in sede.
- `apparati` senza `rete` («Sede centrale», «Linea con la sede»): uno schema già iniziato, da completare. `fissi` sono sempre nel disegno, `inizio` sono le scelte già presenti, `fili` dice a chi si collega ognuno: `[apparato, [verso, il primo presente], canale o elenco di linee, scelta che lo fa comparire]`. `unaDi` chiede almeno una scelta di un gruppo, `note` segnala ciò che va motivato, `tenuto` una scelta da motivare se resta.
- `tabella` («Protocolli»): una scelta per ogni colonna, con `ok`, `bene`, `accetta` e `no` (`''` vale per tutte le altre).
- `calcolo` («Banda»): le stime le decide lo studente. `calcola` dà il risultato giusto per le sue stime, i suoi apparati e le sue ipotesi; `fuori` ferma le stime impossibili, `errori` riconosce gli sbagli più comuni (byte e bit, ore e secondi).
- `percorsi` («Autenticazione»): passaggi da mettere in ordine. Prima quelli giusti, nell’ordine giusto, poi quelli da evitare (`no`). Con `senza` un passaggio è facoltativo.
- `usa`: gli apparati e le ipotesi da cui dipende l’attività. Se cambiano, va ricontrollata.
Le frasi e le regole che valgono solo per una traccia stanno in `reti` (o nell’attività), mai in `percorso.js`.
PDF: il progetto d’esempio è in `tools/soluzioni/sistemi-2026/stato.js`. Prima di creare il PDF viene passato a Verifica.

Sistemi e reti 2016, 2018 e 2024 non hanno `rete`, `reti` e `indirizzi`: usano solo `apparati` con `fili`, `tabella`, `percorsi`, `calcolo` e `abbina`. Il loro PDF è descritto in `tools/soluzioni/<id>/punti.js`: per ogni titolo, l’elenco dei pezzi, cioè l’id di un’attività o un file .html. Ogni attività di «Svolgi» viene riempita con la risposta di riferimento e passata a Verifica: se una non regge, il PDF non si crea. È il modo consigliato per le prossime tracce di reti.

In locale (file aperto dal disco o localhost) il PDF della soluzione si scarica sempre dal Riepilogo. Sul sito si sblocca solo a prova completata.

Prove miste del 2019. `informatica-2019` unisce `apparati`, `tabella` e `percorsi` alle attività sul database; `sia-2019` usa `calcolo` per il bilancio.
- `calcolo` funziona anche senza `quantita` e senza apparati. `margine` è la tolleranza (di norma .05). `c.di(id, riga, campo)` legge un numero di un altro calcolo: se quello cambia, chi lo ha in `usa` va ricontrollato.
- Ogni riga di `calcolo` può avere `domanda` (la frase sopra i campi) e ogni stima un `invito` (l’intervallo credibile scritto nel campo vuoto).
- `vietaCodice` in una delle `prove` PHP: testi che non devono comparire nella pagina.
- PDF: in `punto.html` e `quesiti.html` si può scrivere `{{d('attività','riga','campo')}}` e `{{passaggi('id')}}`, così i numeri sono quelli dell’esempio. Una prova con `apparati` ma senza `rete` usa la composizione mista (`partiMiste`), con `server.html`, `protocolli.html`, `vicinanza.html`, `vincoli.html` e `tariffe.html`.

Guida per i docenti: `docenti/index.html`. Quando si aggiunge una traccia va messa anche nella sua tabella (lo controlla `tools/valida.cjs`) e va aggiornato il numero di tracce nel testo.
