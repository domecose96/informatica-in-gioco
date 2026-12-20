'use strict';
// SQL in Exam Lab. Ogni database è un Worker con SQLite (sql.js) che resta acceso finché la
// pagina è aperta: le tabelle create restano tra un'esecuzione e l'altra. Nell'editor libero
// la barra a sinistra gestisce i database (come i progetti Java) e le loro tabelle (come i
// file); nelle verifiche c'è un solo database, creato dallo script del docente (exam.sqlSetup).
// Niente viene salvato nel browser.
const sqlStarter=`-- Il database resta finché la pagina è aperta: le tabelle create
-- restano anche se cancelli queste righe. Le trovi nella barra a sinistra.
-- Per eseguire solo alcune istruzioni, selezionale e premi Esegui.
CREATE TABLE studenti (
    id INTEGER PRIMARY KEY,
    nome TEXT NOT NULL,
    classe TEXT,
    media REAL
);

INSERT INTO studenti (nome, classe, media) VALUES
    ('Anna', '3A', 7.5),
    ('Luca', '3B', 6.8),
    ('Sara', '3A', 8.2);

SELECT nome, media
FROM studenti
WHERE classe = '3A'
ORDER BY media DESC;
`;
const sqlSetupLimit=200000,sqlImportLimit=20000000,sqlShownRows=500,sqlPageRows=100;
const sqlEngineBase=()=>new URL('vendor/sqljs/',location.href).href;

// ---------------------------------------------------------------- Worker
function sqlWorkerMain(){
  let SQL=null,db=null;
  const lineAt=(text,index)=>text.slice(0,index).split('\n').length;
  const colAt=(text,index)=>index-text.lastIndexOf('\n',index-1);
  const quote=name=>'"'+String(name).replaceAll('"','""')+'"';
  const shown=value=>value instanceof Uint8Array?'[BLOB '+value.length+' byte]':value;
  const literal=value=>value===null||value===undefined?'NULL':typeof value==='number'?String(value):
    value instanceof Uint8Array?"X'"+Array.from(value,b=>b.toString(16).padStart(2,'0')).join('')+"'":"'"+String(value).replaceAll("'","''")+"'";
  function skipBlank(text,index){
    for(;;){
      const m=/^(?:\s+|--[^\n]*|\/\*[\s\S]*?\*\/)/.exec(text.slice(index));
      if(!m)return index;
      index+=m[0].length;
    }
  }
  const rowsOf=(target,query,params)=>target.exec(query,params)[0]?.values||[];
  function open(bytes){
    try{db?.close();}catch{}
    db=new SQL.Database(bytes||undefined);
    db.exec('PRAGMA foreign_keys = ON');
  }
  function columnsOf(target,name){
    return rowsOf(target,'PRAGMA table_info('+quote(name)+')').map(r=>({name:r[1],type:r[2]||'',notnull:!!r[3],dflt:r[4],pk:r[5]}));
  }
  function foreignKeys(target,name){
    return rowsOf(target,'PRAGMA foreign_key_list('+quote(name)+')').map(r=>({table:r[2],from:r[3],to:r[4]}));
  }
  function schema(){
    const out=[];
    for(const [name,type] of rowsOf(db,"SELECT name,type FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY type,name COLLATE NOCASE")){
      const columns=columnsOf(db,name),fks=type==='table'?foreignKeys(db,name):[];
      for(const column of columns){
        const fk=fks.find(f=>f.from===column.name);
        if(fk)column.fk=fk.table+(fk.to?'.'+fk.to:'');
      }
      let rows=null;
      if(type==='table')try{rows=rowsOf(db,'SELECT count(*) FROM '+quote(name))[0][0];}catch{}
      out.push({name,type,columns,rows});
    }
    return out;
  }
  // Esegue le istruzioni una alla volta; onResult riceve ogni risultato.
  function execute(target,code,onResult,maxRows){
    let pos=0,count=0,current=-1,error=null;
    try{
      for(const statement of target.iterateStatements(code)){
        const text=statement.getSQL(),found=code.indexOf(text,pos);
        current=skipBlank(code,found<0?pos:found);
        pos=(found<0?pos:found)+text.length;
        count++;
        const started=performance.now(),columns=statement.getColumnNames(),rows=[];
        let total=0;
        while(statement.step()){total++;if(rows.length<maxRows)rows.push(statement.get().map(shown));}
        const verb=(/^(\w+)/.exec(code.slice(current))?.[1]||'').toUpperCase();
        const object=(/^\w+\s+(?:(?:temp|temporary|unique)\s+)?(\w+)/i.exec(code.slice(current))?.[1]||'').toUpperCase();
        onResult?.({line:lineAt(code,current),verb,object,columns,rows,total,
          changes:['INSERT','UPDATE','DELETE','REPLACE'].includes(verb)?target.getRowsModified():null,
          ms:performance.now()-started});
        current=-1;
      }
    }catch(e){
      const at=current>=0?current:skipBlank(code,pos);
      error={line:lineAt(code,at),col:colAt(code,at),message:String(e?.message||e).replace(/^Error: /,'')};
    }
    return {count,error};
  }
  const actions={
    async open(d){
      if(!SQL){importScripts(d.base+'sql-wasm.js');SQL=await initSqlJs({locateFile:file=>d.base+file});}
      open(d.bytes);
      const result=d.setup?execute(db,d.setup,null,0):{count:0,error:null};
      return {schema:schema(),error:result.error};
    },
    run(d,id){
      // Copia di sicurezza: se l'esecuzione viene fermata il database torna così.
      const bytes=db.export();
      db.exec('PRAGMA foreign_keys = ON');
      let target=db;
      if(d.check){target=new SQL.Database(bytes);target.exec('PRAGMA foreign_keys = ON');}
      postMessage({id,type:'snapshot',bytes:d.check?bytes.slice():bytes},d.check?[]:[bytes.buffer]);
      const started=performance.now();
      try{
        const result=execute(target,d.code,d.check?null:item=>postMessage({id,type:'result',...item}),d.maxRows);
        return {...result,ms:performance.now()-started,schema:schema()};
      }finally{
        if(target!==db)target.close();
      }
    },
    exec(d){const result=execute(db,d.code,null,0);return {error:result.error,schema:schema()};},
    schema(){return {schema:schema()};},
    browse(d){
      const total=rowsOf(db,'SELECT count(*) FROM '+quote(d.table))[0][0];
      const result=db.exec('SELECT * FROM '+quote(d.table)+' LIMIT ? OFFSET ?',[d.limit|0,d.offset|0])[0];
      return {total,columns:result?.columns||columnsOf(db,d.table).map(c=>c.name),rows:(result?.values||[]).map(row=>row.map(shown))};
    },
    structure(d){
      const columns=columnsOf(db,d.table),fks=foreignKeys(db,d.table);
      const indexes=rowsOf(db,'PRAGMA index_list('+quote(d.table)+')').map(r=>({name:r[1],unique:!!r[2],origin:r[3],
        columns:rowsOf(db,'PRAGMA index_info('+quote(r[1])+')').map(c=>c[2])}));
      const sql=rowsOf(db,'SELECT type,sql FROM sqlite_master WHERE name=?',[d.table])[0]||[];
      return {columns,fks,indexes,type:sql[0],sql:sql[1]||''};
    },
    dump(){
      const lines=['-- Database esportato da Exam Lab (SQLite)','PRAGMA foreign_keys = OFF;','BEGIN TRANSACTION;'];
      const items=rowsOf(db,"SELECT type,name,sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' ORDER BY rowid");
      for(const [type,name,sql] of items){
        if(type!=='table')continue;
        lines.push('',sql+';');
        for(const row of rowsOf(db,'SELECT * FROM '+quote(name)))lines.push('INSERT INTO '+quote(name)+' VALUES ('+row.map(literal).join(', ')+');');
      }
      for(const [type,,sql] of items)if(type!=='table')lines.push('',sql+';');
      lines.push('','COMMIT;','PRAGMA foreign_keys = ON;');
      return {text:lines.join('\n')+'\n'};
    },
    bytes(){
      const bytes=db.export();
      db.exec('PRAGMA foreign_keys = ON');
      return {bytes};
    },
  };
  self.onmessage=async({data:d})=>{
    try{
      const result=await actions[d.op](d,d.id);
      postMessage({id:d.id,type:'reply',...result});
    }catch(e){
      postMessage({id:d.id,type:'fail',message:String(e?.message||e).replace(/^Error: /,'')});
    }
  };
}
let sqlWorkerURL=null;
class SqlDatabase{
  constructor(name){
    this.name=name;this.schema=[];this.snapshot=null;this.worker=null;this.pending=new Map();this.seq=0;this.ready=null;this.init={};
  }
  start(init=this.init){
    this.kill();
    this.init=init;
    sqlWorkerURL??=URL.createObjectURL(new Blob(['('+sqlWorkerMain.toString()+')()'],{type:'text/javascript'}));
    const thread=this.worker=new Worker(sqlWorkerURL);
    thread.onmessage=({data:d})=>{
      const waiting=this.pending.get(d?.id);
      if(!waiting||thread!==this.worker)return;
      if(d.type==='snapshot'){this.snapshot=d.bytes;return;}
      if(d.type==='result'){waiting.onEvent?.(d);return;}
      this.pending.delete(d.id);
      if(d.type==='fail')waiting.reject(new Error(d.message));
      else{if(Array.isArray(d.schema))this.schema=d.schema;waiting.resolve(d);}
    };
    thread.onerror=e=>{
      e.preventDefault?.();
      if(thread!==this.worker)return;
      for(const waiting of this.pending.values())waiting.reject(new Error(e.message||'SQLite non si è avviato'));
      this.pending.clear();
    };
    this.ready=this.call('open',{base:sqlEngineBase(),...init});
    this.ready.catch(()=>{});
    return this.ready;
  }
  call(op,data={},onEvent){
    if(!this.worker)return Promise.reject(new Error('Database chiuso'));
    const id=++this.seq;
    return new Promise((resolve,reject)=>{
      this.pending.set(id,{resolve,reject,onEvent});
      this.worker.postMessage({...data,id,op});
    });
  }
  kill(){
    this.worker?.terminate();
    this.worker=null;
    for(const waiting of this.pending.values())waiting.reject(Object.assign(new Error('Interrotto'),{stopped:true}));
    this.pending.clear();
  }
  // Dopo uno Stop: riparte dalla copia presa prima dell'esecuzione.
  restore(){return this.start(this.snapshot?{bytes:this.snapshot}:this.init);}
}

