const assert=require('node:assert/strict');
const path=require('node:path');
global.ReteZero=require('../network.js');
global.ReteZeroCli=require('../cli.js');
global.RZAppServices={formatIpconfig:(...values)=>values.join(' '),formatNslookup:(name,answer)=>name+' '+answer.address};
for(const file of ['acl.js','nat.js'])require(path.join('..',file));
const {lessons,missions,createLab,results,runRouter,runPc}=RZNat;
function open(scenario){
  const lab=createLab(scenario),session={mode:'user'};
  const router=(...commands)=>commands.map(command=>runRouter(lab,scenario,session,command)).at(-1);
  const pc=(id,command)=>{
    const reply=runPc(lab,scenario,scenario.devices.find(device=>device.id===id),command);
    reply.record?.();
    return reply;
  };
  const done=()=>results(lab,scenario).map(([ok])=>Boolean(ok));
  const complete=()=>assert.deepEqual(done(),done().map(()=>true));
  return {lab,router,pc,done,complete};
}
const ports=['en','conf t','int g0/0','ip nat inside','int g0/1','ip nat inside','int g0/2','ip nat outside','exit'];

// NAT statico
{
  const {router,pc,done,complete}=open(lessons[0]);
  assert.equal(pc('esterno','ping 192.168.222.53').ttl,null,'un indirizzo privato non è raggiungibile da Internet');
  assert.match(pc('esterno','curl http://203.0.113.10').message,/Nessuna risposta/);
  router('enable','configure terminal','interface gi0/1','ip nat inside','interface gi0/2','ip nat outside','exit');
  assert.deepEqual(done(),[true,false,false,false]);
  assert.match(router('ip nat inside source static 203.0.113.10 192.168.222.53'),/privato/,'gli indirizzi invertiti vengono segnalati');
  assert.equal(router('ip nat inside source static 192.168.222.53 203.0.113.10'),'');
  const reply=pc('esterno','curl http://203.0.113.10');
  assert.match(reply.message,/riuscita/);
  assert.deepEqual(reply.packet,{label:'Destinazione',before:'203.0.113.10',after:'192.168.222.53'});
  assert.match(router('do sh ip nat tr'),/tcp\s+203\.0\.113\.10:80\s+192\.168\.222\.53:80/);
  complete();
  router('no ip nat inside source static 192.168.222.53 203.0.113.10');
  assert.deepEqual(done(),[true,false,false,false],'togliere la regola annulla il collaudo');
}
// PAT
{
  const {lab,router,pc,done,complete}=open(lessons[1]);
  router(...ports,'access-list 1 permit 192.168.231.0 0.0.0.255','ip nat ins sou list 1 int g0/2 over');
  assert.deepEqual(done().slice(0,3),[true,false,false],'una sola rete non basta');
  assert.equal(pc('segreteria','ping 203.0.113.53').ttl,null);
  router('acc 1 per 192.168.232.0 0.0.0.255');
  assert.match(router('ip nat inside source list 1 interface gi0/2'),/overload/);
  for(const id of ['aula','segreteria'])assert.match(pc(id,'curl http://portale.internet.test').message,/riuscita/);
  const [first,second]=lab.translations;
  assert.equal(first.global,second.global);
  assert.equal(first.localPort,second.localPort);
  assert.notEqual(first.globalPort,second.globalPort,'la porta pubblica distingue i due PC');
  assert.equal(done().at(-1),false);
  router('end','show ip nat translations');
  complete();
}
// Port forwarding
{
  const {router,pc,done,complete}=open(lessons[2]);
  assert.equal(pc('esterno','ping 203.0.113.2').ttl,255,'senza regole risponde il router');
  assert.match(pc('esterno','curl http://203.0.113.2').message,/Nessuna risposta/);
  router('en','conf t','ip nat inside source static 192.168.222.53 203.0.113.2');
  assert.match(pc('esterno','ftp 203.0.113.2').message,/^Connesso/);
  assert.equal(done()[0],false,'il NAT statico senza porte espone anche FTP');
  router('no ip nat inside source static 192.168.222.53 203.0.113.2','ip nat inside source static tcp 192.168.222.53 80 interface g0/2 80');
  assert.match(pc('esterno','telnet 203.0.113.2 80').message,/Connected/);
  assert.match(pc('esterno','ftp 203.0.113.2').message,/nessuna risposta/);
  assert.equal(pc('pc','ping 203.0.113.21').ttl,126);
  complete();
}
// Le tre porte del router non condividono lo stesso numero finale.
for(const scenario of [...lessons,...missions])assert.ok(new Set(scenario.devices.map(device=>RZNat.routerIp(device).split('.').at(-1))).size>1,scenario.title);
// Biblioteca
{
  const {lab,router,pc,done,complete}=open(missions[0]);
  router(...ports,'access-list 10 permit 192.168.110.0 0.0.0.255','ip nat inside source list 10 interface gi0/2 overload',
    'ip nat inside source static tcp 192.168.120.5 80 198.51.100.2 80');
  pc('pc','ping 198.51.100.21');
  pc('esterno','curl http://biblioteca.vallenord.test');
  pc('esterno','ftp 198.51.100.2');
  assert.equal(done().at(-1),false);
  router('do show ip nat translations');
  complete();
  assert.match(router('do show running-config'),/ip nat inside source list 10 interface GigabitEthernet0\/2 overload/);
  const saved=JSON.parse(JSON.stringify(lab));
  assert.deepEqual(results(saved,missions[0]),results(lab,missions[0]),'il laboratorio resta valido dopo il salvataggio');
  assert.match(runRouter(lab,missions[0],{mode:'global'},'no access-list 10',true),/Intervento completato/);
  assert.ok(lab.lists[10]);
}
// Una regola sbagliata resta sul router: si toglie con no e si riscrive.
{
  const {router,done}=open(lessons[0]);
  router(...ports);
  assert.equal(router('ip nat inside source static 192.168.222.254 203.0.113.10'),'');
  assert.equal(done()[1],false);
  assert.match(router('ip nat inside source static 192.168.222.53 203.0.113.10'),/already exists/);
  router('no ip nat inside source static 192.168.222.254 203.0.113.10','ip nat inside source static 192.168.222.53 203.0.113.10');
  assert.equal(done()[1],true);
}
// Il terminale del server risponde come quello dei PC.
{
  const {router,pc}=open(lessons[0]);
  assert.match(pc('server','show ip nat translations'),/^Comando non riconosciuto\. Comandi disponibili/);
  assert.equal(pc('server','help'),RZAcl.pcHelp);
  assert.equal(pc('server','ping 192.168.221.21').ttl,127);
  assert.equal(pc('server','ping 203.0.113.21').ttl,null);
  router(...ports,'ip nat inside source static 192.168.222.53 203.0.113.10');
  assert.deepEqual(pc('server','ping 203.0.113.21').packet,{label:'Sorgente',before:'192.168.222.53',after:'203.0.113.10'});
}
// interface range assegna il ruolo a più porte insieme.
for(const command of ['int range gi0/0-1','interface range gi0/0 - 1','int ran g0/0 - g0/1']){
  const scenario=missions[0],lab=createLab(scenario),session={mode:'user'};
  const run=(...commands)=>commands.map(line=>runRouter(lab,scenario,session,line)).at(-1);
  assert.equal(run('en','conf t',command),'');
  assert.equal(RZAcl.routerPrompt(session,'R-BIB'),'R-BIB(config-if-range)#');
  assert.equal(run('ip nat inside','int g0/2'),'');
  assert.equal(RZAcl.routerPrompt(session,'R-BIB'),'R-BIB(config-if)#');
  run('ip nat outside');
  assert.deepEqual(lab.sides,{'gi0/0':'inside','gi0/1':'inside','gi0/2':'outside'});
  assert.match(run('int range gi0/1-5'),/Intervallo di porte non valido/);
  assert.match(run('int range gi0/2-1'),/Intervallo di porte non valido/);
  run(command,'no ip nat inside','exit');
  assert.deepEqual(lab.sides,{'gi0/2':'outside'});
  assert.equal(session.mode,'global');
}
console.log('OK: NAT statico, PAT, port forwarding e intervento alla Biblioteca verificati.');
