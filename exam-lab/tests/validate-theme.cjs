const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const p=await browser.newPage({viewport:{width:1310,height:720}});
    p.setDefaultTimeout(4000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route(/^https?:/,r=>r.abort());
    await p.route('**/cloud-config.js',r=>r.fulfill({body:'window.EXAMLAB_CLOUD_CONFIG={};'}));
    const scheme=()=>p.locator('html').evaluate(e=>getComputedStyle(e).colorScheme);
    const bg=selector=>p.locator(selector).first().evaluate(e=>getComputedStyle(e).backgroundColor);
    const checkHome=async()=>{
      assert.equal(await scheme(),'dark');
      assert(await p.isHidden('#portalTheme'));
    };
    await p.goto(url);
    await checkHome();
    await p.click('#goFree');
    await p.waitForSelector('.CodeMirror-code .CodeMirror-line');
    const before=await p.innerText('.CodeMirror-code');
    assert.equal(await scheme(),'dark');
    await p.getByRole('button',{name:'Passa al tema chiaro'}).click();
    assert.equal(await scheme(),'light');
    assert.equal(await p.innerText('.CodeMirror-code'),before);
    for(const selector of ['.CodeMirror','.console'])assert.equal(await bg(selector),'rgb(255, 255, 255)');
    for(const width of [1310,1024,768,390]){
      await p.setViewportSize({width,height:720});
      for(const id of ['#editorTheme','#editorFullscreen']){
        const box=await p.locator(id).boundingBox();
        assert(box && box.x>=0 && box.x+box.width<=width,id+' fuori schermo a '+width);
      }
    }
    await p.setViewportSize({width:1310,height:720});
    await p.click('#editorBrand');
    await checkHome();
    await p.reload();
    await checkHome();
    await p.click('#goStudent');
    assert.equal(await scheme(),'light');
    await p.click('#portalBrand');
    await p.click('#goTeacher');
    assert.equal(await scheme(),'light');
    await p.getByRole('button',{name:'Passa al tema scuro'}).click();
    await p.click('#portalBrand');
    await p.click('#goFree');
    assert.equal(await scheme(),'dark');
    assert.equal(await bg('.console'),'rgb(0, 0, 0)');
    assert.deepEqual(errors,[]);
    console.log('Tema, persistenza e navigazione OK');
  } finally {await browser.close();}
})();
