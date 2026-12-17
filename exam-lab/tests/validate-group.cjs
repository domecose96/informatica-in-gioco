const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const sockets=new Map(),errors=[];
  async function editor(){
    const p=await browser.newPage({viewport:{width:1300,height:800}});
    p.setDefaultTimeout(7500);
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    await p.route(/^https?:/,r=>r.abort());
    await p.routeWebSocket('**/*',ws=>{
      ws.onClose(()=>sockets.delete(ws));
      ws.onMessage(raw=>{
        const msg=JSON.parse(raw);
        if(msg.event==='phx_join')sockets.set(ws,msg.topic);
        ws.send(JSON.stringify({...msg,event:'phx_reply',payload:{status:'ok',response:{}}}));
        if(msg.event==='broadcast'){
          assert(!raw.includes('main.py')&&!raw.includes('Main.java'));
          for(const [other,topic] of sockets)if(other!==ws&&topic===msg.topic)
            other.send(JSON.stringify({topic,event:'broadcast',payload:msg.payload,ref:null}));
        }
      });
    });
    await p.goto(url);await p.click('#goFree');
    assert(await p.isHidden('#pairButton'));
    return p;
  }
  const pages=await Promise.all(Array.from({length:4},editor));
  const names=['Luna','Rosa','Nero','Blu'];
  const a=pages[0];
  for(const lang of ['py','java']){
    for(const [i,p] of pages.entries()){
      await p.click('#languageTrigger');await p.click('[data-lang="'+lang+'"]');
      await p.click('#editorSettingsToggle');await p.click('#pairButton');
      await p.fill('#pairNick',names[i]);
    }
    const dialog=a.locator('#pairDialog');
    const before=await dialog.boundingBox();
    if(process.env.SHOTS)await dialog.screenshot({path:'start.png'});
    const expand=!!process.env.EXPAND;
    if(!expand){
      await a.click('#pairDialog .examSelectTrigger');
      await a.click('.examSelectOption:has-text("3 invitati")');
    }
    await a.click('#pairCreate');
    await a.waitForSelector('.pairPerson:nth-child('+(expand?2:4)+')');
    await a.waitForFunction(()=>document.querySelector('#pairBadge').textContent==='In attesa');
    assert(await a.isHidden('#pairStatus'));
    assert.deepEqual(await dialog.boundingBox(),before);
    assert.equal(await a.locator('.pairPerson.online').count(),1);
    const top=await a.locator('#pairBack').evaluate(e=>e.getBoundingClientRect().top);
    if(!expand){
      await a.click('.pairPerson:nth-child(3) .pairRemove');
      assert.equal(await a.locator('.pairPerson').count(),3);
      await a.click('#pairAdd');
      assert.equal(await a.locator('.pairPerson').count(),4);
    }
    let previous='';
    for(let i=1;i<4;i++){
      const p=pages[i];
      if(expand&&i>1){
        await a.click('#pairBack');
        await a.click('#pairBadge');
        await a.click('#pairAdd');
        assert.equal(await a.locator('.pairPerson').count(),i+1);
      }
      const code=await a.inputValue('#pairCode');
      assert(code);
      if(expand)assert.notEqual(code,previous);
      previous=code;
      await p.fill('#pairInput',code);await p.click('#pairJoin button');
      await p.waitForSelector('#pairDialog',{state:'hidden'});
      await a.waitForSelector('.pairPerson:nth-child('+(i+1)+').online');
      assert(await p.locator('#pairAdd').evaluate(el=>el.hidden));
      if(expand&&i===1){
        await p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.setValue('prima'));
      }
      if(expand)await p.waitForFunction(()=>document.querySelector('.CodeMirror').CodeMirror.getValue()==='prima');
    }
    assert(await a.isHidden('#pairAdd'));
    if(process.env.SHOTS)await dialog.screenshot({path:'full.png'});
    await a.click('#pairBack');
    await pages[3].evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.setValue('012345678901234567890123456789'));
    for(const [i,p] of pages.entries()){
      await p.waitForFunction(()=>document.querySelector('.CodeMirror').CodeMirror.getValue().startsWith('0123'));
      await p.evaluate(i=>document.querySelector('.CodeMirror').CodeMirror.setCursor(0,i*5+1),i);
    }
    for(const [i,p] of pages.entries()){
      await p.waitForFunction(()=>document.querySelectorAll('.pairCaret:not([hidden])').length===3);
      await p.waitForFunction(()=>new Set(Array.from(document.querySelectorAll('.pairCaret'),e=>e.style.left)).size===3);
      assert.deepEqual(await p.locator('.pairPerson.online strong').allTextContents(),names);
      for(const caret of await p.locator('.pairCaret').all()){
        const nick=await caret.getAttribute('data-nick');
        assert.notEqual(nick,names[i]);
        assert.equal(await caret.evaluate(e=>getComputedStyle(e).backgroundColor),await p.locator('.pairCheck').nth(names.indexOf(nick)).evaluate(e=>getComputedStyle(e).backgroundColor));
        const r=await caret.boundingBox();
        await p.mouse.move(r.x+1,r.y+4);
        assert.equal(await caret.evaluate(e=>getComputedStyle(e,'::after').content),JSON.stringify(nick));
      }
    }
    await a.click('#pairBadge');
    assert.equal(await a.locator('#pairBack').evaluate(e=>e.getBoundingClientRect().top),top);
    assert.equal(await pages[1].locator('.pairRemove').count(),0);
    const color=await a.locator('.pairPerson').last().evaluate(e=>e.style.getPropertyValue('--peer'));
    await a.click('.pairPerson:nth-child(2) .pairRemove');
    await a.click('.pairRemove.confirm');
    await pages[1].waitForFunction(()=>!document.querySelector('#projects').disabled);
    await pages[3].waitForFunction(()=>document.querySelector('#pairCount').textContent==='3 / 3');
    assert.equal(await pages[3].locator('.pairPerson').last().evaluate(e=>e.style.getPropertyValue('--peer')),color);
    await pages[2].evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.setValue('dopo'));
    await pages[3].waitForFunction(()=>document.querySelector('.CodeMirror').CodeMirror.getValue()==='dopo');
    assert.notEqual(await pages[1].evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getValue()),'dopo');
    await a.click('#pairAdd');
    await a.click('.pairPerson:nth-child(2) .pairRemove');
    assert.equal(await a.locator('.pairPerson').count(),3);
    await a.click('#pairLeave');
    for(const p of pages){
      await p.waitForFunction(()=>!document.querySelector('#projects').disabled);
      await p.click('#languageTrigger');await p.click('[data-lang="cpp"]');
    }
    console.log(lang,'group OK');
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
