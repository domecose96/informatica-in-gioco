/* Finale: più guasti insieme, con le regole dei capitoli precedenti e nessuna prova a scuola. */
(function(root){
  'use strict';
  const title='La notte del temporale';
  // Elena dice soltanto che cosa non funziona. L’ordine degli interventi lo sceglie il giocatore.
  const intro=[title,'È tornato il temporale. Le casse del Mercato sono ferme. In Biblioteca non si naviga e da casa il catalogo non si apre. Il Municipio non riceve più i dati dei sensori. La Protezione civile ha perso i dati dell’Ospedale. Non so altro: scegli tu da dove cominciare.','Giorno 14 · 20:43'];
  const completion=['La città si riaccende','Pagamenti, catalogo, sensori e dati dell’Ospedale sono tornati. Tutto è cominciato con un temporale e una città isolata. Stanotte il temporale è tornato, ma Valle Nord ha chi sa dove cercare. Grazie, da parte di tutta la città.','Giorno 14 · 23:37'];
  const wifi=root.RZWifi,nat=root.RZNat,ipv6=root.RZIpv6,vpn=root.RZVpn;
  const engines={wifi,nat,ipv6,vpn};
  const missions=Object.entries(engines).map(([engine,rules])=>({...rules.storm,engine,notice:intro}));
  const createLab=mission=>engines[mission.engine].createLab(mission);
  root.RZFinale={title,intro,completion,lessons:[],missions,engines,createLab};
})(globalThis);
