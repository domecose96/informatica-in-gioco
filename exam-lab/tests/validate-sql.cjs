// SQL nell'editor libero: database che resta, barra dei database, risultati, Stop, controllo, suggerimenti.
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
  const p=await browser.newPage({acceptDownloads:true}),errors=[];
  p.setDefaultTimeout(30000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort());
  await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');await p.click('#goFree');
  await p.click('#languageTrigger');await p.click('[data-lang="sql"]');
  assert.equal((await p.textContent('#file')).trim().replace(/\s*✎$/,''),'main.sql');
  assert.equal((await p.textContent('#compile')).trim(),'Controlla');
  const edit=s=>p.evaluate(s=>{const c=document.querySelector('.CodeMirror').CodeMirror;c.setValue(s);c.setCursor(c.posFromIndex(s.length));c.focus();},s);
  const run=async id=>{await p.click(id||'#run');await p.waitForSelector('#run:enabled');await p.waitForTimeout(150);return p.textContent('#sqlResults');};
  const tree=()=>p.textContent('#sqlTree');
  // Pannello dei risultati al posto del terminale, barra dei database a sinistra.
  assert(await p.isVisible('#sqlSide'));assert(!await p.isVisible('#term'));
  assert.equal(await p.inputValue('#sqlDbs'),'0');
  let out=await run();
  assert.match(out,/3 istruzioni eseguite/);assert.match(out,/Riga 4CREATETabella creata/);assert.match(out,/Riga 11INSERT3 righe inserite/);
  assert.deepEqual(await p.$$eval('#sqlResults .sqlGrid tbody tr',r=>r.map(x=>x.textContent)),['1Sara8.2','2Anna7.5']);
  assert.match(await tree(),/studenti3/);
  // Il database resta: rieseguire la CREATE dà errore, cancellarla non toglie la tabella.
  out=await run();assert.match(out,/Riga 4Errorela tabella studenti esiste già/);
  assert.equal(await p.locator('.dc-error-mark').count(),1);
  await edit("SELECT count(*) FROM studenti;");out=await run();assert.match(out,/count\(\*\)13/);
  // Solo la selezione; errori con suggerimento del nome giusto.
  await edit("INSERT INTO studenti(nome) VALUES ('Zoe');\nSELECT nome FROM studenti WHERE nome='Zoe';");
  await p.evaluate(()=>{const c=document.querySelector('.CodeMirror').CodeMirror;c.setSelection({line:1,ch:0},{line:1,ch:80});});
  out=await run();assert.match(out,/selezione \(righe 2–2\)/);assert.match(out,/Nessuna riga/);
  await edit('SELECT nme FROM studenti;');out=await run();assert.match(out,/la colonna nme non esisteForse intendevi nome\?/);
  // Stop: il database torna com'era prima dell'esecuzione.
  await edit("INSERT INTO studenti(nome) VALUES ('Prima');\nWITH RECURSIVE x(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM x) SELECT count(*) FROM x;");
  await p.click('#run');await p.waitForTimeout(1200);await p.click('#stop');await p.waitForSelector('#run:enabled');
  assert.match(await p.textContent('#sqlResults'),/tornato com'era prima/);
  await edit("SELECT count(*) FROM studenti WHERE nome='Prima';");out=await run();assert.match(out,/count\(\*\)10/);
  // Controlla non modifica il database.
  await edit('DELETE FROM studenti;');await run('#compile');
  assert.equal(await p.textContent('#buildStatus'),'Nessun errore');assert.match(await tree(),/studenti3/);
  await edit('SELECT * FROM studenti WHERE');await run('#compile');
  assert.equal(await p.textContent('#buildStatus'),'Controllo non riuscito');
  // Nuovo database, Sfoglia e Struttura, esportazione e importazione.
  await p.click('#sqlNewDb');await p.fill('#sqlDialogInput','negozio');await p.click('#sqlDialogOk');
  await p.waitForFunction(()=>/Nessuna tabella/.test(document.getElementById('sqlTree').textContent));
  await edit("CREATE TABLE prodotti(id INTEGER PRIMARY KEY, nome TEXT, prezzo REAL);\nINSERT INTO prodotti(nome,prezzo) VALUES ('penna',1.5),('quaderno',3);");await run();
  assert.match(await tree(),/prodotti2/);
  await p.click('#sqlTree .node .filename');await p.waitForSelector('#sqlBrowse .sqlGrid');
  assert.match(await p.textContent('#sqlBrowse'),/Righe 1–2 di 2/);
  await p.click('[data-view="structure"]');await p.waitForSelector('#sqlStructure .sqlCreate');
  assert.match(await p.textContent('#sqlStructure'),/idINTEGER.*PRIMARY KEY/);
  const [download]=await Promise.all([p.waitForEvent('download'),p.click('#sqlExport').then(()=>p.click('#sqlMenu button:has-text("(.sql)")'))]);
  const dump=fs.readFileSync(await download.path(),'utf8');
  assert.match(dump,/INSERT INTO "prodotti" VALUES \(2, 'quaderno', 3\);/);
  await p.click('#sqlSide .examSelectTrigger');await p.click('#examSelectPopup button:has-text("scuola")');assert.match(await tree(),/studenti3/);
  const file=path.join(require('node:os').tmpdir(),'negozio-copia.sql');fs.writeFileSync(file,dump);
  await p.setInputFiles('#sqlFile',file);
  await p.waitForFunction(()=>/prodotti2/.test(document.getElementById('sqlTree').textContent));
  assert.deepEqual(await p.$$eval('#sqlDbs option',o=>o.map(x=>x.textContent)),['scuola','negozio','negozio-copia']);
  await p.click('#sqlTree .node .more');await p.click('#sqlMenu button:has-text("Svuota")');await p.click('#sqlDialogOk');
  await p.waitForFunction(()=>/prodotti0/.test(document.getElementById('sqlTree').textContent));
  await p.click('#sqlManage');await p.click('#sqlMenu button:has-text("Elimina database")');await p.click('#sqlDialogOk');
  assert.equal(await p.locator('#sqlDbs option').count(),2);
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
  assert(!await p.isVisible('#sqlSide'));assert(await p.isVisible('#term'));
  assert.deepEqual(errors,[]);console.log('SQL verificato: database che resta, risultati, Stop, controllo, import/export e suggerimenti.');
}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
