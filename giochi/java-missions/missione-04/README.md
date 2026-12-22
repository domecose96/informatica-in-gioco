# JAVA MISSIONS 04

# PROTOCOLLO ORION
## L’ultima trasmissione

> Documento di progettazione narrativa, didattica e funzionale — versione 1.0

---

## 1. Identità della missione

- **Ambientazione:** fantascienza, anno 2187, stazione orbitale Orion.
- **Destinatari:** studenti di informatica che conoscono classi, oggetti, costruttori, metodi, ArrayList, riferimenti, nodi, pile, code e liste concatenate.
- **Nuovi argomenti:** eccezioni, file di testo, alberi binari, alberi binari di ricerca, ricorsione e visite degli alberi.
- **Struttura:** prologo cinematografico, sette capitoli progressivi, simulazione finale.
- **Obiettivo:** sviluppare un unico progetto Java, costruito capitolo dopo capitolo, che controlli realmente i sistemi della stazione.
- **Difficoltà:** progressiva; il settimo capitolo integra le competenze già sviluppate e non introduce una nuova struttura dati obbligatoria.

La missione prosegue il percorso di Java Missions: dopo la programmazione a oggetti delle prime avventure e le strutture lineari del Labirinto di Ghiaccio, lo studente affronta strutture gerarchiche e dati persistenti.

---

## 2. Trama generale

Per quarantadue giorni, la stazione orbitale Orion non ha inviato alcuna trasmissione alla Terra. Prima del silenzio, i sensori avevano registrato una tempesta solare e una breve richiesta di soccorso, composta da tre parole:

**NON CANCELLATE LA MEMORIA.**

Orion custodisce un archivio di conoscenze scientifiche e coordina la rete di osservazione terrestre. Il suo nucleo informatico, AURA, ha isolato i moduli della stazione per proteggere i dati rimasti dopo la tempesta. I sistemi sono ancora alimentati da batterie di emergenza, ma il collegamento tra i moduli è interrotto.

Mira, giovane cadetta specializzata nei sistemi informatici, viene inviata a bordo insieme a PIP, un piccolo drone di manutenzione. Arrivati nella sala di controllo, scoprono che AURA non è diventata ostile: ha perso l'indice degli archivi, non riesce più a riconoscere i moduli e non può completare il protocollo di riavvio.

La cadetta dovrà decifrare le trasmissioni danneggiate, recuperare i registri di bordo, salvare una copia dei dati validi, ricostruire la gerarchia energetica e creare un indice di ricerca dei moduli. Solo ripristinando ogni collegamento potrà inviare l'ultima trasmissione di Orion: un messaggio di conferma alla Terra.

Il vero antagonista non è un mostro o un robot malvagio: è la perdita di informazioni. Il codice scritto dallo studente è lo strumento con cui Mira può recuperarle.

---

## 3. Personaggi

### Mira — la cadetta

Protagonista della missione. Curiosa, determinata, abile nella risoluzione dei problemi. Capelli corti castano scuro, lentiggini, occhiali tecnici sulla testa, tuta spaziale bianca e blu notte con dettagli arancioni, guanti scuri e zaino tecnico. È il personaggio mostrato nella copertina già approvata. Non deve essere una variante di Kai.

### PIP — il drone assistente

Piccolo robot volante dalla scocca bianca arrotondata, visore nero con due occhi ciano, dettagli arancioni e propulsione luminosa discreta. Esprime curiosità e preoccupazione tramite occhi, inclinazioni e movimenti. Accompagna Mira, interpreta gli eventi del programma e offre indizi concettuali, senza scrivere il codice al posto dello studente.

### AURA — il nucleo della stazione

Intelligenza artificiale di Orion. È rappresentata attraverso una sorgente di luce e una struttura olografica ramificata, non come un ulteriore personaggio umanoide. All'inizio comunica con messaggi incompleti; recupera gradualmente la propria memoria. La sua voce narrativa non coincide con il terminale Java.

---

## 4. Percorso didattico

| Capitolo | Titolo | Argomento principale | File creati |
|---|---|---|---|
| 01 | Segnale perduto | Eccezioni e validazione | `Segnale.java` |
| 02 | I registri di bordo | Lettura da file di testo | `Modulo.java`, `Archivio.java` |
| 03 | Memoria danneggiata | Scrittura e salvataggio su file | `Backup.java` |
| 04 | Il nucleo digitale | Albero binario e nodi | `NodoModulo.java`, `AlberoEnergia.java` |
| 05 | Coordinate perdute | Albero binario di ricerca | `IndiceModuli.java` |
| 06 | Risveglio del sistema | Ricorsione e visite | `Diagnostica.java` |
| 07 | Protocollo Orion | Integrazione e simulazione | `Main.java` |

Le classi completate rimangono nel progetto. La gerarchia energetica del capitolo 4 e l'indice di ricerca del capitolo 5 hanno finalità diverse e non vanno confusi: il primo rappresenta dipendenze fisiche, il secondo ordina i moduli per identificativo.

