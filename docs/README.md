# Giochi informatica

Giochi didattici autonomi, le avventure Java Missions, il corso interattivo di SQL e lo strumento Exam Lab, accessibili da una home comune.

```text
GIOCHI INFORMATICA/
├── index.html                 Ingresso della home
├── home/assets/               Stili, script e anteprime della home
├── giochi/
│   ├── archivio-ombra/         SQL investigativo
│   ├── programma-il-robot/     C++
│   ├── rete-zero/              Reti
│   ├── atelier-java/           Java Swing
│   ├── java-missions/          Avventure Java
│   └── domecose-8086/          Progetto autonomo Assembly
├── lezioni/
│   ├── sql/                    Corso SQL
│   └── assembly/               Corso Assembly ed emulatore (generati, non modificare a mano)
├── exam-lab/                   Editor e sessioni per verifiche
└── scripts/                    Anteprima e pubblicazione
```

## Avvio dell’intero sito

```bash
python3 scripts/serve-preview.py
```

Apri http://127.0.0.1:8081/ e lascia il server in esecuzione.

## Corso SQL

Dalla home apri **Lezioni interattive**, oppure visita `lezioni/sql/`. Usa lo stesso indirizzo HTTP per home e corso, così il pannello **Il tuo percorso** può leggere i progressi salvati dal corso.

## Corso Assembly 8086

I sorgenti stanno in `giochi/domecose-8086/`, solo in locale. Dopo ogni modifica rigenera i file del sito, che poi vanno salvati con commit:

```bash
python3 scripts/aggiorna-assembly.py
```

Il corso finisce in `lezioni/assembly/`, l’emulatore in `lezioni/assembly/8086/`.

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
node giochi/archivio-ombra/tests/validate-game.cjs
node giochi/archivio-ombra/tests/validate-training.cjs
node giochi/archivio-ombra/tests/validate-case02.cjs
node giochi/programma-il-robot/tests/validate-robot-ui.cjs
node giochi/programma-il-robot/tests/validate-robot-map.cjs
python3 scripts/validate-layout.py
```

Il test SQL verifica anche che home, contatori e ordine del curriculum siano allineati al corso. La simulazione dell’interfaccia robot esegue anche i controlli del motore. I file con le soluzioni (`giochi/programma-il-robot/tests/validate-robot.cjs`, `giochi/programma-il-robot/scripts/robot-soluzioni-docente.js`, `giochi/java-missions/missione-03/soluzioni/`, `giochi/java-missions/missione-02/soluzioni-docente.json`) restano solo sul computer del docente: il repository è pubblico. Senza di essi i test relativi vengono saltati.

## Pubblicazione

```bash
python3 scripts/build-site.py
```

La cartella generata `dist/` contiene i file web e la configurazione per GitHub Pages; non va modificata a mano e si può cancellare in qualsiasi momento. La pubblicazione avviene con il workflow `.github/workflows/deploy.yml` (avvio manuale da GitHub → Actions → DomeCose Deploy), che rigenera `dist/` da `main` e la carica su GitHub Pages. Il ramo `gh-pages` non è più usato per pubblicare. Tre piccole pagine di reindirizzamento nella sola distribuzione mantengono validi i vecchi link dei giochi e dei livelli.

### Sviluppo e rilascio

1. Lavora sul ramo di sviluppo (`sviluppo`, pubblicato su GitHub come `sviluppo-principale`) e salva le modifiche con commit e push.
2. Esegui i controlli pertinenti e integra le modifiche approvate in `main`.
3. Per pubblicare, apri **Actions → DomeCose Deploy → Run workflow** e seleziona `main`.
4. Attendi che i job **Genera e verifica il sito** e **Pubblica DomeCose** terminino correttamente, poi controlla il risultato su https://www.domecose.it/.

Un commit, un push o un merge non pubblicano automaticamente il sito. Il branch `public-view-counts` è dedicato ai conteggi delle visualizzazioni: viene aggiornato dal workflow `.github/workflows/view-counts.yml` ogni ora e non è un branch di sviluppo o di rilascio.

La build comprime CSS e JS solo dentro `dist/` con [esbuild](https://esbuild.github.io/): i sorgenti restano leggibili. Il workflow lo installa da solo. In locale, senza esbuild, la build funziona lo stesso ma non comprime (per provarla compressa: `npm install --no-save esbuild` nella cartella del sito). Le librerie già pronte in `vendor/` e `runtime/` non vengono toccate.

La build genera metadati SEO, `sitemap.xml` e `robots.txt` dai file pubblicati. Una nuova cartella pubblica con un `index.html` viene rilevata automaticamente. Per assegnarle titolo, descrizione e immagine specifici, aggiungi la sua scheda in `scripts/site_seo.py`; altrimenti si usano i metadati o il testo della pagina. Le pagine tecniche e quelle con `noindex` restano fuori dalla sitemap.

```bash
python3 scripts/validate-seo.py
```

Sito: https://www.domecose.it/

Progressi e preferenze restano nel browser del visitatore. Il corso mantiene i salvataggi della versione precedente quando viene aperto dallo stesso indirizzo. Non occorre un server applicativo.

## Sistemi e reti

`giochi/rete-zero/` contiene **Rete Zero — La città isolata**, un primo episodio autonomo con tre missioni su IPv4 e subnetting. È pubblicato su https://www.domecose.it/rete-zero/.

## Media

Usa MP3 (96–128 kbps) per la musica e WebP per le immagini: niente WAV o PNG grandi nelle cartelle pubblicate. Per la musica di sottofondo metti `preload="none"` sul tag `<audio>`, così il file si scarica solo quando parte. `scripts/validate-layout.py` segnala come errore ogni file in `assets/` che nessuna pagina usa.
