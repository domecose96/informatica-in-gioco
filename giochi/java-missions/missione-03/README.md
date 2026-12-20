# Java Missions 03 — Il labirinto di ghiaccio

Missione didattica in 6 capitoli per studenti del quarto anno. Il programma Java dello studente controlla un labirinto interattivo con Kai e Nix: esplorazione, ritorno con una Pila personalizzata, inventario `ArrayList`, purificazione FIFO con una Coda personalizzata e ricostruzione dei sentieri con una ListaConcatenata.

## Avvio locale

Dal root del repository:

```bash
python3 scripts/serve-preview.py
```

Apri `http://127.0.0.1:8081/java-missions/index.html` e seleziona **Il labirinto di ghiaccio**, oppure apri direttamente `http://127.0.0.1:8081/java-missions/missione-03/index.html`.

Il progetto usa il runtime Java condiviso di ExamLab in `exam-lab/vendor/java-runtime.js`. Non richiede npm, build front-end o immagini esterne. Serve aprirlo tramite HTTP, non con doppio clic sul file HTML.

## Struttura del progetto

- `index.html`, `app.js`, `premium.css`: interfaccia, navigazione ed editor.
- `missions.json`, `missions.js`: capitoli, consegne, starter, suggerimenti e test.
- `engine.js`: adattatore al runtime ExamLab.
- `runtime/GhiaccioIO.java`: ponte degli eventi `@JM` verso il frontend.
- `runtime/CheckHarness.java`: test di metodo.
- `runtime/Scenario.java`: scenari deterministici del capitolo finale.
- `soluzioni/`: soluzioni di riferimento, solo sul computer del docente (in `.gitignore`, il repository è pubblico). Senza la cartella `validate_java.py` controlla solo gli starter.
- `assets/`: illustrazioni SVG locali.
- `tests/validate_java.py`: verifica completa con JDK locale.
- `PROGRESS.md`: stato delle fasi, problemi aperti e test eseguiti.

## Test Java

Con JDK 21 o successivo installato:

```bash
python3 giochi/java-missions/missione-03/tests/validate_java.py
```

Lo script compila gli starter e le soluzioni, esegue i test dei primi cinque capitoli e verifica gli scenari `normal`, `missing`, `invalid` ed `eof` del labirinto.

Controlli statici:

```bash
node --check giochi/java-missions/missione-03/app.js
node --check giochi/java-missions/missione-03/engine.js
node --check giochi/java-missions/missione-03/missions.js
python3 -m json.tool giochi/java-missions/missione-03/missions.json >/dev/null
```

## Simulazione del labirinto

Completato il capitolo finale, apri **Avvia il labirinto**. La mappa mostra posizione di Kai e Nix, stanze visitate, pila, coda, inventario, sentiero ricostruito, Cuore e portale. Puoi:

- usare **Avvia da terminale** per inserire i comandi del menu Java uno alla volta;
- usare **Esegui scenario automatico** per vedere il percorso di riferimento completo.

Il test di rendering senza browser è:

```bash
node giochi/java-missions/missione-03/tests/validate_ui.cjs
```

## Vincoli didattici

Pila, Coda e ListaConcatenata sono implementate mediante classi `Nodo` e riferimenti. Non sono usadas `java.util.Stack`, `LinkedList`, `ArrayDeque` o collezioni sostitutive. `ArrayList` è riservata all’inventario dei frammenti. Il frontend rappresenta gli stati emessi da Java e non sostituisce la logica di gioco.