// ---------------------------------------------------------------- Stato
const sql={free:[],current:null,exam:null,examOwner:null,running:null,view:'results',table:null,offset:0,expanded:new Set(),built:false,counter:0};
const sqlActive=()=>typeof lang!=='undefined'&&lang==='sql'&&!projectMode;
const sqlDb=()=>examCtx?sql.exam:sql.current;
function sqlSetup(){return examCtx?.session?.exam?.lang==='sql'?String(examCtx.session.exam.sqlSetup||''):'';}
function sqlEl(tag,props={},...children){
  const node=document.createElement(tag);
  for(const [key,value] of Object.entries(props)){
    if(value===undefined||value===null||value===false)continue;
    if(key==='text')node.textContent=value;
    else if(key==='class')node.className=value;
    else if(key.startsWith('on'))node.addEventListener(key.slice(2),value);
    else if(key in node&&typeof value!=='string')node[key]=value;
    else node.setAttribute(key,value===true?'':value);
  }
  node.append(...children.flat().filter(child=>child!==null&&child!==undefined&&child!==false));
  return node;
}
const sqlRows=n=>n===1?'1 riga':n+' righe';
const sqlIcon={
  db:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8v-13M4.5 12c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8"/></svg>',
  table:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10"/></svg>',
  view:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>',
  upload:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5"/></svg>',
  download:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>',
  newTable:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 19.5H5.5a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2V12M3.5 9.5h17M9.5 9.5v10M18 15v6M15 18h6"/></svg>',
  newDb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="10.5" cy="5.5" rx="7" ry="2.6"/><path d="M3.5 5.5v12c0 1.4 3.1 2.6 7 2.6M17.5 5.5V11M3.5 11.5c0 1.4 3.1 2.6 7 2.6M18 15v6M15 18h6"/></svg>',
  menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
  chevron:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
};
function sqlSvg(name){const span=document.createElement('span');span.className='sqlSvg';span.innerHTML=sqlIcon[name];return span;}

