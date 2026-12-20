const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try{
    const p=await browser.newPage({viewport:{width:1440,height:840}});
    p.setDefaultTimeout(4000);
    const errors=[];
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    await p.route(/^https?:/,r=>r.abort());
    await p.goto(url);await p.click('#goFree');
    const clickLine=n=>p.locator('.CodeMirror-linenumber').filter({hasText:new RegExp('^'+n+'$')}).click();
    const pins=()=>p.locator('.pinnedLine .CodeMirror-linenumber').allTextContents();
    const checkSide=async(id,side)=>{
      const pane=await p.locator('#'+id).boundingBox(),code=await p.locator('#codePane').boundingBox();
      assert.ok({left:pane.x+pane.width<=code.x,right:pane.x>=code.x+code.width,
        top:pane.y+pane.height<=code.y,bottom:pane.y>=code.y+code.height}[side],JSON.stringify({id,side,pane,code}));
    };
    await checkSide('terminalPane','right');
    await clickLine(2);await clickLine(4);
    assert.deepEqual(await pins(),['2','4']);
    await clickLine(2);
    assert.deepEqual(await pins(),['4']);
    await p.evaluate(()=>cm.replaceRange('a\n',{line:0,ch:0}));
    assert.deepEqual(await pins(),['5']);
    await p.click('#diagToggle');
    await p.click('#editorSettingsToggle');await p.click('.panelSettings summary');
    for(const side of ['left','bottom','top','right']){
      await p.selectOption('#terminalPanePosition',side);
      await checkSide('terminalPane',side);
      await p.selectOption('#diagPanelPosition',side);
      await checkSide('diagPanel',side);
    }
    await p.selectOption('#terminalPanePosition','left');
    await p.click('#editorSettingsToggle');
    const before=await p.locator('#terminalPane').boundingBox();
    await p.press('#terminalSplit','ArrowRight');
    assert.ok((await p.locator('#terminalPane').boundingBox()).width>before.width);
    await p.reload();await p.click('#goFree');
    await checkSide('terminalPane','left');
    await p.click('#editorSettingsToggle');await p.click('.panelSettings summary');
    await p.click('.panelSettings>button');await checkSide('terminalPane','right');
    await p.selectOption('#explorerPosition','right');
    await p.click('#editorSettingsToggle');
    await p.click('#languageTrigger');await p.click('[data-lang="py"]');
    await clickLine(1);await clickLine(3);
    await p.click('#tree [aria-label="src/saluti.py"]');
    assert.deepEqual(await pins(),[]);
    await p.click('#tree [aria-label="src/main.py"]');
    assert.deepEqual(await pins(),['1','3']);
    const aside=await p.locator('#workspace aside').boundingBox(),code=await p.locator('#codePane').boundingBox();
    assert.ok(Math.abs(aside.x+aside.width-code.x-code.width)<3);
    await p.setViewportSize({width:780,height:820});
    await p.waitForSelector('#editorLayout[data-axis="column"]');
    await checkSide('terminalPane','bottom');
    assert.deepEqual(errors,[]);
    console.log('Evidenziazioni e pannelli OK');
  }finally{await browser.close();}
})();
