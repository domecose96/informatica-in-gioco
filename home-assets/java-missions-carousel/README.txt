JAVA MISSIONS — Il libro delle avventure
Apri index.html per vedere l'anteprima. Le card sono immobili finché il puntatore non entra nella scena. Su touch e con movimento ridotto resta la composizione statica. All'uscita del mouse si conclude la transizione corrente e il carosello si ferma.

INTEGRAZIONE
Copia carousel.css, carousel.js e assets/ in una cartella dedicata (es. assets/java-missions-carousel/) mantenendo la struttura. Nella pagina Giochi aggiungi il link CSS e lo script con defer, e sostituisci la sola immagine della card Java Missions con:
<div class="jm-carousel" data-jm-carousel role="img" aria-label="Libro delle avventure Java Missions"></div>
Non serve un iframe: il componente non intercetta i clic della card esterna.

NUOVE MISSIONI
Copia la nuova cover nella sottocartella assets/ e aggiungi una riga all'array missions in carousel.js. La card provvisoria dell'osservatorio viene rimossa automaticamente non appena sono disponibili tre missioni vere. Il carosello mostra sempre tre immagini, anche se la lista contiene più missioni.
Il libro e le cover di Natale e Halloween sono gli stessi della versione precedente. L'osservatorio è un ritaglio prospettico della proposta illustrata, non la cover di una missione confermata.
