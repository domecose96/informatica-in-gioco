/* Confronto C/C++ e Assembly: due sorgenti affiancati, diagramma di flusso e stato.
   La traccia viene solo dal motore Assembly: C, diagramma, registri e flag leggono lo stesso passo. */
window.DCConfronto=(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),{hex}=DC8086;
/* Ogni riga Assembly: [testo, riga C collegata, nodo del diagramma, 'giro' se è la prima istruzione del corpo] */
const O=['org 100h',null,null],RET=['RET',null,'fine'],L=t=>[t+':',null,null];
/* Nodi: [forma, x, y, testo]. Archi: [da, a, percorso, etichetta] */
const V={
 ifelse:p=>({tab:'IF / ELSE',c:[`unsigned char a = ${p.a}, b;`,'if (a == 7) {','    b = 1;','} else {','    b = 0;','}'],
  asm:[O,[`MOV AL, ${p.a}`,0,'init'],['CMP AL, 7',1,'cond'],['JE UGUALE',1,'cond'],['MOV BL, 0',4,'no'],['JMP FINE',5,'no'],L('UGUALE'),['MOV BL, 1',2,'si'],L('FINE'),RET],
  size:[270,300],nodes:{init:['op',135,24,`a = ${p.a}`],cond:['se',135,100,'a == 7 ?'],si:['op',62,184,'b = 1'],no:['op',208,184,'b = 0'],fine:['end',135,268,'fine']},
  edges:[['init','cond','v'],['cond','si','lato','sì'],['cond','no','lato','no'],['si','fine','giu'],['no','fine','giu']],regs:{AL:'a',BL:'b'}}),
 ifsolo:p=>({tab:'IF senza ELSE',c:[`unsigned char a = ${p.a}, b = 0;`,'if (a == 7) {','    b = 1;','}'],
  asm:[O,[`MOV AL, ${p.a}`,0,'init'],['MOV BL, 0',0,'init'],['CMP AL, 7',1,'cond'],['JNE FINE',1,'cond'],['MOV BL, 1',2,'si'],L('FINE'),RET],
  size:[270,300],nodes:{init:['op',135,24,`a = ${p.a}, b = 0`],cond:['se',135,100,'a == 7 ?'],si:['op',135,184,'b = 1'],fine:['end',135,268,'fine']},
  edges:[['init','cond','v'],['cond','si','v','sì'],['cond','fine','destra','no'],['si','fine','v']],regs:{AL:'a',BL:'b'}}),
 elseif:p=>({tab:'IF / ELSE IF / ELSE',c:[`unsigned char a = ${p.a}, fascia;`,'if (a < 40) fascia = 1;','else if (a < 80) fascia = 2;','else fascia = 3;'],
  asm:[O,[`MOV AL, ${p.a}`,0,'init'],['CMP AL, 40',1,'c1'],['JB BASSA',1,'c1'],['CMP AL, 80',2,'c2'],['JB MEDIA',2,'c2'],['MOV BL, 3',3,'b3'],['JMP FINE',3,'b3'],L('BASSA'),['MOV BL, 1',1,'b1'],['JMP FINE',1,'b1'],L('MEDIA'),['MOV BL, 2',2,'b2'],L('FINE'),RET],
  size:[320,330],nodes:{init:['op',110,22,`a = ${p.a}`],c1:['se',110,88,'a < 40 ?'],c2:['se',210,162,'a < 80 ?'],b1:['op',52,240,'fascia = 1',88],b2:['op',160,240,'fascia = 2',88],b3:['op',268,240,'fascia = 3',88],fine:['end',160,304,'fine']},
  edges:[['init','c1','v'],['c1','b1','lato','sì'],['c1','c2','lato','no'],['c2','b2','lato','sì'],['c2','b3','lato','no'],['b1','fine','giu'],['b2','fine','v'],['b3','fine','giu']],regs:{AL:'a',BL:'fascia'}}),
 while:p=>{const g=p.conta;return{tab:'WHILE',c:[`unsigned char i = ${p.da}${g?', giri = 0':''};`,`while (i < ${p.a}) {`,'    i++;',...(g?['    giri++;']:[]),'}'],
  asm:[O,[`MOV AL, ${p.da}`,0,'init'],...(g?[['MOV BL, 0',0,'init']]:[]),L('CICLO'),[`CMP AL, ${p.a}`,1,'cond'],['JAE FINE',1,'cond'],['INC AL',2,'corpo','giro'],...(g?[['INC BL',3,'corpo']]:[]),['JMP CICLO',g?4:3,'corpo'],L('FINE'),RET],
  size:[270,300],nodes:{init:['op',135,24,`i = ${p.da}`],cond:['se',135,100,`i < ${p.a} ?`],corpo:['op',135,184,g?'i++, giri++':'i++'],fine:['end',135,268,'fine']},
  edges:[['init','cond','v'],['cond','corpo','v','sì'],['corpo','cond','torna'],['cond','fine','destra','no']],regs:g?{AL:'i',BL:'giri'}:{AL:'i'}}},
 dowhile:p=>{const g=p.conta;return{tab:'DO WHILE',c:[`unsigned char i = ${p.da}${g?', giri = 0':''};`,'do {','    i++;',...(g?['    giri++;']:[]),`} while (i < ${p.a});`],
  asm:[O,[`MOV AL, ${p.da}`,0,'init'],...(g?[['MOV BL, 0',0,'init']]:[]),L('CICLO'),['INC AL',2,'corpo','giro'],...(g?[['INC BL',3,'corpo']]:[]),[`CMP AL, ${p.a}`,g?4:3,'cond'],['JB CICLO',g?4:3,'cond'],RET],
  size:[270,300],nodes:{init:['op',135,24,`i = ${p.da}`],corpo:['op',135,100,g?'i++, giri++':'i++'],cond:['se',135,184,`i < ${p.a} ?`],fine:['end',135,268,'fine']},
  edges:[['init','corpo','v'],['corpo','cond','v'],['cond','corpo','torna','sì'],['cond','fine','v','no']],regs:g?{AL:'i',BL:'giri'}:{AL:'i'}}},
 forcx:p=>({tab:'FOR con CX e LOOP',c:['unsigned char somma = 0;',`for (int i = 0; i < ${p.n}; i++) {`,'    somma += 2;','}'],
  asm:[O,['MOV AL, 0',0,'init'],[`MOV CX, ${p.n}`,1,'init'],['JCXZ FINE',1,'cond'],L('CICLO'),['ADD AL, 2',2,'corpo','giro'],['LOOP CICLO',1,'agg'],L('FINE'),RET],
  size:[270,330],nodes:{init:['op',135,22,`somma = 0, CX = ${p.n}`,150],cond:['se',135,88,'CX = 0 ?'],corpo:['op',135,158,'somma += 2'],agg:['se',135,228,'CX−1 ≠ 0 ?'],fine:['end',135,304,'fine']},
  edges:[['init','cond','v'],['cond','corpo','v','no'],['cond','fine','destra','sì'],['corpo','agg','v'],['agg','corpo','torna','sì'],['agg','fine','v','no']],regs:{AL:'somma',CX:'giri rimasti'}}),
 forcmp:p=>({tab:'FOR con CMP e salti',c:['unsigned char somma = 0;',`for (int i = 0; i < ${p.n}; i++) {`,'    somma += 2;','}'],
  asm:[O,['MOV AL, 0',0,'init'],['MOV BL, 0',1,'init'],L('CICLO'),[`CMP BL, ${p.n}`,1,'cond'],['JAE FINE',1,'cond'],['ADD AL, 2',2,'corpo','giro'],['INC BL',1,'agg'],['JMP CICLO',1,'agg'],L('FINE'),RET],
  size:[270,330],nodes:{init:['op',135,22,'somma = 0, i = 0',150],cond:['se',135,88,`i < ${p.n} ?`],corpo:['op',135,158,'somma += 2'],agg:['op',135,228,'i++'],fine:['end',135,304,'fine']},
  edges:[['init','cond','v'],['cond','corpo','v','sì'],['corpo','agg','v'],['agg','cond','torna'],['cond','fine','destra','no']],regs:{AL:'somma',BL:'i'}}),
 labfor:p=>({tab:'FOR',c:['unsigned char giri = 0;',`for (unsigned char i = ${p.da}; i < ${p.a}; i++) {`,'    giri++;','}'],
  asm:[O,['MOV BL, 0',0,'init'],[`MOV AL, ${p.da}`,1,'init'],L('CICLO'),[`CMP AL, ${p.a}`,1,'cond'],['JAE FINE',1,'cond'],['INC BL',2,'corpo','giro'],['INC AL',1,'agg'],['JMP CICLO',1,'agg'],L('FINE'),RET],
  size:[270,330],nodes:{init:['op',135,22,`giri = 0, i = ${p.da}`,150],cond:['se',135,88,`i < ${p.a} ?`],corpo:['op',135,158,'giri++'],agg:['op',135,228,'i++'],fine:['end',135,304,'fine']},
  edges:[['init','cond','v'],['cond','corpo','v','sì'],['corpo','agg','v'],['agg','cond','torna'],['cond','fine','destra','no']],regs:{AL:'i',BL:'giri'}}),
 labcx:p=>{const n=Math.max(0,p.a-p.da);return{tab:'FOR con CX',c:['unsigned char giri = 0;',`for (unsigned char i = ${p.da}; i < ${p.a}; i++) {`,'    giri++;','}'],
  asm:[O,['MOV BL, 0',0,'init'],[`MOV AL, ${p.da}`,1,'init'],[`MOV CX, ${n}`,1,'init'],['JCXZ FINE',1,'cond'],L('CICLO'),['INC BL',2,'corpo','giro'],['INC AL',1,'agg'],['LOOP CICLO',1,'agg'],L('FINE'),RET],
  size:[270,330],nodes:{init:['op',135,22,`CX = ${p.a} − ${p.da} → ${n}`,150],cond:['se',135,88,'CX = 0 ?'],corpo:['op',135,158,'giri++'],agg:['se',135,228,'CX−1 ≠ 0 ?'],fine:['end',135,304,'fine']},
  edges:[['init','cond','v'],['cond','corpo','v','no'],['cond','fine','destra','sì'],['corpo','agg','v'],['agg','corpo','torna','sì'],['agg','fine','v','no']],regs:{AL:'i',BL:'giri',CX:'giri rimasti'}}}
};
const A=(max=255)=>[['a','a',0,max]],DA=[['da','Inizio',0,9],['a','Limite',0,9]];
/* passi: istruzioni già eseguite quando si apre il passo guidato ('fine' = tutte), con eventuali dati diversi */
const C={
 'if-else':{v:['ifelse','ifsolo'],p:{a:7},campi:A(),casi:[[{a:7},'a = 7'],[{a:0},'0'],[{a:9},'9'],[{a:255},'255']],passi:[0,1,2,3,4,'fine']},
 'else-if':{v:['elseif'],p:{a:50},campi:A(),casi:[0,39,40,79,80,255].map(a=>[{a},String(a)]),passi:[3,5,'fine',0]},
 while:{v:['while'],p:{da:0,a:5},campi:DA,casi:[[{da:0,a:5},'0 → 5'],[{da:5,a:5},'5 → 5'],[{da:6,a:5},'6 → 5']],passi:[1,3,5,'fine']},
 'do-while':{v:['dowhile'],p:{da:0,a:5},campi:DA,casi:[[{da:0,a:5},'0 → 5'],[{da:5,a:5},'5 → 5'],[{da:6,a:5},'6 → 5']],passi:[2,4,'fine']},
 for:{v:['forcx','forcmp'],p:{n:5},campi:[['n','Giri',0,9]],casi:[[{n:0},'0'],[{n:1},'1'],[{n:5},'5']],passi:[2,3,5,'fine']},
 'laboratorio-cicli':{v:['while','dowhile','labfor','labcx'],giri:true,p:{da:5,a:5,conta:true},campi:DA,casi:[[{da:0,a:3},'0 → 3'],[{da:3,a:3},'3 → 3'],[{da:4,a:3},'4 → 3']],passi:[0,3,{pos:0,p:{da:0,a:3}},{pos:'fine',p:{da:0,a:3}}]}
};
const low=matchMedia('(max-height:780px)');
const program=(v,p)=>{const m=V[v](p);if(low.matches){m.size[1]=Math.round(m.size[1]*.78);for(const n of Object.values(m.nodes))n[2]=Math.round(n[2]*.78)}m.src=m.asm.map(r=>r[0]).join('\n');m.trace=DCVisual.collect(m.src);return m};
let el=null,cfg=null,v='',p={},m=null,pos=0,timer=null;
const stop=()=>{if(timer){clearInterval(timer);timer=null}};
const build=()=>{m=program(v,p);pos=Math.min(pos,m.trace.length)};
/* Archi: spezzate con angoli retti, calcolate dalle posizioni dei nodi */
const half=n=>n[0]==='se'?[62,24]:[(n[4]||104)/2,16];
function edge(a,b,kind,[W]){const [,ax,ay]=a,[,bx,by]=b,[aw,ah]=half(a),[bw,bh]=half(b),s=Math.sign(bx-ax);
 if(kind==='v')return[`M${ax} ${ay+ah}V${by-bh}`,ax+12,ay+ah+14];
 if(kind==='lato')return[`M${ax+s*aw} ${ay}H${bx}V${by-bh}`,ax+s*(aw+10),ay-7];
 if(kind==='giu'){const y=by;return[`M${ax} ${ay+ah}V${y}H${bx-s*bw}`,0,0]}
 if(kind==='destra'){const x=W-14;return[`M${ax+aw} ${ay}H${x}V${by}H${bx+bw}`,ax+aw+12,ay-7]}
 const x=16;return[`M${ax-aw} ${ay}H${x}V${by}H${bx-bw}`,ax-aw-12,ay-7]}
