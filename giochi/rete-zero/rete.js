/* Laboratorio delle richieste della città: una sola rete con switch, router, access point, PC e servizi.
   Ogni messaggio fa davvero il suo percorso, andata e ritorno: indirizzi, blocchi e traduzioni nascono
   dalla configurazione. Liste, NAT, VPN e radio usano i comandi dei rispettivi capitoli. */
(function(root){
  'use strict';
  const acl=root.RZAcl,nat=root.RZNat,vpn=root.RZVpn.parts,wifi=root.RZWifi,v6=root.RZIpv6,{ipNumber}=acl;
  const WAN=nat.outsidePort;
  const ipText=number=>root.ReteZero.address(number>>>0);
  const inside=(ip,address,mask)=>((ip^address)&mask)===0;
  const together=(ip,address,mask)=>inside(ipNumber(ip),ipNumber(address),ipNumber(mask));
  const validMask=mask=>mask!==null&&mask!==0&&((~mask&(~mask+1))>>>0)===0;
  const bitsOf=mask=>32-Math.log2((~ipNumber(mask)>>>0)+1);
  const networkOf=(ip,mask)=>ipText(ipNumber(ip)&ipNumber(mask));
  const byPort=(a,b)=>a.localeCompare(b,'it',{numeric:true});
  const unknown='% Comando non riconosciuto in questa modalità. Consulta Strumenti.';
  const incomplete='% Incomplete command.';
  const locked='% Intervento completato. Puoi consultare la configurazione con show.';
  const longName=port=>port==='tu0'?'Tunnel0':port.replace(/^gi/,'GigabitEthernet').replace(/^fa/,'FastEthernet');
  const shortName=port=>port[0].toUpperCase()+port.slice(1);
  const protocols={icmp:'icmp',dns:'udp',dhcp:'udp'};
  const servicePorts={...acl.servicePorts,dns:53,dhcp:67};

  /* Schema: nodi, porte e cavi */
  const plans=new WeakMap();
  function plan(scenario){
    if(plans.has(scenario))return plans.get(scenario);
    const nodes=new Map(scenario.nodes.map(node=>[node.id,node])),peers=new Map(),ports=new Map(scenario.nodes.map(({id})=>[id,[]]));
    const read=(text,index)=>{
      const [id,port='']=text.split(':');
      return {node:id,port:nodes.get(id).kind==='cloud'?'c'+index:port};
    };
    scenario.links.forEach(([a,b],index)=>{
      const ends=[read(a,index),read(b,index)];
      ends.forEach((end,side)=>{
        const key=end.node+':'+end.port;
        if(!peers.has(key))peers.set(key,[]);
        peers.get(key).push(ends[1-side]);
        if(!ports.get(end.node).includes(end.port))ports.get(end.node).push(end.port);
      });
    });
    for(const list of ports.values())list.sort(byPort);
    const result={nodes,peers,ports};
    plans.set(scenario,result);
    return result;
  }
  const isHost=node=>node.kind==='pc'||node.kind==='server';
  const isPort=port=>/^(?:fa|gi)/.test(port);
  const hosts=scenario=>scenario.nodes.filter(isHost);
  // Vista del momento: memo evita di rifare gli stessi calcoli finché la configurazione non cambia.
  const open=(lab,scenario)=>({lab,scenario,...plan(scenario),memo:new Map()});
  const once=(net,key,make)=>{
    if(!net.memo.has(key))net.memo.set(key,make());
    return net.memo.get(key);
  };
  const stateOf=(net,id)=>net.lab.devices[id];
  const withKind=(net,kind)=>net.scenario.nodes.filter(node=>node.kind===kind);

  // Uno switch ha anche porte libere.
  const switchPorts=own=>[...new Set([...Array.from({length:8},(_,index)=>'fa0/'+(index+1)),'gi0/1','gi0/2',...own])].sort(byPort);
  function createLab(scenario){
    const {ports}=plan(scenario),lab={devices:{},observed:{}};
    for(const node of scenario.nodes){
      const own=ports.get(node.id).filter(isPort);
      if(isHost(node))lab.devices[node.id]={...(node.ip||node.ip6?{ip:node.ip??null,mask:node.mask??'255.255.255.0',gateway:node.gateway??'0.0.0.0',dns:node.dns}:{dhcp:true,lease:null}),
        ...(node.records?{records:structuredClone(node.records)}:{})};
      else if(node.kind==='switch')lab.devices[node.id]={vlans:{1:'default'},stpOff:[],
        ports:Object.fromEntries(switchPorts(own).map(port=>[port,{mode:'access',access:1,allowed:null,native:1,off:false}]))};
      else if(node.kind==='router')lab.devices[node.id]={ifs:Object.fromEntries([...new Set(['gi0/0',...own])].sort(byPort).map(port=>[port,{off:false}])),
        sides:{},lists:{},bindings:{},pats:[],statics:[],translations:[],nextPort:{},observed:{},dhcp:[],excluded:[],routes:[],rip:null,
        tunnel:null,policies:{},keys:[],sets:{},profiles:{},groups:{},users:{},pools:{},clients:[],capture:[],lists6:{},bindings6:{}};
      else if(node.kind==='ap')lab.devices[node.id]={observed:{},ssids:Object.fromEntries(node.networks.map(({ssid,vlan,key})=>[ssid,{vlan,open:true,wpa:2,key}])),
        radio:{on:true,channel:node.channel,ssids:node.networks.map(({ssid})=>ssid),ciphers:Object.fromEntries(node.networks.map(({vlan})=>[vlan,'aes-ccm']))}};
      else lab.devices[node.id]={};
    }
    // La rete di partenza si scrive con gli stessi comandi che usa il giocatore.
    for(const node of scenario.nodes){
      const session={mode:'global'};
      for(const command of node.seed??[]){
        const reply=(node.kind==='switch'?switchCommand:routerCommand)(open(lab,scenario),node,session,command);
        if(reply)throw new Error(node.name+' · '+command+': '+reply);
      }
      if(node.kind==='router')saveStartup(lab.devices[node.id]);
    }
    renewLeases(open(lab,scenario));
    return lab;
  }
  const prepareLab=(scenario,saved)=>saved?.devices?saved:{...createLab(scenario),...(saved?.complete?{complete:true}:{})};
  function changed(net){
    net.memo.clear();
    net.lab.observed={};
    renewLeases(net);
    return '';
  }

  /* Rete locale: chi riceve un messaggio che esce da una porta */
  const baseOf=port=>port.split('.')[0];
  function portUp(net,id,port){
    const {kind}=net.nodes.get(id),state=stateOf(net,id);
    if(kind==='switch')return !state.ports[port].off;
    if(kind==='router')return Boolean(state.ifs[port])&&!state.ifs[port].off&&!state.ifs[baseOf(port)].off;
    return true;
  }
  const allowedOn=({allowed},vlan)=>!allowed||allowed.includes(vlan);
  const carries=(state,port,vlan)=>Boolean(state.vlans[vlan])&&!state.ports[port].off&&(state.ports[port].mode==='access'?state.ports[port].access===vlan:allowedOn(state.ports[port],vlan));
  const linkedSwitches=net=>once(net,'cables',()=>withKind(net,'switch').flatMap(({id})=>net.ports.get(id).flatMap(port=>net.peers.get(id+':'+port)
    .filter(peer=>net.nodes.get(peer.node).kind==='switch'&&id<peer.node).map(peer=>[{node:id,port},peer]))));
  /* Spanning tree di una VLAN. Senza protezione un anello di cavi fa girare i messaggi senza fine. */
  function spanning(net,vlan){
    return once(net,'stp '+vlan,()=>{
      const order=withKind(net,'switch').map(({id})=>id).filter(id=>stateOf(net,id).vlans[vlan]);
      const cables=linkedSwitches(net).filter(ends=>ends.every(({node,port})=>carries(stateOf(net,node),port,vlan)));
      const protects=id=>!stateOf(net,id).stpOff.includes(vlan);
      const blocked=new Set(),rootPorts=new Map(),group=new Map(order.map(id=>[id,id]));
      const find=id=>group.get(id)===id?id:find(group.get(id));
      let storm=false;
      for(const [a,b] of cables){
        if(find(a.node)!==find(b.node)){
          group.set(find(b.node),find(a.node));
          rootPorts.set(b.node,b.port);
          continue;
        }
        const guard=[b,a].find(({node})=>protects(node));
        if(guard)blocked.add(guard.node+':'+guard.port);
        else storm=true;
      }
      return {blocked,storm,rootPorts,root:order[0],protects};
    });
  }
  const radioReady=(state,node,ssid)=>{
    const wanted=node.networks.find(item=>item.ssid===ssid),own=state.ssids[ssid];
    return Boolean(own&&state.radio.on&&state.radio.ssids.includes(ssid)&&own.open&&own.wpa===2&&own.key===wanted.key&&state.radio.ciphers[own.vlan??0]==='aes-ccm');
  };
  const disturbed=(state,node)=>(node.neighbours??[]).some(({channel})=>Math.abs(channel-state.radio.channel)<5);
  // Restituisce le interfacce raggiunte; trip annota i difetti incontrati lungo la strada.
  function segment(net,id,port,trip={},onlyFrom){
    const found=[],seen=new Set();
    const leave=(node,exit,tag)=>{
      if(!portUp(net,node,exit))return;
      for(const peer of net.peers.get(node+':'+exit)??[])enter(peer.node,peer.port,tag);
    };
    const spread=(node,vlan,from)=>{
      const state=stateOf(net,node),{blocked,storm}=spanning(net,vlan);
      if(storm)trip.storm=true;
      if(seen.has(node+'/'+vlan))return;
      seen.add(node+'/'+vlan);
      for(const exit of net.ports.get(node)){
        if(exit===from||!carries(state,exit,vlan)||blocked.has(node+':'+exit))continue;
        const {mode,native}=state.ports[exit];
        leave(node,exit,mode==='access'||native===vlan?null:vlan);
      }
    };
    const enter=(node,entry,tag)=>{
      const item=net.nodes.get(node),state=stateOf(net,node);
      if(!portUp(net,node,entry))return;
      if(item.kind==='switch'){
        const cable=state.ports[entry],vlan=cable.mode==='access'?(tag===null||tag===cable.access?cable.access:null):tag??cable.native;
        if(vlan!==null&&carries(state,entry,vlan)&&!spanning(net,vlan).blocked.has(node+':'+entry))spread(node,vlan,entry);
      }else if(item.kind==='cloud'){
        if(tag!==null||seen.has(node))return;
        seen.add(node);
        for(const exit of net.ports.get(node))if(exit!==entry)leave(node,exit,null);
      }else if(item.kind==='ap'){
        const radio=/^wifi\//.test(entry),ssids=radio?[entry.slice(5)]:Object.keys(state.ssids).filter(ssid=>state.ssids[ssid].vlan===tag);
        for(const ssid of ssids){
          if(!item.networks.some(network=>network.ssid===ssid)||!radioReady(state,item,ssid)||seen.has(node+'/'+ssid))continue;
          seen.add(node+'/'+ssid);
          if(disturbed(state,item))trip.radio=true;
          leave(node,'wifi/'+ssid,null);
          if(radio)leave(node,'gi0',state.ssids[ssid].vlan);
        }
      }else if(item.kind==='router'){
        const name=tag===null?entry:Object.keys(state.ifs).find(name=>baseOf(name)===entry&&name!==entry&&state.ifs[name].vlan===tag);
        if(name&&portUp(net,node,name))found.push({node,port:name});
      }else if(tag===null)found.push({node,port:''});
    };
    if(onlyFrom!==undefined)seen.add(id+'/'+onlyFrom);
    const kind=net.nodes.get(id).kind;
    if(kind==='router'){
      const tag=stateOf(net,id).ifs[port].vlan??null;
      if(portUp(net,id,port)&&(port===baseOf(port)||tag!==null))leave(id,baseOf(port),tag);
    }else if(kind==='switch')leave(id,port,stateOf(net,id).ports[port].mode==='access'||stateOf(net,id).ports[port].native===onlyFrom?null:onlyFrom);
    else leave(id,port,null);
    return found.filter(end=>end.node!==id||end.port!==port);
  }

  /* Indirizzi dei dispositivi */
  function hostInfo(net,id){
    const state=stateOf(net,id);
    if(!state.dhcp)return state;
    if(state.lease)return state.lease;
    const index=net.scenario.nodes.findIndex(node=>node.id===id);
    return {ip:`169.254.${20+(index>>8)}.${40+index%200}`,mask:'255.255.0.0',gateway:'0.0.0.0',automatic:true};
  }
  const same6=(a,b)=>v6.parse(a??'')!==null&&v6.parse(a)===v6.parse(b??'');
  const net6=(a,b)=>v6.parse(a)>>64n===v6.parse(b)>>64n;
  function owns(net,{node,port},ip,six){
    if(isHost(net.nodes.get(node)))return six?same6(net.nodes.get(node).ip6,ip):hostInfo(net,node).ip===ip;
    const face=stateOf(net,node).ifs[port];
    return six?same6(face.ip6,ip):face.ip===ip;
  }
  const isExcluded=(state,ip)=>state.excluded.some(([first,last])=>ip>=ipNumber(first)&&ip<=ipNumber(last));
  function routerOffer(net,id,address,serverIp){
    const state=stateOf(net,id),pool=state.dhcp.find(pool=>pool.network&&together(address,pool.network,pool.mask));
    if(!pool)return null;
    const first=ipNumber(pool.network)+1,last=((ipNumber(pool.network)|~ipNumber(pool.mask))>>>0)-1;
    const own=new Set([address,...Object.values(state.ifs).map(({ip})=>ip)]);
    return {server:id,serverIp,mask:pool.mask,gateway:pool.gateway??'0.0.0.0',dns:pool.dns,first,last,
      fits:ip=>ip>=first&&ip<=last&&!own.has(ipText(ip)),free:ip=>!isExcluded(state,ip)};
  }
  function offers(net,id){
    const list=[];
    for(const {node,port} of segment(net,id,'')){
      const item=net.nodes.get(node);
      if(item.kind==='router'){
        const face=stateOf(net,node).ifs[port];
        if(!face.ip)continue;
        const local=routerOffer(net,node,face.ip,face.ip);
        if(local){list.push(local);continue;}
        // Il router inoltra la richiesta a un server DHCP in un’altra rete.
        const far=face.helper&&withKind(net,'router').find(({id})=>Object.entries(stateOf(net,id).ifs).some(([name,{ip}])=>ip===face.helper&&portUp(net,id,name)));
        if(far&&exchange(net,node,face.helper,'dhcp',face.ip).answered){
          const remote=routerOffer(net,far.id,face.ip,face.helper);
          if(remote)list.push(remote);
        }
      }else if(item.dhcp){
        const {first,last,...rest}=item.dhcp;
        list.push({server:node,serverIp:item.ip,rogue:true,mask:'255.255.255.0',...rest,first:ipNumber(first),last:ipNumber(last),
          fits:ip=>ip>=ipNumber(first)&&ip<=ipNumber(last),free:()=>true});
      }
    }
    return list;
  }
  // Ogni dispositivo conserva l’indirizzo finché resta valido; renewed lo chiede di nuovo.
  function renewLeases(net,renewed){
    const attached=({id})=>net.peers.get(id+':')?.[0]?.port??'';
    const clients=hosts(net.scenario).filter(({id})=>stateOf(net,id).dhcp).sort((a,b)=>byPort(attached(a),attached(b)));
    for(const {id,prefers} of clients){
      const state=stateOf(net,id),forced=id===renewed,current=state.lease;
      if(current?.rogue&&!forced)continue;
      const list=offers(net,id);
      const offer=(prefers&&!current?list.find(({server})=>server===prefers):null)??(forced||!current?.rogue?list.find(({rogue})=>!rogue):null)??list[0];
      if(!offer){state.lease=null;continue;}
      const {server,serverIp,rogue,mask,gateway,dns,first,last,fits,free}=offer,now=ipNumber(current?.ip??'');
      let ip=current?.server===server&&fits(now)&&(!forced||free(now))?now:null;
      if(ip===null){
        const taken=new Set(clients.filter(client=>client.id!==id).map(client=>stateOf(net,client.id).lease?.ip));
        for(let next=first;next<=last;next++)if(fits(next)&&free(next)&&!taken.has(ipText(next))){ip=next;break;}
      }
      state.lease=ip===null?null:{ip:ipText(ip),mask,gateway,dns,server,serverIp,...(rogue?{rogue}:{})};
    }
    net.memo.clear();
  }

  /* Percorsi dei router */
  const classful=ip=>{
    const first=Number(ip.split('.')[0]),mask=first<128?'255.0.0.0':first<192?'255.255.0.0':'255.255.255.0';
    return {net:networkOf(ip,mask),mask};
  };
  const connected=(net,id)=>Object.entries(stateOf(net,id).ifs).filter(([port,{ip}])=>ip&&portUp(net,id,port)).map(([port,{ip,mask}])=>({net:networkOf(ip,mask),mask,port,ip}));
  function ripRoutes(net){
    return once(net,'rip',()=>{
      const routers=withKind(net,'router').map(({id})=>id).filter(id=>stateOf(net,id).rip),learned=new Map(withKind(net,'router').map(({id})=>[id,[]]));
      const speaks=(id,ip)=>stateOf(net,id).rip.networks.includes(classful(ip).net);
      for(let round=0;round<6;round++)for(const id of routers){
        const own=connected(net,id),{version,noSummary}=stateOf(net,id).rip;
        for(const face of own.filter(({ip})=>speaks(id,ip)))for(const {node,port} of segment(net,id,face.port)){
          const other=net.nodes.get(node).kind==='router'&&stateOf(net,node),peer=other&&other.ifs[port];
          if(!other?.rip||!peer.ip||!speaks(node,peer.ip)||!together(peer.ip,face.ip,face.mask)||(other.rip.version&&other.rip.version!==(version??1)))continue;
          for(const route of [...own.filter(({ip})=>speaks(id,ip)&&ip!==face.ip).map(route=>({...route,metric:0})),...learned.get(id).filter(route=>route.port!==face.port)]){
            const major=classful(route.net),short=major.net!==classful(face.ip).net&&(version!==2||!noSummary);
            const entry={net:short?major.net:route.net,mask:short?major.mask:route.mask,hop:face.ip,port,metric:route.metric+1};
            const list=learned.get(node),same=item=>item.net===entry.net&&item.mask===entry.mask;
            if(entry.metric>15||connected(net,node).some(same)||list.some(item=>same(item)&&item.metric<=entry.metric))continue;
            learned.set(node,[...list.filter(item=>!same(item)),entry]);
          }
        }
      }
      return learned;
    });
  }
  function routesOf(net,id){
    return once(net,'routes '+id,()=>{
      const state=stateOf(net,id),near=connected(net,id).map(route=>({...route,distance:0,code:'C'}));
      if(state.tunnel?.ip&&tunnelUp(net,id))near.push({net:networkOf(state.tunnel.ip,state.tunnel.mask),mask:state.tunnel.mask,port:'tu0',ip:state.tunnel.ip,distance:0,code:'C'});
      const fixed=state.routes.map(({net:target,mask,hop})=>({net:target,mask,hop:hop==='tu0'?null:hop,distance:1,code:'S',
        port:hop==='tu0'?near.find(({port})=>port==='tu0')?.port:near.find(route=>together(hop,route.net,route.mask))?.port})).filter(({port})=>port);
      return [...near,...fixed,...ripRoutes(net).get(id).map(route=>({...route,distance:120,code:'R'}))];
    });
  }
  const bestRoute=(net,id,ip)=>routesOf(net,id).filter(route=>together(ip,route.net,route.mask)).sort((a,b)=>bitsOf(b.mask)-bitsOf(a.mask)||a.distance-b.distance)[0];

  /* Tunnel tra due sedi */
  const sourceIp=state=>state.tunnel?.source===WAN?state.ifs[WAN]?.ip:Object.values(state.ifs).find(({ip})=>ip&&ip===state.tunnel?.source)?.ip;
  const tunnelPeer=(net,id)=>withKind(net,'router').find(other=>other.id!==id&&Object.values(stateOf(net,other.id).ifs).some(({ip})=>ip&&ip===stateOf(net,id).tunnel?.destination))?.id;
  const keyFor=(state,address)=>(state.keys.find(entry=>entry.address===address)??state.keys.find(entry=>entry.address==='0.0.0.0'))?.key;
  function negotiated(net,id){
    const mine=stateOf(net,id),other=tunnelPeer(net,id),its=other&&stateOf(net,other);
    if(!mine.tunnel?.profile||!its?.tunnel?.profile||its.tunnel.destination!==sourceIp(mine)||mine.tunnel.destination!==sourceIp(its))return false;
    const policies=Object.values(its.policies).map(policy=>JSON.stringify(Object.entries(policy).sort()));
    const key=keyFor(mine,mine.tunnel.destination),set=mine.sets[mine.profiles[mine.tunnel.profile]];
    return Object.values(mine.policies).some(policy=>policies.includes(JSON.stringify(Object.entries(policy).sort())))
      &&key!==undefined&&key===keyFor(its,its.tunnel.destination)&&Boolean(set)&&set===its.sets[its.profiles[its.tunnel.profile]];
  }
  const tunnelUp=(net,id)=>{
    const state=stateOf(net,id),{tunnel}=state;
    return Boolean(tunnel?.on&&sourceIp(state)&&tunnel.destination)&&(!tunnel.profile||negotiated(net,id));
  };
  function acrossTunnel(net,id){
    const mine=stateOf(net,id),other=tunnelPeer(net,id),its=other&&stateOf(net,other);
    return its?.tunnel&&tunnelUp(net,id)&&tunnelUp(net,other)&&its.tunnel.destination===sourceIp(mine)&&mine.tunnel.mode===its.tunnel.mode
      &&Boolean(mine.tunnel.profile)===Boolean(its.tunnel.profile)&&!mine.ifs[WAN].off&&!its.ifs[WAN].off?other:null;
  }

  /* Viaggio di un messaggio */
  function permits(state,port,direction,packet){
    if(packet.six){
      const rules=state.lists6[state.bindings6[port]?.[direction]];
      if(!rules?.length)return true;
      const matches=(value,text)=>text==='any'||(text.includes('/')?v6.parsePrefix(text).network>>BigInt(128-v6.parsePrefix(text).length)===v6.parse(value)>>BigInt(128-v6.parsePrefix(text).length):same6(value,text));
      return rules.find(rule=>['ipv6',packet.protocol].includes(rule.protocol)&&matches(packet.source,rule.source)&&matches(packet.destination,rule.destination)
        &&(rule.port===undefined||rule.port===packet.port))?.action==='permit';
    }
    const list=state.lists[state.bindings[port]?.[direction]];
    if(!list?.length)return true;
    return acl.findRule(list,{source:ipNumber(packet.source),destination:ipNumber(packet.destination),protocol:packet.protocol,port:packet.port})?.action==='permit';
  }
  function hop(net,trip,id,port,next,packet){
    const reached=segment(net,id,port,trip),owners=reached.filter(end=>owns(net,end,next,packet.six));
    if(owners.length>1||(isHost(net.nodes.get(id))&&!packet.six&&reached.some(end=>owns(net,end,packet.source))))trip.clash=true;
    const target=owners[0];
    if(!target)return null;
    return net.nodes.get(target.node).kind==='router'?enterRouter(net,trip,target.node,target.port,packet):{node:target.node,packet};
  }
  function fromHost(net,trip,id,packet){
    if(packet.six){
      const {ip6,gateway6}=net.nodes.get(id);
      return ip6?hop(net,trip,id,'',net6(ip6,packet.destination)?packet.destination:gateway6,packet):null;
    }
    const {ip,mask,gateway}=hostInfo(net,id);
    if(!ip)return null;
    const next=together(ip,packet.destination,mask)?packet.destination:gateway;
    return together(ip,next,mask)?hop(net,trip,id,'',next,packet):null;
  }
  function translateIn(state,trip,id,port,packet){
    if(state.sides[port]!=='outside'||packet.six)return packet;
    const session=trip.sessions.find(item=>item.router===id&&!item.inbound&&item.global===packet.destination&&packet.reply);
    if(session)return {...packet,destination:session.local};
    const rule=state.statics.find(rule=>rule.global===packet.destination&&rule.protocol===packet.protocol&&rule.globalPort===packet.port)
      ??state.statics.find(rule=>rule.global===packet.destination&&!rule.protocol);
    if(!rule)return packet;
    trip.sessions.push({router:id,inbound:true,local:rule.local,global:rule.global});
    trip.translation={label:'Destinazione',before:packet.destination,after:rule.local};
    return {...packet,destination:rule.local,port:rule.protocol?rule.localPort:packet.port};
  }
  function translateOut(state,trip,id,from,to,packet){
    if(packet.six||state.sides[from]!=='inside'||state.sides[to]!=='outside')return packet;
    const known=trip.sessions.find(item=>item.router===id&&item.inbound&&item.local===packet.source&&packet.reply);
    if(known)return {...packet,source:known.global};
    const fixed=state.statics.find(rule=>!rule.protocol&&rule.local===packet.source);
    const pat=!fixed&&state.pats.find(({list,port})=>state.ifs[port]?.ip&&acl.findRule(state.lists[list]??[],{source:ipNumber(packet.source),destination:ipNumber(packet.destination),protocol:packet.protocol,port:packet.port})?.action==='permit');
    const global=fixed?.global??(pat?state.ifs[pat.port].ip:null);
    if(!global)return packet;
    trip.sessions.push({router:id,local:packet.source,global,shared:Boolean(pat)});
    trip.translation={label:'Sorgente',before:packet.source,after:global};
    return {...packet,source:global};
  }
  function enterRouter(net,trip,id,port,received){
    const state=stateOf(net,id);
    if(++trip.hops>12)return null;
    trip.path.push({router:id,port});
    if(!permits(state,port,'in',received))return null;
    const packet=translateIn(state,trip,id,port,received);
    const own=Object.entries(state.ifs).find(([name,face])=>portUp(net,id,name)&&(packet.six?same6(face.ip6,packet.destination):face.ip===packet.destination));
    if(own||(state.tunnel?.ip===packet.destination&&tunnelUp(net,id)))return {node:id,packet};
    return forward(net,trip,id,port,packet);
  }
  function forward(net,trip,id,from,packet){
    const state=stateOf(net,id);
    if(packet.six){
      const exit=Object.entries(state.ifs).find(([name,face])=>face.ip6&&portUp(net,id,name)&&net6(face.ip6,packet.destination))?.[0];
      return exit&&permits(state,exit,'out',packet)?hop(net,trip,id,exit,packet.destination,packet):null;
    }
    const route=bestRoute(net,id,packet.destination);
    if(!route)return null;
    const sent=from?translateOut(state,trip,id,from,route.port,packet):packet;
    if(from&&!permits(state,route.port,'out',sent))return null;
    if(route.port!=='tu0')return hop(net,trip,id,route.port,route.hop??packet.destination,sent);
    const other=acrossTunnel(net,id);
    if(!other)return null;
    trip.tunnel=[id,other];
    return enterRouter(net,trip,other,'tu0',sent);
  }
  const send=(net,trip,id,packet)=>net.nodes.get(id).kind==='router'?forward(net,trip,id,null,packet):fromHost(net,trip,id,packet);
  /* Andata e ritorno. allowed vale solo se il collegamento è anche stabile. */
  function exchange(net,from,destination,service,origin){
    const node=net.nodes.get(from),six=destination.includes(':'),protocol=protocols[service]??'tcp';
    let source=origin??(six?node.ip6:isHost(node)?hostInfo(net,from).ip:null);
    if(!source&&!six&&node.kind==='router'){
      const exit=bestRoute(net,from,destination);
      source=exit?.port==='tu0'?stateOf(net,from).tunnel.ip:stateOf(net,from).ifs[exit?.port]?.ip;
    }
    const offers=(target,port)=>protocol==='icmp'||(service==='dhcp'?target.kind==='router':service==='dns'?Boolean(stateOf(net,target.id).records)&&!stateOf(net,target.id).dnsOff:(target.services??[]).some(name=>servicePorts[name]===port));
    if(!source)return {allowed:false,path:[]};
    if(destination===source||(six&&same6(source,destination)))return {allowed:offers(node,servicePorts[service]),answered:true,target:node,ttl:128,path:[]};
    const trip={hops:0,path:[],sessions:[]};
    const arrived=send(net,trip,from,{source,destination,protocol,port:servicePorts[service],six});
    const target=arrived&&net.nodes.get(arrived.node),path=[...trip.path],translation=trip.translation;
    if(!arrived||!offers(target,arrived.packet.port))return {allowed:false,target,path,delivered:Boolean(arrived)};
    trip.hops=0;
    const {packet}=arrived;
    const back=send(net,trip,arrived.node,{source:packet.destination,destination:packet.source,protocol,port:49152,reply:true,six});
    const answered=back?.node===from&&(six?same6(back.packet.source,destination):back.packet.source===destination&&back.packet.destination===source);
    const lossy=Boolean(trip.storm||trip.clash||trip.radio);
    return {allowed:answered&&!lossy,answered,lossy,delivered:true,target,path,translation:answered?translation:undefined,sessions:trip.sessions,tunnel:trip.tunnel,
      ttl:answered?(target.kind==='router'?255:128)-trip.hops:null,lost:answered&&lossy?(trip.storm?[0,1,3]:[1,2]):undefined};
  }

  /* Nomi */
  function resolve(net,from,name){
    const {dns}=net.nodes.get(from).ip6&&!stateOf(net,from).ip?net.nodes.get(from):hostInfo(net,from);
    if(!dns)return {timeout:true};
    const reply=exchange(net,from,dns,'dns');
    if(!reply.allowed)return {timeout:true,dns};
    const {records}=stateOf(net,reply.target.id);
    return {dns,address:root.RZAppServices.resolveRecords(records,name),address6:records.find(record=>record.name===name&&record.type==='AAAA')?.value};
  }
  // Un dispositivo con il solo IPv6 usa il record AAAA, gli altri quello IPv4.
  const isAddress=text=>ipNumber(text)!==null||(text.includes(':')&&v6.parse(text)!==null);
  function lookup(lab,scenario,from,name){
    const net=open(lab,scenario),answer=resolve(net,from,name);
    return {...answer,address:stateOf(net,from).ip===null?answer.address6:answer.address};
  }
  const observationKey=(from,service,to)=>[from,service,to].join(' ');
  function probe(lab,scenario,from,address,service,typed=address,record=true){
    const net=open(lab,scenario),result=exchange(net,from,address,service);
    if(record){
      for(const to of new Set([address,typed]))lab.observed[observationKey(from,service,to)]=result.allowed;
      if(result.answered){
        for(const session of result.sessions??[]){
          const inner=hosts(scenario).find(({id})=>hostInfo(net,id).ip===session.local),own=hostInfo(net,from);
          nat.addTranslation(stateOf(net,session.router),{id:from,ip:own.ip},address,service,{device:{id:inner?.id??from,ip:session.local},global:session.global,shared:session.shared,inbound:session.inbound});
        }
        for(const id of result.tunnel??[]){
          const state=stateOf(net,id);
          state.capture=[...state.capture,{secret:Boolean(state.tunnel.profile)}].slice(-60);
        }
      }
    }
    return result;
  }

  /* Collaudo */
  function targetOf(net,from,to){
    if(net.nodes.has(to))return net.nodes.get(to).kind==='router'?null:hostInfo(net,to).ip??net.nodes.get(to).ip6;
    return isAddress(to)?to:lookup(net.lab,net.scenario,from,to).address;
  }
  // Domande sulla rete usate dai controlli delle missioni: guardano la configurazione, non il modo in cui è scritta.
  function questions(net){
    const can=(from,service,to)=>{
      const address=targetOf(net,from,to);
      return Boolean(address)&&exchange(net,from,address,service).allowed;
    };
    const vlanOf=id=>{
      const peer=net.peers.get(id+':')[0],state=stateOf(net,peer.node);
      return net.nodes.get(peer.node).kind==='switch'&&!state.ports[peer.port].off?state.ports[peer.port].access:null;
    };
    return {can,vlanOf,state:id=>stateOf(net,id),info:id=>hostInfo(net,id),isExcluded:(id,ip)=>isExcluded(stateOf(net,id),ipNumber(ip)),
      protects:(vlan,cables)=>!spanning(net,vlan).storm&&linkedSwitches(net).filter(ends=>ends.every(({node,port})=>carries(stateOf(net,node),port,vlan))).length>=cables,
      permits:(id,port,direction,packet)=>permits(stateOf(net,id),port,direction,packet),negotiated:id=>negotiated(net,id),
      saved:id=>stateOf(net,id).startup===fingerprint(configurationOf(stateOf(net,id)))};
  }
  function results(lab,scenario){
    const net=open(lab,scenario),ask=questions(net);
    return scenario.checks.map(({label,instruction,tries=[],state})=>{
      const tried=tries.every(([from,service,to,allowed=true])=>{
        const address=targetOf(net,from,to),key=net.nodes.has(to)?address:to;
        return lab.observed[observationKey(from,service,key)]===allowed&&(address?exchange(net,from,address,service).allowed:false)===allowed;
      });
      return [tried&&(!state||Boolean(state(ask))),label,instruction??label];
    });
  }

  /* Comandi comuni */
  const mac=(net,id)=>{
    const {mac:own}=net.nodes.get(id),index=net.scenario.nodes.findIndex(node=>node.id===id);
    return own??'0200.0000.'+(0x5a10+index*7).toString(16).padStart(4,'0');
  };
  const refusedConfiguration=(session,command)=>/^show (?:running|startup)-config$/.test(command)&&session.mode==='user'
    ?`% Digita prima enable: ${command} richiede la modalità privilegiata.`:null;
  function readLine(session,input,modes){
    const configMode=modes.includes(session.mode),raw=root.ReteZeroCli.normalize(input,configMode),text=raw.toLowerCase();
    return {configMode,raw,text,command:configMode?text.replace(/^do /,''):text};
  }
  function move(session,text,parents){
    const configMode=!['user','exec'].includes(session.mode);
    if(text==='enable'&&session.mode==='user')session.mode='exec';
    else if(text==='disable'&&session.mode==='exec')session.mode='user';
    else if(text==='configure terminal'&&session.mode==='exec')session.mode='global';
    else if(text==='end'&&configMode)session.mode='exec';
    else if(text==='exit')session.mode=({global:'exec',exec:'user',user:'user'})[session.mode]??(parents.includes(session.mode)?'global':'user');
    else return false;
    delete session.range;
    return true;
  }
  const fingerprint=value=>JSON.stringify(value);
  const configurationOf=({observed,translations,nextPort,capture,startup,reloads,survey,lease,...state})=>state;
  const saveStartup=state=>{state.startup=fingerprint(configurationOf(state));};
  // Esegue un comando e, se la configurazione è cambiata, fa ripetere le prove.
  function run(command){
    return (lab,scenario,node,session,input,readOnly=false)=>{
      const net=open(lab,scenario),before=fingerprint(configurationOf(lab.devices[node.id]));
      const reply=command(net,node,session,input,readOnly);
      if(!readOnly&&fingerprint(configurationOf(lab.devices[node.id]))!==before)changed(net);
      return reply;
    };
  }

  /* Switch */
  const switchPrompt=(session,name)=>name+({user:'>',exec:'#',global:'(config)#',interface:session.range?'(config-if-range)#':'(config-if)#',vlan:'(config-vlan)#'}[session.mode]??'>');
  const numbers=list=>[...list].map(Number).sort((a,b)=>a-b);
  const trunkVlans=({allowed})=>allowed?numbers(allowed).join(',')||'none':'1-4094';
  const showVlans=(state,ports)=>['VLAN Name                             Status    Ports','---- -------------------------------- --------- -------------------------------',
    ...numbers(Object.keys(state.vlans)).map(vlan=>`${String(vlan).padEnd(5)}${state.vlans[vlan].padEnd(33)}${'active'.padEnd(10)}${ports.filter(port=>state.ports[port].mode==='access'&&state.ports[port].access===vlan).map(shortName).join(', ')}`.trimEnd())].join('\n');
  function showTrunks(net,id,state,ports){
    const trunks=ports.filter(port=>net.peers.has(id+':'+port)&&state.ports[port].mode==='trunk'&&!state.ports[port].off);
    if(!trunks.length)return '';
    const active=port=>numbers(Object.keys(state.vlans)).filter(vlan=>carries(state,port,vlan));
    return ['Port        Mode             Encapsulation  Status        Native vlan',...trunks.map(port=>`${shortName(port).padEnd(12)}on               802.1q         trunking      ${state.ports[port].native}`),'',
      'Port        Vlans allowed on trunk',...trunks.map(port=>shortName(port).padEnd(12)+trunkVlans(state.ports[port])),'',
      'Port        Vlans allowed and active in management domain',...trunks.map(port=>shortName(port).padEnd(12)+(active(port).join(',')||'none')),'',
      'Port        Vlans in spanning tree forwarding state and not pruned',...trunks.map(port=>shortName(port).padEnd(12)+(active(port).filter(vlan=>!spanning(net,vlan).blocked.has(id+':'+port)).join(',')||'none'))].join('\n');
  }
  function showPorts(net,id,state,ports){
    const row=(port,{off,mode,access})=>shortName(port).padEnd(29)+(off?'disabled':net.peers.has(id+':'+port)?'connected':'notconnect').padEnd(13)+String(mode==='trunk'?'trunk':access).padEnd(11)+(port.startsWith('gi')?'a-full  a-1000 10/100/1000BaseTX':'a-full  a-100 10/100BaseTX');
    return ['Port      Name               Status       Vlan       Duplex  Speed Type',...ports.map(port=>row(port,state.ports[port]))].join('\n');
  }
  function showSpanning(net,id,state,ports,wanted){
    const list=numbers(Object.keys(state.vlans)).filter(vlan=>wanted?vlan===wanted:ports.some(port=>carries(state,port,vlan)));
    return list.map(vlan=>{
      const tree=spanning(net,vlan),title='VLAN'+String(vlan).padStart(4,'0');
      if(!state.vlans[vlan]||!tree.protects(id))return `Spanning tree instance(s) for vlan ${vlan} does not exist.`;
      const first=tree.root===id;
      return [title,'  Spanning tree enabled protocol rstp',`  Root ID    Address     ${mac(net,tree.root)}`,...(first?['             This bridge is the root']:[`             Port        ${shortName(tree.rootPorts.get(id)??ports.at(-1))}`]),
        `  Bridge ID  Address     ${mac(net,id)}`,'','Interface           Role Sts Cost      Type','------------------- ---- --- --------- ----------------',
        ...ports.filter(port=>carries(state,port,vlan)).map(port=>{
          const blocked=tree.blocked.has(id+':'+port),uplink=net.peers.get(id+':'+port).some(({node})=>net.nodes.get(node).kind==='switch');
          return port.replace(/^\w/,letter=>letter.toUpperCase()).padEnd(20)+(blocked?'Altn BLK ':!first&&tree.rootPorts.get(id)===port?'Root FWD ':'Desg FWD ')+(port.startsWith('gi')?'4':'19').padEnd(10)+(uplink?'P2p':'P2p Edge');
        })].join('\n');
    }).join('\n\n')||`Spanning tree instance(s) for vlan ${wanted} does not exist.`;
  }
  function showMacs(net,id,state,ports){
    const rows=numbers(Object.keys(state.vlans)).flatMap(vlan=>ports.filter(port=>carries(state,port,vlan)&&!spanning(net,vlan).blocked.has(id+':'+port))
      .flatMap(port=>[...new Set(segment(net,id,port,{},vlan).map(({node})=>node))].map(node=>`${String(vlan).padStart(4)}    ${mac(net,node)}    DYNAMIC     ${shortName(port)}`)));
    return ['          Mac Address Table','-------------------------------------------','','Vlan    Mac Address       Type        Ports','----    -----------       --------    -----',...new Set(rows)].join('\n');
  }
  function switchConfiguration(node,state,ports){
    return ['Building configuration...','!','hostname '+node.name,'!','spanning-tree mode rapid-pvst',...numbers(state.stpOff).map(vlan=>'no spanning-tree vlan '+vlan),'!',
      ...numbers(Object.keys(state.vlans)).filter(vlan=>vlan!==1).flatMap(vlan=>['vlan '+vlan,' name '+state.vlans[vlan],'!']),
      ...ports.flatMap(port=>{
        const {mode,access,allowed,native,off}=state.ports[port];
        return ['interface '+longName(port),...(mode==='access'?[...(access===1?[]:[' switchport access vlan '+access])]
          :[...(native===1?[]:[' switchport trunk native vlan '+native]),...(allowed?[' switchport trunk allowed vlan '+trunkVlans({allowed})]:[])]),' switchport mode '+mode,...(off?[' shutdown']:[]),'!'];
      }),'end'].join('\n');
  }
  function configureSwitchPort(net,node,state,ports,text){
    const vlan=text.match(/^switchport access vlan (\d+)$/),allowed=text.match(/^switchport trunk allowed vlan (?:(add|remove) )?([\d,-]+|all|none)$/),native=text.match(/^switchport trunk native vlan (\d+)$/);
    const each=change=>{for(const port of ports)change(state.ports[port]);return '';};
    if(/^(?:no )?shutdown$/.test(text))return each(port=>{port.off=text==='shutdown';});
    if(text==='switchport mode access')return each(port=>{port.mode='access';});
    if(text==='switchport mode trunk'){
      if(ports.some(port=>(net.peers.get(node.id+':'+port)??[]).some(peer=>isHost(net.nodes.get(peer.node)))))return '% A questa porta è collegato un PC: usa la modalità access.';
      return each(port=>{port.mode='trunk';});
    }
    if(vlan||native){
      const id=Number((vlan??native)[1]);
      if(id<1||id>4094)return '% Numero di VLAN non valido.';
      if(native)return each(port=>{port.native=id;});
      return state.vlans[id]?each(port=>{port.access=id;}):'% Crea prima la VLAN su questo switch.';
    }
    if(/^no switchport access vlan(?: \d+)?$/.test(text))return each(port=>{port.access=1;});
    if(/^no switchport trunk allowed vlan/.test(text))return each(port=>{port.allowed=null;});
    if(!allowed)return unknown;
    const all=Array.from({length:4094},(_,index)=>index+1);
    const ids=allowed[2]==='all'?all:allowed[2]==='none'?[]:allowed[2].split(',').flatMap(part=>{
      const [first,last=first]=part.split('-').map(Number);
      return first>=1&&last<=4094&&last>=first?all.slice(first-1,last):[NaN];
    });
    if(ids.some(Number.isNaN))return '% Elenco di VLAN non valido.';
    return each(port=>{
      const current=port.allowed??all;
      const next=allowed[1]==='add'?[...new Set([...current,...ids])]:allowed[1]==='remove'?current.filter(id=>!ids.includes(id)):[...new Set(ids)];
      port.allowed=next.length===4094?null:next;
    });
  }
  function switchCommand(net,node,session,input,readOnly=false){
    const state=stateOf(net,node.id),ports=Object.keys(state.ports).sort(byPort);
    const {configMode,raw,text,command}=readLine(session,input,['global','interface','vlan']);
    if(move(session,text,['interface','vlan']))return '';
    const refused=refusedConfiguration(session,command);
    if(refused)return refused;
    if(command==='show running-config')return switchConfiguration(node,state,ports);
    if(/^show vlan(?: brief)?$/.test(command))return showVlans(state,ports);
    if(command==='show interfaces trunk')return showTrunks(net,node.id,state,ports);
    if(command==='show interfaces status')return showPorts(net,node.id,state,ports);
    if(/^show mac(?:-address-table)?(?: a[a-z-]*)?$/.test(command))return showMacs(net,node.id,state,net.ports.get(node.id));
    const tree=command.match(/^show spanning-tree(?: vlan (\d+))?$/);
    if(tree)return showSpanning(net,node.id,state,net.ports.get(node.id),Number(tree[1])||undefined);
    if(configMode&&/^interface /.test(text)){
      const type=/^interface range (fa|gi)/.exec(text)?.[1];
      if(/^interface range/.test(text)){
        const range=type?root.ReteZeroCli.portRange(text,ports.filter(port=>port.startsWith(type)).map(port=>Number(port.split('/')[1])),type):[];
        if(!range?.length)return root.ReteZeroCli.invalidRange;
        Object.assign(session,{mode:'interface',range:range.map(number=>type+'0/'+number)});
        return '';
      }
      const port=text.slice(10);
      if(!state.ports[port])return '% Invalid interface type and number';
      Object.assign(session,{mode:'interface',port});
      delete session.range;
      return '';
    }
    if(readOnly)return locked;
    if(!configMode)return unknown;
    const vlan=text.match(/^(no )?vlan (\d+)$/),spanningVlan=text.match(/^(no )?spanning-tree vlan (\d+)$/);
    if(vlan){
      const id=Number(vlan[2]);
      if(id<1||id>4094)return '% Numero di VLAN non valido.';
      if(vlan[1]){
        if(id===1)return '% VLAN 1 may not be deleted.';
        delete state.vlans[id];
        if(session.mode==='vlan'&&session.vlan===id)session.mode='global';
      }else{
        state.vlans[id]??='VLAN'+String(id).padStart(4,'0');
        Object.assign(session,{mode:'vlan',vlan:id});
      }
      return '';
    }
    if(spanningVlan){
      const id=Number(spanningVlan[2]);
      if(id<1||id>4094)return '% Numero di VLAN non valido.';
      state.stpOff=state.stpOff.filter(item=>item!==id);
      if(spanningVlan[1])state.stpOff.push(id);
      session.mode='global';
      return '';
    }
    if(session.mode==='vlan'){
      const name=raw.match(/^name (\S{1,32})$/)?.[1];
      if(!name)return unknown;
      if(session.vlan===1)return '% VLAN 1 may not be modified.';
      state.vlans[session.vlan]=name;
      return '';
    }
    return session.mode==='interface'?configureSwitchPort(net,node,state,session.range??[session.port],text):unknown;
  }

  /* Router */
  const routerPrompt=(session,name)=>name+({pool:'(dhcp-config)#',rip:'(config-router)#',acl6:'(config-ipv6-acl)#',...vpn.submodes}[session.mode]
    ??(session.mode==='interface'&&session.port?.includes('.')?'(config-subif)#':null)??acl.routerPrompt(session,''));
  const wanOf=state=>state.ifs[WAN]?.ip??Object.values(state.ifs).find(({ip})=>ip)?.ip??'0.0.0.0';
  // Forma dello scenario attesa dalle regole NAT e VPN dei capitoli precedenti: la porta verso Internet è la terza.
  function chapterView(net,node){
    const state=stateOf(net,node.id),faces=Object.entries(state.ifs).filter(([port])=>port!==WAN).map(([port,{ip}])=>({id:port,port,ip:ip??'0.0.0.0',gateway:ip??'0.0.0.0'}));
    while(faces.length<2)faces.push({id:'x'+faces.length,port:'x'+faces.length,ip:'0.0.0.0',gateway:'0.0.0.0'});
    const [first,second,...others]=faces;
    return {router:node.name,site:true,publicIp:wanOf(state),devices:[first,second,{id:WAN,port:WAN,ip:'0.0.0.0',routerIp:wanOf(state),gateway:wanOf(state)},...others]};
  }
  const statusOf=(net,id,port)=>portUp(net,id,port)?['up','up']:['administratively down','down'];
  const tunnelStatus=(net,id)=>stateOf(net,id).tunnel.on?['up',tunnelUp(net,id)?'up':'down']:['administratively down','down'];
  const facesOf=state=>Object.entries(state.ifs).sort(([a],[b])=>byPort(a,b));
  function showInterfaces(net,id){
    const state=stateOf(net,id),row=(name,ip,[status,protocol])=>name.padEnd(23)+(ip??'unassigned').padEnd(16)+'YES '+(ip?'manual':'unset').padEnd(7)+status.padEnd(22)+protocol;
    return ['Interface              IP-Address      OK? Method Status                Protocol',...facesOf(state).map(([port,{ip}])=>row(longName(port),ip,statusOf(net,id,port))),
      ...(state.tunnel?[row('Tunnel0',state.tunnel.ip,tunnelStatus(net,id))]:[])].join('\n');
  }
  function showInterface(net,id,port){
    const state=stateOf(net,id),tunnel=port==='tu0'?state.tunnel:null,face=tunnel??state.ifs[port];
    if(!face)return '% Interfaccia non presente.';
    const [status,protocol]=tunnel?tunnelStatus(net,id):statusOf(net,id,port),list=state.bindings[port]??{};
    return [`${longName(port)} is ${status}, line protocol is ${protocol}`,face.ip?`  Internet address is ${face.ip}/${bitsOf(face.mask)}`:'  Internet protocol processing disabled',
      ...(tunnel?[`  Tunnel source ${tunnel.source??'UNKNOWN'}, destination ${tunnel.destination??'UNKNOWN'}`,...(tunnel.profile?[`  Tunnel protection via IPSec (profile "${tunnel.profile}")`]:[])]:[]),
      ...(face.helper?['  Helper address is '+face.helper]:[]),`  Outgoing access list is ${list.out??'not set'}`,`  Inbound  access list is ${list.in??'not set'}`].join('\n');
  }
  function showRoutes(net,id){
    const last=bestRoute(net,id,'0.0.0.0');
    const line=({code,net:target,mask,port,hop,distance,metric})=>`${code}${bitsOf(mask)===0?'*':' '}   ${target}/${bitsOf(mask)} `+(hop?`[${distance}/${metric??0}] via ${hop}${code==='R'?', '+longName(port):''}`:'is directly connected, '+longName(port));
    return ['Codes: C - connected, S - static, R - RIP','',last&&bitsOf(last.mask)===0?`Gateway of last resort is ${last.hop} to network 0.0.0.0`:'Gateway of last resort is not set','',...routesOf(net,id).map(line)].join('\n');
  }
  function routerConfiguration(node,state){
    const rest=port=>[...(state.sides[port]?[' ip nat '+state.sides[port]]:[]),...Object.entries(state.bindings[port]??{}).map(([direction,id])=>` ip access-group ${id} ${direction}`),
      ...Object.entries(state.bindings6[port]??{}).map(([direction,name])=>` ipv6 traffic-filter ${name} ${direction}`)];
    const tunnel=vpn.tunnelLines(state);
    return ['Building configuration...','!','hostname '+node.name,'!',
      ...state.excluded.map(([first,last])=>`ip dhcp excluded-address ${first}${first===last?'':' '+last}`),
      ...state.dhcp.flatMap(({name,network,mask,gateway,dns})=>['ip dhcp pool '+name,...(network?[` network ${network} ${mask}`]:[]),...(gateway?[' default-router '+gateway]:[]),...(dns?[' dns-server '+dns]:[]),'!']),
      ...vpn.cryptoLines(state),'!',...(tunnel.length?[...tunnel.slice(0,-1),...rest('tu0'),'!']:[]),
      ...facesOf(state).flatMap(([port,{vlan,ip,mask,helper,ip6,off}])=>['interface '+longName(port),...(vlan?[' encapsulation dot1Q '+vlan]:[]),ip?` ip address ${ip} ${mask}`:' no ip address',
        ...(helper?[' ip helper-address '+helper]:[]),...(ip6?[' ipv6 address '+ip6+'/64']:[]),...rest(port),...(off?[' shutdown']:[]),'!']),
      ...(state.rip?['router rip',...(state.rip.version?[' version '+state.rip.version]:[]),...state.rip.networks.map(network=>' network '+network),...(state.rip.noSummary?[' no auto-summary']:[]),'!']:[]),
      ...state.pats.map(nat.patText),...state.statics.map(nat.staticText),
      ...state.routes.map(({net,mask,hop})=>`ip route ${net} ${mask} ${hop==='tu0'?'Tunnel0':hop}`),'!',
      ...Object.entries(state.lists).flatMap(([id,rules])=>rules.map(rule=>`access-list ${id} ${rule.text}`)),
      ...Object.entries(state.lists6).flatMap(([name,rules])=>['ipv6 access-list '+name,...rules.map(rule=>' '+rule.text)]),'!','end'].join('\n');
  }
  const showBindings=net=>['IP address       Client-ID/              Type','                 Hardware address',
    ...hosts(net.scenario).filter(({id})=>stateOf(net,id).lease&&!stateOf(net,id).lease.rogue).map(({id})=>stateOf(net,id).lease.ip.padEnd(17)+mac(net,id).padEnd(24)+'Automatic')].join('\n');
  function showPools(net,state){
    return state.dhcp.map(({name,network,mask})=>{
      if(!network)return `Pool ${name} :\n Total addresses                : 0`;
      const base=ipNumber(network),last=(base|~ipNumber(mask))>>>0,total=last-base-1;
      let excluded=0;
      for(let ip=base+1;ip<last;ip++)if(isExcluded(state,ip))excluded++;
      const leased=hosts(net.scenario).filter(({id})=>stateOf(net,id).lease&&together(stateOf(net,id).lease.ip,network,mask)).length;
      return [`Pool ${name} :`,' Total addresses                : '+total,' Leased addresses               : '+leased,' Excluded addresses             : '+excluded,
        ` IP address range               : ${ipText(base+1)} - ${ipText(last-1)}`].join('\n');
    }).join('\n\n');
  }
  const showLists6=state=>Object.entries(state.lists6).map(([name,rules])=>['IPv6 access list '+name,...rules.map((rule,index)=>`    ${rule.text} sequence ${(index+1)*10}`)].join('\n')).join('\n');
  function configureFace(net,node,state,port,text){
    const face=state.ifs[port],tag=text.match(/^encapsulation dot1q (\d+)$/),address=text.match(/^ip address (\S+) (\S+)$/),helper=text.match(/^(no )?ip helper-address(?: (\S+))?$/),
      six=text.match(/^(no )?ipv6 address ([0-9a-f:]+)\/64$/),filter=text.match(/^(no )?ipv6 traffic-filter (\S+) (in|out)$/);
    if(tag&&port.includes('.')){
      const vlan=Number(tag[1]);
      if(vlan<1||vlan>4094)return '% Numero di VLAN non valido.';
      if(Object.entries(state.ifs).some(([other,{vlan:used}])=>other!==port&&baseOf(other)===baseOf(port)&&used===vlan))return '% VLAN già usata da un’altra sottointerfaccia.';
      face.vlan=vlan;
    }else if(address){
      const [ip,mask]=address.slice(1).map(ipNumber);
      if(ip===null||!validMask(mask))return '% Indirizzo o maschera non validi.';
      if((ip&~mask)===0||((ip|mask)>>>0)===0xffffffff)return `% Bad mask /${bitsOf(ipText(mask))} for address ${ipText(ip)}`;
      if(port.includes('.')&&!face.vlan)return '% Imposta prima il tag con encapsulation dot1Q.';
      const overlap=Object.entries(state.ifs).find(([other,item])=>other!==port&&item.ip&&(inside(ip,ipNumber(item.ip),mask)||inside(ip,ipNumber(item.ip),ipNumber(item.mask))));
      if(overlap)return `% ${ipText(ip&mask)} overlaps with ${longName(overlap[0])}`;
      Object.assign(face,{ip:ipText(ip),mask:ipText(mask)});
    }else if(/^no ip address(?: |$)/.test(text)){delete face.ip;delete face.mask;}
    else if(/^(?:no )?shutdown$/.test(text))face.off=text==='shutdown';
    else if(helper){
      if(helper[1])delete face.helper;
      else if(!helper[2])return incomplete;
      else if(ipNumber(helper[2])===null)return '% Indirizzo o maschera non validi.';
      else face.helper=helper[2];
    }else if(six){
      if(v6.parse(six[2])===null)return '% Indirizzo o maschera non validi.';
      if(six[1])delete face.ip6;
      else face.ip6=six[2];
    }else if(filter)return bindList(state.bindings6,port,filter);
    else return null;
    return '';
  }
  function bindList(bindings,port,[,remove,id,direction]){
    const bound=bindings[port]??={};
    if(!remove)bound[direction]=id;
    else if(String(bound[direction])===String(id))delete bound[direction];
    else return '% La lista non è applicata in questa direzione.';
    return '';
  }
  function configurePool(pool,text){
    const [word,first,second,...extra]=text.split(' '),ip=ipNumber(first??'');
    if(extra.length||ip===null)return unknown;
    if(word==='network'){
      const mask=ipNumber(second??'');
      if(!validMask(mask)||(ip&~mask)!==0)return '% Indirizzo di rete o maschera non validi.';
      Object.assign(pool,{network:ipText(ip),mask:ipText(mask)});
    }else if(second===undefined&&(word==='default-router'||word==='dns-server'))pool[word==='dns-server'?'dns':'gateway']=ipText(ip);
    else return unknown;
    return '';
  }
  function configureDhcp(state,session,raw,text){
    const pool=raw.match(/^(no )?ip dhcp pool (\S{1,32})$/i),range=text.match(/^(no )?ip dhcp excluded-address (\S+)(?: (\S+))?$/);
    if(pool){
      const name=pool[2],index=state.dhcp.findIndex(item=>item.name===name);
      if(pool[1]){
        if(index<0)return '% Pool assente.';
        state.dhcp.splice(index,1);
        if(session.pool===name&&session.mode==='pool')session.mode='global';
      }else{
        if(index<0)state.dhcp.push({name});
        Object.assign(session,{mode:'pool',pool:name});
      }
      return '';
    }
    if(!range)return null;
    const [low,high]=[range[2],range[3]??range[2]].map(ipNumber);
    if(low===null||high===null||high<low)return '% Intervallo di esclusione non valido.';
    const same=([first,last])=>first===ipText(low)&&last===ipText(high);
    if(range[1]){
      if(!state.excluded.some(same))return '% Intervallo di esclusione assente.';
      state.excluded=state.excluded.filter(item=>!same(item));
    }else if(!state.excluded.some(same))state.excluded.push([ipText(low),ipText(high)]);
    return '';
  }
  function configureRip(rip,text){
    const version=text.match(/^(no )?version ?([12])?$/),network=text.match(/^(no )?network (\S+)$/);
    if(version){
      if(!version[1]&&!version[2])return incomplete;
      if(version[1])delete rip.version;
      else rip.version=Number(version[2]);
    }else if(/^(?:no )?auto-summary$/.test(text))rip.noSummary=text.startsWith('no ');
    else if(network){
      if(ipNumber(network[2])===null)return '% Indirizzo o maschera non validi.';
      const major=classful(network[2]).net;
      rip.networks=rip.networks.filter(item=>item!==major);
      if(!network[1])rip.networks.push(major);
    }else return null;
    return '';
  }
  function configureList6(state,session,text){
    const [,remove,line]=text.match(/^(no )?((?:permit|deny) .+)$/)??[];
    if(!line)return null;
    const words=line.split(' '),action=words.shift(),protocol=words.shift();
    const address=()=>{
      const word=words.shift();
      if(word==='any')return 'any';
      const value=word==='host'?words.shift():word;
      return value&&(word==='host'?v6.parse(value)!==null:v6.parsePrefix(value))?value:null;
    };
    const source=address(),destination=address();
    let port;
    if(words[0]==='eq'&&['tcp','udp'].includes(protocol)){
      words.shift();
      const value=words.shift();
      port=({...servicePorts,www:80,domain:53,ssh:22,telnet:23})[value]??Number(value);
    }
    if(!['ipv6','icmp','tcp','udp'].includes(protocol)||!source||!destination||words.length||(port!==undefined&&!(port>0&&port<65536)))return '% Regola non valida. Controlla protocollo, indirizzi e porta.';
    const rules=state.lists6[session.list],index=rules.findIndex(rule=>rule.text===line);
    if(remove){
      if(index<0)return '% Regola non trovata.';
      rules.splice(index,1);
    }else if(index<0)rules.push({text:line,action,protocol,source,destination,...(port===undefined?{}:{port})});
    return '';
  }
  const routerModes=['global','interface','pool','rip','acl6',...Object.keys(vpn.submodes)];
  function inspectRouter(net,node,session,command){
    const {id}=node,state=stateOf(net,id),view=()=>({...chapterView(net,node),far:farSide(net,id)});
    if(command==='show running-config')return routerConfiguration(node,state);
    if(command==='show startup-config')return state.startup?routerConfiguration(node,JSON.parse(state.startup)).replace('Building configuration...','Using startup configuration'):'startup-config is not present';
    if(command==='show ip interface brief')return showInterfaces(net,id);
    const face=command.match(/^show (?:ip )?interfaces? ((?:gi|tu)[\d/.]+)$/);
    if(face)return showInterface(net,id,face[1]);
    if(command==='show ip interface')return [...facesOf(state).map(([port])=>port),...(state.tunnel?['tu0']:[])].map(port=>showInterface(net,id,port)).join('\n');
    if(command==='show ip dhcp binding')return showBindings(net);
    if(command==='show ip dhcp pool')return showPools(net,state);
    if(command==='show ip route')return showRoutes(net,id);
    if(command==='show ip protocols')return state.rip?['Routing Protocol is "rip"',`  Default version control: send version ${state.rip.version??1}, receive ${state.rip.version?'version '+state.rip.version:'any version'}`,
      `  Automatic network summarization is ${state.rip.noSummary?'not ':''}in effect`,'  Routing for Networks:',...state.rip.networks.map(network=>'    '+network)].join('\n'):'';
    if(/^show ipv6 access-lists?$/.test(command))return showLists6(state);
    if(command==='show ipv6 interface brief')return facesOf(state).map(([port,{ip6}])=>`${longName(port).padEnd(27)}[${statusOf(net,id,port).join('/')}]\n    ${ip6?ip6.toUpperCase():'unassigned'}`).join('\n');
    if(command==='show crypto isakmp policy')return vpn.showPolicies(state);
    if(command==='show crypto isakmp sa')return vpn.showIsakmp(state,view());
    if(command==='show crypto ipsec sa')return vpn.showIpsec(state,view());
    if(command==='show crypto session')return ['Crypto session current status',...(state.tunnel?.on&&state.tunnel.profile&&state.tunnel.destination
      ?['','Interface: Tunnel0','Session status: '+(negotiated(net,id)?'UP-ACTIVE':'DOWN-NEGOTIATING'),`Peer: ${state.tunnel.destination} port 500`]:[])].join('\n');
    if(command==='show crypto ipsec transform-set')return Object.entries(state.sets).map(([name,value])=>`Transform set ${name}: { ${value} }`).join('\n');
    return null;
  }
  // Valori dell’altro router, nella forma usata dal capitolo sulla VPN.
  function farSide(net,id){
    const other=tunnelPeer(net,id),state=other&&stateOf(net,other);
    if(!negotiated(net,id))return {};
    return {publicIp:sourceIp(state),policy:Object.values(stateOf(net,id).policies).find(policy=>Object.values(state.policies).some(item=>JSON.stringify(Object.entries(item).sort())===JSON.stringify(Object.entries(policy).sort()))),
      key:keyFor(stateOf(net,id),sourceIp(state)),transform:state.sets[state.profiles[state.tunnel.profile]]};
  }
  function pingFromRouter(net,id,ip){
    if(ipNumber(ip)===null)return '% Unrecognized host or address, or protocol not running.';
    const state=stateOf(net,id),own=Object.entries(state.ifs).some(([port,face])=>face.ip===ip&&portUp(net,id,port)),{answered,lossy}=own?{answered:true}:exchange(net,id,ip,'icmp');
    return [`Sending 5, 100-byte ICMP Echos to ${ip}, timeout is 2 seconds:`,!answered?'.....':lossy?'!..!.':'!!!!!',
      answered?`Success rate is ${lossy?'40 percent (2/5)':'100 percent (5/5)'}, round-trip min/avg/max = 1/2/4 ms`:'Success rate is 0 percent (0/5)'].join('\n');
  }
  function routerCommand(net,node,session,input,readOnly=false){
    const {id}=node,state=stateOf(net,id);
    const {configMode,raw,text,command}=readLine(session,input,routerModes);
    const allowedHere=!configMode||command!==text;
    if(move(session,text,routerModes.filter(mode=>mode!=='global')))return '';
    const refused=refusedConfiguration(session,command);
    if(refused)return refused;
    const shown=inspectRouter(net,node,session,command);
    if(shown!==null)return shown;
    const ping=command.match(/^ping (\S+)$/);
    if(ping&&allowedHere)return pingFromRouter(net,id,ping[1]);
    if(/^(?:copy running-config startup-config|write(?: memory)?)$/.test(command)&&allowedHere&&session.mode!=='user'){
      if(readOnly)return locked;
      saveStartup(state);
      return 'Building configuration...\n[OK]';
    }
    if(command==='reload'&&allowedHere&&session.mode!=='user'){
      if(readOnly)return locked;
      net.lab.devices[id]={...JSON.parse(state.startup),startup:state.startup,observed:{},translations:[],nextPort:{},capture:[],reloads:(state.reloads??0)+1};
      Object.assign(session,{mode:'user'});
      changed(net);
      return 'System Bootstrap\nRestarting system ...\nLoading startup-config ... [OK]\n\nPress RETURN to get started.';
    }
    const name=configMode?text.match(/^interface ((?:gi0\/\d+(?:\.\d+)?)|tu\d+)$/)?.[1]:null;
    if(name){
      if(name.startsWith('tu')){
        if(name!=='tu0')return '% In questo laboratorio usa il tunnel 0.';
        if(!state.tunnel){
          if(readOnly)return locked;
          state.tunnel={ip:null,mask:null,source:null,destination:null,on:true,mode:'gre ip',profile:null};
        }
      }else if(!state.ifs[baseOf(name)])return '% Invalid interface type and number';
      else if(!state.ifs[name]){
        if(readOnly)return locked;
        state.ifs[name]={off:false};
      }
      Object.assign(session,{mode:'interface',port:name});
      return '';
    }
    if(/^interface /.test(text)&&configMode)return /range/.test(text)?root.ReteZeroCli.invalidRange:'% Invalid interface type and number';
    if(readOnly){
      if(!/^show |^(?:configure|clear)/.test(command))return locked;
    }else if(configMode){
      const reply=configureRouter(net,node,session,raw,text);
      if(reply!==null)return reply;
    }
    if(!['user','exec','global','interface'].includes(session.mode)&&!command.startsWith('show '))return unknown;
    // Liste e traduzioni sono quelle dei capitoli su ACL e NAT.
    return nat.runRouter(state,chapterView(net,node),session,input,readOnly);
  }
  function configureRouter(net,node,session,raw,text){
    const state=stateOf(net,node.id),{mode}=session;
    const removed=text.match(/^no interface (gi0\/\d+\.\d+)$/)?.[1],group=text.match(/^(no )?ip access-group (\d+) (in|out)$/),list6=raw.match(/^(no )?ipv6 access-list (\S+)$/i);
    if(removed&&state.ifs[removed]){
      delete state.ifs[removed];delete state.sides[removed];delete state.bindings[removed];
      session.mode='global';
      return '';
    }
    const dhcp=configureDhcp(state,session,raw,text);
    if(dhcp!==null)return dhcp;
    if(/^(?:no )?router rip$/.test(text)){
      if(text.startsWith('no '))state.rip=null;
      else{
        state.rip??={networks:[],noSummary:false};
        session.mode='rip';
      }
      if(!state.rip&&session.mode==='rip')session.mode='global';
      return '';
    }
    if(list6){
      const label=list6[2].toUpperCase();
      if(list6[1]){
        delete state.lists6[label];
        if(session.mode==='acl6')session.mode='global';
      }else{
        state.lists6[label]??=[];
        Object.assign(session,{mode:'acl6',list:label});
      }
      return '';
    }
    if(mode==='pool'){
      const reply=configurePool(state.dhcp.find(({name})=>name===session.pool),text);
      if(reply!==unknown)return reply;
    }else if(mode==='rip'){
      const reply=configureRip(state.rip,text);
      if(reply!==null)return reply;
    }else if(mode==='acl6'){
      const reply=configureList6(state,session,text);
      if(reply!==null)return reply;
    }else if(mode==='interface'){
      if(group)return acl.listType(Number(group[2]))?bindList(state.bindings,session.port,[group[0],group[1],Number(group[2]),group[3]]):'% Numero ACL non valido.';
      const reply=session.port==='tu0'?state.tunnel&&vpn.configureTunnel(state,chapterView(net,node),raw,text):configureFace(net,node,state,session.port,text.replace(/(?<=ipv6 traffic-filter )\S+/,name=>name.toUpperCase()));
      if(typeof reply==='string')return reply;
    }else if(vpn.submodes[mode]){
      const reply=vpn.configureSubmode(state,session,raw,text);
      if(reply!==null)return reply;
    }
    // Un comando globale chiude la modalità aperta, come su un router vero.
    const reply=vpn.configureGlobal(state,chapterView(net,node),session,raw,text);
    if(reply===''&&session.mode===mode&&mode!=='global'&&!/^crypto (?:isakmp (?:policy|client)|ipsec )/.test(text))session.mode='global';
    if(reply!==null)return reply;
    if(/^(?:no )?access-list |^(?:no )?ip nat inside source /.test(text))session.mode='global';
    return null;
  }

  /* Access point */
  function accessPointCommand(net,node,session,input,readOnly=false){
    const state=stateOf(net,node.id),{command}=readLine(session,input,['global','ssid','interface']);
    const vlans=Object.fromEntries(node.networks.map(({vlan})=>[vlan,{net:node.manage.replace(/\d+$/,'')}]));
    if(command==='show dot11 associations'){
      const linked=node.networks.filter(({ssid})=>radioReady(state,node,ssid)).map(({ssid})=>[ssid,net.peers.get(node.id+':wifi/'+ssid)??[]]).filter(([,clients])=>clients.length);
      return linked.length?['802.11 Client Stations on Dot11Radio0:',...linked.flatMap(([ssid,clients])=>['',`SSID [${ssid}] :`,'','MAC Address    IP address      Name                 State',
        ...clients.map(({node:id})=>mac(net,id).padEnd(15)+(stateOf(net,id).lease?.ip??stateOf(net,id).ip??'0.0.0.0').padEnd(16)+net.nodes.get(id).name.padEnd(21)+'Assoc')])].join('\n'):'';
    }
    return wifi.runRouter(state,{router:node.name,site:true,vlans,manage:node.networks[0].vlan,neighbours:node.neighbours,devices:[],goal:''},session,input,readOnly);
  }

  /* PC e server */
  const pcHelp='Comandi disponibili: ipconfig, ping, tracert, curl, ftp, telnet, nslookup, arp -a.';
  function traceFrom(net,id,address){
    const {path,allowed}=exchange(net,id,address,'icmp'),lines=[`Tracing route to ${address} over a maximum of 30 hops:`,''];
    path.forEach(({router,port},index)=>{
      const face=port==='tu0'?stateOf(net,router).tunnel:stateOf(net,router).ifs[port],ip=face.ip;
      lines.push(`  ${index+1}   `+(ip&&exchange(net,id,ip,'icmp').answered?`1 ms      0 ms      1 ms      ${ip}`:'*         *         *         Request timed out.'));
    });
    const last=path.length+1;
    if(allowed&&!path.some(({router,port})=>stateOf(net,router).ifs[port]?.ip===address))lines.push(`  ${last}   1 ms      0 ms      1 ms      ${address}`);
    else if(!allowed)for(let extra=0;extra<3;extra++)lines.push(`  ${last+extra}   *         *         *         Request timed out.`);
    return [...lines,'',allowed?'Trace complete.':'Trace stopped: no reply.'].join('\n');
  }
  function runPc(lab,scenario,node,input,session,readOnly=false){
    const net=open(lab,scenario),state=stateOf(net,node.id),line=input.trim(),words=line.toLowerCase().split(/\s+/);
    if(words[0]==='ipconfig'&&words.length<=2&&(!words[1]||['/all','/renew','dhcp'].includes(words[1]))){
      const renew=['/renew','dhcp'].includes(words[1]);
      if(renew&&!state.dhcp)return 'Questo dispositivo usa un indirizzo fisso.';
      if(renew){
        renewLeases(net,node.id);
        lab.observed={};
        if(!state.lease)return 'DHCP request failed.\n\n'+formatHost(net,node,false);
      }
      return formatHost(net,node,words[1]==='/all');
    }
    if(words[0]==='arp'&&(words[1]==='-a'||!words[1])){
      const near=segment(net,node.id,'').map(({node:id,port})=>[net.nodes.get(id).kind==='router'?stateOf(net,id).ifs[port].ip:hostInfo(net,id).ip,id]).filter(([ip])=>ip&&!node.ip6&&together(ip,hostInfo(net,node.id).ip,hostInfo(net,node.id).mask));
      return near.length?['  Internet Address      Physical Address      Type',...near.map(([ip,id])=>'  '+ip.padEnd(22)+mac(net,id).padEnd(22)+'dynamic')].join('\n'):'No ARP Entries Found';
    }
    const trace=line.match(/^tracert (\S+)$/i),request=acl.readPcCommand(line),{command,port,host,service}=request;
    const find=name=>isAddress(name)?{address:name}:lookup(lab,scenario,node.id,name);
    if(command==='nslookup'&&host&&!port){
      const {dns,timeout,address6}=find(host),{address}=isAddress(host)?{}:resolve(net,node.id,host);
      const listed=address&&address6?address+'\n         '+address6:address??address6;
      return root.RZAppServices.formatNslookup(host,{address:listed},dns??'0.0.0.0',!timeout);
    }
    if(!/^(?:help|\?|ipconfig|ping|tracert|curl|ftp|telnet|nslookup)(?:\s|$)/i.test(line))return 'Comando non riconosciuto. '+pcHelp;
    if((!service||!host)&&!trace)return pcHelp;
    const target=trace?.[1]??host,{address:destination}=find(target);
    if(!destination)return service==='icmp'||trace?`Ping request could not find host ${target}. Please check the name and try again.`:`Impossibile trovare ${target}: il nome non ha un indirizzo.`;
    if(trace)return destination.includes(':')?'Usa ping per gli indirizzi IPv6.':traceFrom(net,node.id,destination);
    if(service==='icmp'){
      const observed=lab.observed,result=exchange(net,node.id,destination,'icmp');
      return {destination,ttl:result.ttl??null,lost:result.lost,packet:result.translation,record(){
        if(lab.observed===observed&&!readOnly)probe(lab,scenario,node.id,destination,'icmp',target);
      }};
    }
    const result=probe(lab,scenario,node.id,destination,service,target,!readOnly);
    return {message:acl.serviceReply(request,{...(result.target??{}),ip:destination},result.allowed),packet:result.translation};
  }
  function formatHost(net,node,details){
    const {ip,mask,gateway,dns,serverIp,automatic}=hostInfo(net,node.id);
    if(!ip)return ['FastEthernet0 Connection: (default port)','','  IPv6 Address....................: '+node.ip6+'/64','  Default Gateway.................: '+node.gateway6,...(details?['  DNS Servers.....................: '+node.dns]:[])].join('\n');
    return root.RZAppServices.formatIpconfig(ip,mask,gateway,details&&!automatic?dns:undefined)
      +(details?'\n  Physical Address................: '+mac(net,node.id)+(serverIp?'\n  DHCP Servers....................: '+serverIp:''):'');
  }
  // Modifica a mano l’indirizzo di un PC con configurazione fissa.
  function setAddress(lab,scenario,id,{ip,mask,gateway}){
    if([ip,mask,gateway].some(value=>ipNumber(value)===null)||!validMask(ipNumber(mask)))return 'Indirizzo, maschera o gateway non validi.';
    Object.assign(lab.devices[id],{ip,mask,gateway});
    changed(open(lab,scenario));
    return '';
  }
  const status=(lab,scenario,id)=>hostInfo(open(lab,scenario),id);
  const runners={switch:run(switchCommand),router:run(routerCommand),ap:run(accessPointCommand)};
  const execute=(lab,scenario,node,session,input,readOnly)=>(runners[node.kind]??runPc)(lab,scenario,node,session&&runners[node.kind]?session:input,runners[node.kind]?input:session,readOnly);
  const promptOf=(node,session)=>node.kind==='switch'?switchPrompt(session,node.name):node.kind==='router'?routerPrompt(session,node.name):node.kind==='ap'?wifi.routerPrompt(session,node.name):node.kind==='server'?'Server>':node.plain?node.name+'>':'C:\\>';
  root.RZRete={createLab,prepareLab,results,execute,promptOf,probe,lookup,status,setAddress,changed:(lab,scenario)=>changed(open(lab,scenario)),isHost,longName,WAN};
})(globalThis);
