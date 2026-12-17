const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await browser.newPage(),errors=[];
  p.setDefaultTimeout(2800);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.route(/^https?:/,r=>r.abort());
  await p.goto(url);await p.click('#goFree');
  const choose=async lang=>{await p.click('#languageTrigger');await p.click('[data-lang="'+lang+'"]');};
  const edit=async s=>p.evaluate(s=>{
    const cm=document.querySelector('.CodeMirror').CodeMirror;
    cm.setValue(s);cm.setCursor(cm.posFromIndex(s.length));cm.focus();
  },s);
  const type=s=>p.keyboard.type(s,{delay:35});
  const first=async text=>p.waitForFunction(t=>document.querySelector('#javaHints:not([hidden]) [aria-selected=true] span')?.textContent.startsWith(t),text);
  const hidden=async()=>{await p.waitForTimeout(100);assert(await p.isHidden('#javaHints'));};
  await choose('java');await edit('');await type('System.');await first('out');
  await p.keyboard.press('ArrowDown');await first('err');await p.keyboard.press('ArrowUp');
  await p.keyboard.press('Tab');await type('.pri');await first('println(');
  await p.keyboard.press('Enter');await type('"Ciao"');
  assert.equal(await p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getValue()),'System.out.println("Ciao")');
  await edit('Scanner sc = new Scanner(System.in);\nsc');await type('.');await first('nextLine');
  await p.keyboard.press('Escape');await hidden();await p.keyboard.press('Control+Space');await first('nextLine');
  await p.click('#javaHints [aria-selected=true]');await hidden();
  await edit('String nome = "A";\nnome');await type('.leng');await first('length(');
  for(const s of ['// System','String a = "System','/* System']){await edit(s);await type('.');await hidden();}
  await edit('Math');await type('.sq');await first('sqrt(');
  const create=async(name,source)=>{
    await p.click('#newFile');await p.fill('#fields input',name+'.java');await p.click('#ok');await edit(source);
  };
  await create('Mezzo','package base; public class Mezzo { public String targa; public void accendi(){} protected void controlla(){} void locale(){} private void segreto(){} }');
  await create('Guida','package prova; public interface Guida { void guida(); default void sosta(){} static void fabbrica(){} }');
  await create('Veicolo','package prova; public abstract class Veicolo extends base.Mezzo implements Guida { public void frena(int forza){} public void frena(){} public static int totale; protected void arresta(){} void prova(){} }');
  await create('Auto','package prova; public class Auto extends Veicolo { @Override public void frena(int valore){} public void guida(){} private int motore; public String testo="public void falso(){}"; /* public void ignora(){} */ }');
  const suggestions=async prefix=>{
    await edit(prefix);await type('.');await p.waitForSelector('#javaHints:not([hidden])');
    return p.locator('#javaHints [role=option]').evaluateAll(items=>items.map(e=>[e.querySelector('span').textContent,e.querySelector('small').textContent]));
  };
  const names=rows=>rows.map(row=>row[0]);
  const parent=await suggestions('package prova; public class Auto extends Veicolo {\n void test(){\n super');
  assert(names(parent).includes('controlla()'));
  assert(names(parent).includes('frena(int forza)'));
  await edit('package prova; public class Auto extends Veicolo { @Override public void frena(int valore){} public void guida(){} private int motore; public String testo="public void falso(){}"; /* public void ignora(){} */ }');
  await p.click('#tree [aria-label="src/Main.java"]');
  const src='package prova; public class Main {\n void test(){\n Auto auto = new Auto();\n ';
  const items=await suggestions(src+'auto');
  assert.deepEqual(names(items).sort(),['accendi()','arresta()','frena()','frena(int valore)','guida()','prova()','sosta()','targa','testo'].sort());
  assert.equal(new Map(items).get('frena(int valore)'),'void · Auto');
  assert.equal(new Map(items).get('accendi()'),'void · Mezzo');
  await type('acc');await first('accendi(');await p.keyboard.press('Tab');
  assert.equal(await p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getValue()),src+'auto.accendi()');
  assert.deepEqual(names(await suggestions(src+'Auto')),['totale']);
  const other=names(await suggestions('package altro;\n Auto auto = new Auto();\n auto'));
  assert(!other.includes('arresta()')&&!other.includes('prova()'));
  assert(names(await suggestions(src+'auto.targa')).includes('length()'));
  for(const lang of ['py','c','cpp']){await choose(lang);await edit('System');await type('.');await hidden();}
  assert.deepEqual(errors,[]);console.log('Java hints OK');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