function reach(from){const seen=new Set([from]),q=[from];while(q.length){const n=q.pop();for(const [a,b] of m.edges)if(a===n&&!seen.has(b)){seen.add(b);q.push(b)}}return seen}
function diagram(){
 const seq=[];m.trace.slice(0,pos).forEach(t=>{const n=m.asm[t.i.line][2];if(n&&seq.at(-1)!==n)seq.push(n)});
 const now=seq.at(-1)||null,seen=new Set(seq),used=new Set(seq.slice(1).map((n,i)=>seq[i]+'>'+n)),last=seq.length>1?seq.at(-2)+'>'+now:'';
 const open=now?reach(now):null,skip=n=>open&&!seen.has(n)&&!open.has(n),[W,H]=m.size;
 const lines=m.edges.map(([a,b,k,t])=>{const id=a+'>'+b,[d,x,y]=edge(m.nodes[a],m.nodes[b],k,m.size),c=id===last?'now':used.has(id)?'used':'';return`<path class="${c}" d="${d}" marker-end="url(#cfr${c||'off'})"/>${t?`<text class="lab ${c}" x="${x}" y="${y}" text-anchor="middle">${t}</text>`:''}`});
 const boxes=Object.entries(m.nodes).map(([id,n])=>{const [shape,x,y,t]=n,[w,h]=half(n),c=id===now?'now':seen.has(id)?'seen':skip(id)?'skip':'';
  return`<g class="${c}">${shape==='se'?`<path d="M${x-w} ${y}L${x} ${y-h}L${x+w} ${y}L${x} ${y+h}Z"/>`:`<rect x="${x-w}" y="${y-h}" width="${w*2}" height="${h*2}" rx="${shape==='end'?16:6}"/>`}<text x="${x}" y="${y+4}" text-anchor="middle">${esc(t)}</text>${c==='skip'?`<text class="no" x="${x}" y="${y+h+12}" text-anchor="middle">non eseguito</text>`:''}</g>`});
 const mk=(id)=>`<marker id="cfr${id}" class="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8Z"/></marker>`;
 return`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagramma di flusso${now?': ora '+esc(m.nodes[now][3]):''}"><defs>${mk('off')}${mk('used')}${mk('now')}</defs>${lines.join('')}${boxes.join('')}</svg>`}