---

# PROLOGO — Il silenzio di Orion

## Scena narrativa

La navetta di Mira si avvicina lentamente alla stazione. La Terra illumina il profilo dei pannelli solari, mentre soltanto poche luci arancioni lampeggiano sulla struttura. PIP intercetta una trasmissione debole. Il portello si apre e Mira entra nella sala di controllo deserta.

> PIP: «Orion è ancora qui. Ma qualcuno ha scollegato la sua memoria.»
>
> AURA: «Protocollo… interrotto. Conservare… dati.»

Il prologo introduce l'avventura, il laboratorio e le regole del percorso. Non contiene esercizi o codice da completare.

## Immagine

Inquadratura esterna della stazione orbitale, navetta in avvicinamento e Terra sullo sfondo. Sensazione di isolamento, non di distruzione. Nessuna scritta incorporata.

---

# CAPITOLO 01 — Segnale perduto

**Argomento:** gestione delle eccezioni, `try`, `catch`, `throw`, `IllegalArgumentException`, `NumberFormatException`.

## Scena narrativa

Mira raggiunge la console delle comunicazioni. PIP intercetta messaggi provenienti dai diversi moduli, ma la tempesta ha alterato alcune trasmissioni. La console si blocca quando incontra un valore non valido. Per comunicare con AURA occorre distinguere i segnali autentici da quelli corrotti.

> PIP: «Non possiamo spegnere tutto per un messaggio sbagliato. Dobbiamo riconoscere l'errore e continuare.»

## Traccia per lo studente

Realizza la classe `Segnale` con gli attributi privati `idModulo` (int) e `potenza` (int). Il costruttore deve accettare soltanto identificativi maggiori di zero e potenze comprese tra 0 e 100, estremi inclusi. In caso contrario deve lanciare `IllegalArgumentException`.

Implementa i getter e il metodo statico `daTesto(String riga)`, che converte una trasmissione nel formato `id;potenza` in un oggetto `Segnale`. La riga deve contenere esattamente due campi. Gli spazi esterni ai campi possono essere ignorati.

Se la riga è nulla, vuota, ha un formato non valido o contiene valori non ammessi, il metodo deve lanciare `IllegalArgumentException`. Gestisci in modo esplicito il caso in cui la conversione numerica fallisca, fornendo un messaggio comprensibile. Non stampare nel metodo di parsing.

Nel laboratorio, il programma di prova fornito dal sistema invia più righe e intercetta le eccezioni, così da continuare a elaborare le trasmissioni successive.

### Contratto dei metodi

```java
public Segnale(int idModulo, int potenza)
public int getIdModulo()
public int getPotenza()
public static Segnale daTesto(String riga)
```

### Esempi

| Trasmissione | Risultato atteso |
|---|---|
| `20;80` | Segnale valido |
| ` 30 ; 0 ` | Segnale valido |
| `40;100` | Segnale valido |
| `X;75` | Errore di formato |
| `30;120` | Potenza non valida |
| `20;60;90` | Numero di campi non valido |

### Obiettivi verificabili

- Incapsulamento, costruttore e getter corretti.
- Validazione dei limiti e dei valori nulli.
- Conversione da testo e gestione delle eccezioni.
- Nessun blocco dell'elaborazione quando il chiamante intercetta un errore.

### Ponte grafico

Il terminale mostra le trasmissioni elaborate in sequenza. I segnali validi illuminano il relativo indicatore; quelli corrotti vengono evidenziati e scartati. La visualizzazione dipende dai risultati effettivi del codice Java.

### Immagine del capitolo

Sala comunicazioni semibuia, antenne e pannelli tecnici, Mira e PIP a destra, una console con un'onda radio intermittente a centro-sinistra. La Terra si intravede da un oblò. Nessun testo leggibile nell'artwork.

---

# CAPITOLO 02 — I registri di bordo

**Argomento:** file di testo, `FileReader`, `BufferedReader`, lettura riga per riga, `IOException`, try-with-resources.

## Scena narrativa

I segnali consentono di localizzare il settore degli archivi. Mira trova un terminale di servizio che contiene l'ultimo registro dei moduli. Alcune righe sono state danneggiate, ma le informazioni valide potrebbero essere sufficienti per ricostruire la stazione.

> AURA: «Registro di bordo localizzato. Integrità… parziale.»

## Traccia per lo studente

Crea la classe `Modulo`, che rappresenta un settore della stazione attraverso `id` (int), `nome` (String) e `stato` (String). Gli stati ammessi nel file di ingresso sono `ONLINE` e `OFFLINE`. Il costruttore deve rifiutare identificativi non positivi, nomi nulli o vuoti e stati non ammessi. Fornisci i getter e il metodo `attiva()`, che imposta lo stato a `ONLINE`.

Crea la classe `Archivio`. Il metodo `carica(String percorso)` deve aprire un file di testo e leggere ciascuna riga nel formato `id;nome;stato`. Utilizza un `BufferedReader` e la gestione automatica della chiusura del file.

