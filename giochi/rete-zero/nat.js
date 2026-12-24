/* NAT e PAT didattici: traduzioni simulate sul router, senza traffico di rete. */
(function(root){
  'use strict';
  const acl=root.RZAcl;
  const {ipNumber,parseRule,findRule,listType}=acl;
  const title='Un indirizzo per uscire';
  const intro=[title,'La Biblioteca di Borgo Est vuole aprire il suo catalogo a chi si collega da casa, ma ha un solo indirizzo pubblico. Prima esercitati al Galilei con NAT, PAT e port forwarding.','Giorno 09 · 08:35'];
  const completion=['Catalogo online','Il PC della sala naviga con l’indirizzo pubblico della Biblioteca e il catalogo si apre anche da casa. L’archivio FTP resta raggiungibile solo dalla rete interna.','Giorno 09 · 15:27'];
  const mask='255.255.255.0';
  const [LAN1,LAN2,WAN]=['gi0/0','gi0/1','gi0/2'];
  const portName=port=>port.replace('gi','Gi');
  // Come negli altri capitoli il router chiude con .254 sulle reti interne. Su Internet ha .2 e il provider .1.
  const outsideHost=(name,prefix,last,host)=>({id:'esterno',name,ip:prefix+last,gateway:prefix+'1',routerIp:prefix+'2',port:WAN,host});
  const insideHost=(id,name,ip,gateway,port,host)=>({id,name,ip,gateway,port,host});
  const lessonNet='203.0.113.';
  const makeCheck=(label,pc,service,address,allowed,instruction)=>({label,pc,service,address,allowed,instruction});
  const schoolInside=[
    insideHost('pc','PC Galilei','192.168.221.21','192.168.221.254',LAN1),
    insideHost('server','Server Galilei','192.168.222.53','192.168.222.254',LAN2,'server.galilei.test')
  ];
  const concepts={
    addresses:['Indirizzi privati e pubblici','Le reti 10.0.0.0/8, 172.16.0.0/12 e 192.168.0.0/16 usano indirizzi privati. Ogni sede può riutilizzarle al proprio interno, quindi su Internet non esiste un percorso verso 192.168.222.53. Con il NAT (Network Address Translation) il router di confine sostituisce l’indirizzo privato con uno pubblico.'],
    sides:['Porte interne ed esterne',[
      ['ip nat inside','Dal prompt R-NAT(config-if)# indica che la porta è rivolta alla rete locale.'],
      ['ip nat outside','Dallo stesso prompt indica che la porta è rivolta a Internet.']
    ],'Il router traduce solo i pacchetti che passano da una porta interna a una esterna, o viceversa. Seleziona ciascuna porta con interface e assegna il suo ruolo.'],
    fixed:['NAT statico',[
      ['ip nat inside source static <IP-privato> <IP-pubblico>','Dal prompt R-NAT(config)# associa in modo fisso i due indirizzi. Vale per tutte le porte e in entrambe le direzioni.']
    ],'L’associazione è uno a uno. Un server interno riceve un indirizzo pubblico tutto suo e diventa raggiungibile anche da Internet.'],
    table:['Leggi le traduzioni',[
      ['show ip nat translations','Dal prompt R-NAT# mostra le associazioni attive.']
    ],'Inside local è l’indirizzo privato del dispositivo, inside global è quello pubblico che si vede da Internet. Quando il PC esterno apre il sito compaiono anche le sue connessioni.'],
    shared:['Un indirizzo per molti PC','Il NAT statico consuma un indirizzo pubblico per ogni dispositivo. Il PAT (Port Address Translation) ne condivide uno solo. Il router annota nella tabella anche il numero di porta e lo usa per consegnare ogni risposta al PC giusto. Se due PC scelgono la stessa porta, il router ne assegna una diversa a uno dei due.'],
    select:['Scegli chi tradurre','Il PAT usa una ACL standard come elenco. Qui permit non apre un passaggio, ma indica quali indirizzi sorgente tradurre. Dal prompt R-NAT(config)# crea la lista come nel Capitolo 07, con una regola per ogni rete interna e la wildcard 0.0.0.255. La lista non va applicata a una porta con ip access-group.'],
    overload:['Attiva il PAT',[
      ['ip nat inside source list <numero> interface <porta> overload','Dal prompt R-NAT(config)# traduce le sorgenti della lista con l’indirizzo della porta esterna. Con overload più dispositivi condividono quell’indirizzo.']
    ],'Le porte interne ed esterne vanno indicate come nella prova precedente. Qui le reti interne sono due.'],
    patTable:['Stesso indirizzo, porte diverse','Dopo aver aperto il sito dai due PC, consulta la tabella dal prompt R-NAT# con show ip nat translations. Nella colonna inside global l’indirizzo è lo stesso e cambia il numero dopo i due punti. È la porta che distingue le connessioni.'],
    unsolicited:['Chi bussa da fuori','Con il PAT la tabella si riempie quando un PC interno apre una connessione. Una richiesta che parte da Internet non trova una riga corrispondente e il router non sa a quale dispositivo consegnarla. Serve una regola scritta in anticipo.'],
    forward:['Port forwarding',[
      ['ip nat inside source static tcp <IP-privato> <porta> <IP-pubblico> <porta>','Dal prompt R-NAT(config)# inoltra al server interno le connessioni TCP che arrivano su quella porta dell’indirizzo pubblico.']
    ],'La prima coppia è quella del server nella rete locale, la seconda è quella visibile da Internet. Per HTTP la porta è TCP 80. Le due porte possono anche essere diverse.'],
    exposure:['Apri solo ciò che serve','Un NAT statico senza porte espone tutti i servizi del server. Con il port forwarding da Internet si raggiunge soltanto la porta indicata. In questa prova il sito deve aprirsi, mentre FTP deve restare chiuso. Per filtrare il traffico servono comunque regole come le ACL del Capitolo 07.'],
    testing:['Prova dai due lati','Dal PC esterno usa sempre l’indirizzo pubblico del router. Dal PC interno il server si raggiunge con il suo indirizzo privato. Dopo aver aggiunto la regola controlla anche che il PC Galilei esca ancora verso Internet.']
  };
  const lessons=[
    {title:'NAT statico',router:'R-NAT',publicIp:lessonNet+'10',goal:'static',
      devices:[...schoolInside,outsideHost('PC esterno',lessonNet,'21')],inside:[LAN2],
      question:'Sul router, indica Gi0/1 come porta interna e Gi0/2 come porta esterna.',
      goalText:'Sul router, associa con un NAT statico il Server Galilei all’indirizzo pubblico 203.0.113.10.',
      checks:[
        makeCheck('Dal PC esterno, verifica che il sito del server risponda via HTTP all’indirizzo 203.0.113.10.','esterno','http',lessonNet+'10',true)
      ],
      inspect:'Sul router, visualizza le traduzioni NAT.',
      concepts:[concepts.addresses,concepts.sides,concepts.fixed,concepts.table],
      examples:[['Da Internet','','Nessun percorso','203.0.113.10','Raggiungibile','192.168.222.53'],
        ['Porta interna','Gi0/1','ip nat inside','Porta esterna Gi0/2','ip nat outside'],
        ['NAT statico','Uno a uno','ip nat inside source static 10.1.1.5 198.51.100.5','Da Internet','198.51.100.5'],
        ['Traduzione','','10.1.1.5','Inside global','198.51.100.5','Inside local']]},
    {title:'PAT per due reti',router:'R-NAT',publicIp:lessonNet+'2',goal:'pat',
      devices:[insideHost('aula','PC Aula','192.168.231.21','192.168.231.254',LAN1),
        insideHost('segreteria','PC Segreteria','192.168.232.21','192.168.232.254',LAN2),
        outsideHost('Server esterno',lessonNet,'53','portale.internet.test')],inside:[LAN1,LAN2],
      question:'Sul router, indica Gi0/0 e Gi0/1 come porte interne e Gi0/2 come porta esterna.',
      listText:'Sul router, crea una ACL standard con la rete dell’Aula e quella della Segreteria.',
      goalText:'Sul router, attiva il PAT per quella lista sulla porta esterna Gi0/2.',
      checks:[
        makeCheck('Dal PC Aula, verifica che il Server esterno risponda via HTTP.','aula','http',lessonNet+'53',true),
        makeCheck('Dal PC Segreteria, verifica che il Server esterno risponda via HTTP.','segreteria','http',lessonNet+'53',true)
      ],
      inspect:'Sul router, visualizza le traduzioni NAT e confronta le porte dei due PC.',
      concepts:[concepts.shared,concepts.select,concepts.overload,concepts.patTable],
      examples:[['Due PC, un indirizzo','','198.51.100.1:49152','10.1.2.20:49152','198.51.100.1:1024','10.1.1.20:49152'],
        ['Lista per il PAT','Rete 10.1.1.0/24','access-list 1 permit 10.1.1.0 0.0.0.255','Effetto','La rete viene tradotta'],
        ['PAT','R-NAT(config)#','ip nat inside source list 1 interface gi0/2 overload','Indirizzo usato','Quello di Gi0/2'],null]},
    {title:'Port forwarding',router:'R-NAT',publicIp:lessonNet+'2',goal:'forward',seed:true,
      devices:[...schoolInside,outsideHost('PC esterno',lessonNet,'21')],inside:[LAN1,LAN2],
      question:'Il PAT è già attivo. Sul router, inoltra la porta TCP 80 dell’indirizzo pubblico 203.0.113.2 alla porta 80 del Server Galilei.',
      checks:[
        makeCheck('Dal PC esterno, verifica che il sito risponda via HTTP all’indirizzo 203.0.113.2.','esterno','http',lessonNet+'2',true),
        makeCheck('Dal PC esterno, prova FTP verso 203.0.113.2 e verifica che la richiesta scada.','esterno','ftp',lessonNet+'2',false),
        makeCheck('Dal PC Galilei, verifica che il PC esterno risponda ancora al ping.','pc','icmp',lessonNet+'21',true)
      ],
      concepts:[concepts.unsolicited,concepts.forward,concepts.exposure,concepts.testing],
      examples:[['Richiesta da Internet','','Il router non sa a chi consegnarla','Con port forwarding','Arriva al server','Solo PAT'],
        ['Port forwarding','HTTP','ip nat inside source static tcp 10.1.1.5 80 198.51.100.1 80','Da Internet','198.51.100.1, porta 80'],
        ['Servizi visibili','','Tutti','Port forwarding su TCP 80','Solo HTTP','NAT statico'],
        ['Indirizzo da usare','','203.0.113.2','Dal PC Galilei','192.168.222.53','Dal PC esterno']]}
  ];
  const fieldNet='198.51.100.';
  const missions=[
    {site:'library',title:'Il catalogo da casa',router:'R-BIB',publicIp:fieldNet+'2',goal:'forward',
      devices:[insideHost('pc','PC Biblioteca','192.168.110.10','192.168.110.254',LAN1),
        insideHost('server','Server Biblioteca','192.168.120.5','192.168.120.254',LAN2,'biblioteca.vallenord.test'),
        outsideHost('PC esterno',fieldNet,'21')],inside:[LAN1,LAN2],
      question:'Sul router R-BIB, assegna il ruolo NAT alle due porte interne e alla porta verso Internet.',
      patText:'Fai uscire in Internet la rete del PC Biblioteca con l’indirizzo pubblico del router.',
      goalText:'Pubblica su Internet il solo servizio HTTP del Server Biblioteca.',
      checks:[
        makeCheck('Dal PC Biblioteca, il PC esterno risponde al ping.','pc','icmp',fieldNet+'21',true,'Dal PC Biblioteca, verifica che il PC esterno risponda al ping.'),
        makeCheck('Dal PC esterno, il catalogo si apre all’indirizzo pubblico.','esterno','http',fieldNet+'2',true,'Dal PC esterno, verifica che il catalogo risponda via HTTP all’indirizzo pubblico. Puoi usare il Browser in Servizi.'),
        makeCheck('Dal PC esterno, l’archivio FTP resta irraggiungibile.','esterno','ftp',fieldNet+'2',false,'Dal PC esterno, prova FTP verso l’indirizzo pubblico e verifica che la richiesta scada.')
      ],
      page:['Catalogo della Biblioteca','Cerca un libro e prenotalo anche da casa.'],
      inspect:'Controlla su R-BIB le traduzioni attive.',
      story:'La Biblioteca ha un solo indirizzo pubblico. Il PC della sala deve navigare e il catalogo deve aprirsi anche da casa. L’archivio FTP sullo stesso server è riservato alla rete interna.',
      notice:['Il catalogo da casa','Vai alla Biblioteca di Borgo Est. Con l’unico indirizzo pubblico disponibile fai navigare il PC della sala e rendi visibile da Internet solo il catalogo. L’archivio FTP deve restare interno.','Giorno 09 · 12:18']}
  ];
  // Capitolo 12: dopo il temporale il router è ripartito con una configurazione vecchia.
  const storm={...missions[0],title:'Biblioteca isolata',goal:'storm',inspect:undefined,patText:undefined,
    seedLab:{sides:{[LAN1]:'inside',[LAN2]:'inside'},lists:{1:[parseRule(1,['permit','192.168.110.0','0.0.0.255'])]},pats:[{list:1,port:WAN}],
      statics:[{protocol:'tcp',local:'192.168.120.50',localPort:80,global:fieldNet+'2',globalPort:80}]},
    story:'Nella sala della Biblioteca non si naviga più. Chi è a casa non riesce ad aprire il catalogo. L’archivio FTP deve restare riservato alla rete interna.',
    header:{doneLabel:'BIBLIOTECA ONLINE'},
    hint:'<p>Due problemi diversi possono dare lo stesso sintomo. Comincia da quello che ferma tutto il traffico verso Internet.</p><p>Quando la sala naviga, segui la richiesta che arriva da casa: a quale dispositivo la consegna il router?</p>',
    info:'Biblioteca di Borgo Est',instruction:'Raggiungi la Biblioteca e riportala online.'};
  const external=scenario=>scenario.devices[2];
  const routerIp=device=>device.routerIp??device.gateway;
  const network=address=>address.replace(/\.\d+$/,'.0');
  const usesTcp=service=>service!=='icmp';

  function createLab(scenario){
    const lab={sides:{},lists:{},pats:[],statics:[],translations:[],nextPort:{},observed:{}};
    if(scenario.seed){
      for(const port of scenario.inside)lab.sides[port]='inside';
      lab.sides[WAN]='outside';
      lab.lists[1]=[parseRule(1,['permit',network(scenario.devices[0].ip),'0.0.0.255'])];
      lab.pats.push({list:1,port:WAN});
    }
    return scenario.seedLab?Object.assign(lab,structuredClone(scenario.seedLab)):lab;
  }
  const prepareLab=(scenario,saved)=>saved??createLab(scenario);
  const crosses=(lab,device)=>lab.sides[device.port]==='inside'&&lab.sides[WAN]==='outside';
  const selected=(lab,scenario,source,id)=>findRule(lab.lists[id]??[],{
    source,destination:ipNumber(external(scenario).ip),protocol:'tcp',port:acl.servicePorts.http
  })?.action==='permit';

  // Indirizzo pubblico con cui un dispositivo interno esce su Internet, o null se il router non traduce.
  function outbound(lab,scenario,device,offset=0){
    if(!crosses(lab,device))return null;
    const fixed=offset?null:lab.statics.find(rule=>!rule.protocol&&rule.local===device.ip);
    if(fixed)return {global:fixed.global,shared:false};
    const source=ipNumber(device.ip)+offset;
    const pat=lab.pats.find(({list,port})=>port===WAN&&selected(lab,scenario,source,list));
    return pat?{global:routerIp(external(scenario)),shared:true}:null;
  }
  // Dispositivo interno a cui il router consegna una richiesta arrivata da Internet.
  function inbound(lab,scenario,address,service){
    const port=acl.servicePorts[service];
    const rule=lab.statics.find(rule=>rule.global===address&&rule.protocol==='tcp'&&usesTcp(service)&&rule.globalPort===port)
      ??lab.statics.find(rule=>rule.global===address&&!rule.protocol);
    const target=rule&&scenario.devices.find(device=>device.port!==WAN&&device.ip===rule.local);
    if(!target||!crosses(lab,target))return null;
    // Con porte diverse il server risponde solo se la porta interna è quella del servizio richiesto.
    return rule.protocol&&rule.localPort!==port?null:{target,global:rule.global};
  }
  // Esito di una richiesta: allowed, dispositivo raggiunto e indirizzo tradotto.
  function route(lab,scenario,from,address,service){
    const outside=external(scenario);
    const offers=device=>!usesTcp(service)||Boolean(device.host);
    if(address===from.ip)return {allowed:offers(from),target:from,ttl:128};
    if(from===outside){
      const delivery=inbound(lab,scenario,address,service);
      if(delivery)return {allowed:offers(delivery.target),target:delivery.target,ttl:127,
        packet:{label:'Destinazione',before:address,after:delivery.target.ip},entry:{device:delivery.target,global:delivery.global,inbound:true}};
      const answers=[routerIp(outside),outside.gateway].includes(address);
      return {allowed:answers&&!usesTcp(service),ttl:255};
    }
    const local=scenario.devices.find(device=>device!==outside&&device.ip===address);
    if(local)return {allowed:offers(local),target:local,ttl:127};
    if(scenario.devices.some(device=>routerIp(device)===address))return {allowed:!usesTcp(service),ttl:255};
    if(![outside.ip,outside.gateway].includes(address))return {allowed:false};
    const exit=outbound(lab,scenario,from);
    if(!exit)return {allowed:false,target:address===outside.ip?outside:undefined};
    return {allowed:address===outside.ip?offers(outside):!usesTcp(service),target:address===outside.ip?outside:undefined,ttl:126,
      packet:{label:'Sorgente',before:from.ip,after:exit.global},entry:{device:from,...exit}};
  }
  function addTranslation(lab,from,address,service,{device,global,shared,inbound:incoming}){
    const protocol=usesTcp(service)?'tcp':'icmp';
    const counter=from.id+'-'+protocol;
    const clientPort=lab.nextPort[counter]??(usesTcp(service)?49152:1);
    lab.nextPort[counter]=clientPort+1;
    const servicePort=acl.servicePorts[service]??clientPort;
    let entry;
    if(incoming){
      entry={protocol,global,globalPort:servicePort,local:device.ip,localPort:servicePort,outside:from.ip,outsidePort:clientPort};
    }else{
      // Il PAT conserva la porta del PC; se è già occupata usa la prima libera del suo gruppo.
      const busy=port=>lab.translations.some(entry=>entry.protocol===protocol&&entry.global===global&&entry.globalPort===port);
      let globalPort=clientPort;
      if(shared&&busy(globalPort)){
        globalPort=usesTcp(service)?1024:1;
        while(busy(globalPort))globalPort++;
      }
      entry={protocol,global,globalPort,local:device.ip,localPort:clientPort,outside:address,outsidePort:servicePort};
    }
    lab.translations=[...lab.translations,entry].slice(-12);
  }
  const observationKey=(pc,service,address)=>pc+'-'+service+'-'+address;
  // Prova un servizio; con record annota l’esito e la traduzione usata.
  function probe(lab,scenario,from,address,service,record=true){
    const result=route(lab,scenario,from,address,service);
    if(record){
      if(result.entry&&result.allowed)addTranslation(lab,from,address,service,result.entry);
      lab.observed[observationKey(from.id,service,address)]=result.allowed;
    }
    return result;
  }

  const portsReady=(lab,scenario)=>scenario.inside.every(port=>lab.sides[port]==='inside')&&lab.sides[WAN]==='outside';
  const clients=scenario=>scenario.devices.filter(device=>device!==external(scenario)&&!device.host);
  // La lista deve valere per la rete, non soltanto per il PC della prova.
  const listFits=(lab,scenario,id)=>clients(scenario).every(device=>[0,20].every(offset=>selected(lab,scenario,ipNumber(device.ip)+offset,id)));
  const patReady=(lab,scenario)=>lab.pats.some(({list,port})=>port===WAN&&listFits(lab,scenario,list));
  function publishes(lab,scenario){
    const server=scenario.devices.find(device=>device.host);
    return lab.statics.some(rule=>rule.local===server.ip&&rule.global===scenario.publicIp&&(scenario.goal==='static'?!rule.protocol
      :rule.protocol==='tcp'&&rule.localPort===80&&rule.globalPort===80));
  }
  function results(lab,scenario){
    const steps=[];
    const ready=portsReady(lab,scenario);
    const restore=scenario.goal==='storm';
    if(!scenario.seed&&!restore)steps.push([ready,scenario.question]);
    if(scenario.listText)steps.push([Object.keys(lab.lists).some(id=>listFits(lab,scenario,id)),scenario.listText]);
    if(scenario.patText)steps.push([patReady(lab,scenario),scenario.patText]);
    if(!restore)steps.push([ready&&(scenario.goal==='pat'?patReady(lab,scenario):publishes(lab,scenario)),scenario.goalText??scenario.question]);
    for(const check of scenario.checks){
      const from=scenario.devices.find(device=>device.id===check.pc);
      const now=route(lab,scenario,from,check.address,check.service).allowed;
      steps.push([now===check.allowed&&lab.observed[observationKey(check.pc,check.service,check.address)]===check.allowed,
        check.label,check.instruction??check.label]);
    }
    if(scenario.inspect)steps.push([Boolean(lab.observed.translations),scenario.inspect]);
    return steps;
  }

  function showTranslations(lab){
    const cell=(ip,port)=>ip+(port===undefined?'':':'+port);
    const rows=[
      ...lab.translations.map(entry=>[entry.protocol,cell(entry.global,entry.globalPort),cell(entry.local,entry.localPort),
        cell(entry.outside,entry.outsidePort),cell(entry.outside,entry.outsidePort)]),
      ...lab.statics.map(rule=>[rule.protocol??'---',cell(rule.global,rule.globalPort),cell(rule.local,rule.localPort),'---','---'])
    ];
    if(!rows.length)return '';
    return [['Pro','Inside global','Inside local','Outside local','Outside global'],...rows]
      .map(row=>row.map((value,index)=>value.padEnd([5,20,22,20,0][index])).join('').trimEnd()).join('\n');
  }
  function showStatistics(lab){
    const ports=side=>Object.keys(lab.sides).filter(port=>lab.sides[port]===side).sort((a,b)=>a.localeCompare(b,'it',{numeric:true})).map(port=>port.replace(/^gi/,'GigabitEthernet').replace(/^tu/,'Tunnel')).join(', ')||'—';
    return [`Total active translations: ${lab.statics.length+lab.translations.length} (${lab.statics.length} static, ${lab.translations.length} dynamic)`,
      'Outside interfaces: '+ports('outside'),'Inside interfaces: '+ports('inside'),
      ...lab.pats.map(({list,port})=>`access-list ${list} interface GigabitEthernet${port.slice(2)}`)].join('\n');
  }
  const staticText=rule=>'ip nat inside source static '+(rule.protocol
    ?`${rule.protocol} ${rule.local} ${rule.localPort} ${rule.global} ${rule.globalPort}`:`${rule.local} ${rule.global}`);
  const patText=({list,port})=>`ip nat inside source list ${list} interface GigabitEthernet${port.slice(2)} overload`;
  function showRunning(lab,scenario){
    return ['Building configuration...','!','hostname '+scenario.router,'!',
      ...scenario.devices.flatMap(device=>[`interface GigabitEthernet${device.port.slice(2)}`,` ip address ${routerIp(device)} ${mask}`,
        ...(lab.sides[device.port]?[' ip nat '+lab.sides[device.port]]:[]),'!']),
      ...lab.pats.map(patText),...lab.statics.map(staticText),
      ...Object.entries(lab.lists).flatMap(([id,rules])=>rules.map(rule=>`access-list ${id} ${rule.text}`)),
      '!','end'].join('\n');
  }
  function readStatic(args,scenario){
    const [first,...rest]=args;
    const protocol=['tcp','udp'].includes(first)?first:null;
    const values=protocol?rest:args;
    const read=protocol?[0,1,2,3]:[0,1];
    // Al posto dell’IP pubblico si può indicare la porta esterna del router.
    const at=protocol?2:1;
    if(values[at]==='interface'){
      if(values[at+1]!==WAN)return null;
      values.splice(at,2,routerIp(external(scenario)));
    }
    if(values.length!==read.length)return null;
    const [local,global]=protocol?[values[0],values[2]]:values;
    if(ipNumber(local)===null||ipNumber(global)===null)return null;
    if(!protocol)return {local,global};
    const [localPort,globalPort]=[values[1],values[3]].map(value=>acl.servicePorts[value==='www'?'http':value]??Number(value));
    if(![localPort,globalPort].every(port=>Number.isInteger(port)&&port>0&&port<65536))return null;
    return {protocol,local,localPort,global,globalPort};
  }
  function runRouter(lab,scenario,session,input,readOnly=false){
    const configMode=['global','interface'].includes(session.mode);
    const text=root.ReteZeroCli.normalize(input,configMode).toLowerCase();
    const command=configMode?text.replace(/^do /,''):text;
    const moved=acl.navigate(session,text);
    if(moved!==null)return moved;
    if(command==='show ip nat translations'){
      if(!readOnly&&lab.translations.length)lab.observed.translations=true;
      return showTranslations(lab);
    }
    if(command==='show ip nat statistics')return showStatistics(lab);
    if(/^show (?:ip )?access-lists?$/.test(command))return acl.showLists(lab);
    if(command==='show ip interface brief'){
      return ['Interface              IP-Address      OK? Method Status                Protocol',
        ...scenario.devices.map(device=>('GigabitEthernet'+device.port.slice(2)).padEnd(23)+routerIp(device).padEnd(16)+'YES manual up                    up')].join('\n');
    }
    if(command==='show running-config'){
      if(session.mode==='user')return '% Digita prima enable: show running-config richiede la modalità privilegiata.';
      return showRunning(lab,scenario);
    }
    if(readOnly)return scenario.site?'% Intervento completato. Puoi consultare la configurazione con show.'
      :'% Prova già superata. Puoi consultare la configurazione con show.';
    const changed=()=>{lab.observed={};return '';};
    if(command==='clear ip nat translation *'&&(session.mode==='exec'||(configMode&&command!==text))){
      lab.translations=[];
      return changed();
    }
    const side=text.match(/^(no )?ip nat (inside|outside)$/);
    if(side&&session.mode==='interface'){
      for(const port of session.range??[session.port]){
        if(!side[1])lab.sides[port]=side[2];
        else if(lab.sides[port]===side[2])delete lab.sides[port];
      }
      lab.translations=[];
      return changed();
    }
    if(session.mode==='global'){
      const rule=text.match(/^access-list (\d+) (.+)$/);
      if(rule){
        const id=Number(rule[1]),parsed=parseRule(id,rule[2].split(' '));
        if(!parsed)return '% Regola non valida. Controlla numero, indirizzi e wildcard.';
        const list=lab.lists[id]??=[];
        if(list.some(({text})=>text===parsed.text))return '';
        list.push(parsed);
        return changed();
      }
      const remove=text.match(/^no access-list (\d+)$/);
      if(remove){
        delete lab.lists[remove[1]];
        return changed();
      }
      const source=text.match(/^(no )?ip nat inside source (static|list)(?: (.+))?$/);
      if(source)return (source[2]==='static'?editStatic:editPat)(lab,scenario,(source[3]??'').split(' '),Boolean(source[1]),changed);
    }
    if(side)return '% Seleziona prima una porta con interface, poi indica se è inside o outside.';
    if(/^(no )?ip nat inside source /.test(text))return '% Questo comando va scritto dal prompt di configurazione globale.';
    return '% Comando non riconosciuto in questa modalità. Consulta Strumenti.';
  }
  function editStatic(lab,scenario,args,remove,changed){
    const rule=readStatic(args,scenario);
    if(!rule)return '% Regola non valida. Indica prima l’indirizzo privato e poi quello pubblico, con le porte se scrivi tcp o udp.';
    const line=staticText(rule);
    const index=lab.statics.findIndex(other=>staticText(other)===line);
    if(remove){
      if(index<0)return '% Traduzione non trovata.';
      lab.statics.splice(index,1);
      lab.translations=[];
      return changed();
    }
    if(index>=0)return '';
    const local=scenario.devices.find(device=>device.ip===rule.global&&device.port!==WAN);
    if(local)return `% ${rule.global} è un indirizzo privato. Scrivi prima l’indirizzo del dispositivo interno, poi quello pubblico.`;
    const conflict=lab.statics.find(other=>other.protocol===rule.protocol&&(
      (other.global===rule.global&&other.globalPort===rule.globalPort)||(!rule.protocol&&other.local===rule.local)));
    if(conflict)return `% similar static entry (${conflict.local} -> ${conflict.global}) already exists`;
    lab.statics.push(rule);
    return changed();
  }
  function editPat(lab,scenario,args,remove,changed){
    const [number,word,port,overload,...extra]=args;
    const list=Number(number);
    if(!listType(list)||word!=='interface'||!scenario.devices.some(device=>device.port===port)||extra.length||(overload&&overload!=='overload')){
      return '% Comando non valido. Indica il numero della lista e la porta esterna.';
    }
    const index=lab.pats.findIndex(pat=>pat.list===list);
    if(remove){
      if(lab.pats[index]?.port!==port)return '% Traduzione non trovata.';
      lab.pats.splice(index,1);
      lab.translations=[];
      return changed();
    }
    if(!overload)return '% Aggiungi overload per condividere l’indirizzo della porta tra più dispositivi.';
    if(lab.pats[index]?.port===port)return '';
    if(index>=0)lab.pats.splice(index,1);
    lab.pats.push({list,port});
    return changed();
  }

  // Nome del server: corrisponde all’indirizzo che si usa da Internet.
  const publicAddress=scenario=>external(scenario).host?external(scenario).ip:scenario.publicIp;
  // attempt, online, dns e help cambiano solo dove il router ha anche un firewall.
  function pcReply(lab,scenario,device,input,{attempt=probe,online=device===external(scenario)||Boolean(outbound(lab,scenario,device)),dns=external(scenario).gateway,help=acl.pcHelp}={}){
    const request=acl.readPcCommand(input);
    const {command,address,port,host,service}=request;
    const server=scenario.devices.find(node=>node.host);
    if(command==='ipconfig'&&(!address||address==='/all')&&!port){
      return RZAppServices.formatIpconfig(device.ip,mask,device.gateway,address==='/all'?dns:undefined);
    }
    const lookup=name=>online&&name===server.host?publicAddress(scenario):undefined;
    if(command==='nslookup'&&host&&!port)return RZAppServices.formatNslookup(host,{address:lookup(host)},dns,online);
    if(!/^(?:help|\?|ipconfig|ping|curl|ftp|telnet|nslookup)(?:\s|$)/i.test(input.trim()))return 'Comando non riconosciuto. '+help;
    if(!service||!host)return help;
    const destination=ipNumber(host)===null?lookup(host):host;
    if(!destination)return service==='icmp'?`Ping request could not find host ${host}. Please check the name and try again.`
      :'Destinazione sconosciuta. Consulta la scheda tecnica.';
    if(service==='icmp'){
      const result=attempt(lab,scenario,device,destination,service,false);
      const observed=lab.observed;
      return {destination,ttl:result.allowed?result.ttl:null,packet:result.allowed?result.packet:undefined,record(){
        if(lab.observed===observed)attempt(lab,scenario,device,destination,service);
      }};
    }
    const result=attempt(lab,scenario,device,destination,service);
    // Il servizio è quello del server raggiunto, all’indirizzo usato dal PC.
    const target={...(result.target??{}),ip:destination};
    return {message:acl.serviceReply(request,target,result.allowed),packet:result.allowed?result.packet:undefined};
  }
  const runPc=(lab,scenario,device,input)=>pcReply(lab,scenario,device,input);
  root.RZNat={title,intro,completion,lessons,missions,storm,createLab,prepareLab,results,runRouter,runPc,pcReply,probe,route,addTranslation,staticText,patText,routerIp,publicAddress,external,portName,outsidePort:WAN};
})(globalThis);
