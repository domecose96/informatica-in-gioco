const $=id=>document.getElementById(id);const starter=`#include <stdio.h>

int main() {
    printf("Ciao mondo!");
    return 0;
}
`;
const cppStarter=`#include <iostream>
using namespace std;

int main() {
    cout << "Ciao mondo!";
    return 0;
}
`;
const samples={c:starter,cpp:cppStarter,sql:sqlStarter};
function syncNativeLanguage(){
  if(typeof sqlSyncMode==='function')sqlSyncMode();
  if(projectMode||projectLanguage(lang))return;
  // SQL non ha input da tastiera: "Compila" diventa un controllo degli errori.
  const sql=lang==='sql',tool=$('compile').querySelector('.toolText');
  $('mode').textContent=sql?'SQLite 3 · WebAssembly · il database resta finché la pagina è aperta':interactive?'Clang 21 · WebAssembly · input interattivo JSPI':'Clang 21 · WebAssembly · input anticipato (browser non compatibile JSPI)';
  $('batch').hidden=interactive||sql;
  if(tool)tool.textContent=sql?'Controlla':'Compila';
  $('compile').title=sql?'Controlla gli errori senza mostrare i risultati':'Compila senza eseguire';
  $('compile').setAttribute('aria-label',$('compile').title);
  if(typeof syncProjectPrefs==='function')syncProjectPrefs();
}
const editorMode=value=>value==='c'?'text/x-csrc':value==='sql'?'text/x-sqlite':'text/x-c++src';
let projectJob=null;
let lastProjectResult=null;
const batchInputs={py:'',java:''},runtimeLoads={};

const shareResultButton=document.createElement('button');
shareResultButton.id='shareResult';
shareResultButton.type='button';
shareResultButton.textContent='Condividi risultato';
shareResultButton.title='Condividi il risultato con i partecipanti';
shareResultButton.hidden=true;
document.getElementById('clear')?.before(shareResultButton);

function syncShareResultButton(){
  const session=typeof projectEditor!=='undefined'?projectEditor.session():null;
  shareResultButton.hidden=!lastProjectResult||!session||session!==lastProjectResult.session||!projectMode;
}
function shareProjectResult(){
  const session=typeof projectEditor!=='undefined'?projectEditor.session():null;
  if(!lastProjectResult||!session||session!==lastProjectResult.session||!projectMode)return;
  session.share(lastProjectResult.text);
  status('Risultato condiviso');
  shareResultButton.textContent='Risultato condiviso ✓';
  setTimeout(()=>{shareResultButton.textContent='Condividi risultato';},1800);
}
shareResultButton.onclick=shareProjectResult;
window.syncShareResultButton=syncShareResultButton;
function loadProjectRuntime(engine){
  if(!runtimeLoads[engine])runtimeLoads[engine]=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    const py=engine==='py';
    script.src=py?'vendor/python-runtime.js?v=0293-3':'vendor/java-runtime.js?v=010-2';
    script.onload=()=>resolve(py?window.examPythonSource:window.examJavaSource);
    script.onerror=()=>{delete runtimeLoads[engine];script.remove();reject(Error('Impossibile caricare il motore. Riprova.'));};
    document.head.append(script);
  });
  return runtimeLoads[engine];
}
function finishProjectRun(label,error=''){
  if(!projectJob)return;
  const finishedJob=projectJob;
  projectJob.worker?.terminate();
  clearTimeout(projectJob.timeout);
  const session=finishedJob.session;
  const runOutput=finishedJob.output||[];
  projectJob=null;
  active=false;
  controls(false);
  $('lang').disabled=$('run').disabled=$('compile').disabled=$('importSource').disabled=false;
  if(examCtx)$('lang').disabled=$('importSource').disabled=true;
  $('stop').disabled=true;
  if(error)log(error+'\n','err');
  status(label);
  if(session&&session===projectEditor.session()&&!examCtx&&projectMode){
    const text=runOutput.join('')+(error?'\n'+error:'')+(diagText?'\nProblemi\n'+diagText:'');
    lastProjectResult={session,text:'Dal compagno · '+label+'\n'+(text.length>14000?text.slice(0,14000)+'\n… output abbreviato':text)};
  }
  syncShareResultButton();
  if(!$('pairOutput').hidden){
    log('\n'+$('pairOutput').textContent,'out');
    $('pairOutput').hidden=true;$('pairOutput').textContent='';
  }
}
function resumeProjectRun(){
  status('In esecuzione');
  projectJob.timeout=setTimeout(()=>finishProjectRun('Interrotto','Tempo massimo superato.'),15000);
}
async function runProject(check){
  if(active||!projectMode||(examCtx&&(examCtx.finished||lockIncident||!isFullscreen()||$('workspace').inert)))return;
  const py=projectMode==='py',engine=py?'Python':'Java',ext=py?'.py':'.java';
  clearProblems();
  lastProjectResult=null;
  syncShareResultButton();
  const {main,files}=projectEditor.snapshot();
  diagSnapshot={lang:projectMode,main,files,project:projectEditor.projectId()};
  setTerminalVisible(true);
  resetTerminal();
  if(!Object.keys(files).some(path=>path.endsWith(ext)&&files[path]!==null)){
    projectProblems([{message:'Crea un file '+ext+' per iniziare.'}]);return status('Nessun file '+engine);
  }
  if(!check&&(!main.endsWith(ext)||typeof files[main]!=='string')){
    projectProblems([{message:'Seleziona la stella accanto al file '+ext+' da eseguire.'}]);return status('Scegli il file principale');
  }
  active=true;
  $('lang').disabled=$('run').disabled=$('compile').disabled=$('importSource').disabled=true;
  $('stop').disabled=false;
  status('Avvio '+engine+'…');
  const job=projectJob={session:projectEditor.session(),output:[],timeout:setTimeout(()=>finishProjectRun('Errore','Avvio di '+engine+' scaduto.'),45000)};
  try{
    const source=await loadProjectRuntime(projectMode);
    if(job!==projectJob)return;
    // Bootstrap separately so large runtime data never becomes a worker URL.
    const init=`self.onmessage=({data})=>{
      try{new Function(data)();}
      catch(error){postMessage({type:'error',text:String(error)});}
    }`;
    const initURL=URL.createObjectURL(new Blob([init],{type:'text/javascript'}));
    const thread=job.worker=new Worker(initURL);
    thread.addEventListener('message',()=>URL.revokeObjectURL(initURL),{once:true});
    thread.postMessage(source);
    thread.onerror=e=>{if(job===projectJob)finishProjectRun('Errore',e.message||'Errore del motore '+engine+'.');};
    thread.onmessage=({data:d})=>{
      if(job!==projectJob||!d)return;
      switch(d.type){
        case 'problems':if(diagItems.length<300)projectProblems(d.items);break;
        case 'progress':status(d.text);break;
        case 'running':
          clearTimeout(job.timeout);
          resumeProjectRun();
          if(check)status('Compilazione…');
          break;
        case 'output':if(typeof d.text==='string'){job.output.push(d.text);log(d.text,d.stream==='err'?'err':'out');}break;
        case 'waiting':
          clearTimeout(job.timeout);
          setTerminalVisible(true);status('In attesa di input');controls(true);break;
        case 'limit':finishProjectRun('Interrotto','Limite di output superato.');break;
        case 'error':projectProblems([{message:d.text||'Errore del motore '+engine}]);finishProjectRun('Errore');break;
        case 'done':
          if(check){

            finishProjectRun(d.code?'Compilazione non riuscita':'Compilazione riuscita');
          }else{
            if(!d.code||!diagItems.some(isError))log('\n\n--------------------------------\n'+engine+' · '+main+' · uscita '+d.code+'\n','terminalEnd');
            finishProjectRun(d.code?'Errore / uscita '+d.code:'Completato');
          }
      }
    };
    thread.postMessage({main,files,check,input:interactive?null:$('stdin').value});
  }catch(error){if(job===projectJob)finishProjectRun('Errore',error.message);}
}

let projectMode='',projectEditor=null,nativeState=null;
let examCtx=null;
const projectLanguage=value=>value==='py'||value==='java';
const examLimit=1048576;
function encodeExamProject({main,files}){
  return JSON.stringify({examProject:1,main,files});
}
function examCode(){
  return examCtx&&projectMode?encodeExamProject(projectEditor.snapshot()):get();
}
function validExamPath(path){
  return path.length<=1024&&path.split('/').every(part=>part&&part.trim()===part&&
    !part.endsWith('.')&&!/[\\:*?"<>|\x00-\x1f]/.test(part)&&!['__proto__','constructor','prototype'].includes(part));
}
function readExamProject(engine,code){
  // The same text column holds older plain sources and versioned project snapshots.
  if(code?.startsWith('{"examProject":1,')){
    try{
      const {files,main}=JSON.parse(code);
      if(files&&typeof files==='object'&&!Array.isArray(files)&&
        typeof main==='string'&&(!main||Object.hasOwn(files,main)&&typeof files[main]==='string')&&
        Object.entries(files).every(([path,content])=>validExamPath(path)&&
          (content===null||typeof content==='string')&&
          (!path.includes('/')||files[path.slice(0,path.lastIndexOf('/'))]===null))){
        return {main,files};
      }
    }catch{}
  }
  return engine==='java'?{main:'src/Main.java',files:{src:null,'src/Main.java':code||''}}:
    {main:'main.py',files:{'main.py':code||''}};
}
function projectArchive(name,project){
  const entries=Object.create(null),root=safeFilename(name)+'/';
  entries[root]=new Uint8Array();
  for(const [path,value] of Object.entries(project.files)){
    entries[root+path+(value===null?'/':'')]=fflate.strToU8(value??'');
  }
  return new Blob([fflate.zipSync(entries)],{type:'application/zip'});
}
function downloadExamSource(name,code){
  const engine=name.split('.').pop();
  if(!projectLanguage(engine))return downloadText(name,code);
  const root=name.slice(0,name.lastIndexOf('.'));
  downloadBlob(root+'.zip',projectArchive(root,readExamProject(engine,code)));
}
function projectDownloads(control,project,preview=false){
  const id=control.id+'Files',old=$(id),last=old?.querySelector('select')?.value;
  old?.remove();
  control.textContent=project?'Scarica progetto ZIP':preview?'Scarica sorgente':'Scarica copia';
  if(!project)return;
  const paths=Object.keys(project.files).filter(p=>project.files[p]!==null).sort();
  if(!paths.length){if(preview)setNodeText($('previewSource'),'[Progetto vuoto]');return;}
  const group=el('div',undefined,'examFiles'),select=el('select');
  group.id=id;
  select.setAttribute('aria-label','File del progetto');
  for(const path of paths)select.append(option(path,path));
  select.value=paths.includes(last)?last:project.main||paths[0];
  select.onchange=()=>{if(preview)setNodeText($('previewSource'),project.files[select.value]||'[File vuoto]');};
  group.append(select,button('Scarica file',()=>downloadText(select.value.split('/').pop(),project.files[select.value])));
  control.before(group);
  select.onchange();
}
function freezeProject(frozen){
  $('workspace').inert=frozen;
  if(frozen)$('dialog').close();
}
function projectTools(enabled){queueMicrotask(()=>typeof sqlSyncMode==='function'&&sqlSyncMode());
  $('workspace').hidden=!enabled;
  $('pairButton').hidden=!enabled||!!examCtx;
  $('editorApp').classList.toggle('multifile',enabled);
  $('compile').disabled=$('run').disabled=enabled;
  $('batch').hidden=enabled||interactive;
  for(const [id,title] of [['save',enabled?'Scarica file o progetto ZIP':'Scarica sorgente'],['importSource',enabled?'Importa file o progetto ZIP':'Importa file C o C++']]){
    $(id).title=title;
    $(id).setAttribute('aria-label',title);
  }
}
function enterProjects(value){
  if(!cm||active||projectMode===value)return;
  if(renaming)endRename(true);
  closeEditorExtras();
  if(!projectMode){
    if(!examCtx)persist();
    projectEditor??=createProjectEditor(cm);
    nativeState={problems:{diagItems,diagSnapshot,diagText,diagFailed},stdin:$('stdin').value,doc:cm.getDoc(),output:[...$('termOutput').childNodes],scroll:$('term').scrollTop,
      status:$('status').textContent,mode:$('mode').textContent,build:$('buildStatus').textContent,diag:!$('diagPanel').hidden};
    clearMarks();
    showDiagnostics(false);
    projectTools(true);
    $('buildStatus').textContent='';
  }
  if(projectMode&&!examCtx)batchInputs[projectMode]=$('stdin').value;
  const py=value==='py';
  $('stdin').value=examCtx?'':batchInputs[value];
  resetTerminal();
  status('Pronto');
  $('mode').textContent=(py?'Python 3.13 · WebAssembly':'Java · javac + TeaVM')+' · '+(interactive?'input interattivo':'input anticipato');
  $('compile').disabled=$('run').disabled=false;
  $('batch').hidden=interactive;
  clearProblems();showDiagnostics(false);
  projectMode=value;
  syncProjectPrefs();
  projectEditor.activate(value);
  cm.refresh();
}
function leaveProjects(){
  if(!projectMode)return;
  closeEditorExtras();
  if(projectJob)finishProjectRun('Interrotto');
  if(projectMode&&!examCtx)batchInputs[projectMode]=$('stdin').value;
  $('stdin').value=nativeState.stdin;
  clearMarks();
  projectEditor.detach();
  cm.swapDoc(nativeState.doc);
  projectMode='';
  projectTools(false);
  syncProjectPrefs();
  $('searchToggle').disabled=false;
  $('termOutput').replaceChildren(...nativeState.output);
  $('term').scrollTop=nativeState.scroll;
  status(nativeState.status);
  $('mode').textContent=nativeState.mode;
  $('buildStatus').textContent=nativeState.build;
  ({diagItems,diagSnapshot,diagText,diagFailed}=nativeState.problems);
  renderDiagnostics();
  showDiagnostics(nativeState.diag);
  nativeState=null;
  sourceChanged();
  cm.refresh();
}

let drafts={...samples},lang='c',worker=null,workerURL=null,active=false,timer=null,bootTimer=null,ready=false;
let names={c:'main',cpp:'main',sql:'main'};
const validName=s=>/^[\p{L}\p{N}_][\p{L}\p{N}_. -]{0,99}$/u.test(s)&&!s.endsWith('.')&&!s.endsWith(' ');const ext=()=>lang==='c'?'.c':lang==='sql'?'.sql':'.cpp';const filename=()=>names[lang]+ext();function renderName(){const label=$('file');const icon=document.createElement('span');icon.textContent='✎';icon.setAttribute('aria-hidden','true');label.replaceChildren(document.createTextNode(filename()+' '),icon);label.title=filename()+' · Doppio clic o F2 per rinominare';$('fileExt').textContent=ext();}
let renaming=false,applyFileName=null;
function renameSource(name,suffix,apply){
  renaming=true;
  applyFileName=apply;
  $('fileName').value=name;
  $('fileExt').textContent=suffix;
  $('renameError').textContent='';
  $('renameDialog').showModal();
  $('fileName').select();
}
function beginRename(){
  if(examCtx||active||renaming||projectMode)return;
  renameSource(names[lang],ext(),value=>{
    if(!validName(value))throw Error('Usa lettere, numeri, punti, spazi, trattini o underscore.');
    names[lang]=value;
    renderName();
    sourceChanged();
  });
}
function endRename(save){
  if(!renaming)return;
  if(save){
    let value=$('fileName').value.trim();
    const suffix=$('fileExt').textContent;
    if(suffix&&value.toLowerCase().endsWith(suffix.toLowerCase()))value=value.slice(0,-suffix.length);
    try{
      if(!value)throw Error('Inserisci il nome del file.');
      applyFileName(value);
    }catch(error){
      $('renameError').textContent=error.message;
      $('fileName').focus();
      return false;
    }
  }
  renaming=false;
  applyFileName=null;
  $('renameDialog').close();
  return true;
}
$('renameForm').onsubmit=e=>{e.preventDefault();endRename(true);};
$('cancelRename').onclick=()=>endRename(false);
$('renameDialog').oncancel=e=>{e.preventDefault();endRename(false);};
$('renameDialog').onkeydown=e=>e.stopPropagation();
$('fileName').oninput=()=>$('renameError').textContent='';
$('file').ondblclick=beginRename;
$('file').onclick=e=>{if(e.detail===0)beginRename();};
$('codePane').addEventListener('keydown',e=>{
  if(e.key==='F2'&&!projectMode&&!examCtx&&!renaming){e.preventDefault();beginRename();}
});
const fileMenu=$('sourceMenu');
$('sourceToggle').onclick=e=>{
  e.preventDefault();
  if(examCtx||projectMode)return;
  if(fileMenu.matches(':popover-open'))return fileMenu.hidePopover();
  const rect=$('sourceToggle').getBoundingClientRect();
  fileMenu.style.left=rect.left+'px';
  fileMenu.style.top=rect.bottom+5+'px';
  $('renameSource').disabled=$('loadSource').disabled=active;
  fileMenu.showPopover();
};
fileMenu.ontoggle=()=> $('sourceToggle').setAttribute('aria-expanded',String(fileMenu.matches(':popover-open')));
for(const [id,action] of [['renameSource',beginRename],['loadSource',()=>$('importSource').click()],['downloadSource',()=>$('save').click()]]){
  $(id).onclick=()=>{fileMenu.hidePopover();action();};
}
renderName();const interactive=typeof WebAssembly.Suspending==='function'&&typeof WebAssembly.promising==='function';$('batch').hidden=interactive;$('mode').textContent=interactive?'Clang 21 · WebAssembly · input interattivo JSPI':'Clang 21 · WebAssembly · input anticipato (browser non compatibile JSPI)';const cm=window.CodeMirror?CodeMirror.fromTextArea($('source'),{lineNumbers:true,gutters:['CodeMirror-linenumbers','dc-gutter'],mode:'text/x-csrc',indentUnit:4,tabSize:4,extraKeys:{Tab:c=>c.replaceSelection('    '), 'Ctrl-Enter':()=>run(),'Cmd-Enter':()=>run()}}):null;const get=()=>cm?cm.getValue():$('source').value;const set=s=>{if(cm){cm.setValue(s);restorePins();}else $('source').value=s;};function persist(){if(projectMode)return;if(examCtx){saveExamDraft();}else drafts[lang]=get();$('lines').textContent=get().split('\n').length+' righe';}
// Keep annotations out of the sources, shared documents and submissions.
const linePins=new Map();
function pinKey(path){
  const scope=examCtx?'exam:'+examCtx.session.code+':'+examCtx.name:'free';
  return JSON.stringify([scope,projectMode||lang,projectMode?projectEditor.pinIdentity(path):null]);
}
function paintPin(doc,n,on){
  for(const layer of ['background','gutter'])doc[on?'addLineClass':'removeLineClass'](n,layer,'pinnedLine');
}
function pinned(line){return line.bgClass?.split(' ').includes('pinnedLine');}
function movePins(from,to){
  const key=pinKey(from),next=to&&pinKey(to);
  if(key===next)return;
  let rows=linePins.get(key);
  try{
    const store=examCtx?sessionStorage:localStorage;
    rows??=JSON.parse(store.getItem('dc-line:'+key));
    store.removeItem('dc-line:'+key);
    if(next){
      if(rows?.length)store.setItem('dc-line:'+next,JSON.stringify(rows));
      else store.removeItem('dc-line:'+next);
    }
  }catch{}
  linePins.delete(key);
  if(next){
    if(rows?.length)linePins.set(next,rows);
    else linePins.delete(next);
  }
}
function savePins(){
  const key=pinKey(),rows=[];
  cm.eachLine(line=>{if(pinned(line))rows.push(cm.getLineNumber(line));});
  if(rows.length)linePins.set(key,rows);else linePins.delete(key);
  try{
    if(!projectMode&&!examCtx)return;
    if(rows.length)(examCtx?sessionStorage:localStorage).setItem('dc-line:'+key,JSON.stringify(rows));
    else (examCtx?sessionStorage:localStorage).removeItem('dc-line:'+key);
  }catch{}
}
function restorePins(clear=false){
  if(!cm)return;
  const key=pinKey();
  let rows=linePins.get(key);
  if(clear)rows=[];
  if(!rows&&(projectMode||examCtx))try{rows=JSON.parse((examCtx?sessionStorage:localStorage).getItem('dc-line:'+key));}catch{}
  if(Array.isArray(rows)&&rows.length)linePins.set(key,rows);
  cm.operation(()=>{
    cm.eachLine(line=>{if(pinned(line))paintPin(cm,line,false);});
    if(Array.isArray(rows))for(const n of rows)if(Number.isInteger(n)&&n>=0&&n<cm.lineCount())paintPin(cm,n,true);
  });
  if(clear)savePins();
}
if(cm){
  cm.on('gutterClick',(editor,n,gutter,event)=>{
    if(gutter!=='CodeMirror-linenumbers'||event.button>0||!workspaceResizeAllowed())return;
    editor.operation(()=>paintPin(editor,n,!pinned(editor.getLineHandle(n))));
    savePins();
  });
  cm.on('changes',(editor,changes)=>{
    if(changes.some(c=>c.origin==='setValue'))return;
    if(linePins.has(pinKey())&&changes.some(c=>c.from.line!==c.to.line||c.text.length>1))savePins();
  });
  restorePins();
}
set(drafts[lang]);if(cm)cm.on('change',()=>{persist();if(!projectMode)sourceChanged();});else $('source').oninput=()=>{persist();sourceChanged();};persist();
let diagText='',diagItems=[],diagMarks=[],diagLines=[],diagSnapshot=null,diagFailed=false,diagRawMode=false,didRun=false,didCompile=false,compileOnlyJob=false;
function showDiagnostics(open){$('diagPanel').hidden=!open;$('diagToggle').setAttribute('aria-expanded',String(open));if(cm)requestAnimationFrame(()=>cm.refresh());}
function clearMarks(){if(!cm)return;cm.operation(()=>{for(const m of diagMarks)m.clear();for(const [line,cls] of diagLines)if(cm.getLineNumber(line)!=null)cm.removeLineClass(line,'background',cls);cm.clearGutter('dc-gutter');});diagMarks=[];diagLines=[];}
function clearProblems(){
  clearMarks();
  diagSnapshot=null;diagText='';diagItems=[];diagFailed=false;
  $('diagStale').hidden=true;
  renderDiagnostics();
}
function projectProblems(items){
  if(!diagSnapshot?.files||!Array.isArray(items))return;
  for(const item of items){
    if(diagItems.length>=300||!item||typeof item.message!=='string')break;
    const file=typeof item.file==='string'?item.file:'';
    const line=Number.isSafeInteger(item.line)&&item.line>0?item.line:0;
    const col=Number.isSafeInteger(item.col)&&item.col>0?item.col:0;
    const kind=item.kind==='warning'?'warning':'error';
    const message=item.message.slice(0,4000);
    diagItems.push({file,line,col,kind,message});
    const detail=typeof item.detail==='string'&&item.detail?item.detail.slice(-16000):
      [file,line||'',kind,message].filter(Boolean).join(': ');
    diagText+=detail.trimEnd()+'\n';
  }
  sourceChanged();
  if(diagItems.length)showDiagnostics(true);
}
function sourceCurrent(){
  if(!diagSnapshot)return false;
  if(projectMode){
    if(diagSnapshot.lang!==projectMode||diagSnapshot.project!==projectEditor.projectId())return false;
    const {main,files}=projectEditor.snapshot(),prior=diagSnapshot.files;
    return prior&&main===diagSnapshot.main&&Object.keys(files).length===Object.keys(prior).length&&
      Object.keys(files).every(path=>files[path]===prior[path]);
  }
  return diagSnapshot.lang===lang&&diagSnapshot.code===get()&&diagSnapshot.filename===filename();
}
function sourceChanged(){
  if(!diagSnapshot)return;
  if(projectMode&&diagSnapshot.project!==projectEditor.projectId()){
    clearProblems();showDiagnostics(false);return;
  }
  if(!diagText&&!diagFailed)return;
  clearMarks();
  const current=sourceCurrent();
  $('diagStale').hidden=current;
  if(current&&diagItems.length)markDiagnostics();
  renderDiagnostics();
}
function resetDiagnostics(job){clearMarks();diagText='';diagItems=[];diagFailed=false;didRun=false;diagSnapshot={lang:job.lang,code:job.code,filename:job.filename};$('diagStale').hidden=true;renderDiagnostics();}
function readDiagnostics(){const result=[];for(const line of diagText.split(/\r?\n/)){let m=line.match(/^(.+?):(\d+):(\d+):\s*(fatal error|error|warning|note|remark):\s*(.*)$/i);if(m){result.push({file:m[1],line:Number(m[2]),col:Number(m[3]),kind:m[4].toLowerCase(),message:m[5]});continue;}m=line.match(/^(.+?):(\d+):\s*(fatal error|error|warning|note|remark):\s*(.*)$/i);if(m){result.push({file:m[1],line:Number(m[2]),col:1,kind:m[3].toLowerCase(),message:m[4]});continue;}m=line.match(/^(?:(.*?):\s*)?(fatal error|error|warning|note|remark):\s*(.*)$/i);if(m)result.push({file:m[1]||'',line:0,col:0,kind:m[2].toLowerCase(),message:m[3]});}return result;}
function isError(d){return d.kind==='error'||d.kind==='fatal error';}function ownLine(d){if(projectMode)return d.line>0&&typeof diagSnapshot?.files?.[d.file]==='string'&&Object.hasOwn(diagSnapshot.files,d.file);return d.line>0&&diagSnapshot&&(d.file===diagSnapshot.filename||d.file.replace(/\\/g,'/').endsWith('/'+diagSnapshot.filename));}
function jump(d){if(!sourceCurrent()||!ownLine(d))return;if(projectMode&&d.file!==projectEditor.activeFile())projectEditor.openProblem(d.file);const line=d.line-1;if(cm){if(line>=cm.lineCount())return;const ch=Math.min(Math.max(0,d.col-1),cm.getLine(line).length);cm.setCursor({line,ch});cm.scrollIntoView({line,ch},90);cm.focus();}else{const t=$('source'),lines=t.value.split('\n');if(line>=lines.length)return;const pos=lines.slice(0,line).reduce((a,b)=>a+b.length+1,0)+Math.min(d.col-1,lines[line].length);t.focus();t.setSelectionRange(pos,pos);}}
function markDiagnostics(){if(!cm||!sourceCurrent())return;const byLine=new Map();cm.operation(()=>{for(const d of diagItems){if((projectMode&&d.file!==projectEditor.activeFile())||!ownLine(d)||(!isError(d)&&d.kind!=='warning'))continue;const line=d.line-1;if(line>=cm.lineCount())continue;const prior=byLine.get(line);if(!prior||isError(d))byLine.set(line,d);const text=cm.getLine(line),ch=Math.min(Math.max(0,d.col-1),text.length);if(ch<text.length){const match=text.slice(ch).match(/^[\p{L}\p{N}_]+/u);diagMarks.push(cm.markText({line,ch},{line,ch:ch+(match?match[0].length:1)},{className:isError(d)?'dc-error-mark':'dc-warning-mark',title:d.message}));}}for(const [line,d] of byLine){const cls=isError(d)?'dc-error-line':'dc-warning-line';cm.addLineClass(line,'background',cls);diagLines.push([cm.getLineHandle(line),cls]);const marker=document.createElement('span');marker.className='dc-marker'+(isError(d)?'':' warning');marker.textContent=isError(d)?'●':'▲';marker.title=d.message;marker.onclick=()=>jump(d);cm.setGutterMarker(line,'dc-gutter',marker);}});}
function renderDiagnostics(){const errors=diagItems.filter(isError).length,warnings=diagItems.filter(d=>d.kind==='warning').length;const summary=errors+' '+(errors===1?'errore':'errori')+' · '+warnings+' '+(warnings===1?'avviso':'avvisi');$('diagSummary').textContent=summary;$('diagToggle').textContent='Problemi'+(errors||warnings?' · '+summary:'');for(const id of ['diagSummary','diagToggle']){$(id).classList.toggle('has-errors',!!errors||diagFailed);$(id).classList.toggle('has-warnings',!errors&&!!warnings);}const rows=$('diagRows');rows.replaceChildren();const current=sourceCurrent();for(const d of diagItems){const tr=document.createElement('tr');const kind=isError(d)?'Errore':d.kind==='warning'?'Avviso':d.kind==='note'?'Nota':'Info';const values=[kind,d.line||'—',d.col||'—',((projectMode||!ownLine(d))&&d.file?d.file+': ':'')+d.message];for(let i=0;i<values.length;i++){const td=document.createElement('td');td.textContent=values[i];if(i===0)td.className=isError(d)?'diag-error':d.kind==='warning'?'diag-warning':'diag-note';if(i===3&&projectMode&&d.file){const path=el('strong',d.file,'problemPath');td.replaceChildren(path,document.createTextNode(d.message));}tr.append(td);}if(ownLine(d)&&current){tr.dataset.jump='';tr.tabIndex=0;tr.title='Vai a '+d.file+' · riga '+d.line;tr.onclick=()=>jump(d);tr.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();jump(d);}};}rows.append(tr);}$('diagRaw').textContent=diagText||'Nessun problema rilevato.';$('diagEmpty').textContent=diagFailed?'Compilazione non riuscita. Apri Dettagli per il log completo.':diagText?'Nessun messaggio con posizione. Apri Dettagli.':'Nessun problema rilevato.';$('diagTable').hidden=diagRawMode;$('diagEmpty').hidden=diagRawMode||diagItems.length>0;$('diagRaw').hidden=!diagRawMode;}
function receiveDiagnostic(text){diagText+=text;diagItems=readDiagnostics();renderDiagnostics();$('diagStale').hidden=sourceCurrent();if(diagItems.length)showDiagnostics(true);}
function completeDiagnostics(){diagItems=readDiagnostics();renderDiagnostics();clearMarks();markDiagnostics();if(diagItems.length||diagFailed)showDiagnostics(true);}
$('diagToggle').onclick=()=>showDiagnostics($('diagPanel').hidden);$('diagClose').onclick=()=>showDiagnostics(false);$('diagView').onclick=()=>{diagRawMode=!diagRawMode;$('diagView').textContent=diagRawMode?'Elenco messaggi':'Dettagli';$('diagView').setAttribute('aria-pressed',String(diagRawMode));renderDiagnostics();};
let termScrollFrame=0,termFollow=true,executionMs=0,executionStarted=null;
function terminalNearEnd(){const t=$('term');return t.scrollHeight-t.scrollTop-t.clientHeight<30;}
$('term').addEventListener('scroll',()=>{termFollow=terminalNearEnd();},{passive:true});
function followTerminal(force=false){if(force)termFollow=true;if(!termFollow||termScrollFrame)return;termScrollFrame=requestAnimationFrame(()=>{termScrollFrame=0;if(termFollow){const t=$('term');t.scrollTop=t.scrollHeight;}});}
function resetTerminal(){if(termScrollFrame)cancelAnimationFrame(termScrollFrame);termScrollFrame=0;termFollow=true;$('termOutput').replaceChildren();$('term').scrollTop=0;}
function log(s,cls='sys'){if(!s||cls==='sys'&&!/interrott|superato|non riuscit|Errore|Limite/i.test(s))return;const out=$('termOutput'),last=out.lastElementChild;if(last?.className===cls&&last.firstChild?.nodeType===Node.TEXT_NODE)last.firstChild.appendData(s);else{const span=document.createElement('span');span.className=cls;span.textContent=s;out.append(span);}followTerminal();}
function status(s){$('status').textContent=s;$('status').title=s;}
function controls(wait){$('input').disabled=!wait;$('input').placeholder='';$('inputTools').hidden=true;$('terminalEOF').hidden=!wait;if(!wait)$('input').value='';$('input').style.width='1ch';$('send').disabled=!wait;$('eof').disabled=!wait;if(wait){$('input').focus({preventScroll:true});followTerminal(true);}}
function pauseExecutionClock(){if(executionStarted!==null){executionMs+=performance.now()-executionStarted;executionStarted=null;}}
function finish(s){pauseExecutionClock();active=false;$('compile').disabled=!!examCtx?.finished;$('importSource').disabled=!!examCtx;clearTimeout(timer);controls(false);$('run').disabled=false;$('stop').disabled=true;$('lang').disabled=!!examCtx;$('file').disabled=!!examCtx;status(s);}
function limit(ms){clearTimeout(timer);timer=setTimeout(()=>stop('Tempo massimo superato.'),ms);}function disposeWorker(){clearTimeout(bootTimer);if(worker){worker.terminate();worker=null;}if(workerURL){URL.revokeObjectURL(workerURL);workerURL=null;}ready=false;}function stop(msg='Esecuzione interrotta.'){if(lang==='sql'&&!projectMode&&typeof sqlStop==='function'&&sqlStop(msg))return;if(projectJob)return finishProjectRun('Interrotto',msg);if(compileOnlyJob&&active){$('buildStatus').textContent='Compilazione interrotta';$('buildStatus').className='error';}disposeWorker();log('\n'+msg+'\n','sys');finish('Interrotto');}function run(compileOnly=false){if(projectMode)return runProject(compileOnly===true);
 compileOnly=compileOnly===true;
 if(active||(examCtx&&(examCtx.finished||lockIncident||!isFullscreen())))return;didCompile=false;compileOnlyJob=compileOnly;if(!compileOnly)setTerminalVisible(true);else showDiagnostics(true);$('buildStatus').textContent=compileOnly?'Compilazione…':'';$('buildStatus').className='';if(renaming)endRename(true);active=true;executionMs=0;executionStarted=null;$('file').disabled=true;if(!compileOnly)resetTerminal();$('run').disabled=true;$('compile').disabled=true;$('importSource').disabled=true;$('stop').disabled=false;$('lang').disabled=true;controls(false);status('Avvio…');limit(240000);
 const job={type:'run',lang,filename:filename(),code:get(),compileOnly,interactive:!compileOnly&&interactive,stdin:interactive?'':$('stdin').value,clangURL:new URL('vendor/clang/bundle.js',location.href).href};resetDiagnostics(job);if(lang==='sql'){runSql(job);return;}
 function launch(mode){
  disposeWorker();status('Avvio worker…');log('[Avvio] '+mode+' · '+location.protocol+'\n','sys');
  function fail(reason){if(!active)return;console.warn('[Worker] '+reason);if(mode===(location.protocol==='file:'?'data-module':'blob-module')){launch(location.protocol==='file:'?'blob-module':'data-module');}else if(mode!=='blob-classic'){launch('blob-classic');}else{stop('Avvio non riuscito. Invia il messaggio completo mostrato qui sopra.');}}
  try{
   const src=$('worker').textContent;
   if(mode==='data-module'){worker=new Worker('data:text/javascript;charset=utf-8,'+encodeURIComponent(src),{type:'module'});}
   else{workerURL=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));worker=new Worker(workerURL,{type:mode==='blob-classic'?'classic':'module'});}
   const current=worker;
   bootTimer=setTimeout(()=>{if(worker===current&&!ready)fail('Nessuna risposta dal worker entro 8 secondi');},8000);
   worker.onmessage=({data:d})=>{if(worker!==current)return;
    if(d.type==='ready'){clearTimeout(bootTimer);ready=true;if(workerURL){URL.revokeObjectURL(workerURL);workerURL=null;}log('[Worker pronto]\n','sys');if(job.interactive&&!d.interactive){disposeWorker();log('Questo worker non supporta l’input interattivo JSPI.\n','err');finish('Browser non compatibile');return;}current.postMessage(job);return;}
    if(d.type==='output'){if(d.stream?.startsWith('compile-'))receiveDiagnostic(d.text);else log(d.text,d.stream);}if(d.type==='compileFailed'){diagFailed=true;completeDiagnostics();$('buildStatus').textContent='Compilazione non riuscita';$('buildStatus').className='error';}if(d.type==='compiled'){didCompile=true;}if(d.type==='status')status(d.text);if(d.type==='running'){if(executionStarted===null)executionStarted=performance.now();if(!didRun){didRun=true;completeDiagnostics();}controls(false);status('In esecuzione');limit(15000);}if(d.type==='waiting'){pauseExecutionClock();clearTimeout(timer);setTerminalVisible(true);status('In attesa di input');controls(true);}if(d.type==='done'){completeDiagnostics();if(diagFailed){finish('Compilazione non riuscita');}else if(didCompile){$('buildStatus').textContent='Compilazione riuscita';$('buildStatus').className='ok';if(!diagItems.length)$('diagEmpty').textContent='Compilazione riuscita. Nessun errore o avviso.';finish('Compilazione riuscita');}else if(didRun){pauseExecutionClock();log('\n\n--------------------------------\nProcess exited after '+(executionMs/1000).toFixed(3)+' seconds with return value '+d.code+'\n','terminalEnd');finish(d.code===0?'Completato':'Errore / uscita '+d.code);}else{if(compileOnlyJob){$('buildStatus').textContent='Compilazione non riuscita';$('buildStatus').className='error';showDiagnostics(true);if(!diagText)$('diagEmpty').textContent='Avvio del compilatore non riuscito. Controlla il terminale per i dettagli.';}finish('Avvio non riuscito');}}
   };
   worker.onerror=e=>{if(worker!==current)return;const detail=(e.message||'Errore di caricamento senza dettaglio')+(e.filename?' · '+e.filename+':'+e.lineno:'');if(!ready)fail(detail);else{log('[Errore worker] '+detail+'\n','err');stop('Esecuzione interrotta.');}};
  }catch(e){fail(e.name+': '+e.message);}
 }
 const preferred=location.protocol==='file:'?'data-module':'blob-module';if(worker&&ready){try{worker.postMessage(job);}catch(e){disposeWorker();launch(preferred);}}else launch(preferred);
}