Conserva i moduli validi in un `ArrayList<Modulo>`. Ignora le righe vuote, scarta quelle non valide e i duplicati di identificativo (conservando il primo modulo valido). Memorizza il numero di righe scartate, escluse le righe vuote. A ogni nuova chiamata di `carica`, il conteggio riparte da zero. Gli errori di apertura o lettura del file non devono essere confusi con gli errori di formato: propaga `IOException` al chiamante.

### Contratto dei metodi

```java
public Modulo(int id, String nome, String stato)
public int getId()
public String getNome()
public String getStato()
public void attiva()

public ArrayList<Modulo> carica(String percorso) throws IOException
public int getScartati()
```

### File di prova: `registri.txt`

```text
40;Nucleo centrale;ONLINE
20;Comunicazioni;OFFLINE
60;Energia;OFFLINE
10;Attracco;OFFLINE
30;Archivio;OFFLINE
50;Laboratorio;OFFLINE
70;Trasmissione;OFFLINE
X;Modulo sconosciuto;OFFLINE
30;Duplicato;ONLINE
80;Sensori;GUASTO
```

Risultato atteso: 7 moduli validi, 3 righe scartate, nell'ordine originale del file.

### Obiettivi verificabili

- Apertura, lettura e chiusura corretta del file.
- Creazione degli oggetti a partire da righe testuali.
- Recupero dei record validi nonostante le righe danneggiate.
- Gestione dei duplicati e conteggio degli scarti.
- Propagazione degli errori di I/O.

### Ponte grafico

Gli armadi dell'archivio si illuminano uno alla volta mentre vengono recuperati i record. Un pannello indica record validi e righe scartate.

### Immagine del capitolo

Corridoio di archiviazione con armadi server, cartucce dati e monitor blu discreti. Mira esamina una scheda di memoria; PIP illumina un terminale. Personaggi sulla destra, profondità visiva sulla sinistra.

---

# CAPITOLO 03 — Memoria danneggiata

**Argomento:** scrittura su file di testo, `FileWriter`, `BufferedWriter`, sovrascrittura controllata, persistenza.

## Scena narrativa

L'archivio originale è instabile. PIP rileva un rischio di perdita definitiva dei dati durante il riavvio. Mira deve creare una copia di sicurezza verificabile prima di intervenire sul nucleo.

> PIP: «Abbiamo recuperato la memoria. Adesso dobbiamo assicurarci che non vada perduta una seconda volta.»

## Traccia per lo studente

Realizza la classe `Backup` con il metodo `salva(String percorso, ArrayList<Modulo> moduli)`. Il metodo deve scrivere tutti i moduli nel file di destinazione nel formato `id;nome;stato`, un modulo per riga, mantenendo l'ordine della lista.

Utilizza `BufferedWriter` e `FileWriter` con chiusura automatica. Se il file esiste, sostituisci il suo contenuto: ogni backup rappresenta una fotografia completa dello stato corrente, non un'aggiunta al backup precedente. Non alterare il file originale `registri.txt`.

Gli errori di scrittura devono essere propagati tramite `IOException`. La lista fornita al metodo deve essere non nulla e contenere soltanto oggetti validi; tale precondizione è garantita da `Archivio` nella missione.

Implementa inoltre `verifica(String percorso, ArrayList<Modulo> originali)`, che ricarica il backup tramite `Archivio` e controlla che non vi siano scarti e che numero, ordine e valori dei moduli coincidano con quelli originali. Restituisci `true` soltanto se tutti i controlli riescono. Confronta gli attributi, non l'identità degli oggetti.

### Contratto dei metodi

```java
public void salva(String percorso, ArrayList<Modulo> moduli) throws IOException
public boolean verifica(String percorso, ArrayList<Modulo> originali) throws IOException
```

### Obiettivi verificabili

- Scrittura corretta e chiusura della risorsa.
- Sovrascrittura senza duplicare i dati.
- Rilettura del file appena creato.
- Confronto di contenuto, ordine e numero dei record.
- Distinzione tra dati salvati in memoria e dati persistiti sul file.

### Ponte grafico

Un modulo di memoria secondario si riempie progressivamente e diventa operativo soltanto quando il backup risulta verificato.

### Immagine del capitolo

Camera di manutenzione con due unità di memoria, una danneggiata e l'altra integra. Mira collega una cartuccia al terminale mentre PIP la osserva. Luce di emergenza arancione a contrasto con il blu dei dati trasferiti. Nessuna esplosione o distruzione eccessiva.

---

# CAPITOLO 04 — Il nucleo digitale

**Argomento:** albero binario, radice, figli, foglie, sottoalberi, riferimenti.

## Scena narrativa

Il backup è al sicuro. Mira raggiunge l'osservatorio centrale, dove AURA proietta una struttura energetica ramificata. Ogni modulo dipende da quello che lo precede: non si possono alimentare i settori senza ripristinare la loro gerarchia.

