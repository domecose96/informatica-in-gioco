const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
const p=await browser.newPage();
p.setDefaultTimeout(15000);
const errors=[];p.on('pageerror',e=>errors.push(e.message));

await p.route(/^https?:/,r=>r.abort());
await p.goto(url);await p.click('#goFree');
const choose=async lang=>{await p.click('#languageTrigger');await p.click('[data-lang="'+lang+'"]')};
const edit=async s=>p.evaluate(s=>document.querySelector('.CodeMirror').CodeMirror.setValue(s),s);
const output=()=>p.textContent('#termOutput');
const done=async()=>{await p.waitForSelector('#run:enabled');};
await choose('java');await p.click('#run');await done();
assert.match(await output(),/Ciao mondo!/);
await edit('import java.util.Scanner; public class Main {public static void main(String[] args){System.out.print("Nome? ");Scanner s=new Scanner(System.in); System.out.println("Ciao "+s.nextLine());}}');
await p.click('#run');await p.waitForFunction(()=>!document.querySelector('#input').disabled||!document.querySelector('#run').disabled);
assert.ok(await p.isEnabled('#input'));await p.fill('#input','Luca');await p.press('#input','Enter');await done();
assert.match(await output(),/Ciao Luca/);
await p.click('#newFile');await p.fill('#fields input','Auto.java');await p.click('#ok');
await edit('package Noleggio; public class Auto {public int costo(int giorni,int prezzo){return giorni*prezzo;}}');
await p.click('#tree [aria-label="src/Main.java"]');
await edit('package Noleggio; import java.util.Scanner; public class Main {public static void main(String[] args){Scanner s=new Scanner(System.in); System.out.print("Giorni: ");int n=s.nextInt();System.out.print("Prezzo: ");int k=s.nextInt();System.out.println("Euro "+new Auto().costo(n,k));}}');
await p.click('#compile');await done();assert.match(await p.textContent('#status'),/riuscita/);
await p.click('#run');
for(const value of ['3','7']){
  await p.waitForFunction(()=>!document.querySelector('#input').disabled||!document.querySelector('#run').disabled);
  assert.ok(await p.isEnabled('#input'));
  await p.fill('#input',value);await p.press('#input','Enter');
}
await done();assert.match(await output(),/Euro 21/);
await edit('public class Main { public static void main(String[] args) { int x = ; }}');
await p.click('#compile');await done();assert.match(await p.textContent('#diagRows'),/Main.java/);
assert.equal(await p.textContent('#diagRows td:nth-child(2)'),'1');
assert.equal(await output(),'');
await edit('public class Main { public static void main(String[] args) { throw new RuntimeException("prova"); }}');
await p.click('#run');await done();assert.match(await p.textContent('#diagRows'),/prova/);
await edit('public class Main { public static void main(String[] args) { while(true){} }}');
await p.click('#run');await p.waitForFunction(()=>document.querySelector('#status').textContent==='In esecuzione');
await p.click('#stop');await done();assert.match(await output(),/interrotta/);
await edit('public class Main {public static void main(String[] args){System.out.println(new java.util.Scanner(System.in).nextInt()+5);}}');
await p.addInitScript(()=>Object.defineProperty(WebAssembly,'Suspending',{value:undefined}));
await p.reload();await p.click('#goFree');await p.fill('#stdin','originale');await choose('java');
await p.fill('#stdin','37');await p.click('#run');await done();assert.match(await output(),/^42/);
await choose('py');assert.equal(await p.inputValue('#stdin'),'');
await choose('java');assert.equal(await p.inputValue('#stdin'),'37');
await choose('c');assert.equal(await p.inputValue('#stdin'),'originale');
assert.deepEqual(errors,[]);
console.log('Java verificato con package, Scanner, errori, Stop e input anticipato.');
}finally{await browser.close()}
})()
