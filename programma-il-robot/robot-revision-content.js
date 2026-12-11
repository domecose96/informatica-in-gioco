const ROBOT_REVISION_CONTENT = {
  "01": {
    "task": "Completa `avanza()` per spostare il robot di una casella verso destra, fino alla stella. Modifica solo `x`, non `y`.",
    "hint": "Osserva come cambia il numero della colonna quando il robot si sposta verso destra.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ]
    ]
  },
  "02": {
    "task": "Completa `avanza()` per far avanzare il robot di una casella nella direzione attuale. Aggiorna entrambe le coordinate `x` e `y` usando `dx` e `dy`, anche se uno vale 0. Non cambiare direzione.",
    "hint": "La nuova posizione dipende dalla posizione attuale e dallo spostamento indicato da `dx` e `dy`. Ad esempio, guardando verso l'alto, il robot deve raggiungere la riga precedente senza cambiare colonna.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ],
      [
        "dx",
        "Spostamento orizzontale di un passo: −1 a sinistra, 0 nessuno, 1 a destra."
      ],
      [
        "dy",
        "Spostamento verticale di un passo: −1 in alto, 0 nessuno, 1 in basso."
      ]
    ]
  },
  "03": {
    "task": "Completa `indietro()` per spostare il robot di una casella all’indietro. Aggiorna `x` e `y` usando `dx` e `dy`, anche se uno vale 0. Non cambiare direzione.",
    "hint": "Confronta questo movimento con `avanza()`: il robot percorre un passo nel verso opposto, ma continua a guardare dalla stessa parte.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ],
      [
        "dx",
        "Spostamento orizzontale di un passo: −1 a sinistra, 0 nessuno, 1 a destra."
      ],
      [
        "dy",
        "Spostamento verticale di un passo: −1 in alto, 0 nessuno, 1 in basso."
      ]
    ],
    "functions": [
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ]
    ]
  },
  "04": {
    "task": "Completa `giraDestra()` per ruotare il robot di 90° verso destra senza spostarlo. Modifica `dx` e `dy`, conservando il vecchio `dx` nella variabile locale `prima`.",
    "hint": "Una svolta a destra segue l'ordine destra → basso → sinistra → alto → destra. La nuova coppia si ottiene scambiando le componenti e cambiando il segno di quella appropriata. Attenzione a non perdere un valore iniziale durante le assegnazioni.\n\nLe coppie `(dx, dy)` sono: destra `(1, 0)`, basso `(0, 1)`, sinistra `(-1, 0)`, alto `(0, -1)`. Confronta le coppie prima e dopo una rotazione.",
    "solution": "",
    "variables": [
      [
        "dx",
        "Spostamento orizzontale di un passo: −1 a sinistra, 0 nessuno, 1 a destra."
      ],
      [
        "dy",
        "Spostamento verticale di un passo: −1 in alto, 0 nessuno, 1 in basso."
      ],
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ]
    ]
  },
  "05": {
    "task": "Completa `giraSinistra()` per ruotare il robot di 90° verso sinistra senza spostarlo. Modifica `dx` e `dy`, conservando il vecchio `dx` nella variabile locale `prima`.",
    "hint": "Una svolta a sinistra segue l'ordine destra → alto → sinistra → basso → destra. Confronta le coppie prima e dopo la svolta: quale componente deve cambiare segno?\n\nLe coppie `(dx, dy)` sono: destra `(1, 0)`, alto `(0, -1)`, sinistra `(-1, 0)`, basso `(0, 1)`. Confronta le coppie prima e dopo una rotazione.",
    "solution": "",
    "variables": [
      [
        "dx",
        "Spostamento orizzontale di un passo: −1 a sinistra, 0 nessuno, 1 a destra."
      ],
      [
        "dy",
        "Spostamento verticale di un passo: −1 in alto, 0 nessuno, 1 in basso."
      ],
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ]
    ]
  },
  "06": {
    "task": "Completa `collaudo()` per raggiungere la stella. Il robot guarda verso il muro: esci dal vicolo in retromarcia, senza girarlo. Usa le funzioni già disponibili.",
    "hint": "Segui il percorso una casella alla volta e ricorda che una svolta cambia soltanto la direzione. Conta i passi di ciascun tratto.",
    "solution": "",
    "functions": [
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ],
      [
        "indietro()",
        "Sposta il robot di una casella all’indietro senza girarlo."
      ],
      [
        "giraDestra()",
        "Ruota il robot di 90° a destra senza spostarlo."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ]
    ]
  },
  "07": {
    "task": "Completa `avanza(int passi)` usando un ciclo e `avanza()`. Esegui il numero di passi richiesto; se `passi` è zero o negativo, resta fermo.",
    "hint": "Il parametro `passi` indica quante volte deve essere ripetuto un singolo avanzamento. Ad esempio, con `passi` uguale a 3 il robot deve avanzare tre volte.",
    "solution": "",
    "variables": [
      [
        "passi",
        "Parametro: numero di passi richiesti."
      ]
    ],
    "functions": [
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ]
    ]
  },
  "08": {
    "task": "Completa `giraIndietro()` per far ruotare il robot di 180° senza spostarlo. Usa due volte la stessa funzione di svolta.",
    "hint": "Una svolta cambia la direzione di 90°. Quante ne servono per ottenere mezzo giro?",
    "solution": "",
    "functions": [
      [
        "giraDestra()",
        "Ruota il robot di 90° a destra senza spostarlo."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ]
    ]
  },
  "09": {
    "task": "Completa `dentroGriglia(colonna, riga)`: restituisci `true` se la casella è dentro la griglia, `false` altrimenti. Non spostare il robot.",
    "hint": "Una casella è valida soltanto se entrambe le coordinate rispettano i propri limiti. In una griglia larga 5, ad esempio, l'ultima colonna è la 4.",
    "solution": "",
    "variables": [
      [
        "colonna",
        "Parametro: colonna della casella da controllare."
      ],
      [
        "riga",
        "Parametro: riga della casella da controllare."
      ],
      [
        "LARGHEZZA",
        "Numero di colonne della griglia, numerate da 0."
      ],
      [
        "ALTEZZA",
        "Numero di righe della griglia, numerate da 0."
      ]
    ]
  },
  "10": {
    "task": "Completa `cellaMuro(colonna, riga)`: restituisci `true` se la casella contiene un muro, `false` altrimenti. Le coordinate ricevute sono sempre valide.",
    "hint": "Devi leggere soltanto la casella indicata dai parametri, non cercare tutti i muri della griglia.",
    "solution": "",
    "variables": [
      [
        "colonna",
        "Parametro: colonna della casella da controllare."
      ],
      [
        "riga",
        "Parametro: riga della casella da controllare."
      ],
      [
        "mappa",
        "Matrice della griglia: 1 = muro, 0 = senza muro. Indici: [riga][colonna]."
      ]
    ]
  },
  "11": {
    "task": "Completa `casellaLibera(colonna, riga)`: restituisci `true` solo se la casella è dentro la griglia e senza muro. Usa `dentroGriglia()` e `cellaMuro()` senza leggere fuori dalla griglia.",
    "hint": "Quale dei due controlli deve essere effettuato per primo per evitare di leggere una casella inesistente?",
    "solution": "",
    "variables": [
      [
        "colonna",
        "Parametro: colonna della casella da controllare."
      ],
      [
        "riga",
        "Parametro: riga della casella da controllare."
      ]
    ],
    "functions": [
      [
        "dentroGriglia(colonna, riga)",
        "Restituisce true se la casella indicata è dentro la griglia."
      ],
      [
        "cellaMuro(colonna, riga)",
        "Restituisce true se la casella indicata contiene un muro; richiede coordinate valide."
      ]
    ]
  },
  "12": {
    "task": "Completa `davantiLibero()`: calcola entrambe le coordinate della casella davanti al robot e usa `casellaLibera()` per verificare se è libera. Restituisci l’esito senza spostare o girare il robot.",
    "hint": "Immagina dove si troverebbe il robot dopo un avanzamento, senza eseguirlo. Usa quella posizione per effettuare il controllo.\n\nConsidera sia la colonna sia la riga, anche se uno spostamento vale 0. Puoi calcolare le coordinate separatamente o direttamente nei parametri.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ],
      [
        "dx",
        "Spostamento orizzontale di un passo: −1 a sinistra, 0 nessuno, 1 a destra."
      ],
      [
        "dy",
        "Spostamento verticale di un passo: −1 in alto, 0 nessuno, 1 in basso."
      ]
    ],
    "functions": [
      [
        "casellaLibera(colonna, riga)",
        "Restituisce true se la casella indicata è dentro la griglia e senza muro."
      ]
    ]
  },
  "13": {
    "task": "Completa `avanzaSicuro()`: avanza di una casella solo se davanti è libero. Usa `davantiLibero()` e `avanza()`.",
    "hint": "L'avanzamento deve dipendere dal risultato del sensore frontale.",
    "solution": "",
    "functions": [
      [
        "davantiLibero()",
        "Restituisce true se la casella davanti è libera, senza muovere il robot."
      ],
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ]
    ]
  },
  "14": {
    "task": "Nel `main()`, raggiungi la stella lungo i due tratti del corridoio, girando a sinistra tra i due. Usa `while`, `davantiLibero()` e `avanzaSicuro()`, senza fissare il numero di passi.",
    "hint": "Considera separatamente i due tratti rettilinei. Il primo termina quando il robot incontra un ostacolo o il bordo.",
    "solution": "",
    "functions": [
      [
        "davantiLibero()",
        "Restituisce true se la casella davanti è libera, senza muovere il robot."
      ],
      [
        "avanzaSicuro()",
        "Avanza di una casella solo se davanti è libero."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ]
    ]
  },
  "15": {
    "task": "Completa `cellaBase(colonna, riga)`: restituisci `true` se la casella contiene una stazione di ricarica, `false` altrimenti. Le coordinate sono sempre valide.",
    "hint": "Il controllo è simile a quello già realizzato per riconoscere un muro, ma riguarda una matrice diversa.",
    "solution": "",
    "variables": [
      [
        "colonna",
        "Parametro: colonna della casella da controllare."
      ],
      [
        "riga",
        "Parametro: riga della casella da controllare."
      ],
      [
        "mappaBase",
        "Matrice delle basi: 1 = stazione, 0 = nessuna stazione. Indici: [riga][colonna]."
      ]
    ]
  },
  "16": {
    "task": "Completa `consumaEnergia()`: riduci `energia` di 1 senza scendere sotto 0. Il simulatore esegue tre comandi e richiama la funzione dopo ciascuno. Non programmare i movimenti.",
    "hint": "Prima di consumare energia, considera il caso in cui la batteria sia già scarica. Con una carica iniziale di 12, dopo tre comandi devono rimanere 9 unità.",
    "solution": "",
    "variables": [
      [
        "energia",
        "Unità di energia rimanenti."
      ]
    ]
  },
  "17": {
    "task": "Completa `batteriaScarica()`: restituisci `true` se `energia` vale 0, `false` se è maggiore di 0. Non modificare la carica.",
    "hint": "Il risultato di un confronto può essere direttamente un valore booleano.",
    "solution": "",
    "variables": [
      [
        "energia",
        "Unità di energia rimanenti."
      ]
    ]
  },
  "18": {
    "task": "Completa `ricarica()`: solo se la batteria è scarica, cerca la base nella griglia, trasferisci lì il robot e ripristina `energia` a `CARICA_MASSIMA`. Non cambiare direzione.",
    "hint": "La ricerca della base è simile alla visita di una matrice. Una volta trovata la stazione, non è necessario proseguire la ricerca.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ],
      [
        "dx",
        "Spostamento orizzontale di un passo: −1 a sinistra, 0 nessuno, 1 a destra."
      ],
      [
        "dy",
        "Spostamento verticale di un passo: −1 in alto, 0 nessuno, 1 in basso."
      ],
      [
        "energia",
        "Unità di energia rimanenti."
      ],
      [
        "CARICA_MASSIMA",
        "Numero di unità della batteria completamente carica."
      ],
      [
        "LARGHEZZA",
        "Numero di colonne della griglia, numerate da 0."
      ],
      [
        "ALTEZZA",
        "Numero di righe della griglia, numerate da 0."
      ]
    ],
    "functions": [
      [
        "batteriaScarica()",
        "Restituisce true se la batteria è scarica."
      ],
      [
        "cellaBase(colonna, riga)",
        "Restituisce true se la casella indicata contiene una base; richiede coordinate valide."
      ]
    ]
  },
  "19": {
    "task": "Completa `arrivato()`: restituisci `true` solo se il robot occupa la casella della stella, `false` altrimenti. Non spostare il robot.",
    "hint": "Essere sulla stessa riga della stella non basta: anche la colonna deve coincidere.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ],
      [
        "ARRIVO_X",
        "Colonna della stella."
      ],
      [
        "ARRIVO_Y",
        "Riga della stella."
      ]
    ]
  },
  "20": {
    "task": "Nel `main()`, ricarica il robot solo se parte scarico. Poi usa `avanzaSicuro()` fino alla stella. Il programma deve funzionare sia con batteria inizialmente carica sia scarica.",
    "hint": "Il controllo della batteria avviene prima del percorso; la verifica del traguardo deve invece accompagnare il movimento.\n\nIn questo scenario, secondo il documento di partenza, il passaggio sulla base ripristina automaticamente la carica completa.",
    "solution": "",
    "functions": [
      [
        "batteriaScarica()",
        "Restituisce true se la batteria è scarica."
      ],
      [
        "ricarica()",
        "Se la batteria è scarica, trasferisce il robot alla base e lo ricarica senza girarlo."
      ],
      [
        "avanzaSicuro()",
        "Avanza di una casella solo se davanti è libero."
      ],
      [
        "arrivato()",
        "Restituisce true se il robot si trova sulla stella."
      ]
    ]
  },
  "21": {
    "task": "Completa `destraLibera()`: usa `casellaLibera()` per controllare la casella alla destra del robot rispetto a dove guarda. Restituisci l’esito senza girare o spostare il robot.",
    "hint": "Immagina una svolta a destra seguita da un passo, ma senza eseguire nessuno dei due. Per esempio, se il robot guarda verso l'alto, la casella alla sua destra è nella colonna successiva.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ],
      [
        "dx",
        "Spostamento orizzontale di un passo: −1 a sinistra, 0 nessuno, 1 a destra."
      ],
      [
        "dy",
        "Spostamento verticale di un passo: −1 in alto, 0 nessuno, 1 in basso."
      ]
    ],
    "functions": [
      [
        "casellaLibera(colonna, riga)",
        "Restituisce true se la casella indicata è dentro la griglia e senza muro."
      ]
    ]
  },
  "22": {
    "task": "Completa `sinistraLibera()`: usa `casellaLibera()` per controllare la casella alla sinistra del robot rispetto a dove guarda. Restituisci l’esito senza girare o spostare il robot.",
    "hint": "Immagina una svolta a sinistra seguita da un passo, ma senza muovere il robot. Per esempio, se guarda verso destra, la casella alla sua sinistra è nella riga precedente.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ],
      [
        "dx",
        "Spostamento orizzontale di un passo: −1 a sinistra, 0 nessuno, 1 a destra."
      ],
      [
        "dy",
        "Spostamento verticale di un passo: −1 in alto, 0 nessuno, 1 in basso."
      ]
    ],
    "functions": [
      [
        "casellaLibera(colonna, riga)",
        "Restituisce true se la casella indicata è dentro la griglia e senza muro."
      ]
    ]
  },
  "23": {
    "task": "Completa `passoAutomatico()`. Se la batteria è scarica, resta fermo. Altrimenti scegli la prima direzione libera tra destra, avanti e sinistra; se tutte sono bloccate, fai dietrofront. Poi chiama `avanzaSicuro()` una sola volta.",
    "hint": "Se sono libere più direzioni contemporaneamente, deve essere scelta soltanto quella con priorità maggiore.\n\nNel simulatore i sensori non consumano energia; i passi e le svolte la consumano.",
    "solution": "",
    "functions": [
      [
        "batteriaScarica()",
        "Restituisce true se la batteria è scarica."
      ],
      [
        "destraLibera()",
        "Restituisce true se la casella alla destra del robot è libera, senza muoverlo."
      ],
      [
        "davantiLibero()",
        "Restituisce true se la casella davanti è libera, senza muovere il robot."
      ],
      [
        "sinistraLibera()",
        "Restituisce true se la casella alla sinistra del robot è libera, senza muoverlo."
      ],
      [
        "giraDestra()",
        "Ruota il robot di 90° a destra senza spostarlo."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ],
      [
        "giraIndietro()",
        "Ruota il robot di 180° senza spostarlo."
      ],
      [
        "avanzaSicuro()",
        "Avanza di una casella solo se davanti è libero."
      ]
    ]
  },
  "24": {
    "task": "Nel `main()`, raggiungi prima la base: se il robot parte scarico usa `ricarica()`, altrimenti usa `passoAutomatico()`. Dalla base prosegui con la guida automatica fino alla stella.",
    "hint": "Dividi il percorso in due obiettivi: raggiungere la base, poi raggiungere il traguardo. Ogni fase ha una condizione di arresto diversa.\n\nIl passaggio sulla base ripristina automaticamente la carica completa nel simulatore.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ]
    ],
    "functions": [
      [
        "batteriaScarica()",
        "Restituisce true se la batteria è scarica."
      ],
      [
        "ricarica()",
        "Se la batteria è scarica, trasferisce il robot alla base e lo ricarica senza girarlo."
      ],
      [
        "passoAutomatico()",
        "Sceglie una direzione e tenta un avanzamento sicuro se la batteria non è scarica all’inizio della chiamata."
      ],
      [
        "cellaBase(colonna, riga)",
        "Restituisce true se la casella indicata contiene una base; richiede coordinate valide."
      ],
      [
        "arrivato()",
        "Restituisce true se il robot si trova sulla stella."
      ]
    ]
  },
  "25": {
    "task": "Completa `distribuisciMonete()`: posiziona 3 monete a caso in caselle libere e distinte. Escludi la partenza e le stazioni di ricarica. Usa `NUMERO_MONETE`.",
    "hint": "Una casella estratta casualmente potrebbe non essere valida. Il numero di monete posizionate deve aumentare soltanto quando ne collochi davvero una.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ],
      [
        "monete",
        "Matrice delle monete: 1 = moneta presente, 0 = assente. Indici: [riga][colonna]."
      ],
      [
        "NUMERO_MONETE",
        "Numero totale di monete richieste."
      ],
      [
        "LARGHEZZA",
        "Numero di colonne della griglia, numerate da 0."
      ],
      [
        "ALTEZZA",
        "Numero di righe della griglia, numerate da 0."
      ]
    ],
    "functions": [
      [
        "casuale(n)",
        "Restituisce un intero casuale da 0 a n − 1 (n positivo)."
      ],
      [
        "casellaLibera(colonna, riga)",
        "Restituisce true se la casella indicata è dentro la griglia e senza muro."
      ],
      [
        "cellaBase(colonna, riga)",
        "Restituisce true se la casella indicata contiene una base; richiede coordinate valide."
      ]
    ]
  },
  "26": {
    "task": "Completa `raccogliMoneta()`: se il robot è su una moneta, rimuovila e aumenta `moneteRaccolte` di 1. Altrimenti non fare nulla. Il simulatore esegue i passi e richiama la funzione.",
    "hint": "Usa la posizione attuale del robot per individuare una sola casella della matrice. Una moneta già raccolta non deve poter essere contata una seconda volta.\n\nIl simulatore esegue tre passi in ciascuna prova (tre monete e caselle vuote). Non aggiungere movimenti alla funzione.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ],
      [
        "monete",
        "Matrice delle monete: 1 = moneta presente, 0 = assente. Indici: [riga][colonna]."
      ],
      [
        "moneteRaccolte",
        "Numero di monete già raccolte."
      ]
    ]
  },
  "27": {
    "task": "Nel `main()`, raccogli tutte le monete e fermati sulla stella. Esplora con `passoAutomatico()` e chiama `raccogliMoneta()` dopo ogni passo. Continua se manca anche uno dei due obiettivi.",
    "hint": "Il programma deve terminare soltanto quando entrambi gli obiettivi sono soddisfatti. Considera che uno dei due potrebbe essere raggiunto prima dell'altro.\n\nLe basi ricaricano il robot al passaggio, ma non costituiscono il traguardo.",
    "solution": "",
    "variables": [
      [
        "moneteRaccolte",
        "Numero di monete già raccolte."
      ],
      [
        "NUMERO_MONETE",
        "Numero totale di monete richieste."
      ]
    ],
    "functions": [
      [
        "passoAutomatico()",
        "Sceglie una direzione e tenta un avanzamento sicuro se la batteria non è scarica all’inizio della chiamata."
      ],
      [
        "raccogliMoneta()",
        "Raccoglie l’eventuale moneta sulla casella attuale e aggiorna il conteggio."
      ],
      [
        "arrivato()",
        "Restituisce true se il robot si trova sulla stella."
      ]
    ]
  },
  "1L": {
    "task": "Nel `main()`, raggiungi la stella seguendo il percorso nella griglia. Parti in basso a sinistra, rivolto verso destra. Usa le funzioni di movimento e svolta.",
    "hint": "Conta le caselle da percorrere tra una svolta e l'altra. Una rotazione non comporta uno spostamento.",
    "solution": "",
    "functions": [
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ],
      [
        "giraDestra()",
        "Ruota il robot di 90° a destra senza spostarlo."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ]
    ]
  },
  "2L": {
    "task": "Nel `main()`, raccogli la batteria sulla casella dorata e poi raggiungi la stella. Esci dal vicolo con `indietro()`, senza girare il robot.",
    "hint": "Dopo una retromarcia il robot continua a guardare nella stessa direzione: tienine conto quando riprendi il percorso.\n\nLa batteria viene raccolta automaticamente quando il robot passa sulla casella dorata.",
    "solution": "",
    "functions": [
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ],
      [
        "indietro()",
        "Sposta il robot di una casella all’indietro senza girarlo."
      ],
      [
        "giraDestra()",
        "Ruota il robot di 90° a destra senza spostarlo."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ]
    ]
  },
  "3L": {
    "task": "Nel `main()`, percorri 6 caselle verso destra e 6 verso l’alto per raggiungere la stella. Usa un ciclo `for` per ciascun tratto.",
    "hint": "Il cambio di direzione deve avvenire una sola volta, tra i due tratti.",
    "solution": "",
    "functions": [
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ]
    ]
  },
  "4L": {
    "task": "Nel `main()`, usa un `for` per eseguire 4 passi. Prima di ogni passo, se la casella davanti è fuori dalla griglia, gira a sinistra. Poi avanza.",
    "hint": "Il controllo dei limiti riguarda la prossima posizione, non la casella attualmente occupata dal robot.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ],
      [
        "dx",
        "Spostamento orizzontale di un passo: −1 a sinistra, 0 nessuno, 1 a destra."
      ],
      [
        "dy",
        "Spostamento verticale di un passo: −1 in alto, 0 nessuno, 1 in basso."
      ]
    ],
    "functions": [
      [
        "dentroGriglia(colonna, riga)",
        "Restituisce true se la casella indicata è dentro la griglia."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ],
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ]
    ]
  },
  "5L": {
    "task": "Nel `main()`, raggiungi la stella in fondo al corridoio. Usa `while` e `casellaLibera()` per avanzare finché davanti è libero, senza fissare il numero di passi.",
    "hint": "La condizione del ciclo deve riguardare le coordinate della casella immediatamente davanti al robot.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ],
      [
        "dx",
        "Spostamento orizzontale di un passo: −1 a sinistra, 0 nessuno, 1 a destra."
      ],
      [
        "dy",
        "Spostamento verticale di un passo: −1 in alto, 0 nessuno, 1 in basso."
      ]
    ],
    "functions": [
      [
        "casellaLibera(colonna, riga)",
        "Restituisce true se la casella indicata è dentro la griglia e senza muro."
      ],
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ]
    ]
  },
  "6L": {
    "task": "Nel `main()`, raggiungi la stella usando `do...while`. Il primo passo è libero: dopo ogni avanzamento controlla con `davantiLibero()` se puoi continuare.",
    "hint": "Un ciclo postcondizionale esegue il corpo almeno una volta, prima di controllare la condizione.",
    "solution": "",
    "functions": [
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ],
      [
        "davantiLibero()",
        "Restituisce true se la casella davanti è libera, senza muovere il robot."
      ]
    ]
  },
  "7L": {
    "task": "Nel `main()`, raggiungi la base azzurra usando `do...while` e `cellaBase()`. Fermati sulla base, anche se il corridoio continua.",
    "hint": "Il controllo deve riguardare la posizione attuale dopo il passo, non la casella successiva.",
    "solution": "",
    "variables": [
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ]
    ],
    "functions": [
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ],
      [
        "cellaBase(colonna, riga)",
        "Restituisce true se la casella indicata contiene una base; richiede coordinate valide."
      ]
    ]
  },
  "8L": {
    "task": "Nel `main()`, raggiungi la base per il percorso più corto con 6 unità di energia. Ogni passo e svolta costano 1 unità. Fermati sulla base.",
    "hint": "Prima di eseguire il programma, valuta il costo del percorso contando sia gli avanzamenti sia le rotazioni.",
    "solution": "",
    "variables": [
      [
        "energia",
        "Unità di energia rimanenti."
      ],
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ]
    ],
    "functions": [
      [
        "davantiLibero()",
        "Restituisce true se la casella davanti è libera, senza muovere il robot."
      ],
      [
        "avanzaSicuro()",
        "Avanza di una casella solo se davanti è libero."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ],
      [
        "cellaBase(colonna, riga)",
        "Restituisce true se la casella indicata contiene una base; richiede coordinate valide."
      ]
    ]
  },
  "9L": {
    "task": "Nel `main()`, continua finché la batteria non è scarica. Se davanti è libero, avanza; altrimenti gira a sinistra senza avanzare. Dopo 6 comandi devi essere sulla stella.",
    "hint": "Il controllo della batteria deve avvenire prima di scegliere il comando successivo.",
    "solution": "",
    "variables": [
      [
        "energia",
        "Unità di energia rimanenti."
      ]
    ],
    "functions": [
      [
        "batteriaScarica()",
        "Restituisce true se la batteria è scarica."
      ],
      [
        "davantiLibero()",
        "Restituisce true se la casella davanti è libera, senza muovere il robot."
      ],
      [
        "avanzaSicuro()",
        "Avanza di una casella solo se davanti è libero."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ]
    ]
  },
  "10L": {
    "task": "Nel `main()`, verifica la batteria e ricarica il robot scarico con `ricarica()`. Dalla base raggiungi la stella usando soltanto `indietro()` per muoverti.",
    "hint": "Dopo il trasferimento il robot guarda ancora verso sinistra. La retromarcia lo sposta nella direzione opposta senza ruotarlo.",
    "solution": "",
    "functions": [
      [
        "batteriaScarica()",
        "Restituisce true se la batteria è scarica."
      ],
      [
        "ricarica()",
        "Se la batteria è scarica, trasferisce il robot alla base e lo ricarica senza girarlo."
      ],
      [
        "indietro()",
        "Sposta il robot di una casella all’indietro senza girarlo."
      ],
      [
        "arrivato()",
        "Restituisce true se il robot si trova sulla stella."
      ]
    ]
  },
  "11L": {
    "task": "Nel `main()`, percorri il corridoio fino alla prima apertura a destra, imboccala e raggiungi la stella. Usa `destraLibera()` e `arrivato()`.",
    "hint": "Distingui la ricerca dell'apertura dal tratto da percorrere dopo la svolta.",
    "solution": "",
    "functions": [
      [
        "destraLibera()",
        "Restituisce true se la casella alla destra del robot è libera, senza muoverlo."
      ],
      [
        "giraDestra()",
        "Ruota il robot di 90° a destra senza spostarlo."
      ],
      [
        "avanzaSicuro()",
        "Avanza di una casella solo se davanti è libero."
      ],
      [
        "arrivato()",
        "Restituisce true se il robot si trova sulla stella."
      ]
    ]
  },
  "12L": {
    "task": "Nel `main()`, supera la prima apertura a sinistra e imbocca la seconda. Usa `sinistraLibera()` e un contatore; conta ogni apertura continua una sola volta. Fermati sulla stella.",
    "hint": "Quando incontri una nuova apertura, il contatore deve aumentare una sola volta. Dopo aver imboccato la seconda, non occorre cercarne altre.",
    "solution": "",
    "functions": [
      [
        "sinistraLibera()",
        "Restituisce true se la casella alla sinistra del robot è libera, senza muoverlo."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ],
      [
        "avanzaSicuro()",
        "Avanza di una casella solo se davanti è libero."
      ],
      [
        "arrivato()",
        "Restituisce true se il robot si trova sulla stella."
      ]
    ]
  },
  "13L": {
    "task": "Nel `main()`, raggiungi la stella scegliendo a ogni passo la prima direzione libera tra destra, avanti e sinistra. Se tutte sono bloccate, fai dietrofront. Poi tenta un avanzamento sicuro.",
    "hint": "Ripeti la scelta finché non raggiungi la stella. Anche se più strade sono libere, la priorità ne determina una sola.",
    "solution": "",
    "functions": [
      [
        "destraLibera()",
        "Restituisce true se la casella alla destra del robot è libera, senza muoverlo."
      ],
      [
        "davantiLibero()",
        "Restituisce true se la casella davanti è libera, senza muovere il robot."
      ],
      [
        "sinistraLibera()",
        "Restituisce true se la casella alla sinistra del robot è libera, senza muoverlo."
      ],
      [
        "giraDestra()",
        "Ruota il robot di 90° a destra senza spostarlo."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ],
      [
        "giraIndietro()",
        "Ruota il robot di 180° senza spostarlo."
      ],
      [
        "avanzaSicuro()",
        "Avanza di una casella solo se davanti è libero."
      ],
      [
        "arrivato()",
        "Restituisce true se il robot si trova sulla stella."
      ]
    ]
  },
  "14L": {
    "task": "Nel `main()`, usa `passoAutomatico()` fino alla stella. Il robot deve entrare nel vicolo cieco e uscirne prima di raggiungere il traguardo. Usa `arrivato()` per fermarlo.",
    "hint": "`passoAutomatico()` comprende già la scelta della direzione e l'avanzamento: non occorre aggiungere un altro passo.",
    "solution": "",
    "functions": [
      [
        "passoAutomatico()",
        "Sceglie una direzione e tenta un avanzamento sicuro se la batteria non è scarica all’inizio della chiamata."
      ],
      [
        "arrivato()",
        "Restituisce true se il robot si trova sulla stella."
      ]
    ]
  },
  "15L": {
    "task": "Nel `main()`, raggiungi la stella usando `passoAutomatico()` e fermati lì. Se il robot parte già sulla stella, non deve muoversi. La strada continua oltre il traguardo.",
    "hint": "Scegli una struttura che possa evitare completamente l'esecuzione del movimento quando il traguardo è già stato raggiunto.",
    "solution": "",
    "functions": [
      [
        "passoAutomatico()",
        "Sceglie una direzione e tenta un avanzamento sicuro se la batteria non è scarica all’inizio della chiamata."
      ],
      [
        "arrivato()",
        "Restituisce true se il robot si trova sulla stella."
      ]
    ]
  },
  "16L": {
    "task": "Nel `main()`, raccogli tutte le monete della corsia, girando a sinistra quando la strada svolta. Chiama `raccogliMoneta()` dopo ogni passo e fermati appena le hai raccolte tutte.",
    "hint": "Usa il sensore frontale per capire quando occorre cambiare direzione e il conteggio delle monete per decidere quando terminare.",
    "solution": "",
    "variables": [
      [
        "moneteRaccolte",
        "Numero di monete già raccolte."
      ],
      [
        "NUMERO_MONETE",
        "Numero totale di monete richieste."
      ]
    ],
    "functions": [
      [
        "davantiLibero()",
        "Restituisce true se la casella davanti è libera, senza muovere il robot."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ],
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ],
      [
        "raccogliMoneta()",
        "Raccoglie l’eventuale moneta sulla casella attuale e aggiorna il conteggio."
      ]
    ]
  },
  "17L": {
    "task": "Nel `main()`, raccogli 3 monete, anche quella nella deviazione in alto, e termina sulla base. Chiama `raccogliMoneta()` dopo ogni passo. Hai 12 unità: ogni passo e svolta costano 1.",
    "hint": "Individua prima un percorso che tocchi tutte le monete e arrivi alla base rispettando il limite di energia.",
    "solution": "",
    "variables": [
      [
        "energia",
        "Unità di energia rimanenti."
      ],
      [
        "x",
        "Colonna attuale del robot. Aumenta verso destra."
      ],
      [
        "y",
        "Riga attuale del robot. Aumenta verso il basso."
      ],
      [
        "moneteRaccolte",
        "Numero di monete già raccolte."
      ]
    ],
    "functions": [
      [
        "avanza()",
        "Sposta il robot di una casella nella direzione attuale."
      ],
      [
        "indietro()",
        "Sposta il robot di una casella all’indietro senza girarlo."
      ],
      [
        "giraDestra()",
        "Ruota il robot di 90° a destra senza spostarlo."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ],
      [
        "raccogliMoneta()",
        "Raccoglie l’eventuale moneta sulla casella attuale e aggiorna il conteggio."
      ],
      [
        "cellaBase(colonna, riga)",
        "Restituisce true se la casella indicata contiene una base; richiede coordinate valide."
      ]
    ]
  },
  "18L": {
    "task": "Nel `main()`, visita tutte le caselle libere dal basso verso l’alto, alternando righe verso destra e sinistra. Chiama `raccogliMoneta()` dopo ogni passo e termina in alto a destra.",
    "hint": "Pensa a un percorso a serpentina: al termine di ogni riga devi raggiungere quella superiore e ripartire nel verso opposto. Non occorre risalire dopo l'ultima riga.\n\nLe basi nella colonna 2 ricaricano automaticamente la batteria al passaggio.",
    "solution": "",
    "variables": [
      [
        "ALTEZZA",
        "Numero di righe della griglia, numerate da 0."
      ],
      [
        "LARGHEZZA",
        "Numero di colonne della griglia, numerate da 0."
      ],
      [
        "energia",
        "Unità di energia rimanenti."
      ]
    ],
    "functions": [
      [
        "davantiLibero()",
        "Restituisce true se la casella davanti è libera, senza muovere il robot."
      ],
      [
        "avanzaSicuro()",
        "Avanza di una casella solo se davanti è libero."
      ],
      [
        "giraDestra()",
        "Ruota il robot di 90° a destra senza spostarlo."
      ],
      [
        "giraSinistra()",
        "Ruota il robot di 90° a sinistra senza spostarlo."
      ],
      [
        "raccogliMoneta()",
        "Raccoglie l’eventuale moneta sulla casella attuale e aggiorna il conteggio."
      ]
    ]
  }
};
if (typeof globalThis !== 'undefined') globalThis.ROBOT_REVISION_CONTENT = ROBOT_REVISION_CONTENT;
if (typeof module !== 'undefined') module.exports = {ROBOT_REVISION_CONTENT};
