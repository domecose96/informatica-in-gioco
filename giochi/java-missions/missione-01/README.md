# Java Missions — Il mistero di Villa Hollow

## Installazione su DomeCose

Questo archivio mantiene la cartella `giochi/java-missions/` originale, con il percorso Natale e i relativi asset. Sostituisci/unisci la cartella nella stessa posizione del repository (senza aggiungere un ulteriore livello `java-missions`). Non spostare la cartella `exam-lab` già presente.

Il catalogo `../index.html` propone due missioni. Halloween si apre in `missione-01/index.html` e utilizza il motore Java TeaVM/WebAssembly esistente all'indirizzo relativo `../../../exam-lab/vendor/java-runtime.js?v=010-2`. Nessun nuovo backend, nessuna libreria online aggiuntiva. Il progetto non include il runtime ExamLab: la compilazione richiede la copia già presente nel sito. Aprire tramite HTTP(S), non con doppio clic su un file HTML locale.

## Didattica

7 capitoli, 5 classi finali: Fantasma, Oggetto, Investigatore, Villa, Main. I capitoli 2 e 5 estendono rispettivamente Fantasma e Investigatore senza sovrascrivere quanto scritto in precedenza. Non occorrono ereditarietà, ArrayList o polimorfismo. Il salvataggio dei progressi di Halloween usa `domecose-java-missions-halloween-v1`, separato da Natale. Non sono incluse soluzioni nei manifest Halloween pubblici.

## Simulazione

Il programma dello studente viene compilato ed eseguito con il worker Java condiviso. `runtime/HollowIO.java` è aggiunto al progetto solo nel capitolo finale. Il supporto legge lo stato dei cinque custodi, degli oggetti e dell'inventario; non determina gli esiti. `halloween-sim.js` aggiorna la grafica esclusivamente dagli eventi `@JM` di Java. In modalità manuale il terminale invia input al programma in esecuzione. I pulsanti rapidi si attivano se il Main usa le intestazioni di menu documentate; in caso contrario il terminale resta utilizzabile. In modalità sequenza, viene realmente eseguito il Main con un input di esempio fisso, quindi vengono riprodotti gli eventi ricevuti. La sequenza non calcola la soluzione nel browser. Il giocatore può fermare la riproduzione, andare avanti per passi o riavviare. Non ci sono risorse energetiche: tre consegne di oggetti presenti ma errati causano sconfitta. I comandi non validi non consumano tentativi.

## Controlli effettuati

- Compilazione dei sorgenti Java di riferimento con JDK locale.
- 24 test funzionali sui capitoli 1–6, tutti superati.
- 5 gruppi di test sul Main (6 esecuzioni Java), tutti superati: navigazione, raccolta, consegne, sconfitta, vittoria e blocco dell'orologio prematuro.
- Controllo sintattico dei nuovi file JS con Node.
- Test UI Chromium in memoria con CSS e script originali, catalogo, prologo, laboratorio CodeMirror, riproduzione degli eventi realmente prodotti dal JDK, finale vittoria e layout mobile. Per il test UI è stato usato un adapter di replay soltanto nell'ambiente di test; non è incluso nel prodotto.
- Il browser isolato impedisce la navigazione HTTP locale e il worker reale di ExamLab non era incluso nell'archivio fornito: la compatibilità effettiva del motore TeaVM nel sito e l'input live devono essere verificati dopo l'integrazione.

## File principali

- `index.html`, `halloween-app.js`, `halloween.css`: interfaccia e percorso didattico, derivati da Natale.
- `halloween-missions.js`, `halloween-missions.json`: capitoli e test.
- `halloween-engine.js`: adapter del motore ExamLab derivato dall'originale.
- `runtime/HollowIO.java`: ponte grafico.
- `halloween-sim.js`: visualizzatore degli eventi e controlli input.
- `assets/hollow/`: illustrazioni e fondali. La villa è una mappa illustrata a stanze con sprite SVG animati, non un motore 3D.
- `../index.html`, `../catalogo.js`, `../mission-catalog.css`: catalogo generale. Le librerie comuni sono in `../shared/`.

## Test dopo la pubblicazione

1. Aprire il catalogo e accedere a entrambe le missioni. Verificare che i progressi Natale restino intatti.
2. In Halloween compilare la classe Fantasma e verificare gli obiettivi.
3. Completare il progetto con i sorgenti docente separati, se necessario, e verificare i cinque obiettivi finali.
4. In simulazione scegliere Esegui sequenza; controllare l'arrivo alla vittoria. Riavviare in modalità manuale, esplorare, raccogliere e consegnare un ricordo errato tre volte. Controllare che il worker accetti ogni input e restituisca lo stato.
5. Verificare audio, layout desktop e mobile sul browser reale.
