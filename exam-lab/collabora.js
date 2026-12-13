'use strict';
// Local Yjs document. File identities survive a move, even during concurrent typing.
function pairDiff(a,b){
  let start=0,end=a.length,to=b.length;
  while(start<end&&a[start]===b[start])start++;
  while(end>start&&to>start&&a[end-1]===b[to-1]){end--;to--;}
  // Don't split UTF-16 surrogate pairs when changing an emoji.
  if(start&&/[\uD800-\uDBFF]/.test(a[start-1]))start--;
  if(end<a.length&&/[\uDC00-\uDFFF]/.test(a[end])){end++;to++;}
  return [start,end,b.slice(start,to)];
}
function pairDocument(receive,emit){
  const Y=ExamPair,doc=new Y.Doc(),paths=doc.getMap('paths'),texts=doc.getMap('texts'),info=doc.getMap('info');
  let ids=new Map();
  doc.on('update',(update,origin)=>{if(origin!=='peer')emit(update);});
  function sync(p){
    doc.transact(()=>{
      for(const [path,id] of ids){
        if(!Object.hasOwn(p.files,path)){paths.delete(id);texts.delete(id);ids.delete(path);}
      }
      for(const [path,value] of Object.entries(p.files)){
        if(!ids.has(path))ids.set(path,crypto.randomUUID());
        const id=ids.get(path);
        if(paths.get(id)!==path)paths.set(id,path);
        if(value===null)continue;
        if(!texts.has(id))texts.set(id,new Y.Text());
        const text=texts.get(id),old=text.toString();
        if(old===value)continue;
        const [start,end,insert]=pairDiff(old,value);
        if(end>start)text.delete(start,end-start);
        if(insert)text.insert(start,insert);
      }
      const main=ids.get(p.main)||'',order=p.order.map(path=>ids.get(path));
      if(info.get('main')!==main)info.set('main',main);
      if(JSON.stringify(order)!==JSON.stringify(info.get('order')))info.set('order',order);
      if(!info.has('name'))info.set('name',p.name);
    });
  }
  function apply(update){
    Y.applyUpdate(doc,update,'peer');
    const files=Object.create(null),next=new Map(),moves=new Map();
    if(paths.size>1000)throw Error();
    for(const [id,path] of paths){
      if(typeof path!=='string'||Object.hasOwn(files,path))throw Error();
      files[path]=texts.has(id)?texts.get(id).toString():null;
      next.set(path,id);
    }
    for(const [old,id] of ids)if(paths.has(id))moves.set(old,paths.get(id));
    ids=next;
    receive({files,moves,name:info.get('name'),main:paths.get(info.get('main'))||'',
      order:(info.get('order')||[]).map(id=>paths.get(id)).filter(Boolean)});
  }
  // Relative anchors follow the surrounding characters across concurrent edits.
  function anchor({path,index}){
    const text=texts.get(ids.get(path));
    return text?Y.createRelativePositionFromTypeIndex(text,index):null;
  }
  function locate(anchor){
    if(!anchor)return null;
    try{
      const pos=Y.createAbsolutePositionFromRelativePosition(Y.createRelativePositionFromJSON(anchor),doc);
      if(pos)for(const [id,text] of texts){
        if(pos.type===text&&paths.has(id))return {path:paths.get(id),index:pos.index};
      }
    }catch{/* Ignore malformed or obsolete presence data. */}
    return null;
  }
  return {sync,apply,anchor,locate,snapshot:()=>Y.encodeStateAsUpdate(doc),rename(from,to){
    if(to&&ids.has(from)){ids.set(to,ids.get(from));ids.delete(from);}
  }};
}

