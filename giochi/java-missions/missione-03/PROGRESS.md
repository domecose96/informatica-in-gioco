# Progressi — Il labirinto di ghiaccio

## Fase 1 — Analisi e predisposizione

- Repository recuperato e branch di sviluppo creato.
- Verificata l'assenza di modifiche della sessione `session_failed`.
- Analizzate Villa Hollow e Operazione Natale: capitoli, editor, terminale, asset, runtime e validazioni.
- Documentato il contratto del motore ExamLab e l'architettura della nuova missione in `ANALISI.md`.

## Fase 2 — Struttura grafica e navigazione

- Creata la homepage con identità visiva invernale e asset SVG locali.
- Creati i sei capitoli con navigazione progressiva e salvataggio dei progressi in `localStorage`.
- Predisposto prologo, schermate narrative, editor CodeMirror, terminale e pannello degli obiettivi.
- Aggiunto l'adattatore `engine.js` al runtime ExamLab condiviso.
- Collegata la missione 03 al catalogo Java Missions e aggiornato `giochi/java-missions/README.md`.

## Fase 3 — Contenuti, starter e validazione Java

- Completati contenuti didactici, consegne, starter, suggerimenti e test per i capitoli 1–5.
- Aggiunta la soluzione di riferimento del capitolo finale in `soluzioni/Main.java`.
- Implementate `Pila`, `Coda` e `ListaConcatenata` mediante `Nodo`, senza collezioni sostitutive.
- Aggiunto il metodo `contenuto()` a Pila e Coda per la visualizzazione non distruttiva dello stato.
- Creati `GhiaccioIO.java`, `CheckHarness.java` e `Scenario.java`.
- Implementati gli scenari `normal`, `missing`, `invalid` ed `eof`.
- Separato le soluzioni di riferimento dal frontend in `soluzioni/`.
- Aggiunto `tests/validate_java.py` e la documentazione locale in `README.md`.

## Fase 4 — Labirinto interattivo e integrazione Java

- Sostituito il segnaposto con una mappa SVG interattiva degli otto ambienti.
- Aggiunti pannelli per posizione, stanze visitate, pila, coda, inventario, lista concatenata, Cuore e portale.
- Implementati terminale manuale con input Java e scenario automatico.
- Aggiunti controlli avvia, ferma e nuova partita.
- Aggiunto `tests/validate_ui.cjs` per la logica di rendering degli eventi.

## Fase 5 — Rifinitura grafica, overflow desktop e verifica finale

- **Rifinitura grafica di Kai e Nix**: aggiornati `cover.svg`, `cover_1.svg` e `cover_6.svg` con personaggi più dettagliati (voli, sciarpa, zaino e lanterna per Kai; zampe, codina, orecchie e baffi per Nix).
- **Overflow verticale su desktop**: la view simulazione `.ice-sim` ora ha vincoli `height`/`overflow` su desktop (`min-width:1101px`), allineati a `.sim-wow`. Unificato il calcolo dell'altezza del workspace con flexbox invece di valori fissi contrastanti.
- **Verifica homepage ed editor**: tutte le risorse (HTML, CSS, JS, SVG, JSON) rispondono 200 via server locale. Missioni 01 e 02 e file condivisi non modificati.
- **Controlli responsive**: breakpoints verificati a `1200px`, `1101px`, `1051px`, `1050px`, `1000px`, `760px`, `620px`, `480px`, `380px` e `350px`.

### Problemi aperti

- Nessuno. Fase 5 completata.

### Prossimi passi

- Checkpoint finale e pull request draft.

### Test eseguiti

- `python3 giochi/java-missions/missione-03/tests/validate_java.py`: tutti i test dei capitoli 1–5 e gli scenari finali superati.
- `node giochi/java-missions/missione-03/tests/validate_ui.cjs`: rendering della simulazione superato.
- Chromium + Playwright: verifica TeaVM di tutti i capitoli, scenario automatico con `VITTORIA` e terminale manuale con posizione `Ingresso` ed esito `ABBANDONO`.
- `node --check` su `app.js`, `engine.js`, `missions.js` e `catalogo.js`.
- `python3 -m json.tool` su `missions.json`.
- `git diff --check`.
- Server locale: tutte le risorse della missione 03 rispondere 200; missioni 01/02 e file condivisi invariati.
