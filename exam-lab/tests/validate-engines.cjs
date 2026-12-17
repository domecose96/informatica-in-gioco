const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
const p=await browser.newPage();
await p.goto(url);await p.click('#goFree');
for(const lang of ['c','py','java','cpp','java','py','c']){
await p.click('#languageTrigger');await p.click('[data-lang="'+lang+'"]');
await p.click('#run');await p.waitForSelector('#run:enabled',{timeout:65000});
const result=await p.textContent('#termOutput');console.log(lang,result.slice(0,200));
assert.match(result,/Ciao/);
}
}finally{await browser.close()}
})()
