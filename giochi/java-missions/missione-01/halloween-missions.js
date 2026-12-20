window.MISSIONS = [
  {
    "id": "fantasma",
    "title": "Oltre il cancello",
    "file": "Fantasma.java",
    "img": "hollow/gate",
    "story": "Il cancello si chiude alle tue spalle. Boo, un piccolo fantasma, ti conduce a un rilevatore del professor Hollow. Cinque presenze attendono di essere riconosciute. Prima di tutto, il dispositivo deve poter memorizzare i dati dei custodi.",
    "trace": "Dichiara nella classe Fantasma quattro attributi privati: String nome, String ricordo (codice dell’oggetto perduto), String indizio, boolean liberato. Per ora non servono costruttori o metodi.",
    "objectives": [
      "Nome e ricordo: String",
      "Indizio: String",
      "Stato liberato: boolean",
      "Incapsulamento private"
    ],
    "hints": [
      "Ogni custode deve avere i propri dati. Gli attributi non sono statici.",
      "Il codice del ricordo è una String, ad esempio libro.",
      "Lo stato può assumere soltanto due valori.",
      "Dichiara tutti e quattro gli attributi con private."
    ],
    "starter": "public class Fantasma {\n    // Dichiara gli attributi dei custodi\n}",
    "track": "all"
  },
  {
    "id": "presenze",
    "title": "Le presenze misteriose",
    "file": "Fantasma.java",
    "img": "hollow/ghost",
    "story": "Il dispositivo prende vita. Boo indica cinque stanze, ognuna abitata da un custode. Per comunicare con loro devi inizializzare le presenze, leggere gli indizi e registrare quando un ricordo viene restituito.",
    "trace": "Completa Fantasma senza eliminare gli attributi. Costruttore Fantasma(String nome, String ricordo, String indizio): inizializza i tre dati e liberato a false. Aggiungi getNome(), getRicordo(), getIndizio(), isLiberato(), libera() (void, imposta liberato a true), stampaDati() (String con nome e indizio, senza mostrare la soluzione).",
    "objectives": [
      "Costruttore e this",
      "Getter dei tre dati",
      "isLiberato() e libera()",
      "stampaDati(): String"
    ],
    "hints": [
      "Il costruttore ha lo stesso nome della classe e nessun tipo di ritorno.",
      "Usa this.nome = nome per distinguere attributo e parametro.",
      "isLiberato restituisce lo stato; libera lo modifica.",
      "stampaDati restituisce una String, non deve stampare direttamente."
    ],
    "starter": "\n    // Costruttore, getter, libera() e stampaDati()\n",
    "track": "all"
  },
  {
    "id": "oggetti",
    "title": "Gli oggetti perduti",
    "file": "Oggetto.java",
    "img": "hollow/workshop",
    "story": "Nel laboratorio trovi un diario: ogni custode ha perduto un ricordo. Gli oggetti sono stati scambiati tra le stanze. Nessun fantasma può essere liberato senza il proprio oggetto.",
    "trace": "Crea Oggetto con attributi privati String codice e String nome. Costruttore Oggetto(String codice, String nome), getter getCodice(), getNome() e stampaDati() che restituisce codice e nome. Il codice identifica l’artefatto (es. carillon).",
    "objectives": [
      "Attributi privati",
      "Costruttore",
      "Getter",
      "Descrizione oggetto"
    ],
    "hints": [
      "Il codice distingue gli artefatti, il nome è la descrizione leggibile.",
      "I dati devono appartenere al singolo oggetto.",
      "Non usare valori fissi nei getter.",
      "Concatena codice e nome."
    ],
    "starter": "public class Oggetto {\n    // Attributi, costruttore e metodi\n}",
    "track": "all"
  },
  {
    "id": "zaino",
    "title": "Lo zaino dell’investigatore",
    "file": "Investigatore.java",
    "img": "hollow/detective",
    "story": "Boo prova a raccogliere un ricettario, ma gli attraversa le mani. «Dovrai pensarci tu!» Prima di esplorare la villa devi organizzare uno zaino con cinque spazi per gli artefatti.",
    "trace": "Crea Investigatore con attributo privato Oggetto[] inventario, costruttore senza parametri che inizializza cinque posti a null e getInventario(). cercaOggetto(String codice) restituisce l’oggetto o null. raccogli(Oggetto o) restituisce true se inserisce nel primo spazio libero; rifiuta null, duplicati e zaino pieno. rimuoviOggetto(String codice) libera lo spazio e restituisce true, altrimenti false.",
    "objectives": [
      "Array di cinque oggetti",
      "Ricerca per codice",
      "Inserimento senza duplicati",
      "Rimozione e riuso dello spazio"
    ],
    "hints": [
      "Un array di riferimenti non contiene oggetti appena creato: ogni posizione è null.",
      "Prima di chiamare un getter, verifica che la cella non sia null. Per confrontare String usa equals.",
      "Rifiuta un oggetto già presente e poi cerca la prima cella libera.",
      "Per rimuovere basta assegnare null alla cella e restituire true."
    ],
    "starter": "public class Investigatore {\n    // Array, costruttore, ricerca, inserimento e rimozione\n}",
    "track": "all"
  },
  {
    "id": "ricordi",
    "title": "I ricordi dei custodi",
    "file": "Investigatore.java",
    "img": "hollow/library",
    "story": "Edgar cerca qualcosa tra gli scaffali. Quando riceve il ricordo corretto, recupera il sorriso e ti affida una gemma blu. Il medaglione ha cinque alloggiamenti: un frammento per ogni custode.",
    "trace": "Aggiungi alla classe Investigatore il metodo boolean consegna(Fantasma f, String codice). Restituisce true soltanto se f non è null, non è già liberato, l’oggetto è nello zaino e il suo codice coincide con getRicordo(). In caso di successo rimuovi l’oggetto, chiama libera() sul fantasma e restituisci true. Altrimenti false, senza cambiare alcuno stato.",
    "objectives": [
      "Controllo oggetto presente",
      "Confronto del ricordo",
      "Aggiornamento dei due oggetti",
      "Rifiuto consegne non valide"
    ],
    "hints": [
      "Puoi usare cercaOggetto(codice) per sapere se il ricordo è nello zaino.",
      "Il confronto tra codici String si fa con equals, non con ==.",
      "Aggiorna lo zaino e il fantasma solo dopo tutti i controlli.",
      "Se il custode è già libero non devi consumare altri oggetti."
    ],
    "starter": "\n    // Aggiungi boolean consegna(Fantasma f, String codice)\n",
    "track": "all"
  },
  {
    "id": "villa",
    "title": "I segreti della villa",
    "file": "Villa.java",
    "img": "hollow/villa",
    "story": "Gli oggetti non sono nelle stanze dei proprietari. Un libro in cucina, un carillon in biblioteca… Boo capisce che il dispositivo deve tenere traccia di tutte le stanze e dei custodi, anche dopo aver raccolto un ricordo.",
    "trace": "Crea Villa con Fantasma[] fantasmi, Oggetto[] oggetti e boolean[] raccolti privati. Il costruttore riceve i due array della stessa lunghezza e inizializza raccolti. getNumeroStanze(), getFantasma(int stanza) e getOggetto(int stanza): indici da 0; restituisci null se indice non valido o, per l’oggetto, già raccolto. boolean raccogli(int stanza, Investigatore i) usa i.raccogli e registra la raccolta soltanto se riesce. contaLiberati() e tuttiLiberati() leggono gli stati dei fantasmi.",
    "objectives": [
      "Composizione e array",
      "Accesso sicuro alle stanze",
      "Raccolta unica per stanza",
      "Conteggio e controllo finale"
    ],
    "hints": [
      "I due array usano gli stessi indici delle stanze.",
      "L’array raccolti parte con tutti i valori false.",
      "Non marcare un oggetto come raccolto prima di averlo inserito nello zaino.",
      "Scorri l’array di fantasmi e conta quelli con isLiberato() true."
    ],
    "starter": "public class Villa {\n    // Array delle stanze, costruttore e metodi\n}",
    "track": "all"
  },
  {
    "id": "finale",
    "title": "L’Orologio dei Ricordi",
    "file": "Main.java",
    "img": "hollow/clock",
    "story": "Il medaglione attende le cinque gemme. Nel laboratorio segreto riposa l’Orologio dei Ricordi: è il congegno che può restituire la memoria anche a Boo. Completa il programma per esplorare la villa, liberare i custodi e riattivare l’orologio.",
    "trace": "Usa lo scenario già fornito. Implementa gioca(Villa villa, Investigatore inv, Scanner input). Stanza iniziale -1, errori 0. Menu: 1 esplora (leggi stanza 1–5, converti in indice 0–4); 2 raccogli nella stanza; 3 mostra inventario; 4 consegna (leggi codice se custode presente e non libero, verifica che sia nello zaino; conta errore solo se l’oggetto presente è sbagliato); 5 attiva orologio soltanto se tutti liberati; 0 abbandona. Tre errori = SCONFITTA. Gestisci input non valido senza penalità. Usa HollowIO dopo ogni aggiornamento: vedi Ponte grafico. Termina con VITTORIA, SCONFITTA, ABBANDONO o IN_CORSO (EOF).",
    "objectives": [
      "Avvio e navigazione reale",
      "Raccolta e inventario",
      "Consegne valide e rifiuti",
      "Sconfitta al terzo errore",
      "Vittoria e apertura orologio"
    ],
    "hints": [
      "Il menu deve continuare finché esito vale IN_CORSO. Usa Scanner e switch.",
      "Per il comando 2 salva l’oggetto prima di chiamare raccogli: dopo non sarà più disponibile.",
      "Una consegna assente nello zaino non è un tentativo sbagliato: mostra un avviso e non incrementare errori.",
      "Chiama HollowIO.stato dopo ogni scelta e HollowIO.fine una sola volta alla fine. L’orologio si apre solo con tuttiLiberati()."
    ],
    "starter": "import java.util.Scanner;\npublic class Main {\n    // Scenario narrativo fornito: gli oggetti sono in stanze diverse dai proprietari.\n    public static Villa creaVilla() {\n        Fantasma[] fantasmi = {\n            new Fantasma(\"Edgar\", \"libro\", \"Mi mancano le pagine dell’ultima storia.\"),\n            new Fantasma(\"Gustav\", \"ricettario\", \"Non ricordo gli ingredienti del mio dolce.\"),\n            new Fantasma(\"Melody\", \"carillon\", \"Ho dimenticato il finale della melodia.\"),\n            new Fantasma(\"Arthur\", \"medaglia\", \"Cerco il simbolo del mio servizio.\"),\n            new Fantasma(\"Oliver\", \"orsacchiotto\", \"Mi manca il mio amico di stoffa.\")\n        };\n        Oggetto[] oggetti = {\n            new Oggetto(\"carillon\", \"Carillon\"), new Oggetto(\"libro\", \"Antico libro\"),\n            new Oggetto(\"medaglia\", \"Medaglia d’onore\"), new Oggetto(\"orsacchiotto\", \"Orsacchiotto\"),\n            new Oggetto(\"ricettario\", \"Ricettario\")\n        };\n        return new Villa(fantasmi, oggetti);\n    }\n    public static void main(String[] args) {\n        gioca(creaVilla(), new Investigatore(), new Scanner(System.in));\n    }\n    public static void gioca(Villa villa, Investigatore inv, Scanner input) {\n        // Stato iniziale e HollowIO.inizio(...)\n        // Menu, azioni, condizioni di fine e HollowIO.fine(...)\n    }\n}",
    "track": "all"
  }
];
