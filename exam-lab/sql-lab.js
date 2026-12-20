'use strict';
// SQL in Exam Lab: SQLite (sql.js) gira in un Worker, su un database nuovo a ogni
// esecuzione. Nelle verifiche il database di partenza è lo script del docente
// (exam.sqlSetup); lo studente consegna solo le proprie istruzioni.
const sqlStarter=`-- Database di prova: puoi cambiarlo o cancellarlo.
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
const sqlSetupLimit=200000;
const sqlEngineBase=()=>new URL('vendor/sqljs/',location.href).href;
const sqlWorkerSource=`'use strict';
let engine=null;
async function load(base){
  if(!engine){importScripts(base+'sql-wasm.js');engine=await initSqlJs({locateFile:file=>base+file});}
  return engine;
}
const lineAt=(text,index)=>text.slice(0,index).split('\\n').length;
const colAt=(text,index)=>index-text.lastIndexOf('\\n',index-1);
function skipBlank(text,index){
  for(;;){
    const m=/^(?:\\s+|--[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)/.exec(text.slice(index));
    if(!m)return index;
    index+=m[0].length;
  }
}
const messages=[
  [/^no such table: (.*)$/,'la tabella $1 non esiste'],
  [/^no such column: (.*)$/,'la colonna $1 non esiste'],
  [/^near "(.*)": syntax error$/,'errore di sintassi vicino a "$1"'],
  [/^incomplete input$/,'istruzione incompleta: controlla parentesi, apici e il punto e virgola finale'],
  [/^unrecognized token: (.*)$/,'simbolo non riconosciuto: $1 (apici o virgolette non chiusi?)'],
  [/^ambiguous column name: (.*)$/,'il nome di colonna $1 è ambiguo: indica anche la tabella (tabella.colonna)'],
  [/^table (.*) already exists$/,'la tabella $1 esiste già'],
  [/^UNIQUE constraint failed: (.*)$/,'valore duplicato in $1 (vincolo UNIQUE o PRIMARY KEY)'],
  [/^NOT NULL constraint failed: (.*)$/,'manca un valore obbligatorio in $1 (NOT NULL)'],
  [/^FOREIGN KEY constraint failed$/,'vincolo di chiave esterna violato (FOREIGN KEY)'],
  [/^CHECK constraint failed: (.*)$/,'vincolo CHECK violato: $1'],
  [/^table (.*) has (\\d+) columns but (\\d+) values were supplied$/,'la tabella $1 ha $2 colonne ma sono stati dati $3 valori'],
  [/^(\\d+) values for (\\d+) columns$/,'$1 valori per $2 colonne'],
  [/^misuse of aggregate: (.*)$/,'uso non valido della funzione di aggregazione $1 (serve GROUP BY o HAVING?)'],
  [/^no such function: (.*)$/,'la funzione $1 non esiste'],
  [/^wrong number of arguments to function (.*)$/,'numero di argomenti sbagliato per la funzione $1'],
  [/^a GROUP BY clause is required before HAVING$/,'HAVING richiede prima un GROUP BY'],
  [/^SELECTs to the left and right of (\\w+) do not have the same number of result columns$/,'le SELECT unite con $1 devono avere lo stesso numero di colonne'],
];
function italian(message){
  const text=String(message||'').replace(/^Error: /,'');
  for(const [pattern,replacement] of messages)if(pattern.test(text))return text.replace(pattern,replacement);
  return text;
}
function cell(value){
  if(value===null||value===undefined)return 'NULL';
  if(value instanceof Uint8Array)return '[BLOB '+value.length+' byte]';
  const text=String(value).replace(/\\r?\\n/g,' ');
  return text.length>40?text.slice(0,39)+'…':text;
}
function table(columns,rows,total){
  const data=rows.map(row=>row.map(cell)),widths=columns.map((name,i)=>Math.max(cell(name).length,...data.map(row=>row[i].length)));
  const line=values=>values.map((value,i)=>value.padEnd(widths[i])).join(' | ').trimEnd();
  const out=[line(columns.map(cell)),widths.map(w=>'-'.repeat(w)).join('-+-'),...data.map(line)];
  out.push(total>rows.length?'(mostrate '+rows.length+' righe su '+total+')':'('+total+(total===1?' riga)':' righe)'));
  return out.join('\\n')+'\\n\\n';
}
function schema(db){
  const tables=[];
  const list=db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")[0];
  for(const [name] of list?.values||[]){
    const info=db.exec('PRAGMA table_info("'+String(name).replaceAll('"','""')+'")')[0];
    tables.push({name,columns:(info?.values||[]).map(row=>({name:row[1],type:row[2]||'',pk:!!row[5]}))});
  }
  return tables;
}
self.onmessage=async({data:d})=>{
  let db=null;
  try{
    const SQL=await load(d.base);
    db=new SQL.Database();
    db.exec('PRAGMA foreign_keys = ON');
    if(d.setup){
      try{db.exec(d.setup);}
      catch(error){
        if(d.type==='schema'){postMessage({type:'schema',tables:[],error:italian(error.message)});return;}
        postMessage({type:'output',stream:'err',text:'Errore nel database della verifica: '+italian(error.message)+'\\nAvvisa il docente.\\n'});
        postMessage({type:'done',code:2,count:0,tables:[]});
        return;
      }
    }
    if(d.type==='schema'){postMessage({type:'schema',tables:schema(db)});return;}
    if(d.type!=='run')return;
    postMessage({type:'running'});
    const code=d.code;
    let pos=0,count=0,current=-1,failed=false,outputSize=0;
    try{
      for(const statement of db.iterateStatements(code)){
        const sql=statement.getSQL(),found=code.indexOf(sql,pos);
        current=skipBlank(code,found<0?pos:found);
        pos=(found<0?pos:found)+sql.length;
        count++;
        const columns=statement.getColumnNames(),rows=[];
        let total=0;
        while(statement.step()){total++;if(rows.length<d.maxRows)rows.push(statement.get());}
        if(d.check){current=-1;continue;}
        let text;
        if(columns.length)text=table(columns,rows,total);
        else{
          const verb=(/^(\\w+)/.exec(code.slice(current))?.[1]||'').toUpperCase();
          text=['INSERT','UPDATE','DELETE','REPLACE'].includes(verb)?
            'Riga '+lineAt(code,current)+' · '+verb+': '+db.getRowsModified()+(db.getRowsModified()===1?' riga modificata':' righe modificate')+'\\n':
            'Riga '+lineAt(code,current)+' · '+(verb||'Istruzione')+': fatto\\n';
        }
        outputSize+=text.length;
        if(outputSize>400000){postMessage({type:'limit'});return;}
        postMessage({type:'output',stream:'out',text});
        current=-1;
      }
    }catch(error){
      failed=true;
      const at=current>=0?current:skipBlank(code,pos);
      postMessage({type:'diag',line:lineAt(code,at),col:colAt(code,at),message:italian(error.message)});
    }
    postMessage({type:'done',code:failed?1:0,count,tables:schema(db)});
  }catch(error){
    postMessage({type:'fatal',text:String(error?.message||error)});
  }finally{
    try{db?.close();}catch{}
  }
};
`;
let sqlWorkerURL=null;
function sqlWorker(){
  sqlWorkerURL??=URL.createObjectURL(new Blob([sqlWorkerSource],{type:'text/javascript'}));
  return new Worker(sqlWorkerURL);
}
function sqlSetup(){return examCtx?.session?.exam?.lang==='sql'?String(examCtx.session.exam.sqlSetup||''):'';}

// Esecuzione: chiamata da run() dopo i controlli comuni (pulsanti, terminale, diagnostica).
let sqlTables=[];
function runSql(job){
  disposeWorker();
  const thread=sqlWorker(),compileOnly=job.compileOnly;
  worker=thread;
  let statements=0;
  status(compileOnly?'Controllo…':'Avvio SQLite…');
  thread.onerror=e=>{
    if(worker!==thread)return;
    log('[Errore SQLite] '+(e.message||'caricamento non riuscito')+'\n','err');
    disposeWorker();
    finish('Avvio non riuscito');
  };
  thread.onmessage=({data:d})=>{
    if(worker!==thread||!d)return;
    if(d.type==='running'){status(compileOnly?'Controllo…':'In esecuzione');limit(15000);return;}
    if(d.type==='output'){log(d.text,d.stream==='err'?'err':'out');return;}
    if(d.type==='diag'){
      receiveDiagnostic(job.filename+':'+d.line+':'+(d.col||1)+': error: '+d.message+'\n');
      if(!compileOnly)log('Riga '+d.line+': '+d.message+'\n','err');
      return;
    }
    if(d.type==='limit'){disposeWorker();log('\nLimite di output superato.\n','err');finish('Interrotto');return;}
    if(d.type==='fatal'){disposeWorker();log('[Errore SQLite] '+d.text+'\n','err');finish('Avvio non riuscito');return;}
    if(d.type==='done'){
      statements=d.count;
      if(Array.isArray(d.tables)&&!examCtx)sqlTables=d.tables;
      disposeWorker();
      completeDiagnostics();
      if(compileOnly){
        $('buildStatus').textContent=d.code?'Controllo non riuscito':'Nessun errore';
        $('buildStatus').className=d.code?'error':'ok';
        if(!d.code&&!diagItems.length)$('diagEmpty').textContent='Controllo riuscito: '+statements+(statements===1?' istruzione':' istruzioni')+' senza errori.';
        finish(d.code?'Controllo non riuscito':'Controllo riuscito');
      }else{
        if(!statements&&!d.code)log('Nessuna istruzione da eseguire.\n','out');
        log('\n--------------------------------\nSQLite · '+statements+(statements===1?' istruzione':' istruzioni')+(d.code?' · interrotto per errore':' · completato')+'\n','terminalEnd');
        finish(d.code?'Errore':'Completato');
      }
    }
  };
  thread.postMessage({type:'run',base:sqlEngineBase(),setup:sqlSetup(),code:job.code,check:compileOnly,maxRows:200});
}

// Elenco delle tabelle della verifica, sotto la traccia.
let sqlSchemaRequest=0;
function renderSqlSchema(ctx){
  $('sqlSchema')?.remove();
  sqlTables=[];
  if(ctx?.session?.exam?.lang!=='sql')return;
  const box=document.createElement('div'),request=++sqlSchemaRequest;
  box.id='sqlSchema';box.className='sqlSchema';
  const title=document.createElement('strong');title.textContent='TABELLE DEL DATABASE';
  const body=document.createElement('div');body.textContent='Caricamento…';
  box.append(title,body);
  $('traceContent').after(box);
  const setup=String(ctx.session.exam.sqlSetup||'');
  if(!setup.trim()){body.textContent='Database vuoto: crea tu le tabelle con CREATE TABLE.';return;}
  const thread=sqlWorker(),stopTimer=setTimeout(()=>thread.terminate(),20000);
  thread.onmessage=({data:d})=>{
    clearTimeout(stopTimer);thread.terminate();
    if(request!==sqlSchemaRequest||d?.type!=='schema')return;
    sqlTables=d.tables||[];
    if(d.error){body.textContent='Il database della verifica contiene un errore: '+d.error+'. Avvisa il docente.';return;}
    body.replaceChildren(...sqlTables.map(t=>{
      const row=document.createElement('div'),name=document.createElement('b');
      name.textContent=t.name;
      row.append(name,document.createTextNode(' ('+t.columns.map(c=>c.name+(c.pk?' 🔑':'')).join(', ')+')'));
      return row;
    }));
    if(!sqlTables.length)body.textContent='Nessuna tabella.';
  };
  thread.onerror=()=>{clearTimeout(stopTimer);thread.terminate();if(request===sqlSchemaRequest)body.textContent='Impossibile leggere il database.';};
  thread.postMessage({type:'schema',base:sqlEngineBase(),setup});
}

// Suggerimenti: parole chiave, funzioni, tabelle e colonne (database + CREATE TABLE nel testo).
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
  const before=cm.getLine(end.line).slice(0,end.ch),text=sqlSetup()+'\n'+cm.getValue();
  const known=new Map();
  for(const t of [...sqlTables,...sqlTextTables(text)]){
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

// Modulo della verifica: script del database, visibile solo quando il linguaggio è SQL.
function syncExamSqlField(){
  const field=document.getElementById('examSqlField');
  if(field)field.hidden=document.getElementById('examLang').value!=='sql';
  const note=document.getElementById('examSqlMsg');
  if(note){note.textContent='';note.className='mutedx';}
}
function tryExamSql(){
  const note=$('examSqlMsg'),setup=$('examSqlSetup').value;
  if(!setup.trim()){note.textContent='Script vuoto: gli studenti partiranno da un database vuoto.';note.className='mutedx';return;}
  if(setup.length>sqlSetupLimit){note.textContent='Lo script supera i 200 KB.';note.className='error';return;}
  note.textContent='Controllo…';note.className='mutedx';
  const thread=sqlWorker(),stopTimer=setTimeout(()=>{thread.terminate();note.textContent='Lo script impiega troppo tempo.';note.className='error';},20000);
  thread.onmessage=({data:d})=>{
    clearTimeout(stopTimer);thread.terminate();
    if(d?.type!=='schema')return;
    if(d.error){note.textContent='Errore: '+d.error;note.className='error';return;}
    note.textContent='OK: '+d.tables.map(t=>t.name+' ('+t.columns.length+' colonne)').join(', ');
    note.className='ok';
  };
  thread.onerror=()=>{clearTimeout(stopTimer);thread.terminate();note.textContent='Impossibile avviare SQLite.';note.className='error';};
  thread.postMessage({type:'schema',base:sqlEngineBase(),setup});
}
window.addEventListener('DOMContentLoaded',()=>{
  if(typeof cm!=='undefined'&&cm&&typeof installMemberHints==='function'){
    installMemberHints(cm,()=>sqlHintsEnabled()?{}:null,'sql','SQL',sqlSuggestions,/(?:\b[A-Za-z_]\w+|\w\.\w*)$/);
  }
  $('examLang')?.addEventListener('change',syncExamSqlField);
  if($('examSqlImport'))$('examSqlImport').onclick=()=>{$('examSqlFile').value='';$('examSqlFile').click();};
  if($('examSqlFile'))$('examSqlFile').onchange=async()=>{
    const file=$('examSqlFile').files?.[0];
    if(!file)return;
    if(file.size>sqlSetupLimit){$('examSqlMsg').textContent='Il file supera i 200 KB.';$('examSqlMsg').className='error';return;}
    $('examSqlSetup').value=(await file.text()).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
    tryExamSql();
  };
  if($('examSqlTry'))$('examSqlTry').onclick=tryExamSql;
  syncExamSqlField();
});
