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
- Collegata la missione 03 al catalogo Java Missions e aggiornato `java-missions/README.md`.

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

### Problemi aperti

- Rifinitura grafica responsive e regressioni finali nella Fase 5.

### Prossimi passi

- Fase 5: controllo layout desktop/mobile, regressioni delle missioni precedenti e checkpoint finale.

### Test eseguiti

- `python3 java-missions/missione-03/tests/validate_java.py`: tutti i test dei capitoli 1–5 e gli scenari finali superati.
- `node java-missions/missione-03/tests/validate_ui.cjs`: rendering della simulazione superato.
- Chromium + Playwright: verifica TeaVM di tutti i capitoli, scenario automatico con `VITTORIA` e terminale manuale con posizione `Ingresso` ed esito `ABBANDONO`.
- `node --check` su `app.js`, `engine.js`, `missions.js` e `catalogo.js`.
- `python3 -m json.tool` su `missions.json`.
- `git diff --check`.
