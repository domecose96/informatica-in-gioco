const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await browser.newPage({viewport:{width:1250,height:670}}),errors=[];
  p.setDefaultTimeout(3000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.route(/^https?:/,r=>r.abort());
  await p.goto(url);await p.click('#goFree');
  const choose=async lang=>{await p.click('#languageTrigger');await p.click('[data-lang="'+lang+'"]');};
  const settings=()=>p.click('#editorSettingsToggle');
  const edit=async s=>p.evaluate(s=>{
    const cm=document.querySelector('.CodeMirror').CodeMirror;
    cm.setValue(s);cm.setCursor(cm.posFromIndex(s.length));cm.focus();
  },s);
  const checkHint=async (lang,on)=>{
    await edit(lang==='py'?'import math\nmath':'System');
    await p.keyboard.type('.');
    const id=lang==='py'?'#pythonHints':'#javaHints';
    if(on)await p.waitForSelector(id);
    else{
      await p.keyboard.press('Control+Space');await p.waitForTimeout(120);
      assert(await p.isHidden(id));
    }
    await p.keyboard.press('Escape');
  };
  await settings();assert(await p.isHidden('#hintSetting'));await settings();
  for(const lang of ['py','java']){
    await choose(lang);await checkHint(lang,true);await settings();
    assert(await p.isChecked('#autoComplete'));await p.uncheck('#autoComplete');await settings();
    await checkHint(lang,false);
    const head=lang==='py'?'def f():':'class A {';
    const indent=async ch=>{
      await edit(head);await p.keyboard.press('Enter');
      assert.equal(await p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getCursor().ch),ch);
    };
    await indent(4);
    await edit(lang==='py'?'def f():\n    print(1)':'class A {\n    void f() {}\n}');
    await p.waitForFunction(()=>document.querySelectorAll('.dc-brace-match').length===2);
    await p.waitForFunction(()=>{
      const canvas=document.querySelector('#scopeGuides');
      return canvas.offsetHeight&&canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some(x=>x);
    });
    await settings();
    for(const id of ['braceGuides','matchBraces','lineNumbers','autoIndent'])await p.uncheck('#'+id);
    await p.click('#fontPlus');
    assert(await p.isHidden('#scopeGuides'));
    assert.equal(await p.locator('.CodeMirror-linenumber').count(),0);
    assert.equal(await p.locator('.dc-brace-match').count(),0);
    assert.equal(await p.locator('.CodeMirror').evaluate(el=>getComputedStyle(el).fontSize),'15px');
    await settings();await indent(0);
    await settings();await p.click('#resetEditorPrefs');assert(await p.isChecked('#autoComplete'));
    await p.uncheck('#autoComplete');await settings();await indent(4);
    await p.reload();await p.click('#goFree');await choose(lang);await checkHint(lang,false);
    await settings();assert(!(await p.isChecked('#autoComplete')));await settings();
    console.log(lang,'OK');
  }
  await settings();await p.click('#resetEditorPrefs');await settings();await checkHint('java',true);
  await choose('py');await checkHint('py',false);await settings();await p.check('#autoComplete');await settings();await checkHint('py',true);
  await choose('cpp');await settings();assert(await p.isHidden('#hintSetting'));
  assert.deepEqual(errors,[]);
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
