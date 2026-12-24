const assert=require('node:assert/strict');
const path=require('node:path');
global.ReteZero=require('../network.js');
global.ReteZeroCli=require('../cli.js');
global.RZAppServices={};
for(const file of ['acl.js','ipv6.js'])require(path.join('..',file));
const {lessons,missions,createLab,results,runRouter,runPc,parse,format,full,openByName}=RZIpv6;
function open(scenario){
  const lab=createLab(scenario),session={mode:'user'};
  const router=(...commands)=>commands.map(command=>runRouter(lab,scenario,session,command)).at(-1);
  const device=id=>scenario.devices.find(node=>node.id===id);
  const pc=(id,command)=>{
    const reply=runPc(lab,scenario,device(id),command);
    reply.record?.();
    return reply;
  };
  const done=()=>results(lab,scenario).map(([ok])=>Boolean(ok));
  const complete=()=>assert.deepEqual(done(),done().map(()=>true));
  return {lab,router,pc,done,complete,device};
}
// Lettura e abbreviazione
for(const [text,short] of [['2001:0db8:0010:0001:0000:0000:0000:0001','2001:db8:10:1::1'],['2001:DB8:0:0:1:0:0:1','2001:db8::1:0:0:1'],['::','::'],['::1','::1'],
  ['1:0:2:3:4:5:6:7','1:0:2:3:4:5:6:7'],['fe80::','fe80::']])assert.equal(format(parse(text)),short);
for(const wrong of ['2001:db8::1::2','2001:db8:1','12345::','2001:db8:0:0:0:0:0:0:1',':::','g::1','1:2:3:4:5:6:7:8::',''])assert.equal(parse(wrong),null,wrong);
assert.equal(full(parse('2001:db8:10:1::1')),'2001:0db8:0010:0001:0000:0000:0000:0001');
assert.notEqual(parse('2001:db8:50:3::'),parse('2001:db8:50:30::'));

