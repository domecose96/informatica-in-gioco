/* Contenuti della prova. Qui non c'è codice del percorso: solo testo, risposte e controlli.
   Marcatori nel testo: {e:id|parole} entità, {a:…} attributo, {v:…} vincolo, {r:…} richiesta. */
(window.TRACCE = window.TRACCE || {})['informatica-2025'] = {
  id: 'informatica-2025',
  titolo: 'Informatica 2025',
  sottotitolo: 'Etichettare le notizie contro le fake news',
  codice: 'A038',
  minuti: 360,
  oggi: '2025-06-19', // il giorno fermato nel database di prova: serve per «ultimo anno» e «ultimo mese»
  fonte: 'Ministero dell’istruzione e del merito, esame di Stato 2025, sessione ordinaria, codice A038.',

  testo: [
    { t: 'Un dataset (letteralmente “insieme di dati” in italiano) è una collezione strutturata di una grande quantità di dati, che, ai fini di questa prova, consideriamo organizzata in forma relazionale, all’interno della quale sono descritti elementi di interesse del mondo reale (es. eventi, notizie, oggetti, ecc.) con una serie di caratteristiche.' },
    { t: 'Un dataset può contenere numeri, parole, immagini, suoni, o qualsiasi altro tipo di informazione. I dataset sono fondamentali nell’addestramento di alcune applicazioni di intelligenza artificiale.' },
    { t: 'Fare il labeling (o etichettatura) di un dataset significa aggiungere delle etichette ad ogni elemento per indicare cosa esso rappresenta, o meglio a quale categoria o classe appartiene. Ad esempio, immaginando di avere un dataset di immagini di fiori, il labeling assegnerebbe ad ogni immagine un’etichetta, cioè una stringa contenente il nome del tipo di fiore che quella immagine mostra.' },
    { t: 'L’operazione di labeling è normalmente svolta da chi sa classificare gli elementi presenti nel dataset, in questo esempio un botanico. Tale operazione è necessaria quando si vogliono utilizzare tecniche di intelligenza artificiale e machine learning basate su algoritmi di apprendimento supervisionato.' },
    { t: 'In tal caso viene predisposto un dataset con un numero elevato di elementi già etichettati, detto training dataset, che costituisce un insieme di esempi per addestrare l’algoritmo (o più correttamente per addestrare il modello di intelligenza artificiale). Quando l’algoritmo avrà “imparato” dagli esempi forniti, sarà in grado di classificare autonomamente anche nuovi elementi. Ad esempio, fornendo in input una nuova immagine di un fiore, l’algoritmo addestrato sarà in grado di restituire in output l’etichetta che con grande probabilità lo classifica, ad esempio “margherita”.' },
    { t: 'Al fine di contrastare il fenomeno delle fake news, ad una società informatica è stato commissionato lo sviluppo di una piattaforma web per effettuare il labeling di un training dataset di grandi dimensioni, per poi addestrare un modello di intelligenza artificiale a classificare le news presenti sul web.' },
    { t: 'Ogni {e:news|news} è caratterizzata dalla {e:fonte|fonte} da cui proviene, di cui viene indicata la {a:tipologia|tipologia} (blog, social media, giornale online, piattaforma di streaming, ecc.) e il {a:fonte-nome|nome} (New York Times, Gazzetta del mezzogiorno, Focus, Facebook, Instagram, TikTok, Spotify, YouTube, ecc.) o comunque il {a:dominio|dominio del sito} di provenienza. Ogni {e:news|news} è inoltre caratterizzata da un {a:url|URL} che la localizza sul web, una {a:data-pub|data di pubblicazione}, un eventuale {a:titolo|titolo}, l’{a:autore|autore se disponibile}, il {a:contenuto-testo|contenuto testuale} (derivante da articolo di giornale, post su un social, transcript di un video o podcast, ecc.); ad essa possono essere eventualmente associati {v:piu-contenuti|più} {e:contenuto|contenuti multimediali} (audio, video e immagini) ed anche {v:piu-commenti|più} {e:commento|commenti} che possono accompagnare la notizia.' },
    { t: 'L’obiettivo è classificare ogni {e:news|news} per assegnare alla stessa {v:due-etichette|due etichette}, denominate: Topic e Result. L’etichetta {e:topic|Topic} serve ad indicare a quale argomento la news si riferisce, e potrà assumere un valore {v:elenco-topic|tra quelli contenuti in un elenco} del tipo: Economia, Politica, Medicina e Salute, Cultura, Cronaca, Scienza e Tecnologia, Sport, ecc.' },
    { t: 'L’etichetta {a:result|Result} sarà quella che classificherà effettivamente la notizia, assegnando uno tra i seguenti possibili valori: {v:valori-result|“Fake” o “Vera” o “Dubbia”}. {v:solo-fake|Nel caso in cui la notizia sia etichettata come fake}, sarà inoltre necessario stabilire {v:una-motivazione|una tra le seguenti} possibili {e:motivazione|motivazioni¹}: “contenuto fabbricato”, “contenuto manipolato”, “contenuto diffuso da impostori”, “falso contesto”, “contenuto ingannevole”, “falsa connessione”, “satira o parodia”, ed inserire poi una {a:nota|nota a sostegno} della motivazione.' },
    { t: 'L’operazione di labeling sarà affidata ad un gruppo di {e:esperto|esperti} {a:ruolo|junior} e ad un gruppo di {e:esperto|esperti} {a:ruolo|senior} che agiranno in {v:due-fasi|due fasi successive}: nella prima fase il gruppo di esperti junior effettuerà una {v:provvisoria|etichettatura provvisoria} delle news; successivamente, il gruppo di esperti senior effettuerà la {v:validazione|validazione finale} della classificazione svolta nella prima fase, {v:correzione|lasciando invariate o correggendo le etichettature} con le relative motivazioni compilate dagli esperti junior. Durante le operazioni di etichettatura si avranno quindi {v:stati|news non ancora etichettate, news che hanno ricevuto una etichettatura provvisoria, e news con etichettatura validata}.' },
    { t: 'Alla fine dell’etichettatura del dataset, la piattaforma dovrà anche consentire {r:analisi|alcune analisi sui dati etichettati}.' },
    { t: 'Il candidato, effettuate le opportune {r:ipotesi|ipotesi aggiuntive}, sviluppi:' },
    { n: '1.', t: 'un’analisi della realtà di riferimento, giungendo alla definizione dello {r:er|schema concettuale} della base di dati relazionale che, a suo {r:motivato|motivato giudizio}, sia idoneo a gestire la piattaforma web;' },
    { n: '2.', t: 'il relativo {r:logico|schema logico} della base di dati relazionale;' },
    { n: '3.', t: 'la {r:ddl|definizione in linguaggio SQL di un sottoinsieme delle relazioni} della base di dati in cui siano presenti alcune delle relazioni che contengono vincoli di integrità referenziale e/o vincoli di dominio, laddove presenti;' },
    { n: '4.', t: 'le seguenti interrogazioni espresse in linguaggio SQL che permettono di ottenere:' },
    { n: 'a.', t: 'il numero di news classificate come false (fake) {r:qa|per ciascun valore dell’etichetta Topic pubblicate nell’ultimo anno};' },
    { n: 'b.', t: 'Il {r:qb|numero di news analizzate da un certo esperto senior} di cui siano stati forniti il nome ed il cognome;' },
    { n: 'c.', t: 'dato un argomento (Topic) e un periodo di pubblicazione, il {r:qc|numero delle news classificate come fake per ogni singola motivazione} (“contenuto fabbricato”, “contenuto manipolato”, ..., “satira o parodia”);' },
    { n: 'd.', t: 'Il nominativo dell’{r:qd|operatore senior che ha effettuato il maggior numero di validazioni nell’ultimo mese} delle news di tipo “fake”;' },
    { n: '5.', t: 'il {r:progetto-web|progetto di massima della struttura dell’applicazione web} per la gestione della realtà sopra presentata, indicando quali {r:risorse|risorse tecnologiche sia di tipo hardware che di tipo software} si ritengono idonee alla realizzazione;' },
    { n: '6.', t: 'una parte dell’applicazione, utilizzando appropriati linguaggi a scelta sia lato client che lato server, che sviluppi {r:codice-web|una delle seguenti funzionalità}:' },
    { n: 'a.', t: 'presentazione all’esperto junior di tutti i dati di una specifica news non ancora etichettata, per consentirne l’etichettatura provvisoria;' },
    { n: 'b.', t: 'presentazione, eventualmente in forma grafica, del numero delle news etichettate come fake per ciascun argomento (topic);' },
    { n: 'c.', t: 'modulo che consenta di {r:modulo|scegliere un argomento ed un periodo di pubblicazione} e visualizzi il numero delle news classificate come fake per ogni singola motivazione.' },
    { n: '¹', t: 'All’interno di ciò che definiamo disinformazione, la guida di First Draft identifica sette modalità differenti, secondo una categorizzazione creata da Claire Wardle nel 2017 con l’obiettivo di sostituire il termine generico di ‘fake news’' }
  ],

  /* La domanda guida lo studente verso ciò che ha saltato, senza nominarlo quando possibile. */
  bersagli: {
    news: 'Qual è l’oggetto al centro di tutto, quello che viene classificato?',
    fonte: 'Da dove arriva ogni notizia? Ha informazioni sue?',
    tipologia: 'Come si distingue un blog da un giornale online?',
    'fonte-nome': 'Quali informazioni descrivono la provenienza di una notizia?',
    dominio: 'E se della provenienza non si conosce il nome, che cosa si indica?',
    url: 'Quali informazioni descrivono ogni notizia? Contale nel testo.',
    'data-pub': 'Due interrogazioni parlano di un periodo: quale informazione serve?',
    titolo: 'Quali informazioni descrivono ogni notizia? Contale nel testo.',
    autore: 'C’è un’informazione sulla notizia che a volte manca?',
    'contenuto-testo': 'Quali informazioni descrivono ogni notizia? Contale nel testo.',
    'piu-contenuti': 'Quante foto o video può avere una sola notizia?',
    contenuto: 'Che cosa può esserci in una notizia, oltre al testo?',
    'piu-commenti': 'Quante reazioni dei lettori può avere una sola notizia?',
    commento: 'Che cosa scrivono i lettori sotto una notizia?',
    'due-etichette': 'Quante informazioni si assegnano a ogni notizia per classificarla?',
    topic: 'Come si indica di che cosa parla una notizia?',
    'elenco-topic': 'Chi classifica può inventare un argomento nuovo?',
    result: 'Quale informazione dice se la notizia è affidabile?',
    'valori-result': 'Quali sono, uno per uno, i giudizi possibili su una notizia?',
    'solo-fake': 'La motivazione serve sempre o solo in un caso?',
    'una-motivazione': 'Quante motivazioni si possono scegliere per una notizia?',
    motivazione: 'Quando una notizia è falsa, che cosa bisogna spiegare?',
    nota: 'Oltre alla motivazione, che cosa si scrive per sostenerla?',
    esperto: 'Chi fa il lavoro di classificazione?',
    ruolo: 'Le persone che classificano sono tutte uguali?',
    'due-fasi': 'Il lavoro si fa in una volta sola?',
    provvisoria: 'Che valore ha l’etichetta dopo la prima fase?',
    validazione: 'Che cosa succede dopo l’etichettatura provvisoria?',
    correzione: 'Chi controlla può cambiare il lavoro già fatto?',
    stati: 'In quali situazioni può trovarsi una notizia mentre si lavora?',
    analisi: 'A lavoro finito, che cos’altro deve fare la piattaforma?',
    ipotesi: 'Che cosa puoi aggiungere tu quando il testo non basta?',
    er: 'Qual è il primo prodotto da consegnare?',
    motivato: 'Basta disegnare lo schema o devi anche spiegare le scelte?',
    logico: 'Che cosa viene subito dopo il disegno?',
    ddl: 'Devi scrivere tutte le tabelle in SQL o solo alcune?',
    qa: 'La prima interrogazione riguarda tutte le notizie o solo alcune? Divise come?',
    qb: 'Nella seconda interrogazione, di chi si conta il lavoro?',
    qc: 'La terza interrogazione conta le notizie divise in base a che cosa?',
    qd: 'Quale interrogazione cerca una persona e non un numero?',
    'progetto-web': 'Quale punto chiede di descrivere e non di programmare?',
    risorse: 'Nel punto 5 c’è una richiesta in più, oltre alla struttura: quale?',
    'codice-web': 'Al punto 6 devi sviluppare tutto o puoi scegliere?',
    modulo: 'Quale funzionalità del punto 6 riusa la terza interrogazione?'
  },

  fasi: [
    { nome: 'Leggi', attivita: [
      { id: 'leggi', tipo: 'evidenzia', nome: 'Evidenzia',
        consegna: 'Ricava dal testo il materiale per lo schema: ogni parola che evidenzi finisce negli appunti. I primi cinque paragrafi spiegano soltanto il contesto.' }
    ]},

    { nome: 'Ragiona', attivita: [
      { id: 'ruoli', tipo: 'abbina', nome: 'Che cos’è?', guidata: true, unita: 'Parola', poi: 'Ora cerca che cosa la traccia non dice.',
        consegna: 'Una parola alla volta: rileggi il punto della traccia e decidi che ruolo avrà nella base di dati.',
        opzioni: ['Entità', 'Attributo', 'Associazione', 'Si calcola'],
        voci: [
          { t: 'Fonte', dove: 'fonte', guida: 'Quante informazioni dà il testo su una fonte? E quante news possono arrivare dalla stessa?',
            bene: 'Ha una tipologia, un nome e un dominio, e vale per molte news: si scrive una volta sola.',
            ok: 'Entità', no: 'Ha più informazioni sue. Se la scrivi dentro ogni news, quante volte ripeti lo stesso dominio?' },
          { t: 'Tipologia della fonte', dove: 'tipologia', guida: 'È una cosa a sé o descrive qualcos’altro?',
            bene: 'Descrive la fonte: dice se è un blog, un social o un giornale.',
            ok: 'Attributo', accetta: { 'Entità': 'Va bene, se vuoi un elenco controllato di tipologie: il testo finisce con «ecc.». Scrivilo tra le ipotesi.' }, no: 'Chiediti di quale oggetto è una caratteristica.' },
          { t: 'Autore della news', dove: 'autore', guida: 'Il testo dà altre informazioni sull’autore? E c’è sempre?',
            bene: 'È un solo valore che descrive la news, e può mancare.',
            ok: 'Attributo', accetta: { 'Entità': 'Si può fare, ma dell’autore il testo non dice nulla, neanche se c’è. Motiva la scelta.' }, no: 'Che cosa sai dell’autore, oltre al nome?' },
          { t: 'Contenuto multimediale', dove: 'contenuto', guida: 'Quanti ne può avere una sola news? Quella parola conta.',
            bene: 'Una news ne può avere più di uno: si tengono a parte e si collegano alla news.',
            ok: 'Entità', no: 'Una news può averne tanti, senza un limite: quanti attributi ti servirebbero?' },
          { t: 'Topic', dove: 'elenco-topic', guida: 'Il valore si sceglie o si inventa?',
            bene: 'I topic stanno in un elenco che esiste prima delle news: ogni etichetta sceglie da lì.',
            ok: 'Entità', accetta: { 'Attributo': 'Si può fare, ma l’elenco può crescere. E con un semplice testo chi impedisce di scrivere «Sport» e «sports»? Motiva la scelta.' }, no: 'L’elenco dei valori esiste prima delle news.' },
          { t: 'Etichetta assegnata a una news', dove: 'due-etichette', guida: 'Conta che cosa contiene: topic, giudizio e poi? E tutte le news ce l’hanno già?',
            bene: 'Ha dati propri: result, nota, date, chi l’ha compilata. E una news può non averla ancora.',
            ok: 'Entità', accetta: { 'Associazione': 'Va bene se la vedi come il legame tra un esperto e una news, con i suoi attributi. Qui la teniamo come entità, perché si collega anche a topic e motivazione.', 'Attributo': 'Si possono mettere topic e result dentro la news. Resteranno però vuoti finché nessuno la etichetta. Motiva la scelta.' }, no: 'Qualcuno la decide e la scrive: non si ricava da altri dati.' },
          { t: 'Junior o senior', dove: 'ruolo', guida: 'Che cosa hanno in comune le due figure? E che cosa cambia?',
            bene: 'Sono tutti esperti, con gli stessi dati: cambia solo il ruolo.',
            ok: 'Attributo', accetta: { 'Entità': 'Due entità separate vanno bene se spieghi perché. Avrebbero però gli stessi attributi.' }, no: 'Junior e senior sono tutti e due esperti: che cosa li distingue?' },
          { t: 'Stato della news', dove: 'stati', guida: 'Se sai chi ha etichettato e chi ha validato, ti serve scrivere anche lo stato?',
            bene: 'Si ricava: nessuna etichetta, etichetta senza validazione, etichetta validata.',
            ok: 'Si calcola', accetta: { 'Attributo': 'Si può memorizzare, per cercare più in fretta. Va però aggiornato ogni volta: se te ne dimentichi, i dati si contraddicono.' }, no: 'Pensa a che cosa cambia nei dati quando un senior valida una news.' },
          { t: 'Numero di news fake per topic', dove: 'qa', guida: 'Un senior corregge una news da Vera a Fake. Che cosa succede a questo numero?',
            bene: 'Si ottiene contando con una query. Salvarlo vorrebbe dire aggiornarlo a ogni correzione.',
            ok: 'Si calcola', no: 'Se una correzione lo cambia, conviene salvarlo?' }
        ],
        aiuti: ['Un’entità ha dati propri e si può contare: «quante fonti ci sono?»', 'Se di qualcosa conosci un solo valore, di solito è un attributo.', 'Se un’informazione si ottiene da altri dati, di solito non si memorizza.'] },

      { id: 'aperti', tipo: 'abbina', nome: 'Lo dice o no?', guidata: true, luceDopo: true, unita: 'Domanda', poi: 'Hai trovato i quattro punti aperti: ora decidi tu.',
        consegna: 'Un’ipotesi serve solo dove la traccia tace. Per ogni domanda cerca la risposta nel testo: c’è, o devi deciderla tu?',
        opzioni: ['Lo dice il testo', 'Devo deciderlo io'],
        voci: [
          { t: 'Una news può avere più di un contenuto multimediale?', dove: 'piu-contenuti', guida: 'Cerca la parte che descrive una news.',
            ok: 'Lo dice il testo', bene: 'Il testo dice «più contenuti multimediali»: è già deciso.', no: 'Rileggi le parole illuminate: quanti possono essere?' },
          { t: 'Quali giudizi può ricevere una news?', dove: 'valori-result', guida: 'Cerca come si usa l’etichetta Result.',
            ok: 'Lo dice il testo', bene: 'I valori sono tre, scritti uno per uno: è un vincolo da rispettare.', no: 'Rileggi le parole illuminate: i valori sono elencati.' },
          { t: 'Il senior corregge: l’etichetta scritta dal junior va conservata?', dove: 'correzione', guida: 'Il testo racconta che cosa fa il senior. Dice anche che fine fa il lavoro del junior?',
            ok: 'Devo deciderlo io', bene: 'Il testo dice che il senior può correggere, non se la prima versione resta. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono che si può correggere. Dicono anche se la versione di prima resta?' },
          { t: '«Nell’ultimo anno» vuol dire gli ultimi dodici mesi o l’anno solare?', dove: 'qa', guida: 'Prova con la data di oggi: da quale giorno cominci a contare?',
            ok: 'Devo deciderlo io', bene: 'Il testo non dice da quale giorno si parte. Sarà una tua ipotesi.', no: 'Rileggi le parole illuminate: c’è una data da cui cominciare a contare?' },
          { t: 'L’autore di una news si conosce sempre?', dove: 'autore', guida: 'Cerca dove si parla dell’autore e leggi anche la parola dopo.',
            ok: 'Lo dice il testo', bene: 'Il testo dice «se disponibile»: può mancare.', no: 'Rileggi tutte le parole illuminate, fino all’ultima.' },
          { t: 'Le sette motivazioni vanno in una tabella o in un vincolo?', dove: 'motivazione', guida: 'Il testo descrive la realtà. Dice anche come organizzare i dati?',
            ok: 'Devo deciderlo io', bene: 'Il testo elenca le motivazioni, non dice come conservarle: è una scelta di progetto. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono quali sono. Dicono anche dove metterle?' },
          { t: 'Un topic senza news fake compare nella query a?', dove: 'qa', guida: 'Guarda bene di quali topic parla la richiesta.',
            ok: 'Lo dice il testo', bene: 'La traccia dice «per ciascun valore dell’etichetta Topic»: anche quelli con zero.', no: 'Rileggi le parole illuminate: alcuni topic o tutti?' },
          { t: 'Chi mette la prima etichetta a una news?', dove: 'provvisoria', guida: 'Il lavoro si divide in due fasi. Chi comincia?',
            ok: 'Lo dice il testo', bene: 'La prima fase è degli esperti junior: è già deciso.', no: 'Rileggi la frase intorno alle parole illuminate: chi la effettua?' },
          { t: 'Due senior hanno lo stesso numero di validazioni: chi compare nella query d?', dove: 'qd', guida: 'Il testo pensa al caso in cui i primi sono due?',
            ok: 'Devo deciderlo io', bene: 'Il testo parla di un solo operatore e non pensa al pari merito. Sarà una tua ipotesi.', no: 'Le parole illuminate parlano di un solo operatore. Che cosa dicono se i primi sono due?' }
        ],
        aiuti: ['Cerca nel testo la parola principale della domanda e rileggi tutta la frase.', 'Un elenco, «ciascun» o «più» sono risposte: lì la traccia ha già deciso.', 'Se per rispondere devi aggiungere qualcosa di tuo, è un punto aperto.'] },

      { id: 'scelte', tipo: 'scelte', nome: 'Le tue ipotesi', ipotesi: true, libera: 'Hai notato un altro punto che la traccia non decide? Se non ne trovi, vai avanti.', guidata: true, unita: 'Ipotesi',
        consegna: 'Ecco i quattro punti che la traccia lascia aperti. Per ognuno scegli, guarda la conseguenza e scrivi l’ipotesi con parole tue.',
        domande: [
          { chiave: 'correzione', comune: 'sostituisce', dove: 'correzione', guida: 'Bianchi scrive «Vera», Rossi corregge in «Fake». Domani qualcuno chiede: che cosa aveva scritto Bianchi?',
            t: 'Un senior corregge l’etichetta di un junior. Che cosa resta nel database?', opzioni: [
            { t: 'Solo l’etichetta corretta', valore: 'sostituisce', breve: 'una sola etichetta per news, quella corretta', esito: 'ok', e: 'Ogni news ha al massimo un’etichetta, con chi l’ha compilata e chi l’ha validata. Che cosa aveva scritto il junior si perde.',
              esempio: 'Si suppone che la correzione del senior sostituisca l’etichetta del junior, perché per addestrare il modello serve solo la classificazione finale e la traccia non chiede di confrontarle.' },
            { t: 'Tutte e due le etichette', valore: 'conserva', breve: 'due etichette per news, una per fase', esito: 'si', e: 'Accettabile: ogni news avrà fino a due etichette, una per fase. Le query dovranno contare solo quella finale. Leggi anche il quesito II.',
              esempio: 'Si suppone di conservare sia l’etichetta provvisoria sia quella validata, perché così si può controllare quanto spesso i senior correggono i junior.' },
            { t: 'Una seconda news con l’etichetta giusta', esito: 'no', e: 'La stessa notizia comparirebbe due volte nel dataset, e ogni conteggio sarebbe sbagliato.' } ] },
          { chiave: 'motivazioni', comune: 'tabella', dove: 'motivazione', guida: 'Le motivazioni sono sette e arrivano da una classificazione già pubblicata. Potrebbero cambiare?',
            t: 'Le motivazioni possibili sono sette. Come le memorizzi?', opzioni: [
            { t: 'In una tabella a parte', valore: 'tabella', breve: 'motivazioni in una tabella a parte', esito: 'ok', e: 'Per aggiungerne una basta una riga. E nelle analisi compaiono anche quelle mai usate.',
              esempio: 'Si suppone che le motivazioni siano conservate in una tabella, perché la classificazione potrebbe essere aggiornata e nelle analisi servono tutte, anche quelle mai usate.' },
            { t: 'In una colonna con un vincolo sui sette valori', valore: 'fisse', breve: 'motivazioni in una colonna con un vincolo', esito: 'si', e: 'Accettabile: l’elenco è chiuso e lo schema è più semplice. Una motivazione mai usata però non comparirà nella query c.',
              esempio: 'Si suppone che le motivazioni siano sempre le sette elencate, controllate da un vincolo sulla colonna, perché vengono da una classificazione già definita.' },
            { t: 'In una colonna di testo libero', esito: 'no', e: 'Un esperto scrive «satira», un altro «parodia»: poi come conti le news per ogni motivazione?' } ] },
          { chiave: 'periodo', dove: 'qa', guida: 'Immagina di lanciare la query il 10 gennaio. Quali news vuoi vedere?',
            t: 'Che cosa intendi per «ultimo anno» e «ultimo mese»?', opzioni: [
            { t: 'Gli ultimi dodici mesi e l’ultimo mese, contando da oggi', valore: 'mobile', breve: 'ultimo anno e ultimo mese contati da oggi', esito: 'ok', e: 'Il periodo ha sempre la stessa durata, in qualunque giorno lanci la query.',
              esempio: 'Si suppone che «ultimo anno» indichi i dodici mesi prima della data di oggi, e «ultimo mese» il mese prima, perché così il periodo ha sempre la stessa durata.' },
            { t: 'L’anno e il mese in corso', valore: 'corso', breve: 'anno e mese in corso', esito: 'si', e: 'Accettabile se lo scrivi. Il primo giorno del mese però la query d non troverà quasi niente.',
              esempio: 'Si suppone che «ultimo anno» e «ultimo mese» indichino l’anno e il mese in corso, perché le analisi vengono presentate per anno e per mese di calendario.' },
            { t: 'L’anno e il mese scorsi, già conclusi', valore: 'scorso', breve: 'anno e mese scorsi', esito: 'si', e: 'Accettabile se lo scrivi: i periodi sono completi e si confrontano bene. Le news più recenti restano fuori.',
              esempio: 'Si suppone che «ultimo anno» e «ultimo mese» indichino gli ultimi già conclusi, perché solo un periodo completo si può confrontare con gli altri.' } ] },
          { chiave: 'pari', dove: 'qd', guida: 'Rossi e Verdi hanno validato tre news fake ciascuno. Che cosa si aspetta chi legge?',
            t: 'Due senior sono primi a pari merito. Che cosa mostra la query d?', opzioni: [
            { t: 'Tutti e due', valore: 'tutti', breve: 'a pari merito compaiono tutti i primi', esito: 'ok', e: 'Nessuno viene escluso a caso. La query dovrà confrontare ogni totale con il massimo.',
              esempio: 'Si suppone che, a parità di validazioni, la query mostri tutti gli esperti primi in classifica, perché sceglierne uno solo sarebbe arbitrario.' },
            { t: 'Uno solo', valore: 'uno', breve: 'a pari merito compare un solo esperto', esito: 'si', e: 'Accettabile: la traccia parla di un solo operatore e la query è più corta. Chi resta fuori però dipende dal caso.',
              esempio: 'Si suppone che basti un solo nominativo anche a pari merito, perché la traccia chiede «il nominativo dell’operatore» al singolare.' } ] }
        ],
        aiuti: ['Cerca nel testo le parole che indicano un tempo o un numero: «ultimo anno», «maggior numero».', 'Prova ogni scelta su un caso concreto: Bianchi scrive «Vera», Rossi corregge in «Fake».', 'Un’ipotesi è utile quando dice che cosa hai deciso e perché.'] }
    ]},

    { nome: 'Svolgi', attivita: [
      { id: 'er', tipo: 'er', nome: 'Schema E-R', guidata: true, unita: 'Associazione',
        consegna: 'Costruisci lo schema un’associazione alla volta: prima le entità che collega, poi (minimo, massimo).',
        varianti: [{ se: { correzione: 'conserva' }, consegna: 'Costruisci lo schema un’associazione alla volta: prima le entità, poi (minimo, massimo). Ogni news ha un’etichetta per fase, come hai deciso.' }],
        valori: ['0,1', '1,1', '0,2', '0,N', '1,N'],
        altezza: 560,
        entita: [
          { id: 'NEWS', x: 380, y: 80 }, { id: 'FONTE', x: 90, y: 80 }, { id: 'CONTENUTO', x: 670, y: 80 }, { id: 'COMMENTO', x: 670, y: 185 },
          { id: 'ETICHETTA', x: 380, y: 290 }, { id: 'TOPIC', x: 90, y: 290 }, { id: 'MOTIVAZIONE', x: 670, y: 290, varianti: [{ se: { motivazioni: 'fisse' }, togli: true }] }, { id: 'ESPERTO', x: 380, y: 500 } ],
        associazioni: [
          { id: 'proviene', dove: 'fonte', guida: 'Che cosa arriva da che cosa? Tocca le due entità che questa associazione collega.',
            no: 'Rileggi le parole illuminate: che cosa proviene, e da dove?',
            x: 235, y: 80, w: 52, linee: ['M155 80H183', 'M287 80H315'], rami: [
            { e: 'NEWS', x: 310, y: 50, a: 'end', ok: ['1,1'], d: 'Da quante fonti proviene una news? Può non averne nessuna?' },
            { e: 'FONTE', x: 160, y: 50, ok: ['0,N'], accetta: { '1,N': 'Va bene se inserisci una fonte solo insieme alla sua prima news. Scrivilo tra le ipotesi.' }, d: 'Quante news può avere una fonte? E appena inserita?' } ] },
          { id: 'allega', dove: 'contenuto', guida: 'Audio, video e immagini a che cosa si riferiscono? Tocca due entità.',
            no: 'Rileggi le parole illuminate: a che cosa sono associati i contenuti multimediali?',
            x: 525, y: 80, w: 52, linee: ['M445 80H473', 'M577 80H605'], rami: [
            { e: 'NEWS', x: 450, y: 50, ok: ['0,N'], d: 'Il testo dice «eventualmente» e «più»: qual è il minimo? E il massimo?' },
            { e: 'CONTENUTO', x: 600, y: 50, a: 'end', ok: ['1,1'], d: 'Un contenuto a quante news si riferisce?' } ] },
          { id: 'accompagna', dove: 'commento', guida: 'Che cosa accompagna che cosa? Tocca due entità.',
            no: 'Rileggi come finisce la frase: che cosa accompagnano i commenti?',
            x: 525, y: 185, w: 58, linee: ['M430 104V185H467', 'M583 185H605'], rami: [
            { e: 'NEWS', x: 438, y: 124, ok: ['0,N'], d: 'Quanti commenti può avere una news? E se nessuno ha scritto?' },
            { e: 'COMMENTO', x: 600, y: 155, a: 'end', ok: ['1,1'], d: 'Un commento a quante news si riferisce?' } ] },
          { id: 'descrive', dove: 'due-etichette', guida: 'L’etichetta classifica qualcosa: che cosa? Tocca due entità.',
            no: 'Rileggi le parole illuminate: a che cosa si assegnano le etichette?',
            x: 355, y: 185, w: 48, linee: ['M355 104V153', 'M355 217V266'], rami: [
            { e: 'NEWS', x: 347, y: 124, a: 'end', ok: ['0,1'], d: 'Hai una sola etichetta per news, quella corretta. E una news non ancora etichettata?',
              varianti: [
                { se: { correzione: 'conserva' }, ok: ['0,2'], d: 'Hai deciso di tenere un’etichetta per ogni fase: quante al massimo? E una news non ancora etichettata?' },
                { se: { correzione: 'sostituisce' }, d: 'Hai deciso che resta solo l’etichetta corretta: quante al massimo? E una news non ancora etichettata?' } ] },
            { e: 'ETICHETTA', x: 363, y: 258, ok: ['1,1'], d: 'Un’etichetta può esistere senza una news? E valere per più news?' } ] },
          { id: 'riguarda', dove: 'topic', guida: 'Come si dice di che argomento parla una news già classificata? Tocca due entità.',
            no: 'Il topic fa parte della classificazione: quale entità la contiene?',
            x: 235, y: 290, w: 52, linee: ['M155 290H183', 'M287 290H315'], rami: [
            { e: 'ETICHETTA', x: 310, y: 260, a: 'end', ok: ['1,1'], d: 'Quanti topic si assegnano a una news quando la si etichetta?' },
            { e: 'TOPIC', x: 160, y: 260, ok: ['0,N'], d: 'Un topic dell’elenco può non essere ancora stato usato? E quante volte si può usare?' } ] },
          { id: 'motiva', dove: 'solo-fake', varianti: [{ se: { motivazioni: 'fisse' }, togli: true }], guida: 'Perché una news è stata giudicata fake? Tocca due entità.',
            no: 'La motivazione si scrive mentre si classifica: quale entità contiene la classificazione?',
            x: 525, y: 290, w: 52, linee: ['M445 290H473', 'M577 290H605'], rami: [
            { e: 'ETICHETTA', x: 450, y: 260, ok: ['0,1'], d: 'Se la news è «Vera» la motivazione serve? E se è «Fake», quante?' },
            { e: 'MOTIVAZIONE', x: 600, y: 260, a: 'end', ok: ['0,N'], d: 'Una motivazione può non essere mai stata usata? E può valere per più news?' } ] },
          { id: 'compila', consiglio: 'Nell’elaborato aggiungi il vincolo che lo schema non mostra: la prima fase è dei junior, la seconda dei senior.', dove: 'provvisoria', guida: 'Chi scrive l’etichetta nella prima fase? Tocca due entità.',
            no: 'Rileggi la frase: chi effettua l’etichettatura, e che cosa produce?',
            varianti: [{ se: { correzione: 'conserva' }, guida: 'Ogni etichetta, provvisoria o finale, è scritta da qualcuno. Tocca due entità.' }],
            x: 325, y: 395, w: 48, linee: ['M325 314V363', 'M325 427V476'], rami: [
            { e: 'ETICHETTA', x: 317, y: 334, a: 'end', ok: ['1,1'], d: 'Da quanti esperti è scritta un’etichetta? Può comparire da sola?' },
            { e: 'ESPERTO', x: 317, y: 468, a: 'end', ok: ['0,N'], d: 'Quante etichette può scrivere un esperto? E il primo giorno di lavoro?' } ] },
          { id: 'valida', dove: 'validazione', varianti: [{ se: { correzione: 'conserva' }, togli: true }], guida: 'Chi controlla il lavoro della prima fase? Tocca due entità.',
            no: 'Il senior controlla la classificazione fatta dal junior: quale entità la contiene?',
            x: 437, y: 395, w: 48, linee: ['M437 314V363', 'M437 427V476'], rami: [
            { e: 'ETICHETTA', x: 445, y: 334, ok: ['0,1'], d: 'Un’etichetta provvisoria è già stata validata? E quanti la validano?' },
            { e: 'ESPERTO', x: 445, y: 468, ok: ['0,N'], d: 'Quante etichette può validare un esperto? E se è un junior?' } ] } ],
        aiuti: ['Il minimo risponde a «può esistere senza?». Il massimo risponde a «quanti al più?».', 'Segui una news nel tempo: appena caricata, etichettata da un junior, validata da un senior.', 'Due associazioni diverse possono collegare le stesse due entità, se dicono cose diverse.'] },

      { id: 'logico', tipo: 'abbina', nome: 'Schema logico', guidata: true, unita: 'Collegamento', poi: 'Ora scegli quali tabelle scrivere.',
        consegna: 'Trasforma lo schema E-R in tabelle: dove va a finire ogni collegamento?',
        schema: [['FONTE', '<b>id_fonte</b>, tipologia, nome, dominio'], ['NEWS', '<b>id_news</b>, url, data_pubblicazione, titolo, autore, testo'], ['COMMENTO', '<b>id_commento</b>, testo, <i>id_news</i>'], ['CONTENUTO', '<b>id_contenuto</b>, tipo, url'], ['TOPIC', '<b>id_topic</b>, nome'],
          { n: 'MOTIVAZIONE', c: '<b>id_motivazione</b>, nome', varianti: [{ se: { motivazioni: 'fisse' }, togli: true }] }, ['ESPERTO', '<b>id_esperto</b>, nome, cognome, email, password_hash, ruolo'],
          { n: 'ETICHETTA', c: 'result, nota, data_etichettatura, data_validazione', varianti: [{ se: { correzione: 'conserva' }, c: 'result, nota, data' }] }],
        voci: [
          { t: 'proviene (news, fonte)', dove: 'fonte', guida: 'Guarda i massimi del tuo schema: da quale lato c’è un solo valore?',
            bene: 'Una news ha una sola fonte: basta una colonna in NEWS.',
            metti: { 'Chiave esterna in NEWS': [['NEWS', '<i>id_fonte</i>']], 'Chiave esterna in FONTE': [['FONTE', '<i>id_news</i>']], 'Tabella a parte': [['PROVENIENZA', '<b><i>id_news</i>, <i>id_fonte</i></b>']] }, opzioni: ['Chiave esterna in FONTE', 'Chiave esterna in NEWS', 'Tabella a parte'], ok: 'Chiave esterna in NEWS', no: 'Una fonte ha molte news: in quale tabella basta un solo valore?' },
          { t: 'allega (news, contenuto)', dove: 'contenuto', guida: 'Un contenuto a quante news appartiene? I commenti si collegano allo stesso modo.',
            bene: 'Ogni contenuto è di una sola news: basta una colonna in CONTENUTO, come in COMMENTO.',
            metti: { 'Chiave esterna in CONTENUTO': [['CONTENUTO', '<i>id_news</i>']], 'Chiave esterna in NEWS': [['NEWS', '<i>id_contenuto</i>']], 'Tabella a parte': [['ALLEGATO', '<b><i>id_news</i>, <i>id_contenuto</i></b>']] }, opzioni: ['Chiave esterna in CONTENUTO', 'Chiave esterna in NEWS', 'Tabella a parte'], ok: 'Chiave esterna in CONTENUTO', no: 'Una news ha più contenuti, un contenuto è di una sola news.' },
          { t: 'descrive (news, etichetta)', dove: 'due-etichette', guida: 'Il massimo è 1 da tutte e due le parti. Quale delle due può esistere senza l’altra?',
            bene: 'L’etichetta esiste solo per una news: id_news può essere anche la sua chiave primaria, così ce n’è una sola.',
            metti: { 'id_news in ETICHETTA': [['ETICHETTA', '<b><i>id_news</i></b>']], 'id_etichetta in NEWS': [['ETICHETTA', '<b>id_etichetta</b>'], ['NEWS', '<i>id_etichetta</i>']], 'Tabella a parte': [['ETICHETTA', '<b>id_etichetta</b>'], ['DESCRIZIONE', '<b><i>id_news</i>, <i>id_etichetta</i></b>']] }, opzioni: ['id_etichetta in NEWS', 'Tabella a parte', 'id_news in ETICHETTA'], ok: 'id_news in ETICHETTA', accetta: { 'id_etichetta in NEWS': 'Funziona, ma la colonna resta vuota per tutte le news non ancora etichettate.' }, no: 'C’è un solo valore da tutte e due le parti: serve davvero una tabella in più?',
            varianti: [{ se: { correzione: 'conserva' }, guida: 'Hai deciso di tenere un’etichetta per fase. Da quale lato c’è un solo valore?', bene: 'Ogni etichetta è di una sola news. La chiave è la coppia id_news e fase: una riga per la prima fase e una per la seconda.',
              metti: { 'id_news in ETICHETTA': [['ETICHETTA', '<b><i>id_news</i>, fase</b>']], 'id_etichetta in NEWS': [['ETICHETTA', '<b>id_etichetta</b>'], ['NEWS', '<i>id_etichetta</i>']], 'Tabella a parte': [['ETICHETTA', '<b>id_etichetta</b>'], ['DESCRIZIONE', '<b><i>id_news</i>, <i>id_etichetta</i></b>']] }, accetta: {}, no: 'Hai deciso che una news può avere due etichette, mentre un’etichetta è di una sola news. In quale tabella basta un solo valore?' }] },
          { t: 'riguarda (etichetta, topic)', dove: 'elenco-topic', guida: 'Quanti topic ha un’etichetta? E quante etichette può avere un topic?',
            bene: 'Un’etichetta ha un solo topic: basta una colonna in ETICHETTA.',
            metti: { 'Chiave esterna in ETICHETTA': [['ETICHETTA', '<i>id_topic</i>']], 'Chiave esterna in TOPIC': [['TOPIC', '<i>id_news</i>']], 'Tabella a parte': [['ARGOMENTO', '<b><i>id_news</i>, <i>id_topic</i></b>']] }, opzioni: ['Tabella a parte', 'Chiave esterna in ETICHETTA', 'Chiave esterna in TOPIC'], ok: 'Chiave esterna in ETICHETTA', no: 'Lo stesso topic serve a molte news: in quale tabella basta un solo valore?' },
          { t: 'motiva (etichetta, motivazione)', dove: 'solo-fake', guida: 'La motivazione serve solo alle news fake. Come deve essere la colonna per le altre?',
            bene: 'Una sola motivazione per etichetta: basta una colonna, che resta vuota se la news non è fake.',
            metti: { 'Chiave esterna obbligatoria in ETICHETTA': [['ETICHETTA', '<i>id_motivazione</i>']], 'Chiave esterna facoltativa in ETICHETTA': [['ETICHETTA', '<i>id_motivazione</i> (facoltativa)']], 'Chiave esterna in MOTIVAZIONE': [['MOTIVAZIONE', '<i>id_news</i>']] }, opzioni: ['Chiave esterna obbligatoria in ETICHETTA', 'Chiave esterna facoltativa in ETICHETTA', 'Chiave esterna in MOTIVAZIONE'], ok: 'Chiave esterna facoltativa in ETICHETTA', no: 'Prova con due casi: una news «Vera», e una motivazione usata per cento news diverse.',
            varianti: [{ se: { motivazioni: 'fisse' }, t: 'motivazione (di etichetta)', guida: 'Hai deciso di usare una colonna con un vincolo. E se la news è «Vera»?', bene: 'Il vincolo ammette solo i sette valori, e la colonna resta vuota se la news non è fake.', no: 'La motivazione è una sola, scelta tra sette, e serve solo per le news fake. Questa scelta regge?',
              opzioni: ['Una colonna obbligatoria con CHECK', 'Una colonna facoltativa con CHECK', 'Sette colonne sì/no'], ok: 'Una colonna facoltativa con CHECK',
              metti: { 'Una colonna obbligatoria con CHECK': [['ETICHETTA', 'motivazione']], 'Una colonna facoltativa con CHECK': [['ETICHETTA', 'motivazione (facoltativa)']], 'Sette colonne sì/no': [['ETICHETTA', 'fabbricato, manipolato, impostori, falso_contesto, ingannevole, falsa_connessione, satira']] } }] },
          { t: 'compila e valida (etichetta, esperto)', dove: 'due-fasi', guida: 'Le due associazioni dicono cose diverse. Quante informazioni devi conservare?',
            bene: 'Servono due colonne: chi ha etichettato e chi ha validato. La seconda resta vuota fino alla validazione.',
            metti: { 'Una chiave esterna in ETICHETTA': [['ETICHETTA', '<i>id_esperto</i>']], 'Due chiavi esterne in ETICHETTA': [['ETICHETTA', '<i>id_junior</i>, <i>id_senior</i> (facoltativa)']], 'Una chiave esterna in ESPERTO': [['ESPERTO', '<i>id_news</i>']] }, opzioni: ['Due chiavi esterne in ETICHETTA', 'Una chiave esterna in ETICHETTA', 'Una chiave esterna in ESPERTO'], ok: 'Due chiavi esterne in ETICHETTA', no: 'Devi sapere sia chi ha etichettato sia chi ha validato, e un esperto lavora su molte news.',
            varianti: [{ se: { correzione: 'conserva' }, t: 'compila (etichetta, esperto)', guida: 'Hai un’etichetta per ogni fase. Quanti esperti scrivono una singola etichetta?', bene: 'Ogni etichetta ha un solo autore: basta una colonna. È la fase a dire se è un junior o un senior.', ok: 'Una chiave esterna in ETICHETTA', no: 'Ogni etichetta è scritta da un solo esperto, e un esperto ne scrive molte.' }] }
        ],
        aiuti: ['Associazione uno a molti: la chiave esterna va dalla parte in cui il massimo è 1.', 'Associazione uno a uno: la chiave esterna va dalla parte che non può esistere da sola.', 'Se il minimo è 0, la colonna può restare vuota.'] },

      { id: 'quali', tipo: 'abbina', nome: 'Quali tabelle?', guidata: true, unita: 'Tabella', poi: 'Ora scrivile in SQL.', accettato: 'Così il sottoinsieme regge. Ora scrivi le tabelle in SQL.',
        consegna: 'Il punto 3 chiede solo un sottoinsieme delle tabelle, con alcune di quelle che hanno vincoli. All’esame lo scegli tu: quali conviene scrivere?',
        opzioni: ['Conviene scriverla', 'Posso lasciarla fuori'],
        voci: [
          { t: 'etichetta', dove: 'due-etichette', guida: 'A quante tabelle si collega? E quali valori accetta Result?',
            ok: 'Conviene scriverla', bene: 'Ha chiavi esterne verso più tabelle e valori ammessi per Result: è quella che mostra di più.',
            no: 'Conta i collegamenti: news, topic, esperto. E Result accetta solo tre valori. È proprio ciò che chiede il punto 3.' },
          { t: 'topic', dove: 'ddl', guida: 'Quante colonne ha? Si collega a qualcosa?',
            ok: 'Posso lasciarla fuori', bene: 'Ha solo un codice e un nome: è corretta, ma mostra poco.',
            no: 'Scriverla non è un errore, ma non ha chiavi esterne: usa il tempo per una tabella con più vincoli.' },
          { t: 'contenuto', dove: 'piu-contenuti', guida: 'Di chi è un contenuto? E il suo tipo può essere qualunque parola?',
            ok: 'Conviene scriverla', bene: 'In poche righe mostra tutti e due i vincoli del punto 3: la chiave esterna verso news e i tipi ammessi, cioè audio, video e immagine.',
            no: 'È corta e mostra due vincoli: una chiave esterna verso news e un elenco di tipi ammessi.' },
          { t: 'news', dove: 'ddl', guida: 'Quante chiavi esterne ha? Mostra qualcosa che le altre tabelle scelte non mostrano già?',
            ok: 'Posso lasciarla fuori', bene: 'Si può lasciare fuori: ha una sola chiave esterna, verso fonte, e molte colonne semplici da scrivere.',
            accetta: { 'Conviene scriverla': 'Va bene anche scriverla: ha una chiave esterna verso fonte. Nel prossimo esercizio la trovi già pronta.' }, no: 'Va bene anche scriverla: ha una chiave esterna verso fonte. Nel prossimo esercizio la trovi già pronta.' },
          { t: 'fonte', dove: 'fonte', guida: 'Dipende da un’altra tabella, o sono le altre a dipendere da lei?',
            ok: 'Posso lasciarla fuori', bene: 'Non ha chiavi esterne: è news che si collega a lei.',
            no: 'Scriverla non è un errore, ma non ha chiavi esterne: quale tabella ne mostra di più?' },
          { t: 'esperto', dove: 'due-fasi', guida: 'Quali valori può avere il ruolo? Ha chiavi esterne?',
            ok: 'Posso lasciarla fuori', bene: 'Si può lasciare fuori: ha un solo vincolo, quello sul ruolo, e contenuto ne mostra già uno simile.',
            accetta: { 'Conviene scriverla': 'Va bene anche scriverla: il ruolo accetta solo junior e senior. Nel prossimo esercizio la trovi già pronta.' }, no: 'Va bene anche scriverla: il ruolo accetta solo junior e senior. Nel prossimo esercizio la trovi già pronta.' } ],
        aiuti: ['Rileggi il punto 3: quali tabelle vuole vedere per forza?', 'Per ogni tabella conta le chiavi esterne e i valori da controllare.', 'Una tabella con solo un codice e un nome si scrive in un attimo, ma mostra poco.'] },

      { id: 'ddl', tipo: 'sql', modo: 'ddl', nome: 'Tabelle', dove: 'ddl',
        piano: [
          ['da quale tabella partire', 'Comincia da etichetta: è quella con più vincoli. Da quali tabelle arrivano i suoi dati?', 'due-etichette'],
          ['che cosa non si ripete', 'Quante etichette può avere una news in questo database? Quale colonna può fare da chiave?'],
          ['che cosa può mancare', 'Il junior ha finito, il senior non ancora. Quali colonne restano vuote?', 'stati'],
          ['quali valori sono ammessi', 'Il testo elenca i valori di Result. Come impedisci tutti gli altri?', 'valori-result'],
          ['che cosa va insieme', 'Una news «Fake» senza motivazione ha senso? E una «Vera» con la motivazione?', 'solo-fake'],
          ['controlla', 'Rileggi chiavi e vincoli, poi premi Verifica: provo a inserire righe giuste e righe sbagliate.'] ],
        consegna: 'Scrivi <code>etichetta</code> (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) e <code>contenuto</code> (id_contenuto, id_news, tipo, url), con chiavi e vincoli. Le altre ci sono già.',
        tabelle: ['news', 'topic', 'motivazione', 'esperto'],
        prove: [
          { sql: "INSERT INTO etichetta (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) VALUES (1,2,'Fake',1,'Dati inventati',3,'2025-05-20',1,'2025-06-02')", deve: 'riuscire', m: 'Una news fake, con motivazione e nota, già validata dal senior: deve poter entrare.' },
          { sql: "INSERT INTO etichetta (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) VALUES (2,2,'Vera',NULL,NULL,3,'2025-05-21',NULL,NULL)", deve: 'riuscire', m: 'Una news vera appena etichettata dal junior non ha motivazione, nota e validazione: quelle colonne devono poter restare vuote.' },
          { sql: "INSERT INTO etichetta (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) VALUES (3,2,'Dubbia',NULL,NULL,4,'2025-05-21',1,'2025-06-03')", deve: 'riuscire', m: 'Lo stesso topic e lo stesso senior devono poter comparire in più etichette. E «Dubbia» è un valore ammesso.' },
          { sql: "INSERT INTO contenuto (id_contenuto, id_news, tipo, url) VALUES (1,1,'audio','https://esempio.it/a.mp3'),(2,1,'video','https://esempio.it/v.mp4'),(3,2,'video','https://esempio.it/w.mp4')", deve: 'riuscire', m: 'Una news può avere più contenuti multimediali, anche dello stesso tipo di un’altra news.' },
          { sql: "INSERT INTO etichetta (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) VALUES (1,1,'Vera',NULL,NULL,4,'2025-05-22',NULL,NULL)", deve: 'fallire', m: 'La stessa news ha ricevuto due etichette: quale vale? Quale vincolo lo impedisce?' },
          { sql: "INSERT INTO etichetta (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) VALUES (99,1,'Vera',NULL,NULL,3,'2025-05-22',NULL,NULL)", deve: 'fallire', m: 'È stata etichettata una news che non esiste. Quale vincolo lo impedisce?' },
          { sql: "INSERT INTO etichetta (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) VALUES (4,99,'Vera',NULL,NULL,3,'2025-05-22',NULL,NULL)", deve: 'fallire', m: 'In etichetta è entrato un topic che non è nell’elenco.' },
          { sql: "INSERT INTO etichetta (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) VALUES (4,1,'Forse',NULL,NULL,3,'2025-05-22',NULL,NULL)", deve: 'fallire', m: 'Result ha accettato il valore «Forse». La traccia ne ammette solo tre: è un vincolo di dominio.' },
          { sql: "INSERT INTO etichetta (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) VALUES (4,1,'Fake',99,'Nota',3,'2025-05-22',NULL,NULL)", deve: 'fallire', m: 'In etichetta è entrata una motivazione che non esiste.' },
          { sql: "INSERT INTO etichetta (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) VALUES (4,1,'Vera',NULL,NULL,99,'2025-05-22',NULL,NULL)", deve: 'fallire', m: 'In etichetta è entrato un junior che non esiste.' },
          { sql: "INSERT INTO etichetta (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) VALUES (4,1,'Vera',NULL,NULL,3,'2025-05-22',99,'2025-06-01')", deve: 'fallire', m: 'In etichetta è entrato un senior che non esiste.' },
          { sql: "INSERT INTO contenuto (id_contenuto, id_news, tipo, url) VALUES (4,99,'audio','https://esempio.it/b.mp3')", deve: 'fallire', m: 'In contenuto è entrato un file di una news che non esiste.' },
          { sql: "INSERT INTO contenuto (id_contenuto, id_news, tipo, url) VALUES (5,1,'profumo','https://esempio.it/p')", deve: 'fallire', m: 'In contenuto è entrato il tipo «profumo». Il testo ne indica tre: audio, video e immagini.' },
          { sql: "INSERT INTO etichetta (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) VALUES (4,1,'Fake',NULL,NULL,3,'2025-05-22',NULL,NULL)", deve: 'fallire', consiglio: true, m: 'Funziona, ma accetta una news «Fake» senza motivazione. Un CHECK può confrontare due colonne della stessa riga.' },
          { sql: "INSERT INTO etichetta (id_news, id_topic, result, id_motivazione, nota, id_junior, data_etichettatura, id_senior, data_validazione) VALUES (5,1,'Vera',1,'Nota',3,'2025-05-22',NULL,NULL)", deve: 'fallire', consiglio: true, m: 'Funziona, ma accetta una news «Vera» con la motivazione di una fake. Un CHECK può confrontare due colonne della stessa riga.' }
        ],
        aiuti: ['Una news ha al massimo un’etichetta: quale colonna di etichetta non si può ripetere?', 'Le chiavi esterne di etichetta sono cinque, e due portano alla stessa tabella.', 'Per i valori ammessi usa CHECK con IN. Per i casi che vanno insieme, un CHECK con AND e OR.'],
        soluzioneSql: `CREATE TABLE etichetta (
  id_news INT NOT NULL,
  id_topic INT NOT NULL,
  result VARCHAR(10) NOT NULL
    CHECK (result IN ('Fake', 'Vera', 'Dubbia')),
  id_motivazione INT,
  nota VARCHAR(500),
  id_junior INT NOT NULL,
  data_etichettatura DATE NOT NULL,
  id_senior INT,
  data_validazione DATE,
  PRIMARY KEY (id_news),
  FOREIGN KEY (id_news) REFERENCES news(id_news),
  FOREIGN KEY (id_topic) REFERENCES topic(id_topic),
  FOREIGN KEY (id_motivazione)
    REFERENCES motivazione(id_motivazione),
  FOREIGN KEY (id_junior) REFERENCES esperto(id_esperto),
  FOREIGN KEY (id_senior) REFERENCES esperto(id_esperto),
  CHECK ((result = 'Fake' AND id_motivazione IS NOT NULL
          AND nota IS NOT NULL)
      OR (result <> 'Fake' AND id_motivazione IS NULL))
);

CREATE TABLE contenuto (
  id_contenuto INT AUTO_INCREMENT PRIMARY KEY,
  id_news INT NOT NULL,
  tipo VARCHAR(10) NOT NULL
    CHECK (tipo IN ('audio', 'video', 'immagine')),
  url VARCHAR(500) NOT NULL,
  FOREIGN KEY (id_news) REFERENCES news(id_news)
);`,
        commento: '<p>La chiave primaria id_news permette una sola etichetta per news. L’ultimo CHECK lega due colonne: la motivazione c’è solo se la news è fake. Che id_junior indichi davvero un junior dipende da un’altra tabella: lo controlla l’applicazione, oppure un trigger.</p>' },

      { id: 'qa', tipo: 'sql', modo: 'query', nome: 'Query a', dove: 'qa',
        piano: [
          ['chi deve comparire', '«Per ciascun valore dell’etichetta Topic»: anche quelli senza news fake?'],
          ['dove sono i dati', 'Apri le tabelle qui sopra: dove sta il nome del topic? E il giudizio? E la data di pubblicazione?'],
          ['quale periodo', 'Riprendi la tua ipotesi su «ultimo anno». Da quale giorno cominci a contare?', 'qa'],
          ['chi rischia di sparire', 'Cultura non ha news fake. Che cosa le succede quando colleghi le tabelle?'],
          ['scrivi e prova', 'Premi Esegui: c’è una riga per ogni topic? Anche per quelli con zero?'] ],
        consegna: 'Numero di news <code>Fake</code> per ciascun topic, pubblicate nell’ultimo anno. Mostra il nome del topic e il numero. Nel database di prova oggi è il 19 giugno 2025, il giorno di questo esame.',
        tabelle: ['topic', 'etichetta', 'news'],
        varianti: [
          { se: { periodo: 'mobile' }, accetta: [], attesa: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR) GROUP BY t.id_topic, t.nome",
            diagnosi: [
          { sql: "SELECT t.nome, COUNT(*) FROM topic t JOIN etichetta e ON e.id_topic=t.id_topic JOIN news n ON n.id_news=e.id_news WHERE e.result='Fake' AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR) GROUP BY t.id_topic, t.nome", m: "I numeri sono giusti, ma manca un topic. Rileggi: «per ciascun valore dell’etichetta Topic»." },
          { sql: "SELECT t.nome, COUNT(*) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR) GROUP BY t.id_topic, t.nome", m: "Un topic senza news fake risulta con dei numeri. Che cosa conta COUNT(*) quando il collegamento non trova niente?" },
          { sql: "SELECT t.nome, COUNT(e.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR) GROUP BY t.id_topic, t.nome", m: "Conti anche le news pubblicate prima del periodo: quale colonna resta vuota quando la data non va bene?" },
          { sql: "SELECT t.nome, COUNT(*) FROM topic t JOIN etichetta e ON e.id_topic=t.id_topic WHERE e.result='Fake' GROUP BY t.id_topic, t.nome", m: "Ci sono le news fake di sempre. Dove controlli la data di pubblicazione?" },
          { sql: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic LEFT JOIN news n ON n.id_news=e.id_news AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR) GROUP BY t.id_topic, t.nome", m: "Ci sono anche le news vere e dubbie. Dove controlli il giudizio?" },
          { sql: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) GROUP BY t.id_topic, t.nome", m: "Hai contato l’anno in corso, ma tu avevi deciso: gli ultimi dodici mesi. Cambia la query o l’ipotesi." },
          { sql: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) - 1 GROUP BY t.id_topic, t.nome", m: "Hai contato l’anno scorso, ma tu avevi deciso: gli ultimi dodici mesi. Cambia la query o l’ipotesi." } ] },
          { se: { periodo: 'corso' }, accetta: [], attesa: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) GROUP BY t.id_topic, t.nome",
            diagnosi: [
          { sql: "SELECT t.nome, COUNT(*) FROM topic t JOIN etichetta e ON e.id_topic=t.id_topic JOIN news n ON n.id_news=e.id_news WHERE e.result='Fake' AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) GROUP BY t.id_topic, t.nome", m: "I numeri sono giusti, ma manca un topic. Rileggi: «per ciascun valore dell’etichetta Topic»." },
          { sql: "SELECT t.nome, COUNT(*) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) GROUP BY t.id_topic, t.nome", m: "Un topic senza news fake risulta con dei numeri. Che cosa conta COUNT(*) quando il collegamento non trova niente?" },
          { sql: "SELECT t.nome, COUNT(e.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) GROUP BY t.id_topic, t.nome", m: "Conti anche le news pubblicate prima del periodo: quale colonna resta vuota quando la data non va bene?" },
          { sql: "SELECT t.nome, COUNT(*) FROM topic t JOIN etichetta e ON e.id_topic=t.id_topic WHERE e.result='Fake' GROUP BY t.id_topic, t.nome", m: "Ci sono le news fake di sempre. Dove controlli la data di pubblicazione?" },
          { sql: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) GROUP BY t.id_topic, t.nome", m: "Ci sono anche le news vere e dubbie. Dove controlli il giudizio?" },
          { sql: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR) GROUP BY t.id_topic, t.nome", m: "Hai contato gli ultimi dodici mesi, ma tu avevi deciso: l’anno in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) - 1 GROUP BY t.id_topic, t.nome", m: "Hai contato l’anno scorso, ma tu avevi deciso: l’anno in corso. Cambia la query o l’ipotesi." } ],
            soluzioneSql: `SELECT t.nome, COUNT(n.id_news) AS numero_fake
FROM topic t
LEFT JOIN etichetta e ON e.id_topic = t.id_topic
                     AND e.result = 'Fake'
LEFT JOIN news n ON n.id_news = e.id_news
                AND YEAR(n.data_pubblicazione) = YEAR(CURDATE())
GROUP BY t.id_topic, t.nome;` },
          { se: { periodo: 'scorso' }, accetta: [], attesa: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) - 1 GROUP BY t.id_topic, t.nome",
            diagnosi: [
          { sql: "SELECT t.nome, COUNT(*) FROM topic t JOIN etichetta e ON e.id_topic=t.id_topic JOIN news n ON n.id_news=e.id_news WHERE e.result='Fake' AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) - 1 GROUP BY t.id_topic, t.nome", m: "I numeri sono giusti, ma manca un topic. Rileggi: «per ciascun valore dell’etichetta Topic»." },
          { sql: "SELECT t.nome, COUNT(*) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) - 1 GROUP BY t.id_topic, t.nome", m: "Un topic senza news fake risulta con dei numeri. Che cosa conta COUNT(*) quando il collegamento non trova niente?" },
          { sql: "SELECT t.nome, COUNT(e.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) - 1 GROUP BY t.id_topic, t.nome", m: "Conti anche le news pubblicate prima del periodo: quale colonna resta vuota quando la data non va bene?" },
          { sql: "SELECT t.nome, COUNT(*) FROM topic t JOIN etichetta e ON e.id_topic=t.id_topic WHERE e.result='Fake' GROUP BY t.id_topic, t.nome", m: "Ci sono le news fake di sempre. Dove controlli la data di pubblicazione?" },
          { sql: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) - 1 GROUP BY t.id_topic, t.nome", m: "Ci sono anche le news vere e dubbie. Dove controlli il giudizio?" },
          { sql: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR) GROUP BY t.id_topic, t.nome", m: "Hai contato gli ultimi dodici mesi, ma tu avevi deciso: l’anno scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) GROUP BY t.id_topic, t.nome", m: "Hai contato l’anno in corso, ma tu avevi deciso: l’anno scorso. Cambia la query o l’ipotesi." } ],
            soluzioneSql: `SELECT t.nome, COUNT(n.id_news) AS numero_fake
FROM topic t
LEFT JOIN etichetta e ON e.id_topic = t.id_topic
                     AND e.result = 'Fake'
LEFT JOIN news n ON n.id_news = e.id_news
                AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) - 1
GROUP BY t.id_topic, t.nome;` } ],
        attesa: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR) GROUP BY t.id_topic, t.nome",
        accetta: [
          { sql: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) GROUP BY t.id_topic, t.nome", m: "Hai contato l’anno in corso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND YEAR(n.data_pubblicazione) = YEAR(CURDATE()) - 1 GROUP BY t.id_topic, t.nome", m: "Hai contato l’anno scorso: va bene, se lo scrivi tra le ipotesi." } ],
        diagnosi: [
          { sql: "SELECT t.nome, COUNT(*) FROM topic t JOIN etichetta e ON e.id_topic=t.id_topic JOIN news n ON n.id_news=e.id_news WHERE e.result='Fake' AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR) GROUP BY t.id_topic, t.nome", m: "I numeri sono giusti, ma manca un topic. Rileggi: «per ciascun valore dell’etichetta Topic»." },
          { sql: "SELECT t.nome, COUNT(*) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR) GROUP BY t.id_topic, t.nome", m: "Un topic senza news fake risulta con dei numeri. Che cosa conta COUNT(*) quando il collegamento non trova niente?" },
          { sql: "SELECT t.nome, COUNT(e.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic AND e.result='Fake' LEFT JOIN news n ON n.id_news=e.id_news AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR) GROUP BY t.id_topic, t.nome", m: "Conti anche le news pubblicate prima del periodo: quale colonna resta vuota quando la data non va bene?" },
          { sql: "SELECT t.nome, COUNT(*) FROM topic t JOIN etichetta e ON e.id_topic=t.id_topic WHERE e.result='Fake' GROUP BY t.id_topic, t.nome", m: "Ci sono le news fake di sempre. Dove controlli la data di pubblicazione?" },
          { sql: "SELECT t.nome, COUNT(n.id_news) FROM topic t LEFT JOIN etichetta e ON e.id_topic=t.id_topic LEFT JOIN news n ON n.id_news=e.id_news AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR) GROUP BY t.id_topic, t.nome", m: "Ci sono anche le news vere e dubbie. Dove controlli il giudizio?" } ],
        aiuti: ['Chi deve comparire nel risultato? Parti dalla tabella che contiene proprio quello.', 'Per tenere anche i topic senza news fake, serve un JOIN che non elimini le righe senza corrispondenza.', 'La data di oggi si ottiene con CURDATE(), un anno prima con DATE_SUB. Le condizioni su giudizio e data stanno nei collegamenti.'],
        soluzioneSql: `SELECT t.nome, COUNT(n.id_news) AS numero_fake
FROM topic t
LEFT JOIN etichetta e ON e.id_topic = t.id_topic
                     AND e.result = 'Fake'
LEFT JOIN news n ON n.id_news = e.id_news
                AND n.data_pubblicazione >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR)
GROUP BY t.id_topic, t.nome;`,
        commento: '<p>Se sposti le condizioni nel WHERE, i topic senza news fake spariscono: per loro quei valori sono NULL. <code>COUNT(n.id_news)</code> non conta i NULL, quindi vale 0.</p>' },

      { id: 'qb', tipo: 'sql', modo: 'query', nome: 'Query b', dove: 'qb',
        piano: [
          ['che cosa mostrare', 'Il testo chiede un elenco o un numero solo?'],
          ['dove sono i dati', 'Apri le tabelle qui sopra: dove sta il nome dell’esperto? E il suo lavoro?'],
          ['come si collegano', 'In etichetta ci sono due colonne che portano a un esperto. Quale ti serve per un senior?', 'validazione'],
          ['chi stai cercando', 'E se due esperti avessero lo stesso cognome?'],
          ['scrivi e prova', 'Premi Esegui, poi controlla il numero contando a mano nella tabella etichetta.'] ],
        consegna: 'Numero di news analizzate da un certo esperto senior, di cui conosci nome e cognome. Usa <code>Mario</code> <code>Rossi</code>.',
        tabelle: ['esperto', 'etichetta', 'news'],
        attesa: "SELECT COUNT(*) FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE s.nome='Mario' AND s.cognome='Rossi'",
        diagnosi: [
          { sql: "SELECT COUNT(*) FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE s.cognome='Rossi'", m: 'Con questi dati torna, ma due esperti possono avere lo stesso cognome. Che cos’altro conosci?' },
          { sql: "SELECT COUNT(*) FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_junior WHERE s.nome='Mario' AND s.cognome='Rossi'", m: 'Hai collegato chi ha fatto l’etichettatura provvisoria. Rossi è un senior: quale colonna dice che cosa ha analizzato?' },
          { sql: "SELECT COUNT(*) FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE s.nome='Mario' AND s.cognome='Rossi' AND e.result='Fake'", m: 'Hai contato solo le news fake. La richiesta riguarda tutte quelle analizzate.' },
          { sql: 'SELECT COUNT(*) FROM etichetta', m: 'Hai contato tutte le etichette. Dove controlli chi le ha validate?' },
          { sql: 'SELECT COUNT(*) FROM etichetta WHERE id_senior IS NOT NULL', m: 'Ci sono le news validate da tutti i senior. Dove controlli il nome?' } ],
        aiuti: ['Serve un numero solo: quale funzione conta le righe?', 'Collega etichetta a esperto con la colonna di chi ha validato.', 'Filtra su nome e cognome insieme: il cognome da solo non basta.'],
        soluzioneSql: `SELECT COUNT(*) AS news_analizzate
FROM etichetta e
JOIN esperto s ON s.id_esperto = e.id_senior
WHERE s.nome = 'Mario' AND s.cognome = 'Rossi';`,
        commento: '<p>Se due senior avessero anche lo stesso nome, la query li conterebbe insieme. Nella pagina web conviene scegliere l’esperto da un elenco e usare il suo id.</p>' },

      { id: 'qc', tipo: 'sql', modo: 'query', nome: 'Query c', dove: 'qc',
        piano: [
          ['chi deve comparire', '«Per ogni singola motivazione»: anche quelle mai usate in quel periodo?'],
          ['dove sono i dati', 'Apri le tabelle qui sopra: servono la motivazione, il topic e la data di pubblicazione. Dove stanno?'],
          ['prima il conto semplice', 'Comincia dalle news fake di quel topic e di quel periodo. Quante sono per ogni motivazione?'],
          ['poi quelle a zero', 'Come tieni anche le motivazioni che non hanno trovato nessuna news?'],
          ['scrivi e prova', 'Premi Esegui: quante righe ti aspetti? Le motivazioni sono sette.'] ],
        consegna: 'Numero di news <code>Fake</code> per ogni motivazione, dato un topic e un periodo di pubblicazione. Usa <code>Medicina e Salute</code>, dal <code>2024-01-01</code> al <code>2024-12-31</code>. Mostra motivazione e numero.',
        tabelle: ['motivazione', 'etichetta', 'news', 'topic'],
        attesa: "SELECT m.nome, COUNT(f.id_news) FROM motivazione m LEFT JOIN (SELECT e.id_news, e.id_motivazione FROM etichetta e JOIN news n ON n.id_news=e.id_news JOIN topic t ON t.id_topic=e.id_topic WHERE t.nome='Medicina e Salute' AND n.data_pubblicazione BETWEEN '2024-01-01' AND '2024-12-31') f ON f.id_motivazione=m.id_motivazione GROUP BY m.id_motivazione, m.nome",
        accetta: [ { sql: "SELECT m.nome, COUNT(*) FROM etichetta e JOIN motivazione m ON m.id_motivazione=e.id_motivazione JOIN news n ON n.id_news=e.id_news JOIN topic t ON t.id_topic=e.id_topic WHERE t.nome='Medicina e Salute' AND n.data_pubblicazione BETWEEN '2024-01-01' AND '2024-12-31' GROUP BY m.id_motivazione, m.nome", m: 'I numeri sono giusti, ma mancano le motivazioni con zero news. La traccia dice «ogni singola motivazione»: prova a partire dalla tabella motivazione.' } ],
        diagnosi: [
          { sql: "SELECT m.nome, COUNT(f.id_news) FROM motivazione m LEFT JOIN (SELECT e.id_news, e.id_motivazione FROM etichetta e JOIN news n ON n.id_news=e.id_news JOIN topic t ON t.id_topic=e.id_topic WHERE t.nome='Medicina e Salute') f ON f.id_motivazione=m.id_motivazione GROUP BY m.id_motivazione, m.nome", m: "Ci sono le news di tutti i periodi. Dove controlli la data di pubblicazione?" },
          { sql: "SELECT m.nome, COUNT(f.id_news) FROM motivazione m LEFT JOIN (SELECT e.id_news, e.id_motivazione FROM etichetta e JOIN news n ON n.id_news=e.id_news JOIN topic t ON t.id_topic=e.id_topic WHERE n.data_pubblicazione BETWEEN '2024-01-01' AND '2024-12-31') f ON f.id_motivazione=m.id_motivazione GROUP BY m.id_motivazione, m.nome", m: "Ci sono le news di tutti i topic. La richiesta ne indica uno." },
          { sql: "SELECT m.nome, COUNT(*) FROM etichetta e JOIN motivazione m ON m.id_motivazione=e.id_motivazione JOIN news n ON n.id_news=e.id_news JOIN topic t ON t.id_topic=e.id_topic WHERE t.nome='Medicina e Salute' GROUP BY m.id_motivazione, m.nome", m: "Ci sono le news di tutti i periodi. Dove controlli la data di pubblicazione?" },
          { sql: "SELECT m.nome, COUNT(*) FROM etichetta e JOIN motivazione m ON m.id_motivazione=e.id_motivazione JOIN news n ON n.id_news=e.id_news JOIN topic t ON t.id_topic=e.id_topic WHERE n.data_pubblicazione BETWEEN '2024-01-01' AND '2024-12-31' GROUP BY m.id_motivazione, m.nome", m: "Ci sono le news di tutti i topic. La richiesta ne indica uno." } ],
        aiuti: ['La motivazione, il topic e la data stanno in tabelle diverse: etichetta le tiene insieme.', 'Per un periodo si usa BETWEEN, con la prima e l’ultima data.', 'Per avere anche gli zero, prepara prima le news giuste in una sottoquery. Poi collegala a motivazione con LEFT JOIN.'],
        soluzioneSql: `SELECT m.nome, COUNT(f.id_news) AS numero
FROM motivazione m
LEFT JOIN (
  SELECT e.id_news, e.id_motivazione
  FROM etichetta e
  JOIN news n ON n.id_news = e.id_news
  JOIN topic t ON t.id_topic = e.id_topic
  WHERE e.result = 'Fake'
    AND t.nome = 'Medicina e Salute'
    AND n.data_pubblicazione
        BETWEEN '2024-01-01' AND '2024-12-31'
) f ON f.id_motivazione = m.id_motivazione
GROUP BY m.id_motivazione, m.nome;`,
        commento: '<p>La sottoquery sceglie le news giuste, il LEFT JOIN conserva tutte le motivazioni. Senza LEFT JOIN la query è più corta, ma le motivazioni mai usate non compaiono.</p>' },

      { id: 'qd', tipo: 'sql', modo: 'query', nome: 'Query d', dove: 'qd', nominativo: [0, 1],
        piano: [
          ['che cosa contare', 'Quali validazioni contano? Tutte o solo quelle di un certo giudizio?', 'qd'],
          ['quale data', 'La news ha una data di pubblicazione, l’etichetta ne ha altre due. Quale serve qui?'],
          ['quale periodo', 'Riprendi la tua ipotesi su «ultimo mese». Da quale giorno cominci a contare?'],
          ['come trovare il massimo', 'Prima un conteggio per ogni senior, poi il confronto. E se i primi sono due?'],
          ['scrivi e prova', 'Premi Esegui: esce un nome? Aggiungi per un momento il conteggio e controlla che sia il più alto.'] ],
        consegna: 'Nome e cognome del senior che ha validato più news <code>Fake</code> nell’ultimo mese. Nel database di prova oggi è il 19 giugno 2025.',
        tabelle: ['esperto', 'etichetta', 'news'],
        varianti: [
          { se: { pari: 'tutti' }, attesa: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)",
            accetta: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese in corso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese in corso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese in corso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese scorso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese scorso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese scorso: va bene, se lo scrivi tra le ipotesi." } ],
            diagnosi: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' GROUP BY e.id_senior) conteggi)", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Tu avevi deciso di mostrare tutti i primi: con che cosa puoi confrontare ogni conteggio?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Tu avevi deciso di mostrare tutti i primi: con che cosa puoi confrontare ogni conteggio?" } ] },
          { se: { pari: 'uno' }, attesa: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1",
            accetta: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Con un pari merito la tua query mostra più di un nome. Tu avevi deciso di mostrarne uno solo." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese in corso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese in corso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese in corso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese scorso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese scorso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese scorso: va bene, se lo scrivi tra le ipotesi." } ],
            diagnosi: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' GROUP BY e.id_senior) conteggi)", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." } ],
            soluzioneSql: `SELECT s.nome, s.cognome
FROM etichetta e
JOIN esperto s ON s.id_esperto = e.id_senior
WHERE e.result = 'Fake'
  AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
GROUP BY s.id_esperto, s.nome, s.cognome
ORDER BY COUNT(*) DESC
LIMIT 1;`,
            commento: '<p>Segue la tua ipotesi: con un pari merito compare un solo nome. Per mostrarli tutti dovresti confrontare ogni conteggio con il massimo.</p>' },
          { se: { periodo: 'mobile' }, attesa: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)",
            accetta: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Va bene, se lo scrivi tra le ipotesi." } ],
            diagnosi: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' GROUP BY e.id_senior) conteggi)", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese in corso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese in corso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese in corso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese scorso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese scorso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese scorso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." } ] },
          { se: { periodo: 'mobile', pari: 'tutti' }, attesa: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)",
            accetta: [],
            diagnosi: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' GROUP BY e.id_senior) conteggi)", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Tu avevi deciso di mostrare tutti i primi: con che cosa puoi confrontare ogni conteggio?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Tu avevi deciso di mostrare tutti i primi: con che cosa puoi confrontare ogni conteggio?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese in corso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese in corso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese in corso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese scorso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese scorso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese scorso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." } ] },
          { se: { periodo: 'mobile', pari: 'uno' }, attesa: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1",
            accetta: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Con un pari merito la tua query mostra più di un nome. Tu avevi deciso di mostrarne uno solo." } ],
            diagnosi: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' GROUP BY e.id_senior) conteggi)", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese in corso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese in corso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese in corso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese scorso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese scorso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese scorso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi." } ],
            soluzioneSql: `SELECT s.nome, s.cognome
FROM etichetta e
JOIN esperto s ON s.id_esperto = e.id_senior
WHERE e.result = 'Fake'
  AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
GROUP BY s.id_esperto, s.nome, s.cognome
ORDER BY COUNT(*) DESC
LIMIT 1;`,
            commento: '<p>Segue la tua ipotesi: con un pari merito compare un solo nome. Per mostrarli tutti dovresti confrontare ogni conteggio con il massimo.</p>' },
          { se: { periodo: 'corso' }, attesa: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)",
            accetta: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Va bene, se lo scrivi tra le ipotesi." } ],
            diagnosi: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' GROUP BY e.id_senior) conteggi)", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese scorso, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese scorso, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese scorso, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." } ],
            soluzioneSql: `SELECT s.nome, s.cognome
FROM etichetta e
JOIN esperto s ON s.id_esperto = e.id_senior
WHERE e.result = 'Fake'
  AND DATE_FORMAT(e.data_validazione,'%Y-%m')
      = DATE_FORMAT(CURDATE(),'%Y-%m')
GROUP BY s.id_esperto, s.nome, s.cognome
HAVING COUNT(*) = (
  SELECT MAX(numero)
  FROM (SELECT COUNT(*) AS numero
        FROM etichetta e
        WHERE e.result = 'Fake'
          AND DATE_FORMAT(e.data_validazione,'%Y-%m')
            = DATE_FORMAT(CURDATE(),'%Y-%m')
        GROUP BY e.id_senior) AS conteggi
);` },
          { se: { periodo: 'corso', pari: 'tutti' }, attesa: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)",
            accetta: [],
            diagnosi: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' GROUP BY e.id_senior) conteggi)", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Tu avevi deciso di mostrare tutti i primi: con che cosa puoi confrontare ogni conteggio?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Tu avevi deciso di mostrare tutti i primi: con che cosa puoi confrontare ogni conteggio?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese scorso, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese scorso, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese scorso, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." } ],
            soluzioneSql: `SELECT s.nome, s.cognome
FROM etichetta e
JOIN esperto s ON s.id_esperto = e.id_senior
WHERE e.result = 'Fake'
  AND DATE_FORMAT(e.data_validazione,'%Y-%m')
      = DATE_FORMAT(CURDATE(),'%Y-%m')
GROUP BY s.id_esperto, s.nome, s.cognome
HAVING COUNT(*) = (
  SELECT MAX(numero)
  FROM (SELECT COUNT(*) AS numero
        FROM etichetta e
        WHERE e.result = 'Fake'
          AND DATE_FORMAT(e.data_validazione,'%Y-%m')
            = DATE_FORMAT(CURDATE(),'%Y-%m')
        GROUP BY e.id_senior) AS conteggi
);` },
          { se: { periodo: 'corso', pari: 'uno' }, attesa: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1",
            accetta: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Con un pari merito la tua query mostra più di un nome. Tu avevi deciso di mostrarne uno solo." } ],
            diagnosi: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' GROUP BY e.id_senior) conteggi)", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese scorso, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese scorso, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese scorso, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi." } ],
            soluzioneSql: `SELECT s.nome, s.cognome
FROM etichetta e
JOIN esperto s ON s.id_esperto = e.id_senior
WHERE e.result = 'Fake'
  AND DATE_FORMAT(e.data_validazione,'%Y-%m')
      = DATE_FORMAT(CURDATE(),'%Y-%m')
GROUP BY s.id_esperto, s.nome, s.cognome
ORDER BY COUNT(*) DESC
LIMIT 1;`,
            commento: '<p>Segue la tua ipotesi: con un pari merito compare un solo nome. Per mostrarli tutti dovresti confrontare ogni conteggio con il massimo.</p>' },
          { se: { periodo: 'scorso' }, attesa: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)",
            accetta: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Va bene, se lo scrivi tra le ipotesi." } ],
            diagnosi: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' GROUP BY e.id_senior) conteggi)", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese in corso, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese in corso, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese in corso, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." } ],
            soluzioneSql: `SELECT s.nome, s.cognome
FROM etichetta e
JOIN esperto s ON s.id_esperto = e.id_senior
WHERE e.result = 'Fake'
  AND DATE_FORMAT(e.data_validazione,'%Y-%m')
      = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m')
GROUP BY s.id_esperto, s.nome, s.cognome
HAVING COUNT(*) = (
  SELECT MAX(numero)
  FROM (SELECT COUNT(*) AS numero
        FROM etichetta e
        WHERE e.result = 'Fake'
          AND DATE_FORMAT(e.data_validazione,'%Y-%m')
            = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m')
        GROUP BY e.id_senior) AS conteggi
);` },
          { se: { periodo: 'scorso', pari: 'tutti' }, attesa: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)",
            accetta: [],
            diagnosi: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' GROUP BY e.id_senior) conteggi)", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Tu avevi deciso di mostrare tutti i primi: con che cosa puoi confrontare ogni conteggio?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Tu avevi deciso di mostrare tutti i primi: con che cosa puoi confrontare ogni conteggio?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese in corso, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese in corso, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese in corso, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." } ],
            soluzioneSql: `SELECT s.nome, s.cognome
FROM etichetta e
JOIN esperto s ON s.id_esperto = e.id_senior
WHERE e.result = 'Fake'
  AND DATE_FORMAT(e.data_validazione,'%Y-%m')
      = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m')
GROUP BY s.id_esperto, s.nome, s.cognome
HAVING COUNT(*) = (
  SELECT MAX(numero)
  FROM (SELECT COUNT(*) AS numero
        FROM etichetta e
        WHERE e.result = 'Fake'
          AND DATE_FORMAT(e.data_validazione,'%Y-%m')
            = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m')
        GROUP BY e.id_senior) AS conteggi
);` },
          { se: { periodo: 'scorso', pari: 'uno' }, attesa: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1",
            accetta: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Con un pari merito la tua query mostra più di un nome. Tu avevi deciso di mostrarne uno solo." } ],
            diagnosi: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' GROUP BY e.id_senior) conteggi)", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese in corso, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese in corso, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese in corso, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi." } ],
            soluzioneSql: `SELECT s.nome, s.cognome
FROM etichetta e
JOIN esperto s ON s.id_esperto = e.id_senior
WHERE e.result = 'Fake'
  AND DATE_FORMAT(e.data_validazione,'%Y-%m')
      = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m')
GROUP BY s.id_esperto, s.nome, s.cognome
ORDER BY COUNT(*) DESC
LIMIT 1;`,
            commento: '<p>Segue la tua ipotesi: con un pari merito compare un solo nome. Per mostrarli tutti dovresti confrontare ogni conteggio con il massimo.</p>' } ],
        attesa: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)",
        accetta: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Con un pari merito ne mostri uno solo, scelto a caso. Va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese in corso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese in corso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese in corso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY e.id_senior) conteggi)", m: "Hai contato il mese scorso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato il mese scorso: va bene, se lo scrivi tra le ipotesi." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' AND DATE_FORMAT(e.data_validazione,'%Y-%m') = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto DESC LIMIT 1", m: "Hai contato il mese scorso: va bene, se lo scrivi tra le ipotesi." } ],
        diagnosi: [
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.result='Fake' GROUP BY e.id_senior) conteggi)", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.result='Fake' GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato le validazioni di sempre: dove controlli la data?" },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome HAVING COUNT(*) = (SELECT MAX(numero) FROM (SELECT COUNT(*) AS numero FROM etichetta e WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY e.id_senior) conteggi)", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." },
          { sql: "SELECT s.cognome, s.nome FROM etichetta e JOIN esperto s ON s.id_esperto=e.id_senior WHERE e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY s.id_esperto, s.cognome, s.nome ORDER BY COUNT(*) DESC, s.id_esperto ASC LIMIT 1", m: "Hai contato tutte le validazioni, anche quelle di news vere e dubbie. La traccia parla solo di quelle fake." } ],
        aiuti: ['Comincia da una query più semplice: quante news fake ha validato ogni senior?', 'Il conteggio si fa per esperto, quindi serve un raggruppamento. Attento a due esperti con lo stesso cognome.', 'Per tenere solo i primi, confronta il conteggio di ogni gruppo con il massimo. HAVING filtra i gruppi.'],
        soluzioneSql: `SELECT s.nome, s.cognome
FROM etichetta e
JOIN esperto s ON s.id_esperto = e.id_senior
WHERE e.result = 'Fake'
  AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
GROUP BY s.id_esperto, s.nome, s.cognome
HAVING COUNT(*) = (
  SELECT MAX(numero)
  FROM (SELECT COUNT(*) AS numero
        FROM etichetta e
        WHERE e.result = 'Fake'
          AND e.data_validazione >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
        GROUP BY e.id_senior) AS conteggi
);`,
        commento: '<p>La sottoquery calcola il conteggio più alto, HAVING tiene chi lo raggiunge. Con <code>ORDER BY COUNT(*) DESC LIMIT 1</code> la query è più corta, ma con un pari merito mostra un solo nome.</p>' },

      { id: 'progetto', tipo: 'progetto', nome: 'Progetto web', guidata: true, unita: 'Passo', poi: 'Ora scrivi la pagina delle analisi.',
        consegna: 'Punto 5. Progetta il sito: prima le pagine, poi che cosa succede quando se ne apre una, infine controlli e risorse.',
        /* Passo 1: per ogni pagina, chi la usa. */
        destinatari: ['Junior', 'Tutti e due', 'Senior'],
        pagine: [
          { t: 'Accesso', d: 'Nome utente e password.', dove: 'esperto', guida: 'Chi deve farsi riconoscere prima di lavorare?',
            bene: 'Ogni etichetta deve dire chi l’ha scritta e chi l’ha validata: il sito deve riconoscere tutti.',
            ok: 'Tutti e due', no: 'Ogni etichetta deve dire chi l’ha scritta e chi l’ha validata: chi va riconosciuto?' },
          { t: 'Da etichettare', d: 'Le news che nessuno ha ancora classificato.', dove: 'provvisoria', guida: 'Chi lavora nella prima fase?',
            bene: 'La prima etichetta, provvisoria, spetta agli esperti junior.',
            ok: 'Junior', no: 'Rileggi le parole illuminate: chi effettua l’etichettatura provvisoria?' },
          { t: 'Scheda della news', d: 'Testo, fonte, contenuti multimediali e commenti.', dove: 'news', guida: 'Chi ha bisogno di leggere la notizia per giudicarla?',
            bene: 'Il junior la legge per classificare la notizia, il senior per controllare.',
            ok: 'Tutti e due', no: 'Si può classificare, o controllare, una notizia senza leggerla?' },
          { t: 'Da validare', d: 'Le news con un’etichetta provvisoria.', dove: 'validazione', guida: 'Chi lavora nella seconda fase?',
            bene: 'La validazione finale spetta agli esperti senior.',
            ok: 'Senior', no: 'Rileggi le parole illuminate: a chi spetta la validazione finale?' },
          { t: 'Conferma o correggi', d: 'L’etichetta del junior, da lasciare com’è o da cambiare.', dove: 'correzione', guida: 'Chi può lasciare invariata o correggere un’etichetta?',
            bene: 'Solo il senior può lasciare l’etichetta com’è o correggerla.',
            ok: 'Senior', no: 'Un junior può validare il proprio lavoro? Rileggi le parole illuminate.' },
          { t: 'Analisi', d: 'Quante news fake, per topic e per motivazione.', dove: 'analisi', guida: 'Il testo dice a chi servono le analisi?',
            bene: 'La traccia non limita chi le legge, e sono utili a tutti gli esperti.',
            ok: 'Tutti e due', accetta: { 'Senior': 'Va bene: la traccia non dice chi le legge. Scrivilo tra le ipotesi.' }, no: 'I senior hanno chiuso il lavoro: perché proprio loro non dovrebbero vedere i risultati?' }
        ],
        /* Passo 2: nell’ordine giusto; «no» compare quando a quel posto c’è un altro passaggio. */
        titoloPassaggi: 'Rossi sceglie un topic e un periodo e chiede l’analisi. Che cosa succede, in ordine?',
        dovePassaggi: 'modulo',
        passaggi: [
          { t: 'Il browser manda al server il topic e le due date', no: 'Rossi ha appena premuto il pulsante: chi fa la prima mossa?' },
          { t: 'Il server controlla che Rossi abbia fatto il login', no: 'Appena arriva la richiesta, che cosa deve sapere il server di chi la manda?' },
          { t: 'Il server controlla che il topic e le date siano validi', no: 'Ora il server sa chi è. Che cosa deve controllare di quello che ha ricevuto?' },
          { t: 'Il server manda la query al database', no: 'I controlli sono finiti: da dove arrivano i numeri?' },
          { t: 'Il database restituisce le motivazioni con i conteggi', no: 'Il server ha fatto una domanda. Chi risponde?' },
          { t: 'Il server prepara la pagina e la manda al browser', no: 'I dati ci sono: chi li trasforma in una pagina?' }
        ],
        /* Passo 3 */
        domande: [
          { dove: 'risorse', guida: 'Il dataset è grande e gli esperti lavorano insieme, da posti diversi.',
            t: 'Dove metti il database?', opzioni: [
            { t: 'Su un server con copie di sicurezza, a cui si collega solo il server web', esito: 'ok', e: 'Tutti lavorano sugli stessi dati, e dal web nessuno arriva direttamente al database. Nell’elaborato indica anche i software: server web, linguaggio e DBMS.' },
            { t: 'Una copia sul computer di ogni esperto', esito: 'no', e: 'Due junior etichettano la stessa news su due copie diverse. Quale vale?' },
            { t: 'Su un server che il browser interroga direttamente', esito: 'no', e: 'Per farlo il browser dovrebbe conoscere la password del database. Chi altro potrebbe leggerla?' } ] },
          { dove: 'stati', guida: 'Due persone aprono la stessa news nello stesso momento.',
            t: 'Bianchi e Neri etichettano insieme la stessa news. Come eviti due etichette?', opzioni: [
            { t: 'Il database accetta una sola etichetta per news in ogni fase', esito: 'ok', e: 'Lo garantisce la chiave primaria. La pagina avvisa il secondo e gli propone un’altra news.' },
            { t: 'La pagina controlla prima di mostrare la news', esito: 'no', e: 'Quando i due la aprono, la news è ancora libera per entrambi. Che cosa succede quando salvano?' },
            { t: 'Vince chi salva per ultimo', esito: 'no', e: 'Il lavoro del primo sparisce, senza che lo sappia nessuno.' } ] },
          { dove: 'modulo', guida: 'Il topic e le date arrivano da fuori: potrebbero essere qualunque cosa.',
            t: 'Come metti nella query il topic e le date ricevuti dal modulo?', opzioni: [
            { t: 'Con i parametri della query preparata', esito: 'ok', e: 'I valori viaggiano separati dal comando: non possono trasformarsi in SQL.' },
            { t: 'Unendo la stringa SQL e i valori', esito: 'no', e: 'Chi scrive un pezzo di SQL al posto della data può cambiare la tua query. Come si chiama questo attacco?' } ] },
          { dove: 'codice-web', guida: 'Rileggi le parole illuminate: tutte o una?',
            t: 'Il punto 6 elenca tre funzionalità. Quante ne sviluppi?', opzioni: [
            { t: 'Una sola, completa', esito: 'ok', e: 'Per esempio la c, che riusa la query c. È quella che scrivi nella prossima attività.' },
            { t: 'Tutte e tre, in breve', esito: 'no', e: 'La traccia ne chiede una. Tre pagine incomplete valgono meno di una che funziona.' } ] }
        ],
        aiuti: ['Per ogni pagina chiediti: chi la apre, e in quale fase del lavoro?', 'Segui il viaggio di una richiesta: browser, server, database e ritorno.', 'Il punto 5 chiede anche hardware e software: server, rete, sistema operativo, server web, linguaggio, DBMS.'] },

      { id: 'pagina', tipo: 'php', nome: 'Pagina PHP', dove: 'modulo',
        piano: [
          ['chi sta chiedendo', 'Come sai che è un esperto e che ha fatto il login? E se non lo è, che cosa rispondi?'],
          ['la prima volta', 'Quando la pagina si apre non è ancora stato scelto niente. Che cosa mostri?'],
          ['che cosa arriva', 'Topic e date sono nell’indirizzo e chiunque può cambiarli. Quali valori accetti?'],
          ['la query', 'La query c l’hai già scritta. Che cosa cambia da una richiesta all’altra?'],
          ['che cosa mostrare', 'Quali colonne? E se il nome di un topic contenesse un pezzo di HTML?'],
          ['prova', 'Esegui la pagina con ognuna delle richieste qui sopra, poi premi Verifica.'] ], pagina: 'analisi.php',
        consegna: 'Punto 6, funzionalità c. Scrivi analisi.php: un modulo con topic e periodo e, sotto, le news fake per motivazione. Riceve «topic» (l’id), «dal» e «al» nell’indirizzo; dopo il login l’id è in $_SESSION[\'id_esperto\'].',
        casi: [
          { t: 'Prima apertura', d: 'Rossi apre la pagina e non ha ancora scelto niente', get: {}, sessione: { id_esperto: 1 } },
          { t: 'Medicina, 2024', d: 'Rossi chiede Medicina e Salute per tutto il 2024', get: { topic: '2', dal: '2024-01-01', al: '2024-12-31' }, sessione: { id_esperto: 1 } },
          { t: 'Senza login', d: 'Qualcuno apre la pagina senza login', get: { topic: '2', dal: '2024-01-01', al: '2024-12-31' } },
          { t: 'Data errata', d: 'Rossi manda una data che non esiste', get: { topic: '2', dal: 'ieri', al: '2024-12-31' }, sessione: { id_esperto: 1 } }
        ],
        prove: [
          { t: 'Medicina, 2024', get: { topic: '2', dal: '2024-01-01', al: '2024-12-31' }, sessione: { id_esperto: 1 }, righe: [['contenuto fabbricato', '2'], ['contenuto manipolato', '0'], ['contenuto diffuso da impostori', '0'], ['falso contesto', '1'], ['contenuto ingannevole', '0'], ['falsa connessione', '0'], ['satira o parodia', '0']], facoltative: ['contenuto manipolato', 'contenuto diffuso da impostori', 'contenuto ingannevole', 'falsa connessione', 'satira o parodia'] },
          { t: 'Politica, 2025', get: { topic: '1', dal: '2025-01-01', al: '2025-06-30' }, sessione: { id_esperto: 3 }, righe: [['contenuto fabbricato', '1'], ['contenuto manipolato', '1'], ['falsa connessione', '0']], facoltative: ['falsa connessione'] },
          { t: 'Con altri dati', variante: true, get: { topic: '2', dal: '2024-01-01', al: '2024-12-31' }, sessione: { id_esperto: 1 }, righe: [['contenuto fabbricato', '3'], ['contenuto diffuso da impostori', '1'], ['falso contesto', '1'], ['contenuto ingannevole', '1']] },
          { t: 'Prima apertura', get: {}, sessione: { id_esperto: 1 }, cerca: ['<form', 'Politica', 'Cultura'], m: 'Quando la pagina si apre senza richieste deve mostrare il modulo, con i topic presi dal database.' },
          { t: 'Senza login', get: { topic: '2', dal: '2024-01-01', al: '2024-12-31' }, vieta: ['contenuto fabbricato', 'falso contesto', 'Politica'], m: 'Senza login la pagina mostra comunque i dati. Che cosa controlli prima di tutto?', rifiuta: 'Senza login rispondi con il codice 401, oppure rimanda alla pagina di accesso.' },
          { t: 'Data errata', get: { topic: '2', dal: 'ieri', al: '2024-12-31' }, sessione: { id_esperto: 1 }, rifiuta: 'Con una data sbagliata la pagina risponde come se fosse tutto a posto: usa un codice come 400 e un messaggio.' },
          { t: 'Dato manomesso', attacco: true, get: { topic: '2\'', dal: '2024-01-01', al: '2024-12-31' }, sessione: { id_esperto: 1 }, m: 'Un apice nel numero del topic rompe la query: quel valore entra nel testo SQL. Tienilo separato dal comando.' },
          { t: 'Dato manomesso', attacco: true, get: { topic: '2', dal: '2024-01-01\'', al: '2024-12-31' }, sessione: { id_esperto: 1 }, m: 'Un apice nella data rompe la query: quel valore entra nel testo SQL. Tienilo separato dal comando.' },
          { t: 'Topic con un tag', sql: "UPDATE topic SET nome='<u>Politica</u>' WHERE id_topic=1;", get: {}, sessione: { id_esperto: 1 }, grezzo: '<u>Politica', m: 'Se il nome di un topic contiene un tag, il browser lo esegue. Prima di stamparlo passalo a htmlspecialchars.' },
          { t: 'Data con un tag', get: { topic: '2', dal: '"><u>ciao</u>', al: '2024-12-31' }, sessione: { id_esperto: 1 }, grezzo: '<u>ciao', m: 'La pagina rimanda indietro la data ricevuta così com’è: un tag verrebbe eseguito. Passala a htmlspecialchars.' }
        ],
        messaggi: {
          manca: 'nella pagina mancano motivazioni che hanno news fake. Controlla i collegamenti tra le tabelle e i parametri.',
          valori: 'accanto a ogni motivazione deve esserci il numero di news fake di quel topic, in quel periodo.',
          facoltative: 'Mancano le motivazioni con zero news. La traccia dice «ogni singola motivazione»: mostrale con 0.',
          ok: 'La pagina mostra il modulo e i numeri giusti, protegge i dati e resiste ai valori manomessi.'
        },
        aiuti: ['La stessa pagina fa due cose: mostra il modulo e, se è arrivata una scelta, anche il risultato.', 'La query c l’hai già scritta: qui il topic e le due date diventano parametri.', 'L’ordine: sessione, connessione, controllo dei parametri, elenco dei topic, modulo, query, tabella HTML. Per la connessione usa new PDO(...) come sul tuo computer: qui risponde il database di prova.'],
        soluzioneCodice: `<?php
// analisi.php?topic=2&dal=2024-01-01&al=2024-12-31
session_start();
if (!isset($_SESSION['id_esperto'])) {
    http_response_code(401);
    exit('Accesso richiesto');
}
$pdo = new PDO('mysql:host=localhost;dbname=news;charset=utf8mb4',
    'utente', 'password', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);

function dataValida($testo) {
    $d = DateTime::createFromFormat('Y-m-d', $testo);
    return $d && $d->format('Y-m-d') === $testo;
}

// La prima volta non arriva niente: si mostra solo il modulo
$richiesta = isset($_GET['topic']);
$topic = filter_input(INPUT_GET, 'topic', FILTER_VALIDATE_INT);
$dal = (string) filter_input(INPUT_GET, 'dal');
$al = (string) filter_input(INPUT_GET, 'al');
if ($richiesta && (!$topic || !dataValida($dal)
        || !dataValida($al) || $dal > $al)) {
    http_response_code(400);
    exit('Topic o periodo non validi');
}

$righe = [];
if ($richiesta) {
    $query = $pdo->prepare("SELECT m.nome, COUNT(f.id_news) AS numero
        FROM motivazione m
        LEFT JOIN (
            SELECT e.id_news, e.id_motivazione
            FROM etichetta e
            JOIN news n ON n.id_news = e.id_news
            WHERE e.result = 'Fake' AND e.id_topic = ?
              AND n.data_pubblicazione BETWEEN ? AND ?
        ) f ON f.id_motivazione = m.id_motivazione
        GROUP BY m.id_motivazione, m.nome
        ORDER BY numero DESC, m.nome");
    $query->execute([$topic, $dal, $al]);
    $righe = $query->fetchAll();
}
$elenco = $pdo->query('SELECT id_topic, nome FROM topic ORDER BY nome');
?>
<form>
  <label>Topic
    <select name="topic" required>
      <?php foreach ($elenco as $t): ?>
      <option value="<?= $t['id_topic'] ?>"
        <?= $t['id_topic'] == $topic ? 'selected' : '' ?>>
        <?= htmlspecialchars($t['nome']) ?></option>
      <?php endforeach; ?>
    </select>
  </label>
  <label>Dal <input type="date" name="dal" required
    value="<?= htmlspecialchars($dal) ?>"></label>
  <label>al <input type="date" name="al" required
    value="<?= htmlspecialchars($al) ?>"></label>
  <button>Mostra</button>
</form>
<?php if ($richiesta): ?>
<table>
  <tr><th>Motivazione</th><th>News fake</th></tr>
  <?php foreach ($righe as $riga): ?>
  <tr>
    <td><?= htmlspecialchars($riga['nome']) ?></td>
    <td><?= $riga['numero'] ?></td>
  </tr>
  <?php endforeach; ?>
</table>
<?php endif; ?>`,
        commento: '<p>Qui la pagina gira su un database di prova. Sul server cambi solo i dati della connessione. La data nel modulo la controlla anche il browser, ma il server deve rifarlo: l’indirizzo si può scrivere a mano.</p>' }
    ]},

    { nome: 'Consigli', attivita: [
      { id: 'quesiti', tipo: 'quesiti', nome: 'Scegli i quesiti', quanti: 2, guidata: true, unita: 'Quesito',
        guida: 'Leggilo tutto e conta quante cose chiede. Poi di’ con sincerità come ti senti.',
        sento: ['Lo so fare', 'Ho dubbi', 'Non saprei iniziare'],
        consegna: 'Nella seconda parte se ne svolgono due su quattro. Leggili tutti, poi scegli.',
        voci: [
          { n: 'I', testo: 'In relazione al tema presentato nella prima parte, si ipotizzi che la società abbia la necessità di monitorare ciascuna delle due fasi dell’etichettatura. Si discutano le possibili modifiche da apportare alle funzionalità della piattaforma per tracciare il numero di news etichettate giornalmente da parte di ciascun esperto e il tempo complessivamente impiegato da ciascun gruppo di esperti (junior e senior) per completare l’etichettatura dell’intero dataset.',
            t: 'Monitorare il lavoro e il tempo degli esperti', c: 'Chiede due misure diverse: news al giorno per esperto e tempo totale per gruppo. Controlla se le tue date bastano: per il tempo servono anche inizio e fine.' },
          { n: 'II', testo: 'In relazione al tema presentato nella prima parte, si ipotizzi di voler tenere traccia dei possibili cambiamenti effettuati dagli esperti senior rispetto alle etichettature inizialmente inserite dagli esperti junior. Si descrivano le modifiche da apportare alla base di dati per tale esigenza.',
            t: 'Tenere traccia delle correzioni dei senior', c: 'Breve se il tuo schema è chiaro: chiede solo le modifiche al database. Dipende dalla tua prima ipotesi: se conservi già le due etichette, spiega che la risposta è lì.' },
          { n: 'III', testo: 'Si ipotizzi che per accedere ad un sito web, oltre alle classiche credenziali username e password, si voglia aggiungere un ulteriore livello di verifica dell’utente (autenticazione a due fattori). Si descriva una possibile struttura della tabella degli utenti che permetta di supportare tale modalità di autenticazione. Si descrivano inoltre i passaggi fondamentali che il codice di autenticazione, scritto con linguaggi lato server, dovrà compiere per consentire l’accesso al sito web.',
            t: 'Autenticazione a due fattori: tabella e passaggi', c: 'Non dipende dalla prima parte. Chiede due cose: la tabella e i passaggi in ordine. Non dimenticare che il codice scade e che i tentativi vanno limitati.' },
          { n: 'IV', testo: 'Un database relazionale prevede l’accesso condiviso e contemporaneo da parte di più utenti attraverso la rete. Si illustrino le possibili problematiche che possono incidere sulla integrità e la consistenza dei dati e attraverso quali misure e soluzioni sia possibile prevenirle.',
            t: 'Accessi contemporanei, integrità e consistenza', c: 'È teoria: transazioni, blocchi, vincoli, permessi e copie di sicurezza. Rischio tipico: restare sul generico. Per ogni problema porta un esempio e la sua soluzione.' }
        ],
        aiuti: ['Leggi tutti e quattro i quesiti prima di iniziare la prima parte: i primi due riusano il tuo schema.', 'Conta quante cose chiede ogni quesito: tabella, passaggi, spiegazione, esempi.', 'Un quesito di teoria e uno pratico bilanciano il rischio.'] },
      { id: 'tempo', tipo: 'tempo', nome: 'Il tempo',
        piano: [
          ['parti dalla fine', 'Quanto tieni per rileggere? Fissalo subito: è la prima cosa che si sacrifica.'],
          ['la parte che regge le altre', 'Se sbagli qui, sbagli anche dopo. Qual è? Dalle abbastanza minuti.'],
          ['distribuisci il resto', 'In quale parte sei più lento? Arriva a 6 ore, poi premi Verifica.'] ],
        consegna: 'Hai 6 ore. Distribuisci i minuti e verifica se il piano regge.',
        voci: [
          { t: 'Lettura e scelta dei quesiti', v: 25, min: 15, m: 'La premessa è lunga: con meno di 15 minuti rischi di scoprire tardi una richiesta.' },
          { t: 'Analisi e schema E-R', v: 65, min: 45, m: 'Lo schema regge tutto il resto: un errore qui si ripete in tabelle e query.' },
          { t: 'Schema logico', v: 30, min: 15, m: 'Lo schema logico è un punto a parte della traccia: non saltarlo.' },
          { t: 'Tabelle e query SQL', v: 70, min: 45, m: 'Tabelle e quattro query in meno di 45 minuti sono poche per controllarle.' },
          { t: 'Applicazione web', v: 70, min: 45, m: 'Il punto 5 chiede progetto e risorse, il punto 6 il codice.' },
          { t: 'Due quesiti', v: 70, min: 50, m: 'I quesiti da svolgere sono due: calcola almeno 25 minuti ciascuno.' },
          { t: 'Rilettura', v: 30, min: 15, m: 'Lascia almeno 15 minuti per rileggere: è il momento in cui si trovano le richieste dimenticate.' }
        ],
        aiuti: ['Parti dalla rilettura: è la prima voce che si sacrifica, quindi fissala subito.', 'Se una query non riesce, scrivi la struttura e vai avanti. Ci torni alla fine.', 'I minuti proposti nella soluzione sono un esempio, non una regola.'] },
      { id: 'valuta', tipo: 'valuta', nome: 'Rileggi il lavoro', guidata: true, unita: 'Indicatore',
        guida: 'Pensa a questa prova, non a come vai di solito. Che cosa risponderesti alla commissione?',
        consegna: 'La commissione valuta la prova con quattro indicatori. Dove pensi di essere?',
        livelli: ['Da rivedere', 'Quasi', 'Sicuro'],
        voci: [
          { t: 'Conoscenze',
            prova: 'Spiega a voce, in un minuto, la differenza tra JOIN e LEFT JOIN.',
            p: 4, d: 'So spiegare chiavi, vincoli, forme normali e tipi di JOIN che ho usato.', c: 'Riprendi le lezioni di SQL sui punti in cui hai aperto più aiuti.' },
          { t: 'Analisi del caso e scelte', dove: 'ipotesi',
            prova: 'Apri il Riepilogo e rileggi le tue ipotesi: in ognuna c’è il perché?',
            p: 6, d: 'Ogni ipotesi è scritta e motivata, e lo schema la rispetta.', c: 'Torna a «Le tue ipotesi»: per ognuna aggiungi un «perché».' },
          { t: 'Completezza e correttezza', dove: 'er',
            prova: 'Scorri la traccia dal punto 1 al punto 6: sai dire dove hai risposto a ognuno?',
            p: 6, d: 'Ho risposto a tutti i punti da 1 a 6 e le query danno il risultato atteso.', c: 'Rileggi i punti da 1 a 6 nella traccia e spunta quelli davvero completi.' },
          { t: 'Capacità di argomentare', dove: 'motivato',
            prova: 'Racconta il tuo schema E-R a voce, senza guardarlo. Ti fermi da qualche parte?',
            p: 4, d: 'Chi legge capisce le mie scelte senza chiedermi nulla.', c: 'Fai leggere le tue ipotesi a un compagno: se ti fa domande, manca un pezzo.' }
        ],
        aiuti: ['I punti in gioco sono 20 in tutto. Dieci riguardano argomentazione e scelte motivate.', 'Rileggi come se fossi la commissione: che cosa chiederesti all’orale?', 'Copia il riepilogo e confrontalo con quello di un compagno.'] }
    ]}
  ],

  schemaSql: `
CREATE TABLE fonte (id_fonte INTEGER PRIMARY KEY, tipologia VARCHAR(40) NOT NULL, nome VARCHAR(80), dominio VARCHAR(120) NOT NULL);
CREATE TABLE topic (id_topic INTEGER PRIMARY KEY, nome VARCHAR(40) NOT NULL UNIQUE);
CREATE TABLE motivazione (id_motivazione INTEGER PRIMARY KEY, nome VARCHAR(60) NOT NULL UNIQUE);
CREATE TABLE esperto (id_esperto INTEGER PRIMARY KEY, nome VARCHAR(50) NOT NULL, cognome VARCHAR(50) NOT NULL, ruolo VARCHAR(10) NOT NULL CHECK (ruolo IN ('junior','senior')));
CREATE TABLE news (id_news INTEGER PRIMARY KEY, titolo VARCHAR(200), data_pubblicazione DATE NOT NULL, url VARCHAR(500) NOT NULL, id_fonte INT NOT NULL REFERENCES fonte(id_fonte));
INSERT INTO fonte VALUES (1,'giornale online','Il Corriere del Borgo','borgo.esempio.it'),(2,'blog','NotizieLampo','lampo.esempio.it'),(3,'social media','PiazzaChat','piazzachat.esempio.it');
INSERT INTO topic VALUES (1,'Politica'),(2,'Medicina e Salute'),(3,'Sport'),(4,'Cultura');
INSERT INTO motivazione VALUES (1,'contenuto fabbricato'),(2,'contenuto manipolato'),(3,'contenuto diffuso da impostori'),(4,'falso contesto'),(5,'contenuto ingannevole'),(6,'falsa connessione'),(7,'satira o parodia');
INSERT INTO esperto VALUES (1,'Mario','Rossi','senior'),(2,'Giuseppe','Verdi','senior'),(3,'Anna','Bianchi','junior'),(4,'Luca','Neri','junior');
INSERT INTO news VALUES
(1,'Il sindaco regala un’auto a chi vota','2025-05-10','https://lampo.esempio.it/1',2),
(2,'Il discorso tagliato del ministro','2025-03-02','https://piazzachat.esempio.it/2',3),
(3,'La tisana che cura tutto','2024-12-05','https://piazzachat.esempio.it/3',3),
(4,'Il farmaco segreto','2024-10-15','https://lampo.esempio.it/4',2),
(5,'Ospedale vuoto, la foto','2024-08-20','https://piazzachat.esempio.it/5',3),
(6,'Aboliti gli esami','2024-03-20','https://lampo.esempio.it/6',2),
(7,'Il limone batte l’influenza','2023-11-05','https://lampo.esempio.it/7',2),
(8,'La squadra gioca sulla Luna','2025-04-14','https://piazzachat.esempio.it/8',3),
(9,'Apre la nuova biblioteca','2025-02-11','https://borgo.esempio.it/9',1),
(10,'Vince la squadra di casa','2025-01-20','https://borgo.esempio.it/10',1),
(11,'Dormire di più fa bene','2025-02-20','https://borgo.esempio.it/11',1),
(12,'Torna il festival del libro','2024-11-02','https://borgo.esempio.it/12',1),
(13,'Restaurata la torre','2025-03-15','https://borgo.esempio.it/13',1),
(14,'Rinviata la maratona','2025-03-28','https://borgo.esempio.it/14',1),
(15,'Approvato il bilancio','2025-05-30','https://borgo.esempio.it/15',1),
(16,'La città che non dorme','2025-06-12','https://lampo.esempio.it/16',2),
(17,'Il nuovo stadio','2025-06-14','https://piazzachat.esempio.it/17',3);`,
  /* Aggiunte allo schema base per le query (nell'attività «Tabelle» le scrive lo studente). */
  datiQuery: `
INSERT INTO etichetta VALUES
(1,1,'Fake',1,'Nessun atto lo conferma',3,'2025-05-20',1,'2025-06-02'),
(2,1,'Fake',2,'Il video originale è più lungo',4,'2025-05-22',1,'2025-06-05'),
(3,2,'Fake',1,'Nessuno studio citato',3,'2025-05-19',1,'2025-05-28'),
(4,2,'Fake',1,'Il farmaco non esiste',4,'2025-04-28',2,'2025-05-05'),
(5,2,'Fake',4,'La foto è di dieci anni prima',3,'2025-04-29',2,'2025-05-08'),
(6,1,'Fake',6,'Il titolo non corrisponde al testo',4,'2025-04-02',2,'2025-04-12'),
(7,2,'Fake',1,'Dati inventati',3,'2025-03-03',2,'2025-03-11'),
(8,3,'Fake',7,'Pagina satirica',4,'2025-06-01',2,'2025-06-10'),
(9,4,'Vera',NULL,NULL,3,'2025-06-03',2,'2025-06-12'),
(10,3,'Vera',NULL,NULL,4,'2025-06-04',2,'2025-06-13'),
(11,2,'Dubbia',NULL,NULL,3,'2025-06-05',2,'2025-06-15'),
(12,4,'Vera',NULL,NULL,4,'2025-04-10',1,'2025-04-20'),
(13,4,'Vera',NULL,NULL,3,'2025-04-30',1,'2025-05-06'),
(14,3,'Vera',NULL,NULL,4,'2025-04-30',1,'2025-05-07'),
(15,1,'Vera',NULL,NULL,3,'2025-06-16',NULL,NULL);
INSERT INTO contenuto VALUES (1,1,'immagine','https://lampo.esempio.it/1.jpg'),(2,3,'video','https://piazzachat.esempio.it/3.mp4'),(3,3,'audio','https://piazzachat.esempio.it/3.mp3');`,
  /* Secondo controllo con dati diversi: smaschera le risposte scritte a mano, i cognomi uguali e i pari merito. */
  varianteSql: `
INSERT INTO topic VALUES (5,'Economia');
INSERT INTO esperto VALUES (5,'Paolo','Rossi','senior'),(6,'Elena','Gallo','senior'),(7,'Sara','Conti','senior');
INSERT INTO news VALUES
(18,'News di controllo 1','2025-01-08','https://borgo.esempio.it/18',1),
(19,'News di controllo 2','2024-09-09','https://lampo.esempio.it/19',2),
(20,'News di controllo 3','2024-05-06','https://piazzachat.esempio.it/20',3),
(21,'News di controllo 4','2024-11-11','https://borgo.esempio.it/21',1),
(22,'News di controllo 5','2024-07-07','https://lampo.esempio.it/22',2),
(23,'News di controllo 6','2023-10-10','https://piazzachat.esempio.it/23',3),
(24,'News di controllo 7','2024-12-12','https://borgo.esempio.it/24',1),
(25,'News di controllo 8','2025-02-02','https://lampo.esempio.it/25',2),
(26,'News di controllo 9','2023-05-05','https://piazzachat.esempio.it/26',3),
(27,'News di controllo 10','2025-06-01','https://borgo.esempio.it/27',1),
(28,'News di controllo 11','2025-04-04','https://lampo.esempio.it/28',2),
(29,'News di controllo 12','2024-10-10','https://piazzachat.esempio.it/29',3),
(30,'News di controllo 13','2024-02-02','https://borgo.esempio.it/30',1),
(31,'News di controllo 14','2025-03-03','https://lampo.esempio.it/31',2),
(32,'News di controllo 15','2024-11-20','https://piazzachat.esempio.it/32',3),
(33,'News di controllo 16','2025-05-15','https://borgo.esempio.it/33',1),
(34,'News di controllo 17','2025-04-11','https://lampo.esempio.it/34',2),
(35,'News di controllo 18','2025-04-12','https://piazzachat.esempio.it/35',3),
(36,'News di controllo 19','2025-04-13','https://borgo.esempio.it/36',1),
(37,'News di controllo 20','2025-04-12','https://lampo.esempio.it/37',2),
(38,'News di controllo 21','2025-04-13','https://piazzachat.esempio.it/38',3),
(39,'News di controllo 22','2025-04-14','https://borgo.esempio.it/39',1);
INSERT INTO etichetta VALUES
(18,4,'Fake',3,'Nota di controllo',3,'2025-05-01',1,'2025-05-03'),
(19,1,'Fake',5,'Nota di controllo',4,'2025-05-01',1,'2025-05-25'),
(20,2,'Fake',1,'Nota di controllo',3,'2025-05-01',2,'2025-05-03'),
(21,2,'Fake',3,'Nota di controllo',4,'2025-05-01',5,'2025-06-03'),
(22,2,'Fake',5,'Nota di controllo',3,'2025-05-01',5,'2025-06-07'),
(23,3,'Fake',4,'Nota di controllo',4,'2025-05-01',5,'2025-06-11'),
(24,4,'Fake',2,'Nota di controllo',3,'2025-05-01',6,'2025-05-03'),
(25,3,'Fake',6,'Nota di controllo',4,'2025-05-01',6,'2025-05-09'),
(26,1,'Fake',1,'Nota di controllo',3,'2025-05-01',6,'2025-05-25'),
(27,1,'Fake',7,'Nota di controllo',4,'2025-05-01',6,'2025-06-03'),
(28,5,'Fake',2,'Nota di controllo',3,'2025-05-01',6,'2025-06-07'),
(29,5,'Fake',1,'Nota di controllo',4,'2025-05-01',6,'2025-06-11'),
(30,5,'Fake',5,'Nota di controllo',3,'2025-05-01',7,'2025-05-03'),
(31,3,'Fake',3,'Nota di controllo',4,'2025-05-01',7,'2025-06-03'),
(32,1,'Fake',4,'Nota di controllo',3,'2025-05-01',7,'2025-06-07'),
(33,5,'Fake',6,'Nota di controllo',4,'2025-05-01',7,'2025-06-11'),
(34,2,'Dubbia',NULL,NULL,3,'2025-05-01',2,'2025-05-03'),
(35,3,'Vera',NULL,NULL,4,'2025-05-01',2,'2025-05-09'),
(36,4,'Vera',NULL,NULL,3,'2025-05-01',2,'2025-05-12'),
(37,3,'Dubbia',NULL,NULL,4,'2025-05-01',5,'2025-06-03'),
(38,4,'Vera',NULL,NULL,3,'2025-05-01',5,'2025-06-07'),
(39,5,'Vera',NULL,NULL,4,'2025-05-01',5,'2025-06-11');`
};
