/* Richieste della città: missioni che uniscono più argomenti, una alla settimana da quando il giocatore finisce il gioco.
   Qui entrano soltanto le missioni pronte: il codice del sito è pubblico. */
(function(root){
  'use strict';
  const PC=(id,name,extra)=>({id,kind:'pc',name,...extra});
  const SERVER=(id,name,ip,gateway,extra)=>({id,kind:'server',name,ip,gateway,services:['http'],...extra});
  const SWITCH=(id,name,seed)=>({id,kind:'switch',name,seed});
  const ROUTER=(id,name,seed)=>({id,kind:'router',name,seed});
  // Rete comune senza configurazione: il tratto verso Internet o la rete dei server.
  const CLOUD=id=>({id,kind:'cloud',hidden:true});
  const A=(name,value)=>({name,type:'A',value});
  const mask='255.255.255.0',provider='203.0.113.1';
  const ISP=(...records)=>({id:'provider',kind:'server',name:'Provider',ip:provider,gateway:provider,services:[],hidden:true,records});
  const site=(id,name,last,host,extra)=>SERVER(id,name,'203.0.113.'+last,provider,{host,internet:true,...extra});

  /* Configurazione di partenza, con i comandi del giocatore */
  const vlans=list=>Object.entries(list).flatMap(([id,name])=>['vlan '+id,'name '+name]);
  const access=(ports,vlan)=>[`interface ${ports}`,'switchport mode access','switchport access vlan '+vlan];
  const trunk=(port,allowed)=>['interface '+port,'switchport mode trunk',...(allowed?['switchport trunk allowed vlan '+allowed]:[])];
  const sub=(vlan,ip,extra=['ip nat inside'],netmask=mask,parent='gi0/0')=>[`interface ${parent}.${vlan}`,'encapsulation dot1q '+vlan,`ip address ${ip} ${netmask}`,...extra];
  const face=(port,ip,extra=[],netmask=mask)=>['interface '+port,`ip address ${ip} ${netmask}`,...extra];
  const wan=ip=>[...face('gi0/2',ip,['ip nat outside']),'exit','ip route 0.0.0.0 0.0.0.0 '+provider];
  const pool=(name,net,gateway,dns,netmask=mask)=>['ip dhcp pool '+name,`network ${net} ${netmask}`,'default-router '+gateway,...(dns?['dns-server '+dns]:[]),'exit'];
  const keep=(net,last=20)=>`ip dhcp excluded-address ${net}.1 ${net}.${last}`;
  const pat=(...nets)=>[...nets.map(net=>`access-list 1 permit ${net}.0 0.0.0.255`),'ip nat inside source list 1 interface gi0/2 overload'];
  const tunnel=({key,keys=[[key,'']],peer,ip,group=14,extra=[]})=>['crypto isakmp policy 10','encryption aes 256','hash sha256','authentication pre-share','group '+group,'exit',
    ...keys.map(([value,address])=>`crypto isakmp key ${value} address ${address||peer}`),'crypto ipsec transform-set VALLE esp-aes 256 esp-sha256-hmac','exit','crypto ipsec profile VPN','set transform-set VALLE','exit',
    'interface tunnel 0',`ip address ${ip} 255.255.255.252`,'tunnel source gi0/2','tunnel destination '+peer,'tunnel protection ipsec profile VPN',...extra,'exit'];

  /* Scheda tecnica: come deve essere la rete, non che cosa è cambiato */
  const lan=(vlan,name,net,gateway,use,more=[])=>[`VLAN ${vlan} · ${name}`,[['Rete',net.includes('/')?net:net+'.0/24'],['Gateway',gateway],['Accesso',use],...more]];
  const wires=(name,...rows)=>['Switch '+name,rows];
  const online=(name,ip,host,...rows)=>[name+' · Internet',[['IP pubblico',ip],...(host?[['Nome',host]]:[]),...rows]];
  const networks=(homes,text)=>({label:text??'Ogni dispositivo lavora nella rete prevista per lui.',instruction:'Ogni dispositivo deve lavorare nella rete indicata dalla scheda tecnica.',
    state:net=>Object.entries(homes).every(([id,vlan])=>net.vlanOf(id)===vlan)});
  const hints=(...lines)=>lines.map(line=>`<p>${line}</p>`).join('');

  const missions=[
    /* 1 */
    {site:'market',level:'Facile',title:'Le casse nuove',
      nodes:[PC('cassa1','Cassa 1'),PC('cassa4','Cassa 4'),PC('cassa5','Cassa 5'),PC('cassa6','Cassa 6'),
        PC('cassa2','Cassa 2',{hidden:true}),PC('cassa3','Cassa 3',{hidden:true}),PC('magazzino','PC Magazzino',{hidden:true}),
        SWITCH('sw','SW-MER',[...vlans({10:'CASSE',30:'CASSE_NUOVE',40:'MAGAZZINO'}),...access('range fa0/1 - 4',10),...access('range fa0/5 - 6',30),...access('fa0/7',40),...trunk('gi0/1','10,30,40')]),
        ROUTER('r','R-MER',[keep('192.168.180'),keep('192.168.200',50),keep('192.168.210',10),
          ...pool('CASSE','192.168.180.0','192.168.180.254',provider),...pool('CASSE_NUOVE','192.168.200.0','192.168.200.1',provider),...pool('MAGAZZINO','192.168.210.0','192.168.210.126'),
          ...sub(10,'192.168.180.254'),...sub(30,'192.168.200.1'),...sub(40,'192.168.210.126'),...wan('203.0.113.30'),...pat('192.168.180')]),
        CLOUD('internet'),ISP(A('pagamenti.banca.test','203.0.113.90')),site('server','Server Banca',90,'pagamenti.banca.test')],
      links:[['cassa1','sw:fa0/1'],['cassa2','sw:fa0/2'],['cassa3','sw:fa0/3'],['cassa4','sw:fa0/4'],['cassa5','sw:fa0/5'],['cassa6','sw:fa0/6'],['magazzino','sw:fa0/7'],
        ['sw:gi0/1','r:gi0/0'],['r:gi0/2','internet'],['provider','internet'],['server','internet']],
      columns:[['cassa1','cassa4','cassa5','cassa6'],['sw'],['r'],['server']],
      sheet:[lan(10,'Casse vecchie','192.168.180','192.168.180.254','Internet',[['Dispositivi','Cassa 1, Cassa 2, Cassa 3']]),lan(30,'Casse nuove','192.168.200','192.168.200.1','Internet',[['Dispositivi','Cassa 4, Cassa 5, Cassa 6']]),
        lan(40,'Magazzino','192.168.210','192.168.210.126','Solo rete interna',[['Dispositivi','PC Magazzino']]),
        wires('SW-MER',['Fa0/1 - 6','Dalla Cassa 1 alla Cassa 6'],['Fa0/7','PC Magazzino'],['Gi0/1','Router R-MER']),
        ['Router R-MER',[['Gi0/0','Switch SW-MER'],['Gi0/2 · IP pubblico','203.0.113.30/24'],['Indirizzi dei dispositivi','Assegnati dal router']]],
        online('Server Banca','203.0.113.90','pagamenti.banca.test',['HTTP','TCP 80'])],
      checks:[
        {tries:[['cassa4','http','pagamenti.banca.test'],['cassa5','http','pagamenti.banca.test'],['cassa6','http','pagamenti.banca.test']],label:'Le tre casse nuove aprono il servizio dei pagamenti.',instruction:'Dalle casse nuove, apri il servizio dei pagamenti con il suo nome. Puoi usare il Browser in Servizi.'},
        networks({cassa1:10,cassa2:10,cassa3:10,cassa4:30,cassa5:30,cassa6:30,magazzino:40},'Ogni cassa lavora nella rete prevista per lei.'),
        {state:net=>['cassa1','cassa2','cassa3','cassa4','cassa5','cassa6'].every(id=>net.can(id,'http','server'))&&!net.can('magazzino','icmp','server'),label:'Escono su Internet soltanto le reti previste.',instruction:'Su Internet devono uscire le reti delle casse. Le altre restano chiuse.'},
        {tries:[['cassa1','http','pagamenti.banca.test']],label:'Le casse vecchie pagano ancora.',instruction:'Dalla Cassa 1, apri il servizio dei pagamenti.'}],
      page:['Pagamenti','Servizio attivo per le casse.'],doneLabel:'CASSE IN FUNZIONE',
      story:'Al Mercato hanno montato tre casse nuove. Una paga, le altre due no. Le casse vecchie funzionano. Il tecnico che le ha collegate è già andato via.',
      hint:hints('Confronta la cassa nuova che paga con le due che non pagano. Che cosa hanno di diverso, prima ancora di provare un pagamento?','Segui poi il percorso di una cassa ferma: fin dove arrivano i suoi messaggi? Il guasto comincia dopo l’ultimo punto che risponde.'),
      info:'Mercato di Borgo Est',instruction:'Raggiungi il Mercato di Borgo Est e fai pagare tutte le casse nuove.',
      notice:['Le casse nuove','Al Mercato hanno montato tre casse nuove. Una paga, le altre due no. Le vecchie funzionano. Il tecnico che le ha collegate è già andato via. Puoi passare tu?','Giorno 15 · 08:26'],
      completion:['Le casse nuove','Mi chiamano dal Mercato: pagano tutte, vecchie e nuove. Hai trovato anche quello che sembrava a posto. Grazie.','Giorno 15 · 10:52']},

    /* 2 */
    {site:'sports-centre',level:'Facile',title:'Il server cambiato',
      nodes:[PC('segreteria','PC Segreteria'),PC('ospite','PC Ospiti'),
        SWITCH('sw','SW-SPO',[...vlans({20:'SEGRETERIA',50:'OSPITI'}),...access('fa0/1',20),...access('fa0/2',50),...trunk('gi0/1','20,50')]),
        ROUTER('r','R-SPO',[keep('192.168.61'),keep('192.168.62',30),...pool('SEGRETERIA','192.168.61.0','192.168.61.254','192.168.63.10'),...pool('OSPITI','192.168.62.0','192.168.62.1','192.168.63.10'),
          ...sub(20,'192.168.61.254',[]),...sub(50,'192.168.62.1',[]),
          ...['permit udp any host 192.168.63.10 eq 53','permit tcp any host 192.168.63.20 eq 80','permit tcp 192.168.61.0 0.0.0.255 host 192.168.63.20 eq 21'].map(rule=>'access-list 110 '+rule),
          ...face('gi0/1','192.168.63.126',['ip access-group 110 out'])]),
        CLOUD('server-lan'),SERVER('server','Server Iscrizioni','192.168.63.40','192.168.63.126',{host:'iscrizioni.sport.test',services:['http','ftp']}),
        SERVER('dns','Server DNS','192.168.63.10','192.168.63.126',{services:[],editDns:true,records:[A('iscrizioni.sport.test','192.168.63.20'),A('dns.sport.test','192.168.63.10')]})],
      links:[['segreteria','sw:fa0/1'],['ospite','sw:fa0/2'],['sw:gi0/1','r:gi0/0'],['r:gi0/1','server-lan'],['server','server-lan'],['dns','server-lan']],
      columns:[['segreteria','ospite'],['sw'],['r'],['server','dns']],
      sheet:[['Server Iscrizioni · nuovo',[['Indirizzo IP','192.168.63.40'],['Nome','iscrizioni.sport.test'],['Sito','HTTP, per tutti'],['Archivio','FTP, solo Segreteria']]],
        ['Server DNS',[['Indirizzo IP','192.168.63.10'],['Record','Si modificano da Servizi']]],
        lan(20,'Segreteria','192.168.61','192.168.61.254','Sito e archivio'),lan(50,'Ospiti','192.168.62','192.168.62.1','Solo sito'),
        ['Router R-SPO',[['Gi0/0','Switch SW-SPO'],['Gi0/1 · rete dei server','192.168.63.126/24'],['Filtro','ACL 110 verso i server']]]],
      checks:[
        {tries:[['ospite','http','iscrizioni.sport.test']],label:'Gli ospiti aprono il sito delle iscrizioni.',instruction:'Dal PC Ospiti, apri con il suo nome il sito delle iscrizioni. Puoi usare il Browser in Servizi.'},
        {tries:[['segreteria','http','iscrizioni.sport.test'],['segreteria','ftp','iscrizioni.sport.test']],label:'La Segreteria apre il sito e l’archivio.',instruction:'Dal PC Segreteria, apri il sito e collegati all’archivio FTP con il nome del server.'},
        {tries:[['ospite','ftp','server',false]],label:'L’archivio resta chiuso agli ospiti.',instruction:'Dal PC Ospiti, prova l’archivio FTP all’indirizzo del server e verifica che la richiesta scada.'}],
      page:['Iscrizioni','Scegli lo sport e prenota la prova.'],doneLabel:'ISCRIZIONI APERTE',
      story:'Al Centro sportivo hanno sostituito il server delle iscrizioni. Il server nuovo è acceso, ma da stamattina il sito non si apre a nessuno.',
      hint:hints('Il server risponde, ma chi lo cerca dove va a finire? Confronta quello che ottiene un PC con la scheda tecnica.','Quando la strada è giusta, controlla chi decide che cosa può arrivare ai server.'),
      info:'Centro sportivo di Borgo Est',instruction:'Raggiungi il Centro sportivo e riapri il sito delle iscrizioni.',
      notice:['Il server cambiato','Al Centro sportivo hanno cambiato il server delle iscrizioni. Dicono che è acceso e collegato bene, ma il sito non si apre a nessuno. C’è già la fila. Ci pensi tu?','Giorno 16 · 09:14'],
      completion:['Il server cambiato','Le iscrizioni sono ripartite e la fila si è sciolta. La prossima volta che cambiano un server, almeno sappiamo che cosa controllare.','Giorno 16 · 11:37']},

    /* 3 */
    {site:'townhall',level:'Facile',title:'La stampante',
      nodes:[PC('protocollo','PC Protocollo'),PC('anagrafe','PC Anagrafe'),PC('stampante','Stampante',{icon:'stampante.svg',plain:true,ip:'192.168.71.21',gateway:'192.168.71.254'}),
        SWITCH('sw','SW-MUN',['interface gi0/1','switchport mode trunk']),
        ROUTER('r','R-MUN',[keep('192.168.71'),...pool('UFFICI','192.168.71.0','192.168.71.254','192.168.72.5'),...face('gi0/0','192.168.71.254'),...face('gi0/1','192.168.72.1')]),
        SERVER('server','Server Municipio','192.168.72.5','192.168.72.1',{host:'atti.municipio.test',records:[A('atti.municipio.test','192.168.72.5')]})],
      links:[['protocollo','sw:fa0/1'],['anagrafe','sw:fa0/2'],['stampante','sw:fa0/3'],['sw:gi0/1','r:gi0/0'],['r:gi0/1','server']],
      columns:[['protocollo','anagrafe','stampante'],['sw'],['r'],['server']],
      sheet:[['Rete degli uffici',[['Rete','192.168.71.0/24'],['Gateway','192.168.71.254'],['PC','Indirizzo automatico dal router']]],
        ['Stampante',[['Indirizzo IP','192.168.71.21, fisso'],['Nota','Tutti i PC la cercano a questo indirizzo: non va cambiato']]],
        wires('SW-MUN',['Fa0/1','PC Protocollo'],['Fa0/2','PC Anagrafe'],['Fa0/3','Stampante'],['Gi0/1','Router R-MUN']),
        ['Server Municipio',[['Indirizzo IP','192.168.72.5'],['Nome','atti.municipio.test'],['Servizi','HTTP e DNS']]]],
      checks:[
        {state:net=>net.isExcluded('r','192.168.71.21'),label:'Il guasto non può ripresentarsi domani.',instruction:'Trova perché il collegamento va e viene, e fai in modo che non succeda più a nessun PC.'},
        {tries:[['protocollo','http','atti.municipio.test'],['protocollo','icmp','stampante']],label:'Il PC Protocollo lavora e raggiunge la stampante.',instruction:'Dal PC Protocollo, apri il sito degli atti e verifica che la stampante risponda al ping.'},
        {tries:[['anagrafe','http','atti.municipio.test'],['anagrafe','icmp','stampante']],label:'Anche l’Anagrafe lavora e stampa.',instruction:'Dal PC Anagrafe, apri il sito degli atti e verifica che la stampante risponda al ping.'}],
      page:['Atti del Municipio','Documenti pubblicati oggi.'],doneLabel:'UFFICIO STABILE',
      story:'Al Municipio il PC del Protocollo perde la rete a tratti. Succede da quando c’è la stampante nuova. Gli altri PC funzionano.',
      hint:hints('«A tratti» è un indizio: qualche messaggio arriva e qualche altro si perde. Conta quanti ne tornano.','Prima della stampante andava tutto bene. Confronta la stampante e il PC che si ferma, dato per dato.'),
      info:'Municipio',instruction:'Raggiungi il Municipio e rendi stabile il PC del Protocollo.',
      notice:['La stampante','Al Municipio il PC del Protocollo perde la rete a tratti. Ti direi il computer, ma l’hanno già cambiato e fa lo stesso. L’unica novità della settimana è la stampante. Dai un’occhiata?','Giorno 17 · 10:43'],
      completion:['La stampante','Il Protocollo lavora da un’ora senza interruzioni e la stampante stampa. Nessuno pensava che c’entrasse lei.','Giorno 17 · 12:18']},

    /* 4 */
    {site:'services',level:'Facile',title:'Il terzo piano',
      nodes:[PC('piano1','PC Piano 1'),PC('piano2','PC Piano 2'),PC('piano3','PC Piano 3'),
        SWITCH('piani','SW-PIANI',[...vlans({10:'PIANO_1',20:'PIANO_2',30:'PIANO_3'}),...access('fa0/1',10),...access('fa0/2',20),...access('fa0/3',30),...trunk('gi0/1','10,20')]),
        SWITCH('ced','SW-CED',[...vlans({10:'PIANO_1',20:'PIANO_2',30:'PIANO_3'}),...trunk('gi0/1','10,20,30'),...trunk('gi0/2','10,20,30')]),
        ROUTER('r','R-PAL',[keep('192.168.81'),keep('192.168.82',30),keep('192.168.83',10),...pool('PIANO_1','192.168.81.0','192.168.81.254','192.168.86.5'),...pool('PIANO_2','192.168.82.0','192.168.82.1','192.168.86.5'),...pool('PIANO_3','192.168.83.0','192.168.83.126','192.168.86.5'),
          ...sub(10,'192.168.81.254',[]),...sub(20,'192.168.82.1',[]),...sub(30,'192.168.83.126',[]),...face('gi0/1','192.168.86.62')]),
        SERVER('server','Server Palazzo','192.168.86.5','192.168.86.62',{host:'sportello.palazzo.test',records:[A('sportello.palazzo.test','192.168.86.5')]})],
      links:[['piano1','piani:fa0/1'],['piano2','piani:fa0/2'],['piano3','piani:fa0/3'],['piani:gi0/1','ced:gi0/2'],['ced:gi0/1','r:gi0/0'],['r:gi0/1','server']],
      columns:[['piano1','piano2','piano3'],['piani'],['ced'],['r'],['server']],
      sheet:[lan(10,'Piano 1','192.168.81','192.168.81.254','Sportello'),lan(20,'Piano 2','192.168.82','192.168.82.1','Sportello'),lan(30,'Piano 3','192.168.83','192.168.83.126','Sportello'),
        wires('SW-PIANI · nuovo',['Fa0/1','PC Piano 1'],['Fa0/2','PC Piano 2'],['Fa0/3','PC Piano 3'],['Gi0/1','Switch SW-CED']),wires('SW-CED',['Gi0/1','Router R-PAL'],['Gi0/2','Switch SW-PIANI']),
        ['Server Palazzo',[['Indirizzo IP','192.168.86.5'],['Nome','sportello.palazzo.test'],['Servizi','HTTP e DNS']]]],
      checks:[
        {tries:[['piano3','http','sportello.palazzo.test']],label:'Il terzo piano apre lo sportello.',instruction:'Dal PC Piano 3, apri con il suo nome lo sportello del Palazzo.'},
        networks({piano1:10,piano2:20,piano3:30},'Ogni piano è nella propria rete.'),
        {tries:[['piano1','http','sportello.palazzo.test'],['piano2','http','sportello.palazzo.test']],label:'Gli altri piani lavorano ancora.',instruction:'Dai PC dei piani 1 e 2, apri lo sportello del Palazzo.'}],
      page:['Sportello del Palazzo','Pratiche e appuntamenti.'],doneLabel:'PIANI COLLEGATI',
      story:'Al Palazzo dei servizi hanno cambiato uno switch nella notte. Il primo e il secondo piano lavorano. Il terzo è isolato, anche se tutte le spie sono accese.',
      hint:hints('Il PC del terzo piano e quelli degli altri piani sono sullo stesso switch. Che indirizzo hanno ricevuto?','La richiesta del terzo piano parte. Seguila da un apparato all’altro e cerca il primo punto in cui non passa più.'),
      info:'Palazzo dei servizi',instruction:'Raggiungi il Palazzo dei servizi e ricollega il terzo piano.',
      notice:['Il terzo piano','Al Palazzo dei servizi stanotte hanno cambiato uno switch. Due piani lavorano, il terzo è isolato. Le spie sono tutte accese e per chi l’ha montato è tutto a posto. Vai a vedere?','Giorno 18 · 07:52'],
      completion:['Il terzo piano','Anche il terzo piano è tornato al lavoro e gli altri non si sono accorti di niente. Bene così.','Giorno 18 · 09:31']},

    /* 5 */
    {site:'market',level:'Facile',title:'Giorno di fiera',
      nodes:[PC('telefono1','Telefono 1',{icon:'telefono.png'}),PC('cassa','Cassa 1'),
        ...Array.from({length:96},(_,index)=>PC('visitatore'+(index+1),'Visitatore '+(index+1),{hidden:true})),PC('telefono2','Telefono 2',{icon:'telefono.png'}),
        SWITCH('sw','SW-FIERA',[...vlans({10:'CASSE',50:'VISITATORI'}),...access('fa0/1',10),...access('fa0/5',50),...trunk('gi0/1','10,50')]),
        ROUTER('r','R-MER',[...pool('VISITATORI','192.168.90.0','192.168.90.14',provider,'255.255.255.240'),...pool('CASSE','192.168.90.128','192.168.90.190',provider,'255.255.255.192'),
          ...sub(10,'192.168.90.190',['ip nat inside'],'255.255.255.192'),...sub(50,'192.168.90.14',['ip nat inside'],'255.255.255.240'),...wan('203.0.113.30'),...pat('192.168.90')]),
        CLOUD('internet'),ISP(A('fiera.mercato.test','203.0.113.93'),A('pagamenti.banca.test','203.0.113.90')),site('fiera','Server Fiera',93,'fiera.mercato.test'),site('server','Server Banca',90,'pagamenti.banca.test',{page:['Pagamenti','Servizio attivo per le casse.']})],
      links:[['cassa','sw:fa0/1'],['telefono1','sw:fa0/5'],...Array.from({length:96},(_,index)=>['visitatore'+(index+1),'sw:fa0/5']),['telefono2','sw:fa0/5'],
        ['sw:gi0/1','r:gi0/0'],['r:gi0/2','internet'],['provider','internet'],['fiera','internet'],['server','internet']],
      columns:[['telefono1','telefono2','cassa'],['sw'],['r'],['fiera','server']],
      sheet:[['VLAN 50 · Visitatori',[['Rete','Comincia da 192.168.90.0'],['Dispositivi attesi','100'],['Accesso','Internet'],['Indirizzi','Assegnati dal router']]],
        ['VLAN 10 · Casse',[['Rete','192.168.90.128/26, da non modificare'],['Gateway','192.168.90.190'],['Accesso','Internet']]],
        wires('SW-FIERA',['Fa0/1','Cassa 1'],['Fa0/5','Access point dei visitatori'],['Gi0/1','Router R-MER']),
        online('Server Fiera','203.0.113.93','fiera.mercato.test'),online('Server Banca','203.0.113.90','pagamenti.banca.test')],
      checks:[
        {tries:[['telefono2','http','fiera.mercato.test']],label:'Chi arriva adesso apre il programma della fiera.',instruction:'Dal Telefono 2, apri con il suo nome il programma della fiera.'},
        {state:net=>['telefono1','telefono2',...Array.from({length:96},(_,index)=>'visitatore'+(index+1))].every(id=>!net.info(id).automatic)&&net.can('visitatore96','http','fiera'),label:'C’è posto per tutti i visitatori attesi.',instruction:'La rete dei visitatori deve bastare per tutti i dispositivi attesi.'},
        {tries:[['telefono1','http','fiera.mercato.test'],['cassa','http','pagamenti.banca.test']],label:'Chi era già collegato e le casse funzionano ancora.',instruction:'Dal Telefono 1 apri il programma della fiera, dalla Cassa 1 il servizio dei pagamenti.'}],
      page:['Fiera di Borgo Est','Programma e mappa delle bancarelle.'],doneLabel:'FIERA COLLEGATA',
      story:'È giorno di fiera. La mattina la rete dei visitatori andava bene. Da mezzogiorno chi arriva non riesce più a collegarsi. Chi era già dentro naviga.',
      hint:hints('Lo stesso telefono, arrivato la mattina, avrebbe funzionato. Che cosa hanno ricevuto i primi e che cosa non ricevono gli ultimi?','Conta quanti posti ha la rete e quanti ne servono. Quando la ridisegni, guarda dove comincia quella accanto: il Banco di calcolo in Strumenti ti aiuta.'),
      info:'Mercato di Borgo Est',instruction:'Raggiungi il Mercato di Borgo Est e fai posto a tutti i visitatori.',
      notice:['Giorno di fiera','Al Mercato c’è la fiera. Stamattina i visitatori navigavano, da mezzogiorno chi arriva resta fuori. Hanno già riavviato tutto due volte. Aspettano un centinaio di persone. Puoi andarci subito?','Giorno 19 · 12:23'],
      completion:['Giorno di fiera','C’è posto per tutti e le casse non si sono mai fermate. La fiera chiude tardi, ma la rete può reggere.','Giorno 19 · 14:09']},

    /* 6 */
    {site:'civic-centre',level:'Facile',title:'Internet non va',
      nodes:[PC('ospite','PC Ospiti'),PC('ufficio','PC Ufficio'),
        SWITCH('sw','SW-CIV',[...vlans({10:'OSPITI',20:'UFFICIO'}),...access('fa0/1',10),...access('fa0/2',20),...trunk('gi0/1','10,20')]),
        ROUTER('r','R-CIV',[keep('192.168.101'),keep('192.168.102',30),...pool('OSPITI','192.168.101.0','192.168.101.254',provider),...pool('UFFICIO','192.168.102.0','192.168.102.1',provider),
          'access-list 120 deny udp any any','access-list 120 permit ip any any',...sub(10,'192.168.101.254',['ip nat inside','ip access-group 120 in']),...sub(20,'192.168.102.1'),...wan('203.0.113.38'),...pat('192.168.101','192.168.102')]),
        CLOUD('internet'),ISP(A('notizie.vallenord.test','203.0.113.95')),site('server','Server Notizie',95,'notizie.vallenord.test')],
      links:[['ospite','sw:fa0/1'],['ufficio','sw:fa0/2'],['sw:gi0/1','r:gi0/0'],['r:gi0/2','internet'],['provider','internet'],['server','internet']],
      columns:[['ospite','ufficio'],['sw'],['r'],['server']],
      sheet:[lan(10,'Ospiti','192.168.101','192.168.101.254','Internet, senza videogiochi in rete',[['Server DNS',provider]]),lan(20,'Ufficio','192.168.102','192.168.102.1','Internet',[['Server DNS',provider]]),
        ['Router R-CIV',[['Gi0/0','Switch SW-CIV'],['Gi0/2 · IP pubblico','203.0.113.38/24'],['Filtro degli ospiti','ACL 120']]],
        ['Videogiochi in rete',[['Protocollo','UDP, porte diverse per ogni gioco'],['Regola','Bloccati dalla rete Ospiti']]],['DNS',[['Protocollo','UDP 53'],['Server',provider]]],online('Server Notizie','203.0.113.95','notizie.vallenord.test')],
      checks:[
        {tries:[['ospite','http','notizie.vallenord.test']],label:'Gli ospiti aprono i siti con il loro nome.',instruction:'Dal PC Ospiti, apri con il suo nome il sito delle notizie.'},
        {state:net=>{
          const game={source:'192.168.101.21',protocol:'udp'};
          return [['203.0.113.95',3074],['203.0.113.95',53],[provider,27015]].every(([destination,port])=>!net.permits('r','gi0/0.10','in',{...game,destination,port}));
        },label:'I videogiochi in rete restano bloccati.',instruction:'Dalla rete Ospiti deve passare solo il traffico UDP che serve davvero.'},
        {tries:[['ospite','icmp','server'],['ufficio','http','notizie.vallenord.test']],label:'Il resto del traffico passa ancora.',instruction:'Dal PC Ospiti esegui un ping verso il Server Notizie. Dal PC Ufficio apri il sito delle notizie.'}],
      page:['Notizie di Valle Nord','Le ultime dalla città.'],doneLabel:'OSPITI ONLINE',
      story:'Dal Centro civico dicono che «non va Internet» nella sala ospiti. In ufficio funziona. Ieri hanno aggiunto una regola per fermare i videogiochi in rete.',
      hint:hints('«Non va Internet» può voler dire tante cose. Prova lo stesso sito in due modi: con il nome e con l’indirizzo.','Una regola troppo larga ferma anche quello che serve per aprire un sito. In una lista conta anche l’ordine.'),
      info:'Centro civico di Borgo Ovest',instruction:'Raggiungi il Centro civico e fai navigare la sala ospiti.',
      notice:['Internet non va','Dal Centro civico mi dicono solo «non va Internet» nella sala ospiti. In ufficio invece sì. Uno dei ragazzi giura che una pagina, scritta con i numeri, si apre. Ci capisci qualcosa tu?','Giorno 20 · 16:12'],
      completion:['Internet non va','La sala ospiti naviga. I videogiochi restano fuori, e i ragazzi se ne sono accorti subito.','Giorno 20 · 17:46']},

    /* 7 */
    {site:'school',level:'Facile',title:'Il laboratorio nuovo',
      nodes:[PC('aula','PC Aula'),PC('lab1','PC Lab 1'),PC('lab2','PC Lab 2'),
        SWITCH('sw','SW-LAB',[...vlans({10:'AULA',60:'LABORATORIO'}),...access('fa0/1',10),...access('range fa0/2 - 3',60),...trunk('gi0/1','10,60')]),
        ROUTER('lab','R-LAB',[...sub(10,'192.168.111.254',['ip helper-address 192.168.115.1']),...sub(60,'192.168.112.1',[]),...face('gi0/1','192.168.115.2',[],'255.255.255.252'),'exit','ip route 0.0.0.0 0.0.0.0 192.168.115.1']),
        ROUTER('gal','R-GAL',[keep('192.168.111'),...pool('AULA','192.168.111.0','192.168.111.254','192.168.113.53'),...face('gi0/1','192.168.115.1',[],'255.255.255.252'),...face('gi0/0','192.168.113.126'),'exit',
          'ip route 192.168.111.0 255.255.255.0 192.168.115.2','ip route 192.168.112.0 255.255.255.0 192.168.115.2']),
        SERVER('server','Server Galilei','192.168.113.53','192.168.113.126',{host:'registro.galilei.test',records:[A('registro.galilei.test','192.168.113.53')]})],
      links:[['aula','sw:fa0/1'],['lab1','sw:fa0/2'],['lab2','sw:fa0/3'],['sw:gi0/1','lab:gi0/0'],['lab:gi0/1','gal:gi0/1'],['gal:gi0/0','server']],
      columns:[['aula','lab1','lab2'],['sw'],['lab'],['gal'],['server']],
      sheet:[lan(60,'Laboratorio nuovo','192.168.112','192.168.112.1','Registro',[['Server DNS','192.168.113.53'],['Da non assegnare','Da 192.168.112.1 a 192.168.112.30']]),lan(10,'Aula','192.168.111','192.168.111.254','Registro',[['Server DNS','192.168.113.53']]),
        ['Router R-LAB',[['Gi0/0','Switch SW-LAB'],['Gi0/1 · verso R-GAL','192.168.115.2/30']]],['Router R-GAL',[['Gi0/1 · verso R-LAB','192.168.115.1/30'],['Gi0/0 · Server Galilei','192.168.113.126/24'],['Compito','Assegna gli indirizzi a tutte le aule']]],
        ['Server Galilei',[['Indirizzo IP','192.168.113.53'],['Nome','registro.galilei.test'],['Servizi','HTTP e DNS']]]],
      checks:[
        {state:net=>['lab1','lab2'].every(id=>{
          const {ip,gateway,dns}=net.info(id);
          return ip.startsWith('192.168.112.')&&Number(ip.split('.')[3])>30&&gateway==='192.168.112.1'&&dns==='192.168.113.53';
        }),label:'I PC del laboratorio ricevono indirizzi corretti.',instruction:'I PC del laboratorio devono ricevere da soli indirizzo, gateway e DNS indicati dalla scheda tecnica.'},
        {tries:[['lab1','http','registro.galilei.test'],['lab2','http','registro.galilei.test']],label:'Il laboratorio apre il registro.',instruction:'Dai due PC del laboratorio, apri con il suo nome il registro della scuola.'},
        {tries:[['aula','http','registro.galilei.test']],label:'L’aula lavora ancora.',instruction:'Dal PC Aula, apri il registro della scuola.'}],
      page:['Registro del Galilei','Presenze e lezioni di oggi.'],doneLabel:'LABORATORIO APERTO',
      story:'Al Galilei hanno aperto un laboratorio nuovo. I cavi e gli switch sono a posto, ma i PC hanno tutti strani indirizzi che nessuno ha scelto. L’aula accanto funziona.',
      hint:hints('Un indirizzo che comincia con 169.254 lo sceglie il PC da solo, quando nessuno risponde alla sua richiesta. Chi dovrebbe rispondere, e dove si trova?','Confronta il laboratorio con l’aula che funziona. Una richiesta deve arrivare a destinazione e trovare qualcosa da ricevere.'),
      info:'Istituto Galilei',instruction:'Raggiungi il Galilei e fai partire il laboratorio nuovo.',
      notice:['Il laboratorio nuovo','Al Galilei inaugurano il laboratorio nuovo, ma i PC non vedono nessuno. L’insegnante mi ha letto un indirizzo che comincia con 169.254 e dice di non averlo scritto lui. Questa volta non è una lezione: tocca a te.','Giorno 21 · 08:37'],
      completion:['Il laboratorio nuovo','Il laboratorio è partito e la classe ha già aperto il registro. L’insegnante vuole usare il guasto come esercizio.','Giorno 21 · 10:21']},

    /* 8 */
    {site:'hospital',level:'Media',title:'Fuori sì, dentro no',
      nodes:[PC('uffici','PC Uffici',{ip:'192.168.121.20',gateway:'192.168.121.254',dns:provider}),PC('reparto','PC Reparto',{ip:'192.168.121.35',gateway:'192.168.121.254',dns:provider}),
        SWITCH('sw','SW-OSP',['interface gi0/1','switchport mode trunk']),
        ROUTER('osp','R-OSP',[...face('gi0/0','192.168.121.254',['ip nat inside']),...wan('203.0.113.41'),...pat('192.168.121'),...tunnel({key:'Valle-Sicura-26',peer:'203.0.113.52',ip:'10.44.0.1',extra:['ip nat outside']}),
          'ip route 192.168.131.0 255.255.255.0 '+provider]),
        ROUTER('pro','R-PRO',[...face('gi0/0','192.168.131.126',['ip nat inside']),...wan('203.0.113.52'),...pat('192.168.131'),'access-list 130 permit ip 192.168.121.0 0.0.0.255 192.168.131.0 0.0.0.255',
          ...tunnel({key:'Valle-Sicura-26',peer:'203.0.113.41',ip:'10.44.0.2',extra:['ip access-group 130 in']}),'ip route 192.168.121.0 255.255.255.0 tunnel 0']),
        SERVER('dati','Server Emergenze','192.168.131.8','192.168.131.126',{host:'emergenze.protezione.test',page:['Emergenze','Dati aggiornati in tempo reale.']}),CLOUD('internet'),ISP(A('salute.vallenord.test','203.0.113.96')),site('server','Server Salute',96,'salute.vallenord.test')],
      links:[['uffici','sw:fa0/1'],['reparto','sw:fa0/2'],['sw:gi0/1','osp:gi0/0'],['osp:gi0/2','internet'],['pro:gi0/2','internet'],['provider','internet'],['server','internet'],['pro:gi0/0','dati']],
      columns:[['uffici','reparto'],['sw'],['osp'],['server','pro'],['dati']],
      sheet:[['Ospedale · R-OSP',[['Rete','192.168.121.0/24'],['Gi0/0 · gateway','192.168.121.254'],['Gi0/2 · IP pubblico','203.0.113.41/24'],['Tunnel 0','10.44.0.1/30']]],
        ['Protezione civile · R-PRO',[['Rete','192.168.131.0/24'],['Gi0/0 · gateway','192.168.131.126'],['Gi0/2 · IP pubblico','203.0.113.52/24'],['Tunnel 0','10.44.0.2/30'],['Dal tunnel accetta','Solo gli indirizzi della rete dell’Ospedale']]],
        ['Traffico',[['Verso Internet','Con l’indirizzo pubblico'],['Tra le due sedi','Nel tunnel cifrato, con gli indirizzi privati']]],
        ['Server Emergenze',[['Indirizzo IP','192.168.131.8'],['Servizio','HTTP']]],online('Server Salute','203.0.113.96','salute.vallenord.test')],
      checks:[
        {tries:[['uffici','http','dati'],['reparto','http','dati']],label:'Uffici e reparto aprono il Server Emergenze.',instruction:'Dai due PC dell’Ospedale, apri via HTTP il Server Emergenze al suo indirizzo.'},
        {tries:[['uffici','http','salute.vallenord.test']],label:'Gli uffici navigano ancora.',instruction:'Dal PC Uffici, apri con il suo nome il sito della salute.'},
        {tries:[['dati','icmp','uffici']],state:net=>net.negotiated('osp'),label:'Anche la Protezione civile raggiunge l’Ospedale, su una linea cifrata.',instruction:'Dal Server Emergenze, esegui un ping verso il PC Uffici. Il collegamento deve restare cifrato.'}],
      page:['Salute Valle Nord','Informazioni per i cittadini.'],doneLabel:'SEDI COLLEGATE',
      story:'Ieri all’Ospedale hanno dato Internet agli uffici. Da allora si naviga, ma il server della Protezione civile non si raggiunge più.',
      hint:hints('I due percorsi escono dallo stesso router, ma non sono lo stesso viaggio. Chiedi al router da dove manda i messaggi per l’altra sede.','Quando la strada è giusta, guarda con quale indirizzo di partenza arrivano dall’altra parte. Laggiù chi è atteso?'),
      info:'Ospedale San Luca',instruction:'Raggiungi l’Ospedale e ricollega la Protezione civile senza spegnere Internet.',
      notice:['Fuori sì, dentro no','Ieri hanno dato Internet agli uffici dell’Ospedale e sono tutti contenti. Tutti tranne la Protezione civile, che non li vede più. Non possono scegliere tra le due cose: servono insieme.','Giorno 22 · 09:41'],
      completion:['Fuori sì, dentro no','L’Ospedale naviga e i dati delle emergenze passano di nuovo, protetti. Finalmente tutte e due le cose insieme.','Giorno 22 · 12:26']},

    /* 9 */
    {site:'library',level:'Media',title:'Indirizzo nuovo',
      nodes:[PC('sala','PC Sala',{ip:'192.168.110.10',gateway:'192.168.110.254',dns:provider}),SERVER('server','Server Biblioteca','192.168.120.5','192.168.120.1',{host:'catalogo.biblioteca.test',services:['http','ftp']}),
        ROUTER('r','R-BIB',[...face('gi0/0','192.168.110.254',['ip nat inside']),...face('gi0/1','192.168.120.1',['ip nat inside']),...wan('203.0.113.77'),...pat('192.168.110'),
          'ip nat inside source static tcp 192.168.120.5 80 203.0.113.34 80']),
        CLOUD('internet'),{...ISP(A('catalogo.biblioteca.test','203.0.113.34'),A('dns.operatore.test',provider)),id:'dns',name:'DNS Operatore',hidden:false,editDns:true},PC('casa','PC Casa',{ip:'203.0.113.150',gateway:provider,dns:provider,internet:true})],
      links:[['sala','r:gi0/0'],['server','r:gi0/1'],['r:gi0/2','internet'],['dns','internet'],['casa','internet']],
      columns:[['sala','server'],['r'],['casa','dns']],
      sheet:[['Linea della Biblioteca · da oggi',[['IP pubblico','203.0.113.77/24'],['Porta di R-BIB','Gi0/2']]],['Server Biblioteca',[['Indirizzo IP','192.168.120.5'],['Nome','catalogo.biblioteca.test'],['Catalogo','HTTP, aperto a tutti'],['Archivio','FTP, solo rete interna']]],
        ['PC Sala',[['Indirizzo IP','192.168.110.10'],['Gateway','192.168.110.254'],['Accesso','Internet']]],['DNS Operatore',[['Indirizzo IP',provider],['Record','Si modificano da Servizi']]],online('PC Casa','203.0.113.150')],
      checks:[
        {tries:[['casa','http','catalogo.biblioteca.test']],label:'Da casa il catalogo si apre con il suo nome.',instruction:'Dal PC Casa, apri con il suo nome il catalogo. Puoi usare il Browser in Servizi.'},
        {tries:[['casa','ftp','203.0.113.77',false]],label:'L’archivio resta riservato alla rete interna.',instruction:'Dal PC Casa, prova FTP verso l’indirizzo pubblico della Biblioteca e verifica che la richiesta scada.'},
        {tries:[['sala','icmp','casa']],label:'La sala naviga ancora.',instruction:'Dal PC Sala, verifica che il PC Casa risponda al ping.'}],
      page:['Catalogo della Biblioteca','Cerca un libro e prenotalo anche da casa.'],doneLabel:'CATALOGO ONLINE',
      story:'L’operatore ha cambiato la linea della Biblioteca. In sala si naviga. Da casa però il catalogo non si apre più.',
      hint:hints('Chi è a casa conosce solo un nome. Verifica dove lo porta e se quell’indirizzo è ancora della Biblioteca.','La richiesta che arriva al router deve essere consegnata a qualcuno. Il router riconosce ancora l’indirizzo a cui arriva?'),
      info:'Biblioteca di Borgo Est',instruction:'Raggiungi la Biblioteca e rendi di nuovo visibile il catalogo da casa.',
      notice:['Indirizzo nuovo','L’operatore ha cambiato la linea della Biblioteca e ha chiuso la pratica: «funziona tutto». In sala è vero. Da casa nessuno apre più il catalogo. Vai a vedere che cosa si sono dimenticati?','Giorno 23 · 15:08'],
      completion:['Indirizzo nuovo','Sono arrivate le prime prenotazioni da casa. L’archivio è rimasto dentro, come deve. Ottimo lavoro.','Giorno 23 · 17:33']},

    /* 10 */
    {site:'rescue',level:'Media',title:'Tutto lento',
      nodes:[PC('sala','PC Sala'),PC('turni','PC Turni'),PC('radio','PC Radio'),
        SWITCH('a','SW-A',[...vlans({30:'SALA',40:'RADIO'}),...access('fa0/1',30),...trunk('gi0/1','30,40'),...trunk('gi0/2','30,40'),...trunk('gi0/3','30,40'),'no spanning-tree vlan 30']),
        SWITCH('b','SW-B',[...vlans({30:'SALA',40:'RADIO'}),...access('fa0/1',30),...access('fa0/2',40),...trunk('gi0/1','30,40'),...trunk('gi0/2','30'),'no spanning-tree vlan 30']),
        ROUTER('r','R-PRO',[keep('192.168.133'),keep('192.168.134',10),...pool('SALA','192.168.133.0','192.168.133.254','192.168.135.8'),...pool('RADIO','192.168.134.0','192.168.134.1','192.168.135.8'),...sub(30,'192.168.133.254',[]),...sub(40,'192.168.134.1',[]),...face('gi0/1','192.168.135.126')]),
        SERVER('server','Server Allerte','192.168.135.8','192.168.135.126',{host:'allerte.protezione.test',records:[A('allerte.protezione.test','192.168.135.8')]})],
      links:[['sala','a:fa0/1'],['turni','b:fa0/1'],['radio','b:fa0/2'],['a:gi0/1','b:gi0/1'],['a:gi0/2','b:gi0/2'],['a:gi0/3','r:gi0/0'],['r:gi0/1','server']],
      columns:[['turni','radio'],['b'],['sala','a'],['r'],['server']],
      sheet:[lan(30,'Sala operativa','192.168.133','192.168.133.254','Allerte',[['Dispositivi','PC Sala, PC Turni']]),lan(40,'Radio','192.168.134','192.168.134.1','Allerte',[['Dispositivi','PC Radio']]),
        ['Collegamento tra gli switch',[['Cavi','Due: Gi0/1 e Gi0/2'],['Reti su ogni cavo','VLAN 30 e VLAN 40'],['Scopo','Se un cavo si stacca, l’altro lo sostituisce']]],
        wires('SW-A',['Fa0/1','PC Sala'],['Gi0/3','Router R-PRO']),wires('SW-B',['Fa0/1','PC Turni'],['Fa0/2','PC Radio']),
        ['Server Allerte',[['Indirizzo IP','192.168.135.8'],['Nome','allerte.protezione.test'],['Servizi','HTTP e DNS']]],
        ['Comandi per lo spanning tree',[['Controllare','show spanning-tree vlan <ID>'],['Attivare','spanning-tree vlan <ID>'],['Disattivare','no spanning-tree vlan <ID>']]]],
      checks:[
        {tries:[['sala','http','allerte.protezione.test'],['turni','http','allerte.protezione.test']],label:'La sala operativa apre le allerte senza attese.',instruction:'Dal PC Sala e dal PC Turni, apri con il suo nome il sito delle allerte.'},
        {state:net=>[30,40].every(vlan=>net.protects(vlan,2)),label:'Il secondo cavo è pronto a sostituire il primo.',instruction:'I due cavi devono restare in servizio: uno lavora e l’altro è pronto, per tutte le reti.'},
        {tries:[['radio','http','allerte.protezione.test']],label:'La postazione radio funziona ancora.',instruction:'Dal PC Radio, apri il sito delle allerte.'}],
      page:['Allerte','Nessuna allerta in corso.'],doneLabel:'SALA OPERATIVA PRONTA',
      story:'Alla Protezione civile la rete della sala operativa è lentissima da stamattina, su tutti i PC. Ieri hanno aggiunto un secondo cavo tra i due switch, per sicurezza.',
      hint:hints('Il cavo in più è una buona idea, ma ha bisogno di qualcuno che decida quale dei due usare. Chi lo fa, e lo sta facendo per tutte le reti?','Togliere il cavo farebbe sparire il problema e anche la riserva. Controlla che la riserva sappia sostituire davvero l’altro.'),
      info:'Protezione civile',instruction:'Raggiungi la Protezione civile e fai tornare veloce la sala operativa.',
      notice:['Tutto lento','Alla Protezione civile la sala operativa è quasi ferma: tutto lento, su ogni PC. Ieri hanno messo un secondo cavo tra due switch, per stare più tranquilli. Quel cavo lo vogliono tenere. Riesci a passare in fretta?','Giorno 24 · 07:19'],
      completion:['Tutto lento','La sala operativa è tornata veloce e il cavo di riserva è ancora lì, pronto. È proprio quello che volevano.','Giorno 24 · 09:04']},

    /* 11 */
    {site:'sports-centre',level:'Media',title:'Arriva ma non parte',
      nodes:[PC('segreteria','PC Segreteria'),PC('allenatori','PC Allenatori'),PC('ospite','PC Ospiti'),
        SWITCH('sw','SW-SPO',[...vlans({20:'SEGRETERIA',50:'OSPITI'}),...access('range fa0/1 - 2',20),...access('fa0/3',50),...trunk('gi0/1','20,50')]),
        ROUTER('r','R-SPO',[keep('192.168.61'),keep('192.168.62',30),...pool('SEGRETERIA','192.168.61.0','192.168.61.254','192.168.63.10'),...pool('OSPITI','192.168.62.0','192.168.62.1','192.168.63.10'),...sub(20,'192.168.61.254',[]),...sub(50,'192.168.62.1',[]),
          'access-list 110 permit udp any host 192.168.63.10 eq 53','access-list 110 permit tcp 192.168.61.0 0.0.0.255 host 192.168.63.30 eq pop3','access-list 110 permit tcp 192.168.61.0 0.0.0.255 host 192.168.63.25 eq smtp',
          ...face('gi0/1','192.168.63.126',['ip access-group 110 out'])]),
        CLOUD('server-lan'),SERVER('server','Server Posta','192.168.63.30','192.168.63.126',{host:'posta.sport.test',services:['smtp','pop3']}),
        SERVER('dns','Server DNS','192.168.63.10','192.168.63.126',{services:[],editDns:true,records:[A('smtp.sport.test','192.168.63.25'),A('pop3.sport.test','192.168.63.30')]})],
      links:[['segreteria','sw:fa0/1'],['allenatori','sw:fa0/2'],['ospite','sw:fa0/3'],['sw:gi0/1','r:gi0/0'],['r:gi0/1','server-lan'],['server','server-lan'],['dns','server-lan']],
      columns:[['segreteria','allenatori','ospite'],['sw'],['r'],['server','dns']],
      sheet:[['Server Posta',[['Indirizzo IP','192.168.63.30'],['Invio','smtp.sport.test · TCP 25'],['Ricezione','pop3.sport.test · TCP 110'],['Accesso','Solo rete Segreteria']]],['Server DNS',[['Indirizzo IP','192.168.63.10'],['Record','Si modificano da Servizi']]],
        lan(20,'Segreteria','192.168.61','192.168.61.254','Posta',[['Dispositivi','PC Segreteria, PC Allenatori']]),lan(50,'Ospiti','192.168.62','192.168.62.1','Nessun accesso alla posta'),['Router R-SPO',[['Gi0/0','Switch SW-SPO'],['Gi0/1 · rete dei server','192.168.63.126/24'],['Filtro','ACL 110 verso i server']]]],
      checks:[
        {tries:[['segreteria','smtp','smtp.sport.test'],['allenatori','smtp','smtp.sport.test']],label:'Segreteria e allenatori inviano la posta.',instruction:'Dai PC Segreteria e Allenatori, prova con telnet il servizio di invio usando il suo nome.'},
        {tries:[['segreteria','pop3','pop3.sport.test']],label:'La posta si riceve ancora.',instruction:'Dal PC Segreteria, prova con telnet il servizio di ricezione usando il suo nome.'},
        {tries:[['ospite','smtp','server',false]],label:'Gli ospiti non possono usare il server di posta.',instruction:'Dal PC Ospiti, prova l’invio verso l’indirizzo del Server Posta e verifica che la richiesta scada.'}],
      doneLabel:'POSTA IN PARTENZA',story:'Al Centro sportivo la posta arriva, ma non parte. Le conferme per il torneo sono ferme da ieri, quando hanno sostituito il server.',
      hint:hints('Ricevere e inviare sono due servizi diversi, anche se il server è uno solo. Provali separatamente, passo per passo.','Il server nuovo ha preso il posto di quello vecchio. Cerca tutti i punti della rete che parlano ancora del vecchio.'),
      info:'Centro sportivo di Borgo Est',instruction:'Raggiungi il Centro sportivo e fai ripartire l’invio della posta.',
      notice:['Arriva ma non parte','Al Centro sportivo la posta arriva, ma non parte. Hanno più di duecento conferme in uscita per il torneo. Dicono che il server nuovo va bene, «tanto le mail le riceviamo». Ci passi?','Giorno 25 · 11:26'],
      completion:['Arriva ma non parte','Le conferme stanno partendo tutte insieme. Mi è appena arrivata anche la mia. Grazie!','Giorno 25 · 13:47']},

    /* 12 */
    {site:'market',level:'Media',title:'I vicini nuovi',
      nodes:[PC('mobile','Cassa mobile'),PC('telefono','Telefono cliente',{icon:'telefono.png'}),PC('cassa','Cassa 1'),
        {id:'ap',kind:'ap',name:'AP-MER',channel:6,manage:'192.168.180.250',neighbours:[{channel:6,load:72},{channel:1,load:49}],networks:[{ssid:'CASSE',vlan:10,key:'Bancarelle-Est-27'},{ssid:'CLIENTI',vlan:50,key:'Mercato-Aperto'}]},
        SWITCH('sw','SW-MER',[...vlans({10:'CASSE',50:'CLIENTI'}),...access('fa0/1',10),...trunk('gi0/1','10,50'),...trunk('gi0/2','10,50')]),
        ROUTER('r','R-MER',[keep('192.168.180'),keep('192.168.190',10),...pool('CASSE','192.168.180.0','192.168.180.254',provider),...pool('CLIENTI','192.168.190.0','192.168.190.1',provider),
          'access-list 115 deny ip 192.168.190.0 0.0.0.255 192.168.180.0 0.0.0.255','access-list 115 permit ip any any',...sub(10,'192.168.180.254',['ip nat inside','ip access-group 115 in']),...sub(50,'192.168.190.1'),...wan('203.0.113.30'),...pat('192.168.180','192.168.190')]),
        CLOUD('internet'),ISP(A('pagamenti.banca.test','203.0.113.90')),site('server','Server Banca',90,'pagamenti.banca.test')],
      links:[['mobile','ap:wifi/CASSE'],['telefono','ap:wifi/CLIENTI'],['cassa','sw:fa0/1'],['ap:gi0','sw:gi0/2'],['sw:gi0/1','r:gi0/0'],['r:gi0/2','internet'],['provider','internet'],['server','internet']],
      columns:[['mobile','telefono'],['ap','cassa'],['sw'],['r'],['server']],
      sheet:[lan(10,'Casse','192.168.180','192.168.180.254','Internet',[['Rete Wi-Fi','CASSE'],['Dispositivi','Cassa 1, Cassa mobile']]),lan(50,'Clienti','192.168.190','192.168.190.1','Solo Internet',[['Rete Wi-Fi','CLIENTI']]),
        ['Access point AP-MER',[['Radio a 2,4 GHz','Do0 · Dot11Radio 0'],['Cavo','Gi0 · verso SW-MER Gi0/2']]],['Router R-MER',[['Gi0/0','Switch SW-MER'],['Gi0/2 · IP pubblico','203.0.113.30/24'],['Filtro dei clienti','ACL 115']]],online('Server Banca','203.0.113.90','pagamenti.banca.test')],
      checks:[
        {tries:[['mobile','http','pagamenti.banca.test']],label:'La cassa mobile resta collegata e paga.',instruction:'Dalla Cassa mobile, apri con il suo nome il servizio dei pagamenti.'},
        {tries:[['telefono','http','server'],['telefono','icmp','cassa',false],['telefono','icmp','mobile',false]],label:'I clienti navigano, ma non raggiungono le casse.',instruction:'Dal Telefono cliente apri via HTTP il Server Banca al suo indirizzo. Poi verifica che nessuna delle due casse risponda al ping.'},
        {tries:[['cassa','http','pagamenti.banca.test'],['cassa','icmp','mobile']],label:'La Cassa 1 paga e vede ancora la cassa mobile.',instruction:'Dalla Cassa 1, apri il servizio dei pagamenti ed esegui un ping verso la Cassa mobile.'}],
      page:['Pagamenti','Servizio attivo per le casse.'],doneLabel:'BANCARELLE COLLEGATE',
      story:'Dalle bancarelle in fondo il Wi-Fi cade di continuo da quando accanto ha aperto un negozio. Un cliente dice anche che dal suo telefono «vede una cassa».',
      hint:hints('Il Wi-Fi si divide l’aria con chi sta vicino. Misura quanto è occupata prima di scegliere dove spostarti.','Per la cassa, la regola giusta forse esiste già. Chiediti dove si trova e quale traffico le passa davanti.'),
      info:'Mercato di Borgo Est',instruction:'Raggiungi il Mercato di Borgo Est, rendi stabile il Wi-Fi e proteggi le casse.',
      notice:['I vicini nuovi','Al Mercato il Wi-Fi delle bancarelle in fondo cade di continuo, da quando ha aperto il negozio accanto. E un cliente mi ha scritto che dal telefono vede una cassa. Spero che si sbagli. Controlla tutte e due le cose.','Giorno 26 · 17:21'],
      completion:['I vicini nuovi','Il Wi-Fi regge fino all’ultima bancarella. Quel cliente aveva ragione, ma adesso non vede più niente. Per fortuna ha avvisato.','Giorno 26 · 19:02']},

    /* 13 */
    {site:'library',level:'Media',title:'La presa sotto il banco',
      nodes:[PC('sala1','PC Sala 1',{prefers:'intruso'}),PC('sala2','PC Sala 2'),PC('banco','PC Banco',{prefers:'intruso'}),PC('scanner','Scanner',{hidden:true,ip:'192.168.110.9',gateway:'192.168.110.254',mac:'0017.c84a.20e1'}),PC('totem','Totem',{hidden:true,ip:'192.168.110.8',gateway:'192.168.110.254',mac:'0017.c84a.33b7'}),
        PC('intruso','Router di casa',{hidden:true,ip:'192.168.0.1',gateway:'192.168.0.1',mac:'c83a.35f0.9b12',dhcp:{first:'192.168.0.100',last:'192.168.0.199',gateway:'192.168.0.1',dns:'192.168.0.1'}}),
        SWITCH('sw','SW-BIB',['interface gi0/1','switchport mode trunk']),
        ROUTER('r','R-BIB',[keep('192.168.110'),...pool('SALA','192.168.110.0','192.168.110.254','192.168.120.5'),...face('gi0/0','192.168.110.254'),...face('gi0/1','192.168.120.1')]),
        SERVER('server','Server Biblioteca','192.168.120.5','192.168.120.1',{host:'catalogo.biblioteca.test',records:[A('catalogo.biblioteca.test','192.168.120.5')]})],
      links:[['sala1','sw:fa0/1'],['sala2','sw:fa0/2'],['banco','sw:fa0/3'],['scanner','sw:fa0/4'],['totem','sw:fa0/6'],['intruso','sw:fa0/7'],['sw:gi0/1','r:gi0/0'],['r:gi0/1','server']],
      columns:[['sala1','sala2','banco'],['sw'],['r'],['server']],
      sheet:[['Rete della sala',[['Rete','192.168.110.0/24'],['Gateway','192.168.110.254'],['Indirizzi dei PC','Assegnati da R-BIB']]],
        wires('SW-BIB',['Fa0/1','PC Sala 1'],['Fa0/2','PC Sala 2'],['Fa0/3','PC Banco'],['Fa0/4 - 7','Prese a muro: scanner e totem sono collegati a due di queste'],['Gi0/1','Router R-BIB']),
        ['Dispositivi sulle prese a muro',[['Scanner','192.168.110.9'],['Totem','192.168.110.8']]],['Server Biblioteca',[['Indirizzo IP','192.168.120.5'],['Nome','catalogo.biblioteca.test'],['Servizi','HTTP e DNS']]],
        ['Comandi per trovare un dispositivo',[['Dal PC','arp -a'],['','Indirizzi IP vicini e loro indirizzo fisico (MAC)'],['Dallo switch','show mac address-table'],['','Porta da cui arriva ogni indirizzo fisico']]]],
      checks:[
        {tries:[['sala1','http','catalogo.biblioteca.test'],['sala2','http','catalogo.biblioteca.test'],['banco','http','catalogo.biblioteca.test']],label:'Tutti i PC aprono il catalogo.',instruction:'Dai tre PC, apri con il suo nome il catalogo.'},
        {state:net=>net.state('sw').ports['fa0/7'].off&&['sala1','sala2','banco'].every(id=>net.info(id).serverIp==='192.168.110.254'),label:'Gli indirizzi li assegna soltanto il router della Biblioteca.',instruction:'Nessun altro dispositivo deve poter assegnare indirizzi in questa rete.'},
        {state:net=>net.can('sala2','icmp','scanner')&&net.can('sala2','icmp','totem'),label:'Scanner e totem sono ancora collegati.',instruction:'Le prese dello scanner e del totem devono restare in servizio.'}],
      page:['Catalogo della Biblioteca','Cerca un libro nella sala.'],doneLabel:'SALA IN ORDINE',
      story:'In Biblioteca alcuni PC aprono il catalogo e altri no. Ogni giorno cambia quali. Nessuno ha toccato il router.',
      hint:hints('Confronta un PC che funziona con uno che non funziona, dato per dato. Chi ha assegnato quei valori?','Un dispositivo sconosciuto ha un indirizzo, e un indirizzo fisico. Lo switch sa da quale porta gli arriva. Chi ha già ricevuto dati sbagliati li conserva finché non ne chiede altri.'),
      info:'Biblioteca di Borgo Est',instruction:'Raggiungi la Biblioteca e scopri perché i PC funzionano a giorni alterni.',
      notice:['La presa sotto il banco','In Biblioteca alcuni PC aprono il catalogo e altri no. Il giorno dopo sono altri ancora. Hanno spento e riacceso tutto. Il router è a posto e nessuno l’ha toccato. Sembra uno scherzo. Vai a capire?','Giorno 27 · 10:06'],
      completion:['La presa sotto il banco','Era un router di casa, attaccato da un lettore per avere più Wi-Fi. Gliel’hanno restituito. La sala funziona tutta.','Giorno 27 · 11:58']},

    /* 14 */
    {site:'townhall',level:'Media',title:'Metà ufficio',
      nodes:[PC('ragioneria','PC Ragioneria',{ip:'172.16.38.25',mask:'255.255.254.0',gateway:'172.16.37.254',dns:'192.168.72.5',editable:true}),PC('protocollo','PC Protocollo',{ip:'172.16.36.40',mask:'255.255.252.0',gateway:'172.16.39.254',dns:'192.168.72.5'}),PC('tributi','PC Tributi',{ip:'172.16.39.18',mask:'255.255.252.0',gateway:'172.16.39.254',dns:'192.168.72.5'}),
        SWITCH('sw','SW-UFF',['interface gi0/1','switchport mode trunk']),ROUTER('r','R-MUN',[...face('gi0/0','172.16.39.254',[],'255.255.252.0'),...face('gi0/1','192.168.72.1')]),
        SERVER('server','Server Municipio','192.168.72.5','192.168.72.1',{host:'bilancio.municipio.test',records:[A('bilancio.municipio.test','192.168.72.5')]})],
      links:[['ragioneria','sw:fa0/1'],['protocollo','sw:fa0/2'],['tributi','sw:fa0/3'],['sw:gi0/1','r:gi0/0'],['r:gi0/1','server']],
      columns:[['ragioneria','protocollo','tributi'],['sw'],['r'],['server']],
      sheet:[['Rete degli uffici',[['Rete','172.16.36.0/22'],['Gateway','Ultimo indirizzo utile della rete'],['Indirizzi','Scritti a mano su ogni PC']]],['PC Ragioneria',[['Indirizzo IP','172.16.38.25'],['Configurazione','Si modifica accanto al terminale']]],
        ['Colleghi',[['PC Protocollo','172.16.36.40'],['PC Tributi','172.16.39.18']]],['Server Municipio',[['Indirizzo IP','192.168.72.5'],['Nome','bilancio.municipio.test'],['Servizi','HTTP e DNS']]]],
      checks:[
        {tries:[['ragioneria','icmp','protocollo'],['ragioneria','icmp','tributi']],label:'La Ragioneria vede tutti i colleghi.',instruction:'Dal PC Ragioneria, esegui un ping verso il PC Protocollo e uno verso il PC Tributi.'},
        {tries:[['ragioneria','http','bilancio.municipio.test']],label:'La Ragioneria apre il bilancio.',instruction:'Dal PC Ragioneria, apri con il suo nome il sito del bilancio.'},
        {state:net=>{
          const {ip,mask:own,gateway}=net.info('ragioneria');
          return ip==='172.16.38.25'&&own==='255.255.252.0'&&gateway==='172.16.39.254';
        },label:'La configurazione del PC corrisponde alla rete.',instruction:'Indirizzo, maschera e gateway del PC Ragioneria devono corrispondere alla scheda tecnica.'}],
      page:['Bilancio','Conti aggiornati del Municipio.'],doneLabel:'UFFICIO COMPLETO',
      story:'Al Municipio il PC nuovo della Ragioneria vede alcuni colleghi e altri no, e non apre il bilancio. I colleghi tra loro si vedono tutti.',
      hint:hints('Il PC decide da solo chi è «vicino» e chi è «lontano». Con la sua configurazione, chi considera vicino?','Calcola i confini della rete della scheda tecnica e quelli che vede il PC. Poi chiediti se può raggiungere il punto da cui dovrebbe uscire.'),
      info:'Municipio',instruction:'Raggiungi il Municipio e collega la Ragioneria a tutto l’ufficio.',
      notice:['Metà ufficio','Al Municipio hanno dato un PC nuovo alla Ragioneria. Vede metà ufficio: con i Tributi parla, con il Protocollo no. Il cavo è stato cambiato due volte. Secondo me il cavo non c’entra. Tu che dici?','Giorno 28 · 09:33'],
      completion:['Metà ufficio','La Ragioneria vede tutti e il bilancio si apre. Due numeri sbagliati e mezzo ufficio era sparito.','Giorno 28 · 10:47']},

    /* 15 */
    {site:'townhall',level:'Media',title:'L’ufficio invisibile',
      nodes:[PC('sindaco','PC Sindaco',{ip:'192.168.71.30',gateway:'192.168.71.254'}),PC('ufficio','PC Ufficio',{ip:'172.20.8.20',gateway:'172.20.8.1'}),
        ROUTER('mun','R-MUN',[...face('gi0/0','192.168.71.254'),...face('gi0/1','10.20.30.1',[],'255.255.255.252'),'router rip','version 2','no auto-summary','network 192.168.71.0','network 10.0.0.0','exit']),
        ROUTER('ove','R-OVE',[...face('gi0/0','172.20.8.1'),...face('gi0/1','10.20.30.2',[],'255.255.255.252'),'router rip','network 10.0.0.0','exit']),
        SWITCH('sw','SW-OVE',['interface gi0/1','switchport mode trunk']),SERVER('server','Server Pratiche','172.20.8.5','172.20.8.1',{host:'pratiche.ovest.test'})],
      links:[['sindaco','mun:gi0/0'],['mun:gi0/1','ove:gi0/1'],['ove:gi0/0','sw:gi0/1'],['ufficio','sw:fa0/1'],['server','sw:fa0/2']],
      columns:[['sindaco'],['mun'],['ove'],['sw'],['ufficio','server']],
      sheet:[['Municipio · R-MUN',[['Rete','192.168.71.0/24'],['Gi0/0 · gateway','192.168.71.254'],['Gi0/1 · verso R-OVE','10.20.30.1/30']]],['Ufficio di Borgo Ovest · R-OVE',[['Rete','172.20.8.0/24'],['Gi0/0 · gateway','172.20.8.1'],['Gi0/1 · verso R-MUN','10.20.30.2/30']]],
        ['Percorsi tra i router',[['Protocollo','RIP versione 2'],['Riassunto automatico','Disattivato'],['Rotte statiche','Non usate']]],['Dispositivi',[['PC Sindaco','192.168.71.30'],['PC Ufficio','172.20.8.20'],['Server Pratiche','172.20.8.5 · HTTP']]]],
      checks:[
        {tries:[['sindaco','http','server'],['sindaco','icmp','ufficio']],label:'Dal Municipio si raggiunge l’ufficio nuovo.',instruction:'Dal PC Sindaco, apri via HTTP il Server Pratiche al suo indirizzo ed esegui un ping verso il PC Ufficio.'},
        {tries:[['ufficio','icmp','sindaco']],label:'Dall’ufficio nuovo si raggiunge il Municipio.',instruction:'Dal PC Ufficio, esegui un ping verso il PC Sindaco.'},
        {state:net=>['mun','ove'].every(id=>{
          const {rip,routes}=net.state(id);
          return routes.length===0&&rip?.version===2&&rip.noSummary;
        }),label:'I router si scambiano i percorsi da soli, come previsto.',instruction:'I percorsi devono arrivare da RIP, con le impostazioni della scheda tecnica su tutti e due i router.'}],
      page:['Pratiche','Sportello di Borgo Ovest.'],doneLabel:'UFFICIO VISIBILE',
      story:'Il Municipio ha aperto un ufficio a Borgo Ovest. Lì dentro tutto funziona, ma dal Municipio non lo trova nessuno.',
      hint:hints('Un messaggio deve arrivare e la risposta deve tornare. Prova da tutti e due i lati e guarda che cosa conosce ciascun router.','I due router si parlano, ma non è detto che si capiscano. Confronta che cosa dice uno e che cosa accetta l’altro.'),
      info:'Municipio',instruction:'Raggiungi il Municipio e rendi raggiungibile l’ufficio di Borgo Ovest.',
      notice:['L’ufficio invisibile','Il Municipio ha aperto un ufficio a Borgo Ovest. Lì lavorano, si vedono tra loro, il router è acceso. Ma da qui è come se non esistesse. Il Sindaco lo inaugura oggi. Riesci a farlo comparire?','Giorno 29 · 08:58'],
      completion:['L’ufficio invisibile','Il Sindaco ha aperto la prima pratica di Borgo Ovest dalla sua scrivania. L’ufficio adesso esiste davvero.','Giorno 29 · 11:13']},

    /* 16 */
    {site:'hospital',level:'Difficile',title:'La password cambiata',
      nodes:[PC('reparto','PC Reparto',{ip:'192.168.121.35',gateway:'192.168.121.254',dns:provider}),SWITCH('sw','SW-OSP',['interface gi0/1','switchport mode trunk']),
        ROUTER('osp','R-OSP',[...face('gi0/0','192.168.121.254',['ip nat inside']),...wan('203.0.113.41'),...pat('192.168.121'),...tunnel({key:'Nuova-Valle-27',peer:'203.0.113.52',ip:'10.44.0.1',group:5}),'ip route 192.168.131.0 255.255.255.0 tunnel 0']),
        ROUTER('pro','R-PRO',[...face('gi0/0','192.168.131.126',['ip nat inside']),...wan('203.0.113.52'),...pat('192.168.131'),...tunnel({keys:[['Valle-Sicura-26','203.0.113.41'],['Nuova-Valle-27','203.0.113.14']],peer:'203.0.113.41',ip:'10.44.0.2'}),'ip route 192.168.121.0 255.255.255.0 tunnel 0']),
        SERVER('dati','Server Emergenze','192.168.131.8','192.168.131.126',{host:'emergenze.protezione.test'}),CLOUD('internet'),ISP()],
      links:[['reparto','sw:fa0/1'],['sw:gi0/1','osp:gi0/0'],['osp:gi0/2','internet'],['pro:gi0/2','internet'],['provider','internet'],['pro:gi0/0','dati']],
      columns:[['reparto'],['sw'],['osp'],['pro'],['dati']],
      sheet:[['Accordo tra i router · da oggi',[['Chiave comune','Nuova-Valle-27'],['Cifratura','AES 256'],['Controllo','SHA-256'],['Gruppo','14'],['Vecchia chiave','Da eliminare ovunque']]],
        ['Ospedale · R-OSP',[['Rete','192.168.121.0/24'],['IP pubblico','203.0.113.41'],['Tunnel 0','10.44.0.1/30']]],['Protezione civile · R-PRO',[['Rete','192.168.131.0/24'],['IP pubblico','203.0.113.52'],['Tunnel 0','10.44.0.2/30']]],
        ['Protezione dei dati',[['Cifratura','ESP con AES 256'],['Controllo','ESP con SHA-256 HMAC']]],['Dispositivi',[['PC Reparto','192.168.121.35'],['Server Emergenze','192.168.131.8 · HTTP']]]],
      checks:[
        {state:net=>net.negotiated('osp')&&net.negotiated('pro'),label:'I due router si riconoscono di nuovo.',instruction:'I due router devono accordarsi con i valori della scheda tecnica.'},
        {tries:[['reparto','http','dati'],['dati','icmp','reparto']],label:'I dati passano nei due sensi.',instruction:'Dal PC Reparto, apri via HTTP il Server Emergenze. Dal server, esegui un ping verso il PC Reparto.'},
        {state:net=>['osp','pro'].every(id=>{
          const {keys,policies,tunnel:line}=net.state(id),peer=id==='osp'?'203.0.113.52':'203.0.113.41';
          return line?.profile&&keys.length===1&&keys[0].key==='Nuova-Valle-27'&&keys[0].address===peer&&Object.values(policies).every(({group,encryption,hash})=>group==='14'&&encryption==='aes 256'&&hash==='sha256');
        }),label:'Resta soltanto l’accordo nuovo, uguale nelle due sedi.',instruction:'Chiavi vecchie o scritte per l’indirizzo sbagliato non devono restare su nessun router. I valori deboli non sono ammessi.'}],
      page:['Emergenze','Dati dei reparti ricevuti.'],doneLabel:'TUNNEL PROTETTO',
      story:'Dopo il cambio delle password di sicurezza, i dati dell’Ospedale non arrivano più alla Protezione civile. Nelle due sedi giurano di aver scritto la password giusta.',
      hint:hints('Due persone che si danno la parola d’ordine devono usare la stessa, e devono dirla alla persona giusta. Confronta i due router riga per riga.','La password non è l’unica cosa su cui i router devono essere d’accordo. Chi ha fatto le modifiche potrebbe averne toccata un’altra.'),
      info:'Ospedale San Luca',instruction:'Raggiungi l’Ospedale e fai ripartire il collegamento protetto con la Protezione civile.',
      notice:['La password cambiata','Ieri hanno cambiato le password di sicurezza, come da programma. Da stanotte i dati dell’Ospedale non arrivano alla Protezione civile. Ho chiamato le due sedi: «la password è giusta», dicono tutti e due. Uno dei due si sbaglia.','Giorno 30 · 06:47'],
      completion:['La password cambiata','I dati passano e la vecchia password non esiste più. Avevano ragione tutti e due, a metà.','Giorno 30 · 09:16']},

    /* 17 */
    {site:'townhall',level:'Difficile',title:'A qualcuno sì',
      nodes:[PC('ufficio','PC Ufficio',{ip:'192.168.72.20',gateway:'192.168.72.1',ip6:'2001:db8:72::20',gateway6:'2001:db8:72::1',dns:provider}),SERVER('server','Server Sito','192.168.72.5','192.168.72.1',{host:'www.municipio.test',services:['http','ftp'],ip6:'2001:db8:72::5',gateway6:'2001:db8:72::1'}),
        SWITCH('sw','SW-MUN',['interface gi0/1','switchport mode trunk']),
        ROUTER('r','R-MUN',[...face('gi0/0','192.168.72.1',['ip nat inside','ipv6 address 2001:db8:72::1/64']),...wan('203.0.113.60'),...pat('192.168.72'),'ip nat inside source static tcp 192.168.72.5 80 203.0.113.60 80',
          'ipv6 access-list DA_INTERNET','permit icmp any any','deny ipv6 any any','exit','interface gi0/2','ipv6 address 2001:db8:99::1/64','ipv6 traffic-filter DA_INTERNET in','exit']),
        CLOUD('internet'),{...ISP(A('www.municipio.test','203.0.113.60'),{name:'www.municipio.test',type:'AAAA',value:'2001:db8:72::5'}),ip6:'2001:db8:99::53',gateway6:'2001:db8:99::1'},
        PC('casa1','PC Cittadino 1',{ip:'203.0.113.151',gateway:provider,dns:provider,internet:true}),PC('casa2','PC Cittadino 2',{ip6:'2001:db8:99::80',gateway6:'2001:db8:99::1',dns:'2001:db8:99::53',internet:true})],
      links:[['ufficio','sw:fa0/1'],['server','sw:fa0/2'],['sw:gi0/1','r:gi0/0'],['r:gi0/2','internet'],['provider','internet'],['casa1','internet'],['casa2','internet']],
      columns:[['ufficio','server'],['sw'],['r'],['casa1','casa2']],
      sheet:[['Server Sito',[['Nome','www.municipio.test'],['IPv4','192.168.72.5'],['IPv4 da Internet','203.0.113.60'],['IPv6','2001:db8:72::5'],['Aperto a Internet','Solo HTTP, TCP 80']]],['PC Ufficio',[['IPv4','192.168.72.20'],['IPv6','2001:db8:72::20'],['Aperto a Internet','Nessun servizio']]],
        ['Cittadini',[['PC Cittadino 1','Linea con IPv4'],['PC Cittadino 2','Linea nuova, solo IPv6']]],['Router R-MUN',[['Gi0/0','192.168.72.1/24'],['Gi0/0 · IPv6','2001:db8:72::1/64'],['Gi0/2 · verso Internet','203.0.113.60/24'],['Gi0/2 · IPv6','2001:db8:99::1/64'],['Filtro IPv6 in entrata','DA_INTERNET']]],
        ['Liste di accesso IPv6',[['Vedere','show ipv6 access-list'],['Aprire','ipv6 access-list <nome>'],['Regola','permit|deny <protocollo> <da> <a> eq <porta>'],['Protocollo','tcp, udp, icmp o ipv6 per tutti'],['Un solo dispositivo','host <indirizzo IPv6>'],['Togliere una regola','no, seguito dalla stessa regola'],['Ordine','Le regole nuove vanno in fondo']]]],
      checks:[
        {tries:[['casa2','http','www.municipio.test']],label:'Il sito si apre anche al Cittadino 2.',instruction:'Dal PC Cittadino 2, apri con il suo nome il sito del Municipio.'},
        {tries:[['casa1','http','www.municipio.test']],label:'Il sito si apre ancora al Cittadino 1.',instruction:'Dal PC Cittadino 1, apri con il suo nome il sito del Municipio.'},
        {tries:[['casa2','ftp','www.municipio.test',false]],state:net=>[['2001:db8:72::20',80],['2001:db8:72::20',22],['2001:db8:72::5',22]].every(([destination,port])=>!net.permits('r','gi0/2','in',{six:true,protocol:'tcp',source:'2001:db8:99::80',destination,port})),
          label:'Da Internet non si raggiunge nient’altro.',instruction:'Dal PC Cittadino 2, prova FTP verso il sito e verifica che la richiesta scada. Anche gli altri dispositivi devono restare chiusi.'}],
      page:['Municipio di Valle Nord','Servizi per i cittadini.'],doneLabel:'SITO PER TUTTI',
      story:'Il sito del Municipio si apre per alcuni cittadini e per altri no. Chi non riesce ha quasi sempre una linea nuova. Dagli uffici funziona.',
      hint:hints('I due cittadini scrivono lo stesso nome. Chiedi al DNS che cosa risponde e guarda che indirizzo ha ciascun PC.','Le regole per un tipo di indirizzo non valgono per l’altro. Leggi la lista dall’alto: una regola aggiunta in fondo viene mai letta?'),
      info:'Municipio',instruction:'Raggiungi il Municipio e fai aprire il sito a tutti i cittadini.',
      notice:['A qualcuno sì','Il sito del Municipio funziona. Anzi, no. Dipende da chi chiama: metà cittadini lo apre, l’altra metà no. Dagli uffici si vede benissimo. Chi protesta ha appena cambiato linea, quasi tutti. Mi aiuti a capire?','Giorno 31 · 14:37'],
      completion:['A qualcuno sì','Lo aprono tutti, con la linea vecchia e con quella nuova. E il resto del Municipio è rimasto chiuso. Perfetto.','Giorno 31 · 17:12']},

    /* 18 */
    {site:'network-centre',level:'Difficile',title:'Era tutto a posto',
      nodes:[PC('uffici','PC Uffici'),PC('lab','PC Laboratorio'),
        SWITCH('sw','SW-CEN',[...vlans({10:'UFFICI',20:'LABORATORIO'}),...access('fa0/1',10),...access('fa0/2',20),...trunk('gi0/1','10,20')]),
        ROUTER('r','R-CEN',[keep('192.168.141'),keep('192.168.142',30),...pool('UFFICI','192.168.141.0','192.168.141.254',provider),...pool('LABORATORIO','192.168.142.0','192.168.142.1',provider),
          ...sub(10,'192.168.141.254'),...sub(20,'192.168.142.1',[]),...face('gi0/1','192.168.143.126',['ip nat inside']),...wan('203.0.113.45'),...pat('192.168.141')]),
        SERVER('archivio','Server Archivio','192.168.143.9','192.168.143.126',{host:'archivio.centro.test',page:['Archivio del Centro reti','Documenti interni.']}),CLOUD('internet'),ISP(A('aggiornamenti.test','203.0.113.97')),site('server','Server Aggiorn.',97,'aggiornamenti.test')],
      links:[['uffici','sw:fa0/1'],['lab','sw:fa0/2'],['sw:gi0/1','r:gi0/0'],['r:gi0/1','archivio'],['r:gi0/2','internet'],['provider','internet'],['server','internet']],
      columns:[['uffici','lab'],['sw'],['r'],['archivio','server']],
      sheet:[['Lavori di ieri',[['Laboratorio','Accesso a Internet'],['Laboratorio','Nessun accesso all’archivio e alla rete Uffici'],['Salvataggio','Non risulta']]],lan(10,'Uffici','192.168.141','192.168.141.254','Internet e archivio'),lan(20,'Laboratorio','192.168.142','192.168.142.1','Solo Internet'),
        ['Router R-CEN',[['Gi0/0','Switch SW-CEN'],['Gi0/1 · archivio','192.168.143.126/24'],['Gi0/2 · IP pubblico','203.0.113.45/24']]],['Server Archivio',[['Indirizzo IP','192.168.143.9'],['Servizio','HTTP']]],online('Server Aggiornamenti','203.0.113.97','aggiornamenti.test'),
        ['Configurazione del router',[['In uso','show running-config'],['Salvata','show startup-config'],['Salvare','copy running-config startup-config'],['Riavviare','reload']]]],
      checks:[
        {tries:[['lab','http','aggiornamenti.test'],['lab','http','archivio',false],['lab','icmp','uffici',false]],label:'Il laboratorio naviga, ma non raggiunge archivio e uffici.',instruction:'Dal PC Laboratorio apri il sito degli aggiornamenti. Poi verifica che l’archivio non si apra e che il PC Uffici non risponda al ping.'},
        {tries:[['uffici','http','aggiornamenti.test'],['uffici','http','archivio']],label:'Gli uffici usano Internet e l’archivio.',instruction:'Dal PC Uffici, apri il sito degli aggiornamenti e l’archivio.'},
        {state:net=>net.saved('r')&&net.state('r').reloads>0,label:'Dopo un altro riavvio funziona ancora tutto.',instruction:'Il lavoro deve resistere a un’altra interruzione. Provalo con un riavvio, poi ripeti il collaudo.'}],
      page:['Aggiornamenti','Nuove versioni disponibili.'],doneLabel:'PRONTO ANCHE AL BUIO',
      story:'Al Centro reti è mancata la corrente per un minuto. Al ritorno non funziona più quello che era stato sistemato ieri. Il tecnico assicura di aver fatto tutto.',
      hint:hints('Il tecnico dice la verità: ieri funzionava. Che cosa ricorda un router quando si spegne?','Ricostruisci il lavoro dalla scheda tecnica, poi chiediti che cosa succederebbe se la corrente mancasse di nuovo proprio adesso.'),
      info:'Centro reti di Borgo Est',instruction:'Raggiungi il Centro reti e rimetti in piedi il lavoro di ieri, questa volta per sempre.',
      notice:['Era tutto a posto','Al Centro reti è mancata la corrente. Un minuto, non di più. Adesso il laboratorio non naviga, e ieri sera navigava: c’ero anch’io. Il tecnico è disperato. Non voglio rifare tutto al prossimo temporale.','Giorno 32 · 13:16'],
      completion:['Era tutto a posto','Abbiamo staccato la corrente apposta e il laboratorio è ripartito da solo. Adesso sì che è tutto a posto.','Giorno 32 · 15:54']},

    /* 19 */
    {site:'hospital',level:'Difficile',title:'Il reparto spostato',
      nodes:[PC('tablet','Tablet Reparto',{icon:'telefono.png'}),PC('visita','Telefono visitatore',{icon:'telefono.png'}),PC('deposito','PC Deposito'),
        {id:'ap',kind:'ap',name:'AP-REP',channel:11,manage:'192.168.150.250',neighbours:[{channel:1,load:38}],networks:[{ssid:'REPARTO',vlan:35,key:'Cartelle-San-Luca'},{ssid:'VISITATORI',vlan:50,key:'Ospedale-Aperto'}]},
        SWITCH('sw','SW-OSP',[...vlans({25:'PIANO_1',50:'VISITATORI'}),...access('fa0/1',25),...trunk('gi0/1','25,35,50'),...trunk('gi0/2','25,50')]),
        ROUTER('r','R-OSP',[keep('192.168.125'),keep('192.168.145',30),keep('192.168.150',10),...pool('PIANO_1','192.168.125.0','192.168.125.254','192.168.155.7'),...pool('REPARTO','192.168.145.0','192.168.145.1','192.168.155.7'),...pool('VISITATORI','192.168.150.0','192.168.150.126',provider),
          'access-list 125 permit udp 192.168.125.0 0.0.0.255 host 192.168.155.7 eq 53','access-list 125 permit tcp 192.168.125.0 0.0.0.255 host 192.168.155.7 eq 80',
          ...sub(25,'192.168.125.254'),...sub(35,'192.168.145.1'),...sub(50,'192.168.150.126'),...face('gi0/1','192.168.155.62',['ip nat inside','ip access-group 125 out']),...wan('203.0.113.41'),...pat('192.168.125','192.168.145','192.168.150')]),
        SERVER('cartelle','Server Cartelle','192.168.155.7','192.168.155.62',{host:'cartelle.sanluca.test',page:['Cartelle dei pazienti','Accesso riservato al reparto.'],records:[A('cartelle.sanluca.test','192.168.155.7')]}),CLOUD('internet'),ISP(A('salute.vallenord.test','203.0.113.96')),site('server','Server Salute',96,'salute.vallenord.test')],
      links:[['tablet','ap:wifi/REPARTO'],['visita','ap:wifi/VISITATORI'],['deposito','sw:fa0/1'],['ap:gi0','sw:gi0/2'],['sw:gi0/1','r:gi0/0'],['r:gi0/1','cartelle'],['r:gi0/2','internet'],['provider','internet'],['server','internet']],
      columns:[['tablet','visita'],['ap','deposito'],['sw'],['r'],['cartelle','server']],
      sheet:[lan(35,'Reparto · nuova sede','192.168.145','192.168.145.1','Cartelle e Internet',[['Rete Wi-Fi','REPARTO']]),lan(50,'Visitatori','192.168.150','192.168.150.126','Solo Internet',[['Rete Wi-Fi','VISITATORI']]),
        ['VLAN 25 · Vecchia sede, ora deposito',[['Rete','192.168.125.0/24'],['Gateway','192.168.125.254'],['Accesso','Internet, non più le cartelle'],['Dispositivi','PC Deposito']]],
        wires('SW-OSP',['Fa0/1','PC Deposito'],['Gi0/1','Router R-OSP'],['Gi0/2','Access point AP-REP']),['Router R-OSP',[['Gi0/1 · Server Cartelle','192.168.155.62/24'],['Gi0/2 · IP pubblico','203.0.113.41/24'],['Filtro verso le cartelle','ACL 125']]],
        ['Server Cartelle',[['Indirizzo IP','192.168.155.7'],['Nome','cartelle.sanluca.test'],['Servizi','HTTP e DNS'],['Accesso','Solo Reparto']]],online('Server Salute','203.0.113.96','salute.vallenord.test')],
      checks:[
        {tries:[['tablet','http','cartelle.sanluca.test']],label:'I tablet del reparto aprono le cartelle.',instruction:'Dal Tablet Reparto, apri con il suo nome il sito delle cartelle.'},
        {tries:[['visita','http','salute.vallenord.test'],['visita','http','cartelle',false]],label:'I visitatori navigano, ma non vedono le cartelle.',instruction:'Dal Telefono visitatore, apri il sito della salute. Poi prova le cartelle all’indirizzo del server e verifica che la richiesta scada.'},
        {tries:[['deposito','http','cartelle',false],['deposito','icmp','server']],label:'La vecchia sede non apre più le cartelle.',instruction:'Dal PC Deposito, verifica che le cartelle non si aprano all’indirizzo del server e che il Server Salute risponda al ping.'},
        {state:net=>net.state('sw').ports['fa0/1'].access===25&&net.state('ap').ssids.REPARTO?.vlan===35,label:'Ogni rete ha la VLAN prevista.',instruction:'Reti Wi-Fi e porte devono usare le VLAN della scheda tecnica.'}],
      page:['Salute Valle Nord','Orari e servizi per i visitatori.'],doneLabel:'REPARTO OPERATIVO',
      story:'Un reparto dell’Ospedale ha cambiato piano nel fine settimana. I tablet si collegano al Wi-Fi, ma le cartelle dei pazienti non si aprono. Al vecchio piano c’è un deposito.',
      hint:hints('«Collegato al Wi-Fi» vuol dire solo che il tablet parla con l’access point. Fin dove arriva dopo? Segui la sua rete da un apparato all’altro.','Quando il tablet arriva al router, le cartelle sanno che il reparto si è spostato? E chi è rimasto al vecchio piano può ancora entrare?'),
      info:'Ospedale San Luca',instruction:'Raggiungi l’Ospedale e riapri le cartelle al reparto che si è spostato.',
      notice:['Il reparto spostato','Un reparto dell’Ospedale si è spostato di piano. I tablet dicono «connesso», ma le cartelle non si aprono e i medici girano con i fogli. Fai attenzione: al vecchio piano adesso c’è un deposito, e quei dati sono delicati.','Giorno 33 · 08:09'],
      completion:['Il reparto spostato','I medici hanno di nuovo le cartelle in mano, e nessun altro. Hai pensato anche al vecchio piano: è la parte che dimenticano tutti.','Giorno 33 · 10:38']},

    /* 20 */
    {site:'services',level:'Difficile',title:'L’ultima chiamata',
      nodes:[PC('piano1','PC Piano 1'),PC('piano2','PC Piano 2'),PC('piano3','PC Piano 3'),PC('ospite','PC Ospiti'),
        SWITCH('piani','SW-PIANI',[...vlans({10:'PIANO_1',20:'PIANO_2',30:'PIANO_3',50:'OSPITI'}),...access('fa0/1',10),...access('fa0/2',20),...access('fa0/3',30),...access('fa0/4',50),...trunk('gi0/1','10,20,50')]),
        SWITCH('ced','SW-CED',[...vlans({10:'PIANO_1',20:'PIANO_2',30:'PIANO_3',50:'OSPITI'}),...trunk('gi0/1','10,20,30,50'),...trunk('gi0/2','10,20,30,50')]),
        ROUTER('r','R-PAL',[keep('192.168.81'),keep('192.168.82',30),keep('192.168.83',10),keep('192.168.84',5),...pool('PIANO_1','192.168.81.0','192.168.81.245','192.168.86.5'),...pool('PIANO_2','192.168.82.0','192.168.82.1','192.168.86.5'),...pool('PIANO_3','192.168.83.0','192.168.83.126','192.168.86.5'),...pool('OSPITI','192.168.84.0','192.168.84.62',provider),
          'access-list 110 permit udp any host 192.168.86.5 eq 53','access-list 110 deny tcp 192.168.82.0 0.0.0.255 host 192.168.86.5 eq 80','access-list 110 permit tcp any host 192.168.86.5 eq 80',
          ...sub(10,'192.168.81.254'),...sub(20,'192.168.82.1'),...sub(30,'192.168.83.126'),...sub(50,'192.168.84.62'),...face('gi0/1','192.168.86.62',['ip nat inside','ip access-group 110 out']),...wan('203.0.113.48'),...pat('192.168.81','192.168.82','192.168.84')]),
        SERVER('palazzo','Server Palazzo','192.168.86.5','192.168.86.62',{host:'pratiche.palazzo.test',page:['Pratiche del Palazzo','Archivio riservato agli uffici.'],records:[A('pratiche.palazzo.test','192.168.86.5'),A('notizie.vallenord.test','203.0.113.95')]}),CLOUD('internet'),ISP(A('notizie.vallenord.test','203.0.113.95')),site('server','Server Notizie',95,'notizie.vallenord.test')],
      links:[['piano1','piani:fa0/1'],['piano2','piani:fa0/2'],['piano3','piani:fa0/3'],['ospite','piani:fa0/4'],['piani:gi0/1','ced:gi0/2'],['ced:gi0/1','r:gi0/0'],['r:gi0/1','palazzo'],['r:gi0/2','internet'],['provider','internet'],['server','internet']],
      columns:[['piano1','piano2','piano3','ospite'],['piani'],['ced'],['r'],['palazzo','server']],
      sheet:[lan(10,'Piano 1','192.168.81','192.168.81.254','Pratiche e Internet'),lan(20,'Piano 2','192.168.82','192.168.82.1','Pratiche e Internet'),lan(30,'Piano 3','192.168.83','192.168.83.126','Pratiche e Internet'),lan(50,'Ospiti','192.168.84','192.168.84.62','Solo Internet'),
        wires('SW-PIANI',['Fa0/1 - 3','PC dei piani 1, 2 e 3'],['Fa0/4','PC Ospiti'],['Gi0/1','Switch SW-CED']),wires('SW-CED',['Gi0/1','Router R-PAL'],['Gi0/2','Switch SW-PIANI']),
        ['Router R-PAL',[['Gi0/1 · Server Palazzo','192.168.86.62/24'],['Gi0/2 · IP pubblico','203.0.113.48/24'],['Filtro verso le pratiche','ACL 110']]],['Server Palazzo',[['Indirizzo IP','192.168.86.5'],['Nome','pratiche.palazzo.test'],['Servizi','HTTP e DNS']]],online('Server Notizie','203.0.113.95','notizie.vallenord.test')],
      checks:[
        {tries:[['piano1','http','pratiche.palazzo.test'],['piano1','http','notizie.vallenord.test']],label:'Il primo piano lavora.',instruction:'Dal PC Piano 1, apri con il loro nome le pratiche e il sito delle notizie.'},
        {tries:[['piano2','http','pratiche.palazzo.test'],['piano2','http','notizie.vallenord.test']],label:'Il secondo piano lavora.',instruction:'Dal PC Piano 2, apri le pratiche e il sito delle notizie.'},
        {tries:[['piano3','http','pratiche.palazzo.test'],['piano3','http','notizie.vallenord.test']],label:'Il terzo piano lavora.',instruction:'Dal PC Piano 3, apri le pratiche e il sito delle notizie.'},
        {tries:[['ospite','http','notizie.vallenord.test'],['ospite','http','palazzo',false]],label:'Gli ospiti navigano, ma non vedono le pratiche.',instruction:'Dal PC Ospiti, apri il sito delle notizie. Poi prova le pratiche all’indirizzo del server e verifica che la richiesta scada.'},
        networks({piano1:10,piano2:20,piano3:30,ospite:50})],
      page:['Notizie di Valle Nord','Le ultime dalla città.'],doneLabel:'PALAZZO ONLINE',
      story:'Una ditta ha «sistemato la rete» del Palazzo. Il primo piano non esce dalla sua rete, il secondo non apre le pratiche, il terzo è isolato. E un ospite le pratiche le ha lette.',
      hint:hints('Le chiamate sono tante, i guasti di meno. Fai una tabella: chi raggiunge che cosa? Comincia da chi non raggiunge proprio nulla.','Sistemato un guasto, riprova tutti: qualcuno potrebbe averne un altro nascosto dietro. E chi oggi vede troppo è un guasto come gli altri.'),
      info:'Palazzo dei servizi',instruction:'Raggiungi il Palazzo dei servizi e rimetti in ordine tutta la rete.',
      notice:['L’ultima chiamata','Una ditta ha «sistemato la rete» al Palazzo dei servizi. In dieci minuti mi hanno chiamato in cinque: il primo piano, il secondo, il terzo, la portineria e un ospite gentile che voleva restituire una pratica letta per caso. Non so da dove cominciare. Tu sì.','Giorno 34 · 09:27'],
      completion:['L’ultima chiamata','Il telefono non squilla più. Tre piani al lavoro, gli ospiti al loro posto, le pratiche al sicuro. Al Palazzo mi hanno chiesto chi sei.','Giorno 34 · 12:44']}
  ];
  missions.forEach((mission,index)=>{mission.header={reference:'RICHIESTA '+String(index+1).padStart(2,'0'),doneLabel:mission.doneLabel};});
  // La prima si apre alla fine del gioco (from), le altre ogni sette giorni alle 00:00, ora del dispositivo.
  const total=20;
  const releaseDate=(index,from)=>{
    const start=new Date(from);
    return index?new Date(start.getFullYear(),start.getMonth(),start.getDate()+7*index):start;
  };
  const isReleased=(index,from,now=Date.now())=>index<missions.length&&(index===0||now>=releaseDate(index,from).getTime());
  const intro=['Richieste della città','Buongiorno. La città è in piedi, ma le reti non si riparano una volta sola: da oggi, quando qualcuno chiama, passo la richiesta a te. La prima è già arrivata. Le trovi in «Richieste della città».','Giorno 15 · 08:09'];
  const reminder=['Richieste ancora aperte','Il Palazzo è a posto, ma ho riguardato l’elenco e c’è ancora qualcuno che aspetta. Le richieste saltate restano aperte: riprendile quando vuoi da «Richieste della città».','Giorno 34 · 13:08'];
  const completion=['Passaggio di consegne','Venti chiamate, e hai risposto a tutte. Mi hanno chiesto di seguire le reti di un’altra valle, e per Valle Nord ho fatto un nome solo: il tuo. Da domani le chiamate arrivano a te. Buon lavoro, collega.','Giorno 35 · 17:52'];
  root.RZRichieste={title:'Richieste della città',intro,reminder,completion,total,missions,lessons:[],releaseDate,isReleased};
})(globalThis);
