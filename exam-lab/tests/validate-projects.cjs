// Run with Node and Playwright installed. Network access is blocked.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
const assert=require('node:assert/strict'),p=await browser.newPage({viewport:{width:1250,height:700}});
p.setDefaultTimeout(2200);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:/,r=>r.abort());
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
await p.goto(url);await p.click('#goFree');
const choose=async lang=>{await p.click('#languageTrigger');await p.click('[data-lang="'+lang+'"]');assert.equal(await p.getAttribute('[data-lang="'+lang+'"]','aria-selected'),'true')};
const checkSpacing=async trace=>{
  const gaps=await p.evaluate(trace=>{
    const rect=id=>document.getElementById(id).getBoundingClientRect();
    const code=rect('codePane'),term=rect('terminalPane'),diag=rect('diagPanel'),text=rect('tracePane');
    const horizontal=matchMedia('(min-width:851px)').matches;
    const sizes=[horizontal?term.left-code.right:term.top-code.bottom];
    if(trace)sizes.push(text.top-term.bottom,rect('traceSplit').height);
    if(diag.height)sizes.push(diag.top-(trace?text:term).bottom,rect('diagResize').height);
    return sizes;
  },trace);
  assert.ok(gaps.every(size=>size>0&&Math.abs(size-gaps[0])<0.5),JSON.stringify(gaps));
};
for(const width of [1390,780]){
  await p.setViewportSize({width,height:820});
  await p.click('#diagToggle');
  await checkSpacing(false);
  await p.press('#diagResize','ArrowUp');
  await checkSpacing(false);
  // Exercise the exam layout without starting a real session.
  await p.evaluate(()=>{for(const id of ['tracePane','traceSplit'])document.getElementById(id).hidden=false;document.getElementById('editorLayout').classList.add('exam-layout')});
  await checkSpacing(true);
  await p.click('#diagToggle');
  await checkSpacing(true);
  await p.evaluate(()=>{for(const id of ['tracePane','traceSplit'])document.getElementById(id).hidden=true;document.getElementById('editorLayout').classList.remove('exam-layout')});
}
await p.setViewportSize({width:1250,height:700});
const checkGutter=async selector=>{
  await p.waitForFunction(sel=>{
    const button=document.querySelector(sel).getBoundingClientRect();
    const gutter=document.querySelector('#codePane .CodeMirror-gutters').getBoundingClientRect();
    return button.width>0&&Math.abs(button.right-gutter.right)<1;
  },selector,{timeout:1500});
};
await checkGutter('#sourceToggle');
await p.click('#languageTrigger');
for(const logo of await p.locator('#languageMenu .languageMark').all()){
  assert.match(await logo.evaluate(el=>getComputedStyle(el).backgroundImage),/image\/svg/);
}
await p.click('#languageTrigger');
await p.click('#sourceToggle');
const transfer=p.waitForEvent('download');await p.click('#downloadSource');assert.equal((await transfer).suggestedFilename(),'main.c');
await p.click('#sourceToggle');const picker=p.waitForEvent('filechooser');await p.click('#loadSource');
await (await picker).setFiles({name:'main.c',mimeType:'text/plain',buffer:Buffer.from('// test')});
await p.waitForFunction(()=>document.querySelector('.CodeMirror').CodeMirror.getValue()==='// test',null,{timeout:1500});
assert.equal(await p.locator('header #save,header #importSource').count(),0);
assert.equal(await p.locator('#sourceMenu svg').count(),3);
await p.click('#file');assert.ok(await p.isHidden('#renameDialog'));
await p.click('#sourceToggle');await p.click('#renameSource');
await p.fill('#fileName','programma');await p.press('#fileName','Enter');
assert.match(await p.textContent('#file'),/programma.c/);
await choose('cpp');await p.dblclick('#file');assert.equal(await p.textContent('#fileExt'),'.cpp');
await p.press('#fileName','Escape');await choose('c');
const code=()=>p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getValue());
await p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.setValue('// prova'));
await p.evaluate(()=>document.querySelector('#termOutput').textContent='Output C');
const hint=p.locator('#editorApp footer>span:last-child');
const original=await hint.boundingBox();
await choose('py');assert.ok(await p.isEnabled('#run'));
assert.equal((await hint.boundingBox()).x,original.x);
assert.ok(await p.isVisible('#workspace aside .transfers'));
await choose('c');assert.equal(await code(),'// prova');assert.equal(await p.textContent('#termOutput'),'Output C');assert.ok(await p.isEnabled('#run'));
await choose('py');
await p.waitForSelector('.CodeMirror');
const add=async(name)=>{await p.fill('#fields input',name);await p.click('#ok')};
assert.equal(await p.locator('.star[aria-pressed=true]').evaluate(b=>getComputedStyle(b).color),'rgb(255, 220, 56)');
await p.click('#workspace .examSelectTrigger');
await p.click('.examSelectPopup .examSelectOption');
const row=path=>'#tree [data-path="'+path+'"]';
const tab=path=>'#tabs [data-path="'+path+'"]';
await p.dblclick(tab('src/main.py')+' button:first-child');await p.fill('#fileName','avvio');await p.click('#confirmRename');
await p.dragAndDrop(tab('src/saluti.py'),tab('src/avvio.py'),{targetPosition:{x:6,y:12}});
assert.equal(await p.getAttribute('#tabs .tab:first-child','data-path'),'src/saluti.py');
await p.dragAndDrop(row('README.txt'),row('src'));
await p.waitForSelector(row('src/README.txt'));
await p.dragAndDrop(row('src/README.txt'),row('src/avvio.py'),{targetPosition:{x:45,y:3}});
assert.equal(await p.getAttribute('#tree .node:nth-child(2)','data-path'),'src/README.txt');
await p.dblclick(tab('src/saluti.py')+' button:first-child');
await p.click('#cancelRename');
await p.click('#newFile');await add('esempio.py');
await p.keyboard.type('print(123)');
await p.click('#tree [aria-label="File principale · src/esempio.py"]');
assert.equal(await p.locator('.star[aria-pressed=true]').evaluate(b=>getComputedStyle(b).color),'rgb(255, 220, 56)');
await p.click('[aria-label="Opzioni src"]');await p.getByText('Rinomina o sposta').click();await add('moduli');
await p.reload();await p.click('#goFree');await choose('py');assert.equal(await p.locator('#tree .star[aria-pressed=true]').evaluate(b=>b.parentElement.dataset.path),'moduli/esempio.py');
assert.equal(await p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getValue()),'print(123)');
assert.equal(await p.getAttribute('#tree .node:nth-child(2)','data-path'),'moduli/README.txt');
assert.equal(await p.getAttribute('#tabs .tab:first-child','data-path'),'moduli/saluti.py');
const download=p.waitForEvent('download');await p.click('#save');await p.click('#fields .downloadProject');const file=await download;
await p.click('#importSource');await p.setInputFiles('#fields input[type=file]',{name:'importato.zip',mimeType:'application/zip',buffer:require('fs').readFileSync(await file.path())});await p.click('#ok');
await p.click('#tree [aria-label="moduli/esempio.py"]');
assert.equal(await p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getValue()),'print(123)');
await choose('java');assert.ok(await hint.isVisible());await p.click('#newProject');await p.selectOption('#fields select','java');await add('Canile');
assert.equal(await p.locator('#tree .star[aria-pressed=true]').evaluate(b=>b.parentElement.dataset.path),'src/Main.java');
await p.setViewportSize({width:375,height:720});
await p.click('#toggle');await p.click('#newDir');await add('cartella');
await p.click('[aria-label="Opzioni cartella"]');await p.getByText('Nuovo file',{exact:true}).first().click();await add('Classe.java');
await p.keyboard.type('class Classe {}');await p.click('#toggle');await p.click('[aria-label="Opzioni cartella"]');
await p.click('#fields .danger');await p.click('#ok');assert.equal(await p.locator('[aria-label="Opzioni cartella"]').count(),0);
await p.setViewportSize({width:1250,height:700});
await choose('py');assert.equal(await code(),'print(123)');await choose('c');
for(const lang of ['cpp','c']){
await p.click('#languageTrigger');await p.click('[data-lang="'+lang+'"]');assert.equal(await p.inputValue('#lang'),lang);
}
await choose('cpp');
await p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.setValue('// C++'));
await choose('java');await choose('cpp');assert.equal(await code(),'// C++');
await choose('py');await p.click('#editorBrand');await p.click('#goFree');assert.equal(await code(),'// C++');
await p.goto(new URL('progetti.html',url).href);await p.waitForSelector('#workspace .strip');assert.equal(await p.textContent('#languageValue'),'Python');
for(const [lang,name,source] of [['py','modulo.py','print(42)'],['java','Auto.java','public class Auto {}']]){
  await choose(lang);
  assert.equal(await p.textContent('#compile .toolText'),'Compila');
  const project=await p.inputValue('#projects');
  const main=await p.getAttribute('#tree .star[aria-pressed=true]','aria-label');
  const upload=async content=>{
    await p.click('#importSource');
    await p.setInputFiles('#fields input[type=file]',{name,mimeType:'text/plain',buffer:Buffer.from(content)});
    assert.ok(await p.isHidden('#fields input:not([type=file])'));
    await p.selectOption('#fields select','');
    await p.click('#ok');await p.waitForSelector('#dialog',{state:'hidden'});
  };
  await upload(source);
  assert.equal(await p.inputValue('#projects'),project);
  assert.equal(await code(),source);
  assert.equal(await p.getAttribute('#tree .star[aria-pressed=true]','aria-label'),main);
  p.once('dialog',d=>d.dismiss());await upload('annullato');assert.equal(await code(),source);
  p.once('dialog',d=>d.accept());await upload(source+' ');assert.equal(await code(),source+' ');
  await p.click('#save');
  const single=p.waitForEvent('download');
  await p.click('#fields .downloadFile');
  const downloaded=await single;
  assert.equal(downloaded.suggestedFilename(),name);
  assert.equal(require('fs').readFileSync(await downloaded.path(),'utf8'),source+' ');
  while(await p.locator('#tabs .close').count())await p.locator('#tabs .close').first().click();
  await p.click('#save');
  assert.ok(await p.isDisabled('#fields .downloadFile'));
  const zip=p.waitForEvent('download');
  await p.click('#fields .downloadProject');
  assert.match((await zip).suggestedFilename(),/\.zip$/);
}
assert.deepEqual(errors,[]);console.log('Progetti multifile e selettore C/C++ verificati.');
}finally{await browser.close()}})()
