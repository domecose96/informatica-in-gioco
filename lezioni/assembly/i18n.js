/* Lingue del corso Assembly: italiano, inglese e francese.
   I testi restano scritti in italiano nei file del corso. Se la lingua è un'altra si carica anche lingue/<lingua>.js, che contiene
   le coppie italiano → traduzione. Codice, registri, etichette, risultati attesi e id delle lezioni non cambiano mai. */
const ASM_I18N=(()=>{'use strict';
const CHIAVE='domecose-assembly-language',LINGUE=['it','en','fr'];
let salvata;try{salvata=localStorage.getItem(CHIAVE)}catch{}
const chiesta=new URLSearchParams(location.search).get('lang');
const lang=LINGUE.includes(chiesta)?chiesta:LINGUE.includes(salvata)?salvata:'it';
try{localStorage.setItem(CHIAVE,lang)}catch{}
document.documentElement.lang=lang;
const ESCLUSI='script,style,pre,textarea,code,kbd,.language-list button,.cm-editor,.monaco-editor,[data-no-i18n]';
let testi=new Map,maiuscole=new Map,regole=[];
const mancanti=new Set,fatte=new Set;
/* Nelle regole $1 è un valore da lasciare com'è, ~1 un pezzo di frase da tradurre a sua volta. */
function trova(s){const x=s.trim();return s.replace(x,()=>cerca(x)??parti(x)??x)}
function cerca(s){
 if(testi.has(s))return testi.get(s);
 for(const [r,f] of regole){const m=s.match(r);if(m){const v=typeof f==='function'?f(...m):f.replace(/([$~])(\d)/g,(_,k,n)=>k==='~'?trova(m[n]??''):m[n]??'');if(v!==undefined)return v}}
 if(s===s.toUpperCase()&&maiuscole.has(s))return maiuscole.get(s).toUpperCase();
}
/* "Titolo: sottotitolo": si traducono le due parti, se si conoscono entrambe. */
function titolo(s){for(let i=s.lastIndexOf(': ');i>0;i=s.lastIndexOf(': ',i-1)){const a=cerca(s.slice(0,i)),q=s.slice(i+2),b=cerca(q)??cerca(q[0].toUpperCase()+q.slice(1));if(a!==undefined&&b!==undefined)return a+(lang==='fr'?' : ':': ')+(/^[A-Z][a-zà-ù]/.test(b)&&q[0]!==q[0].toUpperCase()?b[0].toLowerCase()+b.slice(1):b)}}
function parti(s){const doppio=titolo(s);if(doppio!==undefined)return doppio;for(const sep of [' · ',' / ',' → ']){if(!s.includes(sep))continue;let una=false;const p=s.split(sep).map(x=>{const v=cerca(x)??parti(x);if(v!==undefined)una=true;return v??x});if(una)return p.join(sep)}}
function t(s){
 if(lang==='it'||typeof s!=='string')return s;const x=s.trim().replace(/\s+/g,' ');if(!x||!/[a-zà-ù]{2}/i.test(x)||fatte.has(x)||mancanti.has(x))return s;
 const v=cerca(x)??parti(x);if(v===undefined){mancanti.add(x);return s}
 fatte.add(v.trim());return s.match(/^\s*/)[0]+v+s.match(/\s*$/)[0];
}
/* Nel codice si traducono solo i commenti. */
const codice=s=>lang==='it'||typeof s!=='string'?s:s.replace(/;[^\n]*/g,c=>testi.get(c.trim())??c);
const ATTRIBUTI=['title','aria-label','placeholder','alt'];
function nodo(n){const p=n.parentElement;if(!p)return;if(p.closest('pre')&&n.nodeValue.includes(';')){const c=codice(n.nodeValue);if(c!==n.nodeValue)n.nodeValue=c;return}if(p.closest(ESCLUSI))return;const v=t(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}
function attributi(e){if(e.closest('script,style,.language-list button'))return;for(const a of ATTRIBUTI){const s=e.getAttribute(a);if(s){const v=t(s);if(v!==s)e.setAttribute(a,v)}}}
function traduci(r){
 if(lang==='it')return;if(r.nodeType===3)return nodo(r);if(r.nodeType!==1)return;
 attributi(r);r.querySelectorAll('[title],[aria-label],[placeholder],[alt]').forEach(attributi);
 const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())nodo(n);
}
function osserva(){
 document.title=t(document.title);traduci(document.body);
 new MutationObserver(l=>{for(const m of l){if(m.type==='characterData')nodo(m.target);else if(m.type==='attributes')attributi(m.target);else m.addedNodes.forEach(traduci)}})
  .observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRIBUTI});
 dispatchEvent(new Event('resize'));
}
/* Testi del corso: descrizioni, consegne e suggerimenti si traducono qui; i titoli restano in italiano nei dati perché il programma
   li usa per riconoscere le lezioni, e si traducono quando compaiono sulla pagina. */
function corso(dati){
 if(!dati)return;const frasi=['theory','d','n','task','hints'],sorgenti=['example','starter','solution'];
 (function giro(o,k){for(const [a,b] of Object.entries(o)){const c=Array.isArray(o)?k:a;
  if(typeof b==='string'){if(frasi.includes(c))o[a]=b.split('\n\n').map(p=>t(p)).join('\n\n')===b?t(b):b.split('\n\n').map(p=>t(p)).join('\n\n');else if(sorgenti.includes(c))o[a]=codice(b)}
  else if(b&&typeof b==='object')giro(b,c)}})({l:dati.lessons,m:dati.mission});
}
function avvia(coppie,r){
 testi=new Map(coppie);regole=r;for(const [a,b] of coppie)if(!maiuscole.has(a.toUpperCase()))maiuscole.set(a.toUpperCase(),b);
 corso(window.CORSO_V2);
 /* Scritte disegnate nei modelli 3D */
 const P=CanvasRenderingContext2D.prototype;for(const f of ['fillText','strokeText','measureText']){const base=P[f];P[f]=function(s,...x){return base.call(this,t(s),...x)}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',osserva);else osserva();
}
function menu(){
 const m=document.getElementById('languageMenu');if(!m)return;
 document.getElementById('languageCode').textContent=lang.toUpperCase();
 m.querySelectorAll('[data-language]').forEach(b=>{const mia=b.dataset.language===lang;b.setAttribute('aria-pressed',mia);b.querySelector('.language-check').textContent=mia?'✓':'';
  b.onclick=()=>{m.open=false;if(mia)return;try{localStorage.setItem(CHIAVE,b.dataset.language)}catch{}const u=new URL(location.href);u.searchParams.set('lang',b.dataset.language);location.replace(u)}});
 document.addEventListener('pointerdown',e=>{if(!m.contains(e.target))m.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.open){m.open=false;m.querySelector('summary').focus()}});
}
document.addEventListener('DOMContentLoaded',menu);
if(lang!=='it'){const qui=document.currentScript.src;document.write('<script src="'+qui.replace(/i18n\.js/,'lingue/'+lang+'.js')+'"><\/script>')}
return{lang,t,codice,avvia,mancanti};
})();
