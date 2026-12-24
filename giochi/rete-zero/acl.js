/* Configurazione e collaudo IPv4 nel simulatore locale. */
(function(root){
  'use strict';
  const title='Chi può passare';
  const intro=[title,'Prima di andare a Borgo Ovest, esercitati al Galilei con le liste di controllo degli accessi.','Giorno 08 · 08:15'];
  const completion=['Accessi verificati','Il sito del Centro civico è aperto agli ospiti, l’archivio è riservato al personale e la posta del Centro sportivo funziona di nuovo.','Giorno 08 · 16:52'];
  const servicePorts={http:80,ftp:21,smtp:25,pop3:110};
  const rulePorts={...servicePorts,www:80,domain:53,ssh:22,telnet:23};
  const pcCommands=new Map([['curl','http'],['ftp','ftp'],['ping','icmp']]);
  const devices=(subnets,labels,host)=>{
    const names=['ospiti','personale','server'];
    return labels.map((name,index)=>{
      const prefix='192.168.'+subnets[index]+'.';
      return {id:names[index],name,ip:prefix+(index===2?'53':'21'),gateway:prefix+'1',
        port:'gi0/'+index,host:index===2?host:undefined};
    });
  };
  const makeCase=(label,pc,protocol,allowed,options={})=>({label,pc,protocol,allowed,target:'server',...options});
  const archives=[
    makeCase('Il personale accede all’archivio FTP.','personale','ftp',true,{
      instruction:'Dal PC Personale, collegati al server via FTP e verifica che la connessione riesca.'
    }),
    makeCase('Gli ospiti consultano il sito informativo.','ospiti','http',true,{
      instruction:'Dal PC Ospiti, verifica che il sito del server risponda via HTTP. Puoi usare il Browser in Servizi.'
    }),
    makeCase('L’accesso FTP degli ospiti viene bloccato.','ospiti','ftp',false,{
      instruction:'Dal PC Ospiti, prova a collegarti via FTP e verifica che la richiesta scada.'
    }),
    makeCase('Il personale consulta il sito informativo.','personale','http',true,{
      instruction:'Dal PC Personale, verifica che il sito del server risponda via HTTP. Puoi usare il Browser in Servizi.'
    })
  ];
  const peerPing=allowed=>makeCase(allowed
    ?'Dal PC Ospiti, verifica che il PC Personale risponda al ping.'
    :'Ripeti il ping dal PC Ospiti al PC Personale e verifica che le richieste scadano.',
    'ospiti','icmp',allowed,{target:'personale'});
  const standard=[
    makeCase('Dal PC Personale, verifica che il server risponda al ping.','personale','icmp',true),
    makeCase('Dal PC Ospiti, verifica che il server non risponda al ping.','ospiti','icmp',false),
    peerPing(true)
  ];
  const mail=[
    makeCase('Il Centro sportivo raggiunge il servizio SMTP.','personale','smtp',true),
    makeCase('Il Centro sportivo raggiunge il servizio POP3.','personale','pop3',true),
    makeCase('La rete ospiti resta esclusa dal servizio SMTP.','ospiti','smtp',false)
  ];
  const schoolDevices=devices([201,202,203],['PC Ospiti','PC Personale','Server Galilei'],'server.galilei.test');
  const servicesDevices=devices([211,212,213],['PC Ospiti','PC Personale','Server Centro civico'],'centrocivico.vallenord.test');
  const mailDevices=devices([176,175,177],['PC Ospiti','PC Centro sportivo','Server di posta del Municipio'],'comune.vallenord.test');
  const concepts={
    source:['ACL standard',[
      ['access-list <numero> permit|deny <sorgente>','Usa un numero da 1 a 99. Con permit consenti il traffico della sorgente indicata, con deny lo blocchi.']
    ],'Una ACL standard confronta l’indirizzo IPv4 sorgente. Crea le regole sul router dal prompt di configurazione globale R-ACL(config)#.'],
    wildcard:['Wildcard mask','Nella wildcard, ogni 0 richiede che il bit corrispondente coincida con quello della rete. Ogni 1 indica un bit da ignorare. Per una rete /24 sottrai ciascun ottetto della maschera 255.255.255.0 da 255 e ottieni 0.0.0.255. Nell’esempio 10.1.1.20 corrisponde alla regola, mentre 10.1.2.20 ha un terzo ottetto diverso. Con host 10.1.1.20 la regola vale solo per quell’indirizzo. Con any vale per qualsiasi indirizzo.'],
    extended:['ACL estesa',[
      ['access-list <numero> permit|deny tcp <sorgente> <destinazione> eq <porta>','Con eq indichi la porta di destinazione. Nell’esempio il primo any indica qualsiasi sorgente e il secondo qualsiasi destinazione. Nella prova, per FTP limita la sorgente alla rete del Personale e la destinazione al Server Galilei.']
    ],'Una ACL estesa può distinguere il protocollo, gli indirizzi e la porta del servizio. Per crearla usa un numero da 100 a 199 al prompt R-ACL(config)#. Per questa prova bastano due regole di permesso.'],
    servicePorts:['Porte dei servizi','Scegli TCP o UDP in base al servizio. Per questa prova identifica in tabella le porte TCP di HTTP e della connessione di controllo FTP.'],
    direction:['Direzione del traffico','Segui una richiesta degli Ospiti diretta al server. Entra nel router da Gi0/0 ed esce da Gi0/2. Una richiesta del Personale entra invece da Gi0/1, ma esce dalla stessa Gi0/2. Al prompt R-ACL(config-if)# puoi quindi scegliere se filtrare le richieste di una rete all’ingresso o quelle di entrambe le reti verso il server.'],
    order:['Ordine delle regole','Considera due regole FTP. Una blocca tutti, l’altra consente l’accesso al Personale. Se il blocco è in cima, intercetta anche le richieste del Personale. Se il permesso è in cima, il Personale passa e le altre richieste arrivano al blocco. Dal prompt R-ACL# confronta l’ordine della lista con l’esito del collaudo.'],
    inspect:['Controlla lista e interfaccia',[
      ['show ip interface <porta>','Mostra le ACL applicate in ingresso e in uscita sulla porta indicata.']
    ],'Dal prompt R-ACL# puoi consultare le regole della lista e verificare separatamente dove è applicata. Controlla entrambe le interfacce coinvolte nello spostamento.'],
    ping:['Applica e collauda la ACL standard',[
      ['ip access-group <numero> out','Al prompt R-ACL(config-if)# applica la lista in uscita sull’interfaccia selezionata.'],
      ['show access-lists','Al prompt R-ACL# mostra le liste e l’ordine delle regole.']
    ],'Individua nella scheda tecnica la porta verso il server e selezionala dal prompt R-ACL(config)#. Dopo aver applicato e consultato la lista, verifica la raggiungibilità dal terminale dei PC (C:\\>). Dal Personale il server deve rispondere, dagli Ospiti la richiesta deve scadere. Il PC Personale resta raggiungibile dagli Ospiti perché quel traffico non passa da Gi0/2.'],
    standardOrder:['L’ordine delle regole conta','Per ogni pacchetto il router scorre le regole dall’alto e si ferma alla prima corrispondenza. Per bloccare il PC 10.1.1.20 e consentire il resto della sua rete, metti prima il blocco del singolo host. Se nessuna regola corrisponde, il deny implicito blocca il pacchetto.'],
    archive:['Collauda HTTP e FTP dai PC','Dal terminale di ciascun PC (C:\\>) ripeti i controlli HTTP e FTP. Il sito deve rispondere a entrambe le reti. Il saluto FTP con codice 220 conferma che il Personale si collega. Dal PC Ospiti il tentativo FTP deve scadere.'],
    tcpCheck:['Verifica una porta TCP',[
      ['telnet <host> <porta>','Dal terminale del PC, indica il nome o l’indirizzo IP del server e la porta TCP da verificare.']
    ],'Se la connessione si apre, il PC raggiunge quella porta del server. Per collaudare la posta nella missione userai TCP 25 per SMTP e TCP 110 per POP3.'],
    diagnosis:['Correggi una ACL',[
      ['no access-list <numero>','Dal prompt R-ACL(config)# elimina l’intera lista numerata. Puoi ritrovare le regole originali nella scheda tecnica.']
    ],'Dal prompt R-ACL# individua la prima regola che intercetta un tentativo FTP dal Personale. Se è il blocco generale, ricrea la lista con lo stesso numero. Metti il permesso per il Personale prima del blocco FTP e conserva il permesso HTTP.']
  };
  const commonServicePorts={headers:['Servizio','Trasporto','Porte predefinite'],rows:[
    ['HTTP','TCP',servicePorts.http],
    ['HTTPS','TCP / UDP','443 (UDP per HTTP/3)'],
    ['FTP','TCP',servicePorts.ftp+' (controllo), 20 (dati in modalità attiva)'],
    ['SSH / SFTP','TCP',22],
    ['Telnet','TCP',23],
    ['DNS','UDP / TCP',53],
    ['DHCPv4','UDP','67 (server), 68 (client)'],
    ['TFTP','UDP',69],
    ['SMTP','TCP',servicePorts.smtp+' (tra server), 587 (invio dal client), 465 (TLS implicito)'],
    ['POP3','TCP',servicePorts.pop3+' / 995 (TLS)'],
    ['IMAP','TCP','143 / 993 (TLS)'],
    ['NTP','UDP',123],
    ['SNMP','UDP','161 (richieste), 162 (notifiche)']
  ]};
  const archiveBaseline=['Collauda HTTP, FTP e ping',[
    ['curl http://<nome-del-server>','Dal terminale del PC (C:\\>) verifica che il servizio HTTP risponda. Puoi usare anche il Browser dai Servizi del PC.']
  ],'Controlla HTTP e FTP da entrambi i PC. Il personale deve raggiungere entrambi i servizi; gli ospiti solo HTTP. Verifica anche che gli Ospiti raggiungano il PC Personale e conserva l’esito per la prova successiva.'];
  const moveTraffic=['Sposta la stessa ACL',[
    ['no ip access-group <numero> out','Scollega la lista in uscita su Gi0/2. Le regole restano sul router.'],
    ['ip access-group <numero> in','Su Gi0/0 applica la stessa lista in entrata. Usa il numero scelto nella prova precedente.']
  ],'Dopo lo spostamento, la lista controlla soltanto il traffico in ingresso dalla rete Ospiti. Opera dal prompt R-ACL(config-if)# su ciascuna porta.'];
  const compareTraffic=['Ripeti i controlli dai PC','Dal terminale del PC Ospiti (C:\\>) verifica di nuovo la raggiungibilità del PC Personale. La richiesta ora scade perché entra da Gi0/0 e viene bloccata dal deny implicito. HTTP e FTP verso il server mantengono gli esiti della prova precedente.'];
  const accessCheckExample=['Collaudo','','HTTP consentito · FTP bloccato','PC Personale','HTTP consentito · FTP consentito','PC Ospiti'];
  const serverEgress=['gi0/2','out'];
  const lessons=[
    {title:'ACL standard e wildcard',devices:schoolDevices,type:'standard',checks:standard,placement:serverEgress,createFirst:true,inspect:true,
      question:'Sul router, crea una ACL standard che consenta all’intera rete del Personale di raggiungere il server e blocchi l’accesso agli Ospiti.',
      concepts:[concepts.source,concepts.wildcard,concepts.ping,concepts.standardOrder],
      examples:[['ACL standard','Singolo host','access-list 10 permit host 10.1.1.20','Esito','Consente solo 10.1.1.20'],
        ['Wildcard mask','Rete 10.1.1.0/24','access-list 10 permit 10.1.1.0 0.0.0.255','Esito','10.1.1.20 sì · 10.1.2.20 no','Regola'],
        ['Ping verso il server','','Risposta ricevuta','Dal PC Ospiti','Richiesta scaduta','Dal PC Personale'],
        ['Ordine delle regole','10.1.1.20','Il PC viene bloccato','Prima la rete','Il PC passa','Prima il singolo PC']]},
    {title:'ACL estesa per HTTP e FTP',devices:schoolDevices,type:'extended',checks:[...archives,peerPing(true)],placement:serverEgress,createFirst:true,
      question:'Scrivi due regole permit nella stessa ACL estesa. La prima consente HTTP da entrambe le reti. La seconda consente FTP solo dal Personale.',
      concepts:[concepts.extended,concepts.servicePorts,concepts.direction,archiveBaseline],
      examples:[['Indirizzi','TCP 21','access-list 110 permit tcp any any eq 21','Esito','FTP tra tutti gli indirizzi'],commonServicePorts,
        ['Verso il server','','Solo richieste degli Ospiti','Gi0/2 in uscita','Ospiti e Personale','Gi0/0 in entrata'],accessCheckExample]},
    {title:'Interfaccia e direzione',devices:schoolDevices,type:'extended',checks:[peerPing(false),...archives],
      placement:['gi0/0','in'],moveFrom:serverEgress,
      question:'Su Gi0/2, rimuovi l’applicazione in uscita (out) dell’ACL della prova 2.',
      concepts:[moveTraffic,concepts.inspect,compareTraffic],
      examples:[null,['Interfaccia','Gi0/0','ACL 110','In uscita','Nessuna ACL','In entrata'],
        ['Ping Ospiti → Personale','','Risposta ricevuta','ACL in ingresso su Gi0/0','Richiesta scaduta','ACL in uscita su Gi0/2']]},
    {title:'Diagnosi di una regola troppo ampia',devices:schoolDevices,type:'extended',checks:archives,placement:serverEgress,seed:'wrong',repair:true,
      question:'Sul router, correggi la regola che blocca FTP al Personale nella lista applicata in uscita su Gi0/2. Le regole originali sono nella scheda tecnica.',
      concepts:[concepts.diagnosis,concepts.order,concepts.archive,concepts.tcpCheck],
      examples:[null,
        ['FTP del Personale','','Accesso bloccato','Prima il permesso','Accesso consentito','Prima il blocco generale'],
        accessCheckExample,['Collaudo TCP','','telnet 192.0.2.25 25','POP3','telnet 192.0.2.25 110','SMTP']]}
  ];
  const missions=[
    {site:'civic-centre',title:'L’archivio riservato',devices:servicesDevices,type:'extended',checks:archives,
      configurationGoal:'Configura sul router R-ACL una ACL estesa per il server. Consenti HTTP a Ospiti e Personale. Per FTP, consenti l’accesso al Personale e blocca gli Ospiti.',
      configurationInstruction:'Sul router R-ACL, crea e applica la ACL estesa per il server.',
      story:'Il Centro civico ospita un sito informativo e un archivio FTP. Chi visita Borgo Ovest deve poter consultare gli avvisi. L’archivio è riservato alla rete del personale.',
      notice:['L’archivio riservato','Borgo Ovest è aperto. Al Centro civico rendi il sito accessibile agli ospiti e riserva l’archivio FTP alla rete del personale.','Giorno 08 · 11:57']},
    {site:'sports-centre',title:'La posta bloccata',devices:mailDevices,type:'extended',checks:mail,seed:'wrong',repair:true,inspectConfiguration:true,
      question:'Sul router R-ACL, correggi la ACL. Consenti SMTP e POP3 al Centro sportivo e mantieni il blocco SMTP per gli Ospiti.',
      configurationInstruction:'Sul router R-ACL, correggi la regola che blocca SMTP al Centro sportivo.',
      story:'Il Centro sportivo risolve i nomi del server del Municipio e riceve la posta, ma l’invio si blocca. Verifica le ACL sul router.',
      notice:['La posta bloccata','Al Centro sportivo la posta in arrivo funziona. Ripristina SMTP per il Centro sportivo e mantieni il blocco per gli ospiti.','Giorno 08 · 14:36']}
  ];
  const ipNumber=ReteZero.ipv4;
  const network=address=>address.replace(/\.\d+$/,'.0');
  const listType=id=>id>=1&&id<=99?'standard':id>=100&&id<=199?'extended':null;
  function readAddress(tokens){
    const value=tokens.shift();
    if(value==='any')return {ip:0,wildcard:0xffffffff};
    if(value==='host'){
      const ip=ipNumber(tokens.shift());
      return ip===null?null:{ip,wildcard:0};
    }
    const ip=ipNumber(value);
    if(ip===null)return null;
    const mask=ipNumber(tokens[0]);
    if(mask===null)return {ip,wildcard:0};
    tokens.shift();
    return {ip,wildcard:mask};
  }
  function parseRule(id,tokens){
    const words=[...tokens];
    const action=tokens.shift();
    const type=listType(id);
    if(!['permit','deny'].includes(action)||!type)return null;
    const protocol=type==='standard'?'ip':tokens.shift();
    if(!['ip','icmp','tcp','udp'].includes(protocol))return null;
    const source=readAddress(tokens);
    const destination=type==='extended'?readAddress(tokens):null;
    if(!source||(type==='extended'&&!destination))return null;
    let port;
    if(tokens[0]==='eq'&&['tcp','udp'].includes(protocol)){
      tokens.shift();
      const value=tokens.shift();
      port=rulePorts[value]??Number(value);
      if(!Number.isInteger(port)||port<1||port>65535)return null;
    }
    if(tokens.length)return null;
    return {action,protocol,source,destination,port,text:words.join(' ')};
  }
  function seedRules(scenario){
    const staff=scenario.devices[1];
    const server=scenario.devices[2];
    const dest='host '+server.ip;
    if(scenario===missions[1])return [
      'deny tcp any '+dest+' eq smtp',
      'permit tcp '+network(staff.ip)+' 0.0.0.255 '+dest+' eq pop3'
    ];
    const rules=['permit tcp '+network(staff.ip)+' 0.0.0.255 '+dest+' eq ftp','permit tcp any '+dest+' eq 80'];
    if(scenario.seed==='wrong')rules.unshift('deny tcp any '+dest+' eq ftp');
    return rules;
  }
  function createLab(scenario){
    const lists={};
    const bindings={};
    if(scenario.seed){
      lists[110]=seedRules(scenario).map(line=>parseRule(110,line.split(' ')));
      if(scenario.seed==='wrong')bindings[scenario.devices[2].port]={out:110};
    }
    return {lists,bindings,observed:{}};
  }
  function prepareLab(scenario,saved,previous,done){
    if(!scenario.moveFrom)return saved??createLab(scenario);
    if(saved&&(done||saved.movedAcl))return saved;
    const [port,direction]=scenario.moveFrom;
    const previousId=previous?.bindings[port]?.[direction];
    const reusable=previousId&&fitsPlacement(previous,lessons[1],previousId)&&fitsPlacement(previous,scenario,previousId);
    const movedAcl=reusable?previousId:110;
    const rules=reusable?structuredClone(previous.lists[movedAcl]):seedRules(scenario).map(line=>parseRule(movedAcl,line.split(' ')));
    return {lists:{[movedAcl]:rules},bindings:{[port]:{[direction]:movedAcl}},observed:{},movedAcl};
  }
  const matches=(ip,address)=>((ip^address.ip)&~address.wildcard)===0;
  const findRule=(list,packet)=>list.find(rule=>(rule.protocol==='ip'||rule.protocol===packet.protocol)&&
    matches(packet.source,rule.source)&&(!rule.destination||matches(packet.destination,rule.destination))&&
    (rule.port===undefined||rule.port===packet.port));
  function filter(lab,port,direction,packet,types){
    const id=lab.bindings[port]?.[direction];
    const list=lab.lists[id];
    if(!list?.length)return true;
    types?.add(listType(id));
    const rule=findRule(list,packet);
    if(rule&&packet.count)rule.hits=(rule.hits??0)+packet.count;
    return rule?.action==='permit';
  }
  function exchange(lab,client,server,service,types,offset=0,count=0){
    const source=ipNumber(client.ip)+offset;
    const destination=ipNumber(server.ip);
    const protocol=service==='icmp'?'icmp':'tcp';
    const request={source,destination,protocol,port:servicePorts[service],count};
    const response={source:destination,destination:source,protocol,port:49152,count};
    return filter(lab,client.port,'in',request,types)&&filter(lab,server.port,'out',request,types)&&
      filter(lab,server.port,'in',response,types)&&filter(lab,client.port,'out',response,types);
  }
  function testResult(lab,scenario,check,types){
    const client=scenario.devices.find(device=>device.id===check.pc);
    const target=scenario.devices.find(device=>device.id===check.target);
    const offsets=check.target==='server'?[0,20]:[0];
    return offsets.every(offset=>exchange(lab,client,target,check.protocol,types,offset)===check.allowed);
  }
  function fitsPlacement(lab,scenario,id){
    const rules=lab.lists[id];
    if(listType(id)!==scenario.type||!rules?.length)return false;
    const [port,direction]=scenario.placement;
    const preview={...lab,bindings:{[port]:{[direction]:Number(id)}}};
    return scenario.checks.every(check=>testResult(preview,scenario,check));
  }
  const observationKey=(pc,protocol,target)=>pc+'-'+protocol+(target==='server'?'':'-'+target);
  function results(lab,scenario){
    const types=new Set();
    const correct=scenario.checks.map(check=>testResult(lab,scenario,check,types));
    const [port,direction,id]=scenario.placement??[];
    const applied=lab.bindings[port]?.[direction];
    const required=lab.movedAcl??id;
    const placement=!port||((required===undefined||applied===required)&&listType(applied)===scenario.type&&Boolean(lab.lists[applied]?.length));
    const creation=scenario.createFirst?[[Object.entries(lab.lists).some(([number,rules])=>
      scenario.type==='standard'?listType(number)==='standard'&&rules.length>0
        :fitsPlacement(lab,scenario,number)&&fitsPlacement(lab,lessons[2],number)),scenario.question]]:[];
    const [oldPort,oldDirection]=scenario.moveFrom??[];
    const removal=scenario.moveFrom?[[!lab.bindings[oldPort]?.[oldDirection],scenario.question]]:[];
    const configured=types.has(scenario.type)&&placement;
    const correctRules=correct.every(Boolean)&&(scenario!==lessons[1]||fitsPlacement(lab,lessons[2],applied));
    const inspection=scenario.inspect?[[placement&&lab.observed.inspectedAcl===applied,'Sul router, visualizza le regole con show access-lists.']]:[];
    const diagnosis=scenario.inspectConfiguration?[
      [Boolean(lab.inspection?.lists),'Controlla le regole ACL sul router R-ACL.'],
      [Boolean(lab.inspection?.interfaces),'Individua le porte del router a cui sono applicate le ACL e verifica la direzione del filtro.']
    ]:[];
    return [
      ...diagnosis,
      ...creation,
      ...removal,
      scenario.repair?[configured&&correctRules,scenario.question,scenario.configurationInstruction]
        :[configured&&(!scenario.createFirst||scenario.type==='standard'||correctRules),scenario.placement
          ?direction==='in'?`Applica la stessa ACL ${required} in entrata (in) su Gi0/0, la porta della rete Ospiti.`:'Applica la lista in uscita (out) su Gi0/2, la porta verso il server.'
          :scenario.configurationGoal??`Applica una ACL ${scenario.type==='standard'?'standard':'estesa'} sul percorso del traffico.`,
          scenario.configurationInstruction],
      ...inspection,
      ...scenario.checks.map((check,index)=>[correct[index]&&lab.observed[observationKey(check.pc,check.protocol,check.target)]===check.allowed,check.label,check.instruction??check.label])
    ];
  }
  function showLists(lab,withDetails=true){
    return Object.entries(lab.lists).map(([id,rules])=>{
      const standard=listType(Number(id))==='standard';
      const lines=rules.map((rule,index)=>{
        let text=rule.text;
        if(withDetails&&standard){
          const {ip,wildcard}=rule.source;
          const source=wildcard===0xffffffff?'any':ReteZero.address(ip);
          const mask=wildcard!==0&&wildcard!==0xffffffff?', wildcard bits '+ReteZero.address(wildcard):'';
          text=rule.action+' '+source+mask;
        }
        const hits=withDetails&&rule.hits?' ('+rule.hits+(rule.hits===1?' match)':' matches)'):'';
        return `    ${(index+1)*10} ${text}${hits}`;
      });
      return [`${standard?'Standard':'Extended'} IP access list ${id}`,...lines].join('\n');
    }).join('\n');
  }
  const ftpGreeting=target=>'Servizio FTP di '+(target.host??target.name??target.ip);
  function routerPrompt(session,name='R-ACL'){
    return name+({user:'>',exec:'#',global:'(config)#',interface:session.range?'(config-if-range)#':'(config-if)#',line:'(config-line)#'}[session.mode]??'>');
  }
  // Passa da una modalità del router all’altra. Restituisce la risposta del router, o null se il comando è un altro.
  function navigate(session,text){
    const configuring=['global','interface'].includes(session.mode);
    const range=configuring?root.ReteZeroCli.portRange(text,[0,1,2]):null;
    if(range){
      if(!range.length)return root.ReteZeroCli.invalidRange;
      session.mode='interface';
      session.range=range.map(port=>'gi0/'+port);
      return '';
    }
    if(text==='enable'&&session.mode==='user')session.mode='exec';
    else if(text==='disable'&&session.mode==='exec')session.mode='user';
    else if(text==='configure terminal'&&session.mode==='exec')session.mode='global';
    else if(text==='end'&&configuring)session.mode='exec';
    else if(text==='exit')session.mode=({interface:'global',global:'exec',exec:'user'})[session.mode]??'user';
    else{
      const iface=text.match(/^int(?:erface)? (?:gi|gigabitethernet)(0\/[0-2])$/);
      if(!iface||!configuring)return null;
      session.mode='interface';
      session.port='gi'+iface[1];
    }
    delete session.range;
    return '';
  }
  function runRouter(lab,scenario,session,input,readOnly=false){
    // Stesse abbreviazioni Cisco degli altri capitoli (cli.js)
    const configMode=['global','interface'].includes(session.mode);
    const text=root.ReteZeroCli.normalize(input,configMode).toLowerCase();
    const command=configMode?text.replace(/^do /,''):text;
    const moved=navigate(session,text);
    if(moved!==null)return moved;
    if(/^show (?:ip )?access-lists?$/.test(command)){
      if(scenario.inspect&&!readOnly){
        const [port,direction]=scenario.placement;
        const id=lab.bindings[port]?.[direction];
        if(lab.lists[id]?.length)lab.observed.inspectedAcl=id;
      }
      const output=showLists(lab);
      if(scenario.inspectConfiguration&&!readOnly&&output)(lab.inspection??={}).lists=true;
      return output;
    }
    if(command==='show running-config'){
      if(session.mode==='user')return '% Digita prima enable: show running-config richiede la modalità privilegiata.';
      return ['Building configuration...','!','hostname R-ACL','!',
        ...scenario.devices.flatMap(device=>[`interface GigabitEthernet${device.port.slice(2)}`,` ip address ${device.gateway} 255.255.255.0`,
          ...Object.entries(lab.bindings[device.port]??{}).map(([dir,id])=>` ip access-group ${id} ${dir}`),'!']),
        ...Object.entries(lab.lists).flatMap(([id,rules])=>rules.map(rule=>`access-list ${id} ${rule.text}`)),
        '!','end'].join('\n');
    }
    if(command==='show ip interface'||command.startsWith('show ip interface ')){
      const selected=command.slice('show ip interface'.length).trim().replace('gigabitethernet','gi');
      const interfaces=scenario.devices.filter(device=>!selected||device.port===selected);
      if(scenario.inspectConfiguration&&!readOnly&&(!selected||interfaces.some(device=>
        Object.values(lab.bindings[device.port]??{}).some(number=>lab.lists[number]?.length)))){
        (lab.inspection??={}).interfaces=true;
      }
      return interfaces.length?interfaces.map(device=>`GigabitEthernet${device.port.slice(2)} è UP\n  Indirizzo: ${device.gateway}/24\n  ACL in: ${lab.bindings[device.port]?.in??'—'} · ACL out: ${lab.bindings[device.port]?.out??'—'}`).join('\n'):'Interfaccia sconosciuta.';
    }
    if(readOnly)return scenario.site?'% Intervento completato. Puoi consultare la configurazione con show.'
      :'% Prova già superata. Puoi consultare la configurazione con show.';
    const rule=text.match(/^access-list (\d+) (.+)$/);
    if(rule&&session.mode==='global'){
      const id=Number(rule[1]),parsed=parseRule(id,rule[2].split(' '));
      if(id===lab.movedAcl)return '% In questa prova sposta la lista mantenendo le regole originali.';
      if(!parsed)return '% Regola non valida. Controlla numero, indirizzi, wildcard e protocollo.';
      const list=lab.lists[id]??=[];
      if(!list.some(rule=>rule.text===parsed.text)){
        list.push(parsed);
        lab.observed={};
      }
      return '';
    }
    const remove=text.match(/^no access-list (\d+)$/);
    if(remove&&session.mode==='global'){
      if(Number(remove[1])===lab.movedAcl)return '% In questa prova sposta la lista mantenendo le regole originali.';
      if(Object.hasOwn(lab.lists,remove[1])){
        delete lab.lists[remove[1]];
        lab.observed={};
      }
      return '';
    }
    const apply=text.match(/^(no )?ip access-group (\d+) (in|out)$/);
    if(apply&&session.mode==='interface'){
      const id=Number(apply[2]),direction=apply[3];
      if(!listType(id))return '% Numero ACL non valido.';
      const bindings=(session.range??[session.port]).map(port=>lab.bindings[port]??={});
      const applied=bindings.filter(bound=>bound[direction]===id);
      if(apply[1]){
        if(!applied.length)return '% La lista non è applicata in questa direzione.';
        for(const bound of applied)delete bound[direction];
      }else{
        if(!lab.lists[id]?.length)return '% Crea prima la lista sul router.';
        if(applied.length===bindings.length)return '';
        for(const bound of bindings)bound[direction]=id;
      }
      lab.observed={};
      return '';
    }
    return '% Comando non riconosciuto in questa modalità. Consulta Strumenti.';
  }
  function probeService(lab,device,target,service,record=true){
    const allowed=exchange(lab,device,target,service,undefined,0,record?1:0);
    if(record)lab.observed[observationKey(device.id,service,target.id)]=allowed;
    return allowed;
  }
  function readPcCommand(input){
    const [command,address,port,extra]=input.trim().toLowerCase().split(/\s+/);
    const host=address?.replace(/^http:\/\//,'').replace(/\/$/,'');
    const service=extra?null:command==='telnet'?Object.keys(servicePorts).find(key=>servicePorts[key]===Number(port))
      :(!port?pcCommands.get(command):null);
    return {command,address,port,host,service};
  }
  const pcHelp='Comandi disponibili: ipconfig, ping, curl, ftp, telnet, nslookup.';
  function serviceReply({command,service,host},target,allowed,blocked){
    if(command==='ftp'){
      // Stessi messaggi del client FTP del capitolo 6
      return allowed
        ? `Connesso a ${target.ip}.\n220 ${ftpGreeting(target)}.`
        : `Impossibile connettersi al server FTP ${target.ip}: nessuna risposta${blocked?' (traffico bloccato)':''}.`;
    }
    if(command==='telnet'){
      const attempt=`Trying ${target.ip}...`;
      if(!allowed)return attempt+'\n% Connection timed out; remote host not responding';
      const greetings={
        smtp:`220 ${target.host} ESMTP ready`,
        pop3:'+OK POP3 server ready',
        ftp:`220 ${ftpGreeting(target)}.`
      };
      return [attempt,`Connected to ${target.ip}.`,greetings[service]].filter(Boolean).join('\n');
    }
    const label=service.toUpperCase();
    return allowed?`${label} · ${host} · Connessione riuscita.`:`${label} · ${host} · ${blocked||'Nessuna risposta.'}`;
  }
  function runPc(lab,scenario,device,input){
    const request=readPcCommand(input);
    const {command,address,port,host,service}=request;
    const server=scenario.devices[2];
    if(command==='ipconfig'&&(!address||address==='/all')&&!port){
      const dnsServer=address==='/all'?server.ip:undefined;
      return RZAppServices.formatIpconfig(device.ip,'255.255.255.0',device.gateway,dnsServer);
    }
    if(command==='nslookup'&&host&&!port){
      const mailNames=['smtp.','pop3.'].map(prefix=>prefix+server.host);
      const answer={address:[server.host,...mailNames].includes(host)?server.ip:undefined};
      return RZAppServices.formatNslookup(host,answer,server.ip);
    }
    if(!service||!host)return pcHelp;
    const aliases=[server.ip,server.host,'smtp.'+server.host,'pop3.'+server.host];
    const target=aliases.includes(host)?server:service==='icmp'?scenario.devices.find(node=>node.ip===host):undefined;
    if(service==='icmp'){
      if(!target)return `Ping request could not find host ${host}. Please check the name and try again.`;
      const allowed=target===device||exchange(lab,device,target,service,undefined,0,4);
      const observed=lab.observed;
      return {destination:target.ip,ttl:allowed?(target===device?128:127):null,record(){
        if(lab.observed===observed)observed[observationKey(device.id,service,target.id)]=allowed;
      }};
    }
    if(!target)return 'Destinazione sconosciuta. Consulta la scheda tecnica.';
    const allowed=probeService(lab,device,target,service);
    return serviceReply(request,target,allowed,'Traffico bloccato dalla ACL.');
  }
  root.RZAcl={title,intro,completion,lessons,missions,servicePorts,seedRules,createLab,prepareLab,results,routerPrompt,runRouter,runPc,probeService,
    ipNumber,parseRule,findRule,listType,showLists,navigate,readPcCommand,serviceReply,pcHelp};
})(globalThis);
