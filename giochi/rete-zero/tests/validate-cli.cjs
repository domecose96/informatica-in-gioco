const assert=require('node:assert/strict');
const {normalize,portRange}=require('../cli.js');
const exec=command=>normalize(command,false);
const config=command=>normalize(command,true);
assert.equal(exec('en'),'enable');
assert.equal(exec('conf t'),'configure terminal');
assert.equal(exec('sh ip int br'),'show ip interface brief');
assert.equal(exec('sh run'),'show running-config');
assert.equal(exec('sh vl br'),'show vlan brief');
assert.equal(exec('sh int tr'),'show interfaces trunk');
assert.equal(exec('sh ip dhcp bind'),'show ip dhcp binding');
assert.equal(exec('e'),'e','le abbreviazioni ambigue restano invariate');
assert.equal(exec('ipconfig /all'),'ipconfig /all','i comandi del PC non cambiano');
assert.equal(config('int f0/0'),'interface fa0/0');
assert.equal(config('interface GigabitEthernet 0/1'),'interface gi0/1');
assert.equal(config('int g0/0.10'),'interface gi0/0.10');
assert.equal(config('int ran f0/1-fa0/3'),'interface range fa0/1 - 3');
assert.equal(config('no shut'),'no shutdown');
assert.equal(config('ip add 10.0.0.1 255.255.255.0'),'ip address 10.0.0.1 255.255.255.0');
assert.equal(config('host Ospedale'),'hostname Ospedale','i nomi mantengono le maiuscole');
assert.equal(config('sw mo acc'),'switchport mode access');
assert.equal(config('sw tr all vl 10,20'),'switchport trunk allowed vlan 10,20');
assert.equal(config('enc dot 10'),'encapsulation dot1q 10');
assert.equal(config('ip dhcp ex 10.0.0.1 10.0.0.9'),'ip dhcp excluded-address 10.0.0.1 10.0.0.9');
assert.equal(config('def 10.0.0.1'),'default-router 10.0.0.1');
assert.equal(config('acc 10 per 10.0.0.0 0.0.0.255'),'access-list 10 permit 10.0.0.0 0.0.0.255');
assert.equal(config('ip access-g 10 out'),'ip access-group 10 out');
assert.equal(config('rou rip'),'router rip');
assert.equal(config('no auto'),'no auto-summary');
assert.equal(config('do sh ip ro'),'do show ip route');
// interface range: stesso intervallo per tutti i router e gli switch.
for(const command of ['int range gi0/0-1','interface range gi0/0 - 1','int ran g0/0 - g0/1']){
  assert.deepEqual(portRange(config(command),[0,1]),[0,1],command);
}
for(const command of ['int range gi0/0-2','int range gi0/1-0','int range gi0/1-1','int range fa0/0-1','int range']){
  assert.deepEqual(portRange(config(command),[0,1]),[],command);
}
assert.equal(portRange(config('int gi0/0'),[0,1]),null,'la porta singola resta un altro comando');
console.log('Comandi CLI: abbreviazioni e intervalli di porte verificati.');
