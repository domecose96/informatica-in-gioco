# Java Missions · Operazione Natale — revisione grafica 2.0

Prima avventura di ripasso Java per DomeCose. Progetto HTML/CSS/JavaScript senza dipendenze front-end: compila ed esegue davvero i file Java nel browser usando il Worker TeaVM/WebAssembly condiviso da ExamLab.

## Avvio

Pubblica la cartella insieme a `exam-lab/` sullo stesso dominio, oppure servila localmente con un normale server statico. Java Missions carica `../../../exam-lab/vendor/java-runtime.js` e non richiede Python, JDK o installazioni sui computer degli studenti.

Scegli un livello, apri il primo capitolo, scrivi il codice e premi Verifica obiettivi. Il compilatore e l'esecuzione avvengono nel Worker Java reale di ExamLab. Dopo l'ultimo capitolo, avvia l'automazione: gli eventi provengono dal programma Java dello studente.

## Percorso

- Livello 1: Regalo, RegaloNormale, RegaloGigante, RegaloMagico, RegaloDifettoso, Slitta, Main (generazione e finale): 8 capitoli.
- Livello 2: include Renna e una variante di Slitta che gestisce quattro renne: 9 capitoli.
- I requisiti sono tratti dalla consegna Operazione Natale presente nello ZIP originale. Le firme aggiuntive dei getter, `generaRegali`, `gioca` e `MissioneIO` sono contratti didattici introdotti per l'autoverifica e la visualizzazione. La traccia originale prevedeva anche funzionalità extra (imprevisti casuali, punteggio, livelli da 6/10 regali); non sono implementate nella prima versione.
- La revisione grafica 2.0 utilizza una nuova illustrazione panoramica originale per homepage, prologo e sfondo narrativo comune, più le miniature specifiche dei capitoli dalla prima versione (da sostituire con scene autonome ad alta risoluzione in una futura revisione). Nessun mockup UI è usato come interfaccia: pulsanti, editor e pannelli sono elementi HTML interattivi. Nessuna immagine esterna viene caricata a runtime.
- L'editor conserva il progetto in `localStorage`, con evidenziazione della sintassi, numeri di riga, indentazione, schede dei file, terminale e test. I file dei capitoli precedenti si consultano e si modificano tornando al relativo capitolo; una modifica invalida i traguardi successivi.
- I test compilano i file veri. I test di metodo usano reflection e valori multipli, e i test finali usano scenari deterministici per coprire vittoria, riposo, energia insufficiente e mezzanotte. Non verificano ogni possibile implementazione o situazione.
- Il menu del Main può essere eseguito con input anticipato. La simulazione finale può riprodurre la sequenza di comandi predefinita oppure una sequenza immessa dall'utente. Il carico della simulazione è fisso per rendere confrontabili le prove, mentre `Main.main` genera realmente otto regali casuali come richiesto.

## File

- `index.html`, `style.css`, `premium.css`, `app.js`: interfaccia cinematografica e progressione.
- `missions.js`: definizione narrativa, consegne, suggerimenti e scaffolding. Le soluzioni di riferimento sono in `soluzioni-docente.json`, solo sul computer del docente (in `.gitignore`).
- `missions.json`: definizioni complete incluse le verifiche di metodo.
- `engine.js`: adattatore al runtime Java condiviso di ExamLab.
- `runtime/MissioneIO.java`: ponte di eventi (fornito dal gioco, non scritto dallo studente).
- `runtime/CheckHarness.java`: esecuzione dei test di metodo.
- `runtime/Scenario.java`: scenari ripetibili per il Main e la simulazione.
- `INTEGRAZIONE-EXAMLAB.md`: contratto dell'adattatore e protocollo del runtime condiviso.

## Verifica

Le soluzioni di riferimento sono state verificate con il runner JDK precedente. Il nuovo adattatore usa il Worker Java reale di ExamLab; il collaudo browser completo dell'integrazione deve essere eseguito in Chromium con il runtime caricato dal percorso `../../../exam-lab/vendor/java-runtime.js`.

### Collaudo revisione 2.0

La grafica e il protocollo visuale restano invariati. Il finale rimane una mappa SVG 2D con animazione, non un ambiente 3D.