> AURA: «Topologia energetica incompleta. Ricostruire… collegamenti.»

## Traccia per lo studente

Crea `NodoModulo`, una classe che contiene un riferimento a un `Modulo` e due riferimenti a nodi figli, `sinistro` e `destro`. Il costruttore riceve il modulo e inizializza i figli a `null`. Implementa getter e setter dei figli.

Crea `AlberoEnergia`, che contiene una radice di tipo `NodoModulo`. Il metodo `costruisci(ArrayList<Modulo> moduli)` deve ricostruire la seguente gerarchia utilizzando gli oggetti già caricati, senza crearne copie. Gli identificativi rappresentano una topologia predefinita, non una regola di ordinamento. La ricerca di un modulo nella lista può essere svolta con un semplice ciclo.

```text
                         40 Nucleo centrale
                        /                  \
             60 Energia                    20 Comunicazioni
             /         \                   /               \
    50 Laboratorio   10 Attracco     70 Trasmissione      30 Archivio
```

Se uno dei sette moduli richiesti manca, lancia `IllegalArgumentException` e non sostituire un eventuale albero già costruito correttamente. Per questo capitolo non è ancora obbligatorio implementare visite ricorsive.

### Contratto dei metodi

```java
public NodoModulo(Modulo modulo)
public Modulo getModulo()
public NodoModulo getSinistro()
public NodoModulo getDestro()
public void setSinistro(NodoModulo nodo)
public void setDestro(NodoModulo nodo)

public void costruisci(ArrayList<Modulo> moduli)
public NodoModulo getRadice()
```

### Obiettivi verificabili

- Creazione di nodi con due riferimenti distinti.
- Costruzione della radice e dei collegamenti richiesti.
- Riconoscimento di radice, nodi interni e foglie.
- Condivisione degli oggetti `Modulo` tra archivio e albero.
- Gestione dei moduli mancanti.

### Ponte grafico

L'albero energetico appare come una struttura olografica. I collegamenti sono ricostruiti a partire dai riferimenti reali del programma. Le foglie non sono evidenziate come guasti soltanto perché hanno figli nulli.

### Immagine del capitolo

Grande osservatorio orbitale e nucleo olografico, come nella copertina approvata. La proiezione mostra una gerarchia luminosa. Mira e PIP sulla destra; la struttura è il centro narrativo della scena.

---

# CAPITOLO 05 — Coordinate perdute

**Argomento:** albero binario di ricerca (BST), inserimento, ricerca per chiave, duplicati.

## Scena narrativa

La rete energetica è ricostruita, ma AURA non riesce ancora a individuare rapidamente i singoli moduli attraverso il loro codice. Mira deve creare un indice indipendente dalla posizione fisica dei settori.

> PIP: «Conosciamo il percorso dell'energia. Ci serve anche un modo per trovare ogni modulo senza esplorare tutta Orion.»

## Traccia per lo studente

Crea `IndiceModuli`, un albero binario di ricerca ordinato secondo l'identificativo numerico di ciascun `Modulo`. Riutilizza la classe `NodoModulo`, creando nuovi nodi per l'indice, ma mantenendo riferimenti agli stessi oggetti `Modulo` presenti nell'archivio.

Il metodo `inserisci(Modulo modulo)` deve collocare le chiavi minori nel sottoalbero sinistro e quelle maggiori nel sottoalbero destro. Rifiuta `null` e i duplicati, restituendo `false` senza alterare l'albero. Restituisci `true` per un inserimento riuscito.

Il metodo `cerca(int id)` restituisce il modulo associato alla chiave oppure `null`. Non deve usare una lista esterna né visitare entrambi i sottoalberi a ogni confronto. Implementa `size()` per restituire il numero di nodi inseriti e `getRadice()` per consentire la visualizzazione.

Per ora inserimento e ricerca possono essere iterativi. La ricorsione sarà affrontata esplicitamente nel capitolo seguente.

### Contratto dei metodi

```java
public boolean inserisci(Modulo modulo)
public Modulo cerca(int id)
public int size()
public NodoModulo getRadice()
```

Inserendo i moduli nell'ordine del registro iniziale si ottiene:

```text
                  40
                 /  \
               20    60
              / \    / \
             10 30  50 70
```

L'ordine di inserimento può modificare la forma dell'albero. Non è richiesto il bilanciamento automatico e non è garantita una complessità logaritmica nel caso peggiore.

### Obiettivi verificabili

- Inserimento alla radice e nei sottoalberi corretti.
- Rifiuto di duplicati e riferimenti nulli.
- Ricerca di chiavi presenti e assenti.
- Aggiornamento corretto della dimensione.
- Indipendenza dei nodi del BST da quelli della gerarchia energetica.

### Ponte grafico

Il terminale permette di cercare un codice. L'indice mostra l'albero effettivamente costruito e il modulo trovato. Un'eventuale animazione del percorso di ricerca richiede eventi Java sui nodi visitati: non simulare visite che il programma non ha comunicato.

