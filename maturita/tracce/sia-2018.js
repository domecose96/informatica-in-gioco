/* Contenuti della prova. Qui non c'è codice del percorso: solo testo, risposte e controlli.
   Marcatori nel testo: {e:id|parole} entità, {a:…} attributo, {v:…} vincolo, {r:…} richiesta.
   La prima parte non chiede i CREATE TABLE. La pagina PHP è il quesito I della seconda parte. */
(window.TRACCE = window.TRACCE || {})['sia-2018'] = {
  id: 'sia-2018',
  titolo: 'SIA 2018',
  sottotitolo: 'Il crowdfunding di DonateFor',
  codice: 'I044',
  minuti: 360,
  oggi: '2018-06-21', // il giorno fermato nel database di prova: serve per «alla data odierna»
  fonte: 'Ministero dell’istruzione, dell’università e della ricerca, esame di Stato 2018, sessione ordinaria, codice I044, articolazione Sistemi informativi aziendali.',

  testo: [
    { t: 'Il crowdfunding, cioè la raccolta collettiva di fondi principalmente tramite Internet, è una modalità di finanziamento dal basso che coinvolge persone che offrono un micro-finanziamento per la realizzazione di progetti, eventualmente in cambio di un utile o di un prodotto.' },
    { t: 'Una società informatica intende realizzare il portale web “DonateFor” di crowdfunding per la raccolta di finanziamenti-donazioni a favore di {e:progetto|progetti}, {v:promuove|promossi da} {e:onlus|organizzazioni Onlus} di utilità sociale, per consentire l’incontro tra progetti e {e:donatore|finanziatori-donatori}.' },
    { t: 'Le {e:onlus|Onlus}, grazie al portale, pubblicizzano i loro {e:progetto|progetti} indicandone {a:finalita|finalità e beneficiari}. I {e:donatore|donatori} sono liberi di scegliere {a:importo|l’entità della donazione} {v:soglia|al di sopra di una soglia minima}. Per alcuni progetti {v:ricompensa|può essere prevista in cambio} una {a:premio|“ricompensa”}, indicata dalla Onlus, non in denaro ma di natura diversa; ad esempio, per una donazione ad un progetto di restauro di un dipinto, la Onlus può proporre come ricompensa un biglietto per l’inaugurazione del dipinto restaurato.' },
    { t: 'Al momento della {e:donazione|donazione}, il donatore deve effettuare il pagamento del contributo di micro-finanziamento {v:elettronica|in modalità elettronica}. Per ogni progetto è definito dalla Onlus {a:richiesto|l’ammontare del finanziamento} ed {a:scadenza|un tempo limite} per la raccolta dei fondi. {v:termina|La raccolta termina} al raggiungimento dell’importo richiesto o alla scadenza del tempo limite. Se a tale scadenza non sarà stato raggiunto l’importo prefissato, {v:restituisce|la Onlus restituirà ai donatori i rispettivi finanziamenti} e non attiverà il progetto.' },
    { t: 'Il portale “DonateFor”, oltre alla raccolta fondi, svolge la funzione di {r:vetrina|vetrina dei progetti finanziati}, dei quali rendiconta l’attuazione e i successivi sviluppi. Nomi dei donatori ed importi delle donazioni {v:nascosti|non sono visibili agli utenti generici} sul portale Web: esso riporterà solo, per ciascun progetto, oltre alla presentazione del progetto stesso, {r:contatori|il numero di donazioni e l’importo fino a quel momento raggiunto}. L’area web di ciascun progetto può prevedere funzioni “social” per creare intorno al progetto una comunità di sostegno.' },
    { t: 'Il candidato, fatte le opportune {r:ipotesi|ipotesi aggiuntive}:' },
    { n: '1.', t: 'Discuta {r:tecnologie|le tecnologie disponibili} che possono supportare l’effettuazione dei pagamenti on-line garantendo {r:sicurezza|la sicurezza della transazione}, anche {r:esempio|esemplificandone l’applicazione} al caso del versamento delle donazioni.' },
    { n: '2.', t: 'Sviluppi uno {r:er|schema concettuale} della porzione della base di dati a supporto del portale “DonateFor”, che dovrà prevedere: i {e:progetto|progetti}, con i dati identificativi e descrittivi, tra i quali un {a:titolo|titolo}, {v:ambiti|uno o più} {e:ambito|ambiti di appartenenza} (quali cultura, arte, musica, …), {a:video|un video di presentazione}, {a:obiettivi|la descrizione degli obiettivi}, i dati necessari per la gestione della raccolta fondi come sopra descritta; le {e:onlus|Onlus}, con i {a:societari|dati societari}; i {e:donatore|donatori}, con i {a:anagrafici|dati anagrafici, codice fiscale ed email}; la gestione delle {e:donazione|donazioni}, memorizzando per ciascuna: {a:importo|importo}, {a:modalita|modalità e data del pagamento}.' },
    { n: '3.', t: 'Derivi il corrispondente {r:logico|schema logico relazionale}.' },
    { n: '4.', t: 'Sviluppi in linguaggio SQL le query per ottenere le seguenti informazioni:' },
    { n: 'a)', t: '{r:qa|elenco delle donazioni fatte ad un certo progetto};' },
    { n: 'b)', t: '{r:qb|per ogni progetto}, visualizzare la {r:qb|somma delle donazioni} alla data odierna.' }
  ],

  bersagli: {
    progetto: 'Per che cosa si raccolgono i soldi?',
    promuove: 'Quale verbo collega un progetto a chi lo propone?',
    onlus: 'Chi propone i progetti?',
    donatore: 'Chi mette i soldi?',
    finalita: 'Che cosa si racconta di un progetto per convincere chi legge?',
    importo: 'Quanto si dona: chi lo decide? Dove è scritto?',
    soglia: 'Si può donare qualunque cifra?',
    ricompensa: 'C’è sempre qualcosa in cambio?',
    premio: 'Come si chiama ciò che il donatore può ricevere?',
    donazione: 'Che cosa succede quando una persona versa un contributo?',
    elettronica: 'Si può pagare in contanti?',
    richiesto: 'Quanto serve per realizzare il progetto?',
    scadenza: 'Fino a quando si può donare?',
    termina: 'In quali due casi non si può più donare?',
    restituisce: 'Che cosa succede ai soldi se non bastano?',
    vetrina: 'A che cosa serve il portale, oltre che a raccogliere?',
    nascosti: 'Che cosa non deve leggere chi visita il sito?',
    contatori: 'Quali due numeri mostra ogni progetto?',
    ipotesi: 'Che cosa puoi aggiungere tu quando il testo non basta?',
    tecnologie: 'Di che cosa devi discutere al punto 1?',
    sicurezza: 'Quale garanzia chiede il punto 1?',
    esempio: 'Basta la teoria, al punto 1?',
    er: 'Quale disegno viene chiesto?',
    titolo: 'Come si chiama un progetto?',
    ambiti: 'Un progetto può riguardare solo un settore?',
    ambito: 'Cultura, arte, musica: che cosa sono?',
    video: 'Quale materiale presenta il progetto?',
    obiettivi: 'Quale testo spiega che cosa vuole fare il progetto?',
    societari: 'Quali dati servono su chi propone?',
    anagrafici: 'Quali dati servono su chi dona?',
    modalita: 'Oltre all’importo, che cosa si registra di ogni versamento?',
    logico: 'Che cosa viene subito dopo il disegno?',
    qa: 'La prima interrogazione riguarda tutte le donazioni?',
    qb: 'La seconda interrogazione riguarda un progetto solo?'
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
          { t: 'Progetto', dove: 'progetto', guida: 'Quante informazioni dà il testo su un progetto? Si può contare?',
            bene: 'Ha titolo, video, obiettivi, importo richiesto e tempo limite: è il centro dello schema.',
            ok: 'Entità', no: 'Ha un titolo, un video e una scadenza: può essere solo una caratteristica di qualcos’altro?' },
          { t: 'Importo raggiunto', dove: 'contatori', guida: 'Arriva una nuova donazione. Che cosa succede a questo numero?',
            bene: 'È la somma delle donazioni: si ottiene con la query b.',
            ok: 'Si calcola', no: 'Se una donazione in più cambia questo numero, conviene salvarlo?' },
          { t: 'Ambito', dove: 'ambiti', guida: 'Un progetto può averne più di uno? E lo stesso ambito può tornare in altri progetti?',
            bene: 'Un progetto ne ha uno o più, e ogni ambito raccoglie molti progetti: non basta una colonna.',
            ok: 'Entità', no: 'Un progetto può essere insieme di arte e di cultura: basta un solo valore?' },
          { t: 'Promuovere un progetto', dove: 'promuove', guida: 'È un verbo. Chi promuove, e che cosa?',
            bene: 'Collega la Onlus ai progetti che propone.',
            ok: 'Associazione', no: 'È un verbo tra due oggetti che hai già trovato: quali?' },
          { t: 'Codice fiscale', dove: 'anagrafici', guida: 'È qualcosa a sé o descrive una persona?',
            bene: 'È un dato del donatore e non si ripete: due persone non hanno lo stesso.',
            ok: 'Attributo', no: 'È un singolo valore: di chi parla?' },
          { t: 'Donazione', dove: 'donazione', guida: 'Quali dati ha? La stessa persona può donare due volte allo stesso progetto?',
            bene: 'Ha importo, modalità e data, e la stessa persona può donare più volte allo stesso progetto.',
            ok: 'Entità', accetta: { 'Associazione': 'Si può disegnare come associazione tra donatore e progetto. Attento però: in quel modo la stessa persona potrebbe donare una volta sola allo stesso progetto.' }, no: 'Ha un importo, una modalità e una data, e la si può contare: di che cosa si tratta?' },
          { t: 'Tempo limite', dove: 'scadenza', guida: 'È un singolo valore? Che cosa descrive?',
            bene: 'È una data fissata dalla Onlus: descrive il progetto.',
            ok: 'Attributo', no: 'Lo decide la Onlus una volta sola: se non lo conservi, puoi ricostruirlo?' },
          { t: 'Raccolta terminata, sì o no', dove: 'termina', guida: 'Da quali due fatti dipende? Li hai già nel database?',
            bene: 'Dipende dalla data di oggi e dalla somma delle donazioni: si ricava ogni volta.',
            ok: 'Si calcola', accetta: { 'Attributo': 'Si può salvare, ma qualcuno deve aggiornarlo il giorno della scadenza. Se se ne dimentica, il dato è falso.' }, no: 'Termina quando scade il tempo o si raggiunge l’importo: due cose che il database sa già.' },
          { t: 'Ricompensa', dove: 'ricompensa', guida: 'Quante informazioni dà il testo? C’è per ogni progetto?',
            bene: 'Il testo parla di una ricompensa per progetto, e non sempre c’è: basta un campo che può restare vuoto.',
            ok: 'Attributo', accetta: { 'Entità': 'Va bene se vuoi più ricompense per lo stesso progetto, per esempio una per ogni fascia di importo. Scrivilo tra le ipotesi.' }, no: 'Nel testo è solo una frase che descrive che cosa si riceve: di che cosa è una caratteristica?' }
        ],
        aiuti: ['Un’entità ha dati propri e si può contare: «quanti progetti ci sono?»', 'Un’associazione è spesso un verbo tra due nomi: chi promuove che cosa?', 'Se un valore si ottiene da altri dati, di solito non si memorizza.'] },

      { id: 'aperti', tipo: 'abbina', nome: 'Lo dice o no?', guidata: true, luceDopo: true, unita: 'Domanda', poi: 'Hai trovato i quattro punti aperti: ora decidi tu.',
        consegna: 'Un’ipotesi serve solo dove la traccia tace. Per ogni domanda cerca la risposta nel testo: c’è, o devi deciderla tu?',
        opzioni: ['Lo dice il testo', 'Devo deciderlo io'],
        voci: [
          { t: 'Un progetto può appartenere a più ambiti?', dove: 'ambiti', guida: 'Cerca l’elenco dei dati di un progetto, al punto 2.', ok: 'Lo dice il testo',
            bene: 'Sì: «uno o più ambiti di appartenenza». Almeno uno è obbligatorio.', no: 'Rileggi le parole illuminate: quanti ambiti?' },
          { t: 'La donazione minima è uguale per tutti i progetti?', dove: 'soglia', guida: 'Il testo parla di una soglia. Dice anche chi la fissa?', ok: 'Devo deciderlo io',
            bene: 'La soglia esiste, ma il testo non dice se è una per tutto il portale o una per ogni progetto. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono che c’è una soglia. Dicono anche a chi appartiene?' },
          { t: 'Raggiunto l’importo, si può donare ancora?', dove: 'termina', guida: 'Cerca quando finisce la raccolta.', ok: 'Lo dice il testo',
            bene: 'No: la raccolta termina al raggiungimento dell’importo, anche se manca tempo alla scadenza.', no: 'Rileggi tutta la frase illuminata: i casi sono due.' },
          { t: 'Un progetto può offrire ricompense diverse, a seconda dell’importo?', dove: 'ricompensa', guida: 'Il testo parla di una ricompensa. Esclude che siano di più?', ok: 'Devo deciderlo io',
            bene: 'Il testo parla di «una ricompensa», ma non dice se possono essere più di una. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono che può esserci. Dicono anche quante, e per quali importi?' },
          { t: 'Un visitatore può leggere chi ha donato?', dove: 'nascosti', guida: 'Cerca che cosa vedono gli utenti generici.', ok: 'Lo dice il testo',
            bene: 'No: vede solo il numero di donazioni e l’importo raggiunto. Serve quindi distinguere chi sta guardando.', no: 'Rileggi le parole illuminate e l’inizio della frase.' },
          { t: 'Quando i soldi vengono restituiti, la donazione resta nel database?', dove: 'restituisce', guida: 'Il testo parla dei soldi. Parla anche dei dati?', ok: 'Devo deciderlo io',
            bene: 'Il testo dice che i soldi tornano ai donatori, non che cosa succede alla riga che li registrava. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono che fine fanno i soldi. E i dati?' },
          { t: 'Un’azienda può proporre un progetto?', dove: 'promuove', guida: 'Cerca da chi arrivano i progetti.', ok: 'Lo dice il testo',
            bene: 'No: i progetti sono promossi da organizzazioni Onlus.', no: 'Rileggi le parole illuminate e quelle subito dopo.' },
          { t: 'Nella query b sommi anche le donazioni restituite?', dove: 'qb', guida: 'La richiesta parla della somma delle donazioni. Distingue tra quelle ancora valide e le altre?', ok: 'Devo deciderlo io',
            bene: 'La traccia chiede «la somma delle donazioni» e non parla di quelle restituite. Sarà una tua ipotesi.', no: 'Rileggi le parole illuminate: c’è scritto quali donazioni contano?' }
        ],
        aiuti: ['Cerca nel testo la parola principale della domanda e rileggi tutta la frase.', 'Parole come «uno o più», «termina» e «solo» sono risposte: lì la traccia ha già deciso.', 'Se per rispondere devi aggiungere qualcosa di tuo, è un punto aperto.'] },

      { id: 'scelte', tipo: 'scelte', nome: 'Le tue ipotesi', ipotesi: true, libera: 'Hai notato un altro punto che la traccia non decide? Se non ne trovi, vai avanti.', guidata: true, unita: 'Ipotesi',
        consegna: 'Ecco i quattro punti che la traccia lascia aperti. Per ognuno scegli, guarda la conseguenza e scrivi l’ipotesi con parole tue.',
        domande: [
          { chiave: 'soglia', comune: 'progetto', dove: 'soglia', guida: 'Un restauro da 50.000 euro e una festa di quartiere: 10 euro vanno bene per tutti e due?',
            t: 'Chi fissa la donazione minima?', opzioni: [
            { t: 'La Onlus, per ogni progetto', valore: 'progetto', breve: 'una soglia minima per ogni progetto', esito: 'ok', e: 'La Onlus fissa già importo e scadenza: la soglia è un altro dato del progetto.',
              esempio: 'Si suppone che la soglia minima sia fissata dalla Onlus per ogni progetto, insieme all’importo richiesto e alla scadenza, perché i progetti possono avere dimensioni molto diverse.' },
            { t: 'Il portale, uguale per tutti', valore: 'portale', breve: 'una soglia minima unica per il portale', esito: 'si', e: 'Accettabile e più semplice: la soglia è una regola dell’applicazione e nello schema non compare.',
              esempio: 'Si suppone che la soglia minima sia unica per tutto il portale, perché dipende dal costo di ogni pagamento elettronico, e che sia controllata dall’applicazione.' },
            { t: 'Nessuno: si accetta qualunque cifra', esito: 'no', e: 'La traccia dice che una soglia minima c’è. Un’ipotesi non può cancellarla.' } ] },
          { chiave: 'premi', comune: 'campo', dove: 'ricompensa', guida: 'Chi dona 10 euro e chi ne dona 500 ricevono la stessa cosa?',
            t: 'Quante ricompense può avere un progetto?', opzioni: [
            { t: 'Al massimo una', valore: 'campo', breve: 'al massimo una ricompensa per progetto', esito: 'ok', e: 'Basta un campo del progetto, che resta vuoto quando la ricompensa non c’è.',
              esempio: 'Si suppone che ogni progetto preveda al massimo una ricompensa, uguale per tutti i donatori, perché la traccia parla di «una ricompensa» indicata dalla Onlus.' },
            { t: 'Più di una, in base all’importo', valore: 'tabella', breve: 'più ricompense per progetto, in base all’importo', esito: 'si', e: 'Accettabile: è ciò che fanno molti siti di crowdfunding. Serve un’entità in più, collegata al progetto.',
              esempio: 'Si suppone che un progetto possa prevedere più ricompense, ognuna con un importo minimo, perché così la Onlus incoraggia donazioni più alte.' },
            { t: 'Una, obbligatoria per tutti i progetti', esito: 'no', e: 'La traccia dice «per alcuni progetti»: non può essere obbligatoria.' } ] },
          { chiave: 'resi', comune: 'data', dove: 'restituisce', guida: 'Sara chiede alla Onlus: «Mi avete rimborsato? Quando?». Dove guardi?',
            t: 'Un progetto scade senza raggiungere l’importo. Che cosa fai delle sue donazioni nel database?', opzioni: [
            { t: 'Restano, con la data di restituzione', valore: 'data', breve: 'donazioni restituite segnate con una data', esito: 'ok', e: 'Una data vuota vuol dire «non restituita». Si sa sempre chi è già stato rimborsato.',
              esempio: 'Si suppone che ogni donazione abbia una data di restituzione, vuota finché il denaro non viene reso, perché la Onlus deve poter dimostrare i rimborsi fatti.' },
            { t: 'Restano uguali: si capisce dal progetto', valore: 'progetto', breve: 'donazioni restituite ricavate dal progetto', esito: 'si', e: 'Accettabile: progetto scaduto e importo non raggiunto vuol dire donazioni da restituire. Non sai però se il rimborso è già partito.',
              esempio: 'Si suppone che la restituzione si ricavi dal progetto, quando è scaduto senza raggiungere l’importo, perché così non si memorizza un dato che si può calcolare.' },
            { t: 'Le cancello', esito: 'no', e: 'Cancellando le righe perdi la prova di pagamenti veri, e non sai più a chi restituire il denaro.' } ] },
          { chiave: 'somma', dove: 'qb', guida: 'Il progetto della scuola aveva raccolto 200 euro, poi resi ai donatori. Che numero mostri oggi?',
            t: 'Nella query b, sommi anche le donazioni restituite?', opzioni: [
            { t: 'Sì, tutte quelle ricevute', valore: 'tutte', breve: 'nella query b tutte le donazioni ricevute', esito: 'ok', e: 'La richiesta parla di «somma delle donazioni», senza distinguere: il numero dice quanto era stato raccolto.',
              esempio: 'Si suppone che la somma comprenda tutte le donazioni ricevute, anche se poi restituite, perché la traccia non fa distinzioni e il numero mostra il sostegno ottenuto.' },
            { t: 'No, solo quelle non restituite', valore: 'valide', breve: 'nella query b solo le donazioni non restituite', esito: 'si', e: 'Accettabile se lo motivi: il numero dice quanto denaro ha davvero il progetto oggi.',
              esempio: 'Si suppone che la somma comprenda solo le donazioni non restituite, perché «alla data odierna» indica il denaro disponibile oggi per il progetto.' } ] }
        ],
        aiuti: ['Prova ogni scelta su un caso concreto: Anna che dona due volte, la scuola che non raggiunge l’importo.', 'Chiediti se con la tua scelta riesci ancora a scrivere le due query e a rimborsare tutti.', 'Un’ipotesi è utile quando dice che cosa hai deciso e perché.'] }
    ]},

    { nome: 'Svolgi', attivita: [
      { id: 'pagamenti', tipo: 'abbina', nome: 'Pagamenti', guidata: true, unita: 'Domanda', poi: 'Hai la scaletta del punto 1. Ora passa allo schema.',
        consegna: 'Punto 1. Anna vuole donare 50 euro al restauro. Segui il suo pagamento: ogni risposta è un pezzo della discussione da scrivere.',
        voci: [
          { t: 'Quali modi di pagare offri ad Anna?', dove: 'tecnologie', guida: 'Il testo chiede le tecnologie, al plurale. Quali conosci? Quanto ci mette ognuna a confermare?',
            opzioni: ['Solo contanti alla Onlus', 'Carta, portafoglio elettronico e bonifico', 'Solo bonifico'], ok: 'Carta, portafoglio elettronico e bonifico',
            bene: 'Carta e portafoglio elettronico confermano subito. Il bonifico è adatto a cifre alte, ma quello ordinario arriva dopo uno o più giorni: la donazione resta in attesa. Confrontale così, nella risposta.',
            accetta: { 'Solo bonifico': 'È elettronico, quindi rispetta la traccia. Però il punto 1 chiede di discutere le tecnologie disponibili: descrivine più di una e confrontale.' }, no: 'La traccia chiede il pagamento «in modalità elettronica».' },
          { t: 'Prima di pagare: dove controlli la soglia minima?', dove: 'soglia', guida: 'Qualcuno invia 1 euro senza passare dal tuo modulo. Chi se ne accorge?',
            opzioni: ['Solo nel modulo, nel browser', 'Sul server, prima di aprire il pagamento', 'Dopo, restituendo i soldi'], ok: 'Sul server, prima di aprire il pagamento',
            bene: 'Il server controlla soglia, scadenza e importo ancora mancante. Se qualcosa non va, il pagamento non parte.', no: 'Il controllo deve essere sicuro e arrivare prima che Anna paghi.' },
          { t: 'Chi riceve il numero della carta di Anna?', dove: 'sicurezza', guida: 'Meno persone hanno quel numero, meglio è. A chi serve davvero?',
            opzioni: ['DonateFor, che lo salva nel database', 'La Onlus', 'Il gestore dei pagamenti'], ok: 'Il gestore dei pagamenti',
            bene: 'Il portale manda Anna sulla pagina di un gestore specializzato (payment gateway). DonateFor non vede il numero e non lo conserva: chi lo tratta deve rispettare regole severe, lo standard PCI DSS.', no: 'Se il database del portale venisse rubato, che cosa ci troverebbero?' },
          { t: 'Che cosa impedisce di leggere i dati mentre viaggiano?', dove: 'sicurezza', guida: 'I dati passano per molti computer prima di arrivare. Quale tecnica li rende illeggibili?',
            opzioni: ['HTTPS, cioè il protocollo TLS', 'L’hash della password', 'Il login'], ok: 'HTTPS, cioè il protocollo TLS',
            bene: 'TLS cifra i dati e controlla con un certificato che il sito sia quello vero. All’inizio usa chiavi asimmetriche, poi una chiave simmetrica, più veloce.', no: 'Serve qualcosa che protegga tutta la comunicazione, non solo l’accesso.' },
          { t: 'Un ladro conosce il numero della carta. Che cosa lo ferma?', dove: 'sicurezza', guida: 'Che cosa ti chiede la banca quando paghi on-line, oltre ai dati della carta?',
            opzioni: ['La data di scadenza della carta', 'HTTPS', 'La conferma con un secondo fattore'], ok: 'La conferma con un secondo fattore',
            bene: 'È l’autenticazione forte prevista dalla direttiva europea PSD2: servono due elementi diversi tra qualcosa che sai, qualcosa che hai e qualcosa che sei. Per esempio l’app della banca e l’impronta.', no: 'HTTPS protegge il viaggio dei dati, non dice chi li sta usando. E la scadenza è scritta sulla carta.' },
          { t: 'Anna paga e chiude subito il browser. Come lo scopre il portale?', dove: 'esempio', guida: 'Il portale non può contare sul browser di Anna. Chi altro sa che il pagamento è riuscito?',
            opzioni: ['Il gestore avvisa il server di DonateFor', 'Dalla pagina di ringraziamento', 'Anna manda una email'], ok: 'Il gestore avvisa il server di DonateFor',
            bene: 'Il gestore manda un messaggio direttamente al server. Il messaggio è firmato, così nessuno può inventarne uno.', no: 'Se il browser è chiuso, quella strada non funziona. Quali due computer possono parlarsi da soli?' },
          { t: 'Quando la donazione entra nella somma raccolta?', dove: 'contatori', guida: 'Se il pagamento viene rifiutato, che cosa deve mostrare il progetto?',
            opzioni: ['Quando Anna preme «Dona»', 'Dopo la conferma del gestore', 'Alla scadenza del progetto'], ok: 'Dopo la conferma del gestore',
            bene: 'Solo un pagamento confermato è una donazione. Il portale salva importo, modalità e data, e manda ad Anna una ricevuta per email.', no: 'Tra il clic e il pagamento può andare storto qualcosa. Quando sei sicuro?' }
        ],
        aiuti: ['Segui i soldi: browser di Anna, portale, gestore dei pagamenti, banca.', 'Per ogni passaggio chiediti: chi può leggere, chi può imbrogliare, chi conferma?', 'Nella risposta scritta usa quest’ordine: strumenti, sicurezza, esempio della donazione.'] },

      { id: 'er', tipo: 'er', nome: 'Schema E-R', guidata: true, unita: 'Associazione',
        consegna: 'Costruisci lo schema un’associazione alla volta: prima le entità che collega, poi (minimo, massimo).',
        valori: ['0,1', '1,1', '0,N', '1,N'],
        altezza: 340,
        entita: [
          { id: 'ONLUS', x: 100, y: 80 }, { id: 'PROGETTO', x: 480, y: 80 }, { id: 'AMBITO', x: 672, y: 290 },
          { id: 'DONATORE', x: 100, y: 290 }, { id: 'DONAZIONE', x: 480, y: 290 },
          { id: 'RICOMPENSA', x: 100, y: 185, solo: { premi: 'tabella' } } ],
        associazioni: [
          { id: 'promuove', dove: 'promuove', guida: 'Chi propone che cosa? Tocca le due entità che questa associazione collega.',
            no: 'Rileggi le parole illuminate: che cosa è promosso, e da chi?',
            x: 290, y: 80, w: 58, linee: ['M165 80H232', 'M348 80H415'], rami: [
            { e: 'ONLUS', x: 172, y: 70, ok: ['0,N'], accetta: { '1,N': 'Va bene se la Onlus si registra solo insieme al primo progetto. Con minimo 1 una Onlus appena iscritta non può esistere.' }, d: 'Quanti progetti può promuovere una Onlus? E appena iscritta?' },
            { e: 'PROGETTO', x: 408, y: 70, a: 'end', ok: ['1,1'], accetta: { '1,N': 'Possibile, ma il testo dice che importo e scadenza li definisce «la Onlus»: una sola.' }, d: 'Chi definisce importo e scadenza di un progetto? Quante Onlus sono?' } ] },
          { id: 'appartiene', dove: 'ambiti', guida: 'Cultura, arte, musica: di che cosa si sta parlando? Tocca due entità.',
            no: 'Che cosa viene classificato per cultura, arte e musica?',
            x: 672, y: 80, w: 58, linee: ['M545 80H614', 'M672 112V266'], rami: [
            { e: 'PROGETTO', x: 552, y: 70, ok: ['1,N'], d: 'A quanti ambiti appartiene un progetto? Rileggi le parole illuminate.' },
            { e: 'AMBITO', x: 680, y: 256, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 non potrebbe esistere un ambito che non ha ancora progetti.' }, d: 'Quanti progetti può avere un ambito? E appena creato?' } ] },
          { id: 'riceve', dove: 'donazione', guida: 'I soldi versati a che cosa servono? Tocca due entità.',
            no: 'Chi dona sceglie che cosa sostenere: che cosa?',
            x: 480, y: 185, w: 46, linee: ['M480 104V153', 'M480 217V266'], rami: [
            { e: 'PROGETTO', x: 488, y: 124, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 un progetto appena pubblicato, senza donazioni, non potrebbe esistere.' }, d: 'Quante donazioni può ricevere un progetto? E appena pubblicato?' },
            { e: 'DONAZIONE', x: 488, y: 256, ok: ['1,1'], d: 'Una donazione è fatta a quanti progetti?' } ] },
          { id: 'effettua', dove: 'donatore', guida: 'Chi versa il contributo? Tocca due entità.',
            no: 'Rileggi le parole illuminate: chi compie l’azione, e che cosa nasce?',
            x: 290, y: 290, w: 54, linee: ['M165 290H236', 'M344 290H415'], rami: [
            { e: 'DONATORE', x: 172, y: 280, ok: ['0,N'], accetta: { '1,N': 'Va bene se una persona entra nel database solo con la prima donazione. Con minimo 1 chi si è solo registrato non può esistere.' }, d: 'Quante donazioni può fare un donatore? E appena registrato?' },
            { e: 'DONAZIONE', x: 408, y: 280, a: 'end', ok: ['1,1'], d: 'Una donazione è fatta da quante persone?' } ],
            consiglio: 'Una donazione si accetta solo prima della scadenza, sopra la soglia e se l’importo non è già stato raggiunto. Nel disegno non si vede: scrivilo accanto allo schema come vincolo.' },
          { id: 'offre', solo: { premi: 'tabella' }, dove: 'ricompensa', guida: 'Hai deciso che le ricompense possono essere più di una. Da che cosa dipendono? Tocca due entità.',
            no: 'Rileggi le parole illuminate e l’inizio della frase: per che cosa è prevista?',
            x: 290, y: 185, w: 46, linee: ['M165 185H244', 'M336 185H430V104'], rami: [
            { e: 'PROGETTO', x: 422, y: 124, a: 'end', ok: ['0,N'], accetta: { '1,N': 'La traccia dice «per alcuni progetti»: gli altri non ne hanno.' }, d: 'Quante ricompense può avere un progetto? C’è sempre?' },
            { e: 'RICOMPENSA', x: 172, y: 175, ok: ['1,1'], d: 'Una ricompensa è legata a quanti progetti?' } ] } ],
        aiuti: ['Il minimo risponde a «può esistere senza?». Il massimo risponde a «quanti al più?».', 'Leggi ogni ramo partendo dall’entità: «un progetto è promosso da minimo … e massimo … Onlus».', 'Pensa al primo giorno: Onlus appena iscritte, progetti appena pubblicati, nessuna donazione.'] },

      { id: 'logico', tipo: 'abbina', nome: 'Schema logico', guidata: true, unita: 'Collegamento', poi: 'Ora scrivi le query.',
        consegna: 'Trasforma lo schema E-R in tabelle: dove va a finire ogni collegamento?',
        schema: [
          ['ONLUS', '<b>id_onlus</b>, denominazione, codice_fiscale, indirizzo, email, iban, password_hash'],
          { n: 'PROGETTO', c: '<b>id_progetto</b>, titolo, obiettivi, beneficiari, video, importo_richiesto, data_scadenza, soglia_minima, ricompensa', varianti: [
            { se: { soglia: 'portale' }, c: '<b>id_progetto</b>, titolo, obiettivi, beneficiari, video, importo_richiesto, data_scadenza, ricompensa' },
            { se: { premi: 'tabella' }, c: '<b>id_progetto</b>, titolo, obiettivi, beneficiari, video, importo_richiesto, data_scadenza, soglia_minima' },
            { se: { soglia: 'portale', premi: 'tabella' }, c: '<b>id_progetto</b>, titolo, obiettivi, beneficiari, video, importo_richiesto, data_scadenza' } ] },
          ['AMBITO', '<b>id_ambito</b>, nome'],
          ['DONATORE', '<b>id_donatore</b>, nome, cognome, codice_fiscale, email, password_hash'],
          { n: 'DONAZIONE', c: '<b>id_donazione</b>, importo, modalita, data_pagamento, data_restituzione', varianti: [{ se: { resi: 'progetto' }, c: '<b>id_donazione</b>, importo, modalita, data_pagamento' }] },
          { n: 'RICOMPENSA', c: '<b>id_ricompensa</b>, descrizione, importo_minimo', solo: { premi: 'tabella' } } ],
        voci: [
          { t: 'promuove (Onlus, progetto)', dove: 'promuove', guida: 'Guarda i massimi del tuo schema: da quale lato c’è un solo valore?',
            bene: 'Un progetto ha una sola Onlus: basta una colonna in PROGETTO.',
            metti: { 'Chiave esterna in ONLUS': [['ONLUS', '<i>id_progetto</i>']], 'Chiave esterna in PROGETTO': [['PROGETTO', '<i>id_onlus</i>']], 'Tabella a parte': [['PROMOZIONE', '<b><i>id_onlus</i>, <i>id_progetto</i></b>']] }, opzioni: ['Chiave esterna in ONLUS', 'Chiave esterna in PROGETTO', 'Tabella a parte'], ok: 'Chiave esterna in PROGETTO', no: 'Una Onlus promuove molti progetti: in quale tabella basta un solo valore?' },
          { t: 'appartiene (progetto, ambito)', dove: 'ambiti', guida: 'Un progetto ha più ambiti, e un ambito ha più progetti. Una colonna basta?',
            bene: 'I massimi sono N da tutte e due le parti: serve una tabella con le due chiavi.',
            metti: { 'Chiave esterna in PROGETTO': [['PROGETTO', '<i>id_ambito</i>']], 'Tabella a parte': [['APPARTENENZA', '<b><i>id_progetto</i>, <i>id_ambito</i></b>']], 'Chiave esterna in AMBITO': [['AMBITO', '<i>id_progetto</i>']] }, opzioni: ['Chiave esterna in PROGETTO', 'Tabella a parte', 'Chiave esterna in AMBITO'], ok: 'Tabella a parte', no: 'Il restauro è sia arte sia cultura. Se c’è una sola colonna, dove scrivi il secondo ambito?' },
          { t: 'riceve (progetto, donazione)', dove: 'donazione', guida: 'Una donazione può andare a due progetti?',
            bene: 'Una donazione va a un solo progetto: basta una colonna in DONAZIONE.',
            metti: { 'Chiave esterna in PROGETTO': [['PROGETTO', '<i>id_donazione</i>']], 'Tabella a parte': [['RACCOLTA', '<b><i>id_progetto</i>, <i>id_donazione</i></b>']], 'Chiave esterna in DONAZIONE': [['DONAZIONE', '<i>id_progetto</i>']] }, opzioni: ['Chiave esterna in PROGETTO', 'Tabella a parte', 'Chiave esterna in DONAZIONE'], ok: 'Chiave esterna in DONAZIONE', no: 'Un progetto riceve molte donazioni, una donazione va a un solo progetto.' },
          { t: 'effettua (donatore, donazione)', dove: 'donatore', guida: 'Il ragionamento è lo stesso di prima: da quale lato il massimo è 1?',
            bene: 'Una donazione è di una sola persona. DONAZIONE ha un codice proprio: così Anna può donare due volte allo stesso progetto.',
            metti: { 'Chiave esterna in DONAZIONE': [['DONAZIONE', '<i>id_donatore</i>']], 'Chiave esterna in DONATORE': [['DONATORE', '<i>id_donazione</i>']], 'Tabella a parte': [['VERSAMENTO', '<b><i>id_donatore</i>, <i>id_donazione</i></b>']] }, opzioni: ['Chiave esterna in DONAZIONE', 'Chiave esterna in DONATORE', 'Tabella a parte'], ok: 'Chiave esterna in DONAZIONE', no: 'Un donatore fa molte donazioni: in quale tabella basta un solo valore?' },
          { t: 'offre (progetto, ricompensa)', solo: { premi: 'tabella' }, dove: 'ricompensa', guida: 'Una ricompensa è legata a un solo progetto. Dove lo scrivi?',
            bene: 'Una ricompensa è di un solo progetto: basta una colonna in RICOMPENSA. Quella che spetta al donatore si ricava dall’importo.',
            metti: { 'Chiave esterna in PROGETTO': [['PROGETTO', '<i>id_ricompensa</i>']], 'Chiave esterna in RICOMPENSA': [['RICOMPENSA', '<i>id_progetto</i>']], 'Tabella a parte': [['OFFERTA', '<b><i>id_progetto</i>, <i>id_ricompensa</i></b>']] }, opzioni: ['Chiave esterna in PROGETTO', 'Chiave esterna in RICOMPENSA', 'Tabella a parte'], ok: 'Chiave esterna in RICOMPENSA', no: 'Hai deciso che un progetto può avere più ricompense: in quale tabella basta un solo valore?' }
        ],
        aiuti: ['Associazione uno a molti: la chiave esterna va dalla parte in cui il massimo è 1.', 'Associazione molti a molti: serve una tabella con le due chiavi.', 'DONAZIONE sta tra donatore e progetto: quante chiavi esterne deve avere?'] },

      { id: 'qa', tipo: 'sql', modo: 'query', nome: 'Query a', dove: 'qa',
        piano: [
          ['che cosa mostrare', 'Rileggi il punto 2: quali dati si memorizzano per ogni donazione?', 'modalita'],
          ['chi ha donato', 'Nella donazione c’è solo un codice. Dove trovi il nome?'],
          ['quale progetto', 'La richiesta dice «ad un certo progetto». Dove lo indichi?'],
          ['scrivi e prova', 'Premi Esegui: Anna ha donato due volte al progetto 1. Compaiono tutte e due?'] ],
        consegna: 'Elenco delle donazioni fatte al progetto <code>1</code>. Mostra data del pagamento, importo, modalità, cognome e nome del donatore.',
        tabelle: ['donazione', 'donatore'],
        attesa: 'SELECT d.data_pagamento, d.importo, d.modalita, t.cognome, t.nome FROM donazione d JOIN donatore t ON t.id_donatore=d.id_donatore WHERE d.id_progetto=1',
        nominativo: [3, 4],
        diagnosi: [
          { sql: 'SELECT d.data_pagamento, d.importo, d.modalita, t.cognome, t.nome FROM donazione d JOIN donatore t ON t.id_donatore=d.id_donatore', m: 'Ci sono le donazioni di tutti i progetti. Dove indichi quale ti serve?' },
          { sql: 'SELECT data_pagamento, importo, modalita, id_donatore FROM donazione WHERE id_progetto=1', m: 'Le donazioni sono quelle giuste, ma del donatore c’è solo il codice. Quale tabella ha i nomi?' },
          { sql: 'SELECT data_pagamento, importo, modalita FROM donazione WHERE id_progetto=1', m: 'Le donazioni sono quelle giuste, ma non si sa chi le ha fatte. Quale tabella ha i nomi?' },
          { sql: 'SELECT d.data_pagamento, d.importo, d.modalita, t.cognome, t.nome FROM donazione d, donatore t WHERE d.id_progetto=1', m: 'Ogni donazione compare una volta per ogni donatore: manca il collegamento tra le due tabelle.' },
          { sql: 'SELECT t.cognome, t.nome, SUM(d.importo) FROM donazione d JOIN donatore t ON t.id_donatore=d.id_donatore WHERE d.id_progetto=1 GROUP BY t.id_donatore, t.cognome, t.nome', m: 'Hai sommato le donazioni di ogni persona. La richiesta è l’elenco, una riga per ogni donazione.' } ],
        aiuti: ['Servono due tabelle: quale colonna le collega?', 'La condizione è una sola: il codice del progetto.', 'Collega donazione e donatore, poi metti il progetto nel WHERE.'],
        soluzioneSql: `SELECT d.data_pagamento, d.importo, d.modalita,
       t.cognome, t.nome
FROM donazione d
JOIN donatore t ON t.id_donatore = d.id_donatore
WHERE d.id_progetto = 1
ORDER BY d.data_pagamento;`,
        commento: '<p>La traccia non chiede un ordine: per data è più facile da leggere. Questo elenco contiene i nomi, quindi può vederlo solo la Onlus del progetto o chi gestisce il portale, non un visitatore.</p>' },

      { id: 'qb', tipo: 'sql', modo: 'query', nome: 'Query b', dove: 'qb',
        piano: [
          ['chi deve comparire', '«Per ogni progetto»: anche quello che non ha ancora ricevuto niente?'],
          ['che cosa sommare', 'Riprendi la tua ipotesi: anche le donazioni restituite?'],
          ['per che cosa raggruppare', 'Due progetti hanno lo stesso titolo. Sono uno solo?'],
          ['e chi non ha donazioni', 'Che cosa dà una somma senza valori? Che cosa vuoi mostrare?'],
          ['scrivi e prova', 'Premi Esegui e conta le righe: sono tante quanti i progetti?'] ],
        consegna: 'Per ogni progetto, la somma delle donazioni fino a oggi. Mostra titolo e somma. Nel database di prova oggi è il 21 giugno 2018, il giorno di questo esame. Le donazioni restituite hanno una <code>data_restituzione</code>, le altre hanno NULL.',
        tabelle: ['progetto', 'donazione'],
        attesa: 'SELECT p.titolo, COALESCE(SUM(d.importo),0) FROM progetto p LEFT JOIN donazione d ON d.id_progetto=p.id_progetto GROUP BY p.id_progetto, p.titolo',
        varianti: [{ se: { somma: 'valide' },
          attesa: 'SELECT p.titolo, COALESCE(SUM(d.importo),0) FROM progetto p LEFT JOIN donazione d ON d.id_progetto=p.id_progetto AND d.data_restituzione IS NULL GROUP BY p.id_progetto, p.titolo',
          accetta: [
            { sql: 'SELECT p.titolo, SUM(d.importo) FROM progetto p LEFT JOIN donazione d ON d.id_progetto=p.id_progetto AND d.data_restituzione IS NULL GROUP BY p.id_progetto, p.titolo', m: 'Chi non ha donazioni compare con NULL. In un portale sarebbe più chiaro uno zero: quale funzione sostituisce NULL?' },
            { sql: 'SELECT p.titolo, COALESCE(SUM(d.importo),0) FROM progetto p LEFT JOIN donazione d ON d.id_progetto=p.id_progetto GROUP BY p.id_progetto, p.titolo', m: 'Hai sommato anche le donazioni restituite, ma avevi deciso di no. Cambia la query o l’ipotesi.' } ],
          soluzioneSql: `SELECT p.id_progetto, p.titolo,
       COALESCE(SUM(d.importo), 0) AS totale
FROM progetto p
LEFT JOIN donazione d ON d.id_progetto = p.id_progetto
                     AND d.data_restituzione IS NULL
GROUP BY p.id_progetto, p.titolo
ORDER BY p.titolo;`,
          commento: '<p>Segue la tua ipotesi: le donazioni restituite non contano. La condizione sta nel collegamento: nel WHERE farebbe sparire i progetti che hanno solo donazioni restituite.</p>' }],
        accetta: [
          { sql: 'SELECT p.titolo, SUM(d.importo) FROM progetto p LEFT JOIN donazione d ON d.id_progetto=p.id_progetto GROUP BY p.id_progetto, p.titolo', m: 'Chi non ha donazioni compare con NULL. In un portale sarebbe più chiaro uno zero: quale funzione sostituisce NULL?' },
          { varianti: [{ se: { somma: 'tutte' }, togli: true }], sql: 'SELECT p.titolo, COALESCE(SUM(d.importo),0) FROM progetto p LEFT JOIN donazione d ON d.id_progetto=p.id_progetto AND d.data_restituzione IS NULL GROUP BY p.id_progetto, p.titolo', m: 'Hai escluso le donazioni restituite. La traccia non ne parla: se è una scelta, scrivila tra le ipotesi.' } ],
        diagnosi: [
          { solo: { somma: 'tutte' }, sql: 'SELECT p.titolo, COALESCE(SUM(d.importo),0) FROM progetto p LEFT JOIN donazione d ON d.id_progetto=p.id_progetto AND d.data_restituzione IS NULL GROUP BY p.id_progetto, p.titolo', m: 'Mancano le donazioni restituite. Tu hai deciso di sommarle tutte: quale condizione è di troppo?' },
          { sql: 'SELECT p.titolo, SUM(d.importo) FROM progetto p JOIN donazione d ON d.id_progetto=p.id_progetto GROUP BY p.id_progetto, p.titolo', m: 'Mancano i progetti che non hanno ancora ricevuto donazioni. Rileggi: «per ogni progetto».' },
          { sql: 'SELECT p.titolo, SUM(d.importo) FROM progetto p JOIN donazione d ON d.id_progetto=p.id_progetto WHERE d.data_restituzione IS NULL GROUP BY p.id_progetto, p.titolo', m: 'Mancano i progetti senza donazioni valide. Rileggi: «per ogni progetto».' },
          { sql: 'SELECT p.titolo, COALESCE(SUM(d.importo),0) FROM progetto p LEFT JOIN donazione d ON d.id_progetto=p.id_progetto WHERE d.data_restituzione IS NULL GROUP BY p.id_progetto, p.titolo', m: 'La condizione nel WHERE fa sparire i progetti che hanno solo donazioni restituite. In quale altro punto puoi scriverla?' },
          { sql: 'SELECT p.titolo, COALESCE(SUM(d.importo),0) FROM progetto p LEFT JOIN donazione d ON d.id_progetto=p.id_progetto GROUP BY p.titolo', m: 'Ci sono due progetti chiamati «Orchestra dei ragazzi», ma ne mostri uno solo. Per che cosa raggruppi?' },
          { sql: 'SELECT p.titolo, COUNT(d.id_donazione) FROM progetto p LEFT JOIN donazione d ON d.id_progetto=p.id_progetto GROUP BY p.id_progetto, p.titolo', m: 'Hai contato le donazioni. La richiesta è la somma degli importi.' },
          { sql: 'SELECT p.titolo, p.importo_richiesto FROM progetto p', m: 'Questo è l’importo richiesto dalla Onlus, non quello raccolto.' } ],
        aiuti: ['Un progetto senza donazioni deve comparire nel risultato?', 'Serve un JOIN che conservi anche i progetti senza donazioni, e un raggruppamento sul codice del progetto.', 'Parti da progetto, collega donazione con un LEFT JOIN, raggruppa per progetto e somma gli importi. Per chi non ne ha, sostituisci NULL con 0.'],
        soluzioneSql: `SELECT p.id_progetto, p.titolo,
       COALESCE(SUM(d.importo), 0) AS totale
FROM progetto p
LEFT JOIN donazione d ON d.id_progetto = p.id_progetto
GROUP BY p.id_progetto, p.titolo
ORDER BY p.titolo;`,
        commento: '<p>«Alla data odierna» non richiede una condizione: nel database ci sono solo pagamenti già avvenuti. <code>COALESCE</code> mette 0 al posto di NULL per i progetti senza donazioni.</p>' },

      { id: 'pagina', tipo: 'php', nome: 'Pagina PHP', dove: 'contatori',
        piano: [
          ['chi può aprirla', 'Il quesito parla degli utenti del portale. Serve il login?'],
          ['quando un progetto è ancora aperto', 'Le condizioni sono due: rileggi quando termina la raccolta.', 'termina'],
          ['dove metti le condizioni', 'Una riguarda il singolo progetto, l’altra una somma. Vanno nella stessa clausola?'],
          ['che cosa mostrare', 'Quali due numeri deve riportare il portale? E che cosa deve restare nascosto?', 'nascosti'],
          ['prova', 'Esegui la pagina con ognuna delle situazioni qui sopra, poi premi Verifica.'] ], pagina: 'progetti.php',
        consegna: 'Seconda parte, quesito I. Scrivi progetti.php: i progetti che cercano ancora donazioni, con titolo, numero di donazioni e importo raccolto.',
        casi: [
          { t: 'Oggi', d: 'Un visitatore apre la pagina: i progetti in corso scadono tra 30 giorni', get: {}, sql: "UPDATE progetto SET data_scadenza=date('now','+30 day') WHERE id_progetto IN (1,3,4,5);" },
          { t: 'Orto finanziato', d: 'Qualcuno ha appena donato all’orto tutto quello che mancava', get: {}, sql: "UPDATE progetto SET data_scadenza=date('now','+30 day') WHERE id_progetto IN (1,3,4,5); INSERT INTO donazione VALUES (30,5,1,800,'carta',date('now'),NULL);" },
          { t: 'Orto scaduto', d: 'Il tempo per l’orto è finito ieri', get: {}, sql: "UPDATE progetto SET data_scadenza=date('now','+30 day') WHERE id_progetto IN (1,3,4); UPDATE progetto SET data_scadenza=date('now','-1 day') WHERE id_progetto=5;" }
        ],
        prove: [
          { t: 'Importi raccolti', get: {}, sql: "UPDATE progetto SET data_scadenza=date('now','+30 day') WHERE id_progetto IN (1,3,4,5);", righe: [['Restauro del dipinto', '350'], ['Biblioteca di quartiere', '0'], ['Orto in città', '100']], vieta: ['Orchestra dei ragazzi', 'Una scuola nuova'], m: 'Compare un progetto che non cerca più donazioni: è scaduto, oppure ha già raggiunto l’importo. Controlla tutte e due le condizioni.' },
          { t: 'Numero di donazioni', get: {}, sql: "UPDATE progetto SET data_scadenza=date('now','+30 day') WHERE id_progetto IN (1,3,4,5);", righe: [['Restauro del dipinto', '3'], ['Biblioteca di quartiere', '0'], ['Orto in città', '1']], messaggi: { valori: 'accanto a ogni progetto deve esserci anche il numero di donazioni ricevute.' } },
          { t: 'Con altri dati', variante: true, get: {}, sql: "UPDATE progetto SET data_scadenza=date('now','+30 day') WHERE id_progetto IN (1,3,4,5,7);", righe: [['Restauro del dipinto', '375'], ['Biblioteca di quartiere', '60'], ['Orto in città', '100'], ['Cori per tutti', '0']] },
          { t: 'Orto finanziato', get: {}, sql: "UPDATE progetto SET data_scadenza=date('now','+30 day') WHERE id_progetto IN (1,3,4,5); INSERT INTO donazione VALUES (30,5,1,800,'carta',date('now'),NULL);", righe: [['Restauro del dipinto', '350']], vieta: ['Orto in città'], m: 'L’orto ha raggiunto l’importo richiesto, ma compare ancora. Quando la somma è uguale, la raccolta è finita.' },
          { t: 'Orto scaduto', get: {}, sql: "UPDATE progetto SET data_scadenza=date('now','+30 day') WHERE id_progetto IN (1,3,4); UPDATE progetto SET data_scadenza=date('now','-1 day') WHERE id_progetto=5;", righe: [['Restauro del dipinto', '350']], vieta: ['Orto in città'], m: 'Il tempo per l’orto è finito, ma il progetto compare ancora. Dove controlli la scadenza?' },
          { t: 'Riservatezza', get: {}, sql: "UPDATE progetto SET data_scadenza=date('now','+30 day') WHERE id_progetto IN (1,3,4,5);", vieta: ['Bianchi', 'Neri', 'Gallo'], m: 'Nella pagina si leggono i nomi dei donatori. La traccia dice che non devono essere visibili.' },
          { t: 'Titolo con un tag', get: {}, sql: "UPDATE progetto SET data_scadenza=date('now','+30 day') WHERE id_progetto IN (1,3,4,5); UPDATE progetto SET titolo='<u>Restauro</u> del dipinto' WHERE id_progetto=1;", grezzo: '<u>Restauro', m: 'Il titolo lo scrive la Onlus: se contiene un tag, il browser lo esegue. Prima di stamparlo passalo a htmlspecialchars.' }
        ],
        messaggi: {
          manca: 'nella pagina mancano progetti che cercano ancora donazioni. C’è anche quello che non ne ha ricevuta nessuna? Se hai chiesto il login, toglilo: la pagina è per tutti gli utenti.',
          valori: 'accanto a ogni progetto deve esserci l’importo raccolto fino a oggi.',
          ok: 'La pagina mostra solo i progetti ancora aperti, con i numeri giusti e senza nomi.'
        },
        aiuti: ['La query b è già quasi tutta la pagina: ti mancano il conteggio e le due condizioni.', 'La scadenza si controlla riga per riga, nel WHERE. La somma si controlla dopo il raggruppamento, con HAVING.', 'L’ordine: connessione, query, tabella HTML. Per la connessione usa new PDO(...) come sul tuo computer: qui risponde il database di prova.'],
        premessa: 'Una pagina completa, in PHP. È pubblica, quindi non chiede il login. Mostra solo i progetti ancora aperti.',
        soluzioneCodice: `<?php
// progetti.php: pagina pubblica, senza login e senza nomi
$pdo = new PDO('mysql:host=localhost;dbname=donatefor;charset=utf8mb4',
    'utente', 'password', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
// Aperto = non scaduto e somma ancora sotto l'importo richiesto
$progetti = $pdo->query('SELECT p.titolo, o.denominazione,
           p.importo_richiesto, p.data_scadenza,
           COUNT(d.id_donazione) AS numero,
           COALESCE(SUM(d.importo), 0) AS raccolto
    FROM progetto p
    JOIN onlus o ON o.id_onlus = p.id_onlus
    LEFT JOIN donazione d ON d.id_progetto = p.id_progetto
    WHERE p.data_scadenza >= CURDATE()
    GROUP BY p.id_progetto, p.titolo, o.denominazione,
             p.importo_richiesto, p.data_scadenza
    HAVING raccolto < p.importo_richiesto
    ORDER BY p.data_scadenza, p.titolo')->fetchAll();
?>
<h1>Progetti da sostenere</h1>
<?php if (!$progetti): ?>
<p>In questo momento non ci sono raccolte aperte.</p>
<?php else: ?>
<table>
  <tr><th>Progetto</th><th>Donazioni</th><th>Raccolto</th>
      <th>Obiettivo</th><th>Onlus</th><th>Scade il</th></tr>
  <?php foreach ($progetti as $p): ?>
  <tr>
    <td><?= htmlspecialchars($p['titolo']) ?></td>
    <td><?= $p['numero'] ?></td>
    <td><?= $p['raccolto'] ?> euro</td>
    <td><?= $p['importo_richiesto'] ?> euro</td>
    <td><?= htmlspecialchars($p['denominazione']) ?></td>
    <td><?= date('d/m/Y', strtotime($p['data_scadenza'])) ?></td>
  </tr>
  <?php endforeach; ?>
</table>
<?php endif; ?>`,
        commento: '<p>Qui la pagina gira su un database di prova. Sul server cambi solo i dati della connessione. La pagina non riceve valori dal browser, quindi non servono parametri: la query è sempre la stessa. Le donazioni dei progetti ancora aperti non sono mai state restituite, perciò non serve escluderle.</p>' }
    ]},

    { nome: 'Consigli', attivita: [
      { id: 'quesiti', tipo: 'quesiti', nome: 'Scegli i quesiti', quanti: 2, guidata: true, unita: 'Quesito',
        guida: 'Leggilo tutto e conta quante cose chiede. Poi di’ con sincerità come ti senti.',
        sento: ['Lo so fare', 'Ho dubbi', 'Non saprei iniziare'],
        consegna: 'Nella seconda parte se ne svolgono due su quattro. Leggili tutti, poi scegli.',
        voci: [
          { n: 'I', testo: 'In relazione al tema proposto nella prima parte, il candidato sviluppi la pagina web che consente agli utenti del portale di visualizzare l’elenco dei progetti per i quali è ancora richiesta una donazione, codificandola in un linguaggio di programmazione a propria scelta.',
            t: 'Pagina dei progetti ancora aperti', c: 'L’hai già provato in «Pagina PHP». Conviene se la query b ti è riuscita. Il punto delicato è «ancora richiesta»: le condizioni sono due, scadenza e importo.' },
          { n: 'II', testo: 'In relazione al tema proposto nella prima parte, si considerino i diversi ruoli di accesso al portale e al database sottostante (operatori di “DonateFor”, Onlus, donatori, utenti generici). Il candidato descriva le diverse tipologie di azioni che possono essere svolte dalle varie categorie di utenti e le possibili metodologie per gestire i diversi livelli di accesso alle informazioni.',
            t: 'Ruoli e livelli di accesso', c: 'Chiede due cose: chi può fare che cosa, e come si controlla. Per la prima basta una tabella con quattro ruoli. Per la seconda parla sia dell’applicazione sia del database, con viste e permessi.' },
          { n: 'III', testo: 'Le Pubbliche Amministrazioni gestiscono sempre più grandi quantità di dati in formato digitale. Rispetto alla memorizzazione e conservazione di tali dati nel tempo, le Pubbliche Amministrazioni devono garantire, tra l’altro, la loro integrità e disponibilità. Il candidato illustri le tecnologie e metodologie di sua conoscenza per conseguire gli obiettivi richiesti, tenendo conto anche delle principali indicazioni normative in merito.',
            t: 'Integrità e disponibilità dei dati pubblici', c: 'È teoria, ma chiede anche le norme: sceglilo se conosci almeno il Codice dell’amministrazione digitale e il GDPR. Tieni separate le due parole: integrità vuol dire dati non alterati, disponibilità dati raggiungibili.' },
          { n: 'IV', testo: 'Con il termine “Industria 4.0” si intende una nuova visione di industria in cui processi produttivi vengono interconnessi e controllati grazie all’utilizzo di tecnologie digitali, produzione robotizzata, sensori, apparati e reti wireless diffuse. Di conseguenza, viene resa disponibile in tempo reale una grande quantità di dati eterogenei, prodotti da fonti diverse nei vari settori interni ed esterni alle aziende (produzione, magazzino, vendite, distribuzione, logistica, fornitori, …). Il candidato illustri quali possono essere le motivazioni che, in questo contesto evolutivo, spingono le imprese ad investire nell’adozione di sistemi ERP per la gestione dei processi aziendali.',
            t: 'Industria 4.0 e sistemi ERP', c: 'Conviene se hai studiato i sistemi informativi aziendali. La domanda vera è «perché»: ogni motivo va legato ai dati che arrivano dalla fabbrica. Rischio tipico: descrivere Industria 4.0 e dimenticare l’ERP.' }
        ],
        aiuti: ['Leggi tutti e quattro i quesiti prima di iniziare la prima parte: i primi due riusano il tuo schema.', 'Conta quante cose chiede ogni quesito: codice, spiegazione, norme, motivazione.', 'Un quesito di teoria e uno pratico bilanciano il rischio.'] },
      { id: 'tempo', tipo: 'tempo', nome: 'Il tempo',
        piano: [
          ['parti dalla fine', 'Quanto tieni per rileggere? Fissalo subito: è la prima cosa che si sacrifica.'],
          ['il punto che ruba tempo', 'La discussione sui pagamenti può diventare infinita. Quanti minuti le dai al massimo?'],
          ['distribuisci il resto', 'In quale parte sei più lento? Arriva a 6 ore, poi premi Verifica.'] ],
        consegna: 'Hai 6 ore. Distribuisci i minuti e verifica se il piano regge.',
        voci: [
          { t: 'Lettura e scelta dei quesiti', v: 25, min: 15, m: 'Il testo è lungo: con meno di 15 minuti rischi di perdere una regola, come la restituzione dei fondi.' },
          { t: 'Pagamenti on-line', v: 50, min: 30, m: 'Il punto 1 chiede sia la discussione sia l’esempio: in meno di 30 minuti ne resta fuori uno.' },
          { t: 'Analisi e schema E-R', v: 75, min: 45, m: 'Lo schema regge tutto il resto: un errore qui si ripete nelle query.' },
          { t: 'Schema logico', v: 30, min: 15, m: 'Lo schema logico è un punto a parte della traccia: non saltarlo.' },
          { t: 'Due query SQL', v: 35, min: 20, m: 'Le query sono solo due, ma la b ha più di un tranello: lasciale almeno 20 minuti in tutto.' },
          { t: 'Due quesiti', v: 115, min: 70, m: 'I quesiti da svolgere sono due e chiedono molto testo o una pagina intera: calcola almeno 35 minuti ciascuno.' },
          { t: 'Rilettura', v: 30, min: 15, m: 'Lascia almeno 15 minuti per rileggere: è il momento in cui si trovano le richieste dimenticate.' }
        ],
        aiuti: ['La prima parte non chiede i CREATE TABLE né il sito: non scriverli ti fa guadagnare tempo.', 'Per la discussione prepara prima una scaletta: strumenti, sicurezza, esempio.', 'I minuti proposti nella soluzione sono un esempio, non una regola.'] },
      { id: 'valuta', tipo: 'valuta', nome: 'Rileggi il lavoro', guidata: true, unita: 'Indicatore',
        guida: 'Pensa a questa prova, non a come vai di solito. Che cosa risponderesti alla commissione?',
        consegna: 'Nel 2018 la valutazione era diversa. Qui trovi quattro indicatori come quelli usati oggi: dove pensi di essere?',
        livelli: ['Da rivedere', 'Quasi', 'Sicuro'],
        voci: [
          { t: 'Conoscenze', dove: 'sicurezza',
            prova: 'Spiega a voce, in un minuto, a che cosa servono HTTPS e il secondo fattore, e perché non sono la stessa cosa.',
            p: 4, d: 'So spiegare i pagamenti sicuri, le chiavi e i tipi di JOIN che ho usato.', c: 'Riapri «Pagamenti» e riscrivi con parole tue le spiegazioni che non ricordavi.' },
          { t: 'Analisi del caso e scelte', dove: 'ipotesi',
            prova: 'Apri il Riepilogo e rileggi le tue ipotesi: in ognuna c’è il perché?',
            p: 6, d: 'Ogni ipotesi è scritta e motivata, e lo schema la rispetta.', c: 'Torna a «Le tue ipotesi»: per ognuna aggiungi un «perché».' },
          { t: 'Completezza e correttezza', dove: 'er',
            prova: 'Scorri la traccia dal punto 1 al punto 4: sai dire dove hai risposto a ognuno?',
            p: 6, d: 'Ho risposto a tutti i punti da 1 a 4 e le query danno il risultato atteso.', c: 'Rileggi i punti da 1 a 4 nella traccia e spunta quelli davvero completi.' },
          { t: 'Capacità di argomentare', dove: 'tecnologie',
            prova: 'Racconta a voce il pagamento di Anna, dal clic alla ricevuta. Ti fermi da qualche parte?',
            p: 4, d: 'Chi legge capisce le mie scelte senza chiedermi nulla.', c: 'Fai leggere la discussione sui pagamenti a un compagno: se ti fa domande, manca un pezzo.' }
        ],
        aiuti: ['I punti in gioco sono 20 in tutto. Dieci riguardano argomentazione e scelte motivate.', 'Rileggi come se fossi la commissione: che cosa chiederesti all’orale?', 'Copia il riepilogo e confrontalo con quello di un compagno.'] }
    ]}
  ],

  schemaSql: `
CREATE TABLE onlus (id_onlus INTEGER PRIMARY KEY, denominazione VARCHAR(100) NOT NULL, codice_fiscale VARCHAR(16) NOT NULL UNIQUE, email VARCHAR(100) NOT NULL UNIQUE);
CREATE TABLE progetto (id_progetto INTEGER PRIMARY KEY, titolo VARCHAR(100) NOT NULL, importo_richiesto DECIMAL(10,2) NOT NULL CHECK (importo_richiesto > 0), data_scadenza DATE NOT NULL, soglia_minima DECIMAL(8,2) NOT NULL CHECK (soglia_minima > 0), ricompensa VARCHAR(200), id_onlus INT NOT NULL REFERENCES onlus(id_onlus));
CREATE TABLE ambito (id_ambito INTEGER PRIMARY KEY, nome VARCHAR(40) NOT NULL UNIQUE);
CREATE TABLE appartenenza (id_progetto INT NOT NULL REFERENCES progetto(id_progetto), id_ambito INT NOT NULL REFERENCES ambito(id_ambito), PRIMARY KEY (id_progetto, id_ambito));
CREATE TABLE donatore (id_donatore INTEGER PRIMARY KEY, nome VARCHAR(50) NOT NULL, cognome VARCHAR(50) NOT NULL, codice_fiscale CHAR(16) NOT NULL UNIQUE, email VARCHAR(100) NOT NULL UNIQUE);
CREATE TABLE donazione (id_donazione INTEGER PRIMARY KEY, id_progetto INT NOT NULL REFERENCES progetto(id_progetto), id_donatore INT NOT NULL REFERENCES donatore(id_donatore), importo DECIMAL(8,2) NOT NULL CHECK (importo > 0), modalita VARCHAR(30) NOT NULL, data_pagamento DATE NOT NULL, data_restituzione DATE);
INSERT INTO onlus VALUES (1,'Arte Viva','90000000001','arteviva@esempio.it'),(2,'Mani Aperte','90000000002','maniaperte@esempio.it'),(3,'Verde Comune','90000000003','verdecomune@esempio.it');
INSERT INTO ambito VALUES (1,'cultura'),(2,'arte'),(3,'musica'),(4,'ambiente');
INSERT INTO donatore VALUES (1,'Anna','Bianchi','CFBIANCHI0000001','bianchi@esempio.it'),(2,'Luca','Neri','CFNERI0000000002','neri@esempio.it'),(3,'Sara','Gallo','CFGALLO000000003','gallo@esempio.it'),(4,'Ada','Conti','CFCONTI000000004','conti@esempio.it');
INSERT INTO progetto VALUES
(1,'Restauro del dipinto',950,'2018-07-31',10,'Biglietto per l’inaugurazione',1),
(2,'Una scuola nuova',800,'2018-05-31',20,NULL,2),
(3,'Orchestra dei ragazzi',500,'2018-07-15',10,'Posto al concerto',2),
(4,'Biblioteca di quartiere',600,'2018-09-30',5,NULL,1),
(5,'Orto in città',900,'2018-08-31',5,NULL,3),
(6,'Orchestra dei ragazzi',700,'2017-06-30',10,NULL,1);`,
  datiQuery: `
INSERT INTO appartenenza VALUES (1,1),(1,2),(2,1),(3,3),(4,1),(5,4),(6,3);
INSERT INTO donazione VALUES
(1,1,1,100,'carta','2018-04-10',NULL),(2,1,2,200,'bonifico','2018-05-02',NULL),(3,1,1,50,'portafoglio elettronico','2018-06-01',NULL),
(4,2,3,150,'carta','2018-03-20','2018-06-05'),(5,2,1,50,'carta','2018-04-02','2018-06-05'),
(6,3,2,300,'bonifico','2018-05-10',NULL),(7,3,3,200,'carta','2018-06-12',NULL),
(8,5,3,100,'carta','2018-06-15',NULL),(9,6,2,40,'carta','2017-05-20','2017-07-04');`,
  /* Secondo controllo con dati diversi: smaschera le risposte scritte a mano. */
  varianteSql: `
INSERT INTO progetto VALUES (7,'Cori per tutti',400,'2018-10-31',5,NULL,2);
INSERT INTO donazione VALUES (10,4,4,60,'carta','2018-06-10',NULL),(11,1,3,25,'carta','2018-06-18',NULL);`
};
