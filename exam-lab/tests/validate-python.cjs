const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
const p=await browser.newPage();
p.setDefaultTimeout(7500);
const errors=[];p.on('pageerror',e=>errors.push(e.message));

await p.route(/^https?:/,r=>r.abort());
await p.goto(url);await p.click('#goFree');
const choose=async lang=>{await p.click('#languageTrigger');await p.click('[data-lang="'+lang+'"]')};
const edit=async s=>p.evaluate(s=>document.querySelector('.CodeMirror').CodeMirror.setValue(s),s);
const output=()=>p.textContent('#termOutput');
const done=async()=>{await p.waitForSelector('#run:enabled');};
await choose('py');await p.click('#run');await done();
assert.match(await output(),/Ciao, Exam Lab!/);
await edit('nome = input("Nome? ")\nprint("Ciao",nome)');
await p.click('#run');await p.waitForFunction(()=>!document.querySelector('#input').disabled||!document.querySelector('#run').disabled);
await p.fill('#input','Luca');await p.press('#input','Enter');await done();
assert.match(await output(),/Ciao Luca/);
await edit('print(1/0)');await p.click('#run');await done();
assert.match(await p.textContent('#diagRaw'),/src\/main.py.*line 1[\s\S]*ZeroDivisionError/);
assert.doesNotMatch(await output(),/ZeroDivisionError/);
await edit('if True print(1)');await p.click('#compile');await done();
assert.match(await p.textContent('#diagRows'),/SyntaxError/);
await edit('while True: pass');await p.click('#compile');await done();
assert.match(await p.textContent('#status'),/riuscita/);
assert.equal(await p.textContent('#diagRows'),'');
await p.click('#run');await p.waitForFunction(()=>document.querySelector('#status').textContent==='In esecuzione');
await p.click('#stop');await done();assert.match(await output(),/interrotta/);
await p.click('[aria-label="File principale · src/saluti.py"]');
await p.click('#tree [aria-label="src/saluti.py"]');
await edit('import sys\nprint("fine", sys.stdin.readline() == "")');
await p.click('#run');await p.waitForSelector('#input:enabled');await p.click('#terminalEOF');await done();
assert.match(await output(),/fine True/);
await choose('java');assert.ok(await p.isEnabled('#run'));
await choose('c');assert.ok(await p.isEnabled('#run'));
assert.equal(await output(),'');
await choose('cpp');assert.ok(await p.isEnabled('#compile'));
await p.addInitScript(()=>{Object.defineProperty(WebAssembly,'Suspending',{value:undefined});});
await p.reload();await p.click('#goFree');await p.fill('#stdin','input C');await choose('py');
await p.click('#tree [aria-label="src/saluti.py"]');
await edit('print(int(input()) + int(input()))');await p.fill('#stdin','123\n34');await p.click('#run');await done();
assert.match(await output(),/^157/);
await choose('c');assert.equal(await p.inputValue('#stdin'),'input C');
assert.deepEqual(errors,[]);
console.log('Python verificato con input interattivo e anticipato.');
}finally{await browser.close()}
})()
