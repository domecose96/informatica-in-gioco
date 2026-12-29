/* Elenco delle prove, una riga per prova: solo le sessioni ordinarie. L’ordine nella finestra è automatico, per anno.
   Con `id` il percorso è pronto e si carica da tracce/<id>.js; senza `id` la prova risulta in preparazione.
   `attivita` è il numero di attività del percorso (lo controlla tools/valida.cjs). `soluzione: true` se c’è tracce/<id>-soluzione.pdf. `pdf` è il testo ufficiale, di norma sul sito del Ministero.
   `indirizzo: 'SIA'` per Sistemi informativi aziendali (solo gli anni con Informatica); senza, è l’indirizzo Informatica.
   Senza `tema` la riga mostra solo l’anno: aggiungerlo quando si legge il testo. */
{
  const M = 'https://www.istruzione.it/esame_di_stato/', INF = ['Informatica'], RETI = ['Sistemi e reti'], DUE = ['Informatica', 'Sistemi e reti'];
  const tecnici = (anni, file) => `${M}${anni}/Istituti%20tecnici/Ordinaria/${file}.pdf`;
  window.INDICE_TRACCE = [
    { anno: 2026, materie: RETI, tema: 'I cantieri collegati di una società di ingegneria', pdf: tecnici('202526', 'A038_ORD26'), id: 'sistemi-2026', attivita: 15, soluzione: true },
    { anno: 2025, materie: INF, tema: 'Etichettare le notizie contro le fake news', pdf: tecnici('202425', 'A038_ORD25'), id: 'informatica-2025', attivita: 17, soluzione: true },
    { anno: 2025, indirizzo: 'SIA', materie: INF, tema: 'Lo streaming musicale di MusicOmega', pdf: tecnici('202425', 'A043_ORD25'), id: 'sia-2025', attivita: 14, soluzione: true },
    { anno: 2024, materie: RETI, tema: 'La rete regionale in fibra per la sanità', pdf: tecnici('202324', 'A038_ORD24'), id: 'sistemi-2024', attivita: 15, soluzione: true },
    { anno: 2023, materie: INF, tema: 'Una piattaforma di giochi educativi', pdf: tecnici('202223', 'A038_ORD23'), id: 'informatica-2023', attivita: 16, soluzione: true },
    { anno: 2019, materie: DUE, tema: 'I punti di interesse di una città d’arte', pdf: tecnici('201819', 'AB42_ORD19'), id: 'informatica-2019', attivita: 16, soluzione: true },
    { anno: 2019, indirizzo: 'SIA', materie: ['Economia aziendale', 'Informatica'], tema: 'Alfa spa, un’impresa di serramenti', pdf: tecnici('201819', 'AB47_ORD19'), id: 'sia-2019', attivita: 15, soluzione: true },
    { anno: 2018, materie: RETI, tema: 'La spedizione dei pacchi di FastDelivery', pdf: tecnici('201718', 'ITIA_ORD18'), id: 'sistemi-2018', attivita: 15, soluzione: true },
    { anno: 2018, indirizzo: 'SIA', materie: INF, tema: 'Il crowdfunding di DonateFor', pdf: tecnici('201718', 'I044_ORD18'), id: 'sia-2018', attivita: 13, soluzione: true },
    { anno: 2017, materie: INF, tema: 'Una piattaforma di car pooling', pdf: tecnici('201617', 'I044_ORD17'), id: 'informatica-2017', attivita: 14, soluzione: true },
    { anno: 2016, materie: RETI, tema: 'La rete di un istituto superiore', pdf: tecnici('201516', 'M047_ORD16'), id: 'sistemi-2016', attivita: 16, soluzione: true },
    { anno: 2016, indirizzo: 'SIA', materie: INF, tema: 'Gli autobus di City2City', pdf: tecnici('201516', 'M967_ORD16'), id: 'sia-2016', attivita: 13, soluzione: true },
    { anno: 2015, materie: INF, tema: 'Una community sugli eventi dal vivo', pdf: tecnici('201415', 'M963_ORD'), id: 'informatica-2015', attivita: 17, soluzione: true }
  ];
}