$('run').onclick=()=>run(false);$('compile').onclick=()=>run(true);$('stop').onclick=()=>stop();$('clear').onclick=()=>{resetTerminal();if(!$('input').disabled)$('input').focus({preventScroll:true});};$('terminalEOF').onclick=()=>$('eof').click();function send(){if($('input').disabled)return;const text=$('input').value;termFollow=true;log(text+'\n','in');$('input').value='';controls(false);if(projectJob){resumeProjectRun();projectJob.worker.postMessage({type:'input',text});return;}worker.postMessage({type:'input',text});}$('send').onclick=send;$('input').oninput=()=>{$('input').style.width=Math.max(1,Array.from($('input').value).length+1)+'ch';};$('term').addEventListener('click',()=>{if(!$('input').disabled&&!window.getSelection()?.toString())$('input').focus();});$('input').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();send();}else if((e.ctrlKey&&e.key.toLowerCase()==='d')||(e.ctrlKey&&e.key.toLowerCase()==='z')){e.preventDefault();$('eof').click();}};$('eof').onclick=()=>{if(projectJob&&!$('input').disabled){controls(false);resumeProjectRun();projectJob.worker.postMessage({type:'eof'});return;}if(!active||!worker||$('input').disabled)return;controls(false);worker.postMessage({type:'eof'});};$('lang').onchange=()=>{if(examCtx)return;if(renaming)endRename(true);persist();lang=$('lang').value;renderName();if(cm)cm.setOption('mode',editorMode(lang));syncNativeLanguage();set(drafts[lang]);persist();sourceChanged();};$('save').onclick=()=>{if(projectMode)return projectEditor.chooseDownload();if(renaming)endRename(true);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([get()],{type:'text/plain'}));a.download=filename();a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};if(!interactive)log('Input interattivo non disponibile in questo browser: usa il campo input anticipato.\n');
// Local prototype data: each participant has its own record to avoid cross-tab overwrites.
const cloudConfig=window.EXAMLAB_CLOUD_CONFIG||{}, cloudMode=!!(cloudConfig.url||cloudConfig.publishableKey);
let sessionCache=Object.create(null);
const cloudKinds=new Set(['exams','classes','security']);let cloudState=Object.create(null),cloudVersions=Object.create(null),cloudUser=null,cloudClient=null,cloudInit=null,cloudBusy=false,cloudAuthMode='login',cloudLoadEpoch=0;
const PREFIX='dc-examlab-v7:', read=(key,fallback=null)=>{if(cloudMode)return cloudKinds.has(key)?(cloudUser?(cloudState[key]??fallback):fallback):(sessionCache[key]??fallback);try{return JSON.parse(localStorage.getItem(PREFIX+key))??fallback;}catch{return fallback;}}, write=(key,val)=>{if(cloudMode)return false;try{localStorage.setItem(PREFIX+key,JSON.stringify(val));return true;}catch(e){console.error(e);return false;}}, list=kind=>read(kind,[]), uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2), cleanName=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,'.'), validUser=s=>/^[a-z0-9][a-z0-9_.-]{0,99}$/.test(s)&&!s.endsWith('.')&&!s.includes('..'), fmtTime=ms=>{let v=Math.max(0,Math.ceil(ms/1000));return String(Math.floor(v/60)).padStart(2,'0')+':'+String(v%60).padStart(2,'0');}, partKey=(code,name)=>'p:'+code+':'+name;
// La home mantiene la palette del marchio. Le altre viste condividono la preferenza.
const themeKey='dc-examlab-theme';
let lightTheme=false;
try { lightTheme=localStorage.getItem(themeKey)==='light'; } catch {}
const portalTheme=$('portalTheme');
const editorTheme=portalTheme.cloneNode(true);
editorTheme.id='editorTheme';
editorTheme.hidden=false;
$('editorFullscreen').before(editorTheme);

function applyTheme(home=false){
  document.documentElement.classList.toggle('lightTheme',!home && lightTheme);
  portalTheme.hidden=home;
  const label=lightTheme?'Passa al tema scuro':'Passa al tema chiaro';
  for(const button of [portalTheme,editorTheme]){
    button.title=label;
    button.setAttribute('aria-label',label);
  }
}
portalTheme.onclick=editorTheme.onclick=()=>{
  lightTheme=!lightTheme;
  applyTheme();
  try { localStorage.setItem(themeKey,lightTheme?'light':'dark'); } catch {}
};

let page='home', tab='dashboard', editingExam=null,editingClass=null,selectedMonitor='', freeState=null, updatingEditor=false, lastSave=0, examSaveTimer=null;
function el(tag,txt,cls){const node=document.createElement(tag);if(txt!==undefined)node.textContent=txt;if(cls)node.className=cls;return node;}function button(txt,fn,cls=''){let b=el('button',txt,cls);b.type='button';b.onclick=fn;return b;}function msg(id,text){$(id).textContent=text;}function option(value,text){let o=el('option',text);o.value=value;return o;}function selectOptions(node,rows,placeholder){const old=node.value;node.replaceChildren(option('',placeholder),...rows.map(r=>option(r[0],r[1])));if(rows.some(r=>r[0]===old))node.value=old;else if(rows.length===1)node.value=rows[0][0];}function downloadText(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
// V11 · local teacher account and document archive. Not server-side authentication.
let classPage=0,assignPage=0,monitorPage=0,variantPage=0;
function slicePage(total,size,index){return Math.max(0,Math.min(index,Math.ceil(total/size)-1));}
let teacherAuthenticated=false,archivePage=0,filePage=0,fileTab='traces',fileRenderSeq=0;
const iconHTML={"eye": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/></svg>", "download": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 4v12m-4-4 4 4 4-4M4 15v5h16v-5\"/></svg>","cap": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m3 9 9-5 9 5-9 5-9-5Zm4 3v5c3 2 7 2 10 0v-5m4-3v7\"/></svg>", "user": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"8\" r=\"3.5\"/><path d=\"M5 20v-1a7 7 0 0 1 14 0v1\"/></svg>", "code": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m8 7-5 5 5 5m8-10 5 5-5 5m-2-13-4 16\"/></svg>", "folder": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z\"/></svg>", "plus": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"4\"/><path d=\"M12 8v8m-4-4h8\"/></svg>", "users": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1\"/></svg>", "play": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m10 8 6 4-6 4Z\"/></svg>", "chart": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 20h16M6 16v-5m6 5V5m6 11V8\"/></svg>", "settings": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"m10 3-.7 2.4-2 .9-2.2-1.1-2 3.5 2 1.7v2.2l-2 1.7 2 3.5 2.2-1.1 2 .9L10 21h4l.7-2.4 2-.9 2.2 1.1 2-3.5-2-1.7v-2.2l2-1.7-2-3.5-2.2 1.1-2-.9L14 3Z\"/></svg>", "file": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 3h7l5 5v13H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 0v6h5M8 13h6m-6 4h6\"/></svg>", "layers": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 17l9 5 9-5\"/></svg>", "inbox": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 5h14l2 9v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm-2 9h6l1 3h4l1-3h6M12 2v10m-3-3 3 3 3-3\"/></svg>", "clock": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/></svg>", "key": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"8\" r=\"4.5\"/><path d=\"m13 11-9 9v-4l4-4 2 2\"/></svg>", "expand": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6\"/></svg>", "clip": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m8 15 7-7a2.5 2.5 0 0 1 3.5 3.5l-8 8a4.5 4.5 0 0 1-6.4-6.4l9-9a6 6 0 0 1 8.5 8.5l-8 8\"/></svg>", "lock": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"5\" y=\"10\" width=\"14\" height=\"11\" rx=\"3\"/><path d=\"M8 10V7a4 4 0 0 1 8 0v3m-4 5v2\"/></svg>", "upload": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 16V4m-4 4 4-4 4 4M4 15v5h16v-5\"/></svg>", "download": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 4v12m-4-4 4 4 4-4M4 15v5h16v-5\"/></svg>", "info": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5m0-8h.01\"/></svg>", "chevron": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 6 6 6-6 6\"/></svg>", "logout": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5m5-12 4 4-4 4m-7-4h11\"/></svg>", "clipboard": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"5\" y=\"5\" width=\"14\" height=\"16\" rx=\"3\"/><rect x=\"9\" y=\"3\" width=\"6\" height=\"4\" rx=\"1\"/><path d=\"m8 13 2 2 5-5m-7 8h8\"/></svg>", "home": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m3 10 9-7 9 7M5 9v12h5v-6h4v6h5V9\"/></svg>", "check": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"m8 12 3 3 5-6\"/></svg>", "history": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12a9 9 0 1 1 3 7M3 5v7h7m2-5v5l3 2\"/></svg>", "back": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m10 6-6 6 6 6m-6-6h16\"/></svg>", "search": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"10.5\" cy=\"10.5\" r=\"6.5\"/><path d=\"m16 16 4 4\"/></svg>", "sidebar": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"M9 4v16\"/></svg>", "edit": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m14 5 5 5M4 20l5-1L21 7l-4-4L5 15Z\"/></svg>", "stop": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"5\" y=\"5\" width=\"14\" height=\"14\" rx=\"3\"/></svg>", "eye": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6Z\"/><circle cx=\"12\" cy=\"12\" r=\"2.5\"/></svg>", "arrow": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 12h16m-6-6 6 6-6 6\"/></svg>", "more": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"5\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/></svg>", "close": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg>", "copy": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3\"/></svg>", "delete": "<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7\"/></svg>"};
function iconNode(name, tile=false){const span=el('span',undefined,tile?'iconTile':'iconGlyph');span.innerHTML=iconHTML[name]||iconHTML.file;return span;}
for(const slot of document.querySelectorAll('[data-ui-icon]'))slot.innerHTML=iconHTML[slot.dataset.uiIcon]||iconHTML.file;
function account(){return read('teacherAccount',null);}
function bytesHex(bytes){return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');}
async function derivePassword(password,salt){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);const result=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(salt.match(/../g),v=>parseInt(v,16)),iterations:210000},key,256);return bytesHex(result);}

