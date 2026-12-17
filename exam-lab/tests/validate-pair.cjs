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
  const a=await editor(),b=await editor();
  const choose=async(p,lang)=>{await p.click('#languageTrigger');await p.click('[data-lang="'+lang+'"]');};
  const edit=(p,s)=>p.evaluate(s=>document.querySelector('.CodeMirror').CodeMirror.setValue(s),s);
  const wait=(p,s)=>p.waitForFunction(s=>document.querySelector('.CodeMirror').CodeMirror.getValue().includes(s),s);
  for(const lang of ['py','java']){
    for(const p of [a,b]){
      await choose(p,lang);await p.click('#editorSettingsToggle');await p.click('#pairButton');
    }
    await a.click('#pairCreate');
    const code=await a.inputValue('#pairCode');await a.click('#pairBack');
    await b.fill('#pairInput',code);await b.click('#pairJoin button');
    for(const p of [a,b])await p.waitForFunction(()=>document.querySelector('#pairBadge').textContent==='In coppia');
    assert.match(await b.textContent('#crumb'),/coppia/);
    const checkCaret=(p,line,ch)=>p.waitForFunction(([line,ch])=>{
      const cm=document.querySelector('.CodeMirror').CodeMirror;
      const expected=cm.cursorCoords({line,ch},'window');
      const marker=document.querySelector('.pairCaret').getBoundingClientRect();
      return marker.height>0&&Math.abs(marker.left-expected.left)<2&&Math.abs(marker.top-expected.top)<2;
    },[line,ch]);
    await a.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.setCursor({line:1,ch:0}));
    await checkCaret(b,1,0);
    await b.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.setCursor({line:0,ch:5}));
    await checkCaret(a,0,5);
    await a.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.replaceRange('abc',{line:0,ch:0}));
    await checkCaret(a,0,8);
    const bad=lang==='py'?'print("Ciao"':'public class Main { BAD }';
    await edit(a,bad);await wait(b,bad);
    await b.click('#compile');
    await b.waitForSelector('#shareResult:not([hidden])');
    assert.equal(await a.locator('#termOutput').textContent(),'');
    await b.click('#shareResult');
    await a.waitForFunction(()=>document.querySelector('#termOutput').textContent.includes('Dal compagno · Compilazione non riuscita'),null,{timeout:30000});
    const good=lang==='py'?'print("OK_PAIR")':'public class Main { public static void main(String[] args){System.out.println("OK_PAIR");} }';
    await edit(b,good);await wait(a,good);await a.click('#run');
    await a.waitForSelector('#shareResult:not([hidden])');
    assert.doesNotMatch(await b.locator('#termOutput').textContent(),/OK_PAIR/);
    await a.click('#shareResult');
    await b.waitForFunction(()=>document.querySelector('#termOutput').textContent.includes('OK_PAIR'),null,{timeout:30000});
    await Promise.all([a,b].map((p,i)=>p.evaluate(i=>document.querySelector('.CodeMirror').CodeMirror.replaceRange('EDIT'+i,{line:0,ch:0}),i)));
    await wait(a,'EDIT1');await wait(b,'EDIT0');
    const read=p=>p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getValue());
    assert.equal(await read(a),await read(b));
    const name=lang==='py'?'altro.py':'Altro.java';
    await a.click('#newFile');await a.fill('#fields input',name);await a.click('#ok');
    await a.click('#tree [aria-label="File principale · src/'+name+'"]');
    await b.waitForSelector('#tree [data-path="src/'+name+'"] .star[aria-pressed=true]');
    await a.click('[aria-label="Opzioni src"]');await a.getByText('Rinomina o sposta').click();
    await a.fill('#fields input','lib');await a.click('#ok');
    await b.waitForSelector('#tree [data-path="lib/'+name+'"] .star[aria-pressed=true]');
    assert.match(await read(b),/^EDIT[01]EDIT[01]/);
    await b.waitForSelector('#tree .pairHere[data-path="lib/'+name+'"]');
    assert(await b.isHidden('.pairCaret'));
    await b.click('.pairJump');
    await checkCaret(b,0,0);
    await edit(a,'final-edit');await choose(a,'cpp');assert(await a.isHidden('#pairButton'));
    await b.waitForFunction(()=>document.querySelector('#pairCount').textContent==='1 / 2');await b.click('#pairBadge');await b.click('#pairLeave');
    assert(await b.isHidden('.pairCaret'));
    assert(await b.isHidden('.pairJump'));
    await b.click('#tree [data-path="lib/'+name+'"] .filename');await wait(b,'final-edit');await choose(b,'cpp');
    console.log(lang,'OK');
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
