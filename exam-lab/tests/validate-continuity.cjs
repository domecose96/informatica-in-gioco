const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const sockets=new Map(),errors=[],owners=new Map(),offline=new Set();
  async function editor(){
    const p=await browser.newPage({viewport:{width:1300,height:800}});
    p.setDefaultTimeout(7500);
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    await p.route(/^https?:/,r=>r.abort());
    await p.routeWebSocket('**/*',ws=>{
      owners.set(ws,p);
      ws.onClose(()=>{sockets.delete(ws);owners.delete(ws);});
      ws.onMessage(raw=>{
        const msg=JSON.parse(raw);
        if(msg.event==='phx_join')sockets.set(ws,msg.topic);
        ws.send(JSON.stringify({...msg,event:'phx_reply',payload:{status:'ok',response:{}}}));
        if(msg.event==='broadcast'&&!offline.has(p)){
          assert(!raw.includes('main.py')&&!raw.includes('Main.java'));
          for(const [other,topic] of sockets)if(!offline.has(owners.get(other))&&other!==ws&&topic===msg.topic)
            other.send(JSON.stringify({topic,event:'broadcast',payload:msg.payload,ref:null}));
        }
      });
    });
    await p.goto(url);await p.click('#goFree');
    assert(await p.isHidden('#pairButton'));
    return p;
  }
  const pages=await Promise.all(Array.from({length:4},editor));
  const [a,b,c,d]=pages;
  const content=p=>p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getValue());
  const write=(p,s)=>p.evaluate(s=>document.querySelector('.CodeMirror').CodeMirror.setValue(s),s);
  const has=(p,s)=>p.waitForFunction(s=>document.querySelector('.CodeMirror').CodeMirror.getValue()===s,s);
  const count=(p,n)=>p.waitForFunction(n=>document.querySelector('#pairCount').textContent.startsWith(n+' /'),n,{timeout:21000});
  for(const lang of ['py','java']){
    for(const [i,p] of pages.entries()){
      await p.click('#languageTrigger');await p.click('[data-lang="'+lang+'"]');
      await p.click('#editorSettingsToggle');await p.click('#pairButton');
      await p.fill('#pairNick','Test'+i);
    }
    await a.click('#pairDialog .examSelectTrigger');
    await a.click('.examSelectOption:has-text("2 invitati")');
    await a.click('#pairCreate');
    async function join(p,q){
      await q.fill('#pairInput',await p.inputValue('#pairCode'));await q.click('#pairJoin button');
      await q.waitForSelector('#pairDialog',{state:'hidden'});
    }
    await join(a,b);await join(a,c);
    await count(c,3);await count(b,3);
    await write(a,'inizio');await has(c,'inizio');
    if(process.env.OUTAGE){
      await a.click('#pairBack');
      offline.add(a);
    }else await a.click('.pausePair');
    await b.waitForSelector('.pairPerson:first-child:not(.online)',{state:'attached',timeout:18000});
    await b.click('#pairBadge');await b.waitForSelector('#pairAdd');
    console.log(lang,'substitute');
    await write(c,'continua');await has(b,'continua');
    await b.click('#pairAdd');await join(b,d);await has(d,'continua');
    await b.click('#pairBack');
    if(process.env.OUTAGE)offline.delete(a);
    else await a.click('#pairBadge');
    await count(a,4);await has(a,'continua');
    await a.click('#pairBadge');
    assert.equal(await a.locator('.pairRemove').count(),3);
    await a.click('#pairBack');
    console.log(lang,'returned');
    await b.reload();
    await count(b,4);
    await write(b,'dopo reload');await has(d,'dopo reload');
    await a.reload();await count(a,4);await has(a,'dopo reload');
    console.log(lang,'reload');
    await a.click('#pairBadge');await a.click('#pairLeave');
    for(const p of pages){
      await p.waitForFunction(()=>!document.querySelector('#projects').disabled);
      await p.click('#languageTrigger');await p.click('[data-lang="cpp"]');
    }
  }
  await a.click('#languageTrigger');await a.click('[data-lang="py"]');
  await write(a,'versione uno');await a.waitForTimeout(600);
  await write(a,'versione due');await a.waitForTimeout(600);
  await a.reload();await a.click('#goFree');await a.click('#languageTrigger');await a.click('[data-lang="py"]');
  await a.click('.versionButton');await a.locator('.versionRow').nth(1).click();
  await a.click('#ok');await has(a,'versione uno');
  assert.deepEqual(errors,[]);console.log('history OK');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
