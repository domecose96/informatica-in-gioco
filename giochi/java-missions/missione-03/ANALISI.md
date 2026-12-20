# Analisi tecnica — Il labirinto di ghiaccio

## Missioni precedenti

- **Villa Hollow** (`missione-01`) organizza 7 capitoli progressivi con sblocco sequenziale, editor CodeMirror, terminale, suggerimenti e validazione tramite `CheckHarness.java`.
- **Operazione Natale** (`missione-02`) organizza 9 capitoli con lo stesso modello e aggiunge `Scenario.java` per verificare il programma finale con input deterministici.
- Entrambe conservano i sorgenti Java nel browser, invalidano i traguardi successivi quando un file precedente viene modificato e caricano il runtime condiviso di ExamLab.
- L'interfaccia usa asset WebP locali, pannelli a dimensione stabile e una simulazione alimentata dagli eventi `@JM` emessi dal programma Java.

## Runtime Java

Il motore condiviso è `exam-lab/vendor/java-runtime.js?v=010-2`, caricato con un URL relativo a `../../../exam-lab/`.

Il contratto dell'adattatore è:

- compilazione di tutti i file Java inviati;
- esecuzione della classe indicata con `main`;
- input di terminale e gestione delle attese;
- test tramite reflection per i capitoli intermedi;
- scenari deterministici per il capitolo finale;
- eventi testuali `@JM` per il frontend, separati dall'output leggibile.

La nuova missione riutilizzerà questo motore senza modificarlo. Servono un adattatore `engine.js`, un ponte `GhiaccioIO.java`, un `CheckHarness.java` e uno `Scenario.java` specifici.

## Struttura didattica scelta

Sei capitoli, come richiesto dalla traccia:

1. classi, oggetti, allocazione dinamica e inventario `ArrayList`;
2. stack di esecuzione, heap, riferimenti, `null`, garbage collector e classe `Nodo`;
3. pila personalizzata mediante nodi e principio LIFO;
4. coda personalizzata mediante nodi e principio FIFO;
5. lista concatenata per ricostruzione dei percorsi;
6. integrazione nel labirinto interattivo con il Cuore della Memoria.

Non verranno usati `java.util.Stack`, `LinkedList`, `ArrayDeque` o collezioni sostitutive per pila, coda e lista. `ArrayList` sarà limitata all'inventario dei frammenti.

## Validazione prevista

- test di metodo per ogni capitolo con reflection;
- verifica di riferimenti condivisi e duplicati;
- test di pila e coda vuote, LIFO/FIFO e aggiornamento dei riferimenti;
- test di inserimento, eliminazione, ricerca e attraversamento della lista;
- scenari Java per il labirinto: percorso, frammenti mancanti, purificazione, cuore incompleto, portale e ritorno all'uscita;
- controllo statico dei file JavaScript e JSON;
- test di regressione statici per verificare che missioni 01 e 02 non siano state modificate.

## Vincoli grafici e di integrazione

- Palette blu glaciale, ciano e bianco, con luce calda della lanterna.
- Asset locali o percorsi predisposti per asset definitivi; nessuna immagine esterna non verificata.
- Editor e terminale sempre utilizzabili, senza scroll indesiderato su desktop.
- JavaScript responsabile soltanto della rappresentazione e delle interazioni: lo stato del gioco deve provenire dall'esecuzione Java.
- Collegamento al catalogo Java Missions e nessuna pubblicazione diretta su `gh-pages`.
