# Giochi informatica

Quattro giochi didattici autonomi e un corso interattivo di SQL, accessibili da una home comune.

```text
GIOCHI INFORMATICA/
├── index.html                 Home comune
├── home-assets/               Stili, script e anteprima della home
├── lezioni/sql/               Corso SQL: 21 lezioni e 42 attività
├── archivio-ombra/            SQL: gioco, immagini, audio e SQLite
│   ├── index.html
│   ├── assets/
│   ├── vendor/
│   ├── scripts/
│   └── tests/
├── programma-il-robot/        C++: gioco, mappa, motore e risorse
│   ├── index.html
│   ├── robot-livello.html
│   ├── assets/
│   ├── scripts/
│   └── tests/
├── rete-zero/                 Sistemi e reti
├── atelier-java/               Java e OOP
└── scripts/                   Anteprima e preparazione della pubblicazione
```

## Avvio dell’intero sito

```bash
python3 scripts/serve-preview.py
```

Apri http://127.0.0.1:8081/ e lascia il server in esecuzione.

## Corso SQL

Dalla home apri **Lezioni interattive**, oppure visita `lezioni/sql/`. Usa lo stesso indirizzo HTTP per home e corso, così il pannello **Il tuo percorso** può leggere i progressi salvati dal corso.

## Giochi indipendenti

Per provare Archivio Ombra o Programma il robot in modo autonomo, puoi seguire le istruzioni nel README del rispettivo gioco.

Per avviarne uno soltanto, esegui dalla sua cartella:

```bash
python3 scripts/serve-preview.py --port 8082
```

Apri http://127.0.0.1:8082/. Archivio Ombra richiede HTTP per caricare SQLite/WebAssembly; il robot funziona anche aprendo direttamente il suo index.html.

## Controlli

```bash
node lezioni/sql/tests/engine.test.js
node archivio-ombra/tests/validate-game.cjs
node archivio-ombra/tests/validate-training.cjs
node archivio-ombra/tests/validate-case02.cjs
node programma-il-robot/tests/validate-robot-ui.cjs
node programma-il-robot/tests/validate-robot-map.cjs
python3 scripts/validate-layout.py
```

Il test SQL verifica anche che home, contatori e ordine del curriculum siano allineati al corso. La simulazione dell’interfaccia robot esegue anche i controlli del motore.

## Pubblicazione

```bash
python3 scripts/build-site.py
```

La cartella generata `dist/` contiene i file web e la configurazione per GitHub Pages. Il ramo `gh-pages` pubblica questi file alla radice; `main` conserva sorgenti, documentazione e test. Tre piccole pagine di reindirizzamento nella sola distribuzione mantengono validi i vecchi link dei giochi e dei livelli.

La build genera metadati SEO, `sitemap.xml` e `robots.txt` dai file pubblicati. Una nuova cartella pubblica con un `index.html` viene rilevata automaticamente. Per assegnarle titolo, descrizione e immagine specifici, aggiungi la sua scheda in `scripts/site_seo.py`; altrimenti si usano i metadati o il testo della pagina. Le pagine tecniche e quelle con `noindex` restano fuori dalla sitemap.

```bash
python3 scripts/validate-seo.py
```

Sito: https://www.domecose.it/

Progressi e preferenze restano nel browser del visitatore. Il corso mantiene i salvataggi della versione precedente quando viene aperto dallo stesso indirizzo. Non occorre un server applicativo.

## Prototipo Sistemi e reti

`rete-zero/` contiene **Rete Zero — La città isolata**, un primo episodio autonomo con tre missioni su IPv4 e subnetting. È accessibile dalla home locale; non è stato pubblicato.
