/* Contenuti della prova. Qui non c'è codice del percorso: solo testo, risposte e controlli.
   Marcatori nel testo: {e:id|parole} entità, {a:…} attributo, {v:…} vincolo, {r:…} richiesta. */
(window.TRACCE = window.TRACCE || {})['informatica-2015'] = {
  id: 'informatica-2015',
  titolo: 'Informatica 2015',
  sottotitolo: 'Una community sugli eventi dal vivo',
  codice: 'M963',
  minuti: 360,
  oggi: '2015-06-18', // il giorno fermato nel database di prova: serve per «già svolti»
  fonte: 'Ministero dell’istruzione, dell’università e della ricerca, esame di Stato 2015, sessione ordinaria, codice M963.',

  testo: [
    { t: 'Si vuole realizzare una web community per condividere dati e commenti relativi a {e:evento|eventi dal vivo} di diverse {e:categoria|categorie}, ad esempio concerti, spettacoli teatrali, balletti, ecc. che si svolgono in Italia.' },
    { t: 'Gli {e:evento|eventi} vengono {v:inserisce|inseriti sul sistema} direttamente dai {e:membro|membri} stessi della community, che si registrano sul sito fornendo un {a:nickname|nickname}, {a:anagrafica|nome, cognome, indirizzo di e-mail} e {v:interessi|scegliendo una o più categorie} di eventi a cui sono interessati.' },
    { t: 'Ogni {e:membro|membro iscritto} riceve periodicamente per posta elettronica {r:newsletter|una newsletter}, emessa automaticamente dal sistema, che riporta gli eventi delle categorie da lui scelte, che si svolgeranno {v:settimana|nella settimana seguente} nel {a:provincia-utente|territorio provinciale dell’utente}.' },
    { t: 'I membri registrati possono interagire con la community sia inserendo i dati di un nuovo evento, per il quale occorre specificare {e:categoria|categoria}, {a:luogo|luogo di svolgimento}, {a:data|data}, {a:titolo|titolo dell’evento} e {e:artista|artisti coinvolti}, sia scrivendo {e:post|un post} con {a:commento|un commento} ed {a:voto|un voto} ({v:da-uno-a-cinque|da 1 a 5}) {v:su-evento|su un evento}.' },
    { t: 'Il sito della community offre {v:a-tutti|a tutti}, sia membri registrati sia utenti anonimi, la consultazione dei dati on line, tra cui:' },
    { t: '{r:elenco|visualizzazione degli eventi di un certo tipo} in ordine cronologico, con possibilità di {r:filtro|filtro per territorio di una specifica provincia}' },
    { t: 'visualizzazione di {r:tutti-commenti|tutti i commenti e voti} relativi ad un evento.' },
    { t: 'Il candidato, fatte le opportune {r:ipotesi|ipotesi aggiuntive}, sviluppi' },
    { n: '1.', t: 'un’{r:analisi|analisi della realtà di riferimento} individuando le possibili soluzioni e scelga quella che a suo {r:motivato|motivato giudizio} è la più idonea a rispondere alle specifiche indicate' },
    { n: '2.', t: 'uno {r:er|schema concettuale} della base di dati' },
    { n: '3.', t: 'uno {r:logico|schema logico} della base di dati' },
    { n: '4.', t: 'la {r:ddl|definizione in linguaggio SQL di un sottoinsieme} delle relazioni della base di dati in cui siano presenti alcune di quelle che contengono {r:vincoli|vincoli di integrità referenziale e/o vincoli di dominio}, laddove presenti' },
    { n: '5.', t: 'le seguenti interrogazioni espresse in linguaggio SQL:' },
    { n: 'a.', t: '{r:qa|elenco degli eventi già svolti}, in ordine alfabetico di provincia' },
    { n: 'b.', t: '{r:qb|elenco dei membri che non hanno mai inserito un commento}' },
    { n: 'c.', t: '{r:qc|per ogni evento il voto medio} ottenuto in ordine di categoria e titolo' },
    { n: 'd.', t: '{r:qd|i dati dell’utente che ha registrato il maggior numero di eventi}' },
    { n: '6.', t: 'il {r:progetto-web|progetto della pagina dell’interfaccia WEB} che permetta ad un utente registrato di svolgere le operazioni specificate' },
    { n: '7.', t: 'la codifica in un linguaggio a scelta di {r:codice-web|un segmento significativo dell’applicazione Web} che consente l’interazione con la base di dati.' }
  ],

  bersagli: {
    evento: 'Di che cosa si parla in questa community?',
    categoria: 'Come sono divisi concerti, spettacoli e balletti?',
    inserisce: 'Chi mette gli eventi sul sito? Quale verbo lo dice?',
    membro: 'Chi si registra sul sito?',
    nickname: 'Quale dato fa riconoscere una persona sul sito, senza usare il suo nome?',
    anagrafica: 'Quali altri dati si chiedono a chi si registra?',
    interessi: 'Chi si registra può indicare un solo interesse?',
    newsletter: 'Che cosa spedisce il sistema da solo?',
    settimana: 'Gli eventi spediti per email riguardano qualunque data?',
    'provincia-utente': 'Quale dato sulla persona serve per scegliere gli eventi vicini a lei? Era stato chiesto?',
    luogo: 'Quale dato dice dove andare?',
    data: 'Quale dato dice quando andare?',
    titolo: 'Come si chiama l’evento?',
    artista: 'Chi si esibisce? Può essere più di uno?',
    post: 'Che cosa scrive chi vuole dire la sua?',
    commento: 'Da quali due parti è formato un post?',
    voto: 'Da quali due parti è formato un post?',
    'da-uno-a-cinque': 'Quale regola limita i valori di un numero?',
    'su-evento': 'A che cosa si riferisce ogni post?',
    'a-tutti': 'Per leggere bisogna registrarsi?',
    elenco: 'Quale elenco deve offrire il sito, e in quale ordine?',
    filtro: 'Come si restringe l’elenco degli eventi?',
    'tutti-commenti': 'Che cosa si deve vedere aprendo un singolo evento?',
    ipotesi: 'Che cosa puoi aggiungere tu quando il testo non basta?',
    analisi: 'Qual è il primo prodotto da consegnare?',
    motivato: 'Basta scegliere una soluzione o devi anche spiegarla?',
    er: 'Quale disegno viene chiesto al punto 2?',
    logico: 'Che cosa viene subito dopo il disegno?',
    ddl: 'Il punto 4 chiede tutte le tabelle o una parte?',
    vincoli: 'Quali tabelle devono comparire per forza al punto 4?',
    qa: 'La prima interrogazione riguarda tutti gli eventi?',
    qb: 'Nella seconda interrogazione cerchi chi ha fatto qualcosa o chi non l’ha fatta?',
    qc: 'Nella terza interrogazione, quali eventi devono comparire?',
    qd: 'Nella quarta interrogazione, che cosa devi contare?',
    'progetto-web': 'Quale punto chiede di progettare e non di programmare?',
    'codice-web': 'Quale punto chiede codice che parla con il database?'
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
          { t: 'Evento', dove: 'evento', guida: 'Quante informazioni dà il testo su un evento? Si può contare?',
            bene: 'Ha titolo, data, luogo e categoria, e intorno a lui gira tutta la community.',
            ok: 'Entità', no: 'Ha un titolo, una data e un luogo: può essere solo una caratteristica di qualcos’altro?' },
          { t: 'Nickname', dove: 'nickname', guida: 'È qualcosa a sé o descrive una persona?',
            bene: 'È un dato del membro. Lo fa riconoscere sul sito, quindi non si deve ripetere.',
            ok: 'Attributo', no: 'È un singolo valore: di chi parla?' },
          { t: 'Inserire un evento', dove: 'inserisce', guida: 'È un verbo. Chi inserisce, e che cosa?',
            bene: 'Collega il membro agli eventi che ha registrato. Servirà nella query d.',
            ok: 'Associazione', no: 'È un verbo tra due oggetti che hai già trovato: quali?' },
          { t: 'Provincia dell’evento', dove: 'filtro', guida: 'Il testo dà altre informazioni sulla provincia, oltre al nome?',
            bene: 'Il testo ne usa solo il nome: descrive dove si svolge l’evento.',
            ok: 'Attributo', accetta: { 'Entità': 'Va bene, se vuoi un elenco controllato di province: così nessuno scrive «Milano» in tre modi diversi. Scrivilo tra le ipotesi.' }, no: 'È un nome che dice dove si svolge qualcosa: che cosa descrive?' },
          { t: 'Post', dove: 'post', guida: 'Quali dati contiene? A chi e a che cosa si collega?',
            bene: 'Ha un commento e un voto, e unisce chi lo scrive all’evento.',
            ok: 'Entità', accetta: { 'Associazione': 'È corretto: collega membro ed evento, con commento e voto come attributi. Qui lo trattiamo come entità perché ha dati propri.' }, no: 'Contiene un commento e un voto, e lo si può contare: di che cosa si tratta?' },
          { t: 'Scegliere le categorie', dove: 'interessi', guida: 'Chi sceglie? Quante ne può scegliere?',
            bene: 'Collega il membro alle categorie che gli interessano: una o più.',
            ok: 'Associazione', no: 'Una persona può scegliere più categorie: basta un solo valore accanto al suo nome?' },
          { t: 'Artista', dove: 'artista', guida: 'In un evento può essercene più di uno? E lo stesso può esibirsi in più eventi?',
            bene: 'In un evento possono esserci più artisti, e lo stesso artista torna in altri eventi.',
            ok: 'Entità', accetta: { 'Attributo': 'Si può fare, se per te è solo un testo da mostrare. Trovare tutti gli eventi di un artista diventa però difficile: scrivilo tra le ipotesi.' }, no: 'Lo stesso nome può tornare in dieci eventi: conviene riscriverlo ogni volta?' },
          { t: 'Voto medio', dove: 'qc', guida: 'Arriva un nuovo post. Che cosa succede al voto medio dell’evento?',
            bene: 'Si ottiene dai singoli voti con una query. Salvarlo vorrebbe dire aggiornarlo a ogni post.',
            ok: 'Si calcola', no: 'Se un post in più cambia questo numero, conviene salvarlo?' },
          { t: 'Newsletter', dove: 'newsletter', guida: 'Che cosa contiene? Quei dati sono già nel database?',
            bene: 'Il suo contenuto si ricava con una query: categorie scelte, provincia e settimana seguente.',
            ok: 'Si calcola', accetta: { 'Entità': 'Ha senso solo se vuoi conservare lo storico degli invii, che la traccia non chiede. Il contenuto si ricava dai dati che hai già.' }, no: 'Elenca eventi che hai già salvato: devi scriverli una seconda volta?' }
        ],
        aiuti: ['Un’entità ha dati propri e si può contare: «quanti eventi ci sono?»', 'Un’associazione è spesso un verbo tra due nomi: chi inserisce che cosa?', 'Se un valore si ottiene da altri dati con una query, di solito non si memorizza.'] },

      { id: 'aperti', tipo: 'abbina', nome: 'Lo dice o no?', guidata: true, luceDopo: true, unita: 'Domanda', poi: 'Hai trovato i quattro punti aperti: ora decidi tu.',
        consegna: 'Un’ipotesi serve solo dove la traccia tace. Per ogni domanda cerca la risposta nel testo: c’è, o devi deciderla tu?',
        opzioni: ['Lo dice il testo', 'Devo deciderlo io'],
        voci: [
          { t: 'Un membro può indicare più di una categoria?', dove: 'interessi', guida: 'Cerca che cosa si sceglie durante la registrazione.', ok: 'Lo dice il testo',
            bene: 'Sì: «una o più categorie». Almeno una è obbligatoria.', no: 'Rileggi le parole illuminate: quante categorie si scelgono?' },
          { t: 'Come fa il sistema a sapere in quale provincia vive un membro?', dove: 'provincia-utente', guida: 'Confronta i dati chiesti alla registrazione con quelli che servono per la newsletter.', ok: 'Devo deciderlo io',
            bene: 'La newsletter ne ha bisogno, ma tra i dati della registrazione la provincia non c’è. Sarà una tua ipotesi.', no: 'Le parole illuminate usano la provincia dell’utente. In quale punto gli viene chiesta?' },
          { t: 'Per leggere i commenti bisogna essere registrati?', dove: 'a-tutti', guida: 'Cerca chi può consultare i dati.', ok: 'Lo dice il testo',
            bene: 'No: la consultazione è aperta anche agli utenti anonimi. Registrarsi serve per scrivere.', no: 'Rileggi le parole illuminate e la frase che segue.' },
          { t: 'Anna può commentare due volte lo stesso concerto?', dove: 'su-evento', guida: 'Il testo parla di un post su un evento. Dice anche quanti se ne possono scrivere?', ok: 'Devo deciderlo io',
            bene: 'Il testo dice che un membro scrive un post, ma non se può tornare a scriverne un altro. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono a che cosa si riferisce un post. Pongono anche un limite?' },
          { t: 'La newsletter la prepara un amministratore?', dove: 'newsletter', guida: 'Leggi la frase fino in fondo: chi la emette?', ok: 'Lo dice il testo',
            bene: 'No: è «emessa automaticamente dal sistema». Non serve una pagina per scriverla.', no: 'Rileggi le parole subito dopo quelle illuminate.' },
          { t: 'Gli artisti vanno in una tabella o in un campo dell’evento?', dove: 'artista', guida: 'Il testo descrive la realtà. Dice anche come organizzare i dati?', ok: 'Devo deciderlo io',
            bene: 'Il testo dice che gli artisti vanno indicati, non come conservarli: è una scelta di progetto. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono che cosa si inserisce. Dicono anche in quale tabella metterlo?' },
          { t: 'Nella query c compare un evento che nessuno ha votato?', dove: 'qc', guida: 'Una parola della richiesta dice quali eventi devono esserci.', ok: 'Lo dice il testo',
            bene: 'Sì: la traccia dice «per ogni evento». Chi non ha voti compare senza media.', no: 'Rileggi le parole illuminate: «ogni» lascia fuori qualcuno?' },
          { t: 'Due utenti hanno inserito tre eventi a testa: chi mostri nella query d?', dove: 'qd', guida: 'Il testo parla di un utente. Prevede un pareggio?', ok: 'Devo deciderlo io',
            bene: 'La traccia parla de «l’utente», come se il primo fosse sempre uno solo. Sarà una tua ipotesi.', no: 'Rileggi le parole illuminate: che cosa succede se i primi sono due?' }
        ],
        aiuti: ['Cerca nel testo la parola principale della domanda e rileggi tutta la frase.', 'Parole come «ogni», «una o più» e «automaticamente» sono risposte: lì la traccia ha già deciso.', 'Se per rispondere devi aggiungere qualcosa di tuo, è un punto aperto.'] },

      { id: 'scelte', tipo: 'scelte', nome: 'Le tue ipotesi', ipotesi: true, libera: 'Hai notato un altro punto che la traccia non decide? Se non ne trovi, vai avanti.', guidata: true, unita: 'Ipotesi',
        consegna: 'Ecco i quattro punti che la traccia lascia aperti. Per ognuno scegli, guarda la conseguenza e scrivi l’ipotesi con parole tue.',
        domande: [
          { chiave: 'provincia', comune: 'campo', dove: 'provincia-utente', guida: 'Paolo di Bologna si registra oggi. Quali eventi gli spedisci lunedì?',
            t: 'La newsletter riguarda la provincia dell’utente, ma nessuno gliela chiede. Come fai?', opzioni: [
            { t: 'La chiedo alla registrazione', valore: 'campo', breve: 'provincia chiesta alla registrazione', esito: 'ok', e: 'Basta un dato in più nel membro. La pagina la fa scegliere da un elenco, così è scritta sempre allo stesso modo.',
              esempio: 'Si suppone che al momento della registrazione il membro indichi anche la propria provincia, perché la newsletter deve contenere solo eventi del suo territorio.' },
            { t: 'La chiedo, e tengo una tabella delle province', valore: 'tabella', breve: 'una tabella delle province', esito: 'si', e: 'Accettabile, ed è il database a rifiutare una provincia scritta male. Servono un’entità e due associazioni in più.',
              esempio: 'Si suppone che il membro indichi la propria provincia e che le province siano in una tabella, usata anche per gli eventi, perché il confronto tra le due deve essere sicuro.' },
            { t: 'Spedisco a tutti gli eventi di tutta Italia', esito: 'no', e: 'La traccia chiede solo gli eventi della provincia dell’utente. Un’ipotesi non può cancellare una richiesta.' } ] },
          { chiave: 'artisti', comune: 'tabella', dove: 'artista', guida: 'Un concerto ha tre artisti. Come trovi tutti gli eventi del secondo?',
            t: 'Come conservi gli artisti di un evento?', opzioni: [
            { t: 'In una tabella, collegata agli eventi', valore: 'tabella', breve: 'artisti in una tabella', esito: 'ok', e: 'Ogni artista è scritto una volta sola e si possono trovare tutti i suoi eventi.',
              esempio: 'Si suppone che gli artisti siano conservati in una tabella e collegati agli eventi, perché un evento può avere più artisti e un artista può esibirsi in più eventi.' },
            { t: 'In un campo di testo dell’evento', valore: 'testo', breve: 'artisti in un campo dell’evento', esito: 'si', e: 'Accettabile, perché nessuna richiesta cerca per artista. Il campo contiene però più nomi insieme: ammettilo nell’ipotesi.',
              esempio: 'Si suppone che gli artisti siano solo un testo descrittivo dell’evento, perché la traccia non chiede ricerche per artista.' },
            { t: 'In tre colonne: artista1, artista2, artista3', esito: 'no', e: 'E un festival con dieci artisti? E un monologo? Le colonne sarebbero troppo poche o vuote.' } ] },
          { chiave: 'post', comune: 'uno', dove: 'su-evento', guida: 'Se Anna vota 1 per dieci volte, che cosa succede al voto medio?',
            t: 'Un membro può scrivere più post sullo stesso evento?', opzioni: [
            { t: 'No, uno solo', valore: 'uno', breve: 'un solo post per membro e per evento', esito: 'ok', e: 'Ogni persona pesa allo stesso modo nel voto medio. Se cambia idea, modifica il suo post.',
              esempio: 'Si suppone che ogni membro possa scrivere un solo post per evento, eventualmente modificabile, perché ogni persona deve contare una volta sola nel voto medio.' },
            { t: 'Sì, quanti ne vuole', valore: 'piu', breve: 'più post dello stesso membro su un evento', esito: 'si', e: 'Accettabile: la community è più libera. Chi scrive molto pesa però di più nella media.',
              esempio: 'Si suppone che un membro possa scrivere più post sullo stesso evento, come in un forum, accettando che ogni voto entri nella media.' } ] },
          { chiave: 'pari', dove: 'qd', guida: 'Anna e Luca hanno inserito tre eventi a testa, più di tutti. Chi mostri?',
            t: 'Nella query d, che cosa mostri se i primi sono pari?', opzioni: [
            { t: 'Tutti i primi a pari merito', valore: 'tutti', breve: 'nella query d tutti i pari merito', esito: 'ok', e: 'Nessuno viene escluso per caso. La query confronta ogni conteggio con il massimo.',
              esempio: 'Si suppone che, se più utenti hanno registrato lo stesso numero massimo di eventi, vengano mostrati tutti, perché escluderne uno sarebbe arbitrario.' },
            { t: 'Uno solo', valore: 'uno', breve: 'nella query d un solo utente', esito: 'si', e: 'Accettabile, perché la traccia dice «l’utente». La query è più corta, ma ammetti che la scelta è casuale.',
              esempio: 'Si suppone che la query restituisca un solo utente, come scritto nella traccia, anche quando più utenti sono a pari merito.' } ] }
        ],
        aiuti: ['Prova ogni scelta su un caso concreto: Paolo di Bologna, un concerto con tre artisti, due utenti a pari merito.', 'Chiediti se con la tua scelta riesci ancora a scrivere le quattro query e la newsletter.', 'Un’ipotesi è utile quando dice che cosa hai deciso e perché.'] }
    ]},

    { nome: 'Svolgi', attivita: [
      { id: 'er', tipo: 'er', nome: 'Schema E-R', guidata: true, unita: 'Associazione',
        consegna: 'Costruisci lo schema un’associazione alla volta: prima le entità che collega, poi (minimo, massimo).',
        valori: ['0,1', '1,1', '0,N', '1,N'],
        altezza: 440,
        varianti: [{ se: { provincia: 'tabella' }, altezza: 560 }, { se: { artisti: 'testo' }, consegna: 'Costruisci lo schema un’associazione alla volta: prima le entità, poi (minimo, massimo). Gli artisti sono un attributo di EVENTO, come hai deciso.' }],
        entita: [
          { id: 'CATEGORIA', x: 290, y: 60 }, { id: 'MEMBRO', x: 100, y: 220 }, { id: 'EVENTO', x: 480, y: 220 }, { id: 'POST', x: 290, y: 380 },
          { id: 'ARTISTA', x: 672, y: 380, varianti: [{ se: { artisti: 'testo' }, togli: true }] },
          { id: 'PROVINCIA', x: 290, y: 500, solo: { provincia: 'tabella' } } ],
        associazioni: [
          { id: 'inserisce', dove: 'inserisce', guida: 'Chi mette sul sito che cosa? Tocca le due entità che questa associazione collega.',
            no: 'Rileggi le parole illuminate: chi compie l’azione, e che cosa registra?',
            x: 290, y: 220, w: 54, linee: ['M165 220H236', 'M344 220H415'], rami: [
            { e: 'MEMBRO', x: 172, y: 210, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 non potrebbe esistere chi si è appena registrato, o chi vuole solo commentare.' }, d: 'Quanti eventi può inserire un membro? E appena registrato?' },
            { e: 'EVENTO', x: 408, y: 210, a: 'end', ok: ['1,1'], d: 'Da quanti membri è stato registrato un evento?' } ] },
          { id: 'appartiene', dove: 'categoria', guida: 'Concerto, teatro o balletto: di che cosa si sta parlando? Tocca due entità.',
            no: 'Che cosa viene diviso in concerti, spettacoli e balletti?',
            x: 480, y: 60, w: 58, linee: ['M355 60H422', 'M480 92V196'], rami: [
            { e: 'CATEGORIA', x: 362, y: 50, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 una categoria appena creata, senza eventi, non potrebbe esistere.' }, d: 'Quanti eventi può avere una categoria? E appena creata?' },
            { e: 'EVENTO', x: 488, y: 186, ok: ['1,1'], accetta: { '1,N': 'Possibile, ma la traccia chiede di specificare «categoria», al singolare.' }, d: 'Quante categorie si specificano per un evento?' } ] },
          { id: 'sceglie', dove: 'interessi', guida: 'La newsletter dipende da una scelta fatta alla registrazione. Tocca due entità.',
            no: 'Chi si registra, e che cosa indica tra i suoi interessi?',
            x: 100, y: 60, w: 50, linee: ['M100 196V92', 'M150 60H225'], rami: [
            { e: 'MEMBRO', x: 108, y: 186, ok: ['1,N'], accetta: { '0,N': 'Il testo dice «una o più»: almeno una categoria è obbligatoria.' }, d: 'Quante categorie sceglie un membro? Rileggi le parole illuminate.' },
            { e: 'CATEGORIA', x: 218, y: 50, a: 'end', ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 non potrebbe esistere una categoria che ancora non interessa a nessuno.' }, d: 'A quanti membri può interessare una categoria?' } ] },
          { id: 'scrive', dove: 'post', guida: 'Chi dice la sua? Tocca due entità.',
            no: 'Rileggi la frase dall’inizio: chi scrive, e che cosa?',
            x: 100, y: 380, w: 48, linee: ['M100 244V348', 'M148 380H225'], rami: [
            { e: 'MEMBRO', x: 108, y: 264, ok: ['0,N'], accetta: { '1,N': 'La query b cerca proprio chi non ha mai commentato: il minimo deve essere 0.' }, d: 'Quanti post può scrivere un membro? La query b ti dà un indizio.' },
            { e: 'POST', x: 218, y: 370, a: 'end', ok: ['1,1'], d: 'Da quanti membri è scritto un post?' } ] },
          { id: 'riguarda', dove: 'su-evento', guida: 'Un commento e un voto: su che cosa? Tocca due entità.',
            no: 'Rileggi le parole illuminate: a che cosa si riferisce un post?',
            x: 480, y: 380, w: 52, linee: ['M355 380H428', 'M480 348V244'], rami: [
            { e: 'POST', x: 362, y: 370, ok: ['1,1'], d: 'Un post si riferisce a quanti eventi?' },
            { e: 'EVENTO', x: 488, y: 264, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 un evento appena inserito, senza commenti, non potrebbe esistere.' }, d: 'Quanti post può ricevere un evento? E appena inserito?' } ],
            varianti: [{ se: { post: 'uno' }, consiglio: 'Hai deciso che un membro scrive un solo post per evento. Nel disegno non si vede: scrivilo accanto allo schema come vincolo.' }] },
          { id: 'partecipa', varianti: [{ se: { artisti: 'testo' }, togli: true }], dove: 'artista', guida: 'Chi si esibisce, e dove? Tocca due entità.',
            no: 'Rileggi le parole illuminate: chi è coinvolto, e in che cosa?',
            x: 672, y: 220, w: 58, linee: ['M545 220H614', 'M672 252V356'], rami: [
            { e: 'EVENTO', x: 552, y: 210, ok: ['1,N'], accetta: { '0,N': 'Possibile, ma la traccia dice che gli artisti coinvolti vanno specificati.' }, d: 'Quanti artisti si indicano per un evento?' },
            { e: 'ARTISTA', x: 680, y: 346, ok: ['1,N'], accetta: { '0,N': 'Va bene se vuoi preparare prima un elenco di artisti. Qui un artista nasce quando qualcuno lo indica in un evento.' }, d: 'Un artista entra nel database quando qualcuno lo indica in un evento. A quanti eventi partecipa, almeno? E al massimo?' } ] },
          { id: 'vive in', solo: { provincia: 'tabella' }, dove: 'provincia-utente', guida: 'Hai deciso di tenere una tabella delle province. Per la newsletter, chi si collega a lei? Tocca due entità.',
            no: 'Di chi è la provincia che serve per la newsletter?',
            x: 100, y: 500, w: 46, linee: ['M35 220H25V500H54', 'M146 500H225'], rami: [
            { e: 'MEMBRO', x: 32, y: 264, ok: ['1,1'], d: 'Quante province indica un membro?' },
            { e: 'PROVINCIA', x: 218, y: 490, a: 'end', ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 dovresti togliere dall’elenco le province senza iscritti.' }, d: 'Quanti membri possono vivere in una provincia? Devono essercene per forza?' } ] },
          { id: 'si svolge in', solo: { provincia: 'tabella' }, dove: 'filtro', guida: 'Anche l’elenco degli eventi si filtra per provincia. Tocca due entità.',
            no: 'Che cosa vuoi filtrare per provincia?',
            x: 470, y: 500, w: 58, linee: ['M355 500H412', 'M528 500H540V244'], rami: [
            { e: 'PROVINCIA', x: 362, y: 490, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 dovresti togliere dall’elenco le province senza eventi.' }, d: 'Quanti eventi si possono svolgere in una provincia? Devono essercene per forza?' },
            { e: 'EVENTO', x: 548, y: 264, ok: ['1,1'], d: 'In quante province si svolge un evento?' } ] } ],
        aiuti: ['Il minimo risponde a «può esistere senza?». Il massimo risponde a «quanti al più?».', 'Leggi ogni ramo partendo dall’entità: «un evento è inserito da minimo … e massimo … membri».', 'Pensa al primo giorno: membri appena registrati, eventi appena inseriti, nessun post.'] },

      { id: 'logico', tipo: 'abbina', nome: 'Schema logico', guidata: true, unita: 'Collegamento', poi: 'Ora scegli quali tabelle scrivere.',
        consegna: 'Trasforma lo schema E-R in tabelle: dove va a finire ogni collegamento?',
        schema: [
          { n: 'MEMBRO', c: '<b>id_membro</b>, nickname, nome, cognome, email, password_hash, provincia', varianti: [{ se: { provincia: 'tabella' }, c: '<b>id_membro</b>, nickname, nome, cognome, email, password_hash' }] },
          ['CATEGORIA', '<b>id_categoria</b>, nome'],
          { n: 'EVENTO', c: '<b>id_evento</b>, titolo, data_evento, luogo, provincia', varianti: [
            { se: { provincia: 'tabella' }, c: '<b>id_evento</b>, titolo, data_evento, luogo' },
            { se: { artisti: 'testo' }, c: '<b>id_evento</b>, titolo, data_evento, luogo, provincia, artisti' },
            { se: { provincia: 'tabella', artisti: 'testo' }, c: '<b>id_evento</b>, titolo, data_evento, luogo, artisti' } ] },
          { n: 'ARTISTA', c: '<b>id_artista</b>, nome', varianti: [{ se: { artisti: 'testo' }, togli: true }] },
          { n: 'PROVINCIA', c: '<b>sigla</b>, nome', solo: { provincia: 'tabella' } } ],
        voci: [
          { t: 'inserisce (membro, evento)', dove: 'inserisce', guida: 'Guarda i massimi del tuo schema: da quale lato c’è un solo valore?',
            bene: 'Un evento è registrato da un solo membro: basta una colonna in EVENTO.',
            metti: { 'Chiave esterna in MEMBRO': [['MEMBRO', '<i>id_evento</i>']], 'Chiave esterna in EVENTO': [['EVENTO', '<i>id_membro</i>']], 'Tabella a parte': [['INSERIMENTO', '<b><i>id_membro</i>, <i>id_evento</i></b>']] }, opzioni: ['Chiave esterna in MEMBRO', 'Chiave esterna in EVENTO', 'Tabella a parte'], ok: 'Chiave esterna in EVENTO', no: 'Un membro inserisce molti eventi: in quale tabella basta un solo valore?' },
          { t: 'appartiene (evento, categoria)', dove: 'categoria', guida: 'Il ragionamento è lo stesso di prima: da quale lato il massimo è 1?',
            bene: 'Un evento ha una sola categoria: basta una colonna in EVENTO.',
            metti: { 'Chiave esterna in EVENTO': [['EVENTO', '<i>id_categoria</i>']], 'Chiave esterna in CATEGORIA': [['CATEGORIA', '<i>id_evento</i>']], 'Tabella a parte': [['TIPO', '<b><i>id_evento</i>, <i>id_categoria</i></b>']] }, opzioni: ['Chiave esterna in EVENTO', 'Chiave esterna in CATEGORIA', 'Tabella a parte'], ok: 'Chiave esterna in EVENTO', no: 'Una categoria ha molti eventi: in quale tabella basta un solo valore?' },
          { t: 'sceglie (membro, categoria)', dove: 'interessi', guida: 'Un membro sceglie più categorie, e una categoria piace a più membri. Una colonna basta?',
            bene: 'I massimi sono N da tutte e due le parti: serve una tabella con le due chiavi.',
            metti: { 'Chiave esterna in MEMBRO': [['MEMBRO', '<i>id_categoria</i>']], 'Chiave esterna in CATEGORIA': [['CATEGORIA', '<i>id_membro</i>']], 'Tabella a parte': [['INTERESSE', '<b><i>id_membro</i>, <i>id_categoria</i></b>']] }, opzioni: ['Chiave esterna in MEMBRO', 'Chiave esterna in CATEGORIA', 'Tabella a parte'], ok: 'Tabella a parte', no: 'Anna sceglie concerti e teatro. Se c’è una sola colonna, dove scrivi la seconda scelta?' },
          { t: 'Chiave primaria di POST', dove: 'su-evento', guida: 'POST contiene già membro ed evento. Quando due righe sarebbero un doppione?',
            bene: 'Un membro scrive un solo post per evento: la coppia non si ripete, quindi può fare da chiave.',
            metti: { 'membro': [['POST', '<b><i>id_membro</i></b>, <i>id_evento</i>, voto, commento, data_post']], 'evento': [['POST', '<b><i>id_evento</i></b>, <i>id_membro</i>, voto, commento, data_post']], 'membro, evento': [['POST', '<b><i>id_membro</i>, <i>id_evento</i></b>, voto, commento, data_post']], 'un codice del post': [['POST', '<b>id_post</b>, voto, commento, data_post, <i>id_membro</i>, <i>id_evento</i>']] },
            opzioni: ['membro', 'evento', 'membro, evento', 'un codice del post'], ok: 'membro, evento', accetta: { 'un codice del post': 'Va bene, ma da solo non impedisce due post dello stesso membro sullo stesso evento: aggiungi UNIQUE sulla coppia.' }, no: 'Un membro scrive molti post e un evento ne riceve molti: con questa chiave quanti ne salvi?',
            varianti: [{ se: { post: 'piu' }, guida: 'Hai deciso che Anna può scrivere due post sullo stesso evento. Che cosa li distingue?', bene: 'La coppia membro ed evento si può ripetere: serve un codice per ogni post.', ok: 'un codice del post', accetta: {}, no: 'Con questa chiave Anna riesce a scrivere due post sullo stesso evento?' }] },
          { t: 'partecipa (artista, evento)', varianti: [{ se: { artisti: 'testo' }, togli: true }], dove: 'artista', guida: 'Guarda i due massimi: c’è un lato con un solo valore?',
            bene: 'Un evento ha più artisti e un artista partecipa a più eventi: serve una tabella con le due chiavi.',
            metti: { 'Chiave esterna in EVENTO': [['EVENTO', '<i>id_artista</i>']], 'Tabella a parte': [['PARTECIPAZIONE', '<b><i>id_evento</i>, <i>id_artista</i></b>']], 'Chiave esterna in ARTISTA': [['ARTISTA', '<i>id_evento</i>']] }, opzioni: ['Chiave esterna in EVENTO', 'Tabella a parte', 'Chiave esterna in ARTISTA'], ok: 'Tabella a parte', no: 'Un concerto ha tre artisti, e uno di loro suona anche altrove. Basta una colonna?' },
          { t: 'vive in (membro, provincia)', solo: { provincia: 'tabella' }, dove: 'provincia-utente', guida: 'Quante province indica un membro?',
            bene: 'Un membro ha una sola provincia: basta una colonna in MEMBRO.',
            metti: { 'Chiave esterna in PROVINCIA': [['PROVINCIA', '<i>id_membro</i>']], 'Chiave esterna in MEMBRO': [['MEMBRO', '<i>sigla_provincia</i>']], 'Tabella a parte': [['RESIDENZA', '<b><i>id_membro</i>, <i>sigla</i></b>']] }, opzioni: ['Chiave esterna in PROVINCIA', 'Chiave esterna in MEMBRO', 'Tabella a parte'], ok: 'Chiave esterna in MEMBRO', no: 'In una provincia vivono molti membri: in quale tabella basta un solo valore?' },
          { t: 'si svolge in (evento, provincia)', solo: { provincia: 'tabella' }, dove: 'filtro', guida: 'In quante province si svolge un evento?',
            bene: 'Un evento si svolge in una sola provincia: basta una colonna in EVENTO.',
            metti: { 'Chiave esterna in EVENTO': [['EVENTO', '<i>sigla_provincia</i>']], 'Chiave esterna in PROVINCIA': [['PROVINCIA', '<i>id_evento</i>']], 'Tabella a parte': [['SEDE', '<b><i>id_evento</i>, <i>sigla</i></b>']] }, opzioni: ['Chiave esterna in EVENTO', 'Chiave esterna in PROVINCIA', 'Tabella a parte'], ok: 'Chiave esterna in EVENTO', no: 'In una provincia si svolgono molti eventi: in quale tabella basta un solo valore?' }
        ],
        aiuti: ['Associazione uno a molti: la chiave esterna va dalla parte in cui il massimo è 1.', 'Associazione molti a molti: serve una tabella con le due chiavi.', 'Per una chiave primaria chiediti quando due righe sarebbero un doppione.'] },

      { id: 'quali', tipo: 'abbina', nome: 'Quali tabelle?', guidata: true, unita: 'Tabella', poi: 'Ora scrivile in SQL.', accettato: 'Così il sottoinsieme regge. Ora scrivi le tabelle in SQL.',
        consegna: 'Il punto 4 chiede solo un sottoinsieme delle tabelle, con alcune di quelle che hanno vincoli. All’esame lo scegli tu: quali conviene scrivere?',
        opzioni: ['Conviene scriverla', 'Posso lasciarla fuori'],
        voci: [
          { t: 'post', dove: 'da-uno-a-cinque', guida: 'A quali tabelle si collega? E il voto può avere qualunque valore?',
            ok: 'Conviene scriverla', bene: 'Ha due chiavi esterne e un voto che va solo da 1 a 5: mostra insieme i due tipi di vincolo del punto 4.',
            no: 'Guarda che cosa contiene: due chiavi esterne e un voto con un limite. È proprio ciò che chiede il punto 4.' },
          { t: 'categoria', dove: 'vincoli', guida: 'Quante colonne ha? Si collega a qualcosa?',
            ok: 'Posso lasciarla fuori', bene: 'Ha solo un codice e un nome: è corretta, ma mostra poco.',
            no: 'Scriverla non è un errore, ma non ha chiavi esterne: usa il tempo per una tabella con più vincoli.' },
          { t: 'evento', dove: 'vincoli', guida: 'Quante chiavi esterne hai messo in questa tabella? E chi si riferisce a lei?',
            ok: 'Conviene scriverla', bene: 'Ha due chiavi esterne, verso categoria e membro, e post si collega proprio a lei.',
            no: 'Contiene due chiavi esterne, e post si riferisce a lei: conviene scriverle insieme.' },
          { t: 'membro', dove: 'vincoli', guida: 'Quali vincoli mostrerebbe, oltre alla chiave primaria?',
            ok: 'Posso lasciarla fuori', bene: 'Si può lasciare fuori: non dipende da altre tabelle.',
            accetta: { 'Conviene scriverla': 'Va bene anche scriverla: nickname ed email non si devono ripetere. Nel prossimo esercizio la trovi già pronta.' }, no: 'Non ha chiavi esterne: quale tabella mostra di più?' },
          { t: 'interesse', dove: 'interessi', guida: 'Che cosa collega? Che cosa non si deve ripetere?',
            ok: 'Conviene scriverla', bene: 'Collega membro e categoria con due chiavi esterne, e la chiave primaria di due colonne impedisce i doppioni.',
            no: 'Ha due chiavi esterne e una chiave primaria di due colonne: sono i vincoli che il punto 4 vuole vedere.' },
          { t: 'partecipazione', varianti: [{ se: { artisti: 'testo' }, togli: true }], dove: 'artista', guida: 'Mostra qualcosa che le altre tabelle scelte non mostrano già?',
            ok: 'Posso lasciarla fuori', bene: 'È fatta come interesse: scriverne una basta per mostrare che sai farlo.',
            accetta: { 'Conviene scriverla': 'Va bene anche scriverla: è fatta come interesse, con due chiavi esterne. Nel prossimo esercizio però non serve.' }, no: 'È fatta come interesse: ne basta una.' } ],
        aiuti: ['Rileggi il punto 4: quali tabelle vuole vedere per forza?', 'Per ogni tabella conta le chiavi esterne e i valori da controllare.', 'Se due tabelle hanno la stessa forma, una basta.'] },

      { id: 'ddl', tipo: 'sql', modo: 'ddl', nome: 'Tabelle', dove: 'ddl',
        piano: [
          ['da quale tabella partire', 'Post si riferisce a evento. Quale delle due deve esistere prima?'],
          ['che cosa deve esistere già', 'Può esserci un evento di una categoria inventata? Come lo impedisci?', 'categoria'],
          ['che cosa non si ripete', 'Anna può indicare due volte la stessa categoria? E scrivere due post sullo stesso evento?', 'interessi'],
          ['quali valori sono assurdi', 'Quali voti non hanno senso? Il database li deve rifiutare.', 'da-uno-a-cinque'],
          ['controlla', 'Rileggi chiavi e vincoli, poi premi Verifica: provo a inserire righe giuste e righe sbagliate.'] ],
        consegna: 'Scrivi le tabelle <code>evento</code> (id_evento, titolo, data_evento, luogo, provincia, id_categoria, id_membro), <code>interesse</code> (id_membro, id_categoria) e <code>post</code> (id_membro, id_evento, voto, commento, data_post), con chiavi e vincoli. Un membro scrive un solo post per evento. Le tabelle membro e categoria ci sono già.',
        tabelle: ['membro', 'categoria'],
        prove: [
          { sql: "INSERT INTO evento (id_evento, titolo, data_evento, luogo, provincia, id_categoria, id_membro) VALUES (1,'Prova uno','2015-07-01','Arena','Milano',1,1),(2,'Prova due','2015-07-02','Arena','Milano',1,1),(3,'Prova uno','2015-07-03','Arena','Roma',2,1)", deve: 'riuscire', m: 'Un membro deve poter inserire più eventi, anche della stessa categoria o con lo stesso titolo.' },
          { sql: 'INSERT INTO interesse (id_membro, id_categoria) VALUES (1,1),(1,2),(2,1)', deve: 'riuscire', m: 'Un membro deve poter scegliere più categorie, e una categoria deve poter piacere a più membri.' },
          { sql: "INSERT INTO post (id_membro, id_evento, voto, commento, data_post) VALUES (1,1,5,'Bello','2015-07-02'),(1,2,1,'Noioso','2015-07-03'),(2,1,3,'Discreto','2015-07-02')", deve: 'riuscire', m: 'Un membro deve poter commentare più eventi, e un evento deve poter ricevere più post. I voti 1 e 5 sono validi.' },
          { sql: "INSERT INTO evento (id_evento, titolo, data_evento, luogo, provincia, id_categoria, id_membro) VALUES (4,'Prova','2015-07-01','Arena','Milano',99,1)", deve: 'fallire', m: 'In evento è entrata una categoria che non esiste. Quale vincolo lo impedisce?' },
          { sql: "INSERT INTO evento (id_evento, titolo, data_evento, luogo, provincia, id_categoria, id_membro) VALUES (5,'Prova','2015-07-01','Arena','Milano',1,99)", deve: 'fallire', m: 'In evento è entrato un membro che non esiste. Quale vincolo lo impedisce?' },
          { sql: 'INSERT INTO interesse (id_membro, id_categoria) VALUES (1,1)', deve: 'fallire', m: 'In interesse lo stesso membro ha scelto due volte la stessa categoria.' },
          { sql: 'INSERT INTO interesse (id_membro, id_categoria) VALUES (99,1)', deve: 'fallire', m: 'In interesse è entrato un membro che non esiste.' },
          { sql: 'INSERT INTO interesse (id_membro, id_categoria) VALUES (2,99)', deve: 'fallire', m: 'In interesse è entrata una categoria che non esiste.' },
          { sql: "INSERT INTO post (id_membro, id_evento, voto, commento, data_post) VALUES (1,1,2,'Ci ripenso','2015-07-05')", deve: 'fallire', m: 'In post lo stesso membro ha scritto due volte sullo stesso evento. Quale vincolo lo impedisce?' },
          { sql: "INSERT INTO post (id_membro, id_evento, voto, commento, data_post) VALUES (2,2,6,'Super','2015-07-05')", deve: 'fallire', m: 'In post è entrato un voto 6. La traccia dice da 1 a 5.' },
          { sql: "INSERT INTO post (id_membro, id_evento, voto, commento, data_post) VALUES (2,2,0,'Pessimo','2015-07-05')", deve: 'fallire', m: 'In post è entrato un voto 0. La traccia dice da 1 a 5.' },
          { sql: "INSERT INTO post (id_membro, id_evento, voto, commento, data_post) VALUES (99,1,3,'Chi sono?','2015-07-05')", deve: 'fallire', m: 'In post è entrato un membro che non esiste.' },
          { sql: "INSERT INTO post (id_membro, id_evento, voto, commento, data_post) VALUES (2,99,3,'Dove?','2015-07-05')", deve: 'fallire', m: 'In post è entrato un evento che non esiste.' },
          { sql: "INSERT INTO evento (id_evento, titolo, data_evento, luogo, provincia, id_categoria, id_membro) VALUES (6,NULL,'2015-07-01','Arena','Milano',1,1)", deve: 'fallire', consiglio: true, m: 'Funziona, ma accetta un evento senza titolo. Quale vincolo rende obbligatoria una colonna?' }
        ],
        aiuti: ['L’ordine conta: prima evento, poi post che si riferisce a lui.', 'Una chiave primaria di più colonne si scrive in fondo alla tabella. Ogni chiave esterna indica tabella e colonna di riferimento.', 'Per limitare i valori ammessi in una colonna esiste il vincolo CHECK.'],
        soluzioneSql: `CREATE TABLE evento (
  id_evento INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(100) NOT NULL,
  data_evento DATE NOT NULL,
  luogo VARCHAR(100) NOT NULL,
  provincia VARCHAR(40) NOT NULL,
  id_categoria INT NOT NULL,
  id_membro INT NOT NULL,
  FOREIGN KEY (id_categoria) REFERENCES categoria(id_categoria),
  FOREIGN KEY (id_membro) REFERENCES membro(id_membro)
);

CREATE TABLE interesse (
  id_membro INT NOT NULL,
  id_categoria INT NOT NULL,
  PRIMARY KEY (id_membro, id_categoria),
  FOREIGN KEY (id_membro) REFERENCES membro(id_membro),
  FOREIGN KEY (id_categoria) REFERENCES categoria(id_categoria)
);

CREATE TABLE post (
  id_membro INT NOT NULL,
  id_evento INT NOT NULL,
  voto INT NOT NULL CHECK (voto BETWEEN 1 AND 5),
  commento VARCHAR(1000) NOT NULL,
  data_post DATE NOT NULL,
  PRIMARY KEY (id_membro, id_evento),
  FOREIGN KEY (id_membro) REFERENCES membro(id_membro),
  FOREIGN KEY (id_evento) REFERENCES evento(id_evento)
);`,
        commento: '<p>Il database non può imporre da solo che ogni membro scelga almeno una categoria: lo controlla l’applicazione, durante la registrazione.</p>' },

      { id: 'qa', tipo: 'sql', modo: 'query', nome: 'Query a', dove: 'qa',
        piano: [
          ['che cosa mostrare', 'Il testo chiede un elenco di eventi. Quali colonne servono a chi legge?'],
          ['quali eventi', '«Già svolti» rispetto a quale giorno? Quale funzione ti dà la data di oggi?'],
          ['in quale ordine', 'L’ordine non è per data: rileggi la fine della richiesta.'],
          ['scrivi e prova', 'Premi Esegui e guarda le date: ce n’è una che deve ancora arrivare?'] ],
        consegna: 'Eventi già svolti, in ordine alfabetico di provincia. Mostra titolo, data, luogo e provincia. Nel database di prova oggi è il 18 giugno 2015, il giorno di questo esame.',
        tabelle: ['evento'],
        attesa: 'SELECT titolo, data_evento, luogo, provincia FROM evento WHERE data_evento < CURDATE() ORDER BY provincia',
        ordine: [3],
        accetta: [{ sql: 'SELECT titolo, data_evento, luogo, provincia FROM evento WHERE data_evento <= CURDATE() ORDER BY provincia', m: 'Compare anche l’evento di oggi. Il database conosce il giorno ma non l’ora: è già finito? Se lo vuoi tenere, scrivilo tra le ipotesi.' }],
        diagnosi: [
          { sql: 'SELECT titolo, data_evento, luogo, provincia FROM evento', m: 'Ci sono tutti gli eventi, anche quelli futuri. Dove controlli la data?' },
          { sql: 'SELECT titolo, data_evento, luogo, provincia FROM evento WHERE data_evento > CURDATE()', m: 'Questi eventi devono ancora svolgersi. Controlla il verso del confronto.' },
          { sql: 'SELECT titolo, data_evento, luogo, provincia FROM evento WHERE data_evento >= CURDATE()', m: 'Questi eventi non si sono ancora svolti. Controlla il verso del confronto.' },
          { sql: 'SELECT titolo, provincia FROM evento WHERE data_evento < CURDATE()', m: 'Gli eventi sono quelli giusti, ma mancano la data o il luogo.' } ],
        aiuti: ['Basta una tabella: quale contiene sia la data sia la provincia?', 'La data di oggi si ottiene con CURDATE(). Un evento passato ha una data minore.', 'Metti il confronto con oggi nel WHERE e la provincia nell’ORDER BY.'],
        soluzioneSql: `SELECT titolo, data_evento, luogo, provincia
FROM evento
WHERE data_evento < CURDATE()
ORDER BY provincia, data_evento;`,
        commento: '<p>La traccia chiede solo l’ordine per provincia. Aggiungere la data mette in fila anche gli eventi della stessa provincia.</p>' },

      { id: 'qb', tipo: 'sql', modo: 'query', nome: 'Query b', dove: 'qb',
        piano: [
          ['chi cerchi', 'Persone che non hanno fatto qualcosa. In quale tabella sono sicuramente tutte?'],
          ['dove si vede', 'Chi ha commentato ha una riga in una tabella. Chi non ha commentato?'],
          ['come dire «mai»', 'Conosci un modo per tenere chi non ha corrispondenze? Ce n’è più di uno.'],
          ['scrivi e prova', 'Premi Esegui: Sara ha inserito eventi ma non ha mai commentato. C’è?'] ],
        consegna: 'Membri che non hanno mai inserito un commento. Mostra nickname, cognome e nome.',
        tabelle: ['membro', 'post'],
        attesa: 'SELECT m.nickname, m.cognome, m.nome FROM membro m LEFT JOIN post p ON p.id_membro=m.id_membro WHERE p.id_membro IS NULL',
        nominativo: [1, 2],
        diagnosi: [
          { sql: 'SELECT nickname, cognome, nome FROM membro', m: 'Ci sono tutti i membri. Come riconosci chi non ha mai commentato?' },
          { sql: 'SELECT DISTINCT m.nickname, m.cognome, m.nome FROM membro m JOIN post p ON p.id_membro=m.id_membro', m: 'Questi sono proprio quelli che hanno commentato. A te servono gli altri.' },
          { sql: 'SELECT m.nickname, m.cognome, m.nome FROM membro m LEFT JOIN evento e ON e.id_membro=m.id_membro WHERE e.id_membro IS NULL', m: 'Questi membri non hanno mai inserito un evento. La richiesta riguarda i commenti.' },
          { sql: 'SELECT m.nickname, m.cognome, m.nome FROM membro m LEFT JOIN post p ON p.id_membro=m.id_membro', m: 'Il LEFT JOIN tiene tutti. Ora elimina chi ha una corrispondenza in post: che valore hanno le colonne di post per gli altri?' },
          { sql: 'SELECT m.nickname, m.cognome, m.nome FROM membro m JOIN post p ON p.id_membro=m.id_membro WHERE p.commento IS NULL', m: 'Non esce nessuno. Chi non ha mai commentato non ha una riga con il commento vuoto: non ha proprio la riga.' } ],
        aiuti: ['Chi non ha mai commentato non compare in post: devi partire da membro.', 'Due strade: un LEFT JOIN in cui cerchi le righe senza corrispondenza, oppure una sottoquery con NOT IN o NOT EXISTS.', 'Con il LEFT JOIN, chi non ha post ha NULL nelle colonne di post. Si controlla con IS NULL, non con l’uguale.'],
        soluzioneSql: `SELECT m.nickname, m.cognome, m.nome
FROM membro m
LEFT JOIN post p ON p.id_membro = m.id_membro
WHERE p.id_membro IS NULL;`,
        commento: '<p>Si può scrivere anche con una sottoquery: <code>WHERE id_membro NOT IN (SELECT id_membro FROM post)</code>. Il risultato è lo stesso.</p>' },

      { id: 'qc', tipo: 'sql', modo: 'query', nome: 'Query c', dove: 'qc',
        piano: [
          ['chi deve comparire', '«Per ogni evento»: anche quello che nessuno ha ancora votato?'],
          ['dove sono i dati', 'Apri le tabelle qui sopra: dove sono il nome della categoria, il titolo e i voti?'],
          ['per che cosa raggruppare', 'Lo stesso spettacolo passa da due città e ha lo stesso titolo. È un evento solo?'],
          ['in quale ordine', 'Due criteri: quale viene prima?'],
          ['scrivi e prova', 'Premi Esegui e conta le righe: sono tante quanti gli eventi?'] ],
        consegna: 'Per ogni evento il voto medio ottenuto, in ordine di categoria e titolo. Mostra nome della categoria, titolo e voto medio.',
        tabelle: ['evento', 'categoria', 'post'],
        attesa: 'SELECT c.nome, e.titolo, AVG(p.voto) FROM evento e JOIN categoria c ON c.id_categoria=e.id_categoria LEFT JOIN post p ON p.id_evento=e.id_evento GROUP BY e.id_evento, c.nome, e.titolo ORDER BY c.nome, e.titolo',
        ordine: [0, 1],
        accetta: [
          { sql: 'SELECT c.nome, e.titolo, COALESCE(AVG(p.voto),0) FROM evento e JOIN categoria c ON c.id_categoria=e.id_categoria LEFT JOIN post p ON p.id_evento=e.id_evento GROUP BY e.id_evento, c.nome, e.titolo ORDER BY c.nome, e.titolo', m: 'Chi non ha voti compare con 0, che però sembra un voto pessimo. Meglio lasciare il valore vuoto e scrivere «nessun voto» nella pagina.' } ],
        diagnosi: [
          { sql: 'SELECT c.nome, e.titolo, AVG(p.voto) FROM evento e JOIN categoria c ON c.id_categoria=e.id_categoria JOIN post p ON p.id_evento=e.id_evento GROUP BY e.id_evento, c.nome, e.titolo', m: 'Le medie sono giuste, ma mancano gli eventi che nessuno ha votato. Rileggi: «per ogni evento».' },
          { sql: 'SELECT c.nome, e.titolo, AVG(p.voto) FROM evento e JOIN categoria c ON c.id_categoria=e.id_categoria LEFT JOIN post p ON p.id_evento=e.id_evento GROUP BY c.nome, e.titolo', m: '«Sogno di una notte» va in scena in due città: sono due eventi, ma tu ne mostri uno. Per che cosa raggruppi?' },
          { sql: 'SELECT c.nome, AVG(p.voto) FROM evento e JOIN categoria c ON c.id_categoria=e.id_categoria LEFT JOIN post p ON p.id_evento=e.id_evento GROUP BY c.id_categoria, c.nome', m: 'Questa è la media di ogni categoria. La richiesta riguarda ogni singolo evento.' },
          { sql: 'SELECT c.nome, e.titolo, SUM(p.voto) FROM evento e JOIN categoria c ON c.id_categoria=e.id_categoria LEFT JOIN post p ON p.id_evento=e.id_evento GROUP BY e.id_evento, c.nome, e.titolo', m: 'Hai sommato i voti. Quale funzione calcola la media?' } ],
        aiuti: ['Un evento senza voti deve comparire nel risultato?', 'Serve un JOIN che conservi anche gli eventi senza post, e un raggruppamento sul codice dell’evento.', 'Parti da evento, collega categoria, poi post con un LEFT JOIN. Raggruppa per evento e ordina per categoria e titolo.'],
        soluzioneSql: `SELECT c.nome AS categoria, e.titolo, AVG(p.voto) AS voto_medio
FROM evento e
JOIN categoria c ON c.id_categoria = e.id_categoria
LEFT JOIN post p ON p.id_evento = e.id_evento
GROUP BY e.id_evento, c.nome, e.titolo
ORDER BY c.nome, e.titolo;`,
        commento: '<p>Raggruppare per <code>id_evento</code> tiene separati due eventi con lo stesso titolo. <code>AVG</code> ignora i valori vuoti: per chi non ha voti il risultato è NULL, non zero.</p>' },

      { id: 'qd', tipo: 'sql', modo: 'query', nome: 'Query d', dove: 'qd',
        piano: [
          ['che cosa contare', 'Eventi registrati o commenti scritti? Quale tabella lo dice?', 'inserisce'],
          ['per chi contare', 'Un conteggio per ogni membro: per che cosa raggruppi?'],
          ['come trovare il massimo', 'Prima un conteggio per ogni membro, poi il confronto. E se i primi sono due? Riprendi la tua ipotesi.'],
          ['scrivi e prova', 'Aggiungi per un momento il conteggio e controlla che sia davvero il più alto.'] ],
        consegna: 'Dati dell’utente che ha registrato il maggior numero di eventi. Mostra nickname, cognome, nome ed email.',
        tabelle: ['membro', 'evento'],
        nominativo: [1, 2],
        attesa: 'SELECT m.nickname, m.cognome, m.nome, m.email FROM membro m JOIN evento e ON e.id_membro=m.id_membro GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email HAVING COUNT(*) = (SELECT MAX(n) FROM (SELECT COUNT(*) AS n FROM evento GROUP BY id_membro) t)',
        varianti: [{ se: { pari: 'uno' },
          attesa: 'SELECT m.nickname, m.cognome, m.nome, m.email FROM membro m JOIN evento e ON e.id_membro=m.id_membro GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email ORDER BY COUNT(*) DESC, m.id_membro LIMIT 1',
          accetta: [
            { sql: 'SELECT m.nickname, m.cognome, m.nome, m.email FROM membro m JOIN evento e ON e.id_membro=m.id_membro GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email ORDER BY COUNT(*) DESC, m.id_membro DESC LIMIT 1', m: '' },
            { sql: 'SELECT m.nickname, m.cognome, m.nome, m.email FROM membro m JOIN evento e ON e.id_membro=m.id_membro GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email HAVING COUNT(*) = (SELECT MAX(n) FROM (SELECT COUNT(*) AS n FROM evento GROUP BY id_membro) t)', m: 'Escono tutti i pari merito, ma tu avevi deciso di mostrarne uno solo. Cambia la query o l’ipotesi.' } ],
          aiuti: ['Servono due tabelle: membro per i dati, evento per contare.', 'Raggruppa gli eventi per membro e metti i conteggi in ordine decrescente.', 'Dopo l’ordine tieni solo la prima riga: esiste una clausola apposta.'],
          soluzioneSql: `SELECT m.nickname, m.cognome, m.nome, m.email
FROM membro m
JOIN evento e ON e.id_membro = m.id_membro
GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email
ORDER BY COUNT(*) DESC, m.id_membro
LIMIT 1;`,
          commento: '<p>Segue la tua ipotesi: esce un solo utente. Ordinare anche per <code>id_membro</code> rende la scelta sempre uguale: tra i pari merito vince chi si è registrato prima.</p>' }],
        accetta: [
          { varianti: [{ se: { pari: 'tutti' }, togli: true }], sql: 'SELECT m.nickname, m.cognome, m.nome, m.email FROM membro m JOIN evento e ON e.id_membro=m.id_membro GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email ORDER BY COUNT(*) DESC, m.id_membro LIMIT 1', m: 'Funziona se il primo è uno solo. Qui Anna e Luca sono pari: se ne vuoi mostrare uno, scrivilo tra le ipotesi.' },
          { varianti: [{ se: { pari: 'tutti' }, togli: true }], sql: 'SELECT m.nickname, m.cognome, m.nome, m.email FROM membro m JOIN evento e ON e.id_membro=m.id_membro GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email ORDER BY COUNT(*) DESC, m.id_membro DESC LIMIT 1', m: 'Funziona se il primo è uno solo. Qui Anna e Luca sono pari: se ne vuoi mostrare uno, scrivilo tra le ipotesi.' } ],
        diagnosi: [
          { solo: { pari: 'tutti' }, sql: 'SELECT m.nickname, m.cognome, m.nome, m.email FROM membro m JOIN evento e ON e.id_membro=m.id_membro GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email ORDER BY COUNT(*) DESC, m.id_membro LIMIT 1', m: 'Anna e Luca hanno inserito tre eventi a testa, ma ne esce uno solo. Tu hai deciso di mostrarli tutti: con che cosa confronti ogni conteggio?' },
          { solo: { pari: 'tutti' }, sql: 'SELECT m.nickname, m.cognome, m.nome, m.email FROM membro m JOIN evento e ON e.id_membro=m.id_membro GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email ORDER BY COUNT(*) DESC, m.id_membro DESC LIMIT 1', m: 'Anna e Luca hanno inserito tre eventi a testa, ma ne esce uno solo. Tu hai deciso di mostrarli tutti: con che cosa confronti ogni conteggio?' },
          { sql: 'SELECT m.nickname, m.cognome, m.nome, m.email FROM membro m JOIN evento e ON e.id_membro=m.id_membro GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email', m: 'Ci sono tutti quelli che hanno inserito almeno un evento. Come tieni solo chi ne ha di più?' },
          { sql: 'SELECT m.nickname, m.cognome, m.nome, m.email FROM membro m JOIN post p ON p.id_membro=m.id_membro GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email HAVING COUNT(*) = (SELECT MAX(n) FROM (SELECT COUNT(*) AS n FROM post GROUP BY id_membro) t)', m: 'Hai contato i commenti. La richiesta riguarda gli eventi registrati.' },
          { sql: 'SELECT m.nickname, m.cognome, m.nome, m.email FROM membro m JOIN post p ON p.id_membro=m.id_membro GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email ORDER BY COUNT(*) DESC LIMIT 1', m: 'Hai contato i commenti. La richiesta riguarda gli eventi registrati.' } ],
        aiuti: ['Servono due tabelle: membro per i dati, evento per contare.', 'Raggruppa gli eventi per membro: ogni gruppo ha il suo conteggio, e un gruppo si filtra con HAVING.', 'Il numero più alto si trova con una sottoquery: conta gli eventi di ogni membro, poi prendi il massimo.'],
        soluzioneSql: `SELECT m.nickname, m.cognome, m.nome, m.email
FROM membro m
JOIN evento e ON e.id_membro = m.id_membro
GROUP BY m.id_membro, m.nickname, m.cognome, m.nome, m.email
HAVING COUNT(*) = (
  SELECT MAX(numero)
  FROM (SELECT COUNT(*) AS numero
        FROM evento
        GROUP BY id_membro) AS conteggi
);`,
        commento: '<p>La sottoquery più interna conta gli eventi di ogni membro, quella esterna prende il massimo. Con due primi a pari merito compaiono tutti e due.</p>' },

      { id: 'progetto', tipo: 'progetto', nome: 'Progetto web', guidata: true, unita: 'Passo', poi: 'Ora scrivi la pagina degli eventi.',
        consegna: 'Punto 6. Progetta il sito: prima le pagine e chi le usa, poi che cosa succede quando un membro scrive, infine i controlli.',
        destinatari: ['Solo membri', 'Tutti', 'Il sistema'],
        pagine: [
          { t: 'Registrazione', d: 'Nickname, nome, cognome, email, provincia e categorie preferite.', dove: 'nickname', guida: 'Chi apre questa pagina è già un membro?',
            bene: 'La apre chi non è ancora iscritto: non può essere riservata ai membri.',
            ok: 'Tutti', no: 'Per diventare membro bisogna passare da qui. Può chiedere il login?' },
          { t: 'Nuovo evento', d: 'Titolo, categoria, data, luogo, provincia e artisti.', dove: 'inserisce', guida: 'Chi inserisce gli eventi?',
            bene: 'Gli eventi li inseriscono i membri, e il sito deve sapere chi è stato.',
            ok: 'Solo membri', no: 'Rileggi le parole illuminate: da chi vengono inseriti?' },
          { t: 'Elenco degli eventi', d: 'Una categoria, in ordine cronologico, con filtro per provincia.', dove: 'elenco', guida: 'Leggi la frase che introduce l’elenco: a chi è offerto?',
            bene: 'La consultazione è aperta anche agli anonimi. È la pagina che scriverai tra poco.',
            ok: 'Tutti', no: 'Rileggi il par. 5: chi può consultare i dati?' },
          { t: 'Scheda dell’evento', d: 'Dati dell’evento, voto medio, commenti e voti.', dove: 'tutti-commenti', guida: 'Leggere e scrivere sono due cose diverse. Chi può leggere?',
            bene: 'I commenti li leggono tutti. Per scriverne uno serve il login.',
            ok: 'Tutti', no: 'Qui si leggono i commenti: serve essere registrati?' },
          { t: 'Scrivi un post', d: 'Commento e voto da 1 a 5 su un evento.', dove: 'post', guida: 'Chi può dire la sua?',
            bene: 'I post li scrivono i membri registrati: ogni voto ha un autore.',
            ok: 'Solo membri', no: 'Rileggi l’inizio del paragrafo: chi può interagire con la community?' },
          { t: 'Newsletter', d: 'Email con gli eventi della settimana seguente.', dove: 'newsletter', guida: 'Qualcuno deve premere un pulsante per farla partire?',
            bene: 'Non è una pagina: la prepara un programma che il server avvia da solo, per esempio ogni domenica.',
            ok: 'Il sistema', no: 'Rileggi come viene emessa: serve una persona davanti allo schermo?' }
        ],
        titoloPassaggi: 'Anna scrive un commento su un concerto e dà 4. Che cosa succede, in ordine?',
        dovePassaggi: 'post',
        passaggi: [
          { t: 'Anna compila il modulo e il browser lo invia al server', no: 'Tutto parte da Anna: qual è la prima mossa?' },
          { t: 'Il server controlla che Anna abbia fatto il login', no: 'Appena arriva la richiesta, che cosa deve sapere il server di chi la manda?' },
          { t: 'Il server controlla che il voto sia tra 1 e 5', no: 'Ora il server sa chi è. Prima di usare i dati ricevuti, che cosa manca?' },
          { t: 'Il server manda al database il comando INSERT', no: 'I controlli sono finiti: come si conserva il post?' },
          { t: 'Il database verifica i vincoli e salva la riga', no: 'Il comando è arrivato al database: che cosa fa prima di dire che è tutto a posto?' },
          { t: 'Il server mostra la scheda dell’evento con il nuovo commento', no: 'Il post è salvato: come lo scopre Anna?' }
        ],
        domande: [
          { dove: 'progetto-web', guida: 'Rileggi il punto 6: di quale utente parla, e che cosa deve poter fare?',
            t: 'Che cosa mostra la pagina di un utente registrato?', opzioni: [
            { t: 'I moduli per un nuovo evento e per un post', esito: 'ok', e: 'Sono le due operazioni che il testo riserva ai membri. Disegna la pagina con i campi di ogni modulo.' },
            { t: 'Solo l’elenco degli eventi', esito: 'no', e: 'Quello lo vedono anche gli anonimi. Il punto 6 chiede ciò che può fare un utente registrato.' } ] },
          { dove: 'post', guida: 'Il modulo arriva dal browser di Anna. Che cosa può cambiare lei prima di inviarlo?',
            t: 'Come fa il server a sapere chi ha scritto il post?', opzioni: [
            { t: 'Legge l’id del membro dalla sessione', esito: 'ok', e: 'La sessione sta sul server: Anna non può scrivere a nome di un altro.' },
            { t: 'Lo legge da un campo nascosto del modulo', esito: 'no', e: 'Un campo nascosto si può cambiare: Anna potrebbe firmarsi come Luca.' } ] },
          { dove: 'da-uno-a-cinque', guida: 'Immagina che qualcuno invii la richiesta senza passare dal tuo modulo.',
            t: 'Dove controlli che il voto sia tra 1 e 5?', opzioni: [
            { t: 'Nel browser, sul server e nel database', esito: 'ok', e: 'Il browser aiuta chi scrive, il server decide, e il CHECK protegge i dati se qualcosa sfugge.' },
            { t: 'Solo nel browser, con un menu da 1 a 5', esito: 'no', e: 'La richiesta si può inviare anche senza il menu, con il voto 100.' } ] },
          { dove: 'tutti-commenti', guida: 'Il commento lo scrive uno sconosciuto, e lo leggono tutti.',
            t: 'Un commento contiene codice HTML. Come lo mostri?', opzioni: [
            { t: 'Lo passo a htmlspecialchars quando lo stampo', esito: 'ok', e: 'Il browser lo mostra come testo e non lo esegue.' },
            { t: 'Lo stampo così com’è', esito: 'no', e: 'Chi legge la pagina eseguirebbe il codice di chi ha scritto. Come si chiama questo attacco?' } ] }
        ],
        aiuti: ['Per ogni pagina chiediti: si legge o si scrive?', 'Segui il viaggio di una richiesta: browser, server, database e ritorno.', 'Per ogni dato che arriva dal browser chiediti: e se qualcuno lo cambiasse?'] },

      { id: 'pagina', tipo: 'php', nome: 'Pagina PHP', dove: 'codice-web',
        piano: [
          ['chi può aprirla', 'Questa pagina è per i membri o per tutti? Serve il controllo del login?', 'a-tutti'],
          ['la prima volta', 'Quando la pagina si apre non è ancora stata scelta una categoria. Che cosa mostri?'],
          ['che cosa arriva', 'La categoria è un numero nell’indirizzo e chiunque può cambiarla. Quali valori accetti?'],
          ['un filtro facoltativo', 'Se la provincia è vuota, la condizione serve? Come la aggiungi solo quando c’è?', 'filtro'],
          ['l’ordine', 'In quale ordine vanno gli eventi?', 'elenco'],
          ['prova', 'Esegui la pagina con ognuna delle richieste qui sopra, poi premi Verifica.'] ], pagina: 'eventi.php',
        consegna: 'Punto 7. Scrivi eventi.php: un modulo con categoria e provincia e, sotto, gli eventi in ordine cronologico con titolo, data, luogo e provincia. Riceve nell’indirizzo «categoria» (l’id) e «provincia», che può essere vuota: in quel caso mostra gli eventi di tutta Italia.',
        casi: [
          { t: 'Prima apertura', d: 'Un visitatore apre la pagina e non ha ancora scelto niente', get: {} },
          { t: 'Concerti', d: 'Un visitatore cerca i concerti in tutta Italia', get: { categoria: '1', provincia: '' } },
          { t: 'Concerti a Milano', d: 'Un visitatore cerca i concerti in provincia di Milano', get: { categoria: '1', provincia: 'Milano' } },
          { t: 'Categoria errata', d: 'Qualcuno scrive nell’indirizzo una categoria che non è un numero', get: { categoria: 'abc', provincia: '' } }
        ],
        prove: [
          { t: 'Concerti a Milano', get: { categoria: '1', provincia: 'Milano' }, righe: [['Notte di jazz', 'Blue Hall'], ['Rock in piazza', 'Piazza Maggio']], vieta: ['Quartetto romano', 'Cori di montagna', 'Il lago dei cigni'], m: 'Compaiono anche eventi di altre province o di altre categorie. Controlla le condizioni della query.', messaggi: { manca: 'nella pagina mancano gli eventi richiesti. Controlla le condizioni e i parametri. Se hai chiesto il login, rileggi: la consultazione è aperta a tutti.' } },
          { t: 'Concerti in tutta Italia', get: { categoria: '1', provincia: '' }, righe: [['Notte di jazz', 'Blue Hall'], ['Quartetto romano', 'Sala Rossa'], ['Cori di montagna', 'Palasport'], ['Rock in piazza', 'Piazza Maggio']], vieta: ['Il lago dei cigni', 'Danza in cortile'], m: 'Compaiono anche eventi di altre categorie. Controlla la condizione sulla categoria.', messaggi: { manca: 'quando la provincia è vuota servono gli eventi di tutta Italia.' } },
          { t: 'Balletti', get: { categoria: '3', provincia: '' }, righe: [['Il lago dei cigni', 'Teatro Grande'], ['Danza in cortile', 'Cortile Bianco']], vieta: ['Notte di jazz', 'Rock in piazza'], m: 'Scegliendo i balletti compaiono anche i concerti. Usa la categoria ricevuta.' },
          { t: 'Con altri dati', variante: true, get: { categoria: '1', provincia: 'Milano' }, righe: [['Notte di jazz', 'Blue Hall'], ['Festa del blues', 'Arena Nuova'], ['Rock in piazza', 'Piazza Maggio']] },
          { t: 'Prima apertura', get: {}, cerca: ['<form', 'categoria', 'provincia'], m: 'Quando la pagina si apre senza richieste deve mostrare il modulo, con i campi categoria e provincia.' },
          { t: 'Categoria errata', get: { categoria: 'abc', provincia: '' }, rifiuta: 'Con una categoria che non è un numero la pagina risponde come se fosse tutto a posto: usa un codice come 400 e un messaggio.' },
          { t: 'Dato manomesso', attacco: true, get: { categoria: '1 OR 1=1', provincia: '' }, vieta: ['Il lago dei cigni', 'Danza in cortile', 'Sogno di una notte'], m: 'Con un pezzo di SQL al posto della categoria, la query cambia. Tieni il valore separato dal comando.' },
          { t: 'Dato manomesso', attacco: true, get: { categoria: '1', provincia: 'x\' OR \'1\'=\'1' }, vieta: ['Il lago dei cigni', 'Notte di jazz', 'Rock in piazza'], m: 'Con un pezzo di SQL al posto della provincia, la query cambia. Tieni il valore separato dal comando.' },
          { t: 'Dato manomesso', attacco: true, get: { categoria: '1', provincia: 'L\'Aquila' }, m: 'Basta una provincia con l’apostrofo, come L’Aquila, per rompere la query: quel valore entra nel testo SQL. Tienilo separato dal comando.' },
          { t: 'Provincia con un tag', get: { categoria: '1', provincia: '"><u>Milano</u>' }, grezzo: '<u>Milano', m: 'Se la provincia ricevuta contiene un tag, la pagina lo stampa così com’è e il browser lo esegue. Prima di mostrarla passala a htmlspecialchars.' },
          { t: 'Titolo con un tag', sql: "UPDATE evento SET titolo='<u>Notte</u> di jazz' WHERE id_evento=1;", get: { categoria: '1', provincia: 'Milano' }, grezzo: '<u>Notte', m: 'Il titolo lo scrive un membro: se contiene un tag, il browser lo esegue. Prima di stamparlo passalo a htmlspecialchars.' }
        ],
        messaggi: {
          manca: 'nella pagina mancano eventi che corrispondono alla richiesta. Controlla le condizioni e i parametri.',
          valori: 'accanto a ogni titolo deve esserci il luogo di quell’evento.',
          ordine: 'l’elenco deve essere in ordine cronologico, dall’evento più vecchio.',
          ok: 'La pagina è aperta a tutti, applica i filtri giusti e resiste ai valori manomessi.'
        },
        aiuti: ['La stessa pagina fa due cose: mostra il modulo e, se è arrivata una categoria, anche gli eventi.', 'La query ha sempre la condizione sulla categoria. Quella sulla provincia si aggiunge solo se è stata scritta.', 'L’ordine: controllo dei parametri, connessione, query, modulo, tabella HTML. Per la connessione usa new PDO(...) come sul tuo computer: qui risponde il database di prova.'],
        soluzioneCodice: `<?php
// eventi.php?categoria=1&provincia=Milano (la provincia può mancare)
// Pagina pubblica: la consultazione è aperta anche agli anonimi
$categoria = filter_input(INPUT_GET, 'categoria', FILTER_VALIDATE_INT);
$provincia = trim((string) filter_input(INPUT_GET, 'provincia'));
if (isset($_GET['categoria']) && !$categoria) {
    http_response_code(400);
    exit('Categoria non valida');
}

$pdo = new PDO('mysql:host=localhost;dbname=community;charset=utf8mb4',
    'utente', 'password', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$categorie = $pdo->query('SELECT id_categoria, nome
    FROM categoria ORDER BY nome')->fetchAll();

$eventi = [];
if ($categoria) {
    $sql = 'SELECT titolo, data_evento, luogo, provincia
        FROM evento WHERE id_categoria = ?';
    $valori = [$categoria];
    if ($provincia !== '') {      // il filtro è facoltativo
        $sql .= ' AND provincia = ?';
        $valori[] = $provincia;
    }
    $query = $pdo->prepare($sql . ' ORDER BY data_evento, titolo');
    $query->execute($valori);
    $eventi = $query->fetchAll();
}
?>
<form>
  <label>Categoria
    <select name="categoria" required>
      <?php foreach ($categorie as $c): ?>
      <option value="<?= $c['id_categoria'] ?>"
        <?= $c['id_categoria'] == $categoria ? 'selected' : '' ?>>
        <?= htmlspecialchars($c['nome']) ?></option>
      <?php endforeach; ?>
    </select></label>
  <label>Provincia <input name="provincia"
    value="<?= htmlspecialchars($provincia) ?>"></label>
  <button>Mostra</button>
</form>
<?php if ($categoria && !$eventi): ?>
<p>Nessun evento trovato.</p>
<?php elseif ($categoria): ?>
<table>
  <tr><th>Titolo</th><th>Data</th><th>Luogo</th><th>Provincia</th></tr>
  <?php foreach ($eventi as $e): ?>
  <tr>
    <td><?= htmlspecialchars($e['titolo']) ?></td>
    <td><?= date('d/m/Y', strtotime($e['data_evento'])) ?></td>
    <td><?= htmlspecialchars($e['luogo']) ?></td>
    <td><?= htmlspecialchars($e['provincia']) ?></td>
  </tr>
  <?php endforeach; ?>
</table>
<?php endif; ?>`,
        commento: '<p>Qui la pagina gira su un database di prova. Sul server cambi solo i dati della connessione. Al comando SQL si aggiunge soltanto un pezzo scritto da te: il nome della provincia passa sempre come parametro.</p>' }
    ]},

    { nome: 'Consigli', attivita: [
      { id: 'quesiti', tipo: 'quesiti', nome: 'Scegli i quesiti', quanti: 2, guidata: true, unita: 'Quesito',
        guida: 'Leggilo tutto e conta quante cose chiede. Poi di’ con sincerità come ti senti.',
        sento: ['Lo so fare', 'Ho dubbi', 'Non saprei iniziare'],
        consegna: 'Nella seconda parte se ne svolgono due su quattro. Leggili tutti, poi scegli.',
        voci: [
          { n: 'I', testo: 'In relazione al tema proposto nella prima parte, descriva in che modo è possibile integrare lo schema concettuale sopra sviluppato in modo da poter gestire anche inserzioni pubblicitarie. Ogni inserzione è costituita da un testo e un link e può essere correlata a una o più categorie di eventi in modo da essere visualizzata in funzione dei contenuti visitati e delle preferenze degli utenti.',
            t: 'Inserzioni pubblicitarie', c: 'Conviene se il tuo schema E-R ti convince: basta un’entità in più, collegata alle categorie. Il punto delicato è spiegare come si scelgono le inserzioni nei due casi, pagina visitata e preferenze.' },
          { n: 'II', testo: 'In relazione al tema proposto nella prima parte, progetti un layout di pagina idoneo a garantire un aspetto grafico comune a tutte le pagine dell’applicazione e ne codifichi alcuni elementi in un linguaggio per la formattazione di pagine Web a sua scelta.',
            t: 'Layout comune e fogli di stile', c: 'Conviene se hai pratica di HTML e CSS. Servono un disegno della pagina e un pezzo di codice. Rischio tipico: scrivere molto CSS e dimenticare di spiegare perché l’aspetto resta uguale in tutte le pagine.' },
          { n: 'III', testo: 'Si consideri la seguente tabella. Il candidato verifichi le proprietà di normalizzazione e proponga uno schema equivalente che rispetti la 3^ Forma Normale, motivando le scelte effettuate.',
            tabella: [['Cognome', 'Nome', 'Telefono', 'Livello', 'Tutor', 'Tel-tutor', 'Anticipo versato'], ['Verdi', 'Luisa', '345698741', 'avanzato', 'Bianca', '334563215', '100'], ['Neri', 'Enrico', '348523698', 'avanzato', 'Carlo', '369852147', '150'], ['Rosi', 'Rosa', '347532159', 'base', 'Alessio', '333214569', '120'], ['Bianchi', 'Paolo', '341236547', 'base', 'Carlo', '369852147', '150'], ['Rossi', 'Mario', '349567890', 'base', 'Carlo', '369852147', '90'], ['Neri', 'Enrico', '348523698', 'complementi', 'Dina', '373564987', '100']],
            t: 'Normalizzare una tabella', c: 'È il quesito più preciso: se conosci le tre forme normali sai quando hai finito. Parti dalla chiave: una persona può seguire più livelli. Poi cerca i dati che dipendono solo da una parte della chiave o da un altro dato.' },
          { n: 'IV', testo: 'Nella formalizzazione di uno schema concettuale, le associazioni tra entità sono caratterizzate da una cardinalità: esponga il significato e la casistica che si può presentare.',
            t: 'Le cardinalità delle associazioni', c: 'Teoria pura, ma l’hai appena usata. Serve un esempio per ogni caso: uno a uno, uno a molti, molti a molti, con minimo e massimo. Prendili dal tuo schema.' }
        ],
        aiuti: ['Leggi tutti e quattro i quesiti prima di iniziare la prima parte: il primo riusa il tuo schema.', 'Conta quante cose chiede ogni quesito: disegno, codice, spiegazione, motivazione.', 'Un quesito di teoria e uno pratico bilanciano il rischio.'] },
      { id: 'tempo', tipo: 'tempo', nome: 'Il tempo',
        piano: [
          ['parti dalla fine', 'Quanto tieni per rileggere? Fissalo subito: è la prima cosa che si sacrifica.'],
          ['la parte che regge le altre', 'Se sbagli qui, sbagli anche dopo. Qual è? Dalle abbastanza minuti.'],
          ['distribuisci il resto', 'In quale parte sei più lento? Arriva a 6 ore, poi premi Verifica.'] ],
        consegna: 'Hai 6 ore. Distribuisci i minuti e verifica se il piano regge.',
        voci: [
          { t: 'Lettura e scelta dei quesiti', v: 20, min: 10, m: 'Con meno di 10 minuti rischi di non accorgerti che la provincia dell’utente non è mai stata chiesta.' },
          { t: 'Analisi e schema E-R', v: 70, min: 45, m: 'Lo schema regge tutto il resto: un errore qui si ripete nelle tabelle e nelle query.' },
          { t: 'Schema logico', v: 25, min: 15, m: 'Lo schema logico è un punto a parte della traccia: non saltarlo.' },
          { t: 'Tabelle in SQL', v: 35, min: 20, m: 'Servono chiavi e vincoli: con meno di 20 minuti rischi di dimenticarne qualcuno.' },
          { t: 'Quattro query SQL', v: 55, min: 35, m: 'Le query sono quattro: con meno di 35 minuti non riesci a controllarle.' },
          { t: 'Pagina web e codice', v: 70, min: 45, m: 'I punti 6 e 7 chiedono sia il progetto sia il codice.' },
          { t: 'Due quesiti', v: 60, min: 40, m: 'I quesiti da svolgere sono due: calcola almeno 20 minuti ciascuno.' },
          { t: 'Rilettura', v: 25, min: 15, m: 'Lascia almeno 15 minuti per rileggere: è il momento in cui si trovano le richieste dimenticate.' }
        ],
        aiuti: ['I punti della prima parte sono sette: segna l’ora in cui vuoi finire ognuno.', 'Se una query non riesce, scrivi la struttura e vai avanti. Ci torni alla fine.', 'I minuti proposti nella soluzione sono un esempio, non una regola.'] },
      { id: 'valuta', tipo: 'valuta', nome: 'Rileggi il lavoro', guidata: true, unita: 'Indicatore',
        guida: 'Pensa a questa prova, non a come vai di solito. Che cosa risponderesti alla commissione?',
        consegna: 'Nel 2015 la valutazione era diversa. Qui trovi i quattro indicatori usati oggi: dove pensi di essere?',
        livelli: ['Da rivedere', 'Quasi', 'Sicuro'],
        voci: [
          { t: 'Conoscenze',
            prova: 'Spiega a voce, in un minuto, la differenza tra JOIN e LEFT JOIN.',
            p: 4, d: 'So spiegare chiavi, vincoli, raggruppamenti e tipi di JOIN che ho usato.', c: 'Riprendi le lezioni di SQL sui punti in cui hai aperto più aiuti.' },
          { t: 'Analisi del caso e scelte', dove: 'analisi',
            prova: 'Il punto 1 parla di «possibili soluzioni»: per ogni ipotesi, sai dire quale alternativa hai scartato?',
            p: 6, d: 'Ogni ipotesi è scritta e motivata, e lo schema la rispetta.', c: 'Torna a «Le tue ipotesi»: per ognuna aggiungi l’alternativa e un «perché».' },
          { t: 'Completezza e correttezza', dove: 'er',
            prova: 'Scorri la traccia dal punto 1 al punto 7: sai dire dove hai risposto a ognuno?',
            p: 6, d: 'Ho risposto a tutti i punti da 1 a 7 e le query danno il risultato atteso.', c: 'Rileggi i punti da 1 a 7 nella traccia e spunta quelli davvero completi.' },
          { t: 'Capacità di argomentare', dove: 'motivato',
            prova: 'Racconta il tuo schema E-R a voce, senza guardarlo. Ti fermi da qualche parte?',
            p: 4, d: 'Chi legge capisce le mie scelte senza chiedermi nulla.', c: 'Fai leggere le tue ipotesi a un compagno: se ti fa domande, manca un pezzo.' }
        ],
        aiuti: ['I punti in gioco sono 20 in tutto. Dieci riguardano argomentazione e scelte motivate.', 'Rileggi come se fossi la commissione: che cosa chiederesti all’orale?', 'Copia il riepilogo e confrontalo con quello di un compagno.'] }
    ]}
  ],

  schemaSql: `
CREATE TABLE membro (id_membro INTEGER PRIMARY KEY, nickname VARCHAR(30) NOT NULL UNIQUE, nome VARCHAR(50) NOT NULL, cognome VARCHAR(50) NOT NULL, email VARCHAR(100) NOT NULL UNIQUE, provincia VARCHAR(40) NOT NULL);
CREATE TABLE categoria (id_categoria INTEGER PRIMARY KEY, nome VARCHAR(40) NOT NULL UNIQUE);
INSERT INTO membro VALUES (1,'annab','Anna','Bianchi','bianchi@esempio.it','Milano'),(2,'lucan','Luca','Neri','neri@esempio.it','Roma'),(3,'sarag','Sara','Gallo','gallo@esempio.it','Torino'),(4,'adac','Ada','Conti','conti@esempio.it','Milano'),(5,'paolog','Paolo','Greco','greco@esempio.it','Bologna');
INSERT INTO categoria VALUES (1,'Concerti'),(2,'Teatro'),(3,'Balletti');`,
  /* Aggiunte allo schema base per le query (nell'attività «Tabelle» le scrive lo studente). */
  datiQuery: `
INSERT INTO evento VALUES
(1,'Notte di jazz','2015-05-20','Blue Hall','Milano',1,1),
(2,'Sogno di una notte','2015-04-11','Teatro Verdi','Torino',2,1),
(3,'Sogno di una notte','2015-07-03','Teatro Nuovo','Bologna',2,2),
(4,'Il lago dei cigni','2015-06-05','Teatro Grande','Bologna',3,2),
(5,'Rock in piazza','2015-07-12','Piazza Maggio','Milano',1,1),
(6,'Quartetto romano','2015-06-02','Sala Rossa','Roma',1,2),
(7,'Cori di montagna','2015-06-28','Palasport','Torino',1,3),
(8,'Danza in cortile','2015-06-18','Cortile Bianco','Roma',3,3);
INSERT INTO interesse VALUES (1,1),(1,2),(2,1),(3,3),(4,2),(5,1),(5,3);
INSERT INTO post VALUES
(5,1,5,'Serata splendida','2015-05-21'),(2,1,4,'Suono ottimo','2015-05-22'),
(5,2,2,'Troppo lungo','2015-04-12'),(2,2,3,'Buona regia, sala fredda','2015-04-13'),
(1,4,5,'Da rivedere','2015-06-06'),(5,4,3,'Poca visibilità','2015-06-06'),
(1,6,4,'Bravi tutti','2015-06-03');`,
  /* Secondo controllo con dati diversi: smaschera le risposte scritte a mano. */
  varianteSql: `
INSERT INTO membro VALUES (6,'elenar','Elena','Riva','riva@esempio.it','Roma');
INSERT INTO evento VALUES (9,'Festa del blues','2015-06-10','Arena Nuova','Milano',1,1);
INSERT INTO post VALUES (4,9,3,'Discreto','2015-06-11'),(4,1,3,'Mi aspettavo di più','2015-06-11');`
};
