/* Schede vive delle lezioni in home: passando sopra una scheda la copertina mostra una scena del suo corso, una volta, come le anteprime dei giochi. */
(()=>{const box=document.querySelector('#lezioni .entries');if(!box)return;
const carte=[...box.querySelectorAll('.entry')],calmo=matchMedia('(prefers-reduced-motion: reduce)'),mouse=matchMedia('(hover: hover) and (pointer: fine)');
const riga=p=>`<div class="riga" data-p="${p}"></div>`,nodo=(k,x,y,n,r='')=>`<g class="k${k} ${r}"><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y+4}">${n}</text></g>`;
const S=[
{c:'vc-sql',p:'>',h:'<div class="sc-tab"><div class="t"><span>NOME</span><span>CLASSE</span><span>VOTO</span></div><div class="si"><span>Anna</span><span>5F</span><span>9</span></div><div class="no"><span>Marco</span><span>4B</span><span>7</span></div><div class="si"><span>Sara</span><span>5F</span><span>8</span></div></div>',
 passi:[["WHERE classe = '5F'",1,2600]]},
{c:'vc-asm',p:'›',h:'<div class="sc-asm"><div class="sc-cod"><span>MOV AX, 10</span><span>MOV BX, 5</span><span>ADD AX, BX</span></div><div class="sc-reg"><div>AX<b>0000h</b></div><div>BX<b>0000h</b></div></div></div>',
 passi:[['AX prende il valore 10',1,700,[0,'000Ah']],['BX prende il valore 5',2,700,[1,'0005h']],['AX = 10 + 5 = 15',3,1700,[0,'000Fh']]]},
{c:'vc-git',p:'$',h:`<svg class="sc-git" viewBox="0 0 330 104"><path class="k0" d="M45 32H95"/><path class="k1" d="M125 32C150 32 145 84 170 84"/><path class="k2" d="M125 32H215"/><path class="k3" d="M245 32H280"/><path class="k3" d="M200 84C245 84 240 32 280 32"/>${nodo(0,30,32,'C1')+nodo(0,110,32,'C2')+nodo(1,185,84,'C3','r')+nodo(2,230,32,'C4')+nodo(3,295,32,'C5')}</svg>`,
 passi:[['git switch -c menu',1,650],['git commit -m "Titolo"',2,650],['git merge menu',3,1700]]}];
let attiva=-1,timer=[];
const dopo=(ms,f)=>timer.push(setTimeout(f,ms)),durata=s=>900+s.passi.reduce((a,p)=>a+p[0].length*42+250+p[2],0);
function spegni(){timer.forEach(clearTimeout);timer=[];if(attiva>=0)carte[attiva].classList.remove('viva');attiva=-1}
function vai(i){const s=S[i],c=carte[i],d=c.querySelector('.scena'),r=d.querySelector('.riga');attiva=i;d.dataset.k=0;r.textContent='';d.querySelectorAll('.sc-reg b').forEach(b=>{b.textContent='0000h';b.parentElement.classList.remove('cambia')});c.classList.add('viva');let t=900;
 for(const[testo,k,pausa,reg]of s.passi){[...testo].forEach((_,j)=>dopo(t+j*42,()=>r.textContent=testo.slice(0,j+1)));t+=testo.length*42+250;dopo(t,()=>{d.dataset.k=k;if(reg){const b=d.querySelectorAll('.sc-reg b')[reg[0]];b.textContent=reg[1];const q=b.parentElement;q.classList.remove('cambia');void q.offsetWidth;q.classList.add('cambia')}});t+=pausa}
 dopo(t,spegni)}
carte.forEach((c,i)=>{const s=S[i];if(!s)return;c.classList.add('vc',s.c);const d=document.createElement('div');d.className='scena';d.setAttribute('aria-hidden','true');d.dataset.k=0;d.style.setProperty('--durata',durata(s)+'ms');d.innerHTML=riga(s.p)+s.h+'<i class="barra"></i>';c.querySelector('.art').append(d);
 const parti=()=>{if(calmo.matches)return;spegni();dopo(180,()=>vai(i))},w=c.closest('.entry-feedback-card')||c;
 w.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&mouse.matches)parti()});w.addEventListener('pointerleave',spegni);
 c.addEventListener('focus',()=>{if(c.matches(':focus-visible'))parti()});c.addEventListener('blur',spegni)});
addEventListener('pagehide',spegni);
})();
