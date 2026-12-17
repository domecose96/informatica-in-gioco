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
  const first=async text=>p.waitForFunction(t=>document.querySelector('#pythonHints:not([hidden]) [aria-selected=true] span')?.textContent.startsWith(t),text);
  const hidden=async()=>{await p.waitForTimeout(100);assert(await p.isHidden('#pythonHints'));};
  await choose('py');
  const suggest=async(src,query,expected)=>{
    await edit(src);await type('.'+query);await first(expected);
    assert(await p.isHidden('#javaHints'));
  };
  await suggest('import math\nmath','sq','sqrt(');
  await p.keyboard.press('Tab');await type('25');
  assert.equal(await p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getValue()),'import math\nmath.sqrt(25)');
  await suggest('import random as r\nr','randin','randint(');
  await p.keyboard.press('Escape');await hidden();await p.keyboard.press('Control+Space');await first('randint(');
  await suggest('input().strip().split()','app','append(');
  await suggest('numeri = [1,2]\nnumeri','app','append(');
  await suggest('d = {}\nd','it','items(');
  await suggest('nome = input()\nnome','upp','upper(');
  await suggest('"ciao"','low','lower(');
  await suggest('from collections import Counter\nc=Counter()\nc','most','most_common(');
  await suggest('import saluti\nsaluti','sal','saluta(');
  for(const src of ['# math','s = "math',"'''math"]){await edit(src);await type('.');await hidden();}
  const create=async(name,source)=>{
    await p.click('#newFile');await p.fill('#fields input',name+'.py');await p.click('#ok');await edit(source);
  };
  await create('veicolo','class Mezzo:\n    def accendi(self): pass\nclass Veicolo(Mezzo):\n    def frena(self, n): pass\n    def __segreto(self): pass');
  const auto='from veicolo import Veicolo as V\nclass Auto(V):\n    def __init__(self):\n        self.targa = "A"\n    def frena(self, forza): pass\n    def guida(self):\n        ';
  await create('auto',auto+'pass');
  await suggest(auto+'super()','fr','frena(n)');
  await suggest(auto+'self','ta','targa');
  await edit(auto+'pass');
  await p.click('#tree [aria-label="src/main.py"]');
  const main='from auto import Auto\nauto = Auto()\nauto';
  await suggest(main,'','accendi()');
  assert.deepEqual(await p.locator('#pythonHints span').allTextContents(),['accendi()','frena(forza)','guida()','targa']);
  assert.match(await p.textContent('#pythonHints small >> nth=0'),/Mezzo/);
  await suggest(main+'.targa','upp','upper(');
  await suggest('from auto import Auto\ndef prova(a: Auto):\n    a','fre','frena(forza)');
  await p.keyboard.press('Enter');await type('3');
  assert.match(await p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getValue()),/a.frena\(3\)$/);
  for(const lang of ['java','c','cpp']){await choose(lang);await edit('import math\nmath');await type('.');await hidden();}
  assert.deepEqual(errors,[]);console.log('Python hints OK');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
