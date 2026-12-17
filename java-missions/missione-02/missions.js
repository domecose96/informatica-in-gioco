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
    "solution": "public class Regalo {\n    private String destinatario;\n    private int tempoBase;\n    private int consumoBase;\n\n    public Regalo(String destinatario, int tempoBase, int consumoBase) {\n        this.destinatario = destinatario;\n        this.tempoBase = tempoBase;\n        this.consumoBase = consumoBase;\n    }\n    public String getDestinatario() { return destinatario; }\n    public int getTempoBase() { return tempoBase; }\n    public int getConsumoBase() { return consumoBase; }\n    public int calcolaTempoConsegna() { return tempoBase; }\n    public int calcolaConsumoEnergia() { return consumoBase; }\n    @Override public String toString() {\n        return destinatario + \" - \" + getClass().getSimpleName()\n            + \" - \" + calcolaTempoConsegna() + \" min, \"\n            + calcolaConsumoEnergia() + \" energia\";\n    }\n}",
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
    "solution": "public class RegaloNormale extends Regalo {\n    public RegaloNormale(String destinatario, int tempoBase, int consumoBase) {\n        super(destinatario, tempoBase, consumoBase);\n    }\n    @Override public int calcolaTempoConsegna() { return getTempoBase(); }\n    @Override public int calcolaConsumoEnergia() { return getConsumoBase(); }\n}",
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
    "solution": "public class RegaloGigante extends Regalo {\n    public RegaloGigante(String destinatario, int tempoBase, int consumoBase) {\n        super(destinatario, tempoBase, consumoBase);\n    }\n    @Override public int calcolaTempoConsegna() { return getTempoBase() * 2; }\n    @Override public int calcolaConsumoEnergia() { return getConsumoBase() * 2; }\n}",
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
    "solution": "public class RegaloMagico extends Regalo {\n    public RegaloMagico(String destinatario, int tempoBase, int consumoBase) {\n        super(destinatario, tempoBase, consumoBase);\n    }\n    @Override public int calcolaTempoConsegna() { return 0; }\n    @Override public int calcolaConsumoEnergia() { return 0; }\n}",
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
    "solution": "public class RegaloDifettoso extends Regalo {\n    public RegaloDifettoso(String destinatario, int tempoBase, int consumoBase) {\n        super(destinatario, tempoBase, consumoBase);\n    }\n    @Override public int calcolaTempoConsegna() { return getTempoBase() + 15; }\n    @Override public int calcolaConsumoEnergia() { return getConsumoBase(); }\n}",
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
    "solution": "public class Renna {\n    private String nome;\n    private int energia, consumoPercentuale;\n    public Renna(String nome, int energia, int consumoPercentuale) {\n        this.nome = nome; this.energia = energia; this.consumoPercentuale = consumoPercentuale;\n    }\n    public String getNome() { return nome; }\n    public int getEnergia() { return energia; }\n    public int getConsumoPercentuale() { return consumoPercentuale; }\n    public int calcolaConsumo(int consumo) { return (int)Math.ceil(consumo * consumoPercentuale / 100.0); }\n    public boolean puoPartire(int consumo) { return energia >= calcolaConsumo(consumo); }\n    public void consumaEnergia(int consumo) { energia = Math.max(0, energia - calcolaConsumo(consumo)); }\n    public void riposa() { energia = Math.min(100, energia + 40); }\n}",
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
    "solution": "public class Slitta {\n    private int energia = 100;\n    public int getEnergia() { return energia; }\n    public boolean puoPartire(int consumo) { return energia >= consumo; }\n    public void consumaEnergia(int consumo) { energia = Math.max(0, energia - consumo); }\n    public void riposa() { energia = Math.min(100, energia + 40); }\n}",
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
    "solution": "import java.util.ArrayList;\npublic class Slitta {\n    private ArrayList<Renna> renne = new ArrayList<>();\n    public Slitta() {\n        String[] nomi = {\"Rudolph\", \"Cometa\", \"Fulmine\", \"Lampo\"};\n        for (String nome : nomi) renne.add(new Renna(nome,\n            70 + (int)(Math.random()*31), 80 + (int)(Math.random()*41)));\n    }\n    public ArrayList<Renna> getRenne() { return renne; }\n    public int getEnergia() {\n        int min = 100;\n        for (Renna r : renne) if (r.getEnergia() < min) min = r.getEnergia();\n        return min;\n    }\n    public boolean puoPartire(int consumo) {\n        for (Renna r : renne) if (!r.puoPartire(consumo)) return false;\n        return true;\n    }\n    public void consumaEnergia(int consumo) { for (Renna r : renne) r.consumaEnergia(consumo); }\n    public void riposa() { for (Renna r : renne) r.riposa(); }\n}",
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
    "solution": "import java.util.ArrayList;\nimport java.util.Scanner;\nimport java.time.LocalTime;\nimport java.time.format.DateTimeFormatter;\n\npublic class Main {\n    public static ArrayList<Regalo> generaRegali() {\n        ArrayList<Regalo> regali = new ArrayList<>();\n        String[] nomi = {\"Luca\", \"Mia\", \"Nora\", \"Leo\", \"Emma\", \"Anna\", \"Noah\", \"Sofia\"};\n        for (int i = 0; i < 8; i++) {\n            int tempo = 8 + (int)(Math.random() * 8);\n            int consumo = 8 + (int)(Math.random() * 8);\n            int tipo = (int)(Math.random() * 4);\n            switch (tipo) {\n                case 0: regali.add(new RegaloNormale(nomi[i], tempo, consumo)); break;\n                case 1: regali.add(new RegaloGigante(nomi[i], tempo, consumo)); break;\n                case 2: regali.add(new RegaloMagico(nomi[i], tempo, consumo)); break;\n                case 3: regali.add(new RegaloDifettoso(nomi[i], tempo, consumo)); break;\n            }\n        }\n        return regali;\n    }\n}",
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
    "solution": "\n    public static void main(String[] args) {\n        gioca(generaRegali(), new Scanner(System.in));\n    }\n    public static void gioca(ArrayList<Regalo> regali, Scanner input) {\n        Slitta slitta = new Slitta();\n        LocalTime orario = LocalTime.of(20, 0);\n        DateTimeFormatter formato = DateTimeFormatter.ofPattern(\"HH:mm\");\n        int minuti = 0, consegnati = 0;\n        MissioneIO.inizio(regali, slitta, orario);\n        boolean abbandono = false, sconfitta = false;\n        do {\n            System.out.println(\"1. Consegna  2. Riposo  3. Situazione  4. Elenco  5. Termina\");\n            if (!input.hasNextInt()) { if (!input.hasNext()) break; input.next(); continue; }\n            int scelta = input.nextInt();\n            switch (scelta) {\n                case 1:\n                    if (regali.isEmpty()) break;\n                    System.out.println(\"Regali ancora da consegnare:\");\n                    for (int i = 0; i < regali.size(); i++)\n                        System.out.println((i + 1) + \". \" + regali.get(i));\n                    System.out.println(\"Inserisci il numero del regalo da consegnare:\");\n                    if (!input.hasNextInt()) {\n                        if (!input.hasNext()) break;\n                        input.next();\n                        MissioneIO.avviso(\"Numero regalo non valido\");\n                        break;\n                    }\n                    int indice = input.nextInt() - 1;\n                    if (indice < 0 || indice >= regali.size()) {\n                        MissioneIO.avviso(\"Numero regalo non valido\");\n                        break;\n                    }\n                    Regalo r = regali.get(indice);\n                    System.out.println(\"Regalo selezionato: \" + r);\n                    int tempo = r.calcolaTempoConsegna(), consumo = r.calcolaConsumoEnergia();\n                    if (!slitta.puoPartire(consumo)) {\n                        MissioneIO.avviso(\"Energia insufficiente\");\n                    } else if (minuti + tempo > 240) {\n                        sconfitta = true;\n                        MissioneIO.avviso(\"Tempo insufficiente\");\n                    } else {\n                        slitta.consumaEnergia(consumo);\n                        minuti += tempo; orario = orario.plusMinutes(tempo);\n                        regali.remove(indice); consegnati++;\n                        MissioneIO.consegna(r, slitta, orario, minuti, consegnati, regali.size());\n                    }\n                    break;\n                case 2:\n                    slitta.riposa(); minuti += 20; orario = orario.plusMinutes(20);\n                    MissioneIO.riposo(slitta, orario, minuti, consegnati, regali.size());\n                    break;\n                case 3:\n                    System.out.println(orario.format(formato) + \" - consegnati: \" + consegnati\n                        + \" - mancanti: \" + regali.size() + \" - energia: \" + slitta.getEnergia());\n                    MissioneIO.stato(slitta, orario, minuti, consegnati, regali.size());\n                    break;\n                case 4:\n                    for (Regalo regalo : regali) System.out.println(regalo);\n                    MissioneIO.elenco(regali);\n                    break;\n                case 5: abbandono = true; break;\n                default: MissioneIO.avviso(\"Scelta non valida\");\n            }\n        } while (!regali.isEmpty() && minuti < 240 && !abbandono && !sconfitta);\n        String esito = regali.isEmpty() && minuti <= 240 ? \"VITTORIA\"\n            : (sconfitta || minuti >= 240 ? \"SCONFITTA\" : (abbandono ? \"ABBANDONO\" : \"IN_CORSO\"));\n        MissioneIO.fine(esito, slitta, orario, minuti, consegnati, regali.size());\n    }\n",
    "track": "all"
  }
];
