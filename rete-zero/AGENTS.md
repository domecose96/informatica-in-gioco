# Rete Zero · Regole delle schermate

Queste regole valgono per le lezioni e gli interventi aggiunti o modificati in Rete Zero. Le variazioni esplicitamente richieste dall’utente hanno la precedenza.

## Riferimenti comuni

- Prima di modificare una schermata, individua l’esempio approvato dello stesso tipo e riusa i suoi componenti e stili. Per le lezioni parti da «CLI router» al Galilei. Per le missioni parti dall’impaginazione degli interventi del Capitolo 01. Per gli schemi di missione con due PC collegati a un dispositivo centrale usa il Municipio e il Mercato di Borgo Est.
- Quando una correzione definisce una convenzione riutilizzabile, aggiorna qui la regola e il relativo riferimento insieme alla modifica. Le istruzioni specifiche di un esercizio restano nei dati o nel codice della relativa attività.

## Lezioni del Galilei

- Usa `schoolLayout` in `game.js` come struttura comune. Usa l’impaginazione di «CLI router» del Capitolo 01 come riferimento. Mantieni le tre aree con navigazione a sinistra, teoria al centro e prova a destra. Su schermi stretti riusa la navigazione «Impara» e «Mettiti alla prova».
- Indica capitolo e lezione nei punti già previsti. Mantieni l’accento azzurro del Capitolo 02 e gli stili condivisi.
- Nella teoria, spiega prima cosa succede. Metti poi la sintassi dei comandi nuovi in evidenza e la spiegazione di ciascuno sotto. Per i comandi già studiati basta indicare la modalità richiesta e il relativo prompt.
- Usa il riquadro `.worked-example` per gli esempi. Mantieni il messaggio di Elena in fondo alla colonna, anche quando l’esempio è assente.
- In alto a destra mostra l’istruzione corrente come frase, senza numerarla. Usa `.practice-footer` per tenere sotto il terminale il contatore «Passaggio X di Y» e in basso i pulsanti. Lascia che il terminale occupi lo spazio disponibile e tieni il prompt visibile.
- Riusa `.training-terminal`, `.terminal-screen` e `.terminal-prompt` per bordo, sfondo, angoli, colori e spaziature. Nelle prove della scuola esegui i comandi con Invio. Conserva il cursore e il focus da tastiera.
- Nei laboratori con più dispositivi, selezionali dalle icone nello schema. Evidenzia il dispositivo attivo con il contorno luminoso, porta il focus al suo prompt e aggiorna il nome nello schema quando cambia l’hostname.
- La scheda tecnica del laboratorio si apre sotto il suo pulsante, con lo stesso riquadro ambra degli indizi. L’apertura lascia in posizione schema, terminale e pulsanti.
- Nei laboratori con un server, colloca **Servizi** a destra di **Scheda tecnica**. Il pulsante ha lo stesso stile verde di **Esegui** nelle missioni e compare quando è selezionato il server. Dal menu, la voce **DHCP** apre direttamente la sua finestra di configurazione. Dal Capitolo 05 aggiungi i nuovi servizi allo stesso menu, mantenendo **DHCP** accessibile. Riusa il menu e la finestra DHCP del Capitolo 04, con lo stato **ON/OFF** su ogni voce.
- Nei pannelli dei servizi con elenchi crescenti, mantieni le dimensioni della finestra DHCP e limita lo scorrimento all’elenco. Tieni visibili l’intestazione delle colonne e i pulsanti. Il DNS del Capitolo 05 usa viste separate nella stessa finestra per l’elenco dei record, la configurazione e la cache.

## Interventi sul campo

