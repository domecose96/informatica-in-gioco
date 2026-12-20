# Java Missions – organizzazione per missioni

- `index.html`: catalogo comune, `catalogo.js` e `mission-catalog.css`.
- `missione-01/`: Il mistero di Villa Hollow, con 7 capitoli, asset e runtime di supporto Java.
- `missione-02/`: Operazione Natale, con 9 capitoli, asset, musica e runtime di supporto Java.
- `missione-03/`: Il labirinto di ghiaccio, con 6 capitoli, asset originali e runtime di supporto Java.
- `shared/`: logo, foglio di stile comune, editor CodeMirror e suggerimenti Java.
- `halloween.html`: reindirizzamento di compatibilità con il vecchio URL.

## Installazione

1. Fai una copia della tua attuale cartella `java-missions` fuori dal repository. Se contiene aggiornamenti locali non inclusi negli ZIP, trasferiscili nelle nuove sottocartelle prima della sostituzione.
2. Sostituisci l'intera cartella `java-missions` (non una semplice unione, che lascerebbe i vecchi file alla radice).
3. Mantieni `exam-lab` al suo posto nella radice di GIOCHI INFORMATICA. Non sostituirlo con questo ZIP.
4. Apri tutta la radice del repository in VS Code, avvia Live Server e visita `giochi/java-missions/index.html`.
5. Prova tutte le missioni, compreso il pulsante Esegui.

Gli adattatori caricano `../../exam-lab/vendor/java-runtime.js?v=010-2` relativo al proprio script. I manifest e i file di supporto restano nella propria missione. Il runtime ExamLab effettivo non è incluso nell'archivio.

Le chiavi localStorage delle due missioni non sono cambiate. I progressi rimangono nel medesimo browser e origin (protocollo, host, porta). Il catalogo è di sola lettura rispetto ai progressi. Non cancellare i dati del browser.

## Verifiche e limiti

La riorganizzazione parte dal sorgente originale Natale `java-missions(2).zip` e dall'ultima release Halloween, compreso il fix del motore Java. Nessuna modifica alle tracce, ai test, ai sorgenti Java, agli asset o alla simulazione di Natale. Il codice di navigazione e il percorso di caricamento ExamLab sono stati adattati alla nuova posizione. Il catalogo è separato dalla logica didattica.

Controlli di questa riorganizzazione: 34 dei 39 file originali Natale (esclusi i metadati macOS) identici byte per byte; 5 adattati (HTML, app.js, engine.js e 2 documenti), nessuno mancante. Sintassi JavaScript e riferimenti HTML/CSS verificati. Test UI Chromium in memoria: catalogo, avanzamento salvato, collegamenti di navigazione, homepage, primo laboratorio di entrambe le missioni. Risoluzione degli URL del runtime verificata staticamente. Il test UI usa uno stub del runtime solo per l’indicatore di disponibilità e intercetta i cambi pagina, perché l’ambiente di test blocca la navigazione HTTP; non verifica la compilazione TeaVM reale. Lo stub non è incluso nel prodotto.
