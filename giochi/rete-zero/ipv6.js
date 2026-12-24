/* Indirizzi e rotte IPv6 didattici, accanto a IPv4, senza traffico di rete. */
(function(root){
  'use strict';
  const acl=root.RZAcl;
  const title='Indirizzi per tutti';
  const intro=[title,'Il Municipio vuole installare sensori per parcheggi e traffico, ma il provider non ha più indirizzi IPv4 pubblici da dare. Ci assegna una rete IPv6. Al Galilei impari a usarla.','Giorno 12 · 07:52'];
  const completion=['La città parla IPv6','I sensori della città sono in rete e gli allarmi arrivano alla Protezione civile. Alcuni tecnici chiedono di lavorare da casa: ci serve un modo sicuro per farli entrare. Ne parliamo presto.','Giorno 12 · 17:39'];
  const [LAN1,LAN2,WAN]=['gi0/0','gi0/1','gi0/2'];
  const mask='255.255.255.0';
  const makeCheck=(label,pc,service,target,version,allowed=true,instruction)=>({label,pc,service,target,version,allowed,instruction});
  const node=(id,name,ip,port,v6,host,icon)=>({id,name,ip,gateway:ip.replace(/\.\d+$/,'.254'),port,v6,host,icon});
  // v6: indirizzo fisso, oppure auto con la parte finale scelta dal dispositivo.
  const fixed=(prefix,last)=>({address:prefix+'::'+last,gateway:prefix+'::1'});
  const auto=id=>({auto:true,id});
  const concepts={
    why:['Perché IPv6','Un indirizzo IPv4 ha 32 bit: sono circa 4 miliardi di combinazioni e quelle libere sono finite. Un indirizzo IPv6 ha 128 bit, abbastanza per dare un indirizzo a ogni sensore, telefono e lampione. Si scrive in otto gruppi di cifre esadecimali separati da due punti.'],
    short:['Come si abbrevia','In ogni gruppo puoi togliere gli zeri iniziali: 0db8 diventa db8 e 0000 diventa 0. Una sola volta puoi sostituire una sequenza di gruppi tutti a zero con ::. Gli zeri finali di un gruppo non si tolgono, perché 0030 e 0003 sono numeri diversi.'],
    router:['IPv6 sul router',[
      ['interface <porta>','Dal prompt R-V6(config)# seleziona la porta.'],
      ['ipv6 address <indirizzo>/<prefisso>','Dal prompt R-V6(config-if)# assegna l’indirizzo IPv6 alla porta.'],
      ['ipv6 unicast-routing','Dal prompt R-V6(config)# fa passare il traffico IPv6 da una rete all’altra.']
    ],'Il prefisso delle reti locali è quasi sempre /64: i primi quattro gruppi indicano la rete, gli ultimi quattro il dispositivo. L’indirizzo IPv4 già presente resta al suo posto.'],
    check:['Controlla le porte',[
      ['show ipv6 interface brief','Dal prompt R-V6# mostra gli indirizzi IPv6 di ogni porta.'],
      ['ping <indirizzo-IPv6>','Dal terminale del PC (C:\\>) verifica se un dispositivo risponde.']
    ],'Il router mostra gli indirizzi già abbreviati. Oltre al tuo ne vedi uno che comincia con FE80: lo ha creato da solo.'],
    linkLocal:['Due indirizzi sulla stessa porta','Ogni porta IPv6 si crea un indirizzo link-local, che comincia con fe80. Vale solo sul collegamento locale e non attraversa i router. Per raggiungere le altre reti serve anche un indirizzo globale, che di solito comincia con 2 o 3.'],
    slaac:['Il PC si configura da solo','Il router annuncia sulla rete il prefisso da usare. Il PC prende i primi 64 bit dall’annuncio, sceglie da solo gli altri 64 e usa il router come gateway. Questo sistema si chiama SLAAC e non richiede un server DHCP.'],
    announce:['Che cosa serve agli annunci',[
      ['ipv6 unicast-routing','Dal prompt R-V6(config)# attiva anche gli annunci del router.'],
      ['ipv6 address <rete>::1/64','Dal prompt R-V6(config-if)# indica la rete da annunciare.']
    ],'La configurazione automatica richiede un prefisso /64. Con un prefisso diverso il PC non completa l’indirizzo.'],
    neighbours:['Guarda chi c’è',[
      ['ipconfig','Dal terminale del PC (C:\\>) mostra gli indirizzi ricevuti.'],
      ['show ipv6 neighbors','Dal prompt R-V6# elenca i dispositivi con cui il router ha parlato.']
    ],'In IPv6 questa tabella prende il posto di quella ARP.'],
    route:['Una rotta verso l’altra rete',[
      ['ipv6 route <rete>/<prefisso> <next-hop>','Dal prompt R-V6(config)# indica a quale router consegnare il traffico per quella rete.']
    ],'Funziona come nel Capitolo 02, ma la maschera diventa un prefisso dopo la barra. Il next-hop è l’indirizzo del router vicino.'],
    defaultRoute:['La rotta predefinita',[
      ['ipv6 route ::/0 <next-hop>','Dal prompt R-V6(config)# invia a quel router tutto il traffico senza una rotta più precisa.']
    ],'È l’equivalente di 0.0.0.0 0.0.0.0 in IPv4. Se più rotte vanno bene, il router usa quella con il prefisso più lungo.'],
    table:['Leggi la tabella di routing',[
      ['show ipv6 route','Dal prompt R-V6# mostra le reti conosciute.']
    ],'C indica una rete collegata, L l’indirizzo di una porta, S una rotta statica. Se una rete non compare, il router scarta i pacchetti diretti lì.'],
    both:['Andata e ritorno','Una risposta è un pacchetto come gli altri e segue le rotte per conto suo. Se manca la strada del ritorno, la richiesta arriva ma chi l’ha inviata non riceve niente. IPv4 e IPv6 hanno tabelle separate: una può funzionare mentre l’altra no.']
  };
  const school='2001:db8:10:';
  const schoolDevices=[node('aula','PC Aula','192.168.61.21',LAN1,fixed(school+'1','21')),
    node('segreteria','PC Segreteria','192.168.62.21',LAN2,fixed(school+'2','21')),
    node('server','Server Galilei','192.168.63.53',WAN,fixed(school+'3','53'),'server.galilei.test')];
  const withV6=(device,v6)=>({...device,v6});
  const lessons=[
    {title:'Leggere un indirizzo IPv6',router:'R-V6',goal:'address',devices:schoolDevices,fullAddresses:true,
      plan:{[LAN1]:school+'1::1/64',[LAN2]:school+'2::1/64',[WAN]:school+'3::1/64'},
      question:'Sul router, assegna alle tre porte gli indirizzi IPv6 della scheda tecnica. Puoi scriverli abbreviati.',
      routingText:'Sul router, fai passare il traffico IPv6 da una rete all’altra.',
      checks:[makeCheck('Dal PC Aula, verifica che il Server Galilei risponda al ping in IPv6.','aula','icmp','server',6),
        makeCheck('Dal PC Segreteria, verifica che il Server Galilei risponda via HTTP in IPv6.','segreteria','http','server',6)],
      briefText:'Sul router, visualizza gli indirizzi IPv6 delle porte e confrontali con quelli della scheda tecnica.',
      concepts:[concepts.why,concepts.short,concepts.router,concepts.check],
      examples:[['Quanti bit','','32 bit','IPv6','128 bit','IPv4'],
        ['Abbreviazione','','2001:0db8:0005:0000:0000:0000:0000:0020','Abbreviato','2001:db8:5::20','Completo'],
        ['Porta del router','R1(config-if)#','ipv6 address 2001:db8:5::1/64','Rete','2001:db8:5::/64'],
        ['Verifica','C:\\>','ping 2001:db8:5::20','Risposta da','2001:db8:5::20']]},
    {title:'Indirizzi automatici',router:'R-V6',goal:'slaac',
      devices:[withV6(schoolDevices[0],auto('4c1f:9a2b:70d3:15e8')),withV6(schoolDevices[1],auto('b07e:52c4:1d96:3fa1')),schoolDevices[2]],
      seedPorts:{[WAN]:school+'3::1/64'},
      question:'Sul router, prepara le porte dei due PC con gli indirizzi IPv6 della scheda tecnica.',
      plan:{[LAN1]:school+'1::1/64',[LAN2]:school+'2::1/64'},
      routingText:'Fai in modo che il router annunci le reti ai PC.',
      addressText:'Dal PC Aula e dal PC Segreteria, visualizza l’indirizzo IPv6 ricevuto.',
      checks:[makeCheck('Dal PC Aula, verifica che il Server Galilei risponda al ping in IPv6.','aula','icmp','server',6),
        makeCheck('Dal PC Segreteria, verifica che il Server Galilei risponda al ping in IPv6.','segreteria','icmp','server',6)],
      neighboursText:'Sul router, visualizza i vicini IPv6 e riconosci i due PC.',
      concepts:[concepts.linkLocal,concepts.slaac,concepts.announce,concepts.neighbours],
      examples:[['Due tipi di indirizzo','','fe80::1','Globale','2001:db8:5::1','Link-local'],
        ['Indirizzo del PC','','2001:db8:5:0','Scelto dal PC','a1b2:c3d4:e5f6:1234','Dal router'],
        ['Rete annunciata','R1(config-if)#','ipv6 address 2001:db8:5::1/64','Prefisso','/64'],
        ['Vicini','R1#','show ipv6 neighbors','Come in IPv4','show arp']]},
    {title:'Collegare due reti',router:'R-V6',goal:'route',
      devices:[schoolDevices[0],schoolDevices[1],{...node('archivio','Server Archivio','192.168.70.53',WAN,fixed(school+'70','53'),'archivio.galilei.test'),remote:true}],
      far:{name:'R-ARCHIVIO',hop:school+'ff::2',peer:school+'ff::1',knows:[school+':/48']},
      seedPorts:{[LAN1]:school+'1::1/64',[LAN2]:school+'2::1/64',[WAN]:school+'ff::1/64'},seedRouting:true,
      question:'Sul router, aggiungi la rotta IPv6 verso la rete del Server Archivio.',
      checks:[makeCheck('Dal PC Aula, verifica che il Server Archivio risponda al ping in IPv6.','aula','icmp','archivio',6),
        makeCheck('Dal PC Segreteria, verifica che il Server Archivio risponda via HTTP in IPv6.','segreteria','http','archivio',6)],
      tableText:'Sul router, visualizza la tabella di routing IPv6 e trova la nuova rotta.',
      concepts:[concepts.route,concepts.defaultRoute,concepts.table,concepts.both],
      examples:[['Rotta statica','R1(config)#','ipv6 route 2001:db8:8::/64 2001:db8:5::2','Next-hop','2001:db8:5::2'],
        ['Tutto il resto','R1(config)#','ipv6 route ::/0 2001:db8:5::2','In IPv4','0.0.0.0 0.0.0.0'],
        ['Una riga della tabella','','S 2001:DB8:8::/64','Significa','Rotta statica','Riga'],
        ['Collegamento guasto','','Il server riceve','Ritorno','Il PC non riceve','Andata']]}
  ];
  const city='2001:db8:40:',provider='2001:db8:f0:1',rescue='2001:db8:50:';
  const missions=[
    {site:'townhall',title:'I sensori della città',router:'R-MUN',goal:'divide',assigned:city+':/48',
      devices:[node('ufficio','PC Ufficio','192.168.81.21',LAN1,auto('91d4:0c7e:b35a:62f8')),
        node('sensore','Sensore parcheggi','192.168.82.45',LAN2,auto('2e6b:f813:47a0:9cd5'),undefined,'sensore.png'),
        {...node('server','Piattaforma sensori','203.0.113.45',WAN,{address:'2001:db8:f0:45::45',gateway:'2001:db8:f0:45::1'},'sensori.internet.test'),gateway:'203.0.113.1',remote:true}],
      far:{name:'Provider',hop:provider+'::1',peer:provider+'::2',knows:[city+':/48']},wanIp:'198.51.100.2',
      seedPorts:{[WAN]:provider+'::2/64'},
      question:'Dividi la rete IPv6 ricevuta dal provider: una parte agli uffici e una ai sensori.',
      addressText:'Fai in modo che il PC e il sensore ricevano da soli un indirizzo della propria rete.',
      routeText:'Apri a uffici e sensori la strada verso Internet in IPv6.',
      checks:[makeCheck('Il sensore invia i dati alla piattaforma.','sensore','http','server',6,true,'Dal Sensore parcheggi, verifica che la Piattaforma sensori risponda via HTTP in IPv6.'),
        makeCheck('Dagli uffici si raggiunge la piattaforma.','ufficio','icmp','server',6,true,'Dal PC Ufficio, verifica che la Piattaforma sensori risponda al ping in IPv6.'),
        makeCheck('Chi usa IPv4 lavora come prima.','ufficio','icmp','server',4,true,'Dal PC Ufficio, verifica che la Piattaforma sensori risponda al ping anche in IPv4.')],
      page:['Sensori di Borgo Est','Parcheggi liberi e traffico in tempo reale.'],
      story:'Il Municipio installa i sensori per parcheggi e traffico. Il provider ci ha dato una rete IPv6 intera. Dividila tra uffici e sensori e portali online. Quello che oggi usa IPv4 deve continuare a funzionare.',
      header:{doneLabel:'SENSORI ONLINE'},
      hint:'<p>La rete ricevuta è una /48, cioè i primi tre gruppi. Il quarto gruppo lo scegli tu: ogni valore diverso è una rete /64 pronta per una porta.</p><p>Ricorda che cosa serve al router per annunciare le reti. Il router del Municipio conosce le proprie reti, ma non sa ancora a chi consegnare il traffico per Internet.</p>',
      info:'Municipio · Reti IPv6',instruction:'Raggiungi il Municipio e porta online i sensori della città.',
      notice:['I sensori della città','Il provider ha assegnato al Municipio una rete IPv6. Dividila tra uffici e sensori e porta tutti online, senza fermare quello che usa IPv4.','Giorno 12 · 10:24']},
    {site:'rescue',title:'L’allarme che non arriva',router:'R-SOC',goal:'diagnosis',
      devices:[node('sala','PC Sala operativa','192.168.91.21',LAN1,fixed(rescue+'10','21')),
        node('server','Server allarmi','192.168.92.53',LAN2,fixed(rescue+'20','53'),'allarmi.vallenord.test'),
        {...node('sensore','Sensore fiume','192.168.93.45',WAN,fixed(rescue+'30','45'),undefined,'sensore.png'),remote:true}],
      far:{name:'R-FIUME',hop:rescue+'ff::2',peer:rescue+'ff::1',knows:['::/0']},
      seedPorts:{[LAN1]:rescue+'10::1/64',[LAN2]:rescue+'20::1/64',[WAN]:rescue+'ff::1/64'},seedRouting:true,
      seedRoutes:[[rescue+'3::/64',rescue+'ff::2']],
      question:'Controlla R-SOC e cerca perché gli allarmi si fermano solo in IPv6.',
      repairText:'Ripristina il collegamento IPv6 tra la Protezione civile e il sensore del fiume.',
      checks:[makeCheck('L’allarme del sensore arriva al server.','sensore','http','server',6,true,'Dal Sensore fiume, invia una richiesta HTTP in IPv6 al Server allarmi e verifica che risponda.'),
        makeCheck('La Sala operativa raggiunge il sensore.','sala','icmp','sensore',6,true,'Dal PC Sala operativa, verifica che il Sensore fiume risponda al ping in IPv6.'),
        makeCheck('Il collegamento IPv4 funziona ancora.','sala','icmp','sensore',4,true,'Dal PC Sala operativa, verifica che il Sensore fiume risponda al ping anche in IPv4.')],
      page:['Allarmi di Valle Nord','Livello del fiume e avvisi alla popolazione.'],
      story:'Il sensore del fiume manda gli allarmi in IPv6, ma alla Protezione civile non arriva niente. In IPv4 lo stesso sensore risponde. Il router R-FIUME è già stato controllato. Trova il guasto dall’altra parte.',
      header:{eyebrow:'GIORNO 12 · VALLE NORD',doneLabel:'ALLARMI RICEVUTI'},
      hint:'<p>Il PC e il server si parlano in IPv6, quindi il router inoltra il traffico. Prova dal PC verso il sensore e poi leggi la tabella di routing.</p><p>Confronta ogni rete della tabella con la scheda tecnica, gruppo per gruppo. Due indirizzi abbreviati possono sembrare uguali e non esserlo.</p>',
      info:'Protezione civile · Diagnosi IPv6',instruction:'Raggiungi la Protezione civile e fai arrivare gli allarmi del fiume.',
      notice:['L’allarme che non arriva','I sensori del Municipio sono online. Alla Protezione civile invece gli allarmi del fiume non arrivano più in IPv6, mentre in IPv4 tutto risponde. Trova il guasto.','Giorno 12 · 14:47']}
  ];
  // Capitolo 12: il temporale ha spento una porta e il router è ripartito con una rotta vecchia.
  const storm={...missions[0],title:'Sensori muti',goal:'storm',assigned:undefined,
    seedPorts:{[LAN1]:city+'10::1/64',[LAN2]:city+'20::1/64',[WAN]:provider+'::2/64'},seedRouting:true,seedOff:[LAN2],seedRoutes:[['::/0',provider+'::11']],
    story:'Il Municipio non riceve più niente dai sensori di parcheggi e traffico. Dagli uffici la piattaforma risponde ancora, ma soltanto in IPv4.',
    header:{doneLabel:'SENSORI ATTIVI'},
    hint:'<p>Confronta quello che riesce a fare il PC Ufficio con quello che riesce a fare il sensore. Il sensore ha un problema in più.</p><p>Leggi lo stato delle porte e poi la tabella di routing. Confronta ogni valore con la scheda tecnica.</p>',
    info:'Municipio',instruction:'Raggiungi il Municipio e recupera i dati dei sensori.'};

  // Lettura e scrittura degli indirizzi: internamente sono numeri a 128 bit.
  function parse(text){
    const value=String(text??'').trim().toLowerCase();
    if(!/^[0-9a-f:]+$/.test(value)||(value.match(/::/g)??[]).length>1||value.includes(':::'))return null;
    const [left,right]=value.split('::');
    const groups=part=>part?part.split(':'):[];
    const head=groups(left),tail=right===undefined?[]:groups(right);
    const missing=8-head.length-tail.length;
    if(right===undefined?missing!==0:missing<1)return null;
    const all=[...head,...Array(missing).fill('0'),...tail];
    return all.every(group=>/^[0-9a-f]{1,4}$/.test(group))?all.reduce((sum,group)=>sum*65536n+BigInt(parseInt(group,16)),0n):null;
  }
  const groupsOf=value=>Array.from({length:8},(_,index)=>Number((value>>BigInt((7-index)*16))&65535n));
  const full=value=>groupsOf(value).map(group=>group.toString(16).padStart(4,'0')).join(':');
  // Forma abbreviata: :: sostituisce la sequenza più lunga di almeno due gruppi a zero.
  function format(value){
    const groups=groupsOf(value);
    let best=[0,1];
    for(let start=0;start<8;start++){
      let length=0;
      while(start+length<8&&groups[start+length]===0)length++;
      if(length>best[1])best=[start,length];
    }
    const text=part=>part.map(group=>group.toString(16)).join(':');
    return best[1]<2?text(groups):text(groups.slice(0,best[0]))+'::'+text(groups.slice(best[0]+best[1]));
  }
  const networkOf=(value,length)=>length===0?0n:(value>>BigInt(128-length))<<BigInt(128-length);
  function parsePrefix(text){
    const match=/^([0-9a-f:]+)\/(\d{1,3})$/i.exec(text??'');
    const value=match&&parse(match[1]),length=Number(match?.[2]);
    return match&&value!==null&&length<=128?{value,length,network:networkOf(value,length)}:null;
  }
  const covers=(network,length,value)=>networkOf(value,length)===network;
  const shown=value=>format(value).toUpperCase();
  const linkLocal=port=>parse('fe80::c801:1ff:fe10:'+port.at(-1));
  const interfaceName=port=>'GigabitEthernet'+port.slice(2);

  function createLab(scenario){
    const lab={unicast:Boolean(scenario.seedRouting),ports:Object.fromEntries([LAN1,LAN2,WAN].map(port=>[port,{addresses:[],on:true}])),routes:[],neighbours:[],observed:{}};
    for(const [port,address] of Object.entries(scenario.seedPorts??{}))lab.ports[port].addresses.push(address);
    for(const port of scenario.seedOff??[])lab.ports[port].on=false;
    lab.routes=(scenario.seedRoutes??[]).map(([prefix,hop])=>({prefix,hop}));
    return lab;
  }
  const prepareLab=(scenario,saved)=>saved??createLab(scenario);
  const addressesOf=(lab,port)=>lab.ports[port].addresses.map(parsePrefix);
  const enabled=(lab,port)=>lab.ports[port].on&&(lab.ports[port].enable||lab.ports[port].addresses.length>0);
  const isLinkLocal=value=>covers(parse('fe80::'),10,value);
  // Prefisso /64 annunciato dal router sulla porta, o undefined.
  const announced=(lab,port)=>lab.unicast&&lab.ports[port].on?addressesOf(lab,port).find(({length})=>length===64):undefined;
  function address(lab,device){
    const {v6}=device;
    if(!v6.auto)return parse(v6.address);
    const prefix=announced(lab,device.port);
    return prefix?prefix.network+parse('::'+v6.id):null;
  }
  const localAddress=device=>parse('fe80::'+(device.v6.id??`${device.ip.split('.')[2]}:${device.ip.split('.')[3]}`));
  function gateway(lab,device){
    if(device.v6.auto)return announced(lab,device.port)?linkLocal(device.port):null;
    return parse(device.v6.gateway);
  }
  const ownsAddress=(lab,value)=>Object.keys(lab.ports).find(port=>lab.ports[port].on&&addressesOf(lab,port).some(entry=>entry.value===value));
  const reachesGateway=(lab,device)=>device.v6.auto?Boolean(announced(lab,device.port)):ownsAddress(lab,parse(device.v6.gateway))===device.port;
  // Reti conosciute dal router: quelle collegate e le rotte statiche con un next-hop raggiungibile.
  const connected=lab=>Object.keys(lab.ports).filter(port=>lab.ports[port].on).flatMap(port=>addressesOf(lab,port).map(({network,length})=>({network,length,port})));
  function table(lab){
    const direct=connected(lab);
    const statics=lab.routes.map(({prefix,hop})=>({...parsePrefix(prefix),hop:parse(hop),text:hop}))
      .map(route=>({...route,port:direct.find(({network,length})=>covers(network,length,route.hop))?.port})).filter(({port})=>port);
    return [...direct,...statics];
  }
  const lookup=(lab,value)=>table(lab).filter(({network,length})=>covers(network,length,value)).sort((a,b)=>b.length-a.length||Number(a.hop!==undefined)-Number(b.hop!==undefined))[0];
  // Consegna del router verso un dispositivo.
  function forwards(lab,scenario,device,value){
    const route=lookup(lab,value);
    if(!route||route.port!==device.port)return false;
    return device.remote?route.hop===parse(scenario.far.hop):route.hop===undefined;
  }
  // Il router vicino conosce la strada del ritorno solo per le reti di questa sede.
  const farReaches=(lab,scenario,value)=>ownsAddress(lab,parse(scenario.far.peer))===WAN&&scenario.far.knows.some(prefix=>{
    const {network,length}=parsePrefix(prefix);
    return covers(network,length,value);
  });
  const leaves=(lab,scenario,device,value)=>device.remote?farReaches(lab,scenario,value):reachesGateway(lab,device);
  function route6(lab,scenario,from,destination,service){
    const own=address(lab,from),tcp=service!=='icmp';
    if(destination===own||destination===localAddress(from))return {allowed:!tcp||Boolean(from.host),target:from,ttl:128};
    if(isLinkLocal(destination))return {allowed:!tcp&&!from.remote&&enabled(lab,from.port)&&destination===linkLocal(from.port),ttl:64};
    if(own===null)return {allowed:false,down:true};
    const target=scenario.devices.find(device=>address(lab,device)===destination);
    if(target){
      const works=lab.unicast&&leaves(lab,scenario,from,destination)&&forwards(lab,scenario,target,destination)
        &&leaves(lab,scenario,target,own)&&forwards(lab,scenario,from,own);
      return {allowed:Boolean(works)&&(!tcp||Boolean(target.host)),target,ttl:from.remote||target.remote?126:127};
    }
    if(ownsAddress(lab,destination))return {allowed:!tcp&&leaves(lab,scenario,from,destination)&&forwards(lab,scenario,from,own),ttl:from.remote?63:64};
    return {allowed:false};
  }
  const routerIp=(scenario,device)=>device.remote?scenario.wanIp??'192.168.99.1':device.gateway;
  // IPv4 è già configurato: ogni sede risponde finché le porte sono accese.
  function route4(lab,scenario,from,destination,service){
    const tcp=service!=='icmp',up=device=>lab.ports[device.port].on;
    if(destination===from.ip)return {allowed:!tcp||Boolean(from.host),target:from,ttl:128};
    const target=scenario.devices.find(device=>device.ip===destination);
    if(target)return {allowed:up(from)&&up(target)&&(!tcp||Boolean(target.host)),target,ttl:from.remote||target.remote?126:127};
    return {allowed:!tcp&&up(from)&&scenario.devices.some(device=>up(device)&&routerIp(scenario,device)===destination),ttl:255};
  }
  const observationKey=(pc,service,target,version)=>[pc,service,target,'v'+version].join('-');
  // destination è un testo: IPv4 oppure IPv6.
  function route(lab,scenario,from,destination,service){
    const value=parse(destination);
    return value===null?{...route4(lab,scenario,from,destination,service),version:4}:{...route6(lab,scenario,from,value,service),version:6};
  }
  function probe(lab,scenario,from,destination,service,record=true){
    const result=route(lab,scenario,from,destination,service);
    if(!record)return result;
    if(result.target)lab.observed[observationKey(from.id,service,result.target.id,result.version)]=result.allowed;
    if(result.version===6)for(const device of [from,result.target]){
      if(device&&!device.remote&&address(lab,device)!==null&&enabled(lab,device.port)&&!lab.neighbours.includes(device.id))lab.neighbours.push(device.id);
    }
    return result;
  }
  // Come fa un browser: prova prima IPv6 e, se non risponde, IPv4.
  function openByName(lab,scenario,from,service,record=true){
    const server=scenario.devices.find(device=>device.host),v6=address(lab,server);
    const first=v6===null||address(lab,from)===null?null:probe(lab,scenario,from,format(v6),service,record);
    return first?.allowed?first:probe(lab,scenario,from,server.ip,service,record);
  }

  const samePlan=(lab,scenario)=>Object.entries(scenario.plan).every(([port,text])=>{
    const wanted=parsePrefix(text);
    return lab.ports[port].on&&addressesOf(lab,port).some(({value,length})=>value===wanted.value&&length===wanted.length);
  });
  // Reti /64 scelte dal giocatore dentro quella ricevuta, diverse tra loro.
  function divided(lab,scenario){
    const assigned=parsePrefix(scenario.assigned);
    const own=[LAN1,LAN2].map(port=>addressesOf(lab,port).find(({network,length})=>length===64&&covers(assigned.network,assigned.length,network)));
    return own.every(Boolean)&&own[0].network!==own[1].network;
  }
  function results(lab,scenario){
    const steps=[];
    const {goal,devices}=scenario;
    const remote=devices.find(device=>device.remote);
    const seesRemote=remote&&lab.unicast&&forwards(lab,scenario,remote,parse(remote.v6.address));
    const announcedToAll=devices.filter(device=>device.v6.auto).every(device=>address(lab,device)!==null);
    if(goal==='address'||goal==='slaac')steps.push([samePlan(lab,scenario),scenario.question],[lab.unicast,scenario.routingText]);
    if(goal==='slaac')steps.push([announcedToAll&&devices.filter(device=>device.v6.auto).every(device=>lab.observed['ipconfig-'+device.id]),scenario.addressText]);
    if(goal==='route')steps.push([seesRemote,scenario.question]);
    if(goal==='divide')steps.push([divided(lab,scenario),scenario.question],[divided(lab,scenario)&&announcedToAll,scenario.addressText],[seesRemote,scenario.routeText]);
    if(goal==='diagnosis')steps.push([Boolean(lab.inspection),scenario.question],[seesRemote,scenario.repairText]);
    for(const check of scenario.checks){
      const from=devices.find(device=>device.id===check.pc),target=devices.find(device=>device.id===check.target);
      const value=check.version===6?address(lab,target):null;
      const now=check.version===4?route(lab,scenario,from,target.ip,check.service):value===null?{allowed:false}:route(lab,scenario,from,format(value),check.service);
      steps.push([now.allowed===check.allowed&&lab.observed[observationKey(check.pc,check.service,check.target,check.version)]===check.allowed,check.label,check.instruction??check.label]);
    }
    if(scenario.briefText)steps.push([Boolean(lab.observed.brief),scenario.briefText]);
    if(scenario.neighboursText)steps.push([Boolean(lab.observed.neighbours),scenario.neighboursText]);
    if(scenario.tableText)steps.push([Boolean(lab.observed.table),scenario.tableText]);
    return steps;
  }

  function showBrief(lab){
    return Object.entries(lab.ports).map(([port,{on}])=>[interfaceName(port).padEnd(23)+(on?'[up/up]':'[administratively down/down]'),
      ...(lab.ports[port].enable||lab.ports[port].addresses.length?['    '+shown(linkLocal(port)),...addressesOf(lab,port).map(({value})=>'    '+shown(value))]:['    unassigned'])].join('\n')).join('\n');
  }
  function showTable(lab,only){
    const rows=table(lab).sort((a,b)=>a.network<b.network?-1:a.network>b.network?1:a.length-b.length);
    const lines=rows.flatMap(route=>route.hop!==undefined
      ?(only==='connected'?[]:[`S   ${shown(route.network)}/${route.length} [1/0]`,'     via '+shown(route.hop)])
      :only==='static'?[]:[`C   ${shown(route.network)}/${route.length} [0/0]`,`     via ${interfaceName(route.port)}, directly connected`,
        ...(only?[]:addressesOf(lab,route.port).filter(({network,length})=>network===route.network&&length===route.length).flatMap(({value})=>
          [`L   ${shown(value)}/128 [0/0]`,`     via ${interfaceName(route.port)}, receive`]))]);
    const total=table(lab).length+connected(lab).length+1;
    return [`IPv6 Routing Table - default - ${total} entries`,'Codes: C - Connected, L - Local, S - Static',...lines,
      ...(only?[]:['L   FF00::/8 [0/0]','     via Null0, receive'])].join('\n');
  }
  const mac=(scenario,device)=>'0050.56a0.'+(scenario.devices.indexOf(device)*256+Number(device.ip.split('.')[3])).toString(16).padStart(4,'0');
  function showNeighbours(lab,scenario){
    const known=scenario.devices.filter(device=>lab.neighbours.includes(device.id)&&address(lab,device)!==null&&enabled(lab,device.port));
    if(!known.length)return '';
    return ['IPv6 Address                         Age Link-layer Addr State Interface',...known.map(device=>
      shown(address(lab,device)).padEnd(37)+'  0 '+mac(scenario,device)+'  REACH '+device.port.replace('gi','Gi'))].join('\n');
  }
  function showRunning(lab,scenario){
    return ['Building configuration...','!','hostname '+scenario.router,'!',...(lab.unicast?['ipv6 unicast-routing','!']:[]),
      ...scenario.devices.map(device=>({device,port:device.port})).flatMap(({device,port})=>['interface '+interfaceName(port),` ip address ${routerIp(scenario,device)} ${mask}`,
        ...lab.ports[port].addresses.map(text=>{const {value,length}=parsePrefix(text);return ` ipv6 address ${shown(value)}/${length}`;}),
        ...(lab.ports[port].enable?[' ipv6 enable']:[]),...(lab.ports[port].on?[]:[' shutdown']),'!']),
      ...lab.routes.map(({prefix,hop})=>{const {network,length}=parsePrefix(prefix);return `ipv6 route ${shown(network)}/${length} ${shown(parse(hop))}`;}),'!','end'].join('\n');
  }
  function pingFromRouter(lab,scenario,text){
    const value=parse(text);
    const target=value===null?scenario.devices.find(device=>device.ip===text):scenario.devices.find(device=>address(lab,device)===value);
    const own=value===null?scenario.devices.some(device=>routerIp(scenario,device)===text):Boolean(ownsAddress(lab,value));
    if(value===null&&acl.ipNumber(text)===null)return `% Unrecognized host or address, or protocol not running.`;
    let works=own;
    if(target)works=value===null?lab.ports[target.port].on:forwards(lab,scenario,target,value)&&(target.remote?ownsAddress(lab,parse(scenario.far.peer))===WAN:reachesGateway(lab,target)||target.v6.auto);
    if(!works&&value!==null&&!lookup(lab,value))return '% No valid route for destination';
    return [`Sending 5, 100-byte ICMP Echos to ${value===null?text:shown(value)}, timeout is 2 seconds:`,works?'!!!!!':'.....',
      works?'Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms':'Success rate is 0 percent (0/5)'].join('\n');
  }
  const unknown='% Comando non riconosciuto in questa modalità. Consulta Strumenti.';
  const incomplete='% Incomplete command.';
  const invalid='% Invalid input detected. Controlla indirizzo e prefisso.';
  function configurePort(lab,session,text){
    const ports=session.range??[session.port];
    const match=text.match(/^(no )?ipv6 address(?: (\S+)(?: (\S+))?)?$/);
    if(match){
      const [,remove,value,extra]=match;
      if(remove&&!value){
        for(const port of ports)lab.ports[port].addresses=[];
        return '';
      }
      if(!value)return incomplete;
      if(extra==='link-local'||extra)return '% In questo laboratorio l’indirizzo link-local lo crea il router.';
      if(!value.includes('/'))return parse(value)===null?invalid:incomplete;
      const entry=parsePrefix(value);
      if(!entry||entry.length===0)return invalid;
      const stored=format(entry.value)+'/'+entry.length;
      if(remove){
        if(!ports.some(port=>lab.ports[port].addresses.includes(stored)))return '% Indirizzo non trovato su questa porta.';
        for(const port of ports)lab.ports[port].addresses=lab.ports[port].addresses.filter(other=>other!==stored);
        return '';
      }
      if(isLinkLocal(entry.value)||covers(parse('ff00::'),8,entry.value))return invalid;
      for(const port of ports){
        const name=interfaceName(port);
        if(entry.length<127&&entry.value===entry.network)return `% ${shown(entry.value)}/${entry.length} should not be configured on ${name}, a subnet router anycast`;
        const clash=connectedAll(lab).find(other=>other.port!==port&&(covers(other.network,other.length,entry.network)||covers(entry.network,entry.length,other.network)));
        if(clash)return `% ${name}: Error: ${shown(entry.network)}/${entry.length} is overlapping with ${shown(clash.network)}/${clash.length} on ${interfaceName(clash.port)}`;
        if(!lab.ports[port].addresses.includes(stored))lab.ports[port].addresses.push(stored);
      }
      return '';
    }
    if(/^(?:no )?ipv6 enable$/.test(text)){
      for(const port of ports)lab.ports[port].enable=!text.startsWith('no ');
      return '';
    }
    if(/^(?:no )?shutdown$/.test(text)){
      for(const port of ports)lab.ports[port].on=text.startsWith('no ');
      return '';
    }
    return null;
  }
  const connectedAll=lab=>Object.keys(lab.ports).flatMap(port=>addressesOf(lab,port).map(({network,length})=>({network,length,port})));
  function configureGlobal(lab,text){
    if(/^(?:no )?ipv6 unicast-routing$/.test(text)){
      lab.unicast=!text.startsWith('no ');
      return '';
    }
    const match=text.match(/^(no )?ipv6 route(?: (\S+))?(?: (.+))?$/);
    if(!match)return null;
    const [,remove,target,rest]=match;
    if(!target)return incomplete;
    const prefix=parsePrefix(target);
    if(!prefix)return target.includes('/')||parse(target)===null?invalid:incomplete;
    // Si può indicare anche la porta di uscita prima del next-hop.
    const hopText=rest?.replace(/^(?:gi|gigabitethernet) ?0\/[0-2] ?/,'');
    const network=format(prefix.network)+'/'+prefix.length;
    const hop=hopText?parse(hopText):null;
    if(hopText&&hop===null)return invalid;
    if(remove){
      const kept=lab.routes.filter(route=>route.prefix!==network||(hop!==null&&route.hop!==format(hop)));
      if(kept.length===lab.routes.length)return '% No matching route to delete';
      lab.routes=kept;
      return '';
    }
    if(hop===null)return rest?'% Interface GigabitEthernet richiede anche il next-hop.':incomplete;
    if(prefix.value!==prefix.network)return invalid;
    if(ownsAddress(lab,hop))return '% Invalid next hop address (it\'s this router)';
    const route={prefix:network,hop:format(hop)};
    if(!lab.routes.some(other=>other.prefix===route.prefix&&other.hop===route.hop))lab.routes.push(route);
    return '';
  }
  function runRouter(lab,scenario,session,input,readOnly=false){
    const configMode=['global','interface'].includes(session.mode);
    const text=root.ReteZeroCli.normalize(input,configMode).toLowerCase();
    const command=configMode?text.replace(/^do /,''):text;
    const moved=acl.navigate(session,text);
    if(moved!==null)return moved;
    const observe=name=>{if(!readOnly)lab.observed[name]=true;};
    const inspect=()=>{if(!readOnly)lab.inspection=true;};
    if(command==='show ipv6 interface brief'){
      observe('brief');
      return showBrief(lab);
    }
    const detail=command.match(/^show ipv6 interface(?: (gi0\/[0-2]))?$/);
    if(detail)return (detail[1]?[detail[1]]:Object.keys(lab.ports)).filter(port=>detail[1]||enabled(lab,port)).map(port=>enabled(lab,port)
      ?[`${interfaceName(port)} is up, line protocol is up`,`  IPv6 is enabled, link-local address is ${shown(linkLocal(port))}`,'  Global unicast address(es):',
        ...addressesOf(lab,port).map(({value,network,length})=>`    ${shown(value)}, subnet is ${shown(network)}/${length}`)].join('\n'):'').filter(Boolean).join('\n');
    const routes=command.match(/^show ipv6 route(?: (static|connected))?$/);
    if(routes){
      inspect();
      if(lab.routes.length)observe('table');
      return showTable(lab,routes[1]);
    }
    if(command==='show ipv6 neighbors'){
      const output=showNeighbours(lab,scenario);
      if(scenario.devices.filter(device=>device.v6.auto).every(device=>output.includes(mac(scenario,device))))observe('neighbours');
      return output;
    }
    if(command==='show ip interface brief')return ['Interface              IP-Address      OK? Method Status                Protocol',
      ...scenario.devices.map(device=>interfaceName(device.port).padEnd(23)+routerIp(scenario,device).padEnd(16)+(lab.ports[device.port].on?'YES manual up                    up':'YES manual administratively down down'))].join('\n');
    if(command==='show running-config'){
      if(session.mode==='user')return '% Digita prima enable: show running-config richiede la modalità privilegiata.';
      inspect();
      return showRunning(lab,scenario);
    }
    const ping=command.match(/^ping(?: ipv6)? (\S+)$/);
    if(ping&&(!configMode||command!==text))return pingFromRouter(lab,scenario,ping[1]);
    if(readOnly)return scenario.site?'% Intervento completato. Puoi consultare la configurazione con show.'
      :'% Prova già superata. Puoi consultare la configurazione con show.';
    if(!configMode)return unknown;
    const reply=(session.mode==='interface'?configurePort(lab,session,text):null)??configureGlobal(lab,text);
    if(reply==='')lab.observed={};
    if(reply===null&&/^(?:no )?ipv6 (?:address|enable)/.test(text))return '% Seleziona prima una porta con interface.';
    return reply??unknown;
  }

  const pcHelp='Comandi disponibili: ipconfig, ping, curl, ftp, telnet, nslookup.';
  function showIpconfig(lab,device){
    const row=(label,value)=>'  '+label.padEnd(33,'.')+': '+value;
    const global=address(lab,device),router=gateway(lab,device);
    return ['FastEthernet0 Connection: (default port)','',row('Link-local IPv6 Address',format(localAddress(device))),row('IPv6 Address',global===null?'::':format(global)),
      row('IPv4 Address',device.ip),row('Subnet Mask',mask),row('Default Gateway',router===null?'::':format(router)),' '.repeat(37)+device.gateway].join('\n');
  }
  function runPc(lab,scenario,device,input,session,readOnly=false){
    // ping -6 e ping -4 sono accettati; senza opzione decide l’indirizzo.
    const wanted=/^ping\s+-([46])\s/i.exec(input.trim())?.[1];
    const request=acl.readPcCommand(input.trim().replace(/^(ping)\s+-[46]\s/i,'$1 ').replace(/\[([0-9a-f:]+)\]/i,'$1'));
    const {command,address:argument,port,host,service}=request;
    const server=scenario.devices.find(node=>node.host);
    if(command==='ipconfig'&&(!argument||['/all','/renew6'].includes(argument))&&!port){
      if(!readOnly&&address(lab,device)!==null)lab.observed['ipconfig-'+device.id]=true;
      return showIpconfig(lab,device);
    }
    if(command==='nslookup'&&host&&!port){
      const header=`Server:  [${device.gateway}]\nAddress: ${device.gateway}\n\n`;
      return header+(host===server.host?`Name:    ${host}\nAddresses: ${format(address(lab,server))}\n           ${server.ip}`:`*** [${device.gateway}] can't find ${host}: Non-existent domain`);
    }
    if(!/^(?:help|\?|ipconfig|ping|curl|ftp|telnet|nslookup)(?:\s|$)/i.test(input.trim()))return 'Comando non riconosciuto. '+pcHelp;
    if(!service||!host)return pcHelp;
    const literal=parse(host)!==null||acl.ipNumber(host)!==null;
    if(!literal&&host!==server.host)return service==='icmp'?`Ping request could not find host ${host}. Please check the name and try again.`:'Destinazione sconosciuta. Consulta la scheda tecnica.';
    const named=wanted==='4'||(wanted!=='6'&&address(lab,device)===null)?server.ip:format(address(lab,server));
    const destination=literal?(parse(host)===null?host:format(parse(host))):named;
    if(service==='icmp'){
      const result=route(lab,scenario,device,destination,service);
      if(result.down)return `Pinging ${destination} with 32 bytes of data:\n\n`+Array(4).fill('PING: transmit failed. General failure.').join('\n');
      const observed=lab.observed;
      return {destination,ttl:result.allowed?result.ttl:null,version:result.version,record(){
        if(!readOnly&&lab.observed===observed)probe(lab,scenario,device,destination,service);
      }};
    }
    const result=literal?probe(lab,scenario,device,destination,service,!readOnly):openByName(lab,scenario,device,service,!readOnly);
    return acl.serviceReply(request,{...(result.target??{}),ip:destination},result.allowed);
  }
  root.RZIpv6={title,intro,completion,lessons,missions,storm,createLab,prepareLab,results,runRouter,runPc,probe,openByName,parse,format,full,parsePrefix,
    address,gateway,routerIp,shown,mask,outsidePort:WAN};
})(globalThis);
