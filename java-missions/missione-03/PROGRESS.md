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

### Attività completate

- Completi contenuti didattici, consegne, starter, suggerimenti e test per i capitoli 1–5.
- Aggiunta la soluzione di riferimento del capitolo finale in `soluzioni/Main.java`.
- Implementate `Pila`, `Coda` e `ListaConcatenata` mediante `Nodo`, senza collezioni sostitutive.
- Aggiunti `contenuto()` a Pila e Coda per la visualizzazione non distruttiva dello stato.
- Creati `GhiaccioIO.java`, `CheckHarness.java` e `Scenario.java`.
- Implementati gli scenari `normal`, `missing`, `invalid` ed `eof`.
- Separato le soluzioni di riferimento dal frontend in `soluzioni/`.
- Aggiunto `tests/validate_java.py` e la documentazione locale in `README.md`.

### Problemi aperti

- La mappa interattiva e la riproduzione degli eventi nel frontend sono in Fase 4.
- Il collaudo nel browser con il worker TeaVM reale è ancora da eseguire.

### Prossimi passi

- Fase 4: labirinto interattivo, riproduzione degli eventi Java e integrazione del finale.

### Test eseguiti

- `python3 java-missions/missione-03/tests/validate_java.py`:
  - ingresso: 5/5 test e starter compilato;
  - frammenti: 5/5 test e starter compilato;
  - tracce: 5/5 test e starter compilato;
  - altare: 6/6 test e starter compilato;
  - sentieri: 5/5 test e starter compilato;
  - cuore: 3/3 test di metodo e scenari `normal`, `missing`, `invalid`, `eof` superati.
- `node --check` su `app.js`, `engine.js`, `missions.js` e `catalogo.js`.
- `python3 -m json.tool` su `missions.json`.
- `git diff --check`.