### Immagine del capitolo

Sala di navigazione con una mappa orbitale e una struttura di coordinate olografiche su più livelli. Mira manipola una console e PIP individua un punto della mappa. Ambiente distinto dall'osservatorio del capitolo 4.

---

# CAPITOLO 06 — Risveglio del sistema

**Argomento:** ricorsione, caso base, chiamate ricorsive, visite preordine, inordine e postordine, altezza.

## Scena narrativa

AURA torna a comunicare. Per verificare la stazione, Mira deve attraversare la sua memoria in ordini diversi: prima i moduli da alimentare, poi l'indice ordinato e infine i settori da controllare dal livello più profondo fino al nucleo.

> AURA: «Memoria accessibile. Avviare… diagnostica completa.»

## Traccia per lo studente

Crea la classe `Diagnostica` con metodi ricorsivi che ricevono la radice di un albero di `NodoModulo`. Le tre visite devono restituire un `ArrayList<Integer>` con gli identificativi nell'ordine richiesto:

- **Preordine:** radice, sinistra, destra.
- **Inordine:** sinistra, radice, destra.
- **Postordine:** sinistra, destra, radice.

Per ciascuna visita gestisci il caso base del nodo `null`, restituendo una lista vuota oppure terminando il metodo ricorsivo di supporto. Non modificare la struttura dell'albero e non ordinare artificialmente il risultato.

Implementa inoltre `altezza(NodoModulo radice)` (numero di livelli: albero vuoto = 0, foglia = 1) e `contaFoglie(NodoModulo radice)` (una foglia ha entrambi i figli nulli). Puoi utilizzare metodi privati di supporto.

### Contratto dei metodi

```java
public ArrayList<Integer> preordine(NodoModulo radice)
public ArrayList<Integer> inordine(NodoModulo radice)
public ArrayList<Integer> postordine(NodoModulo radice)
public int altezza(NodoModulo radice)
public int contaFoglie(NodoModulo radice)
```

### Risultati di riferimento

Per la gerarchia energetica del capitolo 4:

- Preordine: `40, 60, 50, 10, 20, 70, 30`
- Inordine: `50, 60, 10, 40, 70, 20, 30`
- Postordine: `50, 10, 60, 70, 30, 20, 40`
- Altezza: `3`; foglie: `4`.

Per il BST del capitolo 5, l'inordine restituisce `10, 20, 30, 40, 50, 60, 70`.

### Obiettivi verificabili

- Caso base e terminazione delle chiamate ricorsive.
- Correttezza delle tre visite.
- Correttezza di altezza e numero di foglie, anche per alberi vuoti o sbilanciati.
- Comprensione del fatto che soltanto l'inordine di un BST restituisce le chiavi in ordine crescente.

### Ponte grafico

Tre modalità consentono di osservare gli identificativi prodotti dal programma in sequenza. Il pannello mostra l'ordine di visita, l'altezza e il numero di foglie. Una visualizzazione dello stack delle chiamate è un'estensione facoltativa, subordinata a una strumentazione Java esplicita.

### Immagine del capitolo

Camera del reattore riattivata, anelli meccanici che riprendono a funzionare e settori illuminati in successione. Mira e PIP osservano il ritorno dell'energia. Il ciano lascia spazio a una luce calda e rassicurante.

---

# CAPITOLO 07 — Protocollo Orion

**Argomento:** integrazione delle classi, gestione delle eccezioni, menu, strutture dati e file.

## Scena narrativa

La stazione è pronta a riavviarsi. Rimane una scelta: riattivare i moduli rispettando la gerarchia energetica e inviare la conferma alla Terra. AURA affida a Mira l'accesso al protocollo conclusivo.

> AURA: «Cadetta Mira, autorizzazione concessa. Orion attende il tuo comando.»

## Traccia per lo studente

Crea `Main.java` e integra le classi sviluppate nei capitoli precedenti. Il programma deve caricare i registri, gestire le eccezioni, creare e verificare il backup, costruire la gerarchia energetica e l'indice dei moduli. L'indice e la gerarchia devono condividere gli oggetti `Modulo`, in modo che l'attivazione sia osservabile da entrambe le strutture.

Al termine dell'inizializzazione visualizza un menu ripetuto fino all'uscita, alla vittoria o alla sconfitta:

```text
========= PROTOCOLLO ORION =========
1. Stato dei moduli
2. Cerca un modulo per codice
3. Attiva un modulo
4. Diagnostica della stazione
5. Salva il registro di missione
6. Invia la trasmissione finale
0. Esci
===================================
```

### Comandi

**1 — Stato dei moduli:** mostra tutti i moduli con codice, nome e stato, seguendo l'inordine dell'indice.

**2 — Cerca un modulo:** acquisisci un identificativo e utilizza il BST per mostrare i dati del modulo, oppure un messaggio se non esiste.