// ---------------------------------------------------------------- Interfaccia
function sqlBuild(){
  if(sql.built||!$('codePane')||!$('terminalPane'))return;
  sql.built=true;
  const side=sqlEl('aside',{id:'sqlSide','aria-label':'Database e tabelle'},
    sqlEl('div',{class:'section'},sqlEl('span',{id:'sqlDbTitle',text:'DATABASE LOCALI'}),sqlEl('button',{id:'sqlNewDb',type:'button',title:'Nuovo database','aria-label':'Nuovo database',text:'＋',onclick:sqlNewDatabase})),
    sqlEl('div',{class:'row'},sqlEl('select',{id:'sqlDbs','aria-label':'Scegli database',onchange:e=>sqlSwitch(e.target.value)}),
      sqlEl('button',{id:'sqlManage',type:'button',title:'Gestisci database','aria-label':'Gestisci database',text:'•••',onclick:e=>sqlDatabaseMenu(e.currentTarget)}),
      sqlEl('button',{id:'sqlReset',type:'button',title:'Riporta il database com\'era all\'inizio della verifica',text:'Ripristina',onclick:sqlResetDatabase})),
    sqlEl('div',{class:'row section'},'TABELLE',sqlEl('span',{id:'sqlCount'}),sqlEl('button',{id:'sqlNewTable',type:'button',title:'Nuova tabella: scrive CREATE TABLE nell\'editor','aria-label':'Nuova tabella',onclick:sqlNewTable},sqlSvg('newTable')),
      sqlEl('button',{id:'sqlNewDb2',type:'button',title:'Nuovo database','aria-label':'Nuovo database',onclick:sqlNewDatabase},sqlSvg('newDb'))),
    sqlEl('div',{id:'sqlTree',role:'tree'}),
    sqlEl('div',{class:'transfers'},
      sqlEl('button',{id:'sqlImport',type:'button',title:'Importa un database o uno script',onclick:e=>sqlImportMenu(e.currentTarget)},sqlSvg('upload'),'Importa'),
      sqlEl('button',{id:'sqlExport',type:'button',title:'Scarica il database o lo script',onclick:e=>sqlDownloadMenu(e.currentTarget)},sqlSvg('download'),'Scarica'),
      sqlEl('input',{id:'sqlFile',type:'file',accept:'.sql,.db,.sqlite,.sqlite3,.txt',hidden:true,tabindex:'-1',onchange:sqlImportFile})));
  $('codePane').prepend(side);
  const toggle=sqlEl('button',{id:'sqlToggle',type:'button',title:'Database e tabelle','aria-label':'Mostra o nascondi database e tabelle',
    onclick:()=>{const pane=$('codePane');pane.classList.toggle(pane.clientWidth<575?'sqlSideOpen':'sqlSideClosed');cm?.refresh();}},sqlSvg('menu'));
  $('codePane').querySelector(':scope>.bar')?.prepend(toggle);
  $('codePane').querySelector(':scope>.bar')?.after(sqlEl('div',{id:'sqlCrumb'}));
  const tabs=sqlEl('div',{class:'sqlTabs',role:'tablist'},
    ...[['results','Risultati'],['browse','Sfoglia'],['structure','Struttura']].map(([view,label])=>sqlEl('button',{type:'button',role:'tab','data-view':view,text:label,onclick:()=>sqlShowView(view)})));
  const panel=sqlEl('div',{id:'sqlPanel'},tabs,
    sqlEl('div',{id:'sqlResults',class:'sqlView',role:'tabpanel'}),
    sqlEl('div',{id:'sqlBrowse',class:'sqlView',role:'tabpanel',hidden:true}),
    sqlEl('div',{id:'sqlStructure',class:'sqlView',role:'tabpanel',hidden:true}));
  $('terminalPane').querySelector(':scope>.bar').after(panel);
  const menu=sqlEl('div',{id:'sqlMenu',role:'menu',hidden:true});
  const dialog=sqlEl('dialog',{id:'sqlDialog'},sqlEl('form',{method:'dialog'},
    sqlEl('h3',{id:'sqlDialogTitle'}),sqlEl('p',{id:'sqlDialogText'}),
    sqlEl('input',{id:'sqlDialogInput',type:'text',autocomplete:'off',spellcheck:'false',maxlength:'60'}),
    sqlEl('p',{id:'sqlDialogError',role:'alert'}),
    sqlEl('div',{class:'sqlDialogTools'},sqlEl('button',{type:'button',id:'sqlDialogCancel',text:'Annulla'}),sqlEl('button',{type:'submit',id:'sqlDialogOk',class:'primary',text:'OK'}))));
  $('editorApp').append(menu,dialog);
  document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!e.target.closest('#sqlMenu'))menu.hidden=true;},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.hidden=true;});
  $('clear')?.addEventListener('click',()=>{if(sqlActive()&&!sql.running)$('sqlResults').replaceChildren(sqlEmptyResults());});
  $('codePane').querySelector('.edit')?.addEventListener('pointerdown',()=>$('codePane').classList.remove('sqlSideOpen'));
  $('sqlResults').append(sqlEmptyResults());
}
function sqlEmptyResults(){
  return sqlEl('div',{class:'sqlEmpty'},sqlEl('strong',{text:'Nessun risultato'}),
    sqlEl('span',{text:'Premi Esegui: qui compare il risultato di ogni istruzione. Se selezioni alcune righe, viene eseguita solo la selezione.'}));
}
let sqlTerminalTitle=null;
function sqlSyncMode(){
  sqlBuild();
  if(!sql.built)return;
  const on=sqlActive();
  $('editorApp').classList.toggle('sqlMode',on);
  $('editorApp').classList.toggle('sqlExam',on&&!!examCtx);
  const title=$('terminalPane').querySelector(':scope>.bar>strong');
  if(title){sqlTerminalTitle??=title.textContent;title.textContent=on?'RISULTATI':sqlTerminalTitle;}
  if(!examCtx&&sql.exam){sql.exam.kill();sql.exam=null;sql.examOwner=null;}
  if(!on)return;
  if(examCtx){
    if(sql.examOwner!==examCtx){
      sql.exam?.kill();
      sql.examOwner=examCtx;
      sql.exam=new SqlDatabase('verifica');
      sql.table=null;sql.offset=0;
      $('sqlResults').replaceChildren(sqlEmptyResults());
      sqlStartDb(sql.exam,{setup:sqlSetup()});
    }
  }else if(!sql.free.length){
    sqlCreate('scuola');
  }
  sqlRender();
}
function sqlStartDb(db,init){
  db.start(init).then(d=>{
    if(d.error&&db===sql.exam)sqlNotice('Il database della verifica contiene un errore alla riga '+d.error.line+': '+sqlItalian(d.error.message)+'. Avvisa il docente.','error');
    else if(d.error)sqlNotice('Importazione: errore alla riga '+d.error.line+': '+sqlItalian(d.error.message)+'. Le istruzioni precedenti sono state eseguite.','error');
    if(db===sqlDb())sqlRender();
  },e=>{if(!e.stopped&&db===sqlDb()){sqlNotice('SQLite non si è avviato: '+e.message,'error');sqlRender();}});
  return db.ready;
}
function sqlCreate(name,init={}){
  const db=new SqlDatabase(name);
  sql.free.push(db);
  sql.current=db;
  sql.table=null;sql.offset=0;
  sqlStartDb(db,init);
  return db;
}
function sqlRender(){
  if(!sql.built||!sqlActive())return;
  const db=sqlDb(),exam=!!examCtx;
  const select=$('sqlDbs');
  select.replaceChildren(...(exam?[sql.exam]:sql.free).filter(Boolean).map((item,i)=>sqlEl('option',{value:String(i),text:item.name})));
  select.value=String(exam?0:sql.free.indexOf(sql.current));
  select.disabled=exam;
  for(const id of ['sqlNewDb','sqlNewDb2','sqlManage','sqlNewTable','sqlImport','sqlExport'])$(id).hidden=exam;
  $('sqlReset').hidden=!exam;
  $('sqlDbTitle').textContent=exam?'DATABASE DELLA VERIFICA':'DATABASE LOCALI';
  $('sqlReset').disabled=!!examCtx?.finished;
  const tables=db?.schema||[];
  $('sqlCount').textContent=tables.length?String(tables.length):'';
  const tree=$('sqlTree');
  if(!db?.worker&&!tables.length){tree.replaceChildren(sqlEl('p',{class:'sqlHint',text:'Database non disponibile.'}));}
  else if(!tables.length){
    tree.replaceChildren(sqlEl('p',{class:'sqlHint',text:exam?'Database vuoto: crea le tabelle con CREATE TABLE ed esegui.':'Nessuna tabella. Scrivi CREATE TABLE nell\'editor ed esegui: la tabella compare qui.'}));
  }else{
    tree.replaceChildren(...tables.map(table=>{
      const key=db.name+'\u0000'+table.name,open=sql.expanded.has(key);
      const node=sqlEl('div',{class:'node'+(sql.table===table.name?' active':''),role:'treeitem','aria-expanded':String(open)},
        sqlEl('button',{class:'filename',type:'button',title:'Apri '+table.name,onclick:()=>{if(open&&sql.table===table.name){sql.expanded.delete(key);sqlRender();}else{sql.expanded.add(key);sqlOpenTable(table.name,sql.view==='structure'?'structure':'browse');}}},
          sqlEl('span',{class:'branch',text:open?'⌄':'›'}),sqlSvg(table.type==='view'?'view':'table'),sqlEl('span',{class:'sqlLabel',text:table.name}),
          table.rows!==null?sqlEl('small',{text:String(table.rows),title:sqlRows(table.rows)}):null),
        sqlEl('button',{class:'more',type:'button',text:'•••',title:'Azioni sulla tabella','aria-label':'Azioni su '+table.name,onclick:e=>sqlTableMenu(e.currentTarget,table)}));
      if(!open)return node;
      return sqlEl('div',{class:'sqlGroup'},node,...table.columns.map(column=>sqlEl('div',{class:'node sqlColumn',title:[column.name,column.type,column.pk?'chiave primaria':'',column.fk?'→ '+column.fk:'',column.notnull?'NOT NULL':''].filter(Boolean).join(' · ')},
        sqlEl('span',{class:'sqlKey'+(column.pk?' pk':column.fk?' fk':''),text:column.pk?'PK':column.fk?'FK':''}),
        sqlEl('span',{class:'sqlColName',text:column.name}),sqlEl('span',{class:'sqlColType',text:column.type.toLowerCase()}))));
    }));
  }
  $('sqlCrumb').textContent=(exam?'Database della verifica':db?.name||'')+(typeof filename==='function'?' / '+filename():'');
  if(typeof syncExamSelects==='function')syncExamSelects();
  for(const button of document.querySelectorAll('#sqlPanel .sqlTabs button'))button.setAttribute('aria-selected',String(button.dataset.view===sql.view));
  for(const [view,id] of [['results','sqlResults'],['browse','sqlBrowse'],['structure','sqlStructure']])$(id).hidden=sql.view!==view;
}
function sqlNotice(text,kind='info'){
  sqlShowView('results',false);
  $('sqlResults').querySelector('.sqlEmpty')?.remove();
  $('sqlResults').prepend(sqlEl('div',{class:'sqlCard sqlNotice '+kind},sqlEl('div',{class:'sqlCardBody',text})));
}

