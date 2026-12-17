# Exam Lab

Ambiente web per preparare, svolgere e monitorare verifiche di C, C++, Python e Java.

Ogni verifica Python o Java apre un progetto individuale con `main.py` o `src/Main.java` vuoto. Si possono aggiungere file e cartelle e scegliere il file principale con la stella. La bozza e la consegna includono tutto il progetto. Dopo la consegna lo studente può scaricare lo ZIP o un singolo file. Il docente trova le stesse opzioni nell’anteprima.

## Struttura

- `index.html`: struttura delle schermate e Worker WebAssembly incorporato.
- `styles.css`: stili dell'applicazione e di CodeMirror.
- `app.js`: editor, area docente/studente e sincronizzazione cloud.
- `cloud-config.js`: configurazione pubblica del progetto Supabase.
- `vendor/`: CodeMirror e modalità C/C++ mantenuti localmente.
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

Le sessioni cloud possono essere conservate per 90 o 120 giorni. La scadenza
compare nell'archivio del docente e un job giornaliero elimina automaticamente
sessione e consegne scadute.

Il Worker resta nell'HTML come blocco `text/plain`: `app.js` ne legge il testo e lo avvia come Worker `blob`, `data` o classico in base alle capacità del browser.

## Verifica

```sh
node exam-lab/tests/validate-exam-lab.cjs
node exam-lab/tests/validate-cloud-contract.cjs
```

