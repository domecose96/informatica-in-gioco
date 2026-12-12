# Exam Lab

Ambiente web per preparare, svolgere e monitorare verifiche di C e C++.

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

Le sessioni cloud possono essere conservate per 90 o 120 giorni. La scadenza
compare nell'archivio del docente e un job giornaliero elimina automaticamente
sessione e consegne scadute.

Il Worker resta nell'HTML come blocco `text/plain`: `app.js` ne legge il testo e lo avvia come Worker `blob`, `data` o classico in base alle capacità del browser.

## Verifica

```sh
node exam-lab/tests/validate-exam-lab.cjs
node exam-lab/tests/validate-cloud-contract.cjs
```