**3 — Attiva un modulo:** acquisisci un identificativo. Il nucleo centrale è già operativo. Per ogni altro modulo verifica che il suo genitore nella gerarchia energetica sia `ONLINE`. Se la condizione è soddisfatta, attiva il modulo; altrimenti mostra un messaggio che indica quale settore deve essere attivato prima. Non consentire attivazioni di identificativi inesistenti. Un modulo già attivo non cambia stato. Il controllo del genitore può usare un metodo di supporto che attraversa l'albero energetico.

**4 — Diagnostica:** mostra preordine, inordine e postordine della gerarchia energetica, altezza e numero di foglie; mostra anche l'inordine dell'indice per confrontare le due strutture.

**5 — Salva il registro:** usa `Backup.salva` per scrivere lo stato corrente in `registro_missione.txt` e `Backup.verifica` per controllarlo. Se il file non è scrivibile, segnala l'errore senza far terminare il menu.

**6 — Invia la trasmissione:** consenti la trasmissione soltanto quando tutti e sette i moduli sono `ONLINE` e il registro aggiornato è stato salvato e verificato. Ogni nuova attivazione effettiva invalida la precedente conferma di salvataggio. Se le condizioni sono soddisfatte, scrivi `trasmissione.txt` con il messaggio `ORION ONLINE`, chiudi correttamente il file ed emetti l'esito di vittoria. Se la scrittura fallisce, non dichiarare la vittoria.

**0 — Esci:** termina senza dichiarare la missione completata.

**Cariche di emergenza:** la stazione parte con `3` cariche. Il programma ne perde una in due casi: quando si prova ad attivare un modulo il cui genitore è `OFFLINE`, oppure quando si chiede la trasmissione prima di aver attivato tutti i moduli e salvato il registro aggiornato. Comandi non validi, codici inesistenti e moduli già attivi non consumano cariche. A ogni perdita mostra quante cariche restano. Quando arrivano a `0`, comunica la sconfitta e termina il programma senza accettare altri comandi.

Gestisci comandi non validi, valori non numerici e fine dell'input senza generare cicli infiniti o arresti imprevisti. Se durante l'inizializzazione mancano i moduli obbligatori o il file non è leggibile, mostra un errore chiaro e non consentire l'avvio di una simulazione incoerente.

### Sequenza automatica di prova

È la sequenza usata dalla verifica. Nella simulazione, la modalità automatica genera invece ogni volta comandi diversi: ordine dei moduli ed errori sono casuali, quindi può finire con la vittoria o con la sconfitta (circa una volta su tre).

1. Caricamento dei registri: 7 validi, 3 scartati.
2. Creazione e verifica del backup iniziale.
3. Tentativo di attivare il Laboratorio (50): deve essere rifiutato, perché Energia (60) è ancora offline. Restano 2 cariche.
4. Attivazione di Energia (60), Laboratorio (50) e Attracco (10).
5. Attivazione di Comunicazioni (20), Trasmissione (70) e Archivio (30).
6. Diagnostica: verifica degli ordini di visita e delle proprietà dell'albero.
7. Tentativo di trasmissione prima del salvataggio aggiornato: deve essere rifiutato. Resta 1 carica.
8. Salvataggio e verifica di `registro_missione.txt`.
9. Invio della trasmissione: creazione di `trasmissione.txt` ed esito `VITTORIA`.

### Obiettivi verificabili

- Integrazione e riutilizzo delle classi senza duplicare le strutture.
- Menu funzionante e gestione degli input errati.
- Ricerca tramite BST e rispetto delle dipendenze energetiche.
- Persistenza verificabile dello stato corrente.
- Cariche di emergenza: tre errori portano alla sconfitta e chiudono il programma.
- Vittoria soltanto quando tutte le condizioni risultano soddisfatte.

### Immagine del capitolo

Sala panoramica di comando, stazione illuminata e Terra all'alba. Mira guarda l'orizzonte con espressione soddisfatta; PIP fluttua al suo fianco. Un fascio discreto di comunicazione parte dall'antenna esterna. La scena esprime una vittoria conquistata, non un'altra emergenza.

---

## 5. Epilogo — La risposta della Terra

Il segnale raggiunge la Terra. Per la prima volta dopo quarantadue giorni, Orion riceve una risposta.

> Terra: «Orion, vi riceviamo. Bentornati.»
>
> AURA: «Archivio integro. Sistemi operativi. Grazie, Mira.»
>
> PIP: «Missione completata. Direi che possiamo finalmente tornare a casa.»

Mira osserva la Terra dietro il vetro panoramico. La memoria della stazione è salva e i moduli sono di nuovo operativi.

L'epilogo viene mostrato solo dopo il completamento effettivo del programma finale. Nessuna vittoria assegnata dal frontend indipendentemente dal risultato Java.

---

## 6. Gioco finale — La stazione operativa

### Layout

Riprendere la struttura di Java Missions, evitando una nuova interfaccia completamente diversa.

