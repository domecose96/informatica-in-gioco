'use strict';

(function(root){
  const ip='192.168.150.53';
  const clientIp='192.168.150.21';
  const domain='galilei.test';
  const alias='www.'+domain;
  const previousAlias='portale.'+domain;
  const nameserver='ns.'+domain;
  const recordTypes={A:'A Record',CNAME:'CNAME',NS:'NS Server'};
  const logoFile='logo-rete-zero.svg';
  const newHtmlPage=`<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <title></title>
</head>
<body>
  <h1></h1>
</body>
</html>`;
  // Rete Zero emblem from assets/favicon.svg, embedded for the offline preview.
  const logoImage='data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+CiAgPGRlZnM+CiAgICA8cGF0aCBpZD0iemVybyIgZD0iTTI0IDExaDE2bDkgOXYyNGwtOSA5SDI0bC05LTlWMjB6Ii8+CiAgICA8cGF0aCBpZD0iY2FibGUiIGQ9Ik0xMCA1MgogICAgICBDMTIgNDggMTYgNDcgMjAgNDdjNCAwIDUtNSAxLTZsLTktMmMtNC0xLTQtNSAxLTZsOC0xCiAgICAgIEMyOSAzMSAzNSAyOCA0MyAyNwogICAgICBsOC0xYzUtMSA1LTUgMS02bC0xMC0yLjVjLTQtMS0zLjUtNS41LjUtNgogICAgICBDNDggMTAuOCA1MiAxMSA1NCA3Ii8+CiAgICA8bWFzayBpZD0iY2FibGUtY3Jvc3NpbmdzIiBtYXNrVW5pdHM9InVzZXJTcGFjZU9uVXNlIiB4PSIwIiB5PSIwIiB3aWR0aD0iNjQiIGhlaWdodD0iNjQiPgogICAgICA8cmVjdCB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIGZpbGw9IndoaXRlIi8+CiAgICAgIDxnIGZpbGw9Im5vbmUiIHN0cm9rZT0iYmxhY2siIHN0cm9rZS13aWR0aD0iNS4xIj4KICAgICAgICA8cGF0aCBkPSJNMTAgNTJDMTIgNDggMTYgNDcgMjAgNDdjMiAwIDMuMjUtMS4yNSAzLjM3NS0yLjYyNSIvPgogICAgICAgIDxwYXRoIGQ9Ik05LjEyNSAzNkM5LjI1IDM0Ljc1IDEwLjUgMzMuNSAxMyAzM2w4LTEKICAgICAgICAgIEMyOSAzMSAzNSAyOCA0MyAyN2w4LTFjMi41LS41IDMuNzUtMS43NSAzLjg3NS0zIi8+CiAgICAgICAgPHBhdGggZD0iTTQxLjYgMTcuMzlDMzguMDMgMTYuMjQgMzguNjQgMTEuOTggNDIuNSAxMS41CiAgICAgICAgICBDNDggMTAuOCA1MiAxMSA1NCA3Ii8+CiAgICAgIDwvZz4KICAgIDwvbWFzaz4KICAgIDxnIGlkPSJldGhlcm5ldC1wbHVnIj4KICAgICAgPHBhdGggZD0iTS0zLjUgM1YtNGgydi0yaDN2Mmgydjd6IiBmaWxsPSIjYjNlOGQzIi8+CiAgICAgIDxwYXRoIGQ9Ik0tMS0zdjNtMi0zdjMiIHN0cm9rZT0iIzEwMjUyZSIgc3Ryb2tlLXdpZHRoPSIxIi8+CiAgICA8L2c+CiAgPC9kZWZzPgogIDxyZWN0IHdpZHRoPSI2NCIgaGVpZ2h0PSI2NCIgcng9IjEyIiBmaWxsPSIjMTAyNTJlIi8+CiAgPHVzZSBocmVmPSIjY2FibGUiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzc5Y2ZiMSIgc3Ryb2tlLXdpZHRoPSIzLjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgogIDxnIG1hc2s9InVybCgjY2FibGUtY3Jvc3NpbmdzKSIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSI2IiBzdHJva2UtbGluZWpvaW49InJvdW5kIj4KICAgIDx1c2UgaHJlZj0iI3plcm8iIHN0cm9rZT0iIzQ2N2U3MSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMSAxLjUpIi8+CiAgICA8dXNlIGhyZWY9IiN6ZXJvIiBzdHJva2U9IiNiM2U4ZDMiLz4KICA8L2c+CiAgPHVzZSBocmVmPSIjZXRoZXJuZXQtcGx1ZyIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoOSA1NCkgcm90YXRlKDIwNykiLz4KICA8dXNlIGhyZWY9IiNldGhlcm5ldC1wbHVnIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSg1NSA2KSByb3RhdGUoMjcpIi8+Cjwvc3ZnPgo=';
  const previousDefaultPage='<!doctype html>\n<html lang="it">\n<head>\n  <meta charset="utf-8">\n  <title>Portale del Galilei</title>\n</head>\n<body>\n  <h1>Portale del Galilei</h1>\n  <p>Pagina iniziale del laboratorio.</p>\n</body>\n</html>';
  const defaultPage=`<!doctype html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <title>Portale del Galilei</title>
</head>
<body style="margin: 20px; font-family: system-ui, sans-serif">
  <header style="display: flex; align-items: center; gap: 12px">
    <img src="${logoFile}" alt="Rete Zero" width="44" height="44">
    <h1>Portale del Galilei</h1>
  </header>
  <hr>
  <p>Pagina iniziale del laboratorio.</p>
</body>
</html>`;
  const preconfiguredDhcp={serverDhcp:{enabled:true,pools:[
    {name:'LAN-GALILEI',firstIp:'192.168.150.100',mask:'255.255.255.0',gateway:'0.0.0.0',dns:ip,maxClients:20}
  ]}};
  const hierarchyLesson=2;
  const httpLesson=3;
  const tldName='com';
  const libraryDomain='biblioteca.'+tldName;
  const previousTldServerName='public-server.com';
  const dnsNetwork={
    school:{label:'Server Galilei',name:nameserver,ip},
    root:{label:'Root server',name:'root-server',ip:'192.168.150.55'},
    tld:{label:'DNS .com',name:'public-dns.com',ip:'192.168.150.56'},
    library:{label:'Server web Biblioteca',name:libraryDomain,ip:'192.168.150.57'}
  };
  const libraryFiles={'index.html':'<!doctype html><html lang="it"><title>Biblioteca</title><h1>Biblioteca</h1><hr><p>Portale della biblioteca del laboratorio.</p></html>'};
  const fieldMarket={label:'Server HTTP',name:'mercato-borgoest.com',ip:'192.168.160.53'};
  const fieldControl={label:'Portale di Valle Nord',name:'valle-nord.com',ip:'203.0.113.41'};
  const sportsDns={label:'DNS Centro sportivo',name:'dns-centro-sportivo',ip:'192.168.175.53'};
  const controlFiles={'index.html':'<!doctype html><html lang="it"><title>Valle Nord</title><h1>Valle Nord</h1><p>Portale dei servizi della città.</p></html>'};
  const addressRecord=(name,value)=>({name,type:'A',value});
  const delegate=(name,value)=>({name,type:'NS',value});
  const rootRecords=()=>[delegate('.',dnsNetwork.root.name),addressRecord(dnsNetwork.root.name,dnsNetwork.root.ip)];
  function createField(){
    const resolver=()=>({dns:true,records:rootRecords(),visit:null});
    const sports=resolver();
    sports.records[1].value='192.168.150.35';
    return {
      publish:resolver(),sports,files:Object.create(null),
      publicDns:{dns:true,records:[addressRecord(fieldControl.name,fieldControl.ip)]}
    };
  }
  function restoreField(field){
    const previousIp='203.0.113.40';
    const {records}=field.publicDns;
    const previousIndex=records.findIndex(({name,type,value})=>
      name===fieldMarket.name&&type==='A'&&value===previousIp);
    if(previousIndex>=0){
      if(hasRecord(field.publicDns,fieldMarket.name,'A',fieldMarket.ip))records.splice(previousIndex,1);
      else records[previousIndex].value=fieldMarket.ip;
    }
    for(const lab of [field.publish,field.sports]){
      if(lab.visit?.host===fieldMarket.name&&lab.visit.address===previousIp)lab.visit.address=fieldMarket.ip;
    }
    return field;
  }
  function fieldHierarchy(field){
    return {root:{dns:true,records:[delegate(tldName,dnsNetwork.tld.name),addressRecord(dnsNetwork.tld.name,dnsNetwork.tld.ip)]},tld:field.publicDns};
  }
  function marketPageReady(files){
    const source=files['index.html'];
    if(!source)return false;
    const page=document.createElement('template');
    page.innerHTML=previewHtml(source);
    page.content.querySelectorAll('title, style').forEach(element=>element.remove());
    const text=page.content.textContent.replace(/\s+/g,' ');
    const hasMarketName=text.toLowerCase().includes('mercato di borgo est');
    const opensAtNine=/(?<!\d)0?9[:.]00(?!\d)/.test(text);
    const closesAtOne=/(?<!\d)13[:.]00(?!\d)/.test(text);
    return hasMarketName&&opensAtNine&&closesAtOne;
  }
  function fieldSteps(field,publish){
    if(publish){
      const controlAvailable=field.publicDns.dns&&resolveRecords(field.publicDns.records,fieldControl.name)===fieldControl.ip;
      return [
        [field.publish.http,'Attiva HTTP sul server web del Mercato.'],
        [marketPageReady(field.files),'Pubblica index.html con il nome Mercato di Borgo Est e gli orari 09:00–13:00.'],
        [hasRecord(field.publicDns,fieldMarket.name,'A',fieldMarket.ip)&&resolveRecords(field.publicDns.records,fieldMarket.name)===fieldMarket.ip,
          'Associa il dominio del Mercato all’IPv4 del server web.'],
        ...(!controlAvailable?[[false,'Ripristina il portale di Valle Nord nel DNS .com.']]:[]),
        [field.publish.visit?.host===fieldMarket.name&&field.publish.visit.file==='index.html'&&field.publish.visit.address===fieldMarket.ip&&field.publish.visit.protocol==='http:','Apri il sito del Mercato per nome dal PC del Mercato.']
      ];
    }
    return [
      [field.sports.dns&&delegationRecords(field.sports,'.',dnsNetwork.root),'Correggi la configurazione della radice sul DNS del Centro sportivo.'],
      [field.sports.lookupVerified,'Dal PC Segreteria verifica la risoluzione del dominio del Mercato.'],
      [field.sports.controlVisited,'Dal PC Segreteria apri il portale di Valle Nord per nome.'],
      [field.sports.marketVisited,'Dal PC Segreteria apri il sito del Mercato per nome.']
    ];
  }
  const delegationTasks=[
    'Nel Server Galilei aggiungi i record NS e A della radice.',
    'Sul Root server aggiungi la delega per com e l’indirizzo del server DNS.',
    'Aggiungi il record A di biblioteca.com su public-dns.com.',
    'Dal PC verifica l’indirizzo di biblioteca.com con nslookup.',
    'Apri biblioteca.com nel browser del PC.'
  ];
  const lessons=[
    {
      title:'Dai nomi agli indirizzi', target:domain,
      question:'Attiva il DNS, aggiungi il record A di galilei.test e apri il sito dal browser del PC.',
      examples:[
        null,
        ['RECORD A','biblioteca.scuola.test','A Record','Indirizzo IPv4','192.0.2.25','Tipo']
      ],
      concepts:[
        ['A che cosa serve il DNS','Il DNS è un sistema distribuito che permette di trovare informazioni associate ai nomi. Quando scrivi un indirizzo nel browser, il PC chiede al DNS a quale indirizzo IP corrisponde il nome del sito.'],
        ['Il record A','Un record A associa un nome a un indirizzo IPv4. In questa prova il server ospita sia il servizio DNS sia il sito web. Attiva il DNS e associa galilei.test al suo IPv4, indicato nella scheda tecnica.'],
        ['Verifica il nome dal PC',[
          ['nslookup <nome>','Interroga il server DNS e mostra l’indirizzo che restituisce.']
        ],'Puoi controllare la risoluzione nel terminale. Poi apri il sito per nome nel browser del PC. HTTP è già attivo.']
      ]
    },
    {
      title:'Due nomi, un sito', target:alias,
      question:'Crea il CNAME www.galilei.test per galilei.test e apri il sito usando l’alias.',
      concepts:[
        ['Il record CNAME','Un CNAME associa un alias a un altro nome. In questa prova galilei.test è il nome canonico a cui punta www.galilei.test come alias. Il resolver segue l’alias fino al record A che contiene l’IPv4 del sito.'],
        ['Configura l’alias',[
          ['Nome · www.galilei.test','È il nuovo nome da usare nel browser.'],
          ['Tipo · CNAME','Seleziona il tipo CNAME nel pannello DNS.'],
          ['Destinazione · galilei.test','È il nome che ha già un record A.']
        ],'Apri il pannello DNS del Server Galilei e aggiungi il nuovo record.'],
        ['Verifica i due nomi','Apri galilei.test e www.galilei.test dal browser del PC. I due nomi raggiungono lo stesso portale. Concludi la prova usando www.galilei.test nella barra degli indirizzi.']
      ]
    },
    {
      title:'Segui le deleghe DNS', target:libraryDomain,
      question:'Configura cinque record DNS e apri biblioteca.com dal PC.',
      concepts:[
        ['La gerarchia dei domini',[
          ['.','Nella tabella DNS, il simbolo . indica la radice. Si usa da solo nel campo Nome del record NS della radice.'],
          ['com','È il dominio di primo livello, o TLD. Inserisci com nel campo Nome del record.'],
          ['biblioteca.com','È un dominio di secondo livello, sotto com. Il laboratorio usa questo nome per il sito web simulato.'],
          ['www.biblioteca.com','www indica un sottodominio. Ogni etichetta aggiunta a sinistra indica un nome più specifico.']
        ],'Il nome biblioteca.com si legge da destra a sinistra per risalire la gerarchia. Il laboratorio simula il Root server e la zona com del DNS pubblico.'],
        ['Il Server Galilei e la radice',[
          ['. NS root-server','Nel pannello DNS del Server Galilei indica quale server contattare per la radice.'],
          ['root-server A '+dnsNetwork.root.ip,'Salva il suo IPv4. Il laboratorio usa questi record come dati di avvio del resolver, detti root hints.']
        ],'Il Server Galilei è il DNS privato del PC. Per risolvere biblioteca.com, contatta il Root server e segue la delega verso il DNS .com del laboratorio.'],
        ['Dalla delega al sito web',[
          ['com NS '+dnsNetwork.tld.name,'Inserisci questo record sul server radice per indicare quale server gestisce com nella simulazione.'],
          [dnsNetwork.tld.name+' A '+dnsNetwork.tld.ip,'Aggiungi il record glue sul server radice. Il Server Galilei può così raggiungere il DNS del dominio di primo livello.'],
          ['biblioteca.com A '+dnsNetwork.library.ip,'Inserisci il record A nella tabella del DNS .com del laboratorio. L’IP appartiene al server web della Biblioteca, che ospita la pagina HTML.']
        ],'Nella prova, il DNS .com risponde direttamente con il record A. Sul DNS pubblico, il server .com in genere rimanda il resolver ai server autorevoli del dominio.'],
        ['Verifica con Name Server Lookup',[
          ['nslookup <nome>','Name Server Lookup interroga il server DNS configurato sul PC. Sostituisci <nome> con il dominio da cercare.','nslookup biblioteca.com']
        ],'Controlla l’IPv4 restituito nel terminale. Seleziona Internet nello schema e apri «Percorso della query DNS» per vedere quali server ha consultato il Server Galilei. Poi apri biblioteca.com nel browser del PC. Il browser usa HTTP per scaricare la pagina dal server della Biblioteca.']
      ]
    },
    {
      title:'Pubblica una pagina web', target:domain,
      question:'Attiva HTTP, modifica il titolo visibile in index.html e apri la pagina dal browser del PC.',
      concepts:[
        ['Dal DNS al sito web','Una volta risolto il nome, il browser invia una richiesta al servizio HTTP. All’indirizzo principale del sito, il server restituisce la pagina iniziale index.html.'],
        ['HTTP e HTTPS','HTTP trasporta richieste e risposte tra browser e server. HTTPS aggiunge la protezione di TLS. In questa prova usa HTTP e visita l’indirizzo con il prefisso http://.'],
        ['Modifica il codice HTML','Apri il gestore dei file e scegli Modifica accanto a index.html. Cambia il testo tra <h1> e </h1> e premi Salva file. Seleziona PC Galilei e apri Browser per vedere la pagina aggiornata.']
      ]
    }
  ];
  const defaultFiles={
    'index.html':defaultPage,
    'contatti.html':'<!doctype html><html lang="it"><title>Contatti</title><h1>Istituto Galilei</h1><p>Laboratorio di reti</p></html>'
  };
  function restoreCourse(saved,passed){
    const chapter={passed,labs:saved.labs,files:saved.files,lessonLayout:4};
    if(saved.lessonLayout!==4){
      chapter.passed=passed.map(index=>index===hierarchyLesson?httpLesson:index);
      chapter.labs=[saved.labs[0],saved.labs[1],null,saved.labs[2]];
      const aliasLab=chapter.labs[1];
      if(aliasLab){
        aliasLab.records=aliasLab.records.filter(({name,type,value})=>
          !(name===nameserver&&type==='A'&&value===ip)&&
          !(name===domain&&type==='NS'&&value===nameserver));
      }
    }
    return chapter;
  }
  function courseFiles(chapter){
    if(chapter.files)return chapter.files;
    const files=Object.assign(Object.create(null),defaultFiles);
    for(const lab of chapter.labs){
      if(!lab?.files)continue;
      for(const name of Object.keys(defaultFiles)){
        if(!Object.hasOwn(lab.files,name))delete files[name];
      }
      for(const [name,source] of Object.entries(lab.files)){
        if(source===defaultFiles[name]||(name==='index.html'&&source===previousDefaultPage))continue;
        files[name]=source;
      }
      delete lab.files;
    }
    return chapter.files=files;
  }
  function prepareLab(index,saved,firstLab){
    if(!saved){
      const firstRecord=firstLab?.records.find(record=>record.name===domain&&record.type==='A'&&record.value===ip);
      const records=index===0||index===hierarchyLesson?[]:[firstRecord?{...firstRecord}:{name:domain,type:'A',value:ip}];
      const lab={dns:index>0,http:index!==httpLesson,https:false,records,visit:null,dnsNamesVersion:1};
      if(index===hierarchyLesson){
        lab.hierarchy={simple:true,isolatedDns:true,tldServerName:dnsNetwork.tld.name,root:{dns:true,records:[]},tld:{dns:true,records:[]},checked:false};
      }
      return lab;
    }
    if(saved.hierarchy&&!saved.hierarchy.simple)simplifyHierarchy(saved);
    if(saved.hierarchy&&!saved.hierarchy.isolatedDns){
      saved.records=saved.records.filter(({name,type,value})=>
        !(name===domain&&type==='A'&&value===ip)&&
        !(name===alias&&type==='CNAME'&&value===domain));
      saved.hierarchy.isolatedDns=true;
    }
    if(saved.hierarchy&&!saved.hierarchy.tldServerName){
      const {root}=saved.hierarchy;
      const newName=dnsNetwork.tld.name;
      root.records=root.records.map(record=>{
        if(record.type==='NS'&&record.name===tldName&&record.value===previousTldServerName){
          return {...record,value:newName};
        }
        if(record.type==='A'&&record.name===previousTldServerName)return {...record,name:newName};
        return record;
      }).filter((record,index,records)=>records.findIndex(other=>
        other.name===record.name&&other.type===record.type&&other.value===record.value)===index);
      saved.hierarchy.tldServerName=newName;
    }
    if(saved.dnsNamesVersion===1)return saved;
    const records=saved.records;
    const previousAddress=records.findIndex(record=>record.name===alias&&record.type==='A'&&record.value===ip);
    if(previousAddress>=0){
      if(!records.some(record=>record.name===domain&&['A','CNAME'].includes(record.type))){
        records[previousAddress].name=domain;
      }else{
        records.splice(previousAddress,1);
      }
    }
    const previousCname=records.find(record=>record.name===previousAlias&&record.type==='CNAME'&&record.value===alias);
    if(index===1&&previousCname&&!records.some(record=>record.name===alias)){
      previousCname.name=alias;
      previousCname.value=domain;
    }
    if(saved.visit&&saved.visit.host!==lessons[index].target)saved.visit=null;
    saved.dnsNamesVersion=1;
    return saved;
  }
  function simplifyHierarchy(lab){
    const {hierarchy}=lab;
    const {root,tld}=hierarchy;
    const oldTldNames=['ns.test','ns.com',previousTldServerName,dnsNetwork.tld.name];
    const oldLibraryNames=[nameserver,'ns.'+libraryDomain];
    const oldLibraryOwner=hierarchy.library?libraryDomain:domain;
    const oldLibraryIp=hierarchy.library?dnsNetwork.library.ip:ip;
    const hadLibraryDelegation=oldLibraryNames.some(name=>
      hasRecord(tld,oldLibraryOwner,'NS',name)&&hasRecord(tld,name,'A',oldLibraryIp));
    const hints=hierarchy.resolver?.records??(hierarchy.rootAddress?[
      {name:'.',type:'NS',value:dnsNetwork.root.name},
      {name:dnsNetwork.root.name,type:'A',value:hierarchy.rootAddress}
    ]:[]);
    for(const record of hints){
      if(!hasRecord(lab,record.name,record.type,record.value))lab.records.push(record);
    }
    lab.records=lab.records.filter(({name,type,value})=>
      !(name===nameserver&&type==='A'&&value===ip)&&!(name===domain&&type==='NS'&&value===nameserver));
    const hadRootDelegation=root.records.some(({name,type,value})=>
      type==='NS'&&['test',tldName].includes(name)&&oldTldNames.includes(value));
    root.records=root.records.filter(({name,type,value})=>
      !(name==='.'&&type==='NS'&&value===dnsNetwork.root.name)&&
      !(name===dnsNetwork.root.name&&type==='A'&&value===dnsNetwork.root.ip)&&
      !(!hadRootDelegation&&type==='A'&&oldTldNames.includes(name)&&value===dnsNetwork.tld.ip));
    root.records=root.records.map(record=>{
      const {name,type,value}=record;
      if(type==='NS'&&['test',tldName].includes(name)&&oldTldNames.includes(value)){
        return {name:tldName,type,value:dnsNetwork.tld.name};
      }
      if(type==='A'&&oldTldNames.includes(name))return {name:dnsNetwork.tld.name,type,value};
      return record;
    }).filter((record,index,records)=>records.findIndex(other=>
      other.name===record.name&&other.type===record.type&&other.value===record.value)===index);
    tld.records=tld.records.filter(({name,type,value})=>
      !(type==='NS'&&['test',tldName].includes(name)&&oldTldNames.includes(value))&&
      !(type==='A'&&oldTldNames.includes(name)&&value===dnsNetwork.tld.ip)&&
      !(type==='NS'&&name===oldLibraryOwner&&oldLibraryNames.includes(value))&&
      !(type==='A'&&oldLibraryNames.includes(name)&&value===oldLibraryIp));
    if(hadLibraryDelegation&&!hasRecord(tld,libraryDomain,'A',dnsNetwork.library.ip)){
      tld.records.push({name:libraryDomain,type:'A',value:dnsNetwork.library.ip});
    }
    lab.hierarchy={simple:true,tldServerName:dnsNetwork.tld.name,root,tld,checked:Boolean(hierarchy.library&&hierarchy.checked&&hadLibraryDelegation)};
    if(lab.visit?.host!==libraryDomain)lab.visit=null;
  }
  const normalizeName=value=>{
    const name=value.trim().toLowerCase();
    return name==='.'?name:name.replace(/\.$/,'');
  };
  const validName=name=>name.length<=253&&name.split('.').every(label=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label));
  const validIp=value=>root.ReteZero.ipv4(value)!==null;
  const hasRecord=(lab,name,type,value)=>lab.records.some(record=>record.name===name&&record.type===type&&record.value===value);
  const heading=source=>source?.match(/<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/i)?.[1].replace(/<[^>]*>/g,'').trim();
  function delegationRecords(zone,owner,server){
    return hasRecord(zone,owner,'NS',server.name)&&hasRecord(zone,server.name,'A',server.ip);
  }
  function steps(index,lab,files){
    const loaded=lab.visit?.host===lessons[index].target&&lab.visit?.file==='index.html';
    if(index===0)return [lab.dns,hasRecord(lab,domain,'A',ip),loaded];
    if(index===1)return [hasRecord(lab,alias,'CNAME',domain),loaded];
    if(index===hierarchyLesson){
      const {root,tld,checked}=lab.hierarchy;
      return [lab.dns&&delegationRecords(lab,'.',dnsNetwork.root),
        root.dns&&delegationRecords(root,tldName,dnsNetwork.tld),
        tld.dns&&hasRecord(tld,libraryDomain,'A',dnsNetwork.library.ip),
        checked,loaded];
    }
    const title=heading(files['index.html']);
    return [lab.http,Boolean(title&&title!==heading(defaultPage)),loaded&&lab.visit?.protocol==='http:'];
  }
  function resolutionPath(lab,name,network,hierarchy){
    const {root,tld}=hierarchy;
    const {school}=network;
    const lines=[];
    const stop=(reason,error='Server failed')=>({address:null,error,lines:[...lines,reason]});
    if(!lab.dns)return stop('Il servizio DNS del '+school.label+' è spento.');
    if(name===domain||name.endsWith('.'+domain)){
      const address=resolveRecords(lab.records,name);
      return address?{address,lines:['Risposta dalla zona locale di '+school.label+' → '+name+' → '+address]}
        :stop('Il '+school.label+' non ha un record A per '+name+' in questa prova.','Non-existent domain');
    }
    if(!delegationRecords(lab,'.',network.root))return stop('Il '+school.label+' non raggiunge la radice. Controlla i suoi record NS e A.');
    lines.push(school.label+' → Root server ('+network.root.ip+')');
    if(!root.dns)return stop('Il servizio DNS della radice è spento.');
    if(!name.endsWith('.'+tldName))return stop('Nella rete simulata la radice delega il TLD com.','Non-existent domain');
    if(!delegationRecords(root,tldName,network.tld))return stop('Sul Root server controlla il record NS di com e il relativo record A.');
    lines.push('Delega com → DNS .com ('+network.tld.name+' · '+network.tld.ip+')');
    if(!tld.dns)return stop('Il servizio DNS .com è spento.');
    const address=resolveRecords(tld.records,name);
    if(!address)return stop('Il DNS .com non trova un record A per '+name+' nella sua zona.','Non-existent domain');
    lines.push('Risposta del DNS .com → '+name+' → '+address);
    return {address,lines,recursive:true};
  }
  function resolveRecords(records,name){
    const seen=new Set();
    while(!seen.has(name)){
      seen.add(name);
      const address=records.find(record=>record.name===name&&record.type==='A');
      if(address)return address.value;
      const target=records.find(record=>record.name===name&&record.type==='CNAME');
      if(!target)return null;
      name=target.value;
    }
    return null;
  }
  function formatIpconfig(address,mask,gateway,dnsServer){
    const lines=[
      'FastEthernet0 Connection: (default port)',
      '',
      '  IPv4 Address....................: '+address,
      '  Subnet Mask.....................: '+mask,
      '  Default Gateway.................: '+gateway
    ];
    if(dnsServer)lines.push('  DNS Servers.....................: '+dnsServer);
    return lines.join('\n');
  }
  function formatNslookup(name,answer,serverIp,enabled=true){
    const server='['+serverIp+']';
    const header='Server:  '+server+'\nAddress: '+serverIp;
    const result=answer.address
      ?(answer.recursive?'Non-authoritative answer:\n':'')+'Name:    '+name+'\nAddress: '+answer.address
      :enabled?"*** "+server+" can't find "+name+': '+(answer.error??'Non-existent domain'):'DNS request timed out.';
    return header+'\n\n'+result;
  }
  function cli(lab,device,command,lookup,network,hierarchy,endpoint,webAddresses){
    const [verb,argument,...extra]=command.toLowerCase().split(/\s+/);
    if(verb==='ipconfig'&&(!argument||argument==='/all')&&!extra.length){
      const address=endpoint?.ip??(device==='server'?ip:clientIp);
      const dnsServer=argument==='/all'?network.school.ip:undefined;
      return {message:formatIpconfig(address,'255.255.255.0',endpoint?.gateway??'0.0.0.0',dnsServer)};
    }
    if(verb==='nslookup'&&argument&&!extra.length){
      const name=normalizeName(argument);
      const answer=lookup(name);
      return {
        message:formatNslookup(name,answer,network.school.ip,Boolean(lab.dns)),
        trace:answer.lines,
        cached:answer.cached,
        query:{name,address:answer.address},
        dnsChecked:device==='pc'&&hierarchy&&name===libraryDomain&&answer.address===dnsNetwork.library.ip
      };
    }
    if(verb==='ping'&&argument&&!extra.length){
      const name=normalizeName(argument);
      const destination=validIp(name)?name:lookup(name).address;
      if(!destination)return {message:'Ping request could not find host '+argument+'.'};
      const nodes=hierarchy?Object.values(network).map(server=>server.ip):[];
      const ttl=destination===endpoint?.gateway?255:[ip,clientIp,endpoint?.ip,...nodes,...webAddresses].includes(destination)?128:null;
      return {destination,ttl};
    }
    return {message:'Comandi disponibili: ipconfig, ipconfig /all, ping <IP o nome>, nslookup <nome>, cls.'};
  }
  function previewHtml(source){
    const template=document.createElement('template');
    template.innerHTML=source;
    for(const element of template.content.querySelectorAll('script, iframe, frame, object, embed, link, meta, base, form, svg, math, template')){
      element.remove();
    }
    for(const element of template.content.querySelectorAll('*')){
      for(const attribute of [...element.attributes]){
        if(['class','id','lang','style','title','alt','width','height'].includes(attribute.name))continue;
        if(element.localName==='img'&&attribute.name==='src'){
          if(attribute.value===logoFile){
            element.setAttribute('src',logoImage);
            continue;
          }
          if(/^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(attribute.value))continue;
        }
        element.removeAttribute(attribute.name);
      }
    }
    return template.innerHTML;
  }
  const caches=new WeakMap();
  function mount(container,lab,{
    files,readonly,target,autoOpenHome,prefillAddress=true,menu,save,refresh,network=dnsNetwork,hierarchy=lab.hierarchy,
    webServer={ip,label:network.school.label},webServices=lab,webReadOnly=readonly,browserReadOnly=readonly,
    browserDevice,editableZones,remoteSites,onVisit,onDnsChange,canLoadPage,resolveName,resetBrowserOnOpen=false
  }){
    const $=id=>container.querySelector('#'+id);
    const dialog=$('app-service-dialog');
    const browserButton=$('app-open-browser');
    const dnsForm=$('app-dns-form');
    const dnsFields=dnsForm.elements;
    const dnsList=$('app-dns-list');
    const dnsCachePanel=$('app-dns-cache-panel');
    const hosts=remoteSites??new Map(hierarchy?[[dnsNetwork.library.ip,{files:libraryFiles,http:true}]]:[]);
    const webAddresses=webServer.ip?[webServer.ip]:[];
    const worldTrace=$('app-dns-world-trace');
    const zoneNames={school:'Configurazione DNS',root:'Zona radice · .',tld:'Zona DNS · com'};
    let dnsZone='school',dnsRecords=lab.records;
    const dnsResult=$('app-dns-result');
    const dnsNew=$('app-dns-new');
    const dnsEdit=$('app-dns-edit');
    const htmlEditor=$('app-html-editor');
    const views=['dns','http','browser'];
    const dnsReadOnly=()=>readonly||(editableZones&&!editableZones.includes(dnsZone));
    const cache=caches.get(lab)??new Map();
    caches.set(lab,cache);
    function lookup(name){
      if(!validName(name)||validIp(name))return {address:null};
      if(resolveName)return resolveName(name);
      const cached=cache.get(name);
      if(cached)return {...cached,cached:true};
      const answer=hierarchy?resolutionPath(lab,name,network,hierarchy)
        :{address:lab.dns?resolveRecords(lab.records,name):null};
      if(answer.address){
        cache.set(name,answer);
        renderCache();
      }
      return answer;
    }
    let selectedRecord=-1,editingRecord=-1,editingFile=null,dialogTrigger=null;
    const home='http://'+target;
    let lastRequest=autoOpenHome?home:null;
    let browserNeedsReload=autoOpenHome;
    let activeBrowserDevice;
    const browserRequests=new Map();
    function openView(view,trigger){
      for(const name of views)$('app-view-'+name).hidden=name!==view;
      $('app-service-title').textContent=view==='browser'?(activeBrowserDevice?'Browser · '+activeBrowserDevice:'Browser del PC')
        :view==='dns'?network[dnsZone].label:webServer.label;
      if(view==='http')showFiles();
      dialogTrigger=trigger;
      menu.close();
      dialog.showModal();
      const focusTarget=view==='browser'?$('app-service-title')
        :(view==='dns'?dnsReadOnly():webReadOnly)?$('app-service-close')
          :$('app-view-'+view).querySelector('input[type="radio"]:checked');
      focusTarget?.focus({preventScroll:true});
    }
    function openDns(zone,trigger){
      dnsZone=zone;
      dnsRecords=hierarchy?.[zone]?.records??lab.records;
      $('app-dns-section-title').textContent=hierarchy?zoneNames[zone]:'Configurazione DNS';
      $('app-dns-cache').hidden=zone!=='school';
      syncToggle('dns');
      dnsNew.disabled=dnsForm.querySelector('fieldset').disabled=dnsReadOnly();
      renderRecords();
      selectRecord(-1);
      showDnsPanel(dnsList);
      openView('dns',trigger);
    }
    const localDnsButton=$('app-menu-dns'),localHttpButton=$('app-menu-http');
    if(localDnsButton)localDnsButton.onclick=()=>openDns('school',menu.trigger);
    if(localHttpButton)localHttpButton.onclick=()=>openView('http',menu.trigger);
    if(hierarchy){
      const world=$('app-dns-world');
      const worldButton=$('app-dns-world-open');
      worldButton.onclick=()=>{
        menu.close();
        world.showModal();
        $('app-dns-world-title').focus();
      };
      $('app-dns-world-close').onclick=()=>world.close();
      world.addEventListener('close',()=>worldButton.focus({preventScroll:true}));
      for(const trigger of world.querySelectorAll('[data-app-dns-zone]')){
        const zone=trigger.dataset.appDnsZone;
        trigger.onclick=()=>openDns(zone,trigger);
      }
    }
    if(browserButton)browserButton.onclick=()=>{
      const nextDevice=browserDevice?.();
      if(resetBrowserOnOpen){
        activeBrowserDevice=nextDevice;
        lastRequest=null;
        browserNeedsReload=false;
        address.value='';
        iframe.hidden=true;
        iframe.removeAttribute('srcdoc');
        browserResult.className='visually-hidden';
        browserResult.replaceChildren();
      }else if(nextDevice&&nextDevice!==activeBrowserDevice){
        if(activeBrowserDevice)browserRequests.set(activeBrowserDevice,lastRequest);
        activeBrowserDevice=nextDevice;
        lastRequest=browserRequests.get(nextDevice)??home;
        browserNeedsReload=true;
      }
      openView('browser',browserButton.closest('#server-services')?menu.trigger:browserButton);
      if((browserNeedsReload||canLoadPage)&&lastRequest!==null)loadPage(lastRequest,autoOpenHome);
    };
    $('app-service-close').onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>dialogTrigger?.focus({preventScroll:true}));
    function changed({dns=false}={}){
      if(dns){
        cache.clear();
        renderCache();
        if(hierarchy){
          hierarchy.checked=false;
          worldTrace.hidden=true;
          worldTrace.open=false;
        }
        onDnsChange?.();
      }
      lab.visit=null;
      browserNeedsReload=true;
      save();
      refresh();
    }
    function dnsEnabled(){
      return hierarchy?.[dnsZone]?.dns??lab.dns;
    }
    function syncToggle(name){
      const enabled=name==='dns'?dnsEnabled():webServices[name];
      const on=$('app-'+name+'-enabled'),off=$('app-'+name+'-disabled');
      on.checked=enabled;
      off.checked=!enabled;
      on.disabled=off.disabled=name==='dns'?dnsReadOnly():webReadOnly;
    }
    function showServiceState(name){
      const badge=$('app-menu-'+name)?.querySelector('.mission-port-state');
      if(!badge)return;
      badge.textContent=(name==='dns'?lab.dns:webServices[name])?'ON':'OFF';
    }
    for(const name of ['dns','http','https']){
      const on=$('app-'+name+'-enabled'),off=$('app-'+name+'-disabled');
      syncToggle(name);
      on.onchange=off.onchange=()=>{
        if(name==='dns'?dnsReadOnly():webReadOnly)return;
        const service=name==='dns'?(hierarchy?.[dnsZone]??lab):webServices;
        service[name]=on.checked;
        showServiceState(name);
        changed({dns:name==='dns'});
      };
      showServiceState(name);
    }
    function typeLabel(){
      $('app-dns-value-label').textContent=dnsFields.type.value==='A'?'Indirizzo IPv4':'Nome di destinazione';
    }
    dnsFields.type.onchange=typeLabel;
    function showDnsPanel(panel,focusTarget){
      for(const view of [dnsList,dnsForm,dnsCachePanel])view.hidden=view!==panel;
      focusTarget?.focus();
    }
    function selectRecord(index){
      selectedRecord=index;
      const cannotEdit=dnsReadOnly()||!dnsRecords[index];
      dnsEdit.disabled=$('app-dns-remove').disabled=cannotEdit;
      for(const [i,row] of [...$('app-dns-records').rows].entries())row.querySelector('button').setAttribute('aria-pressed',String(i===index));
      dnsResult.textContent='';
    }
    function openRecordEditor(index){
      editingRecord=index;
      dnsForm.reset();
      const record=dnsRecords[index];
      if(record){
        for(const [key,value] of Object.entries(record))dnsFields.namedItem(key).value=value;
      }
      typeLabel();
      $('app-dns-editor-title').textContent=record?'Modifica record DNS':'Nuovo record DNS';
      $('app-dns-save').textContent=record?'Salva modifiche':'Aggiungi';
      $('app-dns-editor-result').textContent='';
      showDnsPanel(dnsForm,dnsFields.namedItem('name'));
    }
    dnsNew.disabled=dnsReadOnly();
    dnsNew.onclick=()=>openRecordEditor(-1);
    dnsEdit.onclick=()=>openRecordEditor(selectedRecord);
    $('app-dns-editor-back').onclick=()=>showDnsPanel(dnsList,editingRecord<0?dnsNew:dnsEdit);
    $('app-dns-cache').onclick=()=>showDnsPanel(dnsCachePanel,$('app-dns-cache-title'));
    $('app-dns-cache-back').onclick=()=>showDnsPanel(dnsList,$('app-dns-cache'));
    function renderRecords(){
      $('app-dns-empty').hidden=dnsRecords.length>0;
      $('app-dns-records').replaceChildren(...dnsRecords.map((record,index)=>{
        const row=document.createElement('tr');
        const button=document.createElement('button');
        button.type='button';
        button.className='text-button';
        button.textContent=record.name;
        button.setAttribute('aria-pressed',String(selectedRecord===index));
        row.onclick=()=>{
          selectRecord(index);
          button.focus({preventScroll:true});
        };
        row.insertCell().append(button);
        row.insertCell().textContent=recordTypes[record.type]??record.type;
        row.insertCell().textContent=record.value;
        return row;
      }));
    }
    dnsForm.querySelector('fieldset').disabled=dnsReadOnly();
    dnsForm.onsubmit=event=>{
      event.preventDefault();
      if(dnsReadOnly())return;
      const index=editingRecord;
      const type=dnsFields.type.value;
      const name=normalizeName(dnsFields.namedItem('name').value);
      const value=type==='A'?dnsFields.value.value.trim():normalizeName(dnsFields.value.value);
      const conflict=dnsRecords.some((record,i)=>i!==index&&record.name===name&&
        (record.type==='CNAME'||type==='CNAME'||(record.type===type&&record.value===value)));
      const rootRecord=(dnsZone==='root'||(hierarchy&&dnsZone==='school'))&&type==='NS'&&name==='.';
      const error=!rootRecord&&!validName(name)?'Controlla il nome del record.'
        :(type==='A'?!validIp(value):!validName(value))?'Controlla il valore del record.'
          :type==='CNAME'&&name===value?'Scegli un nome di destinazione diverso dall’alias.'
            :conflict?'Esiste già un record uguale o incompatibile con questo nome.':'';
      if(error){$('app-dns-editor-result').textContent=error;return;}
      const updated=index<0?dnsRecords.length:index;
      dnsRecords[updated]={name,type,value};
      renderRecords();
      selectRecord(updated);
      changed({dns:true});
      showDnsPanel(dnsList,$('app-dns-records').rows[updated].querySelector('button'));
      dnsResult.textContent='Record salvato.';
    };
    $('app-dns-remove').onclick=()=>{
      if(dnsReadOnly()||selectedRecord<0)return;
      dnsRecords.splice(selectedRecord,1);
      renderRecords();
      selectRecord(-1);
      changed({dns:true});
      dnsNew.focus();
      dnsResult.textContent='Record rimosso.';
    };
    function renderCache(){
      const entries=$('app-dns-cache-entries');
      $('app-dns-clear').disabled=cache.size===0;
      entries.replaceChildren(...(cache.size?[...cache].map(([name,{address}])=>name+' → '+address):['Cache vuota. Dal PC, apri un sito per nome o usa nslookup.']).map(value=>{
        const item=document.createElement('li');
        item.textContent=value;
        return item;
      }));
    }
    $('app-dns-clear').onclick=()=>{
      cache.clear();
      $('app-dns-cache-title').focus();
      renderCache();
    };
    renderRecords();
    selectRecord(-1);
    renderCache();
    function showFiles(){
      htmlEditor.hidden=true;
      $('app-http-files').hidden=false;
      editingFile=null;
    }
    function editFile(name){
      editingFile=name;
      htmlEditor.reset();
      htmlEditor.elements.filename.value=name??'';
      htmlEditor.elements.filename.readOnly=webReadOnly;
      htmlEditor.elements.source.value=name===null?newHtmlPage:files[name];
      htmlEditor.elements.source.readOnly=webReadOnly;
      $('app-html-result').textContent='';
      $('app-http-files').hidden=true;
      htmlEditor.hidden=false;
      htmlEditor.elements[name===null?'filename':'source'].focus();
    }
    function renderFiles(){
      const rows=$('app-http-file-list');
      rows.replaceChildren(...Object.keys(files).sort().map(name=>{
        const row=document.createElement('tr');
        const isHtml=/\.html?$/i.test(name);
        row.insertCell().textContent=name;
        const edit=document.createElement('button');
        edit.type='button';
        edit.className='text-button';
        edit.textContent=webReadOnly?'Apri codice':'Modifica';
        edit.setAttribute('aria-label',edit.textContent+' '+name);
        edit.onclick=()=>editFile(name);
        edit.disabled=!isHtml;
        row.insertCell().append(edit);
        const remove=document.createElement('button');
        remove.type='button';
        remove.className='text-button';
        remove.textContent='Elimina';
        remove.setAttribute('aria-label','Elimina '+name);
        remove.disabled=webReadOnly;
        remove.onclick=()=>{
          delete files[name];
          renderFiles();
          changed();
          $('app-http-result').textContent=name+' eliminato.';
          $('app-new-file').focus();
        };
        row.insertCell().append(remove);
        return row;
      }));
    }
    const validFile=name=>/^[a-z0-9][a-z0-9_-]{0,63}\.html?$/i.test(name);
    $('app-new-file').disabled=webReadOnly;
    $('app-import-file').disabled=webReadOnly;
    $('app-html-save').disabled=webReadOnly;
    $('app-new-file').onclick=()=>editFile(null);
    $('app-html-back').onclick=()=>{
      showFiles();
      ($('app-http-file-list').querySelector('button:not(:disabled)')??$('app-new-file')).focus();
    };
    htmlEditor.onsubmit=event=>{
      event.preventDefault();
      if(webReadOnly)return;
      const name=htmlEditor.elements.filename.value.trim().toLowerCase();
      const renamed=name!==editingFile;
      const editResult=$('app-html-result');
      if(!validFile(name)||(renamed&&Object.hasOwn(files,name))){
        editResult.textContent='Inserisci un nome .html disponibile.';
        return;
      }
      files[name]=htmlEditor.elements.source.value;
      if(renamed&&editingFile!==null)delete files[editingFile];
      renderFiles();
      showFiles();
      changed();
      $('app-http-result').textContent=name+' salvato.';
      $('app-http-file-list').querySelector('button:not(:disabled)')?.focus();
    };
    $('app-import-file').onchange=async event=>{
      const input=event.currentTarget;
      const file=input.files[0];
      input.value='';
      if(webReadOnly||!file)return;
      const name=file.name.toLowerCase();
      const result=$('app-http-result');
      if(!validFile(name)||Object.hasOwn(files,name)||file.size>32000){
        result.textContent='Scegli un file HTML fino a 32 KB con un nome ancora disponibile.';
        return;
      }
      let source;
      try{source=await file.text();}
      catch(_){result.textContent='Impossibile leggere il file.';return;}
      if(!container.contains(input)||!input.isConnected||Object.hasOwn(files,name))return;
      files[name]=source;
      renderFiles();
      changed();
      result.textContent=name+' importato.';
    };
    renderFiles();
    const iframe=$('app-browser-page');
    const browserResult=$('app-browser-result');
    const address=$('app-address');
    address.value=prefillAddress?home:'';
    function showBrowserError(title,detail){
      iframe.hidden=true;
      browserResult.className='app-browser-error';
      browserResult.replaceChildren(
        Object.assign(document.createElement('h4'),{textContent:title}),
        Object.assign(document.createElement('p'),{textContent:detail})
      );
    }
    $('app-browser-form').onsubmit=event=>{
      event.preventDefault();
      lastRequest=address.value.trim();
      loadPage(lastRequest,true);
    };
    function loadPage(value,verifyVisit){
      browserNeedsReload=false;
      let url;
      try{
        url=new URL(/^[a-z]+:\/\//i.test(value)?value:'http://'+value);
      }catch(_){}
      if(!url||!['http:','https:'].includes(url.protocol)||url.username||url.password||url.port){
        showBrowserError('Invalid URL','Inserisci un indirizzo HTTP o HTTPS del laboratorio.');
        return;
      }
      const name=normalizeName(url.hostname);
      const {address:resolved,lines}=validIp(name)?{address:name}:lookup(name);
      if(!resolved){
        const reason=lines?.at(-1)??'La richiesta DNS per '+name+' non ha restituito un indirizzo.';
        showBrowserError('Host Name Unresolved',reason);
        return;
      }
      address.value=url.href;
      const site=webAddresses.includes(resolved)?{files,http:webServices.http,https:webServices.https}:hosts.get(resolved);
      if(!site||canLoadPage?.({address:resolved,host:name,protocol:url.protocol,verifyVisit})===false){
        showBrowserError('Request Timeout','Il server web all’indirizzo '+resolved+' non risponde.');
        return;
      }
      const https=url.protocol==='https:';
      if(!(https?site.https:site.http)){
        const protocol=url.protocol.slice(0,-1).toUpperCase();
        showBrowserError('Server Reset Connection','Il server è raggiungibile. Il servizio '+protocol+' è spento.');
        return;
      }
      const file=url.pathname==='/'?'index.html':url.pathname.slice(1);
      const webFiles=site.files;
      if(!Object.hasOwn(webFiles,file)){
        showBrowserError('404 File Not Found','Il server non trova il file '+file+'.');
        return;
      }
      iframe.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'">'+previewHtml(webFiles[file]);
      iframe.hidden=false;
      browserResult.className='visually-hidden';
      browserResult.textContent=name+' → '+resolved;
      if(verifyVisit&&!browserReadOnly){
        lab.visit={host:name,file,address:resolved,protocol:url.protocol};
        onVisit?.(lab.visit);
        save();
        refresh();
      }
    }
    return (device,command,endpoint)=>{
      const reply=cli(lab,device,command,lookup,network,hierarchy,endpoint,[...webAddresses,...hosts.keys()]);
      if(worldTrace&&reply.trace){
        const intro=reply.cached?'Risposta in cache. Percorso della ricerca iniziale:\n':'';
        worldTrace.querySelector('pre').textContent=intro+reply.trace.join('\n');
        worldTrace.hidden=false;
      }
      return reply;
    };
  }

  root.RZAppServices={ip,clientIp,domain,alias,nameserver,recordTypes,preconfiguredDhcp,lessons,hierarchyLesson,httpLesson,dnsNetwork,delegationTasks,restoreCourse,courseFiles,prepareLab,steps,mount,fieldMarket,fieldControl,sportsDns,controlFiles,createField,restoreField,fieldHierarchy,fieldSteps,resolveRecords,formatIpconfig,formatNslookup};
})(globalThis);