// ---------------------------------------------------------------- Dialoghi e menu
function sqlAsk({title,text='',value=null,ok='OK',danger=false,check}){
  const dialog=$('sqlDialog'),input=$('sqlDialogInput'),error=$('sqlDialogError');
  $('sqlDialogTitle').textContent=title;
  $('sqlDialogText').textContent=text;
  $('sqlDialogText').hidden=!text;
  input.hidden=value===null;
  input.value=value??'';
  error.textContent='';
  $('sqlDialogOk').textContent=ok;
  $('sqlDialogOk').classList.toggle('danger',danger);
  return new Promise(resolve=>{
    const form=dialog.querySelector('form');
    const done=result=>{form.onsubmit=null;$('sqlDialogCancel').onclick=null;dialog.onclose=null;if(dialog.open)dialog.close();resolve(result);};
    form.onsubmit=e=>{
      e.preventDefault();
      const answer=value===null?true:input.value.trim();
      const problem=check?.(answer);
      if(problem){error.textContent=problem;input.focus();return;}
      done(answer);
    };
    $('sqlDialogCancel').onclick=()=>done(null);
    dialog.onclose=()=>done(null);
    dialog.showModal();
    if(value!==null){input.focus();input.select();}
  });
}
function sqlMenu(anchor,items){
  const menu=$('sqlMenu');
  menu.replaceChildren(...items.filter(Boolean).map(([label,action,danger])=>sqlEl('button',{type:'button',role:'menuitem',class:danger?'danger':'',text:label,onclick:()=>{menu.hidden=true;action();}})));
  menu.hidden=false;
  const box=anchor.getBoundingClientRect(),width=menu.offsetWidth,height=menu.offsetHeight;
  menu.style.left=Math.max(8,Math.min(innerWidth-width-8,box.right-width))+'px';
  menu.style.top=(box.bottom+height+8>innerHeight?Math.max(8,box.top-height-4):box.bottom+4)+'px';
  menu.querySelector('button')?.focus();
}
function sqlNameProblem(name,others){
  if(!name)return 'Scrivi un nome.';
  if(name.length>40)return 'Usa al massimo 40 caratteri.';
  if(others.some(db=>db.name.toLowerCase()===name.toLowerCase()))return 'Esiste già un database con questo nome.';
  return '';
}
async function sqlNewDatabase(){
  if(sql.running||examCtx)return;
  let n=sql.free.length+1;
  while(sql.free.some(db=>db.name==='database'+n))n++;
  const name=await sqlAsk({title:'Nuovo database',text:'Il database resta finché la pagina è aperta. Per conservarlo usa Esporta .sql.',value:'database'+n,ok:'Crea',check:value=>sqlNameProblem(value,sql.free)});
  if(!name)return;
  sqlCreate(name);
  sqlRender();
}
function sqlSwitch(index){
  const db=sql.free[Number(index)];
  if(!db||sql.running||examCtx){sqlRender();return;}
  sql.current=db;sql.table=null;sql.offset=0;
  sqlRender();
  if(sql.view!=='results')sqlShowView(sql.view);
}
function sqlDatabaseMenu(anchor){
  const db=sql.current;
  if(!db||sql.running)return;
  sqlMenu(anchor,[
    ['Rinomina',async()=>{
      const name=await sqlAsk({title:'Rinomina database',value:db.name,ok:'Rinomina',check:value=>sqlNameProblem(value,sql.free.filter(item=>item!==db))});
      if(name){db.name=name;sqlRender();}
    }],
    ['Azzera database',async()=>{
      if(!await sqlAsk({title:'Azzerare '+db.name+'?',text:'Tutte le tabelle e i dati di questo database vengono cancellati.',ok:'Azzera',danger:true}))return;
      db.snapshot=null;
      sql.table=null;
      await sqlStartDb(db,{}).catch(()=>{});
      sqlRender();
      if(sql.view!=='results')sqlShowView(sql.view);
    },true],
    ['Elimina database',async()=>{
      if(!await sqlAsk({title:'Eliminare '+db.name+'?',text:'Il database e i suoi dati vengono cancellati. L\'operazione non si può annullare.',ok:'Elimina',danger:true}))return;
      db.kill();
      sql.free.splice(sql.free.indexOf(db),1);
      if(!sql.free.length)sqlCreate('database1');
      sql.current=sql.free[Math.max(0,sql.free.length-1)];
      sql.table=null;
      sqlRender();
      if(sql.view!=='results')sqlShowView(sql.view);
    },true],
  ]);
}
function sqlImportMenu(anchor){
  if(sql.running||examCtx)return;
  sqlMenu(anchor,[
    ['Database da file (.sql, .db, .sqlite)',()=>{$('sqlFile').value='';$('sqlFile').click();}],
    ['Script nell\'editor (.sql)',()=>$('loadSource').click()],
  ]);
}
function sqlDownloadMenu(anchor){
  const db=sql.current;
  if(!db||sql.running||examCtx)return;
  sqlMenu(anchor,[
    ['Database '+db.name+' (.sql)',sqlExport],
    ['Database '+db.name+' (.sqlite)',async()=>{
      try{const d=await db.call('bytes');sqlDownload(db.name+'.sqlite',d.bytes,'application/vnd.sqlite3');}
      catch(e){sqlNotice('Download non riuscito: '+e.message,'error');}
    }],
    ['Script dell\'editor ('+(typeof filename==='function'?filename():'main.sql')+')',()=>$('downloadSource').click()],
  ]);
}
function sqlTableMenu(anchor,table){
  if(sql.running)return;
  const name=sqlIdent(table.name),exam=!!examCtx,isView=table.type==='view';
  sqlMenu(anchor,[
    ['Sfoglia i dati',()=>sqlOpenTable(table.name,'browse')],
    ['Struttura',()=>sqlOpenTable(table.name,'structure')],
    !(exam&&examCtx.finished)&&['Scrivi SELECT nell\'editor',()=>sqlInsertText('SELECT '+table.columns.map(c=>sqlIdent(c.name)).join(', ')+'\nFROM '+name+';\n')],
    !exam&&!isView&&['Svuota tabella',()=>sqlDangerous('Svuotare '+table.name+'?','Tutte le righe vengono cancellate, la tabella resta.','Svuota','DELETE FROM '+name+';')],
    !exam&&['Elimina '+(isView?'vista':'tabella'),()=>sqlDangerous('Eliminare '+table.name+'?','La '+(isView?'vista':'tabella')+' e i suoi dati vengono cancellati.','Elimina',(isView?'DROP VIEW ':'DROP TABLE ')+name+';'),true],
  ]);
}
async function sqlDangerous(title,text,ok,code){
  if(!await sqlAsk({title,text,ok,danger:true}))return;
  const db=sqlDb();
  try{
    const d=await db.call('exec',{code});
    if(d.error)sqlNotice(sqlItalian(d.error.message),'error');
    else sqlNotice('Eseguito: '+code,'ok');
  }catch(e){sqlNotice(e.message,'error');}
  if(!db.schema.some(t=>t.name===sql.table))sql.table=null;
  sqlRender();
}
const sqlIdent=name=>/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)&&!sqlKeywords.includes(name.toUpperCase())?name:'"'+String(name).replaceAll('"','""')+'"';
function sqlInsertText(text){
  if(!cm||cm.getOption('readOnly'))return;
  const cursor=cm.getCursor(),line=cm.getLine(cursor.line);
  const prefix=line.trim()?'\n\n':cursor.line>0&&cm.getLine(cursor.line-1).trim()?'\n':'';
  if(line.trim())cm.setCursor({line:cursor.line,ch:line.length});
  cm.replaceSelection(prefix+text);
  cm.focus();
}
function sqlNewTable(){
  sqlInsertText('CREATE TABLE nome_tabella (\n    \n);\n');
  // Seleziona il nome, così lo studente lo scrive subito.
  const end=cm.getCursor(),at=cm.indexFromPos(end),start=cm.getValue().lastIndexOf('nome_tabella',at);
  if(start>=0)cm.setSelection(cm.posFromIndex(start),cm.posFromIndex(start+12));
  $('codePane').classList.remove('sqlSideOpen');
}
async function sqlResetDatabase(){
  if(!examCtx||!sql.exam||sql.running||examCtx.finished)return;
  if(!await sqlAsk({title:'Ripristinare il database?',text:'Il database torna com\'era all\'inizio della verifica. Il tuo codice nell\'editor non cambia.',ok:'Ripristina',danger:true}))return;
  sql.exam.snapshot=null;
  sql.table=null;
  await sqlStartDb(sql.exam,{setup:sqlSetup()}).catch(()=>{});
  sqlNotice('Database ripristinato com\'era all\'inizio della verifica.','ok');
  sqlRender();
}
async function sqlImportFile(){
  const file=$('sqlFile').files?.[0];
  if(!file||examCtx||sql.running)return;
  if(file.size>sqlImportLimit){sqlNotice('Il file supera i 20 MB.','error');return;}
  const head=new Uint8Array(await file.slice(0,16).arrayBuffer());
  const binary=new TextDecoder().decode(head).startsWith('SQLite format 3');
  let base=file.name.replace(/\.(sql|db|sqlite3?|txt)$/i,'').slice(0,40)||'importato',name=base,n=2;
  while(sql.free.some(db=>db.name.toLowerCase()===name.toLowerCase()))name=base+'_'+n++;
  const init=binary?{bytes:new Uint8Array(await file.arrayBuffer())}:{setup:(await file.text()).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')};
  const db=sqlCreate(name,init);
  sqlRender();
  try{
    const d=await db.ready;
    if(!d.error)sqlNotice('Database '+name+' importato: '+(db.schema.length===1?'1 tabella':db.schema.length+' tabelle')+'.','ok');
  }catch(e){if(!e.stopped)sqlNotice('Il file non è un database valido: '+e.message,'error');}
  sqlRender();
}
function sqlDownload(name,data,type){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type}));
  a.download=name.replace(/[\\/:*?"<>|]+/g,'_');
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
async function sqlExport(){
  const db=sql.current;
  if(!db||examCtx)return;
  try{const d=await db.call('dump');sqlDownload(db.name+'.sql',d.text,'text/plain;charset=utf-8');}
  catch(e){sqlNotice('Esportazione non riuscita: '+e.message,'error');}
}

// ---------------------------------------------------------------- Esecuzione
// Chiamata da run() dopo i controlli comuni (pulsanti, diagnostica, tempo massimo).
async function runSql(job){
  if(!sql.built)sqlSyncMode();
  const db=sqlDb();
  const compileOnly=job.compileOnly;
  let code=job.code,lineOffset=0,colOffset=0,selected=false;
  if(cm?.somethingSelected()&&cm.getSelection().trim()){
    const from=cm.getCursor('from');
    code=cm.getSelection();lineOffset=from.line;colOffset=from.ch;selected=true;
  }
  if(!compileOnly){
    sqlShowView('results',false);
    $('sqlResults').replaceChildren();
  }
  if(!db){sqlFail(job,'Nessun database disponibile.');return;}
  const token={db,job};
  sql.running=token;
  status(compileOnly?'Controllo…':'Avvio SQLite…');
  limit(20000);
  try{await db.ready;}
  catch(e){
    if(sql.running!==token)return;
    sql.running=null;
    sqlFail(job,'SQLite non si è avviato: '+e.message);
    return;
  }
  if(sql.running!==token)return;
  status(compileOnly?'Controllo…':'In esecuzione');
  const shown=[];
  const summary=sqlEl('div',{class:'sqlSummary'});
  if(!compileOnly)$('sqlResults').append(summary);
  try{
    const d=await db.call('run',{code,check:compileOnly,maxRows:sqlShownRows},item=>{
      if(sql.running!==token)return;
      item.line+=lineOffset;
      shown.push(item);
      if(shown.length<=200)$('sqlResults').append(sqlResultCard(item));
      else if(shown.length===201)$('sqlResults').append(sqlEl('div',{class:'sqlCard sqlNotice'},sqlEl('div',{class:'sqlCardBody',text:'Altre istruzioni eseguite: i risultati oltre i primi 200 non sono mostrati.'})));
    });
    if(sql.running!==token)return;
    sql.running=null;
    if(d.error){
      const line=d.error.line+lineOffset,col=d.error.col+(d.error.line===1?colOffset:0);
      const message=sqlItalian(d.error.message);
      receiveDiagnostic(job.filename+':'+line+':'+col+': error: '+message+'\n');
      if(!compileOnly)$('sqlResults').append(sqlErrorCard(line,col,message,sqlGuess(d.error.message,db.schema),d.count>1));
    }
    completeDiagnostics();
    sqlRender();
    if(sql.view!=='results')sqlShowView(sql.view);
    const where=(selected?'selezione (righe '+(lineOffset+1)+'–'+(lineOffset+code.split('\n').length)+') · ':'')+'database '+db.name;
    if(compileOnly){
      $('buildStatus').textContent=d.error?'Controllo non riuscito':'Nessun errore';
      $('buildStatus').className=d.error?'error':'ok';
      if(!d.error&&!diagItems.length)$('diagEmpty').textContent='Controllo riuscito: '+d.count+(d.count===1?' istruzione':' istruzioni')+' senza errori ('+where+'). Il database non è stato modificato.';
      finish(d.error?'Controllo non riuscito':'Controllo riuscito');
    }else{
      summary.textContent=(d.error?(d.count>1?(d.count-1)+(d.count===2?' istruzione eseguita':' istruzioni eseguite')+', poi errore alla riga '+(d.error.line+lineOffset):'Errore alla riga '+(d.error.line+lineOffset)+': nessuna istruzione eseguita'):d.count?d.count+(d.count===1?' istruzione eseguita':' istruzioni eseguite'):'Nessuna istruzione da eseguire')+' · '+Math.max(1,Math.round(d.ms))+' ms · '+where;
      summary.classList.toggle('error',!!d.error);
      finish(d.error?'Errore':'Completato');
    }
  }catch(e){
    if(e.stopped||sql.running!==token)return;
    sql.running=null;
    sqlFail(job,'Errore di SQLite: '+e.message);
  }
}
function sqlFail(job,text){
  if(job.compileOnly){$('buildStatus').textContent=text;$('buildStatus').className='error';}
  else sqlNotice(text,'error');
  finish('Errore');
}
// Chiamata da stop() (pulsante Stop o tempo massimo superato).
function sqlStop(message){
  if(!sql.running)return false;
  const {db,job}=sql.running;
  sql.running=null;
  db.restore().catch(()=>{}).finally(()=>{if(db===sqlDb())sqlRender();});
  const text=(message||'Esecuzione interrotta.')+(job.compileOnly?'':' Il database è tornato com\'era prima di questa esecuzione.');
  if(job.compileOnly){$('buildStatus').textContent='Controllo interrotto';$('buildStatus').className='error';}
  else $('sqlResults').append(sqlEl('div',{class:'sqlCard error'},sqlEl('div',{class:'sqlCardHead'},sqlEl('b',{text:'Interrotto'})),sqlEl('div',{class:'sqlCardBody',text})));
  finish('Interrotto');
  return true;
}
function sqlVerbText(item){
  const n=item.changes;
  const object={TABLE:'Tabella',VIEW:'Vista',INDEX:'Indice',TRIGGER:'Trigger'}[item.object]||'Oggetto';
  const female=object==='Tabella'||object==='Vista';
  switch(item.verb){
    case 'INSERT':case 'REPLACE':return n===1?'1 riga inserita':n+' righe inserite';
    case 'UPDATE':return n===1?'1 riga aggiornata':n+' righe aggiornate';
    case 'DELETE':return n===1?'1 riga eliminata':n+' righe eliminate';
    case 'CREATE':return object+(female?' creata':' creato');
    case 'DROP':return object+(female?' eliminata':' eliminato');
    case 'ALTER':return 'Tabella modificata';
    default:return 'Fatto';
  }
}
function sqlResultCard(item){
  const head=sqlEl('div',{class:'sqlCardHead'},
    sqlEl('button',{type:'button',class:'sqlLine',text:'Riga '+item.line,title:'Vai alla riga',onclick:()=>sqlGoTo(item.line,1)}),
    sqlEl('b',{text:item.verb||'SQL'}),
    sqlEl('span',{class:'sqlMeta',text:(item.columns.length?sqlRows(item.total):sqlVerbText(item))+' · '+(item.ms<1?'<1':Math.round(item.ms))+' ms'}));
  const card=sqlEl('div',{class:'sqlCard'+(item.columns.length?'':' compact')},head);
  if(item.columns.length){
    if(!examCtx)head.append(sqlEl('button',{type:'button',class:'sqlCopy',text:'Copia',title:'Copia la tabella (incollabile in un foglio di calcolo)',onclick:e=>{
      const text=[item.columns,...item.rows].map(row=>row.map(v=>v===null?'NULL':String(v).replace(/[\t\n]/g,' ')).join('\t')).join('\n');
      navigator.clipboard?.writeText(text).then(()=>{e.target.textContent='Copiato';setTimeout(()=>e.target.textContent='Copia',1200);},()=>{});
    }}));
    card.append(sqlGrid(item.columns,item.rows,item.total>item.rows.length?'Mostrate le prime '+item.rows.length+' righe su '+item.total+'.':''));
  }
  return card;
}
function sqlErrorCard(line,col,message,guess,partial){
  return sqlEl('div',{class:'sqlCard error'},
    sqlEl('div',{class:'sqlCardHead'},sqlEl('button',{type:'button',class:'sqlLine',text:'Riga '+line,title:'Vai alla riga',onclick:()=>sqlGoTo(line,col)}),sqlEl('b',{text:'Errore'})),
    sqlEl('div',{class:'sqlCardBody'},sqlEl('span',{text:message}),guess?sqlEl('span',{class:'sqlGuess',text:'Forse intendevi '+guess+'?'}):null,
      partial?sqlEl('span',{class:'sqlStopped',text:'L\'esecuzione si è fermata qui: le istruzioni precedenti sono state eseguite.'}):null));
}
function sqlGoTo(line,col){
  if(!cm)return;
  cm.setCursor({line:line-1,ch:Math.max(0,col-1)});
  cm.scrollIntoView(null,80);
  cm.focus();
}
function sqlGrid(columns,rows,note){
  const table=sqlEl('table',{class:'sqlGrid'});
  table.append(sqlEl('thead',{},sqlEl('tr',{},sqlEl('th',{class:'sqlRowNo',text:'#'}),...columns.map(name=>sqlEl('th',{text:name})))));
  const body=sqlEl('tbody');
  rows.forEach((row,i)=>body.append(sqlEl('tr',{},sqlEl('td',{class:'sqlRowNo',text:String(i+1)}),...row.map(value=>
    value===null?sqlEl('td',{class:'null',text:'NULL'}):sqlEl('td',{class:typeof value==='number'?'num':'',text:String(value),title:String(value).length>60?String(value):null})))));
  if(!rows.length)body.append(sqlEl('tr',{},sqlEl('td',{class:'sqlNone',colspan:String(columns.length+1),text:'Nessuna riga'})));
  table.append(body);
  return sqlEl('div',{class:'sqlGridWrap'},table,note?sqlEl('p',{class:'sqlNote',text:note}):null);
}

// ---------------------------------------------------------------- Sfoglia e Struttura
function sqlOpenTable(name,view){
  sql.table=name;sql.offset=0;
  $('codePane').classList.remove('sqlSideOpen');
  if(typeof setTerminalVisible==='function')setTerminalVisible(true);
  sqlShowView(view);
}
function sqlShowView(view,refresh=true){
  sql.view=view;
  sqlRender();
  if(!refresh||view==='results')return;
  const db=sqlDb(),box=$(view==='browse'?'sqlBrowse':'sqlStructure');
  const tables=db?.schema||[];
  if(!tables.some(t=>t.name===sql.table))sql.table=tables[0]?.name||null;
  const picker=sqlEl('select',{'aria-label':'Tabella',onchange:e=>{sql.table=e.target.value;sql.offset=0;sqlShowView(view);}},
    ...tables.map(t=>sqlEl('option',{value:t.name,text:t.name+(t.type==='view'?' (vista)':'')})));
  picker.value=sql.table||'';
  const bar=sqlEl('div',{class:'sqlViewBar'},sqlSvg('table'),picker);
  if(!sql.table){box.replaceChildren(sqlEl('div',{class:'sqlEmpty'},sqlEl('strong',{text:'Nessuna tabella'}),sqlEl('span',{text:'Crea una tabella con CREATE TABLE ed esegui.'})));sqlRender();return;}
  box.replaceChildren(bar,sqlEl('p',{class:'sqlHint',text:'Caricamento…'}));
  const table=sql.table,offset=sql.offset;
  const request=db.call(view==='browse'?'browse':'structure',{table,offset,limit:sqlPageRows});
  request.then(d=>{
    if(sql.view!==view||sql.table!==table||db!==sqlDb())return;
    if(view==='browse'){
      const last=Math.min(d.total,offset+d.rows.length);
      const pager=sqlEl('div',{class:'sqlPager'},
        sqlEl('span',{text:d.total?'Righe '+(offset+1)+'–'+last+' di '+d.total:'Tabella vuota'}),
        sqlEl('button',{type:'button',text:'‹',title:'Pagina precedente','aria-label':'Pagina precedente',disabled:offset<=0,onclick:()=>{sql.offset=Math.max(0,offset-sqlPageRows);sqlShowView('browse');}}),
        sqlEl('button',{type:'button',text:'›',title:'Pagina successiva','aria-label':'Pagina successiva',disabled:last>=d.total,onclick:()=>{sql.offset=offset+sqlPageRows;sqlShowView('browse');}}),
        sqlEl('button',{type:'button',text:'Aggiorna',onclick:()=>sqlShowView('browse')}));
      bar.append(pager);
      const grid=sqlGrid(d.columns,d.rows,'');
      grid.querySelectorAll('tbody td.sqlRowNo').forEach((cell,i)=>cell.textContent=String(offset+i+1));
      box.replaceChildren(bar,grid);
    }else{
      const fk=name=>d.fks.find(f=>f.from===name);
      const rows=d.columns.map(c=>[c.name,c.type||'—',c.notnull?'NO':'sì',c.dflt===null?'—':c.dflt,[c.pk?'PRIMARY KEY':'',fk(c.name)?'→ '+fk(c.name).table+(fk(c.name).to?'.'+fk(c.name).to:''):''].filter(Boolean).join(' ')||'—']);
      const parts=[bar,sqlEl('h4',{text:d.type==='view'?'Colonne della vista':'Colonne'}),sqlGrid(['Colonna','Tipo','Può essere NULL','Predefinito','Chiave'],rows,'')];
      if(d.indexes.length)parts.push(sqlEl('h4',{text:'Indici'}),sqlGrid(['Nome','Colonne','Tipo'],d.indexes.map(i=>[i.name,i.columns.join(', '),i.origin==='pk'?'chiave primaria':i.unique?'UNIQUE':'indice']),''));
      if(d.sql)parts.push(sqlEl('h4',{text:'Istruzione di creazione'}),sqlEl('pre',{class:'sqlCreate',text:d.sql+';'}));
      box.replaceChildren(...parts);
    }
  },e=>{if(sql.view===view)box.replaceChildren(bar,sqlEl('p',{class:'sqlHint error',text:'Impossibile leggere la tabella: '+sqlItalian(e.message)}));});
}

// ---------------------------------------------------------------- Messaggi in italiano
const sqlMessages=[
  [/^no such table: (.*)$/,'la tabella $1 non esiste'],
  [/^no such column: (.*)$/,'la colonna $1 non esiste'],
  [/^near "(.*)": syntax error$/,'errore di sintassi vicino a "$1"'],
  [/^incomplete input$/,'istruzione incompleta: controlla parentesi, apici e il punto e virgola finale'],
  [/^unrecognized token: (.*)$/,'simbolo non riconosciuto: $1 (apici o virgolette non chiusi?)'],
  [/^ambiguous column name: (.*)$/,'il nome di colonna $1 è ambiguo: indica anche la tabella (tabella.colonna)'],
  [/^table (.*) already exists$/,'la tabella $1 esiste già (il database resta tra un\'esecuzione e l\'altra: seleziona solo le righe nuove, oppure usa DROP TABLE)'],
  [/^view (.*) already exists$/,'la vista $1 esiste già'],
  [/^index (.*) already exists$/,'l\'indice $1 esiste già'],
  [/^UNIQUE constraint failed: (.*)$/,'valore duplicato in $1 (vincolo UNIQUE o PRIMARY KEY)'],
  [/^NOT NULL constraint failed: (.*)$/,'manca un valore obbligatorio in $1 (NOT NULL)'],
  [/^FOREIGN KEY constraint failed$/,'vincolo di chiave esterna violato (FOREIGN KEY): il valore non esiste nella tabella collegata, oppure ci sono righe che lo usano'],
  [/^CHECK constraint failed: (.*)$/,'vincolo CHECK violato: $1'],
  [/^table (.*) has (\d+) columns but (\d+) values were supplied$/,'la tabella $1 ha $2 colonne ma sono stati dati $3 valori'],
  [/^(\d+) values for (\d+) columns$/,'$1 valori per $2 colonne'],
  [/^misuse of aggregate: (.*)$/,'uso non valido della funzione di aggregazione $1 (serve GROUP BY o HAVING?)'],
  [/^misuse of aggregate function (.*)$/,'uso non valido della funzione di aggregazione $1 (serve GROUP BY o HAVING?)'],
  [/^no such function: (.*)$/,'la funzione $1 non esiste'],
  [/^wrong number of arguments to function (.*)$/,'numero di argomenti sbagliato per la funzione $1'],
  [/^a GROUP BY clause is required before HAVING$/,'HAVING richiede prima un GROUP BY'],
  [/^SELECTs to the left and right of (\w+) do not have the same number of result columns$/,'le SELECT unite con $1 devono avere lo stesso numero di colonne'],
  [/^duplicate column name: (.*)$/,'la colonna $1 è ripetuta'],
  [/^cannot start a transaction within a transaction$/,'c\'è già una transazione aperta (manca COMMIT?)'],
  [/^cannot commit - no transaction is active$/,'nessuna transazione aperta da confermare'],
  [/^file is not a database$/,'il file non è un database SQLite'],
];
function sqlItalian(message){
  const text=String(message||'').replace(/^Error: /,'');
  for(const [pattern,replacement] of sqlMessages)if(pattern.test(text))return text.replace(pattern,replacement);
  return text;
}
function sqlDistance(a,b){
  a=a.toLowerCase();b=b.toLowerCase();
  const row=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    let previous=row[0];row[0]=i;
    for(let j=1;j<=b.length;j++){const next=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,previous+(a[i-1]===b[j-1]?0:1));previous=next;}
  }
  return row[b.length];
}
function sqlGuess(message,schema){
  const m=/^no such (table|column): (?:\w+\.)?(.+)$/.exec(String(message||''));
  if(!m)return '';
  const wrong=m[2].replace(/^main\./,'');
  const names=m[1]==='table'?schema.map(t=>t.name):[...new Set(schema.flatMap(t=>t.columns.map(c=>c.name)))];
  let best='',score=Infinity;
  for(const name of names){const d=sqlDistance(wrong,name);if(d<score){score=d;best=name;}}
  return best&&score<=Math.max(1,Math.floor(wrong.length/3))&&best!==wrong?best:'';
}

