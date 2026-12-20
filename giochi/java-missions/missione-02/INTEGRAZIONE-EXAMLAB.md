# Integrazione con il motore Java di ExamLab

Java Missions usa il runtime Java TeaVM/WebAssembly già pubblicato da ExamLab in `../../../exam-lab/vendor/java-runtime.js`. Il progetto non contiene un runtime Java duplicato e non include `server.py`.

## Obiettivo

Inserire Java Missions nella sezione Gioca di DomeCose e utilizzare esclusivamente il runtime Java esistente di ExamLab, mantenendo la progressione e la verifica automatica. Preferire il runtime/worker già isolato, senza duplicare la UI ExamLab, senza iframe e senza dipendenze dal login o dalle sessioni di verifica.

## Contratto di `engine.js`

Il front-end invoca:

```js
await JavaEngine.health(); // {ready: boolean, engine: string}
await JavaEngine.execute({
    chapter: 'regalo', track: 'basic', mode: 'verify',
    stdin: '', files: {'Regalo.java': '...'}
});
// {compiled: boolean, ok: boolean, output: string,
//  tests: [{ok: boolean, detail: string}], events: [[type, ...args]]}
```

Modalità `compile`, `verify`, `run`, `simulate`. `run` lancia `Main`, con input anticipato. `verify` compila il progetto insieme al necessario harness e lo esegue nel Worker ExamLab. `simulate` compila con `MissioneIO.java` e `Scenario.java`, esegue `Scenario` con argomento `demo` e restituisce il flusso di eventi. La verifica finale riproduce nel browser i cinque controlli originali, compresi i due casi di mezzanotte. Il successo deriva sempre dall'esecuzione Java reale.

## Protocollo visuale

`MissioneIO.java` è aggiunto al progetto solo al momento dell'esecuzione; non deve essere modificabile dallo studente. Le righe di output che iniziano con `@JM\t` sono eventi. Separare per tabulazione, rimuovere il primo campo e inviare le liste al front-end. Il resto è output terminale. Le righe `@TEST\t` indicano risultati di un harness, una per obiettivo.

Gli eventi `INIZIO`, `CONSEGNA`, `RIPOSO`, `STATO`, `FINE` contengono `HH:mm`, minuti, energia, consegnati, restanti. `PACCO` contiene destinatario, tipo, tempo e consumo. `RENNA` contiene nome ed energia individuale; `ESITO` contiene VITTORIA, SCONFITTA, ABBANDONO o IN_CORSO. La simulazione non deve ricalcolare il tempo e l'energia in JavaScript.

## Lavoro nel repository DomeCose

1. Individuare i sorgenti del motore Java multifile e il metodo che compila/esegue file, riceve stdin e restituisce stdout/stderr/exit code. Non presumere nomi o percorsi del motore.
2. Spostare la cartella statica del gioco in un percorso coerente con gli altri giochi. Usare il tema e il logo ufficiali DomeCose anziché la testata dimostrativa, mantenendo l'impaginazione del laboratorio.
3. `engine.js` carica il runtime condiviso, invia i progetti multifile al Worker ExamLab e porta nel browser i test di `missions.json` e la logica dei cinque controlli finali. Reflection resta utilizzata dal progetto perché supportata dall'harness Java fornito; se un browser/runtime la rifiuta, il test restituisce un errore reale e non un successo simulato.
4. Verificare isolamento, limiti di tempo e memoria, stop del programma, input anticipato, errori di compilazione e reset. Non eseguire Java di studenti tramite il runner locale non isolato.
5. Verificare tutti i capitoli, entrambi i livelli, ripristino dal browser e comportamento dopo la modifica di una classe già completata. Verificare anche la responsività e il fullscreen del gioco (senza vincoli di ExamLab).
6. Il runner locale non è incluso nella build pubblica. Nessun iframe, nessuna dipendenza da account o dati personali. Se il runtime condiviso non è disponibile, viene mostrato un errore senza simulare verifiche positive.

Questa architettura consente di aggiungere in futuro avventure mensili con un nuovo pacchetto di scene, capitoli, test e simulazioni, ma la release consegnata contiene soltanto Natale.