// Leggere un indirizzo
{
  const {router,pc,done,complete}=open(lessons[0]);
  assert.equal(pc('aula','ping 192.168.63.53').ttl,127,'IPv4 funziona già');
  router('en','conf t','int g0/0');
  assert.match(router('ipv6 address 2001:db8:10:1::1'),/Incomplete/);
  assert.match(router('ipv6 address 2001:db8:10:1::/64'),/anycast/);
  router('ipv6 add 2001:0db8:0010:0001:0000:0000:0000:0001/64','int g0/1');
  assert.match(router('ipv6 add 2001:db8:10:1::9/64'),/overlapping/);
  router('ipv6 add 2001:db8:10:2::1/64','int g0/2','ipv6 add 2001:db8:10:3::1/64');
  assert.deepEqual(done(),[true,false,false,false,false]);
  assert.equal(pc('aula','ping 2001:db8:10:3::53').ttl,null,'senza unicast-routing il router non inoltra');
  router('exit','ipv6 uni');
  assert.equal(pc('aula','ping 2001:db8:10:3::53').ttl,127);
  assert.match(pc('segreteria','curl http://[2001:db8:10:3::53]'),/riuscita/);
  assert.match(router('do sh ipv6 int br'),/2001:DB8:10:1::1/);
  complete();
}
// Indirizzi automatici
{
  const {router,pc,done,complete}=open(lessons[1]);
  assert.match(pc('aula','ping 2001:db8:10:3::53'),/General failure/);
  router('en','conf t','int g0/0','ipv6 add 2001:db8:10:1::1/80','ipv6 uni');
  assert.match(pc('aula','ipconfig'),/IPv6 Address\.+: ::/,'serve un prefisso /64');
  router('int g0/0','no ipv6 add','ipv6 add 2001:db8:10:1::1/64','int g0/1','ipv6 add 2001:db8:10:2::1/64');
  assert.match(pc('aula','ipconfig'),/2001:db8:10:1:4c1f:9a2b:70d3:15e8/);
  pc('segreteria','ipconfig');
  assert.equal(done()[2],true);
  pc('aula','ping server.galilei.test');
  router('do sh ipv6 nei');
  assert.equal(done().at(-1),false,'manca ancora un PC tra i vicini');
  pc('segreteria','ping 2001:db8:10:3::53');
  assert.match(router('do sh ipv6 nei'),/2001:DB8:10:2:B07E:52C4:1D96:3FA1/);
  complete();
}
// Collegare due reti
{
  const {router,pc,complete}=open(lessons[2]);
  assert.equal(pc('aula','ping 2001:db8:10:70::53').ttl,null);
  router('en','conf t','ipv6 route 2001:db8:10:7::/64 2001:db8:10:ff::2');
  assert.equal(pc('aula','ping 2001:db8:10:70::53').ttl,null);
  assert.match(router('no ipv6 route 2001:db8:10:9::/64'),/No matching/);
  router('no ipv6 route 2001:db8:10:7::/64','ipv6 route 2001:db8:10:70::/64 2001:db8:10:ff::2');
  assert.equal(pc('aula','ping 2001:db8:10:70::53').ttl,126);
  assert.match(pc('segreteria','curl http://archivio.galilei.test'),/riuscita/);
  assert.match(router('end','sh ipv6 route'),/S   2001:DB8:10:70::\/64 \[1\/0\]\n     via 2001:DB8:10:FF::2/);
  complete();
}
// Municipio: il giocatore sceglie le reti
{
  const {router,pc,done,complete}=open(missions[0]);
  router('en','conf t','ipv6 uni','int g0/0','ipv6 add 2001:db8:41:1::1/64','int g0/1','ipv6 add 2001:db8:40:b::1/64');
  assert.equal(done()[0],false,'una rete è fuori da quella ricevuta');
  router('int g0/0','no ipv6 address','ipv6 add 2001:db8:40:a::1/64');
  assert.deepEqual(done().slice(0,3),[true,true,false]);
  assert.match(pc('sensore','curl http://sensori.internet.test'),/riuscita/,'per nome si torna a IPv4');
  assert.equal(done()[3],false,'la prova richiede IPv6');
  router('ipv6 route ::/0 2001:db8:f0:1::1');
  assert.match(pc('sensore','curl http://2001:db8:f0:45::45'),/riuscita/);
  pc('ufficio','ping sensori.internet.test');
  assert.equal(pc('ufficio','ping -4 sensori.internet.test').ttl,126);
  complete();
}
// Protezione civile: la rotta ha un gruppo sbagliato
{
  const {lab,router,pc,done,complete,device}=open(missions[1]);
  assert.equal(pc('sala','ping 2001:db8:50:20::53').ttl,127);
  assert.equal(pc('sala','ping 192.168.93.45').ttl,126);
  assert.equal(pc('sensore','ping 2001:db8:50:20::53').ttl,null);
  assert.equal(openByName(lab,missions[1],device('sensore'),'http',false).version,4);
  assert.match(router('en','sh ipv6 route'),/2001:DB8:50:3::\/64/);
  assert.match(router('ping 2001:db8:50:30::45'),/No valid route/);
  assert.deepEqual(done().slice(0,2),[true,false]);
  router('conf t','no ipv6 route 2001:db8:50:3::/64 2001:db8:50:ff::2','ipv6 route 2001:db8:50:30::/64 2001:db8:50:ff::2');
  assert.match(router('do ping 2001:db8:50:30::45'),/!!!!!/);
  assert.match(pc('sensore','curl http://allarmi.vallenord.test'),/riuscita/);
  pc('sala','ping 2001:db8:50:30::45');
  pc('sala','ping 192.168.93.45');
  complete();
}
// I progressi si salvano come testo
for(const scenario of [...lessons,...missions])assert.deepEqual(JSON.parse(JSON.stringify(createLab(scenario))),createLab(scenario));
console.log('IPv6: indirizzi, prove e interventi verificati.');
