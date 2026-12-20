function readLabSession(){
  try{
    const info=JSON.parse(sessionStorage.getItem('examlab.free.resume.v1'));
    if(info&&['py','java'].includes(info.engine)&&Date.now()-info.saved<12*3600000)return info;
  }catch{}
  return null;
}
'use strict';
function createProjectEditor(cm){
const $ = id => document.getElementById(id);
const storageKey = 'examlab.free.projects.v1';
let engine='py',mounted=false;
const parent = path => path.split('/').slice(0,-1).join('/');
const base = path => path.split('/').pop();
const join = (dir,name) => dir ? dir+'/'+name : name;
const inside = (path,dir) => path===dir || path.startsWith(dir+'/');
function element(tag,text,cls){
  const node=document.createElement(tag);
  if(text!==undefined) node.textContent=text;
  if(cls) node.className=cls;
  return node;
}
function icon(type){
  const paths={
    upload:'M4 15v5h16v-5 M12 16V3m-6 6 6-6 6 6',
    download:'M4 15v5h16v-5 M12 3v13m-6-6 6 6 6-6',
    archive:'M3 4h18v5H3z M5 9v12h14V9 M9 13h6',
    pencil:'M4 16 17 3l4 4L8 20l-5 1z M14 6l4 4',
    trash:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7m4-7v7',
    next:'M9 6l6 6-6 6',
    close:'M6 6l12 12M6 18 18 6',
    folder:'M2 6h8l2 2h10v12H2z',
    newFile:'M14 2H4v20h16V8z M14 2v6h6 M8 14h8 M12 10v8',
    newDir:'M2 5h8l2 2h10v14H2z M9 14h6 M12 11v6',
    file:'M14 2H4v20h16V8z M14 2v6h6 M8 13h8 M8 17h5'
  };
  const color=type==='folder'||type.endsWith('.java')?'#ffac69':type.endsWith('.py')?'#78c7ff':'currentColor';
  const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  path.setAttribute('d',Object.hasOwn(paths,type)?paths[type]:paths.file);
  path.setAttribute('fill','none');
  path.setAttribute('stroke',color);
  path.setAttribute('stroke-width','1.65');
  path.setAttribute('stroke-linejoin','round');
  svg.append(path);
  return svg;
}
function button(label,fn,cls,title=label){
  const b=element('button',label,cls);
  b.type='button'; b.title=title; b.setAttribute('aria-label',title); b.onclick=fn;
  return b;
}
function project(name,files,main=''){
  return {name,files,main,engine,tabs:main?[main]:[],active:main,closed:[]};
}
const example=project('Primo progetto',{
  'src':null,
  'src/main.py':'from saluti import saluta\n\n\ndef main():\n    nome = "Exam Lab"\n    print(saluta(nome))\n\n\nif __name__ == "__main__":\n    main()\n',
  'src/saluti.py':'def saluta(nome):\n    return f"Ciao, {nome}!"\n',
  'README.txt':'Esempio multifile di Exam Lab.\n\nApri i file in src per modificare il codice. Il menu ••• permette di rinominare, spostare o eliminare file e cartelle.\n\nLa stella indica il file principale. Premi Esegui per avviarlo o Compila per verificare la sintassi.\n'
},'src/main.py');
example.tabs.push('src/saluti.py');
let state={list:[example],index:0},snapshot='',dirty=false,conflict=false,timer;
try{
  snapshot=localStorage.getItem(storageKey);
  if(snapshot) state=JSON.parse(snapshot);
}catch{conflict=true;}
for(const p of state.list)p.engine??=p.main.endsWith('.java')?'java':'py';
state.last??={};
let current=state.list[state.index];
const docs=new Map();
pythonHints(cm,()=>mounted&&(examCtx?examCtx.session?.exam?.hints===true&&!examCtx.finished:editorPrefs.hintsPy)&&projectMode==='py'&&current.active.endsWith('.py')?current:null);
javaHints(cm,()=>mounted&&(examCtx?examCtx.session?.exam?.hints===true&&!examCtx.finished:editorPrefs.hintsJava)&&projectMode==='java'&&current.active.endsWith('.java')?current:null);
function warning(text){
  $('projectSave').className='warn';
  $('projectSave').textContent=text;
}
// Store independent compressed versions outside the editor's localStorage quota.
let historyDB,lastVersion='',lastVersionId='',historyQueue=Promise.resolve();
function versionStore(){
  return historyDB??=new Promise((resolve,reject)=>{
    const req=indexedDB.open('examlab.free.history',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('versions',{keyPath:'id',autoIncrement:true}).createIndex('project','project');
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>resolve(req.result);
  });
}
function version(p){
  const key=p.historyId;
  const content=JSON.stringify([p.files,p.main,p.order]);
  if(!key||key===lastVersionId&&content===lastVersion)return;
  lastVersion=content;lastVersionId=key;
  const item={project:key,time:Date.now(),count:Object.values(p.files).filter(v=>v!==null).length,source:JSON.stringify(p)};
  historyQueue=historyQueue.then(async()=>{
    const db=await versionStore();
    const hash=crypto.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',fflate.strToU8(content)))).join('-'):null;
    const data=fflate.compressSync(fflate.strToU8(item.source),{level:1});
    delete item.source;
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('versions','readwrite'),store=tx.objectStore('versions');
      tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
      const req=store.index('project').getAllKeys(key);
      req.onsuccess=()=>{
        const add=()=>{
          for(const id of req.result.slice(0,-29))store.delete(id);
          store.add({...item,data,hash});
        };
        if(!hash||!req.result.length)return add();
        const latest=store.get(req.result.at(-1));
        latest.onsuccess=()=>{if(latest.result.hash!==hash)add();};
      };
    });
  }).catch(()=>{lastVersion='';warning('Cronologia non disponibile. Esporta lo ZIP.');});
}
async function showHistory(){
  if(examCtx)return;
  const source=current;
  if(dirty)save();
  try{
    await historyQueue;
    const db=await versionStore();
    const rows=await new Promise((resolve,reject)=>{
      const req=db.transaction('versions').objectStore('versions').index('project').getAll(source.historyId);
      req.onsuccess=()=>resolve(req.result.reverse());req.onerror=()=>reject(req.error);
    });
    if(!mounted||source!==current)return;
    const actions=rows.map(({time,count,data},i)=>{
      const date=new Date(time).toLocaleString('it-IT');
      return button(date+' · '+count+' file'+(i?'':' · recente'),()=>{
        const copy=JSON.parse(fflate.strFromU8(fflate.decompressSync(data)));
        const list=element('div',undefined,'versionFiles');
        for(const [path,value] of Object.entries(copy.files)){
          if(value===null)continue;
          const details=element('details');
          details.append(element('summary',path),element('pre',value));
          list.append(details);
        }
        const note=element('p',pair?'La copia sarà disponibile tra i progetti alla fine della collaborazione.':'Il progetto corrente resterà invariato.');
        modal('Versione del '+date,[list,note],'Recupera come copia',()=>{
          if(conflict||source!==current)throw Error('Progetto cambiato. Riapri la cronologia.');
          let n=1;
          do{copy.name=source.name+' · recupero '+n++;}while(state.list.some(p=>p.name===copy.name));
          delete copy.historyId;
          state.list.push(copy);dirty=true;save();
          if(dirty){state.list.pop();throw Error('Spazio insufficiente per la copia.');}
          if(!pair)switchTo(state.list.length-1);
          else render();
        });
      },'versionRow');
    });
    modal('Cronologia versioni',[element('p',source.name+' · Ultime 30 versioni in questo browser. Seleziona una versione per vedere i file.'),...actions]);
  }catch{warning('Cronologia non disponibile in questo browser.');}
}
const historyButton=button('Cronologia',showHistory,'versionButton','Cronologia versioni');
$('projectSave').before(historyButton);

