/* Motore didattico SELECT, senza eval né dipendenze esterne. */
const DB={
 reparti:{cols:['codice','reparto'],rows:[[10,'Vendite'],[20,'Supporto'],[30,'Logistica']]},
 incarichi:{cols:['persona','codice'],rows:[['Ada',10],['Nico',10],['Lia',20],['Teo',null]]},
 ordini:{cols:['id','cliente','prodotto','importo','stato','cliente_id'],rows:[
 [101,'Anna Rossi','Laptop',1299,'consegnato',1],[102,'Marco Bianchi','Mouse',25,'in preparazione',2],
 [103,'Lucia Verdi','Monitor 27"',349,'consegnato',3],[104,'Paolo Neri','Tastiera',79,'spedito',4],
 [105,'Sara Colombo','Stampante',199,'consegnato',5],[106,'Davide Greco','Cuffie wireless',149,'annullato',6],
 [107,'Elena Ferri','Tablet',499,'consegnato',7],[108,'Luca Riva','Webcam',59,'in preparazione',8]]},
 clienti:{cols:['id','nome','citta'],rows:[[1,'Anna Rossi','Milano'],[2,'Marco Bianchi','Roma'],[3,'Lucia Verdi','Torino'],[4,'Paolo Neri','Roma'],[5,'Sara Colombo','Milano'],[6,'Davide Greco','Brescia'],[7,'Elena Ferri','Torino'],[8,'Luca Riva','Milano'],[9,'Giulia Conti','Bergamo']]}
};
function tokenize(sql){
 if(sql.length>12000)throw Error('Query troppo lunga per questo laboratorio.');
 const tokens=[];let i=0;
 while(i<sql.length){const rest=sql.slice(i);let m;
  if((m=rest.match(/^\s+/))||(m=rest.match(/^--[^\n]*/))||(m=rest.match(/^\/\*[\s\S]*?\*\//))){i+=m[0].length;continue;}
  if((m=rest.match(/^'(?:''|[^'])*'/))){tokens.push({t:'str',v:m[0].slice(1,-1).replace(/''/g,"'")});}
  else if((m=rest.match(/^(?:`(?:``|[^`])+`|"(?:""|[^"])+")/))){tokens.push({t:'id',v:m[0].slice(1,-1).toLowerCase(),quoted:true});}
  else if((m=rest.match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/))){tokens.push({t:'num',v:Number(m[0])});}
  else if((m=rest.match(/^[a-zA-Z_][a-zA-Z_0-9]*/))){tokens.push({t:'id',v:m[0].toLowerCase()});}
  else if((m=rest.match(/^(?:<=|>=|<>|!=|==|[(),.*+\-\/%=<>;])/))){tokens.push({t:'sym',v:m[0]});}
  else throw Error('Simbolo non riconosciuto vicino a: '+rest.slice(0,20));
  i+=m[0].length;if(tokens.length>2500)throw Error('Query troppo complessa.');
 }tokens.push({t:'eof',v:'<fine query>'});return tokens;
}
const RESERVED=new Set('select from where group by having order limit offset asc desc join inner left right full outer cross on as distinct and or not in is null between like exists union all case when then else end true false'.split(' '));
class Parser{
 constructor(sql){this.ts=tokenize(sql);this.i=0;this.depth=0;}
 cur(){return this.ts[this.i]||this.ts.at(-1)}
 is(v){const t=this.cur();return (t.t==='id'&&!t.quoted||t.t==='sym')&&t.v===v;}
 eat(v){if(this.is(v)){this.i++;return true;}return false;}
 need(v){if(!this.eat(v))throw Error('Atteso '+v.toUpperCase()+', trovato '+this.cur().v+'.');}
 ident(){const t=this.cur();if(t.t!=='id'||(!t.quoted&&RESERVED.has(t.v)))throw Error('Atteso un nome di tabella, colonna o alias; trovato '+t.v+'.');this.i++;return t.v;}
 alias(){if(this.eat('as'))return this.ident();const t=this.cur();if(t.t==='id'&&(t.quoted||!RESERVED.has(t.v)))return this.ident();return null;}
 list(fn){const a=[fn()];while(this.eat(','))a.push(fn());return a;}
 table(){const name=this.ident();return {name,alias:this.alias()||name};}
 query(){if(++this.depth>12)throw Error('Troppe sottoquery annidate.');this.need('select');const distinct=this.eat('distinct');const fields=this.list(()=>{let e=this.expr();return {e,alias:this.alias()}});let from=null,joins=[];
 if(this.eat('from')){from=this.table();while(true){let kind;if(this.eat(',')){kind='cross';}else if(this.eat('inner')){this.need('join');kind='inner';}else if(this.eat('left')){this.eat('outer');this.need('join');kind='left';}else if(this.eat('right')){this.eat('outer');this.need('join');kind='right';}else if(this.eat('full')){this.eat('outer');this.need('join');kind='full';}else if(this.eat('cross')){this.need('join');kind='cross';}else if(this.eat('join')){kind='inner';}else break;const table=this.table();const on=kind==='cross'?null:(this.need('on'),this.expr());joins.push({kind,table,on});}}
 const where=this.eat('where')?this.expr():null;let group=[];if(this.eat('group')){this.need('by');group=this.list(()=>this.expr());}const having=this.eat('having')?this.expr():null;let order=[];if(this.eat('order')){this.need('by');order=this.list(()=>{const e=this.expr();const dir=this.eat('desc')?-1:(this.eat('asc'),1);return {e,dir};});}
 let limit=null,offset=null;if(this.eat('limit')){limit=this.expr();if(this.eat(',')){offset=limit;limit=this.expr();}else if(this.eat('offset'))offset=this.expr();}
 this.depth--;return{distinct,fields,from,joins,where,group,having,order,limit,offset};}
 parse(){const q=this.query();this.eat(';');if(this.cur().t!=='eof')throw Error('Clausola non supportata o elemento inatteso: '+this.cur().v+'.');return q;}
 expr(min=0){let l=this.primary();for(;;){let op=this.cur().v;let neg=false;if(this.is('not')&&['in','like','between'].includes(this.ts[this.i+1]?.v)){op=this.ts[this.i+1].v;neg=true;}const prec=({or:1,and:2,'=':3,'==':3,'<>':3,'!=':3,'<':3,'>':3,'<=':3,'>=':3,is:3,in:3,like:3,between:3,'+':4,'-':4,'*':5,'/':5,'%':5})[op];if(!prec||prec<min||this.cur().t==='str'||this.cur().quoted)break;this.i+=neg?2:1;
 if(op==='is'){const not=this.eat('not');this.need('null');l={k:'isnull',a:l,not};}
 else if(op==='between'){const lo=this.expr(4);this.need('and');const hi=this.expr(4);l={k:'between',a:l,lo,hi,not:neg};}
 else if(op==='in'){this.need('(');const values=this.is('select')?{q:this.query()}:{list:this.list(()=>this.expr())};this.need(')');l={k:'in',a:l,...values,not:neg};}
 else{l={k:'bin',op,a:l,b:this.expr(prec+1),not:neg};}
 }return l;}
 primary(){const t=this.cur();if(this.eat('not'))return{k:'un',op:'not',a:this.expr(3)};if(this.eat('-'))return{k:'un',op:'-',a:this.expr(6)};if(this.eat('+'))return{k:'un',op:'+',a:this.expr(6)};if(this.eat('exists')){this.need('(');const q=this.query();this.need(')');return{k:'exists',q};}if(this.eat('(')){const x=this.is('select')?{k:'sub',q:this.query()}:this.expr();this.need(')');return x;}if(this.eat('*'))return{k:'star',table:null};if(this.eat('null'))return{k:'lit',v:null};if(this.eat('true'))return{k:'lit',v:1};if(this.eat('false'))return{k:'lit',v:0};if(t.t==='num'||t.t==='str'){this.i++;return{k:'lit',v:t.v};}
 if(t.t==='id'){const name=this.ident();if(this.eat('(')){const distinct=this.eat('distinct');const args=this.eat(')')?[]:this.list(()=>this.expr());if(args.length)this.need(')');return{k:'fn',name,args,distinct};}if(this.eat('.'))return this.eat('*')?{k:'star',table:name}:{k:'col',table:name,name:this.ident()};return{k:'col',table:null,name};}throw Error('Espressione non valida vicino a '+t.v+'.');}
}
const AGG=new Set(['count','sum','avg','min','max']);
function hasAgg(e){if(!e)return false;if(e.k==='fn'&&AGG.has(e.name))return true;if(e.k==='sub'||e.k==='exists')return false;return ['a','b','lo','hi'].some(k=>hasAgg(e[k]))||(e.args||e.list||[]).some(hasAgg);}
const truth=x=>x==null?null:typeof x==='string'?Boolean(Number(x)):Boolean(x);
const not=x=>truth(x)==null?null:!truth(x);
const eq=(a,b)=>a==null||b==null?null:a===b;
function and(a,b){a=truth(a);b=truth(b);return a===false||b===false?false:a==null||b==null?null:true;}
function or(a,b){a=truth(a);b=truth(b);return a===true||b===true?true:a==null||b==null?null:false;}
function cmp(a,b){if(a===b)return 0;if(a==null)return -1;if(b==null)return 1;if(typeof a!==typeof b)return typeof a==='number'?-1:1;return a<b?-1:1;}
function value(e,env,group=null,aliases=null){if(!e)return null;switch(e.k){
 case 'lit':return e.v;
 case 'col':{if(!e.table&&aliases&&Object.hasOwn(aliases,e.name))return aliases[e.name];const arr=Object.entries(env||{}).filter(([a,t])=>(!e.table||a===e.table)&&Object.hasOwn(t,e.name));if(arr.length>1)throw Error('Colonna ambigua: '+e.name+'. Specifica la tabella.');if(arr.length===0)throw Error('Colonna sconosciuta: '+(e.table?e.table+'.':'')+e.name+'.');return arr[0][1][e.name];}
 case 'star':throw Error('* può essere utilizzato in SELECT o COUNT(*).');
 case 'un':{const a=value(e.a,env,group,aliases);return e.op==='not'?not(a):a==null?null:e.op==='-'?-Number(a):Number(a);}
 case 'isnull':return e.not?value(e.a,env,group,aliases)!=null:value(e.a,env,group,aliases)==null;
 case 'between':{const a=value(e.a,env,group,aliases),lo=value(e.lo,env,group,aliases),hi=value(e.hi,env,group,aliases);const v=a==null||lo==null||hi==null?null:cmp(a,lo)>=0&&cmp(a,hi)<=0;return e.not?not(v):v;}
 case 'in':{const a=value(e.a,env,group,aliases);const rs=e.q?execute(e.q):null;if(rs&&rs.cols.length!==1)throw Error('La sottoquery IN deve restituire una colonna.');const list=rs?rs.rows.map(r=>r[0]):e.list.map(x=>value(x,env,group,aliases));const v=list.some(b=>eq(a,b)===true)?true:a==null||list.some(b=>b==null)?null:false;return e.not?not(v):v;}
 case 'sub':{const r=execute(e.q);if(r.cols.length!==1)throw Error('La sottoquery scalare deve avere una colonna.');if(r.rows.length>1)throw Error('La sottoquery scalare restituisce più di una riga.');return r.rows[0]?.[0]??null;}
 case 'exists':return execute(e.q).rows.length>0;
 case 'bin':{const a=value(e.a,env,group,aliases),b=value(e.b,env,group,aliases);if(e.op==='and')return and(a,b);if(e.op==='or')return or(a,b);if(a==null||b==null)return null;switch(e.op){case '=':case '==':return eq(a,b);case '<>':case '!=':return !eq(a,b);case '<':return cmp(a,b)<0;case '>':return cmp(a,b)>0;case '<=':return cmp(a,b)<=0;case '>=':return cmp(a,b)>=0;case '+':return Number(a)+Number(b);case '-':return Number(a)-Number(b);case '*':return Number(a)*Number(b);case '/':return Number(b)===0?null:Number(a)/Number(b);case '%':return Number(b)===0?null:Number(a)%Number(b);case 'like':{const pattern=String(b).replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/%/g,'.*').replace(/_/g,'.');const v=new RegExp('^'+pattern+'$','is').test(String(a));return e.not?!v:v;}}break;}
 case 'fn':{if(!AGG.has(e.name))throw Error('Funzione non supportata: '+e.name.toUpperCase()+'.');if(!group)throw Error('Funzione di aggregazione non ammessa in questa clausola.');if(e.args.length!==1)throw Error(e.name.toUpperCase()+' richiede un argomento.');if(e.args[0].k==='star'){if(e.name!=='count'||e.distinct)throw Error('Solo COUNT(*) supporta questo argomento.');return group.length;}let vals=group.map(r=>value(e.args[0],r)).filter(v=>v!=null);if(e.distinct)vals=[...new Set(vals)];if(e.name==='count')return vals.length;if(!vals.length)return null;if(e.name==='sum')return vals.reduce((a,b)=>a+Number(b),0);if(e.name==='avg')return vals.reduce((a,b)=>a+Number(b),0)/vals.length;if(e.name==='min')return vals.reduce((a,b)=>cmp(a,b)<=0?a:b);if(e.name==='max')return vals.reduce((a,b)=>cmp(a,b)>=0?a:b);}
 }throw Error('Espressione non supportata.');}
function exprName(e){if(e.k==='col')return e.name;if(e.k==='star')return '*';if(e.k==='lit')return typeof e.v==='string'?"'"+e.v+"'":String(e.v);if(e.k==='fn')return e.name.toUpperCase()+'('+(e.distinct?'DISTINCT ':'')+e.args.map(exprName).join(', ')+')';if(e.k==='bin')return exprName(e.a)+' '+e.op+' '+exprName(e.b);return 'espressione';}
function tableObj(t,row){return Object.fromEntries(t.cols.map((c,i)=>[c,row?.[i]??null]));}
function execute(q){const defs=Object.create(null);function register(ref){const t=DB[ref.name];if(!t||!Array.isArray(t.cols))throw Error('Tabella sconosciuta: '+ref.name+'.');if(Object.hasOwn(defs,ref.alias))throw Error('Alias duplicato: '+ref.alias+'.');defs[ref.alias]=t;return t;}
 let envs=[{}];if(q.from){const t=register(q.from);envs=t.rows.map(r=>({[q.from.alias]:tableObj(t,r)}));}for(const j of q.joins){
   const leftBlank=Object.fromEntries(Object.entries(defs).map(([alias, table])=>[alias,tableObj(table,null)]));
   const t=register(j.table),next=[],matchedRight=new Set();
   if(j.on) value(j.on,{...leftBlank,[j.table.alias]:tableObj(t,null)});
   for(const left of envs){
     let matched=false;
     for(const [index,row] of t.rows.entries()){
       const combined={...left,[j.table.alias]:tableObj(t,row)};
       if(!j.on||truth(value(j.on,combined))===true){
         next.push(combined);
         if(next.length>10000)throw Error('Risultato intermedio troppo grande.');
         matched=true;
         matchedRight.add(index);
       }
     }
     if(!matched&&(j.kind==='left'||j.kind==='full'))next.push({...left,[j.table.alias]:tableObj(t,null)});
   }
   if(j.kind==='right'||j.kind==='full'){
     for(const [index,row] of t.rows.entries()){
       if(!matchedRight.has(index))next.push({...leftBlank,[j.table.alias]:tableObj(t,row)});
     }
   }
   envs=next;
   if(envs.length>10000)throw Error('Risultato intermedio troppo grande.');
 }
 const blank=Object.fromEntries(Object.entries(defs).map(([a,t])=>[a,tableObj(t,null)]));if(q.where){if(hasAgg(q.where))throw Error('Usa HAVING, non WHERE, per filtrare un’aggregazione.');value(q.where,blank);envs=envs.filter(r=>truth(value(q.where,r))===true);}
 const fields=[];for(const f of q.fields){if(f.e.k==='star'){const keys=f.e.table?[f.e.table]:Object.keys(defs);if(!keys.length)throw Error('SELECT * richiede una tabella.');for(const a of keys){if(!Object.hasOwn(defs,a))throw Error('Tabella o alias sconosciuto: '+a+'.');for(const c of defs[a].cols)fields.push({e:{k:'col',table:a,name:c},alias:null});}}else fields.push(f);}
 const cols=fields.map(f=>f.alias||exprName(f.e));const aggregate=q.group.length>0||fields.some(f=>hasAgg(f.e))||hasAgg(q.having)||q.order.some(o=>hasAgg(o.e));
 let groups;if(aggregate){const m=new Map();if(!q.group.length)m.set('all',envs);else for(const r of envs){const a=q.group.map(e=>value(e,r));const key=JSON.stringify(a);if(!m.has(key))m.set(key,[]);m.get(key).push(r);}groups=[...m.values()];}else groups=envs.map(r=>[r]);
 // Verifica anche le colonne di un risultato vuoto.
 if(!groups.length)for(const f of fields)value(f.e,blank,aggregate?[]:null);
 let result=[];for(const g of groups){const env=g[0]||blank,ctx=aggregate?g:null;const cells=fields.map(f=>value(f.e,env,ctx));const aliases=Object.fromEntries(cols.map((c,i)=>[c.toLowerCase(),cells[i]]));if(q.having&&truth(value(q.having,env,ctx,aliases))!==true)continue;const ord=q.order.map(o=>o.e.k==='lit'&&Number.isInteger(o.e.v)&&o.e.v>=1&&o.e.v<=cells.length?cells[o.e.v-1]:value(o.e,env,ctx,aliases));result.push({cells:cells.map(v=>typeof v==='boolean'?Number(v):v),ord});}
 if(q.distinct){const seen=new Set();result=result.filter(r=>{const k=JSON.stringify(r.cells);if(seen.has(k))return false;seen.add(k);return true;});}if(q.order.length)result.sort((a,b)=>{for(let i=0;i<q.order.length;i++){const c=cmp(a.ord[i],b.ord[i])*q.order[i].dir;if(c)return c;}return 0;});if(q.limit){const limit=value(q.limit,{}),off=q.offset?value(q.offset,{}):0;if(!Number.isInteger(limit)||!Number.isInteger(off)||limit<0||off<0)throw Error('LIMIT e OFFSET richiedono interi non negativi.');result=result.slice(off,off+limit);}
 return {cols,rows:result.map(r=>r.cells)};}
function runSQL(sql){return /^\s*CREATE TABLE/i.test(sql)?createSchema(sql):execute(new Parser(sql).parse());}

/* Lezioni, esempi e consegne. Le query sono eseguite dal motore locale. */
const baseCols=['id','cliente','prodotto','importo','stato'];
const S=(name,sub,sql,text,opts={})=>({name,sub,sql,text,...opts});
const T=(prompt,sql,hint,starter='',options={})=>({prompt,sql,hint,starter,...options});
const L=(topic,title,scenario,steps,practice,challenge)=>({topic,title,scenario,steps,practice,challenge});
const q=(...lines)=>lines.join('\n');
const lessons=[
L('CREATE TABLE','Costruisci la prima tabella','Prima di interrogare un database, occorre definire la struttura delle sue tabelle.',[
 S('CREATE TABLE','Il contenitore', 'CREATE TABLE prodotti (id INT);','<code>CREATE TABLE</code> crea una tabella vuota. Il nome identifica la tabella e tra parentesi troviamo le colonne.',{active:'CREATE TABLE'}),
 S('Tipi di dato','Definire le colonne','CREATE TABLE prodotti (\n  id INT,\n  nome VARCHAR(60),\n  prezzo DECIMAL(8,2)\n);','Ogni colonna ha un tipo: <code>INT</code> per interi, <code>VARCHAR(60)</code> per testo e <code>DECIMAL(8,2)</code> per valori decimali.',{active:'TIPI'}),
 S('Vincoli di colonna','Identificare ogni riga','CREATE TABLE prodotti (\n  id INT PRIMARY KEY,\n  nome VARCHAR(60) NOT NULL,\n  prezzo DECIMAL(8,2)\n);','La <code>PRIMARY KEY</code> identifica univocamente una riga e non può essere NULL. <code>NOT NULL</code> rende obbligatorio il nome.',{active:'VINCOLI'})],
 T('Crea la tabella categorie con id INT come chiave primaria e nome VARCHAR(50) obbligatorio.','CREATE TABLE categorie (id INT PRIMARY KEY, nome VARCHAR(50) NOT NULL);','Definisci le colonne tra parentesi, separate da virgole.','CREATE TABLE categorie (\n  id INT ___,\n  nome VARCHAR(50) ___\n);'),
 T('Crea la tabella fornitori con id INT chiave primaria, nome VARCHAR(80) obbligatorio e email VARCHAR(100).','CREATE TABLE fornitori (id INT PRIMARY KEY, nome VARCHAR(80) NOT NULL, email VARCHAR(100));','Usa PRIMARY KEY per id e NOT NULL per nome.')),
L('Chiavi e relazioni','Collega due tabelle','I prodotti appartengono a categorie: rappresentiamo la relazione con una chiave esterna.',[
 S('PRIMARY KEY','La tabella padre','CREATE TABLE categorie (id INT PRIMARY KEY, nome VARCHAR(50) NOT NULL);','La chiave primaria id identifica ogni categoria.',{active:'PRIMARY KEY'}),
 S('FOREIGN KEY','La tabella figlia','CREATE TABLE prodotti (\n id INT PRIMARY KEY,\n nome VARCHAR(60),\n categoria_id INT,\n FOREIGN KEY (categoria_id) REFERENCES categorie(id)\n);','La chiave esterna collega categoria_id alla chiave id della tabella categorie. Una categoria può avere molti prodotti.',{active:'FOREIGN KEY'})],
 T('Crea articoli con id INT PRIMARY KEY e categoria_id INT come chiave esterna verso categorie(id).','CREATE TABLE articoli (id INT PRIMARY KEY, categoria_id INT, FOREIGN KEY (categoria_id) REFERENCES categorie(id));','Aggiungi FOREIGN KEY (categoria_id) REFERENCES categorie(id).','CREATE TABLE articoli (\n id INT PRIMARY KEY,\n categoria_id INT,\n ___\n);'),
 T('Crea ricambi con id INT PRIMARY KEY, nome VARCHAR(60) e categoria_id INT collegata a categorie(id).','CREATE TABLE ricambi (id INT PRIMARY KEY, nome VARCHAR(60), categoria_id INT, FOREIGN KEY (categoria_id) REFERENCES categorie(id));','Usa la stessa relazione della tabella prodotti.')),

L('SELECT e FROM','Trova i 3 ordini consegnati più ricchi','Il direttore di Dilum Shop vuole individuare i tre ordini consegnati di valore maggiore. Scopri l’ordine logico delle clausole.',[
 S('FROM','La tabella di partenza',q('SELECT *','FROM ordini;'),'La clausola <code>FROM ordini</code> indica da quale tabella provengono i dati. <code>SELECT *</code> restituisce tutte le colonne. Senza ORDER BY, l’ordine delle righe non è garantito.',{active:'FROM'}),
 S('WHERE','Il filtro delle righe',q('SELECT *','FROM ordini',"WHERE stato = 'consegnato';"),'WHERE valuta la condizione per ciascuna riga. Le quattro righe barrate non soddisfano la condizione e vengono escluse.',{active:'WHERE',before:'SELECT * FROM ordini;',key:'id'}),
 S('SELECT','La scelta delle colonne',q('SELECT id, cliente, importo','FROM ordini',"WHERE stato = 'consegnato';"),'Ora <code>SELECT</code> sceglie quali colonne devono apparire nel risultato. Le altre colonne non sono eliminate dal database.',{active:'SELECT'}),
 S('ORDER BY','L’ordinamento',q('SELECT id, cliente, importo','FROM ordini',"WHERE stato = 'consegnato'",'ORDER BY importo DESC;'),'DESC ordina le quattro righe rimaste dall’importo più alto al più basso.',{active:'ORDER BY'}),
 S('LIMIT','Il risultato finale',q('SELECT id, cliente, importo','FROM ordini',"WHERE stato = 'consegnato'",'ORDER BY importo DESC','LIMIT 3;'),'LIMIT 3 conserva soltanto le prime tre righe del risultato ordinato: Anna Rossi, Elena Ferri e Lucia Verdi.',{active:'LIMIT',gold:true})],
 T('Mostra soltanto il nome del cliente e il prodotto di tutti gli ordini.','SELECT cliente, prodotto FROM ordini;','Sostituisci * con i nomi delle due colonne, separati da una virgola.','SELECT ___, ___\nFROM ordini;'),
 T('Visualizza id, prodotto e importo di tutti gli ordini, in quest’ordine.','SELECT id, prodotto, importo FROM ordini;','Scrivi una SELECT con tre colonne e indica la tabella ordini.')),
L('WHERE e confronti','Cerca gli ordini che ti interessano','Il responsabile commerciale vuole filtrare gli ordini per importo e stato.',[
 S('FROM','I dati iniziali','SELECT *\nFROM ordini;','Tutti gli ordini sono disponibili prima del filtro.',{active:'FROM'}),
 S('WHERE','Confronti numerici',q('SELECT *','FROM ordini','WHERE importo >= 200;'),'WHERE confronta i valori riga per riga. <code>>=</code> significa maggiore o uguale; <code>&lt;&gt;</code> significa diverso. I valori numerici non richiedono apici.',{active:'WHERE',before:'SELECT * FROM ordini;',key:'id'}),
 S('=','Confronti testuali',q('SELECT id, cliente, stato','FROM ordini',"WHERE stato = 'spedito';"),'Una stringa SQL si racchiude tra apici singoli. Il confronto seleziona solo le righe con lo stato spedito.',{active:'WHERE'}),
 S('BETWEEN','Intervallo inclusivo',q('SELECT id, cliente, importo','FROM ordini','WHERE importo BETWEEN 100 AND 500;'),'BETWEEN comprende entrambi gli estremi: in questo caso 100 e 500.',{active:'WHERE'}),
 S('LIKE','Ricerca per modello',q('SELECT cliente, prodotto','FROM ordini',"WHERE prodotto LIKE 'M%';"),'LIKE permette di cercare un modello di testo. <code>%</code> rappresenta zero o più caratteri; <code>_</code> un solo carattere.',{active:'WHERE'})],
 T('Mostra tutte le colonne degli ordini con importo inferiore a 100 euro.','SELECT * FROM ordini WHERE importo < 100;','Inferiore a significa <.','SELECT *\nFROM ordini\nWHERE ___;'),
 T('Visualizza cliente e importo degli ordini con importo maggiore o uguale a 300 euro.','SELECT cliente, importo FROM ordini WHERE importo >= 300;','Almeno 300 include anche 300: usa >=.')),
L('AND, OR e NOT','Combina più condizioni','Il negozio deve individuare ordini che rispettano più requisiti contemporaneamente.',[
 S('AND','Entrambe le condizioni',q('SELECT id, cliente, importo, stato','FROM ordini',"WHERE stato = 'consegnato'",'  AND importo > 300;'),'AND è vero quando entrambe le condizioni sono vere. Qui non basta essere consegnati: l’importo deve superare 300 euro.',{active:'WHERE'}),
 S('OR','Almeno una condizione',q('SELECT id, cliente, stato','FROM ordini',"WHERE stato = 'spedito'", "   OR stato = 'annullato';"),'OR è vero quando almeno una delle condizioni è vera.',{active:'WHERE'}),
 S('NOT','Negazione',q('SELECT id, cliente, stato','FROM ordini',"WHERE NOT (stato = 'consegnato');"),'NOT inverte il valore logico della condizione. In questo esempio seleziona gli ordini non consegnati.',{active:'WHERE'}),
 S('()','Precedenza logica',q('SELECT id, cliente, importo, stato','FROM ordini',"WHERE (stato = 'consegnato'", "    OR stato = 'spedito')",'  AND importo > 100;'),'Le parentesi chiariscono la precedenza. SQL valuta NOT prima di AND, e AND prima di OR.',{active:'WHERE'})],
 T('Mostra id, cliente e importo degli ordini consegnati con importo superiore a 200.','SELECT id, cliente, importo FROM ordini WHERE stato = \'consegnato\' AND importo > 200;','Le due condizioni devono essere entrambe vere.','SELECT id, cliente, importo\nFROM ordini\nWHERE ___ AND ___;'),
 T('Mostra id, cliente e stato degli ordini spediti oppure annullati.','SELECT id, cliente, stato FROM ordini WHERE stato = \'spedito\' OR stato = \'annullato\';','Puoi usare OR oppure IN con i due stati.')),
L('ORDER BY e LIMIT','Costruisci la classifica degli ordini','Il direttore vuole confrontare gli importi e vedere i risultati più importanti.',[
 S('ASC','Dal più piccolo al più grande',q('SELECT id, cliente, importo','FROM ordini','ORDER BY importo ASC;'),'ASC ordina in modo crescente ed è il valore predefinito se non specifichi ASC o DESC.',{active:'ORDER BY'}),
 S('DESC','Dal più grande al più piccolo',q('SELECT id, cliente, importo','FROM ordini','ORDER BY importo DESC;'),'DESC applica l’ordinamento decrescente.',{active:'ORDER BY'}),
 S('LIMIT','Seleziona i primi risultati',q('SELECT id, cliente, importo','FROM ordini','ORDER BY importo DESC','LIMIT 3;'),'LIMIT si applica al risultato ordinato. Senza ORDER BY, LIMIT non garantisce di ottenere i valori maggiori o minori.',{active:'LIMIT',gold:true}),
 S('OFFSET','Salta i primi risultati',q('SELECT id, cliente, importo','FROM ordini','ORDER BY importo DESC','LIMIT 3 OFFSET 2;'),'OFFSET salta il numero indicato di righe; LIMIT stabilisce quante righe restituire.',{active:'LIMIT'})],
 T('Visualizza cliente e importo in ordine crescente.','SELECT cliente, importo FROM ordini ORDER BY importo ASC;','Usa ORDER BY importo ASC.','SELECT cliente, importo\nFROM ordini\nORDER BY ___;',{ordered:true}),
 T('Trova i due ordini meno costosi, mostrando id, cliente e importo in ordine crescente.','SELECT id, cliente, importo FROM ordini ORDER BY importo ASC LIMIT 2;','Ordina dal più piccolo e limita il risultato a due righe.', '',{ordered:true})),
L('DISTINCT','Elimina i valori duplicati','Il negozio vuole conoscere tutti gli stati degli ordini e le città in cui risiedono i clienti.',[
 S('SELECT','Valori ripetuti','SELECT stato\nFROM ordini;','Se selezioniamo solo stato, alcuni valori appaiono più volte.',{active:'SELECT'}),
 S('DISTINCT','Una sola copia','SELECT DISTINCT stato\nFROM ordini;','DISTINCT elimina i duplicati dal risultato della SELECT, non dalla tabella originale.',{active:'DISTINCT'}),
 S('DISTINCT + ORDER BY','Un elenco ordinato','SELECT DISTINCT citta\nFROM clienti\nORDER BY citta ASC;','Possiamo ordinare i valori distinti. Se DISTINCT precede più colonne, si considerano le combinazioni complete dei valori.',{active:'ORDER BY',source:'clienti'})],
 T('Elenca le città dei clienti senza ripetizioni.','SELECT DISTINCT citta FROM clienti;','Aggiungi DISTINCT dopo SELECT.','SELECT ___ citta\nFROM clienti;', {source:'clienti'}),
 T('Elenca gli stati degli ordini senza ripetizioni, in ordine alfabetico crescente.','SELECT DISTINCT stato FROM ordini ORDER BY stato ASC;','Usa DISTINCT e ORDER BY.','',{ordered:true})),
L('Funzioni di aggregazione','Calcola gli indicatori del negozio','Il direttore vuole conoscere il numero di ordini, il valore totale, la media e gli estremi.',[
 S('COUNT','Contare le righe','SELECT COUNT(*) AS totale\nFROM ordini;','COUNT(*) restituisce il numero di righe. COUNT(colonna) conta invece i valori non NULL. AS assegna un alias alla colonna del risultato.',{active:'SELECT'}),
 S('SUM','Somma degli importi','SELECT SUM(importo) AS totale\nFROM ordini;','SUM calcola la somma dei valori numerici non NULL.',{active:'SELECT'}),
 S('AVG','Media degli importi','SELECT AVG(importo) AS media\nFROM ordini;','AVG calcola la media aritmetica dei valori non NULL.',{active:'SELECT'}),
 S('MIN e MAX','Valori estremi','SELECT MIN(importo) AS minimo,\n       MAX(importo) AS massimo\nFROM ordini;','MIN e MAX trovano rispettivamente il valore minimo e massimo. Possiamo usare più funzioni nella stessa SELECT.',{active:'SELECT'}),
 S('WHERE + COUNT','Filtra e poi aggrega',q('SELECT COUNT(*) AS totale','FROM ordini',"WHERE stato = 'consegnato';"),'WHERE viene applicata prima dell’aggregazione: COUNT conta solo gli ordini che superano il filtro.',{active:'SELECT'})],
 T('Conta gli ordini consegnati. Chiama la colonna totale.',"SELECT COUNT(*) AS totale FROM ordini WHERE stato = 'consegnato';",'Combina COUNT(*) AS totale e WHERE.','SELECT COUNT(*) AS totale\nFROM ordini\nWHERE ___;', {names:true}),
 T('Calcola la somma degli importi degli ordini consegnati. Chiama la colonna incasso.',"SELECT SUM(importo) AS incasso FROM ordini WHERE stato = 'consegnato';",'Prima filtra gli ordini consegnati, poi usa SUM(importo).','',{names:true})),
L('GROUP BY e HAVING','Raggruppa gli ordini per stato','Il negozio vuole confrontare quantità e incassi dei diversi gruppi di ordini.',[
 S('FROM','Dati di partenza','SELECT stato, importo\nFROM ordini;','Ogni riga rappresenta un singolo ordine; più righe possono avere lo stesso stato.',{active:'FROM'}),
 S('GROUP BY','Forma i gruppi','SELECT stato, COUNT(*) AS totale\nFROM ordini\nGROUP BY stato;','GROUP BY crea un gruppo per ogni valore di stato. COUNT(*) calcola quante righe appartengono a ciascun gruppo.',{active:'GROUP BY'}),
 S('SUM','Aggrega ogni gruppo','SELECT stato, SUM(importo) AS incasso\nFROM ordini\nGROUP BY stato;','SUM calcola l’importo totale separatamente per ogni stato.',{active:'SELECT'}),
 S('HAVING','Filtra i gruppi','SELECT stato, COUNT(*) AS totale\nFROM ordini\nGROUP BY stato\nHAVING COUNT(*) >= 2;','HAVING filtra i gruppi già aggregati. WHERE, invece, filtra le righe prima di GROUP BY.',{active:'HAVING'}),
 S('WHERE + HAVING','Due filtri distinti','SELECT stato, COUNT(*) AS totale\nFROM ordini\nWHERE importo >= 100\nGROUP BY stato\nHAVING COUNT(*) >= 2;','Prima escludiamo le righe con importo inferiore a 100; poi formiamo i gruppi e teniamo quelli con almeno due righe.',{active:'HAVING'})],
 T('Conta gli ordini per ogni stato. Mostra stato e conteggio, con alias totale.','SELECT stato, COUNT(*) AS totale FROM ordini GROUP BY stato;','La colonna non aggregata deve comparire in GROUP BY.','SELECT stato, COUNT(*) AS totale\nFROM ordini\nGROUP BY ___;', {names:true}),
 T('Mostra stato e somma degli importi (alias incasso) solo per i gruppi il cui incasso supera 500 euro.','SELECT stato, SUM(importo) AS incasso FROM ordini GROUP BY stato HAVING SUM(importo) > 500;','HAVING SUM(importo) > 500 filtra dopo il raggruppamento.','',{names:true})),
L('JOIN','Collega clienti e ordini','Il database contiene due tabelle: ordini e clienti. Colleghiamo le informazioni attraverso una chiave esterna.',[
 S('FROM','La tabella ordini','SELECT id, cliente_id, importo\nFROM ordini;','cliente_id è la chiave esterna: si riferisce alla chiave primaria id della tabella clienti. Puoi aprire la tabella clienti in «Esplora il database»: ha un id univoco per cliente e Giulia Conti non ha ancora effettuato ordini.',{active:'FROM'}),
 S('INNER JOIN','Collega le righe corrispondenti','SELECT o.id, c.nome, c.citta, o.importo\nFROM ordini AS o\nINNER JOIN clienti AS c\n  ON o.cliente_id = c.id;','INNER JOIN restituisce le righe che trovano una corrispondenza. ON specifica la condizione di collegamento. o e c sono alias di tabella.',{active:'JOIN / ON'}),
 S('WHERE','Filtra dopo il collegamento',"SELECT o.id, c.nome, c.citta, o.importo\nFROM ordini AS o\nJOIN clienti AS c ON o.cliente_id = c.id\nWHERE c.citta = 'Milano';",'Dopo JOIN possiamo filtrare in base agli attributi di entrambe le tabelle.',{active:'WHERE'}),
 S('LEFT JOIN','Mantieni anche chi non ha ordini','SELECT c.nome, o.id AS ordine\nFROM clienti AS c\nLEFT JOIN ordini AS o\n  ON c.id = o.cliente_id;','LEFT JOIN conserva tutte le righe della tabella di sinistra. Se un cliente non ha un ordine, la colonna ordine vale NULL.',{active:'JOIN / ON'})],
 T('Mostra id dell’ordine e nome del cliente collegando ordini e clienti.','SELECT o.id, c.nome FROM ordini AS o JOIN clienti AS c ON o.cliente_id = c.id;','Collega o.cliente_id a c.id.','SELECT o.id, c.nome\nFROM ordini AS o\nJOIN clienti AS c ON ___;'),
 T('Mostra id dell’ordine e nome dei clienti che risiedono a Roma.',"SELECT o.id, c.nome FROM ordini AS o JOIN clienti AS c ON o.cliente_id = c.id WHERE c.citta = 'Roma';",'Dopo la JOIN, filtra la città con WHERE.')),
L('Sottoquery','Confronta gli ordini con un altro risultato','Alcune domande richiedono di calcolare un valore prima di poter filtrare le righe.',[
 S('AVG','Il valore di riferimento','SELECT AVG(importo) AS media\nFROM ordini;','La media degli importi è un singolo valore che può diventare il termine di confronto in un’altra query.',{active:'SELECT'}),
 S('Confronto con la media','Sottoquery scalare','SELECT id, cliente, importo\nFROM ordini\nWHERE importo > (\n  SELECT AVG(importo) FROM ordini\n);','Una sottoquery scalare restituisce un valore utilizzabile nella condizione esterna. Qui selezioniamo gli ordini sopra la media.',{active:'WHERE'}),
 S('IN','Confronto con più risultati',"SELECT id, cliente, importo\nFROM ordini\nWHERE cliente_id IN (\n  SELECT id FROM clienti WHERE citta = 'Torino'\n);",'IN verifica se un valore appartiene all’insieme restituito dalla sottoquery. La sottoquery deve restituire una sola colonna.',{active:'WHERE'}),
 S('MAX','Trova il valore massimo','SELECT id, cliente, importo\nFROM ordini\nWHERE importo = (\n  SELECT MAX(importo) FROM ordini\n);','Confrontando ogni importo con il massimo otteniamo tutti gli ordini che condividono il valore massimo, anche in caso di parità.',{active:'WHERE'})],
 T('Mostra id, cliente e importo degli ordini con importo inferiore alla media. Usa una sottoquery.','SELECT id, cliente, importo FROM ordini WHERE importo < (SELECT AVG(importo) FROM ordini);','Confronta importo con il risultato di AVG(importo).','SELECT id, cliente, importo\nFROM ordini\nWHERE importo < (\n  ___\n);',{needsSub:true}),
 T('Mostra id, cliente e importo degli ordini dei clienti di Milano. Usa IN e una sottoquery sulla tabella clienti.',"SELECT id, cliente, importo FROM ordini WHERE cliente_id IN (SELECT id FROM clienti WHERE citta = 'Milano');",'La sottoquery deve restituire gli id dei clienti di Milano.','',{needsSub:true}))
];


const modificaDati=L('INSERT, UPDATE e DELETE','Aggiungi, aggiorna e cancella righe','Nel laboratorio lavori su inventario (id, prodotto, quantita). Ogni esecuzione riparte dai tre prodotti iniziali. Puoi provare più comandi insieme, separandoli con un punto e virgola.',[
 S('INSERT','Aggiungi un prodotto',"INSERT INTO inventario (id, prodotto, quantita)\nVALUES (4, 'Webcam', 5);",'Elenca le colonne e assegna a ciascuna un valore nello stesso ordine. Il risultato mostra la nuova riga insieme alle precedenti.',{active:'INSERT'}),
 S('UPDATE','Cambia le quantità',"UPDATE inventario\nSET quantita = quantita + 2\nWHERE id = 1;",'SET calcola il nuovo valore. WHERE seleziona la riga da cambiare. Senza WHERE, UPDATE riguarda tutte le righe.',{active:'UPDATE'}),
 S('DELETE','Elimina le righe esaurite',"DELETE FROM inventario\nWHERE quantita = 0;",'Sparisce solo la tastiera. La struttura di inventario resta disponibile. Senza WHERE, DELETE cancella tutte le righe.',{active:'DELETE'})
],T('Inserisci la Webcam con id 4 e quantità 5.',"INSERT INTO inventario (id, prodotto, quantita) VALUES (4, 'Webcam', 5);",'Elenca id, prodotto e quantita, quindi scrivi i valori nello stesso ordine.',"INSERT INTO inventario (id, prodotto, quantita)\nVALUES (___);"),
 T('Porta a 10 la quantità del Mouse (id 1), poi elimina tutti i prodotti esauriti. Scrivi entrambi i comandi.',"UPDATE inventario SET quantita = 10 WHERE id = 1;\nDELETE FROM inventario WHERE quantita = 0;",'Usa prima UPDATE con WHERE id = 1, poi DELETE con WHERE quantita = 0.'));
modificaDati.kind='mutation';

const modificaTabelle=L('ALTER, TRUNCATE e DROP','Modifica la struttura delle tabelle','Dopo CREATE TABLE puoi aggiungere o eliminare colonne, rinominare la tabella e decidere se svuotarla o rimuoverla. Il laboratorio usa una copia di inventario.',[
 S('ADD COLUMN','Aggiungi una colonna',"ALTER TABLE inventario\nADD COLUMN scorta_min INT DEFAULT 0;",'La colonna si aggiunge alla struttura. DEFAULT 0 inizializza anche le righe di questo esempio.',{active:'ALTER'}),
 S('DROP COLUMN','Elimina una colonna',"ALTER TABLE inventario\nDROP COLUMN quantita;",'La colonna e i suoi valori spariscono. Le altre colonne e le righe rimangono.',{active:'ALTER'}),
 S('RENAME TO','Rinomina la tabella',"ALTER TABLE inventario\nRENAME TO magazzino;",'Cambia il nome con cui ti riferisci alla tabella. I suoi dati e le sue colonne rimangono.',{active:'ALTER'}),
 S('TRUNCATE','Svuota la tabella',"TRUNCATE TABLE inventario;",'Il risultato ha zero righe e conserva le intestazioni. TRUNCATE dipende dal dialetto. SQLite non lo supporta: per svuotare una tabella si può usare DELETE FROM senza WHERE.',{active:'TRUNCATE'}),
 S('DROP TABLE','Rimuovi l’intera tabella',"DROP TABLE inventario;",'La tabella non esiste più. A differenza di TRUNCATE, spariscono anche le colonne.',{active:'DROP'})
],T('Aggiungi la colonna scorta_min di tipo INT con valore predefinito 0.',"ALTER TABLE inventario ADD COLUMN scorta_min INT DEFAULT 0;",'Scrivi ADD COLUMN dopo il nome della tabella.',"ALTER TABLE inventario\nADD COLUMN ___;"),
 T('Rinomina inventario in magazzino, poi svuota magazzino con TRUNCATE conservandone la struttura.',"ALTER TABLE inventario RENAME TO magazzino;\nTRUNCATE TABLE magazzino;",'Dopo RENAME TO, usa il nuovo nome nel secondo comando.'));
modificaTabelle.kind='mutation';

const joinSQL=(kind,where='')=>q('SELECT r.reparto, i.persona','FROM reparti AS r',kind+' JOIN incarichi AS i'+(kind==='CROSS'?'':' ON r.codice = i.codice'),...(where?[where]:[]),';');
const tipiJoin=L('Tipi di JOIN','Quali righe conserva ogni JOIN?','Confronta sempre le stesse tabelle: reparti e incarichi. Logistica non ha incarichi e Teo non ha ancora un reparto. Vendite compare due volte perché ha due persone.',[
 S('INNER JOIN','Solo le corrispondenze',joinSQL('INNER'),'Appaiono solo le coppie che soddisfano ON. Vendite compare due volte. Logistica e Teo restano fuori.',{active:'JOIN / ON'}),
 S('LEFT JOIN','Conserva la tabella a sinistra',joinSQL('LEFT'),'Ogni reparto compare anche senza incarichi. Logistica ottiene NULL nella colonna persona.',{active:'JOIN / ON'}),
 S('RIGHT JOIN','Conserva la tabella a destra',joinSQL('RIGHT'),'Ogni incarico compare anche senza reparto. Per Teo, reparto vale NULL. Puoi ottenere lo stesso insieme con LEFT JOIN scambiando i lati.',{active:'JOIN / ON'}),
 S('FULL OUTER JOIN','Conserva entrambi i lati',joinSQL('FULL OUTER'),'Restano sia Logistica senza incarico sia Teo senza reparto. Le colonne del lato mancante contengono NULL.',{active:'JOIN / ON'}),
 S('CROSS JOIN','Forma tutte le combinazioni',joinSQL('CROSS'),'Ogni reparto si combina con ogni incarico. Qui 3 × 4 produce 12 righe, senza una clausola ON.',{active:'JOIN / ON'}),
 S('Stessa tabella','Collega una tabella a sé stessa',q('SELECT a.persona AS prima, b.persona AS seconda','FROM incarichi AS a','INNER JOIN incarichi AS b ON a.codice = b.codice','WHERE a.persona < b.persona;'),'SELF JOIN descrive uno schema di utilizzo: la stessa tabella compare due volte con alias diversi. La condizione finale evita di abbinare una persona a sé stessa e di ripetere la coppia in ordine inverso.',{active:'JOIN / ON'}),
 S('Colonne omonime','Collega le colonne con lo stesso nome',joinSQL('INNER'),'NATURAL JOIN usa automaticamente tutte le colonne che hanno lo stesso nome. Qui l’unica è codice. Il laboratorio esegue l’INNER JOIN equivalente con ON esplicito, così puoi vedere la condizione.',{active:'JOIN / ON'}),
 S('Con corrispondenza','Conserva le righe che hanno almeno una corrispondenza',q('SELECT reparto','FROM reparti','WHERE codice IN (SELECT codice FROM incarichi);'),'IN esprime un semijoin (semi-join). Vendite appare una sola volta, anche con due incarichi. La query introduce la sottoquery della prossima lezione.',{active:'WHERE'}),
 S('Senza corrispondenza','Trova le righe senza corrispondenza',joinSQL('LEFT','WHERE i.codice IS NULL'),'Questa combinazione di LEFT JOIN e IS NULL esprime un anti-join e lascia solo Logistica. La condizione controlla il lato destro: se manca la corrispondenza, il suo codice è NULL.',{active:'WHERE'})
],T('Mostra reparto e persona conservando tutti gli incarichi, anche quelli senza reparto. Usa RIGHT JOIN.',joinSQL('RIGHT'),'Metti incarichi a destra e collega i codici.',"SELECT r.reparto, i.persona\nFROM reparti AS r\n___ JOIN incarichi AS i ON r.codice = i.codice;",{source:'reparti',joinKind:'right'}),
 T('Mostra reparto e persona includendo sia i reparti senza incarichi sia gli incarichi senza reparto. Usa FULL OUTER JOIN.',joinSQL('FULL OUTER'),'Usa FULL OUTER JOIN con la stessa condizione di collegamento.','',{source:'reparti',joinKind:'full'}));
tipiJoin.kind='joinTypes';

lessons.forEach((lesson,id)=>lesson.id=id);
modificaDati.id=11;
modificaTabelle.id=12;
tipiJoin.id=13;
lessons.splice(2,0,modificaDati,modificaTabelle);
lessons.splice(12,0,tipiJoin);

function initialInventory(){
  return {name:'inventario',cols:['id','prodotto','quantita'],rows:[[1,'Mouse',8],[2,'Tastiera',0],[3,'Monitor',3]],removed:false,types:{id:'INT',prodotto:'TEXT',quantita:'INT'}};
}
function runMutation(sql){
  const table=initialInventory();
  const parser=new Parser(sql);
  const commands=[];
  const validateColumn=name=>{
    const i=table.cols.indexOf(name);
    if(i===-1)throw Error('Colonna sconosciuta: '+name+'.');
    return i;
  };
  const requireTable=()=>{
    const name=parser.ident();
    if(table.removed||name!==table.name)throw Error('Tabella sconosciuta: '+name+'.');
  };
  const env=row=>({[table.name]:tableObj(table,row)});
  const validateRows=()=>{
    const index=table.cols.indexOf('id');
    if(index>=0){
      const ids=table.rows.map(row=>row[index]);
      if(ids.some(id=>!Number.isInteger(id))||new Set(ids).size!==ids.length)throw Error('La chiave primaria id richiede interi univoci e non NULL.');
    }
  };
  const predicate=()=>{
    if(!parser.eat('where'))return ()=>true;
    const expr=parser.expr();
    value(expr,env(null));
    return row=>truth(value(expr,env(row)))===true;
  };

  while(parser.cur().t!=='eof'){
    if(parser.eat('alter')){
      parser.need('table');requireTable();
      if(parser.eat('add')){
        parser.eat('column');
        const name=parser.ident();
        if(table.cols.includes(name))throw Error('La colonna '+name+' esiste già.');
        let type=parser.ident();
        if(!['int','integer','text','varchar'].includes(type))throw Error('Per ADD COLUMN usa INT, INTEGER, TEXT o VARCHAR(n).');
        if(type==='varchar'){
          parser.need('(');
          const size=parser.cur();
          if(size.t!=='num'||!Number.isInteger(size.v)||size.v<1)throw Error('VARCHAR richiede una lunghezza intera positiva.');
          parser.i++;
          parser.need(')');
          type='varchar('+size.v+')';
        }
        let defaultValue=null;
        if(parser.eat('default'))defaultValue=value(parser.expr(),{});
        table.cols.push(name);
        table.types[name]=(type==='integer'?'int':type).toUpperCase();
        table.rows.forEach(row=>row.push(defaultValue));
        commands.push('ADD');
      }else if(parser.eat('rename')){
        parser.need('to');
        table.name=parser.ident();
        commands.push('RENAME');
      }else{
        parser.need('drop');parser.eat('column');
        const name=parser.ident();
        const index=validateColumn(name);
        if(table.cols.length===1||name==='id')throw Error('Il laboratorio conserva la colonna chiave id.');
        table.cols.splice(index,1);
        delete table.types[name];
        table.rows.forEach(row=>row.splice(index,1));
        commands.push('DROP COLUMN');
      }
    }else if(parser.eat('insert')){
      parser.need('into');requireTable();
      let indices=table.cols.map((_,i)=>i);
      if(parser.eat('(')){
        indices=parser.list(()=>validateColumn(parser.ident()));
        parser.need(')');
      }
      if(new Set(indices).size!==indices.length)throw Error('Colonne ripetute in INSERT.');
      parser.need('values');
      do{
        parser.need('(');
        const entries=parser.list(()=>value(parser.expr(),{}));
        parser.need(')');
        if(entries.length!==indices.length)throw Error('Il numero di valori deve coincidere con il numero di colonne.');
        const row=table.cols.map(()=>null);
        indices.forEach((column,i)=>row[column]=entries[i]);
        table.rows.push(row);
      }while(parser.eat(','));
      commands.push('INSERT');
    }else if(parser.eat('update')){
      requireTable();parser.need('set');
      const assignments=parser.list(()=>{
        const column=validateColumn(parser.ident());
        parser.need('=');
        const expr=parser.expr();
        value(expr,env(null));
        return {column,expr};
      });
      if(new Set(assignments.map(a=>a.column)).size!==assignments.length)throw Error('Colonne ripetute in SET.');
      const matches=predicate();
      table.rows=table.rows.map(row=>{
        if(!matches(row))return row;
        const next=[...row];
        assignments.forEach(a=>next[a.column]=value(a.expr,env(row)));
        return next;
      });
      commands.push('UPDATE');
    }else if(parser.eat('delete')){
      parser.need('from');requireTable();
      const matches=predicate();
      table.rows=table.rows.filter(row=>!matches(row));
      commands.push('DELETE');
    }else if(parser.eat('truncate')){
      parser.eat('table');requireTable();
      table.rows=[];
      commands.push('TRUNCATE');
    }else if(parser.eat('drop')){
      parser.need('table');requireTable();
      table.removed=true;
      table.rows=[];
      commands.push('DROP TABLE');
    }else{
      throw Error('Usa ALTER TABLE, INSERT, UPDATE, DELETE, TRUNCATE o DROP TABLE.');
    }
    validateRows();
    if(parser.cur().t!=='eof')parser.need(';');
  }
  if(!commands.length)throw Error('Scrivi almeno un comando SQL.');
  return {...table,commands,cols:table.removed?[]:table.cols};
}


function mutationCaption(result){
  return result.removed?'Tabella eliminata':'Stato finale · '+result.name;
}
function showMutationResult(result){
  present(result,{caption:mutationCaption(result),empty:result.removed?'La tabella e la sua struttura sono state eliminate.':'La tabella è vuota. Le colonne sono ancora presenti.'});
}
function runMutationTask(verify,revealed){
  const task=currentTask(),key=taskKey(),sql=$('sqlInput').value;
  saved.drafts[key]=sql;
  persist();
  try{
    const result=runMutation(sql);
    lastResults[key]=result;
    setSource('result');
    showMutationResult(result);
    $('liveLabel').textContent='✓ Comandi eseguiti';
    if(revealed||!verify){
      feedback(revealed?'Soluzione di esempio mostrata.':'Comandi eseguiti su una copia. Usa «Verifica query» per controllare la consegna.');
      return;
    }
    const expected=runMutation(task.sql);
    const sameStructure=result.name===expected.name&&result.removed===expected.removed&&
      JSON.stringify(result.cols)===JSON.stringify(expected.cols)&&result.cols.every(col=>result.types[col]===expected.types[col]);
    const error=result.commands.join('|')!==expected.commands.join('|')
      ? 'Controlla quali comandi chiede la consegna e in quale ordine.'
      : !sameStructure ? 'Controlla il nome, le colonne, i tipi e lo stato finale della tabella.'
      : compareResults(result,expected,{});
    if(error){feedback(error,'bad');$('liveLabel').textContent='Da correggere';return;}
    saved.completed[key]=true;
    persist();
    updateProgress();
    $('stepStatus').textContent='✓ Completata';
    $('stepStatus').className='completion';
    feedback('Corretto! La tabella finale corrisponde alla consegna.','good');
    taskControls(true);
  }catch(e){
    delete lastResults[key];
    setSource('result');
    emptyResult('Nessuna modifica applicata.');
    $('liveLabel').textContent='Errore SQL';
    feedback(e.message,'bad');
  }
}

/* Interfaccia: editor ancorato, risultati paginati e verifica per equivalenza. */
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=new Intl.NumberFormat('it-IT',{maximumFractionDigits:4});
const ORDER=['FROM','JOIN / ON','WHERE','GROUP BY','HAVING','SELECT','DISTINCT','ORDER BY','LIMIT'];
const storageKey='dilum-sql-course-v3';
let saved={drafts:{},completed:{}};try{const x=JSON.parse(localStorage.getItem(storageKey)||'null');if(x&&typeof x==='object'){saved.drafts=x.drafts&&typeof x.drafts==='object'?x.drafts:{};saved.completed=x.completed&&typeof x.completed==='object'?x.completed:{};}}catch(e){}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch(e){}}
let lessonIndex=0,mode='guide',stepIndex=0,source='result',page=0,model=null;const positions={},lastResults={};
const currentLesson=()=>lessons[lessonIndex];const taskKey=()=>currentLesson().id+':'+mode;const currentTask=()=>currentLesson()[mode];const lessonDone=i=>!!saved.completed[lessons[i].id+':practice']&&!!saved.completed[lessons[i].id+':challenge'];function lessonMeta(lesson,index){const mins=Math.max(8,lesson.steps.length*2+(index<4?4:index>10?3:2));const level=index<6?'Principiante':index<11?'Intermedio':'Avanzato';return {mins,level,steps:lesson.steps.length};}
function renderExplanation(html){
  const explanation=$('explain');
  explanation.innerHTML=html;

  const sqlTerms=/\b(?:CREATE TABLE|ALTER TABLE|DROP TABLE|DROP COLUMN|ADD COLUMN|RENAME TO|TRUNCATE(?: TABLE)?|INSERT INTO|INSERT|DELETE FROM|DELETE|UPDATE|PRIMARY KEY|FOREIGN KEY|NOT NULL|IS NOT NULL|IS NULL|GROUP BY|ORDER BY|(?:(?:LEFT|RIGHT|FULL)(?: OUTER)?|INNER|CROSS|NATURAL|SELF) JOIN|JOIN|SELECT|DISTINCT|FROM|WHERE|HAVING|LIMIT|OFFSET|ASC|DESC|AS|ON|IN|AND|OR|NOT|LIKE|BETWEEN|EXISTS|COUNT(?:\(\*\))?|SUM|AVG|MIN|MAX|INTO|SET|VALUES|REFERENCES|DEFAULT|UNIQUE|NULL|INT(?:EGER)?|VARCHAR|DECIMAL|TEXT|DATE|BOOLEAN)(?![\w])/g;
  const walker=document.createTreeWalker(explanation,NodeFilter.SHOW_TEXT,{
    acceptNode(node){
      return node.parentElement.closest('code')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  for(const node of nodes){
    const value=node.textContent;
    const matches=[...value.matchAll(sqlTerms)];
    if(!matches.length)continue;
    const fragment=document.createDocumentFragment();
    let start=0;
    for(const match of matches){
      fragment.append(value.slice(start,match.index));
      const code=document.createElement('code');
      code.textContent=match[0];
      fragment.append(code);
      start=match.index+match[0].length;
    }
    fragment.append(value.slice(start));
    node.replaceWith(fragment);
  }
}
function sqlHighlight(line){const pattern=/'(?:''|[^'])*'|\b(?:SELECT|FROM|WHERE|AND|OR|NOT|AS|IN|IS|NULL|LIKE|BETWEEN|EXISTS|GROUP\s+BY|HAVING|ORDER\s+BY|ASC|DESC|LIMIT|OFFSET|DISTINCT|COUNT|SUM|AVG|MIN|MAX|(?:INNER|LEFT|RIGHT|FULL|CROSS)\s+(?:OUTER\s+)?JOIN|JOIN|ON|ALTER|TABLE|ADD|COLUMN|DROP|TRUNCATE|INSERT|INTO|VALUES|UPDATE|SET|DELETE)\b|\b\d+(?:\.\d+)?\b/gi;let p=0,out='';for(const m of line.matchAll(pattern)){out+=esc(line.slice(p,m.index));const str=m[0];out+=`<span class="${str[0]==="'"?'str':/^\d/.test(str)?'num':'kw'}">${esc(str)}</span>`;p=m.index+str.length;}return out+esc(line.slice(p));}
function activeLine(line,step){const t=line.trim().toUpperCase(),a=step.active;return a==='JOIN / ON'?/^(?:(?:INNER|LEFT|RIGHT|FULL|CROSS)\s+(?:OUTER\s+)?)?JOIN\b|^ON\b/.test(t):a==='DISTINCT'?/^SELECT\s+DISTINCT\b/.test(t):a==='WHERE'?/^(?:WHERE|AND|OR)\b/.test(t):t.startsWith(a||'\u0000');}
function setLegend(text,guide=false){$('legend').innerHTML=guide?'<span><i class="sw k"></i> in gioco</span><span><i class="sw r"></i> righe escluse</span><span><i class="sw g"></i> top risultati</span>':`<span>${esc(text)}</span>`;}
function feedback(message='',type='neutral'){$('feedback').className='feedback '+type;$('feedback').textContent=message;}
function updateProgress(){refreshTree();const count=lessons.reduce((n,_,i)=>n+Number(!!saved.completed[lessons[i].id+':practice'])+Number(!!saved.completed[lessons[i].id+':challenge']),0),total=lessons.length*2,pct=Math.round(count/total*100),doneLessons=lessons.filter((_,i)=>lessonDone(i)).length;$('progress').textContent=count+'/'+total+' attività completate';$('lessonSelect').innerHTML=lessons.map((l,i)=>`<option value="${i}">${lessonDone(i)?'✓ ':''}${String(i+1).padStart(2,'0')} · ${esc(l.topic)}</option>`).join('');$('lessonSelect').value=String(lessonIndex);$('percent').textContent=pct+'%';$('courseProgress').value=pct;$('progressDetail').textContent=count+' / '+total+' attività';$('lessonDetail').textContent=doneLessons+' / '+lessons.length+' lezioni completate';$('progressSummary').textContent=doneLessons+' / '+lessons.length;$('progressGroups').innerHTML=groups.map(([name,start,end])=>{const done=lessons.slice(start,end).filter((_,i)=>lessonDone(start+i)).length;const partial=lessons.slice(start,end).some((_,i)=>saved.completed[lessons[start+i].id+':practice']||saved.completed[lessons[start+i].id+':challenge']);return `<div class="progress-line"><span class="progress-check ${done===end-start?'done':partial?'partial':''}" aria-hidden="true">${done===end-start?'✓':''}</span><span class="progress-name">${esc(name.replace(/^\d+ · /,''))}</span><span class="group-count">${done}/${end-start}</span></div>`;}).join('');}

function setSource(name){source=name;document.querySelectorAll('[data-source]').forEach(b=>b.classList.toggle('selected',b.dataset.source===name));}
function present(result,options={}){model={cols:result.cols||[],rows:result.rows||[],marks:options.marks||{},caption:options.caption||'Risultato della query',count:options.count??`${(result.rows||[]).length} ${(result.rows||[]).length===1?'riga':'righe'}`,empty:options.empty||'Nessuna riga corrisponde alla query.'};page=0;drawTable();}
function emptyResult(message='Esegui una query per vedere il risultato.'){present({cols:[],rows:[]},{caption:'Risultato della query',count:'',empty:message});}
function colWeight(c,rows,i){const n=c.toLowerCase();if(n==='id')return .65;if(n==='cliente_id')return .95;if(n==='cliente'||n==='nome')return 1.55;if(n==='prodotto')return 1.45;if(n==='stato')return 1.8;if(n==='citta')return 1.1;if(['importo','ordine','totale','incasso','media','minimo','massimo'].includes(n))return .95;return Math.max(.85,Math.min(1.7,Math.max(n.length,...rows.map(r=>String(r[i]??'NULL').length))/10));}
function cellHTML(v,c){if(v==null)return '<span class="null">NULL</span>';if(typeof v==='number'){const euro=['importo','incasso'].includes(c.toLowerCase());return `<span class="numeric">${esc(fmt.format(v))}${euro?' €':''}</span>`;}if(c.toLowerCase()==='stato')return `<span class="tag ${v==='consegnato'?'ok':''}">${esc(v)}</span>`;return esc(v);}
function drawTable(){if(!model)return;const {cols,rows,marks,caption,count,empty}=model;const area=$('tableArea');const h=area.clientHeight;const rh=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--row'))||28;const per=Math.max(1,Math.floor((h-2)/rh)-1);const pages=Math.max(1,Math.ceil(rows.length/per));page=Math.min(Math.max(0,page),pages-1);const start=page*per;const end=Math.min(rows.length,start+per);$('resultCaption').textContent=caption;$('resultCount').textContent=count;$('resultCaption').title=caption;$('resultCount').title=count;
 if(!cols.length){area.innerHTML=`<div class="empty">${esc(empty)}</div>`;}else{const weights=cols.map((c,i)=>colWeight(c,rows,i)),total=weights.reduce((a,b)=>a+b,0);area.innerHTML=`<table><colgroup>${weights.map(w=>`<col style="width:${100*w/total}%">`).join('')}</colgroup><thead><tr>${cols.map(c=>`<th scope="col" title="${esc(c)}">${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.slice(start,end).map((r,j)=>`<tr class="${marks[start+j]||''}">${r.map((v,i)=>`<td title="${esc(v==null?'NULL':v)}">${cellHTML(v,cols[i])}</td>`).join('')}</tr>`).join('')}${!rows.length?`<tr><td colspan="${cols.length}" style="box-shadow:none;color:var(--ink-soft)">${esc(empty)}</td></tr>`:''}</tbody></table>`;}
 $('pageInfo').textContent=rows.length?(pages>1?`Righe ${start+1}–${end} di ${rows.length}`:'Tutte le righe visualizzate'):'';$('pageNav').hidden=pages===1;$('pageNumber').textContent=`${page+1}/${pages}`;$('pagePrev').disabled=page===0;$('pageNext').disabled=page>=pages-1;
}
$('pagePrev').onclick=()=>{page--;drawTable()};$('pageNext').onclick=()=>{page++;drawTable()};let resizeFrame=0;function redraw(){cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(drawTable);}new ResizeObserver(redraw).observe($('tableArea'));window.addEventListener('resize',redraw);
function showSource(name){if(name==='inventario'){setSource(name);present(initialInventory(),{caption:'Dati iniziali · inventario'});return;}if(name==='result'){if(mode==='guide')showGuideResult();else showTaskResult();return;}if(name==='actual'&&mode==='guide'){const s=currentLesson().steps[stepIndex];setSource('actual');present(runSQL(s.sql),{caption:'Risultato effettivo della query'});return;}if(!DB[name])return;setSource(name);present(DB[name],{caption:'Tabella di partenza · '+name});}
function showGuideResult(){const s=currentLesson().steps[stepIndex];setSource('result');if(currentLesson().kind==='mutation'){showMutationResult(runMutation(s.sql));return;}const r=runSQL(s.sql);if(lessonIndex<2){present(r,{caption:'Struttura della tabella · '+r.name,count:r.rows.length+' colonne · 0 record'});return;}if(s.before){const before=runSQL(s.before),idx=before.cols.indexOf(s.key),ridx=r.cols.indexOf(s.key),ids=new Set(r.rows.map(x=>x[ridx]));const marks=Object.fromEntries(before.rows.map((row,i)=>[i,ids.has(row[idx])?'':'removed']));present(before,{caption:'Simulazione del filtro WHERE',count:`${r.rows.length} valide · ${before.rows.length-r.rows.length} escluse`,marks});}else{const marks=s.gold?Object.fromEntries(r.rows.map((x,i)=>[i,'gold'])):{};present(r,{caption:'Risultato del passaggio · '+s.name,marks});}}
function showTaskResult(){setSource('result');const r=lastResults[taskKey()];if(r&&currentLesson().kind==='mutation')showMutationResult(r);else if(r)present(r,{caption:lessonIndex<2?'Struttura della tabella · '+r.name:'Risultato della tua query'});else emptyResult();}
function drawOrder(active){const idx=ORDER.indexOf(active);$('orderStrip').innerHTML='<span class="label">Ordine logico generale →</span>'+ORDER.map((n,i)=>`<span class="chip ${i===idx?'on':''}">${esc(n)}</span>`).join('');}
function setControls(items){$('controls').innerHTML='';for(const item of items){const b=document.createElement('button');b.textContent=item.label;b.className=item.primary?'primary':'secondary';b.disabled=!!item.disabled;b.onclick=item.action;$('controls').append(b);}}
function setStep(i){stepIndex=Math.max(0,Math.min(i,currentLesson().steps.length-1));positions[lessonIndex]=stepIndex;render();}
function switchMode(m){mode=m;render();}
function goLesson(i){if(i<0||i>=lessons.length)return;positions[lessonIndex]=stepIndex;lessonIndex=i;stepIndex=positions[i]||0;mode='guide';render();}
function render(){try{localStorage.setItem('domecose-sql-resume',JSON.stringify({lesson:lessonIndex,lessonId:currentLesson().id,step:stepIndex,joinSteps:2,mode:mode}));}catch(e){}document.getElementById('ddlBuilder')?.remove();const l=currentLesson(),s=l.steps[stepIndex];updateProgress();$('prevLesson').disabled=lessonIndex===0;$('nextLesson').disabled=lessonIndex===lessons.length-1;$('kicker').textContent=`Lezione ${lessonIndex+1} di ${lessons.length} — ${l.topic}`;$('title').textContent=l.title;$('title').classList.toggle('compact',l.title.length>34);$('scenario').textContent=l.scenario;const meta=lessonMeta(l,lessonIndex);$('metaTime').textContent=meta.mins+' min';$('metaLevel').textContent=meta.level;$('metaSteps').textContent=meta.steps+' passi';document.querySelectorAll('[data-mode]').forEach(b=>{b.classList.toggle('on',b.dataset.mode===mode);b.setAttribute('aria-pressed',String(b.dataset.mode===mode));});$('lessonContent').scrollTop=0;feedback();$('hintActions').hidden=mode==='guide';$('hintActions').style.display=mode==='guide'?'none':'';$('schema').innerHTML='<strong>ordini</strong> (id, cliente, prodotto, importo, stato, cliente_id)<br><strong>clienti</strong> (id, nome, citta)<br><span class="help">PK: id in entrambe · FK: ordini.cliente_id → clienti.id</span>';const mutation=l.kind==='mutation',joinTypes=l.kind==='joinTypes';document.querySelectorAll('[data-source]').forEach(button=>{const name=button.dataset.source;if(['ordini','clienti'].includes(name))button.hidden=mutation||joinTypes;if(name==='inventario')button.hidden=!mutation;if(['reparti','incarichi'].includes(name))button.hidden=!joinTypes;});if(mutation)$('schema').textContent='inventario (id, prodotto, quantita) · ogni esecuzione riparte dai dati iniziali';if(joinTypes)$('schema').textContent='reparti (codice, reparto) · incarichi (persona, codice)';let actualBtn=document.querySelector('[data-source="actual"]');if(!actualBtn){actualBtn=document.createElement('button');actualBtn.dataset.source='actual';actualBtn.textContent='Solo righe valide';actualBtn.onclick=()=>showSource('actual');document.querySelector('.tabs').append(actualBtn);}actualBtn.hidden=!(mode==='guide'&&s.before);
 if(mode==='guide'){$('stepLabel').textContent='In questa missione';$('stepStatus').textContent=`Passo ${stepIndex+1} di ${l.steps.length}`;$('stepStatus').className='';$('track').innerHTML=l.steps.map((st,i)=>`<button data-step="${i}" class="${i===stepIndex?'on':i<stepIndex?'done':''}">${esc(st.name)}</button>`).join('');$('track').querySelectorAll('button').forEach(b=>b.onclick=()=>setStep(+b.dataset.step));$('stepTitle').innerHTML=`<span class="n">${String(stepIndex+1).padStart(2,'0')}</span>${esc(s.name)}`;$('stepSub').textContent=s.sub;renderExplanation(s.text);$('queryArea').innerHTML='<pre aria-label="Query SQL">'+s.sql.split('\n').map(line=>`<span class="clause ${activeLine(line,s)?'active':''}">${sqlHighlight(line)}</span>`).join('')+'</pre>';$('liveLabel').textContent=`● Passo ${stepIndex+1} di ${l.steps.length}`;setLegend('',true);drawOrder(s.active);if(mutation){$('orderStrip').textContent='Stato della tabella dopo il comando';setLegend('Laboratorio locale · ogni esecuzione riparte dai dati iniziali');}if(lessonIndex<2){drawDDLOrder();setLegend('Struttura della tabella · nessuna riga inserita');}setControls([{label:'← Indietro',disabled:stepIndex===0,action:()=>setStep(stepIndex-1)},{label:stepIndex===l.steps.length-1?'Esercitazione →':'Avanti →',primary:true,action:()=>stepIndex===l.steps.length-1?switchMode('practice'):setStep(stepIndex+1)}]);showGuideResult();}
 else{const t=currentTask(),key=taskKey(),done=!!saved.completed[key];$('stepLabel').textContent=mode==='practice'?'Esercitazione guidata':'Sfida autonoma';$('stepStatus').textContent=done?'✓ Completata':'Da completare';$('stepStatus').className=done?'completion':'';$('track').innerHTML='';$('stepTitle').textContent=mode==='practice'?'Completa la query':'Scrivi la query';$('stepSub').textContent=mode==='practice'?'Usa la struttura proposta':'Risolvi in autonomia';$('explain').textContent=t.prompt;$('queryArea').innerHTML='<textarea id="sqlInput" aria-label="Scrivi la query SQL" placeholder="Scrivi qui il tuo comando SQL..." spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>';$('sqlInput').value=typeof saved.drafts[key]==='string'?saved.drafts[key]:mode==='practice'?t.starter:'';$('sqlInput').oninput=()=>{saved.drafts[key]=$('sqlInput').value;persist();delete lastResults[key];feedback();$('liveLabel').textContent='● In modifica';if(source==='result')emptyResult();};$('sqlInput').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();runTask(e.shiftKey);}};$('liveLabel').textContent='● Editor SQL';setLegend('Motore SQL didattico locale · SELECT · Ctrl+Invio: esegui');drawOrder('');taskControls(done);if(lessonIndex<2){drawDDLOrder();setLegend('Laboratorio DDL · Ctrl+Invio: esegui');addBuilder();if(lastResults[key])showTaskResult();else emptyResult('Crea la tabella per visualizzarne la struttura.');}else if(mutation){$('orderStrip').textContent='Stato della tabella dopo i comandi';setLegend('Una copia per ogni esecuzione · Ctrl+Invio: esegui');if(lastResults[key])showTaskResult();else showSource('inventario');}else if(lastResults[key])showTaskResult();else showSource(t.source||'ordini');}
}
function taskControls(done=false){const items=[{label:'Esegui',action:()=>runTask(false)},{label:'Verifica query',primary:true,action:()=>runTask(true)}];if(done){if(mode==='practice')items.push({label:'Sfida →',action:()=>switchMode('challenge')});else if(lessonIndex<lessons.length-1)items.push({label:'Lezione successiva →',action:()=>goLesson(lessonIndex+1)});else items.push({label:'Torna al tuo percorso',action:()=>{location.href='../../index.html#percorso';}});}setControls(items);}
function walk(obj,fn){if(!obj||typeof obj!=='object')return false;if(fn(obj))return true;if(Array.isArray(obj))return obj.some(x=>walk(x,fn));return Object.values(obj).some(x=>walk(x,fn));}
function missingFeature(ast,expected,t){if(t.joinKind&&!ast.joins.some(j=>j.kind===t.joinKind))return 'Usa '+t.joinKind.toUpperCase()+' JOIN come richiesto.';if(expected.from&&!ast.from)return 'La consegna richiede una tabella nella clausola FROM.';if(expected.where&&!ast.where)return 'Per questa consegna utilizza WHERE.';if(expected.joins.some(j=>j.on)&&!ast.joins.some(j=>j.on))return 'Collega le tabelle con JOIN e ON.';if(expected.group.length&&!ast.group.length)return 'Raggruppa i risultati con GROUP BY.';if(expected.having&&!ast.having)return 'Usa HAVING per filtrare i gruppi.';if(expected.distinct&&!ast.distinct&&!ast.group.length)return 'Elimina le ripetizioni con DISTINCT.';if(expected.order.length&&!ast.order.length)return 'Specifica l’ordinamento con ORDER BY.';if(expected.limit&&!ast.limit)return 'Usa LIMIT per limitare il risultato.';if(t.needsSub&&!walk(ast,o=>o.k==='sub'||o.k==='in'&&o.q||o.k==='exists'))return 'La consegna richiede una sottoquery.';if(t.needsSub&&walk(expected,o=>o.k==='in'&&o.q)&&!walk(ast,o=>o.k==='in'&&o.q))return 'Per questa sfida usa IN con una sottoquery.';for(const fn of AGG){if(walk(expected,o=>o.k==='fn'&&o.name===fn)&&!walk(ast,o=>o.k==='fn'&&o.name===fn))return `Usa ${fn.toUpperCase()} per svolgere questo esercizio.`;}return '';}
function equalValue(a,b){return typeof a==='number'&&typeof b==='number'?Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b)):a===b;}
function equalRow(a,b){return a.length===b.length&&a.every((v,i)=>equalValue(v,b[i]));}
function compareResults(got,want,t){if(got.cols.length!==want.cols.length)return `La query restituisce ${got.cols.length} colonne; ne sono richieste ${want.cols.length}.`;if(t.names&&got.cols.some((c,i)=>c.toLowerCase()!==want.cols[i].toLowerCase()))return 'Controlla i nomi delle colonne e gli alias richiesti dalla consegna.';if(got.rows.length!==want.rows.length)return `Hai ottenuto ${got.rows.length} righe; il risultato atteso ne contiene ${want.rows.length}. Controlla i filtri.`;if(t.ordered)return got.rows.every((r,i)=>equalRow(r,want.rows[i]))?'':'I valori o il loro ordinamento non corrispondono alla consegna.';const used=new Set();for(const r of got.rows){const i=want.rows.findIndex((w,j)=>!used.has(j)&&equalRow(r,w));if(i<0)return 'Il numero di righe è corretto, ma alcuni valori o colonne non corrispondono.';used.add(i);}return '';}
function runTask(verify=false,revealed=false){if(mode==='guide')return;if(currentLesson().kind==='mutation')return runMutationTask(verify,revealed);if(lessonIndex<2)return runDDLTask(verify,revealed);const t=currentTask(),key=taskKey(),sql=$('sqlInput').value;saved.drafts[key]=sql;persist();try{const ast=new Parser(sql).parse(),r=execute(ast);lastResults[key]=r;showTaskResult();$('liveLabel').textContent='✓ Query eseguita';if(revealed){feedback('Soluzione di esempio mostrata. Puoi provare a riscriverla o usare una variante equivalente.','neutral');return;}if(!verify){feedback(`Query eseguita: ${r.rows.length} righe, ${r.cols.length} colonne. Premi «Verifica query» per controllare la consegna.`);return;}const expectedAst=new Parser(t.sql).parse(),want=execute(expectedAst);const error=missingFeature(ast,expectedAst,t)||compareResults(r,want,t);if(error){feedback(error,'bad');$('liveLabel').textContent='Da correggere';return;}saved.completed[key]=true;persist();updateProgress();$('stepStatus').textContent='✓ Completata';$('stepStatus').className='completion';$('liveLabel').textContent='✓ Risposta corretta';feedback('Corretto! La tua query soddisfa la consegna. Sono accettate anche query equivalenti.','good');taskControls(true);}catch(e){delete lastResults[key];setSource('result');emptyResult('La query contiene un errore oppure utilizza una funzione non supportata.');$('liveLabel').textContent='Errore SQL';feedback(e.message||'Errore durante l’esecuzione.','bad');}}
function formatSolution(s){if(currentLesson().kind==='mutation')return s;return s.replace(/\s+(FROM|WHERE|(?:INNER |LEFT )?JOIN|GROUP BY|HAVING|ORDER BY|LIMIT)\b/gi,'\n$1');}
$('hintBtn').onclick=()=>{if(mode!=='guide')feedback('Suggerimento: '+currentTask().hint,'neutral');};$('solutionBtn').onclick=()=>{if(mode==='guide')return;$('sqlInput').value=formatSolution(currentTask().sql);runTask(false,true);};$('resetBtn').onclick=()=>{if(mode==='guide')return;delete saved.drafts[taskKey()];delete lastResults[taskKey()];persist();render();};
$('lessonSelect').onchange=e=>goLesson(Number(e.target.value));$('prevLesson').onclick=()=>goLesson(lessonIndex-1);$('nextLesson').onclick=()=>goLesson(lessonIndex+1);document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));document.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>showSource(b.dataset.source));$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(e){feedback('La modalità a schermo intero non è disponibile in questo browser. Prova il comando del browser (F11).');}};document.addEventListener('fullscreenchange',()=>{$('fullscreen').setAttribute('aria-label',document.fullscreenElement?'Esci da schermo intero':'Schermo intero');});document.addEventListener('keydown',e=>{if(mode!=='guide'||['INPUT','TEXTAREA','SELECT','BUTTON'].includes(document.activeElement.tagName))return;if(e.key==='ArrowRight'&&stepIndex<currentLesson().steps.length-1){e.preventDefault();setStep(stepIndex+1);}if(e.key==='ArrowLeft'&&stepIndex>0){e.preventDefault();setStep(stepIndex-1);}});

function toggleSidebar(force){const mobile=matchMedia('(max-width:1050px)').matches;const open=mobile?$('courseSidebar').classList.contains('open'):!document.body.classList.contains('sidebar-hidden');const next=typeof force==='boolean'?force:!open;document.body.classList.toggle('sidebar-hidden',!next);$('courseSidebar').classList.toggle('open',next);$('sidebarToggle').setAttribute('aria-pressed',String(next));}
const groups=[['01 · Creazione e chiavi',0,2],['02 · Modifiche a dati e tabelle',2,4],['03 · Interrogazioni SQL',4,9],['04 · Aggregazioni',9,11],['05 · JOIN e sottoquery',11,14]];
let treeLesson=-1;
function refreshTree(){const prev=Object.fromEntries([...$('sqlTree').querySelectorAll('details')].map(d=>[d.dataset.group,d.open]));const scroll=$('sqlTree').parentElement.scrollTop;const changed=treeLesson!==lessonIndex;treeLesson=lessonIndex;$('sqlTree').innerHTML=groups.map(([name,start,end],g)=>{const active=lessonIndex>=start&&lessonIndex<end;const open=(changed&&active)||(g in prev?prev[g]:active);const done=lessons.slice(start,end).filter((_,j)=>lessonDone(start+j)).length;return `<details data-group="${g}" ${open?'open':''}><summary><i class="folder-icon" aria-hidden="true"></i><span class="folder-name">${esc(name)}</span><span class="group-count">${done}/${end-start}</span></summary><div class="tree-list">${lessons.slice(start,end).map((l,j)=>{const i=start+j,p=!!saved.completed[lessons[i].id+':practice'],c=!!saved.completed[lessons[i].id+':challenge'];return `<button data-lesson="${i}" class="${i===lessonIndex?'active':''}" ${i===lessonIndex?'aria-current="page"':''}><span class="tree-number">${String(i+1).padStart(2,'0')}</span><span class="lesson-name">${esc(l.topic)}</span><span class="lesson-mark ${p&&c?'done':p||c?'partial':''}" title="${Number(p)+Number(c)}/2 attività completate">${p&&c?'✓':p||c?'◐':''}</span></button>`;}).join('')}</div></details>`;}).join('');$('sqlTree').querySelectorAll('button').forEach(b=>b.onclick=()=>{goLesson(+b.dataset.lesson);if(matchMedia('(max-width:1050px)').matches)toggleSidebar(false);});$('sqlTree').parentElement.scrollTop=scroll;if(changed){$('sqlTree').querySelector('[aria-current="page"]')?.scrollIntoView({block:'nearest'});}}

$('sidebarToggle').onclick=()=>toggleSidebar();$('shortcutsBtn').onclick=()=>$('shortcutsDialog').showModal();document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('dialog[open]').forEach(d=>d.close());}});function searchLessons(){const term=$('searchInput').value.toLowerCase().trim();const found=lessons.map((l,i)=>({l,i})).filter(({l})=>[l.topic,l.title,l.scenario,...l.steps.map(s=>s.name+' '+s.text+' '+s.sql)].join(' ').toLowerCase().includes(term));$('searchResults').innerHTML=found.length?found.map(({l,i})=>`<button data-index="${i}">${String(i+1).padStart(2,'0')} · ${esc(l.topic)} — ${esc(l.title)}</button>`).join(''):'Nessuna lezione trovata.';$('searchResults').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('searchDialog').close();goLesson(+b.dataset.index);});}function openSearch(){$('searchDialog').showModal();$('searchInput').value='';searchLessons();$('searchInput').focus();}$('searchBtn').onclick=openSearch;$('searchInput').oninput=searchLessons;document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!$('searchDialog').open)openSearch();}if(e.altKey&&e.key.toLowerCase()==='b'){e.preventDefault();toggleSidebar();}if(e.altKey&&e.key.toLowerCase()==='f'){e.preventDefault();$('fullscreen').click();}});
function drawDDLOrder(){$('orderStrip').innerHTML='<span class="label">Definizione della tabella →</span>'+['Nome','Colonne','Tipi','Vincoli','Schema'].map(n=>`<span class="chip">${n}</span>`).join('');}
function createSchema(sql){const m=sql.trim().match(/^CREATE\s+TABLE\s+([a-z_][a-z0-9_]*)\s*\(([\s\S]*)\)\s*;?$/i);if(!m)throw Error('Sintassi richiesta: CREATE TABLE nome (colonne e vincoli);');const defs=m[2].split(/,(?![^()]*\))/).map(x=>x.trim());const cols=[],fks=[];for(const d of defs){const fk=d.match(/^FOREIGN\s+KEY\s*\(\s*(\w+)\s*\)\s+REFERENCES\s+(\w+)\s*\(\s*(\w+)\s*\)$/i);if(fk){fks.push(fk.slice(1).map(x=>x.toLowerCase()));continue;}const c=d.match(/^(\w+)\s+(INT|INTEGER|VARCHAR\s*\(\s*\d+\s*\)|DECIMAL\s*\(\s*\d+\s*,\s*\d+\s*\)|DATE|BOOLEAN)(.*)$/i);if(!c)throw Error('Colonna non valida: '+d);const name=c[1].toLowerCase(),type=c[2].toUpperCase().replace(/\s/g,'').replace(/^INTEGER$/,'INT'),rest=c[3].trim().toUpperCase().replace(/\s+/g,' ');if(!/^(?:(?:PRIMARY KEY|NOT NULL|UNIQUE)(?: |$))*$/.test(rest))throw Error('Vincolo non supportato: '+rest);if(cols.some(r=>r[0]===name))throw Error('Colonna duplicata: '+name);cols.push([name,type,/PRIMARY KEY|NOT NULL/.test(rest)?'NO':'SÌ',rest.includes('PRIMARY KEY')?'PRIMARY KEY':rest.includes('UNIQUE')?'UNIQUE':'—','—']);}if(!cols.length)throw Error('Definisci almeno una colonna.');if(cols.filter(r=>r[3]==='PRIMARY KEY').length>1)throw Error('Una sola chiave primaria è supportata.');for(const [col,table,key] of fks){const r=cols.find(r=>r[0]===col);if(!r)throw Error('Colonna esterna inesistente: '+col);if(table!=='categorie'||key!=='id'||r[1]!=='INT')throw Error('In questo laboratorio il riferimento disponibile è categorie(id INT).');r[4]=table+'('+key+')';}return {name:m[1].toLowerCase(),cols:['colonna','tipo','nullable','chiave','riferimento'],rows:cols};}
function runDDLTask(verify,revealed){const key=taskKey(),sql=$('sqlInput').value;saved.drafts[key]=sql;persist();try{const r=createSchema(sql);lastResults[key]=r;showTaskResult();$('liveLabel').textContent='✓ Tabella '+r.name;if(revealed||!verify){feedback(revealed?'Soluzione mostrata.':'Struttura creata correttamente. Verifica ora la consegna.','neutral');return;}const expected=createSchema(currentTask().sql);if(r.name!==expected.name||JSON.stringify(r.rows)!==JSON.stringify(expected.rows)){feedback('Controlla nome, ordine delle colonne, tipi e vincoli richiesti.','bad');return;}saved.completed[key]=true;persist();updateProgress();$('stepStatus').textContent='✓ Completata';$('stepStatus').className='completion';feedback('Corretto! La struttura rispetta la consegna.','good');taskControls(true);}catch(e){feedback(e.message,'bad');emptyResult('Struttura non creata.');$('liveLabel').textContent='Errore SQL';}}
function addBuilder(){const previous=$('ddlBuilder');if(previous)previous.remove();const div=document.createElement('div');div.id='ddlBuilder';div.className='ddl-builder';div.innerHTML='<span class="small" style="width:100%">Inserisci sintassi nell’editor</span>'+['INT','VARCHAR(60)','DECIMAL(8,2)','PRIMARY KEY','NOT NULL','FOREIGN KEY','REFERENCES categorie(id)'].map(t=>`<button type="button">${t}</button>`).join('');$('explain').after(div);div.querySelectorAll('button').forEach(b=>b.onclick=()=>{const t=$('sqlInput');t.setRangeText(b.textContent,t.selectionStart,t.selectionEnd,'end');t.dispatchEvent(new Event('input'));t.focus();});}

try{if(new URLSearchParams(location.search).get('riprendi')==='1'){const r=JSON.parse(localStorage.getItem('domecose-sql-resume')||'null');const index=lessons.findIndex(l=>l.id===(r?.lessonId??r?.lesson));if(index>=0){lessonIndex=index;let step=Number.isInteger(r.step)?r.step:0;if(currentLesson().topic==='JOIN'&&r.joinSteps!==2&&step>0)step--;stepIndex=Math.max(0,Math.min(step,currentLesson().steps.length-1));mode=['guide','practice','challenge'].includes(r.mode)?r.mode:'guide';}}}catch(e){}
render();
