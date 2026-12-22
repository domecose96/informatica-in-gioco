window.MISSIONS = [
  {
    "id": "segnale",
    "title": "Segnale perduto",
    "file": "Segnale.java",
    "files": [
      "Segnale.java"
    ],
    "img": "segnale",
    "story": "Mira raggiunge la console delle comunicazioni. PIP intercetta messaggi provenienti dai diversi moduli, ma la tempesta ha alterato alcune trasmissioni. La console si blocca quando incontra un valore non valido. Per comunicare con AURA occorre distinguere i segnali autentici da quelli corrotti. PIP: «Non possiamo spegnere tutto per un messaggio sbagliato. Dobbiamo riconoscere l'errore e continuare.»",
    "trace": "Realizza la classe `Segnale` con gli attributi privati `idModulo` (int) e `potenza` (int). Il costruttore deve accettare soltanto identificativi maggiori di zero e potenze comprese tra 0 e 100, estremi inclusi. In caso contrario deve lanciare `IllegalArgumentException`.\n\nImplementa i getter e il metodo statico `daTesto(String riga)`, che converte una trasmissione nel formato `id;potenza` in un oggetto `Segnale`. La riga deve contenere esattamente due campi. Gli spazi esterni ai campi possono essere ignorati.\n\nSe la riga è nulla, vuota, ha un formato non valido o contiene valori non ammessi, il metodo deve lanciare `IllegalArgumentException`. Se la conversione numerica fallisce, intercetta `NumberFormatException` con `try/catch` e lancia al suo posto una `IllegalArgumentException` con un messaggio comprensibile. Non stampare nel metodo di parsing.\n\nPremi **Esegui** per avviare il programma di prova fornito dal sistema: invia più righe al tuo metodo e intercetta le eccezioni, così continua a elaborare le trasmissioni successive.",
    "objectives": [
      "Attributi privati, costruttore e getter",
      "Parsing e limiti validi",
      "Rifiuto delle trasmissioni corrotte",
      "Validazione del costruttore"
    ],
    "hints": [
      "Usa split con limite negativo per conservare i campi vuoti.",
      "Il costruttore concentra i controlli sui valori.",
      "Intercetta NumberFormatException e restituisci un IllegalArgumentException comprensibile."
    ],
    "starters": {
      "Segnale.java": "import java.util.*;\nimport java.io.*;\n\npublic class Segnale {\n    // Completa gli attributi e i metodi.\n    public Segnale(int idModulo, int potenza) {  }\n    public int getIdModulo() { return 0; }\n    public int getPotenza() { return 0; }\n    public static Segnale daTesto(String riga) { return null; }\n}\n"
    },
    "tests": [
      "fields(\"Segnale\",new String[]{\"idModulo\",\"potenza\"},new Class[]{int.class,int.class}); Segnale s=new Segnale(20,80); eq(s.getIdModulo(),20); eq(s.getPotenza(),80);",
      "eq(Segnale.daTesto(\" 30 ; 0 \").getPotenza(),0); eq(Segnale.daTesto(\"40;100\").getPotenza(),100);",
      "for(String r:new String[]{null,\"\",\"X;75\",\"30;120\",\"20;60;90\",\"0;20\",\"20;\"}){try{Segnale.daTesto(r);}catch(NumberFormatException e){throw new AssertionError(\"Intercetta NumberFormatException con try/catch. Riga: \"+r);}catch(IllegalArgumentException e){ok(!\"X;75\".equals(r)||(e.getMessage()!=null&&!e.getMessage().trim().isEmpty()),\"Aggiungi un messaggio comprensibile all'eccezione\");continue;}throw new AssertionError(\"Riga accettata: \"+r);}",
      "int[][] errati={{0,50},{-3,50},{1,-1},{1,101}};for(int[] v:errati){boolean rifiutato=false;try{new Segnale(v[0],v[1]);}catch(IllegalArgumentException expected){rifiutato=true;}ok(rifiutato,\"Il costruttore accetta id \"+v[0]+\" e potenza \"+v[1]);}"
    ],
    "track": "all",
    "signatures": [
      "public Segnale(int idModulo, int potenza)",
      "public int getIdModulo()",
      "public int getPotenza()",
      "public static Segnale daTesto(String riga)"
    ],
    "bridge": "Il terminale mostra le trasmissioni elaborate in sequenza. I segnali validi illuminano il relativo indicatore; quelli corrotti vengono evidenziati e scartati. La visualizzazione dipende dai risultati effettivi del codice Java."
  },
  {
    "id": "registri",
    "title": "I registri di bordo",
    "file": "Modulo.java",
    "files": [
      "Modulo.java",
      "Archivio.java"
    ],
    "img": "registri",
    "story": "I segnali consentono di localizzare il settore degli archivi. Mira trova un terminale di servizio che contiene l'ultimo registro dei moduli. Alcune righe sono state danneggiate, ma le informazioni valide potrebbero essere sufficienti per ricostruire la stazione. AURA: «Registro di bordo localizzato. Integrità… parziale.»",
    "trace": "Crea la classe `Modulo`, che rappresenta un settore della stazione attraverso gli attributi privati `id` (int), `nome` (String) e `stato` (String). Gli stati ammessi nel file di ingresso sono `ONLINE` e `OFFLINE`. Il costruttore deve rifiutare identificativi non positivi, nomi nulli o vuoti e stati non ammessi. Fornisci i getter e il metodo `attiva()`, che imposta lo stato a `ONLINE`.\n\nCrea la classe `Archivio`. Il metodo `carica(String percorso)` deve aprire un file di testo e leggere ciascuna riga nel formato `id;nome;stato`. Utilizza un `BufferedReader` e la gestione automatica della chiusura del file.\n\nConserva i moduli validi in un `ArrayList<Modulo>`. Ignora le righe vuote, scarta quelle non valide e i duplicati di identificativo (conservando il primo modulo valido). Memorizza il numero di righe scartate, escluse le righe vuote. A ogni nuova chiamata di `carica`, il conteggio riparte da zero. Gli errori di apertura o lettura del file non devono essere confusi con gli errori di formato: propaga `IOException` al chiamante.",
    "objectives": [
      "Modulo, getter e attivazione",
      "Lettura del registro, ordine e scarti",
      "Azzeramento del conteggio a ogni lettura",
      "Propagazione degli errori di I/O"
    ],
    "hints": [
      "Con try-with-resources il lettore si chiude anche in caso di eccezione.",
      "Leggi ogni riga separatamente. Le righe vuote non contano come scarti.",
      "Controlla i duplicati tra i moduli già accettati. Lascia propagare IOException."
    ],
    "starters": {
      "Modulo.java": "import java.util.*;\nimport java.io.*;\n\npublic class Modulo {\n    // Completa gli attributi e i metodi.\n    public Modulo(int id, String nome, String stato) {  }\n    public int getId() { return 0; }\n    public String getNome() { return null; }\n    public String getStato() { return null; }\n    public void attiva() {  }\n}\n",
      "Archivio.java": "import java.util.*;\nimport java.io.*;\n\npublic class Archivio {\n    // Completa gli attributi e i metodi.\n    public ArrayList<Modulo> carica(String percorso) throws IOException { return null; }\n    public int getScartati() { return 0; }\n}\n"
    },
    "tests": [
      "fields(\"Modulo\",new String[]{\"id\",\"nome\",\"stato\"},new Class[]{int.class,String.class,String.class}); Modulo m=new Modulo(40,\"Nucleo\",\"OFFLINE\"); eq(m.getId(),40); eq(m.getNome(),\"Nucleo\"); m.attiva();eq(m.getStato(),\"ONLINE\"); Object[][] errati={{0,\"A\",\"ONLINE\"},{1,null,\"ONLINE\"},{1,\"\",\"ONLINE\"},{1,\"A\",\"GUASTO\"},{1,\"A\",null}};for(Object[] v:errati){boolean rifiutato=false;try{new Modulo((Integer)v[0],(String)v[1],(String)v[2]);}catch(IllegalArgumentException expected){rifiutato=true;}ok(rifiutato,\"Il costruttore accetta dati non validi: \"+v[0]+\", \"+v[1]+\", \"+v[2]);}",
      "OrionIO.prepara(); Archivio a=new Archivio(); ArrayList<Modulo> l=a.carica(\"registri.txt\");eq(l.size(),7);eq(a.getScartati(),3);eq(l.get(0).getId(),40);eq(l.get(6).getId(),70);",
      "OrionIO.prepara(); Archivio a=new Archivio();a.carica(\"registri.txt\");a.carica(\"registri.txt\");eq(a.getScartati(),3);",
      "try{new Archivio().carica(\"inesistente-orion.txt\");throw new AssertionError();}catch(java.io.IOException expected){}"
    ],
    "track": "all",
    "signatures": [
      "public Modulo(int id, String nome, String stato)",
      "public int getId()",
      "public String getNome()",
      "public String getStato()",
      "public void attiva()",
      "public ArrayList<Modulo> carica(String percorso) throws IOException",
      "public int getScartati()"
    ],
    "bridge": "Gli armadi dell'archivio si illuminano uno alla volta mentre vengono recuperati i record. Un pannello indica record validi e righe scartate."
  },
  {
    "id": "backup",
    "title": "Memoria danneggiata",
    "file": "Backup.java",
    "files": [
      "Backup.java"
    ],
    "img": "memoria_perduta",
    "story": "L'archivio originale è instabile. PIP rileva un rischio di perdita definitiva dei dati durante il riavvio. Mira deve creare una copia di sicurezza verificabile prima di intervenire sul nucleo. PIP: «Abbiamo recuperato la memoria. Adesso dobbiamo assicurarci che non vada perduta una seconda volta.»",
    "trace": "Realizza la classe `Backup` con il metodo `salva(String percorso, ArrayList<Modulo> moduli)`. Il metodo deve scrivere tutti i moduli nel file di destinazione nel formato `id;nome;stato`, un modulo per riga, mantenendo l'ordine della lista.\n\nUtilizza `BufferedWriter` e `FileWriter` con chiusura automatica. Se il file esiste, sostituisci il suo contenuto: ogni backup rappresenta una fotografia completa dello stato corrente, non un'aggiunta al backup precedente. Non alterare il file originale `registri.txt`.\n\nGli errori di scrittura devono essere propagati tramite `IOException`. La lista fornita al metodo deve essere non nulla e contenere soltanto oggetti validi; tale precondizione è garantita da `Archivio` nella missione.\n\nImplementa inoltre `verifica(String percorso, ArrayList<Modulo> originali)`, che ricarica il backup tramite `Archivio` e controlla che non vi siano scarti e che numero, ordine e valori dei moduli coincidano con quelli originali. Restituisci `true` soltanto se tutti i controlli riescono. Confronta gli attributi, non l'identità degli oggetti.",
    "objectives": [
      "Scrittura e verifica del backup",
      "Sovrascrittura senza duplicati",
      "Confronto dei valori salvati",
      "Confronto dell’ordine dei record"
    ],
    "hints": [
      "FileWriter senza append sostituisce il contenuto precedente.",
      "Scrivi una riga per modulo usando i getter.",
      "Ricarica il file e compara ogni attributo in ordine."
    ],
    "starters": {
      "Backup.java": "import java.util.*;\nimport java.io.*;\n\npublic class Backup {\n    // Completa gli attributi e i metodi.\n    public void salva(String percorso, ArrayList<Modulo> moduli) throws IOException {  }\n    public boolean verifica(String percorso, ArrayList<Modulo> originali) throws IOException { return false; }\n}\n"
    },
    "tests": [
      "OrionIO.prepara();ArrayList<Modulo> l=new Archivio().carica(\"registri.txt\");Backup b=new Backup();b.salva(\"backup.txt\",l);ok(b.verifica(\"backup.txt\",l));",
      "OrionIO.prepara();ArrayList<Modulo> l=new Archivio().carica(\"registri.txt\");Backup b=new Backup();b.salva(\"backup.txt\",l);b.salva(\"backup.txt\",l);eq(new Archivio().carica(\"backup.txt\").size(),7);ok(OrionIO.leggi(\"registri.txt\").contains(\"X;Modulo sconosciuto\"),\"Il file originale registri.txt non va modificato\");",
      "OrionIO.prepara();ArrayList<Modulo> l=new Archivio().carica(\"registri.txt\");Backup b=new Backup();b.salva(\"backup.txt\",l);l.get(1).attiva();ok(!b.verifica(\"backup.txt\",l));",
      "OrionIO.prepara();ArrayList<Modulo> l=new Archivio().carica(\"registri.txt\");Backup b=new Backup();b.salva(\"backup.txt\",l);Collections.reverse(l);ok(!b.verifica(\"backup.txt\",l));"
    ],
    "track": "all",
    "signatures": [
      "public void salva(String percorso, ArrayList<Modulo> moduli) throws IOException",
      "public boolean verifica(String percorso, ArrayList<Modulo> originali) throws IOException"
    ],
    "bridge": "Un modulo di memoria secondario si riempie progressivamente e diventa operativo soltanto quando il backup risulta verificato."
  },
  {
    "id": "energia",
    "title": "Il nucleo digitale",
    "file": "NodoModulo.java",
    "files": [
      "NodoModulo.java",
      "AlberoEnergia.java"
    ],
    "img": "nucleo",
    "story": "Il backup è al sicuro. Mira raggiunge l'osservatorio centrale, dove AURA proietta una struttura energetica ramificata. Ogni modulo dipende da quello che lo precede: non si possono alimentare i settori senza ripristinare la loro gerarchia. AURA: «Topologia energetica incompleta. Ricostruire… collegamenti.»",
    "trace": "Crea `NodoModulo`, una classe con tre attributi privati: `modulo` (`Modulo`) e i riferimenti ai nodi figli `sinistro` e `destro` (`NodoModulo`). Il costruttore riceve il modulo e inizializza i figli a `null`. Implementa getter e setter dei figli.\n\nCrea `AlberoEnergia`, con l'attributo privato `radice` di tipo `NodoModulo`. Il metodo `costruisci(ArrayList<Modulo> moduli)` deve ricostruire la seguente gerarchia utilizzando gli oggetti già caricati, senza crearne copie. Gli identificativi rappresentano una topologia predefinita, non una regola di ordinamento. La ricerca di un modulo nella lista può essere svolta con un semplice ciclo.\n\n```text\n40 Nucleo centrale\n├─ sinistro: 60 Energia\n│  ├─ sinistro: 50 Laboratorio\n│  └─ destro: 10 Attracco\n└─ destro: 20 Comunicazioni\n   ├─ sinistro: 70 Trasmissione\n   └─ destro: 30 Archivio\n```\n\nSe uno dei sette moduli richiesti manca, lancia `IllegalArgumentException` e non sostituire un eventuale albero già costruito correttamente. Per questo capitolo non è ancora obbligatorio implementare visite ricorsive.",
    "objectives": [
      "Nodo e riferimenti ai figli",
      "Radice e dipendenze principali",
      "Topologia e oggetti condivisi",
      "Gestione atomica di moduli mancanti"
    ],
    "hints": [
      "Ricerca prima tutti i sette moduli, poi costruisci i nodi.",
      "I riferimenti sinistro e destro rappresentano dipendenze fisiche, non confronti di chiavi.",
      "Assegna la nuova radice solo quando la costruzione è completa."
    ],
    "starters": {
      "NodoModulo.java": "import java.util.*;\nimport java.io.*;\n\npublic class NodoModulo {\n    // Completa gli attributi e i metodi.\n    public NodoModulo(Modulo modulo) {  }\n    public Modulo getModulo() { return null; }\n    public NodoModulo getSinistro() { return null; }\n    public NodoModulo getDestro() { return null; }\n    public void setSinistro(NodoModulo nodo) {  }\n    public void setDestro(NodoModulo nodo) {  }\n}\n",
      "AlberoEnergia.java": "import java.util.*;\nimport java.io.*;\n\npublic class AlberoEnergia {\n    // Completa gli attributi e i metodi.\n    public void costruisci(ArrayList<Modulo> moduli) {  }\n    public NodoModulo getRadice() { return null; }\n}\n"
    },
    "tests": [
      "fields(\"NodoModulo\",new String[]{\"modulo\",\"sinistro\",\"destro\"},new Class[]{Modulo.class,NodoModulo.class,NodoModulo.class}); Modulo m=new Modulo(1,\"A\",\"ONLINE\");NodoModulo n=new NodoModulo(m);ok(n.getModulo()==m);eq(n.getSinistro(),null);eq(n.getDestro(),null);",
      "fields(\"AlberoEnergia\",new String[]{\"radice\"},new Class[]{NodoModulo.class}); OrionIO.prepara();ArrayList<Modulo> l=new Archivio().carica(\"registri.txt\");AlberoEnergia a=new AlberoEnergia();a.costruisci(l);NodoModulo r=a.getRadice();eq(r.getModulo().getId(),40);eq(r.getSinistro().getModulo().getId(),60);eq(r.getDestro().getModulo().getId(),20);",
      "OrionIO.prepara();ArrayList<Modulo> l=new Archivio().carica(\"registri.txt\");AlberoEnergia a=new AlberoEnergia();a.costruisci(l);NodoModulo r=a.getRadice();eq(r.getSinistro().getSinistro().getModulo().getId(),50);eq(r.getSinistro().getDestro().getModulo().getId(),10);eq(r.getDestro().getSinistro().getModulo().getId(),70);eq(r.getDestro().getDestro().getModulo().getId(),30);ok(r.getModulo()==l.get(0));",
      "OrionIO.prepara();ArrayList<Modulo> l=new Archivio().carica(\"registri.txt\");AlberoEnergia a=new AlberoEnergia();a.costruisci(l);NodoModulo r=a.getRadice();l.remove(0);try{a.costruisci(l);throw new AssertionError();}catch(IllegalArgumentException expected){}ok(a.getRadice()==r);"
    ],
    "track": "all",
    "signatures": [
      "public NodoModulo(Modulo modulo)",
      "public Modulo getModulo()",
      "public NodoModulo getSinistro()",
      "public NodoModulo getDestro()",
      "public void setSinistro(NodoModulo nodo)",
      "public void setDestro(NodoModulo nodo)",
      "public void costruisci(ArrayList<Modulo> moduli)",
      "public NodoModulo getRadice()"
    ],
    "bridge": "L'albero energetico appare come una struttura olografica. I collegamenti sono ricostruiti a partire dai riferimenti reali del programma. Le foglie non sono evidenziate come guasti soltanto perché hanno figli nulli."
  },
  {
    "id": "indice",
    "title": "Coordinate perdute",
    "file": "IndiceModuli.java",
    "files": [
      "IndiceModuli.java"
    ],
    "img": "coordinate",
    "story": "La rete energetica è ricostruita, ma AURA non riesce ancora a individuare rapidamente i singoli moduli attraverso il loro codice. Mira deve creare un indice indipendente dalla posizione fisica dei settori. PIP: «Conosciamo il percorso dell'energia. Ci serve anche un modo per trovare ogni modulo senza esplorare tutta Orion.»",
    "trace": "Crea `IndiceModuli`, un albero binario di ricerca ordinato secondo l'identificativo numerico di ciascun `Modulo`. La radice è l'attributo privato `radice` di tipo `NodoModulo`. Riutilizza la classe `NodoModulo`, creando nuovi nodi per l'indice, ma mantenendo riferimenti agli stessi oggetti `Modulo` presenti nell'archivio.\n\nIl metodo `inserisci(Modulo modulo)` deve collocare le chiavi minori nel sottoalbero sinistro e quelle maggiori nel sottoalbero destro. Rifiuta `null` e i duplicati, restituendo `false` senza alterare l'albero. Restituisci `true` per un inserimento riuscito.\n\nIl metodo `cerca(int id)` restituisce il modulo associato alla chiave oppure `null`. Non deve usare una lista esterna né visitare entrambi i sottoalberi a ogni confronto. Implementa `size()` per restituire il numero di nodi inseriti e `getRadice()` per consentire la visualizzazione.\n\nPer ora inserimento e ricerca possono essere iterativi. La ricorsione sarà affrontata esplicitamente nel capitolo seguente.",
    "objectives": [
      "Albero vuoto e rifiuto di null",
      "Inserimento, ricerca e duplicati",
      "Topologia BST e ricerca assente",
      "Condivisione oggetti Modulo"
    ],
    "hints": [
      "Confronta l’identificativo con il nodo corrente.",
      "Per ogni confronto scegli un solo ramo.",
      "Alla prima chiave uguale rifiuta il duplicato senza incrementare size."
    ],
    "starters": {
      "IndiceModuli.java": "import java.util.*;\nimport java.io.*;\n\npublic class IndiceModuli {\n    // Completa gli attributi e i metodi.\n    public boolean inserisci(Modulo modulo) { return false; }\n    public Modulo cerca(int id) { return null; }\n    public int size() { return 0; }\n    public NodoModulo getRadice() { return null; }\n}\n"
    },
    "tests": [
      "fields(\"IndiceModuli\",new String[]{\"radice\"},new Class[]{NodoModulo.class}); IndiceModuli i=new IndiceModuli();eq(i.size(),0);eq(i.cerca(1),null);ok(!i.inserisci(null));",
      "Modulo a=new Modulo(40,\"A\",\"ONLINE\"),b=new Modulo(20,\"B\",\"OFFLINE\"),c=new Modulo(60,\"C\",\"OFFLINE\");IndiceModuli i=new IndiceModuli();ok(i.inserisci(a));ok(i.inserisci(b));ok(i.inserisci(c));ok(i.cerca(20)==b);eq(i.size(),3);ok(!i.inserisci(a));eq(i.size(),3);",
      "OrionIO.prepara();ArrayList<Modulo> l=new Archivio().carica(\"registri.txt\");IndiceModuli i=new IndiceModuli();for(Modulo m:l)ok(i.inserisci(m));eq(i.getRadice().getSinistro().getModulo().getId(),20);eq(i.getRadice().getDestro().getModulo().getId(),60);eq(i.cerca(99),null);i.getRadice().setSinistro(new NodoModulo(new Modulo(90,\"Fuori posto\",\"OFFLINE\")));eq(i.cerca(20),null);ok(i.cerca(90)==null,\"cerca deve scendere in un solo ramo a ogni confronto, seguendo i nodi\");eq(i.cerca(70).getId(),70);",
      "Modulo m=new Modulo(5,\"A\",\"OFFLINE\");IndiceModuli i=new IndiceModuli();i.inserisci(m);m.attiva();eq(i.cerca(5).getStato(),\"ONLINE\");"
    ],
    "track": "all",
    "signatures": [
      "public boolean inserisci(Modulo modulo)",
      "public Modulo cerca(int id)",
      "public int size()",
      "public NodoModulo getRadice()"
    ],
    "bridge": "Il terminale permette di cercare un codice. L'indice mostra l'albero effettivamente costruito e il modulo trovato. Un'eventuale animazione del percorso di ricerca richiede eventi Java sui nodi visitati: non simulare visite che il programma non ha comunicato."
  },
  {
    "id": "diagnostica",
    "title": "Risveglio del sistema",
    "file": "Diagnostica.java",
    "files": [
      "Diagnostica.java"
    ],
    "img": "risveglio",
    "story": "AURA torna a comunicare. Per verificare la stazione, Mira deve attraversare la sua memoria in ordini diversi: prima i moduli da alimentare, poi l'indice ordinato e infine i settori da controllare dal livello più profondo fino al nucleo. AURA: «Memoria accessibile. Avviare… diagnostica completa.»",
    "trace": "Crea la classe `Diagnostica` con metodi ricorsivi che ricevono la radice di un albero di `NodoModulo`. Le tre visite devono restituire un `ArrayList<Integer>` con gli identificativi nell'ordine richiesto:\n\n- **Preordine:** radice, sinistra, destra.\n- **Inordine:** sinistra, radice, destra.\n- **Postordine:** sinistra, destra, radice.\n\nPer ciascuna visita gestisci il caso base del nodo `null`, restituendo una lista vuota oppure terminando il metodo ricorsivo di supporto. Non modificare la struttura dell'albero e non ordinare artificialmente il risultato.\n\nImplementa inoltre `altezza(NodoModulo radice)` (numero di livelli: albero vuoto = 0, foglia = 1) e `contaFoglie(NodoModulo radice)` (una foglia ha entrambi i figli nulli). Puoi utilizzare metodi privati di supporto.",
    "objectives": [
      "Caso base con albero vuoto",
      "Tre visite dell’albero energetico",
      "Altezza e foglie",
      "Albero sbilanciato"
    ],
    "hints": [
      "Il nodo null costituisce il caso base.",
      "La posizione di aggiunta alla lista distingue le tre visite.",
      "L’altezza è uno più il massimo dei due sottoalberi. Una foglia ha entrambi i figli null."
    ],
    "starters": {
      "Diagnostica.java": "import java.util.*;\nimport java.io.*;\n\npublic class Diagnostica {\n    // Completa gli attributi e i metodi.\n    public ArrayList<Integer> preordine(NodoModulo radice) { return null; }\n    public ArrayList<Integer> inordine(NodoModulo radice) { return null; }\n    public ArrayList<Integer> postordine(NodoModulo radice) { return null; }\n    public int altezza(NodoModulo radice) { return 0; }\n    public int contaFoglie(NodoModulo radice) { return 0; }\n}\n"
    },
    "tests": [
      "Diagnostica d=new Diagnostica();eq(d.preordine(null).size(),0);eq(d.inordine(null).size(),0);eq(d.postordine(null).size(),0);eq(d.altezza(null),0);eq(d.contaFoglie(null),0);",
      "OrionIO.prepara();AlberoEnergia a=new AlberoEnergia();a.costruisci(new Archivio().carica(\"registri.txt\"));Diagnostica d=new Diagnostica();eq(d.preordine(a.getRadice()),Arrays.asList(40,60,50,10,20,70,30));eq(d.inordine(a.getRadice()),Arrays.asList(50,60,10,40,70,20,30));eq(d.postordine(a.getRadice()),Arrays.asList(50,10,60,70,30,20,40));IndiceModuli i=new IndiceModuli();for(Modulo m:new Archivio().carica(\"registri.txt\"))i.inserisci(m);eq(d.inordine(i.getRadice()),Arrays.asList(10,20,30,40,50,60,70));",
      "OrionIO.prepara();AlberoEnergia a=new AlberoEnergia();a.costruisci(new Archivio().carica(\"registri.txt\"));Diagnostica d=new Diagnostica();eq(d.altezza(a.getRadice()),3);eq(d.contaFoglie(a.getRadice()),4);",
      "NodoModulo r=new NodoModulo(new Modulo(1,\"A\",\"ONLINE\"));r.setDestro(new NodoModulo(new Modulo(2,\"B\",\"ONLINE\")));Diagnostica d=new Diagnostica();eq(d.altezza(r),2);eq(d.contaFoglie(r),1);"
    ],
    "track": "all",
    "signatures": [
      "public ArrayList<Integer> preordine(NodoModulo radice)",
      "public ArrayList<Integer> inordine(NodoModulo radice)",
      "public ArrayList<Integer> postordine(NodoModulo radice)",
      "public int altezza(NodoModulo radice)",
      "public int contaFoglie(NodoModulo radice)"
    ],
    "bridge": "Tre modalità consentono di osservare gli identificativi prodotti dal programma in sequenza. Il pannello mostra l'ordine di visita, l'altezza e il numero di foglie. Una visualizzazione dello stack delle chiamate è un'estensione facoltativa, subordinata a una strumentazione Java esplicita."
  },
  {
    "id": "orion",
    "title": "Protocollo Orion",
    "file": "Main.java",
    "files": [
      "Main.java"
    ],
    "img": "protocollo",
    "story": "La stazione è pronta a riavviarsi. Rimane una scelta: riattivare i moduli rispettando la gerarchia energetica e inviare la conferma alla Terra. AURA affida a Mira l'accesso al protocollo conclusivo. AURA: «Cadetta Mira, autorizzazione concessa. Orion attende il tuo comando.»",
    "trace": "Crea `Main.java` e integra le classi sviluppate nei capitoli precedenti. Il programma deve caricare i registri, gestire le eccezioni, creare e verificare il backup, costruire la gerarchia energetica e l'indice dei moduli. L'indice e la gerarchia devono condividere gli oggetti `Modulo`, in modo che l'attivazione sia osservabile da entrambe le strutture.\n\nAl termine dell'inizializzazione visualizza un menu ripetuto fino all'uscita, alla vittoria o alla sconfitta:\n\n```text\n========= PROTOCOLLO ORION =========\n1. Stato dei moduli\n2. Cerca un modulo per codice\n3. Attiva un modulo\n4. Diagnostica della stazione\n5. Salva il registro di missione\n6. Invia la trasmissione finale\n0. Esci\n===================================\n```\n\nComandi\n\n**1 — Stato dei moduli:** mostra tutti i moduli con codice, nome e stato, seguendo l'inordine dell'indice.\n\n**2 — Cerca un modulo:** acquisisci un identificativo e utilizza il BST per mostrare i dati del modulo, oppure un messaggio se non esiste.\n\n**3 — Attiva un modulo:** acquisisci un identificativo. Il nucleo centrale è già operativo. Per ogni altro modulo verifica che il suo genitore nella gerarchia energetica sia `ONLINE`. Se la condizione è soddisfatta, attiva il modulo; altrimenti mostra un messaggio che indica quale settore deve essere attivato prima. Non consentire attivazioni di identificativi inesistenti. Un modulo già attivo non cambia stato. Il controllo del genitore può usare un metodo di supporto che attraversa l'albero energetico.\n\n**4 — Diagnostica:** mostra preordine, inordine e postordine della gerarchia energetica, altezza e numero di foglie; mostra anche l'inordine dell'indice per confrontare le due strutture.\n\n**5 — Salva il registro:** usa `Backup.salva` per scrivere lo stato corrente in `registro_missione.txt` e `Backup.verifica` per controllarlo. Se il file non è scrivibile, segnala l'errore senza far terminare il menu.\n\n**6 — Invia la trasmissione:** consenti la trasmissione soltanto quando tutti e sette i moduli sono `ONLINE` e il registro aggiornato è stato salvato e verificato. Ogni nuova attivazione effettiva invalida la precedente conferma di salvataggio. Se le condizioni sono soddisfatte, scrivi `trasmissione.txt` con il messaggio `ORION ONLINE`, chiudi correttamente il file ed emetti l'esito di vittoria. Se la scrittura fallisce, non dichiarare la vittoria.\n\n**0 — Esci:** termina senza dichiarare la missione completata.\n\n**Cariche di emergenza:** la stazione parte con `3` cariche. Il programma ne perde una in due casi: quando si prova ad attivare un modulo il cui genitore è `OFFLINE`, oppure quando si chiede la trasmissione prima di aver attivato tutti i moduli e salvato il registro aggiornato. Comandi non validi, codici inesistenti e moduli già attivi non consumano cariche. A ogni perdita mostra quante cariche restano. Quando arrivano a `0`, comunica la sconfitta e termina il programma senza accettare altri comandi.\n\nGestisci comandi non validi, valori non numerici, codici inesistenti e fine dell'input senza generare cicli infiniti o arresti imprevisti. Se durante l'inizializzazione mancano i moduli obbligatori o il file non è leggibile, mostra un errore chiaro e non consentire l'avvio di una simulazione incoerente.",
    "objectives": [
      "Compilazione del progetto",
      "Vittoria con registro verificato e file trasmissione",
      "Rifiuto della trasmissione incompleta",
      "Gestione input non valido e fine input",
      "Cariche di emergenza e sconfitta al terzo errore"
    ],
    "hints": [
      "Crea il backup iniziale e costruisci entrambe le strutture a partire dagli stessi moduli.",
      "Controlla il genitore prima di attivare un modulo; una nuova attivazione invalida il registro salvato.",
      "Usa la verifica del backup e la scrittura della trasmissione prima di emettere ESITO VITTORIA.",
      "Tieni le cariche in una variabile che parte da 3: scala, emetti CARICHE e, se arriva a 0, emetti ESITO SCONFITTA ed esci dal menu. Un metodo di supporto evita di ripetere il codice nei due casi."
    ],
    "starters": {
      "Main.java": "import java.util.*;\nimport java.io.*;\n\npublic class Main {\n    // Completa gli attributi e i metodi.\n    public static void main(String[] args) throws Exception {\n        // Implementa il protocollo.\n    }\n}\n"
    },
    "tests": [
      "ok(Main.class!=null);"
    ],
    "track": "all",
    "signatures": [
      "public static void main(String[] args) throws Exception",
      "Usa `OrionIO.albero(\"ENERGIA\", radice)` e `OrionIO.albero(\"INDICE\", radice)` dopo la creazione degli alberi.",
      "Emetti `OrionIO.evento(\"MODULO\", id, stato)`, `OrionIO.evento(\"REGISTRO\", \"AGGIORNATO\")` e `OrionIO.evento(\"ESITO\", \"VITTORIA\")` solo dopo gli aggiornamenti reali.",
      "Emetti `OrionIO.evento(\"ATTIVAZIONE_NEGATA\", id, genitore)` quando il genitore è offline.",
      "Emetti `OrionIO.evento(\"REGISTRO\", \"DA_AGGIORNARE\")` quando cambia lo stato di un modulo; \"AGGIORNATO\" solo dopo verifica.",
      "Emetti `OrionIO.evento(\"ARCHIVIO\", validi, scartati)`, `OrionIO.evento(\"BACKUP\", \"OK\")` e `OrionIO.evento(\"VISITA\", tipo, risultato)` dopo i rispettivi controlli.",
      "Emetti `OrionIO.evento(\"CARICHE\", cariche)` all'avvio, con valore 3, e subito dopo ogni carica persa. Quando arrivano a 0 emetti `OrionIO.evento(\"ESITO\", \"SCONFITTA\")` e termina."
    ],
    "bridge": ""
  }
];
