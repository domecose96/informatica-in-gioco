/* Sicurezza del router e firewall didattici: accessi e filtri simulati, senza traffico di rete. */
(function(root){
  'use strict';
  const acl=root.RZAcl,nat=root.RZNat;
  const {ipNumber,parseRule,findRule,listType}=acl;
  const title='Le chiavi della rete';
  const intro=[title,'Al Centro reti di Borgo Est qualcuno da fuori prova a entrare nel router. Prima di andarci, esercitati al Galilei con gli accessi protetti, SSH e il firewall.','Giorno 10 · 07:45'];
  const completion=['Reti al sicuro','Il router del Centro reti si gestisce solo dalla rete dei tecnici. L’Ospedale è di nuovo online e da Internet rientrano soltanto le risposte.','Giorno 10 · 17:16'];
  const mask='255.255.255.0';
  const [LAN1,LAN2,WAN]=['gi0/0','gi0/1','gi0/2'];
  const managementPorts={ssh:22,telnet:23};
  const credentials={user:'tecnico',password:'Rete-2026',secret:'Valle-2026'};
  const device=(id,name,ip,gateway,port,host)=>({id,name,ip,gateway,port,host});
  const outsideHost=(name,prefix,last,host)=>({...device('esterno',name,prefix+last,prefix+'1',WAN,host),routerIp:prefix+'2'});
  const makeCheck=(label,pc,service,address,allowed,instruction)=>({label,pc,service,address,allowed,instruction});
  const concepts={
    modes:['Chi può configurare','Chi arriva alla modalità privilegiata può cambiare tutta la rete. Appena acceso, un router lascia passare chiunque digiti enable. Il primo passo è chiedere una password.'],
    secret:['Password della modalità privilegiata',[
      ['enable secret <password>','Dal prompt R-SIC(config)# imposta la password richiesta da enable.']
    ],'Il router conserva un’impronta della password e non il testo che hai scritto. Maiuscole e minuscole contano. Mentre digiti la password al prompt Password: il terminale non la mostra.'],
    users:['Un nome per ogni tecnico',[
      ['username <nome> secret <password>','Dal prompt R-SIC(config)# crea un utente sul router.'],
      ['line console 0','Seleziona la console, cioè l’accesso diretto con il cavo.'],
      ['login local','Dal prompt R-SIC(config-line)# chiede nome e password di un utente del router.']
    ],'Con utenti distinti si sa chi è entrato e si può togliere l’accesso a una sola persona.'],
    reenter:['Prova a rientrare','Torna al prompt R-SIC# con end e chiudi la sessione con exit. Il router chiede Username: e Password:. Poi enable chiede la password della modalità privilegiata. Con show running-config controlla come sono salvate le password.'],
    remote:['Telnet e SSH','Un router si può gestire anche a distanza, dal terminale di un PC. Telnet usa TCP 23 e invia tutto in chiaro, password compresa. SSH usa TCP 22 e cifra l’intera sessione. Chi intercetta il traffico vede solo dati illeggibili.'],
    keys:['Prepara SSH',[
      ['ip domain-name <dominio>','Dal prompt R-SIC(config)# completa il nome del router, usato per le chiavi.'],
      ['crypto key generate rsa modulus <bit>','Crea la coppia di chiavi per la cifratura.'],
      ['ip ssh version 2','Accetta solo la versione 2 di SSH.']
    ],'Senza chiavi il servizio SSH resta spento. Usa chiavi di almeno 2048 bit.'],
    vty:['Le linee per l’accesso remoto',[
      ['line vty 0 4','Dal prompt R-SIC(config)# seleziona le cinque linee degli accessi remoti.'],
      ['transport input ssh','Dal prompt R-SIC(config-line)# accetta SSH e rifiuta Telnet.'],
      ['access-class <numero> in','Applica alle linee una ACL standard con le reti autorizzate.']
    ],'La ACL si crea dal prompt R-SIC(config)# come nel Capitolo 07. Anche qui serve login local.'],
    client:['Entra dal PC',[
      ['ssh -l <utente> <IP-del-router>','Dal terminale del PC (C:\\>) apre una sessione cifrata. Con exit la chiudi.'],
      ['telnet <IP-del-router>','Prova l’accesso con Telnet.']
    ],'Usa il gateway del PC come indirizzo del router. Dalla rete autorizzata compare il prompt del router. Negli altri casi la connessione viene rifiutata.'],
    firewall:['Che cosa fa un firewall','Un firewall separa una rete fidata da una che non lo è. La regola di partenza è bloccare tutto quello che arriva da Internet e aprire solo ciò che serve. Sul router si ottiene con una ACL estesa applicata in entrata sulla porta esterna.'],
    replies:['Anche le risposte arrivano da fuori','Quando un PC apre un sito, la risposta entra dalla porta esterna. Una ACL guarda un pacchetto alla volta e non sa che è una risposta, quindi la blocca. Se provi ora dal PC Aula, il Server esterno non risponde più.'],
    inspect:['Ricorda le connessioni',[
      ['ip inspect name <nome> <protocollo>','Dal prompt R-SIC(config)# aggiunge un protocollo da controllare. Ripetilo per tcp, udp e icmp.'],
      ['ip inspect <nome> out','Dal prompt R-SIC(config-if)# controlla le connessioni che escono da quella porta.']
    ],'Il router annota le connessioni aperte dall’interno e lascia rientrare solo le loro risposte. Questo è un firewall con stato, in inglese stateful.'],
    sessions:['Leggi le connessioni',[
      ['show ip inspect sessions','Dal prompt R-SIC# mostra le connessioni che il firewall sta seguendo.']
    ],'Ogni riga indica chi ha aperto la connessione e verso chi. Un tentativo partito da Internet non compare, perché la ACL lo ferma prima.']
  };
  const managementDevices=[
    device('tecnici','PC Tecnici','192.168.241.21','192.168.241.254',LAN1),
    device('aula','PC Aula','192.168.242.21','192.168.242.254',LAN2),
    device('server','Server Galilei','192.168.243.53','192.168.243.1',WAN,'server.galilei.test')
  ];
  const lessonNet='203.0.113.';
  const lessons=[
    {title:'Accesso protetto',router:'R-SIC',goal:'access',devices:managementDevices,
      question:'Sul router, proteggi la modalità privilegiata con la password indicata nella scheda tecnica.',
      userText:'Sul router, crea l’utente tecnico con la password indicata nella scheda tecnica.',
      consoleText:'Sulla console del router, chiedi nome e password degli utenti creati.',
      enterText:'Esci dal router e rientra come tecnico fino alla modalità privilegiata.',
      runningText:'Sul router, visualizza la configurazione e controlla come sono salvate le password.',
      checks:[],
      concepts:[concepts.modes,concepts.secret,concepts.users,concepts.reenter],
      examples:[['Digitando enable','','Si entra subito','Con password','Si entra solo se è corretta','Senza password'],
        ['Modalità privilegiata','R1(config)#','enable secret Esempio-1','Al prompt','Password:'],
        ['Utente','R1(config)#','username anna secret Esempio-2','Sulla console','login local'],
        ['Nella configurazione','','Esempio-1','Salvata','$9$…','Scritta']]},
    {title:'SSH al posto di Telnet',router:'R-SIC',goal:'ssh',seed:'access',domain:'galilei.test',devices:managementDevices,
      question:'Sul router, imposta il dominio indicato nella scheda tecnica e genera chiavi RSA da 2048 bit.',
      versionText:'Sul router, accetta solo la versione 2 di SSH.',
      transportText:'Sulle linee vty, accetta soltanto SSH con gli utenti del router.',
      classText:'Sulle linee vty, consenti l’accesso solo alla rete del PC Tecnici con una ACL standard.',
      checks:[
        makeCheck('Dal PC Tecnici, entra nel router con SSH.','tecnici','ssh','192.168.241.254',true),
        makeCheck('Dal PC Aula, prova SSH verso il router e verifica che venga rifiutato.','aula','ssh','192.168.242.254',false),
        makeCheck('Dal PC Tecnici, prova Telnet verso il router e verifica che venga rifiutato.','tecnici','telnet','192.168.241.254',false)
      ],
      concepts:[concepts.remote,concepts.keys,concepts.vty,concepts.client],
      examples:[['Password intercettata','','Leggibile','SSH','Cifrata','Telnet'],
        ['Chiavi','R1(config)#','crypto key generate rsa modulus 2048','Prima serve','ip domain-name'],
        ['Rete autorizzata','R1(config-line)#','access-class 10 in','La ACL 10','access-list 10 permit 10.1.1.0 0.0.0.255'],
        ['Accesso remoto','','ssh -l anna 10.1.1.1','Risposta','Password:']]},
    {title:'Il firewall',router:'R-SIC',goal:'firewall',internet:true,publicIp:lessonNet+'2',inside:[LAN1,LAN2],
      devices:[device('aula','PC Aula','192.168.231.21','192.168.231.254',LAN1),
        device('segreteria','PC Segreteria','192.168.232.21','192.168.232.254',LAN2),
        outsideHost('Server esterno',lessonNet,'53','portale.internet.test')],
      question:'Sul router, crea una ACL estesa che blocchi tutto il traffico IP e applicala in entrata sulla porta verso Internet.',
      inspectText:'Sul router, controlla le connessioni TCP, UDP e ICMP che escono verso Internet.',
      checks:[
        makeCheck('Dal PC Aula, verifica che il Server esterno risponda via HTTP.','aula','http',lessonNet+'53',true),
        makeCheck('Dal PC Segreteria, verifica che il Server esterno risponda al ping.','segreteria','icmp',lessonNet+'53',true),
        makeCheck('Dal Server esterno, prova il ping verso 203.0.113.2 e verifica che le richieste scadano.','esterno','icmp',lessonNet+'2',false)
      ],
      sessionsText:'Sul router, visualizza le connessioni seguite dal firewall.',
      concepts:[concepts.firewall,concepts.replies,concepts.inspect,concepts.sessions],
      examples:[['Blocca tutto','ACL 101','access-list 101 deny ip any any','Porta esterna','ip access-group 101 in'],
        ['Risposta di un sito','','Bloccata','Firewall con stato','Lasciata passare','Solo ACL'],
        ['Controllo TCP','R1(config)#','ip inspect name CONTROLLO tcp','Porta esterna','ip inspect CONTROLLO out'],
        ['Connessione','','10.1.1.20:49152','Verso','198.51.100.5:80','Aperta da']]}
  ];
  const fieldNet='198.51.100.',hospitalNet='192.0.2.';
  const missions=[
    {site:'network-centre',title:'La porta dimenticata',router:'R-CENTRO',goal:'field',seed:'field',domain:'centroreti.test',
      internet:true,publicIp:fieldNet+'2',inside:[LAN1,LAN2],
      devices:[device('tecnici','PC Tecnici','192.168.180.21','192.168.180.254',LAN1),
        device('server','Server Centro reti','192.168.190.10','192.168.190.254',LAN2,'centroreti.vallenord.test'),
        outsideHost('PC esterno',fieldNet,'21')],
      question:'Controlla la configurazione di R-CENTRO e cerca l’accesso rimasto aperto.',
      firewallText:'Chiudi al traffico di Internet tutto tranne il sito del Centro reti.',
      managementText:'Rendi R-CENTRO gestibile solo dalla rete dei tecnici e solo con una connessione cifrata.',
      checks:[
        makeCheck('Dal PC Tecnici si entra nel router in modo sicuro.','tecnici','ssh','192.168.180.254',true,'Dal PC Tecnici, entra nel router con una connessione cifrata.'),
        makeCheck('Dal PC esterno il router non accetta più Telnet.','esterno','telnet',fieldNet+'2',false,'Dal PC esterno, prova Telnet verso l’indirizzo pubblico e verifica che la connessione non si apra.'),
        makeCheck('Dal PC esterno il sito del Centro reti si apre.','esterno','http',fieldNet+'2',true,'Dal PC esterno, verifica che il sito risponda via HTTP all’indirizzo pubblico. Puoi usare il Browser in Servizi.'),
        makeCheck('Dal PC Tecnici si raggiunge ancora Internet.','tecnici','icmp',fieldNet+'21',true,'Dal PC Tecnici, verifica che il PC esterno risponda al ping.')
      ],
      page:['Centro reti di Borgo Est','Lo stato dei collegamenti del quartiere.'],
      story:'Durante la notte qualcuno ha provato a entrare nel router del Centro reti da Internet. Trova l’accesso rimasto aperto e chiudilo. Il sito deve restare online e i tecnici devono poter lavorare.',
      info:'Centro reti · Accessi e firewall',instruction:'Raggiungi il Centro reti di Borgo Est e chiudi l’accesso rimasto aperto.',
      notice:['La porta dimenticata','Stanotte qualcuno ha provato a entrare nel router del Centro reti da Internet. Vai a Borgo Est, trova l’accesso rimasto aperto e proteggi il router senza spegnere il sito.','Giorno 10 · 11:42']},
    {site:'hospital',title:'Le risposte bloccate',router:'R-OSP',goal:'answers',seed:'closed',domain:'ospedale.test',
      internet:true,publicIp:hospitalNet+'2',inside:[LAN1,LAN2],
      devices:[device('accettazione','PC Accettazione','192.168.210.21','192.168.210.254',LAN1),
        device('reparto','PC Reparto','192.168.220.21','192.168.220.254',LAN2),
        outsideHost('Archivio farmaci',hospitalNet,'53','farmaci.internet.test')],
      question:'Controlla la configurazione di R-OSP e cerca che cosa ferma i PC.',
      onlineText:'Fai tornare online le due reti: siti, nomi e ping devono funzionare. Nessuna connessione partita da Internet deve entrare.',
      checks:[
        makeCheck('Dal PC Accettazione si apre l’archivio dei farmaci.','accettazione','http',hospitalNet+'53',true,'Dal PC Accettazione, apri l’archivio dei farmaci via HTTP. Puoi usare il Browser in Servizi.'),
        makeCheck('Dal PC Reparto si raggiunge Internet.','reparto','icmp',hospitalNet+'53',true,'Dal PC Reparto, verifica che l’Archivio farmaci risponda al ping.'),
        makeCheck('Da Internet il router dell’Ospedale non risponde.','esterno','icmp',hospitalNet+'2',false,'Dall’Archivio farmaci, prova il ping verso l’indirizzo pubblico dell’Ospedale e verifica che le richieste scadano.')
      ],
      sessionsText:'Su R-OSP, visualizza le connessioni aperte dai PC.',
      page:['Archivio nazionale dei farmaci','Schede e dosaggi per il personale sanitario.'],
      story:'Dopo i tentativi di stanotte il router dell’Ospedale è stato chiuso verso Internet. Da allora i medici non aprono più l’archivio dei farmaci. Riporta online i PC senza riaprire la rete a chi arriva da fuori.',
      header:{eyebrow:'GIORNO 10 · VALLE NORD',doneLabel:'OSPEDALE ONLINE'},
      hint:'<p>I PC riescono a inviare le richieste, ma non ricevono niente. Leggi la regola applicata in entrata sulla porta verso Internet e pensa a che cosa succede alle risposte.</p><p>La regola è giusta e può restare. Al router manca il modo di riconoscere le risposte alle connessioni partite da dentro. Ricorda che un sito, un nome e un ping usano protocolli diversi.</p>',
      info:'Ospedale · Firewall',instruction:'Raggiungi l’Ospedale e riporta online i suoi PC.',
      notice:['Le risposte bloccate','Il Centro reti è al sicuro. All’Ospedale hanno chiuso il router verso Internet e ora i medici non aprono più l’archivio dei farmaci. Riportali online senza riaprire la rete all’esterno.','Giorno 10 · 14:53']}
  ];

  const {routerIp,external}=nat;
  const network=address=>address.replace(/\.\d+$/,'.0');
  const routerIps=scenario=>scenario.devices.map(routerIp);
  // Impronta della password: basta a riconoscerla e non la mostra nella configurazione.
  function digest(text){
    let result='';
    for(let round=1;round<=4;round++){
      let hash=2166136261^round;
      for(const char of text)hash=Math.imul(hash^char.codePointAt(0),16777619);
      result+=(hash>>>0).toString(36);
    }
    return '$9$'+result;
  }
  function createLab(scenario){
    const lab={...nat.createLab({...scenario,seed:scenario.internet}),bindings:{},inspects:{},inspectBindings:{},sessions:[],
      secret:null,users:{},domain:null,keys:0,sshVersion:null,lines:{console:{},vty:{transport:['telnet'],login:null}}};
    if(scenario.internet){
      const clients=scenario.devices.filter(node=>node.port!==WAN&&!node.host);
      lab.lists[1]=clients.map(node=>parseRule(1,['permit',network(node.ip),'0.0.0.255']));
    }
    if(scenario.seed){
      lab.secret=digest(credentials.secret);
      lab.users[credentials.user]=digest(credentials.password);
      lab.lines.vty.login='local';
    }
    if(scenario.seed==='closed'){
      Object.assign(lab,{domain:scenario.domain,keys:2048,sshVersion:2,bindings:{[WAN]:{in:100}}});
      lab.lines.console.login='local';
      lab.lines.vty.transport=['ssh'];
      lab.lists[100]=[parseRule(100,['deny','ip','any','any'])];
    }
    if(scenario.seed==='field'){
      const server=scenario.devices.find(node=>node.host);
      const destination='host '+scenario.publicIp;
      Object.assign(lab,{domain:scenario.domain,keys:2048,sshVersion:2,
        inspects:{firewall:{name:'FIREWALL',protocols:['tcp','udp','icmp']}},inspectBindings:{[WAN]:{out:'firewall'}},bindings:{[WAN]:{in:100}}});
      lab.lines.console.login='local';
      lab.lines.vty.transport=['telnet','ssh'];
      lab.statics.push({protocol:'tcp',local:server.ip,localPort:80,global:scenario.publicIp,globalPort:80});
      lab.lists[100]=[`permit tcp any ${destination} eq 80`,`permit tcp any ${destination} eq 23`,'deny ip any any']
        .map(rule=>parseRule(100,rule.split(' ')));
    }
    return lab;
  }
  const prepareLab=(scenario,saved)=>saved??createLab(scenario);

  // Come su Cisco, una lista applicata ma senza regole lascia passare tutto.
  function passes(lab,port,direction,packet,count){
    const list=lab.lists[lab.bindings[port]?.[direction]];
    if(!list?.length)return true;
    const rule=findRule(list,packet);
    if(rule&&count)rule.hits=(rule.hits??0)+count;
    return rule?.action==='permit';
  }
  const protocolOf=service=>service==='icmp'?'icmp':service==='dns'?'udp':'tcp';
  const portOf=service=>service==='dns'?53:managementPorts[service]??acl.servicePorts[service];
  const inspects=(lab,port,direction,protocol)=>Boolean(lab.inspects[lab.inspectBindings[port]?.[direction]]?.protocols.includes(protocol));

  function baseRoute(lab,scenario,from,address,service){
    if(scenario.internet)return nat.route(lab,scenario,from,address,service);
    const target=scenario.devices.find(node=>node.ip===address);
    if(target)return {allowed:service==='icmp'||Boolean(target.host),target,ttl:target.ip===from.ip?128:127};
    return {allowed:service==='icmp'&&routerIps(scenario).includes(address),ttl:255};
  }
  // Segue la richiesta e la risposta attraverso le liste del router.
  function route(lab,scenario,from,address,service,count=0){
    const base=baseRoute(lab,scenario,from,address,service);
    const {target}=base;
    const onRouter=!target&&routerIps(scenario).includes(address);
    if(target?.ip===from.ip)return base;
    const result={...base,onRouter};
    if(managementPorts[service])result.allowed=onRouter;
    const protocol=protocolOf(service),port=portOf(service);
    const packet=(source,destination,port)=>({source:ipNumber(source),destination:ipNumber(destination),protocol,port});
    const exit=target?.port??(onRouter?null:WAN);
    const translated=base.packet?.label==='Sorgente'?base.packet.after:from.ip;
    const inner=target?.ip??address;
    result.inspected=inspects(lab,from.port,'in',protocol)||(exit!==null&&inspects(lab,exit,'out',protocol));
    let open=passes(lab,from.port,'in',packet(from.ip,address,port),count)
      &&(exit===null||passes(lab,exit,'out',packet(translated,inner,port),count));
    // Le risposte del router stesso non passano dalle sue liste in uscita.
    if(open&&exit!==null&&!result.inspected){
      open=passes(lab,exit,'in',packet(inner,translated,49152),count)&&passes(lab,from.port,'out',packet(address,from.ip,49152),count);
    }
    if(!open){
      result.allowed=false;
      result.filtered=true;
    }
    return result;
  }
  // Il DNS del provider risponde solo se la risposta riesce a rientrare.
  function resolves(lab,scenario,from){
    const lookup=route(lab,scenario,from,external(scenario).gateway,'dns');
    return Boolean(lookup.packet)&&!lookup.filtered;
  }
  const observationKey=(scenario,pc,service,address)=>pc+'-'+service+'-'+(managementPorts[service]&&routerIps(scenario).includes(address)?'router':address);
  function probe(lab,scenario,from,address,service,record=true){
    const result=route(lab,scenario,from,address,service,record?(service==='icmp'?4:1):0);
    if(record){
      if(result.allowed&&scenario.internet){
        nat.probe(lab,scenario,from,address,service);
        const entry=result.entry&&lab.translations.at(-1);
        if(entry&&result.inspected)lab.sessions=[...lab.sessions,{protocol:entry.protocol,source:from.ip,sourcePort:entry.localPort,
          destination:address,destinationPort:entry.outsidePort}].slice(-8);
      }
      lab.observed[observationKey(scenario,from.id,service,address)]=result.allowed;
    }
    return result;
  }
  // Accesso remoto al router: open, refused o timeout.
  function remoteAccess(lab,scenario,from,address,service,count=0){
    const result=route(lab,scenario,from,address,service,count);
    if(result.filtered)return 'timeout';
    if(!result.onRouter)return result.target?'refused':'timeout';
    const {transport,accessClass,login}=lab.lines.vty;
    const list=lab.lists[accessClass];
    const permitted=!list?.length||findRule(list,{source:ipNumber(from.ip),destination:ipNumber(address),protocol:'tcp',port:managementPorts[service]})?.action==='permit';
    if(!permitted||!transport.includes(service))return 'refused';
    if(service==='ssh'&&(!lab.keys||login!=='local'))return 'refused';
    return 'open';
  }

  const observes=(lab,scenario,check)=>lab.observed[observationKey(scenario,check.pc,check.service,check.address)]===check.allowed;
  function holds(lab,scenario,check){
    const from=scenario.devices.find(node=>node.id===check.pc);
    if(!managementPorts[check.service])return route(lab,scenario,from,check.address,check.service).allowed===check.allowed;
    const isOpen=address=>remoteAccess(lab,scenario,from,address,check.service)==='open';
    return check.allowed?isOpen(check.address):!routerIps(scenario).some(isOpen);
  }
  // Pacchetti di prova in arrivo da Internet: la lista deve fermarli tutti.
  function closedFromInternet(lab,scenario){
    const source=ipNumber(external(scenario).ip),destination=ipNumber(scenario.publicIp);
    return [['icmp'],['udp',53],['tcp',21],['tcp',22],['tcp',23],['tcp',25],...(scenario.goal==='field'?[]:[['tcp',80]])]
      .every(([protocol,port])=>!passes(lab,WAN,'in',{source,destination,protocol,port}));
  }
  const siteOpen=(lab,scenario)=>route(lab,scenario,external(scenario),scenario.publicIp,'http').allowed;
  // Siti, ping e nomi: le risposte devono tornare ai PC delle due reti.
  const browses=(lab,scenario,from)=>['http','icmp'].every(service=>route(lab,scenario,from,external(scenario).ip,service).allowed)&&resolves(lab,scenario,from);
  // L’accesso vale per tutta la rete dei tecnici e per nessun’altra.
  function managedByTechnicians(lab,scenario){
    const [technicians,...others]=scenario.devices;
    const neighbour={...technicians,ip:root.ReteZero.address(ipNumber(technicians.ip)+20)};
    const open=(from,service)=>routerIps(scenario).some(address=>remoteAccess(lab,scenario,from,address,service)==='open');
    return [technicians,neighbour].every(from=>remoteAccess(lab,scenario,from,technicians.gateway,'ssh')==='open'&&!open(from,'telnet'))
      &&others.every(from=>!open(from,'ssh')&&!open(from,'telnet'));
  }
  function results(lab,scenario){
    const {console:consoleLine,vty}=lab.lines;
    const hasUser=Object.keys(lab.users).length>0;
    const steps=[];
    if(scenario.goal==='access')steps.push(
      [Boolean(lab.secret),scenario.question],
      [hasUser,scenario.userText],
      [consoleLine.login==='local'&&hasUser,scenario.consoleText],
      [Boolean(lab.observed.access),scenario.enterText],
      [Boolean(lab.observed.running),scenario.runningText]);
    if(scenario.goal==='ssh')steps.push(
      [lab.domain===scenario.domain&&lab.keys>=2048,scenario.question],
      [lab.sshVersion===2,scenario.versionText],
      [vty.transport.join()==='ssh'&&vty.login==='local',scenario.transportText],
      [managedByTechnicians(lab,scenario),scenario.classText]);
    if(scenario.goal==='firewall')steps.push(
      [closedFromInternet(lab,scenario),scenario.question],
      [scenario.devices.slice(0,2).every(node=>['tcp','udp','icmp'].every(protocol=>
        inspects(lab,WAN,'out',protocol)||inspects(lab,node.port,'in',protocol))),scenario.inspectText]);
    if(scenario.goal==='field')steps.push(
      [Boolean(lab.inspection),scenario.question],
      [closedFromInternet(lab,scenario)&&siteOpen(lab,scenario),scenario.firewallText],
      [managedByTechnicians(lab,scenario),scenario.managementText]);
    if(scenario.goal==='answers')steps.push(
      [Boolean(lab.inspection),scenario.question],
      [closedFromInternet(lab,scenario)&&scenario.devices.slice(0,2).every(node=>browses(lab,scenario,node)),scenario.onlineText]);
    for(const check of scenario.checks)steps.push([holds(lab,scenario,check)&&observes(lab,scenario,check),check.label,check.instruction??check.label]);
    if(scenario.sessionsText)steps.push([Boolean(lab.observed.sessions),scenario.sessionsText]);
    return steps;
  }

  // Le credenziali della scheda tecnica valgono sempre, così una password dimenticata non blocca il laboratorio.
  const knowsSecret=(lab,password)=>[lab.secret,digest(credentials.secret)].includes(digest(password));
  const knowsUser=(lab,name,password)=>Object.keys(lab.users).length>0&&(
    (Object.hasOwn(lab.users,name)&&lab.users[name]===digest(password))||(name===credentials.user&&password===credentials.password));
  // All’apertura della console il router chiede l’accesso, se è protetta.
  function openSession(lab,session){
    session.mode='user';
    delete session.range;
    delete session.signedIn;
    if(lab.lines.console.login==='local'&&Object.keys(lab.users).length)session.ask='Username:';
  }
  // Risposta a una richiesta Username: o Password: del router.
  function answer(lab,session,input,readOnly){
    if(session.ask==='Username:'){
      session.user=input.trim();
      session.ask='Password:';
      return '';
    }
    delete session.ask;
    if(session.enabling){
      delete session.enabling;
      if(!knowsSecret(lab,input))return '% Bad secrets';
      session.mode='exec';
      if(session.signedIn&&!readOnly)lab.observed.access=true;
      return '';
    }
    if(!knowsUser(lab,session.user,input)){
      session.ask='Username:';
      return '% Login invalid';
    }
    session.signedIn=true;
    return '';
  }
  const interfaceName=port=>'GigabitEthernet'+port.slice(2);
  function showRunning(lab,scenario){
    const {console:consoleLine,vty}=lab.lines;
    return ['Building configuration...','!','hostname '+scenario.router,'!',
      ...(lab.secret?['enable secret 9 '+lab.secret]:[]),
      ...Object.entries(lab.users).map(([name,secret])=>`username ${name} secret 9 ${secret}`),
      ...(lab.domain?['ip domain-name '+lab.domain]:[]),
      ...(lab.sshVersion?['ip ssh version '+lab.sshVersion]:[]),
      ...Object.values(lab.inspects).flatMap(({name,protocols})=>protocols.map(protocol=>`ip inspect name ${name} ${protocol}`)),'!',
      ...scenario.devices.flatMap(({port},index)=>[`interface ${interfaceName(port)}`,` ip address ${routerIps(scenario)[index]} ${mask}`,
        ...Object.entries(lab.bindings[port]??{}).map(([direction,id])=>` ip access-group ${id} ${direction}`),
        ...(lab.sides[port]?[' ip nat '+lab.sides[port]]:[]),
        ...Object.entries(lab.inspectBindings[port]??{}).map(([direction,id])=>` ip inspect ${lab.inspects[id]?.name??id} ${direction}`),'!']),
      ...lab.pats.map(nat.patText),...lab.statics.map(nat.staticText),
      ...Object.entries(lab.lists).flatMap(([id,rules])=>rules.map(rule=>`access-list ${id} ${rule.text}`)),'!',
      'line con 0',...(consoleLine.login?[' login local']:[]),
      'line vty 0 4',...(vty.accessClass?[` access-class ${vty.accessClass} in`]:[]),...(vty.login?[' login local']:[]),
      ' transport input '+(vty.transport.join(' ')||'none'),'!','end'].join('\n');
  }
  function showSessions(lab){
    if(!lab.sessions.length)return '';
    return ['Established Sessions',...lab.sessions.map(({protocol,source,sourcePort,destination,destinationPort})=>
      ` (${source}:${sourcePort})=>(${destination}:${destinationPort}) ${protocol} SIS_OPEN`)].join('\n');
  }
  function showInspect(lab){
    return Object.entries(lab.inspects).flatMap(([id,{name,protocols}])=>['Inspection name '+name,...protocols.map(protocol=>'    '+protocol),
      ...Object.entries(lab.inspectBindings).flatMap(([port,sides])=>Object.entries(sides).filter(([,bound])=>bound===id)
        .map(([direction])=>`  Interface ${interfaceName(port)} · ${direction}`))]).join('\n');
  }
  const unknown='% Comando non riconosciuto in questa modalità. Consulta Strumenti.';
  function generateKeys(lab,scenario,bits){
    if(!Number.isInteger(bits)||bits<360||bits>4096)return '% Scegli una dimensione da 360 a 4096 bit.';
    lab.keys=bits;
    lab.observed={};
    return `The name for the keys will be: ${scenario.router}.${lab.domain}\n% Generating ${bits} bit RSA keys, keys will be non-exportable...\n[OK]`;
  }
  // Comandi di sicurezza dalla configurazione globale; null se il comando non è di questo capitolo.
  function configure(lab,scenario,session,raw,text){
    const changed=()=>{lab.observed={};return '';};
    const secret=raw.match(/^enable secret (\S+)$/i);
    if(secret){
      lab.secret=digest(secret[1]);
      return changed();
    }
    if(text==='no enable secret'){lab.secret=null;return changed();}
    if(/^enable password /.test(text))return '% enable password salva la password in chiaro. Usa enable secret.';
    const user=raw.match(/^username (\S+)(?: privilege \d+)? (?:secret|sec) (\S+)$/i);
    if(user){
      lab.users[user[1]]=digest(user[2]);
      return changed();
    }
    const removed=raw.match(/^no username (\S+)$/i);
    if(removed){
      if(!Object.hasOwn(lab.users,removed[1]))return '% Utente non trovato.';
      delete lab.users[removed[1]];
      return changed();
    }
    if(/^username \S+ password /.test(text))return '% Con password il testo resta leggibile. Usa secret.';
    const domain=text.match(/^ip domain(?:-name| name) (\S+)$/);
    if(domain){lab.domain=domain[1];return changed();}
    if(/^no ip domain(?:-name| name)/.test(text)){lab.domain=null;return changed();}
    const keys=text.match(/^crypto key generate rsa(?: general-keys)?(?: modulus (\d+))?$/);
    if(keys){
      if(!lab.domain)return '% Please define a domain-name first.';
      if(keys[1])return generateKeys(lab,scenario,Number(keys[1]));
      session.ask='How many bits in the modulus [512]:';
      return '';
    }
    if(text==='crypto key zeroize rsa'){lab.keys=0;return changed();}
    const version=text.match(/^ip ssh version ([12])$/);
    if(version){
      if(version[1]==='2'&&lab.keys<768)return 'Please create RSA keys (of atleast 768 bits size) to enable SSH v2.';
      lab.sshVersion=Number(version[1]);
      return changed();
    }
    if(/^no ip ssh version/.test(text)){lab.sshVersion=null;return changed();}
    const inspect=raw.match(/^(no )?ip inspect name (\S+)(?: (\S+))?$/i);
    if(inspect){
      const id=inspect[2].toLowerCase(),protocol=inspect[3]?.toLowerCase();
      const rule=Object.hasOwn(lab.inspects,id)?lab.inspects[id]:null;
      if(inspect[1]){
        if(!rule||(protocol&&!rule.protocols.includes(protocol)))return '% Regola non trovata.';
        rule.protocols=protocol?rule.protocols.filter(value=>value!==protocol):[];
        if(!rule.protocols.length)delete lab.inspects[id];
        return changed();
      }
      if(!['tcp','udp','icmp'].includes(protocol))return '% Protocollo non valido. Usa tcp, udp o icmp.';
      if(rule?.protocols.includes(protocol))return '';
      if(rule)rule.protocols.push(protocol);
      else lab.inspects[id]={name:inspect[2],protocols:[protocol]};
      return changed();
    }
    const line=text.match(/^line (?:(con(?:sole)?) 0|(vty) 0(?: (?:4|15))?)$/);
    if(line){
      session.mode='line';
      session.line=line[1]?'console':'vty';
      delete session.range;
      return '';
    }
    return null;
  }
  function configureLine(lab,session,text){
    const changed=()=>{lab.observed={};return '';};
    const line=lab.lines[session.line];
    if(text==='login local'){line.login='local';return changed();}
    if(text==='login')return '% Login disabled on line, until \'password\' is set';
    if(/^no login(?: local)?$/.test(text)){line.login=null;return changed();}
    if(/^(?:no )?(?:transport input|access-class)(?: |$)/.test(text)&&session.line==='console')return '% Questo comando si usa sulle linee vty.';
    const transport=text.match(/^transport input (.+)$/);
    if(transport){
      const values=transport[1].split(' ');
      if(!(values.length===1&&['all','none'].includes(values[0]))&&!values.every(value=>Object.hasOwn(managementPorts,value)))return '% Indica ssh, telnet, all o none.';
      line.transport=values[0]==='all'?['telnet','ssh']:['telnet','ssh'].filter(value=>values.includes(value));
      return changed();
    }
    const access=text.match(/^(no )?access-class (\d+) in$/);
    if(access){
      const id=Number(access[2]);
      if(access[1]){
        if(line.accessClass!==id)return '% La lista non è applicata a queste linee.';
        delete line.accessClass;
      }else{
        if(!listType(id))return '% Numero ACL non valido.';
        line.accessClass=id;
      }
      return changed();
    }
    return null;
  }
  function configureInterface(lab,session,text){
    const inspect=text.match(/^(no )?ip inspect (?!name )(\S+) (in|out)$/);
    if(!inspect)return null;
    const [,remove,id,direction]=inspect;
    if(!remove&&!Object.hasOwn(lab.inspects,id))return '% Crea prima la regola con ip inspect name.';
    for(const port of session.range??[session.port]){
      const sides=lab.inspectBindings[port]??={};
      if(!remove)sides[direction]=id;
      else if(sides[direction]===id)delete sides[direction];
    }
    lab.observed={};
    return '';
  }
  function runRouter(lab,scenario,session,input,readOnly=false){
    if(session.ask?.startsWith('How many')){
      delete session.ask;
      return generateKeys(lab,scenario,Number(input));
    }
    if(session.ask)return answer(lab,session,input,readOnly);
    const configMode=['global','interface','line'].includes(session.mode);
    const raw=root.ReteZeroCli.normalize(input,configMode);
    const text=raw.toLowerCase();
    const command=configMode?text.replace(/^do /,''):text;
    if(text==='enable'&&session.mode==='user'){
      if(lab.secret){
        session.ask='Password:';
        session.enabling=true;
        return '';
      }
      if(session.remote)return '% No password set';
    }
    if(text==='exit'&&['user','exec'].includes(session.mode)){
      if(session.remote)session.closed=true;
      else openSession(lab,session);
      return '';
    }
    if(session.mode==='line'&&['exit','end'].includes(text)){
      session.mode=text==='exit'?'global':'exec';
      return '';
    }
    if(command==='show running-config'){
      if(session.mode==='user')return '% Digita prima enable: show running-config richiede la modalità privilegiata.';
      if(!readOnly){
        lab.inspection=true;
        if(lab.secret)lab.observed.running=true;
      }
      return showRunning(lab,scenario);
    }
    if(command==='show ip inspect sessions'){
      if(!readOnly&&lab.sessions.length)lab.observed.sessions=true;
      return showSessions(lab);
    }
    if(/^show ip inspect(?: (?:config|interfaces|all))?$/.test(command))return showInspect(lab);
    if(command==='show ip ssh')return lab.keys?`SSH Enabled - version ${lab.sshVersion===2?'2.0':lab.sshVersion===1?'1.5':'1.99'}`:'%SSH has not been enabled';
    if(/^show (?:ip )?access-lists?$/.test(command)&&!readOnly)lab.inspection=true;
    if(configMode&&!readOnly){
      const reply=(session.mode==='line'?configureLine(lab,session,text):session.mode==='interface'?configureInterface(lab,session,text):null)
        ??configure(lab,scenario,session,raw,text);
      if(reply!==null)return reply;
    }
    // Dalle linee si possono dare anche i comandi globali, come su un router vero.
    const fromLine=session.mode==='line';
    if(fromLine)session.mode='global';
    const sharedAcl=/^(?:no )?ip access-group /.test(text)||/^show ip interface(?! brief)/.test(command);
    const devices=scenario.devices.map(node=>({...node,gateway:routerIp(node)}));
    const reply=sharedAcl?acl.runRouter(lab,{site:scenario.site,devices},session,input,readOnly):nat.runRouter(lab,scenario,session,input,readOnly);
    if(fromLine&&session.mode==='global'&&(command!==text||reply.startsWith('% Comando non riconosciuto')))session.mode='line';
    return reply;
  }

  const pcHelp=acl.pcHelp.replace('telnet,','telnet, ssh,');
  function closeRemote(session){
    delete session.remote;
    delete session.login;
    delete session.ask;
  }
  // Sessione SSH o Telnet aperta dal terminale di un PC.
  function answerRemote(lab,scenario,device,session,input,readOnly){
    const {login}=session;
    if(input.trim().toLowerCase()==='exit'){
      closeRemote(session);
      return '[Connection closed]';
    }
    if(session.ask==='Username:'){
      login.user=input.trim();
      session.ask='Password:';
      return '';
    }
    if(!knowsUser(lab,login.user,input)){
      login.failures=(login.failures??0)+1;
      if(login.failures===3){
        closeRemote(session);
        return '% Login invalid\n[Connection closed by foreign host]';
      }
      session.ask=login.service==='telnet'?'Username:':'Password:';
      return '% Login invalid';
    }
    delete session.ask;
    session.remote={mode:'user',remote:true};
    if(!readOnly)lab.observed[observationKey(scenario,device.id,login.service,login.address)]=true;
    return '';
  }
  function runPc(lab,scenario,from,input,session={},readOnly=false){
    if(session.remote){
      const reply=runRouter(lab,scenario,session.remote,input,readOnly);
      if(!session.remote.closed)return reply;
      const {address}=session.login;
      closeRemote(session);
      return `[Connection to ${address} closed by foreign host]`;
    }
    if(session.ask)return answerRemote(lab,scenario,from,session,input,readOnly);
    const server=scenario.devices.find(node=>node.host);
    const outside=external(scenario);
    const online=!scenario.internet||from===outside||resolves(lab,scenario,from);
    const words=input.trim().split(/\s+/);
    const name=words[0].toLowerCase();
    let request=null;
    if(name==='ssh'){
      const [,first,second,third,...extra]=words;
      if(first?.toLowerCase()==='-l'&&third&&!extra.length)request={service:'ssh',user:second,host:third};
      else if(/^[^@]+@[^@]+$/.test(first??'')&&!second)request={service:'ssh',user:first.split('@')[0],host:first.split('@')[1]};
      else return 'Uso: ssh -l <utente> <IP>';
    }else if(name==='telnet'&&words.length<=3&&words[1]&&[undefined,'23','22'].includes(words[2]))request={service:words[2]==='22'?'ssh':'telnet',host:words[1],raw:words[2]==='22'};
    if(!request)return nat.pcReply(lab,scenario,from,input,{attempt:probe,online,help:pcHelp,dns:scenario.internet?undefined:server.ip});
    const address=ipNumber(request.host)===null?(online&&request.host.toLowerCase()===server.host?nat.publicAddress(scenario):null):request.host;
    if(!address)return 'Destinazione sconosciuta. Consulta la scheda tecnica.';
    const {service,user}=request;
    const outcome=remoteAccess(lab,scenario,from,address,service,readOnly?0:1);
    const attempt=service==='telnet'||request.raw?`Trying ${address}...`:'';
    if(outcome!=='open'){
      if(!readOnly)lab.observed[observationKey(scenario,from.id,service,address)]=false;
      return [attempt,outcome==='refused'?'% Connection refused by remote host':'% Connection timed out; remote host not responding'].filter(Boolean).join('\n');
    }
    if(request.raw)return attempt+`\nConnected to ${address}.\nSSH-2.0-Cisco-1.25`;
    if(service==='telnet'&&(lab.lines.vty.login!=='local'||!Object.keys(lab.users).length))return attempt+' Open\nPassword required, but none set\n[Connection closed by foreign host]';
    session.login={service,address,user};
    session.ask=service==='ssh'?'Password:':'Username:';
    return attempt&&attempt+' Open\nUser Access Verification';
  }
  // Prompt da mostrare al posto di quello normale: richiesta di accesso o sessione remota.
  const sessionPrompt=(session,name)=>session.remote?session.remote.ask??acl.routerPrompt(session.remote,name):session.ask;
  const hidesInput=session=>(session.remote?.ask??session.ask)==='Password:';
  root.RZSecurity={title,intro,completion,lessons,missions,credentials,createLab,prepareLab,results,openSession,runRouter,runPc,probe,
    sessionPrompt,hidesInput,outsidePort:WAN};
})(globalThis);
