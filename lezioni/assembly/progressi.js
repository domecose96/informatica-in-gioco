/* Migrazione dei progressi all'edizione 2 (45 lezioni).
   Fino all'edizione 1 le chiavi erano "posizione:modalità" (posizione da 0 a 39). Ora sono "id:modalità": l'id non cambia
   se una lezione si sposta. Le lezioni nuove (IF / ELSE IF, WHILE, DO WHILE, FOR, laboratorio dei cicli) partono vuote. */
(root=>{'use strict';
const EDIZIONE_1=['cpu','assembly','registri','sottoregistri','altri-registri','editor','emulatore','sorgente','variabili','flag-finestra','pila','schermo','mov','add-sub','mul-div','primo-programma','dai-registri','data-segment','db-dw','code-segment','segmento-offset','programma-completo','int21h','flags','cmp','je-jne','if-else','carry','ja-jb','maggiore','cx-inc-dec','dec-jnz','loop','stampa-stringa','input-tasto','input-riga','input-numero','stampa-numero','negativi','logici'];
/* Ordine delle 20 lezioni della primissima versione (dc-assembly-course-v1) */
const PRIMA_VERSIONE=['primo-programma','sottoregistri','mov','add-sub','altri-registri','data-segment','db-dw','code-segment','segmento-offset','cmp','je-jne','if-else','carry','ja-jb','maggiore','cx-inc-dec','dec-jnz','loop','int21h','input-tasto'];
const DOC='domecose8086.course.';
const sposta=o=>{const out={};for(const [k,v] of Object.entries(o||{})){const m=/^(\d+):(\w+)$/.exec(k);if(!m){out[k]=v;continue}const id=EDIZIONE_1[+m[1]];if(id&&!(id+':'+m[2] in (o||{})))out[id+':'+m[2]]=v}return out};
/* storage: localStorage o un oggetto con la stessa interfaccia */
function migra(state,storage){
 if(state.v40)return state;
 state.done=sposta(state.done);state.drafts=sposta(state.drafts);
 if(!state.lessonId)state.lessonId=EDIZIONE_1[Math.max(0,Math.min(39,Number(state.lesson)||0))];
 if(storage){const docs=[];for(let i=0;i<storage.length;i++){const k=storage.key(i),m=k&&k.startsWith(DOC)?/^(\d+)-(\w+)$/.exec(k.slice(DOC.length)):null;if(m&&EDIZIONE_1[+m[1]])docs.push([k,DOC+EDIZIONE_1[+m[1]]+'-'+m[2]])}
  for(const [from,to] of docs){if(storage.getItem(to)===null)storage.setItem(to,storage.getItem(from));storage.removeItem(from)}}
 state.v40=1;return state}
/* Link: ?l=<id> è quello stabile. I vecchi ?lezione=N continuano ad aprire la lezione che aveva quel numero nell'edizione 1. */
function daLink(search,ids){const q=new URLSearchParams(search),id=q.get('l');if(id)return ids.indexOf(id);const n=+q.get('lezione');return n>=1&&n<=40?ids.indexOf(EDIZIONE_1[n-1]):-1}
root.DCProgressi={EDIZIONE_1,PRIMA_VERSIONE,migra,daLink};
})(typeof window!=='undefined'?window:globalThis);