function cloudNotice(text){$('localNotice').textContent=text;}
function cloudClear(){document.querySelector('.teacherProfile[open]')?.close();closePreview();issuedPins.clear();lastFullSnapshot=0;sessionCache=Object.create(null);cloudLoadEpoch++;cloudUser=null;cloudState=Object.create(null);cloudVersions=Object.create(null);teacherAuthenticated=false;editingExam=null;editingClass=null;selectedClassId='';classEditing=false;fileRenderSeq++;$('accountEmail').textContent='';$('classRoster').value='';$('className').value='';$('examTitle').value='';$('variants').replaceChildren();addVariant();$('classForm').hidden=true;$('classDetail').hidden=false;for(const id of ['archiveList','classList','classDetailHead','classDetailList','filesList','dashActive','monitorBody'])$(id)?.replaceChildren();}
function validPublicKey(k){if(/^sb_publishable_[A-Za-z0-9_-]+$/.test(k||''))return true;try{const b=k.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(atob(b)).role==='anon';}catch{return false;}}
function cloudRedirect(mode='login'){const u=new URL(location.href);u.hash='';u.search='';u.searchParams.set('auth',mode);return u.href;}
function cloudAuthView(mode='login',preserve=false){
 cloudAuthMode=mode;
 const recovering=mode==='recovery',registering=mode==='register';
 const password=$('teacherPassword'),confirmation=$('teacherPasswordConfirm'),email=$('teacherEmail');
 $('teacherLogin').classList.toggle('isRecovery',recovering);
 $('cloudAuthTools').hidden=false;
 $('loginTitle').textContent=recovering?'Imposta nuova password':registering?'Crea account docente':'Accedi come docente';
 $('loginSubmit').textContent=recovering?'Salva nuova password':registering?'Crea account →':'Accedi →';
 email.closest('.fieldx').hidden=recovering;
 email.disabled=recovering;
 email.required=!recovering;
 password.labels[0].textContent=recovering?'Nuova password':'Password';
 password.autocomplete=mode==='login'?'current-password':'new-password';
 password.value='';
 confirmation.closest('.fieldx').hidden=!recovering;
 confirmation.disabled=!recovering;
 confirmation.required=recovering;
 confirmation.value='';
 $('cloudSwitch').hidden=recovering;
 $('cloudForgot').hidden=recovering;
 $('cloudRecoveryBack').hidden=!recovering;
 $('cloudGoogle').disabled=recovering;
 $('cloudSwitch').textContent=registering?'Hai già un account? Accedi':'Crea account';
 $('loginHelp').textContent=recovering?'Scegli una nuova password di almeno 8 caratteri.':registering?'Scegli una password di almeno 8 caratteri.':'Accesso Supabase · archivio personale del docente.';
 if(!preserve)msg('loginMsg','');
}
async function getCloudClient(){if(cloudClient)return cloudClient;if(cloudInit)return cloudInit;cloudInit=(async()=>{if(!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(cloudConfig.url||'')||!validPublicKey(cloudConfig.publishableKey))throw Error('Configura URL del progetto e chiave pubblicabile. Non utilizzare chiavi segrete.');if(location.protocol!=='https:'&&!(location.protocol==='http:'&&['localhost','127.0.0.1'].includes(location.hostname)))throw Error('Per il login cloud apri il sito da HTTPS oppure localhost. Il file HTML locale resta utilizzabile in modalità demo.');if(!window.supabase?.createClient){await new Promise((ok,fail)=>{const sources=['vendor/supabase/supabase.js?v=2.119.2','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2'];const tryNext=index=>{if(index>=sources.length){fail(Error('Libreria Supabase non raggiungibile.'));return;}const script=document.createElement('script');script.src=sources[index];script.onload=()=>window.supabase?.createClient?ok():tryNext(index+1);script.onerror=()=>{script.remove();tryNext(index+1);};document.head.append(script);};tryNext(0);});}if(!window.supabase?.createClient)throw Error('Libreria Supabase non inizializzata.');const c=window.supabase.createClient(cloudConfig.url.replace(/\/$/,''),cloudConfig.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit',storageKey:'dc-examlab-cloud-auth-v1'}});cloudClient=c;c.auth.onAuthStateChange((event,session)=>{setTimeout(()=>{if(event==='SIGNED_OUT'){cloudClear();if(page==='teacher'||page==='login'){showPage('home');}}else if(event==='PASSWORD_RECOVERY'){cloudClear();showPage('login');cloudAuthView('recovery');}else if(session?.user&&cloudUser&&session.user.id!==cloudUser.id){cloudClear();showPage('login');cloudAuthView();msg('loginMsg','Account cambiato in un’altra scheda. Accedi nuovamente.');}},0);});return c;})();try{return await cloudInit;}catch(e){cloudInit=null;throw e;}}
async function cloudOpen(){const epoch=++cloudLoadEpoch,c=await getCloudClient();const {data:authData,error:authError}=await c.auth.getUser();if(authError||!authData.user)throw Error('Accesso non confermato. Accedi nuovamente.');const user=authData.user;const {data,error}=await c.from('examlab_teacher_state').select('kind,payload,revision').eq('owner_id',user.id);if(error)throw Error('Archivio cloud non disponibile. Verifica lo schema SQL e le autorizzazioni. '+error.message);if(epoch!==cloudLoadEpoch)throw Error('Accesso annullato.');cloudState=Object.create(null);cloudVersions=Object.create(null);for(const row of data||[]){if(cloudKinds.has(row.kind)){cloudState[row.kind]=row.payload;cloudVersions[row.kind]=row.revision;}}cloudUser=user;teacherAuthenticated=true;editingExam=null;editingClass=null;selectedClassId='';classEditing=false;fileTab='traces';filePage=0;archivePage=0;classPage=0;submissionFolder='';tab='dashboard';$('accountEmail').textContent=user.user_metadata?.display_name||user.email||'Docente';$('accountMode').textContent='Accesso docente · Supabase';$('teacherPassword').value='';cloudNotice('Cloud · Archivio docente online');showPage('teacher');await teacherRefresh();}
async function saveTeacherData(kind,value){if(!cloudMode)return write(kind,value);if(!cloudUser||!teacherAuthenticated||!cloudKinds.has(kind)||cloudBusy)return false;cloudBusy=true;const owner=cloudUser.id,revision=cloudVersions[kind],epoch=cloudLoadEpoch;cloudNotice('Cloud · Salvataggio in corso…');try{let result;const c=await getCloudClient();if(revision===undefined){result=await c.from('examlab_teacher_state').insert({owner_id:owner,kind,payload:value,revision:1}).select('revision').single();}else{result=await c.from('examlab_teacher_state').update({payload:value,revision:revision+1}).eq('owner_id',owner).eq('kind',kind).eq('revision',revision).select('revision').maybeSingle();}if(result.error||!result.data)throw Error(result.error?.message||'Archivio modificato da un’altra scheda. Esci e accedi di nuovo prima di riprovare.');if(epoch!==cloudLoadEpoch||cloudUser?.id!==owner)return false;cloudState[kind]=structuredClone(value);cloudVersions[kind]=result.data.revision;cloudNotice('Cloud · Salvataggio confermato');return true;}catch(e){if(epoch===cloudLoadEpoch){cloudNotice('Cloud · Salvataggio NON confermato');alert('Salvataggio cloud non riuscito: '+e.message);}return false;}finally{cloudBusy=false;}}
async function cloudLogin(e){e.preventDefault();const email=$('teacherEmail').value.trim().toLowerCase(),password=$('teacherPassword').value,mode=cloudAuthMode;if($('loginSubmit').disabled)return;if(mode==='recovery'&&password!==$('teacherPasswordConfirm').value){msg('loginMsg','Le due password devono coincidere.');$('teacherPasswordConfirm').focus();return;}$('loginSubmit').disabled=true;msg('loginMsg','');try{const c=await getCloudClient();if(mode==='recovery'){const {error}=await c.auth.updateUser({password});if(error)throw error;$('teacherPasswordConfirm').value='';await cloudOpen();return;}if(mode==='register'){const {data,error}=await c.auth.signUp({email,password,options:{emailRedirectTo:cloudRedirect()}});if(error)throw error;if(!data.session){cloudAuthView('login');msg('loginMsg','Controlla la tua email per confermare l’account.');return;}}else{const {error}=await c.auth.signInWithPassword({email,password});if(error)throw error;}await cloudOpen();}catch(e){msg('loginMsg',e.message||'Accesso non riuscito.');}finally{$('loginSubmit').disabled=false;}}
function clearCloudAuthCallbackUrl(){const u=new URL(location.href);for(const k of ['auth','error','error_code','error_description'])u.searchParams.delete(k);u.hash='';history.replaceState(null,'',u.href);}
async function cloudRestore(){if(!cloudMode)return;const url=new URL(location.href),callback=url.searchParams.has('auth'),recovery=url.searchParams.get('auth')==='recovery'||/(?:^|[&#])type=recovery(?:&|$)/.test(location.hash),params=new URLSearchParams(location.hash.slice(1)),authError=params.get('error_description')||url.searchParams.get('error_description');if(!callback&&!recovery)return;showPage('login');cloudAuthView(recovery?'recovery':'login');try{if(authError)throw Error(authError);const c=await getCloudClient();const {data,error}=await c.auth.getSession();if(error)throw error;if(!data.session)throw Error('Link non valido o scaduto. Accedi o richiedi un nuovo link.');if(recovery||cloudAuthMode==='recovery'){
 if(params.get('type')!=='recovery'||!params.get('access_token')||data.session.access_token!==params.get('access_token'))throw Error('Link non valido o scaduto.');
 clearCloudAuthCallbackUrl();}else{clearCloudAuthCallbackUrl();await cloudOpen();}}catch(e){if(recovery){cloudAuthView('login');msg('loginMsg','Link di reimpostazione non valido o scaduto. Richiedine uno nuovo con «Password dimenticata?».');}else{msg('loginMsg',e.message);}}finally{clearCloudAuthCallbackUrl();}}
function demoAuthView(mode){cloudAuthView(mode);const a=account();$('teacherEmail').value=a?.email||$('teacherEmail').value||'';$('loginHelp').textContent=mode==='register'?'Demo locale: puoi creare un solo account di prova. Usa dati fittizi.':'Demo locale: usa credenziali fittizie. Google e recupero password richiedono Supabase.';$('cloudForgot').disabled=true;$('cloudGoogle').disabled=true;$('cloudForgot').title=$('cloudGoogle').title='Disponibile dopo il collegamento a Supabase';}
function showLogin(){if(cloudMode){showPage('login');cloudAuthView();getCloudClient().then(async c=>{const {data,error}=await c.auth.getSession();if(!error&&data.session&&page==='login'&&cloudAuthMode==='login')await cloudOpen();}).catch(e=>{if(page==='login')msg('loginMsg',e.message);});return;}const a=account();$('teacherEmail').value=a?.email||'';showPage('login');demoAuthView(a?'login':'register');}
function validRegistrationPassword(){
 if(cloudAuthMode!=='register')return true;
 const field=$('teacherPassword');
 if(field.value.trim() && field.value.length>=field.minLength)return true;
 msg('loginMsg','Per creare un account inserisci una password di almeno 8 caratteri.');
 field.focus();
 return false;
}
$('teacherPassword').addEventListener('invalid',e=>{
 if(!validRegistrationPassword())e.preventDefault();
});
$('teacherLogin').onsubmit=async e=>{
 e.preventDefault();
 if(!validRegistrationPassword())return;
 if(cloudMode)return cloudLogin(e);
 const email=$('teacherEmail').value.trim().toLowerCase(),pass=$('teacherPassword').value,prior=account();$('loginSubmit').disabled=true;msg('loginMsg','');try{if(cloudAuthMode==='register'&&prior)throw Error('Esiste già un account locale. Seleziona Accedi.');if(cloudAuthMode==='login'&&!prior)throw Error('Crea prima un account locale di prova.');if(!crypto?.subtle)throw new Error('Accesso locale non disponibile in questo browser.');if(prior){if(email!==prior.email||await derivePassword(pass,prior.salt)!==prior.hash)throw new Error('Email o password non corretti.');}else{const salt=bytesHex(crypto.getRandomValues(new Uint8Array(16)));const hash=await derivePassword(pass,salt);if(account())throw new Error('Account già creato in un’altra scheda. Riapri l’accesso.');if(!write('teacherAccount',{email,salt,hash}))throw new Error('Salvataggio account non riuscito.');}teacherAuthenticated=true;$('teacherPassword').value='';$('accountEmail').textContent=email;showPage('teacher');}catch(err){msg('loginMsg',err.message||'Accesso non riuscito.');}finally{$('loginSubmit').disabled=false;}};
$('teacherLogout').onclick=async()=>{if(cloudMode){if(cloudBusy)return alert('Salvataggio in corso. Riprova dopo la conferma.');try{const c=await getCloudClient();const {error}=await c.auth.signOut({scope:'local'});if(error)throw error;cloudClear();showPage('home');}catch(e){alert('Uscita non riuscita: '+e.message);}return;}teacherAuthenticated=false;showPage('home');};
$('cloudRecoveryBack').onclick=()=>cloudAuthView('login');
$('cloudSwitch').onclick=()=>{const mode=cloudAuthMode==='register'?'login':'register';if(cloudMode)cloudAuthView(mode);else demoAuthView(mode);};
$('cloudForgot').onclick=async()=>{
 if(!cloudMode||$('cloudForgot').disabled)return;
 const field=$('teacherEmail'),email=field.value.trim();
 field.value=email;
 if(!email||!field.checkValidity()){
  msg('loginMsg','Inserisci un’email valida.');
  field.focus();
  return;
 }
 const trigger=$('cloudForgot'),label=trigger.textContent;
 trigger.disabled=true;
 trigger.textContent='Invio in corso…';
 msg('loginMsg','');
 try{
  const c=await getCloudClient();
  const {error}=await c.auth.resetPasswordForEmail(email,{redirectTo:cloudRedirect('recovery')});
  if(error)throw error;
  // Supabase intentionally does not disclose whether the address is registered.
  msg('loginMsg','Richiesta ricevuta. Se l’email è registrata, riceverai il link.');
 }catch(e){
  msg('loginMsg',e.status===429||e.code==='over_email_send_rate_limit'||e.code==='over_request_rate_limit'
   ?'Troppe richieste. Riprova tra qualche minuto.'
   :'Richiesta non riuscita. Riprova tra poco.');
 }finally{
  trigger.disabled=false;
  trigger.textContent=label;
 }
};
$('cloudGoogle').onclick=async()=>{if(!cloudMode)return;try{const c=await getCloudClient();const {error}=await c.auth.signInWithOAuth({provider:'google',options:{redirectTo:cloudRedirect()}});if(error)throw error;}catch(e){msg('loginMsg',e.message);}};
function sessionsAll(){return list('sessions').map(c=>read('s:'+c)).filter(Boolean);}
function waitingSession(s){return s.mode==='sync'&&s.openedAt==null&&s.closedAt==null;}
function sessionIsActive(s){
  if(s.closedAt!=null)return false;
  if(waitingSession(s))return true;
  const now=cloudMode?serverNow():Date.now();
  return s.roster.some(name=>{
    const record=settle(s,name);
    return !record?.submitted&&(s.mode!=='sync'||now<(record?.deadline??sessionEnd(s,name)));
  });
}
function sessionLabel(s){return !sessionIsActive(s)?'Terminata':waitingSession(s)?'Sala d’attesa':'In corso';}
function lobbyKey(code,name){return 'w:'+code+':'+name;}
function lobbyOnline(s,n,now=cloudMode?serverNow():Date.now()){const w=read(lobbyKey(s.code,n));return !!w&&!w.left&&now-w.lastSeen<18000;}
function lobbyCount(s){return s.roster.filter(n=>lobbyOnline(s,n)).length;}
function studentDuration(s,name){
  const extra=s.extraMinutes&&Object.hasOwn(s.extraMinutes,name)?s.extraMinutes[name]:s.studentExtraMinutes;
  return s.exam.duration+(extra??0);
}
function sessionEnd(s,name){
  return s.mode==='sync'&&s.openedAt!=null?s.openedAt+studentDuration(s,name)*60000:Infinity;
}
function openSharedSession(code){const s=read('s:'+code);if(!s||!waitingSession(s))return false;s.openedAt=Date.now();return write('s:'+code,s);}
function sessionLink(s){const url=new URL(location.href);url.hash='join='+encodeURIComponent(s.code);return url.href;}
async function copySessionLink(s){const url=sessionLink(s);try{await navigator.clipboard.writeText(url);}catch{prompt('Link di accesso',url);}}
function downloadPins(s){if(!s.pins)return;downloadText('credenziali_'+s.code+'.csv','nome.utente;PIN;codice.verifica\n'+s.roster.map(n=>n+';'+s.pins[n]+';'+s.code).join('\n'));}
let dashboardPage=0;
function renderDashboard(){sessionSignature=sessionSnapshot();const box=$('dashActive');box.replaceChildren();const rows=sessionsAll().filter(sessionIsActive).sort((a,b)=>b.started-a.started);if(!rows.length)box.append(emptyBox('play','Nessuna sessione attiva','Prepara una verifica o apri una sessione per iniziare.'));const rendered=rows.map(s=>sessionRow(s,true));box.append(...rendered);paginateRows(box,rendered,'dashPager',dashboardPage,n=>{dashboardPage=n;});}
$('dashLaunch').onclick=()=>showTab('launch');$('dashLibrary').onclick=()=>showTab('archive');$('dashClasses').onclick=()=>showTab('classes');$('dashResults').onclick=()=>{sessionFilter='closed';sessionPage=0;showTab('sessions');};
let sessionFilter='closed',sessionPage=0,sessionClass='',sessionQuery='',sessionSignature='';
function joinedCount(session){
 return session.roster.filter(name=>read(partKey(session.code,name))||read(lobbyKey(session.code,name))?.lastSeen).length;
}
function sessionSnapshot(){return sessionsAll().map(s=>s.code+':'+sessionLabel(s)+':'+recordsFor(s).length+':'+joinedCount(s)+':'+(waitingSession(s)?lobbyCount(s):0)).join('|');}
function openMonitor(code){selectedMonitor=code;monitorPage=0;$('unlockFeedback').textContent='';showTab('monitor');}
function openSessionFiles(code){submissionFolder=code;filePage=0;fileTab='submissions';showTab('files');}
function sessionRow(s,compact=false){const done=recordsFor(s).length,active=sessionIsActive(s),row=el('div',undefined,'sessionRow'),info=el('div',undefined,'sessionIdentity'),title=el('strong',s.exam.title);title.title=s.exam.title;info.append(title,el('small',s.className+' · '+new Date(s.started).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'})));const meta=el('div',undefined,'sessionMeta');meta.append(el('span',s.code,'sessionCode'),el('span',sessionLabel(s),active?'live':'done'),el('small',waitingSession(s)?lobbyCount(s)+' / '+s.roster.length+' collegati':done+' / '+s.roster.length+' consegne'));const actions=el('div',undefined,'compactActions');actions.append(button(active?'Monitoraggio':'Dettagli',()=>openMonitor(s.code)),button('Consegne',()=>openSessionFiles(s.code)));if(active&&!compact)actions.append(button('Termina',()=>{if(!confirm('Terminare la sessione '+s.code+'?'))return;if(cloudMode){teacherCommand('close',s.code);return;}const latest=read('s:'+s.code);if(!latest||latest.closedAt!=null)return;latest.closedAt=Date.now();if(write('s:'+s.code,latest)){recordsFor(latest);renderSessions();metricsUpdate();}}));if(cloudMode&&!active&&!compact){const del=button('Elimina',()=>{if(confirm('Eliminare definitivamente sessione e consegne '+s.code+'?')&&prompt('Per confermare, scrivi il codice della sessione:')===s.code)teacherCommand('delete',s.code,{confirmCode:s.code});});actions.append(del);}row.append(iconNode(active?'play':'check',true),info,meta,actions);return row;}
function renderSessions(){sessionSignature=sessionSnapshot();const all=sessionsAll().sort((a,b)=>b.started-a.started),active=all.filter(sessionIsActive),closed=all.filter(s=>!sessionIsActive(s));$('activeSessionCount').textContent=active.length;$('closedSessionCount').textContent=closed.length;const sel=$('sessionClassFilter');selectOptions(sel,[...new Set(all.map(s=>s.className))].sort().map(n=>[n,n]),'Tutte le classi');sel.value=sessionClass;if(sel.value!==sessionClass)sessionClass='';for(const b of document.querySelectorAll('[data-session-filter]'))b.classList.toggle('sel',b.dataset.sessionFilter===sessionFilter);const q=sessionQuery.trim().toLowerCase(),rows=(sessionFilter==='active'?active:sessionFilter==='closed'?closed:all).filter(s=>(!sessionClass||s.className===sessionClass)&&(!q||(s.exam.title+' '+s.code+' '+s.className).toLowerCase().includes(q)));const box=$('sessionList');box.replaceChildren();if(!rows.length)box.append(emptyBox('history','Nessuna sessione','Nessuna verifica corrisponde ai filtri selezionati.'));const rendered=rows.map(s=>sessionRow(s));box.append(...rendered);paginateRows(box,rendered,'sessionPager',sessionPage,n=>{sessionPage=n;});}
for(const b of document.querySelectorAll('[data-session-filter]'))b.onclick=()=>{sessionFilter=b.dataset.sessionFilter;sessionPage=0;renderSessions();};$('sessionClassFilter').onchange=e=>{sessionClass=e.target.value;sessionPage=0;renderSessions();};$('sessionSearch').oninput=e=>{sessionQuery=e.target.value;sessionPage=0;renderSessions();};$('sessionNew').onclick=()=>showTab('launch');
function recordsFor(s){return s.roster.map(name=>({name,p:settle(s,name)})).filter(x=>x.p?.submitted);}
function submissionInfo(p,engine){
  const code=typeof p.code==='string'?p.code:null;
  const project=projectLanguage(engine)&&code!==null?readExamProject(engine,code):null;
  const sources=project?Object.values(project.files).filter(v=>v!==null):[code];
  const bytes=code===null?(p.bytes??null):sources.reduce((n,s)=>n+new TextEncoder().encode(s).length,0);
  const lines=code===null?(p.lines??0):sources.reduce((n,s)=>n+(s?s.split('\n').length:0),0);
  const empty=code===null?(p.empty??true):!sources.some(s=>s.trim());
  const reason=({manual:'Consegna manuale',time:'Tempo scaduto',teacher:'Chiusura docente'})[p.reason]||'Consegna';
  const size=bytes===null?'Sorgente non disponibile':projectLanguage(engine)&&!project?bytes+' B · progetto':
    (project?sources.length+' file · ':'')+bytes+' B · '+lines+' '+(lines===1?'riga':'righe')+
    (empty?' · Nessun codice':code?.trim()===starter.trim()?' · Codice iniziale':'');
  return {code,bytes,lines,empty,reason,size,description:reason+' · '+size,project};
}
let previewEntry=null,livePreview=null,previewRequest=0;
function renderPreview(entry,live){
  previewEntry=entry;
  setNodeText($('previewName'),entry.name);
  const label=live?'Bozza in aggiornamento · '+entry.info.size:entry.info.description;
  setNodeText($('previewDetail'),entry.detail+' · '+label);
  const source=entry.info.code;
  if(!entry.project)setNodeText($('previewSource'),source===null?'Sorgente non disponibile':source.trim()?source:'[Sorgente vuoto]');
  $('previewDownload').disabled=source===null;
  projectDownloads($('previewDownload'),entry.project,true);
}
async function previewSubmission(entry,live=false){
  const request=++previewRequest;
  livePreview=null;
  if(entry.info.code===null&&entry.available){
    try{entry=await loadEntry(entry);}catch(e){if(request===previewRequest)alert(e.message);return;}
  }
  if(request!==previewRequest||!teacherAuthenticated)return;
  renderPreview(entry,live);
  $('filePreviewDialog').hidden=false;
  $('previewClose').focus();
  livePreview={entry,epoch:cloudLoadEpoch,busy:false,live};
  $('previewRefresh').disabled=false;
  $('previewRefresh').classList.remove('refreshing');
  $('previewRefreshStatus').textContent='';
  if(live)refreshLivePreview();
}
async function refreshLivePreview(manual=false){
  const view=livePreview;
  if(!view||view.busy||(!manual&&!view.live)||document.hidden||page!=='teacher'||!teacherAuthenticated)return;
  const {sessionCode,studentName}=view.entry;
  view.busy=true;
  const refresh=$('previewRefresh');
  refresh.disabled=true;
  if(manual){
    refresh.classList.add('refreshing');
    $('previewRefreshStatus').textContent='Aggiornamento dell’anteprima…';
  }
  try{
    let session=read('s:'+sessionCode),record;
    if(cloudMode){
      const data=await teacherRpc('sources',sessionCode,{name:studentName});
      session=data.session||session;
      record=data.participants?.find(p=>p.name===studentName)?.record;
    }else if(session){
      record=settle(session,studentName);
    }
    if(livePreview!==view||view.epoch!==cloudLoadEpoch)return;
    if(!session||!record||typeof record.code!=='string')throw Error('Sorgente non disponibile');
    const active=!record.submitted&&session.closedAt==null;
    renderPreview(submissionEntry(session,studentName,record),active);
    view.live=active;
    if(manual)$('previewRefreshStatus').textContent='Anteprima aggiornata';
    else setNodeText($('previewRefreshStatus'),'');
  }catch{
    if(livePreview===view){
      setNodeText($('previewDetail'),view.entry.detail+' · Aggiornamento sospeso · ultimo sorgente ricevuto');
      if(manual)$('previewRefreshStatus').textContent='Aggiornamento non riuscito';
    }
  }finally{
    view.busy=false;
    if(livePreview===view){
      refresh.disabled=false;
      refresh.classList.remove('refreshing');
    }
  }
}
$('previewRefresh').onclick=()=>refreshLivePreview(true);
setInterval(refreshLivePreview,4000);
async function loadEntry(entry){if(entry.info.code!==null)return entry;const owner=cloudUser?.id,epoch=cloudLoadEpoch;const data=await teacherRpc('sources',entry.sessionCode,{name:entry.studentName});if(cloudLoadEpoch!==epoch||cloudUser?.id!==owner)throw Error('Account cambiato');const r=data.participants?.find(p=>p.name===entry.studentName)?.record,s=read('s:'+entry.sessionCode);if(!s||typeof r?.code!=='string')throw Error('Sorgente non disponibile');return submissionEntry(s,entry.studentName,r);}
async function downloadEntry(entry){try{const x=await loadEntry(entry);downloadBlob(x.name,x.blob);}catch(e){alert(e.message);}}
function closePreview(){++previewRequest;livePreview=null;$('filePreviewDialog').hidden=true;previewEntry=null;}
$('previewClose').onclick=closePreview;$('previewDownload').onclick=()=>{if(previewEntry&&previewEntry.info.code!==null)downloadBlob(previewEntry.name,previewEntry.blob);};$('filePreviewDialog').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closePreview();}});
function submissionEntry(s,name,p){
  const engine=s.exam.lang,info=submissionInfo(p,engine),multi=projectLanguage(engine);
  const project=info.project;
  const file=safeFilename(name)+'.'+(multi?'zip':engine);
  let blob;
  return {sessionCode:s.code,studentName:name,available:info.code!==null||p.bytes!=null,
    name:file,detail:s.exam.title+' · '+s.className+' · '+s.code,
    path:safeFilename(s.className)+'/'+s.code+'/'+file,
    get blob(){
      if(info.code===null)return null;
      return blob??=project?projectArchive(name,project):new Blob([info.code],{type:'text/plain;charset=utf-8'});
    },text:info.code,info,project};
}

function setNodeText(node,value){
 const text=String(value);
 if(node.textContent!==text)node.textContent=text;
}
function metricsUpdate(){if(!teacherAuthenticated)return;const sessions=sessionsAll(),exams=list('exams'),count=sessions.reduce((a,s)=>a+recordsFor(s).length,0),activeCount=sessions.filter(sessionIsActive).length;setNodeText($('metricSessions'),activeCount);setNodeText($('metricExams'),exams.length);setNodeText($('metricFiles'),count);const empty=sessions.reduce((sum,s)=>sum+recordsFor(s).filter(x=>submissionInfo(x.p,s.exam.lang).empty).length,0);$('metricFiles').title=count+' consegne, di cui '+empty+' vuote o senza sorgente';$('metricFiles').parentElement.title=$('metricFiles').title;setNodeText($('metricStatus'),activeCount?'● In corso':'Nessuna attiva');setNodeText($('quickTraceCount'),exams.reduce((a,x)=>a+x.variants.length,0)+' file');setNodeText($('quickSubmissionCount'),count+' file');}
function pager(target,idx,total,size,change){const box=$(target);box.replaceChildren();let pages=Math.max(1,Math.ceil(total/size));if(pages===1)return;const prev=button('‹',()=>change(idx-1)),next=button('›',()=>change(idx+1));prev.disabled=idx===0;next.disabled=idx>=pages-1;box.append(prev,el('span',(idx+1)+' / '+pages),next);}
function paginateRows(container, rows, target, index, change, focusRow=null){
  // Measure rows in their normal layout, including gaps and the table header.
  $(target).replaceChildren();
  rows.forEach(row=>{row.hidden=false;});
  container.scrollTop = 0;
  const top = container.getBoundingClientRect().top + container.clientTop;
  const positions = rows.map(row => row.getBoundingClientRect());
  const header = positions.length ? positions[0].top - top : 0;
  const pageStarts = () => {
    const starts = [0];
    const available = container.clientHeight - header;
    let start = 0;
    for(let i = 1; i < positions.length; i++){
      if(positions[i].bottom - positions[start].top > available){
        starts.push(i);
        start = i;
      }
    }
    starts.push(rows.length);
    return starts;
  };

  let starts = pageStarts();
  if(starts.length > 2){
    // A visible pager takes up some of the space initially available to rows.
    pager(target, 0, 2, 1, change);
    starts = pageStarts();
  }
  const show = requested => {
    const pageCount = starts.length - 1;
    const current = slicePage(pageCount, 1, requested);
    change(current);
    rows.forEach((row, i) => { row.hidden = i < starts[current] || i >= starts[current + 1]; });
    pager(target, current, pageCount, 1, show);
  };
  const focusIndex=rows.indexOf(focusRow);
  show(focusIndex<0?index:starts.findIndex(start=>start>focusIndex)-1);
}
function emptyBox(icon,text,detail){const box=el('div',undefined,'emptyState');box.append(iconNode(icon),el('strong',text),el('span',detail,'mutedx'));return box;}
function examLanguagePill(engine){
  const option=Array.from($('examLang').options).find(item=>item.value===engine);
  const pill=el('span',option?.label||engine,'langPill');
  if(option)pill.dataset.examLanguage=engine;
  return pill;
}
function renderArchive(){const box=$('archiveList');box.replaceChildren();const exams=list('exams').slice().reverse();const rendered=[];const sessions=sessionsAll();if(!exams.length)box.append(emptyBox('folder','Nessuna verifica salvata','Genera la tua prima verifica per iniziare.'));for(const x of exams){const row=el('div',undefined,'examRow'),identity=el('div',undefined,'examIdentity'),info=el('div');const title=el('strong',x.title);title.title=x.title;info.append(title,el('small',x.created?new Date(x.created).toLocaleDateString('it-IT')+' · '+x.variants.length+' file':x.variants.length+' file'));const examSessions=sessions.filter(session=>session.exam.id===x.id);appendArchiveRetention(info,examSessions);identity.append(iconNode('file',true),info);const dur=el('div',undefined,'examCell'),sub=el('div',undefined,'examCell');dur.append(iconNode('clock'),el('span',x.duration+' min'+(x.hints?' · suggerimenti':'')));sub.append(iconNode('users'),el('span',String(examSessions.reduce((a,s)=>a+recordsFor(s).length,0))));const joined=examSessions.reduce((total,session)=>total+joinedCount(session),0);sub.append(el('small',joined+' accessi','archiveJoinCount'));const actions=el('div',undefined,'examActions');const more=button('⋯',async()=>{if(confirm('Eliminare questa verifica dall’archivio? Le sessioni già create restano disponibili.')){if(await saveTeacherData('exams',list('exams').filter(y=>y.id!==x.id)))renderArchive();}},'more');more.title='Elimina verifica';more.setAttribute('aria-label','Elimina verifica');actions.append(button('Modifica',()=>editExam(x)),button('Avvia',()=>{showTab('launch');$('launchExam').value=x.id;syncLaunchDuration();renderAssignments();},'primary'),button('Duplica',async()=>{if(await saveTeacherData('exams',[...list('exams'),{...x,id:uid(),title:x.title+' (copia)',created:Date.now()}])){archivePage=0;renderArchive();}}),more);row.append(identity,examLanguagePill(x.lang),dur,sub,actions);box.append(row);rendered.push(row);}paginateRows(box,rendered,'archivePager',archivePage,n=>{archivePage=n;});metricsUpdate();}
function fileDatabase(){return new Promise((resolve,reject)=>{const req=indexedDB.open('dc-examlab-documents',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('files'))req.result.createObjectStore('files',{keyPath:'id'});};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function fileDBAction(mode,action){const db=await fileDatabase();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('files',mode),req=action(tx.objectStore('files'));tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Operazione annullata'));});}finally{db.close();}}
const safeFilename=s=>String(s).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/^\.+/,'_').slice(0,150)||'file';
async function fileEntries(which){if(which==='traces')return list('exams').flatMap(x=>x.variants.map(v=>({name:safeFilename(x.title+' - '+v.label)+'.txt',detail:x.title+' · '+v.label,path:safeFilename(x.id)+'/'+safeFilename(v.id)+'_'+safeFilename(v.label)+'.txt',blob:new Blob([v.text],{type:'text/plain;charset=utf-8'}),text:v.text})));if(which==='submissions')return sessionsAll().flatMap(s=>recordsFor(s).map(({name,p})=>submissionEntry(s,name,p)));if(cloudMode)return cloudDocuments();return (await fileDBAction('readonly',store=>store.getAll())).sort((a,b)=>b.created-a.created).map(x=>({...x,detail:new Date(x.created).toLocaleDateString('it-IT')+' · '+Math.max(1,Math.round(x.blob.size/1024))+' KB',path:x.id+'/'+safeFilename(x.name)}));}
function downloadBlob(name,blob){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
let submissionFolder='';function openFileTab(which){fileTab=which;submissionFolder='';filePage=0;showTab('files');}

const documentBucketName='examlab-documents';
const documentSizeLimit=20*1024*1024;

function documentObjectName(id,filename){
 const bytes=new TextEncoder().encode(safeFilename(filename));
 const encoded=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
 return id+'.'+encoded;
}

function documentDisplayName(objectName){
 const match=/^[a-z0-9-]+[.~]([a-z0-9_-]+)$/i.exec(objectName);
 if(!match)return safeFilename(objectName);
 try{
  const bytes=Uint8Array.from(atob(match[1].replaceAll('-','+').replaceAll('_','/')),char=>char.charCodeAt(0));
  return safeFilename(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 }catch{
  return safeFilename(objectName);
 }
}

async function documentBucket(owner,epoch){
 const client=await getCloudClient();
 checkDocumentAccount(owner,epoch);
 return client.storage.from(documentBucketName);
}

function checkDocumentAccount(owner,epoch){
 if(!owner||owner!==cloudUser?.id||epoch!==cloudLoadEpoch||!teacherAuthenticated)
  throw Error('Account docente cambiato');
}

async function cloudDocuments(){
 const owner=cloudUser?.id,epoch=cloudLoadEpoch,bucket=await documentBucket(owner,epoch);
 const entries=[],limit=100;
 for(let offset=0;;offset+=limit){
  checkDocumentAccount(owner,epoch);
  const {data,error}=await bucket.list(owner,{limit,offset,sortBy:{column:'created_at',order:'desc'}});
  if(error)throw error;
  checkDocumentAccount(owner,epoch);
  for(const object of data){
   if(!object.id)continue;
   const name=documentDisplayName(object.name);
   const size=Number(object.metadata?.size)||0;
   entries.push({name,owner,epoch,size,objectKey:owner+'/'+object.name,path:object.id+'/'+name,
    detail:new Date(object.created_at).toLocaleDateString('it-IT')+' · '+Math.ceil(size/1024)+' KB'});
  }
  if(data.length<limit)return entries;
 }
}

async function documentBlob(entry){
 if(entry.blob)return entry.blob;
 const bucket=await documentBucket(entry.owner,entry.epoch);
 const {data,error}=await bucket.download(entry.objectKey);
 if(error)throw error;
 checkDocumentAccount(entry.owner,entry.epoch);
 return data;
}

async function removeDocument(entry){
 if(!entry.objectKey)return fileDBAction('readwrite',store=>store.delete(entry.id));
 const bucket=await documentBucket(entry.owner,entry.epoch);
 const {error}=await bucket.remove([entry.objectKey]);
 if(error)throw error;
 checkDocumentAccount(entry.owner,entry.epoch);
}

async function withDocumentFeedback(action){
 const epoch=cloudLoadEpoch;
 try{await action();}
 catch(error){if(tab==='files'&&epoch===cloudLoadEpoch)msg('fileMsg',error.message||'Operazione non riuscita.');}
}

async function zipFileEntries(which,allEntries){
 if(which==='submissions'&&cloudMode)return loadZipEntries(allEntries);
 if(which!=='uploads'||!cloudMode)return allEntries.filter(entry=>entry.blob);
 const entries=[];
 let total=0;
 for(const entry of allEntries){
  if(total+entry.size>200*1024*1024)throw Error('Archivio troppo grande: scarica i file singolarmente.');
  const blob=await documentBlob(entry);
  total+=blob.size;
  if(total>200*1024*1024)throw Error('Archivio troppo grande: scarica i file singolarmente.');
  entries.push({...entry,blob});
 }
 return entries;
}

function setFileArchiveHeading(group){
 const back=$('filesFolderBack');
 back.hidden=!group;
 $('fileArchiveIcon').toggleAttribute('hidden',!!group);
 setNodeText($('fileArchiveTitle'),group?'Consegne studenti':'File verifiche');
 const subtitle=$('fileArchiveSubtitle');
 if(group){
  const {s,entries}=group;
  subtitle.replaceChildren(el('strong',s.exam.title),document.createTextNode(
   ' · '+s.className+' · '+s.code+' · '+entries.length+' / '+s.roster.length+' consegne'
  ));
 }else setNodeText(subtitle,'Tracce salvate, documenti caricati e consegne degli studenti.');
}
$('filesFolderBack').append(iconNode('back'));
$('filesFolderBack').onclick=()=>{
 submissionFolder='';filePage=0;renderFiles();
 document.querySelector('[data-file-tab=submissions]').focus();
};
function renderSubmissionFolders(box){const groups=sessionsAll().sort((a,b)=>b.started-a.started).map(s=>({s,entries:recordsFor(s).map(({name,p})=>submissionEntry(s,name,p))}));const g=groups.find(g=>g.s.code===submissionFolder);if(submissionFolder&&!g)submissionFolder='';setFileArchiveHeading(g);const zip=$('downloadAll');zip.textContent=g?'Scarica ZIP sessione':'Scarica tutti ZIP';zip.disabled=!(g?g.entries:groups.flatMap(g=>g.entries)).some(x=>x.available||x.blob);if(g){
 const entries=g.entries,rendered=[];if(!entries.length)box.append(emptyBox('inbox','Nessuna consegna','I sorgenti compariranno in questa cartella al termine delle prove.'));for(const x of entries){const row=el('div',undefined,'fileRow'),info=el('div',undefined,'fileInfo');info.append(el('strong',x.name),el('small',x.info.description,'submissionMeta'+(x.info.empty?' emptyFile':'')));row.append(iconNode('file',true),info,button('Anteprima',()=>previewSubmission(x)));const d=button('Scarica',()=>downloadEntry(x));d.disabled=!x.available&&!x.blob;row.append(d);box.append(row);rendered.push(row);}paginateRows(box,rendered,'filesPager',filePage,n=>{filePage=n;});return;}const rendered=[];if(!groups.length)box.append(emptyBox('folder','Nessuna sessione','Le consegne sono organizzate per codice verifica.'));for(const {s,entries} of groups){const row=el('div',undefined,'sessionRow'),info=el('div',undefined,'sessionIdentity');info.append(el('strong',s.exam.title),el('small',s.className+' · '+new Date(s.started).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'})));const meta=el('div',undefined,'sessionMeta');meta.append(el('span',s.code,'sessionCode'),el('small',entries.length+' / '+s.roster.length+' consegne'));row.append(iconNode('folder',true),info,meta,button('Apri cartella',()=>openSessionFiles(s.code),'primary'));box.append(row);rendered.push(row);}paginateRows(box,rendered,'filesPager',filePage,n=>{filePage=n;});}
async function renderFiles(){const seq=++fileRenderSeq;const box=$('filesList');box.replaceChildren();$('filesPager').replaceChildren();if(fileTab!=='submissions'||!submissionFolder)setFileArchiveHeading();for(const b of document.querySelectorAll('[data-file-tab]'))b.classList.toggle('sel',b.dataset.fileTab===fileTab);try{const entries=await fileEntries(fileTab);if(seq!==fileRenderSeq)return;if(fileTab==='submissions'){renderSubmissionFolders(box);return;}$('downloadAll').textContent='Scarica ZIP';if(!entries.length){box.append(emptyBox('folder','Nessun file in questa sezione',fileTab==='submissions'?'Le consegne appariranno al termine delle prove.':fileTab==='traces'?'Le tracce appaiono dopo aver salvato una verifica.':'Carica i documenti da conservare nell’archivio.'));$('downloadAll').disabled=true;pager('filesPager',0,0,1,()=>{});return;}const rendered=[];for(const x of entries){const row=el('div',undefined,'fileRow'),info=el('div',undefined,'fileInfo'),title=el('strong',x.name);title.title=x.name;info.append(title,el('small',x.detail));row.append(iconNode('file',true),info);const download=button('Scarica',()=>withDocumentFeedback(async()=>downloadBlob(x.name,await documentBlob(x))));download.disabled=!x.blob&&!x.objectKey;row.append(download);if(fileTab==='uploads'){if(/\.(txt|md)$/i.test(x.name))row.append(button('Usa come traccia',()=>withDocumentFeedback(async()=>{const content=await (await documentBlob(x)).text();if(tab!=='files'||fileTab!=='uploads')return;editExam();$('variants').querySelector('textarea').value=content;$('examTitle').value=x.name.replace(/\.[^.]+$/,'');})));row.append(button('Elimina',async()=>{if(confirm('Eliminare '+x.name+'?')){try{await removeDocument(x);if(tab==='files'&&fileTab==='uploads')renderFiles();}catch(e){msg('fileMsg','Eliminazione non riuscita.');}}}));}box.append(row);rendered.push(row);}paginateRows(box,rendered,'filesPager',filePage,n=>{filePage=n;});$('downloadAll').disabled=!entries.some(x=>x.blob||x.objectKey);}catch(err){if(seq===fileRenderSeq){box.append(emptyBox('folder','Archivio non disponibile',cloudMode&&fileTab==='uploads'?'Controlla la connessione e la configurazione di Supabase Storage.':'Il browser non consente l’accesso ai documenti locali.'));$('downloadAll').disabled=true;}}}
for(const b of document.querySelectorAll('[data-file-tab]'))b.onclick=()=>openFileTab(b.dataset.fileTab);
$('quickTraces').onclick=()=>openFileTab('traces');
$('quickSubmissions').onclick=()=>openFileTab('submissions');
$('quickUpload').onclick=$('uploadFiles').onclick=()=>$('uploadPicker').click();

function uploadFailureReason(error){
 const message=String(error?.message||'');
 const status=Number(error?.statusCode||error?.status);
 if(/quota|storage size limit/i.test(message))return 'Lo spazio di archiviazione disponibile è esaurito.';
 if(status===413||/too large|maximum allowed size/i.test(message))return 'Il file supera il limite consentito dall’archivio.';
 if(status===401)return 'La sessione è scaduta. Accedi di nuovo e riprova.';
 if(status===403||/row.level security|permission denied|access denied/i.test(message))return 'Il tuo account non ha il permesso di caricare in questo archivio.';
 if(/bucket not found|NoSuchBucket/i.test(message))return 'L’archivio cloud non è ancora configurato.';
 if(/invalid key/i.test(message))return 'Supabase ha rifiutato il percorso interno del file.';
 if(status===415||/mime type/i.test(message))return 'L’archivio non accetta questo tipo di file.';
 if(/failed to fetch|network|load failed/i.test(message))return 'Connessione interrotta. Controlla la rete e riprova.';
 return 'L’archivio non ha confermato il caricamento. Controlla l’elenco dei documenti prima di riprovare.';
}

function showUploadErrors(failures,count){
 const dialog=el('dialog',undefined,'rcDialog uploadErrorDialog');
 const heading=el('h2',count?'Caricamento parziale':'Errore nel caricamento');
 heading.id='uploadErrorHeading';
 dialog.setAttribute('aria-labelledby',heading.id);
 const summary=el('p',count+' file caricati. '+failures.length+' non riusciti.');
 const list=el('ul');
 for(const {name,reason} of failures){
  const item=el('li');
  item.append(el('strong',name),el('span',reason));
  list.append(item);
 }
 const close=button('Chiudi',()=>dialog.close());
 close.autofocus=true;
 dialog.append(heading,summary,list,close);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 dialog.showModal();
}

let documentUploadBusy=false;
$('uploadPicker').onchange=async()=>{
 const picker=$('uploadPicker'),files=[...picker.files];
 picker.value='';
 if(!files.length||documentUploadBusy)return;
 const owner=cloudUser?.id,epoch=cloudLoadEpoch,failures=[];
 documentUploadBusy=true;
 $('uploadFiles').disabled=$('quickUpload').disabled=true;
 openFileTab('uploads');
 msg('fileMsg','Caricamento in corso…');
 let count=0;
 try{
  for(const file of files){
   if(!teacherAuthenticated||(cloudMode&&(epoch!==cloudLoadEpoch||owner!==cloudUser?.id)))break;
   if(file.size>documentSizeLimit){
    failures.push({name:file.name,reason:'Il file supera il limite di 20 MB.'});
    continue;
   }
   try{
    if(cloudMode){
     const bucket=await documentBucket(owner,epoch);
     const key=owner+'/'+documentObjectName(uid(),file.name);
     const {error}=await bucket.upload(key,file,{upsert:false,cacheControl:'0'});
     if(error)throw error;
    }else{
     await fileDBAction('readwrite',store=>store.put({id:uid(),name:file.name,created:Date.now(),blob:file}));
    }
    count++;
   }catch(error){
    failures.push({name:file.name,reason:cloudMode?uploadFailureReason(error):'Il browser non ha salvato il file nell’archivio locale.'});
   }
  }
 }finally{
  documentUploadBusy=false;
  $('uploadFiles').disabled=$('quickUpload').disabled=false;
 }
 if(epoch===cloudLoadEpoch&&teacherAuthenticated&&page==='teacher'){
  if(tab==='files'&&fileTab==='uploads'){
   renderFiles();
   msg('fileMsg',count+' file caricati.'+(failures.length?' '+failures.length+' non riusciti.':''));
  }
  if(failures.length)showUploadErrors(failures,count);
 }
};
// ZIP (STORE), no external dependency.
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc32(data){let c=0xffffffff;for(const b of data)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
async function makeZip(entries){const parts=[],central=[];let offset=0,centralSize=0;const encoder=new TextEncoder();for(const e of entries){const name=encoder.encode(e.path||e.name),data=new Uint8Array(await e.blob.arrayBuffer()),crc=crc32(data);const local=new Uint8Array(30+name.length),l=new DataView(local.buffer);l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint16(12,33,true);l.setUint32(14,crc,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,name.length,true);local.set(name,30);parts.push(local,data);const c=new Uint8Array(46+name.length),v=new DataView(c.buffer);v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(8,0x800,true);v.setUint16(14,33,true);v.setUint32(16,crc,true);v.setUint32(20,data.length,true);v.setUint32(24,data.length,true);v.setUint16(28,name.length,true);v.setUint32(42,offset,true);c.set(name,46);central.push(c);centralSize+=c.length;offset+=local.length+data.length;}const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true);return new Blob([...parts,...central,end],{type:'application/zip'});}
async function loadZipEntries(all){const owner=cloudUser?.id,epoch=cloudLoadEpoch,entries=[];let total=0;for(const code of new Set(all.map(x=>x.sessionCode))){const data=await teacherRpc('sources',code);if(cloudLoadEpoch!==epoch||cloudUser?.id!==owner)throw Error('Account cambiato');const s=read('s:'+code);for(const p of data.participants||[]){if(!p.record?.submitted||!all.some(x=>x.sessionCode===code&&x.studentName===p.name))continue;const e=submissionEntry(s,p.name,p.record);if(e.blob){total+=e.blob.size;if(total>200*1024*1024)throw Error('Archivio troppo grande: scarica le singole sessioni');entries.push(e);}}}return entries;}
$('downloadAll').onclick=async()=>{const b=$('downloadAll');b.disabled=true;const requestedTab=fileTab;try{const which=fileTab,folder=which==='submissions'?submissionFolder:'',allEntries=folder?(await fileEntries(which)).filter(x=>x.path.split('/')[1]===folder):await fileEntries(which),entries=await zipFileEntries(which,allEntries);if(entries.length!==allEntries.length)msg('fileMsg','I sorgenti non disponibili sono stati esclusi dallo ZIP.');if(entries.length>65535||entries.reduce((a,e)=>a+e.blob.size,0)>200*1024*1024)throw new Error('Archivio troppo grande: scarica i file singolarmente.');if(entries.length)downloadBlob((folder?'consegne_'+folder:({traces:'tracce',submissions:'consegne',uploads:'documenti'}[which]))+'.zip',await makeZip(entries));}catch(e){msg('fileMsg',e.message||'Download non riuscito.');}finally{if(tab==='files'&&fileTab===requestedTab)b.disabled=false;}};

const DEFAULT_SECURITY={ctrl:true,shift:true,alt:false,meta:false,key:'E',pin:'',strict:true};
function getSecurity(){return {...DEFAULT_SECURITY,...read('security',{})};}
function shortcutLabel(c){return [c.ctrl?'Ctrl':'',c.shift?'Maiusc':'',c.alt?'Alt':'',c.meta?'Cmd/Win':'',c.key].filter(Boolean).join(' + ');}
for(const k of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789')$('shortcutKey').append(option(k,k));
function securityFromForm(){return {ctrl:$('shortcutCtrl').checked,shift:$('shortcutShift').checked,alt:$('shortcutAlt').checked,meta:$('shortcutMeta').checked,key:$('shortcutKey').value,pin:$('exitPin').value,strict:$('strictExit').checked};}
function loadSecurity(){const c=getSecurity();$('shortcutCtrl').checked=c.ctrl;$('shortcutShift').checked=c.shift;$('shortcutAlt').checked=c.alt;$('shortcutMeta').checked=c.meta;$('shortcutKey').value=c.key;$('exitPin').value=c.pin;$('strictExit').checked=c.strict!==false;updateShortcutPreview();msg('securityMsg','');}
function updateShortcutPreview(){
 const keys=shortcutLabel(securityFromForm()).split(' + ').filter(Boolean);
 const preview=$('shortcutPreview');
 preview.replaceChildren();
 for(const [index,key] of keys.entries()){
  if(index)preview.append(' + ');
  preview.append(el('kbd',key));
 }
}
for(const id of ['shortcutCtrl','shortcutShift','shortcutAlt','shortcutMeta','shortcutKey'])$(id).onchange=updateShortcutPreview;
$('openFullscreenGuide').onclick=()=>$('fullscreenGuide').showModal();
$('closeFullscreenGuide').onclick=()=>$('fullscreenGuide').close();
$('securityForm').onsubmit=async e=>{e.preventDefault();const c=securityFromForm();if(cloudMode)c.pin='';if([c.ctrl,c.shift,c.alt,c.meta].filter(Boolean).length<2)return msg('securityMsg','Seleziona almeno due modificatori e un tasto.');if((c.ctrl||c.meta)&&['C','V','X','Z','Y','A'].includes(c.key))return msg('securityMsg','Scegli un tasto diverso dalle scorciatoie di modifica del codice.');if((c.ctrl||c.meta)&&c.shift&&['T','W','N','J','I','R'].includes(c.key))return msg('securityMsg','Scegli un tasto non riservato al browser.');if(!await saveTeacherData('security',c))return msg('securityMsg','Salvataggio non riuscito.');msg('securityMsg','Impostazioni salvate. Valgono per le nuove sessioni.');};
try{localStorage.setItem(PREFIX+'test' ,'1');localStorage.removeItem(PREFIX+'test');}catch{$('localNotice').classList.add('warn');$('localNotice').textContent='Attenzione: Chrome non consente l’archiviazione locale. Il salvataggio e il monitoraggio non funzioneranno in questo ambiente.';}
function showPage(which){if(which!=='teacher')closePreview();if(page==='waiting'&&which!=='waiting')leaveWaiting();if(which==='teacher'&&!teacherAuthenticated){showLogin();return;}page=which;const brand=$('portalBrand'),isHome=which==='home';applyTheme(isHome);brand.classList.toggle('isExamLab',!isHome);brand.querySelector('.examLabBrand').hidden=isHome;brand.title=isHome?'Torna a Informatica in Gioco':'Torna alla home di Exam Lab';brand.setAttribute('aria-label',brand.title);$('teacherAccount').hidden=which!=='teacher';$('portal').hidden=false;$('editorApp').hidden=true;for(const p of document.querySelectorAll('[data-page]'))p.hidden=p.dataset.page!==which;$('portalSidebar').hidden=which!=='teacher';if(which==='teacher')showTab(tab);}
function showTab(which){if(!teacherAuthenticated)return;if(which!==tab)closePreview();tab=which;const overview=which==='dashboard';$('metrics').hidden=!overview;$('teacherWork23').classList.toggle('workspace23',!overview);const heading=$('teacherHeading23');heading.textContent=({dashboard:'Gestione verifiche',archive:'Libreria verifiche',create:'Nuova verifica',classes:'Le mie classi',launch:'Avvia sessione',monitor:'Monitoraggio live',sessions:'Archivio risultati',files:'File verifiche',settings:'Impostazioni prova'}[which]||'Gestione verifiche');if(overview)heading.append(el('span','.'));msg('fileMsg','');metricsUpdate();for(const p of document.querySelectorAll('[data-panel]'))p.hidden=p.dataset.panel!==which;for(const b of document.querySelectorAll('[data-tab]'))b.classList.toggle('sel',b.dataset.tab===(which==='create'?'archive':which));if(which==='dashboard')renderDashboard();if(which==='archive')renderArchive();if(which==='files')renderFiles();if(which==='create')showVariants();if(which==='classes')renderClasses();if(which==='launch')refreshLaunch();if(which==='monitor')refreshMonitor(true);if(which==='settings')loadSecurity();if(which==='sessions')renderSessions();}
let layoutResize;window.addEventListener('resize',()=>{clearTimeout(layoutResize);layoutResize=setTimeout(()=>{if(page!=='teacher'||!teacherAuthenticated)return;if(tab==='launch')showAssignmentPage();else if(tab==='archive')renderArchive();else if(tab==='files')renderFiles();else if(tab==='classes')renderClasses();else if(tab==='monitor')refreshMonitor(true);else if(tab==='sessions')renderSessions();else if(tab==='dashboard')renderDashboard();},150);});
$('portalBrand').onclick=()=>{if(page==='home'){location.href=new URL('../index.html',location.href).href;}else showPage('home');};$('portalSidebar').onclick=()=>{const p=document.querySelector('[data-page=teacher]');const hidden=p.classList.toggle('sidebarCollapsed');$('portalSidebar').setAttribute('aria-pressed',String(hidden));window.dispatchEvent(new Event('resize'));};$('portalFullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(e){console.warn(e);}};for(const [id,fn] of [['metricSessions',()=>{sessionFilter='active';sessionPage=0;showTab('sessions');}],['metricExams',()=>showTab('archive')],['metricFiles',()=>openFileTab('submissions')]]){const card=$(id).closest('.metric');card.tabIndex=0;card.setAttribute('role','button');card.onclick=fn;card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn();}};}$('goTeacher').onclick=()=>{if(cloudMode&&teacherAuthenticated){showPage('teacher');teacherRefresh();}else if(teacherAuthenticated)showPage('teacher');else showLogin();};$('goStudent').onclick=()=>showPage('student');$('goFree').onclick=()=>openEditor(null);for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{if(b.dataset.tab==='sessions'){sessionFilter='closed';sessionPage=0;}showTab(b.dataset.tab);};
function showVariants(index=variantPage){const children=[...$('variants').children];variantPage=slicePage(children.length,1,index);children.forEach((v,i)=>v.hidden=i!==variantPage);pager('variantPager',variantPage,children.length,1,showVariants);if(children.length>1){const label=el('span','Traccia '+(variantPage+1)+' di '+children.length);$('variantPager').prepend(label);}}
$('examForm').addEventListener('invalid',e=>{const holder=e.target.closest('.variant');if(holder){showVariants([...$('variants').children].indexOf(holder));}},true);
async function chooseArchivedTrace(area){
 const heading=el('h2','Importa testo dall’archivio');
 heading.id='archivedTraceHeading';
 const dialog=el('dialog',undefined,'rcDialog archivedTraceDialog');
 dialog.setAttribute('aria-labelledby',heading.id);
 const status=el('p','Caricamento dei documenti…');
 status.setAttribute('role','status');
 const picker=el('select');
 picker.setAttribute('aria-label','Documento di testo');
 picker.hidden=true;
 const importButton=button('Importa nella fila',async()=>{
  const entry=entries[Number(picker.value)];
  if(!entry)return;
  importButton.disabled=true;
  picker.disabled=true;
  status.textContent='Lettura del documento…';
  try{
   const content=await (await documentBlob(entry)).text();
   if(!dialog.open||!area.isConnected||tab!=='create'||epoch!==cloudLoadEpoch||!teacherAuthenticated)return;
   if(area.value.trim()&&!confirm('Sostituire il testo già presente in questa fila?')){
    status.textContent='';
    return;
   }
   area.value=content;
   dialog.close();
   area.focus();
  }catch{
   if(dialog.open)status.textContent='Impossibile leggere il documento. Controlla che sia ancora in archivio e riprova.';
  }finally{
   importButton.disabled=false;
   picker.disabled=false;
  }
 },'primary');
 importButton.disabled=true;
 const close=button('Annulla',()=>dialog.close());
 const actions=el('div',undefined,'actionsx');
 actions.append(close,importButton);
 dialog.append(heading,status,picker,actions);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 dialog.showModal();
 const epoch=cloudLoadEpoch;
 let entries=[];
 try{
  entries=(await fileEntries('uploads')).filter(entry=>/\.(txt|md)$/i.test(entry.name));
  if(!dialog.open)return;
  if(!entries.length){
   status.textContent='Nessun file .txt o .md nell’archivio.';
   return;
  }
  picker.append(...entries.map((entry,index)=>option(String(index),entry.name+' · '+entry.detail)));
  picker.hidden=false;
  importButton.disabled=false;
  status.textContent='Scegli un file .txt o .md da usare come traccia.';
  picker.focus();
 }catch{
  if(dialog.open)status.textContent='Archivio non disponibile. Controlla la connessione e riprova.';
 }
}

function addVariant(text='',label=''){const holder=el('div',undefined,'variant'),head=el('div',undefined,'actionsx'),title=el('input');title.className='variant-name';title.placeholder='Fila A';title.maxLength=35;title.value=label||'Fila '+String.fromCharCode(65+$('variants').children.length);title.setAttribute('aria-label','Nome della fila');const area=el('textarea',undefined,'traceedit');area.value=text;area.rows=6;area.placeholder='Scrivi o incolla la traccia della verifica…';area.setAttribute('aria-label','Traccia');const file=el('input');file.type='file';file.accept='.txt,.md,text/plain';file.hidden=true;file.onchange=async()=>{if(file.files[0]){area.value=await file.files[0].text();file.value='';}};head.append(title,button('Importa testo',()=>file.click(),'miniBtn'),button('Dall’archivio',()=>chooseArchivedTrace(area),'miniBtn'),button('Rimuovi',()=>{if($('variants').children.length>1){holder.remove();showVariants();}},'miniBtn'),file);holder.append(head,area);$('variants').append(holder);showVariants($('variants').children.length-1);}
function editExam(exam=null){editingExam=exam?.id||null;$('examFormTitle').textContent=exam?'Modifica verifica':'Genera verifica';$('examTitle').value=exam?.title||'';$('examLang').value=exam?.lang||'c';$('examSqlSetup').value=exam?.sqlSetup||'';syncExamSqlField();$('examDuration').value=exam?.duration||60;$('examHints').checked=exam?.hints===true;$('variants').replaceChildren();for(const v of exam?.variants||[{label:'Fila A',text:''}])addVariant(v.text,v.label);showVariants(0);msg('examMsg','');showTab('create');}
$('newExam').onclick=()=>editExam();$('addVariant').onclick=()=>addVariant();addVariant();$('examForm').onsubmit=async e=>{e.preventDefault();const variants=[...$('variants').children].map((v,i)=>({id:'v'+i,label:v.querySelector('.variant-name').value.trim(),text:v.querySelector('textarea').value.trim()}));const missing=variants.findIndex(v=>!v.label||!v.text);if(missing>=0){showVariants(missing);return msg('examMsg','Completa il nome e il testo di questa traccia.');}if(new Set(variants.map(v=>v.label.toLowerCase())).size!==variants.length)return msg('examMsg','Inserisci nomi di fila distinti.');const item={id:editingExam||uid(),created:list('exams').find(x=>x.id===editingExam)?.created||Date.now(),title:$('examTitle').value.trim(),lang:$('examLang').value,duration:Number($('examDuration').value),hints:$('examHints').checked,variants};if(item.lang==='sql'){item.sqlSetup=$('examSqlSetup').value.replace(/\r\n?/g,'\n');if(item.sqlSetup.length>sqlSetupLimit)return msg('examMsg','Il database della verifica supera i 200 KB.');}if(!item.title)return msg('examMsg','Inserisci un titolo.');if(!await saveTeacherData('exams',[...list('exams').filter(x=>x.id!==item.id),item]))return msg('examMsg','Salvataggio non riuscito.');editingExam=null;$('examForm').reset();$('variants').replaceChildren();addVariant();$('examFormTitle').textContent='Genera verifica';showTab('archive');};
let selectedClassId='',classDetailPage=0,classView='roster',classEditing=false;
function setClass(c=null){classEditing=true;editingClass=c?.id||null;$('className').value=c?.name||'';$('classRoster').value=c?.roster.join('\n')||'';$('classFormTitle').textContent=c?'Modifica classe':'Crea classe';msg('classMsg','');$('classForm').hidden=false;$('classDetail').hidden=true;$('className').focus();}
function showClassDetail(id){selectedClassId=id;classEditing=false;classDetailPage=0;classView='roster';renderClasses();}
$('createClassBtn').onclick=()=>setClass();$('resetClass').onclick=()=>{classEditing=false;editingClass=null;renderClasses();};
$('classForm').onsubmit=async e=>{e.preventDefault();const roster=$('classRoster').value.split(/\r?\n/).map(cleanName).filter(Boolean);if(!roster.length||!roster.every(validUser)||new Set(roster).size!==roster.length)return msg('classMsg','Controlla i nomi: usa lettere, numeri, punti, trattini o underscore, senza duplicati.');const c={id:editingClass||uid(),name:$('className').value.trim(),roster:alphabeticRoster(roster)};if(!c.name)return msg('classMsg','Inserisci il nome della classe.');const prior=list('classes').find(x=>x.id===c.id);if(list('classes').some(x=>x.id!==c.id&&x.name.toLowerCase()===c.name.toLowerCase()))return msg('classMsg','Esiste già una classe con questo nome.');if(prior&&prior.name!==c.name&&list('classes').filter(x=>x.name===prior.name).length===1){for(const session of sessionsAll().filter(s=>!s.classId&&s.className===prior.name)){if(!write('s:'+session.code,{...session,classId:c.id}))return msg('classMsg','Impossibile aggiornare il collegamento allo storico.');}}if(!await saveTeacherData('classes',[...list('classes').filter(x=>x.id!==c.id),c]))return msg('classMsg','Salvataggio non riuscito.');editingClass=null;showClassDetail(c.id);};
function alphabeticRoster(roster){
  return [...roster].sort((a,b)=>a.localeCompare(b,'it'));
}
function classSessions(c){return sessionsAll().filter(s=>s.classId?s.classId===c.id:s.className===c.name).sort((a,b)=>b.started-a.started);}
function renderClasses(){const box=$('classList');box.replaceChildren();const items=list('classes');if(!items.some(c=>c.id===selectedClassId))selectedClassId=items[0]?.id||'';const rendered=[];if(!items.length)box.append(emptyBox('users','Nessuna classe','Crea una classe per iniziare.'));for(const c of items){const b=button('',()=>showClassDetail(c.id),'classPick'+(c.id===selectedClassId?' sel':''));const info=el('span');info.append(el('strong',c.name),el('small',c.roster.length+' alunni'));b.append(iconNode('users',true),info,iconNode('chevron'));box.append(b);rendered.push(b);}paginateRows(box,rendered,'classPager',classPage,n=>{classPage=n;});$('classForm').hidden=!classEditing;$('classDetail').hidden=classEditing;if(!classEditing)renderClassDetail();}
function renderClassDetail(){const c=list('classes').find(x=>x.id===selectedClassId),head=$('classDetailHead'),box=$('classDetailList');head.replaceChildren();box.replaceChildren();$('classDetailPager').replaceChildren();$('classDetailTabs').hidden=!c;if(!c){box.append(emptyBox('users','Seleziona una classe','Qui trovi alunni e storico delle verifiche.'));return;}const history=classSessions(c),active=history.filter(sessionIsActive).length,done=history.length-active;const top=el('div',undefined,'sectionHead'),info=el('div');info.append(el('h2','Classe '+c.name),el('p',c.roster.length+' alunni · '+active+' sessioni attive · '+done+' terminate','mutedx'));const actions=el('div',undefined,'compactActions');actions.append(button('Modifica',()=>setClass(c)),button('Avvia prova',()=>{if(cloudMode)return alert('Sessioni online in preparazione.');showTab('launch');$('launchClass').value=c.id;renderAssignments();},'primary'),button('Elimina',async()=>{if(confirm('Eliminare la classe? Le sessioni già create restano disponibili.')){if(await saveTeacherData('classes',list('classes').filter(x=>x.id!==c.id)))showClassDetail('');}}));top.append(info,actions);head.append(top);for(const b of document.querySelectorAll('[data-class-view]'))b.classList.toggle('sel',b.dataset.classView===classView);const roster=classView==='roster',rows=roster?alphabeticRoster(c.roster):history,rendered=[];if(!rows.length)box.append(roster?emptyBox('users','Nessun alunno','Gli alunni della classe compariranno qui.'):emptyBox('history','Nessuna sessione','Le verifiche della classe compariranno qui.'));for(const [i,x] of rows.entries()){if(roster){const row=el('div',undefined,'studentRow');row.append(el('span',String(i+1).padStart(2,'0'),'rowIndex'),iconNode('user',true),el('strong',x),el('span','Studente','mutedx'));rendered.push(row);}else rendered.push(sessionRow(x,true));}box.append(...rendered);paginateRows(box,rendered,'classDetailPager',classDetailPage,n=>{classDetailPage=n;});}
for(const b of document.querySelectorAll('[data-class-view]'))b.onclick=()=>{classView=b.dataset.classView;classDetailPage=0;renderClassDetail();};
function syncLaunchDuration(){const x=list('exams').find(x=>x.id===$('launchExam').value);if(x)$('launchDuration').value=x.duration;}function refreshLaunch(){selectOptions($('launchExam'),list('exams').map(x=>[x.id,x.title]),'Seleziona verifica');selectOptions($('launchClass'),list('classes').map(x=>[x.id,x.name]),'Seleziona classe');syncLaunchDuration();renderAssignments();}function showAssignmentPage(index=assignPage, focusRow=null){
  const body=$('assignRows');
  paginateRows(body.closest('.tablewrap'),[...body.rows],'assignPager',index,n=>{assignPage=n;},focusRow);
}
function readExtraMinutes(){
  return Object.fromEntries([...$('assignRows').querySelectorAll('input')]
    .filter(input=>input.valueAsNumber>0)
    .map(input=>[input.dataset.name,input.valueAsNumber]));
}
$('launchForm').addEventListener('invalid',e=>{
  const row=e.target.closest('#assignRows tr');
  if(row?.hidden)showAssignmentPage(assignPage,row);
},true);
function showAssignmentMethod(method){
  for(const id of ['alternate','shuffle'])$(id).setAttribute('aria-pressed',String(id===method));
}
function toggleAssignmentMethod(method){
  const wasSelected=$(method).getAttribute('aria-pressed')==='true';
  showAssignmentMethod(wasSelected?'':method);
  return !wasSelected;
}
$('assignRows').addEventListener('change',e=>{
  if(e.target.matches('select'))showAssignmentMethod('');
});
function renderAssignments(){const x=list('exams').find(x=>x.id===$('launchExam').value),c=list('classes').find(x=>x.id===$('launchClass').value),box=$('assignRows');box.replaceChildren();$('assignPager').replaceChildren();assignPage=0;
const canAssign=!!(x?.variants.length&&c?.roster.length);
$('alternate').disabled=$('shuffle').disabled=!canAssign;
showAssignmentMethod(canAssign?'alternate':'');
if(!canAssign)return;
for(const [i,name] of alphabeticRoster(c.roster).entries()){const tr=el('tr'),td=el('td',name),td2=el('td'),sel=el('select');sel.dataset.name=name;sel.setAttribute('aria-label','Fila assegnata a '+name);for(const v of x.variants)sel.append(option(v.id,v.label));sel.value=x.variants[i%x.variants.length].id;td2.append(sel);
const extraCell=el('td'),extra=el('input');
extra.type='number';extra.min='0';extra.max='120';extra.step='1';extra.value='0';
extra.dataset.name=name;extra.setAttribute('aria-label','Minuti extra per '+name);
extraCell.append(extra);tr.append(td,td2,extraCell);box.append(tr);}showAssignmentPage(0);}$('launchExam').onchange=()=>{syncLaunchDuration();renderAssignments();};$('launchClass').onchange=renderAssignments;$('alternate').onclick=()=>{
  if(!toggleAssignmentMethod('alternate'))return;
  [...$('assignRows').querySelectorAll('select')].forEach((select,index)=>{
    select.selectedIndex=index%select.options.length;
  });
};$('shuffle').onclick=()=>{if(!toggleAssignmentMethod('shuffle'))return;const sels=[...$('assignRows').querySelectorAll('select')];const choices=sels.map((s,i)=>s.options[i%s.options.length].value);for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}sels.forEach((s,i)=>s.value=choices[i]);};
$('launchForm').onsubmit=e=>{e.preventDefault();if(cloudMode)return cloudLaunch();const x=list('exams').find(x=>x.id===$('launchExam').value),c=list('classes').find(x=>x.id===$('launchClass').value),duration=Number($('launchDuration').value);if(!x||!c||!c.roster.length)return msg('launchMsg','Seleziona una verifica e una classe con alunni.');if(!Number.isInteger(duration)||duration<1||duration>300)return msg('launchMsg','Durata non valida.');let code;do{code=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');}while(read('s:'+code));const assignments=Object.fromEntries([...$('assignRows').querySelectorAll('select')].map(s=>[s.dataset.name,s.value]));const now=Date.now(),mode=$('launchMode').value,pins=$('launchPins').checked?Object.fromEntries(c.roster.map(n=>[n,String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)])):null;const session={code,exam:{...x,duration},classId:c.id,className:c.name,roster:[...c.roster],assignments,extraMinutes:readExtraMinutes(),started:now,openedAt:mode==='sync'?null:now,mode,pins,closedAt:null,security:getSecurity()};if(!write('s:'+code,session)||!write('sessions',[...list('sessions'),code]))return msg('launchMsg','Impossibile salvare la sessione.');openMonitor(code);};
function personalDeadline(session,p,name){
  const start=p.startedAt??p.lastSeen??session.started;
  return Math.min(p.deadline??(session.mode==='sync'?sessionEnd(session,name):(start+studentDuration(session,name)*60000)),session.closedAt??Infinity);
}
function settle(session,name){let p=read(partKey(session.code,name));if(cloudMode)return p;if(p&&!p.submitted&&Date.now()>=personalDeadline(session,p,name)){const end=personalDeadline(session,p,name);const final={...p,submitted:end,reason:session.closedAt!=null&&session.closedAt===end?'teacher':'time'};if(write(partKey(session.code,name),final))p=final;}return p;}
const studentOfflineLockMs=45000;
// Copia locale dei motori: il terminale funziona anche se la rete cade durante la prova.
const engineFiles={py:['vendor/python-runtime.js'],java:['vendor/java-runtime.js'],sql:['vendor/sqljs/sql-wasm.js','vendor/sqljs/sql-wasm.wasm'],c:['bundle.js','llvm-resources.tar','llvm.core.wasm','llvm.core2.wasm','llvm.core3.wasm','llvm.core4.wasm'].map(f=>'vendor/clang/'+f)};engineFiles.cpp=engineFiles.c;
const engineWorkerReady=/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator?navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).catch(()=>null):Promise.resolve(null);
function warmEngine(language){const urls=engineFiles[language];if(!urls)return;engineWorkerReady.then(reg=>reg?.active?.postMessage({type:'warm',urls:urls.map(u=>new URL(u,location.href).href)})).catch(()=>{});}

function needsTeacherUnlock(session,record){if(!record||record.submitted)return false;if(record.blocked)return true;if(!cloudMode||session?.security?.strict===false)return false;const exitAt=Number(record.lastExit?.at||0),approvalAt=Number(record.approvedAt||0),lastSeen=Number(record.lastSeen||0);if(exitAt>approvalAt)return true;if(record.clientLocked&&lastSeen>approvalAt)return true;return lastSeen>approvalAt&&serverNow()-lastSeen>studentOfflineLockMs;}
function syncUnlockControls(s,rows){const blocked=rows.filter(([,p])=>needsTeacherUnlock(s,p)).map(([n])=>n);const sel=$('unlockStudent'),signature=(s?.code||'')+'|'+JSON.stringify(blocked);if(sel.dataset.signature!==signature){const old=sel.value;sel.replaceChildren(...(blocked.length?blocked.map(n=>option(n,n)):[option('','Nessun alunno bloccato')]));if(blocked.includes(old))sel.value=old;sel.dataset.signature=signature;}sel.disabled=!blocked.length;$('unlockSelected').disabled=!blocked.length;setNodeText($('unlockCount'),blocked.length);$('unlockCount').classList.toggle('hasBlocked',!!blocked.length);}
function approveStudent(code,name){if(cloudMode){if(code&&name&&confirm('Sbloccare o riallineare la prova di '+name+'? Il timer continua dal punto attuale.'))teacherCommand('unlock',code,{name});return false;}if(!teacherAuthenticated||!code||!name)return false;const session=read('s:'+code);const key=partKey(code,name);const p=session&&settle(session,name);if(!p||p.submitted||!p.blocked){$('unlockFeedback').textContent='La prova non è più in attesa di sblocco.';refreshMonitor();return false;}if(!confirm('Autorizzare '+name+' a riprendere la verifica?'))return false;const latest=settle(session,name);if(!latest||latest.submitted||!latest.blocked)return false;const ok=write(key,{...latest,blocked:false,approvedAt:Date.now()});$('unlockFeedback').textContent=ok?'Rientro autorizzato per '+name+'.':'Salvataggio non riuscito: riprova.';refreshMonitor();return ok;}
$('unlockSelected').onclick=()=>approveStudent(selectedMonitor,$('unlockStudent').value);
function accessPending(s,n){const w=read(lobbyKey(s.code,n));return cloudMode&&w?.approved===false&&lobbyOnline(s,n);}
function accessControls(s,n){
 const cell=el('td');
 const lobby=read(lobbyKey(s.code,n));
 const record=read(partKey(s.code,n));
 if(!cloudMode||!sessionIsActive(s)||record?.submitted||!lobby){
  cell.textContent='—';
  return cell;
 }
 if(lobby.revoked){
  cell.textContent='Revocato';
  return cell;
 }
 if(accessPending(s,n))cell.append(button('Autorizza',()=>teacherCommand('approve',s.code,{name:n}),'monitorAuthorizeBtn'));
 cell.append(button('Revoca',async()=>{
  if(!confirm('Revocare l’accesso di '+n+'? Il sorgente già salvato sarà conservato.'))return;
  if(await teacherCommand('revoke_access',s.code,{name:n}))sessionNotice('Accesso revocato per '+n);
 },'monitorRevokeBtn'));
 return cell;
}
function approveAllButton(s){return button('Autorizza tutti',()=>{if(confirm('Hai verificato l’identità degli alunni collegati?'))teacherCommand('approve_all',s.code);});}
function paginateMonitorRows(container, body){
  const rows = [...body.rows];
  paginateRows(container, rows, 'monitorPager', monitorPage, n => { monitorPage = n; });
}
function renderLobbyMonitor(s,box){box.classList.add('lobbyView22');syncUnlockControls(s,[]);$('unlockStudent').closest('.unlockTools').hidden=true;const now=cloudMode?serverNow():Date.now(),ready=lobbyCount(s),total=s.roster.length;const top=el('div',undefined,'lobbyTop22'),info=el('div',undefined,'lobbyInfo22');info.append(el('strong',s.exam.title+' · '+s.className),el('div',s.code,'codex'),el('p',s.exam.duration+' min · Timer non avviato','mutedx'));top.append(info,button('Copia link',()=>copySessionLink(s)),button('Copia codice',async()=>{try{await navigator.clipboard.writeText(s.code);}catch{prompt('Codice verifica',s.code);}}));if(s.pins)top.append(button('Credenziali CSV',()=>downloadPins(s)));if(cloudMode&&s.requireApproval)top.append(approveAllButton(s));const start=button('Avvia per tutti',()=>{const latest=read('s:'+s.code);if(!latest||!waitingSession(latest))return;const missing=latest.roster.length-lobbyCount(latest),pending=latest.roster.filter(n=>accessPending(latest,n)).length;if(!confirm(pending?pending+' accessi non ancora autorizzati. Avviare comunque? Questi alunni resteranno in attesa.':missing?missing+' alunni non risultano collegati. Avviare comunque la prova per tutti?':'Avviare la prova per tutti? Il timer partirà immediatamente.'))return;if(cloudMode){teacherCommand('start',s.code);return;}if(!openSharedSession(s.code)){alert('Impossibile avviare la sessione.');return;}refreshMonitor();},'primary');start.id='startAll22';top.append(start,button('Annulla sessione',()=>{if(confirm('Chiudere la sala senza avviare la prova?')){if(cloudMode){teacherCommand('close',s.code);return;}const latest=read('s:'+s.code);if(latest&&waitingSession(latest)){latest.closedAt=Date.now();write('s:'+s.code,latest);refreshMonitor();}}}));box.append(top,el('div',ready+' / '+total+' alunni collegati · '+(ready===total?'Tutti pronti':(total-ready)+' da attendere'),'lobbyNote22'));const progress=el('div',undefined,'lobbyProgress22'),bar=el('i');bar.style.width=(total?100*ready/total:0)+'%';progress.append(bar);box.append(progress);const tw=el('div',undefined,'tablewrap'),table=el('table',undefined,'exTable'),head=el('thead'),hr=el('tr');for(const t of ['Alunno','Fila','Stato','Ultimo contatto',...(s.pins?['PIN']:[]),...(cloudMode?['Accesso']:[])])hr.append(el('th',t));head.append(hr);table.append(head);const tbody=el('tbody');for(const n of alphabeticRoster(s.roster)){const w=read(lobbyKey(s.code,n)),online=lobbyOnline(s,n,now),tr=el('tr');tr.append(el('td',n),el('td',s.exam.variants.find(v=>v.id===s.assignments[n])?.label||'—'),el('td',online?(accessPending(s,n)?'Da autorizzare':'Pronto'):w?'Disconnesso':'Non entrato',online&&!accessPending(s,n)?'lobbyReady22':'lobbyAbsent22'),el('td',w?new Date(w.lastSeen).toLocaleTimeString('it-IT'):'—'));tr.dataset.monitorStudent=n;tr.cells[3].dataset.monitorValue='contact';if(s.pins)tr.append(el('td',s.pins[n]));if(cloudMode)tr.append(accessControls(s,n));tbody.append(tr);}table.append(tbody);tw.append(table);box.append(tw);const mp=el('div',undefined,'pager');mp.id='monitorPager';box.append(mp);paginateMonitorRows(tw,tbody);}
async function studentDetails(s,n,p){try{
 const epoch=cloudLoadEpoch;const data=await teacherRpc('sources',s.code,{name:n});if(epoch!==cloudLoadEpoch||!cloudUser)return;const r=data.participants?.find(x=>x.name===n)?.record;if(!r)return alert('Dati non disponibili');
 if(document.querySelector('.studentDetailDialog[open]'))return;
 const d=document.createElement('dialog');d.className='rcDialog studentDetailDialog';d.setAttribute('aria-labelledby','studentDetailTitle');
 const header=el('div',undefined,'studentDetailHeader'),avatar=el('span',undefined,'studentAvatar');avatar.append(iconNode('user'));const identity=el('div',undefined,'studentIdentity'),h=el('h2',n);h.id='studentDetailTitle';identity.append(h,el('p','Classe '+s.className+' · Fila '+(s.exam.variants.find(v=>v.id===s.assignments[n])?.label||'—')));
 const statusLabel=r.submitted?'Consegnato':needsTeacherUnlock(s,r)?'Bloccato':serverNow()-r.lastSeen<18000?'In prova':'Disconnesso';const state=el('span','● '+statusLabel,'studentStatus '+(r.submitted?'finished':statusLabel==='In prova'?'online':'offline'));const close=button('',()=>d.close(),'studentClose');close.append(iconNode('close'));close.setAttribute('aria-label','Chiudi gestione studente');header.append(avatar,identity,state,close);
 const stats=el('div',undefined,'studentDetailStats');function metric(label,value,cls=''){const cell=el('div',undefined,'studentDetailMetric');cell.append(el('span',label),el('strong',value,cls));return cell;}
 stats.append(metric('Ultimo salvataggio',r.savedAt?new Date(r.savedAt).toLocaleTimeString('it-IT'):'—',r.savedAt?'saved':''),metric('Uscite rilevate',String(r.exits||0)));
 const actions=el('div',undefined,'studentDetailActions');function action(icon,label,fn,cls=''){const b=button('',fn,'studentAction '+cls);b.append(iconNode(icon),el('span',label),iconNode('chevron'));return b;}
 actions.append(action('eye','Anteprima sorgente',()=>{d.close();previewSubmission(submissionEntry(s,n,r),!r.submitted);}));
 if(!r.submitted&&(needsTeacherUnlock(s,r)||(cloudMode&&s.security?.strict!==false)))actions.append(action('check','Sblocca prova',()=>{d.close();approveStudent(s.code,n);},'primary'));
 if(!r.submitted){const extra=el('div',undefined,'studentExtra');extra.hidden=true;const label=el('label','Minuti aggiuntivi (1–120)'),input=document.createElement('input');input.type='number';input.min='1';input.max='120';input.step='1';input.value='15';label.append(input);const apply=button('Conferma',()=>{const minutes=Number(input.value);if(!Number.isInteger(minutes)||minutes<1||minutes>120){input.reportValidity();return;}d.close();teacherCommand('extend',s.code,{name:n,minutes});},'studentApply');extra.append(label,apply);const extend=action('clock','Tempo aggiuntivo',()=>{extra.hidden=!extra.hidden;extend.setAttribute('aria-expanded',String(!extra.hidden));if(!extra.hidden)input.focus();});extend.setAttribute('aria-expanded','false');actions.append(extend,extra,action('file','Termina prova individuale',()=>{if(confirm('Confermi la consegna definitiva dell’ultimo sorgente salvato?')){d.close();teacherCommand('finish_student',s.code,{name:n});}},'danger'));}
 const historyView=el('section',undefined,'studentHistoryView');historyView.hidden=true;const historyTop=el('div',undefined,'studentHistoryTop'),historyTitle=el('h3','Storico degli eventi'),back=button('Torna ai dettagli',()=>{historyView.hidden=true;stats.hidden=false;actions.hidden=false;history.setAttribute('aria-expanded','false');d.classList.remove('historyOpen');},'studentHistoryBack');back.prepend(iconNode('back'));historyTop.append(historyTitle,back);
 const eventHistory=[...(r.events||[])].filter(e=>['exit','copy_attempt','cut_attempt','paste_attempt'].includes(e.type));if(r.lastExit&&!eventHistory.some(e=>e.at===r.lastExit.at&&e.reason===r.lastExit.reason))eventHistory.push({...r.lastExit,type:'exit'});eventHistory.sort((a,b)=>Number(a.at)-Number(b.at));const exits=eventHistory.filter(e=>e.type==='exit'),clipboardEvents=eventHistory.filter(e=>['copy_attempt','cut_attempt','paste_attempt'].includes(e.type)),historyColumns=el('div',undefined,'studentHistoryColumns');
 function historyColumn(label,count,items){const column=el('section',undefined,'studentHistoryColumn'),times=el('div',undefined,'studentHistoryTimes');column.append(metric(label,String(count)));times.setAttribute('role','list');times.setAttribute('aria-label',label+' · orari');for(const e of items){const date=new Date(e.at),time=el('time',date.toLocaleTimeString('it-IT'),'studentHistoryTime');if(Number.isFinite(date.getTime()))time.dateTime=date.toISOString();time.setAttribute('role','listitem');times.append(time);}if(!items.length)times.append(el('span','—','studentHistoryEmpty'));column.append(times);return column;}
 historyColumns.append(historyColumn('Uscite',Math.max(Number(r.exits)||0,exits.length),exits),historyColumn('Copia e incolla',clipboardEvents.length,clipboardEvents));historyView.append(historyTop,historyColumns);
 const history=action('history','Storico degli eventi',()=>{stats.hidden=true;actions.hidden=true;historyView.hidden=false;history.setAttribute('aria-expanded','true');d.classList.add('historyOpen');});history.setAttribute('aria-expanded','false');history.setAttribute('aria-controls','studentHistoryView');historyView.id='studentHistoryView';actions.append(history);
 d.append(header,stats,actions,historyView);d.onclose=()=>d.remove();document.body.append(d);d.showModal();close.focus();
 }catch(e){alert(e.message);}}
function monitorRenderKey(session,now){
 if(!session)return '';
 const people=session.roster.map(name=>{
  const record=settle(session,name);
  const lobby=read(lobbyKey(session.code,name));
  const {lastSeen:contact,code,revision,savedAt,...recordState}=record||{};
  recordState.unlockPending=needsTeacherUnlock(session,record);
  if(record?.submitted)recordState.code=code;
  const {lastSeen:lobbyContact,...lobbyState}=lobby||{};
  return [recordState,lobbyState,Number.isFinite(contact)&&now-contact<18000,lobbyOnline(session,name,now)];
 });
 return JSON.stringify([session,sessionLabel(session),people]);
}

function updateMonitorValues(box,session,now){
 for(const row of box.querySelectorAll('[data-monitor-student]')){
  const name=row.dataset.monitorStudent;
  const record=read(partKey(session.code,name));
  const lobby=read(lobbyKey(session.code,name));
  const countdown=row.querySelector('[data-monitor-value=timer]');
  const contact=row.querySelector('[data-monitor-value=contact]');
  if(countdown&&record&&!record.submitted)setNodeText(countdown,fmtTime(personalDeadline(session,record,name)-now));
  const lastSeen=countdown?Math.max(record?.lastSeen||0,lobby?.lastSeen||0):lobby?.lastSeen;
  if(contact)setNodeText(contact,lastSeen?new Date(lastSeen).toLocaleTimeString('it-IT'):'—');
 }
}
function refreshMonitor(rebuild=false){
 if(page!=='teacher'||tab!=='monitor')return;
 const sessions=list('sessions').map(code=>read('s:'+code)).filter(Boolean).reverse();
 const select=$('monitorSelect');
 const optionsKey=JSON.stringify(sessions.map(s=>[s.code,s.exam.title,s.className]));
 const optionsChanged=select.dataset.optionsKey!==optionsKey;
 if(optionsChanged){
  select.dataset.optionsKey=optionsKey;
  selectOptions(select,sessions.map(s=>[s.code,s.exam.title+' · '+s.className+' · '+s.code]),'Seleziona sessione');
 }
 const requested=selectedMonitor;
 if((requested||optionsChanged)&&!sessions.some(session=>session.code===requested)){
  selectedMonitor=(sessions.find(sessionIsActive)||sessions[0])?.code||'';
  monitorPage=0;
  $('unlockFeedback').textContent='';
 }
 if(select.value!==selectedMonitor){
  select.value=selectedMonitor;
  examSelects.get(select)?.();
 }
 const s=read('s:'+selectedMonitor),box=$('monitorBody'),now=cloudMode?serverNow():Date.now();const key=monitorRenderKey(s,now);if(!rebuild&&box.dataset.renderKey===key&&box.firstChild){if(s)updateMonitorValues(box,s,now);return;}box.dataset.renderKey=key;box.replaceChildren();if(!s){box.classList.remove('lobbyView22');$('unlockStudent').closest('.unlockTools').hidden=false;syncUnlockControls(null,[]);box.append(el('p','Nessuna sessione selezionata.','mutedx'));return;}if(waitingSession(s)){renderLobbyMonitor(s,box);return;}box.classList.remove('lobbyView22');$('unlockStudent').closest('.unlockTools').hidden=false;const rows=alphabeticRoster(s.roster).map(n=>[n,settle(s,n)]),connected=rows.filter(([n,p])=>p&&!p.submitted&&now-p.lastSeen<18000&&(!cloudMode||!read(lobbyKey(s.code,n))?.left)).length,done=rows.filter(([,p])=>p?.submitted).length;syncUnlockControls(s,rows);const top=el('div',undefined,'actionsx'),heading=el('div');heading.style.flex='1';heading.append(el('p',s.exam.title+' · '+s.className,'mutedx'),el('div',s.code,'codex'),el('p',!sessionIsActive(s)?'Sessione terminata':s.mode==='sync'?'Avvio simultaneo · scadenza standard '+new Date(sessionEnd(s)).toLocaleTimeString('it-IT'):'Sessione aperta · '+s.exam.duration+' min dal primo accesso di ciascun alunno','mutedx'));top.append(heading,button('Copia codice',async()=>{try{await navigator.clipboard.writeText(s.code);}catch{prompt('Codice verifica',s.code);}}));top.append(button('Copia link',()=>copySessionLink(s)));if(s.pins)top.append(button('Credenziali CSV',()=>downloadPins(s)));if(cloudMode&&s.requireApproval&&sessionIsActive(s))top.append(approveAllButton(s));if(sessionIsActive(s))top.append(button('Termina sessione',()=>{if(confirm('Terminare la sessione per tutti gli studenti?')){if(cloudMode){teacherCommand('close',s.code);return;}const latest=read('s:'+s.code);latest.closedAt=Date.now();write('s:'+s.code,latest);refreshMonitor();}}));box.append(top);const stats=el('div',undefined,'cards');stats.style.marginTop='15px';for(const [n,t] of [[s.roster.length,'Iscritti'],[connected,'Collegati'],[done,'Consegnati'],[s.roster.length-rows.filter(([,p])=>p).length,'Mai entrati']]){const card=el('div',undefined,'cardx');card.append(el('div',String(n),'statx'),el('span',t,'mutedx'));stats.append(card);}box.append(stats);const tw=el('div',undefined,'tablewrap'),table=el('table',undefined,'exTable monitorResultsTable'),head=el('thead'),hr=el('tr');const columns=[
  ['Alunno e fila','monitorStudentCol'],
  ['Stato e contatto','monitorStatusCol'],
  ['Tempo della prova','monitorClockCol'],
  ['Uscite','monitorExitCol'],
  ['Consegna e azioni','monitorActionsCol'],
];
for(const [label,cls] of columns){
  const column=el('th',label,cls);
  column.scope='col';
  hr.append(column);
}
head.append(hr);
table.append(head);
const tbody=el('tbody');
for(const [n,p] of rows){
  const lobby=read(lobbyKey(s.code,n));
  let label='Non entrato', tone='offline';
  if(p?.submitted){label='Consegnato';tone='done';}
  else if(cloudMode&&lobby?.revoked){label='Accesso revocato';tone='warning';}
  else if(accessPending(s,n)){label='Da autorizzare';tone='warning';}
  else if(needsTeacherUnlock(s,p)){label='Bloccato';tone='warning';}
  else if(cloudMode&&lobby?.left){label='Disconnesso';}
  else if(p&&now-p.lastSeen<18000){label='In prova';tone='live';}
  else if(p){label='Disconnesso';}
  else if(lobbyOnline(s,n)&&sessionIsActive(s)){label='Pronto · entra';tone='live';}

  const tr=el('tr');
  tr.dataset.monitorStudent=n;
  if(tone==='warning'&&label==='Bloccato')tr.classList.add('blockedRow');
  const identity=el('th',undefined,'monitorIdentity');
  identity.scope='row';
  const variant=s.exam.variants.find(v=>v.id===s.assignments[n])?.label;
  identity.append(el('strong',n));
  if(variant)identity.append(el('span',variant,'monitorMeta'));

  const status=el('td');
  const pill=el('span',label,'monitorStatus '+tone);
  const contact=el('span','—');
  const contactLine=el('div',undefined,'monitorMeta monitorContact');
  contact.dataset.monitorValue='contact';
  contactLine.append('Ultimo contatto ',contact);
  status.append(pill,contactLine);

  const timing=el('td',undefined,'monitorTiming');
  const countdown=el('strong',p&&!p.submitted?fmtTime(personalDeadline(s,p,n)-now):p?.submitted?'Terminata':'—');
  countdown.dataset.monitorValue='timer';
  timing.append(countdown);
  if(p)timing.append(el('span','Inizio '+new Date(p.startedAt??p.lastSeen).toLocaleTimeString('it-IT'),'monitorMeta'));

  const exitsCell=el('td');
  const exits=el('div',undefined,'monitorExitState');
  const count=p?.exits||0,incident=p?.lastExit;
  const badge=el('span',String(count),'monitorExitBadge');
  badge.setAttribute('aria-label',count===1?'1 uscita registrata':count+' uscite registrate');
  exits.append(badge);
  if(incident){
    const detail=el('div',undefined,'monitorExitDetail');
    const shortReason=incident.reason==='Perdita del focus / cambio applicazione'?'Cambio finestra o app':incident.reason;
    const reason=el('span',shortReason,'monitorExitReason');
    reason.title=incident.reason;
    const timestamp=new Date(incident.at);
    const time=el('time',timestamp.toLocaleTimeString('it-IT'),'monitorMeta');
    if(Number.isFinite(timestamp.getTime()))time.dateTime=timestamp.toISOString();
    detail.append(reason,time);
    exits.append(detail);
  }
  exitsCell.append(exits);

  const actionsCell=el('td');
  const layout=el('div',undefined,'monitorActionsLayout');
  const content=el('div',undefined,'monitorActionsContent');
  const actions=el('div',undefined,'monitorRowActions');
  // Keep the row recovery action with the other actions and away from the
  // exit count/details.
  if(p&&!p.submitted&&(needsTeacherUnlock(s,p)||(cloudMode&&s.security?.strict!==false))){
    const unlock=button('',()=>approveStudent(s.code,n),'primary miniBtn unlockRowBtn');
    unlock.title='Sblocca o riallinea la prova';
    unlock.setAttribute('aria-label','Sblocca o riallinea la prova di '+n);
    unlock.append(iconNode('lock'));
    actions.append(unlock);
  }
  if(p?.submitted){
    actions.classList.add('monitorSubmissionActions');
    const entry=submissionEntry(s,n,p);
    const preview=button('',()=>previewSubmission(entry),'miniBtn monitorSubmissionIcon');
    const download=button('',()=>downloadEntry(entry),'miniBtn monitorSubmissionIcon');
    preview.title='Anteprima';
    preview.setAttribute('aria-label','Anteprima sorgente di '+n);
    preview.append(iconNode('eye'));
    download.title='Scarica';
    download.setAttribute('aria-label','Scarica sorgente di '+n);
    download.append(iconNode('download'));
    download.disabled=!entry.available&&!entry.blob;
    actions.append(preview,download);
    content.append(el('div',entry.info.size,'monitorMeta monitorSubmissionMeta'));
  }else if(cloudMode){
    const access=accessControls(s,n);
    if(access.children.length)actions.append(...access.children);
  }
  content.append(actions.children.length?actions:el('span','—','monitorMeta'));
  layout.append(content);
  if(cloudMode&&p){
    const more=button('',()=>studentDetails(s,n,p),'miniBtn monitorSubmissionIcon monitorMore');
    more.title='Gestisci studente';
    more.setAttribute('aria-label','Gestisci '+n);
    more.append(iconNode('more'));
    layout.append(more);
  }
  actionsCell.append(layout);
  tr.append(identity,status,timing,exitsCell,actionsCell);
  tbody.append(tr);
}
table.append(tbody);
tw.append(table);
box.append(tw);
const pagerBox=el('div',undefined,'pager');
pagerBox.id='monitorPager';
box.append(pagerBox);
updateMonitorValues(box,s,now);
paginateMonitorRows(tw,tbody);
}
$('monitorSelect').onchange=()=>{monitorPage=0;$('unlockFeedback').textContent='';selectedMonitor=$('monitorSelect').value;refreshMonitor();};
function openEditor(ctx){applyTheme();leaveProjects();if(active)stop();if(renaming)endRename(true);if(!examCtx)freeState={lang,names:{...names},drafts:{...drafts,[lang]:get()}};examCtx=ctx;if(ctx){warmEngine(ctx.session.exam.lang);examClipboardCopyAvailable=false;examTrustedClipboardText=null;}updatingEditor=true;if(ctx){lang=ctx.session.exam.lang;names={...names,[lang]:ctx.name};$('lang').value=lang;set(projectLanguage(lang)?'':ctx.record.code);$('traceTitle').textContent=ctx.variant.label.toUpperCase()+' · TRACCIA';$('traceContent').textContent=ctx.variant.text;$('traceContent').scrollTop=0;$('examIdentity').textContent=ctx.name+' · '+ctx.variant.label;$('editorLayout').classList.add('exam-layout');$('editorLayout').classList.remove('trace-hidden');$('tracePane').hidden=false;$('examMeta').hidden=false;$('save').hidden=true;$('lang').disabled=true;$('file').disabled=true;}else{if(freeState){lang=freeState.lang;names={...freeState.names};drafts={...freeState.drafts};}set(drafts[lang]);$('lang').value=lang;$('tracePane').hidden=true;$('editorLayout').classList.remove('exam-layout','trace-hidden');$('examMeta').hidden=true;$('save').hidden=false;$('lang').disabled=false;$('file').disabled=false;}renderSqlSchema(ctx);$('editorBrand').hidden=!!ctx;$('examBrand').hidden=!ctx;syncEditorToolbar();$('file').title=ctx?'Nome assegnato alla consegna':'Rinomina il file';renderName();if(ctx)$('file').querySelector('span')?.remove();if(cm){cm.setOption('mode',editorMode(lang));cm.setOption('readOnly',false);}else $('source').readOnly=false;syncNativeLanguage();clearMarks();diagText='';diagItems=[];diagSnapshot=null;diagFailed=false;renderDiagnostics();showDiagnostics(false);resetTerminal();$('run').disabled=false;$('compile').disabled=false;$('importSource').hidden=!!ctx;$('importSource').disabled=!!ctx;$('buildStatus').textContent='';closeEditorExtras();status('Pronto');$('portal').hidden=true;$('editorApp').hidden=false;if(ctx&&projectLanguage(lang)){enterProjects(lang);syncEditorToolbar();}syncWorkspace();updatingEditor=false;persist();if(projectMode&&!cloudMode)saveExamDraft();requestAnimationFrame(()=>cm?.refresh());if(ctx){updateExam();} }
$('editorBrand').onclick=returnFromEditor;
function returnFromEditor(){if(examCtx)return;leaveProjects();if(active)stop();persist();closeLanguageMenu();closeEditorExtras();showPage('home');}
let waitingCtx=null,waitHeartbeat=0;
function syncJoinPin(){if(cloudMode){$('joinPinField').hidden=true;$('joinPin').required=false;return;}const s=read('s:'+$('joinCode').value.trim().toUpperCase());$('joinPinField').hidden=!s?.pins;$('joinPin').required=!!s?.pins;}
$('joinCode').addEventListener('input',()=>{$('joinPin').value='';syncJoinPin();});
function leaveWaiting(){if(cloudMode){if(waitingCtx&&studentCred){const cred=studentCred;studentCall('leave',{},cred).catch(()=>{});studentCred=null;sessionCache=Object.create(null);}waitingCtx=null;return;}if(!waitingCtx)return;const {code,name}=waitingCtx;const w=read(lobbyKey(code,name));if(w)write(lobbyKey(code,name),{...w,left:true,lastSeen:Date.now()});waitingCtx=null;}
function startWaiting(s,name){$('waitingLeave').textContent='Esci dalla sala';const now=Date.now();if(!write(lobbyKey(s.code,name),{lastSeen:now,left:false}))return msg('joinMsg','Impossibile registrare l’accesso.');waitingCtx={code:s.code,name};waitHeartbeat=now;$('waitingName').textContent=name;$('waitingClass').textContent=s.className;$('waitingCode').textContent=s.code;$('waitingDuration').textContent=studentDuration(s,name)+' minuti';showPage('waiting');updateWaiting();}
function updateWaiting(){if(!waitingCtx||page!=='waiting')return;if(cloudMode){renderCloudWaiting();return;}const {code,name}=waitingCtx,s=read('s:'+code),now=Date.now();if(!s||s.closedAt!=null||now>=(read(partKey(s.code,name))?.deadline??sessionEnd(s,name))||!sessionIsActive(s)){$('waitingTitle').textContent='Sessione terminata';$('waitingText').textContent='La prova non è più accessibile.';$('waitingStatus').textContent='Accesso chiuso';$('waitingEnter').hidden=true;$('waitingLeave').textContent='Torna alla Home';$('waitingHint').textContent='';return;}if(now-waitHeartbeat>4000){write(lobbyKey(code,name),{lastSeen:now,left:false});waitHeartbeat=now;}const waiting=waitingSession(s);$('waitingTitle').textContent=waiting?'Sei pronto per iniziare.':'La verifica è iniziata!';$('waitingText').textContent=waiting?'Il docente avvierà la verifica per tutti.':'Tempo residuo: '+fmtTime((read(partKey(s.code,name))?.deadline??sessionEnd(s,name))-now);$('waitingStatus').textContent=waiting?'Collegamento riuscito · in attesa':'Avvio autorizzato';$('waitingEnter').hidden=waiting;$('waitingLeave').textContent='Esci dalla sala';$('waitingHint').textContent=waiting?'La traccia sarà disponibile soltanto dopo l’avvio.':'Premi il pulsante per attivare lo schermo intero. Il timer è già in corso.';}
function enterStudentExam(s,name){if(!s||s.closedAt!=null||waitingSession(s))return false;const variant=s.exam.variants.find(v=>v.id===s.assignments[name]);if(!variant)return msg('joinMsg','Nessuna fila assegnata.');let r=settle(s,name);if(r?.submitted)return msg('joinMsg','Questa prova è già stata consegnata.');const now=Date.now(),start=s.mode==='sync'?s.openedAt:now,duration=studentDuration(s,name)*60000;if(now>=(r?.deadline??start+duration))return false;r=r||{code:'',startedAt:start,deadline:start+duration,lastSeen:now,exits:0,submitted:null};r.startedAt??=r.lastSeen;r.deadline??=r.startedAt+duration;r.lastSeen=now;if(!write(partKey(s.code,name),r)){msg('joinMsg','Impossibile salvare i dati nel browser.');return false;}leaveWaiting();msg('joinMsg','');openEditor({session:s,name,variant,record:r,finished:false});startExamLock();return true;}
$('waitingEnter').onclick=()=>{if(cloudMode)return cloudEnter();if(waitingCtx){const {code,name}=waitingCtx;if(!enterStudentExam(read('s:'+code),name))updateWaiting();}};
$('waitingLeave').onclick=()=>{leaveWaiting();showPage('home');};
$('joinForm').onsubmit=e=>{e.preventDefault();if(cloudMode)return cloudJoin();const name=cleanName($('studentName').value),code=$('joinCode').value.trim().toUpperCase(),s=read('s:'+code);if(!s)return msg('joinMsg','Codice verifica non valido.');if(!s.roster.includes(name))return msg('joinMsg','Nome utente non presente nella classe.');syncJoinPin();if(s.pins&&$('joinPin').value!==s.pins[name])return msg('joinMsg','PIN personale non corretto.');if(s.closedAt!=null||Date.now()>=(read(partKey(s.code,name))?.deadline??sessionEnd(s,name))||!sessionIsActive(s))return msg('joinMsg','La sessione è terminata.');if(settle(s,name)?.submitted)return msg('joinMsg','Questa prova è già stata consegnata.');if(waitingSession(s))startWaiting(s,name);else enterStudentExam(s,name);};
function openJoinLink(){const m=location.hash.match(/^#join=([A-Z0-9]{6})$/i);if(m&&!examCtx){$('joinCode').value=m[1].toUpperCase();syncJoinPin();showPage('student');}}
window.addEventListener('hashchange',openJoinLink);window.addEventListener('pagehide',leaveWaiting);
function saveExamDraft(force=false){if(cloudMode&&examCtx)return cloudDraft(force);if(!examCtx||examCtx.finished||updatingEditor)return;const ctx=examCtx,key=partKey(ctx.session.code,ctx.name);const r=read(key);if(!r||r.submitted||Date.now()>=personalDeadline(ctx.session,r,ctx.name))return;clearTimeout(examSaveTimer);const now=Date.now();r.code=examCode();r.lastSeen=now;if(write(key,r)){lastSave=now;ctx.record=r;}else status('Errore di salvataggio locale');}
function updateExam(){if(!examCtx||examCtx.finished)return;if(cloudMode){cloudUpdateExam();return;}const ctx=examCtx,s=read('s:'+ctx.session.code)||ctx.session;ctx.session=s;const r=read(partKey(s.code,ctx.name))||ctx.record;const end=personalDeadline(s,r,ctx.name),left=end-Date.now();$('examClock').textContent=fmtTime(left);$('examClock').classList.toggle('low',left<=60000);updateExitCount(r);if(r.submitted){completeExam(r);return;}if(left<=0){submitExam(s.closedAt!=null&&s.closedAt===end?'teacher':'time');return;} }
function submitExam(reason){if(!examCtx||examCtx.finished)return;if(cloudMode){cloudSubmit(reason);return;}const ctx=examCtx,key=partKey(ctx.session.code,ctx.name),r=read(key);if(r?.submitted){completeExam(r);return;}const previous=r||ctx.record,now=Date.now(),end=personalDeadline(ctx.session,previous,ctx.name);const record={...previous,code:now>=end?previous.code:examCode(),lastSeen:now,submitted:Math.min(now,end),reason:now>=end?(ctx.session.closedAt!=null&&ctx.session.closedAt===end?'teacher':'time'):reason};if(!write(key,record)){status('Consegna non salvata: riprova');alert('Impossibile salvare la consegna nel browser. Conserva il codice e riprova.');return;}const saved=read(key);if(!saved||saved.submitted!==record.submitted||saved.code!==record.code){status('Consegna non verificata');alert('Il contenuto salvato non coincide con la consegna. Riprova.');return;}completeExam(saved);}
function completeExam(r){const ctx=examCtx;ctx.finished=true;freezeProject(true);ctx.record=r;$('teacherExitDialog').hidden=true;if(lockIncident)showLock('Prova terminata','La consegna è definitiva. Torna a schermo intero per vedere la conferma e tornare alla Home.');clearTimeout(examSaveTimer);$('finishDialog').hidden=true;if(active)stop();if(!projectMode&&get()!==r.code)set(typeof r.code==='string'?r.code:'');if(cm)cm.setOption('readOnly','nocursor');else $('source').readOnly=true;$('run').disabled=true;$('compile').disabled=true;closeEditorExtras();$('endExam').disabled=true;$('finishedText').textContent=(r.reason==='time'?'Tempo scaduto. ':r.reason==='teacher'?'Sessione terminata dal docente. ':'')+(cloudMode?'Consegna confermata dal server: ':'Consegna salvata localmente: ')+ctx.name+'.'+(projectMode?'zip':lang)+' · '+submissionInfo(r,lang).size;$('downloadFinal').disabled=typeof r.code!=='string';projectDownloads($('downloadFinal'),projectMode&&typeof r.code==='string'?readExamProject(lang,r.code):null);$('finishedDialog').hidden=false;}
function setTraceVisible(visible){if(!examCtx)return;const hadFocus=$('tracePane').contains(document.activeElement);$('tracePane').hidden=!visible;$('editorLayout').classList.toggle('trace-hidden',!visible);syncWorkspace();if(!visible&&hadFocus)$('traceToggle').focus();}
$('traceToggle').onclick=()=>setTraceVisible($('tracePane').hidden);$('traceClose').onclick=()=>setTraceVisible(false);$('endExam').onclick=()=>{if(examCtx&&!examCtx.finished){saveExamDraft(true);$('finishEmptyWarning').textContent=projectMode?'Attenzione: nessun file del progetto contiene codice.':'Attenzione: il sorgente è vuoto.';$('finishEmptyWarning').hidden=projectMode?Object.values(projectEditor.snapshot().files).some(v=>v?.trim()):!!get().trim();$('finishDialog').hidden=false;}};$('cancelFinish').onclick=()=>{$('finishDialog').hidden=true;};$('confirmFinish').onclick=()=>submitExam('manual');$('downloadFinal').onclick=()=>{if(examCtx?.finished)downloadExamSource(examCtx.name+'.'+examCtx.session.exam.lang,examCtx.record.code);};function leaveExamView(){if(cloudMode){studentCred=null;sessionCache=Object.create(null);pendingIncident=null;pendingSubmit=null;} $('finishedDialog').hidden=true;leaveProjects();freezeProject(false);examCtx=null;$('endExam').disabled=false;updatingEditor=true;if(freeState){lang=freeState.lang;names={...freeState.names};drafts={...freeState.drafts};set(drafts[lang]);}updatingEditor=false;showPage('home');}
// Browser fullscreen + optional Escape keyboard lock. Browser emergency exit is retained.
let lockIncident=false,lockStarting=false,lockGeneration=0,exitAuthorized=false,keyboardLocked=false,guardArmed=false;
let examClipboardCopyAvailable=false;
let examTrustedClipboardText=null;
window.addEventListener('blur',()=>{examClipboardCopyAvailable=false;},true);
function copiedExamClipboardText(event){
 const nativeText=event.clipboardData?.getData('text/plain');
 if(typeof nativeText==='string'&&nativeText.length)return nativeText;
 const target=event.target;
 if((target instanceof HTMLInputElement||target instanceof HTMLTextAreaElement)&&Number.isInteger(target.selectionStart)&&Number.isInteger(target.selectionEnd)&&target.selectionStart!==target.selectionEnd)return target.value.slice(target.selectionStart,target.selectionEnd);
 const selection=window.getSelection()?.toString();
 return selection||null;
}
function examRunning(){return !!examCtx&&!examCtx.finished&&!exitAuthorized;}
function examGuarded(){return !!examCtx&&!exitAuthorized;}
function isFullscreen(){return !!(document.fullscreenElement||document.webkitFullscreenElement);}
function updateExitCount(r){$('examExitCount').textContent='Uscite: '+(r.exits||0);$('examExitCount').classList.toggle('warn',!!r.exits);}
function keyboardUnlock(){try{navigator.keyboard?.unlock?.();}catch(e){}keyboardLocked=false;}
async function keyboardLock(gen){keyboardLocked=false;if(typeof navigator.keyboard?.lock!=='function')return;try{await navigator.keyboard.lock(['Escape']);if(gen!==lockGeneration||!examGuarded()||!isFullscreen()){keyboardUnlock();return;}keyboardLocked=true;}catch(e){console.info('Keyboard Lock non disponibile:',e.name,e.message);}}
function strictMode(){return (examCtx?.session.security||DEFAULT_SECURITY).strict!==false;}
function waitingApproval(){
  if(!examRunning()||!strictMode())return false;
  const record=read(partKey(examCtx.session.code,examCtx.name));
  const unapprovedExit=cloudMode&&Number(record?.lastExit?.at||0)>Number(record?.approvedAt||0);
  return !!record?.blocked||!!pendingIncident||unapprovedExit;
}
function showPending(){showLock('Prova sospesa','Uscita non autorizzata registrata. Per riprendere è necessaria l’autorizzazione del docente dal monitoraggio.');$('returnFullscreen').disabled=isFullscreen();$('returnFullscreen').textContent=isFullscreen()?'In attesa del docente':'Torna a schermo intero';}
function recordExit(reason='Perdita del focus'){if(!examGuarded()||lockIncident)return;lockIncident=true;const key=partKey(examCtx.session.code,examCtx.name),r=structuredClone(read(key));if(r&&!r.submitted){const event={id:uid(),type:'exit',reason,at:Date.now()};r.exits=(r.exits||0)+1;r.events=[...(r.events||[]),event].slice(-100);r.lastExit=event;r.lastSeen=Date.now();if(strictMode()){r.blocked=true;r.approvedAt=null;}if((cloudMode?serverNow():Date.now())<personalDeadline(examCtx.session,r,examCtx.name))r.code=examCode();if(cloudMode){sessionCache[key]=r;pendingIncident={eventId:event.id,reason,code:r.code,at:serverNow()};cloudDraft(true);}else write(key,r);updateExitCount(r);}if(active)stop('Esecuzione interrotta per uscita dalla verifica.');if(waitingApproval())showPending();else showLock('Uscita rilevata',examCtx.finished?'La prova è già consegnata. Torna a schermo intero per vedere la conferma e tornare alla Home.':'Hai lasciato la verifica. L’uscita è stata registrata nel monitoraggio del docente. Rientra per continuare.');}

function showLock(title,text){if(!examGuarded())return;$('dialog').close();$('lockTitle').textContent=title;$('lockText').textContent=text;$('lockHint').textContent=examCtx.finished?'La consegna è definitiva.':'Il timer continua anche durante l’avviso.';$('lockDialog').hidden=false;$('editorApp').inert=true;$('returnFullscreen').disabled=false;$('returnFullscreen').textContent='Torna alla prova';}
function unlockIfReady(){if(!examGuarded()||!isFullscreen()||document.hidden||!document.hasFocus())return false;guardArmed=true;if(waitingApproval()){lockIncident=true;showPending();return true;}lockIncident=false;$('lockDialog').hidden=true;$('editorApp').inert=false;$('examExitCount').title=keyboardLocked?'Keyboard Lock attivo: Esc breve intercettato.':'Keyboard Lock non disponibile: le uscite vengono rilevate.';requestAnimationFrame(()=>cm?.refresh());if(!examCtx.finished&&!$('input').disabled)$('input').focus();return true;}
async function requestExamFullscreen(){if(!examGuarded()||lockStarting)return;const gen=++lockGeneration;lockStarting=true;const root=document.documentElement;try{if(!isFullscreen()){if(root.requestFullscreen)await root.requestFullscreen();else if(root.webkitRequestFullscreen)await root.webkitRequestFullscreen();else throw new Error('Fullscreen non supportato');}if(gen!==lockGeneration||!examGuarded())return;await keyboardLock(gen);if(gen!==lockGeneration||!examGuarded())return;lockStarting=false;if(!unlockIfReady())showLock('Schermo intero richiesto','Premi il pulsante per accedere o rientrare a schermo intero.');}catch(e){if(gen!==lockGeneration||!examGuarded())return;lockStarting=false;const supported=!!(root.requestFullscreen||root.webkitRequestFullscreen);showLock('Schermo intero richiesto',supported?'Il browser non ha consentito lo schermo intero. Premi il pulsante per riprovare.':'Questo dispositivo non permette lo schermo intero (per esempio iPhone). Usa un computer con Chrome, Edge o Firefox.');}}
async function refreshStudentAuthorization(){
  if(!cloudMode||!examCtx||!studentCred){requestExamFullscreen();return;}
  const button=$('returnFullscreen');
  if(studentBusy){
    button.disabled=true;
    button.textContent='Verifica in corso…';
    const until=Date.now()+13000;
    while(studentBusy&&Date.now()<until)await new Promise(resolve=>setTimeout(resolve,200));
    if(studentBusy||!examCtx){button.disabled=false;button.textContent='Riprova';return;}
  }
  studentBusy=true;
  button.disabled=true;
  button.textContent='Verifica autorizzazione…';
  try{
    const data=await studentCall('poll',{clientLocked:true});
    if(!examCtx||!studentCred)return;
    applyStudentSnapshot(data);
    const record=data.record;
    if(!record)return;
    if(record.submitted||examCtx.finished){lockIncident=true;studentBusy=false;await requestExamFullscreen();return;}
    const approvalAt=Number(record.approvedAt||0);
    const lastExitAt=Number(record.lastExit?.at||0);
    if(strictMode()&&(record.blocked||!approvalAt||lastExitAt>approvalAt||pendingIncident)){
      lockIncident=true;
      showPending();
      return;
    }
    pendingIncident=null;
    const key=partKey(data.session.code,studentCred.name);
    sessionCache[key]=record;
    storeRecovery();
    lockIncident=true;
    await requestExamFullscreen();
  }catch(error){
    lockIncident=true;
    showLock('Autorizzazione non verificata','Connessione non riuscita. Riprova tra qualche secondo; la prova resta sospesa finché il server non conferma lo sblocco.');
    console.warn('Verifica autorizzazione docente non riuscita:',error);
  }finally{
    studentBusy=false;
    if(!$('lockDialog').hidden&&lockIncident)$('returnFullscreen').disabled=false;
  }
}
function startExamLock(){exitAuthorized=false;guardArmed=false;lockIncident=waitingApproval();lockStarting=false;showLock('Avvio della prova','Attivazione dello schermo intero…');requestExamFullscreen();}
function releaseExamLock(){exitAuthorized=true;guardArmed=false;++lockGeneration;lockStarting=false;lockIncident=false;keyboardUnlock();$('lockDialog').hidden=true;$('teacherExitDialog').hidden=true;$('editorApp').inert=false;try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(document.webkitFullscreenElement)document.webkitExitFullscreen();}catch(e){}}
$('returnFullscreen').onclick=()=>cloudMode&&lockIncident?refreshStudentAuthorization():requestExamFullscreen();
function onFullscreenChange(){if(!examGuarded())return;if(!isFullscreen()){keyboardUnlock();if(guardArmed&&!lockStarting)recordExit('Uscita dallo schermo intero');if(waitingApproval())showPending();}}
document.addEventListener('fullscreenchange',onFullscreenChange);document.addEventListener('webkitfullscreenchange',onFullscreenChange);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(guardArmed&&!lockStarting)recordExit('Cambio scheda o finestra nascosta');}else {updateExam();checkGuard();}});window.addEventListener('blur',()=>{if(guardArmed&&!lockStarting)recordExit('Perdita del focus / cambio applicazione');});window.addEventListener('focus',()=>{checkGuard();});window.addEventListener('pagehide',()=>{if(!examRunning())return;
if(guardArmed)recordExit('Chiusura o navigazione della pagina');
saveExamDraft(true);
if(cloudMode&&pendingIncident&&studentCred){
  const payload={...pendingIncident,revision:examCtx.record.revision??0};
  studentCall('incident',payload,studentCred,true).catch(()=>{});
}});
function checkGuard(){if(!examGuarded()||lockStarting)return;if(guardArmed&&!lockIncident){if(!isFullscreen())recordExit('Uscita dallo schermo intero');else if(document.hidden||!document.hasFocus())recordExit('Perdita del focus / finestra nascosta');}if(waitingApproval()){lockIncident=true;showPending();}else if(lockIncident&&isFullscreen()&&!document.hidden&&document.hasFocus()){if(strictMode()&&examRunning()&&read(partKey(examCtx.session.code,examCtx.name))?.approvedAt){unlockIfReady();}else if(examCtx.finished){unlockIfReady();}else if(!$('returnFullscreen').disabled){/* modalità normale: attendi conferma di rientro */} }else if(lockIncident&&!isFullscreen()){if(strictMode()&&examRunning()&&read(partKey(examCtx.session.code,examCtx.name))?.approvedAt){showLock('Rientro autorizzato','Il docente ha autorizzato il rientro. Torna a schermo intero per continuare la verifica.');}$('returnFullscreen').disabled=false;$('returnFullscreen').textContent='Torna a schermo intero';}}
setInterval(checkGuard,350);
function openTeacherExit(){if(!examGuarded())return;$('dialog').close();$('teacherExitDialog').hidden=false;$('teacherExitText').textContent=examCtx.finished?'La consegna è già definitiva. Puoi chiudere la modalità prova.':cloudMode?'Per uscire devi consegnare oppure chiedere al docente di terminare la sessione.':'La prova non verrà consegnata. Il tempo continuerà a scorrere.';$('exitPinField').hidden=!(examCtx.session.security||DEFAULT_SECURITY).pin;$('exitPinEntry').value='';msg('exitPinMsg','');if(!$('exitPinField').hidden)$('exitPinEntry').focus();}
$('cancelTeacherExit').onclick=()=>{$('teacherExitDialog').hidden=true;};
$('teacherExitForm').onsubmit=e=>{e.preventDefault();if(!examGuarded())return;const c=examCtx.session.security||DEFAULT_SECURITY;
if(examRunning()&&strictMode()&&(cloudMode||!c.pin)){
  return msg('exitPinMsg','L’uscita è disponibile dopo la consegna o la chiusura della prova da parte del docente.');
}
if(cloudMode)return cloudExit();if(c.pin&&$('exitPinEntry').value!==c.pin)return msg('exitPinMsg','PIN non corretto.');saveExamDraft(true);releaseExamLock();if(active)stop();leaveExamView();};
function shortcutMatches(e,c){return e.code==='Key'+c.key||e.code==='Digit'+c.key||String(e.key).toUpperCase()===c.key?e.ctrlKey===c.ctrl&&e.shiftKey===c.shift&&e.altKey===c.alt&&e.metaKey===c.meta:false;}
function consume(e){e.preventDefault();e.stopImmediatePropagation();}
const lastClipboardAuditAt={copy:0,cut:0,paste:0};
async function logClipboardAttempt(kind){
  if(!examCtx||examCtx.finished||!['copy','cut','paste'].includes(kind))return;
  const now=Date.now();if(now-lastClipboardAuditAt[kind]<500)return;lastClipboardAuditAt[kind]=now;
  const type=kind+'_attempt',reason={copy:'Copia negli appunti',cut:'Taglio negli appunti',paste:'Tentativo di incolla'}[kind];
  const event={id:uid(),type,reason,at:cloudMode?serverNow():now};
  if(cloudMode&&studentCred){
    try{const data=await studentCall('paste_attempt',{eventId:event.id,kind});applyStudentSnapshot(data);}
    catch(e){console.warn('Evento appunti non sincronizzato:',e.message);}
  }else{
    const key=partKey(examCtx.session.code,examCtx.name),record=structuredClone(read(key));
    if(!record)return;
    record.events=[...(record.events||[]),event].slice(-100);record.lastSeen=now;
    write(key,record);examCtx.record=record;
  }
  if(page==='teacher'&&tab==='monitor')refreshMonitor();
}
document.addEventListener('copy',e=>{if(!examGuarded())return;examTrustedClipboardText=copiedExamClipboardText(e);examClipboardCopyAvailable=!!examTrustedClipboardText;logClipboardAttempt('copy');},true);
document.addEventListener('cut',e=>{if(!examGuarded())return;examTrustedClipboardText=copiedExamClipboardText(e);examClipboardCopyAvailable=!!examTrustedClipboardText;logClipboardAttempt('cut');},true);
document.addEventListener('paste',e=>{if(!examGuarded())return;const pastedText=e.clipboardData?.getData('text/plain'),matchesTrustedText=examTrustedClipboardText!==null&&pastedText===examTrustedClipboardText,allowed=matchesTrustedText||(examClipboardCopyAvailable&&(!e.clipboardData||!pastedText));if(!allowed){e.preventDefault();e.stopImmediatePropagation();status('Incolla bloccato · usa testo copiato durante la prova');}logClipboardAttempt('paste');},true);
document.addEventListener('keydown',e=>{if(!examGuarded()||!((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==='v')||examClipboardCopyAvailable||examTrustedClipboardText!==null)return;e.preventDefault();e.stopImmediatePropagation();status('Incolla bloccato · usa testo copiato durante la prova');logClipboardAttempt('paste');},true);
window.addEventListener('keydown',e=>{if(!examGuarded())return;const c=examCtx.session.security||DEFAULT_SECURITY,k=String(e.key).toLowerCase();if(shortcutMatches(e,c)){consume(e);if(!e.repeat)openTeacherExit();return;}if(e.key==='Escape'){consume(e);return;}if(!$('teacherExitDialog').hidden)return;if(['F5','F6','F11','F12','BrowserBack','BrowserForward','BrowserRefresh'].includes(e.key)||
((e.ctrlKey||e.metaKey)&&(['r','u','s','p','w','t','n','l','o','tab','pageup','pagedown'].includes(k)||/^[1-9]$/.test(k)))||((e.ctrlKey||e.metaKey)&&e.shiftKey&&['i','j','c'].includes(k))||(e.altKey&&['tab','arrowleft','arrowright','f4'].includes(k))){consume(e);}},true);
document.addEventListener('contextmenu',e=>{if(examGuarded())e.preventDefault();});
window.addEventListener('beforeunload',e=>{
  if(examRunning()){
    if(cloudMode)storeRecovery();
  }else{
    if(examCtx||$('editorApp').hidden)return;
    const modified=Object.keys(samples).some(key=>drafts[key]!==samples[key]||names[key]!=='main');
    if(!modified&&!renaming)return;
  }
  e.preventDefault();
  e.returnValue=true;
});

setInterval(()=>{updateWaiting();if(examCtx&&!examCtx.finished){updateExam();if(!examCtx.finished&&Date.now()-lastSave>4000)saveExamDraft(true);}if(page==='teacher'&&tab==='monitor')refreshMonitor();if(page==='teacher'&&teacherAuthenticated){metricsUpdate();if((tab==='sessions'||tab==='dashboard')&&sessionSnapshot()!==sessionSignature){if(tab==='sessions')renderSessions();else{sessionSignature=sessionSnapshot();renderDashboard();}}}},1000);window.addEventListener('pagehide',()=>saveExamDraft(true));window.addEventListener('storage',e=>{if(e.key?.startsWith(PREFIX)){updateWaiting();if(examCtx){updateExam();checkGuard();}if(page==='teacher'&&tab==='monitor')refreshMonitor();if(page==='teacher'&&teacherAuthenticated){metricsUpdate();if(tab==='files'&&fileTab==='submissions'&&(e.key.startsWith(PREFIX+'p:')||e.key.startsWith(PREFIX+'s:')))renderFiles();if(tab==='sessions')renderSessions();if(tab==='dashboard')renderDashboard();if(tab==='classes'&&!classEditing)renderClassDetail();}}});showPage('home');openJoinLink();



function closeLanguageMenu(restore=false){$('languageMenu').hidden=true;$('languageTrigger').setAttribute('aria-expanded','false');if(restore&&!$('languageTrigger').disabled)$('languageTrigger').focus();}
function syncEditorToolbar(){const internal=$('lang'),trigger=$('languageTrigger'),value=projectMode||internal.value,label={py:'Python',java:'Java',cpp:'C++',c:'C',sql:'SQL'}[value];$('languageValue').textContent=label;trigger.dataset.engine=value;trigger.title=label;trigger.setAttribute('aria-label','Linguaggio: '+label);trigger.disabled=internal.disabled;for(const opt of $('languageMenu').querySelectorAll('[data-lang]'))opt.setAttribute('aria-selected',String(opt.dataset.lang===value));if(trigger.disabled)closeLanguageMenu();$('editorFullscreen').disabled=!!examCtx;$('editorFullscreen').title=examCtx?'Schermo intero gestito dalla verifica':(document.fullscreenElement?'Esci dallo schermo intero':'Schermo intero');$('editorFullscreen').setAttribute('aria-label',$('editorFullscreen').title);}
function openLanguageMenu(){if($('lang').disabled||examCtx)return;$('languageMenu').hidden=false;$('languageTrigger').setAttribute('aria-expanded','true');$('languageMenu').querySelector('[aria-selected=true]')?.focus();}
$('languageTrigger').onclick=()=>{$('languageMenu').hidden?openLanguageMenu():closeLanguageMenu(true);};
$('languageTrigger').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();openLanguageMenu();}});
for(const opt of $('languageMenu').querySelectorAll('[data-lang]'))opt.onclick=()=>{if($('lang').disabled||examCtx)return;const value=opt.dataset.lang;if(value==='py'||value==='java')enterProjects(value);else{leaveProjects();if($('lang').value!==value){$('lang').value=value;$('lang').dispatchEvent(new Event('change',{bubbles:true}));}}syncEditorToolbar();closeLanguageMenu(true);};
$('languageMenu').addEventListener('keydown',e=>{const opts=[...$('languageMenu').querySelectorAll('[data-lang]')],idx=opts.indexOf(document.activeElement);if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeLanguageMenu(true);}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();opts[e.key==='Home'?0:e.key==='End'?opts.length-1:(idx+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length].focus();}else if(e.key==='Tab'){closeLanguageMenu();}});
document.addEventListener('pointerdown',e=>{if(!$('languageControl').contains(e.target))closeLanguageMenu();});
new MutationObserver(syncEditorToolbar).observe($('lang'),{attributes:true,attributeFilter:['disabled']});
$('lang').addEventListener('change',syncEditorToolbar);
const fullPaths={enter:'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',exit:'M3 9h6V3m12 6h-6V3M9 21v-6H3m12 6v-6h6'};
function syncFullscreenIcons(){const full=!!document.fullscreenElement;for(const id of ['portalFullscreen','editorFullscreen']){const b=$(id);b.querySelector('path').setAttribute('d',full?fullPaths.exit:fullPaths.enter);b.title=full?'Esci dallo schermo intero':'Schermo intero';b.setAttribute('aria-label',b.title);}syncEditorToolbar();}
$('editorFullscreen').onclick=()=>{if(!examCtx)$('portalFullscreen').click();};
document.addEventListener('fullscreenchange',syncFullscreenIcons);
syncFullscreenIcons();


// One flex container per dock keeps the separators adjacent to their panels.
const splitMedia=matchMedia('(max-width:850px)');
const dockDefaults={terminalPane:'right',tracePane:'bottom',diagPanel:'bottom',explorer:'left'};
const dockKey='dc-examlab-layout-v1';
const docks={...dockDefaults};
const sides={right:'Destra',left:'Sinistra',top:'Alto',bottom:'Basso'};
const handles={terminalPane:'terminalSplit',tracePane:'traceSplit',diagPanel:'diagResize'};
const sizes=new Map();
try{
  const saved=JSON.parse(localStorage.getItem(dockKey));
  for(const id of Object.keys(docks)){
    if(Object.hasOwn(sides,saved?.[id])&&(id!=='explorer'||['left','right'].includes(saved[id])))docks[id]=saved[id];
  }
}catch{}
const settings=el('details',undefined,'panelSettings');
settings.append(el('summary','Disposizione pannelli'));
const positions={};
for(const [id,title] of Object.entries({terminalPane:'Terminale',tracePane:'Traccia',diagPanel:'Problemi',explorer:'Esplora file'})){
  const row=el('label'),select=el('select');
  positions[id]=select;
  select.id=id+'Position';
  for(const [side,label] of Object.entries(sides)){
    if(id!=='explorer'||['left','right'].includes(side))select.append(option(side,label));
  }
  select.onchange=()=>{docks[id]=select.value;saveLayout();syncWorkspace();};
  row.append(el('span',title),select);
  settings.append(row);
}
function saveLayout(){
  try{localStorage.setItem(dockKey,JSON.stringify(docks));}catch{}
}
function resetLayout(){
  Object.assign(docks,dockDefaults);
  sizes.clear();saveLayout();syncWorkspace();
}
settings.append(button('Ripristina disposizione',resetLayout));
$('resetEditorPrefs').before(settings);
function dockState(id){
  const pane=$(id),handle=$(handles[id]),box=handle.parentElement;
  const side=docks[id],across=!splitMedia.matches&&(side==='left'||side==='right');
  const first=side==='top'||side==='left';
  return {pane,handle,box,across,first,axis:across?'width':'height',key:id+(across?'Width':'Height')};
}
let workspaceFrame=0;
function refreshWorkspaceEditor(){
  cancelAnimationFrame(workspaceFrame);
  workspaceFrame=requestAnimationFrame(()=>{
    if($('editorApp').hidden)return;
    cm?.refresh();
    for(const id of Object.keys(handles)){
      const {handle,pane,box,axis}=dockState(id);
      if(!pane.hidden)handle.setAttribute('aria-valuenow',String(Math.round(100*pane.getBoundingClientRect()[axis]/Math.max(1,box.getBoundingClientRect()[axis]))));
    }
  });
}
function syncWorkspace(){
  $('workspace').dataset.side=docks.explorer;
  for(const id of Object.keys(docks))positions[id].value=docks[id];
  for(const id of Object.keys(handles)){
    const {box,handle,pane,first,across,key}=dockState(id);
    box.dataset.axis=across?'row':'column';
    pane.style.order=first?'-2':'2';
    handle.style.order=first?'-1':'1';
    handle.setAttribute('aria-orientation',across?'vertical':'horizontal');
    if(id!=='diagPanel')handle.hidden=pane.hidden;
    if(sizes.has(key))pane.style.flex='0 1 '+sizes.get(key)+'%';
    else pane.style.removeProperty('flex');
  }
  $('traceToggle').hidden=!examCtx;
  for(const [id,label] of [['trace','traccia'],['terminal','terminale']]){
    const visible=!$(id+'Pane').hidden,control=$(id+'Toggle');
    control.setAttribute('aria-pressed',String(visible));
    control.title=(visible?'Nascondi ':'Mostra ')+label;
  }
  refreshWorkspaceEditor();
}









function setTerminalVisible(visible){if($('terminalPane').hidden===!visible)return;const hadFocus=$('terminalPane').contains(document.activeElement);$('terminalPane').hidden=!visible;syncWorkspace();if(!visible&&hadFocus)$('terminalToggle').focus();if(visible){followTerminal(true);if(!$('input').disabled)$('input').focus({preventScroll:true});}}
$('terminalToggle').onclick=()=>setTerminalVisible($('terminalPane').hidden);
$('terminalClose').onclick=()=>setTerminalVisible(false);
function workspaceResizeAllowed(){return !$('editorApp').hidden&&!$('editorApp').inert&&!(examCtx&&(examCtx.finished||lockIncident));}
for(const [id,handleId] of Object.entries(handles)){
  const handle=$(handleId);
  handle.setAttribute('aria-valuemin','0');
  handle.setAttribute('aria-valuemax','100');
  function measure(){
    const state=dockState(id),{pane,box,axis}=state;
    return {...state,start:pane.getBoundingClientRect()[axis],total:box.getBoundingClientRect()[axis]};
  }
  function resize(m,delta){
    if(!workspaceResizeAllowed()||!m.total||dockState(id).key!==m.key)return;
    const min=m.across?180:80,remaining=m.across?255:125;
    const next=Math.max(min,Math.min(m.total-remaining,m.start+(m.first?delta:-delta)));
    sizes.set(m.key,100*next/m.total);
    syncWorkspace();
  }
  handle.addEventListener('pointerdown',e=>{
    if(e.button!==0||!workspaceResizeAllowed())return;
    e.preventDefault();
    const m=measure(),axis=m.across?'clientX':'clientY';
    handle.setPointerCapture(e.pointerId);
    handle.classList.add('dragging');
    const move=ev=>resize(m,ev[axis]-e[axis]);
    handle.addEventListener('pointermove',move);
    handle.addEventListener('lostpointercapture',()=>{
      handle.classList.remove('dragging');handle.removeEventListener('pointermove',move);
    },{once:true});
  });
  handle.addEventListener('keydown',e=>{
    const m=measure(),keys=m.across?['ArrowLeft','ArrowRight']:['ArrowUp','ArrowDown'];
    if(!keys.includes(e.key))return;
    e.preventDefault();resize(m,(e.key===keys[0]?-1:1)*(e.shiftKey?60:20));
  });
  handle.addEventListener('dblclick',()=>{
    if(workspaceResizeAllowed()){sizes.delete(dockState(id).key);syncWorkspace();}
  });
}
splitMedia.addEventListener('change',syncWorkspace);
new ResizeObserver(refreshWorkspaceEditor).observe($('editorLayout'));
syncWorkspace();
















// V20: local preferences, safe source import and scope guides.
const prefDefaults={font:14,guides:true,match:true,numbers:true,indent:true,hintsPy:true,hintsJava:true,hintsSql:true};
const prefChecks={braceGuides:'guides',matchBraces:'match',lineNumbers:'numbers',autoIndent:'indent'};
let editorPrefs={...prefDefaults};
try{
  const saved=JSON.parse(localStorage.getItem('dc-examlab-editor-prefs')||'{}');
  for(const key of Object.keys(prefDefaults)){
    if(key!=='font'&&typeof saved[key]==='boolean')editorPrefs[key]=saved[key];
  }
  if(Number.isFinite(saved.font))editorPrefs.font=Math.max(11,Math.min(24,saved.font));
}catch{}
function hintKey(){return projectMode==='py'?'hintsPy':projectMode==='java'?'hintsJava':'hintsSql';}
function syncProjectPrefs(){
  $('hintSetting').hidden=!(projectMode||lang==='sql')||!!examCtx;
  $('autoComplete').checked=editorPrefs[hintKey()];
  $('guideLabel').textContent=projectMode==='py'?'Guide di indentazione':'Guide delle graffe';
  $('matchLabel').textContent=projectMode?'Parentesi corrispondenti':'Graffe corrispondenti';
}
$('autoComplete').onchange=()=>{
  if(!(projectMode||lang==='sql')||examCtx)return;
  editorPrefs[hintKey()]=$('autoComplete').checked;
  savePrefs();
};
const sourceAllowed=()=>!$('editorApp').hidden&&!$('editorApp').inert&&!(examCtx&&(examCtx.finished||lockIncident));
function closeEditorExtras(){$('editorSettings').hidden=true;$('editorSettingsToggle').setAttribute('aria-expanded','false');$('editorSearch').hidden=true;$('searchToggle').setAttribute('aria-expanded','false');}
function savePrefs(){try{localStorage.setItem('dc-examlab-editor-prefs',JSON.stringify(editorPrefs));}catch{}}
function applyPrefs(){syncProjectPrefs();for(const [id,key] of Object.entries(prefChecks))$(id).checked=editorPrefs[key];$('fontValue').textContent=editorPrefs.font+' px';$('fontMinus').disabled=editorPrefs.font<=11;$('fontPlus').disabled=editorPrefs.font>=24;$('scopeGuides').hidden=!editorPrefs.guides||!cm;if(cm){cm.getWrapperElement().style.fontSize=editorPrefs.font+'px';cm.setOption('lineNumbers',editorPrefs.numbers);cm.setOption('gutters',editorPrefs.numbers?['CodeMirror-linenumbers','dc-gutter']:['dc-gutter']);cm.setOption('smartIndent',editorPrefs.indent);cm.setOption('extraKeys',{Tab:c=>{if(c.somethingSelected())c.indentSelection('add');else c.replaceSelection('    ','end','+input');},'Shift-Tab':c=>c.indentSelection('subtract'),Enter:editorPrefs.indent?'newlineAndIndent':c=>c.replaceSelection('\n','end','+input'),'Ctrl-Enter':()=>run(false),'Cmd-Enter':()=>run(false)});cm.refresh();}else $('source').style.fontSize=editorPrefs.font+'px';savePrefs();scheduleScopeScan();scheduleGuideDraw();highlightBraces();}
$('editorSettingsToggle').onclick=()=>{if(!sourceAllowed())return;const open=$('editorSettings').hidden;closeLanguageMenu();$('editorSettings').hidden=!open;$('editorSettingsToggle').setAttribute('aria-expanded',String(open));};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.editorSettingsWrap,#examSelectPopup')){$('editorSettings').hidden=true;$('editorSettingsToggle').setAttribute('aria-expanded','false');}});
for(const [id,key] of Object.entries(prefChecks))$(id).onchange=()=>{editorPrefs[key]=$(id).checked;applyPrefs();};
$('fontMinus').onclick=()=>{editorPrefs.font=Math.max(11,editorPrefs.font-1);applyPrefs();};$('fontPlus').onclick=()=>{editorPrefs.font=Math.min(24,editorPrefs.font+1);applyPrefs();};$('resetEditorPrefs').onclick=()=>{resetLayout();const key=hintKey();editorPrefs={...editorPrefs,font:prefDefaults.font};for(const k of Object.values(prefChecks))editorPrefs[k]=prefDefaults[k];if(projectMode||lang==='sql')editorPrefs[key]=true;applyPrefs();};
$('importSource').onclick=()=>{if(projectMode)return projectEditor.importProject();if(sourceAllowed()&&!examCtx&&!active){$('sourcePicker').value='';$('sourcePicker').click();}};
$('sourcePicker').onchange=async()=>{const f=$('sourcePicker').files?.[0];if(!f||examCtx||active||!sourceAllowed())return;const m=f.name.match(/^(.*)\.(c|cpp|sql)$/i);if(!m||!validName(m[1])){alert('Scegli un file .c, .cpp o .sql con un nome valido.');return;}if(f.size>1024*1024){alert('Il file supera il limite di 1 MB.');return;}try{const content=(await f.text()).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');if(content.includes('\0'))throw new Error('Il file non è un sorgente di testo.');if(projectMode||examCtx||active||!sourceAllowed())return;const target=m[2].toLowerCase();if(renaming)endRename(true);persist();const old=drafts[target];if(old!==samples[target]&&old!==content&&old.trim()&&!confirm('Importare '+f.name+' e sostituire il sorgente '+names[target]+'.'+target+'? Scarica prima il codice se desideri conservarlo.'))return;if(lang!==target){$('lang').value=target;$('lang').dispatchEvent(new Event('change',{bubbles:true}));}names[target]=m[1];set(content);restorePins(true);renderName();persist();sourceChanged();$('buildStatus').textContent='File importato: '+filename();$('buildStatus').className='ok';cm?.focus();}catch(e){alert('Importazione non riuscita: '+e.message);}};
// Parse only punctuation outside strings/comments, retaining actual opening/closing brace lines.
let scopePairs=[],braceMap=new Map(),guideFrame=0,braceMarks=[],scopeDirty=true;
const posKey=p=>p.line+':'+p.ch;
// A Python block ends at the last indented statement before the dedent.
function pythonGuides(){
  const blocks=[];
  let previous=null;
  function finish(){
    const block=blocks.pop();
    scopePairs.push([block,{line:previous.line,ch:previous.ch,indentEnd:true}]);
  }
  for(let line=0;line<cm.lineCount();line++){
    const text=cm.getLine(line);
    if(!text.trim()||/^\s*#/.test(text))continue;
    const ch=text.search(/\S/),width=CodeMirror.countColumn(text,null,cm.getOption('tabSize'));
    while(blocks.length&&width<=blocks[blocks.length-1].width)finish();
    if(previous&&width>previous.width)blocks.push(previous);
    previous={line,ch,width};
  }
  while(blocks.length)finish();
}
function scanScopes(){scopeDirty=false;scopePairs=[];braceMap=new Map();if(!cm)return;if(!editorPrefs.guides&&!editorPrefs.match){highlightBraces();return;}const python=projectMode==='py'&&cm.getMode().name==='python';
if(python&&editorPrefs.guides)pythonGuides();
const stack=[];const ends={'}':'{',')':'(',']':'['};for(let line=0;line<cm.lineCount();line++){for(const t of cm.getLineTokens(line)){if(/(?:^|\s)(?:comment|string|string-2|meta)(?:\s|$)/.test(t.type||''))continue;if(!/^[{}()[\]]+$/.test(t.string))continue;for(let i=0;i<t.string.length;i++){const ch=t.string[i],pos={line,ch:t.start+i};if('{(['.includes(ch))stack.push({ch,pos});else if(stack.length&&stack[stack.length-1].ch===ends[ch]){const open=stack.pop();braceMap.set(posKey(open.pos),pos);braceMap.set(posKey(pos),open.pos);if(!python&&ch==='}'&&open.pos.line<line)scopePairs.push([open.pos,pos]);}}}}highlightBraces();}
function scheduleScopeScan(){scopeDirty=true;scheduleGuideDraw();}
function scheduleGuideDraw(){if(guideFrame)return;guideFrame=requestAnimationFrame(()=>{try{if(scopeDirty)scanScopes();drawGuides();}finally{guideFrame=0;}});}
function drawGuides(){const canvas=$('scopeGuides');if(!cm||scopeDirty||canvas.hidden||$('editorApp').hidden)return;const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;const c=canvas.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,r.width,r.height);const view=cm.getViewport(),scroll=cm.getScrollerElement().getBoundingClientRect(),gutter=cm.getGutterElement().getBoundingClientRect();c.save();c.beginPath();c.rect(Math.max(0,gutter.right-r.left),0,Math.max(0,scroll.right-Math.max(gutter.right,r.left)),r.height);c.clip();c.lineWidth=1;c.strokeStyle='#647d9a55';const cursor=cm.getCursor();for(const [open,close] of scopePairs){if(close.line<view.from||open.line>=view.to)continue;const lineText=cm.getLine(open.line);const indent=lineText.match(/^\s*/)[0].length;const a=cm.charCoords({line:open.line,ch:indent},'window');const b=cm.charCoords({line:close.line,ch:close.ch},'window');const x=Math.round(a.left-r.left)+.5;const y1=Math.max(0,a.bottom-r.top),y2=Math.min(r.height,(close.indentEnd?b.bottom:(b.top+b.bottom)/2)-r.top);if(y2<=y1)continue;c.strokeStyle=cursor.line>=open.line&&cursor.line<=close.line?'#ff963e78':'#647d9a55';c.beginPath();c.moveTo(x,y1);c.lineTo(x,y2);if(!close.indentEnd&&b.left-r.left>x+1&&y2<r.height)c.lineTo(Math.min(b.left-r.left,x+8),y2);c.stroke();}c.restore();}
function highlightBraces(){if(!cm||scopeDirty)return;const p=cm.getCursor(),prev={line:p.line,ch:p.ch-1};const from=braceMap.has(posKey(p))?p:prev;const to=editorPrefs.match&&!cm.somethingSelected()?braceMap.get(posKey(from)):null;const desired=to?[from,to]:[];if(braceMarks.length===desired.length&&braceMarks.every((mark,i)=>{const a=mark.find();return a&&posKey(a.from)===posKey(desired[i])&&a.to.line===a.from.line&&a.to.ch===a.from.ch+1;}))return;cm.operation(()=>{for(const mark of braceMarks)mark.clear();braceMarks=[];for(const a of desired)braceMarks.push(cm.markText(a,{line:a.line,ch:a.ch+1},{className:'dc-brace-match'}));});}
if(cm){cm.on('change',scheduleScopeScan);cm.on('swapDoc',()=>{scheduleScopeScan();for(const mark of braceMarks)mark.clear();braceMarks=[];});cm.on('cursorActivity',()=>{highlightBraces();scheduleGuideDraw();});cm.on('scroll',scheduleGuideDraw);cm.on('refresh',scheduleGuideDraw);cm.on('viewportChange',scheduleGuideDraw);new ResizeObserver(scheduleGuideDraw).observe($('codePane').querySelector('.edit'));$('lang').addEventListener('change',scheduleScopeScan);}
// Simple literal find/replace, no regex or external imports.
function showSearch(open){if(open&&!sourceAllowed())return;$('editorSearch').hidden=!open;$('searchToggle').setAttribute('aria-expanded',String(open));refreshWorkspaceEditor();if(open){$('findText').focus();$('findText').select();}}
$('searchToggle').onclick=()=>showSearch($('editorSearch').hidden);$('closeSearch').onclick=()=>{showSearch(false);cm?.focus();};
function selectMatch(i,len){if(cm){const a=cm.posFromIndex(i),b=cm.posFromIndex(i+len);cm.setSelection(a,b);cm.scrollIntoView({from:a,to:b},40);}else $('source').setSelectionRange(i,i+len);}
function selectionRange(){return cm?{a:cm.indexFromPos(cm.getCursor('from')),b:cm.indexFromPos(cm.getCursor('to'))}:{a:$('source').selectionStart,b:$('source').selectionEnd};}
function searchMatches(){const q=$('findText').value,text=get(),matches=[];if(q)for(let i=text.indexOf(q);i!==-1;i=text.indexOf(q,i+q.length))matches.push(i);return {q,matches};}
function findMatch(back=false,initial=false){if(!sourceAllowed())return;const {q,matches}=searchMatches();if(!q||!matches.length){$('searchResult').textContent=q?'Nessuna occorrenza':'Inserisci il testo da cercare';return;}const r=selectionRange();let i=back?matches.filter(x=>x<r.a).at(-1):matches.find(x=>x>=(initial?r.a:r.b));if(i===undefined)i=back?matches.at(-1):matches[0];selectMatch(i,q.length);$('searchResult').textContent=(matches.indexOf(i)+1)+' / '+matches.length+' occorrenze';}
$('findText').oninput=()=>findMatch(false,true);$('findNext').onclick=()=>findMatch();$('findPrev').onclick=()=>findMatch(true);$('findText').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();findMatch(e.shiftKey);}};
function replaceSelectionText(a,b,value){if(cm)cm.replaceRange(value,cm.posFromIndex(a),cm.posFromIndex(b),'+input');else{$('source').setRangeText(value,a,b,'end');persist();sourceChanged();}}
$('replaceOne').onclick=()=>{if(!sourceAllowed())return;const q=$('findText').value;if(!q)return;let r=selectionRange();if(get().slice(r.a,r.b)!==q){findMatch();r=selectionRange();if(get().slice(r.a,r.b)!==q)return;}replaceSelectionText(r.a,r.b,$('replaceText').value);findMatch(false);};
$('replaceAll').onclick=()=>{if(!sourceAllowed())return;const {q,matches}=searchMatches();if(!q||!matches.length){$('searchResult').textContent='Nessuna occorrenza';return;}const value=$('replaceText').value;if(cm)cm.operation(()=>{for(const i of matches.slice().reverse())replaceSelectionText(i,i+q.length,value);});else{set(get().split(q).join(value));persist();sourceChanged();}$('searchResult').textContent=matches.length+' sostituzioni effettuate';};
if(cm)cm.addKeyMap({'Ctrl-F':()=>showSearch(true),'Cmd-F':()=>showSearch(true),'Ctrl-H':()=>showSearch(true),'Cmd-Alt-F':()=>showSearch(true)});
applyPrefs();scheduleScopeScan();


// V27: server-authoritative sessions. The editor/worker is unchanged.
const issuedPins=new Map();
let lastFullSnapshot=0;
let teacherSyncBusy=false,teacherActionBusy=false,teacherGeneration=0,studentCred=null,studentBusy=false,serverOffset=0,pendingIncident=null,pendingSubmit=null,studentLastContact=0,studentLastAttempt=0,studentDirty=false,studentConflict=false,studentRetryTimer=0;
const serverNow=()=>Date.now()+serverOffset;
function sessionNotice(t){cloudNotice('Cloud · '+t);}
function acceptTeacherSnapshot(data){serverOffset=Number(data.now)-Date.now();const next=data.partial?Object.assign(Object.create(null),sessionCache):Object.create(null);next.sessions=data.partial?[...(next.sessions||[])]:[];if(!data.partial)lastFullSnapshot=Date.now();for(const {session:s,participants:ps} of data.sessions||[]){if(!next.sessions.includes(s.code))next.sessions.push(s.code);for(const n of s.roster){delete next[lobbyKey(s.code,n)];delete next[partKey(s.code,n)];}if(issuedPins.has(s.code))s.pins=issuedPins.get(s.code);next['s:'+s.code]=s;for(const p of ps){if(p.lobby)next[lobbyKey(s.code,p.name)]=p.lobby;if(p.record)next[partKey(s.code,p.name)]=p.record;}}sessionCache=next;}
function openTeacherProfile(){
 if(!cloudUser)return;
 const user=cloudUser,epoch=cloudLoadEpoch,d=el('dialog',undefined,'rcDialog teacherProfile');
 const title=el('h2','Profilo docente');
 title.id='teacherProfileTitle';
 d.setAttribute('aria-labelledby',title.id);
 const identity=el('div',undefined,'profileIdentity'),heading=el('div');
 heading.append(title,el('p',user.email||''));
 const close=button('',()=>d.close(),'profileClose');
 close.setAttribute('aria-label','Chiudi profilo');
 close.append(iconNode('close'));
 close.autofocus=true;
 identity.append(iconNode('user',true),heading,close);

 function field(form,label,type,autocomplete){
  const wrapper=el('label',label),input=el('input');
  input.type=type;
  input.autocomplete=autocomplete;
  wrapper.append(input);
  form.append(wrapper);
  return input;
 }
 function feedback(){
  const status=el('p',undefined,'profileFeedback');
  status.setAttribute('role','status');
  return status;
 }
 function show(status,message,error=false){
  status.classList.toggle('isError',error);
  status.textContent=message;
 }
 function submit(label){
  const b=el('button',label,'primary');
  b.type='submit';
  return b;
 }
 function checkAccount(){
  if(!d.open||epoch!==cloudLoadEpoch)throw Error('Profilo non più disponibile. Riaprilo per riprovare.');
 }

 const profileView=el('div',undefined,'profileSection'),profileForm=el('form');
 const name=field(profileForm,'Nome visualizzato','text','nickname');
 name.maxLength=100;
 name.value=user.user_metadata?.display_name||'';
 const saveName=submit('Salva profilo'),profileStatus=feedback();
 const profileActions=el('div',undefined,'actionsx profileSaveActions');
 profileActions.append(saveName);
 profileForm.append(profileActions,profileStatus);
 profileForm.onsubmit=async e=>{
  e.preventDefault();
  saveName.disabled=true;
  show(profileStatus,'');
  try{
   const c=await getCloudClient();
   checkAccount();
   const {data,error}=await c.auth.updateUser({data:{display_name:name.value.trim()}});
   if(error)throw error;
   if(epoch!==cloudLoadEpoch)return;
   cloudUser=data.user;
   $('accountEmail').textContent=cloudUser.user_metadata?.display_name||cloudUser.email||'Docente';
   show(profileStatus,'Profilo aggiornato.');
  }catch(e){show(profileStatus,e.message,true);}
  finally{saveName.disabled=false;}
 };

 const passwordForm=el('form',undefined,'profileSection profilePasswordForm'),fields=el('div',undefined,'profilePasswordFields');
 const currentPassword=field(passwordForm,'Password attuale','password','current-password');
 currentPassword.required=true;
 const password=field(fields,'Nuova password','password','new-password');
 const confirmPassword=field(fields,'Conferma nuova password','password','new-password');
 for(const input of [password,confirmPassword]){
  input.required=true;
  input.minLength=8;
  input.setAttribute('aria-describedby','teacherPasswordHint');
 }
 const hint=el('p','Usa almeno 8 caratteri.');
 hint.id='teacherPasswordHint';
 const verification=el('div');
 const nonce=field(verification,'Codice di verifica ricevuto via email','text','one-time-code');
 nonce.inputMode='numeric';
 verification.hidden=true;
 const passwordStatus=feedback(),passwordActions=el('div',undefined,'actionsx'),savePassword=submit('Salva password');
 const back=button('Torna al profilo',()=>showPasswordView(false));
 const changePassword=button('Cambia password',()=>showPasswordView(true),'primary');
 changePassword.prepend(iconNode('lock'));
 function showPasswordView(showPassword){
  profileView.hidden=showPassword;
  passwordForm.hidden=!showPassword;
  title.textContent=showPassword?'Cambia password':'Profilo docente';
  if(showPassword){
   currentPassword.focus();
  }else{
   passwordForm.reset();
   verification.hidden=true;
   nonce.required=false;
   show(passwordStatus,'');
   changePassword.focus();
  }
 }
 function setPasswordBusy(busy){
  for(const control of [currentPassword,password,confirmPassword,nonce,savePassword,back])control.disabled=busy;
 }
 passwordActions.append(back,savePassword);
 passwordForm.append(fields,hint,verification,passwordActions,passwordStatus);
 passwordForm.hidden=true;
 passwordForm.onsubmit=async e=>{
  e.preventDefault();
  if(savePassword.disabled)return;
  if(password.value!==confirmPassword.value){
   show(passwordStatus,'Le due password devono coincidere.',true);
   confirmPassword.focus();
   return;
  }
  setPasswordBusy(true);
  show(passwordStatus,'');
  let focusField;
  try{
   const c=await getCloudClient();
   checkAccount();
   // Verify the existing credentials without replacing the active teacher session.
   const verifier=window.supabase.createClient(cloudConfig.url.replace(/\/$/,''),cloudConfig.publishableKey,{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'dc-examlab-password-check'}
   });
   const {data:verified,error:verifyError}=await verifier.auth.signInWithPassword({email:user.email,password:currentPassword.value});
   if(verifyError?.code==='invalid_credentials'){
    currentPassword.value='';
    focusField=currentPassword;
    show(passwordStatus,'La password attuale non è corretta.',true);
    return;
   }
   if(verifyError)throw verifyError;
   await verifier.auth.signOut({scope:'local'});
   checkAccount();
   if(verified.user?.id!==user.id)throw Error('Impossibile verificare l’identità del docente.');
   const changes={password:password.value,current_password:currentPassword.value};
   if(!verification.hidden)changes.nonce=nonce.value.trim();
   const {data,error}=await c.auth.updateUser(changes);
   if(error?.code==='reauthentication_needed'&&verification.hidden){
    const {error:verificationError}=await c.auth.reauthenticate();
    if(verificationError)throw verificationError;
    verification.hidden=false;
    nonce.required=true;
    focusField=nonce;
    show(passwordStatus,'Inserisci il codice inviato alla tua email e aggiorna la password.');
    return;
   }
   if(error?.code==='current_password_invalid'){
    currentPassword.value='';
    focusField=currentPassword;
    show(passwordStatus,'La password attuale non è corretta.',true);
    return;
   }
   if(error?.code==='same_password')throw Error('Scegli una password diversa da quella attuale.');
   if(error)throw error;
   if(epoch!==cloudLoadEpoch)return;
   cloudUser=data.user;
   setPasswordBusy(false);
   showPasswordView(false);
   show(profileStatus,'Password aggiornata.');
  }catch(e){show(passwordStatus,e.message,true);}
  finally{
   setPasswordBusy(false);
   if(focusField&&d.open)focusField.focus();
  }
 };

 const backup=el('section',undefined,'profileBackup'),backupStatus=feedback();
 const exportBackup=button('Esporta backup dati',async()=>{
  if(!confirm('Il backup include dati personali e sorgenti. Conservalo in un luogo protetto.'))return;
  exportBackup.disabled=true;
  show(backupStatus,'Preparazione del backup…');
  try{
   checkAccount();
   const items=[];
   for(const s of sessionsAll()){
    const data=await teacherRpc('sources',s.code);
    checkAccount();
    const safe={...s};
    delete safe.pins;
    items.push({session:safe,participants:data.participants});
   }
   downloadText('examlab_backup_'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({version:1,classes:list('classes'),exams:list('exams'),security:{...getSecurity(),pin:''},sessions:items},null,2));
   show(backupStatus,'Backup pronto.');
  }catch(e){show(backupStatus,e.message,true);}
  finally{exportBackup.disabled=false;}
 });
 exportBackup.prepend(iconNode('download'));
 const tools=el('div',undefined,'actionsx');
 tools.append(exportBackup,changePassword);
 backup.append(el('h3','Backup'),el('p','Scarica una copia di classi, verifiche e sessioni.'),tools,backupStatus);
 profileView.append(profileForm,backup);
 d.append(identity,profileView,passwordForm);
 d.onclose=()=>d.remove();
 document.body.append(d);
 d.showModal();
}

async function teacherRpc(action,code=null,body={}){const c=await getCloudClient();const {data,error}=await c.rpc('examlab_v1_teacher',{action,session_code:code,body});if(error)throw Error(error.message);return data;}
function refreshTeacherUI(){if(page!=='teacher')return;metricsUpdate();if(tab==='monitor'){if(!['monitorSelect','unlockStudent'].includes(document.activeElement?.id)&&!document.querySelector('.rcDialog[open]'))refreshMonitor();}else if(tab==='dashboard')renderDashboard();else if(tab==='archive')renderArchive();else if(tab==='sessions')renderSessions();else if(tab==='files'&&fileTab==='submissions')renderFiles();}
async function teacherRefresh(){if(document.hidden||!cloudUser||!teacherAuthenticated||page!=='teacher'||teacherSyncBusy||teacherActionBusy||studentCred)return;teacherSyncBusy=true;const epoch=cloudLoadEpoch,generation=teacherGeneration;try{const partial=lastFullSnapshot>0&&Date.now()-lastFullSnapshot<60000;const data=await teacherRpc('list',null,partial?{activeOnly:true,knownActive:[...new Set([...sessionsAll().filter(s=>sessionIsActive(s)||(s.closedAt==null&&s.roster.some(n=>{const r=read(partKey(s.code,n));return r&&!r.submitted;}))).map(s=>s.code),...(tab==='monitor'&&selectedMonitor?[selectedMonitor]:[])])]}:{});if(epoch!==cloudLoadEpoch||!cloudUser||teacherActionBusy||generation!==teacherGeneration)return;const before=sessionSnapshot();acceptTeacherSnapshot(data);sessionNotice('Sessioni sincronizzate · '+new Date().toLocaleTimeString('it-IT'));if(before!==sessionSnapshot()||tab==='monitor')refreshTeacherUI();}catch(e){if(epoch===cloudLoadEpoch)sessionNotice('Sessioni NON sincronizzate: '+e.message);}finally{teacherSyncBusy=false;}}
async function teacherCommand(action,code,body={}){if(!cloudUser||!teacherAuthenticated||teacherActionBusy)return false;teacherActionBusy=true;teacherGeneration++;const epoch=cloudLoadEpoch;try{const data=await teacherRpc(action,code,body);if(epoch!==cloudLoadEpoch||!cloudUser)return false;acceptTeacherSnapshot(data);sessionNotice('Operazione confermata dal server');if(action==='create')openMonitor(code);refreshTeacherUI();return true;}catch(e){sessionNotice('Operazione NON confermata: '+e.message);alert('Operazione non riuscita: '+e.message);return false;}finally{teacherActionBusy=false;}}
function randomCode(len){return Array.from(crypto.getRandomValues(new Uint8Array(len)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');}
async function cloudLaunch(){if(teacherActionBusy)return;const x=list('exams').find(x=>x.id===$('launchExam').value),c=list('classes').find(x=>x.id===$('launchClass').value),duration=Number($('launchDuration').value);if(!x||!c||!c.roster.length||c.roster.length>100)return msg('launchMsg','Seleziona una verifica e una classe da 1 a 100 alunni.');if(!Number.isInteger(duration)||duration<1||duration>300)return msg('launchMsg','Durata non valida.');const assignments=Object.fromEntries([...$('assignRows').querySelectorAll('select')].map(s=>[s.dataset.name,s.value]));const code=randomCode(6),mode=$('launchMode').value,requirePin=$('launchPins').checked,requireApproval=$('launchApproval28').checked,pins=requirePin?Object.fromEntries(c.roster.map(n=>[n,randomCode(12)])):null;const s={code,requirePin,requireApproval,exam:{...x,duration},classId:c.id,className:c.name,roster:[...c.roster],assignments,extraMinutes:readExtraMinutes(),mode,pins,security:{...getSecurity(),pin:''}};const btn=$('launchForm').querySelector('button[type=submit]');btn.disabled=true;msg('launchMsg','Creazione online…');try{if(await teacherCommand('create',code,s)){if(pins){issuedPins.set(code,pins);const created=read('s:'+code);if(created){created.pins=pins;downloadPins(created);alert('Conserva il CSV dei PIN: non saranno recuperabili dopo il logout.');refreshTeacherUI();}}msg('launchMsg','');}else msg('launchMsg','Creazione non confermata: controlla l’archivio prima di riprovare.');}finally{btn.disabled=false;}}
// Separate public RPC: never forwards the teacher JWT, never reads tables directly.
async function studentCall(action,body={},cred=studentCred,keepalive=false){if(!cred)throw Error('Accesso studente mancante');
const payload=JSON.stringify({session_code:cred.code,student_name:cred.name,access_pin:cred.pin||null,access_token:cred.token,action,body});
const response=await fetch(cloudConfig.url.replace(/\/$/,'')+'/rest/v1/rpc/examlab_v1_student',{method:'POST',headers:{apikey:cloudConfig.publishableKey,'Content-Type':'application/json'},body:payload,keepalive,signal:keepalive?undefined:AbortSignal.timeout(12000)});const result=await response.json();if(!response.ok||result.error)throw Error(result.error||result.message||'Errore di connessione');return result;}
function draftKey(cred=studentCred){return cred?'dc-examlab-v27-draft:'+cred.code+':'+cred.name:'';}
const recoveryPrefix='dc-examlab-rc-recovery:';
function recoveryKey(cred=studentCred){return cred?recoveryPrefix+cred.code+':'+cred.name:'';}
function recoveryRead(cred=studentCred){try{const x=JSON.parse(localStorage.getItem(recoveryKey(cred))||'null');if(x&&x.until>Date.now())return x; if(x)localStorage.removeItem(recoveryKey(cred));}catch{}return null;}
function recoveryWrite(cred,value){try{localStorage.setItem(recoveryKey(cred),JSON.stringify({...value,until:Date.now()+86400000}));return true;}catch{return false;}}
function recoveryPurge(){try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k?.startsWith(recoveryPrefix)){try{if(JSON.parse(localStorage.getItem(k)).until<=Date.now())localStorage.removeItem(k);}catch{localStorage.removeItem(k);}}}}catch{}}
function storeRecovery(){if(!examCtx||!studentCred||examCtx.finished)return;const value={token:studentCred.token,lang:examCtx.session.exam.lang,code:examCode(),revision:examCtx.record.revision??0,pendingIncident,pendingSubmit};const ok=recoveryWrite(studentCred,value);try{sessionStorage.setItem(draftKey(),JSON.stringify(value));}catch{}if(!ok)syncLabel('Copia persistente non disponibile','warn');}
function incidentAcknowledged(record,eventId){return !!eventId&&(record?.lastEvent===eventId||(record?.events||[]).some(event=>event?.id===eventId));}
function approvalCoversIncident(record,incident){if(!record||record.blocked)return false;const approvedAt=Number(record.approvedAt||0);return approvedAt>0&&approvedAt>=Math.max(Number(record.lastExit?.at||0),Number(incident?.at||0));}
function clearRecovery(){try{sessionStorage.removeItem(draftKey());sessionStorage.removeItem('dc-examlab-v28-token:'+studentCred.code+':'+studentCred.name);localStorage.removeItem(recoveryKey());}catch{}}
function syncLabel(t,cls=''){const e=$('cloudSync27');setNodeText(e,t);e.title=t;e.className=cls;e.hidden=!examCtx;}
function applyStudentSnapshot(data){serverOffset=Number(data.now)-Date.now();studentLastContact=Date.now();const s=data.session,n=studentCred.name,k=partKey(s.code,n),local=sessionCache[k];sessionCache['s:'+s.code]=s;if(data.lobby)sessionCache[lobbyKey(s.code,n)]=data.lobby;if(data.record){sessionCache[k]=data.record;if(incidentAcknowledged(data.record,pendingIncident?.eventId)||approvalCoversIncident(data.record,pendingIncident))pendingIncident=null;if(pendingIncident&&!data.record.submitted){sessionCache[k]={...data.record,blocked:s.security.strict!==false,approvedAt:null,exits:Math.max(data.record.exits||0,local?.exits||0)};}if(examCtx){examCtx.session=s;examCtx.record=data.record;if(pendingSubmit?.reason==='time'&&!data.record.submitted&&data.record.deadline>serverNow()){pendingSubmit=null;freezeProject(false);$('endExam').disabled=false;if(!waitingApproval()&&!lockIncident){if(cm)cm.setOption('readOnly',false);else $('source').readOnly=false;$('run').disabled=false;$('compile').disabled=false;}}if(data.record.submitted){const backup=examCode();pendingSubmit=null;pendingIncident=null;clearRecovery();completeExam(data.record);const different=backup!==data.record.code;const extra=$('downloadRecovery27');extra.hidden=!different;extra.onclick=different?()=>downloadExamSource(n+'_RECUPERO_NON_CONSEGNATO.'+s.exam.lang,backup):null;if(different){$('finishedText').textContent+=' Attenzione: il codice locale differisce dalla versione accettata. Scarica anche la copia di recupero non consegnata.';recoveryWrite(studentCred,{code:backup,lang:s.exam.lang,unsubmitted:true});}syncLabel('Consegna confermata','ok');}}}}
async function cloudJoin(){if(studentBusy)return;const name=cleanName($('studentName').value),code=$('joinCode').value.trim().toUpperCase(),pin=$('joinPin').value.trim().toUpperCase();if(!validUser(name)||! /^[A-Z2-9]{6}$/.test(code)||(pin&&! /^[A-Z2-9]{12}$/.test(pin)))return msg('joinMsg','Inserisci nome utente e codice di 6 caratteri. Se richiesto, inserisci il PIN di 12 caratteri.');studentBusy=true;const btn=$('joinForm').querySelector('button[type=submit]');btn.disabled=true;msg('joinMsg','Collegamento…');try{const key='dc-examlab-v28-token:'+code+':'+name;let token;try{token=sessionStorage.getItem(key);}catch{}const saved=recoveryRead({code,name});if(saved?.unsubmitted&&typeof saved.code==='string'&&confirm('È presente una copia di emergenza non consegnata. Scaricarla adesso?')){downloadExamSource(name+'_RECUPERO_NON_CONSEGNATO.'+(['py','java','cpp','sql'].includes(saved.lang)?saved.lang:'c'),saved.code);}if(!token&&saved?.token&&confirm('Esiste una prova salvata su questo browser. Riprendere il collegamento precedente? Usalo soltanto se sei lo stesso studente.'))token=saved.token;if(!token||! /^[0-9a-f]{64}$/.test(token)){token=Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('');try{sessionStorage.setItem(key,token);}catch{throw Error('Abilita la memoria della sessione nel browser.');}}const cred={name,code,pin,token},data=await studentCall('join',{},cred);if(data.record?.submitted){let backup=recoveryRead(cred);try{backup=backup||JSON.parse(sessionStorage.getItem(draftKey(cred))||'null');}catch{}if(backup&&typeof backup.code==='string'&&backup.code!==data.record.code&&confirm('La prova è già consegnata. Vuoi scaricare la copia locale non consegnata?'))downloadExamSource(name+'_RECUPERO_NON_CONSEGNATO.'+data.session.exam.lang,backup.code);throw Error('Questa prova è già stata consegnata.');}if(data.session.closedAt!=null||(data.session.mode==='sync'&&data.session.openedAt!=null&&data.now>=(data.record?.deadline??sessionEnd(data.session,name))))throw Error('Sessione terminata.');studentCred=cred;sessionCache=Object.create(null);try{sessionStorage.setItem(key,token);}catch{}if(!saved||saved.token!==token){if(saved&&typeof saved.code==='string'&&!saved.unsubmitted){downloadExamSource(name+'_RECUPERO_NON_CONSEGNATO.'+(['py','java','cpp','sql'].includes(saved.lang)?saved.lang:'c'),saved.code);}recoveryWrite(cred,{token});}applyStudentSnapshot(data);waitingCtx={code,name};warmEngine(data.session?.exam?.lang);$('joinPin').value='';$('waitingName').textContent=name;$('waitingClass').textContent=data.session.className;$('waitingCode').textContent=code;$('waitingDuration').textContent=studentDuration(data.session,name)+' minuti';showPage('waiting');renderCloudWaiting();msg('joinMsg','');}catch(e){if(e.message.includes('PIN_REQUIRED')){$('joinPinField').hidden=false;$('joinPin').required=true;$('joinPin').focus();msg('joinMsg','Il docente richiede il PIN personale.');}else if(e.message.includes('ACCESS_OCCUPIED'))msg('joinMsg','Questo nome è già collegato. Chiedi al docente di revocare il vecchio accesso.');else msg('joinMsg',e.message);}finally{studentBusy=false;btn.disabled=false;}}
function renderCloudWaiting(){if(!waitingCtx||!studentCred)return;const s=read('s:'+waitingCtx.code),r=read(partKey(waitingCtx.code,waitingCtx.name));if(!s)return;const closed=s.closedAt!=null||r?.submitted||(s.mode==='sync'&&s.openedAt!=null&&serverNow()>=(r?.deadline??sessionEnd(s,waitingCtx.name)));const waiting=waitingSession(s),pending=read(lobbyKey(s.code,waitingCtx.name))?.approved===false;setNodeText($('waitingTitle'),closed?'Sessione terminata':pending?'Accesso in attesa di autorizzazione':waiting?'Sei pronto per iniziare.':'La verifica è iniziata!');setNodeText($('waitingText'),closed?'La prova non è più accessibile.':pending?'Il docente deve confermare il tuo accesso.':waiting?'Il docente avvierà la verifica per tutti.':s.mode==='sync'?'Tempo residuo: '+fmtTime((r?.deadline??sessionEnd(s,waitingCtx.name))-serverNow()):'Il timer parte quando entri nella prova.');setNodeText($('waitingStatus'),Date.now()-studentLastContact>15000?'Connessione assente · riconnessione…':closed?'Accesso chiuso':pending?'Richiesta inviata al docente':waiting?'Collegamento riuscito · in attesa':'Avvio autorizzato');$('waitingEnter').hidden=closed||waiting||pending;$('waitingEnter').disabled=studentBusy||Date.now()-studentLastContact>15000;setNodeText($('waitingHint'),closed?'':pending?'Non è necessario inserire altri dati.':waiting?'La traccia sarà disponibile soltanto dopo l’avvio.':'Premi per entrare nella prova.');setNodeText($('waitingLeave'),closed?'Torna alla Home':'Esci dalla sala');}
async function cloudEnter(){if(studentBusy){const until=Date.now()+3000;while(studentBusy&&Date.now()<until)await new Promise(resolve=>setTimeout(resolve,100));}if(studentBusy||!waitingCtx||!studentCred||read(lobbyKey(waitingCtx.code,waitingCtx.name))?.approved===false)return;studentBusy=true;const cred=studentCred;try{const data=await studentCall('enter');if(studentCred!==cred||!waitingCtx)return;applyStudentSnapshot(data);const s=data.session,r=data.record;if(!r||r.submitted||!s.exam.variants.length){renderCloudWaiting();return;}waitingCtx=null;pendingIncident=null;pendingSubmit=null;studentConflict=false;studentDirty=false;const variant=s.exam.variants[0];let restored=recoveryRead();if(restored?.token!==cred.token)restored=null;try{restored=restored||JSON.parse(sessionStorage.getItem(draftKey())||'null');}catch{}openEditor({session:s,name:cred.name,variant,record:r,finished:false});if(restored&&typeof restored.code==='string'&&restored.code!==r.code){if(restored.revision===r.revision){if(projectMode)projectEditor.activate(lang,restored.code);else set(restored.code);studentDirty=true;}else{downloadExamSource(cred.name+'_RECUPERO_NON_CONSEGNATO.'+s.exam.lang,restored.code);syncLabel('Copia precedente scaricata separatamente','warn');}}if(restored?.pendingIncident&&!incidentAcknowledged(r,restored.pendingIncident.eventId)&&!approvalCoversIncident(r,restored.pendingIncident)){pendingIncident=restored.pendingIncident;sessionCache[partKey(s.code,cred.name)]={...r,blocked:s.security.strict!==false,approvedAt:null};}if(restored?.pendingSubmit){pendingSubmit=restored.pendingSubmit;freezeForSubmit();}if(projectMode&&!pendingSubmit)studentDirty=examCode()!==r.code;startExamLock();syncLabel(studentDirty?'Copia recuperata · da sincronizzare':'Collegato · salvataggio online',studentDirty?'warn':'ok');storeRecovery();}catch(e){if(studentCred===cred&&waitingCtx){$('waitingStatus').textContent=/EXAM_EXPIRED|SUBMISSION_FINAL/.test(e.message)?'Questa prova è terminata.':e.message;}}finally{studentBusy=false;}}
function cloudDraft(force=false){if(!examCtx||examCtx.finished||updatingEditor||!studentCred)return;studentDirty=examCode()!==examCtx.record.code;storeRecovery();lastSave=Date.now();if(studentDirty)syncLabel('Modifiche da sincronizzare');if(force&&!studentBusy)studentTick();}
function freezeForSubmit(){freezeProject(true);if(active)stop();if(cm)cm.setOption('readOnly','nocursor');else $('source').readOnly=true;$('run').disabled=true;$('compile').disabled=true;$('endExam').disabled=true;$('finishDialog').hidden=true;}
function cloudSubmit(reason){if(!examCtx||examCtx.finished||pendingSubmit)return;if(reason==='manual'&&waitingApproval())return alert('Attendi lo sblocco del docente prima di consegnare.');pendingSubmit={reason,code:examCode()};freezeForSubmit();storeRecovery();syncLabel('Consegna in attesa di conferma…','warn');studentTick();}
function cloudUpdateExam(){const ctx=examCtx,r=ctx.record,left=personalDeadline(ctx.session,r,ctx.name)-serverNow();setNodeText($('examClock'),fmtTime(left));$('examClock').classList.toggle('low',left<=60000);updateExitCount(read(partKey(ctx.session.code,ctx.name))||r);if(left<=0&&!pendingSubmit){pendingSubmit={reason:'time',code:examCode()};freezeForSubmit();storeRecovery();syncLabel('Tempo scaduto · attesa conferma server','warn');studentTick();}const offlineFor=studentLastContact?Date.now()-studentLastContact:0;if(offlineFor>studentOfflineLockMs&&!pendingSubmit){if(strictMode()&&examRunning()&&!lockIncident)recordExit('Connessione al server interrotta');syncLabel(lockIncident?'Offline · prova sospesa · riconnessione…':'Offline · recupero locale · riconnessione…','warn');}}
async function studentTick(){if(!studentCred||studentBusy||(!waitingCtx&&(!examCtx||examCtx.finished)))return;studentBusy=true;studentLastAttempt=Date.now();const cred=studentCred;let action='poll',body={},incident=pendingIncident,submission=pendingSubmit,ctx=examCtx,sentCode=null;try{if(ctx&&!ctx.finished){const revision=ctx.record.revision??0;if(incident){action='incident';body={...incident,revision};sentCode=body.code;}else if(submission&&!studentConflict){action='submit';body={code:submission.code,revision,reason:submission.reason};sentCode=body.code;}else if(!submission&&studentDirty&&!studentConflict&&!waitingApproval()){action='save';body={code:examCode(),revision};sentCode=body.code;}}if(action==='poll'&&ctx&&!ctx.finished)body={clientLocked:strictMode()&&waitingApproval()};const data=await studentCall(action,body);if(studentCred!==cred)return;if(action==='incident'&&pendingIncident===incident&&incidentAcknowledged(data.record,incident.eventId))pendingIncident=null;const oldRevision=ctx?.record.revision;const oldCode=ctx?.record.code;applyStudentSnapshot(data);if(ctx&&!ctx.finished){if(data.record?.revision!==oldRevision&&data.record?.code!==oldCode&&data.record?.code!==sentCode){studentConflict=true;syncLabel('Conflitto: codice cambiato in un’altra scheda. Copia locale conservata.','warn');freezeForSubmit();}else if(action==='submit'&&!data.record?.submitted){syncLabel('Consegna non accettata: attendi lo sblocco','warn');}else if(pendingSubmit){syncLabel('Consegna in attesa di conferma…','warn');}else if(!studentConflict){studentDirty=examCode()!==ctx.record.code;syncLabel(studentDirty?'Modifiche da sincronizzare':'Salvato online · '+new Date().toLocaleTimeString('it-IT'),studentDirty?'':'ok');}storeRecovery();checkGuard();}else if(waitingCtx)renderCloudWaiting();}catch(e){if(studentCred===cred){if(/ACCESS_REVOKED|ACCESS_OCCUPIED/.test(e.message)){try{sessionStorage.removeItem('dc-examlab-v28-token:'+cred.code+':'+cred.name);}catch{}if(ctx&&!ctx.finished){storeRecovery();freezeForSubmit();syncLabel('Accesso revocato · copia locale conservata','warn');if(confirm('Accesso revocato dal docente. Vuoi scaricare la copia locale prima di tornare alla home?'))downloadExamSource(ctx.name+'_RECUPERO_NON_CONSEGNATO.'+ctx.session.exam.lang,examCode());recoveryWrite(cred,{code:examCode(),lang:ctx.session.exam.lang,unsubmitted:true});releaseExamLock();leaveExamView();}else if(waitingCtx){try{localStorage.removeItem(recoveryKey(cred));}catch{}showPage('student');msg('joinMsg','Accesso revocato. Puoi richiedere un nuovo collegamento.');}return;}if(action==='incident'&&/Versione sorgente non aggiornata/.test(e.message)){
  try{
    const latest=await studentCall('poll',{clientLocked:true},cred);
    if(studentCred!==cred)return;
    if(pendingIncident===incident&&incidentAcknowledged(latest.record,incident.eventId))pendingIncident=null;
    applyStudentSnapshot(latest);
    storeRecovery();
    checkGuard();
    if(pendingIncident===incident)setTimeout(()=>studentTick(),100);
    return;
  }catch{}
}
if(/Versione sorgente non aggiornata/.test(e.message)){studentConflict=true;freezeForSubmit();}if(ctx&&!ctx.finished){storeRecovery();syncLabel('NON confermato · '+e.message,'warn');}else if(waitingCtx)$('waitingStatus').textContent='Connessione non confermata · nuovo tentativo';}}finally{studentBusy=false;}}
async function cloudExit(){if(studentBusy||!studentCred||!examCtx)return;studentBusy=true;try{if(!examCtx.finished&&examCode()!==examCtx.record.code&&!waitingApproval()){const data=await studentCall('save',{code:examCode(),revision:examCtx.record.revision??0});applyStudentSnapshot(data);}if(!examCtx.finished&&pendingIncident)throw Error('Attendi la conferma dell’evento di sicurezza');await studentCall('exit',{exitPin:$('exitPinEntry').value});if(!examCtx.finished)storeRecovery();releaseExamLock();if(active)stop();leaveExamView();syncLabel('');}catch(e){msg('exitPinMsg',e.message);}finally{studentBusy=false;}}
if(cloudMode){
 recoveryPurge();
 const recoverButton=button('Recupera copia locale',()=>{const name=cleanName($('studentName').value),code=$('joinCode').value.trim().toUpperCase(),saved=recoveryRead({name,code});if(!saved||typeof saved.code!=='string')return msg('joinMsg','Nessuna copia locale disponibile per questi dati.');if(confirm('Scaricare la copia salvata su questo dispositivo? Usala soltanto se sei lo studente indicato.'))downloadExamSource(name+'_RECUPERO.'+(['py','java','cpp','sql'].includes(saved.lang)?saved.lang:'c'),saved.code);});const eraseButton=button('Elimina copia locale',()=>{const name=cleanName($('studentName').value),code=$('joinCode').value.trim().toUpperCase();if(!validUser(name)||! /^[A-Z2-9]{6}$/.test(code))return msg('joinMsg','Inserisci nome e codice della prova.');if(confirm('Eliminare il recupero locale? Se la prova non è conclusa, il docente potrebbe dover autorizzare un nuovo accesso.')){try{localStorage.removeItem(recoveryKey({name,code}));sessionStorage.removeItem(draftKey({name,code}));sessionStorage.removeItem('dc-examlab-v28-token:'+code+':'+name);msg('joinMsg','Copia locale eliminata. I dati online non sono stati modificati.');}catch(e){msg('joinMsg','Eliminazione non riuscita.');}}});
 const recoverTools=el('div',undefined,'actionsx');
 recoverTools.append(recoverButton,eraseButton);
 $('joinMsg').before(recoverTools,el('small','Recupero locale disponibile su questo browser per 24 ore dall’ultimo salvataggio. Sui PC condivisi elimina la copia quando hai finito.','mutedx'));
 const profile=button('Profilo e backup',openTeacherProfile);$('securityForm').querySelector('.actionsx').append(profile);const avatar=$('teacherAccount').querySelector('.iconTile');avatar.title='Profilo e backup';avatar.style.cursor='pointer';avatar.setAttribute('role','button');avatar.tabIndex=0;avatar.onclick=()=>profile.click();avatar.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();profile.click();}};
 $('portal').classList.add('cloudMode');const sidebarStatus=document.querySelector('#teacherSidebar .sidebarBottom');if(sidebarStatus){const t=sidebarStatus.lastChild;if(t?.nodeType===3)t.textContent=' Spazio docente cloud';}sessionNotice('Accesso docente · sessioni online');
 $('exitPin').disabled=true;$('exitPin').parentElement.hidden=true;$('launchPins').checked=false;$('launchPins').disabled=false;$('launchPins').parentElement.title='PIN facoltativo';const approvalLabel=el('label',undefined,'pinOption22 launchApproval'),approvalInput=document.createElement('input');approvalInput.type='checkbox';approvalInput.id='launchApproval28';approvalInput.checked=true;approvalLabel.append(approvalInput,document.createTextNode(' Autorizzazione accessi da parte del docente'));$('launchPins').parentElement.after(approvalLabel);$('joinPin').maxLength=12;$('joinPin').inputMode='text';$('joinPin').placeholder='PIN di 12 caratteri';syncJoinPin();
 const sync=el('span','');sync.id='cloudSync27';sync.hidden=true;sync.setAttribute('aria-live','polite');$('examClock').parentElement.append(sync);const style=document.createElement('style');style.textContent='#cloudSync27{font-size:10px;max-width:175px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#9badbe}#cloudSync27.ok{color:#7bdaa4}#cloudSync27.warn{color:#ffb27b}';document.head.append(style);
 // Allow a confirmed submission to leave without the teacher having to use the keyboard shortcut.
 const recovery=button('Scarica copia locale non consegnata',()=>{});recovery.id='downloadRecovery27';recovery.hidden=true;$('finishedDialog').querySelector('.actionsx').append(recovery);$('finishedDialog').querySelector('.mutedx').textContent='La consegna è definitiva dopo la conferma del server.';const leave=button('Torna alla Home',()=>{if(examCtx?.finished){releaseExamLock();leaveExamView();syncLabel('');}});$('finishedDialog').querySelector('.actionsx').append(leave);
 setInterval(()=>{if(page==='teacher')teacherRefresh();if(studentCred)studentTick();},4000);
 window.addEventListener('online',()=>{teacherRefresh();studentTick();});document.addEventListener('visibilitychange',()=>{if(!document.hidden){teacherRefresh();studentTick();}});
 cloudRestore();
}

// Retention policy: every cloud session is kept for 90 or 120 days.
const retentionField=el('div',undefined,'fieldx');
const retentionLabel=document.createElement('label');
retentionLabel.htmlFor='launchRetention';
retentionLabel.textContent='Conservazione risultati';
const retentionSelect=document.createElement('select');
retentionSelect.id='launchRetention';
retentionSelect.append(new Option('90 giorni','90'),new Option('120 giorni','120'));
retentionSelect.value='120';
retentionField.append(retentionLabel,retentionSelect);
$('launchMode').closest('.launchOptions22').append(retentionField);

const selectedRetentionDays=()=>Number(retentionSelect.value)===90?90:120;
const retentionDeadline=s=>{
 const exact=Number(s?.expiresAt);
 return Number.isFinite(exact)&&exact>0?exact:(Number(s?.started)||Date.now())+(s?.retentionDays===90?90:120)*86400000;
};
const retentionStatus=s=>{
 const deadline=retentionDeadline(s),now=cloudMode?serverNow():Date.now();
 const days=Math.max(0,Math.ceil((deadline-now)/86400000));
 return {days,deadline,label:days===0?'Eliminazione automatica in corso':days===1?'Eliminazione tra 1 giorno':'Eliminazione tra '+days+' giorni'};
};

function appendArchiveRetention(info,sessions){
 if(!cloudMode||!sessions.length)return;
 const next=sessions.reduce((earliest,session)=>retentionDeadline(session)<retentionDeadline(earliest)?session:earliest);
 const {days,deadline}=retentionStatus(next);
 const when=days===0?'in attesa di eliminazione':days===1?'tra 1 giorno':'tra '+days+' giorni';
 const notice=el('small',(sessions.length>1?'Prossima scadenza risultati ':'Risultati eliminati ')+when,'archiveRetention');
 if(days===0)notice.textContent='Risultati in attesa di eliminazione';
 notice.title=next.code+' · '+new Date(deadline).toLocaleString('it-IT');
 info.append(notice);
}

const teacherCommandWithoutRetention=teacherCommand;
teacherCommand=async(action,code,body={})=>teacherCommandWithoutRetention(
 action,
 code,
 action==='create'?{...body,retentionDays:selectedRetentionDays()}:body,
);

const sessionRowWithoutRetention=sessionRow;
sessionRow=(session,compact=false)=>{
 const row=sessionRowWithoutRetention(session,compact),meta=row.querySelector('.sessionMeta');
 if(meta){
  const retention=retentionStatus(session),node=el('small',retention.label,'retentionTimer'+(retention.days<=14?' warn':''));
  node.title='Eliminazione prevista: '+new Date(retention.deadline).toLocaleString('it-IT');
  meta.append(node);
 }
 return row;
};

$('launchForm').addEventListener('submit',()=>{
 if(cloudMode)return;
 setTimeout(()=>{
  const session=read('s:'+selectedMonitor);
  if(!session)return;
  const days=selectedRetentionDays();
  session.retentionDays=days;
  session.expiresAt=(Number(session.started)||Date.now())+days*86400000;
  write('s:'+session.code,session);
 },0);
});

setInterval(()=>{
 if(page==='teacher'&&teacherAuthenticated){
  if(tab==='sessions')renderSessions();
  else if(tab==='dashboard')renderDashboard();
  else if(tab==='archive')renderArchive();
 }
},3600000);

if(cloudMode){
 const cloudSidebarLabel=document.querySelector('#teacherSidebar .sidebarBottom span');
 if(cloudSidebarLabel)cloudSidebarLabel.textContent='Spazio docente cloud';
}

// Render the destructive archive action explicitly: the former ellipsis hid
// its meaning even though it already deleted the selected exam.
const renderArchiveWithDeleteIcon=renderArchive;
renderArchive=()=>{
 renderArchiveWithDeleteIcon();
 for(const deleteButton of document.querySelectorAll('#archiveList .examActions .more')){
  deleteButton.replaceChildren(iconNode('delete'));
  deleteButton.classList.add('deleteIconButton');
  deleteButton.title='Elimina verifica';
  deleteButton.setAttribute('aria-label','Elimina verifica');
 }
};


// Keep the actual select for form values and validation and render its choices in Exam Lab.
const selectPopup=el('div',undefined,'examSelectPopup');
selectPopup.setAttribute('popover','manual');
selectPopup.setAttribute('role','listbox');
selectPopup.id='examSelectPopup';
document.body.append(selectPopup);
let openExamSelect=null;
const examSelects=new WeakMap();

function closeExamSelect(restoreFocus=false){
  if(!openExamSelect)return;
  const {trigger}=openExamSelect;
  openExamSelect=null;
  selectPopup.hidePopover();
  trigger.setAttribute('aria-expanded','false');
  if(restoreFocus)trigger.focus();
}

function enhanceExamSelect(select){
  if(examSelects.has(select)){examSelects.get(select)();return;}
  const wrapper=el('div',undefined,'examSelect');
  const label=el('span',undefined,'examSelectValue');
  const trigger=button('',()=>openExamSelect?.select===select?closeExamSelect(true):show(), 'examSelectTrigger');
  const arrow=iconNode('chevron');
  arrow.classList.add('examSelectArrow');
  arrow.setAttribute('aria-hidden','true');
  trigger.append(label,arrow);
  trigger.setAttribute('aria-haspopup','listbox');
  trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-controls',selectPopup.id);
  select.before(wrapper);
  wrapper.append(select,trigger);
  select.classList.add('examSelectNative');
  select.tabIndex=-1;
  select.setAttribute('aria-hidden','true');
  function sync(){
    wrapper.hidden=select.hidden;
    trigger.disabled=select.disabled;
    const value=select.selectedOptions[0]?.label??'';
    const name=select.getAttribute('aria-label')||select.labels[0]?.textContent.trim();
    setNodeText(label,value);
    if(select.id==='examLang')trigger.dataset.examLanguage=select.value;
    trigger.title=value;
    trigger.setAttribute('aria-label',name?name+(value?', '+value:''):value||'Seleziona un’opzione');
    if(openExamSelect?.select===select&&(!select.isConnected||select.hidden||select.disabled)){
      closeExamSelect();
    }
  }
  function show(last=false){
    closeExamSelect();
    const options=[...select.options];
    if(!options.length)return;
    const popupHost=select.closest('dialog[open]')||document.body;
    if(selectPopup.parentElement!==popupHost)popupHost.append(selectPopup);
    selectPopup.replaceChildren(...options.map((option,index)=>{
      const item=button(option.label,()=>{
        if(option.disabled||!select.contains(option)){closeExamSelect(true);return;}
        const changed=select.selectedIndex!==index;
        select.selectedIndex=index;
        closeExamSelect(true);
        sync();
        if(changed){
          select.dispatchEvent(new Event('input',{bubbles:true}));
          select.dispatchEvent(new Event('change',{bubbles:true}));
        }
      },'examSelectOption');
      if(select.id==='examLang')item.dataset.examLanguage=option.value;
      item.disabled=option.disabled;
      item.setAttribute('role','option');
      item.setAttribute('aria-selected',String(index===select.selectedIndex));
      return item;
    }));
    const rect=trigger.getBoundingClientRect();
    const below=innerHeight-rect.bottom-8,above=rect.top-8;
    const upwards=below<180&&above>below;
    selectPopup.style.left=Math.max(8,Math.min(rect.left,innerWidth-Math.max(rect.width,180)-8))+'px';
    selectPopup.style.minWidth=Math.min(innerWidth-16,Math.max(rect.width,180))+'px';
    selectPopup.style.maxHeight=Math.min(300,Math.max(0,upwards?above:below))+'px';
    selectPopup.style.top=upwards?'auto':rect.bottom+4+'px';
    selectPopup.style.bottom=upwards?innerHeight-rect.top+4+'px':'auto';
    selectPopup.setAttribute('aria-label',trigger.getAttribute('aria-label'));
    openExamSelect={select,trigger};
    trigger.setAttribute('aria-expanded','true');
    selectPopup.showPopover();
    const choices=[...selectPopup.querySelectorAll('button:not(:disabled)')];
    (choices.find(item=>item.getAttribute('aria-selected')==='true')||(last?choices.at(-1):choices[0]))?.focus();
  }
  trigger.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      show(e.key==='ArrowUp');
    }
  });
  select.addEventListener('focus',()=>trigger.focus());
  select.addEventListener('change',sync);
  for(const fieldLabel of select.labels){
    fieldLabel.addEventListener('click',e=>{e.preventDefault();trigger.focus();});
  }
  examSelects.set(select,sync);
  sync();
}
selectPopup.addEventListener('keydown',e=>{
  if(!openExamSelect)return;
  if(e.key==='Escape'||e.key==='Tab'){
    e.stopPropagation();
    if(e.key==='Escape')e.preventDefault();
    closeExamSelect(true);
    return;
  }
  const choices=[...selectPopup.querySelectorAll('button:not(:disabled)')];
  const index=choices.indexOf(document.activeElement);
  const next=({ArrowDown:index+1,ArrowUp:index-1,Home:0,End:choices.length-1})[e.key];
  if(next!==undefined){
    e.preventDefault();
    choices[Math.max(0,Math.min(next,choices.length-1))]?.focus();
  }else if(e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
    const ordered=choices.slice(index+1).concat(choices.slice(0,index+1));
    ordered.find(item=>item.textContent.toLocaleLowerCase('it').startsWith(e.key.toLocaleLowerCase('it')))?.focus();
  }
});
document.addEventListener('pointerdown',e=>{
  if(openExamSelect&&!selectPopup.contains(e.target)&&!openExamSelect.trigger.contains(e.target))closeExamSelect();
});
window.addEventListener('resize',()=>closeExamSelect(true));
document.addEventListener('scroll',e=>{if(e.target!==selectPopup)closeExamSelect();},true);
function syncExamSelects(){
  for(const select of document.querySelectorAll('select:not(#lang)')){
    // Menu già costruiti da altri moduli (es. Collabora) restano così.
    if(!examSelects.has(select)&&select.parentElement?.classList.contains('examSelect'))continue;
    const sync=examSelects.get(select);
    if(sync)sync();
    else enhanceExamSelect(select);
  }
  if(openExamSelect&&(!openExamSelect.select.isConnected||!openExamSelect.trigger.getClientRects().length))closeExamSelect();
}
if(typeof selectPopup.showPopover==='function'){
  const observer=new MutationObserver(changes=>{
    if(changes.some(({target,addedNodes})=>target.matches?.('select, option, #assignRows, [data-panel], dialog')||
      [...addedNodes].some(node=>node.matches?.('select, dialog')||node.querySelector?.('select'))))syncExamSelects();
  });
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','hidden','open','selected']});
  document.addEventListener('click',()=>queueMicrotask(syncExamSelects));
  syncExamSelects();
}

const labReturn=!location.search&&(!location.hash||location.hash==='#progetti')&&!examCtx&&readLabSession();
if(labReturn||location.hash==='#progetti'){
  $('goFree').click();
  enterProjects(labReturn?.engine||'py');
  syncEditorToolbar();
}

if(cm){
  const gutter=cm.getWrapperElement().querySelector('.CodeMirror-gutters');
  const alignFileMenu=()=>{
    if(gutter.offsetWidth)$('codePane').style.setProperty('--number-column',gutter.offsetWidth+'px');
  };
  new ResizeObserver(alignFileMenu).observe(gutter);
  alignFileMenu();
}
