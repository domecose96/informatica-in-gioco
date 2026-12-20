// SQL nell'editor libero: esecuzione, errori in italiano con la riga, controllo, suggerimenti.
// Serve la cartella via http perché il Worker SQLite carica vendor/sqljs/.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const server=http.createServer((req,res)=>{
  const file=path.join(root,decodeURIComponent(new URL(req.url,'http://x').pathname));
  if(!file.startsWith(root)||!fs.existsSync(file)||fs.statSync(file).isDirectory()){res.writeHead(404);return res.end();}
  res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});
  fs.createReadStream(file).pipe(res);
});
(async()=>{
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
  const p=await browser.newPage(),errors=[];
  p.setDefaultTimeout(30000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
  await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');await p.click('#goFree');
  await p.click('#languageTrigger');await p.click('[data-lang="sql"]');
  assert.equal((await p.textContent('#file')).trim().replace(/\s*✎$/,''),'main.sql');
  assert.equal((await p.textContent('#compile')).trim(),'Controlla');
  const edit=s=>p.evaluate(s=>{const c=document.querySelector('.CodeMirror').CodeMirror;c.setValue(s);c.setCursor(c.posFromIndex(s.length));c.focus();},s);
  const run=async id=>{await p.click(id||'#run');await p.waitForSelector('#run:enabled');return p.textContent('#termOutput');};
  let out=await run();
  assert.match(out,/Riga 2 · CREATE: fatto/);assert.match(out,/Riga 9 · INSERT: 3 righe modificate/);
  assert.match(out,/nome \| media\n-+\+-+\nSara \| 8\.2\nAnna \| 7\.5\n\(2 righe\)/);
  await edit("CREATE TABLE t(a INT);\nINSERT INTO t VALUES (1),(2);\nSELECT * FROM nonesiste;\nSELECT 1;");
  out=await run();
  assert.match(out,/Riga 3: la tabella nonesiste non esiste/);assert.doesNotMatch(out,/^1$/m);
  assert.equal(await p.locator('.dc-error-mark').count(),1);
  await edit('SELECT * FROM t WHERE');
  await run('#compile');
  assert.equal(await p.textContent('#buildStatus'),'Controllo non riuscito');
  // Ogni esecuzione parte da un database nuovo.
  await edit("CREATE TABLE t(a INT);");await run();out=await run();assert.doesNotMatch(out,/esiste già/);
  // Suggerimenti: parole chiave, tabelle, colonne dopo l'alias.
  const hints=async()=>{await p.waitForTimeout(250);return p.evaluate(()=>{const m=document.getElementById('sqlHints');return m&&!m.hidden?[...m.querySelectorAll('[role=option] span')].map(e=>e.textContent):[];});};
  await edit('CREATE TABLE clienti(id INTEGER PRIMARY KEY, nome TEXT, citta TEXT);\nsel');await p.keyboard.type('e',{delay:40});
  assert.deepEqual(await hints(),['select']);await p.keyboard.press('Tab');
  assert.match(await p.evaluate(()=>document.querySelector('.CodeMirror').CodeMirror.getValue()),/\nselect$/);
  await edit('CREATE TABLE clienti(id INTEGER PRIMARY KEY, nome TEXT, citta TEXT);\nSELECT c.ci FROM clienti c');
  await p.evaluate(()=>{const c=document.querySelector('.CodeMirror').CodeMirror;c.setCursor({line:1,ch:11});});
  await p.keyboard.type('t',{delay:40});assert.deepEqual(await hints(),['citta']);await p.keyboard.press('Escape');
  // Con i suggerimenti spenti nelle impostazioni non compare nulla.
  await p.click('#editorSettingsToggle');assert(await p.isVisible('#hintSetting'));await p.uncheck('#autoComplete');await p.click('#editorSettingsToggle');
  await edit('CREATE TABLE clienti(id INTEGER);\nsel');await p.keyboard.type('e',{delay:40});assert.deepEqual(await hints(),[]);
  // Tornando al C il compilatore e il nome del file tornano quelli di prima.
  await p.click('#languageTrigger');await p.click('[data-lang="c"]');
  assert.equal((await p.textContent('#compile')).trim(),'Compila');
  assert.deepEqual(errors,[]);console.log('SQL verificato: esecuzione, errori, controllo e suggerimenti.');
}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
