const assert=require('node:assert/strict');
const path=require('node:path');
global.ReteZero=require('../network.js');
global.ReteZeroCli=require('../cli.js');
global.RZAppServices={formatIpconfig:ip=>'IP '+ip};
for(const file of ['acl.js','nat.js','wifi.js','ipv6.js','vpn.js','finale.js'])require(path.join('..',file));
function open(scenario,rules=RZVpn){
  const lab=rules.createLab(scenario),session={mode:'user'},pcs={};
  const router=(...commands)=>commands.map(command=>{
    const reply=rules.runRouter(lab,scenario,session,command);
    return reply;
  }).at(-1);
  const quiet=(...commands)=>commands.forEach(command=>assert.equal(router(command),'',command));
  const pc=(id,...commands)=>commands.map(command=>{
    const reply=rules.runPc(lab,scenario,scenario.devices.find(node=>node.id===id),command,pcs[id]??={});
    reply.record?.();
    return reply;
  }).at(-1);
  const done=()=>rules.results(lab,scenario).map(([ok])=>Boolean(ok));
  const complete=()=>assert.deepEqual(done(),done().map(()=>true));
  return {lab,router,quiet,pc,done,complete,session};
}
const {lessons,missions}=RZVpn;
const protect=(key,address)=>['crypto isakmp policy 10','encr aes 256','hash sha256','auth pre','group 14','exit',`cry isa key ${key} add ${address}`,
  'crypto ipsec transform-set FORTE esp-aes 256 esp-sha256-hmac','exit','crypto ipsec profile Casa','set trans FORTE','int tu0','tunnel prot ipsec prof Casa'];
