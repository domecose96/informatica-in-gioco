/* Contenuti della prova. Qui non c'è codice del percorso: solo testo, risposte e controlli.
   Marcatori nel testo: {e:id|parole} rete, {a:…} dati, {v:…} vincolo, {r:…} richiesta.
   Prova mista: Sistemi e reti (punti 1 e 4) e Informatica (punti 2 e 3). La traccia non chiede query: niente attività SQL. */
(window.TRACCE = window.TRACCE || {})['informatica-2019'] = {
  id: 'informatica-2019',
  titolo: 'Informatica 2019',
  sottotitolo: 'I punti di interesse di una città d’arte',
  codice: 'AB42',
  minuti: 360,
  oggi: '2019-06-20',
  fonte: 'Ministero dell’istruzione, dell’università e della ricerca, esame di Stato 2019, sessione ordinaria, codice AB42, articolazione Informatica, tema di Informatica e Sistemi e reti.',

  testo: [
    { t: 'Per favorire il turismo culturale, l’Assessorato al Turismo di una città d’arte di medie dimensioni intende realizzare un’infrastruttura tecnologica che offra ai visitatori un servizio per la fruizione di contenuti multimediali che descrivono i {a:poi|“punti di interesse”} (Point Of Interest = POI) di tipo monumentale (es. chiese, luoghi storici, …) e artistico (es. musei, mostre, …) {v:distribuiti|distribuiti nel centro storico della città}. Per il servizio, si è deciso di erogare i contenuti multimediali {e:pagineweb|sotto forma di pagine web}, secondo due possibili formati denominati “pagina multimediale di base” e “pagina multimediale avanzata”.' },
    { t: 'Nella pagina multimediale di base sono previsti:' },
    { t: 'un {a:video|video di presentazione breve} del POI della durata tipica di un minuto {v:sottotitoli|esclusivamente in italiano con sottotitoli in inglese};' },
    { t: '{v:massimo|un massimo di tre} {a:immagini|immagini} relative al POI (es. dettagli architettonici, quadri, ...) con relativa {a:didascalia|didascalia in italiano ed inglese}.' },
    { t: 'Nella pagina multimediale avanzata sono previsti:' },
    { t: 'un {a:video|video di presentazione approfondita} del POI della durata tipica di cinque minuti {v:lingue|in una fra 7 possibili lingue} compreso l’italiano;' },
    { t: 'una galleria di una ventina di {a:immagini|immagini} con relativa {a:didascalia|descrizione} (tipicamente intorno ai 500 caratteri) {v:lingue|in una fra 7 possibili lingue} compreso l’italiano.' },
    { t: 'Il visitatore, acquistando il servizio in uno dei {e:infopoint|chioschi (InfoPoint)} dislocati nella città, riceverà un {a:biglietto|biglietto} con cui potrà avere accesso ai due tipi di pagina sulla base di {a:tariffa|tre possibili tariffe}:' },
    { t: '“tariffa base”: permette la fruizione di una {v:base|pagina multimediale di base per ciascun POI};' },
    { t: '“tariffa intermedia”: consente la fruizione di {v:tre|pagine multimediali avanzate per tre POI a scelta dell’utente} e pagine di base per gli altri;' },
    { t: '“tariffa piena”: consente la fruizione di {v:piena|pagine multimediali avanzate per ogni POI} della città.' },
    { t: 'Il biglietto acquistato riporta la {a:password|password di accesso} ai contenuti, {v:univoca|univoca per ciascun visitatore}, associata al tipo di tariffa pagata e {v:giornaliera|con validità giornaliera}.' },
    { t: 'In relazione alle funzionalità che il servizio dovrà offrire, l’Assessorato richiede che siano soddisfatti i seguenti vincoli progettuali:' },
    { t: 'la consultazione delle pagine multimediali sia abilitata {v:solotablet|esclusivamente ai dispositivi} ({e:minitablet|minitablet}) forniti all’atto dell’acquisto del biglietto, previa consegna di {a:garanzia|un documento di identità o di un numero di carta di credito valida};' },
    { t: 'per facilitare l’aggiornamento periodico dei contenuti esistenti e l’inserimento di nuovi, gli stessi {v:nontablet|non siano memorizzati sui dispositivi} utilizzati dagli utenti ma su {e:server|sistemi server};' },
    { t: 'l’accesso alle pagine multimediali sia effettuabile solo dopo l’inserimento, {v:inizio|all’inizio della visita, della password} presente nel biglietto;' },
    { t: 'l’accesso alle pagine multimediali relative ad un POI debba avvenire {v:vicino|solo in prossimità o all’interno del POI stesso};' },
    { t: 'la restituzione dei dispositivi (minitablet) possa avvenire {v:ritorno|presso l’InfoPoint che ha in custodia il documento di identità oppure presso un qualsiasi InfoPoint} se il visitatore ha optato per lasciare il numero di carta di credito valida.' },
    { t: 'Il candidato analizzi la realtà di riferimento e, fatte le opportune {r:ipotesi|ipotesi aggiuntive}, individui una soluzione che a suo motivato giudizio sia la più idonea a sviluppare i seguenti punti:' },
    { n: '1.', t: 'il progetto, anche mediante {r:grafico|rappresentazioni grafiche}, dell’infrastruttura tecnologica ed informatica necessaria a gestire il servizio nel suo complesso, dettagliando:' },
    { n: 'a)', t: '{r:architettura|l’architettura della rete e le caratteristiche del o dei sistemi server}, motivando anche {r:luoghi|la scelta dei luoghi} in cui installare questi ultimi;' },
    { n: 'b)', t: '{r:comunicazione|le modalità di comunicazione tra server e dispositivi} consegnati ai visitatori, descrivendo protocolli e servizi software da implementare per gestire la rete e fornire le pagine;' },
    { n: 'c)', t: 'gli elementi dell’infrastruttura {r:limitare|utili a limitare la fruizione} delle pagine multimediali esclusivamente in prossimità o all’interno dei POI a cui si riferiscono;' },
    { n: '2.', t: '{r:db|il progetto della base di dati} per la gestione del servizio sopra descritto: in particolare si richiedono il {r:er|modello concettuale} ed il corrispondente {r:logico|modello logico};' },
    { n: '3.', t: '{r:web|la progettazione delle pagine web} che consentono all’utente, in possesso di {v:solobase|biglietto con tariffa base}, la fruizione dei contenuti multimediali relativi al POI presso cui si trova, {r:codice|codificandone una porzione significativa} in un linguaggio a scelta;' },
    { n: '4.', t: 'l’analisi di massima delle {r:fasce|possibili modalità di gestione delle tre fasce tariffarie}, {r:trepoi|delle opzioni offerte all’utente per la scelta dei tre POI} nel caso della tariffa intermedia, e {r:sceltalingua|della scelta della lingua} nel caso delle tariffe intermedia e piena.' }
  ],
  colori: {
    e: { nome: 'Rete', che: 'Dispositivi, server e luoghi da collegare.', uno: 'elemento della rete', molti: 'elementi della rete', passo: 'la rete', guida: 'Che cosa va collegato? Cerca i dispositivi, i luoghi e i sistemi che forniscono le pagine.' },
    a: { nome: 'Dati', che: 'Ciò che finirà nella base di dati.', uno: 'dato', molti: 'dati', passo: 'i dati', guida: 'Di che cosa bisogna conservare le informazioni? Contenuti da una parte, vendite dall’altra.' },
    v: { nome: 'Vincoli', che: 'Quantità, limiti e regole da rispettare.', uno: 'vincolo', molti: 'vincoli', passo: 'i vincoli', guida: 'Che cosa limita le tue scelte? Numeri, lingue, tariffe, luoghi, durata.' },
    r: { nome: 'Richieste', che: 'Ciò che devi progettare, descrivere o scrivere.', uno: 'richiesta', molti: 'richieste', passo: 'le richieste', guida: 'Che cosa devi consegnare? Guarda i quattro punti: il primo ha tre parti.' }
  },

  bersagli: {
    poi: 'Che cosa descrivono i contenuti?',
    distribuiti: 'Dove si trovano i luoghi da coprire con la rete?',
    pagineweb: 'Con quale tecnologia arrivano i contenuti?',
    video: 'Che cosa si guarda in tutte e due le pagine?',
    sottotitoli: 'In quale lingua è il video breve?',
    massimo: 'Quante immagini ha la pagina di base?',
    immagini: 'Che cosa c’è oltre ai video?',
    didascalia: 'Che cosa accompagna ogni immagine?',
    lingue: 'In quante lingue sono i contenuti avanzati?',
    infopoint: 'Dove si compra il servizio?',
    biglietto: 'Che cosa riceve il visitatore quando paga?',
    tariffa: 'Che cosa cambia da un visitatore all’altro?',
    base: 'Che cosa vede chi paga meno?',
    tre: 'Quante pagine avanzate dà la tariffa intermedia, e chi le sceglie?',
    piena: 'Che cosa vede chi paga di più?',
    password: 'Che cosa c’è scritto sul biglietto?',
    univoca: 'Due visitatori possono avere la stessa?',
    giornaliera: 'Fino a quando vale?',
    solotablet: 'Si può usare il proprio telefono?',
    minitablet: 'Che cosa porta con sé il visitatore?',
    garanzia: 'Che cosa lascia il visitatore in cambio?',
    nontablet: 'Dove non devono stare i contenuti?',
    server: 'E dove devono stare?',
    inizio: 'Quando si inserisce la password?',
    vicino: 'Da dove si può aprire la pagina di un POI?',
    ritorno: 'Dove si restituisce il minitablet?',
    ipotesi: 'Che cosa puoi aggiungere tu quando il testo non basta?',
    grafico: 'Basta descrivere l’infrastruttura a parole?',
    architettura: 'Che cosa chiede il punto 1a?',
    luoghi: 'Che cosa devi motivare sui server?',
    comunicazione: 'Che cosa chiede il punto 1b?',
    limitare: 'Quale vincolo riprende il punto 1c?',
    db: 'Che cosa chiede il punto 2?',
    er: 'Quale disegno viene chiesto?',
    logico: 'Che cosa viene subito dopo il disegno?',
    web: 'Che cosa chiede il punto 3, prima del codice?',
    solobase: 'Per quale visitatore sono le pagine da progettare?',
    codice: 'Bisogna scrivere tutto il sito?',
    fasce: 'Che cosa va analizzato per primo, nel punto 4?',
    trepoi: 'Quale scelta fa chi ha la tariffa intermedia?',
    sceltalingua: 'Quale altra scelta va descritta?'
  },

  fasi: [
    { nome: 'Leggi', attivita: [
      { id: 'leggi', tipo: 'evidenzia', nome: 'Evidenzia',
        consegna: 'Ricava dal testo il materiale per rete e database: ogni parola che evidenzi finisce negli appunti.' }
    ]},

    { nome: 'Ragiona', attivita: [
      { id: 'ruoli', tipo: 'abbina', nome: 'Che cos’è?', guidata: true, unita: 'Parola', poi: 'Ora cerca che cosa la traccia non dice.',
        consegna: 'Una parola alla volta: rileggi il punto della traccia e decidi che ruolo avrà nella base di dati.',
        opzioni: ['Entità', 'Attributo', 'Associazione', 'Si calcola'],
        voci: [
          { t: 'Punto di interesse (POI)', dove: 'poi', guida: 'Una chiesa ha un nome, un indirizzo, un video, delle immagini. Quante cose sono?',
            bene: 'Ha dati propri ed è il centro di tutta la parte dei contenuti.', ok: 'Entità', no: 'Se ne possono contare tanti, ognuno con il suo nome: di che cosa si tratta?' },
          { t: 'Biglietto', dove: 'biglietto', guida: 'Che cosa devi sapere su un biglietto venduto?',
            bene: 'Ha password, data e tariffa, ed è il centro della parte delle vendite.', ok: 'Entità', no: 'Ha una password, una data e una tariffa: può essere solo una caratteristica di qualcos’altro?' },
          { t: 'Password', dove: 'password', guida: 'Rileggi: dove sta scritta la password?',
            bene: 'È scritta sul biglietto ed è unica: è un suo dato, con il vincolo di non ripetersi.', ok: 'Attributo', no: 'È un singolo valore: che cosa descrive?' },
          { t: 'Descrizione di un’immagine', dove: 'didascalia', guida: 'La stessa immagine in 7 lingue: quante descrizioni ha?',
            bene: 'Ogni immagine ne ha una per lingua. Con un’entità a parte aggiungi una lingua senza cambiare le tabelle.', ok: 'Entità', accetta: { 'Attributo': 'Regge solo con una colonna per ogni lingua: desc_it, desc_en e così via. Alla lingua numero 8 devi cambiare la tabella. Nel percorso useremo un’entità.' }, no: 'È un testo che si ripete in più lingue per la stessa immagine: dove lo metti?' },
          { t: 'Lingua di un video', dove: 'lingue', guida: 'Il video approfondito esiste in 7 versioni. Che cosa le distingue?',
            bene: 'Ogni versione è un file diverso, quindi un video diverso: la lingua è un suo dato.', ok: 'Attributo', accetta: { 'Entità': 'Va bene, con una tabella di 7 righe: eviti di scrivere la stessa lingua in modi diversi. Scrivilo tra le ipotesi.' }, no: 'È un singolo valore che descrive un file: quale?' },
          { t: 'Scegliere tre POI', dove: 'tre', guida: 'È un verbo. Chi sceglie, e che cosa?',
            bene: 'Collega un biglietto ai POI scelti. Il massimo di tre è un vincolo da controllare.', ok: 'Associazione', no: 'È un verbo tra due oggetti che hai già trovato: quali?' },
          { t: 'Consegnare un minitablet', dove: 'solotablet', guida: 'Chi riceve il minitablet, e con che cosa in mano?',
            bene: 'Collega il biglietto al dispositivo consegnato: così sai chi ce l’ha.', ok: 'Associazione', no: 'È un verbo: quali due cose unisce?' },
          { t: 'Quante scelte restano', dove: 'tre', guida: 'Se sai quali POI ha già scelto, devi scrivere anche quanti ne mancano?',
            bene: 'Sono 3 meno i POI già scelti: si conta.', ok: 'Si calcola', no: 'Se conosci i POI scelti da un biglietto, puoi ottenerlo senza salvarlo?' },
          { t: 'Tariffa', dove: 'tariffa', guida: 'Ha solo un nome o anche un prezzo?',
            bene: 'Le tariffe sono tre, con nome e prezzo: se il prezzo cambia lo correggi una volta sola.', ok: 'Entità', accetta: { 'Attributo': 'Regge, se del prezzo non ti interessa. Se però una tariffa aumenta, dove trovi il prezzo pagato? Nel percorso useremo un’entità.' }, no: 'Ha un nome e un prezzo, e ogni biglietto ne ha una: di che cosa si tratta?' }
        ],
        aiuti: ['Un’entità ha dati propri e si può contare: «quanti biglietti ho venduto?»', 'Se la stessa cosa esiste in più lingue, un solo attributo non basta.', 'Se un valore si ottiene da altri dati, di solito non si memorizza.'] },

      { id: 'aperti', tipo: 'abbina', nome: 'Lo dice o no?', guidata: true, luceDopo: true, unita: 'Domanda', poi: 'Hai trovato i quattro punti aperti: ora decidi tu.',
        consegna: 'Un’ipotesi serve solo dove la traccia tace. Per ogni domanda cerca la risposta nel testo: c’è, o devi deciderla tu?',
        opzioni: ['Lo dice il testo', 'Devo deciderlo io'],
        voci: [
          { t: 'I video si possono copiare sui minitablet la mattina?', dove: 'nontablet', guida: 'Cerca dove devono stare i contenuti.', ok: 'Lo dice il testo',
            bene: 'No: i contenuti stanno sui server. Così si aggiornano una volta sola.', no: 'Rileggi le parole illuminate: che cosa vietano?' },
          { t: 'I server stanno in un ufficio del Comune o nel cloud?', dove: 'luoghi', guida: 'Il punto 1a chiede di motivare. Che cosa?', ok: 'Devo deciderlo io',
            bene: 'Il testo chiede proprio questo: scegliere il luogo e spiegare perché.', no: 'Le parole illuminate chiedono di motivare una scelta. L’hanno già fatta?' },
          { t: 'Posso guardare la pagina del museo dal bar, a due strade di distanza?', dove: 'vicino', guida: 'Cerca da dove si può aprire una pagina.', ok: 'Lo dice il testo',
            bene: 'No: solo vicino al POI o al suo interno. È il vincolo che guida tutto il punto 1c.', no: 'Rileggi le parole illuminate: dove deve trovarsi il visitatore?' },
          { t: 'Chi ha la tariffa intermedia sceglie i tre POI quando paga o durante la visita?', dove: 'tre', guida: 'Il testo dice «a scelta dell’utente». Dice quando?', ok: 'Devo deciderlo io',
            bene: 'Il testo non lo dice, e il punto 4 chiede di analizzare le opzioni. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono chi sceglie. Dicono anche in quale momento?' },
          { t: 'Il video della pagina di base si può avere in francese?', dove: 'sottotitoli', guida: 'Cerca la lingua del video breve.', ok: 'Lo dice il testo',
            bene: 'No: è solo in italiano, con i sottotitoli in inglese. Le 7 lingue sono della pagina avanzata.', no: 'Rileggi le parole illuminate, e nota l’avverbio.' },
          { t: 'La lingua si sceglie una volta sola o a ogni pagina?', dove: 'sceltalingua', guida: 'Il punto 4 parla della scelta. Dice come avviene?', ok: 'Devo deciderlo io',
            bene: 'Il testo chiede di descrivere la scelta, non dice come farla. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono che c’è una scelta. Dicono quando si fa?' },
          { t: 'Chi lascia la carta di credito può restituire il minitablet ovunque?', dove: 'ritorno', guida: 'Cerca le regole sulla restituzione: sono due.', ok: 'Lo dice il testo',
            bene: 'Sì, in qualsiasi InfoPoint. Chi lascia il documento deve invece tornare dove lo ha lasciato.', no: 'Rileggi le parole illuminate: i casi sono due.' },
          { t: 'Il numero della carta di credito va scritto nel database?', dove: 'garanzia', guida: 'Il testo dice che si consegna. Dice anche come si conserva?', ok: 'Devo deciderlo io',
            bene: 'Il testo parla di consegna, non di archivio. È un dato delicato: che cosa conservi lo decidi tu.', no: 'Le parole illuminate dicono che cosa lascia il visitatore. Dicono che cosa salvi tu?' }
        ],
        aiuti: ['Cerca nel testo la parola principale della domanda e rileggi tutta la frase.', 'I punti 1 e 4 chiedono di motivare e di analizzare: spesso significa che la scelta è tua.', 'Se per rispondere devi aggiungere qualcosa di tuo, è un punto aperto.'] },

      { id: 'scelte', tipo: 'scelte', nome: 'Le tue ipotesi', ipotesi: true, libera: 'Hai notato un altro punto che la traccia non decide? Se non ne trovi, vai avanti.', guidata: true, unita: 'Ipotesi',
        consegna: 'Ecco i quattro punti che la traccia lascia aperti. Per ognuno scegli, guarda la conseguenza e scrivi l’ipotesi con parole tue.',
        domande: [
          { chiave: 'server', dove: 'luoghi', guida: 'I POI sono decine e i visitatori molti insieme, soprattutto d’estate. Chi cura i server?',
            t: 'Dove metti i server?', opzioni: [
            { t: 'In una sala del Comune', valore: 'comune', breve: 'server in una sala del Comune', esito: 'ok', e: 'I dati restano in casa e la rete della città è vicina. Servono però una sala adatta, un gruppo di continuità e un tecnico.',
              esempio: 'Si suppone che il Comune abbia una sala server con personale tecnico e fibra ottica: i server stanno lì, vicino alla rete dei POI e sotto il suo controllo.' },
            { t: 'Da un fornitore cloud', valore: 'cloud', breve: 'server presso un fornitore cloud', esito: 'si', e: 'Accettabile: niente sala da curare, e nei mesi con più turisti si aumenta la potenza. Si dipende dalla linea Internet e dal fornitore.',
              esempio: 'Si suppone che il Comune non abbia una sala server adatta: i server sono presso un fornitore cloud con sede nell’Unione europea, e crescono nei mesi di alta stagione.' },
            { t: 'In un InfoPoint qualunque', esito: 'no', e: 'Un chiosco non è un luogo sicuro: può essere forzato, resta senza corrente e la sera è chiuso. Serve un posto protetto.' } ] },
          { chiave: 'garanzia', comune: 'riferimento', dove: 'garanzia', guida: 'Qualcuno copia il tuo database. Che cosa può fare con quello che trova?',
            t: 'Che cosa salvi della garanzia lasciata dal visitatore?', opzioni: [
            { t: 'Il tipo e un riferimento', valore: 'riferimento', breve: 'solo tipo di garanzia e riferimento', esito: 'ok', e: 'Basta sapere se è un documento, e in quale busta sta, oppure una carta, con il codice dato dal gestore dei pagamenti.',
              esempio: 'Si suppone di salvare solo il tipo di garanzia e un riferimento: il numero della busta per il documento, il codice del gestore dei pagamenti per la carta. Il numero della carta non entra nel database.' },
            { t: 'Anche nome e numero del documento', valore: 'dati', breve: 'anche nome del visitatore e numero del documento', esito: 'si', e: 'Accettabile se serve a ritrovare chi non restituisce il minitablet. Sono dati personali: vanno protetti e cancellati appena non servono più.',
              esempio: 'Si suppone di salvare nome e numero del documento, per poter contattare chi non restituisce il minitablet. I dati si cancellano alla restituzione.' },
            { t: 'Il numero completo della carta', esito: 'no', e: 'È il dato che un ladro cerca. Le regole dei circuiti di pagamento sono molto severe: del numero si occupa il gestore dei pagamenti.' } ] },
          { chiave: 'scelta', dove: 'trepoi', guida: 'Il visitatore è appena arrivato in città. Sa già quali tre luoghi gli piaceranno di più?',
            t: 'Quando si scelgono i tre POI della tariffa intermedia?', opzioni: [
            { t: 'Durante la visita, uno alla volta', valore: 'visita', breve: 'i tre POI si scelgono durante la visita', esito: 'ok', e: 'Il visitatore decide quando è sul posto, dopo avere visto la pagina di base. Il server conta le scelte già fatte.',
              esempio: 'Si suppone che i tre POI si scelgano durante la visita: davanti a un POI il visitatore vede la pagina di base e può decidere di usare una delle tre scelte.' },
            { t: 'Tutti e tre quando si compra il biglietto', valore: 'acquisto', breve: 'i tre POI si scelgono all’acquisto', esito: 'si', e: 'Accettabile e più semplice: l’operatore dell’InfoPoint li registra subito. Il visitatore però sceglie prima di avere visto qualcosa.',
              esempio: 'Si suppone che i tre POI si scelgano all’InfoPoint, con l’aiuto dell’operatore e di una mappa, e che poi non si possano cambiare.' } ] },
          { chiave: 'lingua', dove: 'sceltalingua', guida: 'Una turista tedesca visita otto POI. Quante volte deve indicare la sua lingua?',
            t: 'Quando si sceglie la lingua delle pagine avanzate?', opzioni: [
            { t: 'Una volta, all’inizio della visita', valore: 'biglietto', breve: 'una lingua per tutta la visita', esito: 'ok', e: 'La lingua si salva con il biglietto e vale per tutte le pagine avanzate. Si può cambiare dalle impostazioni.',
              esempio: 'Si suppone che la lingua si scelga una volta, subito dopo la password, e che resti salvata con il biglietto per tutta la giornata.' },
            { t: 'In ogni pagina avanzata', valore: 'pagina', breve: 'la lingua si sceglie in ogni pagina', esito: 'si', e: 'Accettabile: utile a chi visita in gruppo con lingue diverse. Il visitatore ripete la scelta ogni volta, e nel database non c’è niente da salvare.',
              esempio: 'Si suppone che la lingua si scelga in ogni pagina avanzata, perché lo stesso minitablet può essere usato da persone che parlano lingue diverse.' } ] }
        ],
        aiuti: ['Immagina una visita vera, dall’InfoPoint al terzo museo.', 'Chiediti chi fa la scelta, dove si trova e che cosa sa già.', 'Un’ipotesi è utile quando dice che cosa hai deciso e perché.'] }
    ]},

    { nome: 'Svolgi', attivita: [
      { id: 'infrastruttura', tipo: 'apparati', nome: 'Infrastruttura', guidata: true, titolo: 'Completa la rete della città', riepilogo: 'L’infrastruttura del servizio', dove: 'architettura', vista: '-6 6 737 463',
        consegna: 'Punto 1a. Nel disegno ci sono un InfoPoint, Internet e i minitablet di un POI: gli altri POI sono uguali. Scegli che cosa serve per unirli. Alcune cose sono da evitare.',
        guida: 'Segui una pagina dal server al minitablet: da quali apparati passa? Tocca un elemento per aggiungerlo, usa − per toglierlo.',
        fissi: [{ id: 'InfoPoint', x: 70, y: 50, i: 'computer' }, { id: 'Internet', x: 265, y: 50, i: 'nuvola' }, { id: 'Minitablet', x: 265, y: 425, i: 'tablet' }],
        inizio: [], usa: ['server'],
        // [apparato, a chi si collega (il primo presente), canale]
        fili: [['InfoPoint', ['Internet'], 'Fibra'], ['Firewall', ['Internet'], 'Fibra'], ['Switch server', ['Firewall', 'Internet'], 'Cavo'],
          ['Server web', ['Switch server', 'Firewall', 'Internet'], 'Cavo'], ['Server dati', ['Switch server', 'Firewall', 'Internet'], 'Cavo'], ['Archivio video', ['Switch server', 'Firewall', 'Internet'], 'Cavo'], ['Controller Wi-Fi', ['Switch server', 'Firewall', 'Internet'], 'Cavo'],
          ['Router POI', ['Internet'], 'Fibra'], ['Access point', ['Router POI', 'Internet'], 'Cavo'], ['Minitablet', ['Access point'], 'Wi-Fi'], ['Beacon', ['Minitablet'], 'Bluetooth'], ['Router POI', ['Firewall'], 'VPN', 'VPN'],
          ['Antenna unica', ['Minitablet'], 'Wi-Fi'], ['SIM', ['Internet'], '4G'], ['Contenuti sui tablet', ['Minitablet'], 'Cavo']],
        scelte: [
          { id: 'Router POI', x: 265, y: 175, i: 'router', serve: true, d: 'Collega un POI al resto della rete.', m: 'Ogni POI ha la sua rete, con i suoi indirizzi: è anche il modo per sapere da quale POI arriva una richiesta.' },
          { id: 'Access point', x: 265, y: 300, i: 'antenna', serve: true, d: 'Copre un luogo con il Wi-Fi, a breve distanza.', m: 'I minitablet non hanno cavi. Con la potenza regolata sul singolo POI, il segnale finisce dove finisce il POI.' },
          { id: 'Firewall', x: 460, y: 50, i: 'firewall', serve: true, d: 'Decide che cosa può entrare nella rete dei server.', m: 'I server ricevono richieste solo dalle reti dei POI e degli InfoPoint. Tutto il resto resta fuori.', varianti: [{ se: { server: 'cloud' }, m: 'Nel cloud è un firewall virtuale del fornitore: fa passare solo le reti dei POI e degli InfoPoint. Tutto il resto resta fuori.' }] },
          { id: 'VPN', serve: true, d: 'Un canale cifrato dentro Internet, tra ogni POI e i server.', m: 'I POI escono su Internet, che è di tutti. Con la VPN i server non sono raggiungibili dal telefono di un passante.' },
          { id: 'Switch server', x: 460, y: 175, i: 'switch', d: 'Raccoglie i server in una rete a parte.', m: 'Unisce i server con collegamenti veloci e li separa dagli altri uffici.', senza: 'Senza uno switch i server si collegano uno per uno al firewall. Regge con pochi server: scrivi quante porte servono.', varianti: [{ se: { server: 'cloud' }, m: 'Nel cloud è la rete privata del fornitore: unisce i server e li separa da quelli degli altri clienti.', senza: 'Nel cloud i server hanno comunque una rete privata che li unisce. Se non la disegni, scrivi che la fornisce il cloud.' }] },
          { id: 'Server web', x: 655, y: 50, i: 'server', serve: true, d: 'Riceve le richieste dei minitablet e prepara le pagine.', m: 'Controlla biglietto, tariffa e POI, poi manda la pagina giusta.' },
          { id: 'Server dati', x: 655, y: 175, i: 'server', serve: true, d: 'Ospita la base di dati del punto 2.', m: 'Conserva biglietti, tariffe e descrizioni. Risponde solo al server web, mai ai minitablet.' },
          { id: 'Archivio video', x: 655, y: 300, i: 'disco', d: 'Dischi ridondanti per i video e le immagini.', m: 'Per ogni POI ci sono un video breve e sette approfonditi, più le immagini. I file pesano: nel database resta solo il loro nome.', senza: 'Senza un archivio i file stanno sul disco del server web. Regge con pochi POI: scrivi quanto spazio serve e chi fa le copie.' },
          { id: 'Controller Wi-Fi', x: 460, y: 300, i: 'gateway', d: 'Configura e controlla da un punto solo tutti gli access point.', m: 'Con decine di POI si cambia una regola una volta sola, e si vede subito se un access point è spento.', senza: 'Senza un controller ogni access point si configura a mano. Regge con pochi POI: scrivi chi li controlla e ogni quanto.' },
          { id: 'Beacon', x: 70, y: 300, i: 'sensore', d: 'Un piccolo trasmettitore Bluetooth che ripete il suo codice a pochi metri.', m: 'Dentro un museo dice in quale sala sei, e all’aperto distingue due monumenti vicini. È un aiuto in più per il punto 1c.', senza: 'Senza i beacon la posizione si ricava solo dall’access point. Regge, ma spiega che cosa succede quando due POI sono vicini.' },
          { id: 'Antenna unica', x: 70, y: 425, i: 'antenna', no: true, d: 'Una sola rete Wi-Fi che copre tutto il centro storico.', m: 'Coprirebbe anche le strade e i bar: non sapresti più a quale POI è vicino il visitatore. Il testo chiede di limitare le pagine al POI.' },
          { id: 'SIM', x: 70, y: 175, i: 'antenna', no: true, d: 'Una scheda dati in ogni minitablet, con la rete mobile.', m: 'Funziona in tutta la città, quindi le pagine si aprirebbero ovunque. In più ogni SIM costa ogni mese.' },
          { id: 'Contenuti sui tablet', x: 460, y: 425, i: 'disco', no: true, t: 'Copia dei video', d: 'Copia tutti i contenuti nella memoria dei minitablet.', m: 'Il testo lo vieta: i contenuti stanno sui server, così si aggiornano una volta sola.' }
        ],
        aiuti: ['Parti dal minitablet: con che cosa si collega, senza cavi, solo quando è nel POI?', 'Dall’altra parte ci sono i server: chi prepara le pagine, chi conserva i dati, chi tiene i video?', 'In mezzo c’è Internet. Che cosa impedisce a un passante di aprire le pagine?'],
        poi: 'Nel compito aggiungi le caratteristiche dei server e perché li metti proprio lì.' },

      { id: 'protocolli', tipo: 'tabella', nome: 'Protocolli', guidata: true, unita: 'Che cosa', dove: 'comunicazione', riepilogo: 'I protocolli e i servizi',
        consegna: 'Punto 1b. Per ogni riga scegli il protocollo e chi offre il servizio.',
        colonne: [
          { k: 'prot', t: 'Protocollo', chiede: 'con quale protocollo?', opzioni: ['HTTPS', 'HTTP', 'WPA3', 'DHCP', 'DNS', 'SFTP', 'FTP', 'SMTP'] },
          { k: 'chi', t: 'Chi offre il servizio', chiede: 'chi offre il servizio?', opzioni: ['Access point', 'Router POI', 'Server web', 'Archivio video'] } ],
        voci: [
          { id: 'wifi', t: 'Entrare nel Wi-Fi', dove: 'solotablet',
            prot: { guida: 'Devono entrare solo i minitablet del servizio. Quale protocollo protegge il Wi-Fi?', ok: 'WPA3', bene: 'WPA3 cifra il Wi-Fi. Nella versione Enterprise ogni minitablet si presenta con il suo certificato, controllato da un server RADIUS.', no: { HTTPS: 'HTTPS protegge le pagine, ma arriva dopo: prima bisogna entrare nella rete.', '': 'Questo protocollo non protegge l’ingresso nel Wi-Fi.' } },
            chi: { guida: 'A quale apparato si aggancia il minitablet?', ok: 'Access point', bene: 'L’access point accoglie il minitablet e chiede al server RADIUS se può entrare.', no: { '': 'Il minitablet comunica via radio: con quale apparato?' } } },
          { id: 'indirizzo', t: 'Ricevere un indirizzo IP', dove: 'comunicazione',
            prot: { guida: 'Il visitatore passa da un POI all’altro. Chi cambia l’indirizzo del minitablet?', ok: 'DHCP', bene: 'Con DHCP il minitablet riceve in ogni POI un indirizzo di quella rete, senza che nessuno lo configuri.', no: { DNS: 'DNS traduce un nome in un indirizzo, ma non lo assegna al minitablet.', '': 'Questo protocollo non assegna indirizzi.' } },
            chi: { guida: 'Ogni POI ha la sua rete. Chi conosce gli indirizzi di quella rete?', ok: 'Router POI', bene: 'Il router di ogni POI dà gli indirizzi della sua rete. Dall’indirizzo il server capirà in quale POI sei.', no: { 'Access point': 'L’access point fa entrare nel Wi-Fi, ma di solito non assegna indirizzi: con uno per sala ne avresti troppi a farlo.', '': 'È lontano dal POI e ha un altro compito: chi sta sul posto?' } } },
          { id: 'nome', t: 'Trovare il server dal nome', dove: 'pagineweb',
            prot: { guida: 'Nel browser c’è un nome, ma la rete lavora con gli indirizzi.', ok: 'DNS', bene: 'DNS traduce il nome del sito nell’indirizzo del server web.', no: { DHCP: 'DHCP dà l’indirizzo al minitablet, non trova quello del server.', '': 'Questo protocollo non traduce i nomi.' } },
            chi: { guida: 'A chi manda la domanda il minitablet, per primo?', ok: 'Router POI', bene: 'Il router del POI riceve la domanda e la inoltra al DNS della rete del servizio. Il nome del sito non serve a chi sta fuori.', no: { 'Server web': 'È proprio il server che stai cercando: non puoi chiederlo a lui.', '': 'Non è il suo compito: chi fa da porta verso il resto della rete?' } } },
          { id: 'pagine', t: 'Pagine e immagini', dove: 'pagineweb',
            prot: { guida: 'Sono pagine web. Prima passa anche la password del biglietto.', ok: 'HTTPS', bene: 'HTTPS porta le pagine e cifra tutto, password compresa.', no: { HTTP: 'Porta le pagine, ma in chiaro: chi ascolta la rete legge la password.', '': 'Questo protocollo non porta pagine web.' } },
            chi: { guida: 'Chi controlla la tariffa e compone la pagina?', ok: 'Server web', bene: 'Il server web controlla il biglietto e prepara la pagina.', no: { 'Archivio video': 'L’archivio tiene i file, ma non sa quale tariffa ha pagato il visitatore.', '': 'Questo apparato fa passare i dati, non prepara pagine.' } } },
          { id: 'video', t: 'Video', dove: 'video',
            prot: { guida: 'Un video di cinque minuti pesa. Bisogna scaricarlo tutto prima di guardarlo?', ok: 'HTTPS', bene: 'Il video arriva a pezzi con HTTPS: parte subito e si adatta alla velocità della rete. Il tag video del browser sa già farlo.', no: { HTTP: 'Il video arriverebbe, ma in chiaro. E un browser blocca i contenuti HTTP dentro una pagina HTTPS.', FTP: 'FTP scarica il file intero e i browser di oggi non lo usano più.', '': 'Questo protocollo non porta video nel browser.' } },
            chi: { guida: 'Il file sta in un posto, ma chi decide se quel visitatore può vederlo?', ok: 'Server web', bene: 'Il server web controlla il biglietto e poi legge il file dall’archivio.', accetta: { 'Archivio video': 'Regge: alleggerisce il server web. L’archivio deve però controllare il permesso, per esempio con un indirizzo che scade.' }, no: { '': 'Questo apparato fa passare i dati, ma non ha i file.' } } },
          { id: 'aggiorna', t: 'Aggiornare i contenuti', dove: 'nontablet',
            prot: { guida: 'Un impiegato del Comune carica un video nuovo. Serve un canale sicuro.', ok: 'SFTP', bene: 'SFTP carica file grandi in modo cifrato e chiede chi sei.', accetta: { HTTPS: 'Va bene: molti programmi di gestione dei contenuti caricano i file dal browser.' }, no: { FTP: 'FTP trasferisce file, ma senza cifratura: anche la password viaggia in chiaro.', HTTP: 'Senza cifratura chiunque potrebbe leggere la password dell’impiegato.', '': 'Questo protocollo non trasferisce file.' } },
            chi: { guida: 'Dove deve arrivare il file?', ok: 'Archivio video', bene: 'Il file arriva una volta sola nell’archivio, e dalla visita dopo lo vedono tutti.', accetta: { 'Server web': 'Regge, se la pagina di gestione è sul server web e poi copia il file nell’archivio.' }, no: { '': 'I contenuti stanno sui server: quale li conserva?' } } }
        ],
        aiuti: ['Segui l’ordine di una visita: entrare in rete, avere un indirizzo, trovare il server, aprire la pagina.', 'Se passa una password, serve un protocollo che cifra.', 'Chiediti chi sta nel POI e chi sta con i server.'],
        regge: 'La comunicazione regge.', poi: 'All’esame per ogni protocollo scrivi a che cosa serve, non solo il nome.' },

      { id: 'vicinanza', tipo: 'percorsi', nome: 'Solo vicino al POI', guidata: true, unita: 'Caso', dove: 'limitare', riepilogo: 'Come si apre una pagina',
        consegna: 'Punto 1c. Come fa il server ad aprire una pagina solo a chi è vicino? Tocca i passaggi in ordine. Alcuni sono da evitare.',
        voci: [
          { id: 'inizio', t: 'Inizio della visita', dove: 'inizio', domanda: 'Il visitatore ha appena comprato il biglietto e accende il minitablet.', guida: 'Prima il dispositivo, poi la persona. Tocca di nuovo un passaggio per toglierlo.',
            bene: 'Da questo momento il server sa quale biglietto sta usando quel minitablet.',
            passi: [
              { t: 'L’operatore registra quale minitablet consegna con quel biglietto', cerca: 'Come saprai, la sera, chi ha quel dispositivo?' },
              { t: 'Il minitablet entra nel Wi-Fi con il suo certificato', prima: 'Il minitablet entra in rete dopo che è stato consegnato, e prima che si scriva la password.', cerca: 'Come si impedisce a un telefono qualunque di entrare nella rete?' },
              { t: 'Il visitatore scrive la password del biglietto', prima: 'La password si scrive quando il minitablet è già in rete, e prima di ogni controllo.', cerca: 'Il testo chiede qualcosa all’inizio della visita. Che cosa?' },
              { t: 'Il server controlla che la password esista e che il biglietto sia di oggi', prima: 'Il server può controllare solo dopo che la password è arrivata.', cerca: 'La password vale un giorno solo. Chi se ne accorge?' },
              { t: 'Il server apre una sessione legata a quel biglietto', prima: 'La sessione si apre solo se il controllo è andato bene.', cerca: 'Il visitatore deve riscrivere la password a ogni pagina?' },
              { t: 'Il minitablet controlla da solo la password', no: 'Il controllo sul dispositivo si può aggirare. E il minitablet non sa quali biglietti sono stati venduti.' },
              { t: 'Tutti i biglietti del giorno hanno la stessa password', no: 'Il testo la vuole univoca per ciascun visitatore: altrimenti non sai quale tariffa ha pagato.' } ] },
          { id: 'poi', t: 'Davanti a un POI', dove: 'vicino', domanda: 'Il visitatore entra nel museo e vuole vedere la pagina.', guida: 'Il server è lontano. Quale dato gli dice in quale POI si trova il minitablet?',
            bene: 'Il POI si ricava dalla rete, non da ciò che scrive il visitatore: fuori dal museo quella rete non arriva.',
            passi: [
              { t: 'Il minitablet si aggancia all’access point del museo', cerca: 'Da dove passa il collegamento, dentro il museo?' },
              { t: 'Riceve un indirizzo della rete di quel POI', prima: 'L’indirizzo arriva appena il minitablet è agganciato, e prima di ogni richiesta.', cerca: 'Che cosa ha di diverso il minitablet, in ogni POI?' },
              { t: 'Il minitablet chiede la pagina al server', prima: 'Si può chiedere la pagina solo dopo avere un indirizzo.', cerca: 'Chi fa partire la richiesta?' },
              { t: 'Il server ricava il POI dall’indirizzo da cui arriva la richiesta', prima: 'Il server vede l’indirizzo solo quando la richiesta è arrivata, e gli serve prima di preparare la pagina.', cerca: 'Come fa il server a sapere che il visitatore è nel museo?' },
              { t: 'Il beacon della sala precisa la posizione', prima: 'Il beacon aggiunge un dettaglio: prima il server deve sapere in quale POI sei.', senza: 'Senza i beacon il server sa in quale POI sei, ma non in quale sala. Regge: scrivi che cosa succede quando due POI sono vicini.' },
              { t: 'Il server controlla la tariffa e manda la pagina di quel POI', prima: 'È l’ultimo passaggio: servono già il POI e il biglietto.', cerca: 'Chi decide se la pagina è quella di base o quella avanzata?' },
              { t: 'Il server si fida del numero del POI scritto nell’indirizzo della pagina', no: 'Basta cambiare quel numero per vedere un altro POI da lontano. La posizione deve arrivare dalla rete.' },
              { t: 'Il visitatore sceglie il POI da un elenco di tutta la città', no: 'Così le pagine si aprono da qualunque posto. Il testo le vuole solo in prossimità del POI.' },
              { t: 'Il minitablet manda la posizione del GPS', no: 'Dentro chiese e musei il GPS spesso non funziona, e tra le case strette sbaglia di decine di metri. Può aiutare solo all’aperto.' } ] },
          { id: 'fuori', t: 'Quando si allontana', dove: 'vicino', domanda: 'Il visitatore esce dal museo con la pagina ancora aperta.', guida: 'Che cosa cambia nella rete quando si allontana? E se prova ad aprire un’altra pagina del museo?',
            bene: 'Il vincolo vale per tutta la visita: chi si allontana non può più caricare niente di quel POI.',
            passi: [
              { t: 'Il segnale dell’access point del museo diventa debole e il minitablet si sgancia', cerca: 'Che cosa succede al Wi-Fi quando si esce?' },
              { t: 'Il video si ferma, perché i pezzi seguenti non arrivano più', prima: 'Il video si ferma perché la rete non c’è più: prima deve perdersi il segnale.', senza: 'Il video arriva a pezzi: senza rete si ferma da solo. È un vantaggio dello streaming: conviene scriverlo.' },
              { t: 'Al POI seguente il minitablet riceve un indirizzo nuovo', prima: 'L’indirizzo nuovo arriva solo dopo avere lasciato la rete di prima.', cerca: 'Il visitatore arriva a una chiesa. Che cosa cambia nel suo collegamento?' },
              { t: 'Il server apre solo la pagina del nuovo POI, con la stessa sessione', prima: 'Il server cambia pagina quando la richiesta arriva dal nuovo indirizzo.', cerca: 'Quale pagina si apre ora? Serve di nuovo la password?' },
              { t: 'Il minitablet salva la pagina per rivederla più tardi', no: 'Il testo vieta di tenere i contenuti sui dispositivi. Il server chiede al browser di non conservare copie.' },
              { t: 'Il server chiede di nuovo la password a ogni POI', no: 'Il testo la chiede all’inizio della visita. La sessione dura tutto il giorno.' } ] }
        ],
        aiuti: ['Il server non vede il visitatore: vede solo da dove arriva la richiesta.', 'Ogni POI ha la sua rete e i suoi indirizzi: è questo che li distingue.', 'Diffida di ogni dato che il visitatore può cambiare da solo.'],
        regge: 'Il controllo della posizione regge.', poi: 'All’esame disegna due POI con due reti diverse: si capisce subito.' },

      { id: 'er', tipo: 'er', nome: 'Schema E-R', guidata: true, unita: 'Associazione',
        consegna: 'Punto 2. Costruisci lo schema un’associazione alla volta: prima le entità che collega, poi (minimo, massimo).',
        valori: ['0,1', '1,1', '0,N', '1,N'],
        altezza: 600,
        entita: [ { id: 'TARIFFA', x: 100, y: 80 }, { id: 'BIGLIETTO', x: 480, y: 80 }, { id: 'MINITABLET', x: 672, y: 200 }, { id: 'INFOPOINT', x: 100, y: 208 },
          { id: 'POI', x: 530, y: 365 }, { id: 'IMMAGINE', x: 140, y: 365 }, { id: 'VIDEO', x: 330, y: 470 }, { id: 'DESCRIZIONE', x: 140, y: 545 } ],
        associazioni: [
          { id: 'applica', dove: 'tariffa', guida: 'Che cosa decide quali pagine vede il visitatore? Tocca le due entità che questa associazione collega.',
            no: 'Rileggi le parole illuminate: che cosa si paga, e che cosa si riceve?',
            x: 290, y: 80, w: 52, linee: ['M165 80H238', 'M342 80H415'], rami: [
            { e: 'TARIFFA', x: 172, y: 70, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 non puoi inserire una tariffa prima di vendere il primo biglietto.' }, d: 'Quanti biglietti si vendono con la stessa tariffa? E il primo giorno?' },
            { e: 'BIGLIETTO', x: 408, y: 70, a: 'end', ok: ['1,1'], d: 'Quante tariffe ha un biglietto?' } ] },
          { id: 'vende', dove: 'infopoint', guida: 'Dove si compra il servizio? Tocca due entità.',
            no: 'Rileggi le parole illuminate e quelle vicine: che cosa si acquista, e dove?',
            x: 270, y: 150, w: 46, linee: ['M100 184V150H224', 'M316 150H430V104'], rami: [
            { e: 'INFOPOINT', x: 108, y: 174, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 non puoi registrare un InfoPoint appena aperto.' }, d: 'Quanti biglietti vende un InfoPoint? E uno appena aperto?' },
            { e: 'BIGLIETTO', x: 422, y: 124, a: 'end', ok: ['1,1'], d: 'In quanti InfoPoint si compra un biglietto?' } ] },
          { id: 'riprende', dove: 'ritorno', guida: 'La sera il minitablet torna indietro: con quale biglietto, e dove? Tocca due entità.',
            no: 'Il minitablet consegnato con un biglietto torna in un luogo: quale?',
            x: 270, y: 262, w: 56, linee: ['M100 232V262H214', 'M326 262H456V104'], rami: [
            { e: 'INFOPOINT', x: 108, y: 252, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 ogni InfoPoint deve avere già ricevuto un minitablet indietro.' }, d: 'Quanti minitablet riprende un InfoPoint? E il primo giorno?' },
            { e: 'BIGLIETTO', x: 464, y: 124, ok: ['0,1'], d: 'Alle dieci di mattina il minitablet è già tornato? E quante volte può tornare?' } ],
            consiglio: 'Se la garanzia è un documento, l’InfoPoint deve essere lo stesso della vendita. È un vincolo da scrivere accanto allo schema.' },
          { id: 'consegna', dove: 'solotablet', guida: 'Che cosa riceve il visitatore insieme al biglietto? Tocca due entità.',
            no: 'Rileggi le parole illuminate: che cosa viene fornito all’acquisto?',
            x: 672, y: 80, w: 58, linee: ['M545 80H614', 'M672 112V176'], rami: [
            { e: 'BIGLIETTO', x: 552, y: 70, ok: ['1,1'], d: 'Quanti minitablet si consegnano con un biglietto?' },
            { e: 'MINITABLET', x: 680, y: 166, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 non puoi registrare un minitablet appena acquistato.' }, d: 'Domani lo stesso minitablet va a un altro visitatore? E uno appena comprato?' } ] },
          { id: 'sceglie', dove: 'tre', guida: 'Serve per la tariffa intermedia. Tocca due entità.',
            no: 'Rileggi le parole illuminate: chi sceglie, e che cosa?',
            x: 530, y: 225, w: 50, linee: ['M530 104V193', 'M530 257V341'], rami: [
            { e: 'BIGLIETTO', x: 538, y: 124, ok: ['0,N'], d: 'Con la tariffa base quanti POI si scelgono? E con quella intermedia?' },
            { e: 'POI', x: 538, y: 331, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 ogni POI deve essere già stato scelto da qualcuno.' }, d: 'Quanti visitatori possono scegliere lo stesso museo? E uno poco noto?' } ],
            consiglio: 'I POI scelti sono al massimo tre: si può scrivere (0,3) al posto di (0,N), oppure aggiungere il vincolo accanto allo schema.' },
          { id: 'presenta', dove: 'video', guida: 'Che cosa si guarda in una pagina? Tocca due entità.',
            no: 'Rileggi le parole illuminate: il video di che cosa?',
            x: 530, y: 470, w: 56, linee: ['M530 389V438', 'M474 470H395'], rami: [
            { e: 'POI', x: 538, y: 409, ok: ['1,N'], accetta: { '0,N': 'Va bene se vuoi inserire un POI prima di avere girato i video. Scrivilo tra le ipotesi.' }, d: 'Il video breve e quello approfondito, in 7 lingue: quanti sono per un POI?' },
            { e: 'VIDEO', x: 402, y: 460, ok: ['1,1'], d: 'Un video presenta quanti POI?' } ] },
          { id: 'mostra', dove: 'immagini', guida: 'La galleria di un museo. Tocca due entità.',
            no: 'Rileggi le parole illuminate e quelle subito dopo: immagini di che cosa?',
            x: 335, y: 365, w: 50, linee: ['M465 365H385', 'M285 365H205'], rami: [
            { e: 'POI', x: 458, y: 355, a: 'end', ok: ['1,N'], accetta: { '0,N': 'Va bene se vuoi inserire un POI prima delle sue fotografie. Scrivilo tra le ipotesi.' }, d: 'Quante immagini ha un POI?' },
            { e: 'IMMAGINE', x: 212, y: 355, ok: ['1,1'], d: 'Un’immagine è di quanti POI?' } ] },
          { id: 'descrive', dove: 'didascalia', guida: 'La stessa immagine, spiegata in più lingue. Tocca due entità.',
            no: 'Rileggi le parole illuminate: che cosa accompagna ogni immagine?',
            x: 140, y: 456, w: 52, linee: ['M140 389V424', 'M140 488V521'], rami: [
            { e: 'IMMAGINE', x: 148, y: 409, ok: ['1,N'], accetta: { '0,N': 'Così un’immagine può restare senza testo. Il testo vuole una descrizione per ognuna: spiega quando succede.' }, d: 'In quante lingue è descritta un’immagine? Può non averne nessuna?' },
            { e: 'DESCRIZIONE', x: 148, y: 512, ok: ['1,1'], d: 'Una descrizione, in una lingua, parla di quante immagini?' } ] } ],
        aiuti: ['Lo schema ha due metà: i contenuti intorno a POI, le vendite intorno a BIGLIETTO. Che cosa le unisce?', 'Il minimo risponde a «può esistere senza?». Il massimo risponde a «quanti al più?».', 'Pensa a una giornata: la mattina il biglietto è venduto, ma il minitablet non è ancora tornato.'] },

      { id: 'logico', tipo: 'abbina', nome: 'Schema logico', guidata: true, unita: 'Collegamento', poi: 'Ora progetta le pagine web.',
        consegna: 'Punto 2. Trasforma lo schema E-R in tabelle: dove va a finire ogni collegamento tra entità?',
        schema: [
          ['TARIFFA', '<b>id_tariffa</b>, nome, prezzo'],
          { n: 'BIGLIETTO', c: '<b>id_biglietto</b>, password, data, lingua, garanzia, riferimento', varianti: [
            { se: { garanzia: 'dati', lingua: 'pagina' }, c: '<b>id_biglietto</b>, password, data, garanzia, riferimento, nome, documento' },
            { se: { garanzia: 'dati' }, c: '<b>id_biglietto</b>, password, data, lingua, garanzia, riferimento, nome, documento' },
            { se: { lingua: 'pagina' }, c: '<b>id_biglietto</b>, password, data, garanzia, riferimento' } ] },
          ['INFOPOINT', '<b>id_infopoint</b>, nome, indirizzo'],
          ['MINITABLET', '<b>id_minitablet</b>, modello, certificato, stato'],
          ['POI', '<b>id_poi</b>, nome, tipo, indirizzo, rete'],
          ['VIDEO', '<b>id_video</b>, formato, lingua, file, sottotitoli'],
          ['IMMAGINE', '<b>id_immagine</b>, formato, file'],
          ['DESCRIZIONE', '<b>lingua</b>, testo'] ],
        voci: [
          { t: 'applica (biglietto, tariffa)', dove: 'tariffa', guida: 'Guarda i massimi del tuo schema: da quale lato c’è un solo valore?',
            bene: 'Un biglietto ha una sola tariffa: basta una colonna in BIGLIETTO.',
            metti: { 'Chiave esterna in TARIFFA': [['TARIFFA', '<i>id_biglietto</i>']], 'Chiave esterna in BIGLIETTO': [['BIGLIETTO', '<i>id_tariffa</i>']], 'Tabella a parte': [['ACQUISTO', '<b><i>id_biglietto</i>, <i>id_tariffa</i></b>']] }, opzioni: ['Chiave esterna in TARIFFA', 'Chiave esterna in BIGLIETTO', 'Tabella a parte'], ok: 'Chiave esterna in BIGLIETTO', no: 'Con la stessa tariffa si vendono molti biglietti: in quale tabella basta un solo valore?' },
          { t: 'vende e riprende (biglietto, InfoPoint)', dove: 'ritorno', guida: 'Le associazioni tra le stesse due entità sono due. Quante colonne servono?',
            bene: 'Due colonne in BIGLIETTO: quella della vendita è sempre piena, quella del ritorno resta vuota finché il minitablet è in giro.',
            metti: { 'Una chiave esterna in BIGLIETTO': [['BIGLIETTO', '<i>id_infopoint</i>']], 'Due chiavi esterne in BIGLIETTO': [['BIGLIETTO', '<i>id_vendita</i>, <i>id_ritorno</i>']], 'Chiave esterna in INFOPOINT': [['INFOPOINT', '<i>id_biglietto</i>']] }, opzioni: ['Una chiave esterna in BIGLIETTO', 'Due chiavi esterne in BIGLIETTO', 'Chiave esterna in INFOPOINT'], ok: 'Due chiavi esterne in BIGLIETTO', no: 'Chi lascia la carta può restituire il minitablet in un altro InfoPoint: dove scrivi tutti e due i luoghi?' },
          { t: 'consegna (biglietto, minitablet)', dove: 'solotablet', guida: 'Un biglietto ha un minitablet. E un minitablet, in un anno?',
            bene: 'Un biglietto riceve un solo minitablet: basta una colonna in BIGLIETTO.',
            metti: { 'Chiave esterna in BIGLIETTO': [['BIGLIETTO', '<i>id_minitablet</i>']], 'Chiave esterna in MINITABLET': [['MINITABLET', '<i>id_biglietto</i>']], 'Tabella a parte': [['CONSEGNA', '<b><i>id_biglietto</i>, <i>id_minitablet</i></b>']] }, opzioni: ['Chiave esterna in BIGLIETTO', 'Chiave esterna in MINITABLET', 'Tabella a parte'], ok: 'Chiave esterna in BIGLIETTO', no: 'Domani lo stesso minitablet va a un altro visitatore. Dove ricordi anche quello di oggi?' },
          { t: 'sceglie (biglietto, POI)', dove: 'tre', guida: 'Un biglietto sceglie fino a tre POI, e un POI è scelto da molti. Una colonna basta?',
            bene: 'Serve una tabella con le due chiavi: la stessa coppia non si può ripetere. Il massimo di tre lo controlla l’applicazione.',
            metti: { 'Chiave esterna in POI': [['POI', '<i>id_biglietto</i>']], 'Tre colonne in BIGLIETTO': [['BIGLIETTO', '<i>poi1</i>, <i>poi2</i>, <i>poi3</i>']], 'Tabella a parte': [['SCELTA', '<b><i>id_biglietto</i>, <i>id_poi</i></b>']] }, opzioni: ['Chiave esterna in POI', 'Tre colonne in BIGLIETTO', 'Tabella a parte'], ok: 'Tabella a parte',
            accetta: { 'Tre colonne in BIGLIETTO': 'Funziona perché il massimo è tre, ma quasi tutte le colonne restano vuote e niente impedisce di scegliere due volte lo stesso POI.' }, no: 'Un museo è scelto da molti visitatori: con una sola colonna quanti ne ricordi?' },
          { t: 'presenta (POI, video)', dove: 'video', guida: 'Un POI ha un video breve e sette approfonditi. Da quale lato il massimo è 1?',
            bene: 'Un video è di un solo POI: basta una colonna in VIDEO.',
            metti: { 'Chiave esterna in VIDEO': [['VIDEO', '<i>id_poi</i>']], 'Chiave esterna in POI': [['POI', '<i>id_video</i>']], 'Tabella a parte': [['PRESENTAZIONE', '<b><i>id_poi</i>, <i>id_video</i></b>']] }, opzioni: ['Chiave esterna in VIDEO', 'Chiave esterna in POI', 'Tabella a parte'], ok: 'Chiave esterna in VIDEO', no: 'In quale tabella basta un solo valore?' },
          { t: 'mostra (POI, immagine)', dove: 'immagini', guida: 'Una ventina di immagini per ogni POI: dove scrivi di quale POI sono?',
            bene: 'Un’immagine è di un solo POI: basta una colonna in IMMAGINE.',
            metti: { 'Chiave esterna in POI': [['POI', '<i>id_immagine</i>']], 'Tabella a parte': [['GALLERIA', '<b><i>id_poi</i>, <i>id_immagine</i></b>']], 'Chiave esterna in IMMAGINE': [['IMMAGINE', '<i>id_poi</i>']] }, opzioni: ['Chiave esterna in POI', 'Tabella a parte', 'Chiave esterna in IMMAGINE'], ok: 'Chiave esterna in IMMAGINE', no: 'In quale tabella basta un solo valore?' },
          { t: 'descrive (immagine, descrizione)', dove: 'didascalia', guida: 'Che cosa distingue due descrizioni: basta la lingua, o serve anche l’immagine?',
            bene: 'La chiave è fatta da immagine e lingua insieme: per ogni immagine c’è un solo testo in ogni lingua.',
            metti: { 'Chiave esterna in IMMAGINE': [['IMMAGINE', '<i>lingua</i>']], 'Nella chiave di DESCRIZIONE': [['DESCRIZIONE', '<b><i>id_immagine</i></b>']], 'Una colonna per ogni lingua': [['IMMAGINE', 'testo_it, testo_en, testo_fr, …']] }, opzioni: ['Chiave esterna in IMMAGINE', 'Nella chiave di DESCRIZIONE', 'Una colonna per ogni lingua'], ok: 'Nella chiave di DESCRIZIONE',
            accetta: { 'Una colonna per ogni lingua': 'Funziona con 7 lingue fisse, e la tabella DESCRIZIONE non serve più. Per aggiungerne una devi però cambiare la tabella e le pagine.' }, no: 'Così un’immagine avrebbe una lingua sola. Quante descrizioni può avere?' }
        ],
        aiuti: ['Associazione uno a molti: la chiave esterna va dalla parte in cui il massimo è 1.', 'Associazione molti a molti: serve una tabella con le due chiavi.', 'Due associazioni diverse tra le stesse entità non si possono fondere in una colonna sola.'] },

      { id: 'progetto', tipo: 'progetto', nome: 'Progetto web', guidata: true, unita: 'Passo', poi: 'Ora scrivi la pagina di base.',
        consegna: 'Punto 3, prima parte. Progetta le pagine: chi le usa, che cosa succede quando se ne apre una, quali controlli servono.',
        destinatari: ['Visitatore', 'Tutti e due', 'Operatore'],
        pagine: [
          { t: 'Vendita', d: 'Tariffa, garanzia, minitablet consegnato; stampa il biglietto.', dove: 'infopoint', guida: 'Chi lavora nel chiosco?',
            bene: 'La usa chi vende i biglietti. La traccia non la chiede tra le pagine del punto 3: basta nominarla.', ok: 'Operatore', no: 'Il visitatore riceve il biglietto. Chi lo prepara?' },
          { t: 'Accesso', d: 'Un solo campo per la password del biglietto.', dove: 'inizio', guida: 'Chi inserisce la password, e quando?',
            bene: 'È la prima pagina della visita. Non serve il nome utente: la password è già unica.', ok: 'Visitatore', no: 'Rileggi le parole illuminate: di chi è il biglietto?' },
          { t: 'Pagina di base', d: 'Video breve con sottotitoli, fino a tre immagini con didascalie.', dove: 'solobase', guida: 'Per chi è la pagina chiesta dal punto 3?',
            bene: 'È la pagina centrale del punto 3: la scriverai tra poco.', ok: 'Visitatore', no: 'Rileggi le parole illuminate: chi ha il biglietto con tariffa base?' },
          { t: 'Nessun POI vicino', d: 'Un messaggio e una mappa dei POI, senza contenuti.', dove: 'vicino', guida: 'Il visitatore è per strada, lontano dai POI. Che cosa vede?',
            bene: 'La posizione è un vincolo: serve una risposta gentile per chi è lontano. Quasi tutti la dimenticano.', ok: 'Visitatore', no: 'Chi va in giro per la città con il minitablet?' },
          { t: 'Restituzione', d: 'Cerca il biglietto, controlla la garanzia, segna il ritorno.', dove: 'ritorno', guida: 'Chi riceve il minitablet la sera?',
            bene: 'Se la garanzia è un documento, la pagina avvisa quando l’InfoPoint è quello sbagliato.', ok: 'Operatore', no: 'Il visitatore restituisce. Chi controlla e registra?' }
        ],
        titoloPassaggi: 'Un visitatore con tariffa base apre la pagina del Duomo. Che cosa succede, in ordine?',
        dovePassaggi: 'solobase',
        passaggi: [
          { t: 'Il browser del minitablet chiede la pagina al server web', no: 'Tutto parte dal minitablet: qual è la prima mossa?' },
          { t: 'Il server controlla che la sessione abbia un biglietto valido', no: 'Appena arriva la richiesta, che cosa deve sapere il server di chi la manda?' },
          { t: 'Il server ricava il POI dalla rete da cui arriva la richiesta', no: 'Ora sa chi è. Prima di cercare i contenuti deve sapere dove si trova.' },
          { t: 'Il server chiede al database video, immagini e didascalie di base', no: 'Biglietto e POI sono a posto: da dove arrivano i contenuti?' },
          { t: 'Il server prepara la pagina con i nomi dei file', no: 'I dati ci sono: chi li trasforma in una pagina?' },
          { t: 'Il browser chiede il video e le immagini, uno per uno', no: 'La pagina contiene solo i nomi dei file. Quando si scaricano?' }
        ],
        domande: [
          { dove: 'vicino', guida: 'L’indirizzo della pagina si vede nel browser, e chiunque può cambiarlo.',
            t: 'Da dove prende il server il numero del POI?', opzioni: [
            { t: 'Dalla sessione, dove lo ha messo la rete', esito: 'ok', e: 'Lo decide il server in base alla rete del minitablet: il visitatore non può cambiarlo.' },
            { t: 'Dall’indirizzo: pagina.php?poi=3', esito: 'no', e: 'Basta scrivere 4 al posto di 3 per vedere un altro POI da lontano.' } ] },
          { dove: 'base', guida: 'Il visitatore con tariffa base potrebbe provare a chiedere il video lungo.',
            t: 'Dove escludi i contenuti avanzati?', opzioni: [
            { t: 'Nella query, sul server', esito: 'ok', e: 'Al minitablet arrivano solo i nomi dei file della pagina di base.' },
            { t: 'Nel browser, nascondendoli', esito: 'no', e: 'I nomi dei file sono comunque arrivati: chi guarda il codice della pagina li trova.' } ] },
          { dove: 'sottotitoli', guida: 'Il video è in italiano. Un turista inglese che cosa legge?',
            t: 'Come metti i sottotitoli in inglese?', opzioni: [
            { t: 'Con un file di sottotitoli nel tag video', esito: 'ok', e: 'Il tag track collega un file di testo con i tempi: si corregge senza rifare il video.' },
            { t: 'Con un secondo video, in inglese', esito: 'no', e: 'Il testo dice «esclusivamente in italiano con sottotitoli in inglese»: il video è uno solo.' },
            { t: 'Scritti dentro le immagini del video', esito: 'si', e: 'Funziona, ma non si possono spegnere e per correggere una parola devi rifare il video.' } ] },
          { dove: 'codice', guida: 'Rileggi le parole illuminate: chiede tutto o una parte?',
            t: 'Quanto codice scrivi?', opzioni: [
            { t: 'La pagina di base, completa', esito: 'ok', e: 'È la porzione più significativa: sessione, query e contenuti. È quella che scrivi nella prossima attività.' },
            { t: 'Tutte le pagine, in breve', esito: 'no', e: 'Il tempo non basta. Le altre pagine le hai già descritte nel progetto.' } ] }
        ],
        aiuti: ['Il punto 3 parla solo di chi ha la tariffa base: non progettare le pagine avanzate.', 'Prima la persona, poi il luogo, poi i contenuti: è l’ordine dei controlli.', 'Tutto ciò che arriva dal browser può essere cambiato: di che cosa ti puoi fidare?'] },

      { id: 'pagina', tipo: 'php', nome: 'Pagina PHP', dove: 'codice',
        piano: [
          ['chi sta chiedendo', 'Come sai che c’è un biglietto valido? E se non c’è, che cosa rispondi?', 'inizio'],
          ['dove si trova', 'In sessione c’è anche il POI, se il visitatore è vicino a uno. E se non c’è?', 'vicino'],
          ['quali contenuti', 'In video e immagine la colonna formato vale «base» o «avanzato». Quale ti serve?', 'base'],
          ['due lingue insieme', 'Ogni immagine ha una riga di descrizione per lingua. Come le metti una accanto all’altra?', 'didascalia'],
          ['il video', 'Quale tag HTML mostra un video? E quale aggiunge i sottotitoli?', 'sottotitoli'],
          ['prova', 'Esegui la pagina con ognuna delle situazioni qui sopra, poi premi Verifica.'] ], pagina: 'poi.php',
        consegna: 'Punto 3, seconda parte. Scrivi poi.php: nome del POI, video di base con i sottotitoli, immagini di base con didascalia in italiano e inglese. L’accesso ha già messo in sessione $_SESSION[\'biglietto\'] e, se il visitatore è vicino a un POI, $_SESSION[\'poi\']. I file sono nella cartella «media».',
        casi: [
          { t: 'Al Duomo', d: 'Il visitatore con tariffa base è al Duomo', get: {}, sessione: { biglietto: 1, poi: 1 } },
          { t: 'Al museo', d: 'Lo stesso visitatore è al museo civico', get: {}, sessione: { biglietto: 1, poi: 2 } },
          { t: 'Per strada', d: 'Il visitatore ha il biglietto ma è lontano da ogni POI', get: {}, sessione: { biglietto: 1 } },
          { t: 'Senza biglietto', d: 'Qualcuno apre la pagina senza avere scritto la password', get: {} }
        ],
        prove: [
          { t: 'Al Duomo', get: {}, sessione: { biglietto: 1, poi: 1 }, cerca: ['Duomo di San Vito', 'La facciata', 'The front', 'Il portale', 'The main door'], m: 'Al Duomo devono comparire il nome del POI e le due immagini di base, ognuna con la didascalia in italiano e in inglese.' },
          { t: 'Video', get: {}, sessione: { biglietto: 1, poi: 1 }, cerca: ['<video', 'duomo-breve.mp4'], m: 'Manca il video di base del Duomo: usa il tag video con il file letto dal database.' },
          { t: 'Sottotitoli', get: {}, sessione: { biglietto: 1, poi: 1 }, cerca: ['<track', 'duomo-breve-en.vtt'], m: 'Mancano i sottotitoli in inglese: dentro il tag video serve un tag track con il file della colonna sottotitoli.' },
          { t: 'Immagini', get: {}, sessione: { biglietto: 1, poi: 1 }, cerca: ['<img', 'duomo-facciata.jpg', 'duomo-portale.jpg'], m: 'Le immagini di base del Duomo sono due: servono i loro file, con il tag img.' },
          { t: 'Solo la pagina di base', get: {}, sessione: { biglietto: 1, poi: 1 }, vieta: ['Il coro in legno', 'The wooden choir'], vietaCodice: ['duomo-lungo', 'duomo-coro'], m: 'Nella pagina ci sono anche contenuti avanzati, che la tariffa base non comprende. Quale colonna li distingue?' },
          { t: 'Altri POI', get: {}, sessione: { biglietto: 1, poi: 1 }, vieta: ['Museo civico', 'La sala delle mappe'], vietaCodice: ['museo-'], m: 'Il visitatore è al Duomo, ma vede anche i contenuti del museo. Usa il POI della sessione.' },
          { t: 'Al museo', get: {}, sessione: { biglietto: 1, poi: 2 }, cerca: ['Museo civico', 'museo-breve.mp4', 'La sala delle mappe', 'The map room'], m: 'Al museo devono comparire i contenuti del museo. Il POI è scritto nel codice o arriva dalla sessione?' },
          { t: 'Con altri dati', variante: true, get: {}, sessione: { biglietto: 1, poi: 2 }, cerca: ['La statua di bronzo', 'The bronze statue'], m: 'È stata aggiunta un’immagine al museo, ma nella pagina non c’è. Le immagini vanno lette dal database.' },
          { t: 'Indirizzo cambiato', get: { poi: '2' }, sessione: { biglietto: 1, poi: 1 }, vieta: ['Museo civico', 'La sala delle mappe'], m: 'Basta scrivere un altro numero nell’indirizzo per vedere un POI lontano. Usa solo il valore della sessione.' },
          { t: 'Per strada', get: {}, sessione: { biglietto: 1 }, vieta: ['La facciata', 'La sala delle mappe'], vietaCodice: ['.mp4'], m: 'Il visitatore è lontano da ogni POI, ma vede i contenuti. Senza un POI in sessione mostra solo un messaggio.' },
          { t: 'Senza biglietto', get: {}, vieta: ['La facciata', 'La sala delle mappe'], vietaCodice: ['.mp4'], m: 'Senza biglietto non si deve vedere niente: controlla la sessione prima di tutto.' },
          { t: 'Senza biglietto, con un POI', get: {}, sessione: { poi: 1 }, vieta: ['La facciata'], vietaCodice: ['.mp4'], m: 'Il POI c’è, ma il biglietto no. Vanno controllati tutti e due.' },
          { t: 'Didascalia con un tag', get: {}, sessione: { biglietto: 1, poi: 1 }, sql: "UPDATE descrizione SET testo='<u>La</u> facciata' WHERE id_immagine=1 AND lingua='it';", grezzo: '<u>La</u>', m: 'Se una didascalia contiene un tag, il browser lo esegue. Prima di stamparla passala a htmlspecialchars.' }
        ],
        messaggi: {
          manca: 'nella pagina mancano dei contenuti di base del POI in cui si trova il visitatore.',
          valori: 'ogni didascalia deve stare accanto alla sua immagine.',
          ok: 'La pagina mostra solo i contenuti di base del POI in cui si trova il visitatore, e non si apre senza biglietto.'
        },
        aiuti: ['Prima di tutto session_start(), poi due controlli: biglietto e POI. Se ne manca uno, un messaggio ed exit.', 'Servono tre query: il POI, il suo video di base, le sue immagini di base. Per le didascalie collega descrizione due volte, una per lingua.', 'Per il video: un tag video con controls, dentro un source con il file .mp4 e un track con i sottotitoli, srclang="en" e default.'],
        premessa: 'Una pagina completa, in PHP, per il visitatore con tariffa base.',
        soluzioneCodice: `<?php
// poi.php: pagina multimediale di base del POI in cui si trova il visitatore
session_start();
if (!isset($_SESSION['biglietto'])) {
    http_response_code(401);
    exit('Inserisci la password del biglietto.');
}
// Il POI lo decide il server dalla rete del minitablet, non l'indirizzo
if (!isset($_SESSION['poi'])) {
    exit('Avvicinati a un punto di interesse per vedere la sua pagina.');
}
$poi = $_SESSION['poi'];
$pdo = new PDO('mysql:host=localhost;dbname=citta;charset=utf8mb4',
    'utente', 'password', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);

$query = $pdo->prepare('SELECT nome FROM poi WHERE id_poi = ?');
$query->execute([$poi]);
$nome = $query->fetchColumn();

$query = $pdo->prepare("SELECT file, sottotitoli FROM video
    WHERE id_poi = ? AND formato = 'base'");
$query->execute([$poi]);
$video = $query->fetch();

// La stessa tabella due volte: una riga per l'italiano, una per l'inglese
$query = $pdo->prepare("SELECT i.file, it.testo AS italiano,
        en.testo AS inglese
    FROM immagine i
    JOIN descrizione it ON it.id_immagine = i.id_immagine
                       AND it.lingua = 'it'
    JOIN descrizione en ON en.id_immagine = i.id_immagine
                       AND en.lingua = 'en'
    WHERE i.id_poi = ? AND i.formato = 'base'
    ORDER BY i.id_immagine
    LIMIT 3");
$query->execute([$poi]);
$immagini = $query->fetchAll();
?>
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title><?= htmlspecialchars($nome) ?></title>
</head>
<body>
<h1><?= htmlspecialchars($nome) ?></h1>
<?php if ($video): ?>
<video controls width="100%">
  <source src="media/<?= htmlspecialchars($video['file']) ?>"
          type="video/mp4">
  <track src="media/<?= htmlspecialchars($video['sottotitoli']) ?>"
         kind="subtitles" srclang="en" label="English" default>
</video>
<?php endif; ?>
<?php foreach ($immagini as $i): ?>
<figure>
  <img src="media/<?= htmlspecialchars($i['file']) ?>"
       alt="<?= htmlspecialchars($i['italiano']) ?>">
  <figcaption>
    <p><?= htmlspecialchars($i['italiano']) ?></p>
    <p lang="en"><?= htmlspecialchars($i['inglese']) ?></p>
  </figcaption>
</figure>
<?php endforeach; ?>
</body>
</html>`,
        commento: '<p>Qui la pagina gira su un database di prova e i file non ci sono: conta il codice che arriva al browser. Anche la cartella dei video va protetta: chi ne indovina il nome non deve poterli aprire senza biglietto.</p>' },

      { id: 'tariffe', tipo: 'tabella', nome: 'Tariffe', guidata: true, unita: 'Visitatore', dove: 'fasce', riepilogo: 'Che cosa vede ogni visitatore',
        consegna: 'Punto 4. Il visitatore è davanti a un POI: quale pagina vede, e in quale lingua? La tabella diventa la regola che il server applica.',
        colonne: [
          { k: 'pag', t: 'Pagina', chiede: 'quale pagina?', opzioni: ['Di base', 'Avanzata', 'Nessuna'] },
          { k: 'lin', t: 'Lingua', chiede: 'in quale lingua?', opzioni: ['Italiano e inglese', 'Una fra 7', 'Nessuna'] } ],
        voci: [
          { id: 'base', t: 'Tariffa base', dove: 'base',
            pag: { guida: 'Rileggi la prima tariffa.', ok: 'Di base', bene: 'Pagina di base per ogni POI.', no: { '': 'La tariffa base permette «una pagina multimediale di base per ciascun POI».' } },
            lin: { guida: 'In quale lingua sono video e didascalie della pagina di base?', ok: 'Italiano e inglese', bene: 'Non c’è scelta della lingua: il video è in italiano con sottotitoli in inglese, le didascalie in tutte e due.', no: { '': 'Le 7 lingue sono solo nella pagina avanzata: rileggi che cosa contiene quella di base.' } } },
          { id: 'scelto', t: 'Intermedia, POI già scelto', dove: 'tre',
            pag: { guida: 'Il POI è uno dei tre: che cosa ha comprato?', ok: 'Avanzata', bene: 'Il server trova la coppia biglietto e POI nella tabella SCELTA.', no: { '': 'Questo POI è uno dei tre scelti: rileggi che cosa dà la tariffa intermedia.' } },
            lin: { guida: 'Quante lingue ha la pagina avanzata?', ok: 'Una fra 7', bene: 'Video e descrizioni nella lingua scelta.', no: { '': 'La pagina avanzata è in una lingua a scelta: fra quante?' } } },
          { id: 'altro', t: 'Intermedia, altro POI', dove: 'tre',
            pag: { guida: 'Rileggi la seconda tariffa fino in fondo.', ok: 'Di base', bene: 'Per i POI non scelti resta la pagina di base.', no: { Nessuna: 'Il testo dice «pagine di base per gli altri»: qualcosa si vede.', '': 'Le pagine avanzate sono solo tre. E per gli altri POI?' } },
            lin: { guida: 'La pagina è cambiata: cambia anche la lingua?', ok: 'Italiano e inglese', bene: 'Anche se il visitatore ha scelto il tedesco, la pagina di base esiste solo così.', no: { '': 'La lingua dipende dalla pagina: quella di base quali ne ha?' } } },
          { id: 'piena', t: 'Tariffa piena', dove: 'piena',
            pag: { guida: 'Rileggi la terza tariffa.', ok: 'Avanzata', bene: 'Pagina avanzata per ogni POI: non serve nessuna scelta.', no: { '': 'La tariffa piena dà pagine avanzate per ogni POI.' } },
            lin: { guida: 'Quante lingue ha la pagina avanzata?', ok: 'Una fra 7', bene: 'Video e descrizioni nella lingua scelta.', no: { '': 'La pagina avanzata è in una lingua a scelta: fra quante?' } } },
          { id: 'ieri', t: 'Biglietto di ieri', dove: 'giornaliera',
            pag: { guida: 'Fino a quando vale la password?', ok: 'Nessuna', bene: 'La password vale un giorno: il server confronta la data del biglietto con quella di oggi.', no: { '': 'La validità è giornaliera: che cosa deve fare il server?' } },
            lin: { guida: 'Se non c’è la pagina, c’è una lingua?', ok: 'Nessuna', bene: 'Al suo posto compare un messaggio.', no: { '': 'Il biglietto è scaduto: non c’è nessun contenuto da mostrare.' } } }
        ],
        aiuti: ['Le regole sono tutte nelle tre righe sulle tariffe: rileggile una per una.', 'La lingua dipende dalla pagina, non dalla tariffa.', 'Un biglietto valido ieri oggi che cosa vale?'],
        regge: 'Le regole delle tariffe sono complete.', poi: 'All’esame questa tabella vale più di mezza pagina di testo.' },

      { id: 'opzioni', tipo: 'percorsi', nome: 'POI e lingua', guidata: true, unita: 'Scelta', dove: 'trepoi', usa: ['scelta', 'lingua'], riepilogo: 'Come si scelgono POI e lingua',
        consegna: 'Punto 4. Descrivi le due scelte del visitatore, seguendo le tue ipotesi. Tocca i passaggi in ordine: alcuni sono da evitare.',
        voci: [
          { id: 'tre', t: 'I tre POI', dove: 'trepoi', domanda: 'Tariffa intermedia. Il visitatore è davanti al museo e vorrebbe la pagina avanzata.', guida: 'Nelle ipotesi la scelta si fa durante la visita. Chi controlla che non siano più di tre?',
            bene: 'Il visitatore decide sul posto e il server tiene il conto.',
            passi: [
              { t: 'Il server mostra la pagina di base e quante scelte restano', cerca: 'Che cosa vede il visitatore prima di decidere?' },
              { t: 'Il visitatore tocca «Usa qui una delle tre scelte»', prima: 'Prima deve sapere quante scelte gli restano.', cerca: 'Come dice il visitatore che vuole la pagina avanzata?' },
              { t: 'La pagina chiede conferma, perché la scelta non si cambia', prima: 'La conferma segue il tocco del visitatore e viene prima del salvataggio.', senza: 'Senza conferma basta un tocco sbagliato per perdere una scelta. Regge se permetti di annullarla: scrivi come.' },
              { t: 'Il server controlla che le scelte già fatte siano meno di tre', prima: 'Il controllo si fa quando arriva la richiesta, e prima di salvare.', cerca: 'E se ne avesse già scelti tre?' },
              { t: 'Il server salva il POI tra quelli scelti e apre la pagina avanzata', prima: 'Si salva solo dopo il controllo.', cerca: 'Tornando al museo nel pomeriggio, deve usare un’altra scelta?' },
              { t: 'Il minitablet tiene il conto delle scelte', no: 'Un conto tenuto sul dispositivo si può cambiare, e si perde se il minitablet si rompe. Lo tiene il server.' },
              { t: 'La scelta parte da sola quando si apre la pagina di base', no: 'Il visitatore userebbe le tre scelte nei primi tre POI, senza volerlo.' } ],
            varianti: [{ se: { scelta: 'acquisto' }, domanda: 'Tariffa intermedia. Il visitatore è all’InfoPoint e sta comprando il biglietto.', guida: 'Nelle ipotesi la scelta si fa all’acquisto. Che cosa serve al visitatore per decidere, e quando si controlla?', bene: 'I tre POI sono salvati con il biglietto e durante la visita il server deve solo cercarli.',
              passi: [
                { t: 'L’operatore mostra la mappa con i POI e un’anteprima', cerca: 'Il visitatore non conosce la città: come decide?' },
                { t: 'Il visitatore indica tre POI', prima: 'Prima deve vedere che cosa può scegliere.', cerca: 'Chi fa la scelta?' },
                { t: 'Il programma controlla che siano tre e tutti diversi', prima: 'Si può controllare solo dopo che li ha indicati.', cerca: 'E se indica due volte lo stesso museo?' },
                { t: 'I tre POI si salvano con il biglietto, prima di stamparlo', prima: 'Si salva solo dopo il controllo.', cerca: 'Come farà il server a ricordarli durante la visita?' },
                { t: 'Davanti a un POI il server cerca se è uno dei tre', prima: 'Succede durante la visita, quando le scelte sono già salvate.', cerca: 'Durante la visita, chi decide quale pagina aprire?' },
                { t: 'L’operatore scrive i tre POI a penna sul biglietto', no: 'Il server non può leggerli: chi controlla che siano solo tre?' },
                { t: 'Il visitatore cambia i tre POI quando vuole', no: 'Cambiandoli a ogni tappa vedrebbe tutte le pagine avanzate, al prezzo della tariffa intermedia.' } ] }] },
          { id: 'lingua', t: 'La lingua', dove: 'sceltalingua', domanda: 'Una turista tedesca ha la tariffa piena e inizia la visita.', guida: 'Nelle ipotesi la lingua si sceglie una volta sola. In quale momento? E dove la scrivi?',
            bene: 'Una scelta sola, valida per tutte le pagine avanzate della giornata.',
            passi: [
              { t: 'Dopo la password il server controlla la tariffa', cerca: 'La lingua serve a tutti i visitatori?' },
              { t: 'La pagina mostra le 7 lingue, ognuna scritta nella propria', prima: 'Le lingue si mostrano solo a chi può avere pagine avanzate: prima si controlla la tariffa.', cerca: 'Come fa la turista a indicare la sua lingua, se non sa l’italiano?' },
              { t: 'La turista tocca «Deutsch»', prima: 'Prima deve vedere l’elenco.', cerca: 'Chi fa la scelta?' },
              { t: 'Il server salva la lingua con il biglietto', prima: 'Si salva dopo la scelta, e prima di aprire le pagine.', cerca: 'Come fa il server a ricordarla al POI seguente?' },
              { t: 'In ogni pagina avanzata il server cerca video e descrizioni in tedesco', prima: 'Le pagine arrivano per ultime: prima serve la lingua.', cerca: 'Che cosa cambia nelle pagine avanzate?' },
              { t: 'Se un testo in tedesco manca, il server mostra quello in inglese', prima: 'È la riserva: prima il server cerca nella lingua scelta.', senza: 'Se un contenuto non è ancora tradotto la pagina resta vuota. Regge se garantisci che ci siano sempre tutte e 7 le lingue.' },
              { t: 'Anche la pagina di base passa al tedesco', no: 'La pagina di base esiste solo in italiano con sottotitoli e didascalie in inglese.' },
              { t: 'Un programma traduce i testi mentre la turista legge', no: 'I contenuti sono già pronti in 7 lingue. Una traduzione fatta al momento può sbagliare proprio i nomi e i termini d’arte.' } ],
            varianti: [{ se: { lingua: 'pagina' }, domanda: 'Una turista tedesca ha la tariffa piena ed è davanti al museo.', guida: 'Nelle ipotesi la lingua si sceglie in ogni pagina avanzata. Che cosa deve arrivare al server?', bene: 'La scelta è nella pagina e il server la controlla ogni volta.',
              passi: [
                { t: 'Il server apre la pagina avanzata con l’elenco delle 7 lingue', cerca: 'Come fa la turista a indicare la sua lingua?' },
                { t: 'La turista tocca «Deutsch»', prima: 'Prima deve vedere l’elenco.', cerca: 'Chi fa la scelta?' },
                { t: 'Il browser manda al server il codice della lingua', prima: 'Il codice parte quando la turista ha scelto.', cerca: 'Come arriva la scelta al server?' },
                { t: 'Il server controlla che sia una delle 7 lingue', prima: 'Si controlla ciò che è arrivato dal browser, prima di usarlo nella query.', cerca: 'Il codice arriva dal browser: ci si può fidare?' },
                { t: 'Il server cerca video e descrizioni in tedesco', prima: 'La query si fa solo dopo il controllo.', cerca: 'Da dove arrivano i contenuti nella lingua giusta?' },
                { t: 'La pagina ricorda l’ultima lingua usata, per la volta dopo', prima: 'Si ricorda una scelta già fatta.', senza: 'Senza un ricordo la turista ripete la scelta in ogni POI. Regge: è ciò che dice la tua ipotesi.' },
                { t: 'Anche la pagina di base passa al tedesco', no: 'La pagina di base esiste solo in italiano con sottotitoli e didascalie in inglese.' },
                { t: 'Un programma traduce i testi mentre la turista legge', no: 'I contenuti sono già pronti in 7 lingue. Una traduzione fatta al momento può sbagliare proprio i nomi e i termini d’arte.' } ] }] }
        ],
        aiuti: ['Rileggi le tue ipotesi: qui descrivi come funzionano davvero.', 'In ogni scelta ci sono tre momenti: il visitatore sceglie, il server controlla, il server salva o usa.', 'Chiediti che cosa succede se il visitatore torna nello stesso POI, o se cambia idea.'],
        regge: 'Le due scelte sono descritte bene.', poi: 'Il punto 4 chiede un’analisi «di massima»: bastano questi passaggi, senza codice.' }
    ]},

    { nome: 'Consigli', attivita: [
      { id: 'quesiti', tipo: 'quesiti', nome: 'Scegli i quesiti', quanti: 2, guidata: true, unita: 'Quesito',
        guida: 'Leggilo tutto e conta quante cose chiede. Poi di’ con sincerità come ti senti.',
        sento: ['Lo so fare', 'Ho dubbi', 'Non saprei iniziare'],
        consegna: 'Nella seconda parte se ne svolgono due su quattro. Leggili tutti, poi scegli.',
        voci: [
          { n: 'I', testo: 'In relazione al tema proposto nella prima parte, si vuole offrire ai visitatori la possibilità di inserire via web un commento ed un voto di gradimento su ogni POI visitato. Effettuata a tale scopo una opportuna integrazione della base di dati, si realizzi, codificandola in un linguaggio a scelta, una pagina web che consente la visualizzazione della media dei voti ricevuti da ciascun POI.',
            t: 'Commenti, voti e pagina con la media', c: 'Riusa il tuo schema: basta una tabella tra biglietto e POI. Chiede l’integrazione e una pagina sola, quella con la media: l’inserimento del voto non va scritto. Attento ai POI senza voti.' },
          { n: 'II', testo: 'In relazione al tema proposto nella prima parte, si discuta la possibilità di allargare la fruizione dei contenuti multimediali anche ai dispositivi personali degli utenti. In particolare, si analizzino le seguenti due ipotesi alternative: uso limitato ai soli dispositivi (minitablet) forniti all’atto dell’acquisto del biglietto, come sopra descritto: si individuino possibili soluzioni per impedire l’accesso alle pagine multimediali attraverso dispositivi non forniti dagli InfoPoint; uso consentito ai dispositivi personali degli utenti (es. smartphone): si descriva una possibile integrazione del servizio volta a consentire la fruizione dei contenuti direttamente ad un singolo dispositivo di proprietà del visitatore, pur mantenendo i vincoli di fruibilità in base alla tariffa associata al biglietto.',
            t: 'Minitablet o dispositivi personali', c: 'Riprende il punto 1 e i vincoli. Le ipotesi da analizzare sono due e servono tutte e due. Nella seconda la parola chiave è «singolo»: come impedisci di usare un biglietto su dieci telefoni?' },
          { n: 'III', testo: 'Nella realizzazione e gestione di una base di dati accessibile da categorie di utenti con differenti ruoli, sono di rilevante importanza gli aspetti relativi alla sicurezza dei dati. Ad esempio, si supponga che nella realtà scolastica il personale della “Segreteria Alunni” non debba accedere ai dati del personale docente, il personale della “Segreteria Docenti” non debba accedere all’elenco dei fornitori della scuola, ecc. Il candidato approfondisca la tematica proposta discutendo gli strumenti offerti dai sistemi DBMS per creare utenze che abbiano un accesso libero alla totalità dei dati o limitato a parte di essi, in termini di operazioni consentite, in base al ruolo ricoperto nell’organizzazione. Produca quindi esempi significativi, nel contesto proposto della segreteria scolastica, nel linguaggio fornito dal DBMS di sua conoscenza.',
            t: 'Utenti e permessi nel database', c: 'Conviene se conosci GRANT e REVOKE: la risposta è breve e precisa. Servono la spiegazione e gli esempi: crea due utenti con permessi diversi e una vista che mostra solo alcune colonne.' },
          { n: 'IV', testo: 'Per le aziende che dispongono di sedi dislocate in varie località sorge spesso la necessità di consentire al personale l’accesso ai sistemi da postazioni remote. Il candidato discuta le tipologie e i protocolli di accesso remoto ai sistemi, indicando in particolare le possibilità offerte dalle connessioni VPN. Sviluppi poi esempi nel caso di una azienda che ha due sedi operative e agenti commerciali che, muovendosi sul territorio, hanno necessità di collegarsi al sistema informativo aziendale.',
            t: 'Accesso remoto e VPN', c: 'Hai già usato una VPN nella tua rete. L’esempio chiede due casi diversi: le due sedi, sempre collegate, e gli agenti, che si collegano quando serve. Un disegno con tutti e due vale molto.' }
        ],
        aiuti: ['I primi due quesiti riusano il tuo lavoro: decidi quale parte ti è venuta meglio, il database o la rete.', 'Conta quante cose chiede ogni quesito: schema, codice, spiegazione, esempi.', 'Un quesito di teoria e uno pratico bilanciano il rischio.'] },
      { id: 'tempo', tipo: 'tempo', nome: 'Il tempo',
        piano: [
          ['parti dalla fine', 'Quanto tieni per rileggere? Fissalo subito: è la prima cosa che si sacrifica.'],
          ['i punti sono quattro', 'Il punto 1 ha tre parti e può portarti via metà mattina. Quanti minuti gli dai al massimo?', 'architettura'],
          ['distribuisci il resto', 'In quale parte sei più lento? Arriva a 6 ore, poi premi Verifica.'] ],
        consegna: 'Hai 6 ore. Distribuisci i minuti e verifica se il piano regge.',
        voci: [
          { t: 'Lettura e scelta dei quesiti', v: 25, min: 15, m: 'Il testo è lungo e pieno di vincoli: con meno di 15 minuti rischi di dimenticarne uno.' },
          { t: 'Punto 1: rete e protocolli', v: 75, min: 45, m: 'Il punto 1 chiede tre cose e un disegno: in meno di 45 minuti ne resta fuori una.' },
          { t: 'Punto 2: schema E-R e logico', v: 75, min: 45, m: 'Otto entità e due schemi: con meno di 45 minuti rischi di dimenticare le lingue o la restituzione.' },
          { t: 'Punto 3: pagine web e codice', v: 55, min: 35, m: 'Il punto 3 chiede sia il progetto sia il codice: lasciagli almeno 35 minuti.' },
          { t: 'Punto 4: tariffe e scelte', v: 25, min: 15, m: 'Il punto 4 è un’analisi breve, ma chiede tre cose: tariffe, POI e lingua. Servono almeno 15 minuti.' },
          { t: 'Due quesiti', v: 80, min: 50, m: 'I quesiti da svolgere sono due: calcola almeno 25 minuti ciascuno.' },
          { t: 'Rilettura', v: 25, min: 15, m: 'Lascia almeno 15 minuti per rileggere: è il momento in cui si trovano i vincoli dimenticati.' }
        ],
        aiuti: ['Sono due materie in una prova sola: nessuno dei quattro punti può restare vuoto.', 'La traccia non chiede né CREATE TABLE né query: non scriverli ti fa guadagnare tempo.', 'I minuti proposti nella soluzione sono un esempio, non una regola.'] },
      { id: 'valuta', tipo: 'valuta', nome: 'Rileggi il lavoro', guidata: true, unita: 'Indicatore',
        guida: 'Pensa a questa prova, non a come vai di solito. Che cosa risponderesti alla commissione?',
        consegna: 'Quattro indicatori come quelli usati oggi, adattati a una prova con due materie: dove pensi di essere?',
        livelli: ['Da rivedere', 'Quasi', 'Sicuro'],
        voci: [
          { t: 'Conoscenze', dove: 'comunicazione',
            prova: 'Spiega a voce, in un minuto, che cosa fanno WPA3, DHCP, DNS e HTTPS quando si apre una pagina.',
            p: 4, d: 'So spiegare ogni apparato e ogni protocollo che ho messo nel progetto.', c: 'Riapri «Protocolli» e copri la colonna di destra: prova a rispondere senza guardare.' },
          { t: 'Analisi del caso e scelte', dove: 'vicino',
            prova: 'Spiega a un compagno come fa il server a sapere che il visitatore è davvero nel museo.',
            p: 6, d: 'Ogni ipotesi è scritta e motivata, e rete, database e pagine la rispettano.', c: 'Torna a «Solo vicino al POI» e riscrivi i passaggi con parole tue.' },
          { t: 'Completezza e correttezza', dove: 'architettura',
            prova: 'Scorri i cinque vincoli del testo: sai dire dove hai risposto a ognuno?',
            p: 6, d: 'Ho risposto ai punti 1a, 1b, 1c, 2, 3 e 4, e ogni vincolo è rispettato.', c: 'Rileggi i cinque vincoli nella traccia e spunta quelli che trovi nel tuo lavoro.' },
          { t: 'Capacità di argomentare', dove: 'luoghi',
            prova: 'Di’ a voce perché hai messo i server proprio lì. Ti fermi da qualche parte?',
            p: 4, d: 'Chi legge capisce le mie scelte senza chiedermi nulla.', c: 'Accanto a ogni apparato aggiungi una frase che comincia con «serve perché».' }
        ],
        aiuti: ['I punti in gioco sono 20 in tutto. Dieci riguardano argomentazione e scelte motivate.', 'Rileggi come se fossi la commissione: che cosa chiederesti all’orale?', 'Copia il riepilogo e confrontalo con quello di un compagno.'] }
    ]}
  ],

  schemaSql: `
CREATE TABLE tariffa (id_tariffa INTEGER PRIMARY KEY, nome VARCHAR(20) NOT NULL UNIQUE, prezzo DECIMAL(5,2) NOT NULL);
CREATE TABLE biglietto (id_biglietto INTEGER PRIMARY KEY, password VARCHAR(20) NOT NULL UNIQUE, data DATE NOT NULL, lingua CHAR(2), id_tariffa INT NOT NULL REFERENCES tariffa(id_tariffa));
CREATE TABLE poi (id_poi INTEGER PRIMARY KEY, nome VARCHAR(80) NOT NULL, tipo VARCHAR(15) NOT NULL, rete VARCHAR(20) NOT NULL UNIQUE);
CREATE TABLE video (id_video INTEGER PRIMARY KEY, id_poi INT NOT NULL REFERENCES poi(id_poi), formato VARCHAR(10) NOT NULL CHECK (formato IN ('base','avanzato')), lingua CHAR(2) NOT NULL, file VARCHAR(100) NOT NULL, sottotitoli VARCHAR(100));
CREATE TABLE immagine (id_immagine INTEGER PRIMARY KEY, id_poi INT NOT NULL REFERENCES poi(id_poi), formato VARCHAR(10) NOT NULL CHECK (formato IN ('base','avanzato')), file VARCHAR(100) NOT NULL);
CREATE TABLE descrizione (id_immagine INT NOT NULL REFERENCES immagine(id_immagine), lingua CHAR(2) NOT NULL, testo VARCHAR(1000) NOT NULL, PRIMARY KEY (id_immagine, lingua));
INSERT INTO tariffa VALUES (1,'base',5),(2,'intermedia',8),(3,'piena',12);
INSERT INTO biglietto VALUES (1,'sole-4821','2019-06-20',NULL,1),(2,'mare-1177','2019-06-20','de',2),(3,'luna-9034','2019-06-20','en',3);
INSERT INTO poi VALUES (1,'Duomo di San Vito','monumentale','10.20.1.0/24'),(2,'Museo civico','artistico','10.20.2.0/24');`,
  datiQuery: `
INSERT INTO video VALUES
(1,1,'base','it','duomo-breve.mp4','duomo-breve-en.vtt'),
(2,1,'avanzato','it','duomo-lungo-it.mp4',NULL),
(3,1,'avanzato','de','duomo-lungo-de.mp4',NULL),
(4,2,'base','it','museo-breve.mp4','museo-breve-en.vtt'),
(5,2,'avanzato','it','museo-lungo-it.mp4',NULL);
INSERT INTO immagine VALUES
(1,1,'base','duomo-facciata.jpg'),(2,1,'base','duomo-portale.jpg'),(3,1,'avanzato','duomo-coro.jpg'),
(4,2,'base','museo-mappe.jpg'),(5,2,'avanzato','museo-sala2.jpg');
INSERT INTO descrizione VALUES
(1,'it','La facciata'),(1,'en','The front'),(2,'it','Il portale'),(2,'en','The main door'),
(3,'it','Il coro in legno'),(3,'en','The wooden choir'),(3,'de','Das Chorgestühl'),
(4,'it','La sala delle mappe'),(4,'en','The map room'),
(5,'it','La seconda sala'),(5,'en','The second room');`,
  /* Secondo controllo con dati diversi: smaschera le risposte scritte a mano. */
  varianteSql: `
INSERT INTO immagine VALUES (6,2,'base','museo-statua.jpg');
INSERT INTO descrizione VALUES (6,'it','La statua di bronzo'),(6,'en','The bronze statue');`
};
