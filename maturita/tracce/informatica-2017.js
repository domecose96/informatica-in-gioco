/* Contenuti della prova. Qui non c'è codice del percorso: solo testo, risposte e controlli.
   Marcatori nel testo: {e:id|parole} entità, {a:…} attributo, {v:…} vincolo, {r:…} richiesta.
   La prima parte non chiede i CREATE TABLE: mancano quindi «Quali tabelle?» e «Tabelle». */
(window.TRACCE = window.TRACCE || {})['informatica-2017'] = {
  id: 'informatica-2017',
  titolo: 'Informatica 2017',
  sottotitolo: 'Una piattaforma di car pooling',
  codice: 'I044',
  minuti: 360,
  fonte: 'Ministero dell’istruzione, dell’università e della ricerca, esame di Stato 2017, sessione ordinaria, codice I044.',

  testo: [
    { t: 'Un’azienda start-up vuole costruire una piattaforma Web che consenta il car pooling tra viaggiatori sul territorio nazionale, con l’obiettivo di diffondere l’uso di una mobilità flessibile e personalizzata in termini di percorsi e costi.' },
    { t: 'Gli utenti della piattaforma possono essere di {v:due-tipi|due tipi}: {e:autista|utenti-autisti} (coloro che offrono un passaggio con la propria macchina) e {e:passeggero|utenti-passeggeri} (coloro che usufruiscono del passaggio).' },
    { t: 'Gli {e:autista|autisti} devono registrarsi sul sito ed inserire i propri dati: generalità, {a:patente|numero e scadenza patente di guida}, {a:auto|dati dell’automobile utilizzata}, recapito telefonico, email, {a:foto|fotografia}.' },
    { t: 'Per ogni {e:viaggio|viaggio} che {v:offre|intendono condividere}, gli autisti devono indicare {a:tratta|città di partenza, città di destinazione}, {a:quando|data ed ora di partenza}, {a:contributo|contributo economico} richiesto ad ogni passeggero, {a:durata|tempi di percorrenza stimati}. È responsabilità dell’autista, mano a mano che accetterà passeggeri per un certo viaggio, {v:chiuse|dichiarare chiuse le prenotazioni} per quel viaggio, utilizzando un’apposita funzione sul portale.' },
    { t: 'L’{e:passeggero|utente-passeggero} si deve registrare sulla piattaforma, indicando cognome e nome, {a:documento|documento di identità}, recapito telefonico ed email. La piattaforma fornisce ai passeggeri la possibilità di indicare città di partenza e di destinazione e data desiderata; presenta quindi {r:elenco-viaggi|un elenco di viaggi} (per cui non siano ancora chiuse le prenotazioni), ciascuno con le caratteristiche dell’autista e le modalità del viaggio stesso inserite dall’autista (orario, eventuali {a:soste|soste previste} alle stazioni di servizio, possibilità di caricare bagaglio o animali, …).' },
    { t: 'Il passeggero sceglie quindi il viaggio desiderato con il corrispondente autista, anche esaminando il {r:voto-medio|voto medio} e i giudizi dei feedback assegnati tramite la piattaforma dai precedenti passeggeri all’autista stesso, e {v:prenota|si prenota}. Le informazioni sul passeggero vengono inviate per email dalla piattaforma all’autista scelto, il quale può consultare sul portale il {r:voto-medio|voto medio} e i giudizi dei feedback ricevuti dal passeggero da parte di precedenti autisti e {v:accetta|decidere se accettarlo o meno}. Il passeggero di conseguenza riceverà una email di accettazione o di rifiuto della {e:prenotazione|prenotazione} effettuata, contenente, in caso di accettazione, un promemoria con città di partenza e destinazione, data e orario del viaggio, dati dell’autista e della sua automobile.' },
    { t: '{v:dopo|A viaggio effettuato}, il passeggero può inserire {e:feedback|un feedback} sull’autista, espresso sia in forma di {a:voto|voto numerico} che di {a:giudizio|giudizio discorsivo}. A sua volta, {v:doppio|l’autista può inserire un feedback sul passeggero}, espresso sia in forma di {a:voto|voto numerico} che di {a:giudizio|giudizio discorsivo}. Sia i voti medi che i singoli giudizi dei feedback ricevuti da ciascun autista sono disponibili ai passeggeri; analogamente, sia i voti medi che i singoli giudizi dei feedback ricevuti da ciascun passeggero sono disponibili agli autisti.' },
    { t: 'Il candidato, fatte le opportune {r:ipotesi|ipotesi aggiuntive}, sviluppi:' },
    { n: '1.', t: 'un’analisi della realtà di riferimento, giungendo alla definizione di uno {r:er|schema concettuale} della base di dati che, a suo {r:motivato|motivato giudizio}, sia idoneo a gestire la realtà presentata;' },
    { n: '2.', t: 'il relativo {r:logico|schema logico};' },
    { n: '3.', t: 'le seguenti interrogazioni espresse in linguaggio SQL:' },
    { n: 'a)', t: 'data una città di partenza, una di arrivo e una data, {r:qa|elencare gli autisti che propongono un viaggio corrispondente} con prenotazioni non ancora chiuse, in ordine crescente di orario, riportando i dati dell’auto e il contributo economico richiesto;' },
    { n: 'b)', t: 'dato {a:codice|il codice di una prenotazione} accettata, {r:qb|estrarre i dati necessari per predisporre l’email di promemoria} da inviare all’utente passeggero;' },
    { n: 'c)', t: 'dato un certo viaggio, consentire all’autista di valutare le caratteristiche dei passeggeri visualizzando {r:qc|l’elenco di coloro che lo hanno prenotato}, con il voto medio dei feedback ricevuti da ciascun passeggero, presentando {v:sopra-soglia|solo i passeggeri che hanno voto medio superiore ad un valore} indicato dall’autista;' },
    { n: '4.', t: 'il {r:progetto-web|progetto di massima della struttura funzionale} dell’applicazione Web, realizzando, con appropriati linguaggi a scelta sia lato client che lato server, {r:codice-web|un segmento significativo dell’applicazione} che consente l’interazione con la base di dati.' }
  ],

  bersagli: {
    'due-tipi': 'Quanti ruoli diversi ci sono sulla piattaforma?',
    autista: 'Chi mette a disposizione la macchina?',
    passeggero: 'Chi cerca un posto in macchina?',
    patente: 'Quali dati servono per sapere se una persona può guidare?',
    auto: 'Oltre ai dati della persona, che cosa deve descrivere chi guida?',
    foto: 'Che cosa aiuta il passeggero a riconoscere chi lo viene a prendere?',
    viaggio: 'Che cosa mette in comune chi guida con chi cerca un passaggio?',
    offre: 'Quale verbo collega chi guida a ciò che offre?',
    tratta: 'Da dove si parte e dove si arriva: dove è scritto?',
    quando: 'Quali dati dicono in che momento si parte?',
    contributo: 'Quanto costa il passaggio? Di chi è questo dato?',
    durata: 'Come fa il passeggero a sapere a che ora arriverà?',
    chiuse: 'Che cosa succede quando chi guida non vuole altre richieste?',
    documento: 'Quale dato si chiede solo a chi viaggia come ospite?',
    'elenco-viaggi': 'Dopo la ricerca, che cosa deve mostrare la piattaforma?',
    soste: 'Quali particolari di un viaggio può aggiungere chi guida?',
    'voto-medio': 'Quale numero aiuta a scegliere, senza leggere tutti i giudizi?',
    prenota: 'Quale verbo collega chi viaggia al passaggio scelto?',
    accetta: 'Una richiesta è subito confermata? Chi decide?',
    prenotazione: 'Che cosa viene accettato o rifiutato?',
    dopo: 'In quale momento si può lasciare un parere?',
    feedback: 'Che cosa si lascia alla fine del viaggio?',
    doppio: 'Dopo un viaggio giudica una persona sola?',
    voto: 'Da quali due parti è formato un parere?',
    giudizio: 'Da quali due parti è formato un parere?',
    ipotesi: 'Che cosa puoi aggiungere tu quando il testo non basta?',
    er: 'Qual è il primo prodotto da consegnare?',
    motivato: 'Basta disegnare lo schema o devi anche spiegare le scelte?',
    logico: 'Che cosa viene subito dopo il disegno?',
    qa: 'La prima interrogazione chiede viaggi qualunque o con caratteristiche precise?',
    codice: 'Come si riconosce una singola richiesta di passaggio, nella seconda interrogazione?',
    qb: 'A che cosa servono i dati della seconda interrogazione?',
    qc: 'Chi deve comparire nella terza interrogazione?',
    'sopra-soglia': 'La terza interrogazione mostra tutti o applica un limite?',
    'progetto-web': 'Quale parte del punto 4 chiede di descrivere e non di programmare?',
    'codice-web': 'Quale parte del punto 4 chiede codice che parla con il database?'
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
          { t: 'Autista', dove: 'autista', guida: 'Si può contare? Quali informazioni sue bisogna conservare?',
            bene: 'Ha molti dati propri, come la patente, ed esiste anche prima di offrire un viaggio.',
            ok: 'Entità', no: 'Un autista ha dati propri ed esiste anche senza viaggi.' },
          { t: 'Contributo economico', dove: 'contributo', guida: 'È qualcosa a sé o un singolo valore? Cambia da un viaggio all’altro?',
            bene: 'È un singolo valore e descrive il viaggio: lo stesso autista può chiedere cifre diverse.',
            ok: 'Attributo', no: 'È un numero. Di quale oggetto è una caratteristica?' },
          { t: 'Viaggio', dove: 'viaggio', guida: 'Quante informazioni dà il testo su un viaggio?',
            bene: 'Ha tratta, data, orario, contributo e durata, e si collega a chi guida e a chi prenota.',
            ok: 'Entità', no: 'Ha una tratta, una data, un orario e un costo: può essere solo una caratteristica di qualcos’altro?' },
          { t: 'Offrire un viaggio', dove: 'offre', guida: 'È un verbo. Chi offre, e che cosa?',
            bene: 'Collega l’autista ai viaggi che propone.',
            ok: 'Associazione', no: 'È un verbo tra due oggetti che hai già trovato: quali?' },
          { t: 'Città di partenza', dove: 'tratta', guida: 'Il testo dà altre informazioni sulla città, oltre al nome?',
            bene: 'Il testo ne usa solo il nome: descrive il viaggio, come la data.',
            ok: 'Attributo', accetta: { 'Entità': 'Va bene, se vuoi un elenco controllato di città: così nessuno scrive «Milano» in tre modi diversi. Scrivilo tra le ipotesi.' }, no: 'Chiediti che cosa descrive: chi guida, chi viaggia o il viaggio?' },
          { t: 'Prenotazione', dove: 'prenotazione', guida: 'Cerca nella query b come si riconosce una prenotazione.',
            bene: 'Ha un codice, viene accettata o rifiutata, e a viaggio finito ci si collegano i feedback.',
            ok: 'Entità', accetta: { 'Associazione': 'È corretto: collega passeggero e viaggio. Qui però ha un codice e altri dati che dipendono da lei, e trattarla come entità semplifica lo schema.' }, no: 'Ha un codice e può essere accettata o rifiutata: di che cosa si tratta?' },
          { t: 'Documento di identità', dove: 'documento', guida: 'A chi viene chiesto? Serve sapere altro su quel documento?',
            bene: 'È un dato del passeggero, come il telefono e l’email.',
            ok: 'Attributo', no: 'È un’informazione su una persona: quale?' },
          { t: 'Voto di un feedback', dove: 'voto', guida: 'È un numero che qualcuno scrive una volta sola, oppure si ricava da altri dati?',
            bene: 'Lo inserisce una persona e non si ricava da altro: va memorizzato.',
            ok: 'Attributo', no: 'Lo scrive una persona dopo il viaggio. Se non lo conservi, puoi ricostruirlo?' },
          { t: 'Voto medio', dove: 'voto-medio', guida: 'Arriva un nuovo feedback per Rossi. Che cosa succede al suo voto medio?',
            bene: 'Si ottiene dai singoli voti con una query. Salvarlo vorrebbe dire aggiornarlo a ogni feedback.',
            ok: 'Si calcola', no: 'Se un feedback in più cambia questo numero, conviene salvarlo?' }
        ],
        aiuti: ['Un’entità ha dati propri e si può contare: «quanti viaggi ci sono?»', 'Un’associazione è spesso un verbo tra due nomi: chi offre che cosa?', 'Se un valore si ottiene da altri dati con una query, di solito non si memorizza.'] },

      { id: 'aperti', tipo: 'abbina', nome: 'Lo dice o no?', guidata: true, luceDopo: true, unita: 'Domanda', poi: 'Hai trovato i quattro punti aperti: ora decidi tu.',
        consegna: 'Un’ipotesi serve solo dove la traccia tace. Per ogni domanda cerca la risposta nel testo: c’è, o devi deciderla tu?',
        opzioni: ['Lo dice il testo', 'Devo deciderlo io'],
        voci: [
          { t: 'Chi decide quando un viaggio non accetta più prenotazioni?', dove: 'chiuse', guida: 'Cerca di chi è la responsabilità.', ok: 'Lo dice il testo',
            bene: 'È responsabilità dell’autista: usa una funzione del portale. Il calcolo automatico dei posti è chiesto solo in un quesito.', no: 'Rileggi le parole illuminate e l’inizio della frase: chi lo fa?' },
          { t: 'La stessa persona può guidare un giorno e fare la passeggera un altro?', dove: 'due-tipi', guida: 'Il testo parla di due tipi di utenti. Dice anche se si possono sommare?', ok: 'Devo deciderlo io',
            bene: 'Il testo distingue due tipi di utenti, ma non dice che cosa succede a chi è tutti e due. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono quanti tipi ci sono. Dicono anche se una persona può averli tutti e due?' },
          { t: 'Una prenotazione è valida appena viene inviata?', dove: 'accetta', guida: 'Che cosa succede dopo che il passeggero si è prenotato?', ok: 'Lo dice il testo',
            bene: 'No: l’autista decide se accettarla. Ti serve quindi uno stato della prenotazione.', no: 'Rileggi le parole illuminate: che cosa può fare l’autista?' },
          { t: 'Rossi ha due automobili: può usarne una diversa in ogni viaggio?', dove: 'auto', guida: 'Il testo parla dell’automobile. Racconta anche questo caso?', ok: 'Devo deciderlo io',
            bene: 'Il testo parla dell’«automobile utilizzata», ma non dice che cosa fare con chi ne ha più di una. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono che l’auto va descritta. Dicono che cosa fa chi ne ha due?' },
          { t: 'Chi può lasciare un feedback?', dove: 'doppio', guida: 'Rileggi che cosa succede a viaggio finito, fino in fondo.', ok: 'Lo dice il testo',
            bene: 'Tutti e due: il passeggero sull’autista e l’autista sul passeggero.', no: 'Rileggi le parole illuminate e la frase prima: quante persone giudicano?' },
          { t: 'I feedback vanno in una tabella a parte o nella prenotazione?', dove: 'feedback', guida: 'Il testo descrive la realtà. Dice anche come organizzare i dati?', ok: 'Devo deciderlo io',
            bene: 'Il testo dice da che cosa è formato un feedback, non dove conservarlo: è una scelta di progetto. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono che cosa si inserisce. Dicono anche in quale tabella metterlo?' },
          { t: 'Nella query c compare chi ha voto medio uguale al valore indicato?', dove: 'sopra-soglia', guida: 'Una parola della richiesta decide tra «maggiore» e «maggiore o uguale».', ok: 'Lo dice il testo',
            bene: 'La traccia dice «superiore»: chi ha la stessa media resta fuori.', no: 'Rileggi le parole illuminate: «superiore» comprende anche «uguale»?' },
          { t: 'Nella query c compare anche chi è già stato accettato o rifiutato?', dove: 'qc', guida: 'La richiesta parla di chi ha prenotato. Distingue tra le prenotazioni?', ok: 'Devo deciderlo io',
            bene: 'La traccia dice «coloro che lo hanno prenotato» e non parla dello stato. Sarà una tua ipotesi.', no: 'Rileggi le parole illuminate: c’è scritto in quale stato deve essere la prenotazione?' }
        ],
        aiuti: ['Cerca nel testo la parola principale della domanda e rileggi tutta la frase.', 'Parole come «responsabilità», «solo» e «superiore» sono risposte: lì la traccia ha già deciso.', 'Se per rispondere devi aggiungere qualcosa di tuo, è un punto aperto.'] },

      { id: 'scelte', tipo: 'scelte', nome: 'Le tue ipotesi', ipotesi: true, libera: 'Hai notato un altro punto che la traccia non decide? Se non ne trovi, vai avanti.', guidata: true, unita: 'Ipotesi',
        consegna: 'Ecco i quattro punti che la traccia lascia aperti. Per ognuno scegli, guarda la conseguenza e scrivi l’ipotesi con parole tue.',
        domande: [
          { chiave: 'utenti', comune: 'separati', dove: 'due-tipi', guida: 'Confronta i dati chiesti all’autista e quelli chiesti al passeggero: quanti sono uguali?',
            t: 'Elena a volte guida e a volte cerca un passaggio. Come la registri?', opzioni: [
            { t: 'Due registrazioni separate', valore: 'separati', breve: 'autisti e passeggeri registrati a parte', esito: 'ok', e: 'Il testo descrive due registrazioni con dati diversi. Chi fa tutte e due le cose si registra due volte.',
              esempio: 'Si suppone che autisti e passeggeri siano registrati separatamente, perché la traccia descrive due registrazioni con dati diversi. Chi vuole fare entrambe le cose si registra due volte.' },
            { t: 'Un solo utente, che può diventare anche autista', valore: 'unico', breve: 'un solo utente, che può essere anche autista', esito: 'si', e: 'Accettabile, e i dati comuni si scrivono una volta sola. Lo schema ha però un collegamento in più, tra utente e autista.',
              esempio: 'Si suppone che ogni persona abbia una sola registrazione come utente e che possa aggiungere i dati di autista, perché nome, telefono ed email sarebbero altrimenti ripetuti.' },
            { t: 'Un solo elenco, senza distinguere i due tipi', esito: 'no', e: 'Senza distinzione non sai chi ha inserito una patente valida, e quindi chi può offrire viaggi.' } ] },
          { chiave: 'auto', comune: 'una', dove: 'auto', guida: 'Il passeggero riceve nel promemoria i dati dell’auto: quali, se l’autista ne ha due?',
            t: 'Un autista può registrare più automobili?', opzioni: [
            { t: 'No, una sola', valore: 'una', breve: 'una sola automobile per autista', esito: 'ok', e: 'Il testo mette l’automobile tra i dati dell’autista. Se la cambia, aggiorna i propri dati.',
              esempio: 'Si suppone che ogni autista registri una sola automobile, perché la traccia inserisce i dati dell’automobile utilizzata tra quelli dell’autista.' },
            { t: 'Sì, e sceglie quale usare per ogni viaggio', valore: 'piu', breve: 'più automobili per autista', esito: 'si', e: 'Accettabile e più vicino alla realtà. Serve un’entità in più, collegata sia all’autista sia al viaggio.',
              esempio: 'Si suppone che un autista possa registrare più automobili e indichi per ogni viaggio quella utilizzata, perché il promemoria deve riportare l’automobile giusta.' },
            { t: 'Sì, ma senza dire quale usa nel viaggio', esito: 'no', e: 'Il promemoria deve contenere i dati dell’automobile. Se sono due, quale scrivi?' } ] },
          { chiave: 'feedback', comune: 'tabella', dove: 'feedback', guida: 'Per ogni prenotazione i feedback possono essere zero, uno o due. Che cosa resta vuoto?',
            t: 'Dove conservi i feedback?', opzioni: [
            { t: 'In una tabella a parte', valore: 'tabella', breve: 'feedback in una tabella a parte', esito: 'ok', e: 'Una riga per ogni feedback, con chi lo riceve. Nessuna colonna vuota.',
              esempio: 'Si suppone che ogni feedback sia conservato in una tabella collegata alla prenotazione, con l’indicazione di chi lo riceve, perché può mancare o arrivare in momenti diversi.' },
            { t: 'In quattro colonne della prenotazione', valore: 'colonne', breve: 'feedback in quattro colonne della prenotazione', esito: 'si', e: 'Accettabile: i feedback sono al massimo due. Le quattro colonne restano però vuote fino alla fine del viaggio.',
              esempio: 'Si suppone che voto e giudizio dei due feedback siano campi facoltativi della prenotazione, perché per ogni prenotazione i feedback sono al massimo due.' },
            { t: 'Solo la media, aggiornata ogni volta', esito: 'no', e: 'La traccia vuole mostrare anche i singoli giudizi: con la sola media sono persi.' } ] },
          { chiave: 'elenco', dove: 'qc', guida: 'Che cosa deve fare l’autista con quell’elenco? Leggi l’inizio della richiesta.',
            t: 'Nella query c, quali prenotazioni consideri?', opzioni: [
            { t: 'Tutte, in qualunque stato', valore: 'tutte', breve: 'nella query c tutte le prenotazioni', esito: 'ok', e: 'La richiesta parla di «coloro che lo hanno prenotato», senza distinguere.',
              esempio: 'Si suppone che l’elenco dei passeggeri comprenda tutte le prenotazioni del viaggio, in qualunque stato, perché la traccia parla genericamente di «coloro che lo hanno prenotato».' },
            { t: 'Solo quelle in attesa di risposta', valore: 'attesa', breve: 'nella query c solo le prenotazioni in attesa', esito: 'si', e: 'Accettabile se lo motivi: l’elenco serve a decidere, e sulle altre l’autista ha già deciso.',
              esempio: 'Si suppone che l’elenco comprenda solo le prenotazioni in attesa di risposta, perché serve all’autista per decidere chi accettare.' } ] }
        ],
        aiuti: ['Prova ogni scelta su un caso concreto: Elena, due auto, un viaggio da Milano a Bologna.', 'Chiediti se con la tua scelta riesci ancora a scrivere le tre query.', 'Un’ipotesi è utile quando dice che cosa hai deciso e perché.'] }
    ]},

    { nome: 'Svolgi', attivita: [
      { id: 'er', tipo: 'er', nome: 'Schema E-R', guidata: true, unita: 'Associazione',
        consegna: 'Costruisci lo schema un’associazione alla volta: prima le entità che collega, poi (minimo, massimo).',
        varianti: [{ se: { feedback: 'colonne' }, consegna: 'Costruisci lo schema un’associazione alla volta: prima le entità, poi (minimo, massimo). I feedback sono attributi di PRENOTAZIONE, come hai deciso.' }],
        valori: ['0,1', '1,1', '0,2', '0,N', '1,N'],
        altezza: 440,
        entita: [
          { id: 'AUTISTA', x: 100, y: 150 }, { id: 'VIAGGIO', x: 390, y: 150 }, { id: 'PRENOTAZIONE', x: 672, y: 150 },
          { id: 'PASSEGGERO', x: 390, y: 390, varianti: [{ se: { utenti: 'unico' }, id: 'UTENTE' }] },
          { id: 'FEEDBACK', x: 672, y: 390, varianti: [{ se: { feedback: 'colonne' }, togli: true }] },
          { id: 'AUTO', x: 245, y: 50, solo: { auto: 'piu' } } ],
        associazioni: [
          { id: 'offre', dove: 'offre', guida: 'Chi condivide che cosa? Tocca le due entità che questa associazione collega.',
            no: 'Rileggi le parole illuminate: chi mette a disposizione, e che cosa?',
            x: 245, y: 150, w: 50, linee: ['M165 150H195', 'M295 150H325'], rami: [
            { e: 'AUTISTA', x: 170, y: 120, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 un autista appena registrato, senza viaggi, non potrebbe esistere.' }, d: 'Quanti viaggi può offrire un autista? E appena registrato?' },
            { e: 'VIAGGIO', x: 320, y: 120, a: 'end', ok: ['1,1'], d: 'Da quanti autisti è offerto un viaggio?' } ] },
          { id: 'riguarda', dove: 'accetta', guida: 'L’autista riceve una richiesta. Per che cosa? Tocca due entità.',
            no: 'Una prenotazione si fa per avere un posto in che cosa?',
            x: 526, y: 150, w: 56, linee: ['M455 150H470', 'M582 150H607'], rami: [
            { e: 'VIAGGIO', x: 460, y: 120, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 un viaggio appena inserito, senza richieste, non potrebbe esistere.' }, d: 'Quante prenotazioni può ricevere un viaggio? E appena inserito?' },
            { e: 'PRENOTAZIONE', x: 602, y: 120, a: 'end', ok: ['1,1'], d: 'Una prenotazione riguarda quanti viaggi?' } ] },
          { id: 'effettua', consiglio: 'Lo stesso passeggero non dovrebbe prenotare due volte lo stesso viaggio. Nel disegno non si vede: scrivilo accanto allo schema come vincolo.', dove: 'prenota', guida: 'Chi si prenota? Tocca due entità.',
            no: 'Rileggi le parole illuminate: chi compie questa azione, e che cosa nasce?',
            varianti: [{ se: { utenti: 'unico' }, guida: 'Chi si prenota? Hai deciso che c’è un solo tipo di registrazione. Tocca due entità.', rami: [
              { e: 'PRENOTAZIONE', x: 617, y: 194, a: 'end', ok: ['1,1'], d: 'Una prenotazione è fatta da quante persone?' },
              { e: 'UTENTE', x: 398, y: 358, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 non può esistere chi si è appena registrato, o chi usa il sito solo per guidare.' }, d: 'Quante prenotazioni può fare un utente? E appena registrato?' } ] }],
            x: 505, y: 280, w: 52, linee: ['M390 366V280H453', 'M557 280H625V174'], rami: [
            { e: 'PRENOTAZIONE', x: 617, y: 194, a: 'end', ok: ['1,1'], d: 'Una prenotazione è fatta da quanti passeggeri?' },
            { e: 'PASSEGGERO', x: 398, y: 358, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 un passeggero appena registrato non potrebbe esistere.' }, d: 'Quante prenotazioni può fare un passeggero? E appena registrato?' } ] },
          { id: 'riceve', varianti: [{ se: { feedback: 'colonne' }, togli: true }], consiglio: 'Il feedback si lascia solo a viaggio effettuato e solo se la prenotazione è stata accettata: scrivilo accanto allo schema come vincolo.', dove: 'doppio', guida: 'Un feedback nasce da un viaggio fatto insieme. Quale entità ricorda chi ha viaggiato con chi? Tocca due entità.',
            no: 'Chi giudica e chi è giudicato si ricavano da una sola entità: quale collega già passeggero, viaggio e autista?',
            x: 698, y: 280, w: 46, linee: ['M698 174V248', 'M698 312V366'], rami: [
            { e: 'PRENOTAZIONE', x: 706, y: 194, ok: ['0,2'], accetta: { '0,N': 'Il massimo si conosce: uno del passeggero e uno dell’autista. Scrivere 2 è più preciso.' }, d: 'Quante persone possono lasciare un feedback dopo un viaggio fatto insieme? E prima di partire?' },
            { e: 'FEEDBACK', x: 706, y: 358, ok: ['1,1'], d: 'Un feedback si riferisce a quante prenotazioni?' } ] },
          { id: 'possiede', solo: { auto: 'piu' }, dove: 'auto', guida: 'Hai deciso che le automobili possono essere più di una. Di chi sono? Tocca due entità.',
            no: 'Chi registra i dati dell’automobile?',
            x: 100, y: 50, w: 50, linee: ['M100 126V82', 'M150 50H180'], rami: [
            { e: 'AUTISTA', x: 108, y: 116, ok: ['1,N'], accetta: { '0,N': 'Con minimo 0 un autista potrebbe non avere auto, ma il testo la chiede già alla registrazione.' }, d: 'Il testo chiede l’automobile alla registrazione: può esserci un autista senza auto? E quante al massimo?' },
            { e: 'AUTO', x: 176, y: 34, a: 'end', ok: ['1,1'], d: 'Un’automobile a quanti autisti appartiene?' } ] },
          { id: 'usata', solo: { auto: 'piu' }, dove: 'auto', guida: 'Il promemoria riporta l’automobile giusta. Dove la leggi? Tocca due entità.',
            no: 'La scelta dell’automobile cambia ogni volta: per ogni che cosa?',
            x: 390, y: 50, w: 46, linee: ['M310 50H344', 'M390 82V126'], rami: [
            { e: 'VIAGGIO', x: 398, y: 116, ok: ['1,1'], d: 'Quante automobili si usano in un viaggio?' },
            { e: 'AUTO', x: 314, y: 34, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 un’automobile appena registrata non potrebbe esistere.' }, d: 'In quanti viaggi si può usare la stessa automobile? E appena registrata?' } ] },
          { id: 'è anche', solo: { utenti: 'unico' }, dove: 'due-tipi', guida: 'Hai deciso che c’è una sola registrazione. Come sai chi può anche guidare? Tocca due entità.',
            no: 'Collega la registrazione comune ai dati che servono solo a chi guida.',
            x: 200, y: 390, w: 50, linee: ['M100 174V390H150', 'M250 390H325'], rami: [
            { e: 'AUTISTA', x: 108, y: 194, ok: ['1,1'], d: 'I dati di un autista appartengono a quanti utenti?' },
            { e: 'UTENTE', x: 320, y: 380, a: 'end', ok: ['0,1'], d: 'Ogni utente guida per forza? E può avere più di una scheda da autista?' } ] } ],
        aiuti: ['Il minimo risponde a «può esistere senza?». Il massimo risponde a «quanti al più?».', 'Leggi ogni ramo partendo dall’entità: «un viaggio è offerto da minimo … e massimo … autisti».', 'Pensa al primo giorno: autisti appena registrati, viaggi appena inseriti, nessuna prenotazione.'] },

      { id: 'logico', tipo: 'abbina', nome: 'Schema logico', guidata: true, unita: 'Collegamento', poi: 'Ora scrivi le query.',
        consegna: 'Trasforma lo schema E-R in tabelle: dove va a finire ogni collegamento?',
        schema: [
          { n: 'AUTISTA', c: '<b>id_autista</b>, nome, cognome, telefono, email, password_hash, num_patente, scadenza_patente, foto, auto_modello, auto_targa', varianti: [
            { se: { auto: 'piu' }, c: '<b>id_autista</b>, nome, cognome, telefono, email, password_hash, num_patente, scadenza_patente, foto' },
            { se: { utenti: 'unico' }, c: 'num_patente, scadenza_patente, foto, auto_modello, auto_targa' },
            { se: { utenti: 'unico', auto: 'piu' }, c: 'num_patente, scadenza_patente, foto' } ] },
          { n: 'AUTO', c: '<b>targa</b>, modello, colore', solo: { auto: 'piu' } },
          { n: 'PASSEGGERO', c: '<b>id_passeggero</b>, nome, cognome, documento, telefono, email, password_hash', varianti: [{ se: { utenti: 'unico' }, n: 'UTENTE', c: '<b>id_utente</b>, nome, cognome, documento, telefono, email, password_hash' }] },
          ['VIAGGIO', '<b>id_viaggio</b>, citta_partenza, citta_destinazione, data_partenza, ora_partenza, durata_minuti, contributo, soste, bagagli, animali, prenotazioni_chiuse'],
          ['PRENOTAZIONE', '<b>id_prenotazione</b>, stato, data_prenotazione'] ],
        voci: [
          { t: 'offre (autista, viaggio)', dove: 'offre', guida: 'Guarda i massimi del tuo schema: da quale lato c’è un solo valore?',
            bene: 'Un viaggio ha un solo autista: basta una colonna in VIAGGIO.',
            metti: { 'Chiave esterna in AUTISTA': [['AUTISTA', '<i>id_viaggio</i>']], 'Chiave esterna in VIAGGIO': [['VIAGGIO', '<i>id_autista</i>']], 'Tabella a parte': [['OFFERTA', '<b><i>id_autista</i>, <i>id_viaggio</i></b>']] }, opzioni: ['Chiave esterna in AUTISTA', 'Chiave esterna in VIAGGIO', 'Tabella a parte'], ok: 'Chiave esterna in VIAGGIO', no: 'Un autista offre molti viaggi: in quale tabella basta un solo valore?' },
          { t: 'riguarda (viaggio, prenotazione)', dove: 'accetta', guida: 'Una prenotazione può riguardare due viaggi?',
            bene: 'Una prenotazione riguarda un solo viaggio: basta una colonna in PRENOTAZIONE.',
            metti: { 'Chiave esterna in VIAGGIO': [['VIAGGIO', '<i>id_prenotazione</i>']], 'Tabella a parte': [['RICHIESTA', '<b><i>id_viaggio</i>, <i>id_prenotazione</i></b>']], 'Chiave esterna in PRENOTAZIONE': [['PRENOTAZIONE', '<i>id_viaggio</i>']] }, opzioni: ['Chiave esterna in VIAGGIO', 'Tabella a parte', 'Chiave esterna in PRENOTAZIONE'], ok: 'Chiave esterna in PRENOTAZIONE', no: 'Un viaggio riceve molte prenotazioni, una prenotazione riguarda un solo viaggio.' },
          { t: 'effettua (passeggero, prenotazione)', dove: 'prenota', guida: 'Il ragionamento è lo stesso di prima: da quale lato il massimo è 1?',
            bene: 'Una prenotazione è di un solo passeggero. Ora PRENOTAZIONE unisce passeggero e viaggio: per evitare doppioni, la coppia non si deve ripetere.',
            metti: { 'Chiave esterna in PRENOTAZIONE': [['PRENOTAZIONE', '<i>id_passeggero</i>']], 'Chiave esterna in PASSEGGERO': [['PASSEGGERO', '<i>id_prenotazione</i>']], 'Tabella a parte': [['EFFETTUA', '<b><i>id_passeggero</i>, <i>id_prenotazione</i></b>']] }, opzioni: ['Chiave esterna in PRENOTAZIONE', 'Chiave esterna in PASSEGGERO', 'Tabella a parte'], ok: 'Chiave esterna in PRENOTAZIONE', no: 'Un passeggero fa molte prenotazioni: in quale tabella basta un solo valore?',
            varianti: [{ se: { utenti: 'unico' }, t: 'effettua (utente, prenotazione)',
              bene: 'Una prenotazione è di un solo utente. Ora PRENOTAZIONE unisce utente e viaggio: per evitare doppioni, la coppia non si deve ripetere.',
              metti: { 'Chiave esterna in PRENOTAZIONE': [['PRENOTAZIONE', '<i>id_utente</i>']], 'Chiave esterna in UTENTE': [['UTENTE', '<i>id_prenotazione</i>']], 'Tabella a parte': [['EFFETTUA', '<b><i>id_utente</i>, <i>id_prenotazione</i></b>']] }, opzioni: ['Chiave esterna in PRENOTAZIONE', 'Chiave esterna in UTENTE', 'Tabella a parte'], no: 'Un utente fa molte prenotazioni: in quale tabella basta un solo valore?' }] },
          { t: 'Chiave primaria di FEEDBACK', dove: 'doppio', guida: 'Dopo un viaggio i feedback possono essere due. Come li distingui?',
            bene: 'Al massimo due righe per prenotazione, una per chi riceve il feedback: nessuno può votare due volte.',
            metti: { 'prenotazione': [['FEEDBACK', '<b><i>id_prenotazione</i></b>, destinatario, voto, giudizio']], 'prenotazione, destinatario': [['FEEDBACK', '<b><i>id_prenotazione</i>, destinatario</b>, voto, giudizio']], 'destinatario': [['FEEDBACK', '<b>destinatario</b>, <i>id_prenotazione</i>, voto, giudizio']] }, opzioni: ['prenotazione', 'prenotazione, destinatario', 'destinatario'], ok: 'prenotazione, destinatario', no: 'Il destinatario è «autista» o «passeggero». Con questa chiave riesci a salvare tutti e due i feedback, per ogni prenotazione?',
            varianti: [{ se: { feedback: 'colonne' }, t: 'Feedback in PRENOTAZIONE', guida: 'Hai deciso di usare quattro colonne. Che cosa contengono prima della partenza?',
              bene: 'Finché il viaggio non è finito, e se qualcuno non risponde, le colonne restano vuote.', no: 'Prima della partenza i voti non ci sono, e ogni colonna deve contenere un solo valore. Questa scelta regge?',
              opzioni: ['Quattro colonne obbligatorie', 'Quattro colonne che possono restare vuote', 'Una colonna con voti e giudizi insieme'], ok: 'Quattro colonne che possono restare vuote',
              metti: { 'Quattro colonne obbligatorie': [['PRENOTAZIONE', 'voto_autista, giudizio_autista, voto_passeggero, giudizio_passeggero']], 'Quattro colonne che possono restare vuote': [['PRENOTAZIONE', 'voto_autista, giudizio_autista, voto_passeggero, giudizio_passeggero (facoltative)']], 'Una colonna con voti e giudizi insieme': [['PRENOTAZIONE', 'feedback']] } }] },
          { t: 'possiede (autista, auto)', solo: { auto: 'piu' }, dove: 'auto', guida: 'Un’automobile a quanti autisti appartiene?',
            bene: 'Ogni automobile è di un solo autista: basta una colonna in AUTO.',
            metti: { 'Chiave esterna in AUTISTA': [['AUTISTA', '<i>targa</i>']], 'Chiave esterna in AUTO': [['AUTO', '<i>id_autista</i>']], 'Tabella a parte': [['POSSESSO', '<b><i>id_autista</i>, <i>targa</i></b>']] }, opzioni: ['Chiave esterna in AUTISTA', 'Chiave esterna in AUTO', 'Tabella a parte'], ok: 'Chiave esterna in AUTO', no: 'Hai deciso che un autista può avere più automobili: in quale tabella basta un solo valore?' },
          { t: 'usata (viaggio, auto)', solo: { auto: 'piu' }, dove: 'auto', guida: 'In un viaggio si usa una sola automobile. Dove lo scrivi?',
            bene: 'Ogni viaggio ha una sola automobile: basta una colonna in VIAGGIO. Che sia dell’autista giusto lo controlla l’applicazione.',
            metti: { 'Chiave esterna in VIAGGIO': [['VIAGGIO', '<i>targa</i>']], 'Chiave esterna in AUTO': [['AUTO', '<i>id_viaggio</i>']], 'Tabella a parte': [['USO', '<b><i>id_viaggio</i>, <i>targa</i></b>']] }, opzioni: ['Chiave esterna in VIAGGIO', 'Chiave esterna in AUTO', 'Tabella a parte'], ok: 'Chiave esterna in VIAGGIO', no: 'La stessa automobile fa molti viaggi, un viaggio usa una sola automobile.' },
          { t: 'è anche (utente, autista)', solo: { utenti: 'unico' }, dove: 'due-tipi', guida: 'Il massimo è 1 da tutte e due le parti. Quale delle due può esistere senza l’altra?',
            bene: 'La scheda da autista esiste solo per un utente: id_autista è insieme chiave primaria e chiave esterna verso UTENTE.',
            metti: { 'Chiave esterna in AUTISTA': [['AUTISTA', '<b><i>id_autista</i></b>']], 'Chiave esterna in UTENTE': [['UTENTE', '<i>id_autista</i>']], 'Tabella a parte': [['GUIDA', '<b><i>id_utente</i>, <i>id_autista</i></b>']] }, opzioni: ['Chiave esterna in UTENTE', 'Chiave esterna in AUTISTA', 'Tabella a parte'], ok: 'Chiave esterna in AUTISTA', accetta: { 'Chiave esterna in UTENTE': 'Funziona, ma la colonna resta vuota per tutti quelli che non guidano.' }, no: 'Da nessun lato i valori sono più di uno: serve davvero una tabella in più?' }
        ],
        aiuti: ['Associazione uno a molti: la chiave esterna va dalla parte in cui il massimo è 1.', 'Associazione molti a molti: serve una tabella con le due chiavi. Qui il ponte tra passeggero e viaggio è già PRENOTAZIONE.', 'Per una chiave primaria chiediti quando due righe sarebbero un doppione.'] },

      { id: 'qa', tipo: 'sql', modo: 'query', nome: 'Query a', dove: 'qa',
        piano: [
          ['che cosa mostrare', 'Il testo chiede gli autisti, l’auto e il contributo. In quale ordine?'],
          ['dove sono i dati', 'Apri le tabelle qui sopra: dove stanno i dati dell’auto? E il contributo?'],
          ['quali viaggi', 'Quante condizioni trovi nel testo? Contale: non sono solo tre.', 'chiuse'],
          ['scrivi e prova', 'Premi Esegui: Elena Riva ha chiuso le prenotazioni del suo viaggio. Compare?'] ],
        consegna: 'Autisti che propongono un viaggio da <code>Milano</code> a <code>Bologna</code> il <code>2017-07-10</code>, con prenotazioni non ancora chiuse, in ordine crescente di orario. Mostra cognome, nome, modello e targa dell’auto, contributo.',
        tabelle: ['autista', 'viaggio'],
        attesa: "SELECT a.cognome, a.nome, a.auto_modello, a.auto_targa, v.contributo FROM viaggio v JOIN autista a ON a.id_autista=v.id_autista WHERE v.citta_partenza='Milano' AND v.citta_destinazione='Bologna' AND v.data_partenza='2017-07-10' AND v.prenotazioni_chiuse=0 ORDER BY v.ora_partenza",
        ordine: [0], nominativo: [0, 1],
        diagnosi: [
          { sql: "SELECT a.cognome, a.nome, a.auto_modello, a.auto_targa, v.contributo FROM viaggio v JOIN autista a ON a.id_autista=v.id_autista WHERE v.citta_partenza='Milano' AND v.citta_destinazione='Bologna' AND v.data_partenza='2017-07-10'", m: 'C’è anche Riva, che ha già chiuso le prenotazioni. Quale colonna lo dice?' },
          { sql: "SELECT a.cognome, a.nome, a.auto_modello, a.auto_targa, v.contributo FROM viaggio v JOIN autista a ON a.id_autista=v.id_autista WHERE v.citta_partenza='Milano' AND v.citta_destinazione='Bologna' AND v.prenotazioni_chiuse=0", m: 'Ci sono anche viaggi di altri giorni. Dove controlli la data?' },
          { sql: "SELECT a.cognome, a.nome, a.auto_modello, a.auto_targa, v.contributo FROM viaggio v JOIN autista a ON a.id_autista=v.id_autista WHERE v.citta_partenza='Milano' AND v.data_partenza='2017-07-10' AND v.prenotazioni_chiuse=0", m: 'C’è anche chi parte da Milano per un’altra città. Dove controlli la destinazione?' },
          { sql: "SELECT a.cognome, a.nome, a.auto_modello, a.auto_targa, v.contributo FROM viaggio v JOIN autista a ON a.id_autista=v.id_autista WHERE v.citta_partenza='Milano' AND v.citta_destinazione='Bologna' AND v.data_partenza='2017-07-10' AND v.prenotazioni_chiuse=1", m: 'Hai preso proprio i viaggi con le prenotazioni chiuse. La colonna vale 1 quando sono chiuse e 0 quando sono aperte.' },
          { sql: "SELECT a.cognome, a.nome, v.contributo FROM viaggio v JOIN autista a ON a.id_autista=v.id_autista WHERE v.citta_partenza='Milano' AND v.citta_destinazione='Bologna' AND v.data_partenza='2017-07-10' AND v.prenotazioni_chiuse=0", m: 'I viaggi sono quelli giusti, ma mancano i dati dell’auto.' } ],
        aiuti: ['Servono due tabelle: quale colonna le collega?', 'Le condizioni sono quattro: partenza, destinazione, data e prenotazioni ancora aperte.', 'Collega viaggio e autista, metti le quattro condizioni nel WHERE, poi ordina per orario.'],
        soluzioneSql: `SELECT a.cognome, a.nome, a.auto_modello, a.auto_targa,
       v.ora_partenza, v.contributo
FROM viaggio v
JOIN autista a ON a.id_autista = v.id_autista
WHERE v.citta_partenza = 'Milano'
  AND v.citta_destinazione = 'Bologna'
  AND v.data_partenza = '2017-07-10'
  AND v.prenotazioni_chiuse = 0
ORDER BY v.ora_partenza;`,
        commento: '<p>L’orario non è richiesto, ma mostrarlo aiuta chi deve scegliere. Lo stesso autista compare due volte se offre due viaggi in orari diversi, ed è giusto così.</p>' },

      { id: 'qb', tipo: 'sql', modo: 'query', nome: 'Query b', dove: 'qb',
        piano: [
          ['immagina l’email', 'Che cosa deve leggere il passeggero? Cerca il promemoria nel testo.', 'prenotazione'],
          ['a chi la spedisci', 'Per inviarla serve un indirizzo: di chi?'],
          ['dove sono i dati', 'Apri le tabelle qui sopra: quali contengono almeno un dato dell’email?'],
          ['come si collegano', 'Parti dalla prenotazione: quali due tabelle raggiungi subito? E la quarta?'],
          ['scrivi e prova', 'Premi Esegui: quante righe ti aspetti per una sola prenotazione?'] ],
        consegna: 'Dati per l’email di promemoria della prenotazione accettata numero <code>5</code>. Servono: email del passeggero, città di partenza e di destinazione, data, ora, cognome, nome e telefono dell’autista, modello e targa dell’auto.',
        tabelle: ['prenotazione', 'passeggero', 'viaggio', 'autista'],
        attesa: 'SELECT p.email, v.citta_partenza, v.citta_destinazione, v.data_partenza, v.ora_partenza, a.cognome, a.nome, a.telefono, a.auto_modello, a.auto_targa FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN viaggio v ON v.id_viaggio=r.id_viaggio JOIN autista a ON a.id_autista=v.id_autista WHERE r.id_prenotazione=5',
        nominativo: [5, 6],
        diagnosi: [
          { sql: 'SELECT p.email, v.citta_partenza, v.citta_destinazione, v.data_partenza, v.ora_partenza, a.cognome, a.nome, a.telefono, a.auto_modello, a.auto_targa FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN viaggio v ON v.id_viaggio=r.id_viaggio JOIN autista a ON a.id_autista=v.id_autista', m: 'Ci sono i dati di tutte le prenotazioni. Dove indichi quale ti serve?' },
          { sql: "SELECT p.email, v.citta_partenza, v.citta_destinazione, v.data_partenza, v.ora_partenza, a.cognome, a.nome, a.telefono, a.auto_modello, a.auto_targa FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN viaggio v ON v.id_viaggio=r.id_viaggio JOIN autista a ON a.id_autista=v.id_autista WHERE r.stato='accettata'", m: 'Ci sono tutte le prenotazioni accettate. L’email riguarda una sola prenotazione: quale?' },
          { sql: 'SELECT v.citta_partenza, v.citta_destinazione, v.data_partenza, v.ora_partenza, a.cognome, a.nome, a.telefono, a.auto_modello, a.auto_targa FROM prenotazione r JOIN viaggio v ON v.id_viaggio=r.id_viaggio JOIN autista a ON a.id_autista=v.id_autista WHERE r.id_prenotazione=5', m: 'Il promemoria è completo, ma non sai a chi spedirlo: manca l’email del passeggero.' },
          { sql: 'SELECT p.email, v.citta_partenza, v.citta_destinazione, v.data_partenza, v.ora_partenza FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN viaggio v ON v.id_viaggio=r.id_viaggio WHERE r.id_prenotazione=5', m: 'Manca qualcosa sull’autista o sulla sua auto. Rileggi che cosa contiene il promemoria.' } ],
        aiuti: ['Scrivi l’email su un foglio con gli spazi vuoti: ogni spazio è una colonna.', 'Servono quattro tabelle, quindi tre collegamenti.', 'Parti da prenotazione, raggiungi passeggero e viaggio, poi da viaggio arrivi ad autista. Il codice va nel WHERE.'],
        soluzioneSql: `SELECT p.nome AS passeggero, p.email,
       v.citta_partenza, v.citta_destinazione,
       v.data_partenza, v.ora_partenza,
       a.cognome, a.nome, a.telefono,
       a.auto_modello, a.auto_targa
FROM prenotazione r
JOIN passeggero p ON p.id_passeggero = r.id_passeggero
JOIN viaggio v ON v.id_viaggio = r.id_viaggio
JOIN autista a ON a.id_autista = v.id_autista
WHERE r.id_prenotazione = 5
  AND r.stato = 'accettata';`,
        commento: '<p>La traccia dice che la prenotazione è già accettata. Controllare anche lo stato è una sicurezza in più: con un codice sbagliato non parte nessun promemoria.</p>' },

      { id: 'qc', tipo: 'sql', modo: 'query', nome: 'Query c', dove: 'qc',
        piano: [
          ['chi deve comparire', 'Riprendi la tua ipotesi: tutte le prenotazioni di quel viaggio o solo alcune?'],
          ['quali voti contano', 'Il viaggio deve ancora partire: può avere già dei feedback? Da quali viaggi arrivano i voti dei passeggeri?', 'voto-medio'],
          ['chi ha ricevuto il voto', 'Una prenotazione può avere due feedback. Quale parla del passeggero?', 'doppio'],
          ['il limite', 'Il confronto è su un voto singolo o sulla media? In quale parte della query lo scrivi?', 'sopra-soglia'],
          ['scrivi e prova', 'Premi Esegui, poi controlla a mano la media di Anna Bianchi.'] ],
        consegna: 'Passeggeri che hanno prenotato il viaggio <code>1</code>, con il voto medio dei feedback ricevuti, solo se superiore a <code>3</code>. Mostra cognome, nome e voto medio.',
        tabelle: ['prenotazione', 'passeggero', 'feedback'],
        nominativo: [0, 1],
        varianti: [{ se: { elenco: 'attesa' },
          attesa: "SELECT p.cognome, p.nome, AVG(f.voto) FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN prenotazione t ON t.id_passeggero=p.id_passeggero JOIN feedback f ON f.id_prenotazione=t.id_prenotazione AND f.destinatario='passeggero' WHERE r.id_viaggio=1 AND r.stato='in attesa' GROUP BY p.id_passeggero, p.cognome, p.nome HAVING AVG(f.voto)>3",
          accetta: [{ sql: "SELECT p.cognome, p.nome, AVG(f.voto) FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN prenotazione t ON t.id_passeggero=p.id_passeggero JOIN feedback f ON f.id_prenotazione=t.id_prenotazione AND f.destinatario='passeggero' WHERE r.id_viaggio=1 GROUP BY p.id_passeggero, p.cognome, p.nome HAVING AVG(f.voto)>3", m: 'Compare anche chi è già stato accettato, ma tu avevi deciso di guardare solo le prenotazioni in attesa. Cambia la query o l’ipotesi.' }],
          soluzioneSql: `SELECT p.cognome, p.nome, AVG(f.voto) AS voto_medio
FROM prenotazione r
JOIN passeggero p ON p.id_passeggero = r.id_passeggero
JOIN prenotazione t ON t.id_passeggero = p.id_passeggero
JOIN feedback f ON f.id_prenotazione = t.id_prenotazione
               AND f.destinatario = 'passeggero'
WHERE r.id_viaggio = 1
  AND r.stato = 'in attesa'
GROUP BY p.id_passeggero, p.cognome, p.nome
HAVING AVG(f.voto) > 3;`,
          commento: '<p>Segue la tua ipotesi: restano solo le prenotazioni in attesa. La tabella prenotazione compare due volte: <code>r</code> è la richiesta per questo viaggio, <code>t</code> sono tutte le prenotazioni dello stesso passeggero, da cui arrivano i voti.</p>' }],
        attesa: "SELECT p.cognome, p.nome, AVG(f.voto) FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN prenotazione t ON t.id_passeggero=p.id_passeggero JOIN feedback f ON f.id_prenotazione=t.id_prenotazione AND f.destinatario='passeggero' WHERE r.id_viaggio=1 GROUP BY p.id_passeggero, p.cognome, p.nome HAVING AVG(f.voto)>3",
        accetta: [{ varianti: [{ se: { elenco: 'tutte' }, togli: true }], sql: "SELECT p.cognome, p.nome, AVG(f.voto) FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN prenotazione t ON t.id_passeggero=p.id_passeggero JOIN feedback f ON f.id_prenotazione=t.id_prenotazione AND f.destinatario='passeggero' WHERE r.id_viaggio=1 AND r.stato='in attesa' GROUP BY p.id_passeggero, p.cognome, p.nome HAVING AVG(f.voto)>3", m: 'Funziona per le prenotazioni in attesa. La traccia parla di tutti «coloro che lo hanno prenotato»: se è una scelta, scrivila tra le ipotesi.' }],
        diagnosi: [
          { solo: { elenco: 'tutte' }, sql: "SELECT p.cognome, p.nome, AVG(f.voto) FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN prenotazione t ON t.id_passeggero=p.id_passeggero JOIN feedback f ON f.id_prenotazione=t.id_prenotazione AND f.destinatario='passeggero' WHERE r.id_viaggio=1 AND r.stato='in attesa' GROUP BY p.id_passeggero, p.cognome, p.nome HAVING AVG(f.voto)>3", m: 'Ci sono solo le prenotazioni in attesa. Tu hai deciso di considerarle tutte: dov’è Bianchi?' },
          { sql: "SELECT p.cognome, p.nome, AVG(f.voto) FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN feedback f ON f.id_prenotazione=r.id_prenotazione AND f.destinatario='passeggero' WHERE r.id_viaggio=1 GROUP BY p.id_passeggero, p.cognome, p.nome HAVING AVG(f.voto)>3", m: 'Non esce nessuno: stai cercando i feedback di questo viaggio, che non è ancora partito. I voti arrivano dai viaggi precedenti dello stesso passeggero.' },
          { sql: 'SELECT p.cognome, p.nome, AVG(f.voto) FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN prenotazione t ON t.id_passeggero=p.id_passeggero JOIN feedback f ON f.id_prenotazione=t.id_prenotazione WHERE r.id_viaggio=1 GROUP BY p.id_passeggero, p.cognome, p.nome HAVING AVG(f.voto)>3', m: 'Nella media ci sono anche i voti dati agli autisti. Quale colonna dice chi ha ricevuto il feedback?' },
          { sql: "SELECT p.cognome, p.nome, AVG(f.voto) FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN prenotazione t ON t.id_passeggero=p.id_passeggero JOIN feedback f ON f.id_prenotazione=t.id_prenotazione AND f.destinatario='passeggero' WHERE r.id_viaggio=1 GROUP BY p.id_passeggero, p.cognome, p.nome", m: 'Le medie sono giuste, ma c’è anche chi non supera il limite. Dove controlli la media?' },
          { sql: "SELECT p.cognome, p.nome, AVG(f.voto) FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN prenotazione t ON t.id_passeggero=p.id_passeggero JOIN feedback f ON f.id_prenotazione=t.id_prenotazione AND f.destinatario='passeggero' WHERE r.id_viaggio=1 GROUP BY p.id_passeggero, p.cognome, p.nome HAVING AVG(f.voto)>=3", m: 'Con questi dati torna. Ma se un passeggero ha media esatta 3? Rileggi: «superiore».' },
          { sql: "SELECT p.cognome, p.nome, AVG(f.voto) FROM prenotazione r JOIN passeggero p ON p.id_passeggero=r.id_passeggero JOIN prenotazione t ON t.id_passeggero=p.id_passeggero JOIN feedback f ON f.id_prenotazione=t.id_prenotazione AND f.destinatario='passeggero' WHERE r.id_viaggio=1 AND f.voto>3 GROUP BY p.id_passeggero, p.cognome, p.nome", m: 'Con questi dati torna, ma hai tolto i voti bassi prima di fare la media. Il limite riguarda la media: in quale clausola va?' },
          { sql: "SELECT p.cognome, p.nome, AVG(f.voto) FROM passeggero p JOIN prenotazione t ON t.id_passeggero=p.id_passeggero JOIN feedback f ON f.id_prenotazione=t.id_prenotazione AND f.destinatario='passeggero' GROUP BY p.id_passeggero, p.cognome, p.nome HAVING AVG(f.voto)>3", m: 'Ci sono anche passeggeri che non hanno prenotato questo viaggio. Dove controlli il viaggio?' } ],
        aiuti: ['I voti di un passeggero stanno nelle sue altre prenotazioni: la tabella prenotazione serve due volte, con due alias.', 'Un filtro sulle righe va nel WHERE, un filtro su una media va dopo il raggruppamento.', 'Parti dalle prenotazioni del viaggio 1, risali al passeggero, poi a tutte le sue prenotazioni e ai feedback destinati a lui.'],
        soluzioneSql: `SELECT p.cognome, p.nome, AVG(f.voto) AS voto_medio
FROM prenotazione r
JOIN passeggero p ON p.id_passeggero = r.id_passeggero
JOIN prenotazione t ON t.id_passeggero = p.id_passeggero
JOIN feedback f ON f.id_prenotazione = t.id_prenotazione
               AND f.destinatario = 'passeggero'
WHERE r.id_viaggio = 1
GROUP BY p.id_passeggero, p.cognome, p.nome
HAVING AVG(f.voto) > 3;`,
        commento: '<p>La tabella prenotazione compare due volte: <code>r</code> è la richiesta per questo viaggio, <code>t</code> sono tutte le prenotazioni dello stesso passeggero, da cui arrivano i voti. Chi non ha ancora feedback non ha una media, quindi non può superare il limite e non compare.</p>' },

      { id: 'progetto', tipo: 'progetto', nome: 'Progetto web', guidata: true, unita: 'Passo', poi: 'Ora scrivi la pagina della ricerca.',
        consegna: 'Punto 4, prima parte. Progetta il sito: prima le pagine, poi che cosa succede quando se ne apre una, infine i controlli.',
        destinatari: ['Autista', 'Tutti e due', 'Passeggero'],
        pagine: [
          { t: 'Accesso', d: 'Registrazione e login.', dove: 'due-tipi', guida: 'Chi deve registrarsi prima di usare la piattaforma?',
            bene: 'Autista e passeggero si registrano tutti e due, con dati diversi.',
            ok: 'Tutti e due', no: 'Il testo chiede la registrazione agli autisti. E ai passeggeri?' },
          { t: 'Nuovo viaggio', d: 'Tratta, data, orario, contributo e altre informazioni.', dove: 'offre', guida: 'Chi inserisce i viaggi?',
            bene: 'I viaggi li inserisce chi mette a disposizione la macchina.',
            ok: 'Autista', no: 'Rileggi le parole illuminate: di chi sta parlando la frase?' },
          { t: 'Cerca un viaggio', d: 'Partenza, destinazione e data; sotto, i viaggi ancora aperti.', dove: 'elenco-viaggi', guida: 'A chi viene mostrato l’elenco dei viaggi?',
            bene: 'È la pagina da cui parte il passeggero per trovare un passaggio.',
            ok: 'Passeggero', accetta: { 'Tutti e due': 'Si può fare: anche un autista può voler vedere che cosa offrono gli altri. La traccia però la descrive per i passeggeri: scrivilo tra le ipotesi.' }, no: 'L’autista il viaggio lo offre. Chi lo cerca?' },
          { t: 'Prenotazioni ricevute', d: 'Chi ha chiesto un posto, con voto medio e giudizi; pulsanti Accetta e Rifiuta.', dove: 'accetta', guida: 'Chi decide se accettare un passeggero?',
            bene: 'L’autista guarda i feedback e decide. È la pagina della query c.',
            ok: 'Autista', no: 'Rileggi le parole illuminate: chi decide?' },
          { t: 'Scheda dell’autista', d: 'Foto, auto, voto medio e giudizi ricevuti.', dove: 'voto-medio', guida: 'Chi ha bisogno di leggere i giudizi su un autista?',
            bene: 'Serve al passeggero per scegliere con chi viaggiare.',
            ok: 'Passeggero', accetta: { 'Tutti e due': 'Va bene: anche l’autista può voler rileggere i giudizi ricevuti. Scrivilo tra le ipotesi.' }, no: 'Chi sta scegliendo con chi viaggiare?' },
          { t: 'Lascia un feedback', d: 'Voto e giudizio, solo dopo il viaggio.', dove: 'doppio', guida: 'Leggi tutto il paragrafo: chi giudica chi?',
            bene: 'Il passeggero giudica l’autista e l’autista giudica il passeggero.',
            ok: 'Tutti e due', no: 'Il feedback va in due direzioni: rileggi la frase prima e quella dopo.' }
        ],
        titoloPassaggi: 'Anna cerca un viaggio da Milano a Bologna. Che cosa succede, in ordine?',
        dovePassaggi: 'elenco-viaggi',
        passaggi: [
          { t: 'Anna compila il modulo e il browser lo invia al server', no: 'Tutto parte da Anna: qual è la prima mossa?' },
          { t: 'Il server controlla che Anna abbia fatto il login', no: 'Appena arriva la richiesta, che cosa deve sapere il server di chi la manda?' },
          { t: 'Il server controlla che città e data siano valide', no: 'Ora il server sa chi è. Prima di usare i dati ricevuti, che cosa manca?' },
          { t: 'Il server manda la query al database', no: 'I controlli sono finiti: da dove arrivano i viaggi?' },
          { t: 'Il database restituisce i viaggi ancora aperti', no: 'Il server ha fatto una domanda. Chi risponde?' },
          { t: 'Il server prepara la pagina e la manda al browser', no: 'I dati ci sono: chi li trasforma in una pagina?' }
        ],
        domande: [
          { dove: 'codice-web', guida: 'Le città le scrive chi usa il sito. Può scriverci qualunque cosa.',
            t: 'Come metti nella query le città scritte nel modulo?', opzioni: [
            { t: 'Con i parametri della query preparata', esito: 'ok', e: 'I valori viaggiano separati dal comando: non possono trasformarsi in SQL.' },
            { t: 'Unendo la stringa SQL e i valori', esito: 'no', e: 'Chi scrive un pezzo di SQL al posto della città può cambiare la tua query. Come si chiama questo attacco?' } ] },
          { dove: 'chiuse', guida: 'Il filtro si può mettere nella query o nella pagina. Dove arrivano i dati, nei due casi?',
            t: 'Dove escludi i viaggi con le prenotazioni chiuse?', opzioni: [
            { t: 'Nella query, sul server', esito: 'ok', e: 'Al browser arrivano solo i viaggi che si possono prenotare.' },
            { t: 'Nel browser, nascondendo le righe', esito: 'no', e: 'Le righe nascoste sono comunque arrivate: chiunque può leggerle nel codice della pagina, e magari prenotare.' } ] },
          { dove: 'accetta', guida: 'La pagina manda al server il numero della prenotazione. Prova a immaginare che qualcuno lo cambi.',
            t: 'Rossi preme «Accetta». Che cosa controlla il server prima di salvare?', opzioni: [
            { t: 'Che la prenotazione riguardi un viaggio di Rossi', esito: 'ok', e: 'Altrimenti un autista potrebbe accettare o rifiutare le prenotazioni di un altro.' },
            { t: 'Niente: il pulsante compare solo a lui', esito: 'no', e: 'La richiesta si può inviare anche senza pulsante, con un altro numero.' },
            { t: 'Solo che Rossi abbia fatto il login', esito: 'no', e: 'Il login dice chi è, non quali prenotazioni può gestire.' } ] },
          { dove: 'codice-web', guida: 'Rileggi le parole illuminate: chiede tutto o una parte?',
            t: 'Il punto 4 chiede anche il codice. Quanto ne scrivi?', opzioni: [
            { t: 'Una sola pagina, completa', esito: 'ok', e: 'Per esempio la ricerca: modulo, controlli, query e tabella. È quella che scrivi nella prossima attività.' },
            { t: 'Tutte le pagine, in breve', esito: 'no', e: 'Il tempo non basta. Le altre pagine le hai già descritte nel progetto.' } ] }
        ],
        aiuti: ['Per ogni pagina chiediti: chi la apre, e per fare che cosa?', 'Segui il viaggio di una richiesta: browser, server, database e ritorno.', 'Per ogni dato che arriva dal browser chiediti: e se qualcuno lo cambiasse?'] },

      { id: 'pagina', tipo: 'php', nome: 'Pagina PHP', dove: 'codice-web',
        piano: [
          ['chi sta chiedendo', 'Come sai che è un passeggero e che ha fatto il login? E se non lo è, che cosa rispondi?'],
          ['la prima volta', 'Quando la pagina si apre non è ancora stato cercato niente. Che cosa mostri?'],
          ['che cosa arriva', 'Le due città e la data sono nell’indirizzo e chiunque può cambiarle. Quali valori accetti?'],
          ['la query', 'La query a l’hai già scritta. Che cosa cambia da una ricerca all’altra?', 'qa'],
          ['che cosa mostrare', 'Quali colonne aiutano a scegliere? E se una città contenesse un pezzo di HTML?'],
          ['prova', 'Esegui la pagina con ognuna delle richieste qui sopra, poi premi Verifica.'] ], pagina: 'cerca.php',
        consegna: 'Punto 4, seconda parte. Scrivi cerca.php: un modulo con partenza, destinazione e data e, sotto, i viaggi aperti con autista, auto, orario e contributo. Riceve «partenza», «arrivo» e «data» nell’indirizzo; dopo il login l’id è in $_SESSION[\'id_passeggero\'].',
        casi: [
          { t: 'Prima apertura', d: 'Anna apre la pagina e non ha ancora cercato niente', get: {}, sessione: { id_passeggero: 1 } },
          { t: 'Milano-Bologna', d: 'Anna cerca un viaggio da Milano a Bologna il 10 luglio', get: { partenza: 'Milano', arrivo: 'Bologna', data: '2017-07-10' }, sessione: { id_passeggero: 1 } },
          { t: 'Senza login', d: 'Qualcuno apre la pagina senza login', get: { partenza: 'Milano', arrivo: 'Bologna', data: '2017-07-10' } },
          { t: 'Data errata', d: 'Anna manda una data che non esiste', get: { partenza: 'Milano', arrivo: 'Bologna', data: 'domani' }, sessione: { id_passeggero: 1 } }
        ],
        prove: [
          { t: 'Milano-Bologna', get: { partenza: 'Milano', arrivo: 'Bologna', data: '2017-07-10' }, sessione: { id_passeggero: 1 }, righe: [['Verdi', '16'], ['Rossi', '15']], vieta: ['Riva'], m: 'Compare anche Riva, che ha chiuso le prenotazioni o viaggia verso un’altra città. Controlla le condizioni della query.' },
          { t: 'Bologna-Milano', get: { partenza: 'Bologna', arrivo: 'Milano', data: '2017-07-10' }, sessione: { id_passeggero: 2 }, righe: [['Verdi', '12']], vieta: ['Rossi', 'Riva'], m: 'Cercando da Bologna a Milano compaiono altri viaggi. Usa le città ricevute, nell’ordine giusto.' },
          { t: 'Con altri dati', variante: true, get: { partenza: 'Milano', arrivo: 'Bologna', data: '2017-07-10' }, sessione: { id_passeggero: 1 }, righe: [['Verdi', '16'], ['Riva', '18'], ['Rossi', '15']] },
          { t: 'Prima apertura', get: {}, sessione: { id_passeggero: 1 }, cerca: ['<form', 'partenza', 'arrivo', 'data'], m: 'Quando la pagina si apre senza richieste deve mostrare il modulo, con i campi partenza, arrivo e data.' },
          { t: 'Senza login', get: { partenza: 'Milano', arrivo: 'Bologna', data: '2017-07-10' }, vieta: ['Rossi', 'Verdi', 'Riva'], m: 'Senza login la pagina mostra comunque i viaggi. Che cosa controlli prima di tutto?', rifiuta: 'Senza login rispondi con il codice 401, oppure rimanda alla pagina di accesso.' },
          { t: 'Data errata', get: { partenza: 'Milano', arrivo: 'Bologna', data: 'domani' }, sessione: { id_passeggero: 1 }, rifiuta: 'Con una data sbagliata la pagina risponde come se fosse tutto a posto: usa un codice come 400 e un messaggio.' },
          { t: 'Dato manomesso', attacco: true, get: { partenza: 'Milano\' OR \'1\'=\'1', arrivo: 'Bologna', data: '2017-07-10' }, sessione: { id_passeggero: 1 }, vieta: ['Rossi', 'Verdi', 'Riva'], m: 'Con un pezzo di SQL al posto della città, la query cambia. Tieni il valore separato dal comando.' },
          { t: 'Dato manomesso', attacco: true, get: { partenza: 'Milano', arrivo: 'L\'Aquila', data: '2017-07-10' }, sessione: { id_passeggero: 1 }, m: 'Basta una città con l’apostrofo, come L’Aquila, per rompere la query: quel valore entra nel testo SQL. Tienilo separato dal comando.' },
          { t: 'Città con un tag', get: { partenza: '"><u>Milano</u>', arrivo: 'Bologna', data: '2017-07-10' }, sessione: { id_passeggero: 1 }, grezzo: '<u>Milano', m: 'Se la città ricevuta contiene un tag, la pagina lo stampa così com’è e il browser lo esegue. Prima di mostrarla passala a htmlspecialchars.' },
          { t: 'Nome con un tag', sql: "UPDATE autista SET nome='<u>Mario</u>' WHERE id_autista=1;", get: { partenza: 'Milano', arrivo: 'Bologna', data: '2017-07-10' }, sessione: { id_passeggero: 1 }, grezzo: '<u>Mario', m: 'Se un nome contiene un tag, il browser lo esegue. Prima di stamparlo passalo a htmlspecialchars.' }
        ],
        messaggi: {
          manca: 'nella pagina mancano viaggi che corrispondono alla ricerca. Controlla le condizioni e i parametri.',
          valori: 'accanto a ogni autista deve esserci il contributo richiesto per quel viaggio.',
          ordine: 'l’elenco parte dal viaggio che parte prima.',
          ok: 'La pagina mostra il modulo e i viaggi giusti, protegge i dati e resiste ai valori manomessi.'
        },
        aiuti: ['La stessa pagina fa due cose: mostra il modulo e, se è arrivata una ricerca, anche il risultato.', 'La query a l’hai già scritta: qui le due città e la data diventano parametri.', 'L’ordine: sessione, controllo dei parametri, connessione, query, modulo, tabella HTML. Per la connessione usa new PDO(...) come sul tuo computer: qui risponde il database di prova.'],
        soluzioneCodice: `<?php
// cerca.php?partenza=Milano&arrivo=Bologna&data=2017-07-10
session_start();
if (!isset($_SESSION['id_passeggero'])) {
    http_response_code(401);
    exit('Accesso richiesto');
}

// La prima volta non arriva niente: si mostra solo il modulo
$ricerca = isset($_GET['partenza']);
$partenza = trim((string) filter_input(INPUT_GET, 'partenza'));
$arrivo = trim((string) filter_input(INPUT_GET, 'arrivo'));
$data = (string) filter_input(INPUT_GET, 'data');
$giorno = DateTime::createFromFormat('Y-m-d', $data);
if ($ricerca && ($partenza === '' || $arrivo === ''
        || !$giorno || $giorno->format('Y-m-d') !== $data)) {
    http_response_code(400);
    exit('Città o data non valide');
}

$viaggi = [];
if ($ricerca) {
    $pdo = new PDO('mysql:host=localhost;dbname=carpooling;charset=utf8mb4',
        'utente', 'password', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    $query = $pdo->prepare('SELECT a.cognome, a.nome, a.auto_modello,
               a.auto_targa, v.ora_partenza, v.contributo
        FROM viaggio v
        JOIN autista a ON a.id_autista = v.id_autista
        WHERE v.citta_partenza = ? AND v.citta_destinazione = ?
          AND v.data_partenza = ? AND v.prenotazioni_chiuse = 0
        ORDER BY v.ora_partenza');
    $query->execute([$partenza, $arrivo, $data]);
    $viaggi = $query->fetchAll();
}
?>
<form>
  <label>Da <input name="partenza" required
    value="<?= htmlspecialchars($partenza) ?>"></label>
  <label>a <input name="arrivo" required
    value="<?= htmlspecialchars($arrivo) ?>"></label>
  <label>il <input type="date" name="data" required
    value="<?= htmlspecialchars($data) ?>"></label>
  <button>Cerca</button>
</form>
<?php if ($ricerca && !$viaggi): ?>
<p>Nessun viaggio disponibile.</p>
<?php elseif ($ricerca): ?>
<table>
  <tr><th>Autista</th><th>Auto</th><th>Ora</th><th>Contributo</th></tr>
  <?php foreach ($viaggi as $v): ?>
  <tr>
    <td><?= htmlspecialchars($v['cognome'] . ' ' . $v['nome']) ?></td>
    <td><?= htmlspecialchars($v['auto_modello'] . ', '
        . $v['auto_targa']) ?></td>
    <td><?= htmlspecialchars($v['ora_partenza']) ?></td>
    <td><?= $v['contributo'] ?> euro</td>
  </tr>
  <?php endforeach; ?>
</table>
<?php endif; ?>`,
        commento: '<p>Qui la pagina gira su un database di prova. Sul server cambi solo i dati della connessione. La parte lato client è il modulo: <code>required</code> e <code>type="date"</code> aiutano chi scrive, ma il server deve rifare i controlli, perché l’indirizzo si può scrivere a mano.</p>' }
    ]},

    { nome: 'Consigli', attivita: [
      { id: 'quesiti', tipo: 'quesiti', nome: 'Scegli i quesiti', quanti: 2, guidata: true, unita: 'Quesito',
        guida: 'Leggilo tutto e conta quante cose chiede. Poi di’ con sincerità come ti senti.',
        sento: ['Lo so fare', 'Ho dubbi', 'Non saprei iniziare'],
        consegna: 'Nella seconda parte se ne svolgono due su quattro. Leggili tutti, poi scegli.',
        voci: [
          { n: 'I', testo: 'In relazione al tema proposto nella prima parte, il candidato integri il modello già realizzato al fine di gestire in automatico il numero di posti disponibili nei vari viaggi, evitando che sia responsabilità dell’autista dichiarare chiuse le prenotazioni sul portale. Nel momento in cui inserisce un viaggio, l’autista dichiara il numero massimo di posti disponibili. Mano a mano che gli autisti accettano le prenotazioni, il sistema visualizzerà solo i viaggi con posti ancora disponibili: a tal fine, una prenotazione non ancora accettata dall’autista non comporta alcun impegno del posto, che resta così ancora disponibile per prenotazioni di altri passeggeri. Per ciascun viaggio, la piattaforma mostrerà il numero dei posti disponibili e il numero delle prenotazioni non ancora accettate. Il candidato sviluppi poi la pagina web, sia lato client che lato server, per fornire ai passeggeri tali informazioni.',
            t: 'Posti disponibili calcolati in automatico', c: 'Conviene se la query a e la pagina ti sono riuscite: le riusi quasi tutte. Il punto delicato è il conteggio: i posti occupati sono solo quelli delle prenotazioni accettate, e un viaggio senza prenotazioni deve comparire.' },
          { n: 'II', testo: 'In relazione al tema proposto nella prima parte, il candidato immagini di volere documentare al committente l’operatività della piattaforma proposta. A tal fine, imposti una relazione tecnica che presenti le principali caratteristiche dell’applicazione Web in termini di organizzazione e funzionalità. In particolare, imposti la struttura di tale relazione, motivando le scelte e scrivendo un esempio significativo dei relativi contenuti.',
            t: 'Relazione tecnica per il committente', c: 'Niente codice, ma tre richieste: la struttura, le motivazioni e un esempio scritto per intero. Rischio tipico: fare solo l’indice. Ricorda che la legge il committente, non un programmatore.' },
          { n: 'III', testo: 'Dato il seguente schema relazionale: film (id, titolo, durata, anno di produzione, genere); attore (id, nome, cognome, data_nascita, fotografia); recita (id_film, id_attore, ruolo); il candidato: determini la modalità di gestione del campo ‘fotografia’ che prevede la memorizzazione di una immagine dell’attore in un formato grafico (es. JPG); formalizzi in linguaggio SQL lo schema fisico corrispondente allo schema relazionale, sapendo che: a. il campo ‘genere’ ammette solo i seguenti valori: fantasy, giallo, commedia, horror, drammatico, fantascienza, azione; b. per la relazione ‘recita’, i campi ‘id_film’ e ‘id_attore’ referenziano rispettivamente la chiave primaria delle relazioni ‘film’ e ‘attore’; discuta l’uso degli indici nel modello fisico di una base di dati e suggerisca con motivato giudizio indici appropriati per questo schema relazionale, definendoli in linguaggio SQL.',
            t: 'Film e attori: tabelle, immagini e indici', c: 'I CREATE TABLE mancano nella prima parte: qui li puoi mostrare. Chiede tre cose: come salvare la foto, le tabelle con i vincoli e gli indici. Sugli indici serve il perché, non solo il comando.' },
          { n: 'IV', testo: 'Un’azienda desidera sviluppare un’applicazione Web per la prenotazione on-line di eventi culturali, fruibile sia da computer desktop che da dispositivi mobili come tablet e smartphone. Il candidato esponga i punti critici da affrontare relativamente alle differenti proprietà di visualizzazione delle varie tipologie di dispositivi e alla rispettiva fruizione dei contenuti. Illustri possibili misure risolutive, con esempi relativi all’applicazione in questione.',
            t: 'Una pagina che funziona su computer e telefono', c: 'Conviene se conosci il responsive design. Per ogni problema scrivi una soluzione e un esempio sugli eventi culturali: un discorso generico vale poco.' }
        ],
        aiuti: ['Leggi tutti e quattro i quesiti prima di iniziare la prima parte: il primo riusa il tuo schema.', 'Conta quante cose chiede ogni quesito: tabella, codice, spiegazione, motivazione.', 'Un quesito di teoria e uno pratico bilanciano il rischio.'] },
      { id: 'tempo', tipo: 'tempo', nome: 'Il tempo',
        piano: [
          ['parti dalla fine', 'Quanto tieni per rileggere? Fissalo subito: è la prima cosa che si sacrifica.'],
          ['la parte che regge le altre', 'Se sbagli qui, sbagli anche dopo. Qual è? Dalle abbastanza minuti.'],
          ['distribuisci il resto', 'In quale parte sei più lento? Arriva a 6 ore, poi premi Verifica.'] ],
        consegna: 'Hai 6 ore. Distribuisci i minuti e verifica se il piano regge.',
        voci: [
          { t: 'Lettura e scelta dei quesiti', v: 25, min: 15, m: 'Il testo è lungo: con meno di 15 minuti rischi di perdere una regola, come il feedback in due direzioni.' },
          { t: 'Analisi e schema E-R', v: 75, min: 45, m: 'Lo schema regge tutto il resto: un errore qui si ripete nelle query.' },
          { t: 'Schema logico', v: 30, min: 15, m: 'Lo schema logico è un punto a parte della traccia: non saltarlo.' },
          { t: 'Tre query SQL', v: 50, min: 30, m: 'La query c richiede tempo: con meno di 30 minuti non riesci a controllarla.' },
          { t: 'Applicazione web', v: 75, min: 45, m: 'Il punto 4 chiede sia il progetto sia il codice.' },
          { t: 'Due quesiti', v: 75, min: 50, m: 'I quesiti da svolgere sono due: calcola almeno 25 minuti ciascuno.' },
          { t: 'Rilettura', v: 30, min: 15, m: 'Lascia almeno 15 minuti per rileggere: è il momento in cui si trovano le richieste dimenticate.' }
        ],
        aiuti: ['La prima parte non chiede i CREATE TABLE: non scriverli ti fa guadagnare tempo.', 'Se una query non riesce, scrivi la struttura e vai avanti. Ci torni alla fine.', 'I minuti proposti nella soluzione sono un esempio, non una regola.'] },
      { id: 'valuta', tipo: 'valuta', nome: 'Rileggi il lavoro', guidata: true, unita: 'Indicatore',
        guida: 'Pensa a questa prova, non a come vai di solito. Che cosa risponderesti alla commissione?',
        consegna: 'Nel 2017 la valutazione era diversa. Qui trovi i quattro indicatori usati oggi: dove pensi di essere?',
        livelli: ['Da rivedere', 'Quasi', 'Sicuro'],
        voci: [
          { t: 'Conoscenze',
            prova: 'Spiega a voce, in un minuto, la differenza tra WHERE e HAVING.',
            p: 4, d: 'So spiegare chiavi, vincoli, raggruppamenti e tipi di JOIN che ho usato.', c: 'Riprendi le lezioni di SQL sui punti in cui hai aperto più aiuti.' },
          { t: 'Analisi del caso e scelte', dove: 'ipotesi',
            prova: 'Apri il Riepilogo e rileggi le tue ipotesi: in ognuna c’è il perché?',
            p: 6, d: 'Ogni ipotesi è scritta e motivata, e lo schema la rispetta.', c: 'Torna a «Le tue ipotesi»: per ognuna aggiungi un «perché».' },
          { t: 'Completezza e correttezza', dove: 'er',
            prova: 'Scorri la traccia dal punto 1 al punto 4: sai dire dove hai risposto a ognuno?',
            p: 6, d: 'Ho risposto a tutti i punti da 1 a 4 e le query danno il risultato atteso.', c: 'Rileggi i punti da 1 a 4 nella traccia e spunta quelli davvero completi.' },
          { t: 'Capacità di argomentare', dove: 'motivato',
            prova: 'Racconta il tuo schema E-R a voce, senza guardarlo. Ti fermi da qualche parte?',
            p: 4, d: 'Chi legge capisce le mie scelte senza chiedermi nulla.', c: 'Fai leggere le tue ipotesi a un compagno: se ti fa domande, manca un pezzo.' }
        ],
        aiuti: ['I punti in gioco sono 20 in tutto. Dieci riguardano argomentazione e scelte motivate.', 'Rileggi come se fossi la commissione: che cosa chiederesti all’orale?', 'Copia il riepilogo e confrontalo con quello di un compagno.'] }
    ]}
  ],

  schemaSql: `
CREATE TABLE autista (id_autista INTEGER PRIMARY KEY, nome VARCHAR(50) NOT NULL, cognome VARCHAR(50) NOT NULL, telefono VARCHAR(20) NOT NULL, email VARCHAR(100) NOT NULL UNIQUE, num_patente VARCHAR(20) NOT NULL UNIQUE, scadenza_patente DATE NOT NULL, auto_modello VARCHAR(50) NOT NULL, auto_targa VARCHAR(10) NOT NULL);
CREATE TABLE passeggero (id_passeggero INTEGER PRIMARY KEY, nome VARCHAR(50) NOT NULL, cognome VARCHAR(50) NOT NULL, documento VARCHAR(20) NOT NULL, telefono VARCHAR(20) NOT NULL, email VARCHAR(100) NOT NULL UNIQUE);
CREATE TABLE viaggio (id_viaggio INTEGER PRIMARY KEY, id_autista INT NOT NULL REFERENCES autista(id_autista), citta_partenza VARCHAR(60) NOT NULL, citta_destinazione VARCHAR(60) NOT NULL, data_partenza DATE NOT NULL, ora_partenza TIME NOT NULL, durata_minuti INT NOT NULL, contributo DECIMAL(6,2) NOT NULL CHECK (contributo >= 0), prenotazioni_chiuse INT NOT NULL DEFAULT 0 CHECK (prenotazioni_chiuse IN (0, 1)));
CREATE TABLE prenotazione (id_prenotazione INTEGER PRIMARY KEY, id_viaggio INT NOT NULL REFERENCES viaggio(id_viaggio), id_passeggero INT NOT NULL REFERENCES passeggero(id_passeggero), stato VARCHAR(10) NOT NULL CHECK (stato IN ('in attesa', 'accettata', 'rifiutata')), UNIQUE (id_viaggio, id_passeggero));
CREATE TABLE feedback (id_prenotazione INT NOT NULL REFERENCES prenotazione(id_prenotazione), destinatario VARCHAR(10) NOT NULL CHECK (destinatario IN ('autista', 'passeggero')), voto INT NOT NULL CHECK (voto BETWEEN 1 AND 5), giudizio VARCHAR(500) NOT NULL, PRIMARY KEY (id_prenotazione, destinatario));
INSERT INTO autista VALUES (1,'Mario','Rossi','333 0000001','rossi@esempio.it','PAT0001','2022-05-01','Fiat Panda','AA111AA'),(2,'Giuseppe','Verdi','333 0000002','verdi@esempio.it','PAT0002','2020-11-15','Ford Focus','BB222BB'),(3,'Elena','Riva','333 0000003','riva@esempio.it','PAT0003','2024-02-28','Toyota Yaris','CC333CC');
INSERT INTO passeggero VALUES (1,'Anna','Bianchi','CI0001','333 0000011','bianchi@esempio.it'),(2,'Luca','Neri','CI0002','333 0000012','neri@esempio.it'),(3,'Sara','Gallo','CI0003','333 0000013','gallo@esempio.it'),(4,'Ada','Conti','CI0004','333 0000014','conti@esempio.it'),(5,'Paolo','Greco','CI0005','333 0000015','greco@esempio.it');
INSERT INTO viaggio VALUES
(1,1,'Milano','Bologna','2017-07-10','08:30',150,15,0),
(2,2,'Milano','Bologna','2017-07-10','07:15',140,16,0),
(3,3,'Milano','Bologna','2017-07-10','06:45',145,10,1),
(4,1,'Milano','Bologna','2017-07-11','09:00',150,14,0),
(5,2,'Bologna','Milano','2017-07-10','18:00',140,12,0),
(6,3,'Milano','Torino','2017-07-10','10:00',100,9,0),
(7,1,'Roma','Napoli','2017-06-10','09:00',135,11,1),
(8,2,'Milano','Genova','2017-06-12','14:30',110,8,1);`,
  datiQuery: `
INSERT INTO prenotazione VALUES (1,7,1,'accettata'),(2,7,2,'accettata'),(3,8,1,'accettata'),(4,8,3,'accettata'),(5,1,1,'accettata'),(6,1,2,'in attesa'),(7,1,3,'in attesa'),(8,1,4,'in attesa'),(9,2,2,'rifiutata'),(10,8,5,'accettata');
INSERT INTO feedback VALUES
(1,'passeggero',5,'Puntuale e gentile'),(1,'autista',4,'Guida tranquilla'),
(2,'passeggero',2,'In ritardo di mezz’ora'),(2,'autista',5,'Ottimo viaggio'),
(3,'passeggero',4,'Simpatica'),(3,'autista',3,'Poco spazio per i bagagli'),
(4,'passeggero',4,'Tutto bene'),(4,'autista',5,'Molto disponibile'),
(10,'passeggero',5,'Perfetto');`,
  /* Secondo controllo con dati diversi: smaschera le risposte scritte a mano. */
  varianteSql: `
INSERT INTO viaggio VALUES (9,3,'Milano','Bologna','2017-07-10','08:00',145,18,0);
INSERT INTO prenotazione VALUES (11,8,2,'accettata'),(12,1,5,'in attesa');
INSERT INTO feedback VALUES (11,'passeggero',4,'Questa volta puntuale');
UPDATE autista SET auto_modello='Fiat Tipo', auto_targa='DD444DD' WHERE id_autista=1;`
};
