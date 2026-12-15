window.MISSIONS = [
  {
    "id": "regalo",
    "title": "Il primo regalo",
    "file": "Regalo.java",
    "img": "gift",
    "story": "«Per prima cosa dobbiamo registrare ogni regalo», spiega l’elfo. Sul banco c’è un pacco per Luca. Il sistema deve conoscere il suo destinatario, il tempo e il costo energetico.",
    "trace": "Crea la classe base Regalo. Usa tre attributi privati o protetti: String destinatario, int tempoBase, int consumoBase. Il costruttore riceve i tre valori. I getter restituiscono i valori; i metodi di calcolo della classe base restituiscono i valori base. toString() mostra almeno destinatario, tempo e consumo effettivi.",
    "objectives": [
      "Attributi e incapsulamento",
      "Costruttore e getter",
      "calcolaTempoConsegna(): int",
      "calcolaConsumoEnergia(): int",
      "toString(): String"
    ],
    "hints": [
      "Parti dai dati: quali tre informazioni devono appartenere a ciascun oggetto Regalo?",
      "Nel costruttore distingui gli attributi dai parametri con this. I getter devono leggere lo stato dell’oggetto.",
      "I due metodi di calcolo della classe base non modificano lo stato: restituiscono i rispettivi valori.",
      "Per descrivere il regalo, usa i metodi di calcolo anche in toString(): così funzionerà con le future sottoclassi."
    ],
    "starter": "public class Regalo {\n    // Attributi\n\n    // Costruttore\n\n    // Getter e metodi di calcolo\n\n    // toString()\n}",
    "track": "all"
  },
  {
    "id": "normale",
    "title": "Una consegna ordinaria",
    "file": "RegaloNormale.java",
    "img": "normal",
    "story": "Il primo pacco è pronto. Gli elfi devono catalogare i regali comuni, senza costi aggiuntivi.",
    "trace": "Crea RegaloNormale come sottoclasse di Regalo. Il costruttore riceve gli stessi tre parametri e richiama super. Ridefinisci entrambi i metodi: tempo = uguale al tempo base; energia = uguale al consumo base. Il metodo toString() è ereditato.",
    "objectives": [
      "Ereditarietà e costruttore",
      "Override: tempo di consegna",
      "Override: consumo di energia",
      "Comportamento polimorfico"
    ],
    "hints": [
      "Il regalo normale è un tipo particolare di Regalo: quale parola chiave crea questa relazione?",
      "Riutilizza il costruttore della superclasse. Non dichiarare nuovamente gli attributi.",
      "I due metodi ridefiniti devono mantenere i valori base: quali getter puoi richiamare?",
      "Controlla che le firme dei metodi siano identiche a quelle di Regalo."
    ],
    "starter": "public class RegaloNormale extends Regalo {\n    // Costruttore: richiama quello della superclasse\n\n    // Ridefinisci i due metodi di calcolo\n}",
    "track": "all"
  },
  {
    "id": "gigante",
    "title": "Un regalo fuori misura",
    "file": "RegaloGigante.java",
    "img": "giant",
    "story": "Un enorme pacco blocca il corridoio. Per spostarlo serviranno il doppio del tempo e dell’energia.",
    "trace": "Crea RegaloGigante come sottoclasse di Regalo. Il costruttore riceve gli stessi tre parametri e richiama super. Ridefinisci entrambi i metodi: tempo = doppio del tempo base; energia = doppio del consumo base. Il metodo toString() è ereditato.",
    "objectives": [
      "Ereditarietà e costruttore",
      "Override: tempo di consegna",
      "Override: consumo di energia",
      "Comportamento polimorfico"
    ],
    "hints": [
      "Un regalo gigante possiede già gli attributi di Regalo. Riutilizzali tramite ereditarietà.",
      "Il costruttore deve passare i tre valori alla superclasse, prima di altre istruzioni.",
      "Il tempo e il consumo cambiano nello stesso modo: applica il fattore richiesto ai valori base, non a valori fissi.",
      "Prova mentalmente un regalo con tempo 8 e consumo 12. I due risultati devono essere diversi."
    ],
    "starter": "public class RegaloGigante extends Regalo {\n    // Costruttore: richiama quello della superclasse\n\n    // Ridefinisci i due metodi di calcolo\n}",
    "track": "all"
  },
  {
    "id": "magico",
    "title": "La magia del Natale",
    "file": "RegaloMagico.java",
    "img": "magic",
    "story": "Una luce dorata avvolge un regalo speciale. Può raggiungere il destinatario istantaneamente, senza consumare energia.",
    "trace": "Crea RegaloMagico come sottoclasse di Regalo. Il costruttore riceve gli stessi tre parametri e richiama super. Ridefinisci entrambi i metodi: tempo = 0 minuti; energia = 0 punti. Il metodo toString() è ereditato.",
    "objectives": [
      "Ereditarietà e costruttore",
      "Override: tempo di consegna",
      "Override: consumo di energia",
      "Comportamento polimorfico"
    ],
    "hints": [
      "Mantieni gli stessi dati e lo stesso costruttore delle altre sottoclassi.",
      "I due metodi di calcolo devono avere esattamente le firme dichiarate in Regalo.",
      "La magia elimina tempo e consumo, non gli attributi originali. Che valore devono restituire i metodi?",
      "Verifica che il comportamento resti uguale anche se cambiano i valori passati al costruttore."
    ],
    "starter": "public class RegaloMagico extends Regalo {\n    // Costruttore: richiama quello della superclasse\n\n    // Ridefinisci i due metodi di calcolo\n}",
    "track": "all"
  },
  {
    "id": "difettoso",
    "title": "Un piccolo imprevisto",
    "file": "RegaloDifettoso.java",
    "img": "defect",
    "story": "Un pacco si è strappato durante l’imballaggio. Bisogna aggiungere quindici minuti per ripararlo, ma l’energia resta invariata.",
    "trace": "Crea RegaloDifettoso come sottoclasse di Regalo. Il costruttore riceve gli stessi tre parametri e richiama super. Ridefinisci entrambi i metodi: tempo = tempo base + 15; energia = uguale al consumo base. Il metodo toString() è ereditato.",
    "objectives": [
      "Ereditarietà e costruttore",
      "Override: tempo di consegna",
      "Override: consumo di energia",
      "Comportamento polimorfico"
    ],
    "hints": [
      "Anche un pacco danneggiato è un Regalo: riutilizza la classe base.",
      "Distingui i due metodi: solo il tempo aumenta per la riparazione.",
      "Il costo della riparazione va aggiunto al tempo base; il consumo resta quello iniziale.",
      "Usa valori di prova diversi per controllare che il ritardo sia sempre di 15 minuti."
    ],
    "starter": "public class RegaloDifettoso extends Regalo {\n    // Costruttore: richiama quello della superclasse\n\n    // Ridefinisci i due metodi di calcolo\n}",
    "track": "all"
  },
  {
    "id": "renna",
    "title": "La squadra delle renne",
    "file": "Renna.java",
    "img": "reindeer",
    "story": "Rudolph e le altre renne si preparano alla partenza. Ciascuna ha un proprio livello di energia e un proprio consumo.",
    "trace": "Crea Renna con nome, energia, consumoPercentuale (int). Costruttore con tre parametri, getter. calcolaConsumo(int) applica la percentuale arrotondando all’intero superiore. puoPartire(int) riceve il consumo base; consumaEnergia(int) sottrae il consumo calcolato senza scendere sotto 0; riposa() aggiunge 40 fino a 100.",
    "objectives": [
      "Attributi, costruttore e getter",
      "calcolaConsumo(int): arrotondamento",
      "puoPartire(int): boolean",
      "consumaEnergia(int) e riposa()"
    ],
    "hints": [
      "Calcola il consumo effettivo applicando la percentuale al consumo richiesto; ricorda l’arrotondamento per eccesso.",
      "Prima di partire, confronta l’energia disponibile con il consumo effettivo della singola renna.",
      "Il riposo modifica lo stato della renna ma non deve superare il limite di 100."
    ],
    "starter": "public class Renna {\n    // Attributi, costruttore, getter e metodi\n}",
    "track": "advanced"
  },
  {
    "id": "slitta",
    "title": "Prepariamo la slitta",
    "file": "Slitta.java",
    "img": "sleigh",
    "story": "La slitta è finalmente pronta. Prima della partenza serve un sistema per gestire l’energia disponibile, altrimenti le renne rischiano di fermarsi.",
    "trace": "Crea Slitta con energia iniziale 100. Implementa getEnergia(), puoPartire(int consumo), consumaEnergia(int consumo) e riposa(). Una sosta recupera 40 punti, con massimo 100. Il consumo non deve portare l’energia sotto zero.",
    "objectives": [
      "Energia iniziale e getter",
      "puoPartire(int): boolean",
      "consumaEnergia(int): void",
      "riposa(): void e limite 100"
    ],
    "hints": [
      "La slitta parte con una riserva iniziale di 100 punti di energia.",
      "Un controllo booleano deve soltanto dire se la riserva è sufficiente; la modifica avviene in un altro metodo.",
      "Nel consumo e nel riposo, controlla i limiti della riserva secondo la traccia."
    ],
    "starter": "public class Slitta {\n    // Attributo energia e metodi\n}",
    "track": "basic"
  },
  {
    "id": "slitta-av",
    "title": "Prepariamo la slitta",
    "file": "Slitta.java",
    "img": "sleigh-advanced",
    "story": "La slitta è pronta, ma tutte e quattro le renne devono avere energia sufficiente per ciascuna consegna.",
    "trace": "Crea Slitta con ArrayList<Renna> renne. Il costruttore senza parametri genera quattro renne con nomi distinti, energia 70–100 e consumo percentuale 80–120. getRenne() restituisce la lista; getEnergia() restituisce il minimo delle energie (indicatore per la simulazione). puoPartire(int) controlla tutte le renne; consumaEnergia(int) e riposa() aggiornano ognuna.",
    "objectives": [
      "ArrayList e quattro renne casuali",
      "getEnergia(): minimo",
      "puoPartire(int): tutte le renne",
      "Consumo e riposo collettivi"
    ],
    "hints": [
      "Per generare valori casuali interi, considera il minimo e il numero di valori possibili nell’intervallo.",
      "Usa un ciclo per delegare il consumo e il riposo alle singole renne.",
      "Per poter partire, tutte le renne devono avere energia sufficiente. Basta una risposta negativa per fermare la slitta."
    ],
    "starter": "import java.util.ArrayList;\n\npublic class Slitta {\n    // Lista delle renne, costruttore e metodi\n}",
    "track": "advanced"
  },
  {
    "id": "magazzino",
    "title": "Il piano delle consegne",
    "file": "Main.java",
    "img": "warehouse",
    "story": "Il magazzino è pieno. Organizza il carico: otto pacchi, quattro tipologie possibili e valori diversi per ogni consegna.",
    "trace": "In Main.java scrivi il metodo statico generaRegali() che restituisce ArrayList<Regalo>. Genera 8 regali, con destinatario non vuoto, una delle quattro sottoclassi casuale e tempoBase/consumoBase entrambi da 8 a 15 inclusi. Usa un ciclo, ArrayList.add() e la scelta della tipologia.",
    "objectives": [
      "ArrayList<Regalo> e 8 oggetti",
      "Valori casuali negli intervalli",
      "Tipologie diverse e polimorfismo"
    ],
    "hints": [
      "La lista può contenere oggetti delle diverse sottoclassi perché tutte estendono Regalo.",
      "Per ottenere valori da 8 a 15 inclusi, ragiona sull’ampiezza dell’intervallo prima di usare Math.random().",
      "Usa la scelta casuale del tipo per decidere quale costruttore richiamare; aggiungi poi l’oggetto alla lista."
    ],
    "starter": "import java.util.ArrayList;\nimport java.util.Scanner;\nimport java.time.LocalTime;\nimport java.time.format.DateTimeFormatter;\n\npublic class Main {\n    public static ArrayList<Regalo> generaRegali() {\n        // Genera 8 regali casuali\n        return new ArrayList<Regalo>();\n    }\n}",
    "track": "all"
  },
  {
    "id": "finale",
    "title": "Salviamo il Natale",
    "file": "Main.java",
    "img": "final",
    "story": "Sono le 20:00. Le luci del villaggio si accendono e Babbo Natale aspetta il tuo programma. Ora tutte le classi devono collaborare: solo il codice che hai scritto potrà far partire la slitta.",
    "trace": "Conserva generaRegali(). Implementa main() e gioca(ArrayList<Regalo>, Scanner). Il menu deve offrire 1 consegna, 2 riposo, 3 situazione, 4 elenco, 5 termina. Quando scegli 1, stampa l’elenco numerato dei regali ancora disponibili, leggi il numero scelto, controlla che corrisponda a un regalo presente e mostra le caratteristiche del regalo. Verifica energia e tempo prima di modificare lo stato: se l’energia è insufficiente, avvisa e torna al menu; se il tempo necessario supera i 240 minuti, la partita termina con una sconfitta. Se la consegna riesce, aggiorna energia e orario e rimuovi dall’ArrayList il regalo selezionato. Un riposo dura 20 minuti e recupera 40 energia. Usa LocalTime, DateTimeFormatter e il polimorfismo. Consegna esattamente a mezzanotte valida soltanto se è l’ultima. Usa MissioneIO per inviare gli eventi al gioco. L’esaurimento dell’input di prova termina con IN_CORSO, non con una sconfitta.",
    "objectives": [
      "Avvio: 20:00 e otto regali",
      "Scelta libera: elenco numerato e numero valido",
      "Consegna: polimorfismo, controlli, rimozione",
      "Riposo e gestione dell’energia",
      "Menu, vittoria, sconfitta e mezzanotte"
    ],
    "hints": [
      "Conserva i minuti trascorsi oltre all’orario LocalTime: ti aiutano a distinguere la mezzanotte dal giorno successivo.",
      "Nel caso 1, stampa destinatario, tipo, tempo ed energia di ogni regalo ancora disponibile, preceduti da un indice da 1.",
      "Controlla che il numero scelto sia compreso tra 1 e regali.size() prima di accedere alla lista; un numero non valido non deve cambiare lo stato.",
      "Prima di aggiornare lo stato, controlla energia e tempo. Se l’energia non basta, avvisa e torna al menu senza rimuovere il regalo.",
      "Rimuovi con l’indice selezionato soltanto dopo una consegna riuscita; dopo il riposo aggiorna energia e orario.",
      "Gestisci i cinque casi del menu. Se finisce l’input, termina senza attendere indefinitamente.",
      "Invia al ponte grafico gli eventi dopo ogni aggiornamento reale. Alla fine comunica l’esito previsto dalla traccia."
    ],
    "starter": "\n    public static void main(String[] args) {\n        gioca(generaRegali(), new Scanner(System.in));\n    }\n\n    public static void gioca(ArrayList<Regalo> regali, Scanner input) {\n        Slitta slitta = new Slitta();\n        LocalTime orario = LocalTime.of(20, 0);\n        DateTimeFormatter formato = DateTimeFormatter.ofPattern(\"HH:mm\");\n        int minuti = 0, consegnati = 0;\n        MissioneIO.inizio(regali, slitta, orario);\n        // Sviluppa il menu e aggiorna lo stato.\n        // Nel caso 1, mostra l’elenco numerato e leggi il numero del regalo scelto.\n        // Valida l’indice prima di accedere o rimuovere un elemento dall’ArrayList.\n        // Usa MissioneIO per comunicare gli eventi al gioco.\n    }\n",
    "track": "all"
  }
];
