const assert=require('node:assert/strict');
const path=require('node:path');
global.ReteZero=require('../network.js');
global.ReteZeroCli=require('../cli.js');
global.RZAppServices={formatIpconfig:(...values)=>values.join(' '),formatNslookup:(name,answer)=>name+' '+answer.address};
for(const file of ['acl.js','nat.js','sicurezza.js'])require(path.join('..',file));
const {lessons,missions,createLab,results,runRouter,runPc,openSession,sessionPrompt,hidesInput}=RZSecurity;
function open(scenario,lab=createLab(scenario)){
  const session={mode:'user'},sessions={};
  openSession(lab,session);
  const router=(...commands)=>commands.map(command=>runRouter(lab,scenario,session,command)).at(-1);
  const pc=(id,...commands)=>commands.map(command=>{
    const reply=runPc(lab,scenario,scenario.devices.find(device=>device.id===id),command,sessions[id]??={});
    reply.record?.();
    return reply;
  }).at(-1);
  const done=()=>results(lab,scenario).map(([ok])=>Boolean(ok));
  const complete=()=>assert.deepEqual(done(),done().map(()=>true));
  return {lab,session,sessions,router,pc,done,complete};
}
// Accesso protetto
{
  const {lab,session,router,done,complete}=open(lessons[0]);
  assert.equal(router('en'),'');
  assert.equal(session.mode,'exec','senza password enable entra subito');
  router('conf t','enable secret Valle-2026','username tecnico secret Rete-2026');
  assert.deepEqual(done(),[true,true,false,false,false]);
  router('line console 0');
  assert.equal(RZAcl.routerPrompt(session,'R-SIC'),'R-SIC(config-line)#');
  assert.match(router('login'),/Login disabled/);
  router('login local','end','exit');
  assert.equal(sessionPrompt(session,'R-SIC'),'Username:');
  router('tecnico');
  assert.ok(hidesInput(session));
  assert.equal(router('sbagliata'),'% Login invalid');
  router('tecnico','rete-2026');
  assert.equal(session.ask,'Username:','maiuscole e minuscole contano');
  router('tecnico','Rete-2026','enable');
  assert.equal(router('Rete-2026'),'% Bad secrets');
  assert.equal(session.mode,'user');
  router('enable','Valle-2026');
  assert.equal(session.mode,'exec');
  assert.deepEqual(done(),[true,true,true,true,false]);
  const running=router('show run');
  assert.ok(!running.includes('Valle-2026')&&!running.includes('Rete-2026'));
  assert.match(running,/enable secret 9 \$9\$/);
  complete();
  assert.ok(!JSON.stringify(lab).includes('Valle-2026'));
}
// SSH
{
  const {router,pc,done,complete,sessions}=open(lessons[1]);
  assert.match(pc('aula','telnet 192.168.242.254'),/Open/);
  pc('aula','tecnico','Rete-2026');
  assert.equal(sessionPrompt(sessions.aula,'R-SIC'),'R-SIC>');
  assert.match(pc('aula','exit'),/closed/);
  assert.match(pc('tecnici','ssh -l tecnico 192.168.241.254'),/refused/);
  router('enable','Valle-2026','conf t');
  assert.match(router('crypto key generate rsa modulus 2048'),/domain-name/);
  assert.match(router('ip ssh version 2'),/RSA keys/);
  router('ip domain-name galilei.test');
  assert.equal(router('crypto key generate rsa'),'');
  assert.match(router('2048'),/2048 bit/);
  router('ip ssh version 2','line vty 0 4','transport input ssh');
  assert.deepEqual(done().slice(0,4),[true,true,true,false]);
  router('access-list 10 permit host 192.168.241.21','line vty 0 4','access-class 10 in');
  assert.equal(done()[3],false,'la lista deve valere per la rete');
  router('no access-list 10','access-list 10 permit 192.168.241.0 0.0.0.255');
  assert.equal(done()[3],true);
  assert.equal(pc('tecnici','ssh -l tecnico 192.168.241.254'),'');
  assert.equal(done()[4],false,'serve la password');
  pc('tecnici','Rete-2026','enable','Valle-2026');
  assert.match(pc('tecnici','show ip ssh'),/version 2\.0/);
  pc('tecnici','exit');
  assert.match(pc('aula','ssh tecnico@192.168.242.254'),/refused/);
  assert.match(pc('tecnici','telnet 192.168.241.254 23'),/refused/);
  complete();
}
// Firewall
{
  const {router,pc,done,complete}=open(lessons[2]);
  assert.equal(pc('esterno','ping 203.0.113.2').ttl,255);
  router('en','conf t','access-list 100 deny ip any any','int g0/2','ip access-group 100 in');
  assert.deepEqual(done().slice(0,2),[true,false]);
  assert.match(pc('aula','curl http://203.0.113.53').message,/Nessuna risposta/,'senza stato si bloccano anche le risposte');
  assert.match(router('ip inspect FIREWALL out'),/ip inspect name/);
  router('exit','ip inspect name FIREWALL tcp','ip inspect name FIREWALL icmp','int g0/2','ip inspect FIREWALL out');
  assert.equal(done()[1],false);
  assert.match(pc('aula','curl http://portale.internet.test'),/sconosciuta/,'senza UDP il nome non si risolve');
  router('exit','ip inspect name FIREWALL udp');
  assert.match(pc('aula','curl http://portale.internet.test').message,/riuscita/);
  assert.equal(pc('segreteria','ping 203.0.113.53').ttl,126);
  assert.equal(pc('esterno','ping 203.0.113.2').ttl,null);
  assert.match(router('do show ip inspect sessions'),/192\.168\.231\.21:49152\)=>\(203\.0\.113\.53:80\) tcp/);
  complete();
}
// Centro reti: due soluzioni diverse sono valide.
const fixes=[
  ['line vty 0 4','transport input ssh','access-class 20 in','exit','access-list 20 permit 192.168.180.0 0.0.0.255'],
  ['access-list 20 permit 192.168.180.0 0.0.0.255','access-list 120 deny tcp any any eq telnet','access-list 120 permit ip any any','int range g0/0-1','ip access-group 120 in','line vty 0 15','access-class 20 in']
];
for(const fix of fixes){
  const {lab,session,router,pc,done,complete}=open(missions[0]);
  assert.equal(session.ask,'Username:');
  assert.match(pc('esterno','telnet 198.51.100.2'),/Open/);
  assert.equal(pc('esterno','exit'),'[Connection closed]');
  assert.match(pc('esterno','curl http://centroreti.vallenord.test').message,/riuscita/);
  router('tecnico','Rete-2026','enable','Valle-2026');
  assert.match(router('show running-config'),/eq 23/);
  assert.deepEqual(done(),[true,false,false,false,false,true,false]);
  router('conf t','no access-list 100');
  assert.equal(done()[1],false,'senza lista il router resta aperto');
  router('access-list 100 permit tcp any host 198.51.100.2 eq www','access-list 100 deny ip any any',...fix);
  assert.deepEqual(done().slice(0,3),[true,true,true]);
  pc('tecnici','ssh -l tecnico 192.168.180.254','Rete-2026','exit');
  assert.match(pc('esterno','telnet 198.51.100.2'),/timed out/);
  pc('esterno','curl http://198.51.100.2');
  assert.equal(pc('tecnici','ping 198.51.100.21').ttl,126);
  complete();
  const saved=JSON.parse(JSON.stringify(lab));
  assert.deepEqual(results(saved,missions[0]),results(lab,missions[0]),'il laboratorio resta valido dopo il salvataggio');
  assert.match(runRouter(lab,missions[0],{mode:'global'},'no enable secret',true),/Intervento completato/);
  assert.ok(lab.secret);
}
// Ospedale: i PC tornano online senza aprire la rete. Il controllo vale in uscita o in entrata dalle due reti.
for(const bind of [['int g0/2','ip inspect OSPEDALE out'],['int range g0/0-1','ip inspect OSPEDALE in']]){
  const scenario=missions[1];
  const {lab,router,pc,done,complete}=open(scenario);
  assert.match(pc('accettazione','curl http://192.0.2.53').message,/Nessuna risposta/);
  assert.match(pc('accettazione','curl http://farmaci.internet.test'),/sconosciuta/);
  router('tecnico','Rete-2026','enable','Valle-2026');
  assert.match(router('show running-config'),/access-list 100 deny ip any any/);
  router('conf t','int g0/2','no ip access-group 100 in');
  assert.equal(done()[1],false,'togliere la lista riapre la rete');
  router('ip access-group 100 in','exit','ip inspect name OSPEDALE tcp','ip inspect name OSPEDALE icmp',...bind);
  assert.equal(done()[1],false,'senza UDP i nomi non si risolvono');
  router('exit','ip inspect name OSPEDALE udp');
  assert.equal(done()[1],true);
  assert.match(pc('accettazione','curl http://farmaci.internet.test').message,/riuscita/);
  assert.equal(pc('reparto','ping 192.0.2.53').ttl,126);
  assert.equal(pc('esterno','ping 192.0.2.2').ttl,null);
  assert.match(router('do show ip inspect sessions'),/192\.168\.210\.21/);
  complete();
  assert.deepEqual(results(JSON.parse(JSON.stringify(lab)),scenario),results(lab,scenario));
}
// Le tre porte del router non condividono lo stesso numero finale.
for(const scenario of [...lessons,...missions])assert.ok(new Set(scenario.devices.map(device=>RZNat.routerIp(device).split('.').at(-1))).size>1,scenario.title);
// Abbreviazioni dei capitoli precedenti ancora valide.
for(const [short,full] of [['acc 1 per any','access-list 1 permit any'],['ip dh p A','ip dhcp pool A']])assert.equal(ReteZeroCli.normalize(short,true),full);
assert.equal(ReteZeroCli.normalize('sh ip i b',false),'show ip interface brief');
console.log('OK: accesso protetto, SSH, firewall e interventi al Centro reti e all’Ospedale verificati.');
