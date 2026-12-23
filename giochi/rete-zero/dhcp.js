/* DHCP didattico: router IOS e client PC, senza traffico di rete. */
(function(root){
  'use strict';
  const dns='192.168.100.53';
  const leaseDuration=24*60*60*1000;
  const leaseDate=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'});
  const leaseTime=new Intl.DateTimeFormat('en-US',{hour:'2-digit',minute:'2-digit',hour12:true});
  const networks=[
    {id:110,routerPort:'Gi0/0',mac:'0200.0000.0110',label:'Biblioteca',poolName:'BIBLIOTECA',address:'192.168.110.0',mask:'255.255.255.0',gateway:'192.168.110.254',firstReserved:'192.168.110.1',lastReserved:'192.168.110.9'},
    {id:120,routerPort:'Gi0/1',mac:'0200.0000.0120',label:'Amministrazione',poolName:'AMMINISTRAZIONE',address:'192.168.120.0',mask:'255.255.255.0',gateway:'192.168.120.254',firstReserved:'192.168.120.1',lastReserved:'192.168.120.9'}
  ];
  const schoolNetworks=networks.map(({firstReserved,lastReserved,...network},index)=>
    index===0?network:{...network,routerPort:'Gi0/0',serverIp:firstReserved,serverMac:'0200.0000.0121'}
  );
  const localServerNetwork={
    id:150,pcName:'PC1',routerPort:'Gi0/0',label:'Rete locale',mac:'0200.0000.0150',
    address:'192.168.150.0',mask:'255.255.255.0',gateway:'192.168.150.254',
    serverIp:'192.168.150.10',serverMac:'0200.0000.0152',
    firstIp:'192.168.150.20',maxClients:20,localServer:true
  };
  const relayNetwork={
    id:130,routerPort:'Gi0/0',serverPort:'Gi0/1',pcName:'PC1',label:'Rete dei PC',
    mac:'0200.0000.0130',address:'192.168.130.0',mask:'255.255.255.0',gateway:'192.168.130.254',
    serverIp:'192.168.140.10',serverGateway:'192.168.140.254',serverMac:'0200.0000.0140',
    firstIp:'192.168.130.10',maxClients:50,
    transit:{r1:'10.30.0.1',r2:'10.30.0.2',mask:'255.255.255.252'}
  };
  const marketNetwork={
    id:160,pcName:'PC Mercato 1',label:'Rete del Mercato',poolName:'MERCATO',routerPort:'Gi0/0',serverName:'Server_DHCP',
    address:'192.168.160.0',mask:'255.255.255.0',gateway:'192.168.160.254',
    serverIp:'192.168.170.10',serverGateway:'192.168.170.254',serverMac:'0200.0000.0170',
    firstIp:'192.168.160.20',maxClients:20,transit:{r1:'10.30.1.1',r2:'10.30.1.2',mask:'255.255.255.252'}
  };
  const marketClients=[
    {...marketNetwork,mac:'0200.0000.0160'},
    {...marketNetwork,id:161,pcName:'PC Mercato 2',mac:'0200.0000.0161'}
  ];
  function createMarketLab(){
    const {poolName:name,firstIp,mask,gateway,maxClients}=marketNetwork;
    return {
      hostname:'R-MER',pools:[],excluded:[],leases:{},checked:{},
      serverDhcp:{enabled:true,pools:[{name,firstIp,mask,gateway,maxClients,dns:'192.168.100.35'}]}
    };
  }
  function marketObjectives(lab,atCentre){
    if(atCentre){
      const pool=lab.serverDhcp?.pools.find(pool=>pool.name.toUpperCase()===marketNetwork.poolName);
      const ready=lab.serverDhcp?.enabled&&pool?.dns===dns&&pool.firstIp===marketNetwork.firstIp&&
        pool.mask===marketNetwork.mask&&pool.gateway===marketNetwork.gateway&&pool.maxClients===marketNetwork.maxClients;
      return [
        [Boolean(lab.marketPoolInspected),`Visualizza il pool MERCATO su ${marketNetwork.serverName} e confrontalo con la scheda tecnica.`],
        [Boolean(ready),'Correggi i parametri del pool MERCATO e lascia attivo il servizio DHCP.']
      ];
    }
    return [
      [relayReady(lab,marketNetwork),'Configura l’inoltro DHCP sulla porta di R-MER rivolta ai PC.'],
      ...marketClients.map(net=>[Boolean(lab.checked[net.id]),`Da ${net.pcName} richiedi un indirizzo e controlla i parametri ricevuti.`])
    ];
  }
  function seedLibraryPool(lab){
    const {poolName,address,mask,gateway,firstReserved,lastReserved}=networks[0];
    lab.pools.push({name:poolName,address,mask,gateway,dns});
    lab.excluded.push([firstReserved,lastReserved]);
  }
  function createLab(field=false,lesson=0){
    const lab={hostname:field?'R-BIB':'R1',pools:[],excluded:[],leases:{},checked:{}};
    if(field)seedLibraryPool(lab);
    if(!field&&lesson===0){
      lab.leases[110]={ip:'192.168.109.10',mask:'255.255.255.0',gateway:'192.168.109.254',server:'192.168.109.254',dns,expiresAt:Date.now()+leaseDuration};
    }
    if(!field&&lesson===1){
      const {address,mask,gateway}=schoolNetworks[1];
      lab.pools.push({name:'LAB2',address,mask,gateway,dns});
    }
    return lab;
  }
  function poolFor(lab,network){
    return lab.pools.find(pool=>pool.address===network.address&&pool.mask===network.mask);
  }
  function excluded(lab,number){
    return lab.excluded.some(([first,last])=>number>=ReteZero.ipv4(first)&&number<=ReteZero.ipv4(last));
  }
  function poolConfigured(lab,network){
    const pool=poolFor(lab,network);
    return pool?.gateway===network.gateway&&pool.dns===dns;
  }
  function onlyServerExcluded(lab,network){
    return lab.excluded.length===1&&lab.excluded[0].every(address=>address===network.serverIp);
  }
  function poolReady(lab,network){
    if(!poolConfigured(lab,network))return false;
    if(network.serverIp)return onlyServerExcluded(lab,network);
    if(!network.firstReserved)return true;
    const last=ReteZero.ipv4(network.lastReserved);
    for(let number=ReteZero.ipv4(network.firstReserved);number<=last;number++)if(!excluded(lab,number))return false;
    return true;
  }
  function configureServer(lab,network,{enabled,...settings},previousName){
    const start=ReteZero.ipv4(settings.firstIp), base=ReteZero.ipv4(network.address);
    if(!settings.name.trim())return 'Inserisci il nome del pool.';
    if(start===null||start<=base||start>=base+254){
      return 'IP iniziale: usa un indirizzo host disponibile della rete '+network.address+'/24.';
    }
    if(settings.mask!==network.mask)return 'Controlla la maschera della rete dei PC nella scheda tecnica.';
    if(settings.gateway!==network.gateway)return 'Controlla il gateway della rete dei PC nella scheda tecnica.';
    if(settings.dns!==dns)return 'Controlla l’indirizzo DNS nella scheda tecnica.';
    if(!Number.isInteger(settings.maxClients)||settings.maxClients<1||start+settings.maxClients>base+254){
      return 'L’intervallo deve restare nella rete dei PC e lasciare libero il gateway.';
    }
    if(network.localServer){
      const server=ReteZero.ipv4(network.serverIp);
      if(start<=server&&server<start+settings.maxClients)return 'L’intervallo include l’IP statico di Server1.';
    }
    const pools=lab.serverDhcp?.pools??[];
    const edited=pools.findIndex(pool=>pool.name===previousName);
    for(const [index,pool] of pools.entries()){
      if(index===edited)continue;
      const otherStart=ReteZero.ipv4(pool.firstIp);
      if(pool.name.toLowerCase()===settings.name.toLowerCase())return 'Esiste già un pool con questo nome.';
      if(start<otherStart+pool.maxClients&&otherStart<start+settings.maxClients){
        return 'L’intervallo si sovrappone al pool '+pool.name+'.';
      }
    }
    const updated=pools.slice();
    updated[edited<0?updated.length:edited]=settings;
    const serverDhcp={enabled,pools:updated};
    if(JSON.stringify(lab.serverDhcp)!==JSON.stringify(serverDhcp)){
      for(const client of network.poolName===marketNetwork.poolName?marketClients:[network])invalidateLease(lab,client.id);
    }
    lab.serverDhcp=serverDhcp;
    return '';
  }
  function relayReady(lab,net){
    return lab.relay?.[net.routerPort]===net.serverIp;
  }
  function objectives(lab,active,field){
    const network=active[0];
    if(network.localServer||network.serverGateway){
      return [
        [Boolean(lab.serverDhcp?.enabled),'Su Server1 apri Servizi → DHCP. Salva il pool della rete dei PC e attiva il servizio.'],
        ...(network.serverGateway?[[relayReady(lab,network),'Su R1 configura ip helper-address sull’interfaccia rivolta verso PC1.']]:[]),
        [Boolean(lab.checked[network.id]&&(!network.localServer||lab.leases[network.id]?.request==='ipconfig dhcp')),
          network.localServer?'Su PC1 esegui ipconfig dhcp per ottenere l’indirizzo. Poi visualizza la configurazione completa e controlla i parametri ricevuti.'
            :'Su PC1 richiedi un indirizzo e visualizza la configurazione completa. Controlla che il server DHCP sia Server1.']
      ];
    }
    if(!field&&!network.serverIp){
      return [
        [poolConfigured(lab,network),'Crea sul router il pool DHCP per '+network.address+'/24 e imposta gateway e DNS come indicato nella scheda tecnica.'],
        [lab.leases[network.id]?.request==='ipconfig /renew','Su PC1 esegui ipconfig /renew per ottenere un indirizzo dal nuovo pool del router.']
      ];
    }
    if(!field){
      return [
        [onlyServerExcluded(lab,network),'Escludi dal pool soltanto l’indirizzo IP statico di Server1, indicato nella scheda tecnica.'],
        [Boolean(lab.leases[network.id]&&lab.checked[network.id]),'Richiedi un nuovo indirizzo da PC1 e visualizza la configurazione completa. Controlla che l’IP sia diverso da quello di Server1.'],
        [Boolean(lab.bindingsChecked),'Sul router verifica l’assegnazione DHCP di PC1.']
      ];
    }
    const libraryPool=poolFor(lab,network)||lab.pools.find(pool=>pool.name===network.poolName);
    const createPoolInstruction=net=>'Sul router crea il pool '+net.poolName+' per '+net.address+'/24. Configuralo ed escludi gli IP statici indicati nella scheda tecnica.';
    const inspectLibraryPool='Sul router visualizza il pool '+(libraryPool?.name||network.poolName)+' e confronta l’intervallo con la scheda tecnica.';
    return [
      [Boolean(lab.libraryPoolInspected&&poolReady(lab,network)),
        libraryPool?inspectLibraryPool:createPoolInstruction(network)+' Poi controlla l’intervallo del pool.'],
      ...active.slice(1).map(net=>[poolReady(lab,net),createPoolInstruction(net)]),
      ...active.map(net=>[
        Boolean(poolReady(lab,net)&&lab.leases[net.id]&&lab.checked[net.id]),
        'Da '+net.pcName+' richiedi un indirizzo e controlla i parametri ricevuti.'
      ]),
      [Boolean(lab.clientPingVerified),'Da PC Biblioteca verifica che PC Amministrazione sia raggiungibile al suo indirizzo DHCP.'],
      [Boolean(lab.bindingsChecked),'Sul router verifica le assegnazioni DHCP dei due PC.']
    ];
  }
  function invalidateLease(lab,networkId){
    delete lab.leases[networkId];
    delete lab.checked[networkId];
    delete lab.clientPingVerified;
    lab.bindingsChecked=false;
  }
  function availableAddress(lab,network,current){
    const start=ReteZero.ipv4(network.address),end=start+255;
    const gateway=ReteZero.ipv4(network.gateway);
    const unavailable=address=>address===gateway||excluded(lab,address);
    if(current!==null&&current>start&&current<end&&!unavailable(current))return current;
    for(let address=start+1;address<end;address++){
      if(!unavailable(address))return address;
    }
    return null;
  }
  function showPool(lab,active,pool){
    const network=active.find(net=>net.address===pool.address&&net.mask===pool.mask);
    const subnet=network?ReteZero.calculate(network.address,24):null;
    const lease=network?lab.leases[network.id]:null;
    const leased=lease&&!lease.server&&ReteZero.hostIn(lease.ip,network.address,24)?1:0;
    let excludedCount=0;
    let nextAddress=null;
    if(subnet){
      const gateway=ReteZero.ipv4(network.gateway);
      const last=ReteZero.ipv4(subnet.last);
      for(let address=ReteZero.ipv4(subnet.first);address<=last;address++){
        if(address===gateway||excluded(lab,address))excludedCount++;
        else if(nextAddress===null&&(!leased||address!==ReteZero.ipv4(lease.ip)))nextAddress=address;
      }
    }
    const total=subnet?.hosts??0;
    const lines=[
      'Pool '+pool.name+' :',
      ' Utilization mark (high/low)    : 100 / 0',
      ' Subnet size (first/next)       : 0 / 0',
      ' Total addresses                : '+total,
      ' Leased addresses               : '+leased,
      ' Excluded addresses             : '+excludedCount,
      ' Pending event                  : none',
      subnet?' 1 subnet is currently in the pool :':' 0 subnets are currently in the pool'
    ];
    if(subnet){
      const current=nextAddress===null?'—':ReteZero.address(nextAddress);
      const range=subnet.first+' - '+subnet.last;
      lines.push(' Current index    IP address range                  Leased/Excluded/Total',
        ' '+current.padEnd(17)+range.padEnd(34)+leased+' / '+excludedCount+' / '+total);
    }
    return lines.join('\n');
  }
  function upgradeChapter(chapter){
    if(chapter.gatewayVersion!==2)upgradeGateways(chapter);
    if(chapter.field&&chapter.fieldLibraryVersion!==3){
      const lab=chapter.field;
      if(chapter.fieldLibraryVersion!==2)upgradeFieldLab(lab);
      if(!chapter.complete&&lab.pools.length===0&&lab.excluded.length===0&&Object.keys(lab.leases).length===0){
        seedLibraryPool(lab);
      }
      chapter.fieldLibraryVersion=3;
    }
    if(chapter.schoolOrderVersion!==1){
      if(chapter.schoolVersion!==2&&chapter.labs[1]){
        const previous=chapter.labs[1];
        const updated=createLab(false,1);
        const network=schoolNetworks[1];
        if(chapter.passed.includes(1)){
          updated.excluded.push([network.serverIp,network.serverIp]);
          const lease=previous.leases[network.id];
          if(lease&&lease.ip!==network.serverIp)updated.leases[network.id]=lease;
        }
        chapter.labs[1]=updated;
      }
      if(chapter.complete||chapter.field||(chapter.passed.includes(0)&&chapter.passed.includes(1)&&chapter.briefingPending===false)){
        chapter.libraryPreviouslyUnlocked=true;
      }
      if(!chapter.libraryPreviouslyUnlocked)delete chapter.briefingPending;
      chapter.labs.unshift(null);
      chapter.passed=chapter.passed.map(index=>index+1);
      chapter.schoolVersion=2;
      chapter.schoolOrderVersion=1;
    }
    for(const lab of chapter.labs){
      if(lab?.serverDhcp?.name){
        const {enabled,...pool}=lab.serverDhcp;
        lab.serverDhcp={enabled,pools:[pool]};
      }
    }
  }
  function upgradeFieldLab(lab){
    delete lab.prestitiPoolChecked;
    const legacyPool=lab.pools.find(pool=>pool.name==='PRESTITI');
    if(!legacyPool)return;
    const network=networks[0];
    const currentPool=lab.pools.find(pool=>pool.name===network.poolName);
    if(currentPool){
      const conflictingPool=poolFor(lab,network)===legacyPool?currentPool:legacyPool;
      let suffix=2;
      while(lab.pools.some(pool=>pool.name===network.poolName+'_'+suffix))suffix++;
      conflictingPool.name=network.poolName+'_'+suffix;
    }
    if(legacyPool.name==='PRESTITI')legacyPool.name=network.poolName;
  }
  function upgradeGateways(chapter){
    for(const lab of [...chapter.labs,chapter.field].filter(Boolean)){
      for(const network of networks){
        const pool=poolFor(lab,network);
        if(pool?.gateway===network.firstReserved)pool.gateway=network.gateway;
        const lease=lab.leases[network.id];
        if(!lease||lease.server)continue;
        if(lease.gateway===network.firstReserved)lease.gateway=network.gateway;
        if(lease.ip!==network.gateway)continue;
        const address=availableAddress(lab,network,null);
        if(address===null)invalidateLease(lab,network.id);
        else lease.ip=ReteZero.address(address);
      }
    }
    chapter.gatewayVersion=2;
  }
  function pcConfiguration(lease,network,command,dhcp=true){
    const emptyAddress='0.0.0.0';
    const renewal=command==='renew';
    const lines=renewal?[]:['FastEthernet0 Connection:(default port)',''];
    const row=(label,value)=>'   '+label.padEnd(33,'.')+': '+(value||emptyAddress);
    if(command==='ipconfig /all')lines.push(row('Physical Address',network.mac));
    lines.push(row('IPv4 Address',lease?.ip),row('Subnet Mask',lease?.mask),row('Default Gateway',lease?.gateway));
    if(command==='ipconfig /all'||command==='show ip'){
      if(dhcp)lines.push(row('DHCP Servers',lease?(lease.server??((network.localServer||network.serverGateway)?network.serverIp:network.gateway)):null));
      lines.push(row('DNS Servers',lease?.dns));
    }
    if(renewal)lines.push(row('DNS Server',lease?.dns));
    return lines.join('\n');
  }
  function runningConfig(lab,active,session,device,atCentre){
    const lines=['Building configuration...','!','hostname '+(session.name??'Router'),'!'];
    const relay=active[0].serverGateway?active[0]:null;
    const ports=atCentre?[marketNetwork.serverGateway,marketNetwork.transit.r2]
      :relay?(device==='router'?[relay.gateway,relay.transit.r1]:[relay.transit.r2,relay.serverGateway])
      :active[0].localServer?[active[0].gateway]
      :active.map(network=>network.gateway);
    const helpers=relay?(device==='router'?lab.relay:lab.relayTransit)??{}:{};
    ports.forEach((address,index)=>{
      const transit=[relay?.transit.r1,relay?.transit.r2,marketNetwork.transit.r1,marketNetwork.transit.r2];
      const mask=transit.includes(address)?'255.255.255.252':'255.255.255.0';
      lines.push(`interface GigabitEthernet0/${index}`,` ip address ${address} ${mask}`,...(helpers['Gi0/'+index]?[` ip helper-address ${helpers['Gi0/'+index]}`]:[]),'!');
    });
    if(!relay&&!atCentre&&!active[0].localServer){
      for(const [first,last] of lab.excluded??[])lines.push(`ip dhcp excluded-address ${first}${last!==first?' '+last:''}`);
      for(const pool of lab.pools??[]){
        lines.push('!',`ip dhcp pool ${pool.name}`,...(pool.address?[` network ${pool.address} ${pool.mask}`]:[]),
          ...(pool.gateway?[` default-router ${pool.gateway}`]:[]),...(pool.dns?[` dns-server ${pool.dns}`]:[]));
      }
      lines.push('!');
    }
    lines.push('end');
    return lines.join('\n');
  }
  function cli(lab,active,session,device,raw,locked=false,field=false,atCentre=false){
    let parts=raw.trim().split(/\s+/), command=parts.join(' ').toLowerCase(), first=parts[0].toLowerCase();
    const ip=value=>ReteZero.ipv4(value);
    if(device==='server'){
      const {serverIp,serverMac,mask,gateway,serverGateway}=active[0];
      if(['ipconfig','ipconfig /all'].includes(command)){
        return pcConfiguration({ip:serverIp,mask,gateway:serverGateway||gateway,dns},{mac:serverMac},command,false);
      }
      return '';
    }
    if(device!=='router'&&device!=='router2'){
      const net=active.find(network=>String(network.id)===device);
      const serverPool=net.localServer||net.serverGateway;
      const remoteMarket=net.poolName===marketNetwork.poolName;
      const pool=serverPool
        ?(lab.serverDhcp?.enabled&&(net.localServer||relayReady(lab,net))
          ?(remoteMarket?lab.serverDhcp.pools.find(pool=>pool.name.toUpperCase()===marketNetwork.poolName):lab.serverDhcp.pools[0]):null)
        :poolFor(lab,net);
      const lease=lab.leases[net.id];
      if(['show ip','ipconfig','ipconfig /all'].includes(command)){
        if(!locked&&command==='ipconfig /all')lab.checked[net.id]=Boolean(lease&&lease.ip!==net.serverIp&&(serverPool?pool:poolReady(lab,net)));
        return pcConfiguration(lease,net,command);
      }
      if(!['ipconfig dhcp','ipconfig /renew','ip dhcp','dhcp'].includes(command))return 'Comandi disponibili: ipconfig dhcp, ipconfig /renew, ipconfig, ipconfig /all, ping <IP>.';
      if(locked)return 'Collaudo concluso. Usa ipconfig /all per consultare la configurazione.';
      invalidateLease(lab,net.id);
      if(!pool){
        return 'Nessuna offerta DHCP per la sottorete '+net.address+'/24.';
      }
      let candidate=serverPool?ip(pool.firstIp):availableAddress(lab,net,ip(lease?.ip));
      if(serverPool){
        const limit=candidate+pool.maxClients;
        const inUse=new Set(active.filter(client=>client.id!==net.id).map(client=>ip(lab.leases[client.id]?.ip)));
        while(candidate<limit&&inUse.has(candidate))candidate++;
        if(candidate>=limit)candidate=null;
      }
      if(candidate===null){
        return 'Pool esaurito: nessun indirizzo disponibile.';
      }
      lab.leases[net.id]={ip:ReteZero.address(candidate),mask:pool.mask,gateway:pool.gateway,dns:pool.dns,expiresAt:Date.now()+leaseDuration,request:command};
      return command==='ipconfig /renew'?pcConfiguration(lab.leases[net.id],net,'renew'):'';
    }
    // Router: stesse abbreviazioni Cisco degli altri capitoli (cli.js)
    const typed=root.ReteZeroCli.normalize(raw,!['user','exec'].includes(session.mode));
    parts=typed.split(' ');
    command=typed.toLowerCase();
    first=parts[0].toLowerCase();
    if(command==='enable'&&session.mode==='user'){session.mode='exec';return '';}
    if(command==='configure terminal'&&session.mode==='exec'){session.mode='global';return '';}
    if(command==='end'&&session.mode!=='user'){session.mode='exec';return '';}
    const shown=session.mode==='exec'?command:session.mode!=='user'&&command.startsWith('do ')?command.slice(3):null;
    if(command==='show running-config'&&session.mode==='user')return '% Digita prima enable: show running-config richiede la modalità privilegiata.';
    if(shown==='show running-config')return runningConfig(lab,active,session,device,atCentre);
    if(command==='exit'){
      session.mode={port:'global',pool:'global',global:'exec',exec:'user',user:'user'}[session.mode];
      return '';
    }
    if(atCentre||active[0].localServer){
      if(shown==='show ip interface brief'){
        const ports=atCentre?[marketNetwork.serverGateway,marketNetwork.transit.r2]:[active[0].gateway];
        return ['Interface             IP-Address       Status       Protocol',
          ...ports.map((address,index)=>`GigabitEthernet0/${index}`.padEnd(22)+address.padEnd(17)+'up           up')
        ].join('\n');
      }
      return atCentre?'% Le interfacce di R-CENTRO sono già configurate. Usa show ip interface brief per consultarle.'
        :'% L’interfaccia di R1 verso SW1 è già configurata. Usa show ip interface brief dal prompt privilegiato per consultare il gateway.';
    }
    const relay=active[0].serverGateway?active[0]:null;
    if(relay){
      if(shown==='show ip interface brief'){
        const ports=device==='router'
          ?[relay.gateway,relay.transit.r1]
          :[relay.transit.r2,relay.serverGateway];
        return ['Interface             IP-Address       Status       Protocol',
          ...ports.map((address,index)=>`GigabitEthernet0/${index}`.padEnd(22)+address.padEnd(17)+'up           up')
        ].join('\n');
      }
      if(locked)return 'Prova conclusa. Puoi consultare il pool in Servizi.';
      const port=/^interface gi0\/([01])$/.exec(command);
      if(port){
        if(!['global','port'].includes(session.mode))return '% Entra in configurazione globale con configure terminal prima di selezionare l’interfaccia.';
        session.port='Gi0/'+port[1];
        delete session.range;
        session.mode='port';
        return '';
      }
      const range=['global','port'].includes(session.mode)?root.ReteZeroCli.portRange(command,[0,1]):null;
      if(range){
        if(!range.length)return root.ReteZeroCli.invalidRange;
        session.range=range.map(number=>'Gi0/'+number);
        session.mode='port';
        return '';
      }
      if(/^(?:no )?ip helper-address(?: |$)/.test(command)){
        const helper=/^(no )?ip helper-address (\S+)$/.exec(command);
        const address=helper?ip(helper[2]):null;
        if(address===null)return '% Usa ip helper-address <indirizzo IPv4 del server DHCP>.';
        if(session.mode!=='port')return '% Esegui ip helper-address nella modalità interfaccia (config-if)#.';
        const relays=device==='router'?(lab.relay??={}):(lab.relayTransit??={});
        const destination=ReteZero.address(address);
        const ports=session.range??[session.port];
        if(helper[1]&&!ports.some(port=>relays[port]===destination))return '% Destinazione relay assente su questa porta.';
        if(device==='router'&&ports.includes(relay.routerPort)&&(helper[1]?relays[relay.routerPort]===destination:relays[relay.routerPort]!==destination)){
          for(const client of active)invalidateLease(lab,client.id);
        }
        for(const port of ports){
          if(!helper[1])relays[port]=destination;
          else if(relays[port]===destination)delete relays[port];
        }
        return '';
      }
      return '% Comando non riconosciuto.';
    }
    const inspection=command.replace(/^do /,'');
    const canInspect=session.mode==='exec'?command===inspection:['global','pool'].includes(session.mode)&&command!==inspection;
    if(inspection.startsWith('show ')&&!canInspect)return 'Usa il prompt privilegiato o il prefisso do dalla configurazione.';
    if(inspection==='show ip dhcp binding'){
      const lines=[
        'IP address       Client-ID/              Lease expiration        Type',
        '                 Hardware address'
      ];
      for(const net of active){
        const lease=lab.leases[net.id];
        if(!lease||lease.server)continue;
        const expiration=Number.isFinite(lease.expiresAt)
          ?leaseDate.format(lease.expiresAt).replace(',','')+' '+leaseTime.format(lease.expiresAt)
          :'--';
        lines.push(lease.ip.padEnd(17)+net.mac.padEnd(24)+expiration.padEnd(24)+'Automatic');
      }
      if(!locked)lab.bindingsChecked=active.every(net=>lab.checked[net.id]&&poolReady(lab,net));
      return lines.join('\n');
    }
    if(inspection==='show ip dhcp pool'){
      if(field&&!locked)lab.libraryPoolInspected=poolReady(lab,active[0]);
      return lab.pools.map(pool=>showPool(lab,active,pool)).join('\n\n')||'Nessun pool DHCP.';
    }
    if(locked)return 'Collaudo concluso. Consulta i pool o le assegnazioni con show.';
    if(session.mode==='global'){
      if(first==='hostname'&&parts.length===2&&/^[a-z0-9-]{1,24}$/i.test(parts[1])){lab.hostname=parts[1];return '';}
      if(/^(no )?ip dhcp excluded-address /.test(command)){
        const remove=first==='no';
        const range=parts.slice(remove?4:3);
        const low=ip(range[0]),high=range.length===2?ip(range[1]):low;
        if(range.length>2||low===null||high===null||high<low)return 'Intervallo di esclusione non valido.';
        const firstAddress=ReteZero.address(low),lastAddress=ReteZero.address(high);
        const index=lab.excluded.findIndex(([first,last])=>first===firstAddress&&last===lastAddress);
        if(remove){
          if(index<0)return 'Intervallo di esclusione assente.';
          lab.excluded.splice(index,1);
        }else if(index<0){
          lab.excluded.push([firstAddress,lastAddress]);
          for(const net of active){
            const assigned=ip(lab.leases[net.id]?.ip);
            if(assigned!==null&&excluded(lab,assigned))invalidateLease(lab,net.id);
          }
        }
        lab.bindingsChecked=false;
        if(field&&!poolReady(lab,active[0]))lab.libraryPoolInspected=false;
        return '';
      }
      if(/^no ip dhcp pool [a-z0-9_-]{1,32}$/.test(command)){
        const name=parts[4].toUpperCase();
        const index=lab.pools.findIndex(pool=>pool.name===name);
        if(index<0)return 'Pool assente.';
        const [pool]=lab.pools.splice(index,1);
        const network=active.find(item=>item.address===pool.address);
        if(network)invalidateLease(lab,network.id);
        if(field&&network===active[0])lab.libraryPoolInspected=false;
        return '';
      }
      if(/^ip dhcp pool [a-z0-9_-]{1,32}$/.test(command)){
        const name=parts[3].toUpperCase();
        if(!lab.pools.some(pool=>pool.name===name))lab.pools.push({name});
        session.pool=name;
        session.mode='pool';
        return '';
      }
    }
    if(session.mode==='pool'){
      const pool=lab.pools.find(item=>item.name===session.pool);
      const previous=active.find(network=>network.address===pool.address);
      if(first==='network'&&parts.length===3){
        const net=active.find(item=>ip(item.address)===ip(parts[1])&&ip(item.mask)===ip(parts[2]));
        if(!net)return 'Usa l’indirizzo di rete e la maschera indicati nella scheda tecnica.';
        if(poolFor(lab,net)&&poolFor(lab,net)!==pool)return 'Esiste già un pool per questa rete.';
        pool.address=net.address;
        pool.mask=net.mask;
      }else if((first==='default-router'||first==='dns-server')&&parts.length===2&&ip(parts[1])!==null){
        pool[first==='default-router'?'gateway':'dns']=ReteZero.address(ip(parts[1]));
      }else return 'Comandi del pool: network, default-router, dns-server.';
      const selected=active.find(network=>network.address===pool.address);
      if(previous)invalidateLease(lab,previous.id);
      if(selected&&selected!==previous)invalidateLease(lab,selected.id);
      if(field&&(previous===active[0]||selected===active[0]))lab.libraryPoolInspected=false;
      return '';
    }
    return 'Comando non disponibile in questa modalità. Usa enable, configure terminal o exit.';
  }
  root.RZDhcp={dns,networks,schoolNetworks,localServerNetwork,relayNetwork,marketNetwork,marketClients,createMarketLab,marketObjectives,configureServer,createLab,upgradeChapter,objectives,cli};
})(globalThis);