- Riusa `missionHeader` e la struttura `.intervention-layout` con `.ticket-panel` e `.configuration`, come negli interventi del Capitolo 01. Mantieni intestazione compatta, stato e telefono di Elena, scheda tecnica a sinistra e area di lavoro a destra.
- Adatta il contenuto all’intervento dentro la struttura comune. Usa gli stili e la disposizione responsive già condivisi.
- Scrivi le spunte come obiettivi da raggiungere. Indica su quale dispositivo operare e quale risultato verificare. Metti la sintassi dei comandi nella formazione, negli indizi e in **Strumenti**. Sotto il terminale usa il riquadro di stato per indicare l’avanzamento o la prossima azione.
- Nelle missioni con CLI, usa il terminale condiviso con comando eseguibile tramite **Invio** e pulsante **Esegui**. Mantieni prompt e cronologia associati al dispositivo. Riproduci l’output del dispositivo simulato, compreso il ritorno al solo prompt quando un comando riuscito è silenzioso.
- Usa la topologia del Municipio per le reti a due rami, come al Mercato. Disponi i due PC in verticale, con switch e router nelle colonne successive. Mantieni le icone centrate e le etichette delle porte sul lato dei collegamenti. Su schermi stretti applica la disposizione responsive condivisa. Selezionando uno switch con CLI, evidenzialo, mostra le sue porte e apri il suo terminale con prompt e cronologia propri. Selezionando un altro dispositivo, richiudi le porte dello switch.
- Traccia un cavo distinto per ogni dispositivo collegato allo switch o a una porta LAN del router.
- Nelle topologie delle missioni, rendi selezionabili i dispositivi con un terminale o informazioni da consultare. Apri le informazioni in sola lettura per gli apparati consultabili. Mostra le etichette delle porte di router e switch quando il giocatore seleziona il dispositivo. Per il passaggio del mouse sul dispositivo già selezionato, riusa l’effetto comune dello switch. Posiziona le etichette in corrispondenza dei cavi, con Gi0/1 centrata in alto quando il collegamento a Internet è sopra il router.
- Quando i dispositivi mostrano un numero diverso di campi, riserva lo spazio per il dispositivo con più campi. Mantieni in posizione il terminale, il riquadro di stato e i pulsanti quando cambia la selezione.
- Nei pannelli di missione, colloca **Servizi** a destra di **Indirizzo IP** quando è selezionato il server, nella posizione del badge **ON** del router. Usa il pulsante verde condiviso con la scuola. Il Centro reti di Borgo Est è il riferimento per questa disposizione.

## Schede tecniche

- Usa le sezioni e le coppie etichetta–valore già previste da `.technical-sheet-section`. Raggruppa i dati per dispositivo, rete, collegamento o servizio secondo l’attività, come nel Capitolo 04. Mantieni ogni indirizzo IP e ogni maschera su una riga, anche quando le etichette vanno a capo.
- Ancora il pannello al lato del pulsante da cui si apre. Riusa `fitTechnicalSheet` per adattare l’altezza al contenuto e allo spazio disponibile. Lo scorrimento interno serve quando lo spazio visibile è insufficiente. La scheda, gli indizi e il menu **Servizi** si alternano dove condividono l’area.

## Mappa, conferme e medaglie

- Usa il telefono condiviso di Elena in tutti i capitoli. Nell’intestazione di ogni messaggio mostra il titolo e l’orario, senza l’etichetta «Nuovo».
- Nei messaggi di Elena usa il titolo narrativo dell’incarico. I numeri dei puntatori identificano gli edifici e seguono la mappa. Nel Capitolo 04, **07** è il Centro reti e **08** è il Mercato, due tappe della stessa missione.
- Nel Capitolo 05 apri la mappa DNS condivisa dalla nuvoletta **Internet** nello schema. Il Root server è accessibile dalla mappa nelle attività sulle deleghe. La mappa mostra i server DNS. Nelle missioni di pubblicazione apri il pannello HTTP da **Servizi** sul server web nello schema.
- Quando la missione prevede una conferma, le spunte abilitano il pulsante. La conferma salva l’esito, aggiorna il percorso e sblocca la tappa successiva. Il nuovo incarico compare sulla mappa seguendo la logica degli altri capitoli. L’inquadratura resta quella corrente fino alla scelta del giocatore.
- Mostra «Nuovi capitoli in arrivo» sotto il pulsante del tesserino al completamento dell’ultimo capitolo disponibile.
- Assegna la medaglia del capitolo al termine dell’ultimo intervento previsto. Nel Capitolo 04 la medaglia **Tecnico dei servizi di rete** si sblocca con il collaudo del Mercato, appare alla chiusura del messaggio finale di Elena e resta consultabile sul tesserino.

## Verifica

- Parti dai componenti e dagli stili esistenti quando aggiungi una schermata. Verifica soprattutto il contenuto o l’interazione appena introdotti e che le azioni principali restino raggiungibili.
- Per una modifica grafica, confronta il risultato con la schermata di riferimento in una vista desktop e in una stretta. Controlla anche gli stati aperto, chiuso e selezionato dei componenti toccati.
- Per una tappa o una ricompensa, verifica il flusso a partire dalla conferma e controlla anche il salvataggio quando rilevante. Riusa i collaudi elencati nel `README.md` per le parti interessate.