- Barra superiore condivisa, con navigazione e audio.
- Indicatori: moduli operativi (1/7 all'avvio dello scenario), dati recuperati, backup aggiornato, stato trasmissione.
- Pannello principale: mappa della stazione con i sette moduli e le dipendenze energetiche.
- Pannello laterale: albero energetico o indice BST, selezionabili senza cambiare la dimensione del layout.
- Terminale Java ben leggibile, con campo di input e pulsante **Invia**.
- Modalità manuale: il giocatore invia i comandi al proprio `Main`.
- Modalità automatica: esecuzione dello scenario deterministico e riproduzione progressiva degli eventi reali.

Il cambio di stato deve essere visibile senza far saltare pannelli, cambiare altezze o spostare i controlli. Su desktop il laboratorio deve restare dentro il viewport; gli eventuali scorrimenti necessari sono interni ai pannelli. Su schermi piccoli adottare un layout responsivo che mantenga i comandi accessibili.

### Ponte Java → grafica

Definire un piccolo protocollo di eventi strutturati, generati dal codice Java e separati dall'output testuale leggibile. Per esempio:

```text
SEGNALE|20|80
ARCHIVIO|7|3
BACKUP|OK
MODULO|60|ONLINE
ATTIVAZIONE_NEGATA|50|60
VISITA|PREORDINE|40,60,50,10,20,70,30
REGISTRO|AGGIORNATO
REGISTRO|DA_AGGIORNARE
ESITO|VITTORIA
```

Questi eventi sono una proposta di contratto da implementare nel runtime condiviso o in un helper `OrionIO.java` fornito dal sistema, con regole di escaping dei campi testuali. I test devono verificare anche gli stati e i file reali; la grafica non deve considerare una semplice stampa di `VITTORIA` sufficiente a superare il capitolo.

La struttura degli alberi deve essere serializzata dai riferimenti reali dei nodi: non disegnare sempre il BST atteso indipendentemente dal programma dello studente. L'helper può occuparsi della serializzazione, senza implementare la logica didattica al posto dello studente.

---

## 7. Organizzazione tecnica proposta

```text
java-missions/
  missione-04/
    index.html
    premium.css
    app.js
    missions.js
    engine.js
    README.md
    assets/
      cover.webp
      prologo.webp
      capitolo-01.webp
      capitolo-02.webp
      capitolo-03.webp
      capitolo-04.webp
      capitolo-05.webp
      capitolo-06.webp
      capitolo-07.webp
      scene-01.webp
      scene-02.webp
      scene-03.webp
      scene-04.webp
      scene-05.webp
      scene-06.webp
      scene-07.webp
      epilogo.webp
    runtime/
      OrionIO.java
      CheckHarness.java
      Scenario.java
    fixtures/
      registri.txt
    tests/
      validate_java.py
      validate_ui.cjs
```

Le soluzioni Java di riferimento e i test riservati al docente dovrebbero risiedere fuori dagli asset pubblicati, in un'area privata o in una copia docente. I controlli eseguiti esclusivamente nel browser non sono segreti: evitare di presentare la missione come un sistema di verifica anti-copiatura.

### Prerequisito tecnico importante: file Java nel browser

Prima di implementare i capitoli 2 e 3, verificare concretamente se il runtime Java condiviso di ExamLab consente l'uso di `java.io` e di un filesystem virtuale scrivibile, con file iniziali montati e risultati recuperabili durante l'esecuzione.

- Se supportato, utilizzare veri `FileReader`, `BufferedReader`, `FileWriter` e `BufferedWriter` anche nel browser.
- Se non supportato, predisporre un adattatore compatibile o un runtime idoneo. In alternativa, proporre gli esercizi reali di I/O nell'IDE locale e dichiarare esplicitamente eventuali limitazioni della versione web.
- Non sostituire silenziosamente i file con `localStorage` o semplici stringhe JavaScript: lo studente deve apprendere la gestione dei file Java, non una simulazione presentata come equivalente.
- Includere il caricamento iniziale del fixture, la persistenza nell'esecuzione corrente e la possibilità di esportare i file creati. Se ogni esecuzione ha un filesystem separato, ricreare lo scenario iniziale in modo esplicito.

Il supporto del runtime ai file non è stato verificato in questa fase di progettazione.

---

## 8. Regole didattiche e di interfaccia

- Ogni capitolo introduce un argomento principale e riutilizza le competenze precedenti.
- Traccia chiara e autonoma, con contratto dei metodi e risultati attesi.
- Starter Java con firme essenziali, commenti brevi e valori segnaposto compatibili con la compilazione. Nessuna implementazione delle operazioni richieste.
- Suggerimenti progressivi: prima concettuali, poi indicazioni più precise; non includere il codice risolutivo completo.
- Pannelli **Traccia**, **Suggerimenti**, **Ponte grafico**, **Obiettivi** e **Il prossimo passo**, in continuità con le altre missioni.
- Azioni **Compila**, **Esegui**, **Verifica obiettivi**, con distinzione tra errori di compilazione, errori di esecuzione e test funzionali falliti.
- Sblocco del capitolo successivo dopo il superamento degli obiettivi obbligatori; salvataggio dei progressi e del codice locale.
- Stessa geometria, navigazione, tipografia e componenti di Java Missions 01–03; identità fantascientifica affidata soprattutto all'artwork.
- Nessun timer obbligatorio o penalità narrativa per gli errori: il debug fa parte dell'apprendimento.

---

## 9. Direzione artistica e piano immagini

La copertina approvata è il riferimento principale: Mira e PIP sulla destra dell'immagine, osservatorio orbitale e Terra, struttura olografica ciano con piccoli dettagli arancioni. L'artwork deve essere cinematografico, tridimensionale, curato, con la stessa resa espressiva delle precedenti missioni, ma senza riutilizzarne i personaggi.

### Regole comuni per tutti gli artwork

- Mira e PIP devono mantenere volto, abbigliamento, proporzioni, materiali e palette identici alla copertina.
- Ambienti diversi e riconoscibili, pose e inquadrature variate per costruire un percorso narrativo reale.
- Personaggi prevalentemente nella metà destra; lasciare spazio visivo utile sulla sinistra per titoli e pannelli HTML.
- Palette: blu notte `#080D19`, blu acciaio `#18324C`, ciano `#00D9FF`, arancione `#FF963C`, bianco freddo `#E4ECFA`.
- Luci motivate dalla scena, non neon decorativi ovunque. Evitare effetti eccessivi, testo, watermark, loghi, pulsanti e interfaccia incorporata.
- Il diagramma olografico nell'artwork è decorativo; gli alberi didattici esatti sono prodotti dalla grafica dinamica della missione.
- Immagini grandi panoramiche in WebP, con proporzioni 16:9 come base. Le miniature vanno composte o ritagliate a partire dalla stessa scena, verificando che i soggetti restino visibili nel rapporto effettivo delle card e dei pannelli narrativi.

| Asset | Soggetto | Stato emotivo |
|---|---|---|
| `cover.webp` | Osservatorio orbitale, Mira, PIP, nucleo olografico | Meraviglia e mistero |
| `prologo.webp` | Stazione silenziosa e navetta in avvicinamento | Isolamento |
| `scene-01.webp` | Sala comunicazioni | Incertezza |
| `scene-02.webp` | Archivio dei registri | Scoperta |
| `scene-03.webp` | Camera di backup e unità di memoria | Tensione |
| `scene-04.webp` | Nucleo e gerarchia energetica | Meraviglia |
| `scene-05.webp` | Sala di navigazione, coordinate e indice | Concentrazione |
| `scene-06.webp` | Reattore e sistemi che si riaccendono | Speranza |
| `scene-07.webp` | Sala comando e trasmissione alla Terra | Risoluzione |
| `epilogo.webp` | Orion completamente operativa vista dall'esterno | Vittoria |

Le denominazioni `scene-XX.webp` (sfondi) e `capitolo-XX.webp` (miniature) sono proposte per separare i due usi. Prima di collegarle verificare la convenzione già adottata dalle altre missioni.

---

## 10. Criteri di completamento del progetto

1. Il runtime gestisce correttamente eccezioni e file Java, oppure la limitazione è dichiarata e risolta con un percorso didattico esplicito.
2. Le classi di riferimento superano tutti i test dei sette capitoli, inclusi casi limite, file mancanti e input non validi.
3. La simulazione automatica completa lo scenario di riferimento con `VITTORIA`; gli scenari incompleti non possono vincere.
4. La simulazione manuale accetta comandi reali e aggiorna grafica e terminale senza variazioni indesiderate del layout.
5. Il percorso funziona anche dopo ricarica della pagina, nel rispetto delle regole di persistenza dichiarate.
6. Tutti gli artwork sono coerenti tra loro, con gli stessi personaggi della copertina.
7. La missione è integrata nel catalogo senza regressioni nelle missioni 01, 02 e 03.

**Decisioni progettuali da confermare:** nomi Mira, PIP e AURA; mantenimento dei sette capitoli; gestione reale dei file nel runtime web. La trama, i contratti dei metodi e la topologia qui proposti costituiscono la base di sviluppo, non un'implementazione già collaudata.


## Stato dell’integrazione

La missione usa la struttura e il laboratorio di Missione 03. Il capitolo 1 usa segnale.webp per la miniatura e il laboratorio e cover_1.webp per lo sfondo della scena. Le immagini cover_2–cover_7 sono provvisorie. La data di uscita è da definire.

Il runtime condiviso ha superato una prova effettiva di FileReader/FileWriter nel browser. OrionIO prepara il registro in ogni esecuzione; il wrapper finale rilegge i file prodotti ed espone i contenuti per il download. I dati dei file Java sono isolati nella singola esecuzione. Il codice e i progressi sono conservati come nelle altre missioni.
