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
  const a=await editor(),b=await editor(),c=await editor();
  const choose=async(p,lang)=>{await p.click('#languageTrigger');await p.click('[data-lang="'+lang+'"]');};
  const edit=(p,s)=>p.evaluate(s=>document.querySelector('.CodeMirror').CodeMirror.setValue(s),s);
  const wait=(p,s)=>p.waitForFunction(s=>document.querySelector('.CodeMirror').CodeMirror.getValue().includes(s),s);
  for(const lang of ['py','java']){
    for(const p of [a,b,c]){
      await choose(p,lang);await p.click('#editorSettingsToggle');await p.click('#pairButton');
    }
    await a.click('#pairDialog .examSelectTrigger');await a.click('.examSelectOption:has-text("2 invitati")');
    await a.click('#pairCreate');
    const code=await a.inputValue('#pairCode');await a.click('#pairBack');
    await b.fill('#pairInput',code);await b.click('#pairJoin button');
    await a.waitForFunction(()=>document.querySelector('#pairBadge').textContent==='In coppia');
    assert.equal(await a.inputValue('#pairCode'),code);
    await edit(b,'first');
    await wait(a,'first');
    await c.fill('#pairInput',code);await c.click('#pairJoin button');
    for(const p of [a,b,c]){
      await p.waitForFunction(()=>document.querySelector('#pairBadge').textContent==='In tre');
      await wait(p,'first');
    }
    assert.equal(await a.inputValue('#pairCode'),'');
    await Promise.all([a,b,c].map((p,i)=>p.evaluate(i=>{
      const cm=document.querySelector('.CodeMirror').CodeMirror;
      cm.replaceRange('EDIT'+i,{line:0,ch:i});
    },i)));
    for(const p of [a,b,c]){
      for(let i=0;i<3;i++)await wait(p,'EDIT'+i);
      await p.waitForFunction(()=>document.querySelectorAll('.pairCaret:not([hidden])').length===2);
      assert.equal(await p.evaluate(()=>new Set(Array.from(document.querySelectorAll('.pairCaret:not([hidden])'),e=>getComputedStyle(e).backgroundColor)).size),2);
    }
    await edit(c,lang==='py'?'print("TRIO")':'public class Main {public static void main(String[] args){System.out.println("TRIO");}}');
    await c.click('#run');
    await c.waitForSelector('#shareResult:not([hidden])');
    assert.equal(await a.locator('#termOutput').textContent(),'');
    assert.equal(await b.locator('#termOutput').textContent(),'');
    await c.click('#shareResult');
    for(const p of [a,b])await p.waitForFunction(()=>document.querySelector('#termOutput').textContent.includes('TRIO'),null,{timeout:30000});
    await choose(c,'cpp');
    for(const p of [a,b])await p.waitForFunction(()=>document.querySelector('#pairBadge').textContent==='In coppia'&&document.querySelectorAll('.pairJump:not([hidden])').length===1);
    await edit(b,'after');await wait(a,'after');
    await choose(a,'cpp');await b.waitForFunction(()=>document.querySelector('#pairCount').textContent==='1 / 2');await b.click('#pairBadge');await b.click('#pairLeave');await choose(b,'cpp');
    console.log(lang,'trio OK');
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
