'use strict';

(function(root){
  const title='Posta e trasferimento file';
  const ip='192.168.150.53';
  const domain='galilei.test';
  const mailDnsEndpoints={incoming:'pop3.'+domain,outgoing:'smtp.'+domain};
  const mailDnsRecords=[
    {name:domain,type:'A',value:ip},
    ...Object.values(mailDnsEndpoints).map(name=>({name,type:'CNAME',value:domain}))
  ];
  const mailEndpoints=index=>index===1?mailDnsEndpoints:{incoming:ip,outgoing:ip};
  const pcs=[
    {name:'PC Segreteria',user:'segreteria',ip:'192.168.150.21'},
    {name:'PC Laboratorio',user:'laboratorio',ip:'192.168.150.22'}
  ];
  const permissions={list:'Elenco',read:'Lettura',write:'Scrittura',rename:'Rinomina',delete:'Eliminazione'};
  const ftpPermissionSummary=account=>account.permissions.map(key=>permissions[key]).join(', ')||'Nessuno';
  const lessons=[
    {
      title:'Posta via indirizzo IP',
      tip:'La scheda tecnica riporta il dominio del Galilei e l’indirizzo del suo server di posta.',
      examples:[
        ['INVIO E RICEZIONE', 'POSTA DEL LABORATORIO', 'SMTP · TCP 25', 'Dal server al PC', 'POP3 · TCP 110', 'Dal PC al server'],
        ['CASELLE DI POSTA', 'officina.test', 'archivio', 'Indirizzo email', 'archivio@officina.test', 'Nome utente'],
        ['CONFIGURAZIONE DEL CLIENT', '192.0.2.25', '192.0.2.25', 'Server in uscita · SMTP', '192.0.2.25', 'Server in entrata · POP3']
      ],
      concepts:[
        ['SMTP e POP3',[
          ['SMTP','Il client usa SMTP per inviare un messaggio al server di posta. Nel laboratorio usa la porta TCP 25.'],
          ['POP3','Il client usa POP3 per scaricare i messaggi dalla propria casella. Nel laboratorio usa la porta TCP 110.']
        ]],
        ['Come creare un utente EMAIL',[
          ['Apri il pannello EMAIL','Seleziona Server Galilei e apri Servizi → EMAIL. Imposta il dominio di posta e usa il modulo Nuovo utente.'],
          ['Compila le credenziali','Inserisci il Nome utente e scegli una Password di prova. Entrambi i campi sono obbligatori.'],
          ['Aggiungi l’utente','Premi Aggiungi utente. Usa le stesse credenziali per configurare MAIL sul PC.']
        ],'Il nome utente e il dominio di posta formano l’indirizzo email.'],
        ['Collega i client','Nei due PC configura la casella, le credenziali e l’IPv4 del server per posta in entrata e in uscita. Scrivi dalla Segreteria al Laboratorio e usa Ricevi sul PC del Laboratorio.']
      ],
      tasks:[
        `Nel servizio EMAIL attiva SMTP e POP3 e imposta il dominio ${domain}.`,
        `Nel modulo Nuovo utente di EMAIL, inserisci il Nome utente e una Password di prova, poi premi Aggiungi utente. Fallo per ${pcs[0].user} e ${pcs[1].user}.`,
        `Apri Servizi → MAIL sui due PC. Usa ${ip} per il server in entrata e in uscita.`,
        `Dal PC Segreteria invia una mail a ${pcs[1].user}@${domain}, poi premi «Ricevi» sul PC Laboratorio.`
      ]
    },
    {
      title:'Posta via DNS',
      tip:'Usa nslookup su entrambi gli alias. Devono restituire lo stesso indirizzo IPv4.',
      examples:[
        ['NOMI DEI SERVER DI POSTA', 'OFFICINA', 'pop3.officina.test', 'Server di invio', 'smtp.officina.test', 'Server di ricezione'],
        ['RECORD DNS', 'officina.test', 'officina.test → 192.0.2.25', 'CNAME del server di invio', 'smtp.officina.test → officina.test', 'Record A'],
        ['VERIFICA DAL PC', 'C:\\>', 'nslookup pop3.officina.test', 'Verifica l’altro alias', 'nslookup smtp.officina.test', 'Verifica il primo alias']
      ],
      concepts:[
        ['Un dominio, due alias','L’indirizzo email resta nel dominio del Galilei. Per contattare il server, il client usa un nome per ricevere con POP3 e un nome per inviare con SMTP. Entrambi puntano allo stesso server.'],
        ['Configura il record A e i CNAME','Il record A associa il dominio al suo IPv4. Crea poi un CNAME per ciascun servizio. Nel campo di destinazione dei CNAME inserisci il nome del dominio.'],
        ['Ripeti il collaudo','Verifica entrambi gli alias con nslookup. Nei due PC usa l’alias POP3 per la posta in entrata e l’alias SMTP per la posta in uscita. Invia un nuovo messaggio e scaricalo sul secondo PC.']
      ],
      tasks:[
        `Attiva DNS. Crea il record A ${domain} → ${ip} e due CNAME da ${mailDnsEndpoints.incoming} e ${mailDnsEndpoints.outgoing} verso ${domain}.`,
        `In MAIL, imposta ${mailDnsEndpoints.incoming} in entrata e ${mailDnsEndpoints.outgoing} in uscita su entrambi i PC.`,
        `Invia una nuova mail a ${pcs[1].user}@${domain} dal PC Segreteria e ricevila sul PC Laboratorio.`
      ]
    },
    {
      title:'Configura il server FTP',
      tip:'Nel menu Servizi del server, apri FTP per attivarlo e assegnare i permessi ai singoli utenti.',
      examples:[
        ['PERMESSI FTP', 'ARCHIVIO FTP', 'Elenco e lettura', 'Operatore', 'Tutti i cinque permessi', 'Consultatore']
      ],
      concepts:[
        ['Servizio FTP','FTP permette di trasferire file tra un PC e un server. Il server decide quali operazioni può eseguire ciascun utente.'],
        ['Come creare un utente FTP',[
          ['Apri il pannello FTP','Seleziona Server Galilei e apri Servizi → FTP. Il modulo Nuovo utente è nella schermata principale.'],
          ['Compila le credenziali','Inserisci il Nome utente e scegli una Password di prova. Entrambi i campi sono obbligatori.'],
          ['Assegna i permessi e salva','Spunta i permessi da concedere e premi Aggiungi utente. Nella prossima prova userai le stesse credenziali nel Prompt dei comandi.']
        ]],
        ['I cinque permessi',[
          ['Elenco (dir)','Mostra i nomi dei file presenti sul server.'],
          ['Lettura (get)','Scarica un file dal server al PC.'],
          ['Scrittura (put)','Carica un file dal PC sul server.'],
          ['Rinomina (rename)','Cambia il nome di un file sul server.'],
          ['Eliminazione (delete)','Rimuove un file dal server.']
        ]]
      ],
      tasks:[
        'Su Server Galilei apri Servizi → FTP e attiva il servizio.',
        'In Nuovo utente, scrivi segreteria nel campo Nome utente, inserisci una Password di prova, spunta Elenco e Lettura e premi Aggiungi utente.',
        'Scrivi laboratorio nel campo Nome utente, inserisci una Password di prova, spunta tutti e cinque i permessi e premi Aggiungi utente.'
      ]
    },
    {
      title:'Trasferisci file con FTP',
      tip:'Seleziona un PC nello schema per usare il suo terminale. Nei Servizi trovi l’Editor di testo per creare i file da caricare con put.',
      examples:[
        ['CONNESSIONE FTP', 'TCP 21', 'ftp 192.0.2.25', 'Con un nome risolto dal DNS', 'ftp officina.test', 'Con un indirizzo IP'],
        ['ACCESSO FTP', '230 Accesso riuscito', 'archivio', 'Password', 'Quella impostata sul server', 'Nome utente'],
        ['TRASFERIMENTO', 'ftp>', 'get programma.txt', 'Carica un file', 'put verbale.txt', 'Scarica un file']
      ],
      concepts:[
        ['Apri e chiudi la connessione FTP',[
          ['ftp <IP o nome>',`Seleziona il PC nello schema e, nel terminale sotto lo schema, digita ftp ${ip}. Se il DNS risolve il nome del server, puoi usare ftp ${domain}.`],
          ['quit','Chiude la sessione FTP e torna al Prompt dei comandi del PC.']
        ],'FTP usa la porta TCP 21 per la connessione di controllo, su cui passano i comandi e le risposte. Per trasferire file ed elenchi apre una connessione dati separata.'],
        ['Accedi con nome utente e password',[
          ['Nome utente','Quando il server lo chiede, digita segreteria dal PC Segreteria oppure laboratorio dal PC Laboratorio e premi Invio.'],
          ['Password di prova','Digita la password impostata per quell’utente nella prova 3 e premi Invio. Quando compare ftp>, puoi usare i comandi consentiti dai suoi permessi.']
        ]],
        ['Esegui i comandi nel Prompt',[
          ['dir','Sul PC Segreteria, mostra l’elenco dei file presenti sul server.'],
          ['get avvisi.txt','Scarica avvisi.txt sul PC Segreteria.'],
          ['put consegna.txt','Sul PC Laboratorio, carica consegna.txt dopo averlo salvato con l’Editor di testo.'],
          ['rename consegna.txt consegna-finale.txt','Cambia il nome del file sul server.'],
          ['delete consegna-finale.txt','Elimina dal server il file che hai appena rinominato.']
        ]]
      ],
      tasks:[
        `Seleziona il PC Segreteria nello schema. Nel terminale esegui ftp ${ip} e accedi come segreteria. Usa dir e get avvisi.txt.`,
        'Sul PC Laboratorio apri l’Editor di testo, scrivi un messaggio e salvalo come consegna.txt.',
        `Seleziona il PC Laboratorio nello schema. Nel terminale esegui ftp ${ip} e accedi come laboratorio. Usa put consegna.txt.`,
        'Come laboratorio, esegui rename consegna.txt consegna-finale.txt.',
        'Come laboratorio, esegui delete consegna-finale.txt.'
      ]
    }
  ];
  const owns=(object,key)=>Object.hasOwn(object,key);
  const readFtpPermissions=['list','read'];
  const publishFtpPermissions=[...readFtpPermissions,'write','rename'];
  function ftpUserReady(service,name,expected){
    return owns(service.users,name)&&Boolean(service.users[name].password)&&
      service.users[name].permissions.length===expected.length&&expected.every(key=>service.users[name].permissions.includes(key));
  }
  const normalize=value=>value.trim().toLowerCase();
  const validUser=/^[a-z0-9][a-z0-9._-]{0,31}$/;
  const validHost=/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;
  const validFile=/^[a-z0-9][a-z0-9_-]*(?:\.[a-z0-9]+)+$/i;
  const mailAddress=(user,service)=>user+'@'+service.domain;

  function createMail(){
    return {smtp:false,pop3:false,domain:'',users:{},clients:[null,null],queue:[],inboxes:[[],[]],sent:{},sequence:0};
  }
  function nextMail(previous){
    return {...structuredClone(previous),queue:[],inboxes:[[],[]],sent:{},sequence:0};
  }
  function createCourse(){
    return {ftpLayout:2,passed:[],mail:[createMail(),null],dns:{dns:false,records:[]},ftp:{
      enabled:false,users:{},files:{'avvisi.txt':'Avvisi del laboratorio del Galilei.'},
      localFiles:[{},{}],verified:{}
    }};
  }
  function restoreCourse(saved){
    const base=createCourse();
    if(!saved||!Array.isArray(saved.passed)||!Array.isArray(saved.mail)||!saved.mail[0]||
      !Array.isArray(saved.dns?.records)||!saved.ftp?.users||!saved.ftp?.files||!Array.isArray(saved.ftp.localFiles))return base;
    const current=saved.ftpLayout===base.ftpLayout;
    const lessonCount=current?lessons.length:2;
    const passed=[...new Set(saved.passed.filter(i=>Number.isInteger(i)&&i>=0&&i<lessonCount))];
    const ftp={
      ...saved.ftp,
      localFiles:base.ftp.localFiles.map((files,i)=>saved.ftp.localFiles[i]??files),
      verified:current?saved.ftp.verified??{}:{}
    };
    if(!current)ftp.files={...base.ftp.files,...ftp.files};
    // Le prime versioni della prova fornivano questo file già pronto sul PC Laboratorio.
    const labFiles=ftp.localFiles[1];
    if(!passed.includes(3)&&!saved.ftp.verified?.written&&labFiles['consegna.txt']==='Consegna della prova FTP del Galilei.'){
      ftp.localFiles[1]={...labFiles};
      delete ftp.localFiles[1]['consegna.txt'];
    }
    return {...saved,ftpLayout:base.ftpLayout,passed,ftp};
  }

  const fieldMissions=[
    {
      site:'sports-centre',title:'L’avviso che non parte',
      story:'Il Centro sportivo deve avvisare il Municipio di un cambio di orario. La posta in entrata funziona, ma l’invio si blocca.',
      server:'Server di posta del Municipio',ip:'192.168.175.53',domain:'comune.vallenord.test',
      pcs:[
        {name:'PC Centro sportivo',ip:'192.168.175.21',user:'segreteria.sport'},
        {name:'PC Municipio',ip:'192.168.175.22',user:'ufficio'}
      ],
      notice:['L’avviso che non parte','Il Centro sportivo deve inviare al Municipio un avviso sugli orari. Controlla il DNS, crea la sua casella sul server comunale e fatti confermare la ricezione.','Giorno 07 · 14:00']
    },
    {
      site:'rescue',title:'Il piano aggiornato',
      story:'La Protezione civile deve distribuire il nuovo piano dei turni. La Segreteria consulta i file, mentre il responsabile pubblica gli aggiornamenti.',
      server:'Server FTP della Protezione civile',ip:'192.168.190.53',domain:'protezione.vallenord.test',
      pcs:[
        {name:'PC Segreteria',ip:'192.168.190.21',user:'segreteria'},
        {name:'PC Responsabile',ip:'192.168.190.22',user:'responsabile'}
      ],
      notice:['Il piano aggiornato','La Protezione civile ha bisogno del nuovo piano dei turni. Verifica che la Segreteria possa solo consultare i file e pubblica il piano con l’account del responsabile.','Giorno 07 · 15:30']
    }
  ];
  const fieldDoneMessage=['Interventi Posta e FTP completati','Il Municipio ha confermato l’avviso e la Segreteria della Protezione civile ha scaricato il nuovo piano dei turni. Hai concluso i due interventi.','Giorno 07 · 17:00'];
  const fieldMailEndpoints=index=>({incoming:'pop3.'+fieldMissions[index].domain,outgoing:'smtp.'+fieldMissions[index].domain});
  const fieldFtpFiles={initial:'turni.txt',draft:'turni-bozza.txt',published:'turni-aggiornati.txt'};
  const fieldFtpPassword='1234';
  const previousFieldPasswords=['lettura-turni','piano-turni'];
  function restoreFieldFtpPasswords(field){
    fieldMissions[1].pcs.forEach(({user},pc)=>{
      const account=field.ftp.users[user];
      if(account?.password===previousFieldPasswords[pc])account.password=fieldFtpPassword;
    });
    return field;
  }
  function createFieldMission(index){
    const mission=fieldMissions[index];
    const endpoints=fieldMailEndpoints(index);
    const mail={...createMail(),ip:mission.ip,domain:mission.domain,smtp:true,pop3:true};
    const ftp={
      ip:mission.ip,server:mission.server,enabled:true,verified:{},localFiles:[{},{}],
      files:index===0?{'orari.txt':'Consulta gli orari aggiornati sul portale del Centro sportivo.'}
        :{[fieldFtpFiles.initial]:'Turni attuali – squadra A al mattino, squadra B al pomeriggio.'},
      users:index===0?{archivio:{password:'archivio-sport',permissions:[...readFtpPermissions]}}:{
        segreteria:{password:fieldFtpPassword,permissions:[...readFtpPermissions]},
        responsabile:{password:fieldFtpPassword,permissions:[...publishFtpPermissions]}
      }
    };
    const records=[{type:'A',name:mission.domain,value:mission.ip}];
    mission.pcs.forEach(({name,user},pc)=>{
      if(index===0&&pc===0)return;
      const password=index===0?'ufficio-turni':previousFieldPasswords[pc];
      mail.users[user]=password;
      mail.clients[pc]={display:name,email:mailAddress(user,mail),...endpoints,user,password};
    });
    let smtpTarget=mission.domain;
    if(index===0){
      smtpTarget='archivio.'+mission.domain;
      records.push({type:'A',name:smtpTarget,value:'192.168.175.54'});
    }
    records.push(
      {type:'CNAME',name:endpoints.incoming,value:mission.domain},
      {type:'CNAME',name:endpoints.outgoing,value:smtpTarget}
    );
    return {verified:{},ftp,mail,dns:{dns:true,records}};
  }
  function fieldSteps(field,index,resolve){
    const mission=fieldMissions[index];
    const {verified}=field;
    if(index===1){
      const {initial,draft,published}=fieldFtpFiles;
      const officeReady=ftpUserReady(field.ftp,'segreteria',readFtpPermissions);
      const publisherReady=ftpUserReady(field.ftp,'responsabile',publishFtpPermissions);
      return [
        [officeReady&&(verified.officeConnected||verified.list||verified.initial),officeReady
          ?'Dal PC Segreteria, collegati al server FTP.'
          :'Sul server FTP, assegna a segreteria i permessi Elenco e Lettura.'],
        [verified.initial,`Scarica il piano attuale (${initial}) sul PC Segreteria.`],
        [verified.denied,`Dal PC Segreteria, prova a caricare ${initial} e verifica che il server lo rifiuti.`],
        [verified.draft,`Sul PC Responsabile apri Servizi → Editor di testo, scrivi i nuovi turni e salva il file come ${draft}.`],
        [publisherReady&&(verified.responsibleConnected||verified.upload),publisherReady
          ?'Dal PC Responsabile, collegati al server FTP.'
          :'Sul server FTP, assegna a responsabile Elenco, Lettura, Scrittura e Rinomina.'],
        [verified.upload,`Carica ${draft} sul server FTP dal terminale del PC Responsabile.`],
        [verified.published&&owns(field.ftp.files,published),`Dal terminale del PC Responsabile, rinomina la bozza sul server FTP in ${published}.`],
        [verified.download&&field.ftp.localFiles[0][published]===field.ftp.files[published],`Torna al PC Segreteria e scarica il piano aggiornato (${published}).`]
      ];
    }
    const {mail}=field;
    const endpoints=fieldMailEndpoints(index);
    return [
      [verified.incoming&&verified.outgoing,'Dal PC Centro sportivo, verifica i nomi POP3 e SMTP con nslookup.'],
      [Object.values(endpoints).every(name=>resolve(name)===mission.ip),'Correggi il record DNS di SMTP con il nome del server comunale.'],
      [mail.domain===mission.domain&&Boolean(mail.users[mission.pcs[0].user]),'Crea la casella '+mission.pcs[0].user+' sul server comunale.'],
      [!mailClientIssue(mail,0,endpoints,mission.pcs),'Configura MAIL sul PC Centro sportivo con la nuova casella.'],
      [verified.notices?.length,'Invia l’avviso al Municipio e ricevilo sul PC Municipio.'],
      [verified.reply,'Rispondi dal Municipio e ricevi la conferma sul PC Centro sportivo.']
    ];
  }
  function observeFieldMail(field,pc,delivered){
    const {verified,mail}=field;
    const endpoints=fieldMailEndpoints(0);
    const endpoint=fieldMissions[0].pcs[pc];
    const other=fieldMissions[0].pcs[1-pc];
    for(const message of delivered){
      if(message.to!==mailAddress(endpoint.user,mail)||message.from!==mailAddress(other.user,mail)||
        message.outgoing!==endpoints.outgoing||message.incoming!==endpoints.incoming)continue;
      if(pc===1)(verified.notices??=[]).push(message.id);
      else if(verified.notices?.includes(message.replyTo))verified.reply=true;
    }
  }
  function observeFieldFtp(field,pc,{user,verb,file,destination,allowed}){
    const {verified}=field;
    const {initial,draft,published}=fieldFtpFiles;
    if(pc===0&&user==='segreteria'){
      if(allowed&&verb==='login')verified.officeConnected=true;
      if(allowed&&verb==='get'&&file===initial)verified.initial=true;
      if(!allowed&&verb==='put'&&file===initial&&verified.initial)verified.denied=true;
      if(allowed&&verb==='get'&&file===published&&verified.published)verified.download=true;
    }
    if(pc===1&&user==='responsabile'&&allowed){
      if(verb==='login')verified.responsibleConnected=true;
      if(verb==='put'&&file===draft&&verified.draft)verified.upload=true;
      if(verb==='rename'&&file===draft&&destination===published&&verified.upload)verified.published=true;
    }
  }

  function mailConnection(service,pc,protocol,resolve){
    const client=service.clients[pc];
    if(!client)return {error:'Configura prima la casella su questo PC.'};
    const endpoint=client[protocol==='smtp'?'outgoing':'incoming'];
    const serverIp=service.ip??ip;
    const address=endpoint===serverIp?serverIp:resolve(endpoint);
    const trace=endpoint===serverIp?'':address?'DNS · '+endpoint+' → '+address+'\n':'';
    if(address!==serverIp)return {error:address?'Il server di posta non risponde all’IPv4 '+address+'.':'DNS · Impossibile risolvere '+endpoint+'.'};
    if(!service[protocol])return {error:trace+protocol.toUpperCase()+' · Servizio disattivato.'};
    if(!owns(service.users,client.user)||service.users[client.user]!==client.password||
      client.email!==mailAddress(client.user,service))return {error:trace+protocol.toUpperCase()+' · Credenziali o indirizzo email non validi.'};
    return {client,endpoint,trace};
  }
  function send(service,pc,draft,resolve){
    const session=mailConnection(service,pc,'smtp',resolve);
    if(session.error)return session.error;
    const [recipient,host]=draft.to.split('@');
    if(host!==service.domain||!owns(service.users,recipient))return 'SMTP · Casella destinataria inesistente.';
    const id=++service.sequence;
    const from=session.client.email;
    const message={...draft,id,from,fromPc:pc,outgoing:session.endpoint,sentAt:new Date().toISOString()};
    service.sent[id]=message;
    service.queue.push(message);
    return session.trace+'SMTP · Messaggio inviato a '+draft.to+'.';
  }
  function previousMessages(sent,message){
    const chain=[];
    let current=message;
    while(Number.isInteger(current.replyTo)&&current.replyTo<current.id){
      const parent=sent[current.replyTo];
      if(!parent||parent.id!==current.replyTo||parent.from!==current.to||parent.to!==current.from)break;
      chain.push(parent);
      current=parent;
    }
    return chain;
  }
  function receive(service,pc,resolve,onReceive){
    const session=mailConnection(service,pc,'pop3',resolve);
    if(session.error)return session.error;
    const delivered=service.queue.filter(message=>message.to===session.client.email);
    const receivedAt=new Date().toISOString();
    const received=delivered.map(message=>({...message,incoming:session.endpoint,receivedAt}));
    service.inboxes[pc].push(...received);
    onReceive?.(pc,received);
    service.queue=service.queue.filter(message=>message.to!==session.client.email);
    return session.trace+(delivered.length?'POP3 · Messaggi ricevuti: '+delivered.length+'.':'POP3 · Nessun nuovo messaggio.');
  }

  function ftpPrompt(session){
    return ({user:'Nome utente:',password:'Password:',connected:'ftp>'})[session.mode]??'C:\\>';
  }
  function resetFtpSession(session){
    session.mode='idle';
    session.user='';
  }
  function ftpCommand(service,session,pc,raw,resolve,observe){
    if(session.mode==='user'){
      session.user=normalize(raw);
      session.mode='password';
      return '';
    }
    if(session.mode==='password'){
      if(service.enabled&&owns(service.users,session.user)&&service.users[session.user].password===raw){
        session.mode='connected';
        observe?.({user:session.user,verb:'login',allowed:true});
        return '230 Accesso riuscito.';
      }
      resetFtpSession(session);
      return '530 Autenticazione non riuscita.';
    }
    const [command,...args]=raw.trim().split(/\s+/);
    const verb=command.toLowerCase();
    const local=service.localFiles[pc];
    if(session.mode==='idle'){
      if(verb==='dir'&&!args.length)return Object.keys(local).sort().join('\n')||'Nessun file locale.';
      if(verb==='type'&&args.length===1)return owns(local,args[0])?local[args[0]]:'File locale non trovato.';
      if(verb!=='ftp'||args.length!==1)return 'Comandi disponibili: ftp <nome-o-IP>, dir, type <file>.';
      const endpoint=normalize(args[0]);
      const serverIp=service.ip??ip;
      const target=endpoint===serverIp?serverIp:resolve(endpoint);
      if(!target)return 'Nome del server non risolto.';
      if(target!==serverIp||!service.enabled)return 'Impossibile connettersi al server FTP.';
      session.mode='user';
      return 'Connesso a '+target+'.\n220 '+(service.server??'Servizio FTP del Galilei')+'.';
    }
    if(['quit','bye','exit'].includes(verb)&&!args.length){
      resetFtpSession(session);
      return '221 Connessione chiusa.';
    }
    if(!service.enabled||!owns(service.users,session.user)){
      resetFtpSession(session);
      return '421 Sessione FTP chiusa.';
    }
    const actions={
      dir:['list',0],ls:['list',0],get:['read',1],put:['write',1],
      rename:['rename',2],delete:['delete',1]
    };
    if(!owns(actions,verb))return 'Comandi FTP: dir, get <file>, put <file>, rename <file> <nuovo-nome>, delete <file>, quit.';
    const [permission,count]=actions[verb];
    if(session.readonly&&permission!=='list')return '550 Prova già superata. Puoi consultare l’elenco dei file.';
    if(args.length!==count||args.some(file=>!validFile.test(file)))return '501 Controlla gli argomenti del comando.';
    const [file,destination]=args;
    const user=service.users[session.user];
    const office=pc===0&&session.user===pcs[0].user;
    const lab=pc===1&&session.user===pcs[1].user;
    const report=allowed=>observe?.({user:session.user,verb,file,destination,allowed});
    if(!user.permissions.includes(permission)){
      report(false);
      return '550 Permesso negato.';
    }
    if(permission==='list'){
      if(office&&!session.readonly)service.verified.list=true;
      report(true);
      return '150 Elenco dei file.\n'+(Object.keys(service.files).sort().join('\n')||'Nessun file remoto.')+'\n226 Elenco completato.';
    }
    if(permission==='write'){
      if(!owns(local,file))return '550 File locale non trovato.';
      service.files[file]=local[file];
      if(lab&&service.verified.written&&file==='consegna.txt')service.verified.upload=true;
      report(true);
      return '226 File caricato: '+file+'.';
    }
    if(!owns(service.files,file))return '550 File remoto non trovato.';
    if(permission==='read'){
      local[file]=service.files[file];
      if(office&&file==='avvisi.txt')service.verified.download=true;
      report(true);
      return '226 File scaricato: '+file+'.';
    }
    if(permission==='rename'){
      if(owns(service.files,destination))return '550 Esiste già un file con quel nome.';
      service.files[destination]=service.files[file];
      if(lab&&service.verified.upload&&file==='consegna.txt'&&destination==='consegna-finale.txt')service.verified.rename=true;
    }else if(lab&&service.verified.rename&&file==='consegna-finale.txt'){
      service.verified.delete=true;
    }
    delete service.files[file];
    report(true);
    return permission==='rename'?'250 File rinominato.':'250 File eliminato.';
  }

  function mailClientIssue(service,pc,{incoming,outgoing},devices=pcs){
    const {name,user}=devices[pc];
    const client=service.clients[pc];
    if(!client)return name+' · Apri MAIL e salva la configurazione.';
    if(!owns(service.users,user))return name+' · Crea prima la casella '+user+' sul server EMAIL.';
    if(client.user!==user)return name+' · Nel campo Nome utente scrivi '+user+'.';
    const address=mailAddress(user,service);
    if(client.email!==address)return name+' · Nel campo Indirizzo email scrivi '+address+'.';
    if(client.incoming!==incoming)return name+' · Nel campo Server in entrata (POP3) scrivi '+incoming+'.';
    if(client.outgoing!==outgoing)return name+' · Nel campo Server in uscita (SMTP) scrivi '+outgoing+'.';
    if(client.password!==service.users[user])return name+' · La password deve coincidere con quella della casella sul server EMAIL.';
    return null;
  }

  function stepIssues(course,index,resolve){
    const {ftp}=course;
    if(index===2){
      return [
        ftp.enabled?null:'FTP è su OFF.',
        ftpUserReady(ftp,pcs[0].user,readFtpPermissions)?null:'Controlla i due permessi di segreteria.',
        ftpUserReady(ftp,pcs[1].user,Object.keys(permissions))?null:'Controlla i cinque permessi di laboratorio.'
      ];
    }
    if(index===3){
      const {verified}=ftp;
      const officeReady=ftpUserReady(ftp,pcs[0].user,readFtpPermissions);
      const labReady=ftpUserReady(ftp,pcs[1].user,Object.keys(permissions));
      return [
        !officeReady?'Controlla i due permessi di segreteria sul server FTP.'
          :verified.list&&verified.download?null:'Elenca i file e scarica avvisi.txt dal PC Segreteria.',
        verified.written?null:'Salva consegna.txt con l’Editor di testo del PC Laboratorio.',
        !labReady?'Controlla i cinque permessi di laboratorio sul server FTP.'
          :verified.upload?null:'Carica consegna.txt dal PC Laboratorio.',
        verified.rename?null:'Rinomina il file caricato sul server.',
        verified.delete?null:'Elimina consegna-finale.txt dal server.'
      ];
    }
    const service=course.mail[index];
    const endpoints=mailEndpoints(index);
    const inactive=['smtp','pop3'].filter(protocol=>!service[protocol]);
    const serverIssue=inactive.length?`Da attivare: ${inactive.map(protocol=>protocol.toUpperCase()).join(' e ')}.`
      :service.domain!==domain?`Dominio richiesto: ${domain}.`:null;
    const missing=pcs.filter(({user})=>!owns(service.users,user));
    const usersIssue=missing.length?`Caselle da creare: ${missing.map(({user})=>user).join(', ')}.`:null;
    const clientIssue=pcs.map((_,pc)=>mailClientIssue(service,pc,endpoints)).find(Boolean)??null;
    const delivered=service.inboxes[1].some(message=>message.fromPc===0&&message.from===mailAddress(pcs[0].user,service)&&
      message.to===mailAddress(pcs[1].user,service)&&message.outgoing===endpoints.outgoing&&message.incoming===endpoints.incoming);
    const deliveryIssue=delivered?null:'Il PC Laboratorio deve ricevere il messaggio inviato dalla Segreteria.';
    if(index===0)return [serverIssue,usersIssue,clientIssue,deliveryIssue];
    const required=mailDnsRecords.find(({name,type,value})=>
      !course.dns.records.some(record=>record.name===name&&record.type===type&&record.value===value)
    );
    const unresolved=mailDnsRecords.find(({name})=>resolve(name)!==ip);
    const dnsIssue=!course.dns.dns?'Attiva il servizio DNS.'
      :required?`Crea o correggi il record ${required.type} ${required.name} → ${required.value}.`
      :unresolved?`Verifica che ${unresolved.name} risolva in ${ip}.`:null;
    return [dnsIssue,serverIssue??usersIssue??clientIssue,deliveryIssue];
  }

  function dialog(id,body){
    return `<dialog id="${id}" class="server-service-dialog transfer-dialog" aria-labelledby="${id}-title">
      <header class="server-dhcp-heading"><h3 id="${id}-title" tabindex="-1"></h3><button class="icon-button" type="button" aria-label="Chiudi finestra" data-transfer-close>×</button></header>
      ${body}
    </dialog>`;
  }
  function toggle(name,label){
    return `<fieldset class="server-dhcp-toggle app-service-toggle"><legend>${label}</legend>
      <label><input name="${name}" type="radio" value="on"> ON</label>
      <label><input name="${name}" type="radio" value="off"> OFF</label>
    </fieldset>`;
  }
  function serverDialog(ftp){
    const userForm=`<form id="transfer-user-form"${ftp?' novalidate':''}>
          <div class="transfer-grid">
            <label>Nome utente<input name="username" maxlength="32" autocomplete="off" required></label>
            <label>Password di prova<input name="password" maxlength="64" type="password" autocomplete="new-password"></label>
          </div>
          ${ftp?`<fieldset class="transfer-permissions"><legend>Permessi</legend>
            ${Object.entries(permissions).map(([key,label])=>`<label><input name="permission" type="checkbox" value="${key}"> ${label}</label>`).join('')}
          </fieldset>`:''}
        </form>`;
    return dialog('transfer-server',`<div class="server-dhcp-body transfer-body transfer-server-body${ftp?' transfer-ftp-body':''}">
      <section id="transfer-config" aria-label="Configurazione ${ftp?'FTP':'EMAIL'}">
        <div class="server-dhcp-settings" id="transfer-toggles">${ftp?toggle('ftp','Servizio FTP'):toggle('smtp','SMTP')+toggle('pop3','POP3')}</div>
        ${ftp?'':`<form id="transfer-domain" class="transfer-inline">
          <label>Dominio di posta<input name="domain" maxlength="253" required></label>
          <button class="secondary" type="submit">Imposta dominio</button>
        </form>`}
        <div id="transfer-create">
          <h4 class="server-dhcp-section-title">Nuovo utente</h4>
          ${userForm}
        </div>
      </section>
      <section id="transfer-users" aria-labelledby="transfer-users-title" hidden>
        <h4 class="server-dhcp-section-title" id="transfer-users-title">${ftp?'Utenti e permessi':'Utenti e caselle'}</h4>
        <div class="transfer-table-scroll" tabindex="0" role="region" aria-label="Elenco utenti">
          <table class="app-service-table"><thead><tr><th scope="col">Utente</th><th scope="col">${ftp?'Permessi':'Casella'}</th></tr></thead><tbody id="transfer-user-list"></tbody></table>
        </div>
        <div id="transfer-edit" hidden><h4 class="server-dhcp-section-title">Modifica utente</h4></div>
      </section>
      ${ftp?`<section id="transfer-files" aria-labelledby="transfer-files-title" hidden>
        <h4 class="server-dhcp-section-title" id="transfer-files-title">File del server</h4>
        <div class="transfer-table-scroll" tabindex="0" role="region" aria-labelledby="transfer-files-title">
          <table class="app-service-table"><thead><tr><th scope="col">Nome file</th></tr></thead><tbody id="transfer-file-list"></tbody></table>
        </div>
      </section>`:''}
      <p class="app-service-status" id="transfer-server-status" role="status"></p>
      <div id="transfer-actions" class="server-dhcp-actions">
        <button id="transfer-show-users" class="secondary" type="button" aria-controls="transfer-users">Visualizza utenti</button>
        ${ftp?'<button id="ftp-files-tab" class="secondary" type="button" aria-controls="transfer-files">File del server</button>':''}
        <button id="transfer-back-config" class="secondary" type="button" hidden>Torna alla configurazione</button>
        <button id="transfer-user-remove" class="secondary" type="button" hidden>Rimuovi utente</button>
        <button id="transfer-edit-selected-user" class="primary" type="button" aria-controls="transfer-edit" hidden>Modifica utente</button>
        <button id="transfer-user-save" class="primary" type="submit" form="transfer-user-form">Aggiungi utente</button>
      </div>
    </div>`);
  }

  function mailDialog(){
    return dialog('transfer-mail',`<div class="server-dhcp-body transfer-body">
      <nav id="mail-toolbar" aria-label="Comandi della posta">
        <button id="mail-inbox-tab" class="secondary" type="button" aria-controls="mail-inbox" hidden>Posta in arrivo</button>
        <div id="mail-inbox-actions" role="group" aria-label="Azioni sui messaggi">
          <button type="button" class="primary" id="mail-compose">Scrivi</button>
          <button type="button" class="secondary" id="mail-receive">Ricevi</button>
          <button type="button" class="secondary" id="mail-reply" disabled>Rispondi</button>
          <button type="button" class="secondary" id="mail-delete" disabled>Elimina</button>
        </div>
        <button id="mail-settings-tab" class="primary" type="button" aria-label="Configura posta" aria-controls="mail-settings" aria-pressed="false">Configura</button>
      </nav>
      <section id="mail-inbox" aria-label="Posta in arrivo">
        <div class="transfer-table-scroll" tabindex="0" role="region" aria-label="Messaggi ricevuti">
          <table class="app-service-table"><thead><tr><th scope="col">Da</th><th scope="col">Oggetto</th><th scope="col">Ricevuto</th></tr></thead><tbody id="mail-list"></tbody></table>
        </div>
        <article id="mail-reading" aria-labelledby="mail-reading-subject" hidden>
          <header>
            <h4 id="mail-reading-subject"></h4>
            <div class="mail-reading-details">
              <span id="mail-reading-sender"></span>
              <time id="mail-reading-time"></time>
            </div>
          </header>
          <div id="mail-reading-body" tabindex="0">
            <p id="mail-message-text"></p>
            <section id="mail-thread" aria-label="Messaggi precedenti" hidden></section>
          </div>
        </article>
      </section>
      <form id="mail-settings" hidden>
        <fieldset><legend>Utente</legend><div class="transfer-grid">
          <label>Nome visualizzato<input name="display" maxlength="64" required></label>
          <label>Indirizzo email<input name="email" type="email" maxlength="254" required></label>
        </div></fieldset>
        <fieldset><legend>Server</legend><div class="transfer-grid">
          <label>Server in entrata (POP3)<input name="incoming" maxlength="253" required></label>
          <label>Server in uscita (SMTP)<input name="outgoing" maxlength="253" required></label>
        </div></fieldset>
        <fieldset><legend>Accesso</legend><div class="transfer-grid">
          <label>Nome utente<input name="user" maxlength="32" autocomplete="off" required></label>
          <label>Password di prova<input name="password" maxlength="64" type="password" autocomplete="new-password" required></label>
        </div></fieldset>
        <div class="app-service-actions"><button class="primary" type="submit">Salva configurazione</button></div>
      </form>
      <form id="mail-draft" hidden>
        <label>Destinatario<input name="to" type="email" maxlength="254" required></label>
        <label>Oggetto<input name="subject" maxlength="120" required></label>
        <label>Messaggio<textarea name="body" maxlength="4000" required></textarea></label>
        <div class="app-service-actions">
          <button class="secondary" type="button" id="mail-cancel">Annulla</button>
          <button class="primary" type="submit">Invia</button>
        </div>
      </form>
      <p class="app-service-status" id="transfer-mail-status" role="status"></p>
    </div>`);
  }

  function textDialog(){
    return dialog('transfer-text',`<div class="server-dhcp-body transfer-body">
      <form id="transfer-text-form">
        <div class="transfer-grid">
          <div class="transfer-file-picker">
            <span id="transfer-file-label">File sul PC</span>
            <details>
              <summary aria-labelledby="transfer-file-label transfer-file-current"><span id="transfer-file-current">Nuovo file</span></summary>
              <ul aria-labelledby="transfer-file-label"></ul>
            </details>
          </div>
          <label>Nome del file<input name="filename" placeholder="esempio.txt" maxlength="64" required></label>
        </div>
        <label class="transfer-text-body">Testo<textarea name="body" rows="5" maxlength="4000" required></textarea></label>
        <div class="transfer-text-actions">
          <p class="app-service-status" role="status"></p>
          <button class="primary" type="submit">Salva file</button>
        </div>
      </form>
    </div>`);
  }

  function mountTextEditor(container,service,{changed,trigger,devices=pcs,readonly=false}){
    const dialog=container.querySelector('#transfer-text');
    const form=dialog.querySelector('form');
    const {filename,body}=form.elements;
    const picker=form.querySelector('details');
    const summary=picker.querySelector('summary');
    const current=summary.querySelector('span');
    const options=picker.querySelector('ul');
    const status=form.querySelector('[role="status"]');
    let pc=0,selected='';
    filename.readOnly=body.readOnly=readonly;
    form.querySelector('[type="submit"]').disabled=readonly;
    const fileNames=()=>Object.keys(service.localFiles[pc]).filter(name=>name.toLowerCase().endsWith('.txt')).sort();
    function renderOptions(){
      const files=fileNames();
      current.textContent=selected||(readonly?'Nessun file':'Nuovo file');
      options.replaceChildren(...(readonly?files:['',...files]).map(name=>{
        const item=document.createElement('li');
        const button=Object.assign(document.createElement('button'),{type:'button',textContent:name||'Nuovo file'});
        if(name===selected)button.setAttribute('aria-current','true');
        button.onclick=()=>{
          selectFile(name);
          summary.focus();
        };
        item.append(button);
        return item;
      }));
    }
    function selectFile(name){
      selected=name;
      filename.value=name;
      body.value=service.localFiles[pc][name]??'';
      status.textContent='';
      picker.open=false;
      renderOptions();
    }
    dialog.addEventListener('click',event=>{
      if(!picker.contains(event.target))picker.open=false;
    });
    picker.addEventListener('focusout',event=>{
      if(!picker.contains(event.relatedTarget))picker.open=false;
    });
    picker.addEventListener('keydown',event=>{
      if(event.key!=='Escape'||!picker.open)return;
      event.preventDefault();
      picker.open=false;
      summary.focus();
    });
    form.onsubmit=event=>{
      event.preventDefault();
      if(readonly)return;
      const name=filename.value.trim();
      const files=service.localFiles[pc];
      if(!/^[a-z0-9][a-z0-9_-]*\.txt$/i.test(name)){
        status.textContent='Usa un nome senza spazi con estensione .txt.';
        return;
      }
      if(!body.value.trim()){
        status.textContent='Scrivi del testo prima di salvare.';
        return;
      }
      if(owns(files,name)&&selected!==name){
        status.textContent='Il file esiste già. Selezionalo dall’elenco per modificarlo.';
        return;
      }
      files[name]=body.value;
      if(pc===1&&name==='consegna.txt')service.verified.written=true;
      selectFile(name);
      status.textContent='File salvato sul PC.';
      changed(pc,name);
    };
    return index=>{
      pc=index;
      selectFile(readonly?(fileNames()[0]??''):'');
      openDialog(dialog,devices[pc].name+' · Editor di testo',trigger);
    };
  }

  function openDialog(dialog,title,trigger){
    const heading=dialog.querySelector('h3');
    heading.textContent=title;
    dialog.querySelector('[data-transfer-close]').onclick=()=>dialog.close();
    dialog.onclose=()=>trigger.focus({preventScroll:true});
    dialog.showModal();
    heading.focus({preventScroll:true});
  }
  function appendRows(body,rows,empty,colspan){
    body.replaceChildren(...rows);
    if(!rows.length){
      const cell=body.insertRow().insertCell();
      cell.colSpan=colspan;
      cell.textContent=empty;
    }
  }
  function tableButton(cell,label,callback){
    const button=Object.assign(document.createElement('button'),{type:'button',className:'text-button',textContent:label});
    button.onclick=callback;
    cell.append(button);
    return button;
  }
  function mountServer(container,service,{ftp,readonly,serviceReadOnly=readonly,changed,trigger,server='Server Galilei'}){
    const $=id=>container.querySelector('#'+id);
    const dialog=$('transfer-server');
    const status=$('transfer-server-status');
    const form=$('transfer-user-form');
    const domainForm=$('transfer-domain');
    const configView=$('transfer-config'),usersView=$('transfer-users');
    const createView=$('transfer-create'),editView=$('transfer-edit');
    const editUser=$('transfer-edit-selected-user');
    const saveUser=$('transfer-user-save'),removeUser=$('transfer-user-remove');
    const showUsers=$('transfer-show-users'),showFiles=$('ftp-files-tab'),back=$('transfer-back-config');
    const filesView=$('transfer-files');
    const users=$('transfer-user-list');
    const flags=[...form.querySelectorAll('[name="permission"]')];
    let selectedUser=null,editing=null;
    const say=message=>{status.textContent=message;};
    function select(name,edit=false){
      selectedUser=name;
      editing=edit?name:null;
      form.reset();
      form.elements.username.value=editing??'';
      form.elements.username.readOnly=readonly||editing!==null;
      form.elements.password.placeholder=ftp&&editing?'Lascia vuoto per mantenerla':'';
      for(const field of flags)field.checked=Boolean(name&&service.users[name].permissions.includes(field.value));
      saveUser.textContent=editing?(ftp?'Salva modifiche':'Salva password'):'Aggiungi utente';
      removeUser.hidden=readonly||!name;
      editView.hidden=!editing;
      editUser.hidden=readonly||!name||Boolean(editing);
      saveUser.hidden=configView.hidden&&!editing;
      for(const button of users.querySelectorAll('button')){
        button.setAttribute('aria-pressed',String(button.textContent===name));
      }
    }
    function render(){
      appendRows(users,Object.keys(service.users).sort().map(name=>{
        const row=document.createElement('tr');
        const cell=row.insertCell();
        if(readonly)cell.textContent=name;
        else{
          const button=tableButton(cell,name,()=>{
            select(selectedUser===name?null:name);
            say('');
          });
          button.setAttribute('aria-pressed',String(selectedUser===name));
          row.onclick=event=>{
            if(!button.contains(event.target))button.click();
          };
        }
        const values=ftp?ftpPermissionSummary(service.users[name])
          :service.domain?mailAddress(name,service):'Dominio da impostare';
        row.insertCell().textContent=values;
        return row;
      }),'Nessun utente configurato.',2);
      if(ftp)appendRows($('transfer-file-list'),Object.keys(service.files).sort().map(name=>{
        const row=document.createElement('tr');
        row.insertCell().textContent=name;
        return row;
      }),'Nessun file sul server.',1);
    }
    function showView(view){
      const configuring=view===configView;
      configView.hidden=!configuring;
      usersView.hidden=view!==usersView;
      showUsers.hidden=!configuring;
      back.hidden=configuring;
      if(filesView){
        filesView.hidden=view!==filesView;
        showFiles.hidden=!configuring;
      }
      (configuring?createView:editView).append(form);
      select(null);
      say('');
      (configuring?showUsers:back).focus({preventScroll:true});
    }
    showUsers.onclick=()=>showView(usersView);
    if(showFiles)showFiles.onclick=()=>showView(filesView);
    back.onclick=()=>showView(configView);
    editUser.onclick=()=>{
      if(readonly||!selectedUser)return;
      select(selectedUser,true);
      form.elements.password.focus();
    };
    for(const input of $('transfer-toggles').querySelectorAll('input')){
      const key=ftp?'enabled':input.name;
      input.checked=(input.value==='on')===Boolean(service[key]);
      input.disabled=serviceReadOnly;
      input.onchange=()=>{
        if(serviceReadOnly)return;
        service[key]=input.value==='on';
        changed();
      };
    }
    if(domainForm){
      domainForm.elements.domain.value=service.domain;
      for(const item of domainForm.elements)item.disabled=readonly;
      domainForm.onsubmit=event=>{
        event.preventDefault();
        if(readonly)return;
        const name=normalize(domainForm.elements.domain.value);
        if(!validHost.test(name)){say('Inserisci un nome di dominio valido.');return;}
        service.domain=name;
        domainForm.elements.domain.value=name;
        render();
        changed();
        say(name===domain?'Dominio salvato.':`Dominio salvato. Per la prova usa ${domain}.`);
      };
    }
    form.elements.password.disabled=readonly;
    saveUser.disabled=readonly;
    for(const field of flags)field.disabled=readonly;
    form.onsubmit=event=>{
      event.preventDefault();
      if(readonly||(configView.hidden&&!editing))return;
      const name=normalize(form.elements.username.value);
      const savingEdit=Boolean(editing);
      const password=form.elements.password.value||(ftp&&editing?service.users[editing].password:'');
      if(!validUser.test(name)||!password.trim()){say('Inserisci un nome utente valido e una password di prova.');return;}
      if(!editing&&owns(service.users,name)){say('Il nome utente esiste già.');return;}
      service.users[name]=ftp?{password,permissions:flags.filter(field=>field.checked).map(field=>field.value)}:password;
      select(savingEdit?name:null);
      render();
      changed();
      say('Utente salvato.');
      if(savingEdit)[...users.querySelectorAll('button')].find(button=>button.textContent===name)?.focus({preventScroll:true});
    };
    removeUser.onclick=()=>{
      if(readonly||selectedUser===null)return;
      delete service.users[selectedUser];
      select(null);
      render();
      changed();
      say('Utente rimosso.');
      back.focus({preventScroll:true});
    };
    select(null);
    return ()=>{
      render();
      say('');
      openDialog(dialog,server+(ftp?' · FTP':' · EMAIL'),trigger);
    };
  }

  function mountMail(container,service,{endpoints,readonly,resolve,changed,trigger,devices=pcs,onReceive}){
    const $=id=>container.querySelector('#'+id);
    const dialog=$('transfer-mail');
    const inbox=$('mail-inbox'),settings=$('mail-settings'),draft=$('mail-draft');
    const status=$('transfer-mail-status');
    const reading=$('mail-reading'),readingBody=$('mail-reading-body'),thread=$('mail-thread');
    service.sent??=Object.fromEntries([...service.inboxes.flat(),...service.queue].map(message=>[message.id,message]));
    const actions=$('mail-inbox-actions');
    const composeButton=$('mail-compose'),receiveButton=$('mail-receive');
    const replyButton=$('mail-reply'),deleteButton=$('mail-delete');
    const receivedTime=message=>new Date(message.receivedAt??message.sentAt);
    let pc=0,selected=null,replyTo;
    const say=message=>{status.textContent=message;};
    function setView(view){
      for(const section of [inbox,settings,draft])section.hidden=section!==view;
      $('mail-inbox-tab').hidden=view===inbox;
      actions.hidden=view!==inbox;
      $('mail-settings-tab').setAttribute('aria-pressed',String(view===settings));
      say('');
    }
    function select(message){
      selected=message;
      reading.hidden=!message;
      if(message){
        const date=receivedTime(message);
        $('mail-reading-subject').textContent=message.subject;
        $('mail-reading-sender').textContent='Da '+message.from;
        $('mail-reading-time').textContent=date.toLocaleTimeString('it-IT');
        $('mail-message-text').textContent=message.body;
        const previous=previousMessages(service.sent,message);
        thread.hidden=!previous.length;
        thread.replaceChildren(...previous.map(entry=>{
          const quote=document.createElement('blockquote');
          const header=document.createElement('header');
          const subject=Object.assign(document.createElement('strong'),{textContent:entry.subject});
          const details=Object.assign(document.createElement('div'),{className:'mail-reading-details'});
          const sender=Object.assign(document.createElement('span'),{textContent:'Da '+entry.from});
          const time=Object.assign(document.createElement('time'),{
            dateTime:entry.sentAt,textContent:new Date(entry.sentAt).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'})
          });
          details.append(sender,time);
          header.append(subject,details);
          quote.append(header,Object.assign(document.createElement('p'),{textContent:entry.body}));
          return quote;
        }));
        readingBody.scrollTop=0;
      }
      for(const button of $('mail-list').querySelectorAll('button')){
        button.setAttribute('aria-pressed',String(Number(button.value)===message?.id));
      }
    }
    function renderInbox(){
      const address=service.clients[pc]?.email;
      const messages=service.inboxes[pc].filter(message=>message.to===address);
      appendRows($('mail-list'),messages.map(message=>{
        const row=document.createElement('tr');
        row.insertCell().textContent=message.from;
        const button=tableButton(row.insertCell(),message.subject,()=>{
          select(message);
          say('');
        });
        button.value=message.id;
        row.insertCell().textContent=receivedTime(message).toLocaleTimeString('it-IT');
        row.onclick=event=>{
          if(!button.contains(event.target))button.click();
        };
        return row;
      }),'Nessun messaggio ricevuto.',3);
      select(messages.includes(selected)?selected:null);
      composeButton.disabled=receiveButton.disabled=replyButton.disabled=deleteButton.disabled=readonly||!service.clients[pc];
    }
    function showSettings(){
      for(const item of settings.elements){
        if(item instanceof HTMLInputElement)item.value=service.clients[pc]?.[item.name]??'';
        item.disabled=readonly;
      }
      setView(settings);
    }
    function compose(message){
      draft.reset();
      replyTo=message?.id;
      if(message){
        draft.elements.to.value=message.from;
        draft.elements.subject.value=/^re:/i.test(message.subject)?message.subject:'Re: '+message.subject;
      }
      setView(draft);
      draft.elements[message?'body':'to'].focus();
    }
    $('mail-inbox-tab').onclick=()=>{renderInbox();setView(inbox);};
    $('mail-settings-tab').onclick=showSettings;
    composeButton.onclick=()=>compose();
    replyButton.onclick=()=>{
      if(readonly)return;
      if(!selected){say('Seleziona un messaggio a cui rispondere.');return;}
      compose(selected);
    };
    $('mail-cancel').onclick=()=>setView(inbox);
    deleteButton.onclick=()=>{
      if(readonly)return;
      if(!selected){say('Seleziona il messaggio da eliminare.');return;}
      service.inboxes[pc]=service.inboxes[pc].filter(message=>message!==selected);
      select(null);
      renderInbox();
      changed();
    };
    receiveButton.onclick=()=>{
      if(readonly)return;
      const result=receive(service,pc,resolve,onReceive);
      renderInbox();
      changed();
      say(result);
    };
    settings.onsubmit=event=>{
      event.preventDefault();
      if(readonly)return;
      const fields=Object.fromEntries(new FormData(settings));
      for(const key of ['email','incoming','outgoing','user'])fields[key]=normalize(fields[key]);
      service.clients[pc]=fields;
      renderInbox();
      setView(inbox);
      changed();
      say(mailClientIssue(service,pc,endpoints,devices)??'Configurazione salvata.');
    };
    draft.onsubmit=event=>{
      event.preventDefault();
      if(readonly)return;
      const fields=Object.fromEntries(new FormData(draft));
      fields.to=normalize(fields.to);
      fields.subject=fields.subject.trim();
      if(!fields.subject||!fields.body.trim()){say('Inserisci oggetto e messaggio.');return;}
      const before=service.sequence;
      if(replyTo!==undefined)fields.replyTo=replyTo;
      const result=send(service,pc,fields,resolve);
      if(service.sequence!==before)setView(inbox);
      changed();
      say(result);
    };
    return index=>{
      pc=index;
      selected=null;
      if(service.clients[pc]){
        renderInbox();
        setView(inbox);
        if(!readonly)say(mailClientIssue(service,pc,endpoints,devices)??'');
      }else showSettings();
      openDialog(dialog,devices[pc].name+' · MAIL',trigger);
    };
  }

  root.RZTransferServices={
    title,ip,domain,mailEndpoints,mailDnsRecords,pcs,lessons,createCourse,restoreCourse,nextMail,stepIssues,
    fieldMissions,fieldDoneMessage,fieldMailEndpoints,fieldFtpFiles,restoreFieldFtpPasswords,createFieldMission,fieldSteps,observeFieldMail,observeFieldFtp,
    ftpPermissionSummary,serverDialog,mailDialog,textDialog,mountServer,mountMail,mountTextEditor,ftpCommand,ftpPrompt,resetFtpSession
  };
})(globalThis);
