# Exam Lab

Ambiente web per preparare, svolgere e monitorare verifiche di C, C++, Python, Java e SQL.

Ogni verifica Python o Java apre un progetto individuale con `main.py` o `src/Main.java` vuoto. Si possono aggiungere file e cartelle e scegliere il file principale con la stella. La bozza e la consegna includono tutto il progetto. Dopo la consegna lo studente può scaricare lo ZIP o un singolo file. Il docente trova le stesse opzioni nell’anteprima.

SQL usa SQLite (sql.js, in `vendor/sqljs/`): ogni database è un Worker che resta acceso finché la pagina è aperta, quindi le tabelle restano tra un'esecuzione e l'altra (niente viene salvato nel browser). Codice in `sql-lab.js` e `sql-lab.css`. Nell'editor libero la barra a sinistra funziona come i progetti Java: database al posto dei progetti (nuovo, rinomina, azzera, elimina, importa .sql/.db, esporta .sql o .sqlite) e tabelle al posto dei file (colonne, chiavi, righe). Il terminale è sostituito dal pannello Risultati (una scheda per istruzione, errori in italiano con la riga e il nome corretto suggerito), Sfoglia (dati a pagine di 100 righe) e Struttura. «Esegui» lancia la selezione se c'è; «Controlla» lavora su una copia e non modifica il database; Stop o tempo scaduto riportano il database a prima dell'esecuzione. Nelle verifiche SQL il docente scrive o importa lo script del database (CREATE TABLE e INSERT, al massimo 200 KB) e lo prova con «Prova il database»; lo script viaggia nella sessione (`exam.sqlSetup`) e non serve nessuna migrazione. Lo studente parte da quel database, lo vede nella barra a sinistra e può riportarlo all'inizio con «Ripristina»; ricaricando la pagina il database riparte dallo script del docente, il codice resta salvato online.

## Struttura

- `index.html`: struttura delle schermate e Worker WebAssembly incorporato.
- `styles.css`: stili dell'applicazione e di CodeMirror.
- `app.js`: editor, area docente/studente e sincronizzazione cloud.
- `cloud-config.js`: configurazione pubblica del progetto Supabase.
- `vendor/`: CodeMirror, motori Python e Java, compilatore C/C++ (`vendor/clang`, yowasp clang 21.1.4-3, circa 100 MB) e libreria Supabase (`vendor/supabase`, 2.119.2), tutti serviti dal sito; i CDN restano solo come riserva.
- `sw.js`: service worker che conserva una copia dei motori e della pagina. All'ingresso in sala d'attesa scarica il motore del linguaggio della prova, così il terminale funziona anche se la rete cade. Se si aggiornano i file in `vendor/` alzare `ENGINE_CACHE`.
- `assets/`: immagini usate dall'interfaccia.
- `tests/validate-exam-lab.cjs`: controllo dei riferimenti e della sintassi.
- `tests/validate-cloud-contract.cjs`: corrispondenza tra frontend e RPC cloud.
- `supabase/`: migrazione completa, documentazione e scenario end-to-end del backend.

Lo storico cloud registra le uscite e i tentativi di copia, taglia e incolla.
Le migrazioni `202612160003_clipboard_event_types.sql` e
`202612160004_student_lock_heartbeat.sql` distinguono gli eventi appunti e
sincronizzano lo stato di sospensione locale dopo una riconnessione. La
`202612160005_reconnect_after_stale_heartbeat.sql` registra e sospende un
rientro dopo un contatto scaduto. La `202612160006_authorized_incident_retry.sql`
rende idempotenti gli incidenti ritentati e fa prevalere lo sblocco docente.
La `202612160007_fix_event_identity_resolution.sql` corregge la risoluzione dei
parametri nel registro eventi, così uscite e appunti vengono salvati correttamente.
La `202612200001_offline_grace_and_deadline.sql` porta a 45 secondi la tolleranza
per un contatto mancato e consegna automaticamente, con motivo «tempo scaduto», le
prove rimaste sospese alla scadenza (anche quando il docente apre l'elenco sessioni).

Il docente può permettere i suggerimenti di completamento (Python, Java e SQL) in una
singola verifica con la spunta nel modulo; di default restano spenti durante la prova.
Nell'editor libero sono accesi e si possono spegnere dalle impostazioni.

Le sessioni cloud possono essere conservate per 90 o 120 giorni. La scadenza
compare nell'archivio del docente e un job giornaliero elimina automaticamente
sessione e consegne scadute.

Il Worker resta nell'HTML come blocco `text/plain`: `app.js` ne legge il testo e lo avvia come Worker `blob`, `data` o classico in base alle capacità del browser.

## Verifica

```sh
node exam-lab/tests/validate-exam-lab.cjs
node exam-lab/tests/validate-cloud-contract.cjs
node exam-lab/tests/validate-sql.cjs
```