// Invitations bootstrap a private link per pair. Only the two endpoints
// receive the reconnect secret for their edge, inside the encrypted channel.
function startPair(options){
  const {receive,progress,ended,result,drawCursor,newCode,resume}=options;
  const links=new Map(),waiting=new Set(),claimed=new Set();
  const clean=s=>typeof s==='string'?s.trim().slice(0,20):'';
  const uid=()=>crypto.randomUUID();
  let self=resume?.self??(options.host?0:null),members=resume?.members??[
    {id:uid(),nick:clean(options.nick)},...Array(options.capacity).fill(null)
  ];
  let edges=resume?.edges||{},rev=resume?.rev||0,author=resume?.author??0;
  let leader=resume?.leader??0,stopped=false,peers=[],joining,initialized=self!==null;
  let code=resume?.code||options.code,expires=resume?.expires||Date.now()+600000;
  const model=pairDocument(receive,update=>{
    for(const link of links.values())link.send(update);
    if(joining)joining.send(update);
  });
  const encode=data=>{
    let s='';
    for(let i=0;i<data.length;i+=8192)s+=String.fromCharCode(...data.subarray(i,i+8192));
    return btoa(s);
  };
  if(resume)model.apply(Uint8Array.from(atob(resume.doc),c=>c.charCodeAt(0)));
  const live=i=>i===self||!!links.get(i)?.joined;
  const seats=()=>members.map((m,i)=>i).filter(i=>members[i]);
  const pending=()=>members.flatMap((m,i)=>m===null?[i]:[]);
  const edge=(a,b)=>[a,b].sort().join('-');
  const secret=(a,b)=>edges[edge(a,b)];
  function provision(slot){
    for(const i of seats())if(i!==slot)edges[edge(i,slot)]=uid()+uid();
  }
  function change(){rev++;author=self;}
  function stateFor(slot){
    const keys=Object.fromEntries(Object.entries(edges).filter(([k])=>k.split('-').includes(String(slot))));
    return {members,rev,author,leader,edges:keys,self:slot};
  }
  function checkpoint(){
    if(!initialized||stopped||!members[self])return false;
    return options.store({...stateFor(self),edges,code:leader===self?code:'',expires,doc:encode(model.snapshot())});
  }
  function render(){
    if(stopped||self===null)return;
    const list=members.flatMap((m,slot)=>m===false?[]:[{
      slot,occupied:!!m,online:live(slot),nick:m?.nick||'User '+(slot+1),
      anchor:links.get(slot)?.cursor()
    }]);
    peers=list.filter(m=>m.online&&m.slot!==self);
    const count=peers.length,admin=self===leader;
    const label=count?['','In coppia','In tre','In quattro'][count]:
      seats().length>1?'Riconnessione…':'In attesa';
    progress(label,count,admin&&pending().length?code:'',list,self,admin&&list.length<4,leader);
    drawCursor();
  }
  function discard(link){
    if(!link)return;
    waiting.delete(link);
    links.delete(link.slot);
    link.stop('',false);
  }
  function stop(reason='',mode='end'){
    if(stopped)return;
    if(mode==='pause')checkpoint();
    stopped=true;clearInterval(timer);
    for(const link of [...links.values(),...waiting])link.stop('',true,false,mode);
    joining?.stop('',true,false,mode);
    ended(reason,mode);
  }
  function forget(slot,removed){
    const link=links.get(slot);
    links.delete(slot);
    link?.stop('',removed,removed);
    members[slot]=false;
    for(const k of Object.keys(edges))if(k.split('-').includes(String(slot)))delete edges[k];
    if(removed&&pending().length){
      for(const w of [...waiting])discard(w);
      code=newCode();expires=Date.now()+600000;
    }
    change();reconcile();
  }
  function reconcile(){
    if(stopped||self===null)return;
    for(const [slot,link] of [...links]){
      if(!members[slot]||link.identity!==members[slot].id)discard(link);
    }
    for(const slot of seats()){
      if(slot!==self&&!links.has(slot)&&secret(self,slot))open(slot);
    }
    const needed=leader===self?pending().length:0;
    while(waiting.size>needed)discard([...waiting].pop());
    while(waiting.size<needed)open(null);
    render();
  }
  function accept(link,info){
    if(!info||!Array.isArray(info.members)||info.members.length>4||!info.members[0])return;
    if(self===null){
      self=info.self;
      leader=info.leader;
      link.slot=leader;joining=null;links.set(leader,link);
      link.identity=info.members[leader].id;
      initialized=true;
      members=info.members;rev=info.rev;author=info.author;edges=info.edges;
      code='';expires=0;
    }else{
      if(info.self!==self||info.members[self]?.id!==members[self]?.id)return;
      if(link.slot!==0&&link.slot!==leader&&live(leader)&&self!==0)return;
      if(info.rev>rev||(info.rev===rev&&info.author<author)){
        if(info.author!==link.slot&&link.slot!==0&&link.slot!==leader)return;
        if(!info.members[0]||info.members[0].id!==members[0].id)return;
        members=info.members;rev=info.rev;author=info.author;
        for(const [k,v] of Object.entries(info.edges)){
          if(k.split('-').includes(String(self)))edges[k]=v;
        }
      }else return;
    }
    reconcile();
  }
  function open(slot){
    const bootstrap=slot===null,guest=bootstrap&&self===null;
    const host=bootstrap?!guest:self<slot;
    const link=pairLink({...options,host,model,claimed,permanent:!bootstrap,
      code:bootstrap?code:secret(self,slot),expires,
      claimSlot(){
        if(!bootstrap)return;
        const id=pending()[0];
        if(id===undefined||leader!==self)return false;
        waiting.delete(link);
        link.slot=id;link.identity=uid();
        members[id]={id:link.identity,nick:''};
        links.set(id,link);
        provision(id);change();render();
        return true;
      },
      presence(){return self===null?{nick:clean(options.nick)}:stateFor(link.slot);},
      progress(label){
        if(stopped)return;
        if(label==='In coppia'){
          link.joined=true;
          if(bootstrap&&host&&link.extra()?.nick&&!members[link.slot].nick){
            members[link.slot].nick=clean(link.extra().nick);
            change();
          }
          accept(link,link.extra());
          if(self===null)return;
          elect();
        }else if(label==='Riconnessione…')link.joined=false;
        if(self===null)progress(label,0,'',[],null,false,0);
        else render();
      },
      result,
      ended(reason,mode){
        if(stopped)return;
        if(link===joining)return stop(reason);
        if(waiting.delete(link)){
          members[pending().at(-1)]=false;change();render();return;
        }
        if(links.get(link.slot)!==link)return;
        links.delete(link.slot);
        if((mode==='removed'&&link.slot===leader)||(mode==='end'&&link.slot===0))return stop(reason,'silent');
        if(mode==='leave'&&self===leader)return forget(link.slot,false);

        if(reason&&!mode)options.notice(reason);
        if(members[link.slot])open(link.slot);
        elect();render();
      }
    });
    link.slot=slot;
    if(guest)joining=link;
    else if(bootstrap)waiting.add(link);
    else{
      link.identity=members[slot].id;
      links.set(slot,link);
    }
  }
  // The original owner always has priority. Otherwise the lowest live seat takes over.
  let absentSince=Date.now();
  function elect(){
    if(stopped||self===null)return;
    if(live(leader))absentSince=Date.now();
    const next=live(0)?0:!live(leader)&&Date.now()-absentSince<3500?leader:seats().find(live);
    if(next===leader)return;
    leader=next;
    if(self===leader){
      change();
      code=newCode();expires=Date.now()+600000;
    }
    reconcile();
  }
  const timer=setInterval(elect,500);
  if(self===null)open(null);
  else queueMicrotask(reconcile);
  return {stop,checkpoint,rename:model.rename,
    invite(){
      if(stopped||self!==leader)return;
      const slot=[1,2,3].find(i=>members[i]===false||members[i]===undefined);
      if(!slot)return;
      if(!pending().length){code=newCode();expires=Date.now()+600000;}
      members[slot]=null;change();reconcile();
    },
    remove(slot,occupied){
      if(stopped||self!==leader||slot===self||!slot||!!members[slot]!==occupied)return;
      forget(slot,true);
    },
    sync(p){if(initialized)model.sync(p);},
    locate(index=0){
      const peer=peers[index],pos=peer&&model.locate(peer.anchor);
      return pos&&{...pos,slot:peer.slot,nick:peer.nick};
    },
    share(output){for(const link of links.values())if(link.joined)link.share(output);}
  };
}

