const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const p=await browser.newPage({viewport:{width:1450,height:840}});
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    p.setDefaultTimeout(15000);
    await p.route(/^https?:/,r=>r.abort());
    await p.route('**/cloud-config.js',r=>r.fulfill({contentType:'application/javascript',body:'window.EXAMLAB_CLOUD_CONFIG={};'}));
    await p.goto(url);
    const download=async selector=>{
      const [d]=await Promise.all([p.waitForEvent('download'),p.click(selector)]);
      return [d.suggestedFilename(),await fs.readFile(await d.path())];
    };
    for(const language of ['py','java']){
      const java=language==='java',name=java?'Helper.java':'helper.py';
      const main=java?'public class Main {public static void main(String[] args){System.out.println(Helper.value());}}':'import helper\nprint(helper.value())';
      const helper=java?'public class Helper {public static int value(){return 42;}}':'def value(): return 42';
      await p.evaluate(async language=>{
        await document.documentElement.requestFullscreen();
        const session={code:language,exam:{lang:language,title:'Test',duration:60},security:{},className:'Demo'};
        const record={code:'',startedAt:Date.now(),exits:0};
        if(!write(partKey(language,'alunno'),record))throw Error('Storage locale');
        openEditor({session,name:'alunno',variant:{text:'Test',label:'A'},record,finished:false});
      },language);
      assert.equal(await p.isVisible('#newProject'),false);
      assert.equal(await p.isVisible('#importSource'),false);
      await p.evaluate(s=>cm.setValue(s),main);
      if(!await p.isVisible('#newFile'))await p.click('#toggle');
      await p.click('#newFile');await p.fill('#fields input',name);await p.click('#ok');
      await p.evaluate(s=>cm.setValue(s),helper);
      await p.evaluate(()=>{
        const ctx=examCtx;
        leaveExamView();
        openEditor({...ctx,record:read(partKey(ctx.session.code,ctx.name))});
      });
      assert.equal(await p.evaluate(()=>cm.getValue()),main);
      await p.click('#run');await p.waitForSelector('#run:enabled');
      assert.match(await p.textContent('#termOutput'),/42/);
      const helperPath=(java?'src/':'')+name;
      const openFile=async path=>{
        if(!await p.isVisible('#newFile'))await p.click('#toggle');
        await p.click('#tree [aria-label="'+path+'"]');
      };
      await openFile(helperPath);
      await p.evaluate(s=>cm.setValue(s),java?'public class Helper {\n int x = ;\n}':'def value():\n    return 1/0');
      await openFile(java?'src/Main.java':'main.py');
      await p.click(java?'#compile':'#run');await p.waitForSelector('#run:enabled');
      assert.ok(await p.isVisible('#diagPanel'));
      const row=p.locator('#diagRows tr[data-jump]').first();
      assert.ok((await row.textContent()).includes(helperPath));
      await row.click();
      assert.equal(await p.evaluate(()=>projectEditor.activeFile()),helperPath);
      assert.equal(await p.evaluate(()=>cm.getCursor().line),1);
      assert.ok(await p.isVisible('.dc-error-line'));
      await p.evaluate(s=>cm.setValue(s),helper);
      assert.ok(await p.isVisible('#diagStale'));
      assert.equal(await p.locator('#diagRows tr[data-jump]').count(),0);
      assert.equal(await p.locator('.dc-error-line').count(),0);
      await p.click('#compile');await p.waitForSelector('#run:enabled');
      assert.equal(await p.textContent('#diagRows'),'');
      await p.click('#endExam');await p.click('#confirmFinish');
      const [zip,bytes]=await download('#downloadFinal');
      assert.equal(zip,'alunno.zip');
      const files=await p.evaluate(data=>Object.fromEntries(Object.entries(fflate.unzipSync(Uint8Array.from(data))).map(([k,v])=>[k,fflate.strFromU8(v)])),[...bytes]);
      const dir=java?'src/':'';
      assert.equal(files['alunno/'+dir+name],helper);
      assert.equal(files['alunno/'+dir+(java?'Main.java':'main.py')],main);
      await p.selectOption('#downloadFinalFiles select',dir+name);
      const [single,data]=await download('#downloadFinalFiles button:not(.examSelectTrigger)');
      assert.equal(single,name);assert.equal(data.toString(),helper);
      await p.evaluate(()=>{
        const entry=submissionEntry(examCtx.session,examCtx.name,examCtx.record);
        releaseExamLock();leaveExamView();renderPreview(entry,false);
        $('filePreviewDialog').hidden=false;
      });
      await p.selectOption('#previewDownloadFiles select',dir+name);
      assert.equal(await p.textContent('#previewSource'),helper);
      assert.equal((await download('#previewDownloadFiles button:not(.examSelectTrigger)'))[1].toString(),helper);
      await p.evaluate(()=>closePreview());
      assert.equal(await p.evaluate(()=>localStorage.getItem('examlab.free.projects.v1')),null);
      console.log(language,'OK');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
})();
