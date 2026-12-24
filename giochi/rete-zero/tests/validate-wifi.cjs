const assert=require('node:assert/strict');
const path=require('node:path');
global.ReteZero=require('../network.js');
global.ReteZeroCli=require('../cli.js');
global.RZAppServices={formatIpconfig:(...values)=>values.join(' '),formatNslookup:(name,answer)=>name+' '+answer.address};
for(const file of ['acl.js','wifi.js'])require(path.join('..',file));
const {lessons,missions,createLab,results,runRouter,runPc}=RZWifi;
function open(scenario){
  const lab=createLab(scenario),session={mode:'user'};
  const ap=(...commands)=>commands.map(command=>runRouter(lab,scenario,session,command)).at(-1);
  const pc=(id,command)=>{
    const reply=runPc(lab,scenario,scenario.devices.find(device=>device.id===id),command);
    reply.record?.();
    return reply;
  };
  const done=()=>results(lab,scenario).map(([ok])=>Boolean(ok));
  const complete=()=>assert.deepEqual(done(),done().map(()=>true));
  return {lab,ap,pc,done,complete};
}
// La prima rete
{
  const {ap,pc,done,complete}=open(lessons[0]);
  assert.match(pc('aula','ping 192.168.101.53'),/General failure/);
  assert.deepEqual(done(),[false,false,false,false,false]);
  ap('en','conf t','dot11 ssid GALILEI','auth open','auth key wpa ver 2');
  assert.match(ap('wpa-psk ascii breve'),/8 a 63/);
  ap('wpa-psk ascii Sbagliata-1','int dot11radio 0','encr mode ciph aes-ccm','ssid GALILEI','no shut');
  assert.equal(done()[0],false,'con la password sbagliata nessuno si collega');
  assert.match(pc('aula','netsh wlan show interfaces'),/disconnected/);
  ap('dot11 ssid GALILEI','wpa-psk ascii Aula-Galilei-26');
  assert.deepEqual(done().slice(0,2),[true,true]);
  assert.match(pc('aula','netsh wlan show interfaces'),/WPA2-Personal/);
  assert.match(pc('aula','ipconfig'),/192\.168\.101\.21/);
  assert.equal(pc('aula','ping 192.168.101.53').ttl,128);
  assert.match(pc('tablet','curl http://server.galilei.test'),/riuscita/);
  assert.equal(done().at(-1),false);
  assert.match(ap('end','sh dot11 as'),/Portatile Aula/);
  complete();
  assert.doesNotMatch(ap('sh run'),/Aula-Galilei-26/,'la password non si legge nella configurazione');
  ap('conf t','int do0','shutdown');
  assert.equal(done()[1],false);
}
// I canali
{
  const {ap,pc,done,complete}=open(lessons[1]);
  assert.deepEqual(pc('aula','ping server.galilei.test').lost,[1,2]);
  assert.equal(ap('en','sh dot11 carrier busy'),'');
  ap('dot11 dot11radio 0 carrier busy');
  assert.match(ap('show dot11 carrier busy'),/2437\s+7\d/);
  assert.deepEqual(done(),[true,false,false,false]);
  ap('conf t','int dot11radio 0','channel 4');
  assert.equal(done()[1],false,'i canali vicini si sovrappongono');
  assert.match(ap('channel 14'),/non valido/);
  ap('channel 11');
  assert.match(ap('do sh controllers dot11radio 0'),/2462 MHz  Channel 11/);
  assert.deepEqual(pc('aula','ping 192.168.101.53').lost,[]);
  pc('tablet','curl http://192.168.101.53');
  complete();
}
// Personale e ospiti; la rete del torneo segue lo stesso schema
for(const scenario of [lessons[2],missions[0]]){
  const [staffNetwork,guestNetwork]=scenario.networks;
  const guest=scenario.devices.find(device=>device.ssid===guestNetwork.ssid).id;
  const staff=scenario.devices.find(device=>device.ssid===staffNetwork.ssid).id;
  const server=scenario.devices[2].ip;
  const {ap,pc,done,complete}=open(scenario);
  ap('en','conf t','dot11 ssid '+guestNetwork.ssid,'vlan 10','authentication open','authentication key-management wpa version 2','wpa-psk ascii '+guestNetwork.key,
    'int dot11radio 0','ssid '+guestNetwork.ssid);
  assert.equal(pc(guest,'ping '+server).ttl,128,'nella VLAN del personale l’ospite raggiunge il server');
  assert.equal(done()[0],false);
  ap('dot11 ssid '+guestNetwork.ssid,'vlan 20');
  assert.match(pc(guest,'ping '+server),/General failure/,'manca la cifratura della VLAN');
  ap('int dot11radio 0','encryption vlan 20 mode ciphers aes-ccm');
  assert.equal(pc(guest,'ping '+server).ttl,null);
  assert.equal(pc(guest,'ping portale.internet.test').ttl,126);
  assert.match(pc(staff,'curl http://'+scenario.devices[2].host),/riuscita/);
  complete();
}
// Le casse del Mercato
{
  const {ap,pc,done,complete}=open(missions[1]);
  assert.match(pc('cliente','ipconfig'),/192\.168\.180\.64/,'il telefono è nella rete dei pagamenti');
  ap('en','sh run');
  assert.deepEqual(done(),[true,false,false,false,false,false,false]);
  ap('dot11 dot11radio 0 carrier busy','conf t','int dot11radio 0','channel 8');
  assert.equal(done()[1],false);
  ap('channel 11','dot11 ssid MERCATO','vlan 20');
  assert.deepEqual(done().slice(0,3),[true,true,true]);
  assert.equal(pc('cassa','ping 192.168.180.53').ttl,128);
  pc('cassa','curl http://pagamenti.vallenord.test');
  pc('cliente','ping 203.0.113.53');
  assert.equal(pc('cliente','ping 192.168.180.53').ttl,null);
  complete();
}
console.log('Wi-Fi: prove e interventi verificati.');