// Reconnect credentials live in the tab only. Each connection negotiates
// fresh ephemeral keys. No transport key is written to the project.
function pairLink({host,model,claimed,claimSlot,expires,permanent,nick,presence,code,engine,config,readCursor,drawCursor,receive,result,progress,ended}){
  const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
  const encode=data=>{
    let s='';
    for(let i=0;i<data.length;i+=8192)s+=String.fromCharCode(...data.subarray(i,i+8192));
    return btoa(s);
  };
  const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const utf=new TextEncoder(),subtle=crypto.subtle;
  let channel,client,invite,key,me,peer,keys,online=false,closed=false,ready=host||permanent;
  let last=Date.now(),tick,queue=Promise.resolve(),incoming=Promise.resolve(),pending=[],flight,seq=0,seen=0;
  let connected=false,parts=[],lastSend=0,lastPing=0,lastResult='',resultId=0,seenResult=0;
  let remoteCursor=null,sentCursor;
  let extra=null;
  function stop(reason='',notify=true,removed=false,mode=''){
    if(closed)return;
    closed=true;clearInterval(tick);
    if(notify&&key&&online){
      // Flush edits typed immediately before leaving, in sequence order.
      if(flight)for(let i=flight.index;i<flight.chunks.length;i++)
        post({n:flight.n,index:i,count:flight.chunks.length,chunk:flight.chunks[i]},true);
      if(pending.length){
        const update=ExamPair.mergeUpdates(pending);
        if(update.length<=600000){
          const chunks=encode(update).match(/.{1,64000}/g);
          chunks.forEach((chunk,index)=>post({n:seq+1,index,count:chunks.length,chunk},true));
        }
      }
      if(mode!=='silent')post({bye:true,removed,mode},true);
    }
    queue.finally(()=>{client?.disconnect();});
    ended(reason,mode);
  }
  const fail=()=>stop('Sincronizzazione interrotta. Verifica le copie locali prima di riprovare.');
  function post(message,leaving=false){
    const secret=leaving?key:message.hello?invite:key;
    queue=queue.then(async()=>{
      if(!online)return;
      const iv=bytes(12);
      const data=await subtle.encrypt({name:'AES-GCM',iv},secret,utf.encode(JSON.stringify({...message,from:me})));
      if(online)await channel.send({type:'broadcast',event:'pair',
        payload:{hello:!!message.hello,iv:encode(iv),data:encode(new Uint8Array(data))}});
    }).catch(fail);
  }
  function hello(){post({hello:true,host,engine,to:peer});}
  function pulse(){
    const now=Date.now();
    if(peer&&now-last>9500)return stop('',false,'pause');
    if(!peer&&!permanent&&(host&&online?now>=expires:now-last>25000))
      return stop(peer?'Connessione persa. Controllate le copie locali.':host?'Invito scaduto o rete assente.':'Codice scaduto, occupato o non valido. Controlla anche il linguaggio.');
    if(!online||!key){
      if(online&&!host&&now-lastPing>2200){hello();lastPing=now;}
      return;
    }
    if(!connected&&!host&&now-lastPing>1200)hello();
    if(!flight&&pending.length){
      const update=ExamPair.mergeUpdates(pending);pending=[];
      if(update.length>600000)return stop('Progetto troppo grande per la sessione. Le modifiche restano locali.');
      flight={n:++seq,chunks:encode(update).match(/.{1,64000}/g),index:0};
      lastSend=0;
    }
    // Coalesce movement and piggyback on edits. Heartbeats repair missed positions.
    const cursor=connected?model.anchor(readCursor()):null;
    const companion=presence();
    const signature=JSON.stringify([cursor,companion]);
    if(flight&&(flight.index<flight.chunks.length||now-lastSend>3000)){
      if(flight.index===flight.chunks.length)flight.index=0;
      const {n,chunks,index}=flight;
      post({n,index,count:chunks.length,chunk:chunks[index],ack:seen,cursor,companion});
      flight.index++;lastSend=now;
    }else if(now-lastPing>3500){
      if(lastResult)post({output:lastResult,id:resultId});
      post({ack:seen,cursor,companion});lastPing=now;
    }else if(connected&&signature!==sentCursor)post({cursor,companion});
    sentCursor=signature;
  }
  async function handle(packet){
    if(closed||!packet||typeof packet.data!=='string'||packet.data.length>110000)return;
    const secret=packet.hello?invite:key;
    if(!secret)return;
    let m;
    try{
      const data=await subtle.decrypt({name:'AES-GCM',iv:decode(packet.iv)},secret,decode(packet.data));
      m=JSON.parse(new TextDecoder().decode(data));
    }catch{return;}
    if(closed||m.from===me||(peer&&peer!==m.from))return;
    if(packet.hello){
      if(!m.hello||host===m.host||engine!==m.engine||(!host&&m.to!==me))return;
      if(!peer){
        if(host&&!permanent&&claimed.has(m.from))return;
        const pub=await subtle.importKey('raw',decode(m.from),{name:'ECDH',namedCurve:'P-256'},false,[]);
        if(host&&!permanent){
          if(closed||Date.now()>=expires||claimed.has(m.from))return;
          if(claimSlot()===false)return;
          claimed.add(m.from);
        }
        key=await subtle.deriveKey({name:'ECDH',public:pub},keys.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
        if(closed)return;
        if(host||permanent)pending=[model.snapshot()];
        peer=m.from;last=Date.now();progress('Sincronizzazione…');
      }
      if(host)hello();
      post({ack:seen});return;
    }
    if(m.bye)return stop(m.removed?'Chi ha creato la sessione ti ha rimosso. La copia locale resta disponibile.':'Il compagno ha lasciato la sessione.',false,false,m.removed?'removed':m.mode);
    last=Date.now();
    if(flight&&m.ack===flight.n)flight=null;
    if(m.n){
      if(m.n===seen+1&&m.count>0&&m.count<=13&&m.index===parts.length){
        parts.push(m.chunk);
        if(parts.length===m.count){
          const update=decode(parts.join(''));
          model.apply(update);parts=[];seen++;ready=true;
        }
      }
      if(m.n<=seen)post({ack:seen,cursor:model.anchor(readCursor()),companion:presence()});
    }
    if(ready&&(!host||m.ack>=1))connected=true;
    if(connected){
      if(Object.hasOwn(m,'cursor')){
        remoteCursor=m.cursor;
        extra=m.companion;
      }
      progress('In coppia');
      if(m.got===resultId)lastResult='';
      if(typeof m.output==='string'){
        if(m.id>seenResult){seenResult=m.id;result(m.output);}
        post({got:seenResult});
      }
    }
  }
  async function connect(){
    const digest=async prefix=>new Uint8Array(await subtle.digest('SHA-256',utf.encode(prefix+code)));
    invite=await subtle.importKey('raw',await digest('invite:'),'AES-GCM',false,['encrypt','decrypt']);
    keys=await subtle.generateKey({name:'ECDH',namedCurve:'P-256'},false,['deriveKey']);
    me=encode(new Uint8Array(await subtle.exportKey('raw',keys.publicKey)));
    const topic='lab-'+Array.from(await digest('room:'),b=>b.toString(16).padStart(2,'0')).join('');
    if(closed)return;
    client=new ExamPair.RealtimeClient(config.url+'/realtime/v1',{params:{apikey:config.publishableKey},vsn:'1.0.0'});
    channel=client.channel(topic,{config:{broadcast:{self:false,ack:true}}});
    channel.on('broadcast',{event:'pair'},({payload})=>{
      incoming=incoming.then(()=>handle(payload)).catch(fail);
    }).subscribe(state=>{
      if(closed)return;
      online=state==='SUBSCRIBED';
      progress(!online?'Riconnessione…':peer?'Sincronizzazione…':host?'In attesa':'Connessione…');
      if(online&&peer){hello();post({ack:seen});}
    });
    tick=setInterval(pulse,250);pulse();
  }
  connect().catch(fail);
  return {stop,cursor:()=>remoteCursor,extra:()=>extra,
    send(update){if(peer&&ready&&!closed)pending.push(update);},
    share(output){if(key&&ready&&!closed){lastResult=output;post({output,id:++resultId});}}};
}