const RULE={JE:'ZF = 1',JNE:'ZF = 0',JB:'CF = 1',JAE:'CF = 0'};
function tell(){
 if(!pos)return'Premi Passo singolo: viene eseguita una istruzione Assembly alla volta.';
 const t=m.trace[pos-1],{op,args:[a,b]}=t.i,f=t.afterFlags,go=t.next!==t.pc+1,o=t.afterValues?.[0];
 if(op==='CMP')return`${a} − ${b} = ${t.values[0]} − ${t.values[1]}: ZF = ${f.ZF}, CF = ${f.CF}. ${a} non cambia.`;
 if(RULE[op])return`${op} salta se ${RULE[op]}: ${go?'salta a '+a:'non salta, prosegue'}.`;
 if(op==='JMP')return`JMP salta sempre: torna o prosegue da ${a}.`.replace('torna o prosegue da',a==='CICLO'?'torna a':'va a');
 if(op==='JCXZ')return go?'CX = 0: JCXZ salta a FINE, zero giri.':`CX = ${t.before.CX}: JCXZ non salta. I flag non cambiano.`;
 if(op==='LOOP')return`CX scende a ${t.after.CX}: ${go?'torna a '+a:'il ciclo finisce'}. I flag non cambiano.`;
 if(op==='RET')return'Programma terminato.';
 if(op==='MOV')return`${a} riceve ${o}.`;
 return`${a}: ${t.values[0]} → ${o}.`}
