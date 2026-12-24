/* Reti Wi-Fi didattiche: access point, canali e reti separate, senza traffico di rete. */
(function(root){
  'use strict';
  const acl=root.RZAcl;
  const title='Senza fili';
  const intro=[title,'Borgo Est prepara un torneo al Centro sportivo e centinaia di persone vorranno collegarsi. Prima di andarci, esercitati al Galilei con access point, canali e reti separate.','Giorno 11 · 08:07'];
  const completion=['Tutti collegati','Il pubblico del torneo naviga senza arrivare ai PC della segreteria e le casse del Mercato non si scollegano più.','Giorno 11 · 18:12'];
  const RADIO='do0',WIRED='gi0',mask='255.255.255.0';
  const frequencies=Array.from({length:13},(_,index)=>2412+index*5);
  const wireless=(id,name,last,ssid,icon='pc.png')=>({id,name,last,ssid,port:RADIO,icon});
  const wired=(id,name,last,vlan,host)=>({id,name,last,vlan,port:WIRED,host});
  const makeCheck=(label,pc,service,target,allowed,instruction)=>({label,pc,service,target,allowed,instruction});
  const internet={id:'internet',name:'Portale Internet',ip:'203.0.113.53',host:'portale.internet.test'};
  const phone='telefono.png';
  const concepts={
    ap:['Che cosa fa un access point','Un access point (AP) collega i dispositivi senza fili alla rete cablata. Annuncia uno o più nomi di rete, gli SSID: sono quelli che vedi nell’elenco del telefono. Le onde radio escono dalle pareti, quindi chiunque sia vicino può captarle. Per questo la rete va protetta.'],
    ssid:['Crea la rete',[
      ['dot11 ssid <nome>','Dal prompt AP(config)# crea la rete e apre la sua configurazione.'],
      ['authentication open','Dal prompt AP(config-ssid)# accetta il primo contatto con i dispositivi.'],
      ['authentication key-management wpa version 2','Richiede la protezione WPA2.'],
      ['wpa-psk ascii <password>','Imposta la password della rete, da 8 a 63 caratteri.']
    ],'La password si controlla dopo il primo contatto. Maiuscole e minuscole contano, anche nel nome. WPA3 è la versione più recente. WPA2 con AES resta molto diffusa.'],
    radio:['Prepara la radio',[
      ['interface dot11radio 0','Dal prompt AP(config)# seleziona la radio a 2,4 GHz.'],
      ['encryption mode ciphers aes-ccm','Dal prompt AP(config-if)# cifra il traffico con AES.'],
      ['ssid <nome>','Trasmette la rete con questa radio.'],
      ['no shutdown','Accende la radio, che all’inizio è spenta.']
    ],'La rete esiste solo quando una radio accesa la trasmette.'],
    associations:['Controlla chi è collegato',[
      ['show dot11 associations','Dal prompt AP# elenca i dispositivi collegati.'],
      ['netsh wlan show interfaces','Dal terminale del PC (C:\\>) mostra rete, canale e protezione in uso.']
    ],'I dispositivi delle prove conoscono già nome e password. Si collegano da soli appena la rete è corretta e ricevono un indirizzo IP.'],
    channels:['I canali','La banda a 2,4 GHz è divisa in 13 canali. Sono così vicini che ognuno copre anche i due di fianco da entrambe le parti. Due access point vicini si disturbano se tra i loro canali ci sono meno di cinque posizioni. I pacchetti si perdono e vanno ripetuti.'],
    free:['I canali che non si toccano','Tre access point vicini possono lavorare insieme usando i canali 1, 6 e 11. Il terminale dell’AP indica spesso la frequenza al posto del numero.'],
    survey:['Ascolta prima di scegliere',[
      ['dot11 dot11radio 0 carrier busy','Dal prompt AP# misura quanto è occupata ogni frequenza.'],
      ['show dot11 carrier busy','Mostra il risultato della misura.']
    ],'Una percentuale alta indica che un altro access point sta trasmettendo lì vicino. Durante la misura i dispositivi si scollegano per qualche secondo.'],
    change:['Cambia canale',[
      ['channel <numero>','Dal prompt AP(config-if)# sposta la radio su un altro canale.'],
      ['show controllers dot11radio 0','Dal prompt AP# mostra frequenza e canale in uso.']
    ],'Con un disturbo il ping perde qualche risposta: il collegamento c’è, ma non è stabile.'],
    several:['Una radio, più reti','Un solo access point può annunciare più SSID. Chi si collega vede reti diverse, ma le onde passano dalla stessa radio. Per separarle davvero serve qualcosa anche sul cavo: le VLAN del Capitolo 03.'],
    vlan:['Assegna una VLAN alla rete',[
      ['dot11 ssid <nome>','Dal prompt AP(config)# apre la rete da configurare.'],
      ['vlan <numero>','Dal prompt AP(config-ssid)# assegna alla VLAN chi si collega a questa rete.']
    ],'Il traffico esce dal cavo con l’etichetta della sua VLAN, come su una porta trunk. L’indirizzo IP che il dispositivo riceve dipende dalla VLAN.'],
    cipher:['Una cifratura per ogni VLAN',[
      ['encryption vlan <numero> mode ciphers aes-ccm','Dal prompt AP(config-if)# cifra il traffico di quella VLAN.'],
      ['ssid <nome>','Trasmette anche questa rete con la radio.']
    ],'Se la VLAN di una rete non ha la sua cifratura, i dispositivi non si collegano.'],
    guests:['Gli ospiti restano fuori','La VLAN degli ospiti può andare su Internet, ma il router non la lascia passare verso le altre reti interne. Se una rete per gli ospiti finisce nella VLAN sbagliata, chi si collega si trova accanto ai PC del personale.']
  };
  const channelTable={headers:['Canale','Frequenza','Si tocca con'],rows:[['1','2412 MHz','da 2 a 5'],['6','2437 MHz','da 2 a 10'],['11','2462 MHz','da 7 a 13']]};
  const galilei={1:{name:'Galilei',net:'192.168.101.'}};
  const schoolNetwork={ssid:'GALILEI',key:'Aula-Galilei-26',use:'Aula e laboratorio'};
  const lessons=[
    {title:'La prima rete Wi-Fi',router:'AP-GALILEI',goal:'first',vlans:galilei,manage:1,networks:[schoolNetwork],
      devices:[wireless('aula','Portatile Aula',21,'GALILEI'),wireless('tablet','Tablet Laboratorio',22,'GALILEI',phone),wired('server','Server Galilei',53,1,'server.galilei.test')],
      question:'Sull’access point, crea la rete della scheda tecnica e proteggila con WPA2 e la sua password.',
      radioText:'Trasmetti la rete con la radio dell’access point, cifrata con AES.',
      checks:[makeCheck('Dal Portatile Aula, verifica che il Server Galilei risponda al ping.','aula','icmp','server',true),
        makeCheck('Dal Tablet Laboratorio, verifica che il Server Galilei risponda via HTTP.','tablet','http','server',true)],
      inspectText:'Sull’access point, visualizza i dispositivi collegati.',
      concepts:[concepts.ap,concepts.ssid,concepts.radio,concepts.associations],
      examples:[['Nell’elenco del telefono','','BIBLIOTECA','Nome tecnico','SSID','Rete'],
        ['Password della rete','AP(config-ssid)#','wpa-psk ascii Esempio-1','Protezione','WPA2'],
        ['Trasmetti la rete','AP(config-if)#','ssid BIBLIOTECA','Radio','no shutdown'],
        ['Rete in uso','C:\\>','netsh wlan show interfaces','Stato','connected']]},
    {title:'I canali',router:'AP-GALILEI',goal:'channel',seed:true,channel:6,vlans:galilei,manage:1,networks:[schoolNetwork],
      neighbours:[{channel:6,load:71}],
      devices:[wireless('aula','Portatile Aula',21,'GALILEI'),wireless('tablet','Tablet Laboratorio',22,'GALILEI',phone),wired('server','Server Galilei',53,1,'server.galilei.test')],
      question:'Nel laboratorio il Wi-Fi perde pacchetti. Dall’access point, misura quanto sono occupate le frequenze.',
      channelText:'Sposta la radio su un canale che non si sovrapponga a quello dell’altro access point.',
      checks:[makeCheck('Dal Portatile Aula, verifica che il Server Galilei risponda a tutti i ping.','aula','icmp','server',true),
        makeCheck('Dal Tablet Laboratorio, verifica che il Server Galilei risponda via HTTP.','tablet','http','server',true)],
      concepts:[concepts.channels,concepts.free,concepts.survey,concepts.change],
      examples:[['Due access point vicini','','1 e 3','Canali 1 e 6','Nessun disturbo','Si disturbano'],channelTable,
        ['Una misura','AP#','show dot11 carrier busy','Vicino a 2437 MHz','Canale 6 occupato'],
        ['Nuovo canale','AP(config-if)#','channel 1','Frequenza','2412 MHz']]},
    {title:'Personale e ospiti',router:'AP-GALILEI',goal:'guests',seed:true,channel:6,manage:10,
      vlans:{10:{name:'Personale',net:'192.168.110.'},20:{name:'Ospiti',net:'192.168.120.',guest:true}},
      networks:[{ssid:'PERSONALE',key:'Docenti-Galilei-26',vlan:10,use:'Personale'},{ssid:'OSPITI',key:'Benvenuti-26',vlan:20,use:'Ospiti'}],
      devices:[wireless('docente','Portatile Docente',21,'PERSONALE'),wireless('ospite','Telefono Ospite',31,'OSPITI',phone),wired('server','Server Galilei',53,10,'server.galilei.test')],internet,
      question:'Sull’access point, aggiungi la rete degli ospiti con la password e la VLAN della scheda tecnica.',
      radioText:'Trasmetti anche la rete degli ospiti, con la cifratura per la sua VLAN.',
      checks:[makeCheck('Dal Telefono Ospite, verifica che il Portale Internet risponda al ping.','ospite','icmp','internet',true),
        makeCheck('Dal Telefono Ospite, prova il ping verso il Server Galilei e verifica che le richieste scadano.','ospite','icmp','server',false),
        makeCheck('Dal Portatile Docente, verifica che il Server Galilei risponda via HTTP.','docente','http','server',true)],
      concepts:[concepts.several,concepts.vlan,concepts.cipher,concepts.guests],
      examples:[['Stesso access point','','UFFICIO','Rete 2','VISITATORI','Rete 1'],
        ['Rete degli ospiti','AP(config-ssid)#','vlan 30','Etichetta sul cavo','VLAN 30'],
        ['Cifratura','AP(config-if)#','encryption vlan 30 mode ciphers aes-ccm','Vale per','VLAN 30'],
        ['Dalla VLAN ospiti','','Raggiungibile','Server interno','Bloccato','Internet']]}
  ];
  const missions=[
    {site:'sports-centre',title:'La rete del torneo',router:'AP-SPORT',goal:'guests',field:true,seed:true,channel:1,manage:10,
      vlans:{10:{name:'Segreteria',net:'192.168.160.'},20:{name:'Pubblico',net:'192.168.170.',guest:true}},
      networks:[{ssid:'SEGRETERIA',key:'Arbitri-Borgo-26',vlan:10,use:'Personale'},{ssid:'TORNEO',key:'Forza-Borgo-Est',vlan:20,use:'Pubblico'}],
      devices:[wireless('pubblico','Telefono Pubblico',87,'TORNEO',phone),wireless('arbitri','Portatile Arbitri',21,'SEGRETERIA'),{...wired('server','PC Segreteria',53,10,'segreteria.vallenord.test'),icon:'pc.png'}],internet,
      question:'Prepara la rete Wi-Fi del pubblico con i dati della scheda tecnica.',
      radioText:'Fai arrivare la rete del pubblico ai telefoni degli spettatori.',
      checks:[makeCheck('Il pubblico naviga su Internet.','pubblico','icmp','internet',true,'Dal Telefono Pubblico, verifica che il Portale Internet risponda al ping.'),
        makeCheck('Il pubblico non raggiunge la segreteria.','pubblico','icmp','server',false,'Dal Telefono Pubblico, prova il ping verso il PC Segreteria e verifica che le richieste scadano.'),
        makeCheck('Gli arbitri aprono ancora il calendario delle gare.','arbitri','http','server',true,'Dal Portatile Arbitri, apri via HTTP il calendario sul PC Segreteria. Puoi usare il Browser in Servizi.')],
      page:['Torneo di Borgo Est','Calendario delle gare e turni degli arbitri.'],
      story:'Oggi al Centro sportivo arrivano centinaia di spettatori e tutti vogliono collegarsi. Dai al pubblico una rete per navigare. I PC della segreteria devono restare fuori dalla sua portata e gli arbitri devono poter lavorare.',
      header:{doneLabel:'PUBBLICO ONLINE'},
      hint:'<p>La rete della segreteria funziona già sullo stesso access point. Guarda come è fatta nella configurazione e che cosa la collega alla sua VLAN.</p><p>Per una seconda rete protetta non basta il nome: anche la radio deve sapere come cifrare il traffico della nuova VLAN.</p>',
      info:'Centro sportivo · Wi-Fi',instruction:'Raggiungi il Centro sportivo e prepara la rete del torneo.',
      notice:['La rete del torneo','Il pubblico sta arrivando al Centro sportivo. Prepara una rete Wi-Fi per gli spettatori, senza che possano raggiungere i PC della segreteria.','Giorno 11 · 10:38']},
    {site:'market',title:'Le casse che si scollegano',router:'AP-MERCATO',goal:'market',field:true,seed:true,channel:3,manage:10,
      vlans:{10:{name:'Pagamenti',net:'192.168.180.'},20:{name:'Clienti',net:'192.168.190.',guest:true}},
      networks:[{ssid:'CASSE',key:'Casse-Mercato-26',vlan:10,use:'Pagamenti'},{ssid:'MERCATO',key:'Spesa-Borgo-Est',vlan:20,use:'Clienti',seedVlan:10}],
      neighbours:[{channel:1,load:58},{channel:6,load:74}],
      devices:[wireless('cassa','Cassa 1',21,'CASSE'),wireless('cliente','Telefono Cliente',64,'MERCATO',phone),wired('server','Server pagamenti',53,10,'pagamenti.vallenord.test')],internet,
      question:'Controlla AP-MERCATO e cerca che cosa disturba le casse.',
      channelText:'Rendi di nuovo stabile il collegamento delle casse.',
      guestText:'Tieni i telefoni dei clienti fuori dalla rete dei pagamenti, senza togliere loro Internet.',
      checks:[makeCheck('La cassa riceve tutte le risposte dal server.','cassa','icmp','server',true,'Dalla Cassa 1, verifica che il Server pagamenti risponda a tutti i ping.'),
        makeCheck('La cassa apre il servizio dei pagamenti.','cassa','http','server',true,'Dalla Cassa 1, apri via HTTP il servizio sul Server pagamenti. Puoi usare il Browser in Servizi.'),
        makeCheck('I clienti navigano su Internet.','cliente','icmp','internet',true,'Dal Telefono Cliente, verifica che il Portale Internet risponda al ping.'),
        makeCheck('I clienti non raggiungono i pagamenti.','cliente','icmp','server',false,'Dal Telefono Cliente, prova il ping verso il Server pagamenti e verifica che le richieste scadano.')],
      page:['Pagamenti del Mercato','Servizio attivo per le casse.'],
      story:'Finita la gara, la folla si è spostata al Mercato. Da allora le casse perdono il collegamento e i pagamenti si interrompono. Qualcuno ha anche visto il server dei pagamenti dal proprio telefono. Trova le cause e rimedia.',
      header:{doneLabel:'PAGAMENTI STABILI'},
      hint:'<p>Le casse sono collegate, ma perdono pacchetti. Attorno al Mercato trasmettono altri access point: misura le frequenze e confrontale con quella in uso.</p><p>Per i telefoni confronta le due reti nella configurazione con la scheda tecnica. L’indirizzo IP ricevuto dal Telefono Cliente è un buon indizio.</p>',
      info:'Mercato · Diagnosi Wi-Fi',instruction:'Raggiungi il Mercato di Borgo Est e fai tornare stabili le casse.',
      notice:['Le casse che si scollegano','La rete del torneo funziona. Ora la folla è al Mercato e le casse perdono il collegamento di continuo. Scopri che cosa le disturba e riportale online.','Giorno 11 · 15:21']}
  ];
  // Capitolo 12: dopo il temporale l’access point è ripartito con una configurazione vecchia.
  const storm={...missions[1],title:'Casse ferme',goal:'storm',channel:11,neighbours:[{channel:1,load:41},{channel:6,load:52}],seedOff:true,
    networks:[{...missions[1].networks[0],seedVlan:20},{...missions[1].networks[1],seedVlan:20}],
    checks:[makeCheck('La cassa apre il servizio dei pagamenti.','cassa','http','server',true,'Dalla Cassa 1, apri via HTTP il servizio sul Server pagamenti.'),
      makeCheck('I clienti navigano su Internet.','cliente','icmp','internet',true,'Dal Telefono Cliente, verifica che il Portale Internet risponda al ping.'),
      makeCheck('I clienti non raggiungono i pagamenti.','cliente','icmp','server',false,'Dal Telefono Cliente, prova il ping verso il Server pagamenti e verifica che le richieste scadano.')],
    story:'Al Mercato è mancata la corrente per qualche minuto. Da allora le casse non incassano e nessuno trova più il Wi-Fi.',
    header:{doneLabel:'CASSE RIPARTITE'},
    hint:'<p>Parti dai dispositivi: sono collegati a una rete? Se non vedono niente, il problema è prima della password.</p><p>Quando la cassa è di nuovo collegata, guarda quale indirizzo riceve e confrontalo con la scheda tecnica.</p>',
    info:'Mercato di Borgo Est',instruction:'Raggiungi il Mercato e fai ripartire le casse.'};

  const {ipNumber}=acl;
  function createLab(scenario){
    const lab={ssids:{},radio:{on:false,channel:6,ssids:[],ciphers:{}},observed:{}};
    if(!scenario.seed)return lab;
    lab.radio.on=!scenario.seedOff;
    lab.radio.channel=scenario.channel;
    // Nelle prove con gli ospiti la seconda rete è da creare.
    for(const {ssid,key,vlan,seedVlan} of scenario.goal==='guests'?scenario.networks.slice(0,1):scenario.networks){
      lab.ssids[ssid]={vlan:seedVlan??vlan??null,open:true,wpa:2,key};
      lab.radio.ssids.push(ssid);
      lab.radio.ciphers[vlan??0]='aes-ccm';
    }
    return lab;
  }
  const prepareLab=(scenario,saved)=>saved??createLab(scenario);
  const lanOf=(scenario,vlan)=>scenario.vlans[vlan??1]??null;
  const gatewayOf=lan=>lan.net+'254';
  const manageIp=scenario=>scenario.vlans[scenario.manage].net+'250';
  const protectedBy=(scenario,name)=>scenario.networks.find(({ssid})=>ssid===name)?.key;

  // Rete a cui il dispositivo è collegato, o null se non riesce a collegarsi.
  function link(lab,scenario,device){
    if(device.port===WIRED)return {vlan:device.vlan};
    const {radio}=lab;
    const network=radio.on&&radio.ssids.includes(device.ssid)&&Object.hasOwn(lab.ssids,device.ssid)?lab.ssids[device.ssid]:null;
    if(!network?.open||network.wpa!==2||network.key!==protectedBy(scenario,device.ssid))return null;
    return radio.ciphers[network.vlan??0]==='aes-ccm'?{vlan:network.vlan??1}:null;
  }
  function address(lab,scenario,device){
    const lan=lanOf(scenario,link(lab,scenario,device)?.vlan??NaN);
    return lan?lan.net+device.last:null;
  }
  // Due canali a meno di cinque posizioni si sovrappongono.
  const disturbed=(lab,scenario)=>(scenario.neighbours??[]).some(({channel})=>Math.abs(channel-lab.radio.channel)<5);
  function route(lab,scenario,from,destination,service){
    const connection=link(lab,scenario,from),own=address(lab,scenario,from);
    if(!own)return {allowed:false,down:true};
    const tcp=service!=='icmp';
    const lan=lanOf(scenario,connection.vlan);
    if(destination===own)return {allowed:!tcp||Boolean(from.host),target:from,ttl:128};
    const target=scenario.devices.find(device=>address(lab,scenario,device)===destination);
    const result={allowed:false,target};
    if(target){
      const other=link(lab,scenario,target).vlan;
      const separated=other!==connection.vlan&&(lan.guest||lanOf(scenario,other).guest);
      Object.assign(result,{allowed:!separated&&(!tcp||Boolean(target.host)),ttl:other===connection.vlan?128:127});
    }else if(destination===gatewayOf(lan))Object.assign(result,{allowed:!tcp,ttl:255});
    else if(destination===manageIp(scenario))Object.assign(result,{allowed:!tcp&&!lan.guest,ttl:255});
    else if(destination===scenario.internet?.ip)Object.assign(result,{allowed:service==='icmp'||service==='http',target:scenario.internet,ttl:126});
    const overAir=from.port===RADIO||target?.port===RADIO;
    if(result.allowed&&overAir&&disturbed(lab,scenario)){
      result.unstable=true;
      if(tcp)result.allowed=false;
    }
    return result;
  }
  const targetOf=(lab,scenario,id)=>id==='internet'?scenario.internet.ip:address(lab,scenario,scenario.devices.find(device=>device.id===id));
  const observationKey=(pc,service,target)=>pc+'-'+service+'-'+target;
  const succeeds=result=>result.allowed&&!result.unstable;
  function probe(lab,scenario,from,destination,service,record=true){
    const result=route(lab,scenario,from,destination,service);
    if(record&&!result.down&&result.target)lab.observed[observationKey(from.id,service,result.target.id)]=succeeds(result);
    return result;
  }
  const networkReady=(lab,scenario,{ssid,key,vlan=null})=>{
    const network=Object.hasOwn(lab.ssids,ssid)?lab.ssids[ssid]:null;
    return Boolean(network?.open)&&network.wpa===2&&network.key===key&&(network.vlan??null)===vlan;
  };
  const onAir=(lab,{ssid,vlan})=>lab.radio.on&&lab.radio.ssids.includes(ssid)&&lab.radio.ciphers[vlan??0]==='aes-ccm';
  function results(lab,scenario){
    const steps=[];
    const {goal,networks}=scenario;
    const all=networks.every(network=>networkReady(lab,scenario,network)&&onAir(lab,network));
    if(goal==='first'||goal==='guests')steps.push(
      [networkReady(lab,scenario,networks.at(-1)),scenario.question],
      [all,scenario.radioText]);
    if(goal==='channel')steps.push([Boolean(lab.survey),scenario.question],[lab.radio.on&&!disturbed(lab,scenario),scenario.channelText]);
    if(goal==='market')steps.push(
      [Boolean(lab.inspection||lab.survey),scenario.question],
      [onAir(lab,networks[0])&&!disturbed(lab,scenario),scenario.channelText],
      [all,scenario.guestText]);
    for(const check of scenario.checks){
      const from=scenario.devices.find(device=>device.id===check.pc);
      const destination=targetOf(lab,scenario,check.target);
      const now=destination?route(lab,scenario,from,destination,check.service):{down:true};
      steps.push([!now.down&&succeeds(now)===check.allowed&&lab.observed[observationKey(check.pc,check.service,check.target)]===check.allowed,
        check.label,check.instruction??check.label]);
    }
    if(scenario.inspectText)steps.push([Boolean(lab.observed.associations),scenario.inspectText]);
    return steps;
  }

  const routerPrompt=(session,name)=>name+({user:'>',exec:'#',global:'(config)#',ssid:'(config-ssid)#',interface:'(config-if)#'}[session.mode]??'>');
  // Passa da una modalità dell’access point all’altra; null se il comando è un altro.
  function navigate(lab,session,raw,text,readOnly){
    const configuring=['global','ssid','interface'].includes(session.mode);
    if(text==='enable'&&session.mode==='user')session.mode='exec';
    else if(text==='disable'&&session.mode==='exec')session.mode='user';
    else if(text==='configure terminal'&&session.mode==='exec')session.mode='global';
    else if(text==='end'&&configuring)session.mode='exec';
    else if(text==='exit')session.mode=({interface:'global',ssid:'global',global:'exec',exec:'user'})[session.mode]??'user';
    else if(configuring){
      const name=raw.match(/^dot11 ssid (\S{1,32})$/i)?.[1];
      const iface=text.match(/^interface (do0|gi0)$/)?.[1];
      if(name){
        if(!Object.hasOwn(lab.ssids,name)){
          if(readOnly)return null;
          lab.ssids[name]={vlan:null,open:false,wpa:0,key:null};
          lab.observed={};
        }
        Object.assign(session,{mode:'ssid',ssid:name});
      }else if(iface)Object.assign(session,{mode:'interface',port:iface});
      else return null;
    }else return null;
    return '';
  }
  const mac=device=>'0040.96a1.'+device.last.toString(16).padStart(4,'0');
  function showAssociations(lab,scenario){
    const groups=lab.radio.ssids.map(ssid=>[ssid,scenario.devices.filter(device=>device.ssid===ssid&&link(lab,scenario,device))]).filter(([,clients])=>clients.length);
    if(!groups.length)return '';
    return ['802.11 Client Stations on Dot11Radio0:',...groups.flatMap(([ssid,clients])=>['',`SSID [${ssid}] :`,'','MAC Address    IP address      Name                 State',
      ...clients.map(device=>mac(device).padEnd(15)+(address(lab,scenario,device)??'0.0.0.0').padEnd(16)+device.name.padEnd(21)+'Assoc')])].join('\n');
  }
  // Occupazione di ogni frequenza dovuta agli access point vicini.
  function showCarrier(lab,scenario){
    if(!lab.survey)return '';
    return ['Frequency  Carrier Busy %','---------  --------------',...frequencies.map((frequency,index)=>{
      const busy=(scenario.neighbours??[]).reduce((sum,{channel,load})=>sum+load*Math.max(0,1-Math.abs(channel-index-1)/5),2+index%3);
      return String(frequency).padEnd(14)+Math.min(99,Math.round(busy));
    })].join('\n');
  }
  const showController=({radio})=>['interface Dot11Radio0','Radio 2.4GHz',radio.on?`Current Frequency: ${frequencies[radio.channel-1]} MHz  Channel ${radio.channel}`
    :`Configured Frequency: ${frequencies[radio.channel-1]} MHz  Channel ${radio.channel}  (radio disabled)`].join('\n');
  // La configurazione mostra la password in forma cifrata.
  const masked=text=>[...text].map((char,index)=>((char.codePointAt(0)*7+index*13+29)&255).toString(16).padStart(2,'0').toUpperCase()).join('');
  function showRunning(lab,scenario){
    const tagged=Object.keys(scenario.vlans).filter(id=>id!=='1');
    const sub=name=>tagged.flatMap(id=>[`interface ${name}.${id}`,' encapsulation dot1Q '+id,' bridge-group '+id,'!']);
    return ['Building configuration...','!','hostname '+scenario.router,'!',
      ...Object.entries(lab.ssids).flatMap(([name,{vlan,open,wpa,key}])=>['dot11 ssid '+name,...(vlan?['   vlan '+vlan]:[]),...(open?['   authentication open']:[]),
        ...(wpa?['   authentication key-management wpa'+(wpa===2?' version 2':'')]:[]),...(key?['   wpa-psk ascii 7 '+masked(key)]:[]),'!']),
      'interface Dot11Radio0',' no ip address',
      ...Object.entries(lab.radio.ciphers).map(([id,cipher])=>` encryption ${id==='0'?'':`vlan ${id} `}mode ciphers ${cipher}`),
      ...lab.radio.ssids.map(name=>' ssid '+name),' channel '+frequencies[lab.radio.channel-1],' station-role root',...(lab.radio.on?[]:[' shutdown']),'!',
      ...sub('Dot11Radio0'),'interface GigabitEthernet0',' no ip address','!',...sub('GigabitEthernet0'),
      'interface BVI1',` ip address ${manageIp(scenario)} ${mask}`,'!','end'].join('\n');
  }
  const unknown='% Comando non riconosciuto in questa modalità. Consulta Strumenti.';
  function configureSsid(lab,session,raw,text){
    const network=lab.ssids[session.ssid];
    const vlan=text.match(/^vlan (\d+)$/),key=raw.match(/^wpa-psk ascii (?:0 )?(\S+)$/i),wpa=text.match(/^authentication key-management wpa(?: version ([12]))?$/);
    if(vlan){
      const id=Number(vlan[1]);
      if(id<1||id>4094)return '% Numero di VLAN non valido.';
      network.vlan=id;
    }else if(text==='no vlan'||/^no vlan \d+$/.test(text))network.vlan=null;
    else if(text==='authentication open')network.open=true;
    else if(text==='no authentication open')network.open=false;
    else if(wpa)network.wpa=wpa[1]==='2'?2:1;
    else if(/^no authentication key-management/.test(text))network.wpa=0;
    else if(key){
      if(key[1].length<8||key[1].length>63)return '% La password deve avere da 8 a 63 caratteri.';
      network.key=key[1];
    }else if(/^no wpa-psk/.test(text))network.key=null;
    else if(/^(?:mbssid )?guest-mode$/.test(text))return '';
    else return null;
    return '';
  }
  function configureRadio(lab,raw,text){
    const {radio}=lab;
    const cipher=text.match(/^(no )?encryption (?:vlan (\d+) )?mode ciphers ?(aes-ccm|tkip)?$/),name=raw.match(/^(no )?ssid (\S+)$/i),channel=text.match(/^channel (\d+)$/);
    if(cipher){
      const id=Number(cipher[2]??0);
      if(cipher[1])delete radio.ciphers[id];
      else if(cipher[3])radio.ciphers[id]=cipher[3];
      else return '% Incomplete command.';
    }else if(name){
      if(name[1])radio.ssids=radio.ssids.filter(ssid=>ssid!==name[2]);
      else if(!Object.hasOwn(lab.ssids,name[2]))return '% Crea prima la rete con dot11 ssid. Maiuscole e minuscole contano.';
      else if(!radio.ssids.includes(name[2]))radio.ssids.push(name[2]);
    }else if(channel){
      const value=Number(channel[1]),number=frequencies.includes(value)?frequencies.indexOf(value)+1:value;
      if(number<1||number>13)return '% Canale non valido. A 2,4 GHz i canali vanno da 1 a 13.';
      radio.channel=number;
    }else if(text==='no shutdown')radio.on=true;
    else if(text==='shutdown')radio.on=false;
    else if(/^(?:mbssid|station-role root)$/.test(text))return '';
    else return null;
    return '';
  }
  function runRouter(lab,scenario,session,input,readOnly=false){
    const configMode=['global','ssid','interface'].includes(session.mode);
    const raw=root.ReteZeroCli.normalize(input,configMode);
    const text=raw.toLowerCase();
    const command=configMode?text.replace(/^do /,''):text;
    const privileged=session.mode!=='user';
    const moved=navigate(lab,session,raw,text,readOnly);
    if(moved!==null)return moved;
    if(command==='show dot11 associations'){
      const output=showAssociations(lab,scenario);
      if(output&&!readOnly)lab.observed.associations=true;
      return output;
    }
    if(command==='show dot11 carrier busy')return showCarrier(lab,scenario);
    if(command==='show controllers dot11radio 0'||command==='show controllers do0')return showController(lab);
    if(/^show interfaces (?:do0|gi0)$/.test(command)){
      const up=command.endsWith('gi0')||lab.radio.on;
      return (command.endsWith('gi0')?'GigabitEthernet0':'Dot11Radio0')+(up?' is up, line protocol is up':' is administratively down, line protocol is down');
    }
    if(command==='show ip interface brief'){
      const row=(name,ip,up)=>name.padEnd(23)+ip.padEnd(16)+'YES '+(up?'manual up                    up':'unset  administratively down down');
      return ['Interface              IP-Address      OK? Method Status                Protocol',row('BVI1',manageIp(scenario),true),row('Dot11Radio0','unassigned',lab.radio.on),row('GigabitEthernet0','unassigned',true)].join('\n');
    }
    if(command==='show running-config'){
      if(!privileged)return '% Digita prima enable: show running-config richiede la modalità privilegiata.';
      if(!readOnly)lab.inspection=true;
      return showRunning(lab,scenario);
    }
    if(readOnly)return scenario.site?'% Intervento completato. Puoi consultare la configurazione con show.'
      :'% Prova già superata. Puoi consultare la configurazione con show.';
    if(/^dot11 (?:do0|dot11radio 0) carrier busy$/.test(command)&&(session.mode==='exec'||(configMode&&command!==text))){
      if(!lab.radio.on)return '% La radio è spenta.';
      lab.survey=true;
      return '';
    }
    let reply=null;
    if(session.mode==='ssid')reply=configureSsid(lab,session,raw,text);
    else if(session.mode==='interface')reply=session.port===RADIO?configureRadio(lab,raw,text):text==='no shutdown'?'':null;
    const removed=configMode&&reply===null?raw.match(/^no dot11 ssid (\S+)$/i):null;
    if(removed){
      if(!Object.hasOwn(lab.ssids,removed[1]))return '% Rete non trovata.';
      delete lab.ssids[removed[1]];
      lab.radio.ssids=lab.radio.ssids.filter(ssid=>ssid!==removed[1]);
      if(session.mode==='ssid'&&session.ssid===removed[1])session.mode='global';
      reply='';
    }
    if(reply===''){lab.observed={};return '';}
    return reply??unknown;
  }

  const pcHelp='Comandi disponibili: ipconfig, netsh wlan, ping, curl, ftp, telnet, nslookup.';
  function wlan(lab,scenario,device,input){
    if(device.port!==RADIO)return 'There is no wireless interface on the system.';
    const words=input.trim().split(/\s+/),action=words.slice(2).join(' ').toLowerCase();
    const connected=link(lab,scenario,device);
    if(/^show int(?:erfaces?)?$/.test(action)){
      const row=(label,value)=>'    '+label.padEnd(23)+': '+value;
      return ['There is 1 interface on the system:','',row('Name','Wi-Fi'),row('Physical address',mac(device)),row('State',connected?'connected':'disconnected'),
        ...(connected?[row('SSID',device.ssid),row('Radio type','802.11n'),row('Authentication','WPA2-Personal'),row('Cipher','CCMP'),row('Channel',lab.radio.channel)]:[])].join('\n');
    }
    if(/^show net(?:works?)?$/.test(action)){
      const visible=lab.radio.on?lab.radio.ssids.filter(name=>Object.hasOwn(lab.ssids,name)):[];
      return ['Interface name : Wi-Fi',`There are ${visible.length} networks currently visible.`,...visible.flatMap((name,index)=>['',`SSID ${index+1} : ${name}`,
        '    Authentication          : '+(['Open','WPA-Personal','WPA2-Personal'][lab.ssids[name].wpa])])].join('\n');
    }
    if(/^show prof(?:iles?)?$/.test(action))return 'User profiles\n-------------\n    All User Profile     : '+device.ssid;
    const name=words.slice(2).join(' ').match(/^connect (?:name=)?"?([^"]+)"?$/i)?.[1];
    if(name)return name!==device.ssid?`There is no profile "${name}" assigned to the specified interface.`
      :connected?'Connection request was completed successfully.':`The network specified by profile "${name}" is not available to connect.`;
    return 'Uso: netsh wlan show interfaces, show networks, show profiles oppure connect name=<rete>.';
  }
  function runPc(lab,scenario,device,input,session,readOnly=false){
    if(/^netsh(?:\s|$)/i.test(input.trim()))return /^netsh\s+wlan(?:\s|$)/i.test(input.trim())?wlan(lab,scenario,device,input):pcHelp;
    const request=acl.readPcCommand(input);
    const {command,address:argument,port,host,service}=request;
    const own=address(lab,scenario,device);
    const lan=own&&lanOf(scenario,link(lab,scenario,device).vlan);
    const server=scenario.devices.find(node=>node.host);
    if(command==='ipconfig'&&(!argument||['/all','/renew'].includes(argument))&&!port)
      return RZAppServices.formatIpconfig(own??'0.0.0.0',own?mask:'0.0.0.0',own?gatewayOf(lan):'0.0.0.0',argument==='/all'&&own?gatewayOf(lan):undefined);
    const lookup=name=>!own?undefined:name===server.host?address(lab,scenario,server):name===scenario.internet?.host?scenario.internet.ip:undefined;
    if(command==='nslookup'&&host&&!port)return RZAppServices.formatNslookup(host,{address:lookup(host)},own?gatewayOf(lan):'0.0.0.0',Boolean(own));
    if(!/^(?:help|\?|ipconfig|ping|curl|ftp|telnet|nslookup)(?:\s|$)/i.test(input.trim()))return 'Comando non riconosciuto. '+pcHelp;
    if(!service||!host)return pcHelp;
    const destination=ipNumber(host)===null?lookup(host):host;
    if(!destination)return service==='icmp'?`Ping request could not find host ${host}. Please check the name and try again.`:'Destinazione sconosciuta. Consulta la scheda tecnica.';
    if(service==='icmp'){
      const result=route(lab,scenario,device,destination,service);
      if(result.down)return `Pinging ${destination} with 32 bytes of data:\n\n`+Array(4).fill('PING: transmit failed. General failure.').join('\n');
      const observed=lab.observed;
      return {destination,ttl:result.allowed?result.ttl:null,lost:result.unstable?[1,2]:[],record(){
        if(!readOnly&&lab.observed===observed)probe(lab,scenario,device,destination,service);
      }};
    }
    const result=probe(lab,scenario,device,destination,service,!readOnly);
    return acl.serviceReply(request,{...(result.target??{}),ip:destination},result.allowed);
  }
  // Nella prova dei canali il server ha un indirizzo fisso: serve anche quando il Wi-Fi è spento.
  for(const scenario of [...lessons,...missions,storm]){
    for(const device of scenario.devices)if(device.port===WIRED)device.ip=scenario.vlans[device.vlan].net+device.last;
  }
  root.RZWifi={title,intro,completion,lessons,missions,storm,createLab,prepareLab,results,runRouter,runPc,probe,routerPrompt,address,link,manageIp,gatewayOf,mask,frequencies};
})(globalThis);
