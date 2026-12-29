/* Contenuti della prova. Qui non c'è codice del percorso: solo testo, risposte e controlli.
   Marcatori nel testo: {e:id|parole} entità, {a:…} attributo, {v:…} vincolo, {r:…} richiesta.
   La prima parte non chiede i CREATE TABLE. La pagina PHP è il quesito 1 della seconda parte. */
(window.TRACCE = window.TRACCE || {})['sia-2016'] = {
  id: 'sia-2016',
  titolo: 'SIA 2016',
  sottotitolo: 'Gli autobus di City2City',
  codice: 'M967',
  minuti: 360,
  oggi: '2016-09-30', // il giorno fermato nel database di prova: agosto dell’anno corrente è già passato
  fonte: 'Ministero dell’istruzione, dell’università e della ricerca, esame di Stato 2016, sessione ordinaria, codice M967, articolazione Sistemi informativi aziendali.',

  testo: [
    { t: 'La compagnia City2City è una società italiana di recente costituzione che offre {e:collegamento|collegamenti passeggeri} diretti verso varie {a:citta|città europee}. City2City si vuole inserire dinamicamente sul mercato del trasporto passeggeri, offrendo un servizio efficiente e a costi contenuti. Il suo target sono tutti quei soggetti che non amano spostarsi in aereo, non hanno la possibilità di usare un mezzo proprio e desiderano viaggiare comodamente, trasportando facilmente il proprio bagaglio.' },
    { t: 'La compagnia, almeno per la fase iniziale di avvio delle attività, ha scelto di offrire collegamenti di {a:verso|andata e di ritorno} che {v:sede|partono dalla propria sede operativa}, situata in una città di medie dimensioni del centro Italia, e sono diretti ad alcune città europee, raggiungibili in {v:durata|24 ore di viaggio al massimo}. Si è quindi dotata di un parco di {e:autobus|autobus GT} (“Gran Turismo”) forniti di {a:comfort|differenti livelli di comfort}. La {e:manutenzione|manutenzione} degli autobus GT {v:affidata|è affidata ad una serie di} {e:ditta|ditte esterne}, e deve essere comunque tenuta sotto attento controllo dalla City2City. Puntando sulla qualità e sulla sicurezza del servizio offerto, si è scelto che il {e:personale|personale viaggiante} sia costituito da {v:equipaggio|un autista principale ed un secondo autista} che si alternano alla guida, oltre che da {v:equipaggio|un assistente di viaggio} in grado di offrire servizi di cortesia ai passeggeri (es. riviste, frigo bar, noleggio tablet, noleggio videogiochi o film) di cui la City2City {r:rifornisce|periodicamente rifornisce i suoi mezzi}.' },
    { t: 'La compagnia è interessata a {r:fidelizzare|fidelizzare i clienti} e prevede quindi sistemi di registrazione degli utenti, con tessera virtuale a punti e indagini di mercato di customer satisfaction. Infine, essa intende offrire {r:prenotazione|sistemi di prenotazione on-line}.' },
    { t: 'Il candidato, fatte le opportune {r:ipotesi|ipotesi aggiuntive}:' },
    { n: '1.', t: 'identifichi {r:aree|le principali aree del sistema informativo} della compagnia City2City e {r:tecnologie|le soluzioni tecnologiche} necessarie alla sua implementazione;' },
    { n: '2.', t: 'concentrandosi poi sulla {r:porzione|porzione del sistema informativo che gestisce l’attività di trasporto}, sviluppi uno {r:er|schema concettuale} della relativa base di dati, che dovrà prevedere:' },
    { t: 'i {e:collegamento|collegamenti offerti}, registrando per ciascuno {a:citta|la città collegata}, {a:giorno|il giorno della settimana}, {a:previsto|l’orario previsto di partenza e di arrivo}, {a:verso|se il collegamento è di andata o di ritorno}' },
    { t: 'il {e:personale|personale viaggiante}, del quale oltre ai {a:anagrafici|dati anagrafici} interessa {a:ruolo|il ruolo ricoperto} come sopra descritto' },
    { t: 'il parco di {e:autobus|autobus GT}, con {a:mezzo|i dati identificativi di ciascun mezzo}, le relative caratteristiche e {r:gestirne|i dati necessari a gestirne la manutenzione}' },
    { t: 'i {e:viaggio|viaggi effettuati}, registrando per ciascuno {a:data|la data in cui è stato svolto}, {a:effettivo|l’orario effettivo di partenza e di arrivo}, {a:passeggeri|il numero dei passeggeri effettivi}, {v:utilizzato|l’autobus GT utilizzato} e {v:impiegato|il personale viaggiante impiegato};' },
    { n: '3.', t: 'derivi il corrispondente {r:logico|schema logico relazionale};' },
    { n: '4.', t: 'sviluppi in linguaggio SQL le query per ottenere le seguenti informazioni:' },
    { n: 'a)', t: 'elenco dei {r:qa|viaggi di andata svolti verso una determinata città}, in un {r:qa|intervallo di date fornite in input};' },
    { n: 'b)', t: '{r:qb|per ciascuna città collegata}, calcolare la {r:qb|media del tempo di percorrenza} dei viaggi di andata {r:agosto|effettuati nel mese di agosto dell’anno corrente}.' }
  ],

  bersagli: {
    collegamento: 'Che cosa offre la compagnia ai passeggeri?',
    citta: 'Dove portano gli autobus?',
    verso: 'In quali due direzioni si viaggia?',
    sede: 'Da dove partono tutti gli autobus?',
    durata: 'Quanto può durare un viaggio?',
    autobus: 'Con che cosa si viaggia?',
    comfort: 'I mezzi sono tutti uguali?',
    manutenzione: 'Che cosa serve per tenere in ordine i mezzi?',
    affidata: 'Chi si occupa delle riparazioni?',
    ditta: 'A chi si rivolge la compagnia per le officine?',
    personale: 'Chi lavora a bordo?',
    equipaggio: 'Quante persone lavorano su ogni autobus?',
    rifornisce: 'Che cosa va ricaricato sui mezzi?',
    fidelizzare: 'Che cosa vuole ottenere con la tessera a punti?',
    prenotazione: 'Che cosa si potrà fare dal sito?',
    ipotesi: 'Che cosa puoi aggiungere tu quando il testo non basta?',
    aree: 'Di quali parti dell’azienda chiede il punto 1?',
    tecnologie: 'Che altro chiede il punto 1, oltre alle aree?',
    porzione: 'Lo schema deve coprire tutta l’azienda?',
    er: 'Quale disegno viene chiesto?',
    giorno: 'Quando parte, ogni settimana?',
    previsto: 'Che cosa c’è scritto sull’orario?',
    anagrafici: 'Quali dati servono sulle persone?',
    ruolo: 'Che cosa distingue chi lavora a bordo?',
    mezzo: 'Come riconosci un autobus tra gli altri?',
    gestirne: 'Quali altri dati servono sui mezzi?',
    viaggio: 'Che cosa succede ogni volta che un autobus parte davvero?',
    data: 'Quando si è svolto il viaggio?',
    effettivo: 'L’autobus è sempre puntuale?',
    passeggeri: 'Quante persone sono salite?',
    utilizzato: 'A quale mezzo va collegato ogni viaggio?',
    impiegato: 'A quali persone va collegato ogni viaggio?',
    logico: 'Che cosa viene subito dopo il disegno?',
    qa: 'La prima interrogazione riguarda tutti i viaggi?',
    qb: 'Che cosa bisogna calcolare nella seconda interrogazione?',
    agosto: 'Quale periodo interessa?'
  },

  fasi: [
    { nome: 'Leggi', attivita: [
      { id: 'leggi', tipo: 'evidenzia', nome: 'Evidenzia',
        consegna: 'Ricava dal testo il materiale per lo schema: ogni parola che evidenzi finisce negli appunti.' }
    ]},

    { nome: 'Ragiona', attivita: [
      { id: 'ruoli', tipo: 'abbina', nome: 'Che cos’è?', guidata: true, unita: 'Parola', poi: 'Ora cerca che cosa la traccia non dice.',
        consegna: 'Una parola alla volta: rileggi il punto della traccia e decidi che ruolo avrà nella base di dati.',
        opzioni: ['Entità', 'Attributo', 'Associazione', 'Si calcola'],
        voci: [
          { t: 'Collegamento', dove: 'collegamento', guida: 'Quante informazioni chiede il punto 2 su un collegamento?',
            bene: 'È la corsa scritta nell’orario: Parigi, venerdì, partenza alle 18. Si ripete ogni settimana.',
            ok: 'Entità', no: 'Ha una città, un giorno e due orari: può essere solo una caratteristica di qualcos’altro?' },
          { t: 'Viaggio', dove: 'viaggio', guida: 'Il collegamento per Parigi del venerdì: quante volte è partito davvero, ad agosto?',
            bene: 'È la corsa partita davvero, in un certo giorno. Un collegamento ha molti viaggi: tenerli separati è la chiave di questa traccia.',
            ok: 'Entità', no: 'Ogni viaggio ha una data, due orari veri e un numero di passeggeri: di che cosa si tratta?' },
          { t: 'Città collegata', dove: 'citta', guida: 'Il testo chiede altri dati sulla città, oltre al nome?',
            bene: 'Della città interessa solo il nome: basta un dato del collegamento.',
            ok: 'Attributo', accetta: { 'Entità': 'Va bene: eviti di riscrivere lo stesso nome in più collegamenti e puoi aggiungere dati, come la nazione. Scrivilo tra le ipotesi.' }, no: 'È un singolo valore: che cosa descrive?' },
          { t: 'Ruolo ricoperto', dove: 'ruolo', guida: 'È qualcosa a sé o descrive una persona?',
            bene: 'I valori possibili sono tre: autista principale, secondo autista, assistente di viaggio.',
            ok: 'Attributo', accetta: { 'Entità': 'Si può fare, con una tabella di tre righe. Conviene solo se del ruolo devi conservare altri dati.' }, no: 'È una parola che descrive la persona a bordo.' },
          { t: 'Usare un autobus per un viaggio', dove: 'utilizzato', guida: 'È un verbo. Che cosa collega?',
            bene: 'Collega ogni viaggio al mezzo che lo ha fatto.',
            ok: 'Associazione', no: 'È un verbo tra due oggetti che hai già trovato: quali?' },
          { t: 'Manutenzione', dove: 'manutenzione', guida: 'Un autobus va in officina più volte. Che cosa scrivi ogni volta?',
            bene: 'Ogni intervento ha una data, una descrizione e un costo, e lo stesso autobus ne subisce molti.',
            ok: 'Entità', accetta: { 'Associazione': 'Si può disegnare come associazione tra autobus e ditta. Attento però: lo stesso autobus deve poter tornare più volte dalla stessa ditta.' }, no: 'Ha una data, un costo e una descrizione, e si ripete nel tempo: di che cosa si tratta?' },
          { t: 'Tempo di percorrenza', dove: 'qb', guida: 'Da quali due orari dipende?',
            bene: 'È la differenza tra arrivo e partenza effettivi: si ottiene nella query b.',
            ok: 'Si calcola', no: 'Se conosci quando è partito e quando è arrivato, devi salvare anche la durata?' },
          { t: 'Orario effettivo di partenza', dove: 'effettivo', guida: 'È uguale ogni settimana? Di che cosa parla?',
            bene: 'È un dato del viaggio, non del collegamento: l’orario previsto è uno, quelli effettivi cambiano ogni volta.',
            ok: 'Attributo', no: 'È un singolo valore: puoi ricavarlo dall’orario previsto?' },
          { t: 'Numero dei passeggeri effettivi', dove: 'passeggeri', guida: 'Nella porzione di database richiesta ci sono i biglietti da contare?',
            bene: 'Lo schema non comprende prenotazioni e clienti, quindi non c’è niente da contare: il numero si registra.',
            ok: 'Attributo', no: 'Lo potresti calcolare solo se registrassi ogni passeggero. Il punto 2 lo chiede?' }
        ],
        aiuti: ['Collegamento e viaggio non sono la stessa cosa: uno è scritto nell’orario, l’altro è successo davvero.', 'Un’entità ha dati propri e si può contare: «quanti viaggi ci sono stati?»', 'Se un valore si ottiene da altri dati, di solito non si memorizza.'] },

      { id: 'aperti', tipo: 'abbina', nome: 'Lo dice o no?', guidata: true, luceDopo: true, unita: 'Domanda', poi: 'Hai trovato i quattro punti aperti: ora decidi tu.',
        consegna: 'Un’ipotesi serve solo dove la traccia tace. Per ogni domanda cerca la risposta nel testo: c’è, o devi deciderla tu?',
        opzioni: ['Lo dice il testo', 'Devo deciderlo io'],
        voci: [
          { t: 'Lo schema deve contenere anche le prenotazioni?', dove: 'porzione', guida: 'Rileggi l’inizio del punto 2: su quale parte dell’azienda devi concentrarti?', ok: 'Lo dice il testo',
            bene: 'No: solo «la porzione che gestisce l’attività di trasporto». Clienti e prenotazioni restano nel punto 1.', no: 'Rileggi le parole illuminate: che cosa resta fuori?' },
          { t: 'Una persona può fare l’autista principale oggi e il secondo autista domani?', dove: 'ruolo', guida: 'Il testo chiede il ruolo. Dice se è sempre lo stesso?', ok: 'Devo deciderlo io',
            bene: 'Il ruolo si registra, ma il testo non dice se è fisso o se cambia da un viaggio all’altro. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono che il ruolo interessa. Dicono anche se può cambiare?' },
          { t: 'Quante persone lavorano su un autobus?', dove: 'equipaggio', guida: 'Cerca chi compone il personale viaggiante e conta.', ok: 'Lo dice il testo',
            bene: 'Tre: due autisti e un assistente di viaggio.', no: 'Rileggi le parole illuminate e conta le persone.' },
          { t: 'Un autobus parte alle 18 e arriva alle 10 del giorno dopo. Come lo registri?', dove: 'effettivo', guida: 'Il testo chiede una data e due orari. Basta?', ok: 'Devo deciderlo io',
            bene: 'Il testo parla di «la data» e «l’orario», ma molti viaggi finiscono il giorno dopo. Come scriverlo lo decidi tu.', no: 'Le parole illuminate chiedono gli orari. Dicono anche che cosa fare dopo mezzanotte?' },
          { t: 'Lo stesso collegamento può usare autobus diversi?', dove: 'utilizzato', guida: 'L’autobus è un dato del collegamento o del viaggio?', ok: 'Lo dice il testo',
            bene: 'Sì: l’autobus si registra per ciascun viaggio, quindi può cambiare ogni volta.', no: 'Rileggi le parole illuminate: in quale punto dell’elenco si trovano?' },
          { t: 'Devi conservare telefono ed email delle ditte di manutenzione?', dove: 'gestirne', guida: 'Il testo chiede «i dati necessari». Dice quali?', ok: 'Devo deciderlo io',
            bene: 'La traccia chiede «i dati necessari», senza elencarli. Quali siano, e quindi anche che cosa sapere delle ditte, lo decidi tu.', no: 'Le parole illuminate parlano di dati necessari. C’è un elenco?' },
          { t: 'Nella query b contano anche i viaggi di ritorno?', dove: 'qb', guida: 'Leggi tutta la richiesta b, fino in fondo.', ok: 'Lo dice il testo',
            bene: 'No: solo i viaggi di andata. È facile dimenticarlo.', no: 'Rileggi le parole subito dopo quelle illuminate.' },
          { t: 'Un viaggio parte il 31 agosto e arriva il 1° settembre. È un viaggio di agosto?', dove: 'agosto', guida: 'Il testo dice «effettuati nel mese di agosto». Risolve questo caso?', ok: 'Devo deciderlo io',
            bene: 'Con viaggi che durano una notte il caso è reale, e il testo non lo risolve. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono il mese. Dicono se conta la partenza o l’arrivo?' }
        ],
        aiuti: ['Cerca nel testo la parola principale della domanda e rileggi tutta la frase.', 'Prova con un caso preciso: un autobus che viaggia di notte.', 'Se per rispondere devi aggiungere qualcosa di tuo, è un punto aperto.'] },

      { id: 'scelte', tipo: 'scelte', nome: 'Le tue ipotesi', ipotesi: true, libera: 'Hai notato un altro punto che la traccia non decide? Se non ne trovi, vai avanti.', guidata: true, unita: 'Ipotesi',
        consegna: 'Ecco i quattro punti che la traccia lascia aperti. Per ognuno scegli, guarda la conseguenza e scrivi l’ipotesi con parole tue.',
        domande: [
          { chiave: 'ruolo', comune: 'persona', dove: 'ruolo', guida: 'Marta guida come principale verso Parigi. La settimana dopo può fare la seconda verso Vienna?',
            t: 'Il ruolo è fisso o cambia da un viaggio all’altro?', opzioni: [
            { t: 'È fisso per ogni persona', valore: 'persona', breve: 'un ruolo fisso per ogni persona', esito: 'ok', e: 'Il ruolo è un dato della persona, come lo presenta la traccia. Basta una colonna in PERSONALE.',
              esempio: 'Si suppone che ogni persona abbia un ruolo fisso, perché la traccia lo elenca insieme ai dati anagrafici del personale.' },
            { t: 'Può cambiare a ogni viaggio', valore: 'viaggio', breve: 'il ruolo può cambiare a ogni viaggio', esito: 'si', e: 'Accettabile e più flessibile: il ruolo diventa un dato dell’impiego di quella persona in quel viaggio.',
              esempio: 'Si suppone che il ruolo sia assegnato per ogni viaggio, perché i due autisti si alternano e chi è principale in un viaggio può fare il secondo in un altro.' },
            { t: 'Non lo registro', esito: 'no', e: 'La traccia lo chiede: «interessa il ruolo ricoperto». Un’ipotesi non può togliere una richiesta.' } ] },
          { chiave: 'tempi', comune: 'completi', dove: 'effettivo', guida: 'Partenza alle 18:00, arrivo alle 10:00. Quanto è durato il viaggio?',
            t: 'Come registri partenza e arrivo effettivi?', opzioni: [
            { t: 'Data e ora complete, per tutti e due', valore: 'completi', breve: 'data e ora complete di partenza e di arrivo', esito: 'ok', e: 'La durata è una semplice differenza, anche se il viaggio passa la mezzanotte.',
              esempio: 'Si suppone di registrare data e ora complete sia della partenza sia dell’arrivo, perché molti viaggi finiscono il giorno dopo.' },
            { t: 'La data di partenza e due ore', valore: 'ore', breve: 'data di partenza e due orari', esito: 'si', e: 'Accettabile: i viaggi durano al massimo 24 ore, quindi un arrivo «prima» della partenza è del giorno dopo. La query b diventa più lunga.',
              esempio: 'Si suppone di registrare la data di partenza e i due orari. Poiché un viaggio dura al massimo 24 ore, se l’ora di arrivo è minore di quella di partenza il viaggio è finito il giorno dopo.' },
            { t: 'Solo la durata', esito: 'no', e: 'La traccia chiede gli orari effettivi. Dalla durata non si ricavano, mentre dagli orari si ricava la durata.' } ] },
          { chiave: 'ditte', comune: 'tabella', dove: 'gestirne', guida: 'L’autobus si guasta la notte prima della partenza. Chi chiami, e dove trovi il numero?',
            t: 'Che cosa conservi delle ditte di manutenzione?', opzioni: [
            { t: 'Nome e contatti, in un’entità a parte', valore: 'tabella', breve: 'un’entità per le ditte di manutenzione', esito: 'ok', e: 'Ogni ditta è scritta una volta sola, con i suoi contatti, e vedi subito tutti i suoi interventi.',
              esempio: 'Si suppone di conservare nome e contatti di ogni ditta, perché la compagnia vuole tenere sotto controllo la manutenzione e ogni ditta fa più interventi.' },
            { t: 'Solo il nome, in ogni intervento', valore: 'campo', breve: 'solo il nome della ditta in ogni intervento', esito: 'si', e: 'Accettabile e più semplice. Il nome si ripete in ogni intervento, e può essere scritto in modi diversi.',
              esempio: 'Si suppone che della ditta interessi solo il nome, perché la traccia non chiede altri dati e i contatti sono in amministrazione.' },
            { t: 'Niente: basta sapere che l’autobus è a posto', esito: 'no', e: 'La manutenzione va tenuta «sotto attento controllo»: devi sapere chi ha fatto che cosa.' } ] },
          { chiave: 'agosto', dove: 'agosto', guida: 'Il viaggio del 31 agosto finisce la mattina del 1° settembre. Lo metti nella media di agosto?',
            t: 'Quando un viaggio è «di agosto»?', opzioni: [
            { t: 'Se è partito in agosto', valore: 'partenza', breve: 'un viaggio appartiene al mese in cui parte', esito: 'ok', e: 'È la lettura più naturale: la data del viaggio è quella della partenza.',
              esempio: 'Si suppone che un viaggio appartenga al mese in cui parte, perché la data di svolgimento è quella della partenza.' },
            { t: 'Se è arrivato in agosto', valore: 'arrivo', breve: 'un viaggio appartiene al mese in cui arriva', esito: 'si', e: 'Accettabile se lo motivi: un viaggio è «effettuato» quando è concluso.',
              esempio: 'Si suppone che un viaggio appartenga al mese in cui arriva, perché si può dire effettuato solo quando è concluso.' } ] }
        ],
        aiuti: ['Prova ogni scelta su un caso concreto: la notte tra il 31 agosto e il 1° settembre.', 'Chiediti se con la tua scelta riesci ancora a scrivere le due query.', 'Un’ipotesi è utile quando dice che cosa hai deciso e perché.'] }
    ]},

    { nome: 'Svolgi', attivita: [
      { id: 'aree', tipo: 'abbina', nome: 'Aree e tecnologie', guidata: true, unita: 'Domanda', poi: 'Hai la scaletta del punto 1. Ora passa allo schema.',
        consegna: 'Punto 1. Prima dividi il lavoro della compagnia in aree, poi scegli le tecnologie: ogni risposta è un pezzo del testo da scrivere.',
        voci: [
          { t: 'Collegamenti, equipaggi e orari: quale area li gestisce?', dove: 'porzione', guida: 'È l’attività principale della compagnia: che cosa vende?',
            opzioni: ['Trasporto', 'Clienti e marketing', 'Amministrazione'], ok: 'Trasporto',
            bene: 'È il cuore dell’azienda, e l’unica area che il punto 2 chiede di progettare in dettaglio.', no: 'Pensa a chi decide quale autobus parte e chi lo guida.' },
          { t: 'Prenotazioni, tessera a punti e questionari: quale area?', dove: 'fidelizzare', guida: 'Rileggi il terzo paragrafo: di chi parla?',
            opzioni: ['Trasporto', 'Clienti e marketing', 'Mezzi e forniture'], ok: 'Clienti e marketing',
            bene: 'Riguarda i rapporti con i clienti. Un sistema di questo tipo si chiama CRM.', no: 'Queste attività servono a vendere e a far tornare chi ha viaggiato.' },
          { t: 'Officine, riviste, frigo bar e tablet: quale area?', dove: 'rifornisce', guida: 'Che cosa si compra o si ripara, qui?',
            opzioni: ['Amministrazione', 'Clienti e marketing', 'Mezzi e forniture'], ok: 'Mezzi e forniture',
            bene: 'Tiene i mezzi in ordine e riforniti: interventi delle ditte, scorte e consegne.', no: 'Sono cose che servono perché l’autobus sia pronto a partire.' },
          { t: 'C’è un’area che la traccia non nomina, ma che ogni società ha?', dove: 'aree', guida: 'Chi paga gli stipendi e le fatture delle officine?',
            opzioni: ['No, il testo le elenca tutte', 'Sì, l’amministrazione', 'Sì, la produzione'], ok: 'Sì, l’amministrazione',
            bene: 'Contabilità, fatture e stipendi ci sono in ogni azienda. Riceve dati da tutte le altre aree.', no: 'City2City non produce oggetti, ma ha dipendenti, fornitori e incassi.' },
          { t: 'Un cliente prenota alle due di notte, dal telefono. Che cosa serve?', dove: 'prenotazione', guida: 'La sede è chiusa. Che cosa deve rispondere, da solo?',
            opzioni: ['Un sito web collegato al database', 'Un programma installato in sede', 'Un foglio di calcolo condiviso'], ok: 'Un sito web collegato al database',
            bene: 'Il browser parla con un server web, che esegue le pagine e legge il database: è un’architettura a tre livelli. Si aggiungono HTTPS e un gestore per i pagamenti.', no: 'Serve qualcosa sempre acceso, raggiungibile da chiunque e che non venda due volte lo stesso posto.' },
          { t: 'Come arriva in sede l’ora effettiva di arrivo a Parigi?', dove: 'effettivo', guida: 'L’autobus è all’estero. Quale rete può usare?',
            opzioni: ['Con la rete locale della sede', 'Con un’app su tablet e la rete mobile', 'Con un foglio, al ritorno'], ok: 'Con un’app su tablet e la rete mobile',
            bene: 'L’assistente registra partenza, arrivo e passeggeri. Se manca la rete, l’app conserva i dati e li invia dopo. Un GPS può segnare gli orari da solo.', accetta: { 'Con un foglio, al ritorno': 'Funziona, ma i dati arrivano tardi e qualcuno deve ricopiarli. In un punto che chiede soluzioni tecnologiche conviene proporre di meglio.' }, no: 'La rete locale copre solo gli uffici. L’autobus è a mille chilometri.' },
          { t: 'La compagnia è appena nata. Dove mette i server?', dove: 'tecnologie', guida: 'Quanto costa comprare e curare un server? E se i clienti raddoppiano in un mese?',
            opzioni: ['Nel computer dell’ufficio', 'In un servizio cloud', 'In una sala server propria'], ok: 'In un servizio cloud',
            bene: 'Si paga ciò che si usa, si parte subito e si cresce quando serve. Vanno valutati il costo nel tempo e il luogo in cui stanno i dati.', accetta: { 'In una sala server propria': 'È una scelta possibile, con più controllo. Però chiede una spesa iniziale e personale tecnico: spiega perché conviene a una società appena nata.' }, no: 'Se quel computer si spegne, il sito e gli autisti restano fermi.' },
          { t: 'La direzione vuole sapere quali collegamenti rendono. Come organizzi i dati?', dove: 'aree', guida: 'Incassi, costi degli autobus e passeggeri vengono da aree diverse. Come li metti insieme?',
            opzioni: ['Un archivio separato per ogni area', 'Una base di dati comune a tutte le aree', 'Una stampa mensile di ogni ufficio'], ok: 'Una base di dati comune a tutte le aree',
            bene: 'Ogni dato è scritto una volta sola e tutte le aree lo usano. È l’idea dei sistemi ERP, che ritrovi nel quesito 3.', no: 'Se ogni ufficio ha i suoi numeri, chi li confronta?' }
        ],
        aiuti: ['Le aree sono gruppi di attività: chiediti chi, in azienda, se ne occupa.', 'Per ogni area nomina almeno una tecnologia e spiega a che cosa serve.', 'Nella risposta scritta basta una tabella con tre colonne: area, attività, tecnologia.'] },

      { id: 'er', tipo: 'er', nome: 'Schema E-R', guidata: true, unita: 'Associazione',
        consegna: 'Costruisci lo schema un’associazione alla volta: prima le entità che collega, poi (minimo, massimo).',
        valori: ['0,1', '1,1', '0,N', '1,N'],
        altezza: 340,
        entita: [
          { id: 'COLLEGAMENTO', x: 100, y: 80 }, { id: 'VIAGGIO', x: 480, y: 80 }, { id: 'PERSONALE', x: 672, y: 290 },
          { id: 'AUTOBUS', x: 480, y: 290 }, { id: 'MANUTENZIONE', x: 100, y: 290 },
          { id: 'DITTA', x: 290, y: 185, varianti: [{ se: { ditte: 'campo' }, togli: true }] } ],
        associazioni: [
          { id: 'prevede', dove: 'viaggio', guida: 'C’è una corsa scritta nell’orario e una partita davvero. Tocca le due entità che questa associazione collega.',
            no: 'Una delle due è programmata, l’altra è effettuata: quali sono?',
            x: 290, y: 80, w: 58, linee: ['M165 80H232', 'M348 80H415'], rami: [
            { e: 'COLLEGAMENTO', x: 172, y: 70, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 un collegamento appena messo in orario non può esistere finché non parte il primo autobus.' }, d: 'Quante volte può essere effettuato un collegamento? E appena messo in orario?' },
            { e: 'VIAGGIO', x: 408, y: 70, a: 'end', ok: ['1,1'], d: 'Un viaggio corrisponde a quanti collegamenti dell’orario?' } ] },
          { id: 'usa', dove: 'utilizzato', guida: 'Per partire serve un mezzo. Tocca due entità.',
            no: 'Rileggi le parole illuminate: che cosa è utilizzato, e in che occasione?',
            x: 480, y: 185, w: 40, linee: ['M480 104V153', 'M480 217V266'], rami: [
            { e: 'VIAGGIO', x: 488, y: 124, ok: ['1,1'], d: 'Quanti autobus servono per un viaggio? Il testo usa il singolare o il plurale?' },
            { e: 'AUTOBUS', x: 488, y: 256, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 un autobus appena comprato non può esistere finché non parte.' }, d: 'Quanti viaggi può fare un autobus? E appena comprato?' } ] },
          { id: 'impiega', dove: 'impiegato', guida: 'Chi lavora a bordo, e quando? Tocca due entità.',
            no: 'Rileggi le parole illuminate: chi è impiegato, e per che cosa?',
            x: 672, y: 80, w: 58, linee: ['M545 80H614', 'M672 112V266'], rami: [
            { e: 'VIAGGIO', x: 552, y: 70, ok: ['1,N'], d: 'In un viaggio lavora una sola persona? Può non esserci nessuno?' },
            { e: 'PERSONALE', x: 680, y: 256, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 una persona appena assunta non può esistere finché non viaggia.' }, d: 'Quanti viaggi può fare una persona? E appena assunta?' } ],
            consiglio: 'Le persone sono esattamente tre, una per ruolo. Si può scrivere (3,3) al posto di (1,N), oppure aggiungere il vincolo accanto allo schema.' },
          { id: 'subisce', dove: 'manutenzione', guida: 'Che cosa va in officina? Tocca due entità.',
            no: 'Rileggi le parole illuminate e quelle subito dopo: la manutenzione di che cosa?',
            x: 290, y: 290, w: 54, linee: ['M165 290H236', 'M344 290H415'], rami: [
            { e: 'AUTOBUS', x: 408, y: 280, a: 'end', ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 un autobus nuovo dovrebbe avere già un intervento.' }, d: 'Quanti interventi può avere un autobus? E se è nuovo?' },
            { e: 'MANUTENZIONE', x: 172, y: 280, ok: ['1,1'], d: 'Un intervento riguarda quanti autobus?' } ] },
          { id: 'esegue', varianti: [{ se: { ditte: 'campo' }, togli: true }], dove: 'ditta', guida: 'Hai deciso di conservare i dati delle ditte. Che cosa fanno? Tocca due entità.',
            no: 'Rileggi le parole illuminate e quelle subito prima: che cosa è affidato, e a chi?',
            x: 100, y: 185, w: 50, linee: ['M150 185H225', 'M100 217V266'], rami: [
            { e: 'DITTA', x: 218, y: 175, a: 'end', ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 non puoi registrare una ditta prima del suo primo intervento.' }, d: 'Quanti interventi può fare una ditta? E appena scelta?' },
            { e: 'MANUTENZIONE', x: 108, y: 256, ok: ['1,1'], d: 'Un intervento è fatto da quante ditte?' } ] } ],
        aiuti: ['Il minimo risponde a «può esistere senza?». Il massimo risponde a «quanti al più?».', 'Leggi ogni ramo partendo dall’entità: «un viaggio usa minimo … e massimo … autobus».', 'Pensa al primo giorno: orario appena scritto, autobus nuovi, personale appena assunto.'] },

      { id: 'logico', tipo: 'abbina', nome: 'Schema logico', guidata: true, unita: 'Collegamento', poi: 'Ora scrivi le query.',
        consegna: 'Trasforma lo schema E-R in tabelle: dove va a finire ogni collegamento tra entità?',
        schema: [
          ['COLLEGAMENTO', '<b>id_collegamento</b>, citta, giorno_settimana, ora_partenza, ora_arrivo, verso'],
          { n: 'VIAGGIO', c: '<b>id_viaggio</b>, partenza_effettiva, arrivo_effettivo, passeggeri', varianti: [{ se: { tempi: 'ore' }, c: '<b>id_viaggio</b>, data_partenza, ora_partenza, ora_arrivo, passeggeri' }] },
          ['AUTOBUS', '<b>id_autobus</b>, targa, modello, posti, comfort, data_acquisto, prossima_revisione'],
          { n: 'PERSONALE', c: '<b>id_personale</b>, nome, cognome, codice_fiscale, data_nascita, telefono, ruolo', varianti: [{ se: { ruolo: 'viaggio' }, c: '<b>id_personale</b>, nome, cognome, codice_fiscale, data_nascita, telefono' }] },
          { n: 'MANUTENZIONE', c: '<b>id_manutenzione</b>, data, descrizione, costo', varianti: [{ se: { ditte: 'campo' }, c: '<b>id_manutenzione</b>, data, descrizione, costo, ditta' }] },
          { n: 'DITTA', c: '<b>id_ditta</b>, ragione_sociale, telefono, email', varianti: [{ se: { ditte: 'campo' }, togli: true }] } ],
        voci: [
          { t: 'prevede (collegamento, viaggio)', dove: 'viaggio', guida: 'Guarda i massimi del tuo schema: da quale lato c’è un solo valore?',
            bene: 'Un viaggio corrisponde a un solo collegamento: basta una colonna in VIAGGIO. Città e verso si leggono da lì, senza ricopiarli.',
            metti: { 'Chiave esterna in COLLEGAMENTO': [['COLLEGAMENTO', '<i>id_viaggio</i>']], 'Chiave esterna in VIAGGIO': [['VIAGGIO', '<i>id_collegamento</i>']], 'Tabella a parte': [['EFFETTUAZIONE', '<b><i>id_collegamento</i>, <i>id_viaggio</i></b>']] }, opzioni: ['Chiave esterna in COLLEGAMENTO', 'Chiave esterna in VIAGGIO', 'Tabella a parte'], ok: 'Chiave esterna in VIAGGIO', no: 'Un collegamento si ripete ogni settimana: in quale tabella basta un solo valore?' },
          { t: 'usa (viaggio, autobus)', dove: 'utilizzato', guida: 'Un viaggio può usare due autobus?',
            bene: 'Un viaggio usa un solo autobus: basta una colonna in VIAGGIO.',
            metti: { 'Chiave esterna in VIAGGIO': [['VIAGGIO', '<i>id_autobus</i>']], 'Chiave esterna in AUTOBUS': [['AUTOBUS', '<i>id_viaggio</i>']], 'Tabella a parte': [['UTILIZZO', '<b><i>id_viaggio</i>, <i>id_autobus</i></b>']] }, opzioni: ['Chiave esterna in VIAGGIO', 'Chiave esterna in AUTOBUS', 'Tabella a parte'], ok: 'Chiave esterna in VIAGGIO', no: 'Un autobus fa molti viaggi: in quale tabella basta un solo valore?' },
          { t: 'impiega (viaggio, personale)', dove: 'impiegato', guida: 'Un viaggio ha tre persone, e una persona fa molti viaggi. Una colonna basta?',
            bene: 'I massimi sono N da tutte e due le parti: serve una tabella con le due chiavi. Il vincolo «tre persone, una per ruolo» lo controlla l’applicazione.',
            metti: { 'Chiave esterna in VIAGGIO': [['VIAGGIO', '<i>id_personale</i>']], 'Chiave esterna in PERSONALE': [['PERSONALE', '<i>id_viaggio</i>']], 'Tabella a parte': [['IMPIEGO', '<b><i>id_viaggio</i>, <i>id_personale</i></b>']] }, opzioni: ['Chiave esterna in VIAGGIO', 'Chiave esterna in PERSONALE', 'Tabella a parte'], ok: 'Tabella a parte', no: 'Se c’è una sola colonna, dove scrivi il secondo autista e l’assistente?',
            varianti: [{ se: { ruolo: 'viaggio' }, guida: 'Un viaggio ha tre persone, e una persona fa molti viaggi. E il ruolo, che cambia ogni volta, dove lo scrivi?', bene: 'Serve una tabella con le due chiavi. Il ruolo va qui, perché dipende dalla persona e dal viaggio insieme.',
              metti: { 'Chiave esterna in VIAGGIO': [['VIAGGIO', '<i>id_personale</i>, ruolo']], 'Chiave esterna in PERSONALE': [['PERSONALE', '<i>id_viaggio</i>, ruolo']], 'Tabella a parte': [['IMPIEGO', '<b><i>id_viaggio</i>, <i>id_personale</i></b>, ruolo']] } }] },
          { t: 'subisce (autobus, manutenzione)', dove: 'manutenzione', guida: 'Da quale lato il massimo è 1?',
            bene: 'Un intervento riguarda un solo autobus: basta una colonna in MANUTENZIONE.',
            metti: { 'Chiave esterna in AUTOBUS': [['AUTOBUS', '<i>id_manutenzione</i>']], 'Tabella a parte': [['OFFICINA', '<b><i>id_autobus</i>, <i>id_manutenzione</i></b>']], 'Chiave esterna in MANUTENZIONE': [['MANUTENZIONE', '<i>id_autobus</i>']] }, opzioni: ['Chiave esterna in AUTOBUS', 'Tabella a parte', 'Chiave esterna in MANUTENZIONE'], ok: 'Chiave esterna in MANUTENZIONE', no: 'Con quella scelta quanti interventi ricordi per ogni autobus?' },
          { t: 'esegue (ditta, manutenzione)', varianti: [{ se: { ditte: 'campo' }, togli: true }], dove: 'ditta', guida: 'Una ditta fa molti interventi. Un intervento da quante ditte è fatto?',
            bene: 'Un intervento è di una sola ditta: basta una colonna in MANUTENZIONE.',
            metti: { 'Chiave esterna in MANUTENZIONE': [['MANUTENZIONE', '<i>id_ditta</i>']], 'Chiave esterna in DITTA': [['DITTA', '<i>id_manutenzione</i>']], 'Tabella a parte': [['INCARICO', '<b><i>id_ditta</i>, <i>id_manutenzione</i></b>']] }, opzioni: ['Chiave esterna in MANUTENZIONE', 'Chiave esterna in DITTA', 'Tabella a parte'], ok: 'Chiave esterna in MANUTENZIONE', no: 'In quale tabella basta un solo valore?' }
        ],
        aiuti: ['Associazione uno a molti: la chiave esterna va dalla parte in cui il massimo è 1.', 'Associazione molti a molti: serve una tabella con le due chiavi.', 'Conta le chiavi esterne di VIAGGIO: devono dire quale collegamento e quale autobus.'] },

      { id: 'qa', tipo: 'sql', modo: 'query', nome: 'Query a', dove: 'qa',
        piano: [
          ['che cosa mostrare', 'Un elenco di viaggi: quali dati servono a chi lo legge?'],
          ['dove sono i dati', 'Città e verso non sono nella tabella dei viaggi. Dove li trovi?', 'verso'],
          ['le condizioni', 'Sono tre: conta quelle che trovi nella richiesta.'],
          ['i giorni ai bordi', 'Un autobus è partito il 31 agosto alle 18. Il tuo confronto lo comprende?'],
          ['scrivi e prova', 'Premi Esegui e controlla le date: c’è un viaggio del 31 agosto?'] ],
        consegna: 'Viaggi di andata verso Parigi partiti dal 1° luglio al 31 agosto 2016, estremi compresi. Mostra partenza effettiva, arrivo effettivo e passeggeri. Nel database di prova partenza e arrivo contengono data e ora.',
        tabelle: ['viaggio', 'collegamento'],
        attesa: "SELECT v.partenza_effettiva, v.arrivo_effettivo, v.passeggeri FROM viaggio v JOIN collegamento c ON c.id_collegamento=v.id_collegamento WHERE c.verso='andata' AND c.citta='Parigi' AND v.partenza_effettiva>='2016-07-01' AND v.partenza_effettiva<'2016-09-01'",
        diagnosi: [
          { sql: "SELECT v.partenza_effettiva, v.arrivo_effettivo, v.passeggeri FROM viaggio v JOIN collegamento c ON c.id_collegamento=v.id_collegamento WHERE c.verso='andata' AND c.citta='Parigi' AND v.partenza_effettiva BETWEEN '2016-07-01' AND '2016-08-31'", m: 'Manca il viaggio del 31 agosto. La colonna contiene anche l’ora: «2016-08-31» da solo vuol dire mezzanotte, e l’autobus è partito alle 18.' },
          { sql: "SELECT v.partenza_effettiva, v.arrivo_effettivo, v.passeggeri FROM viaggio v JOIN collegamento c ON c.id_collegamento=v.id_collegamento WHERE c.citta='Parigi' AND v.partenza_effettiva>='2016-07-01' AND v.partenza_effettiva<'2016-09-01'", m: 'C’è anche un viaggio di ritorno. Quale colonna distingue i due versi?' },
          { sql: "SELECT v.partenza_effettiva, v.arrivo_effettivo, v.passeggeri FROM viaggio v JOIN collegamento c ON c.id_collegamento=v.id_collegamento WHERE c.verso='andata' AND v.partenza_effettiva>='2016-07-01' AND v.partenza_effettiva<'2016-09-01'", m: 'Ci sono i viaggi verso tutte le città. Dove indichi Parigi?' },
          { sql: "SELECT v.partenza_effettiva, v.arrivo_effettivo, v.passeggeri FROM viaggio v JOIN collegamento c ON c.id_collegamento=v.id_collegamento WHERE c.verso='andata' AND c.citta='Parigi'", m: 'Ci sono i viaggi di tutto l’archivio. Dove controlli le date?' },
          { sql: "SELECT v.partenza_effettiva, v.arrivo_effettivo, v.passeggeri FROM viaggio v, collegamento c WHERE c.verso='andata' AND c.citta='Parigi' AND v.partenza_effettiva>='2016-07-01' AND v.partenza_effettiva<'2016-09-01'", m: 'Ogni viaggio compare più volte: manca il collegamento tra le due tabelle.' } ],
        aiuti: ['Servono due tabelle: quale colonna le collega?', 'Le condizioni sono verso, città e periodo.', 'Per il periodo: partenza maggiore o uguale al primo giorno e minore del giorno dopo l’ultimo. In alternativa, confronta solo la data con DATE(partenza_effettiva).'],
        soluzioneSql: `SELECT v.partenza_effettiva, v.arrivo_effettivo, v.passeggeri
FROM viaggio v
JOIN collegamento c ON c.id_collegamento = v.id_collegamento
WHERE c.verso = 'andata'
  AND c.citta = 'Parigi'
  AND DATE(v.partenza_effettiva) BETWEEN '2016-07-01' AND '2016-08-31'
ORDER BY v.partenza_effettiva;`,
        commento: '<p><code>DATE()</code> toglie l’ora: così l’ultimo giorno è compreso. «Fornite in input» vuol dire che città e date cambiano ogni volta: nell’applicazione al loro posto ci sono tre segnaposto <code>?</code>, riempiti da una query preparata.</p>' },

      { id: 'qb', tipo: 'sql', modo: 'query', nome: 'Query b', dove: 'qb',
        piano: [
          ['quanto dura un viaggio', 'Quale funzione dà i minuti tra due momenti? E se in mezzo c’è la mezzanotte?', 'durata'],
          ['quali viaggi', 'Le condizioni sono tre: verso, mese e anno. Riprendi la tua ipotesi sul mese.', 'agosto'],
          ['per che cosa raggruppare', 'Per Parigi ci sono due collegamenti, venerdì e mercoledì. Quante righe vuoi?'],
          ['scrivi e prova', 'Premi Esegui: la media di Parigi è credibile? Deve stare tra 15 e 18 ore.'] ],
        consegna: 'Per ciascuna città, la durata media in minuti dei viaggi di andata di agosto dell’anno corrente. Mostra città e media. Nel database di prova oggi è il 30 settembre 2016.',
        tabelle: ['viaggio', 'collegamento'],
        attesa: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.partenza_effettiva)=8 AND YEAR(v.partenza_effettiva)=YEAR(CURDATE()) GROUP BY c.citta",
        varianti: [{ se: { agosto: 'arrivo' },
          attesa: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.arrivo_effettivo)=8 AND YEAR(v.arrivo_effettivo)=YEAR(CURDATE()) GROUP BY c.citta",
          accetta: [
            { sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo))/60 FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.arrivo_effettivo)=8 AND YEAR(v.arrivo_effettivo)=YEAR(CURDATE()) GROUP BY c.citta", m: 'La media è giusta, ma in ore. Qui la consegna la chiede in minuti.' },
            { sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c LEFT JOIN viaggio v ON v.id_collegamento=c.id_collegamento AND MONTH(v.arrivo_effettivo)=8 AND YEAR(v.arrivo_effettivo)=YEAR(CURDATE()) WHERE c.verso='andata' GROUP BY c.citta", m: '' },
            { sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.partenza_effettiva)=8 AND YEAR(v.partenza_effettiva)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Hai usato il mese di partenza, ma avevi deciso di guardare l’arrivo. Cambia la query o l’ipotesi.' } ],
          soluzioneSql: `SELECT c.citta,
       AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva,
                                 v.arrivo_effettivo)) AS durata_media
FROM collegamento c
JOIN viaggio v ON v.id_collegamento = c.id_collegamento
WHERE c.verso = 'andata'
  AND MONTH(v.arrivo_effettivo) = 8
  AND YEAR(v.arrivo_effettivo) = YEAR(CURDATE())
GROUP BY c.citta;`,
          commento: '<p>Segue la tua ipotesi: conta il mese di arrivo. Il viaggio partito il 31 luglio e arrivato il 1° agosto è compreso, quello partito il 31 agosto no.</p>' }],
        accetta: [
          { sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo))/60 FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.partenza_effettiva)=8 AND YEAR(v.partenza_effettiva)=YEAR(CURDATE()) GROUP BY c.citta", m: 'La media è giusta, ma in ore. Qui la consegna la chiede in minuti.' },
          { sql: "SELECT c.citta, SEC_TO_TIME(AVG(TIME_TO_SEC(TIMEDIFF(v.arrivo_effettivo, v.partenza_effettiva)))) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.partenza_effettiva)=8 AND YEAR(v.partenza_effettiva)=YEAR(CURDATE()) GROUP BY c.citta", m: 'La media è giusta, scritta in ore e minuti. Qui la consegna la chiede in minuti.' },
          { sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c LEFT JOIN viaggio v ON v.id_collegamento=c.id_collegamento AND MONTH(v.partenza_effettiva)=8 AND YEAR(v.partenza_effettiva)=YEAR(CURDATE()) WHERE c.verso='andata' GROUP BY c.citta", m: 'Compaiono anche le città senza viaggi in agosto, con la media vuota. Va bene: «per ciascuna città collegata» si può leggere così.' },
          { varianti: [{ se: { agosto: 'partenza' }, togli: true }], sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.arrivo_effettivo)=8 AND YEAR(v.arrivo_effettivo)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Hai usato il mese di arrivo. Si può fare, ma è una scelta: scrivila tra le ipotesi.' } ],
        diagnosi: [
          { solo: { agosto: 'partenza' }, sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.arrivo_effettivo)=8 AND YEAR(v.arrivo_effettivo)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Hai usato il mese di arrivo, ma avevi deciso di guardare la partenza. Cambia la query o l’ipotesi.' },
          { solo: { agosto: 'partenza' }, sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE MONTH(v.partenza_effettiva)=8 AND YEAR(v.partenza_effettiva)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Nella media ci sono anche i viaggi di ritorno. Rileggi la fine della richiesta.' },
          { solo: { agosto: 'arrivo' }, sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE MONTH(v.arrivo_effettivo)=8 AND YEAR(v.arrivo_effettivo)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Nella media ci sono anche i viaggi di ritorno. Rileggi la fine della richiesta.' },
          { sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.partenza_effettiva)=8 GROUP BY c.citta", m: 'Ci sono anche i viaggi di agosto dell’anno scorso. Come indichi l’anno corrente?' },
          { sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.arrivo_effettivo)=8 GROUP BY c.citta", m: 'Ci sono anche i viaggi di agosto dell’anno scorso. Come indichi l’anno corrente?' },
          { sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' GROUP BY c.citta", m: 'Ci sono i viaggi di tutti i mesi. Dove controlli agosto?' },
          { solo: { agosto: 'partenza' }, sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.partenza_effettiva)=8 AND YEAR(v.partenza_effettiva)=YEAR(CURDATE()) GROUP BY c.id_collegamento, c.citta", m: 'Parigi compare due volte, una per il venerdì e una per il mercoledì. Per che cosa raggruppi?' },
          { solo: { agosto: 'arrivo' }, sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.arrivo_effettivo)=8 AND YEAR(v.arrivo_effettivo)=YEAR(CURDATE()) GROUP BY c.id_collegamento, c.citta", m: 'Parigi compare due volte, una per il venerdì e una per il mercoledì. Per che cosa raggruppi?' },
          { solo: { agosto: 'partenza' }, sql: "SELECT c.citta, SUM(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.partenza_effettiva)=8 AND YEAR(v.partenza_effettiva)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Hai sommato le durate. Quale funzione calcola la media?' },
          { solo: { agosto: 'arrivo' }, sql: "SELECT c.citta, SUM(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.arrivo_effettivo)=8 AND YEAR(v.arrivo_effettivo)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Hai sommato le durate. Quale funzione calcola la media?' },
          { solo: { agosto: 'partenza' }, sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(HOUR, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.partenza_effettiva)=8 AND YEAR(v.partenza_effettiva)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Con HOUR ogni durata perde i minuti: 15 ore e mezza diventano 15. Calcola in minuti.' },
          { solo: { agosto: 'arrivo' }, sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(HOUR, v.partenza_effettiva, v.arrivo_effettivo)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.arrivo_effettivo)=8 AND YEAR(v.arrivo_effettivo)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Con HOUR ogni durata perde i minuti: 15 ore e mezza diventano 15. Calcola in minuti.' },
          { solo: { agosto: 'partenza' }, sql: "SELECT c.citta, AVG(HOUR(v.arrivo_effettivo)-HOUR(v.partenza_effettiva)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.partenza_effettiva)=8 AND YEAR(v.partenza_effettiva)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Hai sottratto solo le ore: se il viaggio passa la mezzanotte il risultato è negativo. Serve una differenza tra date complete.' },
          { solo: { agosto: 'arrivo' }, sql: "SELECT c.citta, AVG(HOUR(v.arrivo_effettivo)-HOUR(v.partenza_effettiva)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.arrivo_effettivo)=8 AND YEAR(v.arrivo_effettivo)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Hai sottratto solo le ore: se il viaggio passa la mezzanotte il risultato è negativo. Serve una differenza tra date complete.' },
          { solo: { agosto: 'partenza' }, sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.arrivo_effettivo, v.partenza_effettiva)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.partenza_effettiva)=8 AND YEAR(v.partenza_effettiva)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Le durate sono negative: i due momenti sono scambiati. In TIMESTAMPDIFF prima va l’inizio, poi la fine.' },
          { solo: { agosto: 'arrivo' }, sql: "SELECT c.citta, AVG(TIMESTAMPDIFF(MINUTE, v.arrivo_effettivo, v.partenza_effettiva)) FROM collegamento c JOIN viaggio v ON v.id_collegamento=c.id_collegamento WHERE c.verso='andata' AND MONTH(v.arrivo_effettivo)=8 AND YEAR(v.arrivo_effettivo)=YEAR(CURDATE()) GROUP BY c.citta", m: 'Le durate sono negative: i due momenti sono scambiati. In TIMESTAMPDIFF prima va l’inizio, poi la fine.' }
        ],
        aiuti: ['La durata è la differenza tra arrivo e partenza effettivi. Cerca una funzione che la dia in minuti.', 'Le condizioni sono nel WHERE: verso, mese con MONTH, anno con YEAR. L’anno corrente si ricava da CURDATE().', 'Collega collegamento e viaggio, filtra, raggruppa per città e applica AVG a TIMESTAMPDIFF(MINUTE, partenza, arrivo).'],
        soluzioneSql: `SELECT c.citta,
       AVG(TIMESTAMPDIFF(MINUTE, v.partenza_effettiva,
                                 v.arrivo_effettivo)) AS durata_media
FROM collegamento c
JOIN viaggio v ON v.id_collegamento = c.id_collegamento
WHERE c.verso = 'andata'
  AND MONTH(v.partenza_effettiva) = 8
  AND YEAR(v.partenza_effettiva) = YEAR(CURDATE())
GROUP BY c.citta;`,
        commento: '<p>Si raggruppa per città e non per collegamento, perché la stessa città può averne più di uno. Le città senza viaggi in agosto non compaiono: se le vuoi mostrare, usa un LEFT JOIN e sposta le condizioni sulla data nell’ON.</p>' },

      { id: 'pagina', tipo: 'php', nome: 'Pagina PHP', dove: 'fidelizzare',
        piano: [
          ['due momenti', 'La stessa pagina prima mostra il modulo, poi riceve i dati. Come capisci in quale momento sei?'],
          ['che cosa controlli', 'Il browser può inviare qualunque cosa. Quali campi devono essere pieni, e quale deve avere una forma precisa?'],
          ['la password', 'Se qualcuno copia il database, che cosa deve trovare al posto delle password?'],
          ['l’email già usata', 'Anna si registra due volte. Chi se ne accorge? Che cosa legge Anna?'],
          ['il consenso', 'Una casella non spuntata che cosa invia? Che cosa salvi in quel caso?'],
          ['prova', 'Esegui la pagina con ognuna delle situazioni qui sopra, poi premi Verifica.'] ], pagina: 'registrazione.php',
        consegna: 'Quesito 1. Scrivi registrazione.php: mostra il modulo, controlla i dati e salva il cliente. Riceve con POST nome, cognome, email, password, data_nascita, nucleo e consenso.',
        casi: [
          { t: 'Prima apertura', d: 'Un visitatore apre la pagina: deve vedere il modulo', get: {} },
          { t: 'Marta si registra', d: 'Marta invia tutti i dati e accetta le offerte', get: {}, post: { nome: "Marta", cognome: "Riva", email: "marta@esempio.it", password: "girasole88", data_nascita: "1990-04-12", nucleo: "famiglia", consenso: "1" } },
          { t: 'Email già usata', d: 'Qualcuno si registra con l’email di Anna, che è già cliente', get: {}, post: { nome: "Anna", cognome: "Bianchi", email: "anna@esempio.it", password: "girasole88", data_nascita: "1990-04-12", nucleo: "famiglia", consenso: "1" } },
          { t: 'Email sbagliata', d: 'Marta scrive un’email senza chiocciola', get: {}, post: { nome: "Marta", cognome: "Riva", email: "marta.esempio.it", password: "girasole88", data_nascita: "1990-04-12", nucleo: "famiglia", consenso: "1" } }
        ],
        prove: [
          { t: 'Prima apertura', get: {}, cerca: ['<form', 'email', 'password'], m: 'Alla prima apertura deve comparire il modulo, con i campi email e password. In questo momento non è ancora arrivato niente.' },
          { t: 'Marta si registra', get: {}, post: { nome: "Marta", cognome: "Riva", email: "marta@esempio.it", password: "girasole88", data_nascita: "1990-04-12", nucleo: "famiglia", consenso: "1" }, controllo: "SELECT nome, cognome, email, data_nascita, nucleo, consenso_marketing FROM cliente WHERE id_cliente > 2", atteso: [['Marta', 'Riva', 'marta@esempio.it', '1990-04-12', 'famiglia', '1']], m: 'Marta ha inviato dati validi, ma nella tabella cliente non c’è una riga con tutti i suoi dati. Controlla l’INSERT e i nomi dei campi.' },
          { t: 'Password', get: {}, post: { nome: "Marta", cognome: "Riva", email: "marta@esempio.it", password: "girasole88", data_nascita: "1990-04-12", nucleo: "famiglia", consenso: "1" }, controllo: "SELECT COUNT(*) FROM cliente WHERE id_cliente > 2 AND password_hash LIKE '$%' AND LENGTH(password_hash) >= 60", atteso: [['1']], m: 'La password deve essere salvata con password_hash(): chi legge il database non deve poterla usare.' },
          { t: 'Email già usata', get: {}, post: { nome: "Anna", cognome: "Bianchi", email: "anna@esempio.it", password: "girasole88", data_nascita: "1990-04-12", nucleo: "famiglia", consenso: "1" }, gestisci: true, controllo: "SELECT COUNT(*) FROM cliente", atteso: [['2']], m: 'L’email di Anna è già registrata. La pagina deve spiegarlo con un messaggio, senza interrompersi e senza salvare una seconda riga.' },
          { t: 'Email sbagliata', get: {}, post: { nome: "Marta", cognome: "Riva", email: "marta.esempio.it", password: "girasole88", data_nascita: "1990-04-12", nucleo: "famiglia", consenso: "1" }, controllo: "SELECT COUNT(*) FROM cliente", atteso: [['2']], m: 'È stata salvata un’email senza chiocciola. Il controllo nel browser si può saltare: ripetilo sul server.' },
          { t: 'Nome vuoto', get: {}, post: { nome: " ", cognome: "Riva", email: "marta@esempio.it", password: "girasole88", data_nascita: "1990-04-12", nucleo: "famiglia", consenso: "1" }, controllo: "SELECT COUNT(*) FROM cliente", atteso: [['2']], m: 'È stato salvato un cliente senza nome. Uno spazio non basta: usa trim prima di controllare.' },
          { t: 'Senza consenso', get: {}, post: { nome: "Marta", cognome: "Riva", email: "marta@esempio.it", password: "girasole88", data_nascita: "1990-04-12", nucleo: "famiglia" }, controllo: "SELECT consenso_marketing FROM cliente WHERE id_cliente > 2", atteso: [['0']], m: 'Chi non spunta la casella deve potersi registrare lo stesso, con il consenso a 0. Le offerte si mandano solo a chi ha detto sì.' },
          { t: 'Cognome con apostrofo', get: {}, post: { nome: "Marta", cognome: "D'Angelo", email: "marta@esempio.it", password: "girasole88", data_nascita: "1990-04-12", nucleo: "famiglia", consenso: "1" }, attacco: true, controllo: "SELECT cognome FROM cliente WHERE id_cliente > 2", atteso: [["D'Angelo"]], m: 'Il cognome D’Angelo contiene un apostrofo e rompe la query. Non incollare i dati nel comando: usa una query preparata.' },
          { t: 'Nome con un tag', get: {}, post: { nome: "<u>Marta</u>", cognome: "Riva", email: "marta.esempio.it", password: "girasole88", data_nascita: "1990-04-12", nucleo: "famiglia", consenso: "1" }, grezzo: '<u>Marta', m: 'Se rimostri nel modulo ciò che è stato scritto, passalo a htmlspecialchars: qui un tag è arrivato nella pagina così com’è.' }
        ],
        messaggi: {
          manca: 'nella pagina manca qualcosa.', valori: 'nella pagina manca un valore.',
          ok: 'Il cliente viene salvato una volta sola, con la password protetta e il consenso che ha dato.'
        },
        aiuti: ['La struttura: se la richiesta è POST controlla e salva, poi in ogni caso mostra la pagina.', 'Per i controlli: trim per i testi, filter_var con FILTER_VALIDATE_EMAIL per l’email, password_hash per la password.', 'Per l’email doppia ci sono due strade: una SELECT prima dell’INSERT, oppure un try/catch sull’errore del vincolo UNIQUE.'],
        premessa: 'Una pagina completa, in PHP. La stessa pagina mostra il modulo, controlla i dati e salva il cliente.',
        soluzioneCodice: `<?php
// registrazione.php: modulo e salvataggio nella stessa pagina
$errori = []; $fatto = false;
$campi = ['nome', 'cognome', 'email', 'data_nascita', 'nucleo'];
$v = [];
foreach ($campi as $c) $v[$c] = trim($_POST[$c] ?? '');
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $password = $_POST['password'] ?? '';
    if ($v['nome'] === '' || $v['cognome'] === '')
        $errori[] = 'Scrivi nome e cognome.';
    if (!filter_var($v['email'], FILTER_VALIDATE_EMAIL))
        $errori[] = 'L\\'email non è valida.';
    if (strlen($password) < 8)
        $errori[] = 'La password deve avere almeno 8 caratteri.';
    if (!strtotime($v['data_nascita'])) $errori[] = 'Scrivi la data di nascita.';
    if (!in_array($v['nucleo'], ['solo', 'coppia', 'famiglia'], true))
        $errori[] = 'Scegli con chi viaggi.';
    if (!$errori) {
        $pdo = new PDO('mysql:host=localhost;dbname=city2city;charset=utf8mb4',
            'utente', 'password', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        try {
            $query = $pdo->prepare('INSERT INTO cliente (nome, cognome, email,
                    password_hash, data_nascita, nucleo, consenso_marketing)
                VALUES (?, ?, ?, ?, ?, ?, ?)');
            $query->execute([$v['nome'], $v['cognome'], $v['email'],
                password_hash($password, PASSWORD_DEFAULT), $v['data_nascita'],
                $v['nucleo'], isset($_POST['consenso']) ? 1 : 0]);
            $fatto = true;
        } catch (PDOException $e) {
            if ($e->getCode() != 23000) throw $e; // non è il vincolo UNIQUE
            $errori[] = 'Questa email è già registrata.';
        }
    }
}
?>
<h1>Registrati</h1>
<?php if ($fatto): ?>
<p>Benvenuto, <?= htmlspecialchars($v['nome']) ?>! Ora puoi accedere.</p>
<?php else: ?>
<?php foreach ($errori as $e): ?><p><?= htmlspecialchars($e) ?></p><?php endforeach; ?>
<form method="post">
  <p><label>Nome <input name="nome" required
      value="<?= htmlspecialchars($v['nome']) ?>"></label></p>
  <p><label>Cognome <input name="cognome" required
      value="<?= htmlspecialchars($v['cognome']) ?>"></label></p>
  <p><label>Email <input type="email" name="email" required
      value="<?= htmlspecialchars($v['email']) ?>"></label></p>
  <p><label>Password <input type="password" name="password"
      minlength="8" required></label></p>
  <p><label>Data di nascita <input type="date" name="data_nascita" required
      value="<?= htmlspecialchars($v['data_nascita']) ?>"></label></p>
  <p><label>Viaggio <select name="nucleo">
    <option value="solo">da solo</option>
    <option value="coppia">in coppia</option>
    <option value="famiglia">con la famiglia</option>
  </select></label></p>
  <p><label><input type="checkbox" name="consenso" value="1">
    Voglio ricevere offerte adatte a me</label></p>
  <button>Registrati</button>
</form>
<?php endif; ?>`,
        commento: '<p>Qui la pagina gira su un database di prova. Sul server cambi solo i dati della connessione. La casella del consenso non è già spuntata: per la legge il cliente deve dire sì con un gesto suo. Interessi e altri dati per il marketing sono nel PDF della soluzione.</p>' }
    ]},

    { nome: 'Consigli', attivita: [
      { id: 'quesiti', tipo: 'quesiti', nome: 'Scegli i quesiti', quanti: 2, guidata: true, unita: 'Quesito',
        guida: 'Leggilo tutto e conta quante cose chiede. Poi di’ con sincerità come ti senti.',
        sento: ['Lo so fare', 'Ho dubbi', 'Non saprei iniziare'],
        consegna: 'Nella seconda parte se ne svolgono due su quattro. Leggili tutti, poi scegli.',
        voci: [
          { n: '1', testo: 'In relazione al tema proposto nella prima parte, si supponga che la compagnia “City2City” desideri attivare con i propri clienti operazioni di marketing non convenzionale, che tengano conto di fattori come stile di vita, interessi, realtà famigliare, eccetera. Il candidato a tale scopo: a. integri la base di dati sviluppata nella prima parte inserendo opportunamente un’entità “Cliente”; b. ne definisca gli attributi utili alle operazioni di marketing ipotizzate, motivando le scelte fatte, e ne derivi lo schema logico; c. infine sviluppi le pagine web necessarie alla registrazione di un nuovo cliente, in un linguaggio di programmazione a propria scelta.',
            t: 'Entità Cliente e registrazione', c: 'Il punto c l’hai già provato in «Pagina PHP». Le richieste però sono tre: servono anche lo schema con «Cliente» collegato ai viaggi e il perché di ogni attributo. È il più lungo, ma riusa il tuo lavoro.' },
          { n: '2', testo: 'Il candidato, dopo aver illustrato le motivazioni che spingono un’azienda di medie-piccole dimensioni ad utilizzare sistemi in rete, esponga le problematiche relative alla progettazione e realizzazione delle infrastrutture hardware e della dotazione software per i servizi che si intendono attivare, anche con riferimento all’impatto sotto il profilo organizzativo.',
            t: 'Rete per una piccola azienda', c: 'Chiede motivi, hardware, software e impatto sul lavoro delle persone: quattro parti. L’ultima è quella che si dimentica. Un’azienda inventata, con numeri precisi, aiuta a non restare nel generico.' },
          { n: '3', testo: 'Il candidato illustri la filosofia progettuale ed i principali moduli dei sistemi ERP, approfondendo in particolare un modulo di sua conoscenza, anche evidenziandone le funzionalità, il campo di applicazione, l’integrazione con gli altri moduli.',
            t: 'Sistemi ERP e un modulo', c: 'Conviene se conosci bene almeno un modulo, per esempio magazzino o vendite. Metà della risposta è quel modulo: se lo sai solo nominare, scegli altro.' },
          { n: '4', testo: 'Nel Sistema Sanitario Nazionale è stata di recente attuata la dematerializzazione delle prescrizioni di farmaci ai pazienti. Il sistema prevede che il medico, anziché produrre una ricetta cartacea con i farmaci prescritti al paziente, registri la prescrizione su un portale dedicato, inclusa la segnalazione di situazioni che comportino l’esenzione dal ticket, e consegni al paziente un promemoria contenente anche il codice della prescrizione. Con tale codice il paziente può ritirare il farmaco presso qualsiasi farmacia. A partire da tale esemplificazione, il candidato illustri come le tecnologie informatiche stanno cambiando il rapporto tra cittadini e Pubblica Amministrazione e l’efficienza dei servizi da essa forniti; discuta quindi gli aspetti di riservatezza nel trattamento dei dati, compresi quelli sensibili, e i sistemi oggi disponibili per garantire la sicurezza della loro trasmissione e conservazione.',
            t: 'Ricetta elettronica e dati sanitari', c: 'Il testo è lungo, ma la ricetta è solo l’esempio di partenza. Le cose da discutere sono tre: servizi digitali, riservatezza e sicurezza. Conviene se sai spiegare cifratura e regole sui dati personali.' }
        ],
        aiuti: ['Leggi tutti e quattro i quesiti prima di iniziare la prima parte: il primo riusa il tuo schema.', 'Conta quante cose chiede ogni quesito: codice, spiegazione, norme, motivazione.', 'Un quesito di teoria e uno pratico bilanciano il rischio.'] },
      { id: 'tempo', tipo: 'tempo', nome: 'Il tempo',
        piano: [
          ['parti dalla fine', 'Quanto tieni per rileggere? Fissalo subito: è la prima cosa che si sacrifica.'],
          ['il punto che ruba tempo', 'Il punto 1 è una discussione aperta: potresti scrivere per due ore. Quanti minuti gli dai al massimo?'],
          ['distribuisci il resto', 'In quale parte sei più lento? Arriva a 6 ore, poi premi Verifica.'] ],
        consegna: 'Hai 6 ore. Distribuisci i minuti e verifica se il piano regge.',
        voci: [
          { t: 'Lettura e scelta dei quesiti', v: 25, min: 15, m: 'I quesiti sono lunghi quanto la traccia: con meno di 15 minuti rischi di scegliere male.' },
          { t: 'Aree e tecnologie', v: 50, min: 30, m: 'Il punto 1 chiede sia le aree sia le tecnologie: in meno di 30 minuti ne resta fuori una.' },
          { t: 'Analisi e schema E-R', v: 75, min: 45, m: 'Lo schema regge tutto il resto: se confondi collegamento e viaggio, anche le query sono sbagliate.' },
          { t: 'Schema logico', v: 30, min: 15, m: 'Lo schema logico è un punto a parte della traccia: non saltarlo.' },
          { t: 'Due query SQL', v: 40, min: 20, m: 'Le query sono solo due, ma lavorare con date e ore chiede attenzione: lasciale almeno 20 minuti in tutto.' },
          { t: 'Due quesiti', v: 115, min: 70, m: 'I quesiti da svolgere sono due e chiedono molto testo o pagine intere: calcola almeno 35 minuti ciascuno.' },
          { t: 'Rilettura', v: 25, min: 15, m: 'Lascia almeno 15 minuti per rileggere: è il momento in cui si trovano le richieste dimenticate.' }
        ],
        aiuti: ['La prima parte non chiede i CREATE TABLE né il sito: non scriverli ti fa guadagnare tempo.', 'Per il punto 1 una tabella con area, attività e tecnologia fa risparmiare molte frasi.', 'I minuti proposti nella soluzione sono un esempio, non una regola.'] },
      { id: 'valuta', tipo: 'valuta', nome: 'Rileggi il lavoro', guidata: true, unita: 'Indicatore',
        guida: 'Pensa a questa prova, non a come vai di solito. Che cosa risponderesti alla commissione?',
        consegna: 'Nel 2016 la valutazione era diversa. Qui trovi quattro indicatori come quelli usati oggi: dove pensi di essere?',
        livelli: ['Da rivedere', 'Quasi', 'Sicuro'],
        voci: [
          { t: 'Conoscenze', dove: 'tecnologie',
            prova: 'Spiega a voce, in un minuto, che cosa fanno browser, server web e database quando un cliente prenota.',
            p: 4, d: 'So spiegare le aree di un’azienda, le tecnologie che ho proposto e le funzioni SQL sulle date.', c: 'Riapri «Aree e tecnologie» e riscrivi con parole tue le spiegazioni che non ricordavi.' },
          { t: 'Analisi del caso e scelte', dove: 'viaggio',
            prova: 'Spiega a un compagno la differenza tra collegamento e viaggio con un esempio.',
            p: 6, d: 'Ogni ipotesi è scritta e motivata, e lo schema la rispetta.', c: 'Torna a «Le tue ipotesi»: per ognuna aggiungi un «perché».' },
          { t: 'Completezza e correttezza', dove: 'er',
            prova: 'Scorri la traccia dal punto 1 al punto 4: sai dire dove hai risposto a ognuno?',
            p: 6, d: 'Ho risposto a tutti i punti da 1 a 4 e le query danno il risultato atteso.', c: 'Rileggi i punti da 1 a 4 nella traccia e spunta quelli davvero completi.' },
          { t: 'Capacità di argomentare', dove: 'aree',
            prova: 'Scegli un’area e di’ a voce perché le serve proprio quella tecnologia. Ti fermi da qualche parte?',
            p: 4, d: 'Chi legge capisce le mie scelte senza chiedermi nulla.', c: 'Per ogni tecnologia del punto 1 aggiungi una frase che comincia con «serve perché».' }
        ],
        aiuti: ['I punti in gioco sono 20 in tutto. Dieci riguardano argomentazione e scelte motivate.', 'Rileggi come se fossi la commissione: che cosa chiederesti all’orale?', 'Copia il riepilogo e confrontalo con quello di un compagno.'] }
    ]}
  ],

  schemaSql: `
CREATE TABLE collegamento (id_collegamento INTEGER PRIMARY KEY, citta VARCHAR(50) NOT NULL, giorno_settimana VARCHAR(10) NOT NULL, ora_partenza TIME NOT NULL, ora_arrivo TIME NOT NULL, verso VARCHAR(7) NOT NULL CHECK (verso IN ('andata','ritorno')));
CREATE TABLE autobus (id_autobus INTEGER PRIMARY KEY, targa VARCHAR(10) NOT NULL UNIQUE, modello VARCHAR(50) NOT NULL, posti INT NOT NULL CHECK (posti > 0), comfort VARCHAR(20) NOT NULL);
CREATE TABLE personale (id_personale INTEGER PRIMARY KEY, nome VARCHAR(50) NOT NULL, cognome VARCHAR(50) NOT NULL, ruolo VARCHAR(25) NOT NULL);
CREATE TABLE viaggio (id_viaggio INTEGER PRIMARY KEY, id_collegamento INT NOT NULL REFERENCES collegamento(id_collegamento), id_autobus INT NOT NULL REFERENCES autobus(id_autobus), partenza_effettiva DATETIME NOT NULL, arrivo_effettivo DATETIME, passeggeri INT NOT NULL CHECK (passeggeri >= 0));
CREATE TABLE impiego (id_viaggio INT NOT NULL REFERENCES viaggio(id_viaggio), id_personale INT NOT NULL REFERENCES personale(id_personale), PRIMARY KEY (id_viaggio, id_personale));
CREATE TABLE cliente (id_cliente INTEGER PRIMARY KEY, nome VARCHAR(50) NOT NULL, cognome VARCHAR(50) NOT NULL, email VARCHAR(100) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL, data_nascita DATE NOT NULL, nucleo VARCHAR(10) NOT NULL, consenso_marketing INT NOT NULL);
INSERT INTO collegamento VALUES (1,'Parigi','venerdì','18:00','10:00','andata'),(2,'Parigi','domenica','17:00','09:00','ritorno'),(3,'Vienna','sabato','07:00','19:00','andata'),(4,'Vienna','lunedì','07:00','19:00','ritorno'),(5,'Parigi','mercoledì','18:00','10:00','andata'),(6,'Monaco','giovedì','08:00','18:00','andata'),(7,'Praga','domenica','20:00','12:00','andata');
INSERT INTO autobus VALUES (1,'AA100AA','Gran Turismo 50',50,'standard'),(2,'BB200BB','Gran Turismo 40',40,'superiore');
INSERT INTO personale VALUES (1,'Marta','Riva','autista principale'),(2,'Luca','Neri','secondo autista'),(3,'Sara','Gallo','assistente di viaggio');
INSERT INTO cliente VALUES (1,'Anna','Bianchi','anna@esempio.it','x','1988-02-10','coppia',1),(2,'Ugo','Serra','ugo@esempio.it','x','1975-11-03','solo',0);`,
  datiQuery: `
INSERT INTO viaggio VALUES
(1,1,1,'2016-07-01 18:05:00','2016-07-02 10:20:00',41),
(2,1,1,'2016-08-05 18:00:00','2016-08-06 10:00:00',48),
(3,1,1,'2016-08-12 18:10:00','2016-08-13 11:10:00',50),
(4,5,2,'2016-08-31 18:00:00','2016-09-01 09:30:00',37),
(5,2,1,'2016-08-07 17:00:00','2016-08-08 09:45:00',44),
(6,3,2,'2016-08-06 07:00:00','2016-08-06 19:00:00',35),
(7,3,2,'2016-08-20 07:15:00','2016-08-20 20:05:00',40),
(8,4,2,'2016-08-08 07:00:00','2016-08-08 18:40:00',29),
(9,1,1,'2015-08-07 18:00:00','2015-08-08 12:00:00',46),
(10,6,2,'2016-07-14 08:00:00','2016-07-14 18:00:00',33),
(11,1,1,'2016-09-09 18:00:00','2016-09-10 10:00:00',39),
(12,7,2,'2016-07-31 20:00:00','2016-08-01 12:00:00',31),
(13,5,2,'2016-08-24 18:00:00','2016-08-25 10:15:00',36);
INSERT INTO impiego VALUES (1,1),(1,2),(1,3),(2,1),(2,2),(2,3);`,
  /* Secondo controllo con dati diversi: smaschera le risposte scritte a mano. */
  varianteSql: `
INSERT INTO viaggio VALUES (16,3,2,'2016-08-27 07:00:00','2016-08-27 19:30:00',38),(14,1,1,'2016-08-19 18:00:00','2016-08-20 10:30:00',47),(15,5,1,'2016-07-20 18:00:00','2016-07-21 10:00:00',42);`
};
