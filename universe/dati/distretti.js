/* Domecose Universe · l'unico file da modificare per cambiare contenuti, posizioni e collegamenti.
   Tutti gli indirizzi partono dalla radice del sito.
   I numeri tra graffe ({lezioni}, {Numero}…) e le missioni Java arrivano da dati/conteggi.js: non scriverli a mano.
   cima (facoltativa): il punto del tetto a cui si aggancia la targa nella città 3D, [x, z, altezza] dal centro del distretto. La guida completa ai campi è in universe/README.md. */
window.UNIVERSE_DATI = {
  radice: '../',

  distretti: [
    {
      id: 'examlab-hq', icona: 'esame', nome: 'ExamLab HQ', disciplina: 'Laboratorio e maturità',
      cella: [0, 0], cima: [-.75, -1.05, 14], struttura: 'examlab', colore: 'blu',
      descrizione: 'Il centro della città. Qui si scrive codice vero in cinque linguaggi, da soli o durante le verifiche del docente, e ci si prepara alla maturità sulle tracce vere.',
      contenuti: [
        { id: 'exam-lab', tipo: 'strumento', titolo: 'Exam Lab', testo: 'Scrivi, compila ed esegui nel browser in C, C++, Python, Java e SQL.',
          link: 'exam-lab/index.html', immagine: 'universe/immagini/exam-lab.webp', azione: 'Apri' },
        { id: 'dentro-la-traccia', tipo: 'strumento', titolo: 'Dentro la traccia', testo: 'Affronta le tracce vere della seconda prova di maturità, dal testo alla soluzione, con un aiuto alla volta.',
          link: 'maturita/index.html', immagine: 'universe/immagini/dentro-la-traccia.webp', azione: 'Apri' }
      ]
    },
    {
      id: 'code-foundry', icona: 'officina', nome: 'Code Foundry', disciplina: 'C e C++',
      cella: [0, 1], cima: [-1.6, -.95, 4.7], struttura: 'foundry', colore: 'arancio',
      descrizione: 'L’officina dove le istruzioni diventano movimento. Si forgiano funzioni, cicli e sensori, un livello alla volta.',
      contenuti: [
        { id: 'robot', tipo: 'gioco', titolo: 'Programma il robot', testo: 'Guida il robot nei labirinti con funzioni C++ scritte da te.',
          link: 'giochi/programma-il-robot/index.html', immagine: 'universe/immagini/robot.webp', progresso: 'robot',
          competenze: ['Funzioni', 'Cicli', 'Sensori ed energia'] }
      ],
      inArrivo: [
        { titolo: 'Corso di linguaggio C', quando: 'In preparazione' },
        { titolo: 'Corso di linguaggio C++', quando: 'In preparazione' }
      ]
    },
    {
      id: 'java-academy', icona: 'accademia', nome: 'Java Academy', disciplina: 'Java e oggetti',
      cella: [1, 0], cima: [-.5, -.3, 10.8], struttura: 'academy', colore: 'arancio',
      descrizione: 'L’accademia delle missioni. Ogni avventura è un progetto Java da costruire capitolo dopo capitolo.',
      contenuti: [
        /* una voce sola: le missioni stanno nel suo catalogo, da cui arrivano anche competenze e prossima apertura */
        { id: 'java-missions', tipo: 'gioco', titolo: 'Java Missions', testo: 'Avventure in cui è il tuo codice Java a far avanzare la storia.',
          link: 'giochi/java-missions/index.html', immagine: 'universe/immagini/java-missions.webp', progresso: 'java-missions', catalogo: true },
        { id: 'atelier', tipo: 'gioco', titolo: 'Atelier Java', testo: '{Numero} quadri da ricostruire disegnando con il codice.',
          link: 'giochi/atelier-java/index.html', immagine: 'universe/immagini/atelier.webp', progresso: 'atelier',
          competenze: ['Grafica con Java', 'Interfacce Swing'] }
      ],
      inArrivo: [{ titolo: 'Corso di Java e OOP', quando: 'In preparazione' }]
    },
    {
      id: 'data-district', icona: 'archivio', nome: 'Data District', disciplina: 'SQL e database',
      cella: [1, -1], cima: [-1.7, -1.9, 8.5], cellaVerticale: [2, 1], struttura: 'data', colore: 'ciano',
      descrizione: 'L’archivio della città. Si progettano tabelle, si interrogano i dati e si risolvono casi seguendo le tracce.',
      contenuti: [
        { id: 'sql', tipo: 'corso', titolo: 'Corso SQL', testo: 'Dalle tabelle alle transazioni: {lezioni} lezioni e {attivita} attività.',
          link: 'lezioni/sql/index.html', immagine: 'home/assets/previews/sql-preview-640.webp', progresso: 'sql', programma: 'lezioni/sql/programma/index.html',
          competenze: ['Progettare tabelle', 'Interrogazioni', 'Transazioni'] },
        { id: 'archivio-ombra', tipo: 'gioco', titolo: 'Archivio Ombra', testo: '{Numero} indagini da risolvere con vere query SQL.',
          link: 'giochi/archivio-ombra/index.html', immagine: 'home/assets/previews/archivio-ombra-preview-640.webp', progresso: 'archivio-ombra',
          competenze: ['Indagare con le query'] },
        { rif: 'dentro-la-traccia' }
      ]
    },
    {
      id: 'cpu-core', icona: 'chip', nome: 'CPU Core', disciplina: 'Assembly 8086',
      cella: [-1, 1], cima: [0, 0, 6.9], cellaVerticale: [1, 2], struttura: 'cpu', colore: 'arancio', giro: 20,
      descrizione: 'Il cuore della macchina. Entra nel processore e guarda registri, memoria e flag cambiare a ogni istruzione.',
      contenuti: [
        { id: 'assembly', tipo: 'corso', titolo: 'Corso Assembly 8086', testo: 'Dentro la CPU: {lezioni} lezioni e {attivita} attività.',
          link: 'lezioni/assembly/index.html', immagine: 'home/assets/previews/assembly-preview-640.webp', progresso: 'assembly', programma: 'lezioni/assembly/programma/index.html',
          competenze: ['Registri e memoria', 'Salti e cicli', 'Input e output'] },
        { id: 'emulatore', tipo: 'strumento', titolo: 'Emulatore 8086', testo: 'Scrivi un programma e seguilo un passo alla volta.',
          link: 'lezioni/assembly/8086/index.html', immagine: 'lezioni/assembly/emulatore/emulator.png', azione: 'Apri' }
      ]
    },
    {
      id: 'network-city', icona: 'rete', nome: 'Network City', disciplina: 'Sistemi e reti',
      cella: [-1, 0], cima: [-.15, -.75, 13.6], struttura: 'network', colore: 'ciano',
      descrizione: 'Il quartiere sempre connesso. Indirizzi, rotte e servizi tengono insieme ogni edificio.',
      contenuti: [
        { id: 'rete-zero', tipo: 'gioco', titolo: 'Rete Zero', testo: 'Una città isolata da ricollegare, tra scuola e interventi sul campo.',
          link: 'giochi/rete-zero/index.html', immagine: 'home/assets/previews/rete-zero-anteprima.jpg', progresso: 'rete-zero',
          competenze: ['Indirizzi IPv4', 'Routing e VLAN', 'Servizi di rete'] }
      ],
      inArrivo: [{ titolo: 'Corso di Sistemi e Reti', quando: 'In preparazione' }]
    },
    {
      id: 'version-control', icona: 'rami', nome: 'Version Control', disciplina: 'Git e GitHub',
      cella: [0, -1], cima: [-3.1, -3.2, 10.2], struttura: 'git', colore: 'arancio',
      descrizione: 'La centrale degli scambi. Ogni ramo parte, prosegue da solo e torna a unirsi senza perdere la storia.',
      contenuti: [
        /* per aprire il corso basta togliere la riga prossimamente */
        { id: 'git', tipo: 'corso',
          prossimamente: true,
          titolo: 'Corso Git e GitHub', testo: 'Dal primo commit alle pull request: {lezioni} lezioni e {attivita} attività.',
          link: 'lezioni/git/index.html', immagine: 'home/assets/previews/git-preview-640.webp', progresso: 'git', programma: 'lezioni/git/programma/index.html',
          competenze: ['Commit e storia', 'Rami e conflitti', 'Pull request'] }
      ]
    },
    {
      id: 'mission-portal', icona: 'gioco', nome: 'Mission Portal', disciplina: 'Giochi didattici',
      cella: [1, 1], struttura: 'portal', colore: 'blu',
      descrizione: 'Il varco verso le avventure. {Contenuti} giochi, {contenuti} modi di usare quello che si impara negli altri distretti.',
      /* "rif" richiama un contenuto già descritto altrove, senza ricopiarlo. */
      contenuti: [
        { rif: 'archivio-ombra' }, { rif: 'robot' }, { rif: 'rete-zero' }, { rif: 'atelier' }, { rif: 'java-missions' }
      ]
    },
    {
      id: 'nuovi-distretti', icona: 'cantiere', nome: 'Nuovi distretti', disciplina: 'In costruzione',
      cella: [-1, -1], cima: [-.95, -.35, 9.5], struttura: 'cantiere', colore: 'ciano', stato: 'futuro',
      descrizione: 'Qui la città cresce. Questi sono i corsi in preparazione e il distretto in cui apriranno.',
      contenuti: [],
      inArrivo: [
        { titolo: 'Linguaggio C', quando: 'In preparazione', distretto: 'code-foundry' },
        { titolo: 'Linguaggio C++', quando: 'In preparazione', distretto: 'code-foundry' },
        { titolo: 'Java e OOP', quando: 'In preparazione', distretto: 'java-academy' },
        { titolo: 'Sistemi e Reti', quando: 'In preparazione', distretto: 'network-city' }
      ]
    }
  ],

  /* Percorsi luminosi: esistono solo dove c'è un legame reale tra i contenuti. */
  collegamenti: [
    { da: 'code-foundry', a: 'cpu-core', motivo: 'Dal C++ all’Assembly: if, while e for tradotti istruzione per istruzione' },
    { da: 'examlab-hq', a: 'code-foundry', motivo: 'C e C++ si eseguono in Exam Lab' },
    { da: 'examlab-hq', a: 'java-academy', motivo: 'Le missioni usano il motore Java di Exam Lab' },
    { da: 'examlab-hq', a: 'data-district', motivo: 'SQL in Exam Lab e nelle tracce di maturità' },
    { da: 'mission-portal', a: 'code-foundry', motivo: 'Programma il robot allena il C++' },
    { da: 'mission-portal', a: 'java-academy', motivo: 'Java Missions e Atelier Java' },
    { da: 'mission-portal', a: 'data-district', motivo: 'Archivio Ombra si risolve in SQL' },
    { da: 'mission-portal', a: 'network-city', motivo: 'Rete Zero mette in pratica le reti' },
    { da: 'version-control', a: 'examlab-hq', motivo: 'Il codice scritto in laboratorio si conserva con Git' },
    { da: 'network-city', a: 'version-control', motivo: 'Push e pull viaggiano sulla rete' }
  ]
};
