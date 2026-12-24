/* VPN didattiche: tunnel, cifratura e accesso da casa simulati, senza traffico di rete. */
(function(root){
  'use strict';
  const acl=root.RZAcl;
  const {ipNumber}=acl;
  const title='La strada sicura';
  const intro=[title,'Alcuni tecnici vogliono lavorare da casa, ma non posso aprire la rete della città a tutta Internet. Ci serve una VPN: una strada protetta che passa dentro Internet. Al Galilei impari a costruirla.','Giorno 13 · 08:19'];
  const completion=['Dati al sicuro','Le schede dell’Ospedale arrivano alla Protezione civile e sulla linea si vedono solo dati cifrati. Riposati, te lo sei meritato: per domani sera è previsto brutto tempo.','Giorno 13 · 16:04'];
  const [LAN1,LAN2,WAN]=['gi0/0','gi0/1','gi0/2'];
  const mask='255.255.255.0',tunnelMask='255.255.255.252';
  const makeCheck=(label,pc,service,target,allowed=true,instruction)=>({label,pc,service,target,allowed,instruction});
  const local=(id,name,ip,port,host)=>({id,name,ip,gateway:ip.replace(/\.\d+$/,'.254'),port,host});
  // Un dispositivo su Internet ha un indirizzo pubblico; uno remoto sta dietro il router dell’altra sede.
  const online=(id,name,ip)=>({id,name,ip,gateway:ip.replace(/\.\d+$/,'.1'),port:WAN,internet:true});
  const remote=(id,name,ip,host)=>({...local(id,name,ip,WAN,host),remote:true});
  const listener=ip=>({...online('ascolto','PC in ascolto',ip),listener:true});
  const concepts={
    why:['Due sedi lontane','Le reti 192.168 sono private: su Internet nessun router sa dove si trovano. Affittare un cavo tra due sedi costa molto. Un tunnel crea un collegamento virtuale: il router chiude ogni pacchetto privato dentro un pacchetto con gli indirizzi pubblici delle due sedi.'],
    tunnel:['Crea il tunnel',[
      ['interface tunnel 0','Dal prompt R-VPN(config)# crea la porta virtuale.'],
      ['ip address <indirizzo> <maschera>','Dal prompt R-VPN(config-if)# assegna un indirizzo alla porta del tunnel.'],
      ['tunnel source <porta>','Indica la porta fisica da cui partono i pacchetti.'],
      ['tunnel destination <IP-pubblico>','Indica l’indirizzo pubblico del router dell’altra sede.']
    ]],
    route:['Una rotta nel tunnel',[
      ['ip route <rete> <maschera> <next-hop>','Dal prompt R-VPN(config)# indica dove consegnare il traffico per l’altra sede.']
    ],'Il comando è quello del Capitolo 02. Il next-hop è l’altro capo del tunnel, non l’indirizzo pubblico. Senza rotta il router manda i pacchetti verso Internet, che non sa consegnarli.'],
    check:['Controlla il tunnel',[
      ['show ip interface brief','Dal prompt R-VPN# mostra anche la porta Tunnel0.'],
      ['show interfaces tunnel 0','Mostra partenza e arrivo del tunnel.']
    ],'Un tunnel acceso non basta per dire che i dati arrivano: prova sempre anche dai PC.'],
    clear:['Un tunnel non è un segreto',[
      ['tshark','Dal terminale del PC in ascolto (C:\\>) mostra i pacchetti che passano sulla linea.']
    ],'Il tunnel trasporta i dati, ma non li nasconde. Chi si trova lungo il percorso può copiarli e leggerli. Per questo una VPN aggiunge la cifratura con IPsec.'],
    policy:['L’accordo tra i due router',[
      ['crypto isakmp policy <numero>','Dal prompt R-VPN(config)# apre le regole dell’accordo.'],
      ['encryption aes 256','Sceglie come cifrare. Dal prompt R-VPN(config-isakmp)#.'],
      ['hash sha256','Sceglie come accorgersi delle modifiche.'],
      ['authentication pre-share','I due router si riconoscono con una chiave comune.'],
      ['group 14','Sceglie come creare la chiave di sessione.']
    ],'I valori devono essere uguali nelle due sedi.'],
    protect:['La chiave e i dati',[
      ['crypto isakmp key <chiave> address <IP-pubblico>','Dal prompt R-VPN(config)# associa la chiave all’altro router.'],
      ['crypto ipsec transform-set <nome> esp-aes 256 esp-sha256-hmac','Sceglie la protezione dei dati.'],
      ['crypto ipsec profile <nome>','Crea un profilo.'],
      ['set transform-set <nome>','Dal prompt R-VPN(ipsec-profile)# collega al profilo la protezione scelta.']
    ]],
    apply:['Proteggi il tunnel',[
      ['tunnel protection ipsec profile <nome>','Dal prompt R-VPN(config-if)#, dopo interface tunnel 0, applica il profilo.'],
      ['show crypto isakmp sa','Dal prompt R-VPN# mostra l’accordo. QM_IDLE indica che è riuscito.'],
      ['show crypto ipsec sa','Conta i pacchetti cifrati e decifrati.']
    ],'Se l’accordo non riesce, i due router hanno un valore diverso.'],
    home:['Un tecnico alla volta','Il tunnel tra due sedi resta sempre attivo. Chi lavora da casa invece usa un programma sul proprio PC, si fa riconoscere e riceve un indirizzo della rete interna. Per tutti gli altri la rete resta chiusa.'],
    group:['Indirizzi e gruppo',[
      ['ip local pool <nome> <primo-IP> <ultimo-IP>','Dal prompt R-VPN(config)# prepara gli indirizzi per chi si collega.'],
      ['crypto isakmp client configuration group <gruppo>','Crea il gruppo VPN.'],
      ['key <chiave>','Dal prompt R-VPN(config-isakmp-group)# imposta la chiave del gruppo.'],
      ['pool <nome>','Indica quali indirizzi assegnare.']
    ]],
    user:['Riconoscere la persona',[
      ['username <nome> secret <password>','Dal prompt R-VPN(config)# crea l’utente, come nel Capitolo 09.']
    ],'La chiave del gruppo è uguale per tutti. Nome e password dicono invece chi si sta collegando: se un tecnico cambia lavoro, basta eliminare il suo utente.'],
    client:['Collegati da casa',[
      ['vpnclient connect <gruppo>','Dal terminale del PC (C:\\>) apre la VPN e chiede nome e password.'],
      ['vpnclient disconnect','Chiude la VPN.'],
      ['show crypto session','Dal prompt R-VPN# mostra chi è collegato.']
    ],'Dopo il collegamento il PC raggiunge gli indirizzi privati come se fosse in sede.']
  };
  const policy={encryption:'aes 256',hash:'sha256',authentication:'pre-share',group:'14'};
  const transform='esp-aes 256 esp-sha256-hmac';
  const school='198.51.100.',branch={name:'R-SUCC',publicIp:'203.0.113.2',hop:'10.0.0.2',peer:'10.0.0.1',net:'192.168.75.0'};
  const lessons=[
    {title:'Il tunnel',router:'R-VPN',goal:'tunnel',publicIp:school+'2',far:branch,
      devices:[local('aula','PC Aula','192.168.71.21',LAN1),local('segreteria','PC Segreteria','192.168.72.21',LAN2),remote('server','Server Succursale','192.168.75.53','succursale.galilei.test')],
      question:'Sul router, crea il tunnel verso la succursale con i dati della scheda tecnica.',
      routeText:'Sul router, fai passare dal tunnel il traffico per la rete della succursale.',
      checks:[makeCheck('Dal PC Aula, verifica che il Server Succursale risponda al ping.','aula','icmp','server'),
        makeCheck('Dal PC Segreteria, verifica che il Server Succursale risponda via HTTP.','segreteria','http','server')],
      inspectText:'Sul router, visualizza lo stato delle porte e trova il tunnel.',
      concepts:[concepts.why,concepts.tunnel,concepts.route,concepts.check],
      examples:[['Pacchetto nel tunnel','','10.1.1.20 → 10.2.2.20','Fuori','198.51.100.9 → 203.0.113.9','Dentro'],
        null,['Rotta','R1(config)#','ip route 10.2.2.0 255.255.255.0 172.16.0.2','Next-hop','Altro capo'],
        ['Porta del tunnel','','Tunnel0   172.16.0.1','Stato','up   up','Riga']]},
    {title:'La cifratura',router:'R-VPN',goal:'cipher',publicIp:school+'2',far:{...branch,policy,transform,key:'Galilei-Succ-26'},seedTunnel:true,
      devices:[local('aula','PC Aula','192.168.71.21',LAN1),listener(school+'77'),remote('server','Server Succursale','192.168.75.53','succursale.galilei.test')],
      secret:'Registro 3A: verifica di reti lunedì, codice armadio 4471',
      question:'Dal PC Aula, apri via HTTP il registro sul Server Succursale.',
      readText:'Dal PC in ascolto, guarda i pacchetti che passano sulla linea e trova il contenuto del registro.',
      protectText:'Sul router, cifra il tunnel con i dati della scheda tecnica.',
      checks:[makeCheck('Dal PC Aula, apri di nuovo il registro via HTTP.','aula','http','server'),
        makeCheck('Dal PC in ascolto, guarda di nuovo la linea e verifica che il registro non si legga più.','ascolto','sniff')],
      inspectText:'Sul router, visualizza lo stato della cifratura.',
      page:['Registro della succursale','Registro 3A: verifica di reti lunedì, codice armadio 4471.'],
      concepts:[concepts.clear,concepts.policy,concepts.protect,concepts.apply],
      examples:[['Che cosa vede chi ascolta','','Tutto il contenuto','Con IPsec','Solo dati cifrati','Senza IPsec'],
        null,null,['Accordo riuscito','','203.0.113.9  198.51.100.9  QM_IDLE','Non riuscito','MM_NO_STATE','Stato']]},
    {title:'Lavorare da casa',router:'R-VPN',goal:'access',publicIp:school+'2',
      access:{group:'GALILEI',key:'Gruppo-Galilei-26',pool:'TECNICI',from:'192.168.79.10',to:'192.168.79.20',user:'tecnico',password:'Casa-2026'},
      devices:[online('tecnico','PC Tecnico','203.0.113.21'),online('estraneo','PC Estraneo','203.0.113.88'),local('server','Server Galilei','192.168.73.53',LAN1,'server.galilei.test')],
      question:'Sul router, prepara gli indirizzi e il gruppo VPN con i dati della scheda tecnica.',
      userText:'Sul router, crea l’utente del tecnico.',
      connectText:'Dal PC Tecnico, collegati alla VPN del Galilei.',
      checks:[makeCheck('Dal PC Tecnico, verifica che il Server Galilei risponda via HTTP al suo indirizzo privato.','tecnico','http','server'),
        makeCheck('Dal PC Estraneo, prova il ping verso il Server Galilei e verifica che le richieste scadano.','estraneo','icmp','server',false)],
      inspectText:'Sul router, visualizza chi è collegato alla VPN.',
      concepts:[concepts.home,concepts.group,concepts.user,concepts.client],
      examples:[['Due tipi di VPN','','Sempre attiva','Da casa','Solo quando serve','Tra due sedi'],
        null,['Nuovo tecnico','R1(config)#','username rossi secret Prova-123','Poi','Consegna nome e password'],
        ['Collegamento','C:\\>','vpnclient connect SEDE','Indirizzo ricevuto','Dal gruppo']]}
  ];
  const hospitalIp='192.0.2.2',rescueIp='198.51.100.2';
  const hospitalMission={site:'hospital',title:'Dati riservati',router:'R-OSP',goal:'site',publicIp:hospitalIp,
    far:{name:'R-SOC',publicIp:rescueIp,hop:'10.0.13.2',peer:'10.0.13.1',net:'192.168.92.0',policy,transform,key:'Soccorso-Valle-26',strict:true},
    devices:[local('reparto','PC Reparto','192.168.220.21',LAN2),listener('192.0.2.77'),remote('server','Server Emergenze','192.168.92.60','emergenze.vallenord.test')],
    secret:'Scheda 118: codice rosso, arrivo previsto alle 14:20',
    question:'Collega la rete dell’Ospedale a quella della Protezione civile.',
    protectText:'Fai in modo che nessuno, lungo la strada, possa leggere i dati.',
    checks:[makeCheck('Il reparto apre le schede sul server della Protezione civile.','reparto','http','server',true,'Dal PC Reparto, apri via HTTP le schede sul Server Emergenze. Puoi usare il Browser in Servizi.'),
      makeCheck('Chi ascolta la linea non legge niente.','ascolto','sniff',undefined,true,'Dal PC in ascolto, guarda che cosa passa sulla linea dopo l’apertura delle schede.'),
      makeCheck('L’Ospedale naviga ancora su Internet.','reparto','icmp','ascolto',true,'Dal PC Reparto, verifica che il PC in ascolto, che si trova su Internet, risponda al ping.')],
    page:['Emergenze di Valle Nord','Scheda 118: codice rosso, arrivo previsto alle 14:20.'],
    story:'L’Ospedale deve inviare alla Protezione civile dati che nessun altro può leggere. Tra le due sedi c’è solo Internet. Un PC del Centro reti resta in ascolto sulla linea per il collaudo.',
    header:{doneLabel:'DATI PROTETTI'},
    hint:'<p>Procedi in due tempi, come al Galilei: prima la strada tra le due sedi, poi la protezione. R-SOC è già pronto, ma accetta soltanto traffico cifrato.</p><p>Se il tunnel è acceso e le schede non si aprono, controlla lo stato dell’accordo tra i router. Ogni valore deve coincidere con la scheda tecnica.</p>',
    info:'Ospedale · VPN',instruction:'Raggiungi l’Ospedale e proteggi i dati per la Protezione civile.',
    notice:['Dati riservati','I tecnici ora entrano da casa senza rischi. L’Ospedale mi chiede la stessa protezione: deve mandare dati riservati alla Protezione civile e nessuno deve poterli leggere.','Giorno 13 · 11:26']};
  const missions=[hospitalMission];
  // Finale: l’Ospedale è passato a un router di riserva con un altro indirizzo pubblico.
  const storm={site:'rescue',title:'Dati dell’Ospedale assenti',router:'R-SOC',goal:'storm',publicIp:rescueIp,
    far:{name:'R-OSP',publicIp:'192.0.2.9',hop:'10.0.13.1',peer:'10.0.13.2',net:'192.168.220.0',policy,transform,key:'Soccorso-Valle-26',strict:true},
    seedTunnel:true,seedPeer:hospitalIp,
    devices:[local('sala','PC Sala operativa','192.168.91.21',LAN1),listener('198.51.100.77'),remote('server','Server Ospedale','192.168.220.53','schede.vallenord.test')],
    secret:'Posti liberi: pronto soccorso 6, terapia intensiva 2',
    checks:[makeCheck('La Sala operativa apre i dati dell’Ospedale.','sala','http','server',true,'Dal PC Sala operativa, apri via HTTP i dati sul Server Ospedale.'),
      makeCheck('I dati viaggiano ancora protetti.','ascolto','sniff',undefined,true,'Dal PC in ascolto, controlla che sulla linea passino solo dati cifrati.')],
    page:['Ospedale San Luca','Posti liberi: pronto soccorso 6, terapia intensiva 2.'],
    story:'La Protezione civile non apre più i dati dell’Ospedale. Il fulmine ha bruciato un apparato dell’Ospedale, che ora lavora con quello di riserva.',
    header:{doneLabel:'DATI RICEVUTI'},
    hint:'<p>La strada tra le due sedi esiste ancora nella configurazione. Controlla se l’accordo con l’altro router riesce.</p><p>Confronta i dati dell’altra sede con la scheda tecnica, che è stata aggiornata stasera. Un vecchio valore può comparire in più punti.</p>',
    info:'Protezione civile',instruction:'Raggiungi la Protezione civile e recupera i dati dell’Ospedale.'};

  function createLab(scenario){
    const {far}=scenario;
    const lab={tunnel:null,routes:[],policies:{},keys:[],sets:{},profiles:{},pools:{},groups:{},users:{},clients:[],capture:[],before:{},observed:{}};
    if(!scenario.seedTunnel)return lab;
    lab.tunnel={ip:far.peer,mask:tunnelMask,source:WAN,destination:scenario.seedPeer??far.publicIp,on:true,mode:'gre ip',profile:null};
    lab.routes=[{net:far.net,mask,hop:far.hop}];
    if(scenario.goal==='storm'){
      lab.policies[10]={...far.policy};
      lab.keys=[{key:far.key,address:scenario.seedPeer}];
      lab.sets.VALLE=far.transform;
      lab.profiles.VPN='VALLE';
      lab.tunnel.profile='VPN';
    }
    return lab;
  }
  const prepareLab=(scenario,saved)=>saved??createLab(scenario);
  const inNet=(ip,net,netmask)=>((ipNumber(ip)&ipNumber(netmask))>>>0)===((ipNumber(net)&ipNumber(netmask))>>>0);
  const prefix=netmask=>ipNumber(netmask).toString(2).replaceAll('0','').length;
  const validMask=netmask=>ipNumber(netmask)!==null&&/^1*0*$/.test(ipNumber(netmask).toString(2).padStart(32,'0'));
  const locals=scenario=>scenario.devices.filter(device=>!device.internet&&!device.remote);
  const publicGateway=scenario=>scenario.publicIp.replace(/\.\d+$/,'.1');
  // Rotta più precisa verso un indirizzo, con la porta di uscita.
  function lookup(lab,scenario,ip){
    const {tunnel}=lab;
    const connected=[...locals(scenario).map(device=>({net:device.gateway,mask,port:device.port})),{net:scenario.publicIp,mask,port:WAN}];
    if(tunnel?.on&&tunnel.ip&&tunnel.source&&tunnel.destination)connected.push({net:tunnel.ip,mask:tunnel.mask,port:'tu0'});
    const statics=lab.routes.map(route=>({...route,port:route.hop==='tu0'?(connected.some(({port})=>port==='tu0')?'tu0':undefined)
      :connected.find(entry=>inNet(route.hop,entry.net,entry.mask))?.port})).filter(({port})=>port);
    return [...connected,...statics,{net:'0.0.0.0',mask:'0.0.0.0',hop:publicGateway(scenario),port:WAN}]
      .filter(entry=>inNet(ip,entry.net,entry.mask)).sort((a,b)=>prefix(b.mask)-prefix(a.mask))[0];
  }
  const fromWan=(lab,scenario)=>[WAN,scenario.publicIp].includes(lab.tunnel?.source);
  function tunnelReady(lab,scenario){
    const {tunnel}=lab,{far}=scenario;
    return Boolean(tunnel?.on&&far)&&tunnel.ip===far.peer&&tunnel.mask===tunnelMask&&fromWan(lab,scenario)&&tunnel.destination===far.publicIp
      &&tunnel.mode==='gre ip'&&lookup(lab,scenario,far.publicIp).port!=='tu0';
  }
  function routeReady(lab,scenario){
    const server=scenario.devices.find(device=>device.remote);
    const [near,distant]=[server.ip,scenario.far.net.replace(/0$/,'200')].map(ip=>lookup(lab,scenario,ip));
    return [near,distant].every(entry=>entry.port==='tu0'&&(entry.hop==='tu0'||entry.hop===scenario.far.hop));
  }
  // L’accordo riesce soltanto se tutti i valori coincidono con quelli dell’altro router.
  function negotiated(lab,scenario){
    const {tunnel}=lab,{far}=scenario;
    if(!far?.policy||!tunnel?.profile||!fromWan(lab,scenario)||tunnel.destination!==far.publicIp)return false;
    const samePolicy=Object.values(lab.policies).some(entry=>Object.entries(far.policy).every(([name,value])=>entry[name]===value));
    const key=lab.keys.find(({address})=>address===far.publicIp)??lab.keys.find(({address})=>address==='0.0.0.0');
    return samePolicy&&key?.key===far.key&&lab.sets[lab.profiles[tunnel.profile]]===far.transform;
  }
  const carries=(lab,scenario)=>tunnelReady(lab,scenario)&&routeReady(lab,scenario)&&(lab.tunnel.profile?negotiated(lab,scenario):!scenario.far.strict);
  // Gruppo, indirizzi e utente per chi si collega da casa.
  function groupReady(lab,{access}){
    const group=lab.groups[access.group],pool=lab.pools[group?.pool];
    return group?.key===access.key&&pool?.from===access.from&&pool.to===access.to;
  }
  const userReady=(lab,{access})=>lab.users[access.user]===access.password;
  const linked=(lab,scenario,device)=>Boolean(scenario.access)&&lab.clients.some(({id,user,password})=>id===device.id&&lab.users[user]===password)&&groupReady(lab,scenario);
  const clientIp=(lab,scenario)=>lab.pools[lab.groups[scenario.access.group].pool].from;

  function route(lab,scenario,from,destination,service){
    const tcp=service!=='icmp',offers=device=>!tcp||Boolean(device.host);
    if(destination===from.ip)return {allowed:offers(from),target:from,ttl:128};
    const caller=scenario.devices.find(device=>linked(lab,scenario,device)&&clientIp(lab,scenario)===destination);
    if(caller)return {allowed:!tcp&&(from===caller||!from.internet),ttl:127};
    const target=scenario.devices.find(device=>device.ip===destination);
    if(target){
      const crosses=Boolean(from.remote)!==Boolean(target.remote)&&!from.internet&&!target.internet;
      const works=crosses?carries(lab,scenario):target.internet||!from.internet||(!target.remote&&linked(lab,scenario,from));
      return {allowed:Boolean(works)&&offers(target),target,crosses,ttl:crosses?126:from.internet===target.internet?127:126};
    }
    const publicSide=[scenario.publicIp,publicGateway(scenario),scenario.far?.publicIp].includes(destination);
    const inside=locals(scenario).some(({gateway})=>gateway===destination)||destination===lab.tunnel?.ip;
    if(from.remote)return {allowed:!tcp&&(publicSide||destination===from.gateway||(inside&&carries(lab,scenario))),ttl:255};
    if(destination===scenario.far?.hop)return {allowed:!tcp&&!from.internet&&tunnelReady(lab,scenario)&&(lab.tunnel.profile?negotiated(lab,scenario):!scenario.far.strict),ttl:254};
    return {allowed:!tcp&&(publicSide||(inside&&(!from.internet||linked(lab,scenario,from)))),ttl:255};
  }
  const observationKey=(pc,service,target)=>[pc,service,target].join('-');
  function probe(lab,scenario,from,destination,service,record=true){
    const result=route(lab,scenario,from,destination,service);
    if(record&&result.target){
      lab.observed[observationKey(from.id,service,result.target.id)]=result.allowed;
      if(result.crosses&&result.allowed){
        lab.capture=[...lab.capture,{service,from:from.id,to:result.target.id,secret:Boolean(lab.tunnel.profile)}].slice(-4);
        if(service==='http')lab.before.opened=true;
      }
    }
    return result;
  }

  function results(lab,scenario){
    const {goal}=scenario;
    const steps=[];
    if(goal==='tunnel')steps.push([tunnelReady(lab,scenario),scenario.question],[tunnelReady(lab,scenario)&&routeReady(lab,scenario),scenario.routeText]);
    // Chi ha già cifrato la linea non deve tornare indietro.
    if(goal==='cipher')steps.push([lab.before.opened,scenario.question],[lab.before.read||lab.observed.cipher,scenario.readText],[tunnelReady(lab,scenario)&&negotiated(lab,scenario),scenario.protectText]);
    if(goal==='access')steps.push([groupReady(lab,scenario),scenario.question],[userReady(lab,scenario),scenario.userText],
      [linked(lab,scenario,scenario.devices[0]),scenario.connectText]);
    if(goal==='site')steps.push([tunnelReady(lab,scenario)&&routeReady(lab,scenario),scenario.question],[negotiated(lab,scenario),scenario.protectText]);
    for(const check of scenario.checks){
      const from=scenario.devices.find(device=>device.id===check.pc),target=scenario.devices.find(device=>device.id===check.target);
      const ok=check.service==='sniff'?lab.observed.cipher&&carries(lab,scenario)
        :route(lab,scenario,from,target.ip,check.service).allowed===check.allowed&&lab.observed[observationKey(check.pc,check.service,check.target)]===check.allowed;
      steps.push([Boolean(ok),check.label,check.instruction??check.label]);
    }
    if(scenario.inspectText)steps.push([Boolean(lab.observed.inspect),scenario.inspectText]);
    return steps.map(([ok,...rest])=>[Boolean(ok),...rest]);
  }

  const portName=port=>port==='tu0'?'Tunnel0':'GigabitEthernet'+port.slice(2);
  const ports=scenario=>[...locals(scenario).map(({port,gateway})=>[port,gateway]),[WAN,scenario.publicIp]];
  // La porta virtuale resta giù se manca un estremo o se l’accordo di cifratura non riesce.
  function tunnelStatus(lab,scenario){
    const {tunnel}=lab;
    if(!tunnel.on)return ['administratively down','down'];
    return ['up',tunnel.source&&tunnel.destination&&(!tunnel.profile||negotiated(lab,scenario))?'up':'down'];
  }
  function showBrief(lab,scenario){
    const rows=ports(scenario).map(([port,ip])=>[portName(port),ip,'up','up']);
    if(lab.tunnel)rows.push(['Tunnel0',lab.tunnel.ip??'unassigned',...tunnelStatus(lab,scenario)]);
    return ['Interface              IP-Address      OK? Method Status                Protocol',
      ...rows.map(([name,ip,status,protocol])=>name.padEnd(23)+ip.padEnd(16)+'YES '+'manual '+status.padEnd(22)+protocol)].join('\n');
  }
  function showTunnel(lab,scenario){
    const {tunnel}=lab,[status,protocol]=tunnelStatus(lab,scenario);
    return [`Tunnel0 is ${status}, line protocol is ${protocol}`,'  Hardware is Tunnel',...(tunnel.ip?[`  Internet address is ${tunnel.ip}/${prefix(tunnel.mask)}`]:[]),
      `  Tunnel source ${tunnel.source===WAN?`${scenario.publicIp} (GigabitEthernet0/2)`:tunnel.source??'UNKNOWN'}, destination ${tunnel.destination??'UNKNOWN'}`,
      '  Tunnel protocol/transport '+(tunnel.mode==='gre ip'?'GRE/IP':'IPSEC/IP'),...(tunnel.profile?[`  Tunnel protection via IPSec (profile "${tunnel.profile}")`]:[])].join('\n');
  }
  const network=(ip,netmask)=>{
    const value=(ipNumber(ip)&ipNumber(netmask))>>>0;
    return [24,16,8,0].map(shift=>(value>>>shift)&255).join('.');
  };
  function showRoutes(lab,scenario){
    const active=lab.tunnel?.on&&lab.tunnel.ip&&lab.tunnel.source&&lab.tunnel.destination;
    const connected=[...ports(scenario).map(([port,ip])=>[port,ip,mask]),...(active?[['tu0',lab.tunnel.ip,lab.tunnel.mask]]:[])];
    return ['Codes: C - connected, S - static, L - local','',`Gateway of last resort is ${publicGateway(scenario)} to network 0.0.0.0`,'',`S*    0.0.0.0/0 [1/0] via ${publicGateway(scenario)}`,
      ...connected.flatMap(([port,ip,netmask])=>[`C     ${network(ip,netmask)}/${prefix(netmask)} is directly connected, ${portName(port)}`,`L     ${ip}/32 is directly connected, ${portName(port)}`]),
      ...lab.routes.filter(({hop})=>hop==='tu0'?active:lookup(lab,scenario,hop).net!=='0.0.0.0').map(({net,mask:netmask,hop})=>`S     ${net}/${prefix(netmask)} `+(hop==='tu0'?'is directly connected, Tunnel0':`[1/0] via ${hop}`))].join('\n');
  }
  const attempted=lab=>Boolean(lab.tunnel?.on&&lab.tunnel.profile&&lab.tunnel.destination);
  function showIsakmp(lab,scenario){
    const row=(dst,src,state,id,status)=>dst.padEnd(16)+src.padEnd(16)+state.padEnd(15)+id.padEnd(8)+status;
    const rows=scenario.devices.filter(device=>linked(lab,scenario,device)).map(device=>row(scenario.publicIp,device.ip,'QM_IDLE','1001','ACTIVE'));
    if(attempted(lab))rows.push(negotiated(lab,scenario)?row(lab.tunnel.destination,scenario.publicIp,'QM_IDLE','1001','ACTIVE'):row(lab.tunnel.destination,scenario.publicIp,'MM_NO_STATE','0','ACTIVE (deleted)'));
    return ['IPv4 Crypto ISAKMP SA','dst             src             state          conn-id status',...rows].join('\n');
  }
  function showIpsec(lab,scenario){
    const count=lab.capture.filter(({secret})=>secret).length*4,works=attempted(lab)&&negotiated(lab,scenario);
    if(attempted(lab))return ['interface: Tunnel0',`    Crypto map tag: Tunnel0-head-0, local addr ${scenario.publicIp}`,`   current_peer ${lab.tunnel.destination} port 500`,
      `    #pkts encaps: ${works?count:0}, #pkts encrypt: ${works?count:0}`,`    #pkts decaps: ${works?count:0}, #pkts decrypt: ${works?count:0}`,
      works?'    current outbound spi: 0x3A7F10C4':'    current outbound spi: 0x0(0)'].join('\n');
    const client=scenario.devices.find(device=>linked(lab,scenario,device));
    return client?['interface: GigabitEthernet0/2',`   remote ident (addr/mask/prot/port): (${clientIp(lab,scenario)}/255.255.255.255/0/0)`,`   current_peer ${client.ip} port 500`,'    current outbound spi: 0x5B20E9D1'].join('\n')
      :'No SAs found';
  }
  function showSession(lab,scenario){
    const sessions=scenario.devices.filter(device=>linked(lab,scenario,device)).map(device=>['','Interface: GigabitEthernet0/2',`Username: ${lab.clients.find(({id})=>id===device.id).user}`,
      `Group: ${scenario.access.group}`,`Assigned address: ${clientIp(lab,scenario)}`,'Session status: UP-ACTIVE',`Peer: ${device.ip} port 500`].join('\n'));
    if(attempted(lab))sessions.push(['','Interface: Tunnel0','Session status: '+(negotiated(lab,scenario)?'UP-ACTIVE':'DOWN-NEGOTIATING'),`Peer: ${lab.tunnel.destination} port 500`].join('\n'));
    return ['Crypto session current status',...sessions].join('\n');
  }
  const showPolicies=lab=>['Global IKE policy',...Object.entries(lab.policies).flatMap(([id,entry])=>[`Protection suite of priority ${id}`,`        encryption algorithm:   ${entry.encryption.toUpperCase()}`,
    `        hash algorithm:         ${entry.hash.toUpperCase()}`,`        authentication method:  ${entry.authentication==='pre-share'?'Pre-Shared Key':'Rivest-Shamir-Adleman Signature'}`,`        Diffie-Hellman group:   #${entry.group}`])].join('\n');
  function cryptoLines(lab){
    return [...Object.keys(lab.users).map(name=>`username ${name} secret 5 $1$rZ0k$${[...lab.users[name]].reduce((sum,char)=>(sum*31+char.codePointAt(0))>>>0,7).toString(36)}`),
      ...Object.entries(lab.policies).flatMap(([id,entry])=>['crypto isakmp policy '+id,...Object.entries(entry).map(([name,value])=>` ${name==='encryption'?'encr':name} ${value}`)]),
      ...lab.keys.map(({key,address})=>`crypto isakmp key ${key} address ${address}`),
      ...Object.entries(lab.groups).flatMap(([name,{key,pool}])=>['crypto isakmp client configuration group '+name,...(key?[' key '+key]:[]),...(pool?[' pool '+pool]:[])]),
      ...Object.entries(lab.sets).map(([name,value])=>`crypto ipsec transform-set ${name} ${value}`),
      ...Object.entries(lab.profiles).flatMap(([name,set])=>['crypto ipsec profile '+name,...(set?[' set transform-set '+set]:[])])];
  }
  function tunnelLines({tunnel}){
    return tunnel?['interface Tunnel0',tunnel.ip?` ip address ${tunnel.ip} ${tunnel.mask}`:' no ip address',...(tunnel.source?[' tunnel source '+(tunnel.source===WAN?'GigabitEthernet0/2':tunnel.source)]:[]),
        ...(tunnel.destination?[' tunnel destination '+tunnel.destination]:[]),...(tunnel.mode==='gre ip'?[]:[' tunnel mode '+tunnel.mode]),...(tunnel.profile?[' tunnel protection ipsec profile '+tunnel.profile]:[]),...(tunnel.on?[]:[' shutdown']),'!']:[];
  }
  function showRunning(lab,scenario){
    return ['Building configuration...','!','hostname '+scenario.router,'!',...cryptoLines(lab),'!',...tunnelLines(lab),
      ...ports(scenario).flatMap(([port,ip])=>['interface '+portName(port),` ip address ${ip} ${mask}`,'!']),
      ...Object.entries(lab.pools).map(([name,{from,to}])=>`ip local pool ${name} ${from} ${to}`),
      `ip route 0.0.0.0 0.0.0.0 ${publicGateway(scenario)}`,...lab.routes.map(({net,mask:netmask,hop})=>`ip route ${net} ${netmask} ${hop==='tu0'?'Tunnel0':hop}`),'!','end'].join('\n');
  }

  const unknown='% Comando non riconosciuto in questa modalità. Consulta Strumenti.';
  const incomplete='% Incomplete command.';
  const invalid='% Invalid input detected. Controlla indirizzi e maschera.';
  const submodes={policy:'(config-isakmp)#',set:'(cfg-crypto-trans)#',profile:'(ipsec-profile)#',group:'(config-isakmp-group)#'};
  const routerPrompt=(session,name)=>submodes[session.mode]?name+submodes[session.mode]:acl.routerPrompt(session,name);
  const configuring=session=>!['user','exec'].includes(session.mode);
  function navigate(lab,session,text,readOnly){
    if(submodes[session.mode]){
      if(text==='exit'){session.mode='global';return '';}
      if(text==='end'){session.mode='exec';return '';}
    }
    if(configuring(session)&&/^interface tu\d+$/.test(text)){
      if(text!=='interface tu0')return '% In questo laboratorio usa il tunnel 0.';
      if(!lab.tunnel){
        if(readOnly)return null;
        lab.tunnel={ip:null,mask:null,source:null,destination:null,on:true,mode:'gre ip',profile:null};
      }
      Object.assign(session,{mode:'interface',port:'tu0'});
      delete session.range;
      return '';
    }
    if(submodes[session.mode]&&text.startsWith('interface ')){
      const previous=session.mode;
      session.mode='global';
      const moved=acl.navigate(session,text);
      if(moved===null)session.mode=previous;
      return moved;
    }
    return acl.navigate(session,text);
  }
  function configureTunnel(lab,scenario,raw,text){
    const {tunnel}=lab;
    const address=text.match(/^ip address(?: (\S+)(?: (\S+))?)?$/);
    if(address){
      if(!address[2])return incomplete;
      if(ipNumber(address[1])===null||!validMask(address[2]))return invalid;
      const clash=ports(scenario).find(([,ip])=>inNet(address[1],ip,mask));
      if(clash)return `% ${address[1]} overlaps with ${portName(clash[0])}`;
      Object.assign(tunnel,{ip:address[1],mask:address[2]});
    }else if(/^no ip address(?: |$)/.test(text))Object.assign(tunnel,{ip:null,mask:null});
    else if(/^tunnel source(?: |$)/.test(text)){
      const value=text.slice(14);
      if(!value)return incomplete;
      if(!ports(scenario).some(([port,ip])=>[port,ip].includes(value)))return ipNumber(value)===null?invalid:'% L’indirizzo di partenza deve appartenere a questo router.';
      tunnel.source=value;
    }else if(/^tunnel destination(?: |$)/.test(text)){
      const value=text.slice(19);
      if(!value)return incomplete;
      if(ipNumber(value)===null)return invalid;
      tunnel.destination=value;
    }else if(/^no tunnel (?:source|destination)(?: |$)/.test(text))tunnel[text.split(' ')[2]]=null;
    else if(/^tunnel mode (?:gre ip|ipsec ipv4)$/.test(text))tunnel.mode=text.slice(12);
    else if(text==='no tunnel mode')tunnel.mode='gre ip';
    else if(/^tunnel protection ipsec profile(?: |$)/.test(text)){
      const name=raw.split(' ')[4];
      if(!name)return incomplete;
      if(!Object.hasOwn(lab.profiles,name))return `% Il profilo ${name} non esiste. Maiuscole e minuscole contano.`;
      tunnel.profile=name;
    }else if(/^no tunnel protection(?: |$)/.test(text))tunnel.profile=null;
    else if(/^(?:no )?shutdown$/.test(text))tunnel.on=text.startsWith('no ');
    else return null;
    return '';
  }
  const defaults={encryption:'des',hash:'sha',authentication:'rsa-sig',group:'1'};
  const choices={encryption:/^(?:des|3des|aes(?: (?:128|192|256))?)$/,hash:/^(?:md5|sha|sha256|sha384|sha512)$/,authentication:/^(?:pre-share|rsa-sig)$/,group:/^(?:1|2|5|14|15|16|19|20|24)$/};
  function configureSubmode(lab,session,raw,text){
    if(session.mode==='policy'){
      const [,remove,name,value='']=text.match(/^(no )?(encryption|hash|authentication|group)(?: (.+))?$/)??[];
      if(name){
        if(!remove&&!value)return incomplete;
        if(!remove&&!choices[name].test(value))return '% Valore non valido.';
        lab.policies[session.item][name]=remove?defaults[name]:value==='aes 128'?'aes':value;
        return '';
      }
      return /^lifetime \d+$/.test(text)?'':null;
    }
    if(session.mode==='set')return /^mode (?:tunnel|transport)$/.test(text)?'':null;
    if(session.mode==='profile'){
      const name=raw.match(/^set transform-set(?: (\S+))?$/i);
      if(name){
        if(!name[1])return incomplete;
        if(!Object.hasOwn(lab.sets,name[1]))return `% Il transform-set ${name[1]} non esiste. Maiuscole e minuscole contano.`;
        lab.profiles[session.item]=name[1];
        return '';
      }
      if(/^no set transform-set/.test(text)){lab.profiles[session.item]=null;return '';}
      return null;
    }
    if(session.mode==='group'){
      const [,remove,name,value]=raw.match(/^(no )?(key|pool)(?: (\S+))?$/i)??[];
      if(!name)return null;
      if(!remove&&!value)return incomplete;
      lab.groups[session.item][name.toLowerCase()]=remove?null:value;
      return '';
    }
    return null;
  }
  const lastPart=ip=>Number(ip.split('.')[3]);
  function configureGlobal(lab,scenario,session,raw,text){
    const words=raw.split(' '),remove=words[0].toLowerCase()==='no';
    if(remove)words.shift();
    const command=text.replace(/^no /,'');
    const open=(collection,item,mode,value)=>{
      if(remove)delete collection[item];
      else{
        collection[item]??=value;
        Object.assign(session,{mode,item});
      }
      return '';
    };
    if(command==='interface tu0'&&remove){lab.tunnel=null;session.mode='global';return '';}
    if(/^crypto isakmp policy(?: |$)/.test(command)){
      const id=Number(words[3]);
      return !words[3]?incomplete:Number.isInteger(id)&&id>0&&id<=10000?open(lab.policies,id,'policy',{...defaults}):'% Numero non valido.';
    }
    if(/^crypto isakmp key(?: |$)/.test(command)){
      const values=words.slice(3);
      if(['0','6'].includes(values[0])&&values.length>3)values.shift();
      const [key,word,address,netmask,...extra]=values;
      if(!address)return incomplete;
      if(!'address'.startsWith(word.toLowerCase())||ipNumber(address)===null||(netmask&&!validMask(netmask))||extra.length)return invalid;
      lab.keys=lab.keys.filter(entry=>entry.address!==address);
      if(!remove)lab.keys.push({key,address});
      return '';
    }
    if(/^crypto isakmp client configuration group(?: |$)/.test(command))return words[5]?open(lab.groups,words[5],'group',{key:null,pool:null}):incomplete;
    if(/^crypto ipsec transform-set(?: |$)/.test(command)){
      const [name,...parts]=words.slice(3),value=parts.join(' ').toLowerCase().replace(/esp-aes 128\b/,'esp-aes');
      if(!name||(!parts.length&&!remove&&!lab.sets[name]))return incomplete;
      if(parts.length&&!/^(?:esp-(?:des|3des|aes(?: (?:192|256))?))(?: esp-(?:md5|sha|sha256|sha384|sha512)-hmac)?$/.test(value))return '% Protezione non valida. Controlla i valori della scheda tecnica.';
      if(parts.length&&!remove)delete lab.sets[name];
      return open(lab.sets,name,'set',value);
    }
    if(/^crypto ipsec profile(?: |$)/.test(command))return words[3]?open(lab.profiles,words[3],'profile',null):incomplete;
    if(/^ip local pool(?: |$)/.test(command)){
      const [name,from,to]=words.slice(3);
      if(!name)return incomplete;
      if(remove){delete lab.pools[name];return '';}
      if(!from)return incomplete;
      if([from,to??from].some(ip=>ipNumber(ip)===null)||(to&&(!inNet(from,to,mask)||lastPart(to)<lastPart(from))))return invalid;
      lab.pools[name]={from,to:to??from};
      return '';
    }
    const user=raw.match(/^(no )?username (\S+)(?: (?:secret|password) (?:0 )?(\S+))?$/i);
    if(user){
      if(user[1])delete lab.users[user[2]];
      else if(user[3])lab.users[user[2]]=user[3];
      else return incomplete;
      return '';
    }
    if(/^ip route(?: |$)/.test(command)){
      const [net,netmask,...rest]=words.slice(2);
      const hop=/^tu(?:n|nn|nne|nnel)? ?0$/i.test(rest.join(' '))?'tu0':rest.length===1?rest[0]:null;
      if(!netmask||(!rest.length&&!remove))return incomplete;
      if(ipNumber(net)===null||!validMask(netmask)||(rest.length&&hop!=='tu0'&&ipNumber(hop??'')===null))return invalid;
      if(network(net,netmask)!==net)return '%Inconsistent address and mask';
      const same=entry=>entry.net===net&&entry.mask===netmask&&(!rest.length||entry.hop===hop);
      if(remove){
        if(!lab.routes.some(same))return '%No matching route to delete';
        lab.routes=lab.routes.filter(entry=>!same(entry));
      }else if(!lab.routes.some(same))lab.routes.push({net,mask:netmask,hop});
      return '';
    }
    return null;
  }
  function pingFromRouter(lab,scenario,ip){
    if(ipNumber(ip)===null)return '% Unrecognized host or address, or protocol not running.';
    const near=locals(scenario)[0],own=[...ports(scenario).map(([,address])=>address),lab.tunnel?.on?lab.tunnel.ip:null].includes(ip);
    const works=own||route(lab,scenario,near,ip,'icmp').allowed;
    return [`Sending 5, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:`,works?'!!!!!':'.....',
      works?'Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms':'Success rate is 0 percent (0/5)'].join('\n');
  }
  function runRouter(lab,scenario,session,input,readOnly=false){
    const configMode=configuring(session);
    const raw=root.ReteZeroCli.normalize(input,configMode),text=raw.toLowerCase();
    const command=configMode?text.replace(/^do /,''):text;
    const existed=Boolean(lab.tunnel);
    const moved=navigate(lab,session,text,readOnly);
    if(moved!==null){
      if(!existed&&lab.tunnel){lab.observed={};lab.capture=[];}
      return moved;
    }
    const inspected=ok=>{if(ok&&!readOnly)lab.observed.inspect=true;};
    if(command==='show ip interface brief'){
      inspected(scenario.goal==='tunnel'&&lab.tunnel);
      return showBrief(lab,scenario);
    }
    if(command==='show interfaces tu0'||command==='show ip interface tu0'){
      inspected(scenario.goal==='tunnel'&&lab.tunnel);
      return lab.tunnel?showTunnel(lab,scenario):'% Interfaccia non presente.';
    }
    if(command==='show ip route')return showRoutes(lab,scenario);
    if(/^show crypto (?:isakmp sa|ipsec sa|session)$/.test(command)){
      inspected(scenario.goal==='access'?scenario.devices.some(device=>linked(lab,scenario,device)):scenario.goal==='cipher'&&negotiated(lab,scenario));
      return command.endsWith('session')?showSession(lab,scenario):command.includes('isakmp')?showIsakmp(lab,scenario):showIpsec(lab,scenario);
    }
    if(command==='show crypto isakmp policy')return showPolicies(lab);
    if(command==='show crypto ipsec transform-set')return Object.entries(lab.sets).map(([name,value])=>`Transform set ${name}: { ${value} }`).join('\n');
    if(command==='show running-config')return session.mode==='user'?'% Digita prima enable: show running-config richiede la modalità privilegiata.':showRunning(lab,scenario);
    const ping=command.match(/^ping (\S+)$/);
    if(ping&&(!configMode||command!==text))return pingFromRouter(lab,scenario,ping[1]);
    if(readOnly)return scenario.site?'% Intervento completato. Puoi consultare la configurazione con show.'
      :'% Prova già superata. Puoi consultare la configurazione con show.';
    if(!configMode)return unknown;
    let reply=null;
    if(session.mode==='interface')reply=session.port==='tu0'&&lab.tunnel?configureTunnel(lab,scenario,raw,text):null;
    else if(submodes[session.mode])reply=configureSubmode(lab,session,raw,text);
    if(reply===null){
      const previous=session.mode;
      reply=configureGlobal(lab,scenario,session,raw,text);
      // Come su un router vero, un comando globale chiude la sottomodalità aperta.
      if(reply===''&&session.mode===previous&&submodes[previous]&&!/^crypto (?:isakmp (?:policy|client)|ipsec )/.test(text))session.mode='global';
    }
    if(reply===null&&/^(?:no )?tunnel /.test(text))return '% Seleziona prima il tunnel con interface tunnel 0.';
    if(reply==='')Object.assign(lab,{observed:{},capture:[]});
    return reply??unknown;
  }

  const pcHelp='Comandi disponibili: ipconfig, ping, curl, ftp, telnet, nslookup';
  const helpOf=(scenario,device)=>pcHelp+(device.listener?', tshark.':scenario.access&&device.internet?', vpnclient.':'.');
  // Quello che vede chi si trova sulla linea tra i due router.
  function showCapture(lab,scenario,readOnly){
    const lines=["Capturing on 'Ethernet0'"];
    const ends=[scenario.publicIp,scenario.far.publicIp];
    let number=1,open=false;
    for(const {service,from,to,secret} of lab.capture){
      const [source,target]=[from,to].map(id=>scenario.devices.find(device=>device.id===id));
      const outside=source.remote?[...ends].reverse():ends;
      const row=(way,inner)=>{
        const [a,b]=way?outside:[...outside].reverse(),[c,d]=way?[source.ip,target.ip]:[target.ip,source.ip];
        lines.push(`${String(number++).padStart(3)} ${a} → ${b} `+(secret?`ESP (SPI=0x${way?'3a7f10c4':'91c2be07'})`:`GRE ${c} → ${d} ${inner}`));
      };
      if(service==='icmp'){
        row(true,'ICMP Echo (ping) request');
        row(false,'ICMP Echo (ping) reply');
      }else{
        row(true,service==='http'?'HTTP GET / HTTP/1.1':service.toUpperCase()+' request');
        row(false,service==='http'?'HTTP/1.1 200 OK (text/html)':service.toUpperCase()+' response');
        if(service==='http'&&!secret){
          open=true;
          lines.push('    Dati: '+scenario.secret);
        }else if(secret)lines.push('    Dati: 8f 1c a4 7e 03 d9 5b 62 e1 40 …');
      }
    }
    const total=number-1;
    if(!readOnly&&open)lab.before.read=true;
    if(!readOnly&&lab.capture.some(({service,secret})=>secret&&service==='http')&&!open)lab.observed.cipher=true;
    lines.push(`${total} packet${total===1?'':'s'} captured`);
    return lines.join('\n');
  }
  function connectClient(lab,scenario,device,session,user,password,readOnly){
    if(!groupReady(lab,scenario)||lab.users[user]!==password){
      return groupReady(lab,scenario)?'User authentication failed.\nSecure VPN Connection terminated by Peer.':'Secure VPN Connection terminated locally by the Client.\nReason 412: The remote peer is no longer responding.';
    }
    lab.clients=[...lab.clients.filter(({id})=>id!==device.id),{id:device.id,user,password}];
    if(!readOnly)delete lab.observed.inspect;
    return ['Negotiating security policies.','Securing communication channel.','','Your VPN connection is secure.','',`Client address: ${clientIp(lab,scenario)}`,`Server address: ${scenario.publicIp}`,'Encryption: 256-bit AES'].join('\n');
  }
  function vpnClient(lab,scenario,device,input,session,readOnly){
    const [,action='',name='',...rest]=input.trim().split(/\s+/);
    const {access}=scenario;
    if(!access||!device.internet)return `Comando non riconosciuto. ${helpOf(scenario,device)}`;
    const active=linked(lab,scenario,device);
    if(/^disconnect$/i.test(action)){
      lab.clients=lab.clients.filter(({id})=>id!==device.id);
      if(!readOnly)lab.observed={};
      return active?'Disconnecting the VPN connection.\nYour VPN connection has been terminated.':'No VPN connection is active.';
    }
    if(/^stat(?:us)?$/i.test(action))return active?`VPN tunnel information.\nConnection Entry: ${access.group}\nClient address: ${clientIp(lab,scenario)}\nServer address: ${scenario.publicIp}`:'No VPN connection is active.';
    if(!/^connect$/i.test(action)||!name)return 'Uso: vpnclient connect <gruppo>, vpnclient stat oppure vpnclient disconnect.';
    if(device.id!=='tecnico'||name.toUpperCase()!==access.group)return `The connection entry "${name}" does not exist on this computer.`;
    if(active)return 'Your VPN connection is already active.';
    const heading='Initializing the VPN connection.\nContacting the gateway at '+scenario.publicIp;
    if(!groupReady(lab,scenario))return heading+'\n'+connectClient(lab,scenario,device,session,'','',readOnly);
    const given=/^user (\S+) pwd (\S+)$/i.exec(rest.join(' '));
    if(given)return heading+'\n'+connectClient(lab,scenario,device,session,given[1],given[2],readOnly);
    session.ask='Username:';
    return heading+`\nUser Authentication for ${access.group}`;
  }
  function runPc(lab,scenario,device,input,session={},readOnly=false){
    if(session.ask==='Username:'){
      Object.assign(session,{user:input.trim(),ask:'Password:'});
      return '';
    }
    if(session.ask==='Password:'){
      delete session.ask;
      return connectClient(lab,scenario,device,session,session.user,input.trim(),readOnly);
    }
    const line=input.trim();
    if(/^vpnclient(?:\s|$)/i.test(line))return vpnClient(lab,scenario,device,line,session,readOnly);
    if(/^tshark(?:\s|$)/i.test(line))return device.listener?showCapture(lab,scenario,readOnly):`Comando non riconosciuto. ${helpOf(scenario,device)}`;
    const help=helpOf(scenario,device);
    const request=acl.readPcCommand(line);
    const {command,address,port,host,service}=request;
    const server=scenario.devices.find(node=>node.host);
    const dns=device.gateway,active=linked(lab,scenario,device);
    if(command==='ipconfig'&&(!address||address==='/all')&&!port)return RZAppServices.formatIpconfig(device.ip,mask,device.gateway,address==='/all'?dns:undefined)
      +(active?`\n\nVPN Connection:\n\n  IPv4 Address....................: ${clientIp(lab,scenario)}\n  Subnet Mask.....................: ${mask}`:'');
    // I nomi delle reti interne si risolvono solo da dentro.
    const lookupName=name=>name===server.host&&(!device.internet||active)?server.ip:undefined;
    if(command==='nslookup'&&host&&!port)return RZAppServices.formatNslookup(host,{address:lookupName(host)},dns,true);
    if(!/^(?:help|\?|ipconfig|ping|curl|ftp|telnet|nslookup)(?:\s|$)/i.test(line))return 'Comando non riconosciuto. '+help;
    if(!service||!host)return help;
    const destination=ipNumber(host)===null?lookupName(host):host;
    if(!destination)return service==='icmp'?`Ping request could not find host ${host}. Please check the name and try again.`:'Destinazione sconosciuta. Consulta la scheda tecnica.';
    if(service==='icmp'){
      const result=route(lab,scenario,device,destination,service),observed=lab.observed;
      return {destination,ttl:result.allowed?result.ttl:null,record(){
        if(!readOnly&&lab.observed===observed)probe(lab,scenario,device,destination,service);
      }};
    }
    const result=probe(lab,scenario,device,destination,service,!readOnly);
    return acl.serviceReply(request,{...(result.target??{}),ip:destination},result.allowed);
  }
  const sessionPrompt=session=>session.ask;
  const hidesInput=session=>session.ask==='Password:';
  root.RZVpn={title,intro,completion,lessons,missions,storm,createLab,prepareLab,results,runRouter,runPc,probe,routerPrompt,sessionPrompt,hidesInput,
    negotiated,mask,tunnelMask,outsidePort:WAN,locals,
    // Parti riusate dal laboratorio delle richieste della città (rete.js).
    parts:{submodes,configureTunnel,configureSubmode,configureGlobal,cryptoLines,tunnelLines,showIsakmp,showIpsec,showPolicies}};
})(globalThis);