function paint(){
 const t=m.trace[pos-1],line=t?t.i.line:-1,next=m.trace[pos]?.i.line??-1,cl=line>=0?m.asm[line][1]:null,done=new Set(m.trace.slice(0,Math.max(0,pos-1)).map(x=>x.i.line)),end=pos===m.trace.length;
 const st=t?t.after:m.trace[0].before,f=t?t.afterFlags:m.trace[0].flags,laps=m.trace.slice(0,pos).filter(x=>m.asm[x.i.line][3]).length,loop=m.asm.some(r=>r[3]);
 const row=(s,i,c)=>`<div class="${c}"><small>${i+1}</small><code>${esc(s)}</code></div>`,keep=q=>el.querySelector(q);
 keep('.cfr-c').innerHTML=m.c.map((s,i)=>row(s,i,i===cl?'current':'')).join('');
 keep('.cfr-asm').innerHTML=m.asm.map((r,i)=>row(r[0],i,(i===line?'current':done.has(i)?'done':'')+(i===next?' next':'')+(/:$/.test(r[0])?' label':''))).join('');
 keep('.cfr-flow').innerHTML=diagram();
 const box=(n,x,small,c='')=>`<div class="${c}"><b>${n}</b><strong>${x}</strong><small>${small}</small></div>`;
 keep('.cfr-state').innerHTML=Object.entries(m.regs).map(([n,s])=>box(n,st[n],s,t?.changed.includes(n)?'changed':'')).join('')+['ZF','CF'].map(n=>box(n,f[n],'flag',(f[n]?'on ':'')+(t&&t.flags[n]!==f[n]?'changed':''))).join('')+(loop?box('Giri',laps,'del ciclo'):'')+`<p aria-live="polite"><b>${end?'Terminato':timer?'In esecuzione':pos?'In pausa':'Pronto'} · ${pos} / ${m.trace.length}</b><span>${esc(tell())}</span></p>`;
 for(const q of ['.cfr-c','.cfr-asm']){const b=keep(q),r=b.querySelector('.current');if(r&&(r.offsetTop<b.scrollTop||r.offsetTop+r.offsetHeight>b.scrollTop+b.clientHeight))b.scrollTop=r.offsetTop-b.clientHeight/2}
 const B=k=>el.querySelector(`[data-do="${k}"]`);B('reset').disabled=B('back').disabled=pos===0;B('step').disabled=end;B('run').textContent=timer?'Pausa':'Esegui';B('run').disabled=end&&!timer}
