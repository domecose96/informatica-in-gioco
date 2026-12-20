# Villa Hollow — Finale immersivo

## Installazione
Copia la cartella `giochi/java-missions/missione-01` contenuta nella patch sopra quella già presente nella radice di GIOCHI INFORMATICA, unendo le cartelle e sostituendo soltanto i file omonimi. Non cancellare `assets/hollow` né `runtime`. Non toccare missione-02 o ExamLab.

## Utilizzo
Dopo aver verificato il capitolo 7, apri la simulazione. “Gioca con Java” esegue il codice salvato e abilita i comandi quando il runtime richiede input; clicca sulle stanze e sugli oggetti per inviare le corrispondenti scelte al Main. I comandi numerici e il terminale rimangono disponibili. “Esegui sequenza” passa una sequenza fissa al programma dello studente e riproduce gli eventi emessi; Pausa/Passo controllano solo la riproduzione.

Nessun calcolo di vittoria, sconfitta, raccolta o consegna viene effettuato da JavaScript: contatori e inventario seguono STATO, la scena segue STANZA/OROLOGIO, l'esito segue ESITO. Le tracce, gli starter, HollowIO.java, il motore e le chiavi localStorage non sono modificati.

## Asset
I nuovi elementi grafici risiedono in `assets/hollow/finale/`. La biblioteca è un fondale indipendente ad alta risoluzione; cucina, armeria, sala musica e soffitta sono ritagli dalla villa illustrata, perciò non hanno ancora la stessa risoluzione nativa. Personaggi e oggetti sono estratti dalle illustrazioni esistenti. In futuro è possibile sostituire i singoli WebP senza modificare il motore. I fondali dell'ingresso e del laboratorio sono cover_6.webp e cover_7.webp già presenti.

## Verifica
JDK 21: soluzione docente eseguita con esiti VITTORIA, SCONFITTA e ABBANDONO. Interfaccia Chromium in memoria: riproduzione degli eventi JDK, controllo di inventario, gemme, laboratorio ed esito; test simulato del protocollo input live. Layout desktop 1440×900, 1366×768, 1280×720 senza scroll; mobile 390×844 senza overflow orizzontale. Il runtime TeaVM di ExamLab non era nell'archivio: il collegamento effettivo va verificato nel repository completo.
