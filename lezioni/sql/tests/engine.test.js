/* Run with Node.js >= 18: node tests/engine.test.js */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const appSource=['engine.js','lessons.js','storage.js','course.js','visualizations.js','boot.js','index.html'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
assert.match(fs.readFileSync(path.join(root,'index.html'),'utf8'),/<a class="brand-link"[^>]*><img src="\.\.\/\.\.\/domecose\.svg" alt="DomeCose">/);
for(const lang of ['it','en','fr']){
 const memory={'domecose-sql-language':lang,'dilum-sql-course-v3':JSON.stringify({drafts:{'11:practice':'SELECT 1;','30:challenge':'SELECT 2;'},completed:{'12:challenge':true}})};
 const ctx=vm.createContext({localStorage:{getItem:k=>memory[k]??null,setItem:(k,v)=>memory[k]=v},document:{documentElement:{}},location:{search:''},URLSearchParams,console});
 for(const f of ['i18n.js','engine.js','lessons.js','storage.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
 const ev=code=>vm.runInContext(code,ctx);
 const plain=x=>JSON.parse(JSON.stringify(x));
 assert.equal(ev('lessons.length'),21);assert.equal(ev('lessons.reduce((s,l)=>s+l.steps.length,0)'),127);
 assert.equal(ev('new Set(lessons.map(l=>l.id)).size'),21);
 assert.equal(ev('saved.drafts["11:practice"]'),'SELECT 1;');assert.equal(ev('saved.completed["12:challenge"]'),true);assert.equal(ev('saved.schemaVersion'),1);
 assert.equal(ev('SQL_I18N.uiKeys.every(k=>SQL_I18N.ui(k).length>0)'),true);
 const keys=new Set(ev('SQL_I18N.uiKeys'));for(const m of appSource.matchAll(/SQL_I18N\.ui\(["']([^"']+)["']\)/g))assert(keys.has(m[1]),'Missing key: '+m[1]);
 for(const key of keys)assert(appSource.includes(JSON.stringify(key))||appSource.includes("'"+key+"'"),'Unused key: '+key);
 assert.throws(()=>ev('SQL_I18N.ui("not.a.real.key")'),/Unknown UI translation key/);
 assert.deepEqual(plain(ev(`sqlDiagnostics=new Set();let check=runSQL("SELECT 1299 = '1299', 10/0, 5%0, NULL IS NULL, 3 BETWEEN 1 AND 5;");({rows:check.rows,cols:check.cols,warnings:[...sqlDiagnostics]})`)),{rows:[[0,null,null,1,1]],cols:["1299 = '1299'",'10 / 0','5 % 0','NULL IS NULL','3 BETWEEN 1 AND 5'],warnings:['sql.types','sql.zero']});
 assert.deepEqual(plain(ev(`sqlDiagnostics=new Set();runSQL("SELECT 1 = 1 AND 2 = 2, NULL = 1, 5 / 2;").rows`)),[[1,null,2.5]]);
 assert.deepEqual(plain(ev('[...sqlDiagnostics]')),[]);
 assert.throws(()=>ev('runSQL("SELECT 1 = 1 = 1;")'),{message:ev('SQL_I18N.ui("sql.chain")')});
 assert.throws(()=>ev('runSQL("SELECT 3 BETWEEN 1 AND 5 = 1;")'),{message:ev('SQL_I18N.ui("sql.chain")')});
 assert.equal(ev('a67Query("SELECT 1 UNION SELECT 1;").result.rows.length'),1);
 assert.equal(ev('a67Query("SELECT 1 UNION ALL SELECT 1;").result.rows.length'),2);
 console.log('Engine, lesson IDs, storage and translation keys:',lang,'OK');
}

const siteRoot=path.resolve(root,'../..');
const homeSource=fs.readFileSync(path.join(siteRoot,'home-assets/home.js'),'utf8');
const homePage=fs.readFileSync(path.join(siteRoot,'index.html'),'utf8');
const homeSetup=homeSource.match(/const topics=.*?const totalTasks=curriculum\.length\*2;/s);
assert.ok(homeSetup,'Home curriculum configuration not found');
const homeCtx=vm.createContext({});
vm.runInContext(homeSetup[0],homeCtx);
const homeData=JSON.parse(JSON.stringify(vm.runInContext('({topics,curriculum,totalLessons,totalTasks})',homeCtx)));
const courseCtx=vm.createContext({localStorage:{getItem:()=>null,setItem:()=>{}},document:{documentElement:{}},location:{search:''},URLSearchParams,console});
for(const f of ['i18n.js','engine.js','lessons.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),courseCtx,{filename:f});
const courseIds=JSON.parse(JSON.stringify(vm.runInContext('lessons.map(l=>l.id)',courseCtx)));
assert.deepEqual(homeData.curriculum,courseIds);
assert.equal(homeData.totalLessons,courseIds.length);
assert.equal(homeData.totalTasks,courseIds.length*2);
assert.equal(courseIds.every(id=>Object.hasOwn(homeData.topics,id)),true);
assert.match(homePage,/class="tag">21 lezioni</);
assert.match(homePage,/class="tag">42 attività</);
assert.match(homePage,/<progress id="studentBar" max="42"/);
assert.match(homePage,/<article class="entry" data-status="coming-soon"/);
assert.match(homePage,/src="lezioni\/assembly\/anteprima\.webp(?:\?[^"]*)?"[^>]*\balt="Prima lezione di Assembly 8086 con la CPU completa"/);
console.log('Home curriculum, progress totals and resume topics: OK');
