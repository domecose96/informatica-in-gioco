from pathlib import Path
import re, json, os
from playwright.sync_api import sync_playwright
folder=Path(__file__).resolve().parents[1]
def html(folder,lang,seed=None):
 h=(folder/'index.html').read_text();h=re.sub(r'<link rel="stylesheet" href="([^"?]+)\?[^\"]+">',lambda m:'<style>'+(folder/m[1]).read_text()+'</style>',h)
 seed=dict(seed or {});seed['domecose-sql-language']=lang
 return re.sub(r'<script src="([^"?]+)\?[^\"]+"></script>',lambda m:'<script>'+('const memory='+json.dumps(seed)+';Object.defineProperty(window,"localStorage",{value:{getItem:k=>memory[k]||null,setItem:(k,v)=>memory[k]=v}});' if m[1]=='i18n.js' else '')+(folder/m[1]).read_text()+'</script>',h)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox'])
 for lang in ['it','en','fr']:
  page=b.new_page(viewport={'width':1440,'height':900});err=[];page.on('pageerror',lambda e:err.append(str(e)));page.set_content(html(folder,lang,{'dilum-sql-course-v3':json.dumps({'drafts':{'11:practice':'SELECT 1;','30:challenge':'SELECT 2;'},'completed':{'12:challenge':True}})}),wait_until='domcontentloaded');page.wait_for_timeout(80)
  assert page.evaluate('saved.drafts["11:practice"]')=='SELECT 1;';assert page.evaluate('saved.completed["12:challenge"]');assert page.locator('#progressSummary').inner_text()=='0 / 21';assert page.locator('#lessonSelect,#progress').count()==0
  for i in range(21):
   page.evaluate('(i)=>goLesson(i)',i)
   for st in range(page.evaluate('currentLesson().steps.length')):
    page.evaluate('(s)=>setStep(s)',st)
    if i>=6:
     assert page.locator('.source-block').is_hidden();assert page.locator('.lab-placeholder').count()==0,(lang,i,st,page.locator('#tableArea').inner_text())
   for mode in ['practice','challenge']:
    page.evaluate('(m)=>switchMode(m)',mode)
    if i==0:
     page.locator('#controls button').nth(1).click();assert page.locator('#feedback').inner_text()==page.evaluate('SQL_I18N.ui("quiz.select")')
     page.locator('[data-choice]').nth(page.evaluate('currentTask().correct')).click();page.locator('#controls button').nth(1).click();assert page.locator('#feedback').inner_text()==page.evaluate('SQL_I18N.ui(mode==="practice"?"quiz.correctPractice":"quiz.correctChallenge")')
    else:
     page.evaluate("$('sqlInput').value=currentTask().sql;runTask(true)")
    assert page.locator('#feedback').get_attribute('class').endswith('good'),(lang,i,mode,page.locator('#feedback').inner_text())
  assert page.locator('#progressSummary').inner_text()=='21 / 21'
  page.evaluate('goLesson(7);switchMode("practice")')
  for query,key in [("SELECT * FROM ordini WHERE importo = '1299';",'sql.types'),('SELECT 10/0;','sql.zero')]:
   page.evaluate('(sql)=>{$("sqlInput").value=sql;runTask(false)}',query);assert page.locator('.sql-warning').inner_text()==page.evaluate('(key)=>SQL_I18N.ui(key)',key)
  page.evaluate('$("sqlInput").value="SELECT 1=1=1;";runTask(false)');assert page.locator('#feedback').inner_text()==page.evaluate('SQL_I18N.ui("sql.chain")')
  page.evaluate('$("sqlInput").value="SELECT 1;";runTask(false)');assert page.locator('.sql-warning').count()==0
  for w,h in [(1920,1080),(1440,900),(1280,720),(1024,768),(800,600),(390,844),(360,640)]:
   page.set_viewport_size({'width':w,'height':h})
   for i in [0,1,3,7,12,14,16,19,20]:
    page.evaluate('(i)=>{goLesson(i);switchMode("practice")}',i);page.wait_for_timeout(8)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(lang,w,h,i)
    assert page.locator('#controls button').count()==3
    assert page.locator('#controls .control-short').count()>=2,(lang,w,h,i)
  assert not err,err
  print(lang,'127 steps, 42 tasks, diagnostics, saved progress, 7 viewports OK',flush=True);page.close()
 b.close()
