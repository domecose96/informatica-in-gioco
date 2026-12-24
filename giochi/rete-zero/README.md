# Rete Zero — La città isolata

Gioco locale di Sistemi e reti: una città 3D da esplorare, una scuola e gli interventi negli edifici di Valle Nord, in dodici capitoli e un finale.

## Percorso

| Capitolo | Scuola (Istituto Galilei) | Interventi | Medaglia |
|---|---|---|---|
| 1 | 8 prove: IPv4, maschere, FLSM, rete/broadcast/host, VLSM, gateway, CLI host e router | Ospedale, Protezione civile (×2), Municipio | Tecnico di base (scuola), Tecnico operativo |
| 2 | Rotte statiche, diagnosi con tracert, RIP | Richiesta di assistenza (3 sedi), Municipio con RIP | Tecnico specialista |
| 3 | VLAN, interface range, trunk 802.1Q, routing tra VLAN, STP | Palazzo dei servizi | Tecnico di distretto |
| 4 | DHCP su server e router, esclusioni, relay | Biblioteca, Centro reti e Mercato | Tecnico dei servizi di rete |
| 5 | DNS e HTTP | Mercato (sito), Centro sportivo (DNS) | Tecnico dei servizi applicativi |
| 6 | Posta (SMTP/POP3) e FTP | Avviso di posta, Piano dei turni FTP | Tecnico di posta e FTP |
| 7 | ACL standard ed estese, interfaccia e direzione, diagnosi | Archivio riservato, Posta bloccata | Tecnico del controllo degli accessi |
| 8 | NAT statico, PAT, port forwarding | Il catalogo da casa (Biblioteca) | Tecnico degli indirizzi pubblici |
| 9 | Accesso protetto, SSH, firewall con stato | La porta dimenticata (Centro reti), Le risposte bloccate (Ospedale) | Tecnico della sicurezza di rete |
| 10 | Access point, canali, reti separate | La rete del torneo (Centro sportivo), Le casse che si scollegano (Mercato) | Tecnico delle reti senza fili |
| 11 | Indirizzi IPv6, annunci del router, rotte IPv6 | I sensori della città (Municipio), L'allarme che non arriva (Protezione civile) | Tecnico IPv6 |
| 12 | Tunnel tra sedi, cifratura, VPN per chi lavora da casa | Dati riservati (Ospedale) | Tecnico delle VPN |
| Finale | Nessuna prova | La notte del temporale: Mercato, Biblioteca, Municipio e Protezione civile, in qualsiasi ordine | Rete Zero completata |

Le prove assegnano 25 XP e gli interventi 100 XP, una sola volta. Il titolo sul tesserino è quello dell'ultima medaglia ottenuta. I progressi restano nel browser (`rete-zero-city-v2`); Ricomincia permette di ripartire da un capitolo già raggiunto.

## Terminali

Tutti i terminali Cisco usano lo stesso lettore di comandi (`cli.js`): ogni parola chiave si può abbreviare finché resta univoca, come su IOS (`en`, `conf t`, `int g0/1`, `no shut`, `sh ip int br`, `sw mo acc`). In ogni capitolo esistono `show running-config` e, dalla configurazione, `do show …`. I prompt seguono IOS, comprese le sottointerfacce `(config-subif)#`. I campi non usano correttore né maiuscole automatiche.

## Banco di calcolo

Strumenti apre il banco IPv4 e il manuale dei comandi CLI. Finché il capitolo 1 non è concluso il banco mostra solo l'indirizzo in binario con i bit di rete e di host: rete, maschera, broadcast e host li calcola lo studente. Il calcolo completo si sblocca con il ripristino del distretto.

## Avvio e navigazione

Apri `index.html` direttamente nel browser: non sono necessari server, account o connessioni Internet. Three.js e la licenza sono inclusi localmente in `vendor/`.

- Clic su una sede o sulla sua etichetta: entra nell’attività.
- Trascinamento: sposta la vista in tutte le direzioni.
- Shift + trascinamento o tasto destro + trascinamento: ruota e inclina la vista.
- Frecce sulla mappa o sulla tastiera: spostamento; bussola: torna a nord.
- Pannello istruzioni trasparente e richiudibile; mappa a tutta finestra senza scorrimento.
- Rotella o pulsanti +/−: avvicina e allontana.
- Pulsante mirino: ripristina l’inquadratura generale.
- Inquadra sulla mappa, dentro un edificio: torna alla città e centra quella sede.

Il quartiere è circondato da un tessuto urbano grigio, senza bordo del plastico. Gli edifici di contorno non aprono missioni. Zoom, inclinazione e spostamento sono limitati per mantenere una vista utile della città. Gli alberi vengono piantati solo dopo aver registrato tutti gli ingombri, controllando anche il raggio delle chiome. Se WebGL non è disponibile, i pulsanti degli edifici restano accessibili in una vista alternativa. I dati e i pacchetti sono simulati; non vengono modificate reti reali. Il calcolatore distingue le normali LAN dai casi /31 punto-punto e /32 host. Il gateway è una configurazione del router, non un valore ricavabile automaticamente dalla maschera.

## Barra e audio

Home torna al laboratorio dei giochi. Come si gioca apre la guida, mentre la nota musicale apre volumi separati per musica ed effetti e il comando muto. La X compare anche con entrambi i volumi a zero. La composizione ambient originale “Segnali lontani” è inclusa localmente; la riproduzione parte solo dopo un gesto dell’utente e si interrompe quando la pagina è nascosta.

## Verifica

`node tests/validate-network.cjs`

`node tests/validate-course.cjs`

`node tests/validate-spatial.cjs`

`node tests/validate-discovery.cjs`

`node tests/validate-cli.cjs`

`node tests/validate-nat.cjs`

`node tests/validate-security.cjs`

Controlli su Wi-Fi, IPv6, VPN e finale:

`node tests/validate-wifi.cjs`

`node tests/validate-ipv6.cjs`

`node tests/validate-vpn.cjs`

## Riferimenti

Three.js 0.160.1, licenza MIT in `vendor/THREE-LICENSE.txt`. Modelli, facciate e terreno sono generati localmente dal codice della città, senza mappe geografiche o servizi di tiles esterni.

- https://threejs.org/docs/pages/Raycaster
- https://www.rfc-editor.org/info/rfc1878/
- https://www.rfc-editor.org/info/rfc3021/

## Scuola e scoperta degli edifici

Il banco scolastico non scorre: ogni lezione presenta concetti sfogliabili, un esempio e una prova. Su schermi stretti le viste Impara e Mettiti alla prova si alternano. Tutti i contenuti restano consultabili e le risposte si conservano cambiando lezione. Nelle domande a scelta, usa Tab per passare alla domanda successiva e le frecce per scegliere una risposta.

All’inizio sulla mappa e nel percorso compare soltanto il Galilei. Il tesserino rivela centrale e ospedale; completando gli interventi si scoprono protezione civile e municipio. Gli altri edifici rimangono visibili come parte della città ma non anticipano attività. I segnalini circolari mostrano il nome al passaggio del puntatore o al focus della tastiera.
