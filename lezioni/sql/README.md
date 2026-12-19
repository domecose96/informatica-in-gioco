# DomeCose SQL — 1.0, revisione tecnica

Corso statico: 7 moduli, 21 lezioni, 128 passaggi, 42 attività, IT/EN/FR. Nessun framework o server necessario per l'esecuzione.

## Pubblicazione

Estrarre l'intero ZIP nella cartella `lezioni/sql/`, sovrascrivendo i file omonimi. Conservare il percorso e il dominio esistenti per mantenere il localStorage. I nuovi file JavaScript devono essere pubblicati tutti insieme. `assets/favicon.svg` è un fallback locale; sul dominio DomeCose si ripristinano il logo e la favicon del sito. I link al sito principale sono assoluti. Il corso può funzionare anche senza server, nei browser che consentono gli script locali; il ritorno al sito richiede una connessione.

## Architettura

- `engine.js`: tokenizzazione, parser, valutazione SELECT, DDL, DML, set, viste, privilegi e transazioni simulate.
- `lessons.js`: contenuti, esempi e consegne; identificativi delle lezioni invariati.
- `storage.js`: schema additivo e salvataggio dei progressi con la chiave storica `dilum-sql-course-v3`.
- `course.js`: navigazione, editor, feedback, verifica delle attività.
- `visualizations.js`: pannelli e visualizzazioni dei moduli.
- `i18n.js`: contenuti e interfaccia multilingue. Le nuove chiavi stabili `SQL_I18N.ui()` convivono con il dizionario storico e con le traduzioni dinamiche.
- `aspetto.js`: tema chiaro/scuro (stessa preferenza della home, chiave `domecose-home-theme`) e medaglie dei moduli completati.
- `programma/`, `docenti/`, `pagine.css`: pagine statiche indicizzabili (programma, una pagina per lezione, guida per i docenti). `programma/` si rigenera da `lessons.js` con `python3 tools/build_pages.py`; il link `?lezione=<id>` apre direttamente una lezione.
- `boot.js`: inizializzazione, diagnostica e avvio. Mantenere l'ordine degli script indicato in index.html.
- `course.css`, `visualizations.css`: stili condivisi; sono state rimosse 60 dichiarazioni/regole ridondanti o obsolete, mantenendo gli override responsivi intenzionali.

## Manutenzione e verifica

Dopo aver modificato JS/CSS, dalla cartella del corso eseguire `python3 tools/update_versions.py`: aggiorna le versioni nel markup usando SHA-256 dei contenuti, senza dipendenze esterne.

Test motore, migrazione non distruttiva, chiavi stabili di traduzione e conteggio lezioni: `node tests/engine.test.js` (Node.js 18+).

Test UI facoltativo: `pip install playwright`, `playwright install chromium`, quindi `python3 tests/browser_test.py`. Per usare un Chromium già installato, impostare `CHROMIUM_PATH`. Il test incorpora le risorse locali per consentire anche ambienti con navigazione bloccata. Verifica tutti i passaggi, le 42 attività, avvisi, progressi e sette risoluzioni per ogni lingua.

## Esito revisione

- Tutti i test motore e UI sopra descritti sono passati nelle tre lingue; verificati anche entrambi i quiz introduttivi.
- Confronto della geometria e degli stili principali su otto lezioni rappresentative e tre risoluzioni (1440×900, 1024×768 e 390×844): corrispondenti alla versione precedente.
- Le migrazioni storiche che cancellavano bozze/completamenti sono state sostituite da una versione globale non distruttiva. Non vengono ricalcolati i completamenti preesistenti di eventuali versioni didattiche più vecchie.
- Il simulatore conserva il confronto rigoroso tra numero/stringa e il risultato NULL per divisione/resto per zero, aggiungendo un avviso localizzato. Rifiuta confronti concatenati non parentetici. Non è un DBMS completo.
- La migrazione a chiavi stabili copre 89 messaggi; le altre traduzioni storiche continuano a usare dizionario e MutationObserver. I test delle chiavi stabili non costituiscono un audit semantico di tutte le traduzioni storiche.
- Rimangono da eseguire sul dispositivo reale il collaudo Safari, la navigazione da file locale (bloccata nell'ambiente di test) e la verifica sul dominio pubblicato.
