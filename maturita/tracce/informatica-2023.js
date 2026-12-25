/* Contenuti della prova. Qui non c'è codice del percorso: solo testo, risposte e controlli.
   Marcatori nel testo: {e:id|parole} entità, {a:…} attributo, {v:…} vincolo, {r:…} richiesta. */
(window.TRACCE = window.TRACCE || {})['informatica-2023'] = {
  id: 'informatica-2023',
  titolo: 'Informatica 2023',
  sottotitolo: 'Una piattaforma di giochi educativi',
  codice: 'A038',
  minuti: 360,
  fonte: 'Ministero dell’istruzione e del merito, esame di Stato 2023, sessione ordinaria, codice A038.',

  testo: [
    { t: 'Una scuola vuole progettare una piattaforma web per la fruizione di educational games (ovvero videogiochi in ambito educativo), per migliorare l’apprendimento nelle varie materie.' },
    { t: 'Ciascun {e:docente|docente}, una volta completata la registrazione alla piattaforma, {v:crea-classi|può creare una o più classi virtuali} (identificate da {a:classe-nome|un nome} e {a:classe-materia|una materia di pertinenza}: es. 3B, matematica) e aprire l’iscrizione alle singole {e:classe|classi} ai propri {e:studente|studenti} tramite la condivisione del {a:codice|codice iscrizione} (link o QR-code).' },
    { t: 'Nella piattaforma è presente il catalogo dei {e:videogioco|videogiochi didattici}, classificati in base ad un {v:elenco|elenco di argomenti prestabiliti} (es: triangoli, legge di Ohm, verismo …): ciascun {e:docente|docente} può selezionare {v:propone|uno o più videogiochi} per includerli in una {e:classe|classe virtuale}. Per ogni {e:videogioco|videogioco} è presente un {a:titolo|titolo}, una {a:breve|descrizione breve} {v:max160|di massimo 160 caratteri}, una {a:estesa|descrizione estesa}, il {a:monete-max|numero di “monete virtuali”} che si possono raccogliere all’interno del gioco e {v:tre-immagini|fino a tre immagini} sul gioco.' },
    { t: 'Uno {e:studente|studente} si iscriverà sulla piattaforma {v:iscrizioni|alle classi cui è stato invitato} (es: 3B matematica, 3B italiano ...) tramite il relativo {a:codice|codice iscrizione}, e all’interno di ciascuna classe troverà i link ai videogiochi didattici proposti dal docente. Svolgendo ciascun videogioco, lo studente potrà raccogliere sequenzialmente delle monete tramite quiz o attività da completare. Una moneta è un riconoscimento che viene assegnato nel videogioco al raggiungimento di determinati traguardi educativi graduali.' },
    { t: 'Attraverso il {a:monete|numero di monete}, raccolte man mano da uno studente {v:monete-classe|in ciascun videogioco di quella classe}, si può determinare {r:classifica-gioco|una classifica per ciascun gioco} e anche {r:classifica-generale|una classifica generale} comprensiva di tutti i giochi della classe; il docente può quindi seguire l’andamento degli studenti e supportarli individualmente nel completamento della raccolta delle monete.' },
    { t: 'Il candidato, fatte le opportune {r:ipotesi|ipotesi aggiuntive}, sviluppi:' },
    { n: '1.', t: 'un’analisi della realtà di riferimento, giungendo alla definizione di uno {r:er|schema concettuale} della base di dati che, a suo {r:motivato|motivato giudizio}, sia idoneo a gestire la realtà presentata;' },
    { n: '2.', t: 'il relativo {r:logico|schema logico};' },
    { n: '3.', t: 'la {r:ddl|definizione in linguaggio SQL di un sottoinsieme delle relazioni} della base di dati in cui siano presenti alcune di quelle che contengono vincoli di integrità referenziale e/o vincoli di dominio, se esistenti;' },
    { n: '4.', t: 'le interrogazioni espresse in linguaggio SQL che restituiscono:' },
    { n: 'a)', t: 'l’elenco {r:qa|in ordine alfabetico dei giochi classificati per uno specifico argomento};' },
    { n: 'b)', t: 'la {r:qb|classifica degli studenti di una certa classe virtuale}, in base alle monete raccolte per un certo gioco;' },
    { n: 'c)', t: 'il {r:qc|numero di classi in cui è utilizzato ciascun videogioco del catalogo};' },
    { n: '5.', t: 'il {r:progetto-web|progetto di massima della struttura dell’applicazione web} per la gestione della realtà sopra presentata;' },
    { n: '6.', t: 'una {r:codice-web|parte significativa dell’applicazione web} che consente l’interazione con la base di dati, utilizzando appropriati linguaggi a scelta sia lato client che lato server.' }
  ],

  /* La domanda guida lo studente verso ciò che ha saltato, senza nominarlo quando possibile. */
  bersagli: {
    docente: 'Chi si registra per primo e organizza il lavoro degli altri?',
    'crea-classi': 'Quante classi può avere la stessa persona? Dove lo dice il testo?',
    'classe-nome': 'Le classi 3B di matematica e 3B di italiano sono la stessa classe? Che cosa serve per distinguerle?',
    'classe-materia': 'Le classi 3B di matematica e 3B di italiano sono la stessa classe? Che cosa serve per distinguerle?',
    classe: 'Dove si incontrano chi insegna, chi impara e i giochi?',
    studente: 'Di chi bisogna ricordare i progressi?',
    codice: 'Che cosa riceve chi è invitato, per poter entrare?',
    videogioco: 'Che cosa contiene il catalogo?',
    elenco: 'Chi inserisce un gioco può inventare un argomento nuovo?',
    propone: 'Quanti giochi può contenere una classe?',
    titolo: 'Quali informazioni descrivono ogni elemento del catalogo? Contale nel testo.',
    breve: 'Quali informazioni descrivono ogni elemento del catalogo? Contale nel testo.',
    max160: 'C’è un numero che limita la lunghezza di un testo?',
    estesa: 'Quali informazioni descrivono ogni elemento del catalogo? Contale nel testo.',
    'monete-max': 'Ogni gioco ha un proprio limite di raccolta: dove è scritto?',
    'tre-immagini': 'C’è un numero massimo che riguarda le figure?',
    iscrizioni: 'Uno studente può stare in più di una classe? Quale parola lo fa capire?',
    monete: 'Quale quantità serve per costruire le classifiche?',
    'monete-classe': 'Le monete si contano per gioco e basta, oppure conta anche dove si è giocato?',
    'classifica-gioco': 'Quante classifiche diverse chiede il testo?',
    'classifica-generale': 'Quante classifiche diverse chiede il testo?',
    ipotesi: 'Che cosa puoi aggiungere tu quando il testo non basta?',
    er: 'Qual è il primo prodotto da consegnare?',
    motivato: 'Basta disegnare lo schema o devi anche spiegare le scelte?',
    logico: 'Che cosa viene subito dopo il disegno?',
    ddl: 'Devi scrivere tutte le tabelle in SQL o solo alcune?',
    qa: 'La prima interrogazione chiede anche un ordine: quale?',
    qb: 'La seconda interrogazione riguarda tutti gli studenti o solo alcuni?',
    qc: 'La terza interrogazione parla di alcuni giochi o di ciascuno?',
    'progetto-web': 'Quale punto chiede di descrivere e non di programmare?',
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
          { t: 'Docente', dove: 'docente', guida: 'Si può contare? Ha informazioni sue, da conservare?',
            bene: 'Ha dati propri, come nome ed e-mail, ed esiste anche prima di creare una classe.',
            ok: 'Entità', no: 'Un docente ha dati propri ed esiste anche senza classi.' },
          { t: 'Materia della classe', dove: 'classe-materia', guida: 'Nel testo sta accanto al nome della classe. È una cosa a sé o descrive qualcos’altro?',
            bene: 'Descrive la classe, come il suo nome.',
            ok: 'Attributo', accetta: { 'Entità': 'Materia come entità va bene, se vuoi un elenco controllato di materie. Scrivilo tra le ipotesi.' }, no: 'Chiediti di quale oggetto è una caratteristica.' },
          { t: 'Classe virtuale', dove: 'classe', guida: 'Quante informazioni dà il testo su una classe? Una sola o più di una?',
            bene: 'Ha un nome, una materia e un codice, e si collega a docenti, studenti e giochi.',
            ok: 'Entità', no: 'Ha un nome, una materia e un codice: è solo una caratteristica di qualcos’altro?' },
          { t: 'Codice iscrizione', dove: 'codice', guida: 'È qualcosa con dati propri o un singolo valore? Di chi è?',
            bene: 'È un singolo valore e appartiene alla classe: ogni classe ha il suo.',
            ok: 'Attributo', no: 'A quale oggetto appartiene questo valore?' },
          { t: 'Iscrizione', dove: 'iscrizioni', guida: 'Trova il verbo: chi si iscrive, e a che cosa?',
            bene: 'Collega uno studente a una classe. Lo stesso studente può averne più di una.',
            ok: 'Associazione', no: 'Collega due oggetti che esistono già: quali?' },
          { t: 'Argomento', dove: 'elenco', guida: 'Il testo dice «prestabiliti»: chi li decide, e quando?',
            bene: 'L’elenco esiste prima dei giochi: ogni gioco sceglie da lì, senza inventare nomi nuovi.',
            ok: 'Entità', accetta: { 'Attributo': 'Si può fare, ma l’elenco è prestabilito: con un semplice testo chi impedisce di scrivere «triangolo» e «triangoli»? Motiva la scelta.' }, no: 'L’elenco esiste prima dei giochi.' },
          { t: 'Immagine del gioco', dove: 'tre-immagini', guida: 'Quante ne può avere un solo gioco? Quel numero conta.',
            bene: 'Un gioco ne può avere più di una, quindi conviene tenerle a parte e collegarle al gioco.',
            ok: 'Entità', accetta: { 'Attributo': 'Tre attributi facoltativi vanno bene, perché il massimo è fissato. Motiva la scelta.' }, no: 'Un gioco può averne più di una.' },
          { t: 'Monete raccolte', dove: 'monete', guida: 'È un numero che cresce mentre si gioca. Da che cosa dipende?',
            bene: 'Dipende dallo studente, dal gioco e dalla classe: descrive il loro incontro. Va memorizzato, perché non si ricava da altri dati.',
            ok: 'Attributo', no: 'È un numero. Di che cosa è una caratteristica: dello studente, del gioco o del loro incontro?' },
          { t: 'Classifica', dove: 'classifica-gioco', guida: 'Anna raccoglie una moneta in più. Che cosa cambia nella classifica?',
            bene: 'Si ottiene ordinando le monete con una query. Salvarla vorrebbe dire aggiornarla ogni volta.',
            ok: 'Si calcola', no: 'Se una moneta in più cambia la classifica, conviene salvarla?' }
        ],
        aiuti: ['Un’entità ha dati propri e si può contare: «quante classi ci sono?»', 'Un’associazione è spesso un verbo tra due nomi: chi si iscrive a che cosa?', 'Se un valore si ottiene da altri dati con una query, di solito non si memorizza.'] },

      { id: 'aperti', tipo: 'abbina', nome: 'Lo dice o no?', guidata: true, luceDopo: true, unita: 'Domanda', poi: 'Hai trovato i quattro punti aperti: ora decidi tu.',
        consegna: 'Un’ipotesi serve solo dove la traccia tace. Per ogni domanda cerca la risposta nel testo: c’è, o devi deciderla tu?',
        opzioni: ['Lo dice il testo', 'Devo deciderlo io'],
        voci: [
          { t: 'Quante immagini può avere al massimo un gioco?', dove: 'tre-immagini', guida: 'Cerca un numero nella parte che descrive il catalogo.', ok: 'Lo dice il testo',
            bene: 'Il testo dice «fino a tre». Non è un’ipotesi: è un vincolo da rispettare.', no: 'Rileggi le parole illuminate: il numero massimo c’è già.' },
          { t: 'Lo stesso gioco può avere più argomenti?', dove: 'elenco', guida: 'Il testo parla di giochi classificati per argomento. Dice anche quanti?', ok: 'Devo deciderlo io',
            bene: 'Il testo dice che i giochi sono classificati, ma non in quanti argomenti. Sarà una tua ipotesi.', no: 'Rileggi le parole illuminate: parlano di un elenco. Dicono quanti argomenti può avere un gioco?' },
          { t: 'Anna trova lo stesso gioco in due classi: le sue monete si contano insieme o separate?', dove: 'monete-classe', guida: 'Il testo racconta proprio questo caso?', ok: 'Devo deciderlo io',
            bene: 'Il testo parla dei giochi «di quella classe», ma il caso di un gioco in due classi non lo racconta. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono dove si raccolgono le monete. Dicono anche che cosa succede se il gioco è in due classi?' },
          { t: 'Un docente può creare più classi?', dove: 'crea-classi', guida: 'Cerca che cosa può fare il docente dopo la registrazione.', ok: 'Lo dice il testo',
            bene: 'Il testo dice «una o più classi virtuali»: è già deciso.', no: 'Rileggi le parole illuminate: quante classi può creare?' },
          { t: 'Chi inserisce un gioco può inventare un argomento nuovo?', dove: 'elenco', guida: 'Cerca com’è fatto l’elenco degli argomenti.', ok: 'Lo dice il testo',
            bene: 'L’elenco è di argomenti «prestabiliti»: si sceglie tra quelli.', no: 'Rileggi le parole illuminate: che cosa vuol dire «prestabiliti»?' },
          { t: 'Chi si è iscritto ma non ha ancora giocato compare in classifica?', dove: 'classifica-generale', guida: 'Cerca dove si parla di classifiche. Chi ne fa parte?', ok: 'Devo deciderlo io',
            bene: 'Il testo dice su che cosa si basa la classifica, non che cosa fare con chi ha zero monete. Sarà una tua ipotesi.', no: 'Rileggi intorno alle parole illuminate: c’è scritto che cosa succede a chi non ha monete?' },
          { t: 'Un gioco che nessuna classe usa compare nella query c?', dove: 'qc', guida: 'Guarda bene di quali giochi parla la richiesta.', ok: 'Lo dice il testo',
            bene: 'La traccia dice «ciascun videogioco del catalogo»: anche quelli mai scelti, con 0 classi.', no: 'Rileggi le parole illuminate: alcuni giochi o tutti?' },
          { t: 'Quanto può essere lunga la descrizione breve?', dove: 'max160', guida: 'Cerca che cosa descrive ogni gioco del catalogo.', ok: 'Lo dice il testo',
            bene: 'Il testo dice «di massimo 160 caratteri»: è un vincolo, non un’ipotesi.', no: 'Rileggi le parole illuminate: il limite è scritto.' },
          { t: 'Le immagini vanno in una tabella a parte o in colonne del videogioco?', dove: 'tre-immagini', guida: 'Il testo descrive la realtà. Dice anche come organizzare i dati?', ok: 'Devo deciderlo io',
            bene: 'Il testo dice quante sono, non come conservarle: è una scelta di progetto. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono quante immagini ci sono. Dicono anche dove metterle?' }
        ],
        aiuti: ['Cerca nel testo la parola principale della domanda e rileggi tutta la frase.', 'Un numero, «ciascun» o «uno o più» sono risposte: lì la traccia ha già deciso.', 'Se per rispondere devi aggiungere qualcosa di tuo, è un punto aperto.'] },

      { id: 'scelte', tipo: 'scelte', nome: 'Le tue ipotesi', ipotesi: true, libera: 'Hai notato un altro punto che la traccia non decide? Se non ne trovi, vai avanti.', guidata: true, unita: 'Ipotesi',
        consegna: 'Ecco i quattro punti che la traccia lascia aperti. Per ognuno scegli, guarda la conseguenza e scrivi l’ipotesi con parole tue.',
        domande: [
          { chiave: 'monete', comune: 'classe', dove: 'monete-classe', guida: 'Rileggi le parole illuminate: dicono dove si contano le monete.',
            t: 'Lo stesso gioco è proposto in due classi di Anna. Come conti le sue monete?', opzioni: [
            { t: 'Separate per ogni classe', valore: 'classe', breve: 'monete separate per ogni classe', esito: 'ok', e: 'Il testo parla di monete raccolte «in ciascun videogioco di quella classe». Lo schema dovrà ricordare studente, classe e gioco insieme.',
              esempio: 'Si suppone che le monete siano contate separatamente per ogni classe, anche se il gioco è lo stesso, perché la traccia parla di monete raccolte «in ciascun videogioco di quella classe».' },
            { t: 'Una volta sola per gioco', valore: 'gioco', breve: 'monete contate una volta sola per gioco', esito: 'si', e: 'Accettabile se lo motivi. Le monete di Anna varranno però in tutte e due le classifiche, anche se ha giocato in una sola classe.',
              esempio: 'Si suppone che le monete di uno studente in un gioco siano contate una volta sola e valgano in tutte le classi che lo propongono, perché misurano un traguardo già raggiunto dallo studente.' },
            { t: 'Un solo totale per studente', esito: 'no', e: 'Con un totale unico non puoi più ricavare la classifica di un singolo gioco.' } ] },
          { chiave: 'argomenti', comune: 'piu', dove: 'elenco', guida: 'Il testo non dà un numero. Prova con un gioco vero: triangoli e angoli insieme.',
            t: 'Un gioco può riguardare più argomenti?', opzioni: [
            { t: 'Sì, uno o più', valore: 'piu', breve: 'uno o più argomenti per gioco', esito: 'ok', e: 'Servirà un’associazione molti a molti tra gioco e argomento.',
              esempio: 'Si suppone che un videogioco possa trattare uno o più argomenti dell’elenco, perché la traccia non fissa un limite e un gioco può unire temi vicini.' },
            { t: 'No, uno solo', valore: 'uno', breve: 'un solo argomento per gioco', esito: 'si', e: 'Accettabile: lo schema è più semplice. Un gioco su triangoli e angoli dovrà però stare in un solo elenco.',
              esempio: 'Si suppone che ogni videogioco sia classificato in un solo argomento, quello principale, perché la traccia non dice che possano essere più di uno e la ricerca nel catalogo resta semplice.' } ] },
          { chiave: 'immagini', comune: 'tabella', dove: 'tre-immagini', guida: 'Pensa a un gioco con una sola immagine e a uno con tre. Che cosa resta vuoto?',
            t: 'Le immagini sono al massimo tre. Come le memorizzi?', opzioni: [
            { t: 'In una tabella a parte', valore: 'tabella', breve: 'immagini in una tabella a parte', esito: 'ok', e: 'Nessuna colonna vuota. Il limite di tre va però imposto con un vincolo, per esempio un numero da 1 a 3.',
              esempio: 'Si suppone che le immagini siano conservate in una tabella collegata al videogioco e numerate da 1 a 3, perché la traccia ne ammette «fino a tre» e molti giochi potrebbero averne meno.' },
            { t: 'In tre colonne facoltative', valore: 'colonne', breve: 'immagini in tre colonne del videogioco', esito: 'si', e: 'Accettabile: il massimo è fissato e il limite è automatico. Molti giochi avranno colonne vuote.',
              esempio: 'Si suppone che le immagini siano memorizzate in tre campi facoltativi del videogioco, perché la traccia ne ammette «fino a tre» e questo limite non cambierà.' },
            { t: 'In una sola colonna, separate da virgole', esito: 'no', e: 'Una colonna con più valori non rispetta la prima forma normale: cambiare una sola immagine diventa scomodo.' } ] },
          { chiave: 'classifica', dove: 'classifica-generale', guida: 'A che cosa serve la classifica al docente? Leggi come continua la frase.',
            t: 'Sara è iscritta ma non ha ancora giocato. Compare in classifica?', opzioni: [
            { t: 'Sì, con 0 monete', valore: 'iscritti', breve: 'in classifica tutti gli iscritti', esito: 'ok', e: 'Il docente vede subito chi ha bisogno di aiuto, come chiede il testo. La query dovrà partire dagli iscritti.',
              esempio: 'Si suppone che nella classifica compaiano tutti gli iscritti alla classe, con 0 monete se non hanno ancora giocato, perché il docente deve poter vedere anche chi non ha iniziato.' },
            { t: 'No, solo chi ha giocato', valore: 'giocato', breve: 'in classifica solo chi ha giocato', esito: 'si', e: 'Accettabile se lo scrivi. Il docente però non vedrà chi non ha mai iniziato.',
              esempio: 'Si suppone che nella classifica compaiano solo gli studenti che hanno raccolto almeno una moneta, perché la traccia la costruisce sul numero di monete raccolte.' } ] }
        ],
        aiuti: ['Cerca nel testo le parole che indicano quantità: «ciascun», «uno o più», «fino a».', 'Prova ogni scelta su un caso concreto: Anna, due classi, lo stesso gioco.', 'Un’ipotesi è utile quando dice che cosa hai deciso e perché.'] }
    ]},

    { nome: 'Svolgi', attivita: [
      { id: 'er', tipo: 'er', nome: 'Schema E-R', guidata: true, unita: 'Associazione',
        consegna: 'Costruisci lo schema un’associazione alla volta: prima le entità che collega, poi (minimo, massimo).',
        varianti: [{ se: { immagini: 'colonne' }, consegna: 'Costruisci lo schema un’associazione alla volta: prima le entità, poi (minimo, massimo). Le immagini sono attributi di VIDEOGIOCO, come hai deciso.' }],
        valori: ['0,1', '1,1', '0,3', '0,N', '1,N'],
        altezza: 440,
        entita: [
          { id: 'DOCENTE', x: 90, y: 150 }, { id: 'CLASSE', x: 390, y: 150 }, { id: 'VIDEOGIOCO', x: 650, y: 150 },
          { id: 'STUDENTE', x: 380, y: 390 }, { id: 'ARGOMENTO', x: 670, y: 390 }, { id: 'IMMAGINE', x: 380, y: 50, varianti: [{ se: { immagini: 'colonne' }, togli: true }] } ],
        associazioni: [
          { id: 'crea', dove: 'crea-classi', guida: 'Chi crea che cosa? Tocca le due entità che questa associazione collega.',
            no: 'Rileggi le parole illuminate: chi crea, e che cosa?',
            x: 235, y: 150, w: 52, linee: ['M155 150H183', 'M287 150H325'], rami: [
            { e: 'DOCENTE', x: 160, y: 120, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 un docente appena registrato, senza classi, non potrebbe esistere.' }, d: 'Quante classi può creare un docente? E appena registrato?' },
            { e: 'CLASSE', x: 320, y: 120, a: 'end', ok: ['1,1'], d: 'Da quanti docenti è creata una classe?' } ] },
          { id: 'propone', consiglio: 'Nell’elaborato aggiungi una frase per ogni scelta non ovvia. Per esempio: «Una classe può non avere ancora giochi, perché il docente li sceglie dopo averla creata».', dove: 'propone', guida: 'Dove finiscono i giochi scelti dal docente? Tocca due entità.',
            no: 'Il docente sceglie, ma i giochi in che cosa vengono inclusi? Il docente si ricava da lì.',
            x: 515, y: 150, w: 52, linee: ['M455 150H463', 'M567 150H585'], rami: [
            { e: 'CLASSE', x: 460, y: 120, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 non puoi creare una classe vuota e scegliere i giochi dopo.' }, d: 'Quanti giochi può contenere una classe? E appena creata?' },
            { e: 'VIDEOGIOCO', x: 580, y: 120, a: 'end', ok: ['0,N'], d: 'Un gioco del catalogo può essere usato in più classi? E in nessuna?' } ] },
          { id: 'iscrizione', dove: 'iscrizioni', guida: 'Chi si iscrive, e a che cosa? Tocca due entità.',
            no: 'Chi usa il codice iscrizione? E per entrare dove?',
            x: 340, y: 270, w: 56, linee: ['M340 174V238', 'M340 302V366'], rami: [
            { e: 'CLASSE', x: 332, y: 194, a: 'end', ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 la classe non può esistere prima del primo iscritto.' }, d: 'Quanti studenti può avere una classe? E prima di condividere il codice?' },
            { e: 'STUDENTE', x: 332, y: 358, a: 'end', ok: ['0,N'], accetta: { '1,N': 'Va bene se supponi che ci si registri sempre con un codice. Scrivilo tra le ipotesi.' }, d: 'A quante classi si può iscrivere uno studente?' } ] },
          { id: 'raccoglie', dove: 'monete-classe', guida: 'Che cosa devi sapere per dire di chi sono le monete e dove le ha raccolte? Tocca tutte le entità che servono.',
            no: 'Di chi sono le monete? In quale gioco e in quale classe le ha raccolte?', manca: 'Fin qui va bene, ma manca un pezzo. Rileggi le parole illuminate: da che cosa dipendono le monete?',
            varianti: [{ se: { monete: 'gioco' }, guida: 'Hai deciso di contare le monete una volta sola per gioco. Che cosa serve per dire di chi sono e dove le ha raccolte?',
              no: 'Conti le monete una volta sola per gioco: la classe serve ancora? Servono chi e quale gioco.', linee: ['M590 270H612V174', 'M530 302V390H445'], rami: [
              { e: 'VIDEOGIOCO', x: 604, y: 194, a: 'end', ok: ['0,N'], d: 'Un gioco può avere risultati di tanti studenti? E di nessuno?' },
              { e: 'STUDENTE', x: 453, y: 382, ok: ['0,N'], d: 'Uno studente può avere risultati in più giochi? E in nessuno?' } ] }],
            x: 530, y: 270, w: 60, nota: 'monete', linee: ['M470 270H425V174', 'M590 270H612V174', 'M530 302V390H445'], rami: [
            { e: 'CLASSE', x: 433, y: 194, ok: ['0,N'], d: 'In una classe si registrano i risultati di quanti studenti e giochi?' },
            { e: 'VIDEOGIOCO', x: 604, y: 194, a: 'end', ok: ['0,N'], d: 'Un gioco può avere risultati di tanti studenti? E di nessuno?' },
            { e: 'STUDENTE', x: 453, y: 382, ok: ['0,N'], d: 'Uno studente può avere risultati in più giochi? E in nessuno?' } ] },
          { id: 'riguarda', dove: 'elenco', guida: 'Il catalogo è diviso per temi. Tocca le due entità collegate.',
            no: 'Che cosa viene classificato, e in base a che cosa?',
            x: 690, y: 270, w: 58, linee: ['M690 174V238', 'M690 302V366'], rami: [
            { e: 'VIDEOGIOCO', x: 698, y: 194, varianti: [
                { se: { argomenti: 'uno' }, ok: ['1,1'], accetta: { '0,1': 'Con minimo 0 un gioco potrebbe restare senza argomento: nessuno lo troverebbe con la query a.' }, d: 'Hai deciso che un gioco ha un solo argomento: qual è il massimo?' },
                { se: { argomenti: 'piu' }, accetta: { '0,N': 'Con minimo 0 un gioco potrebbe restare senza argomento: nessuno lo troverebbe con la query a.' }, d: 'Hai deciso che un gioco può avere più argomenti: qual è il massimo? E può essercene uno senza argomento?' } ], ok: ['1,N'], accetta: { '1,1': 'Coerente se hai scelto un solo argomento per gioco.', '0,N': 'Con minimo 0 un gioco potrebbe restare senza argomento: nessuno lo troverebbe con la query a.' }, d: 'I giochi sono «classificati»: può essercene uno senza argomento?' },
            { e: 'ARGOMENTO', x: 698, y: 358, ok: ['0,N'], accetta: { '1,N': 'L’elenco è prestabilito: un argomento può esistere prima di avere giochi.' }, d: 'Un argomento può non avere ancora giochi?' } ] },
          { id: 'illustra', varianti: [{ se: { immagini: 'colonne' }, togli: true }], dove: 'tre-immagini', guida: 'A che cosa si riferiscono le immagini? Tocca due entità.',
            no: 'Rileggi le parole illuminate: fino a tre immagini di che cosa?',
            x: 560, y: 50, w: 52, linee: ['M650 126V50H612', 'M508 50H445'], rami: [
            { e: 'VIDEOGIOCO', x: 658, y: 96, ok: ['0,3'], d: 'Il testo dice «fino a tre».' },
            { e: 'IMMAGINE', x: 453, y: 40, ok: ['1,1'], d: 'Un’immagine è di quanti giochi?' } ] } ],
        aiuti: ['Il minimo risponde a «può esistere senza?». Il massimo risponde a «quanti al più?».', 'Leggi ogni ramo partendo dall’entità: «una classe è creata da minimo … e massimo … docenti».', 'Pensa al primo giorno: classi appena create, docenti appena registrati, giochi appena inseriti.'] },

      { id: 'logico', tipo: 'abbina', nome: 'Schema logico', guidata: true, unita: 'Collegamento', poi: 'Ora scegli quali tabelle scrivere.',
        consegna: 'Trasforma lo schema E-R in tabelle: dove va a finire ogni collegamento?',
        schema: [['DOCENTE', '<b>id_docente</b>, nome, cognome, email, password_hash'], ['STUDENTE', '<b>id_studente</b>, nome, cognome, email, password_hash'], ['CLASSE', '<b>id_classe</b>, nome, materia, codice_iscrizione'], ['VIDEOGIOCO', '<b>id_gioco</b>, titolo, descrizione_breve, descrizione_estesa, monete_max'], ['ARGOMENTO', '<b>id_argomento</b>, nome'], ['IMMAGINE', '<b>numero</b>, percorso']],
        varianti: [{ se: { immagini: 'colonne' }, schema: [['DOCENTE', '<b>id_docente</b>, nome, cognome, email, password_hash'], ['STUDENTE', '<b>id_studente</b>, nome, cognome, email, password_hash'], ['CLASSE', '<b>id_classe</b>, nome, materia, codice_iscrizione'], ['VIDEOGIOCO', '<b>id_gioco</b>, titolo, descrizione_breve, descrizione_estesa, monete_max'], ['ARGOMENTO', '<b>id_argomento</b>, nome']] }],
        voci: [
          { t: 'crea (docente, classe)', dove: 'crea-classi', guida: 'Guarda i massimi del tuo schema: da quale lato c’è un solo valore?',
            bene: 'Una classe ha un solo docente: basta una colonna in CLASSE.',
            metti: { 'Chiave esterna in CLASSE': [['CLASSE', '<i>id_docente</i>']], 'Chiave esterna in DOCENTE': [['DOCENTE', '<i>id_classe</i>']], 'Tabella a parte': [['CREA', '<b><i>id_docente</i>, <i>id_classe</i></b>']] }, opzioni: ['Chiave esterna in CLASSE', 'Chiave esterna in DOCENTE', 'Tabella a parte'], ok: 'Chiave esterna in CLASSE', no: 'Un docente ha molte classi: in quale tabella basta un solo valore?' },
          { t: 'iscrizione (studente, classe)', dove: 'iscrizioni', guida: 'C’è un lato in cui il massimo è 1, oppure sono molti da tutte e due le parti?',
            bene: 'Molti studenti in molte classi: ogni iscrizione è una riga, con le due chiavi.',
            metti: { 'Chiave esterna in STUDENTE': [['STUDENTE', '<i>id_classe</i>']], 'Chiave esterna in CLASSE': [['CLASSE', '<i>id_studente</i>']], 'Tabella a parte': [['ISCRIZIONE', '<b><i>id_studente</i>, <i>id_classe</i></b>, data_iscrizione']] }, opzioni: ['Chiave esterna in STUDENTE', 'Chiave esterna in CLASSE', 'Tabella a parte'], ok: 'Tabella a parte', no: 'Molti studenti e molte classi: una sola colonna basta?' },
          { t: 'propone (classe, videogioco)', dove: 'propone', guida: 'Lo stesso gioco può stare in più classi? E una classe può avere più giochi?',
            bene: 'Molti da tutte e due le parti: ogni riga dice quale gioco è proposto in quale classe.',
            metti: { 'Chiave esterna in CLASSE': [['CLASSE', '<i>id_gioco</i>']], 'Chiave esterna in VIDEOGIOCO': [['VIDEOGIOCO', '<i>id_classe</i>']], 'Tabella a parte': [['PROPOSTA', '<b><i>id_classe</i>, <i>id_gioco</i></b>']] }, opzioni: ['Chiave esterna in CLASSE', 'Chiave esterna in VIDEOGIOCO', 'Tabella a parte'], ok: 'Tabella a parte', no: 'Una classe ha più giochi e un gioco sta in più classi.' },
          { t: 'illustra (videogioco, immagine)', varianti: [{ se: { immagini: 'colonne' }, t: 'immagini (di videogioco)', guida: 'Hai deciso di usare tre colonne. E se un gioco ha una sola immagine?',
              bene: 'Il testo dice «fino a tre»: le colonne che non servono restano vuote.', no: 'Un gioco può avere una sola immagine, e ogni colonna deve contenere un solo valore. Questa scelta regge?',
              opzioni: ['Tre colonne obbligatorie', 'Tre colonne che possono restare vuote', 'Una colonna con i percorsi separati da virgole'], ok: 'Tre colonne che possono restare vuote',
              metti: { 'Tre colonne obbligatorie': [['VIDEOGIOCO', 'immagine1, immagine2, immagine3']], 'Tre colonne che possono restare vuote': [['VIDEOGIOCO', 'immagine1, immagine2, immagine3 (facoltative)']], 'Una colonna con i percorsi separati da virgole': [['VIDEOGIOCO', 'immagini']] } }], dove: 'tre-immagini', guida: 'Un’immagine a quanti giochi appartiene?',
            bene: 'Ogni immagine è di un solo gioco: basta una colonna in IMMAGINE.',
            metti: { 'Chiave esterna in IMMAGINE': [['IMMAGINE', '<b><i>id_gioco</i></b>']], 'Chiave esterna in VIDEOGIOCO': [['VIDEOGIOCO', '<i>id_immagine</i>']], 'Tabella a parte': [['ILLUSTRA', '<b><i>id_gioco</i>, <i>id_immagine</i></b>']] }, opzioni: ['Chiave esterna in IMMAGINE', 'Chiave esterna in VIDEOGIOCO', 'Tabella a parte'], ok: 'Chiave esterna in IMMAGINE', no: 'Ogni immagine è di un solo gioco.' },
          { t: 'riguarda (videogioco, argomento)', dove: 'elenco', guida: 'Torna alla tua ipotesi: un gioco può avere uno o più argomenti?',
            bene: 'Con uno o più argomenti per gioco serve una tabella a parte, che unisce le due chiavi.',
            metti: { 'Chiave esterna in VIDEOGIOCO': [['VIDEOGIOCO', '<i>id_argomento</i>']], 'Chiave esterna in ARGOMENTO': [['ARGOMENTO', '<i>id_gioco</i>']], 'Tabella a parte': [['CLASSIFICAZIONE', '<b><i>id_gioco</i>, <i>id_argomento</i></b>']] }, opzioni: ['Chiave esterna in VIDEOGIOCO', 'Chiave esterna in ARGOMENTO', 'Tabella a parte'], ok: 'Tabella a parte', accetta: { 'Chiave esterna in VIDEOGIOCO': 'Coerente solo se hai supposto un unico argomento per gioco.' }, no: 'Dipende dalla tua ipotesi sugli argomenti.',
            varianti: [
              { se: { argomenti: 'uno' }, ok: 'Chiave esterna in VIDEOGIOCO', accetta: {}, bene: 'Un gioco ha un solo argomento: basta una colonna in VIDEOGIOCO.', no: 'Hai deciso che un gioco ha un solo argomento, mentre un argomento ha molti giochi. In quale tabella basta un solo valore?' },
              { se: { argomenti: 'piu' }, accetta: {}, no: 'Hai deciso che un gioco può avere più argomenti, e un argomento ha molti giochi. Una sola colonna basta?' } ] },
          { t: 'Chiave primaria di RISULTATO (monete)', dove: 'monete-classe', guida: 'Pensa ad Anna: quando due righe sarebbero un doppione?',
            bene: 'Una sola riga per studente, classe e gioco: le monete di Anna restano separate in ogni classe.',
            metti: { 'studente, gioco': [['RISULTATO', '<b><i>id_studente</i>, <i>id_gioco</i></b>, monete']], 'studente, classe, gioco': [['RISULTATO', '<b><i>id_studente</i>, <i>id_classe</i>, <i>id_gioco</i></b>, monete']], 'studente, classe': [['RISULTATO', '<b><i>id_studente</i>, <i>id_classe</i></b>, monete']] }, opzioni: ['studente, gioco', 'studente, classe, gioco', 'studente, classe'], ok: 'studente, classe, gioco', accetta: { 'studente, gioco': 'Coerente solo se hai deciso di contare le monete una volta sola per gioco.' }, no: 'Quante righe servono per Anna, che gioca a più giochi nella stessa classe?',
            varianti: [
              { se: { monete: 'gioco' }, ok: 'studente, gioco', accetta: {}, bene: 'Una sola riga per studente e gioco: le monete di Anna valgono in tutte le sue classi.', no: 'Hai deciso di contare le monete una volta sola per gioco. Quante righe deve avere Anna per lo stesso gioco?' },
              { se: { monete: 'classe' }, accetta: {}, no: 'Hai deciso di separare le monete per classe. Con questa chiave Anna può avere una riga per ogni gioco e per ogni classe?' } ] }
        ],
        aiuti: ['Associazione uno a molti: la chiave esterna va dalla parte in cui il massimo è 1.', 'Associazione molti a molti: serve una tabella con le due chiavi.', 'Per la chiave di RISULTATO chiediti quando due righe sarebbero un doppione.'] },

      { id: 'quali', tipo: 'abbina', nome: 'Quali tabelle?', guidata: true, unita: 'Tabella', poi: 'Ora scrivile in SQL.', accettato: 'Così il sottoinsieme regge. Ora scrivi le tabelle in SQL.',
        consegna: 'Il punto 3 chiede solo un sottoinsieme delle tabelle, con alcune di quelle che hanno vincoli. All’esame lo scegli tu: quali conviene scrivere?',
        opzioni: ['Conviene scriverla', 'Posso lasciarla fuori'],
        voci: [
          { t: 'risultato', dove: 'monete-classe', guida: 'A quali altre tabelle si collega? E le monete possono avere qualunque valore?',
            ok: 'Conviene scriverla', bene: 'Ha chiavi esterne e un valore da controllare: le monete non possono essere negative. È la tabella che mostra di più.',
            no: 'Guarda che cosa contiene: chiavi esterne e un numero che non può essere negativo. È proprio ciò che chiede il punto 3.' },
          { t: 'argomento', dove: 'ddl', guida: 'Quante colonne ha? Si collega a qualcosa?',
            ok: 'Posso lasciarla fuori', bene: 'Ha solo un codice e un nome: è corretta, ma mostra poco.',
            no: 'Scriverla non è un errore, ma non ha chiavi esterne: usa il tempo per una tabella con più vincoli.' },
          { t: 'iscrizione', dove: 'iscrizioni', guida: 'Che cosa collega? Che cosa non si deve ripetere?',
            ok: 'Conviene scriverla', bene: 'Collega studente e classe con due chiavi esterne, e la chiave primaria di due colonne impedisce di iscriversi due volte.',
            no: 'Ha due chiavi esterne e una chiave primaria di due colonne: sono i vincoli che il punto 3 vuole vedere.' },
          { t: 'classe', dove: 'ddl', guida: 'Quante chiavi esterne ha? Mostra qualcosa che le altre tabelle scelte non mostrano già?',
            ok: 'Posso lasciarla fuori', bene: 'Si può lasciare fuori: ha una sola chiave esterna, verso docente, e le tabelle con più vincoli bastano.',
            accetta: { 'Conviene scriverla': 'Va bene anche scriverla: ha una chiave esterna verso docente e un codice di iscrizione che non si ripete. Nel prossimo esercizio la trovi già pronta.' }, no: 'Va bene anche scriverla: ha una chiave esterna verso docente e un codice di iscrizione che non si ripete. Nel prossimo esercizio la trovi già pronta.' },
          { t: 'proposta', dove: 'ddl', guida: 'Quale altra tabella ha bisogno di sapere quali giochi sono proposti in una classe?',
            ok: 'Conviene scriverla', bene: 'Ha due chiavi esterne, e risultato si collega proprio a lei: così le monete riguardano solo giochi proposti in quella classe.',
            no: 'Collega classe e gioco con due chiavi esterne. E risultato si riferisce a lei: conviene scriverle insieme.' },
          { t: 'docente', dove: 'ddl', guida: 'Quali vincoli mostrerebbe, oltre alla chiave primaria?',
            ok: 'Posso lasciarla fuori', bene: 'Contiene solo i dati di una persona e non dipende da altre tabelle.',
            no: 'Scriverla non è un errore, ma non ha chiavi esterne: quale tabella ne mostra di più?' } ],
        aiuti: ['Rileggi il punto 3: quali tabelle vuole vedere per forza?', 'Per ogni tabella conta le chiavi esterne e i valori da controllare.', 'Una tabella con solo un codice e un nome si scrive in un attimo, ma mostra poco.'] },

      { id: 'ddl', tipo: 'sql', modo: 'ddl', nome: 'Tabelle', dove: 'ddl',
        piano: [
          ['una tabella alla volta', 'Comincia da iscrizione. Che cosa collega? Da quali tabelle arrivano i suoi dati?', 'iscrizioni'],
          ['che cosa non si ripete', 'In ogni tabella, quale combinazione di colonne può comparire una volta sola?', 'monete-classe'],
          ['che cosa deve esistere già', 'Può iscriversi uno studente che non c’è? Come lo impedisci?'],
          ['quali valori sono assurdi', 'Quale numero di monete non ha senso? Il database lo deve rifiutare.'],
          ['controlla', 'Rileggi chiavi e vincoli, poi premi Verifica: provo a inserire righe giuste e righe sbagliate.'] ],
        consegna: 'Scrivi le tabelle <code>iscrizione</code> (id_studente, id_classe, data_iscrizione), <code>proposta</code> (id_classe, id_gioco) e <code>risultato</code> (id_studente, id_classe, id_gioco, monete), con chiavi e vincoli. Le altre ci sono già.',
        tabelle: ['docente', 'studente', 'classe', 'videogioco'],
        prove: [
          { sql: "INSERT INTO iscrizione (id_studente, id_classe, data_iscrizione) VALUES (1,1,'2026-09-15'),(2,1,'2026-09-15'),(1,2,'2026-09-16')", deve: 'riuscire', m: 'Uno studente deve potersi iscrivere a più classi, e una classe deve poter avere più studenti.' },
          { sql: 'INSERT INTO proposta (id_classe, id_gioco) VALUES (1,1),(1,2),(2,1)', deve: 'riuscire', m: 'Una classe deve poter avere più giochi, e un gioco deve poter stare in più classi.' },
          { sql: 'INSERT INTO risultato (id_studente, id_classe, id_gioco, monete) VALUES (1,1,1,20),(1,1,2,5),(1,2,1,8),(2,1,1,0)', deve: 'riuscire', m: 'Anna gioca a due giochi nella stessa classe, e allo stesso gioco in due classi: le righe devono poter convivere.' },
          { sql: "INSERT INTO iscrizione (id_studente, id_classe, data_iscrizione) VALUES (1,1,'2026-10-01')", deve: 'fallire', m: 'In iscrizione lo stesso studente si è iscritto due volte alla stessa classe. Quale vincolo lo impedisce?' },
          { sql: "INSERT INTO iscrizione (id_studente, id_classe, data_iscrizione) VALUES (99,1,'2026-10-01')", deve: 'fallire', m: 'In iscrizione è entrato uno studente che non esiste. Quale vincolo lo impedisce?' },
          { sql: 'INSERT INTO proposta (id_classe, id_gioco) VALUES (1,1)', deve: 'fallire', m: 'In proposta lo stesso gioco compare due volte nella stessa classe.' },
          { sql: 'INSERT INTO proposta (id_classe, id_gioco) VALUES (1,99)', deve: 'fallire', m: 'In proposta è entrato un gioco che non esiste.' },
          { sql: 'INSERT INTO risultato (id_studente, id_classe, id_gioco, monete) VALUES (1,1,1,30)', deve: 'fallire', m: 'In risultato ci sono due righe per lo stesso studente, la stessa classe e lo stesso gioco: quale vale?' },
          { sql: 'INSERT INTO risultato (id_studente, id_classe, id_gioco, monete) VALUES (2,1,2,-5)', deve: 'fallire', m: 'In risultato è entrato un numero di monete negativo. La traccia chiede anche vincoli di dominio.' },
          { sql: 'INSERT INTO risultato (id_studente, id_classe, id_gioco, monete) VALUES (99,1,1,5)', deve: 'fallire', m: 'In risultato è entrato uno studente che non esiste.' },
          { sql: 'INSERT INTO risultato (id_studente, id_classe, id_gioco, monete) VALUES (3,1,1,5)', deve: 'fallire', consiglio: true, m: 'Funziona, ma accetta monete per uno studente non iscritto a quella classe. Puoi impedirlo facendo riferimento a iscrizione con una chiave esterna di due colonne.' },
          { sql: 'INSERT INTO risultato (id_studente, id_classe, id_gioco, monete) VALUES (1,2,2,5)', deve: 'fallire', consiglio: true, m: 'Funziona, ma accetta monete per un gioco non proposto in quella classe. Puoi impedirlo facendo riferimento a proposta con una chiave esterna di due colonne.' }
        ],
        aiuti: ['Parti da iscrizione: quale coppia di colonne non si deve ripetere?', 'Una chiave primaria di più colonne si scrive in fondo alla tabella. Ogni chiave esterna indica tabella e colonna di riferimento.', 'Per limitare i valori ammessi in una colonna esiste il vincolo CHECK.'],
        soluzioneSql: `CREATE TABLE iscrizione (
  id_studente INT NOT NULL,
  id_classe INT NOT NULL,
  data_iscrizione DATE NOT NULL,
  PRIMARY KEY (id_studente, id_classe),
  FOREIGN KEY (id_studente) REFERENCES studente(id_studente),
  FOREIGN KEY (id_classe) REFERENCES classe(id_classe)
);

CREATE TABLE proposta (
  id_classe INT NOT NULL,
  id_gioco INT NOT NULL,
  PRIMARY KEY (id_classe, id_gioco),
  FOREIGN KEY (id_classe) REFERENCES classe(id_classe),
  FOREIGN KEY (id_gioco) REFERENCES videogioco(id_gioco)
);

CREATE TABLE risultato (
  id_studente INT NOT NULL,
  id_classe INT NOT NULL,
  id_gioco INT NOT NULL,
  monete INT NOT NULL DEFAULT 0 CHECK (monete >= 0),
  PRIMARY KEY (id_studente, id_classe, id_gioco),
  FOREIGN KEY (id_studente, id_classe)
    REFERENCES iscrizione(id_studente, id_classe),
  FOREIGN KEY (id_classe, id_gioco)
    REFERENCES proposta(id_classe, id_gioco)
);`,
        commento: '<p>Le chiavi esterne di due colonne garantiscono che le monete riguardino uno studente iscritto e un gioco proposto in quella classe. Il limite massimo di monete del gioco coinvolge un’altra tabella: va controllato dall’applicazione o con un trigger.</p>' },

      { id: 'qa', tipo: 'sql', modo: 'query', nome: 'Query a', dove: 'qa',
        piano: [
          ['che cosa mostrare', 'Quale colonna chiede il testo? E in quale ordine?'],
          ['dove sono i dati', 'Apri le tabelle qui sopra: dove sta il titolo del gioco? E il nome dell’argomento?'],
          ['come si collegano', 'Quale tabella fa da ponte tra le altre due?'],
          ['scrivi e prova', 'Premi Esegui e controlla: ci sono solo i giochi sui triangoli?'] ],
        consegna: 'Elenco in ordine alfabetico dei giochi classificati per uno specifico argomento. Usa l’argomento <code>triangoli</code>.',
        tabelle: ['videogioco', 'classificazione', 'argomento'],
        attesa: "SELECT v.titolo FROM videogioco v JOIN classificazione c ON c.id_gioco=v.id_gioco JOIN argomento a ON a.id_argomento=c.id_argomento WHERE a.nome='triangoli' ORDER BY v.titolo",
        ordine: [0],
        diagnosi: [ { sql: 'SELECT titolo FROM videogioco', m: 'Ci sono tutti i giochi, anche quelli su altri argomenti. Controlla la condizione e i collegamenti tra le tabelle.' } ],
        aiuti: ['In quale tabella è scritto il nome dell’argomento? E il titolo del gioco? Come si raggiungono?', 'Tra videogioco e argomento c’è la tabella classificazione: servono due collegamenti.', 'Collega le tre tabelle, filtra sul nome dell’argomento, poi ordina per titolo.'],
        soluzioneSql: `SELECT v.titolo
FROM videogioco v
JOIN classificazione c ON c.id_gioco = v.id_gioco
JOIN argomento a ON a.id_argomento = c.id_argomento
WHERE a.nome = 'triangoli'
ORDER BY v.titolo;` },

      { id: 'qb', tipo: 'sql', modo: 'query', nome: 'Query b', dove: 'qb',
        piano: [
          ['chi deve comparire', 'Tutti gli iscritti o solo chi ha già giocato? Riprendi la tua ipotesi.'],
          ['dove sono i dati', 'Apri le tabelle qui sopra: dove sono i nomi, le monete e gli iscritti alla classe?'],
          ['chi rischia di sparire', 'Sara è iscritta ma non ha monete. Che cosa le succede quando colleghi le tabelle?'],
          ['quale classe e quale gioco', 'Anna gioca allo stesso gioco in due classi. Dove controlli la classe? E il gioco?'],
          ['scrivi e prova', 'Premi Esegui: il primo è chi ha più monete? C’è una riga di troppo?'] ],
        consegna: 'Classifica degli studenti di una classe, in base alle monete raccolte per un certo gioco. Usa la classe <code>1</code> e il gioco <code>1</code>. Mostra cognome, nome e monete.',
        tabelle: ['studente', 'iscrizione', 'risultato', 'classe', 'videogioco'],
        varianti: [{ se: { classifica: 'giocato' },
          piano: [
            ['chi deve comparire', 'Hai deciso di mostrare solo chi ha giocato. In quale tabella ci sono proprio quelle persone?'],
            ['dove sono i dati', 'Apri le tabelle qui sopra: dove sono i nomi? E le monete?'],
            ['quale classe e quale gioco', 'Anna gioca allo stesso gioco in due classi. Dove controlli la classe? E il gioco?'],
            ['scrivi e prova', 'Premi Esegui: il primo è chi ha più monete? C’è una riga di troppo?'] ],
          attesa: 'SELECT s.cognome, r.monete m FROM risultato r JOIN studente s ON s.id_studente=r.id_studente WHERE r.id_classe=1 AND r.id_gioco=1 ORDER BY m DESC',
          accetta: [
            { sql: "SELECT s.cognome||' '||s.nome, r.monete m FROM risultato r JOIN studente s ON s.id_studente=r.id_studente WHERE r.id_classe=1 AND r.id_gioco=1 ORDER BY m DESC", m: '' },
            { sql: "SELECT s.nome||' '||s.cognome, r.monete m FROM risultato r JOIN studente s ON s.id_studente=r.id_studente WHERE r.id_classe=1 AND r.id_gioco=1 ORDER BY m DESC", m: '' },
            { sql: 'SELECT s.cognome, COALESCE(r.monete,0) m FROM iscrizione i JOIN studente s ON s.id_studente=i.id_studente LEFT JOIN risultato r ON r.id_studente=i.id_studente AND r.id_classe=i.id_classe AND r.id_gioco=1 WHERE i.id_classe=1 ORDER BY m DESC', m: 'Compare anche chi non ha giocato, ma tu avevi deciso di no. Cambia la query o l’ipotesi.' },
            { sql: 'SELECT s.cognome, r.monete m FROM iscrizione i JOIN studente s ON s.id_studente=i.id_studente LEFT JOIN risultato r ON r.id_studente=i.id_studente AND r.id_classe=i.id_classe AND r.id_gioco=1 WHERE i.id_classe=1 ORDER BY m DESC', m: 'Compare anche chi non ha giocato, ma tu avevi deciso di no. Cambia la query o l’ipotesi.' } ],
          aiuti: ['Chi deve comparire in classifica? Parti dalla tabella che contiene proprio quelle persone.', 'Chi ha giocato ha una riga in risultato: basta collegarla al nome dello studente.', 'Le condizioni sono due: la classe e il gioco. Poi pensa all’ordine.'],
          soluzioneSql: `SELECT s.cognome, s.nome, r.monete
FROM risultato r
JOIN studente s ON s.id_studente = r.id_studente
WHERE r.id_classe = 1 AND r.id_gioco = 1
ORDER BY r.monete DESC, s.cognome, s.nome;`,
          commento: '<p>Segue la tua ipotesi: chi non ha ancora giocato non compare. Per mostrarlo con 0 dovresti partire da iscrizione e usare LEFT JOIN.</p>' }],
        attesa: 'SELECT s.cognome, COALESCE(r.monete,0) m FROM iscrizione i JOIN studente s ON s.id_studente=i.id_studente LEFT JOIN risultato r ON r.id_studente=i.id_studente AND r.id_classe=i.id_classe AND r.id_gioco=1 WHERE i.id_classe=1 ORDER BY m DESC',
        ordine: [1],
        accetta: [
          { sql: "SELECT s.cognome||' '||s.nome, COALESCE(r.monete,0) m FROM iscrizione i JOIN studente s ON s.id_studente=i.id_studente LEFT JOIN risultato r ON r.id_studente=i.id_studente AND r.id_classe=i.id_classe AND r.id_gioco=1 WHERE i.id_classe=1 ORDER BY m DESC", m: '' },
          { sql: "SELECT s.nome||' '||s.cognome, COALESCE(r.monete,0) m FROM iscrizione i JOIN studente s ON s.id_studente=i.id_studente LEFT JOIN risultato r ON r.id_studente=i.id_studente AND r.id_classe=i.id_classe AND r.id_gioco=1 WHERE i.id_classe=1 ORDER BY m DESC", m: '' },
          { sql: 'SELECT s.cognome, r.monete m FROM iscrizione i JOIN studente s ON s.id_studente=i.id_studente LEFT JOIN risultato r ON r.id_studente=i.id_studente AND r.id_classe=i.id_classe AND r.id_gioco=1 WHERE i.id_classe=1 ORDER BY m DESC', m: 'Chi non ha giocato compare con NULL. In una classifica sarebbe più chiaro uno zero: quale funzione sostituisce NULL?' },
          { varianti: [{ se: { classifica: 'iscritti' }, togli: true }], sql: 'SELECT s.cognome, r.monete m FROM risultato r JOIN studente s ON s.id_studente=r.id_studente WHERE r.id_classe=1 AND r.id_gioco=1 ORDER BY m DESC', m: 'Funziona per chi ha già giocato, ma Sara è iscritta e non compare. Se è una scelta, scrivila tra le ipotesi. Se hai usato LEFT JOIN, controlla dove hai messo la condizione sul gioco.' } ],
        diagnosi: [
          { solo: { classifica: 'iscritti' }, sql: 'SELECT s.cognome, r.monete m FROM risultato r JOIN studente s ON s.id_studente=r.id_studente WHERE r.id_classe=1 AND r.id_gioco=1 ORDER BY m DESC', m: 'C’è solo chi ha già giocato. Tu hai deciso che compaiono tutti gli iscritti: dov’è Sara? Se hai usato LEFT JOIN, controlla dove hai messo la condizione sul gioco.' },
          { sql: 'SELECT s.cognome, r.monete FROM risultato r JOIN studente s ON s.id_studente=r.id_studente WHERE r.id_gioco=1', m: 'Ci sono anche monete raccolte in un’altra classe. Dove controlli la classe?' },
          { sql: 'SELECT s.cognome, COALESCE(r.monete,0) FROM iscrizione i JOIN studente s ON s.id_studente=i.id_studente LEFT JOIN risultato r ON r.id_studente=i.id_studente AND r.id_gioco=1 WHERE i.id_classe=1', m: 'Anna compare due volte: stai prendendo anche le monete che ha raccolto in un’altra classe.' },
          { sql: 'SELECT s.cognome, r.monete FROM risultato r JOIN studente s ON s.id_studente=r.id_studente WHERE r.id_classe=1', m: 'Ci sono le monete di tutti i giochi della classe: la richiesta riguarda un solo gioco.' },
          { sql: 'SELECT s.cognome, COALESCE(SUM(r.monete),0) FROM iscrizione i JOIN studente s ON s.id_studente=i.id_studente LEFT JOIN risultato r ON r.id_studente=i.id_studente AND r.id_classe=i.id_classe WHERE i.id_classe=1 GROUP BY s.id_studente, s.cognome', m: 'Questa è la classifica generale, con tutti i giochi. Qui serve quella di un solo gioco.' } ],
        aiuti: ['Chi deve comparire in classifica? Parti dalla tabella che contiene proprio quelle persone.', 'Se vuoi conservare anche chi non ha ancora giocato, serve un JOIN che non elimini le righe senza corrispondenza.', 'Le condizioni sul gioco e sulla classe del risultato stanno nel collegamento, quella sulla classe degli iscritti nel WHERE.'],
        soluzioneSql: `SELECT s.cognome, s.nome, COALESCE(r.monete, 0) AS monete
FROM iscrizione i
JOIN studente s ON s.id_studente = i.id_studente
LEFT JOIN risultato r ON r.id_studente = i.id_studente
                     AND r.id_classe = i.id_classe
                     AND r.id_gioco = 1
WHERE i.id_classe = 1
ORDER BY monete DESC, s.cognome, s.nome;`,
        commento: '<p>Se sposti <code>r.id_gioco = 1</code> nel WHERE, gli studenti senza monete spariscono: per loro quel valore è NULL.</p>' },

      { id: 'qc', tipo: 'sql', modo: 'query', nome: 'Query c', dove: 'qc',
        piano: [
          ['chi deve comparire', '«Ciascun videogioco»: anche quello che nessuna classe usa?'],
          ['che cosa contare', 'Conti le righe o le classi? Per un gioco mai usato deve uscire zero.'],
          ['per che cosa raggruppare', 'E se due giochi avessero lo stesso titolo?'],
          ['scrivi e prova', 'Premi Esegui e cerca il gioco che nessuna classe usa: c’è? Con quale numero?'] ],
        consegna: 'Numero di classi in cui è utilizzato ciascun videogioco del catalogo. Mostra titolo e numero di classi.',
        tabelle: ['videogioco', 'proposta', 'classe'],
        attesa: 'SELECT v.titolo, COUNT(p.id_classe) FROM videogioco v LEFT JOIN proposta p ON p.id_gioco=v.id_gioco GROUP BY v.id_gioco, v.titolo',
        diagnosi: [
          { sql: 'SELECT v.titolo, COUNT(*) FROM videogioco v JOIN proposta p ON p.id_gioco=v.id_gioco GROUP BY v.id_gioco, v.titolo', m: 'I numeri sono giusti, ma manca un gioco. Rileggi: «ciascun videogioco del catalogo».' },
          { sql: 'SELECT v.titolo, COUNT(*) FROM videogioco v LEFT JOIN proposta p ON p.id_gioco=v.id_gioco GROUP BY v.id_gioco, v.titolo', m: 'Un gioco mai proposto risulta usato in 1 classe. Che cosa conta COUNT(*)?' },
          { sql: 'SELECT v.titolo, COUNT(p.id_classe) FROM videogioco v LEFT JOIN proposta p ON p.id_gioco=v.id_gioco GROUP BY v.titolo', m: 'Con questi dati sembra giusta. Ma se due giochi avessero lo stesso titolo? Controlla per che cosa raggruppi.' } ],
        aiuti: ['Un gioco che nessuna classe usa deve comparire nel risultato?', 'Serve un tipo di JOIN che conservi anche i giochi senza classi.', 'Parti dai giochi, collega le classi, raggruppa per gioco e conta le classi, non le righe.'],
        soluzioneSql: `SELECT v.id_gioco, v.titolo, COUNT(p.id_classe) AS numero_classi
FROM videogioco v
LEFT JOIN proposta p ON p.id_gioco = v.id_gioco
GROUP BY v.id_gioco, v.titolo
ORDER BY v.titolo;`,
        commento: '<p><code>COUNT(p.id_classe)</code> ignora i NULL, quindi un gioco mai proposto vale 0. <code>COUNT(*)</code> conterebbe comunque la sua riga.</p>' },

      { id: 'progetto', tipo: 'progetto', nome: 'Progetto web', guidata: true, unita: 'Passo', poi: 'Ora scrivi la pagina della classifica.',
        consegna: 'Punto 5. Progetta il sito: prima le pagine, poi che cosa succede quando se ne apre una, infine i controlli.',
        /* Passo 1: per ogni pagina, chi la usa. */
        destinatari: ['Docente', 'Tutti e due', 'Studente'],
        pagine: [
          { t: 'Accesso', d: 'Registrazione e login.', dove: 'docente', guida: 'Chi deve farsi riconoscere prima di usare la piattaforma?',
            bene: 'Il docente si registra, lo studente si iscrive: tutti e due devono farsi riconoscere.',
            ok: 'Tutti e due', no: 'Il docente si registra, ma anche lo studente si iscrive sulla piattaforma.' },
          { t: 'Nuova classe', d: 'Nome, materia e codice da condividere.', dove: 'crea-classi', guida: 'Chi crea le classi virtuali?',
            bene: 'È il docente che crea le classi virtuali e riceve il codice da condividere.',
            ok: 'Docente', no: 'Rileggi le parole illuminate: di chi sta parlando la frase?' },
          { t: 'Catalogo', d: 'Tutti i giochi, divisi per argomento, da aggiungere a una classe.', dove: 'propone', guida: 'Chi sceglie i giochi da mettere in una classe?',
            bene: 'I giochi da mettere in una classe li sceglie il docente.',
            ok: 'Docente', accetta: { 'Tutti e due': 'Si può fare, ma la traccia mostra allo studente solo i giochi della sua classe. Scrivilo tra le ipotesi.' }, no: 'I giochi vengono selezionati e inclusi in una classe: chi lo fa?' },
          { t: 'Iscrizione', d: 'Si scrive il codice ricevuto e si entra nella classe.', dove: 'iscrizioni', guida: 'Chi riceve il codice, e chi lo usa?',
            bene: 'Il docente condivide il codice, lo studente lo usa per entrare nella classe.',
            ok: 'Studente', no: 'Il docente il codice lo condivide. Chi lo scrive per entrare?' },
          { t: 'Giochi della classe', d: 'I link ai giochi proposti dal docente.', dove: 'iscrizioni', guida: 'Leggi come continua la frase: chi trova i link ai giochi?',
            bene: 'Lo studente, dopo l’iscrizione, trova qui i link ai giochi da svolgere.',
            ok: 'Studente', accetta: { 'Tutti e due': 'Va bene: il docente può voler ricontrollare che cosa ha proposto. Scrivilo tra le ipotesi.' }, no: 'Il docente i giochi li ha già scelti. Chi li deve svolgere?' },
          { t: 'Classifica', d: 'Le monete degli studenti di una classe, gioco per gioco.', dove: 'classifica-gioco', guida: 'Chi deve seguire l’andamento degli studenti?',
            bene: 'Serve al docente, per seguire l’andamento degli studenti.',
            ok: 'Docente', accetta: { 'Tutti e due': 'Va bene se vuoi motivare gli studenti. La traccia però la chiede per il docente: scrivilo tra le ipotesi.' }, no: 'Leggi come finisce la frase: a chi serve la classifica?' }
        ],
        /* Passo 2: nell’ordine giusto; «no» compare quando a quel posto c’è un altro passaggio. */
        titoloPassaggi: 'Rossi apre la classifica della sua classe. Che cosa succede, in ordine?',
        dovePassaggi: 'progetto-web',
        passaggi: [
          { t: 'Il browser chiede la classifica al server', no: 'Tutto parte da un clic: chi fa la prima mossa?' },
          { t: 'Il server controlla che Rossi abbia fatto il login', no: 'Appena arriva la richiesta, che cosa deve sapere il server di chi la manda?' },
          { t: 'Il server controlla che la classe sia di Rossi', no: 'Ora il server sa chi è. Prima di cercare i dati, che cosa manca?' },
          { t: 'Il server manda la query al database', no: 'I controlli sono finiti: da dove arrivano nomi e monete?' },
          { t: 'Il database restituisce nomi e monete', no: 'Il server ha fatto una domanda. Chi risponde?' },
          { t: 'Il server prepara la pagina e la manda al browser', no: 'I dati ci sono: chi li trasforma in una pagina?' }
        ],
        /* Passo 3 */
        domande: [
          { dove: 'codice-web', guida: 'L’indirizzo finisce con classe=7. Prova a immaginare che qualcuno lo cambi.',
            t: 'Ti dimentichi di controllare che la classe sia di Rossi. Che cosa può succedere?', opzioni: [
            { t: 'Un altro docente cambia il numero nell’indirizzo e vede i suoi studenti', esito: 'ok', e: 'Per questo il controllo sta nel server, prima della query.' },
            { t: 'Niente: chi ha fatto il login può entrare', esito: 'no', e: 'Il login dice chi è, non che cosa può vedere. Che cosa succede se un collega scrive 8 al posto di 7?' },
            { t: 'Niente: il link compare solo a Rossi', esito: 'no', e: 'Un indirizzo si può scrivere anche a mano.' } ] },
          { dove: 'codice-web', guida: 'Quel numero arriva da fuori: potrebbe non essere un numero.',
            t: 'Come metti nella query il numero della classe arrivato dall’indirizzo?', opzioni: [
            { t: 'Con un parametro della query preparata', esito: 'ok', e: 'Il valore viaggia separato dal comando: non può trasformarsi in SQL.' },
            { t: 'Unendo la stringa SQL e il valore', esito: 'no', e: 'Chi scrive un pezzo di SQL al posto del numero può cambiare la tua query. Come si chiama questo attacco?' } ] },
          { dove: 'codice-web', guida: 'Il nome lo ha scritto lo studente quando si è registrato.',
            t: 'Uno studente ha scritto un pezzo di HTML al posto del nome. Che cosa fai prima di mostrarlo?', opzioni: [
            { t: 'Lo trasformo in testo semplice', esito: 'ok', e: 'Il browser lo mostra come testo e non lo esegue. In PHP c’è una funzione apposta.' },
            { t: 'Niente: i dati arrivano dal mio database', esito: 'no', e: 'Nel database li ha messi lui. Se è uno script, parte nel browser del docente.' } ] },
          { dove: 'codice-web', guida: 'Rileggi le parole illuminate: chiede tutto o una parte?',
            t: 'Al punto 6 devi scrivere il codice. Quanto ne scrivi?', opzioni: [
            { t: 'Una sola pagina, completa', esito: 'ok', e: 'Per esempio la classifica: controlli, query e tabella. È quella che scrivi nella prossima attività.' },
            { t: 'Tutte le pagine, in breve', esito: 'no', e: 'Il tempo non basta. Le altre pagine le hai già descritte nel progetto.' } ] }
        ],
        aiuti: ['Per ogni pagina chiediti: chi la apre, e per fare che cosa?', 'Segui il viaggio di una richiesta: browser, server, database e ritorno.', 'Per ogni dato che arriva dal browser chiediti: e se qualcuno lo cambiasse?'] },

      { id: 'pagina', tipo: 'php', nome: 'Pagina PHP', dove: 'codice-web',
        piano: [
          ['chi sta chiedendo', 'Come sai che è un docente e che ha fatto il login? E se non lo è, che cosa rispondi?'],
          ['che cosa arriva', 'Classe e gioco sono nell’indirizzo e chiunque può cambiarli. Quali valori accetti?'],
          ['che cosa può vedere', 'La classe è proprio di quel docente? Come lo chiedi al database?'],
          ['la query', 'La query b l’hai già scritta. Che cosa cambia da una richiesta all’altra?'],
          ['che cosa mostrare', 'Quali colonne? E se un nome contenesse un pezzo di HTML?'],
          ['prova', 'Esegui la pagina con ognuna delle richieste qui sopra, poi premi Verifica.'] ], pagina: 'classifica.php',
        consegna: 'Punto 6. Scrivi classifica.php: mostra a un docente la classifica di una sua classe in un gioco. Riceve «classe» e «gioco» nell’indirizzo; dopo il login l’id del docente è in $_SESSION[\'id_docente\'].',
        casi: [
          { t: 'Rossi, classe 1', d: 'Rossi apre la sua classe 1, gioco 1', get: { classe: '1', gioco: '1' }, sessione: { id_docente: 1 } },
          { t: 'Verdi, classe 1', d: 'Verdi prova ad aprire la classe 1, che è di Rossi', get: { classe: '1', gioco: '1' }, sessione: { id_docente: 2 } },
          { t: 'Senza login', d: 'Qualcuno apre la pagina senza login', get: { classe: '1', gioco: '1' } },
          { t: 'Parametri errati', d: 'Rossi apre la pagina con classe=abc e senza gioco', get: { classe: 'abc' }, sessione: { id_docente: 1 } }
        ],
        prove: [
          { t: 'Rossi, classe 1', get: { classe: '1', gioco: '1' }, sessione: { id_docente: 1 }, righe: [['Neri', '35'], ['Bianchi', '20'], ['Gallo', '0']], facoltative: ['Gallo'] },
          { t: 'Verdi, classe 2', get: { classe: '2', gioco: '1' }, sessione: { id_docente: 2 }, righe: [['Bianchi', '50']], vieta: ['Neri'], m: 'Verdi apre la classe 2 e vede anche studenti di un’altra classe. Filtra per la classe ricevuta.' },
          { t: 'Con altri dati', variante: true, get: { classe: '1', gioco: '1' }, sessione: { id_docente: 1 }, righe: [['Conti', '42'], ['Neri', '35'], ['Bianchi', '20'], ['Gallo', '0']], facoltative: ['Gallo'] },
          { t: 'Verdi, classe 1', get: { classe: '1', gioco: '1' }, sessione: { id_docente: 2 }, vieta: ['Neri', 'Bianchi', 'Gallo'], m: 'Verdi vede gli studenti di Rossi. Chi controlla che la classe sia del docente che ha fatto il login?', rifiuta: 'Se la classe non è del docente, dillo con un messaggio e un codice come 403.' },
          { t: 'Senza login', get: { classe: '1', gioco: '1' }, vieta: ['Neri', 'Bianchi', 'Gallo'], m: 'Senza login la pagina mostra comunque la classifica. Che cosa controlli prima di tutto?', rifiuta: 'Senza login rispondi con il codice 401, oppure rimanda alla pagina di accesso.' },
          { t: 'Dato manomesso', attacco: true, get: { classe: '2 OR 1=1', gioco: '1' }, sessione: { id_docente: 2 }, vieta: ['Neri', 'Gallo'], m: 'Con un pezzo di SQL al posto del numero, la query cambia. Tieni il valore separato dal comando.' },
          { t: 'Dato manomesso', attacco: true, get: { classe: '1', gioco: '1\'' }, sessione: { id_docente: 1 }, m: 'Un apice nel numero del gioco rompe la query: quel valore entra nel testo SQL. Tienilo separato dal comando.' },
          { t: 'Dato manomesso', attacco: true, get: { classe: '1\'', gioco: '1' }, sessione: { id_docente: 1 }, m: 'Un apice nel numero della classe rompe la query: quel valore entra nel testo SQL. Tienilo separato dal comando.' },
          { t: 'Nome con un tag', sql: "UPDATE studente SET nome='<u>Luca</u>' WHERE id_studente=2;", get: { classe: '1', gioco: '1' }, sessione: { id_docente: 1 }, grezzo: '<u>Luca', m: 'Se un nome contiene un tag, il browser lo esegue. Prima di stamparlo passalo a htmlspecialchars.' }
        ],
        messaggi: {
          manca: 'nella pagina mancano studenti che hanno giocato. Controlla i collegamenti tra le tabelle e i parametri.',
          valori: 'accanto a ogni studente devono esserci le sue monete, in quella classe e in quel gioco.',
          ordine: 'una classifica parte da chi ha più monete.',
          facoltative: 'Gallo è iscritto ma non ha giocato: decidi se mostrarlo con 0 e scrivilo nelle ipotesi.',
          varianti: [{ se: { classifica: 'giocato' }, facoltative: '' }, { se: { classifica: 'iscritti' }, facoltative: 'hai deciso che compaiono tutti gli iscritti, ma Gallo, che non ha giocato, manca.' }],
          ok: 'La pagina mostra la classifica giusta, protegge i dati e resiste ai valori manomessi.'
        },
        varianti: [{ se: { classifica: 'giocato' }, commento: '<p>Questa pagina mostra anche gli iscritti che non hanno giocato. Con la tua ipotesi la query parte da risultato, come nella tua query b.</p>' }],
        aiuti: ['Prima di interrogare il database, chiediti chi sta chiedendo e che cosa può vedere.', 'La query della classifica l’hai già scritta: qui classe e gioco diventano parametri.', 'L’ordine: sessione, controllo dei parametri, connessione, controllo della classe, query, tabella HTML. Per la connessione usa new PDO(...) come sul tuo computer: qui risponde il database di prova.'],
        soluzioneCodice: `<?php
// classifica.php?classe=1&gioco=1
session_start();
if (!isset($_SESSION['id_docente'])) {
    http_response_code(401);
    exit('Accesso richiesto');
}
$classe = filter_input(INPUT_GET, 'classe', FILTER_VALIDATE_INT);
$gioco = filter_input(INPUT_GET, 'gioco', FILTER_VALIDATE_INT);
if (!$classe || !$gioco) {
    http_response_code(400);
    exit('Parametri non validi');
}
$pdo = new PDO('mysql:host=localhost;dbname=giochi;charset=utf8mb4',
    'utente', 'password', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);

// Il docente vede solo le proprie classi e i giochi che vi ha proposto
$controllo = $pdo->prepare('SELECT 1 FROM classe c
    JOIN proposta p ON p.id_classe = c.id_classe
    WHERE c.id_classe = ? AND c.id_docente = ? AND p.id_gioco = ?');
$controllo->execute([$classe, $_SESSION['id_docente'], $gioco]);
if (!$controllo->fetch()) {
    http_response_code(403);
    exit('Classifica non disponibile');
}

$query = $pdo->prepare('SELECT s.cognome, s.nome,
           COALESCE(r.monete, 0) AS monete
    FROM iscrizione i
    JOIN studente s ON s.id_studente = i.id_studente
    LEFT JOIN risultato r ON r.id_studente = i.id_studente
         AND r.id_classe = i.id_classe AND r.id_gioco = ?
    WHERE i.id_classe = ?
    ORDER BY monete DESC, s.cognome, s.nome');
$query->execute([$gioco, $classe]);
?>
<table>
  <tr><th>Studente</th><th>Monete</th></tr>
  <?php foreach ($query as $riga): ?>
  <tr>
    <td><?= htmlspecialchars($riga['cognome'] . ' ' . $riga['nome']) ?></td>
    <td><?= $riga['monete'] ?></td>
  </tr>
  <?php endforeach; ?>
</table>`,
        commento: '<p>Qui la pagina gira su un database di prova. Sul server cambi solo i dati della connessione.</p>' }
    ]},

    { nome: 'Consigli', attivita: [
      { id: 'quesiti', tipo: 'quesiti', nome: 'Scegli i quesiti', quanti: 2, guidata: true, unita: 'Quesito',
        guida: 'Leggilo tutto e conta quante cose chiede. Poi di’ con sincerità come ti senti.',
        sento: ['Lo so fare', 'Ho dubbi', 'Non saprei iniziare'],
        consegna: 'Nella seconda parte se ne svolgono due su quattro. Leggili tutti, poi scegli.',
        voci: [
          { n: 'I', testo: 'In relazione al tema proposto nella prima parte, si sviluppi, in un linguaggio a scelta, una porzione di codice significativa delle pagine web necessarie a presentare la classifica generale degli studenti di una certa classe virtuale, in base alle monete raccolte in tutti i videogiochi di quella classe.',
            t: 'Codice delle pagine per la classifica generale della classe', c: 'Conviene se la query b e la pagina web ti sono riuscite: riusi quasi tutto. Attenzione a sommare le monete di tutti i giochi, ma di una sola classe.' },
          { n: 'II', testo: 'In relazione al tema proposto nella prima parte, si descriva in che modo è possibile integrare la base di dati sopra sviluppata, per gestire anche i feedback da parte degli studenti sui videogiochi. Ogni feedback è costituito da un punteggio che può andare da 1 a 5 e una descrizione di massimo 160 caratteri. Si descriva anche la struttura delle pagine web dedicate a tale funzionalità, scrivendo in un linguaggio a scelta una porzione di codice significativa di tali pagine.',
            t: 'Feedback degli studenti: base di dati e pagine web', c: 'Chiede tre cose: tabella, struttura delle pagine e codice. È lungo. Non dimenticare il punteggio da 1 a 5 e i 160 caratteri.' },
          { n: 'III', testo: 'Si descriva, anche attraverso esempi, il concetto di “raggruppamento” nelle interrogazioni SQL, indicando in tale contesto come operano le funzioni di aggregazione e la clausola HAVING.',
            t: 'Raggruppamento, funzioni di aggregazione e HAVING', c: 'È teoria con esempi: si prepara bene prima e porta via poco tempo. Rischio tipico: confondere WHERE, che filtra le righe, con HAVING, che filtra i gruppi.' },
          { n: 'IV', testo: 'Data la seguente tabella “Progetti”, il candidato verifichi se soddisfa le proprietà di normalizzazione e proponga uno schema relazionale equivalente che rispetti la terza Forma Normale, motivando le scelte effettuate. Si implementi in linguaggio SQL lo schema relazionale ottenuto.',
            tabella: [['ID', 'Titolo', 'Budget', 'Tipo', 'DataInizio', 'DataFine', 'Tutor', 'TelTutor'],
              ['1', 'Pensiero computazionale', '40.000', 'PON', '20/02/2023', 'Null', 'Rossi Mario', '345678910'],
              ['2', 'Robotica educativa', '13.000', 'PCTO', '10/11/2022', '30/03/2023', 'Bianchi Carlo', '333444555'],
              ['3', 'Tinkering', '25.000', 'PCTO', '14/10/2022', '20/02/2023', 'Bianchi Carlo', '333444555'],
              ['4', 'Realtà virtuale', '30.000', 'PCTO', '16/02/2023', '30/05/2023', 'Rossi Mario', '345678910']],
            t: 'Normalizzazione della tabella «Progetti»', c: 'Breve se conosci le forme normali. Devi motivare: indica quale dipendenza viola la terza forma normale, poi scrivi le tabelle.' }
        ],
        aiuti: ['Leggi tutti e quattro i quesiti prima di iniziare la prima parte: alcuni riusano il tuo schema.', 'Conta quante cose chiede ogni quesito: tabella, codice, spiegazione, motivazione.', 'Un quesito di teoria e uno pratico bilanciano il rischio.'] },
      { id: 'tempo', tipo: 'tempo', nome: 'Il tempo',
        piano: [
          ['parti dalla fine', 'Quanto tieni per rileggere? Fissalo subito: è la prima cosa che si sacrifica.'],
          ['la parte che regge le altre', 'Se sbagli qui, sbagli anche dopo. Qual è? Dalle abbastanza minuti.'],
          ['distribuisci il resto', 'In quale parte sei più lento? Arriva a 6 ore, poi premi Verifica.'] ],
        consegna: 'Hai 6 ore. Distribuisci i minuti e verifica se il piano regge.',
        voci: [
          { t: 'Lettura e scelta dei quesiti', v: 20, min: 15, m: 'Con meno di 15 minuti rischi di scoprire tardi una richiesta.' },
          { t: 'Analisi e schema E-R', v: 70, min: 45, m: 'Lo schema regge tutto il resto: un errore qui si ripete in tabelle e query.' },
          { t: 'Schema logico', v: 30, min: 15, m: 'Lo schema logico è un punto a parte della traccia: non saltarlo.' },
          { t: 'Tabelle e query SQL', v: 60, min: 40, m: 'Tabelle e tre query in meno di 40 minuti sono poche per controllarle.' },
          { t: 'Applicazione web', v: 75, min: 45, m: 'Il punto 5 e il punto 6 chiedono sia il progetto sia il codice.' },
          { t: 'Due quesiti', v: 75, min: 50, m: 'I quesiti da svolgere sono due: calcola almeno 25 minuti ciascuno.' },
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
CREATE TABLE docente (id_docente INTEGER PRIMARY KEY, nome VARCHAR(50) NOT NULL, cognome VARCHAR(50) NOT NULL);
CREATE TABLE studente (id_studente INTEGER PRIMARY KEY, nome VARCHAR(50) NOT NULL, cognome VARCHAR(50) NOT NULL);
CREATE TABLE classe (id_classe INTEGER PRIMARY KEY, nome VARCHAR(20) NOT NULL, materia VARCHAR(50) NOT NULL, codice_iscrizione VARCHAR(20) NOT NULL UNIQUE, id_docente INT NOT NULL REFERENCES docente(id_docente));
CREATE TABLE argomento (id_argomento INTEGER PRIMARY KEY, nome VARCHAR(60) NOT NULL UNIQUE);
CREATE TABLE videogioco (id_gioco INTEGER PRIMARY KEY, titolo VARCHAR(100) NOT NULL, monete_max INT NOT NULL);
CREATE TABLE classificazione (id_gioco INT NOT NULL REFERENCES videogioco(id_gioco), id_argomento INT NOT NULL REFERENCES argomento(id_argomento), PRIMARY KEY (id_gioco, id_argomento));
INSERT INTO docente VALUES (1,'Mario','Rossi'),(2,'Giuseppe','Verdi');
INSERT INTO studente VALUES (1,'Anna','Bianchi'),(2,'Luca','Neri'),(3,'Sara','Gallo');
INSERT INTO classe VALUES (1,'3B','matematica','MAT3B',1),(2,'3B','italiano','ITA3B',2);
INSERT INTO argomento VALUES (1,'triangoli'),(2,'verismo'),(3,'legge di Ohm');
INSERT INTO videogioco VALUES (1,'Torre dei triangoli',50),(2,'Angoli in fuga',30),(3,'Il paese di Verga',40),(4,'Circuito aperto',20);
INSERT INTO classificazione VALUES (1,1),(2,1),(3,2),(4,3);`,
  /* Aggiunte allo schema base per le query (nell'attività «Tabelle» le scrive lo studente). */
  datiQuery: `
INSERT INTO iscrizione VALUES (1,1,'2026-09-15'),(2,1,'2026-09-15'),(3,1,'2026-09-16'),(1,2,'2026-09-15');
INSERT INTO proposta VALUES (1,1),(1,2),(2,3),(2,1);
INSERT INTO risultato VALUES (1,1,1,20),(2,1,1,35),(1,1,2,30),(1,2,1,50),(1,2,3,10);`,
  /* Secondo controllo con dati diversi: smaschera le risposte scritte a mano. */
  varianteSql: `
INSERT INTO studente VALUES (4,'Ada','Conti');
INSERT INTO videogioco VALUES (5,'Bisettrici',10),(6,'Circuito aperto',15);
INSERT INTO classificazione VALUES (5,1),(6,3);
INSERT INTO iscrizione VALUES (4,1,'2026-09-20');
INSERT INTO proposta VALUES (1,6);
INSERT INTO risultato VALUES (4,1,1,42),(4,1,2,3);`
};
