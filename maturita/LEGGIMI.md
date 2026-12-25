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

Altre opzioni usate dalla 2025: `oggi: 'AAAA-MM-GG'` ferma il giorno del database di prova (CURDATE, DATE_SUB e simili funzionano come in MySQL); `nominativo: [i, j]` in una query accetta nome e cognome in una o due colonne, in qualsiasi ordine; `cerca: ['<form', …]` in una prova PHP indica che cosa deve esserci nella pagina; una riga di `schema` può essere `{ n, c, varianti }`. Senza una prova nell’indirizzo si riapre l’ultima usata, altrimenti la più recente pronta.
Attività `progetto` (punto sull’applicazione web): `pagine` con chi le usa, `passaggi` nell’ordine giusto, `domande` sui rischi.
Le soluzioni stanno nel file della prova: su un sito statico sono leggibili nel sorgente.
PDF della soluzione: `node tools/soluzione.cjs <id>` (serve playwright-core), con tabelle, applicazione e quesiti in `tools/soluzioni/<id>/`. In fondo a ogni pagina c’è la firma DomeCose (`tools/domecose.svg`, copia di `home/assets/brand/domecose.svg`). Va rifatto quando cambiano i contenuti.
Attività PHP: `casi` sono le richieste che lo studente può provare, `prove` quelle di Verifica. Pagine giuste e sbagliate stanno in `tools/soluzioni/<id>/pagine.js` e si controllano con `CHROMIUM=<percorso> node tools/valida-php.cjs <id>` (serve playwright-core). Per rifare il motore: istruzioni in `tools/motore-php/costruisci.mjs`.
`tools/` non va pubblicata.

Il pulsante Soluzione si apre dopo un tentativo (Verifica, oppure Esegui con qualcosa di scritto); prima spiega che cosa fare. Mostra solo il punto aperto e lo ricava dai contenuti: `ok`, `bene` e `accetta` per le voci, `esempio` per le ipotesi, `rami` (e `consiglio`) per le associazioni, `bene` per le pagine del progetto.

Prima di «Tabelle» ogni traccia ha «Quali tabelle?» (`id: 'quali'`): il punto 3 chiede un sottoinsieme, e lo studente decide quali tabelle conviene scrivere. Quelle con «Conviene scriverla» devono essere le stesse da creare in «Tabelle». `accettato` è il messaggio finale quando c’è una scelta accettabile.

I testi del Ministero sono CC BY 3.0 (note legali del sito, lette il 25/12/2026): `fonte` nella traccia e `pdf` nell’indice compaiono sotto il testo e nel PDF. Loghi e immagini di terzi non sono compresi.