// ---------------------------------------------------------------- Suggerimenti
const sqlKeywords=['SELECT','FROM','WHERE','AND','OR','NOT','NULL','IS','IN','BETWEEN','LIKE','AS','DISTINCT','ORDER','BY','ASC','DESC','GROUP','HAVING','LIMIT','OFFSET','JOIN','INNER','LEFT','RIGHT','FULL','OUTER','CROSS','ON','USING','UNION','ALL','INTERSECT','EXCEPT','CASE','WHEN','THEN','ELSE','END','EXISTS','INSERT','INTO','VALUES','UPDATE','SET','DELETE','CREATE','TABLE','VIEW','INDEX','DROP','ALTER','ADD','COLUMN','PRIMARY','KEY','FOREIGN','REFERENCES','UNIQUE','CHECK','DEFAULT','CONSTRAINT','INTEGER','TEXT','REAL','NUMERIC','BLOB','VARCHAR','CHAR','DATE','BOOLEAN','IF','WITH'];
const sqlFunctions=['COUNT','SUM','AVG','MIN','MAX','ROUND','ABS','UPPER','LOWER','LENGTH','SUBSTR','TRIM','REPLACE','COALESCE','IFNULL','NULLIF','CAST','DATE','STRFTIME','INSTR','GROUP_CONCAT'];
function sqlTextTables(text){
  const tables=[];
  for(const m of text.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?["`\[]?(\w+)["`\]]?\s*\(/gi)){
    let depth=1,i=m.index+m[0].length,start=i;const parts=[];
    for(;i<text.length&&depth;i++){
      if(text[i]==='(')depth++;
      else if(text[i]===')'&&!--depth)parts.push(text.slice(start,i));
      else if(text[i]===','&&depth===1){parts.push(text.slice(start,i));start=i+1;}
    }
    const columns=parts.map(p=>/^\s*["`\[]?(\w+)/.exec(p)?.[1]).filter(name=>name&&!/^(primary|foreign|unique|check|constraint)$/i.test(name)).map(name=>({name}));
    tables.push({name:m[1],columns});
  }
  return tables;
}
function sqlHintsEnabled(){
  if(projectMode||lang!=='sql')return false;
  if(examCtx)return examCtx.session?.exam?.hints===true&&!examCtx.finished;
  return editorPrefs.hintsSql!==false;
}
function sqlSuggestions(_,end){
  const before=cm.getLine(end.line).slice(0,end.ch);
  const known=new Map();
  for(const t of [...(sqlDb()?.schema||[]),...sqlTextTables(cm.getValue())]){
    const key=t.name.toLowerCase(),old=known.get(key);
    known.set(key,{name:t.name,columns:[...(old?.columns||[]),...t.columns.filter(c=>!old?.columns.some(o=>o.name.toLowerCase()===c.name.toLowerCase()))]});
  }
  const dotted=/(\w+)\.(\w*)$/.exec(before);
  if(dotted){
    const aliases=new Map();
    for(const m of cm.getValue().matchAll(/\b(?:from|join|update|into)\s+(\w+)(?:\s+(?:as\s+)?(\w+))?/gi)){
      aliases.set(m[1].toLowerCase(),m[1].toLowerCase());
      if(m[2]&&!sqlKeywords.includes(m[2].toUpperCase()))aliases.set(m[2].toLowerCase(),m[1].toLowerCase());
    }
    const table=known.get(aliases.get(dotted[1].toLowerCase())||dotted[1].toLowerCase());
    // Alias non ancora scritto (SELECT prima del FROM): tutte le colonne note.
    const tables=table?[table]:[...known.values()];
    return {query:dotted[2],priority:[],rows:tables.flatMap(t=>t.columns.map(c=>[c.name,null,c.type||'colonna',0,t.name,'C']))};
  }
  const word=/(\w*)$/.exec(before)[1];
  const lower=word&&word===word.toLowerCase(),kw=name=>lower?name.toLowerCase():name;
  const rows=[];
  for(const t of known.values()){
    rows.push([t.name,null,'tabella',0,'','T']);
    for(const c of t.columns)rows.push([c.name,null,c.type||'colonna',0,t.name,'C']);
  }
  for(const name of sqlFunctions)rows.push([kw(name),'(…)','funzione',0,'','F']);
  for(const name of sqlKeywords)rows.push([kw(name),null,'parola chiave',0,'','K']);
  if(word&&rows.some(row=>row[0].toLowerCase()===word.toLowerCase()))return;
  const seen=new Set();
  return {query:word,priority:[],rows:rows.filter(row=>!seen.has(row[0]+row[5])&&seen.add(row[0]+row[5]))};
}
// Vecchio riquadro sotto la traccia: ora le tabelle sono nella barra a sinistra.
function renderSqlSchema(){$('sqlSchema')?.remove();}

