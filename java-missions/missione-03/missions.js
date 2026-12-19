window.MISSIONS = [
  {
    "id": "ingresso",
    "title": "L'ingresso proibito",
    "file": "Frammento.java",
    "files": [
      "Frammento.java",
      "Inventario.java"
    ],
    "img": "capitolo-01",
    "story": "Kai e Nix attraversano il portale. Per iniziare l’esplorazione bisogna rappresentare i frammenti e conservare i ricordi recuperati senza duplicazioni accidentali.",
    "trace": "Crea la classe Frammento con attributi privati String id, String ricordo, String collegamento e boolean purificato. Il costruttore inizializza i tre dati e purificato a false. Implementa i getter, purifica() e toString(). Crea poi Inventario con un ArrayList<Frammento>: aggiungi rifiuta null e duplicati di id, cerca restituisce il frammento o null, contiene indica la presenza, size restituisce il numero di elementi e getFrammenti espone la lista.",
    "objectives": [
      "Attributi, costruttore e getter di Frammento",
      "Stato di purificazione e toString",
      "Inventario ArrayList senza duplicati",
      "Riferimenti condivisi tra inventario e frammenti",
      "Ricerca, contains e dimensione"
    ],
    "hints": [
      "Ogni frammento deve conservare id, ricordo e collegamento come dati del singolo oggetto.",
      "Il duplicato va riconosciuto tramite id, non tramite il solo riferimento dell’oggetto.",
      "Prima di chiamare getId su un elemento della lista, controlla che il riferimento non sia null.",
      "Due riferimenti allo stesso Frammento devono osservare le stesse modifiche, inclusa purifica()."
    ],
    "starters": {
      "Frammento.java": "public class Frammento {\n    private String id;\n    private String ricordo;\n    private String collegamento;\n    private boolean purificato;\n\n    public Frammento(String id, String ricordo, String collegamento) {\n    }\n\n    public String getId() { return null; }\n    public String getRicordo() { return null; }\n    public String getCollegamento() { return null; }\n    public boolean isPurificato() { return false; }\n    public void purifica() {\n    }\n    public String toString() { return \"\"; }\n}",
      "Inventario.java": "import java.util.ArrayList;\n\npublic class Inventario {\n    private ArrayList<Frammento> frammenti = new ArrayList<>();\n\n    public boolean aggiungi(Frammento f) { return false; }\n    public boolean contiene(String id) { return false; }\n    public Frammento cerca(String id) { return null; }\n    public int size() { return 0; }\n    public ArrayList<Frammento> getFrammenti() { return null; }\n}"
    },
    "tests": [
      "fields(\"Frammento\",new String[]{\"id\",\"ricordo\",\"collegamento\",\"purificato\"},new Class[]{String.class,String.class,String.class,boolean.class}); Frammento f=new Frammento(\"F1\",\"Portale\",\"Ingresso\"); eq(f.getId(),\"F1\"); eq(f.getRicordo(),\"Portale\"); eq(f.getCollegamento(),\"Ingresso\"); eq(f.isPurificato(),false); f.purifica(); eq(f.isPurificato(),true); ok(f.toString().contains(\"Portale\"),\"toString deve mostrare il ricordo purificato\");",
      "fields(\"Inventario\",new String[]{\"frammenti\"},new Class[]{ArrayList.class}); Inventario i=new Inventario(); eq(i.size(),0);",
      "Inventario i=new Inventario(); Frammento f=new Frammento(\"F1\",\"A\",\"B\"); ok(i.aggiungi(f),\"Primo inserimento\"); ok(!i.aggiungi(new Frammento(\"F1\",\"Altro\",\"C\")),\"Duplicato di id\"); ok(!i.aggiungi(null),\"Null non ammessi\"); eq(i.size(),1);",
      "Inventario i=new Inventario(); Frammento f=new Frammento(\"F1\",\"A\",\"B\"); i.aggiungi(f); eq(i.cerca(\"F1\"),f); eq(i.getFrammenti().get(0),f); f.purifica(); ok(i.cerca(\"F1\").isPurificato(),\"Riferimenti condivisi\");",
      "Inventario i=new Inventario(); i.aggiungi(new Frammento(\"F1\",\"A\",\"B\")); ok(i.contiene(\"F1\")); ok(!i.contiene(\"X\")); eq(i.cerca(\"X\"),null);"
    ],
    "track": "all"
  },
  {
    "id": "frammenti",
    "title": "I frammenti della memoria",
    "file": "Nodo.java",
    "files": [
      "Nodo.java"
    ],
    "img": "capitolo-02",
    "story": "Nix rivela che ogni frammento conserva un’identità e un collegamento. Due riferimenti possono puntare allo stesso oggetto e osservare le stesse modifiche.",
    "trace": "Crea la classe Nodo con attributi privati Frammento valore e Nodo successivo. Fornisci due costruttori: Nodo(Frammento) imposta successivo a null; Nodo(Frammento, Nodo) inizializza entrambi i riferimenti. Implementa getValore, getSuccessivo e setSuccessivo. Ricorda la differenza tra stack di esecuzione e heap: i riferimenti locali vivono nello stack, gli oggetti creati con new nell’heap. Assegnare null a un riferimento non elimina immediatamente l’oggetto: il garbage collector intervenirà quando non sarà più raggiungibile.",
    "objectives": [
      "Attributi private di Nodo",
      "Costruttori e inizializzazione null",
      "Getter e setSuccessivo",
      "Riferimenti condivisi allo stesso Frammento",
      "null non elimina immediatamente l’oggetto"
    ],
    "hints": [
      "Un Nodo collega un Frammento a un altro Nodo; non copia il frammento.",
      "Il costruttore con un solo argomento può delegare a quello con due argomenti usando this.",
      "setSuccessivo modifica il collegamento del nodo, non crea un nuovo oggetto.",
      "Due variabili che puntano allo stesso oggetto osservano le stesse modifiche."
    ],
    "starter": "public class Nodo {\n    private Frammento valore;\n    private Nodo successivo;\n\n    public Nodo(Frammento valore) {\n    }\n\n    public Nodo(Frammento valore, Nodo successivo) {\n    }\n\n    public Frammento getValore() { return null; }\n    public Nodo getSuccessivo() { return null; }\n    public void setSuccessivo(Nodo successivo) {\n    }\n}",
    "tests": [
      "fields(\"Nodo\",new String[]{\"valore\",\"successivo\"},new Class[]{Frammento.class,Nodo.class});",
      "Frammento f=new Frammento(\"F1\",\"A\",\"B\"); Nodo n=new Nodo(f); eq(n.getValore(),f); eq(n.getSuccessivo(),null);",
      "Frammento f1=new Frammento(\"F1\",\"A\",\"B\"),f2=new Frammento(\"F2\",\"C\",\"D\"); Nodo a=new Nodo(f1),b=new Nodo(f2); a.setSuccessivo(b); eq(a.getSuccessivo(),b); eq(a.getSuccessivo().getValore(),f2);",
      "Frammento f=new Frammento(\"F1\",\"A\",\"B\"); Nodo n=new Nodo(f); Nodo alias=n; alias.getValore().purifica(); ok(n.getValore().isPurificato(),\"Stesso oggetto osservato tramite due riferimenti\");",
      "Frammento f=new Frammento(\"F1\",\"A\",\"B\"); Nodo n=new Nodo(f); n.setSuccessivo(null); eq(n.getSuccessivo(),null); ok(f!=null,\"L’oggetto Frammento resta raggiungibile tramite f\");"
    ],
    "track": "all"
  },
  {
    "id": "tracce",
    "title": "Sulle proprie tracce",
    "file": "Pila.java",
    "files": [
      "Pila.java"
    ],
    "img": "capitolo-03",
    "story": "Il labirinto cambia. Kai deve memorizzare il percorso effettuato con una pila di nodi per tornare indietro quando incontra un vicolo cieco.",
    "trace": "Implementa la classe Pila mediante i nodi precedenti, senza java.util.Stack. Attributi privati Nodo cima e int dimensione. push inserisce in cima e rifiuta null; pop rimuove e restituisce l’elemento in cima oppure null se vuota; peek consulta senza rimuovere; contenuto restituisce gli id dalla cima alla base; isEmpty controlla cima; size restituisce la dimensione. Il principio è LIFO: l’ultimo elemento inserito è il primo estratto.",
    "objectives": [
      "Pila mediante nodi, senza collezioni predefinite",
      "push e controllo null",
      "pop con principio LIFO",
      "peek e controllo pila vuota",
      "Aggiornamento di cima e dimensione",
      "contenuto della pila dalla cima alla base"
    ],
    "hints": [
      "Il nuovo nodo deve puntare alla precedente cima prima di aggiornare cima.",
      "Su una pila vuota pop e peek devono restituire null, non lanciare eccezioni.",
      "Dopo ogni pop aggiorna sia cima sia dimensione.",
      "L’ultimo frammento inserito è il primo che deve tornare alla superficie."
    ],
    "starter": "public class Pila {\n    private Nodo cima;\n    private int dimensione;\n\n    public boolean push(Frammento f) { return false; }\n    public Frammento pop() { return null; }\n    public Frammento peek() { return null; }\n    public String contenuto() { return \"\"; }\n    public boolean isEmpty() { return false; }\n    public int size() { return 0; }\n}",
    "tests": [
      "Pila p=new Pila(); ok(p.isEmpty()); eq(p.size(),0); eq(p.pop(),null); eq(p.peek(),null);",
      "Pila p=new Pila(); Frammento f1=new Frammento(\"F1\",\"A\",\"B\"),f2=new Frammento(\"F2\",\"C\",\"D\"); ok(p.push(f1)); ok(p.push(f2)); eq(p.size(),2); eq(p.peek(),f2); eq(p.pop(),f2); eq(p.pop(),f1); ok(p.isEmpty());",
      "Pila p=new Pila(); ok(!p.push(null)); eq(p.size(),0); ok(p.isEmpty());",
      "Pila p=new Pila(); Frammento f=new Frammento(\"F1\",\"A\",\"B\"); p.push(f); eq(p.peek(),f); f.purifica(); ok(p.peek().isPurificato(),\"La pila conserva il riferimento originale\"); eq(p.pop(),f); ok(p.push(new Frammento(\"F3\",\"E\",\"F\")),\"Riutilizzo dopo pila vuota\");",
      "Pila p=new Pila(); Frammento f1=new Frammento(\"F1\",\"A\",\"B\"),f2=new Frammento(\"F2\",\"C\",\"D\"); p.push(f1); p.push(f2); eq(p.contenuto(),\"F2 | F1\"); eq(p.pop(),f2); eq(p.contenuto(),\"F1\");"
    ],
    "track": "all"
  },
  {
    "id": "altare",
    "title": "L'altare dei cristalli",
    "file": "Coda.java",
    "files": [
      "Coda.java"
    ],
    "img": "capitolo-04",
    "story": "I frammenti contaminati devono essere purificati nell’ordine in cui vengono depositati all’altare.",
    "trace": "Implementa la classe Coda mediante nodi, senza java.util.Queue o collezioni equivalenti. Attributi privati Nodo testa, Nodo coda e int dimensione. inserisci aggiunge in coda e rifiuta null; estrai rimuove la testa oppure restituisce null se vuota; primo consulta la testa; purificaPrimo estrae e purifica il primo elemento; contiene cerca un id; contenuto restituisce gli id dalla testa alla coda; isEmpty e size descrivono lo stato. Aggiorna correttamente testa e coda, incluso il caso in cui la coda diventa vuota. Il principio è FIFO.",
    "objectives": [
      "Coda mediante nodi e riferimenti testa/coda",
      "inserisci e gestione coda vuota",
      "estrai con principio FIFO",
      "purificaPrimo nell’ordine di arrivo",
      "contiene, isEmpty e size",
      "contenuto della coda dalla testa alla coda"
    ],
    "hints": [
      "Quando la coda è vuota, testa e coda devono puntare allo stesso nuovo nodo.",
      "Quando inserisci dopo il primo elemento, aggiorna il successivo dell’attuale coda e poi sposta coda.",
      "Dopo l’estrazione dell’ultimo elemento, testa e coda devono diventare null.",
      "purificaPrimo deve usare estrai per preservare l’ordine FIFO."
    ],
    "starter": "public class Coda {\n    private Nodo testa;\n    private Nodo coda;\n    private int dimensione;\n\n    public boolean inserisci(Frammento f) { return false; }\n    public Frammento estrai() { return null; }\n    public Frammento primo() { return null; }\n    public Frammento purificaPrimo() { return null; }\n    public boolean contiene(String id) { return false; }\n    public String contenuto() { return \"\"; }\n    public boolean isEmpty() { return false; }\n    public int size() { return 0; }\n}",
    "tests": [
      "Coda c=new Coda(); ok(c.isEmpty()); eq(c.size(),0); eq(c.estrai(),null); eq(c.primo(),null); eq(c.purificaPrimo(),null);",
      "Coda c=new Coda(); Frammento f1=new Frammento(\"F1\",\"A\",\"B\"),f2=new Frammento(\"F2\",\"C\",\"D\"),f3=new Frammento(\"F3\",\"E\",\"F\"); c.inserisci(f1); c.inserisci(f2); c.inserisci(f3); eq(c.size(),3); eq(c.primo(),f1); eq(c.estrai(),f1); eq(c.estrai(),f2); eq(c.primo(),f3);",
      "Coda c=new Coda(); Frammento f1=new Frammento(\"F1\",\"A\",\"B\"),f2=new Frammento(\"F2\",\"C\",\"D\"); c.inserisci(f1); eq(c.estrai(),f1); ok(c.isEmpty()); c.inserisci(f2); eq(c.primo(),f2); eq(c.estrai(),f2); ok(c.isEmpty());",
      "Coda c=new Coda(); Frammento f1=new Frammento(\"F1\",\"A\",\"B\"),f2=new Frammento(\"F2\",\"C\",\"D\"); c.inserisci(f1); c.inserisci(f2); eq(c.purificaPrimo(),f1); ok(f1.isPurificato()); ok(!f2.isPurificato()); eq(c.primo(),f2); eq(c.purificaPrimo(),f2); ok(f2.isPurificato());",
      "Coda c=new Coda(); c.inserisci(new Frammento(\"F1\",\"A\",\"B\")); c.inserisci(new Frammento(\"F2\",\"C\",\"D\")); ok(c.contiene(\"F1\")); ok(!c.contiene(\"X\")); c.estrai(); ok(!c.contiene(\"F1\")); ok(!c.inserisci(null));",
      "Coda c=new Coda(); c.inserisci(new Frammento(\"F1\",\"A\",\"B\")); c.inserisci(new Frammento(\"F2\",\"C\",\"D\")); eq(c.contenuto(),\"F1 | F2\"); c.estrai(); eq(c.contenuto(),\"F2\");"
    ],
    "track": "all"
  },
  {
    "id": "sentieri",
    "title": "I sentieri spezzati",
    "file": "ListaConcatenata.java",
    "files": [
      "ListaConcatenata.java"
    ],
    "img": "capitolo-05",
    "story": "Alcuni collegamenti sono stati distrutti. La lista concatenata permette di ricostruire la sequenza delle stanze e modificare realmente i percorsi disponibili.",
    "trace": "Implementa ListaConcatenata mediante Nodo, senza LinkedList. Attributi privati Nodo testa e int dimensione. inserisciInTesta e inserisciInCoda accettano solo frammenti non null; eliminaInTesta restituisce null se vuota; cerca e contiene cercano per id; percorso restituisce gli id nell’ordine della lista separati da \" -> \"; size e isEmpty descrivono lo stato. Modificando i riferimenti tra i nodi modifichi realmente i percorsi del gioco.",
    "objectives": [
      "Lista concatenata mediante nodi",
      "Inserimento in lista vuota, in testa e in coda",
      "Eliminazione in testa e aggiornamento dei riferimenti",
      "Ricerca e attraversamento",
      "Ricostruzione del percorso"
    ],
    "hints": [
      "In una lista vuota sia inserisciInTesta sia inserisciInCoda devono impostare testa.",
      "Per inserire in coda devi raggiungere l’ultimo nodo e aggiornarne successivo.",
      "Eliminare la testa significa spostare testa al successivo e decrementare dimensione.",
      "percorso attraversa i nodi nell’ordine dei riferimenti, non ordina gli id."
    ],
    "starter": "public class ListaConcatenata {\n    private Nodo testa;\n    private int dimensione;\n\n    public boolean inserisciInTesta(Frammento f) { return false; }\n    public boolean inserisciInCoda(Frammento f) { return false; }\n    public Frammento eliminaInTesta() { return null; }\n    public Frammento cerca(String id) { return null; }\n    public boolean contiene(String id) { return false; }\n    public String percorso() { return \"\"; }\n    public int size() { return 0; }\n    public boolean isEmpty() { return false; }\n}",
    "tests": [
      "ListaConcatenata l=new ListaConcatenata(); ok(l.isEmpty()); eq(l.size(),0); eq(l.eliminaInTesta(),null); eq(l.percorso(),\"\");",
      "ListaConcatenata l=new ListaConcatenata(); Frammento f1=new Frammento(\"F1\",\"A\",\"B\"); ok(l.inserisciInCoda(f1)); eq(l.size(),1); eq(l.cerca(\"F1\"),f1); eq(l.percorso(),\"F1\");",
      "ListaConcatenata l=new ListaConcatenata(); l.inserisciInCoda(new Frammento(\"F1\",\"A\",\"B\")); l.inserisciInTesta(new Frammento(\"F2\",\"C\",\"D\")); l.inserisciInTesta(new Frammento(\"F3\",\"E\",\"F\")); eq(l.percorso(),\"F3 -> F2 -> F1\"); eq(l.size(),3);",
      "ListaConcatenata l=new ListaConcatenata(); l.inserisciInCoda(new Frammento(\"F1\",\"A\",\"B\")); l.inserisciInTesta(new Frammento(\"F2\",\"C\",\"D\")); l.inserisciInTesta(new Frammento(\"F3\",\"E\",\"F\")); eq(l.eliminaInTesta().getId(),\"F3\"); eq(l.percorso(),\"F2 -> F1\"); ok(!l.contiene(\"F3\"));",
      "ListaConcatenata l=new ListaConcatenata(); l.inserisciInCoda(new Frammento(\"F1\",\"A\",\"B\")); l.inserisciInTesta(new Frammento(\"F2\",\"C\",\"D\")); eq(l.cerca(\"F2\").getId(),\"F2\"); eq(l.cerca(\"X\"),null); l.inserisciInCoda(new Frammento(\"F4\",\"G\",\"H\")); eq(l.percorso(),\"F2 -> F1 -> F4\");"
    ],
    "track": "all"
  },
  {
    "id": "cuore",
    "title": "Il Cuore della Memoria",
    "file": "Main.java",
    "files": [
      "Main.java"
    ],
    "img": "capitolo-06",
    "story": "Kai e Nix raggiungono il tempio centrale. Tutte le strutture sviluppate devono collaborare per ricostruire il cristallo, riaprire il portale e tornare all’uscita.",
    "trace": "Conserva le classi precedenti. Implementa Main con creaLabirinto(), ricostruisciSentiero(Frammento[], boolean), main() e gioca(Frammento[] stanze, Scanner input). Il gioco deve offrire esplorazione, ritorno sui propri passi con la Pila, inventario ArrayList, deposito e purificazione FIFO con la Coda, ricostruzione dei sentieri con la ListaConcatenata, attivazione del Cuore solo con tutti i frammenti purificati e ritorno fisico al portale. Usa GhiaccioIO per comunicare gli stati effettivi al frontend. Gestisci input non validi senza bloqueare il ciclo e termina con VITTORIA, ABBANDONO o IN_CORSO.",
    "objectives": [
      "Creazione delle otto stanze e avvio del programma",
      "Esplorazione e ritorno con la Pila",
      "Inventario, Coda e purificazione FIFO",
      "ricostruisciSentiero con la ListaConcatenata",
      "Cuore, portale e ritorno fisico all’uscita",
      "Input non validi e terminazione dei cicli"
    ],
    "hints": [
      "Non riaprire il portale prima che tutti i frammenti siano purificati.",
      "La riattivazione del portale non equivale al ritorno fisico all’uscita.",
      "Conserva i collegamenti necessari al ritorno finché la Pila li utilizza.",
      "Se l’input termina, esci dal ciclo con IN_CORSO invece di attendere indefinitamente."
    ],
    "starter": "import java.util.Scanner;\n\npublic class Main {\n    public static Frammento[] creaLabirinto() {\n        return new Frammento[0];\n    }\n\n    public static ListaConcatenata ricostruisciSentiero(Frammento[] stanze, boolean viaEst) {\n        return null;\n    }\n\n    public static void main(String[] args) {\n        gioca(creaLabirinto(), new Scanner(System.in));\n    }\n\n    public static void gioca(Frammento[] stanze, Scanner input) {\n    }\n}",
    "tests": [
      "Frammento[] stanze=Main.creaLabirinto(); eq(stanze.length,8); eq(stanze[0].getId(),\"Portale\"); eq(stanze[7].getId(),\"Tempio\");",
      "Frammento[] stanze=Main.creaLabirinto(); ListaConcatenata l=Main.ricostruisciSentiero(stanze,true); eq(l.percorso(),\"Ingresso -> Galleria Est -> Ponte Spezzato -> Tempio\");",
      "Frammento[] stanze=Main.creaLabirinto(); ListaConcatenata l=Main.ricostruisciSentiero(stanze,false); eq(l.percorso(),\"Ingresso -> Galleria Ovest -> Altare -> Tempio\");"
    ],
    "track": "all"
  }
];