function save(){
  clearTimeout(timer);
  if(examCtx){dirty=false;saveExamDraft();return;}
  try{
    if(conflict||localStorage.getItem(storageKey)!==snapshot){
      conflict=true;
      warning('Salvataggio sospeso. Esporta lo ZIP e ricarica la pagina.');
      return;
    }
    current.historyId??=crypto.randomUUID?.()||Date.now()+'-'+Math.random();
    const next=JSON.stringify(state);
    localStorage.setItem(storageKey,next);
    snapshot=next;dirty=false;
    version(current);
    $('projectSave').className='';
    $('projectSave').textContent='✓ Salvato nel browser';
  }catch{warning('Spazio insufficiente. Esporta lo ZIP.');}
}
function changed(){
  sourceChanged();
  if(examCtx){saveExamDraft();return;}
  if(!applying)pair?.sync(current);
  dirty=true;clearTimeout(timer);
  if(!conflict) $('projectSave').textContent='Salvataggio…';
  timer=setTimeout(save,300);
}
window.addEventListener('beforeunload',event=>{
  if(dirty) save();
  if(dirty){event.preventDefault();event.returnValue=true;}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save();});
cm.on('beforeChange',(editor,change)=>{
  if(!mounted||!examCtx||!current.active)return;
  if(examCtx.finished||$('workspace').inert||lockIncident){change.cancel();return;}
  if(change.text.length===1&&change.text[0]==='')return;
  const old=current.files[current.active], added=change.text.join('\n');

  const next=old.slice(0,editor.indexFromPos(change.from))+added+old.slice(editor.indexFromPos(change.to));
  if(encodeExamProject({main:current.main,files:{...current.files,[current.active]:next}}).length>examLimit-2048){
    change.cancel();
    status('Limite progetto raggiunto. Riduci il codice.');
  }
});
cm.on('change',()=>{if(mounted&&current.active){current.files[current.active]=cm.getValue();changed();}});
function cursor(){
  const pos=cm.getCursor();
  $('cursor').textContent=current.active?'Riga '+(pos.line+1)+' · Col '+(pos.ch+1):'';
}
cm.on('cursorActivity',()=>{if(mounted)cursor();});
function language(path){
  if(path.endsWith('.py'))return ['Python','text/x-python'];
  if(path.endsWith('.java'))return ['Java','text/x-java'];
  return ['Testo','text/plain'];
}
function reveal(path){
  current.closed=current.closed.filter(dir=>!inside(path,dir));
}
function open(path){
  if(!current.tabs.includes(path))current.tabs.push(path);
  current.active=path;reveal(path);
  $('workspace').classList.remove('expanded');
  render();cm.focus();
}
function close(path){
  const i=current.tabs.indexOf(path);
  current.tabs.splice(i,1);
  if(current.active===path)current.active=current.tabs[i]||current.tabs[i-1]||'';
  render();
}
function options(select,items,value){
  select.replaceChildren(...items.map(([id,label])=>new Option(label,id)));
  select.value=value;
}
// The visual order is independent of the order of keys in the file map.
function syncOrder(){
  const files=current.files;
  const paths=Object.keys(files);
  current.order=current.order?.filter(p=>Object.hasOwn(files,p)) ??
    paths.slice().sort((a,b)=>Number(files[a]!==null)-Number(files[b]!==null)||a.localeCompare(b,'it',{numeric:true}));
  const known=new Set(current.order);
  for(const path of paths)if(!known.has(path))current.order.push(path);
}
function reorder(list,path,target,after){
  list.splice(list.indexOf(path),1);
  const position=target?list.indexOf(target)+Number(after):list.length;
  list.splice(position,0,path);
}
let drag=null,marker=null;
function unmark(){
  if(marker)delete marker.dataset.drop;
  marker=null;
}
function endDrag(){unmark();drag=null;}
// A project drag must never paste its path into the source editor.
cm.on('drop',(_,event)=>{if(drag)event.preventDefault();});
function destination(e){
  if(!drag||drag.project!==current)return;
  if(drag.tab){
    const tab=e.target.closest('.tab');
    if(!tab||tab.dataset.path===drag.path)return;
    const rect=tab.getBoundingClientRect();
    return [tab,e.clientX<rect.left+rect.width/2?'left':'right'];
  }
  const row=e.target.closest('.node');
  if(!row)return [$('tree'),'inside'];
  const path=row.dataset.path;
  if(inside(path,drag.path))return;
  const rect=row.getBoundingClientRect(), fraction=(e.clientY-rect.top)/rect.height;
  if(current.files[path]===null&&fraction>.23&&fraction<.77)return [row,'inside'];
  return [row,fraction<.5?'before':'after'];
}
for(const host of [$('tree'),$('tabs')]){
  host.addEventListener('dragstart',e=>{
    const row=e.target.closest('[data-path]');
    if(!row)return;
    drag={path:row.dataset.path,tab:host===$('tabs'),project:current};
    e.dataTransfer.effectAllowed='move';
    e.dataTransfer.setData('text/plain',drag.path);
  });
  host.addEventListener('dragover',e=>{
    unmark();
    const dest=destination(e);
    if(!dest)return;
    e.preventDefault();
    e.dataTransfer.dropEffect='move';
    marker=dest[0];marker.dataset.drop=dest[1];
  });
  host.addEventListener('dragleave',e=>{if(!host.contains(e.relatedTarget))unmark();});
  host.addEventListener('dragend',endDrag);
  host.addEventListener('drop',e=>{
    e.preventDefault();
    const dest=destination(e),source=drag;
    endDrag();
    if(!dest)return;
    const [row,side]=dest,target=row.dataset.path||'',path=source.path;
    if(source.tab)reorder(current.tabs,path,target,side==='right');
    else{
      const into=side==='inside',dir=into?target:parent(target);
      const next=join(dir,base(path));
      if(next!==path){
        if(Object.keys(current.files).some(p=>p.toLowerCase()===next.toLowerCase())){
          modal('Spostamento impossibile',[element('p','Esiste già un elemento con questo nome nella cartella.')]);
          return;
        }
        if(!fitsExam(path,next))return modal('Spostamento impossibile',[element('p','Percorso o progetto troppo lungo.')]);
        remap(path,next);
      }
      reorder(current.order,next,into?'':target,side==='after');
      if(dir)reveal(dir);
    }
    render();
  });
}
// Keep the first click available for switching tabs, even when it rebuilds the strip.
$('tabs').addEventListener('click',e=>{
  const tab=e.target.closest('.tab');
  if(tab&&e.detail===2&&!e.target.closest('.close'))renameTab(tab.dataset.path);
});
function tree(dir='',depth=0){
  const {files,closed}=current;
  const paths=current.order.filter(p=>parent(p)===dir);
  for(const path of paths){
    const folder=files[path]===null, folded=closed.includes(path);
    const row=element('div',undefined,'node'+(current.active===path?' active':''));
    row.dataset.path=path;
    row.draggable=true;
    row.style.paddingLeft=(depth*13)+'px';
    const b=button('',()=>{
      if(!folder)return open(path);
      if(folded)closed.splice(closed.indexOf(path),1);else closed.push(path);
      render();
    },'filename',path);
    if(folder){b.append(element('span',folded?'›':'⌄','branch'));b.setAttribute('aria-expanded',!folded);}
    b.append(icon(folder?'folder':path),element('span',base(path)));
    row.append(b);
    if(!folder){
      const selected=path===current.main;
      const star=button(selected?'★':'☆',()=>{current.main=path;render();},'star','File principale · '+path);
      star.setAttribute('aria-pressed',String(selected));
      star.title=selected?'File principale':'Imposta come principale';
      row.append(star);
    }
    row.append(button('•••',()=>manage(path),'more','Opzioni '+path));
    $('tree').append(row);
    if(folder&&!folded)tree(path,depth+1);
  }
}
function render(){
  clearMarks();
  const {files,tabs,active}=current;
  if(examCtx)$('projects').replaceChildren();else options($('projects'),state.list.flatMap((p,i)=>p.engine===engine?[[i,p.name]]:[]),state.index);
  syncOrder();
  $('tree').replaceChildren();tree();
  $('tabs').replaceChildren();
  for(const path of tabs){
    const tab=element('div',undefined,'tab'+(active===path?' active':''));
    const b=button(tabs.some(p=>p!==path&&base(p)===base(path))?path:base(path),e=>{if(e.detail!==2&&current.active!==path)open(path);},'',path);
    tab.draggable=true;tab.dataset.path=path;
    b.title=path+' · Doppio clic o F2 per rinominare';
    b.onkeydown=e=>{if(e.key==='F2'){e.preventDefault();renameTab(path);}};
    b.prepend(icon(path));b.setAttribute('aria-pressed',path===active);
    tab.append(b,button('×',()=>close(path),'close','Chiudi '+path));
    $('tabs').append(tab);
  }
  $('tabs').querySelector('.active')?.scrollIntoView({block:'nearest',inline:'nearest'});
  $('crumb').textContent=[current.name,...(active?active.split('/'):[])].join('   /   ');
  $('crumb').title=$('crumb').textContent;
  $('empty').hidden=!!active;$('searchToggle').disabled=!active;
  $('language').textContent=active?language(active)[0]:'';
  if(active){
    if(!docs.has(active))docs.set(active,new CodeMirror.Doc(files[active],language(active)[1]));
    if(cm.getDoc()!==docs.get(active))cm.swapDoc(docs.get(active));
    cm.refresh();
  }else{cm.swapDoc(new CodeMirror.Doc(""));closeEditorExtras();}
  if(!applying)pair?.sync(current);
  if(paired)drawCursor();
  if(!examCtx)state.last[engine]=current.name;
  cursor();dirty=true;save();
  if(active)restorePins();
  sourceChanged();
}
function switchTo(index){
  if(examCtx)return;
  if(dirty&&state.list.includes(current))save();
  $('workspace').classList.remove('expanded');
  state.index=index;current=state.list[index];state.last[engine]=current.name;docs.clear();render();
}
$('projects').onchange=e=>switchTo(Number(e.target.value));
$('toggle').onclick=()=>{$('workspace').classList.toggle($('codePane').clientWidth<575?'expanded':'collapsed');cm.refresh();};
$('codePane').querySelector('.edit').addEventListener('pointerdown',e=>{if(!e.target.closest('#toggle'))$('workspace').classList.remove('expanded');});
new ResizeObserver(()=>cm.refresh()).observe($('codePane').querySelector('.edit'));
const dialog=$('dialog');
$('cancel').onclick=()=>dialog.close();
const heading=element('div',undefined,'projectHeading');
const caption=element('span'),headingText=element('div');
const dismiss=button('',()=>$('cancel').click(),'dismiss','Chiudi');
dismiss.append(icon('close'));
$('title').before(heading);
headingText.append(caption,$('title'));
dialog.setAttribute('aria-labelledby','title');
function choice(control,symbol,label,detail){
  const copy=element('span',label);
  if(detail)copy.append(element('small',detail));
  control.classList.add('projectChoice');
  control.replaceChildren(icon(symbol),copy,icon(detail?'download':'next'));
}
function modal(title,fields,action,submit,symbol='folder',context=''){
  caption.textContent=[engine==='py'?'Python':'Java',context].filter(Boolean).join(' · ');
  heading.replaceChildren(icon(symbol),headingText,dismiss);
  $('title').textContent=title;
  dialog.dataset.item=context;
  showFields(fields,action,submit);
}
function showFields(fields,action,submit){
  dialog.classList.toggle('deleting',action==='Elimina');
  $('fields').replaceChildren(...fields);
  if(typeof selectPopup.showPopover==='function'){
    for(const select of $('fields').querySelectorAll('select')){
      select.setAttribute('aria-label',select.labels[0]?.firstChild.textContent||'Destinazione');
      enhanceExamSelect(select);
    }
  }
  $('error').textContent='';
  $('ok').hidden=!action;$('ok').textContent=action||'';
  $('form').onsubmit=async e=>{
    e.preventDefault();if(!submit||$('ok').disabled)return;
    $('ok').disabled=true;$('cancel').disabled=true;
    try{await submit();dialog.close();if(current.active&&!$('workspace').classList.contains('expanded'))cm.focus();}
    catch(error){$('error').textContent=error.message;}
    finally{$('ok').disabled=false;$('cancel').disabled=false;}
  };
  if(!dialog.open)dialog.showModal();
  const first=$('fields').querySelector('input,select,button');
  (first||$('cancel')).focus();if(first?.type==='text')first.select();
}
dialog.oncancel=e=>{if($('ok').disabled)e.preventDefault();};
function label(text,input){
  const l=element('label',text);l.append(input);return l;
}
function nameInput(value){
  const input=element('input');input.value=value;input.required=true;
  return input;
}
function valid(name){
  if(!name||name==='.'||name==='..'||name.endsWith('.')||/[\\/:*?"<>|\x00-\x1f]/.test(name)||['__proto__','constructor','prototype'].includes(name))throw Error('Nome non valido. Usa un nome semplice senza barre o caratteri speciali.');
  return name;
}
function uniqueProject(name,except){
  valid(name);
  if(state.list.some(p=>p!==except&&p.name.toLowerCase()===name.toLowerCase()))throw Error('Esiste già un progetto con questo nome.');
}
function newProject(){
  if(examCtx)return;
  const input=nameInput(''),kind=element('select');
  options(kind,[['empty','Vuoto'],engine==='py'?['py','Python · main.py']:['java','Java · src/Main.java']],engine);
  modal('Nuovo progetto',[label('Nome del progetto',input),label('Struttura iniziale',kind)],'Crea',()=>{
    const name=input.value.trim();uniqueProject(name);
    const files={},main=kind.value==='java'?'src/Main.java':kind.value==='py'?'main.py':'';
    if(kind.value==='java')files.src=null;
    if(main)files[main]=kind.value==='java'?'public class Main {\n    public static void main(String[] args) {\n        \n    }\n}\n':'def main():\n    pass\n\n\nif __name__ == "__main__":\n    main()\n';
    state.list.push(project(name,files,main));switchTo(state.list.length-1);
  },'newDir','Progetto');
}
function renameTab(path){
  const filename=base(path),dot=filename.lastIndexOf('.');
  const suffix=dot>0?filename.slice(dot):'';
  renameSource(dot>0?filename.slice(0,dot):filename,suffix,name=>{
    const next=join(parent(path),valid(name)+suffix);
    if(next===path)return;
    if(Object.keys(current.files).some(p=>p!==path&&p.toLowerCase()===next.toLowerCase()))throw Error('Esiste già un file con questo nome.');
    if(!fitsExam(path,next))throw Error('Percorso non valido o progetto troppo grande.');
    remap(path,next);
    reveal(next);
    render();
  });
}
function edit(folder,path='',dir=parent(path)){
  const name=nameInput(base(path)),destination=element('select');
  const dirs=Object.keys(current.files).filter(p=>current.files[p]===null&&(!path||!inside(p,path)));
  options(destination,[['',current.name+' /'],...dirs.sort().map(p=>[p,p])],dir);
  const fields=[label(folder?'Nome cartella':'Nome file con estensione',name),label('Cartella di destinazione',destination)];
  function saveEntry(){
    const next=join(destination.value,valid(name.value.trim()));
    if(next===path)return;
    if(Object.keys(current.files).some(p=>p!==path&&p.toLowerCase()===next.toLowerCase()))throw Error('Nome già utilizzato in questa cartella.');
    if(!fitsExam(path,next,folder))throw Error('Percorso non valido o progetto troppo grande.');
    if(path)remap(path,next);
    else current.files[next]=folder?null:'';
    reveal(next);
    if(folder)render();else open(next);
  }
  if(path)return showFields(fields,'Salva',saveEntry);
  modal(folder?'Nuova cartella':'Nuovo file',fields,'Crea',saveEntry,
    folder?'newDir':'newFile',folder?'Cartella':'File');
}
function fitsExam(path,next,folder=false){
  if(!examCtx)return true;
  const files=Object.fromEntries(Object.entries(current.files).map(([p,v])=>[path&&inside(p,path)?next+p.slice(path.length):p,v]));
  if(!path)files[next]=folder?null:'';
  return Object.keys(files).every(validExamPath)&&encodeExamProject({main:current.main,files}).length<=examLimit-2048;
}
function remap(path,next){
  const rename=p=>!inside(p,path)?p:next?next+p.slice(path.length):'';
  for(const p of Object.keys(current.files)){
    if(!inside(p,path))continue;
    const target=rename(p);
    if(current.files[p]!==null)movePins(p,target);
    pair?.rename(p,target);
    if(target)current.files[target]=current.files[p];
    if(target&&docs.has(p)&&language(target)[1]===language(p)[1])docs.set(target,docs.get(p));
    delete current.files[p];docs.delete(p);
  }
  current.order=current.order.map(rename).filter(Boolean);
  current.tabs=current.tabs.map(rename).filter(Boolean);
  current.closed=current.closed.map(rename).filter(Boolean);
  current.main=rename(current.main);
  current.active=rename(current.active)||current.tabs[0]||'';
}
function manage(path=''){
  if(examCtx&&!path)return;
  const folder=path&&current.files[path]===null;
  const actions=[];
  if(folder)actions.push(button('Nuovo file',()=>edit(false,'',path)),button('Nuova cartella',()=>edit(true,'',path)));

  actions.push(button(path?'Rinomina o sposta':'Rinomina progetto',()=>{
    if(path)return edit(folder,path);
    const input=nameInput(current.name);
    showFields([label('Nuovo nome del progetto',input)],'Salva',()=>{
      const name=input.value.trim();uniqueProject(name,current);current.name=name;render();
    });
  }));
  const question=!path?'Eliminare il progetto con tutti i file e la cronologia locale?':
    folder?'Eliminare la cartella e tutto il suo contenuto?':'Eliminare il file dal progetto?';
  actions.push(button('Elimina',()=>showFields([element('p',question,'deleteQuestion')],'Elimina',()=>{
    if(path){remap(path,'');render();}
    else{
      const key=current.historyId;
      historyQueue=historyQueue.then(async()=>{
        const db=await versionStore();
        const store=db.transaction('versions','readwrite').objectStore('versions');
        const req=store.index('project').getAllKeys(key);
        req.onsuccess=()=>req.result.forEach(id=>store.delete(id));
      }).catch(()=>warning('Impossibile cancellare la cronologia locale.'));
      state.list.splice(state.index,1);
      activate(engine);
    }
  }),'danger'));
  const symbols=folder?['newFile','newDir','pencil','trash']:['pencil','trash'];
  actions.forEach((item,i)=>choice(item,symbols[i],item.textContent));
  modal(path||current.name,actions,null,null,folder||!path?'folder':path,!path?'Progetto':folder?'Cartella':'File');
}
const maxBytes=4*1024*1024;
function exportZip(){
  const entries=Object.create(null);
  for(const [path,value] of Object.entries(current.files)){
    entries[current.name+'/'+path+(value===null?'/':'')]=fflate.strToU8(value??'');
  }
  if(!Object.keys(entries).length)entries[current.name+'/']=new Uint8Array();
  download(current.name+'.zip',fflate.zipSync(entries),'application/zip');
}
function download(name,data,type){
  const link=element('a');
  link.href=URL.createObjectURL(new Blob([data],{type}));
  link.download=name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function chooseDownload(){
  if(examCtx)return;
  const path=current.active;
  const single=button(path?'File attivo · '+base(path):'Nessun file aperto',()=>{
    download(base(path),current.files[path],'text/plain;charset=utf-8');
    dialog.close();
  },'downloadFile',path?'Scarica '+path:'Nessun file aperto');
  single.disabled=!path;
  const archive=button('Intero progetto · '+current.name+'.zip',()=>{
    exportZip();
    dialog.close();
  },'downloadProject');
  choice(single,path||'file',path?'File attivo':'Nessun file aperto',path);
  choice(archive,'archive','Intero progetto',current.name+'.zip');
  modal('Cosa vuoi scaricare?',[single,archive],null,null,'download');
}
function importProject(){
  if(examCtx)return;
  const sharing=pair;
  const input=element('input'),name=nameInput('');
  input.type='file';input.multiple=true;input.required=true;
  const picker=element('label',undefined,'projectPicker');
  const summary=element('strong','Scegli o trascina qui i file');
  input.setAttribute('aria-label','Seleziona file o progetto ZIP');
  picker.append(icon('upload'),summary,element('small','Uno o più file di testo oppure un solo ZIP · Max 4 MB'),input);
  const destination=element('select'),newProject=':new';
  const dirs=Object.keys(current.files).filter(p=>current.files[p]===null).sort();
  options(destination,[['',current.name+' /'],...dirs.map(p=>[p,current.name+' / '+p]),[newProject,'Nuovo progetto…']],parent(current.active));
  const projectName=label('Nome del nuovo progetto',name);
  function updateDestination(){
    projectName.hidden=name.disabled=destination.value!==newProject;
    $('error').textContent='';
  }
  destination.onchange=updateDestination;
  input.onchange=()=>{
    const first=input.files[0];
    const zip=first&&/\.zip$/i.test(first.name);
    if(zip)destination.value=newProject;
    else if(destination.disabled)destination.value=parent(current.active);
    destination.disabled=!!zip;
    examSelects.get(destination)?.();
    summary.textContent=input.files.length>1?input.files.length+' file selezionati':first?.name||'Scegli o trascina qui i file';
    if(first){
      const stem=first.name.replace(/\.[^.]+$/,'');
      let title=stem,n=2;
      while(state.list.some(p=>p.name.toLowerCase()===title.toLowerCase()))title=stem+' '+n++;
      name.value=title;
    }
    updateDestination();
  };
  updateDestination();
  modal('Importa file o progetto',[picker,label('Destinazione',destination),projectName],'Importa',async()=>{
    const create=destination.value===newProject,dir=destination.value;
    const title=name.value.trim();
    if(pair&&create)throw Error('Termina la collaborazione prima di importare un progetto.');
    if(create)uniqueProject(title);
    let bytes=0,count=0;
    const entries=[];
    function check(path,size){
      const parts=path.replace(/\/$/,'').split('/');
      parts.forEach(valid);
      if(parts.length>32||++count>500||!Number.isFinite(size)||(bytes+=size)>maxBytes)throw Error('Progetto troppo grande. Limite di 500 elementi e 4 MB.');
    }
    const selected=Array.from(input.files);
    if(selected.length>1&&selected.some(f=>/\.zip$/i.test(f.name)))throw Error('Seleziona un solo ZIP oppure file singoli.');
    if(selected.length>500)throw Error('Seleziona al massimo 500 file.');
    if(selected.reduce((n,f)=>n+f.size,0)>maxBytes)throw Error('Importa al massimo 4 MB.');
    if(selected.length===1&&/\.zip$/i.test(selected[0].name)){
      const data=new Uint8Array(await selected[0].arrayBuffer());
      const zip=fflate.unzipSync(data,{filter:f=>{
        if(f.name.startsWith('__MACOSX/')||base(f.name)==='.DS_Store')return false;
        check(f.name,f.originalSize);return true;
      }});
      entries.push(...Object.entries(zip));
    }else{
      for(const file of selected){
        check(file.name,file.size);
        entries.push([file.name,new Uint8Array(await file.arrayBuffer())]);
      }
    }
    if(!entries.length)throw Error('Nessun file trovato.');
    const root=entries[0][0].split('/')[0]+'/';
    const prefix=entries.every(([p])=>p.startsWith(root))?root:'';
    const files={},decoder=new TextDecoder('utf-8',{fatal:true});
    function add(path,value){
      if(Object.hasOwn(files,path)&&(value!==null||files[path]!==null))throw Error('Percorso duplicato: '+path);
      files[path]=value;
    }
    for(const [raw,data] of entries){
      const path=raw.slice(prefix.length);
      if(!path)continue;
      const parts=path.split('/');
      for(let i=1;i<parts.length;i++)add(parts.slice(0,i).join('/'),null);
      if(!path.endsWith('/')){
        if(data.includes(0))throw Error('Il progetto contiene un file binario: '+path);
        add(path,decoder.decode(data));
      }
    }
    const paths=Object.keys(files).filter(p=>files[p]!==null);
    const ext=engine==='java'?'.java':'.py';
    const main=paths.find(p=>base(p)===(engine==='java'?'Main.java':'main.py'))||paths.find(p=>p.endsWith(ext))||paths[0]||'';
    if(sharing!==pair)throw Error('La sessione è cambiata. Riapri Importa.');
    if(!create){
      const existing=new Map(Object.keys(current.files).map(p=>[p.toLowerCase(),p]));
      const additions=new Map(),replace=[];
      for(const path of paths){
        const target=join(dir,path),key=target.toLowerCase(),old=existing.get(key);
        if(old&&(old!==target||current.files[old]===null||additions.has(target)))throw Error('Nome già utilizzato: '+target);
        if(old)replace.push(target);
        existing.set(key,target);
        additions.set(target,files[path]);
      }
      if(replace.length&&!confirm('Sostituire questi file nel progetto '+current.name+'?\n'+replace.join('\n')))return;
      for(const [target,text] of additions){
        current.files[target]=text;
        movePins(target,null);
        docs.delete(target);
        if(!current.tabs.includes(target))current.tabs.push(target);
      }
      if(!current.main&&main.endsWith(ext))current.main=join(dir,main);
      open(join(dir,main));
      return;
    }
    state.list.push(project(title,files,main));switchTo(state.list.length-1);
  },'upload');
}
$('manage').onclick=()=>manage();
$('newProject').onclick=newProject;
$('newFile').onclick=$('create').onclick=()=>edit(false,'',parent(current.active));
$('newDir').onclick=()=>edit(true);
for(const id of ['newFile','newDir'])$(id).append(icon(id));
function activate(value,source=examCtx?.record.code){
  if(pair){detachPair();pairDialog.close();}
  engine=value;
  mounted=true;
  if(examCtx){
    const {files,main}=readExamProject(engine,source);
    current=project(examCtx.name,files,main);
    docs.clear();
    $('pairBadge').hidden=true;
    $('workspace').classList.remove('expanded','collapsed');
    render();
    return;
  }
  let index=state.list.findIndex(p=>p.engine===engine&&p.name===state.last[engine]);
  if(index<0)index=state.list.findIndex(p=>p.engine===engine);
  if(index<0){
    const java=engine==='java';
    const name=java?'Progetto Java':'Progetto Python';
    let title=name,n=2;
    while(state.list.some(p=>p.name.toLowerCase()===title.toLowerCase()))title=name+' '+n++;
    state.list.push(java?project(title,{src:null,'src/Main.java':'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Ciao mondo!");\n    }\n}\n'},'src/Main.java'):project(title,{'main.py':'print("Ciao mondo!")\n'},'main.py'));
    index=state.list.length-1;
  }
  const resume=readLabSession();
  const saved=resume?.engine===engine?state.list.findIndex(p=>p.historyId===resume.project&&p.engine===engine):-1;
  switchTo(saved<0?index:saved);
  if(saved>=0)resumeSession();
  else $('pairBadge').hidden=true;
}
let pair=null,applying=false,paired=false;
// Presence belongs to the live session, never to the saved document or undo history.
const surface=cm.getWrapperElement().parentElement;
function readCursor(){
  return {path:current.active,index:cm.indexFromPos(cm.getCursor())};
}
const peerColors=['#95adff','#ff8a32','#48e4dc','#fa91ca'];
const markers=[0,1,2].map(index=>{
  const caret=element('span',undefined,'pairCaret');
  caret.setAttribute('aria-hidden','true');
  caret.hidden=true;surface.append(caret);
  const jump=button('',()=>{
    const pos=pair?.locate(index);
    if(!pos||!pairAllowed())return;
    reveal(pos.path);open(pos.path);
    cm.scrollIntoView(cm.posFromIndex(pos.index),60);
  },'pairJump','Vai al cursore del compagno');
  jump.hidden=true;

  $('pairBadge').parentElement.insertBefore(jump,$('projectSave'));
  return {caret,drawCursor,positionCaret};
  function drawCursor(){
    const pos=paired&&pairAllowed()&&$('pairBadge').classList.contains('connected')&&pair.locate(index);
    const path=pos?.path;
    for(const node of $('workspace').querySelectorAll('#tabs .tab, #tree .node')){
      const active=!!path&&node.dataset.path===path;
      const key='peer'+index;
      node.classList.toggle(key,active);
      if(active)node.style.setProperty('--'+key,peerColors[pos.slot]);
      else node.style.removeProperty('--'+key);
      node.classList.toggle('pairHere',node.matches('.peer0,.peer1,.peer2'));
    }
    jump.hidden=!path;
    if(!path){delete caret.dataset.nick;caret.classList.remove('hovered');jump.textContent='';jump.title='';jump.removeAttribute('aria-label');}
    if(path){
      for(const el of [caret,jump])el.style.setProperty('--peer',peerColors[pos.slot]);
      caret.dataset.nick=pos.nick;
      jump.textContent=pos.nick+' · '+base(path);
      jump.title='Vai al cursore di '+pos.nick+' · '+path;
      jump.setAttribute('aria-label',jump.title);
    }
    positionCaret();
  }
  function positionCaret(){
    const pos=!jump.hidden&&pair?.locate(index);
    if(!pos||pos.path!==current.active||!pairAllowed()){caret.hidden=true;return;}
    const at=cm.posFromIndex(pos.index);
    const box=cm.cursorCoords(at,'window'),frame=surface.getBoundingClientRect();
    const left=cm.getWrapperElement().querySelector('.CodeMirror-gutters').getBoundingClientRect().right;
    caret.hidden=box.left<Math.max(left,frame.left)-1||box.left>frame.right||box.bottom<=frame.top||box.top>=frame.bottom;
    if(caret.hidden)return;
    if(caret.style.left!==(box.left-frame.left)+'px'||caret.style.top!==(box.top-frame.top)+'px')caret.classList.remove('hovered');
    caret.classList.toggle('nearRight',frame.right-box.left<160);
    caret.classList.toggle('below',box.top-frame.top<28);
    caret.style.left=(box.left-frame.left)+'px';
    caret.style.top=(box.top-frame.top)+'px';
    caret.style.height=(box.bottom-box.top)+'px';
  }
});
function drawCursor(){for(const marker of markers)marker.drawCursor();}
function positionCaret(){for(const marker of markers)marker.positionCaret();}
function hoverPeer(event){
  for(const {caret} of markers){
    if(caret.hidden)continue;
    const r=caret.getBoundingClientRect();
    caret.classList.toggle('hovered',event.type==='pointermove'&&
      Math.abs(event.clientX-r.left-1)<=6&&event.clientY>=r.top-4&&event.clientY<=r.bottom);
  }
}
surface.addEventListener('pointermove',hoverPeer);
surface.addEventListener('pointerleave',hoverPeer);
cm.on('scroll',positionCaret);
cm.on('update',positionCaret);
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const pairDialog=$('pairDialog');
if(typeof selectPopup.showPopover==='function')enhanceExamSelect($('pairCapacity'));
const resumeKey='examlab.free.resume.v1';
let original=false;
const pauseButton=button('Esci e rientra',pauseSession,'pausePair','Lascia temporaneamente la sessione');
$('pairLeave').before(pauseButton);
function storeSession(info){
  try{
    sessionStorage.setItem(resumeKey,JSON.stringify({...info,engine,project:current.historyId,saved:Date.now()}));
    return true;
  }catch{warning('Rientro automatico non disponibile. Esporta lo ZIP.');return false;}
}
function pauseSession(){
  if(!pair)return;
  if(dirty)save();
  if(!pair.checkpoint())return;
  pair.stop('','pause');
  pairDialog.close();
  $('pairBadge').hidden=false;
  $('pairBadge').textContent='Rientra';
  $('pairBadge').title='Rientra nella sessione';
}
function resumeSession(){
  if(pair||!pairAllowed()||active)return false;
  const data=readLabSession();
  if(!data||data.engine!==engine||data.project!==current.historyId)return false;
  beginPair(data.self===0,data);
  return !!pair;
}
window.addEventListener('pagehide',()=>{
  if(!pair)return;
  if(dirty)save();
  pair.stop('','pause');
});
window.addEventListener('pageshow',e=>{if(e.persisted)resumeSession();});

let rosterKey='';
function renderRoster(members,self,leader){
  const key=JSON.stringify([self,leader,members.map(({slot,nick,online,occupied})=>[slot,nick,online,occupied])]);
  if(key===rosterKey)return;
  rosterKey=key;
  $('pairCount').textContent=members.length?members.filter(m=>m.online).length+' / '+members.length:'';
  $('pairRoster').replaceChildren(...members.map(({slot,nick,online,occupied})=>{
    const row=element('div',undefined,'pairPerson');
    row.style.setProperty('--peer',peerColors[slot]);
    row.classList.toggle('online',online);
    const check=element('span',online?'✓':'','pairCheck');
    check.setAttribute('aria-label',online?'Connesso':'In attesa');
    row.append(check,element('strong',nick),element('small',!online?(occupied?'Assente':'In attesa'):slot===leader?(slot===0?'Creatore':'Sostituto'):slot===self?'Tu':'Online'));
    if(self===leader&&slot!==self&&slot!==0){
      const title=occupied?'Rimuovi '+nick:'Annulla invito per '+nick;
      const remove=button('−',()=>{
        if(occupied&&!remove.classList.contains('confirm')){
          remove.classList.add('confirm');
          remove.textContent='Rimuovi';
          remove.setAttribute('aria-label','Conferma rimozione di '+nick);
          remove.focus();
          return;
        }
        if(row.isConnected&&pairAllowed())pair?.remove(slot,occupied);
      },'pairRemove',title);
      remove.onblur=()=>{
        remove.classList.remove('confirm');
        remove.textContent='−';
        remove.setAttribute('aria-label',title);
      };
      row.append(remove);
    }
    return row;
  }));
}
function pairAllowed(){return mounted&&!examCtx&&projectMode===engine&&['py','java'].includes(engine);}
function pairState(label){
  $('pairStatus').textContent=label;
  $('pairStatus').classList.toggle('redundant',['In attesa','In coppia','In tre','In quattro'].includes(label));
  $('pairBadge').textContent=label;
  $('pairBadge').hidden=!pair;
  $('pairBadge').classList.toggle('connected',['In coppia','In tre','In quattro'].includes(label));
  $('pairStart').hidden=!!pair;
  $('pairLive').hidden=!pair;
  $('pairInvite').hidden=!pair||!$('pairCode').value;
  for(const id of ['projects','newProject','manage'])$(id).disabled=!!pair;
  drawCursor();
  syncExamSelects();
  window.syncShareResultButton?.();
}
function showPair(){
  if(!pairAllowed())return;
  closeEditorExtras();
  $('pairName').textContent=current.name;
  $('pairEngine').textContent=engine==='py'?'Python':'Java';
  if(!pair&&resumeSession())return;
  if(!pair)pairState($('pairBadge').hidden?'':$('pairBadge').title);
  pairDialog.showModal();
}
function detachPair(){
  if(original&&pair)pair.stop('','pause');
  else leavePair();
}
function leavePair(){
  pair?.stop('',original?'end':'leave');
  pairDialog.close();
  $('pairBadge').hidden=true;
  $('pairInput').value='';
}
function receivePair({files,main,name,order,moves},first){
  if(!pairAllowed()||!pair)return;
  valid(name);
  for(const path of Object.keys(files)){
    const parts=path.split('/');
    if(parts.length>64||path.length>1024)throw Error();
    parts.forEach(valid);
    if(parent(path)&&files[parent(path)]!==null)throw Error();
  }
  const file=p=>Object.hasOwn(files,p)&&typeof files[p]==='string';
  if(!file(main))main='';
  applying=true;
  try{
    if(first){
      const prefix=name+' · coppia';
      let title=prefix,n=2;
      while(state.list.some(p=>p.name.toLowerCase()===title.toLowerCase()))title=prefix+' '+n++;
      const copy=project(title,files,main);
      copy.order=order;
      state.list.push(copy);switchTo(state.list.length-1);
      resetTerminal();status('Pronto');
      $('pairName').textContent=title;
      return;
    }
    const structure=current.main!==main||JSON.stringify(order)!==JSON.stringify(current.order)||
      Object.keys(files).length!==Object.keys(current.files).length||[...moves].some(([a,b])=>a!==b);
    const previous=new Map(docs);
    docs.clear();
    for(const [old,doc] of previous){
      const path=moves.get(old);
      if(!file(path)||language(old)[1]!==language(path)[1])continue;
      docs.set(path,doc);
      const before=doc.getValue();
      if(before!==files[path]){
        const [start,end,insert]=pairDiff(before,files[path]);
        doc.replaceRange(insert,doc.posFromIndex(start),doc.posFromIndex(end),'peer');
        // A native undo must never revert the partner's edit.
        doc.clearHistory();
      }
    }
    current.files=files;current.main=main;current.order=order;
    if(structure){
      current.tabs=current.tabs.map(p=>moves.get(p)).filter(file);
      current.closed=current.closed.map(p=>moves.get(p)).filter(p=>files[p]===null);
      current.active=moves.get(current.active)||current.tabs[0]||'';
      render();
    }else changed();
  }finally{applying=false;}
}
function beginPair(host,resume=null){
  if(!pairAllowed()||pair)return;
  if(active)return pairState('Attendi la fine dell’esecuzione.');
  if(!crypto.subtle||!crypto.randomUUID||!cloudConfig.url||!cloudConfig.publishableKey||!window.ExamPair)
    return pairState('Collabora richiede HTTPS o localhost e la configurazione cloud.');
  const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>alphabet[b%32]).join('');
  const code=resume?(resume.code||newCode()):host?newCode():$('pairInput').value.toUpperCase().replace(/[\s-]/g,'');
  if(code.length!==16||[...code].some(c=>!alphabet.includes(c)))return pairState('Controlla i 16 caratteri del codice.');
  if(host&&!resume&&new TextEncoder().encode(JSON.stringify(current.files)).length>550000)
    return pairState('Per collaborare scegli un progetto più piccolo, entro 550 kB.');
  $('pairCode').value=host?code.match(/.{4}/g).join('-'):'';
  $('pairInput').value='';
  let first=!host&&!resume;
  original=host;
  pauseButton.hidden=!host;
  $('pairBadge').title='Gestisci collaborazione';
  pairDialog.oncancel=e=>{if(pair&&first){e.preventDefault();leavePair();}};
  const capacity=Number($('pairCapacity').value);
  $('pairBack').hidden=!host&&!resume;
  $('pairLeave').textContent=host?'Termina collaborazione':'Esci dalla sessione';
  $('pairAdd').hidden=true;
  pair=startPair({host,capacity,newCode,resume,store:storeSession,notice:warning,nick:$('pairNick').value.trim(),code,engine,config:cloudConfig,readCursor,drawCursor,
    receive(data){receivePair(data,first);first=false;},
    progress(label,count,invite,members,self,canInvite,leader){
      pauseButton.hidden=self===null;
      $('pairLeave').textContent=original?'Termina per tutti':'Esci dalla sessione';
      renderRoster(members,self,leader);
      $('pairAdd').hidden=!canInvite;
      const formatted=invite?invite.match(/.{4}/g).join('-'):'';
      if($('pairCode').value!==formatted){
        $('pairCode').value=formatted;
        $('pairCopy').textContent='Copia';
      }
      $('pairInvite').hidden=!$('pairCode').value;
      if(!count)paired=false;
      if(['In coppia','In tre','In quattro'].includes(label)){
        paired=true;$('pairClose').hidden=false;
        if(!host&&$('pairBack').hidden){
          $('pairBack').hidden=false;
          $('pairName').textContent=current.name;
          pairDialog.close();
        }
      }
      if($('pairStatus').textContent!==label)pairState(label);
    },
    result(text){
      if(!pairAllowed()||!paired)return;
      if(active){$('pairOutput').textContent=text;$('pairOutput').hidden=false;return;}
      setTerminalVisible(true);resetTerminal();log(text,'out');status('Dal compagno');
    },
    ended(reason,mode){
      if(mode!=='pause')try{sessionStorage.removeItem(resumeKey);}catch{}
      pair=null;paired=false;$('pairClose').hidden=false;$('pairCode').value='';$('pairCopy').textContent='Copia';
      renderRoster([]);
      $('pairNick').value='';
      pairState(reason);
      if(reason&&pairAllowed()&&!pairDialog.open){$('pairBadge').hidden=false;$('pairBadge').textContent='Sessione terminata';$('pairBadge').title=reason;}
    }
  });
  $('pairClose').hidden=!host&&!resume;
  pairState('Connessione…');
  if(host||resume)pair.sync(current);
}
$('pairButton').onclick=showPair;
$('pairBadge').onclick=()=>{if(!resumeSession())showPair();};
$('pairBack').onclick=$('pairClose').onclick=()=>pairDialog.close();
$('pairCreate').onclick=()=>beginPair(true);
$('pairJoin').onsubmit=e=>{e.preventDefault();beginPair(false);};
$('pairLeave').onclick=leavePair;
$('pairAdd').onclick=()=>{if(pairAllowed())pair?.invite();};
$('pairCopy').onclick=async()=>{
  $('pairCode').select();
  try{await navigator.clipboard.writeText($('pairCode').value);$('pairCopy').textContent='Copiato';}
  catch{$('pairCopy').textContent='Ctrl/⌘ + C';}
};

return {activeFile:()=>current.active,projectId:()=>current,openProblem(path){reveal(path);open(path);},pinIdentity:(path=current.active)=>[examCtx?'':current.historyId||current.name,path],session:()=>paired?pair:null,snapshot:()=>({main:current.main,files:{...current.files}}),activate,importProject,chooseDownload,detach(){detachPair();if(dirty)save();mounted=false;}};
}