// ---------------------------------------------------------------- Modulo della verifica
// Con SQL il modulo resta identico agli altri linguaggi: nella riga della prima fila compare
// solo il pulsante "Database", che scambia il riquadro delle tracce con quello dello script.
let examSqlView=false;
function examSqlToggle(){
  let toggle=document.getElementById('examSqlToggle');
  if(!toggle){
    toggle=document.createElement('button');
    toggle.type='button';toggle.id='examSqlToggle';toggle.className='miniBtn';
    toggle.addEventListener('click',()=>syncExamSqlField(true));
  }
  const row=document.querySelector('#variants>.variant .actionsx');
  if(row&&toggle.parentElement!==row){const file=row.querySelector('input[type=file]');if(file)file.before(toggle);else row.append(toggle);}
  return toggle;
}
function syncExamSqlField(showDatabase=false){
  const field=document.getElementById('examSqlField');
  if(!field)return;
  const sqlExam=document.getElementById('examLang').value==='sql';
  // Il riquadro del database prende l'altezza di quello delle tracce: la pagina non si sposta.
  const variants=document.getElementById('variants');
  if(showDatabase&&variants.offsetHeight)field.style.height=variants.offsetHeight+'px';
  examSqlView=sqlExam&&showDatabase;
  field.hidden=!examSqlView;
  for(const id of ['variants','variantPager'])document.getElementById(id).hidden=examSqlView;
  const toggle=examSqlToggle();
  toggle.hidden=!sqlExam;
  toggle.textContent='Database'+(document.getElementById('examSqlSetup').value.trim()?' ✓':'');
  const note=document.getElementById('examSqlMsg');
  if(note&&!examSqlView){note.textContent='';note.className='mutedx';}
}
function tryExamSql(){
  const note=$('examSqlMsg'),setup=$('examSqlSetup').value;
  if(!setup.trim()){note.textContent='Script vuoto: gli studenti partiranno da un database vuoto.';note.className='mutedx';return;}
  if(setup.length>sqlSetupLimit){note.textContent='Lo script supera i 200 KB.';note.className='error';return;}
  note.textContent='Controllo…';note.className='mutedx';
  const probe=new SqlDatabase('prova');
  const stopTimer=setTimeout(()=>{probe.kill();note.textContent='Lo script impiega troppo tempo.';note.className='error';},20000);
  probe.start({setup}).then(d=>{
    if(d.error){note.textContent='Errore alla riga '+d.error.line+': '+sqlItalian(d.error.message);note.className='error';return;}
    note.textContent=probe.schema.length?'OK: '+probe.schema.map(t=>t.name+' ('+(t.rows??0)+(t.rows===1?' riga':' righe')+')').join(', '):'OK, ma lo script non crea tabelle.';
    note.className='ok';
  },e=>{if(!e.stopped){note.textContent='Impossibile avviare SQLite: '+e.message;note.className='error';}})
    .finally(()=>{clearTimeout(stopTimer);probe.kill();});
}
window.addEventListener('beforeunload',e=>{
  if(examCtx||$('editorApp')?.hidden)return;
  if(sql.free.some(db=>db.schema.length)){e.preventDefault();e.returnValue='';}
});
window.addEventListener('DOMContentLoaded',()=>{
  if(typeof cm!=='undefined'&&cm&&typeof installMemberHints==='function'){
    installMemberHints(cm,()=>sqlHintsEnabled()?{}:null,'sql','SQL',sqlSuggestions,/(?:\b[A-Za-z_]\w+|\w\.\w*)$/);
  }
  $('examLang')?.addEventListener('change',()=>syncExamSqlField(false));
  $('examSqlBack')?.addEventListener('click',()=>syncExamSqlField(false));
  // Le file vengono ridisegnate dal modulo: il pulsante torna nella prima riga.
  if($('variants'))new MutationObserver(()=>{if(!examSqlView)syncExamSqlField(false);}).observe($('variants'),{childList:true});
  if($('examSqlImport'))$('examSqlImport').onclick=()=>{$('examSqlFile').value='';$('examSqlFile').click();};
  if($('examSqlFile'))$('examSqlFile').onchange=async()=>{
    const file=$('examSqlFile').files?.[0];
    if(!file)return;
    if(file.size>sqlSetupLimit){$('examSqlMsg').textContent='Il file supera i 200 KB.';$('examSqlMsg').className='error';return;}
    $('examSqlSetup').value=(await file.text()).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    tryExamSql();
  };
  if($('examSqlTry'))$('examSqlTry').onclick=tryExamSql;
  syncExamSqlField(false);
  if(typeof lang!=='undefined')sqlSyncMode();
});