function act(k){
 if(k==='run'&&!timer){timer=setInterval(()=>{if(!el?.isConnected||pos>=m.trace.length){stop();if(el?.isConnected)paint();return}pos++;if(pos>=m.trace.length)stop();paint()},matchMedia('(prefers-reduced-motion:reduce)').matches?250:650);pos++;if(pos>=m.trace.length)stop();paint();return}
 stop();if(k==='reset')pos=0;if(k==='back')pos=Math.max(0,pos-1);if(k==='step')pos=Math.min(m.trace.length,pos+1);paint()}
const laps=x=>program(x,p).trace.filter((t,_,a)=>V[x](p).asm[t.i.line][3]).length;
function frame(){
 const same=o=>Object.entries(o).every(([k,x])=>p[k]===x);
 el.innerHTML=`<div class="cfr"><div class="cfr-top">${cfg.v.length>1?`<div class="cfr-tabs" role="group" aria-label="Versione del programma">${cfg.v.map(x=>`<button type="button" data-v="${x}" aria-pressed="${x===v}">${V[x](p).tab}${cfg.giri?`<i>${laps(x)}</i>`:''}</button>`).join('')}</div>`:''}<div class="cfr-data">${cfg.campi.map(([k,n,min,max])=>`<label>${n}<input type="number" data-p="${k}" min="${min}" max="${max}" value="${p[k]}"></label>`).join('')}<span>Prova</span>${cfg.casi.map(([o,n],i)=>`<button type="button" data-case="${i}" aria-pressed="${same(o)}">${n}</button>`).join('')}</div></div>
 <div class="cfr-main"><section><h4>C / C++</h4><div class="cfr-code cfr-c"></div></section><section><h4>ASSEMBLY</h4><div class="cfr-code cfr-asm"></div></section><section><h4>FLUSSO</h4><div class="cfr-flow"></div></section></div>
 <div class="cfr-state"></div></div>`;
 el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{stop();v=b.dataset.v;pos=0;build();frame()});
 el.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{stop();p={...p,...cfg.casi[+b.dataset.case][0]};pos=0;build();frame()});
 el.querySelectorAll('[data-p]').forEach(i=>i.onchange=()=>{stop();const [,,min,max]=cfg.campi.find(c=>c[0]===i.dataset.p);p={...p,[i.dataset.p]:Math.max(min,Math.min(max,Math.trunc(+i.value)||0))};pos=0;build();frame()});
 el.insertAdjacentHTML('beforeend',`<div class="cfr-cmd">${[['reset','Ripristina'],['back','Indietro'],['step','Passo singolo'],['run','Esegui']].map(([k,n])=>`<button type="button" data-do="${k}">${n}</button>`).join('')}</div>`);
 el.querySelectorAll('[data-do]').forEach(b=>b.onclick=()=>act(b.dataset.do));paint()}
/* Apre il passo guidato: dati di partenza, versione principale e punto esatto della traccia */
function mount(box,id,step){stop();el=box;cfg=C[id];const s=cfg.passi[step],o=typeof s==='object'?s:{pos:s};v=cfg.v[0];p={...cfg.p,...o.p};pos=0;build();pos=o.pos==='fine'?m.trace.length:o.pos;frame()}
low.addEventListener('change',()=>{if(el?.isConnected){build();paint()}});
return{mount,stop,ids:Object.keys(C),V,program}})();