// Il tunnel
{
  const {router,quiet,pc,done,complete}=open(lessons[0]);
  assert.equal(pc('aula','ping 192.168.75.53').ttl,null);
  quiet('en','conf t','int tunnel 0','ip add 10.0.0.1 255.255.255.252','tunnel source g0/2','tunnel dest 203.0.113.2');
  assert.deepEqual(done().slice(0,2),[true,false]);
  assert.equal(pc('aula','ping 192.168.75.53').ttl,null,'serve anche la rotta');
  assert.match(router('ip route 192.168.75.1 255.255.255.0 10.0.0.2'),/Inconsistent/);
  quiet('ip route 192.168.75.0 255.255.255.0 10.0.0.2');
  assert.equal(pc('aula','ping 192.168.75.53').ttl,126);
  assert.match(pc('segreteria','curl http://succursale.galilei.test'),/riuscita/);
  assert.match(router('do sh ip int br'),/Tunnel0 +10\.0\.0\.1 +YES manual up +up/);
  complete();
  quiet('no ip route 192.168.75.0 255.255.255.0 10.0.0.2','ip route 192.168.75.0 255.255.255.0 tunnel 0');
  assert.equal(pc('aula','ping 192.168.75.53').ttl,126,'va bene anche la porta del tunnel');
  assert.equal(pc('aula','ping 203.0.113.2').ttl,255);
}
// La cifratura
{
  const {router,quiet,pc,done,complete}=open(lessons[1]);
  assert.match(pc('ascolto','tshark'),/0 packets/);
  pc('aula','curl http://192.168.75.53');
  assert.match(pc('ascolto','tshark'),/armadio 4471/);
  assert.deepEqual(done().slice(0,3),[true,true,false]);
  quiet('en','conf t',...protect('Chiave-Sbagliata','203.0.113.2'));
  assert.match(router('do sh cry isa sa'),/MM_NO_STATE/);
  assert.match(router('do sh int tu 0'),/line protocol is down/);
  assert.match(pc('aula','curl http://192.168.75.53'),/Nessuna risposta/);
  quiet('crypto isakmp key Galilei-Succ-26 address 203.0.113.2');
  assert.match(router('do sh cry isa sa'),/QM_IDLE/);
  pc('aula','curl http://192.168.75.53');
  const seen=pc('ascolto','tshark');
  assert.match(seen,/ESP/);assert.doesNotMatch(seen,/armadio|192\.168/);
  assert.match(router('do sh cry ips sa'),/encrypt: 4/);
  complete();
}
// Lavorare da casa
{
  const {router,quiet,pc,done,complete}=open(lessons[2]);
  assert.match(pc('tecnico','vpnclient connect GALILEI'),/412/);
  quiet('en','conf t','ip local pool TECNICI 192.168.79.10 192.168.79.20','crypto isakmp client conf group GALILEI','key Gruppo-Galilei-26','pool TECNICI','username tecnico secret Casa-2026');
  assert.equal(pc('tecnico','ping 192.168.73.53').ttl,null);
  assert.match(pc('tecnico','vpnclient connect GALILEI','tecnico','casa-2026'),/failed/);
  assert.match(pc('tecnico','vpnclient connect GALILEI','tecnico','Casa-2026'),/192\.168\.79\.10/);
  assert.match(pc('tecnico','curl http://192.168.73.53'),/riuscita/);
  assert.match(pc('estraneo','vpnclient connect GALILEI'),/does not exist/);
  assert.equal(pc('estraneo','ping 192.168.73.53').ttl,null);
  assert.match(router('do sh cry sess'),/Username: tecnico/);
  complete();
  quiet('no username tecnico');
  assert.equal(pc('tecnico','ping 192.168.73.53').ttl,null,'senza utente la VPN si chiude');
}
// Dati riservati
{
  const {quiet,pc,done,complete}=open(missions[0]);
  quiet('en','conf t','int tu0','ip add 10.0.13.1 255.255.255.252','tun so 192.0.2.2','tun de 198.51.100.2','ip route 192.168.92.0 255.255.255.0 10.0.13.2');
  assert.deepEqual(done().slice(0,2),[true,false]);
  assert.match(pc('reparto','curl http://192.168.92.60'),/Nessuna risposta/,'l’altra sede accetta solo traffico cifrato');
  quiet(...protect('Soccorso-Valle-26','198.51.100.2'));
  pc('reparto','curl http://emergenze.vallenord.test','ping 192.0.2.77');
  pc('ascolto','tshark');
  complete();
}
// Il finale: ogni guasto parte non risolto e si ripara con comandi già studiati.
const storm=Object.fromEntries(RZFinale.missions.map(mission=>[mission.engine,open(mission,RZFinale.engines[mission.engine])]));
assert.equal(RZFinale.lessons.length,0);
for(const {done} of Object.values(storm))assert.ok(done().every(ok=>!ok));
{
  const {quiet,pc,complete}=storm.wifi;
  quiet('en','conf t','int do0','no shut');
  assert.match(pc('cassa','curl http://192.168.180.53'),/Nessuna risposta/,'la radio non basta');
  quiet('dot11 ssid CASSE','vlan 10');
  pc('cassa','curl http://192.168.180.53');pc('cliente','ping 203.0.113.53','ping 192.168.180.53');
  complete();
}
{
  const {quiet,pc,complete,done}=storm.nat;
  quiet('en','conf t','int g0/2','ip nat outside','exit');
  pc('pc','ping 198.51.100.21');pc('esterno','curl http://198.51.100.2');
  assert.deepEqual(done().slice(0,2),[true,false]);
  quiet('no ip nat inside source static tcp 192.168.120.50 80 198.51.100.2 80','ip nat inside source static tcp 192.168.120.5 80 198.51.100.2 80');
  pc('pc','ping 198.51.100.21');pc('esterno','curl http://198.51.100.2','ftp 198.51.100.2');
  complete();
}
{
  const {quiet,pc,complete}=storm.ipv6;
  quiet('en','conf t','int g0/1','no shut','exit','no ipv6 route ::/0 2001:db8:f0:1::11','ipv6 route ::/0 2001:db8:f0:1::1');
  pc('sensore','curl http://[2001:db8:f0:45::45]');pc('ufficio','ping 2001:db8:f0:45::45','ping 203.0.113.45');
  complete();
}
{
  const {router,quiet,pc,complete}=storm.vpn;
  assert.match(router('en','sh cry isa sa'),/MM_NO_STATE/);
  quiet('conf t','int tu0','tun dest 192.0.2.9');
  assert.match(pc('sala','curl http://192.168.220.53'),/Nessuna risposta/,'manca la chiave per il nuovo indirizzo');
  quiet('crypto isakmp key Soccorso-Valle-26 address 192.0.2.9');
  pc('sala','curl http://192.168.220.53');pc('ascolto','tshark');
  complete();
}
console.log('VPN e finale: prove, interventi e guasti verificati.');
