/* Boot only after all classic scripts have loaded; works on static hosting and file://. */
let lastStudentDiagnostics=null;
function finishStudentDiagnostics(){if(sqlDiagnostics){lastStudentDiagnostics=sqlDiagnostics;sqlDiagnostics=null;}}
const runTaskCore=runTask;
runTask=function(...args){
  lastStudentDiagnostics=null;sqlDiagnostics=new Set();
  try{return runTaskCore(...args);}finally{
    finishStudentDiagnostics();
    const notices=lastStudentDiagnostics;
    if(notices?.size){const target=$('feedback');const note=document.createElement('span');note.className='sql-warning';note.textContent=[...notices].map(key=>SQL_I18N.ui(key)).join(' ');target.append(document.createElement('br'),note);}
    lastStudentDiagnostics=null;
  }
};
SQL_I18N.applyLessons(lessons);
lessons[0].steps[0].text+='<br><br><span class="simulator-note">'+esc(SQL_I18N.ui('sql.dialect'))+'</span>'; 
try{if(new URLSearchParams(location.search).get('riprendi')==='1'){const r=JSON.parse(localStorage.getItem('domecose-sql-resume')||'null');const index=lessons.findIndex(l=>l.id===([0,1].includes(r?.lessonId??r?.lesson)?(r?.lessonId??r?.lesson)+15:(r?.lessonId??r?.lesson)));if(index>=0){lessonIndex=index;let step=Number.isInteger(r.step)?r.step:0;if(currentLesson().topic==='JOIN'&&r.joinSteps!==2&&step>0)step--;if(currentLesson().kind==='intro'&&r.introVersion!==2)step=[0,1,2,3,2,4,0][step]??0;stepIndex=Math.max(0,Math.min(step,currentLesson().steps.length-1));mode=['guide','practice','challenge'].includes(r.mode)?r.mode:'guide';}}}catch(e){}
// Link diretto a una lezione dalle pagine statiche: ?lezione=<id> (ignorato dopo un cambio di lingua, che usa ?riprendi=1).
try{const params=new URLSearchParams(location.search),id=params.get('lezione');const index=id==null||params.get('riprendi')==='1'?-1:lessons.findIndex(l=>String(l.id)===id);if(index>=0){lessonIndex=index;stepIndex=0;mode='guide';}}catch(e){}
// Restore the actual site branding when running under DomeCose. Local copies remain available offline.
if(['www.domecose.it','domecose.it'].includes(location.hostname)){
  const logo=document.querySelector('.brand-link img');logo.onerror=()=>{logo.onerror=null;logo.src='assets/favicon.svg';};logo.src='/home/assets/brand/domecose.svg';
  document.querySelector('link[rel="icon"]').href='/home/assets/brand/favicon-glass.svg';
}
render();
SQL_I18N.init();
