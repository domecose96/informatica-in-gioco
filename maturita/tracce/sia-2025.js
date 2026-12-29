/* Contenuti della prova. Qui non c'è codice del percorso: solo testo, risposte e controlli.
   Marcatori nel testo: {e:id|parole} entità, {a:…} attributo, {v:…} vincolo, {r:…} richiesta.
   La prima parte non chiede i CREATE TABLE. La pagina PHP è il quesito I della seconda parte. */
(window.TRACCE = window.TRACCE || {})['sia-2025'] = {
  id: 'sia-2025',
  titolo: 'SIA 2025',
  sottotitolo: 'Lo streaming musicale di MusicOmega',
  codice: 'A043',
  minuti: 360,
  oggi: '2025-06-19', // il giorno fermato nel database di prova: serve per «anno corrente» e «ultimo mese»
  fonte: 'Ministero dell’istruzione e del merito, esame di Stato 2025, sessione ordinaria, codice A043, articolazione Sistemi informativi aziendali.',

  testo: [
    { t: 'L’industria dello streaming musicale è uno dei settori più dinamici del mercato musicale ed ha rivoluzionato il modo in cui le persone ascoltano la musica.' },
    { t: 'Quando, alla fine degli anni 90 del secolo scorso, la digitalizzazione rese la musica facilmente accessibile e trasportabile, si diffuse il fenomeno della {r:pirateria|pirateria online} con la condivisione illegale di file musicali senza il rispetto dei diritti d’autore. Questo fenomeno mise in crisi l’industria discografica a causa della sensibile riduzione delle vendite dei supporti fisici.' },
    { t: 'Da allora il trend negativo si è invertito grazie soprattutto alla capacità dell’industria del settore di innovarsi, ad esempio attraverso la diffusione di piattaforme di streaming. Infatti, tramite queste piattaforme, {r:streaming|i brani in formato digitale compresso sono trasmessi in tempo reale}, gratis e/o a pagamento, a dispositivi connessi ad Internet e quindi l’utente può ascoltare la musica senza la necessità di scaricare l’intero file audio. Per un artista, caricare i propri brani sulle piattaforme di maggior successo è oggi diventato fondamentale per la promozione del prodotto musicale, e apre nuove opportunità agli emergenti abbattendo le soglie d’ingresso nel mercato. Le società fornitrici di servizi di streaming continuano ad aumentare i servizi offerti: playlist personalizzate create tramite {r:algoritmi|algoritmi di raccomandazione}, testi delle canzoni sincronizzati con le tracce audio delle basi, pubblicazione dei “libretti” degli album, cataloghi che comprendono un vasto numero di generi musicali, podcast culturali.' },
    { t: 'La società MusicOmega si è di recente inserita nel mercato musicale offrendo servizi di streaming. MusicOmega ha come target un pubblico giovane orientato alle nuove tendenze del mondo musicale internazionale, interessato ad una conoscenza più diretta degli artisti e delle artiste. MusicOmega offre agli {e:utente|utenti} {v:account|un unico tipo di account a pagamento} e organizza periodicamente live streaming con artisti ed artiste del proprio catalogo. Il catalogo comprende {v:singoli|brani singoli e album}; {v:interprete|ciascun brano è interpretato da un artista}. L’utente ha poi la possibilità di crearsi le proprie {e:playlist|playlist} a cui accede {v:esclusivo|in modo esclusivo}. MusicOmega corrisponde le royalties ai titolari dei diritti, in funzione del {r:royalties|numero di ascolti del singolo brano}. Ad ogni {e:ascolto|ascolto} l’utente può esprimere {a:like|il gradimento del brano ascoltato (like)}.' },
    { t: 'Il candidato, fatte le opportune {r:ipotesi|ipotesi aggiuntive}:' },
    { n: '1.', t: 'identifichi nella premessa {r:tema|una problematica di carattere tecnologico} e la approfondisca (es. diritto d’autore e pirateria, pagamenti elettronici, gestione di grandi volumi di dati, operatività dello streaming, …)' },
    { n: '2.', t: 'concentrandosi poi sulla {r:porzione|porzione del sistema informativo che gestisce l’attività di streaming musicale}, sviluppi uno {r:er|schema concettuale} della relativa base di dati, che dovrà prevedere:' },
    { t: 'gli {e:utente|utenti}, di cui si registrano i {a:anagrafici|principali dati anagrafici, nazionalità, e-mail} e {a:contratto|scadenza del contratto}' },
    { t: 'i {e:brano|brani musicali}, di cui si registrano {a:titolo|titolo, durata, data di pubblicazione}, {a:audio|collegamento alla traccia audio} per lo streaming' },
    { t: 'i {e:genere|generi musicali}' },
    { t: 'gli {e:album|album}, che sono collezioni di brani musicali {v:stesso|di uno stesso artista} e di cui si registrano {a:copertina|immagine di copertina, titolo, data di pubblicazione}' },
    { t: 'gli {e:artista|artisti}, di cui si registrano {a:biografia|nome, note biografiche e nazionalità}' },
    { t: 'le {e:playlist|playlist} {v:creata|create dall’utente}, che sono collezioni di brani musicali {v:piu-artisti|anche di più artisti} e di cui si memorizza {a:creazione|il titolo e la data di creazione};' },
    { n: '3.', t: 'derivi il corrispondente {r:logico|schema logico} della base di dati relazionale;' },
    { n: '4.', t: 'sviluppi in linguaggio SQL le query per ottenere le seguenti informazioni:' },
    { n: 'a)', t: '{r:qa|l’elenco dei brani di una certa playlist} di un determinato utente;' },
    { n: 'b)', t: 'l’elenco dei {r:qb|brani musicali di un determinato genere pubblicati nell’anno corrente} con l’indicazione del relativo artista;' },
    { n: 'c)', t: 'dato il titolo di un brano, {r:qc|il numero di ascolti nell’ultimo mese}.' }
  ],

  bersagli: {
    pirateria: 'Quale problema mise in crisi le case discografiche?',
    streaming: 'Come arriva la musica a chi ascolta?',
    algoritmi: 'Che cosa sceglie le canzoni al posto tuo?',
    utente: 'Chi ascolta la musica?',
    account: 'Quanti tipi di abbonamento esistono?',
    singoli: 'Un brano sta sempre in un album?',
    interprete: 'Quanti artisti ha un brano?',
    playlist: 'Che cosa può creare chi ascolta?',
    esclusivo: 'Chi può aprire una playlist?',
    royalties: 'Quale numero serve per pagare chi ha i diritti?',
    ascolto: 'Che cosa succede ogni volta che parte un brano?',
    like: 'Come si dice che un brano piace?',
    ipotesi: 'Che cosa puoi aggiungere tu quando il testo non basta?',
    tema: 'Che cosa devi scegliere al punto 1?',
    porzione: 'Lo schema deve coprire tutta l’azienda?',
    er: 'Quale disegno viene chiesto?',
    anagrafici: 'Quali dati servono su chi ascolta?',
    contratto: 'Fino a quando può ascoltare?',
    brano: 'Che cosa contiene il catalogo?',
    titolo: 'Quali dati descrivono un brano?',
    audio: 'Il file musicale sta nel database?',
    genere: 'Come si classifica la musica?',
    album: 'Come si chiama una raccolta pubblicata da un artista?',
    stesso: 'Un album può avere più artisti?',
    copertina: 'Quali dati descrivono un album?',
    artista: 'Chi interpreta i brani?',
    biografia: 'Quali dati descrivono chi canta o suona?',
    creata: 'Chi prepara una playlist?',
    'piu-artisti': 'In che cosa una playlist è diversa da un album?',
    creazione: 'Quali dati si salvano di una playlist?',
    logico: 'Che cosa viene subito dopo il disegno?',
    qa: 'La prima interrogazione riguarda tutte le playlist?',
    qb: 'Quali condizioni ha la seconda interrogazione?',
    qc: 'Che cosa devi contare nella terza interrogazione?'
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
          { t: 'Brano', dove: 'brano', guida: 'Quante informazioni chiede il punto 2 su un brano? Si può contare?',
            bene: 'Ha titolo, durata, data e collegamento all’audio: è il centro dello schema.',
            ok: 'Entità', no: 'Ha un titolo, una durata e una data: può essere solo una caratteristica di qualcos’altro?' },
          { t: 'Ascolto', dove: 'ascolto', guida: 'L’elenco del punto 2 non lo nomina. Senza salvarlo, riesci a scrivere la query c?',
            bene: 'Non è nell’elenco del punto 2, ma serve per la query c, per i like e per le royalties. Trovarlo è la vera difficoltà della traccia.',
            ok: 'Entità', accetta: { 'Associazione': 'Si può disegnare come associazione tra utente e brano, con data e ora. Attento però: la stessa persona deve poter ascoltare lo stesso brano molte volte.' }, no: 'Ha una data, un’ora e forse un like, e si ripete molte volte: di che cosa si tratta?' },
          { t: 'Like', dove: 'like', guida: 'Il testo dice quando si può mettere: a che cosa è legato?',
            bene: 'È un sì o un no legato al singolo ascolto: «ad ogni ascolto».',
            ok: 'Attributo', no: 'Può valere solo sì o no. Di che cosa è una caratteristica?' },
          { t: 'Genere musicale', dove: 'genere', guida: 'Il punto 2 gli dedica una riga a parte. Quanti brani hanno lo stesso genere?',
            bene: 'Il testo lo elenca tra le cose da prevedere, e un genere raccoglie molti brani. Così «rock» si scrive una volta sola.',
            ok: 'Entità', accetta: { 'Attributo': 'Funziona, se il genere è solo una parola nel brano. Però il testo gli dedica una riga dell’elenco, e scrivendolo ogni volta «Rock» e «rock» diventano due generi.' }, no: 'Rileggi l’elenco del punto 2: il genere sta sulla stessa riga del brano?' },
          { t: 'Playlist', dove: 'playlist', guida: 'Quali dati ha? Chi la crea?',
            bene: 'Ha un titolo e una data di creazione, e lo stesso utente può averne molte.',
            ok: 'Entità', no: 'Ha un titolo e una data, e si può contare.' },
          { t: 'Interpretare un brano', dove: 'interprete', guida: 'È un verbo. Chi interpreta, e che cosa?',
            bene: 'Collega ogni brano al suo artista.',
            ok: 'Associazione', no: 'È un verbo tra due oggetti che hai già trovato: quali?' },
          { t: 'Scadenza del contratto', dove: 'contratto', guida: 'Esistono abbonamenti diversi? Quanti dati servono sul contratto?',
            bene: 'C’è un solo tipo di account, e del contratto interessa solo la data: basta un dato dell’utente.',
            ok: 'Attributo', no: 'È una sola data: di chi parla?' },
          { t: 'Numero di ascolti di un brano', dove: 'royalties', guida: 'Parte un altro ascolto. Che cosa succede a questo numero?',
            bene: 'Si ottiene contando gli ascolti. È la base della query c e del calcolo delle royalties.',
            ok: 'Si calcola', accetta: { 'Attributo': 'Le piattaforme vere tengono anche un contatore, per fare prima. Così però non sai quanti ascolti sono dell’ultimo mese: il dettaglio serve comunque.' }, no: 'Se hai salvato ogni ascolto, devi anche salvare quanti sono?' },
          { t: 'Album', dove: 'album', guida: 'Un album è solo un’etichetta del brano o ha dati propri?',
            bene: 'Ha copertina, titolo e data di pubblicazione, e raccoglie più brani.',
            ok: 'Entità', no: 'Ha una copertina, un titolo e una data: di che cosa si tratta?' }
        ],
        aiuti: ['Non fermarti all’elenco del punto 2: anche le query dicono che cosa va salvato.', 'Un’associazione è spesso un verbo tra due nomi: chi interpreta che cosa?', 'Se un valore si ottiene da altri dati, di solito non si memorizza.'] },

      { id: 'aperti', tipo: 'abbina', nome: 'Lo dice o no?', guidata: true, luceDopo: true, unita: 'Domanda', poi: 'Hai trovato i quattro punti aperti: ora decidi tu.',
        consegna: 'Un’ipotesi serve solo dove la traccia tace. Per ogni domanda cerca la risposta nel testo: c’è, o devi deciderla tu?',
        opzioni: ['Lo dice il testo', 'Devo deciderlo io'],
        voci: [
          { t: 'Un brano può essere cantato da due artisti insieme?', dove: 'interprete', guida: 'Cerca quanti artisti ha un brano.', ok: 'Lo dice il testo',
            bene: 'No: «ciascun brano è interpretato da un artista». Il caso con più artisti è nel quesito II.', no: 'Rileggi le parole illuminate: uno o più di uno?' },
          { t: 'Un brano può avere più generi?', dove: 'genere', guida: 'Il punto 2 nomina i generi. Dice quanti ne ha un brano?', ok: 'Devo deciderlo io',
            bene: 'Il testo chiede di prevedere i generi, ma non dice quanti ne può avere un brano. Sarà una tua ipotesi.', no: 'La riga illuminata è molto corta. C’è scritto un numero?' },
          { t: 'Un utente può aprire le playlist di un altro?', dove: 'esclusivo', guida: 'Cerca come si accede alle playlist.', ok: 'Lo dice il testo',
            bene: 'No: vi accede «in modo esclusivo». Sul sito servirà il login.', no: 'Rileggi le parole illuminate: che cosa vuol dire?' },
          { t: 'Lo stesso brano può stare in due album, per esempio in una raccolta?', dove: 'album', guida: 'Il testo definisce l’album. Dice se un brano può tornare in un altro?', ok: 'Devo deciderlo io',
            bene: 'Il testo dice che un album è una collezione di brani, non se un brano può stare in più di uno. Sarà una tua ipotesi.', no: 'Le parole illuminate e quelle dopo spiegano che cos’è un album. Escludono le raccolte?' },
          { t: 'Un brano può non appartenere a nessun album?', dove: 'singoli', guida: 'Cerca che cosa comprende il catalogo.', ok: 'Lo dice il testo',
            bene: 'Sì: il catalogo ha anche «brani singoli». Nello schema il minimo sarà 0.', no: 'Rileggi le parole illuminate: che cos’è un singolo?' },
          { t: 'Anna mette like a tre ascolti dello stesso brano. Quanti like ha il brano?', dove: 'like', guida: 'Il like è legato all’ascolto. Il testo dice come si contano?', ok: 'Devo deciderlo io',
            bene: 'Si può mettere like «ad ogni ascolto», ma il testo non dice se più like della stessa persona valgono uno o tre. Sarà una tua ipotesi.', no: 'Le parole illuminate dicono quando si mette il like. Dicono anche come contarlo?' },
          { t: 'Servono abbonamenti di tipo diverso?', dove: 'account', guida: 'Cerca che cosa offre MusicOmega agli utenti.', ok: 'Lo dice il testo',
            bene: 'No: c’è «un unico tipo di account». Un’entità ABBONAMENTO sarebbe di troppo.', no: 'Rileggi le parole illuminate: quanti tipi?' },
          { t: 'Oggi è il 19 giugno. Da quale giorno parte «l’ultimo mese»?', dove: 'qc', guida: 'Dal 19 maggio, dal 1° giugno o dal 1° maggio? Il testo sceglie?', ok: 'Devo deciderlo io',
            bene: 'L’espressione si può leggere in più modi, e il risultato cambia. Sarà una tua ipotesi.', no: 'Prova a scrivere la data di inizio: sei sicuro che sia l’unica possibile?' }
        ],
        aiuti: ['Cerca nel testo la parola principale della domanda e rileggi tutta la frase.', 'Parole come «ciascun», «unico» ed «esclusivo» sono risposte: lì la traccia ha già deciso.', 'Se per rispondere devi aggiungere qualcosa di tuo, è un punto aperto.'] },

      { id: 'scelte', tipo: 'scelte', nome: 'Le tue ipotesi', ipotesi: true, libera: 'Hai notato un altro punto che la traccia non decide? Se non ne trovi, vai avanti.', guidata: true, unita: 'Ipotesi',
        consegna: 'Ecco i quattro punti che la traccia lascia aperti. Per ognuno scegli, guarda la conseguenza e scrivi l’ipotesi con parole tue.',
        domande: [
          { chiave: 'genere', comune: 'uno', dove: 'genere', guida: 'Un brano pop con una base elettronica: in quale scaffale lo metti?',
            t: 'Quanti generi può avere un brano?', opzioni: [
            { t: 'Uno solo, il principale', valore: 'uno', breve: 'un solo genere per brano', esito: 'ok', e: 'Lo schema resta semplice: basta una chiave esterna nel brano.',
              esempio: 'Si suppone che ogni brano abbia un solo genere, quello principale, perché la traccia parla di brani «di un determinato genere».' },
            { t: 'Uno o più di uno', valore: 'piu', breve: 'uno o più generi per brano', esito: 'si', e: 'Accettabile e più vicino alla musica di oggi. Serve una tabella in più tra brano e genere.',
              esempio: 'Si suppone che un brano possa avere più generi, perché molti brani uniscono stili diversi e l’utente deve trovarli in ogni categoria.' } ] },
          { chiave: 'album', comune: 'uno', dove: 'album', guida: 'Dopo dieci anni un artista pubblica «Tutti i successi». I brani sono nuovi?',
            t: 'In quanti album può stare un brano?', opzioni: [
            { t: 'Al massimo in uno', valore: 'uno', breve: 'un brano in al massimo un album', esito: 'ok', e: 'Un brano singolo non ha album, gli altri ne hanno uno. Basta una chiave esterna che può restare vuota.',
              esempio: 'Si suppone che un brano appartenga al massimo a un album, quello con cui è uscito, mentre i singoli non ne hanno nessuno.' },
            { t: 'In più di uno, per le raccolte', valore: 'piu', breve: 'un brano può stare in più album', esito: 'si', e: 'Accettabile: permette le raccolte senza ricopiare il brano. Serve una tabella in più.',
              esempio: 'Si suppone che un brano possa stare in più album, perché gli artisti pubblicano anche raccolte e il brano non va duplicato.' },
            { t: 'Sempre in uno: un singolo è un album di un brano', esito: 'no', e: 'La traccia distingue «brani singoli e album»: il singolo può non avere un album.' } ] },
          { chiave: 'like', dove: 'like', guida: 'Se Anna riascolta il suo brano preferito cento volte, può farlo salire in classifica da sola?',
            t: 'Anna mette like allo stesso brano in tre ascolti. Quanti like conti?', opzioni: [
            { t: 'Tre: uno per ogni ascolto', valore: 'ascolti', breve: 'ogni like conta, anche della stessa persona', esito: 'ok', e: 'Segue il testo alla lettera: il gradimento si esprime «ad ogni ascolto».',
              esempio: 'Si suppone che ogni like valga uno, anche se la stessa persona lo mette in ascolti diversi, perché la traccia lega il gradimento a ogni ascolto.' },
            { t: 'Uno: conta le persone, non gli ascolti', valore: 'utenti', breve: 'un like per persona', esito: 'si', e: 'Accettabile se lo motivi: il numero dice a quante persone piace il brano. Nella query servirà DISTINCT.',
              esempio: 'Si suppone che più like della stessa persona allo stesso brano valgano uno, perché il numero deve dire a quante persone piace.' } ] },
          { chiave: 'mese', dove: 'qc', guida: 'È il 1° giugno. Quale delle tre letture dà ancora un numero utile?',
            t: 'Che cosa intendi per «ultimo mese»?', opzioni: [
            { t: 'Il mese contato da oggi all’indietro', valore: 'mobile', breve: 'ultimo mese contato da oggi', esito: 'ok', e: 'Il periodo ha sempre la stessa durata, in qualunque giorno lanci la query.',
              esempio: 'Si suppone che «ultimo mese» indichi il periodo dal 19 maggio al 19 giugno, contato all’indietro da oggi, perché così ha sempre la stessa durata.' },
            { t: 'Il mese scorso, già concluso', valore: 'scorso', breve: 'mese scorso, già concluso', esito: 'si', e: 'Accettabile se lo scrivi: è comodo per pagare le royalties ogni mese. Gli ascolti più recenti restano fuori.',
              esempio: 'Si suppone che «ultimo mese» indichi l’ultimo mese di calendario concluso, perché le royalties si pagano su periodi completi.' },
            { t: 'Il mese in corso', valore: 'corso', breve: 'mese in corso', esito: 'si', e: 'Accettabile se lo scrivi. Il primo giorno del mese però la query non troverà quasi niente.',
              esempio: 'Si suppone che «ultimo mese» indichi il mese in corso, perché interessa seguire gli ascolti giorno per giorno.' } ] }
        ],
        aiuti: ['Prova ogni scelta su un caso concreto: Anna, il suo brano preferito, una raccolta di successi.', 'Chiediti se con la tua scelta riesci ancora a scrivere le tre query.', 'Un’ipotesi è utile quando dice che cosa hai deciso e perché.'] }
    ]},

    { nome: 'Svolgi', attivita: [
      { id: 'tema', tipo: 'abbina', nome: 'Tema tecnologico', guidata: true, unita: 'Domanda', poi: 'Hai la scaletta del punto 1. Ora passa allo schema.',
        consegna: 'Punto 1. Qui approfondiamo un tema tra quelli possibili, lo streaming. Segui Anna che ascolta un brano in treno: ogni risposta è un pezzo del testo da scrivere.',
        voci: [
          { t: 'Quale di questi è un problema tecnologico della premessa?', dove: 'tema', guida: 'Il punto 1 chiede una problematica «di carattere tecnologico». Quale riguarda dati, reti o programmi?',
            opzioni: ['Portare la musica a tanti utenti, senza interruzioni', 'Il target giovane di MusicOmega', 'Il calo dei negozi di dischi'], ok: 'Portare la musica a tanti utenti, senza interruzioni',
            bene: 'È «l’operatività dello streaming» degli esempi. Pirateria, pagamenti e grandi volumi di dati vanno altrettanto bene: scegli quello che conosci meglio.', no: 'È un dato vero, ma parla di mercato: quale tecnologia potresti descrivere?' },
          { t: 'Un brano non compresso pesa circa 40 MB. Perché ad Anna ne arrivano molti meno?', dove: 'streaming', guida: 'La premessa parla di «formato digitale compresso». Che cosa si può togliere da un suono?',
            opzioni: ['Il server manda solo metà brano', 'La compressione toglie ciò che si sente poco', 'Il telefono abbassa il volume'], ok: 'La compressione toglie ciò che si sente poco',
            bene: 'È una compressione con perdita, come MP3 e AAC. Quattro minuti a 128 kbit/s pesano meno di 4 MB. Il prezzo è una qualità un po’ più bassa.', no: 'Anna sente tutto il brano, a volume normale. Che cosa è cambiato nel file?' },
          { t: 'Perché la musica parte subito, senza scaricare tutto il file?', dove: 'streaming', guida: 'Se dovessi portare una pila di libri a chi legge, li porteresti tutti insieme?',
            opzioni: ['Il brano è già nel telefono', 'La rete mobile è molto veloce', 'Il brano è diviso in piccoli pezzi'], ok: 'Il brano è diviso in piccoli pezzi',
            bene: 'Il server manda segmenti di pochi secondi. Il lettore suona il primo mentre riceve i successivi.', no: 'Funziona anche con una rete normale e al primo ascolto. Che cosa cambia nell’invio?' },
          { t: 'Il treno entra in una breve galleria. Perché la musica continua?', dove: 'streaming', guida: 'La rete manca per qualche secondo. Da dove arrivano i suoni?',
            opzioni: ['Dal buffer, la scorta già ricevuta', 'Dal server, che accelera', 'Dalla scheda SIM'], ok: 'Dal buffer, la scorta già ricevuta',
            bene: 'Il lettore tiene in memoria alcuni secondi di musica in anticipo. Se la galleria è lunga, la scorta finisce e la musica si ferma.', no: 'In galleria il telefono non riceve niente. Che cosa aveva già?' },
          { t: 'Il segnale diventa debole. Come si evitano le pause?', dove: 'streaming', guida: 'Hai lo stesso brano in versioni di qualità diversa. Che cosa puoi fare a metà canzone?',
            opzioni: ['Si aspetta che torni forte', 'Si passa ai pezzi di qualità più bassa', 'Si ricomincia dall’inizio'], ok: 'Si passa ai pezzi di qualità più bassa',
            bene: 'Si chiama streaming adattivo: sul server ci sono più versioni, e il lettore sceglie pezzo per pezzo quella adatta alla rete.', no: 'Così Anna si accorge del problema. Si può fare qualcosa senza fermare la musica?' },
          { t: 'Un milione di persone ascolta lo stesso brano appena uscito. Un solo server basta?', dove: 'streaming', guida: 'E se una parte di loro fosse in Brasile?',
            opzioni: ['Sì, se ha un disco grande', 'No: servono copie su server vicini agli utenti', 'No: bisogna far aspettare qualcuno'], ok: 'No: servono copie su server vicini agli utenti',
            bene: 'È una rete di distribuzione dei contenuti (CDN): copie del brano in molti luoghi. Meno strada, meno ritardo, meno carico sul server principale.', no: 'Il problema non è lo spazio, ma quante richieste arrivano insieme e da quanto lontano.' },
          { t: 'Anna prova a copiare i file sul computer di un amico. Che cosa lo impedisce?', dove: 'pirateria', guida: 'Lo streaming deve anche proteggere i diritti d’autore. Quale tecnica rende il file inutile a chi non ha l’abbonamento?',
            opzioni: ['Il peso del file', 'La cifratura, con una chiave legata all’account', 'Il nome del file'], ok: 'La cifratura, con una chiave legata all’account',
            bene: 'I sistemi DRM cifrano l’audio e danno la chiave solo a chi ha un contratto valido. Non fermano chi registra il suono, ma il servizio comodo ha ridotto la pirateria più dei divieti.', no: 'Serve qualcosa che renda il file illeggibile fuori dall’app.' }
        ],
        aiuti: ['Segui il viaggio del brano: server, rete, telefono, orecchie.', 'Per ogni passaggio: qual è il problema, quale tecnica lo risolve, quale limite resta.', 'Nella risposta scritta usa quest’ordine: problema, soluzioni, limiti, il caso MusicOmega.'] },

      { id: 'er', tipo: 'er', nome: 'Schema E-R', guidata: true, unita: 'Associazione',
        consegna: 'Costruisci lo schema un’associazione alla volta: prima le entità che collega, poi (minimo, massimo).',
        valori: ['0,1', '1,1', '0,N', '1,N'],
        altezza: 560,
        entita: [
          { id: 'UTENTE', x: 100, y: 80 }, { id: 'PLAYLIST', x: 480, y: 80 }, { id: 'GENERE', x: 672, y: 80 },
          { id: 'ASCOLTO', x: 100, y: 290 }, { id: 'BRANO', x: 480, y: 290 },
          { id: 'ARTISTA', x: 100, y: 500 }, { id: 'ALBUM', x: 480, y: 500 } ],
        associazioni: [
          { id: 'crea', dove: 'creata', guida: 'Chi crea, e che cosa? Tocca le due entità che questa associazione collega.',
            no: 'Rileggi le parole illuminate e quella subito prima.',
            x: 290, y: 80, w: 46, linee: ['M165 80H244', 'M336 80H415'], rami: [
            { e: 'UTENTE', x: 172, y: 70, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 chi si è appena registrato deve avere già una playlist. Il testo parla solo di una possibilità.' }, d: 'Quante playlist può creare un utente? È obbligato?' },
            { e: 'PLAYLIST', x: 408, y: 70, a: 'end', ok: ['1,1'], d: 'Una playlist è di quanti utenti? Rileggi «in modo esclusivo».' } ] },
          { id: 'contiene', dove: 'piu-artisti', guida: 'Una playlist è una collezione. Di che cosa? Tocca due entità.',
            no: 'Rileggi la riga illuminata: di che cosa è fatta una playlist?',
            x: 480, y: 185, w: 58, linee: ['M480 104V153', 'M480 217V266'], rami: [
            { e: 'PLAYLIST', x: 488, y: 124, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 una playlist appena creata, ancora vuota, non potrebbe esistere.' }, d: 'Quanti brani può avere una playlist? E appena creata?' },
            { e: 'BRANO', x: 488, y: 256, ok: ['0,N'], d: 'In quante playlist può stare un brano? Deve per forza stare in una?' } ] },
          { id: 'fa', dove: 'ascolto', guida: 'Chi compie l’azione illuminata? Tocca due entità.',
            no: 'Chi preme «play», e che cosa nasce ogni volta?',
            x: 100, y: 185, w: 34, linee: ['M100 104V153', 'M100 217V266'], rami: [
            { e: 'UTENTE', x: 108, y: 124, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 chi si è appena registrato e non ha ancora ascoltato niente non potrebbe esistere.' }, d: 'Quanti ascolti può fare un utente? E appena registrato?' },
            { e: 'ASCOLTO', x: 108, y: 256, ok: ['1,1'], d: 'Un ascolto è fatto da quanti utenti?' } ] },
          { id: 'riguarda', dove: 'royalties', guida: 'Per contare gli ascolti di un brano devi sapere a che cosa si riferisce ognuno. Tocca due entità.',
            no: 'Rileggi le parole illuminate: si contano gli ascolti di che cosa?',
            x: 290, y: 290, w: 54, linee: ['M165 290H236', 'M344 290H415'], rami: [
            { e: 'ASCOLTO', x: 172, y: 280, ok: ['1,1'], d: 'Un ascolto riguarda quanti brani?' },
            { e: 'BRANO', x: 408, y: 280, a: 'end', ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 un brano appena pubblicato, che nessuno ha ancora ascoltato, non potrebbe esistere.' }, d: 'Quanti ascolti può avere un brano? E appena pubblicato?' } ] },
          { id: 'classifica', dove: 'genere', guida: 'Pop, rock, jazz: che cosa si classifica così? Tocca due entità.',
            no: 'Nella query b si cerca per genere: che cosa si cerca?',
            x: 672, y: 185, w: 58, linee: ['M672 104V153', 'M545 290H672V217'], rami: [
            { e: 'GENERE', x: 680, y: 124, ok: ['0,N'], accetta: { '1,N': 'Con minimo 1 un genere appena inserito, ancora senza brani, non potrebbe esistere.' }, d: 'Quanti brani può avere un genere? E appena inserito?' },
            { e: 'BRANO', x: 552, y: 280, ok: ['1,1'], accetta: { '0,1': 'Vuol dire che un brano può non avere un genere. Il testo non lo esclude, ma la query b non lo troverebbe mai.' }, d: 'Quanti generi ha un brano? Riprendi la tua ipotesi.',
              varianti: [{ se: { genere: 'piu' }, ok: ['1,N'], accetta: { '0,N': 'Vuol dire che un brano può non avere un genere. Il testo non lo esclude, ma la query b non lo troverebbe mai.' } }] } ] },
          { id: 'interpreta', dove: 'interprete', guida: 'La frase illuminata nomina le due entità. Toccale.',
            no: 'Rileggi le parole illuminate: chi interpreta, e che cosa?',
            x: 290, y: 395, w: 58, linee: ['M100 476V395H232', 'M348 395H430V314'], rami: [
            { e: 'ARTISTA', x: 108, y: 462, ok: ['0,N'], accetta: { '1,N': 'Va bene se un artista entra nel catalogo solo con il primo brano. Con minimo 1 non puoi inserirlo prima.' }, d: 'Quanti brani può interpretare un artista? E appena inserito?' },
            { e: 'BRANO', x: 422, y: 334, a: 'end', ok: ['1,1'], d: 'Quanti artisti ha un brano? Rileggi le parole illuminate.' } ] },
          { id: 'raccoglie', dove: 'album', guida: 'Un album è una collezione. Di che cosa? Tocca due entità.',
            no: 'Rileggi la riga illuminata: di che cosa è fatto un album?',
            x: 520, y: 395, w: 56, linee: ['M520 476V427', 'M520 363V314'], rami: [
            { e: 'ALBUM', x: 528, y: 462, ok: ['1,N'], accetta: { '0,N': 'Permette di creare l’album prima di aggiungere i brani. È comodo per chi inserisce i dati.' }, d: 'Quanti brani raccoglie un album? Può essere vuoto?' },
            { e: 'BRANO', x: 528, y: 334, ok: ['0,1'], d: 'Un brano sta sempre in un album? E in quanti può stare? Riprendi la tua ipotesi.',
              varianti: [{ se: { album: 'piu' }, ok: ['0,N'] }] } ] },
          { id: 'pubblica', dove: 'stesso', guida: 'Di chi sono i brani di un album? Tocca due entità.',
            no: 'Rileggi le parole illuminate e l’inizio della riga.',
            x: 290, y: 500, w: 54, linee: ['M165 500H236', 'M344 500H415'], rami: [
            { e: 'ARTISTA', x: 172, y: 490, ok: ['0,N'], d: 'Quanti album può pubblicare un artista? Deve averne almeno uno?' },
            { e: 'ALBUM', x: 408, y: 490, a: 'end', ok: ['1,1'], d: 'Un album è di quanti artisti?' } ],
            consiglio: 'L’artista di un album deve essere lo stesso dei suoi brani. Nel disegno non si vede: scrivilo accanto allo schema come vincolo.' } ],
        aiuti: ['Il minimo risponde a «può esistere senza?». Il massimo risponde a «quanti al più?».', 'Leggi ogni ramo partendo dall’entità: «un brano sta in minimo … e massimo … album».', 'Pensa al primo giorno: utenti appena registrati, brani appena pubblicati, nessun ascolto.'] },

      { id: 'logico', tipo: 'abbina', nome: 'Schema logico', guidata: true, unita: 'Collegamento', poi: 'Ora scrivi le query.',
        consegna: 'Trasforma lo schema E-R in tabelle: dove va a finire ogni collegamento?',
        schema: [
          ['UTENTE', '<b>id_utente</b>, nome, cognome, data_nascita, nazionalita, email, password_hash, scadenza_contratto'],
          ['PLAYLIST', '<b>id_playlist</b>, titolo, data_creazione'],
          ['BRANO', '<b>id_brano</b>, titolo, durata, data_pubblicazione, url_audio'],
          ['GENERE', '<b>id_genere</b>, nome'],
          ['ALBUM', '<b>id_album</b>, titolo, copertina, data_pubblicazione'],
          ['ARTISTA', '<b>id_artista</b>, nome, biografia, nazionalita'],
          ['ASCOLTO', '<b>id_ascolto</b>, data_ora, gradito'] ],
        voci: [
          { t: 'crea (utente, playlist)', dove: 'creata', guida: 'Guarda i massimi del tuo schema: da quale lato c’è un solo valore?',
            bene: 'Una playlist è di un solo utente: basta una colonna in PLAYLIST.',
            metti: { 'Chiave esterna in UTENTE': [['UTENTE', '<i>id_playlist</i>']], 'Chiave esterna in PLAYLIST': [['PLAYLIST', '<i>id_utente</i>']], 'Tabella a parte': [['CREAZIONE', '<b><i>id_utente</i>, <i>id_playlist</i></b>']] }, opzioni: ['Chiave esterna in UTENTE', 'Chiave esterna in PLAYLIST', 'Tabella a parte'], ok: 'Chiave esterna in PLAYLIST', no: 'Un utente crea molte playlist: in quale tabella basta un solo valore?' },
          { t: 'contiene (playlist, brano)', dove: 'piu-artisti', guida: 'Una playlist ha molti brani, e un brano sta in molte playlist. Una colonna basta?',
            bene: 'I massimi sono N da tutte e due le parti: serve una tabella con le due chiavi.',
            metti: { 'Chiave esterna in BRANO': [['BRANO', '<i>id_playlist</i>']], 'Tabella a parte': [['CONTENUTO', '<b><i>id_playlist</i>, <i>id_brano</i></b>']], 'Chiave esterna in PLAYLIST': [['PLAYLIST', '<i>id_brano</i>']] }, opzioni: ['Chiave esterna in BRANO', 'Tabella a parte', 'Chiave esterna in PLAYLIST'], ok: 'Tabella a parte', no: 'Lo stesso brano è nella playlist di Anna e in quella di Luca. Se c’è una sola colonna, che cosa scrivi?' },
          { t: 'fa (utente, ascolto) e riguarda (ascolto, brano)', dove: 'ascolto', guida: 'Un ascolto ha un solo utente e un solo brano. Dove scrivi tutti e due?',
            bene: 'ASCOLTO riceve due chiavi esterne. Ha un codice proprio, così Anna può ascoltare lo stesso brano molte volte.',
            metti: { 'Due chiavi esterne in ASCOLTO': [['ASCOLTO', '<i>id_utente</i>, <i>id_brano</i>']], 'Chiave esterna in UTENTE e in BRANO': [['UTENTE', '<i>id_ascolto</i>'], ['BRANO', '<i>id_ascolto</i>']], 'Due tabelle a parte': [['FA', '<b><i>id_utente</i>, <i>id_ascolto</i></b>'], ['RIGUARDA', '<b><i>id_ascolto</i>, <i>id_brano</i></b>']] }, opzioni: ['Due chiavi esterne in ASCOLTO', 'Chiave esterna in UTENTE e in BRANO', 'Due tabelle a parte'], ok: 'Due chiavi esterne in ASCOLTO', no: 'Un utente fa molti ascolti e un brano ne riceve molti: in quale tabella basta un solo valore?' },
          { t: 'classifica (genere, brano)', dove: 'genere', guida: 'Riprendi la tua ipotesi: quanti generi ha un brano?',
            bene: 'Un brano ha un solo genere: basta una colonna in BRANO.',
            metti: { 'Chiave esterna in GENERE': [['GENERE', '<i>id_brano</i>']], 'Tabella a parte': [['CLASSIFICAZIONE', '<b><i>id_brano</i>, <i>id_genere</i></b>']], 'Chiave esterna in BRANO': [['BRANO', '<i>id_genere</i>']] }, opzioni: ['Chiave esterna in GENERE', 'Tabella a parte', 'Chiave esterna in BRANO'], ok: 'Chiave esterna in BRANO', no: 'Hai deciso che un brano ha un solo genere, mentre un genere ha molti brani: dove basta un solo valore?',
            varianti: [{ se: { genere: 'piu' }, bene: 'Un brano ha più generi e un genere ha più brani: serve una tabella con le due chiavi.', ok: 'Tabella a parte', no: 'Hai deciso che un brano può avere più generi. Se c’è una sola colonna, dove scrivi il secondo?' }] },
          { t: 'interpreta (artista, brano)', dove: 'interprete', guida: 'Da quale lato il massimo è 1?',
            bene: 'Un brano ha un solo artista: basta una colonna in BRANO.',
            metti: { 'Chiave esterna in BRANO': [['BRANO', '<i>id_artista</i>']], 'Chiave esterna in ARTISTA': [['ARTISTA', '<i>id_brano</i>']], 'Tabella a parte': [['INTERPRETAZIONE', '<b><i>id_artista</i>, <i>id_brano</i></b>']] }, opzioni: ['Chiave esterna in BRANO', 'Chiave esterna in ARTISTA', 'Tabella a parte'], ok: 'Chiave esterna in BRANO', accetta: { 'Tabella a parte': 'Servirebbe con più artisti per brano, che è proprio il quesito II. Qui il testo ne prevede uno solo, e basta una colonna.' }, no: 'Un artista ha molti brani: in quale tabella basta un solo valore?' },
          { t: 'raccoglie (album, brano)', dove: 'album', guida: 'Riprendi la tua ipotesi: in quanti album può stare un brano? E i singoli?',
            bene: 'Un brano sta al massimo in un album: basta una colonna in BRANO, che resta vuota per i singoli.',
            metti: { 'Chiave esterna in ALBUM': [['ALBUM', '<i>id_brano</i>']], 'Chiave esterna in BRANO': [['BRANO', '<i>id_album</i>']], 'Tabella a parte': [['RACCOLTA', '<b><i>id_album</i>, <i>id_brano</i></b>']] }, opzioni: ['Chiave esterna in ALBUM', 'Chiave esterna in BRANO', 'Tabella a parte'], ok: 'Chiave esterna in BRANO', no: 'Hai deciso che un brano sta al massimo in un album, mentre un album ha molti brani: dove basta un solo valore?',
            varianti: [{ se: { album: 'piu' }, bene: 'Un brano può stare in più album: serve una tabella con le due chiavi. I singoli semplicemente non hanno righe.', ok: 'Tabella a parte', no: 'Hai deciso che un brano può stare in più album. Se c’è una sola colonna, dove scrivi la raccolta?' }] },
          { t: 'pubblica (artista, album)', dove: 'stesso', guida: 'Un album è di quanti artisti?',
            bene: 'Un album è di un solo artista: basta una colonna in ALBUM.',
            metti: { 'Chiave esterna in ARTISTA': [['ARTISTA', '<i>id_album</i>']], 'Tabella a parte': [['PUBBLICAZIONE', '<b><i>id_artista</i>, <i>id_album</i></b>']], 'Chiave esterna in ALBUM': [['ALBUM', '<i>id_artista</i>']] }, opzioni: ['Chiave esterna in ARTISTA', 'Tabella a parte', 'Chiave esterna in ALBUM'], ok: 'Chiave esterna in ALBUM', no: 'Un artista pubblica molti album: in quale tabella basta un solo valore?' }
        ],
        aiuti: ['Associazione uno a molti: la chiave esterna va dalla parte in cui il massimo è 1.', 'Associazione molti a molti: serve una tabella con le due chiavi.', 'Una chiave esterna può restare vuota: serve quando il minimo è 0.'] },

      { id: 'qa', tipo: 'sql', modo: 'query', nome: 'Query a', dove: 'qa',
        piano: [
          ['che cosa mostrare', 'Un elenco di brani: che cosa serve a chi lo legge, oltre al titolo?'],
          ['quale playlist', 'Anna e Luca hanno tutti e due una playlist «Viaggio». Come prendi quella giusta?'],
          ['la strada tra le tabelle', 'Dall’utente al brano: quante tabelle attraversi?'],
          ['scrivi e prova', 'Premi Esegui: nella playlist di Anna ci sono tre brani.'] ],
        consegna: 'Brani della playlist <code>Viaggio</code> dell’utente con email <code>anna@esempio.it</code>. Mostra titolo del brano e nome dell’artista.',
        tabelle: ['utente', 'playlist', 'contenuto', 'brano', 'artista'],
        attesa: "SELECT b.titolo, a.nome FROM utente u JOIN playlist p ON p.id_utente=u.id_utente JOIN contenuto c ON c.id_playlist=p.id_playlist JOIN brano b ON b.id_brano=c.id_brano JOIN artista a ON a.id_artista=b.id_artista WHERE p.titolo='Viaggio' AND u.email='anna@esempio.it'",
        diagnosi: [
          { sql: "SELECT b.titolo, a.nome FROM utente u JOIN playlist p ON p.id_utente=u.id_utente JOIN contenuto c ON c.id_playlist=p.id_playlist JOIN brano b ON b.id_brano=c.id_brano JOIN artista a ON a.id_artista=b.id_artista WHERE p.titolo='Viaggio'", m: 'Ci sono anche i brani della playlist di Luca, che ha lo stesso titolo. Dove indichi l’utente?' },
          { sql: "SELECT b.titolo, a.nome FROM utente u JOIN playlist p ON p.id_utente=u.id_utente JOIN contenuto c ON c.id_playlist=p.id_playlist JOIN brano b ON b.id_brano=c.id_brano JOIN artista a ON a.id_artista=b.id_artista WHERE u.email='anna@esempio.it'", m: 'Ci sono i brani di tutte le playlist di Anna. Dove indichi «Viaggio»?' },
          { sql: "SELECT DISTINCT b.titolo, a.nome FROM utente u JOIN playlist p ON p.id_utente=u.id_utente JOIN contenuto c ON c.id_playlist=p.id_playlist JOIN brano b ON b.id_brano=c.id_brano JOIN artista a ON a.id_artista=b.id_artista WHERE u.email='anna@esempio.it'", m: 'Ci sono i brani di tutte le playlist di Anna. Dove indichi «Viaggio»?' },
          { sql: "SELECT b.titolo FROM utente u JOIN playlist p ON p.id_utente=u.id_utente JOIN contenuto c ON c.id_playlist=p.id_playlist JOIN brano b ON b.id_brano=c.id_brano WHERE p.titolo='Viaggio' AND u.email='anna@esempio.it'", m: 'I brani sono quelli giusti, ma manca l’artista. Quale tabella ha il suo nome?' },
          { sql: 'SELECT b.titolo, a.nome FROM brano b JOIN artista a ON a.id_artista=b.id_artista', m: 'Questo è tutto il catalogo. Quale tabella dice che cosa c’è in una playlist?' } ],
        aiuti: ['Segui le chiavi esterne: utente, playlist, contenuto, brano, artista.', 'Le condizioni sono due: il titolo della playlist e l’email dell’utente.', 'Attento a «titolo»: c’è sia in playlist sia in brano, quindi serve l’alias della tabella.'],
        soluzioneSql: `SELECT b.titolo, a.nome AS artista
FROM utente u
JOIN playlist p ON p.id_utente = u.id_utente
JOIN contenuto c ON c.id_playlist = p.id_playlist
JOIN brano b ON b.id_brano = c.id_brano
JOIN artista a ON a.id_artista = b.id_artista
WHERE u.email = 'anna@esempio.it'
  AND p.titolo = 'Viaggio'
ORDER BY b.titolo;`,
        commento: '<p>L’email riconosce una sola persona, nome e cognome no. La traccia chiede solo i brani: l’artista è in più, ma rende l’elenco più utile. Se il database permette due playlist con lo stesso titolo allo stesso utente, conviene cercare per <code>id_playlist</code>.</p>' },

      { id: 'qb', tipo: 'sql', modo: 'query', nome: 'Query b', dove: 'qb',
        piano: [
          ['quali tabelle', 'Titolo, genere e artista: dove sono i tre dati?'],
          ['l’anno corrente', 'Se scrivi 2025, la query funziona anche l’anno prossimo? Quale funzione ti aiuta?'],
          ['scrivi e prova', 'Premi Esegui e guarda le date: sono tutte di quest’anno?'] ],
        consegna: 'Brani di genere <code>pop</code> pubblicati nell’anno corrente, con il loro artista. Mostra titolo, data di pubblicazione e nome dell’artista. Nel database di prova oggi è il 19 giugno 2025.',
        tabelle: ['brano', 'genere', 'artista'],
        attesa: "SELECT b.titolo, b.data_pubblicazione, a.nome FROM brano b JOIN genere g ON g.id_genere=b.id_genere JOIN artista a ON a.id_artista=b.id_artista WHERE g.nome='pop' AND YEAR(b.data_pubblicazione)=YEAR(CURDATE())",
        diagnosi: [
          { sql: "SELECT b.titolo, b.data_pubblicazione, a.nome FROM brano b JOIN genere g ON g.id_genere=b.id_genere JOIN artista a ON a.id_artista=b.id_artista WHERE g.nome='pop'", m: 'Ci sono anche i brani degli anni passati. Dove controlli l’anno?' },
          { sql: "SELECT b.titolo, b.data_pubblicazione, a.nome FROM brano b JOIN genere g ON g.id_genere=b.id_genere JOIN artista a ON a.id_artista=b.id_artista WHERE YEAR(b.data_pubblicazione)=YEAR(CURDATE())", m: 'Ci sono i brani di tutti i generi. Dove indichi «pop»?' },
          { sql: "SELECT b.titolo, b.data_pubblicazione, a.nome FROM brano b JOIN genere g ON g.id_genere=b.id_genere JOIN artista a ON a.id_artista=b.id_artista WHERE g.nome='pop' AND b.data_pubblicazione>=DATE_SUB(CURDATE(), INTERVAL 1 YEAR)", m: 'Hai preso gli ultimi dodici mesi. «Nell’anno corrente» vuol dire dal 1° gennaio.' },
          { sql: "SELECT b.titolo, b.data_pubblicazione FROM brano b JOIN genere g ON g.id_genere=b.id_genere WHERE g.nome='pop' AND YEAR(b.data_pubblicazione)=YEAR(CURDATE())", m: 'I brani sono quelli giusti, ma manca l’artista: la richiesta lo dice in modo esplicito.' } ],
        aiuti: ['Il brano contiene solo i codici di genere e artista: servono due collegamenti.', 'L’anno di una data si ottiene con YEAR. La data di oggi con CURDATE().', 'Collega brano, genere e artista. Nel WHERE metti il nome del genere e il confronto tra i due anni.'],
        soluzioneSql: `SELECT b.titolo, b.data_pubblicazione, a.nome AS artista
FROM brano b
JOIN genere g ON g.id_genere = b.id_genere
JOIN artista a ON a.id_artista = b.id_artista
WHERE g.nome = 'pop'
  AND YEAR(b.data_pubblicazione) = YEAR(CURDATE())
ORDER BY b.data_pubblicazione;`,
        commento: '<p>Con <code>YEAR(CURDATE())</code> la query vale ogni anno, senza cambiarla. Il quesito II chiede di modificarla per i brani con più artisti: tienila a portata di mano.</p>' },

      { id: 'qc', tipo: 'sql', modo: 'query', nome: 'Query c', dove: 'qc',
        piano: [
          ['che cosa contare', 'In quale tabella c’è una riga per ogni ascolto?'],
          ['quale periodo', 'Riprendi la tua ipotesi su «ultimo mese». Da quale giorno cominci a contare?'],
          ['due brani, stesso titolo', 'Nel catalogo ci sono due brani «Alba», di artisti diversi. Vuoi un numero solo?'],
          ['scrivi e prova', 'Premi Esegui: quante righe escono? Ha senso?'] ],
        consegna: 'Numero di ascolti dell’ultimo mese del brano <code>Alba</code>. Il titolo è di due artisti: mostra artista e numero di ascolti, una riga per brano. Oggi è il 19 giugno 2025.',
        tabelle: ['ascolto', 'brano', 'artista'],
        attesa: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND x.data_ora>=DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY b.id_brano, a.nome",
        accetta: [
          { sql: "SELECT COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND x.data_ora>=DATE_SUB(CURDATE(), INTERVAL 1 MONTH)", m: 'Il totale è giusto, ma unisce due brani diversi con lo stesso titolo. Per pagare le royalties serve un numero per ciascuno.' },
          { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY b.id_brano, a.nome", m: 'Hai contato il mese scorso: va bene, se lo scrivi tra le ipotesi.' },
          { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY b.id_brano, a.nome", m: 'Hai contato il mese in corso: va bene, se lo scrivi tra le ipotesi.' } ],
        diagnosi: [
          { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' GROUP BY b.id_brano, a.nome", m: 'Ci sono gli ascolti di tutti i mesi. Dove controlli la data?' },
          { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE x.data_ora>=DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY b.id_brano, a.nome", m: 'Ci sono i brani di tutto il catalogo. Dove indichi il titolo?' },
          { sql: "SELECT a.nome, SUM(x.gradito) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND x.data_ora>=DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY b.id_brano, a.nome", m: 'Hai contato i like. La richiesta è il numero di ascolti.' },
          { sql: "SELECT a.nome, COUNT(DISTINCT x.id_utente) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND x.data_ora>=DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY b.id_brano, a.nome", m: 'Hai contato le persone. Se Anna ascolta due volte, gli ascolti sono due.' } ],
        soluzioneSql: `SELECT a.nome AS artista, COUNT(*) AS ascolti
FROM brano b
JOIN artista a ON a.id_artista = b.id_artista
JOIN ascolto x ON x.id_brano = b.id_brano
WHERE b.titolo = 'Alba'
  AND x.data_ora >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
GROUP BY b.id_brano, a.nome;`,
        commento: '<p>Il periodo parte dallo stesso giorno del mese prima. Raggruppare per <code>id_brano</code> tiene separati due brani con lo stesso titolo. Un brano senza ascolti nel periodo non compare: per mostrarlo con 0 serve un LEFT JOIN, con la condizione sulla data nell’ON.</p>',
        varianti: [
          { se: { mese: 'mobile' }, attesa: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND x.data_ora>=DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY b.id_brano, a.nome",
            accetta: [
              { sql: "SELECT COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND x.data_ora>=DATE_SUB(CURDATE(), INTERVAL 1 MONTH)", m: 'Il totale è giusto, ma unisce due brani diversi con lo stesso titolo. Per pagare le royalties serve un numero per ciascuno.' } ],
            diagnosi: [
              { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY b.id_brano, a.nome", m: 'Hai contato il mese scorso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi.' },
              { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY b.id_brano, a.nome", m: 'Hai contato il mese in corso, ma tu avevi deciso: l’ultimo mese contato da oggi. Cambia la query o l’ipotesi.' },
              { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' GROUP BY b.id_brano, a.nome", m: 'Ci sono gli ascolti di tutti i mesi. Dove controlli la data?' },
              { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE x.data_ora>=DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY b.id_brano, a.nome", m: 'Ci sono i brani di tutto il catalogo. Dove indichi il titolo?' },
              { sql: "SELECT a.nome, SUM(x.gradito) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND x.data_ora>=DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY b.id_brano, a.nome", m: 'Hai contato i like. La richiesta è il numero di ascolti.' },
              { sql: "SELECT a.nome, COUNT(DISTINCT x.id_utente) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND x.data_ora>=DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY b.id_brano, a.nome", m: 'Hai contato le persone. Se Anna ascolta due volte, gli ascolti sono due.' } ],
            soluzioneSql: `SELECT a.nome AS artista, COUNT(*) AS ascolti
FROM brano b
JOIN artista a ON a.id_artista = b.id_artista
JOIN ascolto x ON x.id_brano = b.id_brano
WHERE b.titolo = 'Alba'
  AND x.data_ora >= DATE_SUB(CURDATE(), INTERVAL 1 MONTH)
GROUP BY b.id_brano, a.nome;`,
            commento: '<p>Il periodo parte dallo stesso giorno del mese prima. Raggruppare per <code>id_brano</code> tiene separati due brani con lo stesso titolo. Un brano senza ascolti nel periodo non compare: per mostrarlo con 0 serve un LEFT JOIN, con la condizione sulla data nell’ON.</p>' },
          { se: { mese: 'scorso' }, attesa: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY b.id_brano, a.nome",
            accetta: [
              { sql: "SELECT COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m')", m: 'Il totale è giusto, ma unisce due brani diversi con lo stesso titolo. Per pagare le royalties serve un numero per ciascuno.' } ],
            diagnosi: [
              { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND x.data_ora>=DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY b.id_brano, a.nome", m: 'Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi.' },
              { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY b.id_brano, a.nome", m: 'Hai contato il mese in corso, ma tu avevi deciso: il mese scorso. Cambia la query o l’ipotesi.' },
              { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' GROUP BY b.id_brano, a.nome", m: 'Ci sono gli ascolti di tutti i mesi. Dove controlli la data?' },
              { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY b.id_brano, a.nome", m: 'Ci sono i brani di tutto il catalogo. Dove indichi il titolo?' },
              { sql: "SELECT a.nome, SUM(x.gradito) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY b.id_brano, a.nome", m: 'Hai contato i like. La richiesta è il numero di ascolti.' },
              { sql: "SELECT a.nome, COUNT(DISTINCT x.id_utente) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY b.id_brano, a.nome", m: 'Hai contato le persone. Se Anna ascolta due volte, gli ascolti sono due.' } ],
            soluzioneSql: `SELECT a.nome AS artista, COUNT(*) AS ascolti
FROM brano b
JOIN artista a ON a.id_artista = b.id_artista
JOIN ascolto x ON x.id_brano = b.id_brano
WHERE b.titolo = 'Alba'
  AND DATE_FORMAT(x.data_ora, '%Y-%m')
      = DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), '%Y-%m')
GROUP BY b.id_brano, a.nome;`,
            commento: '<p>Conta il mese di calendario già concluso: anno e mese devono coincidere tutti e due. Raggruppare per <code>id_brano</code> tiene separati due brani con lo stesso titolo. Un brano senza ascolti nel periodo non compare: per mostrarlo con 0 serve un LEFT JOIN, con la condizione sulla data nell’ON.</p>' },
          { se: { mese: 'corso' }, attesa: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY b.id_brano, a.nome",
            accetta: [
              { sql: "SELECT COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(CURDATE(),'%Y-%m')", m: 'Il totale è giusto, ma unisce due brani diversi con lo stesso titolo. Per pagare le royalties serve un numero per ciascuno.' } ],
            diagnosi: [
              { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND x.data_ora>=DATE_SUB(CURDATE(), INTERVAL 1 MONTH) GROUP BY b.id_brano, a.nome", m: 'Hai contato l’ultimo mese contato da oggi, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi.' },
              { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH),'%Y-%m') GROUP BY b.id_brano, a.nome", m: 'Hai contato il mese scorso, ma tu avevi deciso: il mese in corso. Cambia la query o l’ipotesi.' },
              { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' GROUP BY b.id_brano, a.nome", m: 'Ci sono gli ascolti di tutti i mesi. Dove controlli la data?' },
              { sql: "SELECT a.nome, COUNT(*) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY b.id_brano, a.nome", m: 'Ci sono i brani di tutto il catalogo. Dove indichi il titolo?' },
              { sql: "SELECT a.nome, SUM(x.gradito) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY b.id_brano, a.nome", m: 'Hai contato i like. La richiesta è il numero di ascolti.' },
              { sql: "SELECT a.nome, COUNT(DISTINCT x.id_utente) FROM brano b JOIN artista a ON a.id_artista=b.id_artista JOIN ascolto x ON x.id_brano=b.id_brano WHERE b.titolo='Alba' AND DATE_FORMAT(x.data_ora,'%Y-%m')=DATE_FORMAT(CURDATE(),'%Y-%m') GROUP BY b.id_brano, a.nome", m: 'Hai contato le persone. Se Anna ascolta due volte, gli ascolti sono due.' } ],
            soluzioneSql: `SELECT a.nome AS artista, COUNT(*) AS ascolti
FROM brano b
JOIN artista a ON a.id_artista = b.id_artista
JOIN ascolto x ON x.id_brano = b.id_brano
WHERE b.titolo = 'Alba'
  AND DATE_FORMAT(x.data_ora, '%Y-%m')
      = DATE_FORMAT(CURDATE(), '%Y-%m')
GROUP BY b.id_brano, a.nome;`,
            commento: '<p>Conta dal primo giorno del mese in corso: anno e mese devono coincidere tutti e due. Raggruppare per <code>id_brano</code> tiene separati due brani con lo stesso titolo. Un brano senza ascolti nel periodo non compare: per mostrarlo con 0 serve un LEFT JOIN, con la condizione sulla data nell’ON.</p>' } ],
        aiuti: ['Ogni riga di ascolto ha una data e il codice del brano. Il titolo è in un’altra tabella.', 'Raggruppa per il codice del brano, non per il titolo: i due brani «Alba» sono diversi.', 'Collega ascolto, brano e artista, filtra titolo e periodo, raggruppa e conta. DATE_SUB(CURDATE(), INTERVAL 1 MONTH) dà il giorno di un mese fa.'] },

      { id: 'pagina', tipo: 'php', nome: 'Pagina PHP', dove: 'like',
        piano: [
          ['che cosa arriva', 'Il codice del brano è nell’indirizzo e chiunque può cambiarlo. Quali valori accetti?'],
          ['quanti like', 'Riprendi la tua ipotesi: conti gli ascolti o le persone?', 'like'],
          ['un brano senza like', 'Che cosa deve leggere chi guarda un brano appena uscito?'],
          ['un brano che non esiste', 'Che cosa risponde la pagina se il codice è 99?'],
          ['prova', 'Esegui la pagina con ognuna delle richieste qui sopra, poi premi Verifica.'] ], pagina: 'like.php',
        consegna: 'Seconda parte, quesito I. Scrivi like.php: titolo, artista e numero di like di un brano. Riceve nell’indirizzo «brano», cioè il suo id. In ascolto la colonna gradito vale 1 se c’è il like.',
        casi: [
          { t: 'Alba di Nilo', d: 'Qualcuno chiede i like del brano 1', get: { brano: '1' } },
          { t: 'Senza like', d: 'Qualcuno chiede i like del brano 4, che nessuno ha ancora ascoltato', get: { brano: '4' } },
          { t: 'Non esiste', d: 'Qualcuno chiede il brano 99, che non è nel catalogo', get: { brano: '99' } },
          { t: 'Codice errato', d: 'Qualcuno scrive una parola al posto del codice', get: { brano: 'alba' } }
        ],
        prove: [
          { t: 'Alba di Nilo', get: { brano: '1' }, righe: [['Alba', '4']], vieta: ['Marea'], m: 'Compare anche Marea, che ha un altro brano con lo stesso titolo. Usa il codice ricevuto, non il titolo.' },
          { t: 'Artista', get: { brano: '1' }, righe: [['Nilo', '4']] },
          { t: 'Alba di Marea', get: { brano: '6' }, righe: [['Alba', '1']], vieta: ['Nilo'], m: 'Con il brano 6 compare ancora Nilo. Usa il codice ricevuto nell’indirizzo.' },
          { t: 'Senza like', get: { brano: '4' }, righe: [['Mare calmo', '0']], messaggi: { manca: 'il brano 4 non compare. Nessuno lo ha ancora ascoltato, ma esiste: quale JOIN lo conserva?', valori: 'il brano 4 non ha like: la pagina deve mostrare 0, non uno spazio vuoto.' } },
          { t: 'Con altri dati', variante: true, get: { brano: '1' }, righe: [['Alba', '5']] },
          { t: 'Non esiste', get: { brano: '99' }, rifiuta: 'Il brano 99 non esiste, ma la pagina risponde come se fosse tutto a posto: usa il codice 404 e un messaggio.' },
          { t: 'Codice errato', get: { brano: 'alba' }, rifiuta: 'Con una parola al posto del codice la pagina risponde come se fosse tutto a posto: usa un codice come 400 e un messaggio.' },
          { t: 'Senza codice', get: {}, rifiuta: 'Se nell’indirizzo manca il codice, rispondi con 400 e un messaggio.' },
          { t: 'Codice manomesso', attacco: true, get: { brano: '99 OR 1=1' }, vieta: ['Alba', 'Vento', 'Stelle'], m: 'Con un pezzo di SQL al posto del codice, la query cambia. Tieni il valore separato dal comando.' },
          { t: 'Titolo con un tag', sql: "UPDATE brano SET titolo='<u>Alba</u>' WHERE id_brano=1;", get: { brano: '1' }, grezzo: '<u>Alba', m: 'Se un titolo contiene un tag, il browser lo esegue. Prima di stamparlo passalo a htmlspecialchars.' }
        ],
        varianti: [{ se: { like: 'utenti' },
          prove: [
          { t: 'Alba di Nilo', get: { brano: '1' }, righe: [['Alba', '3']], vieta: ['Marea'], m: 'Compare anche Marea, che ha un altro brano con lo stesso titolo. Usa il codice ricevuto, non il titolo.' },
          { t: 'Artista', get: { brano: '1' }, righe: [['Nilo', '3']] },
          { t: 'Alba di Marea', get: { brano: '6' }, righe: [['Alba', '1']], vieta: ['Nilo'], m: 'Con il brano 6 compare ancora Nilo. Usa il codice ricevuto nell’indirizzo.' },
          { t: 'Senza like', get: { brano: '4' }, righe: [['Mare calmo', '0']], messaggi: { manca: 'il brano 4 non compare. Nessuno lo ha ancora ascoltato, ma esiste: quale JOIN lo conserva?', valori: 'il brano 4 non ha like: la pagina deve mostrare 0, non uno spazio vuoto.' } },
          { t: 'Con altri dati', variante: true, get: { brano: '1' }, righe: [['Alba', '3']] },
          { t: 'Non esiste', get: { brano: '99' }, rifiuta: 'Il brano 99 non esiste, ma la pagina risponde come se fosse tutto a posto: usa il codice 404 e un messaggio.' },
          { t: 'Codice errato', get: { brano: 'alba' }, rifiuta: 'Con una parola al posto del codice la pagina risponde come se fosse tutto a posto: usa un codice come 400 e un messaggio.' },
          { t: 'Senza codice', get: {}, rifiuta: 'Se nell’indirizzo manca il codice, rispondi con 400 e un messaggio.' },
          { t: 'Codice manomesso', attacco: true, get: { brano: '99 OR 1=1' }, vieta: ['Alba', 'Vento', 'Stelle'], m: 'Con un pezzo di SQL al posto del codice, la query cambia. Tieni il valore separato dal comando.' },
          { t: 'Titolo con un tag', sql: "UPDATE brano SET titolo='<u>Alba</u>' WHERE id_brano=1;", get: { brano: '1' }, grezzo: '<u>Alba', m: 'Se un titolo contiene un tag, il browser lo esegue. Prima di stamparlo passalo a htmlspecialchars.' }
        ],
          messaggi: { manca: 'nella pagina devono esserci il titolo e l’artista del brano richiesto.', valori: 'il numero di like non è quello giusto. Hai deciso di contare le persone: due like di Anna allo stesso brano valgono uno.', ok: 'La pagina mostra il brano richiesto e il numero di persone a cui piace, e resiste ai valori manomessi.' },
          soluzioneCodice: `<?php
// like.php?brano=1: numero di like di un brano
$id = filter_input(INPUT_GET, 'brano', FILTER_VALIDATE_INT);
if (!$id) {
    http_response_code(400);
    exit('Indica il codice del brano.');
}
$pdo = new PDO('mysql:host=localhost;dbname=musicomega;charset=utf8mb4',
    'utente', 'password', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
// LEFT JOIN: un brano mai ascoltato resta, con zero like
$query = $pdo->prepare('SELECT b.titolo, a.nome,
           COUNT(DISTINCT CASE WHEN x.gradito = 1
               THEN x.id_utente END) AS numero
    FROM brano b
    JOIN artista a ON a.id_artista = b.id_artista
    LEFT JOIN ascolto x ON x.id_brano = b.id_brano
    WHERE b.id_brano = ?
    GROUP BY b.id_brano, b.titolo, a.nome');
$query->execute([$id]);
$brano = $query->fetch();
if (!$brano) {
    http_response_code(404);
    exit('Questo brano non è nel catalogo.');
}
?>
<h1><?= htmlspecialchars($brano['titolo']) ?></h1>
<p>di <?= htmlspecialchars($brano['nome']) ?></p>
<p>Like: <strong><?= $brano['numero'] ?></strong></p>`,
          commento: '<p>Segue la tua ipotesi: <code>COUNT(DISTINCT …)</code> conta ogni persona una volta sola. Il <code>CASE</code> senza ELSE dà NULL per gli ascolti senza like, e COUNT ignora i NULL.</p>' }],
        messaggi: {
          manca: 'nella pagina devono esserci il titolo e l’artista del brano richiesto.',
          valori: 'il numero di like non è quello giusto. Conta gli ascolti con gradito uguale a 1, e mostra 0 se non ce ne sono.',
          ok: 'La pagina mostra il brano richiesto e i suoi like, e resiste ai valori manomessi.'
        },
        aiuti: ['Una sola query basta: brano, artista e ascolto. Che cosa succede a un brano senza ascolti se usi JOIN?', 'Con LEFT JOIN il brano resta. Per i like somma la colonna gradito, e metti COALESCE per avere 0.', 'L’ordine: controllo del parametro, connessione, query preparata, controllo che il brano esista, HTML. Per la connessione usa new PDO(...) come sul tuo computer: qui risponde il database di prova.'],
        premessa: 'Una pagina completa, in PHP. Controlla il codice ricevuto, usa una query preparata e mostra il risultato.',
        soluzioneCodice: `<?php
// like.php?brano=1: numero di like di un brano
$id = filter_input(INPUT_GET, 'brano', FILTER_VALIDATE_INT);
if (!$id) {
    http_response_code(400);
    exit('Indica il codice del brano.');
}
$pdo = new PDO('mysql:host=localhost;dbname=musicomega;charset=utf8mb4',
    'utente', 'password', [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
// LEFT JOIN: un brano mai ascoltato resta, con zero like
$query = $pdo->prepare('SELECT b.titolo, a.nome,
           COALESCE(SUM(x.gradito), 0) AS numero
    FROM brano b
    JOIN artista a ON a.id_artista = b.id_artista
    LEFT JOIN ascolto x ON x.id_brano = b.id_brano
    WHERE b.id_brano = ?
    GROUP BY b.id_brano, b.titolo, a.nome');
$query->execute([$id]);
$brano = $query->fetch();
if (!$brano) {
    http_response_code(404);
    exit('Questo brano non è nel catalogo.');
}
?>
<h1><?= htmlspecialchars($brano['titolo']) ?></h1>
<p>di <?= htmlspecialchars($brano['nome']) ?></p>
<p>Like: <strong><?= $brano['numero'] ?></strong></p>`,
        commento: '<p>Qui la pagina gira su un database di prova. Sul server cambi solo i dati della connessione. La traccia dice che gli utenti hanno un account a pagamento, ma non che il numero di like sia riservato: se decidi di mostrarlo solo agli abbonati, aggiungi il controllo del login.</p>' }
    ]},

    { nome: 'Consigli', attivita: [
      { id: 'quesiti', tipo: 'quesiti', nome: 'Scegli i quesiti', quanti: 2, guidata: true, unita: 'Quesito',
        guida: 'Leggilo tutto e conta quante cose chiede. Poi di’ con sincerità come ti senti.',
        sento: ['Lo so fare', 'Ho dubbi', 'Non saprei iniziare'],
        consegna: 'Nella seconda parte se ne svolgono due su quattro. Leggili tutti, poi scegli.',
        voci: [
          { n: 'I', testo: 'In relazione al tema proposto nella prima parte, il candidato sviluppi la pagina web che consente di visualizzare il numero di like di un determinato brano, codificandola in un linguaggio a scelta.',
            t: 'Pagina con i like di un brano', c: 'L’hai già provato in «Pagina PHP». È il più breve dei quattro. Il punto delicato è il brano senza like: deve comparire con zero.' },
          { n: 'II', testo: 'In relazione al tema proposto nella prima parte, il candidato discuta come devono essere modificati il modello concettuale e logico della base di dati se si vuole considerare anche la possibilità che un brano sia eseguito da più artisti; modifichi poi di conseguenza la query di cui alla lettera b) del punto 4 della prima parte.',
            t: 'Brani con più artisti', c: 'Chiede tre cose: E-R, schema logico e query b. Conviene se la prima parte ti è riuscita, perché cambi una sola associazione. Non dimenticare di discutere che cosa succede agli album.' },
          { n: 'III', testo: 'Un’azienda ha la necessità di consentire ad alcuni lavoratori di lavorare da remoto. L’azienda gestisce dati sensibili, documenti confidenziali e informazioni riservate che sono memorizzati sui server interni. Il candidato indichi quali possibili scenari tecnologici si possono realizzare per consentire il lavoro da remoto in sicurezza e riservatezza.',
            t: 'Lavoro da remoto in sicurezza', c: 'Dice «scenari», al plurale: descrivine almeno due e confrontali. Conviene se sai spiegare che cos’è una VPN e perché da sola non basta.' },
          { n: 'IV', testo: 'Il documento elettronico è l’elemento centrale per la digitalizzazione delle pratiche amministrative. Così come si legge sul sito dell’AgID (Agenzia per l’Italia Digitale), per documento elettronico si intende “qualsiasi contenuto conservato in forma elettronica, in particolare testo o registrazione sonora, visiva o audiovisiva”. Il candidato descriva quali sono le caratteristiche di integrità e di sicurezza che un sistema di gestione documentale deve garantire.',
            t: 'Documento elettronico', c: 'È teoria: sceglilo se conosci hash, firma digitale e marca temporale. Tieni separate le due parole della richiesta: integrità vuol dire documento non alterato, sicurezza comprende anche chi può leggerlo e se si ritrova.' }
        ],
        aiuti: ['Leggi tutti e quattro i quesiti prima di iniziare la prima parte: i primi due riusano il tuo schema.', 'Conta quante cose chiede ogni quesito: codice, spiegazione, confronto, motivazione.', 'Un quesito di teoria e uno pratico bilanciano il rischio.'] },
      { id: 'tempo', tipo: 'tempo', nome: 'Il tempo',
        piano: [
          ['parti dalla fine', 'Quanto tieni per rileggere? Fissalo subito: è la prima cosa che si sacrifica.'],
          ['il punto che ruba tempo', 'Il tema del punto 1 lo scegli tu, e potresti scriverne per ore. Quanti minuti gli dai al massimo?'],
          ['distribuisci il resto', 'In quale parte sei più lento? Arriva a 6 ore, poi premi Verifica.'] ],
        consegna: 'Hai 6 ore. Distribuisci i minuti e verifica se il piano regge.',
        voci: [
          { t: 'Lettura e scelta dei quesiti', v: 25, min: 15, m: 'La premessa è lunga e il caso aziendale arriva solo dopo: con meno di 15 minuti rischi di perdere una regola.' },
          { t: 'Tema tecnologico', v: 45, min: 25, m: 'Il punto 1 chiede di approfondire: in meno di 25 minuti resta un elenco di parole.' },
          { t: 'Analisi e schema E-R', v: 80, min: 45, m: 'Lo schema ha almeno sette entità e regge tutto il resto: lasciagli almeno 45 minuti.' },
          { t: 'Schema logico', v: 30, min: 15, m: 'Lo schema logico è un punto a parte della traccia: non saltarlo.' },
          { t: 'Tre query SQL', v: 45, min: 25, m: 'Le query sono tre: calcola almeno 8 minuti ciascuna.' },
          { t: 'Due quesiti', v: 110, min: 70, m: 'I quesiti da svolgere sono due e chiedono molto testo o una pagina intera: calcola almeno 35 minuti ciascuno.' },
          { t: 'Rilettura', v: 25, min: 15, m: 'Lascia almeno 15 minuti per rileggere: è il momento in cui si trovano le richieste dimenticate.' }
        ],
        aiuti: ['La prima parte non chiede i CREATE TABLE né il sito: non scriverli ti fa guadagnare tempo.', 'Per il punto 1 scegli subito il tema che conosci meglio e prepara una scaletta.', 'I minuti proposti nella soluzione sono un esempio, non una regola.'] },
      { id: 'valuta', tipo: 'valuta', nome: 'Rileggi il lavoro', guidata: true, unita: 'Indicatore',
        guida: 'Pensa a questa prova, non a come vai di solito. Che cosa risponderesti alla commissione?',
        consegna: 'Qui trovi quattro indicatori come quelli con cui si valuta la prova: dove pensi di essere?',
        livelli: ['Da rivedere', 'Quasi', 'Sicuro'],
        voci: [
          { t: 'Conoscenze', dove: 'streaming',
            prova: 'Spiega a voce, in un minuto, perché la musica non si ferma quando il treno entra in galleria.',
            p: 4, d: 'So spiegare il tema tecnologico, le chiavi e i tipi di JOIN che ho usato.', c: 'Riapri «Tema tecnologico» e riscrivi con parole tue le spiegazioni che non ricordavi.' },
          { t: 'Analisi del caso e scelte', dove: 'ascolto',
            prova: 'Spiega perché serve l’entità ASCOLTO, anche se il punto 2 non la nomina.',
            p: 6, d: 'Ogni ipotesi è scritta e motivata, e lo schema la rispetta.', c: 'Torna a «Le tue ipotesi»: per ognuna aggiungi un «perché».' },
          { t: 'Completezza e correttezza', dove: 'er',
            prova: 'Scorri la traccia dal punto 1 al punto 4: sai dire dove hai risposto a ognuno?',
            p: 6, d: 'Ho risposto a tutti i punti da 1 a 4 e le query danno il risultato atteso.', c: 'Rileggi i punti da 1 a 4 nella traccia e spunta quelli davvero completi.' },
          { t: 'Capacità di argomentare', dove: 'tema',
            prova: 'Racconta a voce il tema del punto 1: problema, soluzione, limite. Ti fermi da qualche parte?',
            p: 4, d: 'Chi legge capisce le mie scelte senza chiedermi nulla.', c: 'Fai leggere il punto 1 a un compagno: se ti fa domande, manca un pezzo.' }
        ],
        aiuti: ['I punti in gioco sono 20 in tutto. Dieci riguardano argomentazione e scelte motivate.', 'Rileggi come se fossi la commissione: che cosa chiederesti all’orale?', 'Copia il riepilogo e confrontalo con quello di un compagno.'] }
    ]}
  ],

  schemaSql: `
CREATE TABLE utente (id_utente INTEGER PRIMARY KEY, nome VARCHAR(50) NOT NULL, cognome VARCHAR(50) NOT NULL, nazionalita VARCHAR(40) NOT NULL, email VARCHAR(100) NOT NULL UNIQUE, scadenza_contratto DATE NOT NULL);
CREATE TABLE artista (id_artista INTEGER PRIMARY KEY, nome VARCHAR(80) NOT NULL, biografia TEXT, nazionalita VARCHAR(40) NOT NULL);
CREATE TABLE genere (id_genere INTEGER PRIMARY KEY, nome VARCHAR(40) NOT NULL UNIQUE);
CREATE TABLE album (id_album INTEGER PRIMARY KEY, titolo VARCHAR(100) NOT NULL, copertina VARCHAR(255), data_pubblicazione DATE NOT NULL, id_artista INT NOT NULL REFERENCES artista(id_artista));
CREATE TABLE brano (id_brano INTEGER PRIMARY KEY, titolo VARCHAR(100) NOT NULL, durata INT NOT NULL CHECK (durata > 0), data_pubblicazione DATE NOT NULL, url_audio VARCHAR(255) NOT NULL, id_artista INT NOT NULL REFERENCES artista(id_artista), id_genere INT NOT NULL REFERENCES genere(id_genere), id_album INT REFERENCES album(id_album));
CREATE TABLE playlist (id_playlist INTEGER PRIMARY KEY, titolo VARCHAR(100) NOT NULL, data_creazione DATE NOT NULL, id_utente INT NOT NULL REFERENCES utente(id_utente));
CREATE TABLE contenuto (id_playlist INT NOT NULL REFERENCES playlist(id_playlist), id_brano INT NOT NULL REFERENCES brano(id_brano), PRIMARY KEY (id_playlist, id_brano));
CREATE TABLE ascolto (id_ascolto INTEGER PRIMARY KEY, id_utente INT NOT NULL REFERENCES utente(id_utente), id_brano INT NOT NULL REFERENCES brano(id_brano), data_ora DATETIME NOT NULL, gradito INT NOT NULL DEFAULT 0);
INSERT INTO utente VALUES (1,'Anna','Bianchi','italiana','anna@esempio.it','2025-12-31'),(2,'Luca','Neri','italiana','luca@esempio.it','2025-09-30'),(3,'Sara','Gallo','svizzera','sara@esempio.it','2026-03-31');
INSERT INTO artista VALUES (1,'Nilo','Cantautore','italiana'),(2,'Vera Luce','Cantante','italiana'),(3,'The Harbors','Gruppo rock','britannica'),(4,'Marea','Duo pop','spagnola');
INSERT INTO genere VALUES (1,'pop'),(2,'rock'),(3,'jazz');
INSERT INTO album VALUES (1,'Primo giorno','primo-giorno.jpg','2025-03-01',1),(2,'Onde','onde.jpg','2024-05-10',2);
INSERT INTO brano VALUES (1,'Alba',198,'2025-03-01','audio/1',1,1,1),(2,'Città aperta',224,'2025-03-01','audio/2',1,2,1),(3,'Vento',187,'2024-05-10','audio/3',2,1,2),(4,'Mare calmo',205,'2025-06-18','audio/4',2,1,NULL),(5,'Night Train',312,'2023-10-06','audio/5',3,3,NULL),(6,'Alba',176,'2024-11-08','audio/6',4,1,NULL),(7,'Stelle',193,'2025-01-31','audio/7',4,1,NULL),(8,'Rooftop',241,'2025-04-04','audio/8',3,2,NULL);`,
  datiQuery: `
INSERT INTO playlist VALUES (1,'Viaggio','2025-04-10',1),(2,'Viaggio','2025-05-02',2),(3,'Studio','2025-05-20',1);
INSERT INTO contenuto VALUES (1,1),(1,3),(1,8),(2,4),(2,5),(3,5),(3,1);
INSERT INTO ascolto VALUES
(1,1,1,'2025-06-18 08:10:00',1),(2,1,1,'2025-06-10 21:30:00',0),(3,2,1,'2025-06-02 18:00:00',1),(4,3,1,'2025-05-25 07:45:00',0),
(5,3,1,'2025-05-10 22:15:00',1),(6,2,1,'2025-04-30 13:00:00',1),
(7,2,6,'2025-06-05 09:00:00',0),(8,3,6,'2025-05-20 19:20:00',1),(9,1,6,'2025-05-05 20:00:00',0),(10,3,6,'2025-05-02 11:00:00',0),
(11,1,3,'2025-06-12 08:00:00',1),(12,2,5,'2025-06-14 23:10:00',0),(13,1,8,'2025-05-28 17:00:00',1);`,
  /* Secondo controllo con dati diversi: smaschera le risposte scritte a mano. */
  varianteSql: `
INSERT INTO brano VALUES (9,'Neve',201,'2025-06-01','audio/9',2,1,NULL);
INSERT INTO contenuto VALUES (1,7);
INSERT INTO ascolto VALUES (14,2,1,'2025-06-16 10:00:00',1),(15,1,1,'2025-05-03 10:00:00',0),(16,1,6,'2025-06-17 10:00:00',1);`
};
