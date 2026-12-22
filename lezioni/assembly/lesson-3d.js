/* CPU Explorer V16: perspective orbit camera and depth-tested WebGL / software rendering.
   Logical model, not an electrical model or physical die layout. */
(()=>{'use strict';
const original=DCBoard.render.bind(DCBoard),{hex,B}=DC8086;
let prefer3D=true,advanced=false,yaw=.18,tilt=-.40,zoom=1,selected='',cancel=null,expanded=false,focus=false,exploded=false,camX=0,camY=0,camZ=1,autoTimer=null,autoInstruction=null;
const supported=new Set(Object.keys(DC8086.OPS));
const arithmetic=new Set(['ADD','SUB','CMP','INC','DEC','AND','OR','XOR','NOT','NEG','TEST','MUL','DIV']);
const copyOps=new Set(['MOV','LEA','XCHG']);
const h=(v,w=16)=>v==null?'—':hex(v,w/4)+'h';
const info={R:'Registri interni: ogni word AX, BX, CX, DX è composta da due byte.',C:'Unità di controllo: interpreta l’istruzione e individua gli operandi. Gli immediati sono nel codice.',A:'ALU: esegue operazioni aritmetiche e logiche; CMP modifica i flag ma non salva la differenza.',F:'FLAGS: gli indicatori del risultato. MOV non li modifica.',M:'RAM: dati dichiarati nel programma, letti o scritti tramite indirizzi.',S:'Stack: memoria gestita tramite SS:SP, utilizzata da PUSH, POP, CALL e RET.',D:'Console DOS: servizi di input/output richiesti tramite INT 21h.'};
const chips=[{id:'R',x:49,y:76,w:302,d:306,z:19,title:'REGISTRI',sub:'16 / 8 BIT'},{id:'C',x:416,y:76,w:235,d:78,z:19,title:'CONTROLLO',sub:'UNITÀ DI CONTROLLO'},{id:'A',x:416,y:183,w:235,d:104,z:19,title:'ALU',sub:'UNITÀ ARITMETICO-LOGICA'},{id:'F',x:416,y:316,w:235,d:66,z:19,title:'FLAGS',sub:'REGISTRO DI STATO'},{id:'M',x:727,y:76,w:220,d:157,z:8,title:'RAM',sub:'DATA SEGMENT'},{id:'S',x:727,y:262,w:220,d:55,z:8,title:'STACK',sub:'SS:SP'},{id:'D',x:727,y:345,w:220,d:57,z:8,title:'CONSOLE DOS',sub:'I/O'}];
const names=['AX','BX','CX','DX'];
const supportNames=(s,arch)=>{let f=[...s.t.operands,...s.operands].filter(o=>o?.kind==='reg').map(o=>o.name);return arch&&!arch.support?[]:arch||advanced?['CS','DS','ES','SS','SI','DI','BP','SP']:[...new Set(['DS','SP',...f.filter(k=>!names.includes(k)&&!B.includes(k))])]};
/* Percorso delle frecce, uguale in 2D e 3D: dalla riga del registro alla corsia fra i blocchi e poi dritto alla destinazione.
   Solo i dati che vanno o vengono dalla RAM passano dal bus orizzontale. g: pos(e), alu [x, y alta, media, bassa], reg/near corsie, mem, bus. */
function routes(links,g){
 const right=e=>['M','S','D'].includes(e.id),key=e=>e.id==='C'||right(e)?-1:e.id==='F'?1e4:g.pos(e)[1];
 const other=l=>l.a.id==='A'?l.b:l.a,atA=links.filter(l=>(l.a.id==='A')!==(l.b.id==='A')).sort((x,y)=>key(other(x))-key(other(y)));
 return links.map((l,i)=>{const rank=Math.max(0,atA.indexOf(l)),port=atA.length<2?2:rank?3:1,at=e=>e.id==='A'?[g.alu[0],g.alu[port]]:g.pos(e);
  const A=at(l.a),B=at(l.b),hasR=l.a.id==='R'||l.b.id==='R',lane=hasR?g.reg-rank*g.step:g.near,mem=g.mem-i*g.step/2,bus=g.bus+i*g.step/2;
  const pts=right(l.a)===right(l.b)?[A,[right(l.a)?mem:lane,A[1]],[right(l.a)?mem:lane,B[1]],B]:right(l.a)?[A,[mem,A[1]],[mem,bus],[lane,bus],[lane,B[1]],B]:[A,[lane,A[1]],[lane,bus],[mem,bus],[mem,B[1]],B];
  return pts.filter((v,j)=>!j||Math.hypot(v[0]-pts[j-1][0],v[1]-pts[j-1][1])>.01);});
}
// One logical transfer per operand, not one generic loop per component.
function transfers(t,s,p){
 const op=s.op,o=t.operands,reg=name=>({kind:'reg',name}),end=(id,operand)=>({id,operand}),arg=i=>end(type(o[i]),o[i]),unit=id=>end(id,null),out=[];
 const add=(a,b,value,width=t.width)=>out.push({a,b,value,width});
 if(copyOps.has(op)){
  if(op==='XCHG'){add(arg(0),arg(1),t.values[0]);add(arg(1),arg(0),t.values[1]);}
  else add(arg(1),arg(0),op==='LEA'?t.afterValues[0]:t.values[1]);
 }else if(arithmetic.has(op)&&!['MUL','DIV'].includes(op)){
  if(p===1){add(arg(0),unit('A'),t.values[0]);if(o[1])add(arg(1),unit('A'),t.values[1]);else if(['INC','DEC'].includes(op))add(unit('C'),unit('A'),1);}
  else {if(!['CMP','TEST'].includes(op))add(unit('A'),arg(0),t.afterValues[0]);if(op!=='NOT')add(unit('A'),unit('F'),'FLAGS');}
 }else if(op==='MUL'||op==='DIV'){
  const mul=op==='MUL',b8=t.width===8,reg8=n=>n[1]==='X'?16:8,first=mul?[b8?'AL':'AX']:b8?['AX']:['DX','AX'];
  if(p===1){first.forEach(n=>add(end('R',reg(n)),unit('A'),t.before[n],reg8(n)));add(arg(0),unit('A'),t.values[0]);}
  else{if(b8&&!mul)add(unit('A'),end('R',reg('AX')),'AL '+h(t.after.AL,8)+' · AH '+h(t.after.AH,8));else (b8?['AX']:['AX','DX']).forEach(n=>add(unit('A'),end('R',reg(n)),t.after[n],16));if(mul)add(unit('A'),unit('F'),'FLAGS');}
 }else if(op==='LOOP'){
  if(p===1)add(end('R',reg('CX')),unit('A'),t.before.CX,16);
  else{add(unit('A'),end('R',reg('CX')),t.after.CX,16);add(unit('A'),unit('C'),t.after.CX?'SALTO':'PROSEGUE');}
 }else if(/^J/.test(op)){
  if(p===1&&op==='JCXZ')add(end('R',reg('CX')),unit('C'),t.before.CX,16);
  else if(p===1&&op!=='JMP')add(unit('F'),unit('C'),'FLAGS');
 }else if(op==='INT'){
  const ah=t.before.AH;
  if(p===1){add(end('R',reg('AH')),unit('C'),ah,8);if(ah===2)add(end('R',reg('DL')),unit('C'),t.before.DL,8);if(ah===9){add(end('R',reg('DX')),unit('C'),t.before.DX,16);add(unit('M'),unit('C'),'STRINGA');}if(ah===1||ah===8)add(unit('D'),unit('C'),'INPUT');}
  else if(ah===1||ah===8)add(unit('C'),end('R',reg('AL')),t.after.AL,8);else if(ah===2||ah===9)add(unit('C'),unit('D'),'OUTPUT');
 }else if(op==='PUSH'||op==='POP'){
  if(op==='PUSH')add(arg(0),unit('S'),t.values[0]);else add(unit('S'),arg(0),t.afterValues[0]);
 }else if(op==='CALL'||op==='RET'){
  add(unit(op==='CALL'?'C':'S'),unit(op==='CALL'?'S':'C'),'STACK');
 }else s.links.forEach(([a,b],i)=>{if(a!==b)add(unit(a),unit(b),p===1?(t.values[i]??'DATO'):b==='F'?'FLAGS':t.afterValues[0]??'DATO')});
 return out;
}
const ports={R:[351,218,23],C:[416,115,23],A:[416,234,23],F:[416,349,23],M:[727,150,12],S:[727,289,12],D:[727,374,12]};
const type=o=>o?.kind==='reg'?'R':o?.kind==='mem'?'M':'C';
function state(t,m,p){
 const op=t.i.op,o=t.operands,src=type(o[1]),dst=type(o[0]),r=p>=2?t.after:t.before,f=p>=2?t.afterFlags:t.flags,mem=p>=2?t.afterMemory:t.beforeMemory;
 let reads=[],writes=[],links=[],ro=[],wo=[],calc=false;
 const reg=name=>({kind:'reg',name}), add=(a,b)=>{if(p===1||p===2)links.push([a,b])};
 if(copyOps.has(op)){
  reads=[src];writes=[dst];ro=[o[1]];wo=[o[0]];
  if(op==='XCHG'){reads.push(dst);writes.push(src);ro.push(o[0]);wo.push(o[1]);add(dst,src)}
  add(src,dst);
 }else if(arithmetic.has(op)){
  calc=true;reads=[dst,...(o[1]||op==='INC'||op==='DEC'?[src]:[])];ro=[...o];
  if(op==='MUL'||op==='DIV'){reads=['R',dst];ro.push(reg(op==='MUL'&&t.width===8?'AL':'AX'));if(op==='DIV'&&t.width===16)ro.push(reg('DX'));writes=op==='MUL'?['R','F']:['R'];wo=[reg('AX'),...(t.width===16?[reg('DX')]:[])];}
  else if(op==='CMP'||op==='TEST'){writes=['F'];}
  else{writes=[dst,...(op==='NOT'?[]:['F'])];wo=[o[0]];}
  if(p===1)reads.forEach(x=>links.push([x,'A']));if(p===2)writes.forEach(x=>links.push(['A',x]));
 }else if(/^J/.test(op)||op==='LOOP'){
  const loop=op==='LOOP',cx=loop||op==='JCXZ';calc=loop;reads=cx?['R']:op==='JMP'?['C']:['F'];writes=loop?['R','C']:['C'];if(cx)ro=[reg('CX')];if(loop)wo=[reg('CX')];
  if(p===1)reads.forEach(x=>links.push([x,loop?'A':'C']));if(p===2&&loop)links.push(['A','R'],['A','C']);
 }else if(op==='INT'){
  const ah=t.before.AH,input=ah===1||ah===8,exit=ah===0x4c;reads=ah===9?['R','M']:input?['R','D']:['R'];writes=input?['R']:exit?['C']:['D'];ro=[reg('AH'),...(ah===9?[reg('DS'),reg('DX')]:ah===2?[reg('DL')]:exit?[reg('AL')]:[])];if(input)wo=[reg('AL')];if(p===1)reads.forEach(x=>links.push([x,'C']));if(p===2)writes.forEach(x=>links.push(['C',x]));
 }else if(/^(PUSH|POP|CALL|RET)$/.test(op)){
  const push=op==='PUSH',pop=op==='POP',call=op==='CALL';reads=push?[dst,'R']:call?['C','R']:['S','R'];writes=push||call?['S','R']:pop?[dst,'R']:['C','R'];ro=[reg('SP'),...(push?[o[0]]:[])];wo=[reg('SP'),...(pop?[o[0]]:[])];add(push?dst:call?'C':'S',push||call?'S':pop?dst:'C');
 }else{reads=['C'];writes=['C'];}
 const hot=new Set(p===0?reads:p===1?[...reads,...links.flat(),...(calc?['A']:copyOps.has(op)?[]:['C'])]:p===2?[...writes,...links.flat()]:writes);
 const operands=p<2?(p===1&&copyOps.has(op)?[...ro,...wo]:ro):wo;
 return {r,f,mem,hot,links,operands:operands.filter(Boolean),op,src,dst,read:p<2,calc:p>=1&&calc,m,t,p};
}
function stopAuto(){if(autoTimer!==null){clearInterval(autoTimer);autoTimer=null;autoInstruction=null;}let b=document.querySelector('[data-auto]');if(b){b.textContent='▶ Auto';b.setAttribute('aria-pressed','false');b.classList.remove('active')}}
function createOrbitGL(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:false});if(!gl)throw Error('WebGL non disponibile');
 const shader=(type,source)=>{let o=gl.createShader(type);gl.shaderSource(o,source);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const vs=shader(gl.VERTEX_SHADER,`attribute vec4 aPosition;attribute vec2 aUV;varying vec2 vUV;void main(){gl_Position=aPosition;vUV=aUV;}`),fs=shader(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec4 uColor;uniform sampler2D uTexture;uniform float uTextured;varying vec2 vUV;void main(){vec4 c=uColor;if(uTextured>0.5)c*=texture2D(uTexture,vUV);if(c.a<0.03)discard;gl_FragColor=c;}`);
 const prog=gl.createProgram();gl.attachShader(prog,vs);gl.attachShader(prog,fs);gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);const pos=gl.getAttribLocation(prog,'aPosition'),uv=gl.getAttribLocation(prog,'aUV');gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(pos,4,gl.FLOAT,false,24,0);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,24,16);const uc=gl.getUniformLocation(prog,'uColor'),ut=gl.getUniformLocation(prog,'uTextured');gl.uniform1i(gl.getUniformLocation(prog,'uTexture'),0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);let project=null;
 const rgba=c=>{let v=c.slice(1);return [0,2,4,6].map((i)=>i>=v.length?1:parseInt(v.slice(i,i+2),16)/255)};
 function texture(source){let tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);return tx}
 function render(v,kind,color,tex=null,uvs=null){let a=[];v.forEach((q,i)=>a.push(...project(...q),...(uvs?uvs[i]:[0,0])));gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STREAM_DRAW);gl.uniform4fv(uc,rgba(color));gl.uniform1f(ut,tex?1:0);if(tex)gl.bindTexture(gl.TEXTURE_2D,tex);gl.drawArrays(kind,0,v.length)}
 const quad=(v,color,tex)=>render([v[0],v[1],v[2],v[0],v[2],v[3]],gl.TRIANGLES,color,tex,[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]);
 return {gl,texture,quad,line:(v,c)=>render(v,gl.LINE_STRIP,c),begin:(fn,w,h)=>{project=fn;gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)},dispose:()=>{gl.deleteBuffer(buf);gl.deleteProgram(prog);gl.deleteShader(vs);gl.deleteShader(fs)}};
}

function createOrbitSoftware(canvas){
 // CPU rasterizer: same perspective vertices and z-test as the WebGL renderer.
 const g=canvas.getContext('2d');if(!g)throw Error('Canvas non disponibile');let project,W,H,image,pixels,depth;
 const screen=v=>{let [x,y,z,w]=project(...v);return [(x/w*.5+.5)*W,(.5-y/w*.5)*H,1/w]};
 const rgba=c=>{let v=c.slice(1);return ((v.length===8?parseInt(v.slice(6),16):255)<<24)|(parseInt(v.slice(4,6),16)<<16)|(parseInt(v.slice(2,4),16)<<8)|parseInt(v.slice(0,2),16)};
 function tri(a,b,c,color,tex,uv){let [ax,ay,az]=a,[bx,by,bz]=b,[cx,cy,cz]=c;if(Math.min(az,bz,cz)<=0)return;const d=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(Math.abs(d)<.00001)return;
 let xmin=Math.max(0,Math.floor(Math.min(ax,bx,cx))),xmax=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),ymin=Math.max(0,Math.floor(Math.min(ay,by,cy))),ymax=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));if(xmin>xmax||ymin>ymax)return;
 const dx1=(cy-ay)/d,dy1=-(cx-ax)/d,dx2=-(by-ay)/d,dy2=(bx-ax)/d;let u0=0,u1=0,u2=0,v0=0,v1=0,v2=0;if(tex){u0=uv[0][0]*az;u1=uv[1][0]*bz;u2=uv[2][0]*cz;v0=uv[0][1]*az;v1=uv[1][1]*bz;v2=uv[2][1]*cz;}
 for(let y=ymin;y<=ymax;y++){let l1=dx1*(xmin+.5-ax)+dy1*(y+.5-ay),l2=dx2*(xmin+.5-ax)+dy2*(y+.5-ay);for(let x=xmin,i=y*W+xmin;x<=xmax;x++,i++,l1+=dx1,l2+=dx2){let l0=1-l1-l2;if(l0<-.00001||l1<-.00001||l2<-.00001)continue;let z=l0*az+l1*bz+l2*cz;if(z+1e-10<depth[i])continue;if(tex){let u=(l0*u0+l1*u1+l2*u2)/z,v=(l0*v0+l1*v1+l2*v2)/z;let tx=Math.min(tex.w-1,Math.max(0,Math.round(u*(tex.w-1)))),ty=Math.min(tex.h-1,Math.max(0,Math.round(v*(tex.h-1))));let c=tex.data[ty*tex.w+tx];if((c>>>24)<8)continue;pixels[i]=c;}else pixels[i]=color;depth[i]=z;}}
 }
 function quad(v,c,tex){let q=v.map(screen),color=rgba(c);tri(q[0],q[1],q[2],color,tex,[[0,0],[1,0],[1,1]]);tri(q[0],q[2],q[3],color,tex,[[0,0],[1,1],[0,1]]);}
 function line(v,c){let q=v.map(screen),col=rgba(c);for(let i=1;i<q.length;i++){let a=q[i-1],b=q[i],n=Math.ceil(Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])));for(let j=0;j<=n;j++){let t=n?j/n:0,x=Math.round(a[0]+(b[0]-a[0])*t),y=Math.round(a[1]+(b[1]-a[1])*t),z=a[2]+(b[2]-a[2])*t,k=y*W+x;if(x>=0&&x<W&&y>=0&&y<H&&z+1e-8>=depth[k]){pixels[k]=col;depth[k]=z}}}}
 return {software:true,texture:c=>{let data=c.getContext('2d').getImageData(0,0,c.width,c.height);return {w:c.width,h:c.height,data:new Uint32Array(data.data.buffer)}},quad,line,begin:(fn,w,h)=>{project=fn;if(W!==w||H!==h){W=w;H=h;image=g.createImageData(W,H);pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(W*H)}pixels.fill(0);depth.fill(0)},end:()=>g.putImageData(image,0,0),dispose:()=>{}};
}
function mount(stage,t,m,p,old){if(cancel)cancel();if(autoTimer!==null&&(autoInstruction!==t||p===3))stopAuto();const s=state(t,m,p),arch=t.architecture,visible=arch?new Set(arch.visible):new Set(chips.map(c=>c.id));if(arch){s.hot=new Set(arch.hot?[arch.hot]:[]);s.links=[];s.operands=(arch.regs||[]).map(name=>({kind:'reg',name}));s.calc=false;s.read=true;}stage.innerHTML=`<div class="board-toolbar dc3-toolbar"><div class="board-switch"><button data-mode="2d">CPU 2D</button><button class="active" aria-pressed="true">CPU 3D</button><span class="dc3-alpha">CIRCUIT LAB</span></div><div class="v8-legend"><span><i></i>Lettura</span><span><i></i>Scrittura</span></div><div class="board-zoom"><button data-detail="1">${advanced?'Avanzata':'Base'}</button><button data-auto="1" class="${autoTimer!==null?'active':''}" aria-pressed="${autoTimer!==null}" title="Riproduci le quattro fasi di questa istruzione">${autoTimer!==null?'Ⅱ Pausa':'▶ Auto'}</button><button data-focus="1" aria-pressed="${focus}" class="${focus?'active':''}" title="Avvicina la visuale ai componenti attivi">Focus</button><button data-layers="1" aria-pressed="${exploded}" class="${exploded?'active':''}" title="Solleva i componenti per osservare la profondità">Strati</button><button data-camera="-" title="Riduci zoom">−</button><button data-camera="reset" title="Ripristina prospettiva">${Math.round(zoom*100)}%</button><button data-camera="+" title="Ingrandisci">+</button><button data-expand="1" title="Espandi la scena">${expanded?'Riduci':'Espandi'}</button></div></div><div class="dc3-viewport"><canvas aria-label="Modello tridimensionale interattivo della CPU, trascina per cambiare prospettiva" role="img"></canvas><div class="dc3-hud"><span><i></i> 8086 / CIRCUIT LAB</span><small>ORBITA 360° · ROTELLINA PER ZOOM</small></div><div class="dc3-instruction"><span>0${p+1} · ${['LETTURA','OPERAZIONE','RISULTATO','EFFETTI'][p]}</span><b></b></div></div>`;
const lessonPanel=stage.closest('.visual-lesson');lessonPanel.classList.toggle('dc3-expanded',expanded);stage.querySelector('[data-expand]').onclick=()=>{expanded=!expanded;lessonPanel.classList.toggle('dc3-expanded',expanded);stage.querySelector('[data-expand]').textContent=expanded?'Riduci':'Espandi'};stage.querySelector('.dc3-instruction b').textContent=arch?arch.title:t.i.text;
if(!arch&&copyOps.has(s.op)&&p>0){let a=t.i.args;stage.querySelector('.dc3-instruction b').textContent=t.i.text+' · '+a[1]+' → '+a[0]+' · '+h(s.op==='LEA'?t.afterValues[0]:t.values[1],t.width);}
if(arch){stage.classList.add('architecture-stage');stage.querySelector('.dc3-instruction span').textContent='ARCHITETTURA';stage.querySelector('.dc3-hud span').innerHTML='<i></i> 8086 / MODELLO LOGICO';}stage.querySelector('[data-auto]').onclick=()=>{if(autoTimer!==null){stopAuto();return}if(p===3){document.querySelector('[data-phase="0"]')?.click();}autoInstruction=t;let button=document.querySelector('[data-auto]');if(button){button.textContent='Ⅱ Pausa';button.setAttribute('aria-pressed','true');button.classList.add('active')}autoTimer=setInterval(()=>{let panel=document.querySelector('#visualLesson');if(!panel||panel.hidden||!document.querySelector('.dc3-viewport')){stopAuto();return}let active=panel.querySelector('#vlDots button.active, .g18-progress button.active[data-phase]');let n=+(active?.dataset.phase??3);if(n>=3){stopAuto();return}panel.querySelector('#vlNext, #gTraceNext')?.click()},1600)};stage.querySelector('[data-focus]').onclick=()=>{focus=!focus;stage.querySelector('[data-focus]').classList.toggle('active',focus);stage.querySelector('[data-focus]').setAttribute('aria-pressed',String(focus))};stage.querySelector('[data-layers]').onclick=()=>{exploded=!exploded;stage.querySelector('[data-layers]').classList.toggle('active',exploded);stage.querySelector('[data-layers]').setAttribute('aria-pressed',String(exploded))};let cv=stage.querySelector('canvas'),ctx;try{ctx=cv.getContext('2d')}catch{};if(!ctx){fallback(stage,t,m,p,old,'Canvas non disponibile in questo browser.');return}
const select=id=>{selected=id;if(arch)arch.onSelect?.(id);};stage.querySelector('[data-mode="2d"]').onclick=()=>{stopAuto();prefer3D=false;DCBoard.render(stage,t,m,p,old)};stage.querySelector('[data-detail]').onclick=()=>{advanced=!advanced;mount(stage,t,m,p,old)};stage.querySelectorAll('[data-camera]').forEach(b=>b.onclick=()=>{let k=b.dataset.camera;if(k==='reset'){zoom=1;yaw=.18;tilt=-.40;focus=false;stage.querySelector('[data-focus]').classList.remove('active');stage.querySelector('[data-focus]').setAttribute('aria-pressed','false')}else zoom=Math.max(.45,Math.min(2.4,zoom+(k==='+'?.15:-.15)));stage.querySelector('[data-camera=reset]').textContent=Math.round(zoom*100)+'%'});
let drag=null,hit=[],raf=0,stopped=false,frame=0,lift=exploded?1:0;const assembledAt=performance.now();cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,yaw,tilt,moved:false};try{cv.setPointerCapture(e.pointerId)}catch{}};cv.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved||=Math.abs(dx)+Math.abs(dy)>5;if(drag.moved){focus=false;stage.querySelector('[data-focus]').classList.remove('active');stage.querySelector('[data-focus]').setAttribute('aria-pressed','false');yaw=drag.yaw-dx*.006;tilt=Math.max(-.45,Math.min(.45,drag.tilt+dy*.006));}};cv.onpointerup=e=>{if(drag&&!drag.moved){const rect=cv.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;for(const it of hit.slice().reverse()){if(ctx.isPointInPath(it.path,x*Math.min(devicePixelRatio||1,2),y*Math.min(devicePixelRatio||1,2))){select(it.id);break}}}drag=null};cv.onpointercancel=cv.onlostpointercapture=()=>drag=null;cv.tabIndex=0;cv.title='Trascina per orbitare, rotellina per zoom, Home per ripristinare';cv.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();focus=false;const f=stage.querySelector('[data-focus]');f.classList.remove('active');f.setAttribute('aria-pressed','false');if(e.key==='Home'){stage.querySelector('[data-camera=reset]').click();return}yaw+=e.key==='ArrowRight'?-.12:e.key==='ArrowLeft'?.12:0;tilt=Math.max(-.45,Math.min(.45,tilt+(e.key==='ArrowDown'?.09:e.key==='ArrowUp'?-.09:0)))};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let glCanvas=document.createElement('canvas');glCanvas.className='dc3-gpu';glCanvas.setAttribute('aria-hidden','true');cv.before(glCanvas);let gpu;try{gpu=createOrbitGL(glCanvas)}catch(e){if(!glCanvas.getContext('2d')){const replacement=glCanvas.cloneNode(false);glCanvas.replaceWith(replacement);glCanvas=replacement;}gpu=createOrbitSoftware(glCanvas)}cv.classList.add('dc3-overlay');cv.dataset.renderer=gpu.software?'software-orbit':'webgl-orbit';
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.45,Math.min(2.4,zoom*Math.exp(-e.deltaY*.0015)));stage.querySelector('[data-camera=reset]').textContent=Math.round(zoom*100)+'%'},{passive:false});
let textures=new Map(),textureTheme=null;
function makeTexture(key,x,y,w,h,fn){if(textures.has(key))return textures.get(key);let c=document.createElement('canvas');c.width=Math.ceil(w*2);c.height=Math.ceil(h*2);let g=c.getContext('2d');g.scale(2,2);g.translate(-x,-y);let prev=ctx;ctx=g;try{fn()}finally{ctx=prev}let tx=gpu.texture(c);textures.set(key,tx);return tx;}

let previousFrame=0,prevRenderKey="";function draw(now){if(stopped||!cv.isConnected)return;if(gpu.software&&now-previousFrame<32){raf=requestAnimationFrame(safeDraw);return}previousFrame=now;let w=cv.clientWidth,ht=cv.clientHeight;const key=[w,ht,yaw,tilt,zoom,selected,focus,exploded,document.documentElement.dataset.theme].join('|');if((!arch||now-assembledAt>750)&&(p===0||p===3||!s.links.length)&&key===prevRenderKey&&Math.abs(Number(exploded)-lift)<.002&&(!focus&&Math.abs(camZ-1)<.002||focus&&Math.abs(camZ-1.24)<.002)){raf=requestAnimationFrame(safeDraw);return}prevRenderKey=key;if(!w||!ht){raf=requestAnimationFrame(safeDraw);return}let dpr=Math.min(devicePixelRatio||1,2),W=Math.round(w*dpr),H=Math.round(ht*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const rw=gpu.software?Math.max(1,Math.round(w*Math.min(1.5,Math.max(dpr,1.35),1400/w))):W,rh=gpu.software?Math.max(1,Math.round(ht*rw/w)):H;if(glCanvas.width!==rw||glCanvas.height!==rh){glCanvas.width=rw;glCanvas.height=rh}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,ht);
const dark=document.documentElement.dataset.theme==='dark';const col=dark?{bg:'#070d18',board:'#153b49',edge:'#416779',base:'#091e2c',cpu:'#283e50',chip:'#283f56',side:'#0d1d2c',line:'#6191a5',txt:'#edf8ff',muted:'#b0c9d8',cell:'#122838',read:'#79ddff',write:'#ffb56e',hot:'#22536a',warm:'#66402c',metal:'#b3c9cf',gold:'#b4a17c'}:{bg:'#e2e8eb',board:'#93afb3',edge:'#688d9b',base:'#526d7d',cpu:'#c5d6dd',chip:'#f0f7fa',side:'#839da9',line:'#668e9d',txt:'#16354a',muted:'#4f6c7d',cell:'#e0ebef',read:'#0a69b0',write:'#b75516',hot:'#d8effa',warm:'#ffe4ca',metal:'#839ba5',gold:'#a08a60'};

if(textureTheme!==dark){for(const tx of textures.values())gpu.gl?.deleteTexture(tx);textures.clear();textureTheme=dark;}
const smooth=reduced?1:.12;lift+=(Number(exploded)-lift)*smooth;
const relevant=chips.filter(c=>visible.has(c.id)&&s.hot.has(c.id));let targetX=0,targetY=0,targetZ=1;
if(focus&&relevant.length){targetX=(relevant.reduce((n,c)=>n+c.x+c.w/2,0)/relevant.length-500)*.58;targetY=(relevant.reduce((n,c)=>n+c.y+c.d/2,0)/relevant.length-227.5)*.58;targetZ=1.24;}
if(arch){
  // Keep the board camera independent of the currently visible chips.
  camX=0;camY=0;camZ=1;
}else{
  camX+=(targetX-camX)*smooth;camY+=(targetY-camY)*smooth;camZ+=(targetZ-camZ)*smooth;
}
// Camera orbits an immutable world-space mesh. No per-angle scaling or vertex distortion.
const a=yaw,e=tilt,ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e),aspect=w/ht,f=1/Math.tan(28*Math.PI/360);
// Fixed orbit radius is fitted once to the viewport, never to the current rotation.
// Slightly closer default framing at 100%, preserving the same orbit behaviour.
const orbit=(x,y,z=0)=>{x-=500+camX;y-=227.5+camY;z-=10;return [ca*x-sa*z,-sa*se*x-ce*y-ca*se*z,sa*ce*x-se*y+ca*ce*z]};
let fitted=Math.max(1800,1950/aspect);
let corners=[];
// Nel richiamo dentro le lezioni la scheda riempie tutto il riquadro.
const fill=stage.classList.contains('g31-3dstage');
if(arch||fill){
  // Fit the complete board, including raised components during the assembly animation.
  for(const x of [10,990])for(const y of [15,440])for(const z of [-24,fill?43:195])corners.push(orbit(x,y,z));
  const margin=fill?.97:.92;
  fitted=Math.max(...corners.map(([u,v,d])=>d+Math.max(Math.abs(u)*f/aspect,Math.abs(v)*f)/margin));
}
const dist=fitted/(zoom*camZ),near=10,far=10000;
const camera=(x,y,z=0)=>{const [u,v,d]=orbit(x,y,z);return [u,v,dist-d]};
let centerX=0,centerY=0;
if((arch||fill) && corners.every(q=>fitted-q[2]>near)){
  const resting=[];
  for(const x of [10,990])for(const y of [15,440])for(const z of [-24,43])resting.push(orbit(x,y,z));
  const bounds=resting.map(([u,v,d])=>[u*f/aspect/(fitted-d),v*f/(fitted-d)]);
  centerX=(Math.min(...bounds.map(q=>q[0]))+Math.max(...bounds.map(q=>q[0])))/2;
  centerY=(Math.min(...bounds.map(q=>q[1]))+Math.max(...bounds.map(q=>q[1])))/2;
}
const project=(x,y,z=0)=>{let [u,v,d]=camera(x,y,z);return [u*f/aspect-centerX*d*zoom,v*f-centerY*d*zoom,(far+near)/(far-near)*d-2*far*near/(far-near),d]};
const P=(x,y,z=0)=>{let [u,v,_,d]=project(x,y,z);return [w*(.5+.5*u/d),ht*(.5-.5*v/d)]};
const sc=ht*f/(2*dist);cv.dataset.cameraScale=sc.toFixed(7);cv.dataset.cameraYaw=yaw.toFixed(5);cv.dataset.cameraTilt=tilt.toFixed(5);cv.dataset.cameraDistance=dist.toFixed(5);cv.dataset.boardCorners=JSON.stringify([[10,15,0],[990,15,0],[990,440,0],[10,440,0]].map(v=>P(...v)));cv.dataset.boardCamera=JSON.stringify([[10,15,0],[990,15,0],[990,440,0],[10,440,0]].map(v=>camera(...v)));
gpu.begin(project,rw,rh);
const shade=(c,f)=>'#'+[0,2,4].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(1+i,3+i),16)*f))).toString(16).padStart(2,'0')).join('');
const topQuad=(x,y,a,b,z)=>[[x,y,z],[x+a,y,z],[x+a,y+b,z],[x,y+b,z]];
function box(x,y,a,b,z,hh,top,side,edge){let u=topQuad(x,y,a,b,z+hh),l=topQuad(x,y,a,b,z);let faces=[{v:l,c:shade(side,.65)}];for(let i=0;i<4;i++){let j=(i+1)%4;faces.push({v:[l[i],l[j],u[j],u[i]],c:shade(side,[.75,.87,1.14,.91][i])});}faces.push({v:u,c:top});if(gpu.software)faces.sort((a,b)=>b.v.reduce((s,p)=>s+camera(...p)[2],0)-a.v.reduce((s,p)=>s+camera(...p)[2],0));faces.forEach(f=>gpu.quad(f.v,f.c));gpu.line([...u,u[0]],edge);return u;}
function textureFace(x,y,a,b,z,tex){gpu.quad(topQuad(x,y,a,b,z),'#ffffff',tex)}
function line(pts,color,width=1,glow=false){gpu.line(pts,color);if(glow&&ca*ce>0.15){ctx.beginPath();pts.forEach((v,i)=>{const a=P(...v);i?ctx.lineTo(...a):ctx.moveTo(...a)});ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=.35;ctx.shadowColor=color;ctx.shadowBlur=6;ctx.stroke();ctx.shadowBlur=0;ctx.globalAlpha=1;}}
function label(x,y,str,size=13,color=col.txt,align='left',bold=true){ctx.fillStyle=color;ctx.font=`${bold?'650':'400'} ${size}px ui-monospace, SFMono-Regular, Consolas, monospace`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(str),x,y)}
function roundPath(x,y,a,b,r){r=Math.min(r,a/2,b/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+a,y,x+a,y+b,r);ctx.arcTo(x+a,y+b,x,y+b,r);ctx.arcTo(x,y+b,x,y,r);ctx.arcTo(x,y,x+a,y,r);ctx.closePath()}
function rounded(x,y,a,b,r,fill,edge){roundPath(x,y,a,b,r);ctx.fillStyle=fill;ctx.fill();if(edge){ctx.strokeStyle=edge;ctx.lineWidth=1;ctx.stroke()}}
// PCB, laminate and CPU package: actual closed solids with depth-tested faces.
box(10,15,980,425,-23,8,shade(col.board,.8),col.base,col.edge);
let backTex=makeTexture('back',10,15,980,425,()=>{ctx.fillStyle=shade(col.board,.68);ctx.fillRect(10,15,980,425);ctx.strokeStyle=col.edge;ctx.lineWidth=1.5;ctx.strokeRect(21,26,958,403);for(let y=55;y<408;y+=24)for(let x=45;x<960;x+=24){ctx.fillStyle=col.gold;ctx.beginPath();ctx.arc(x,y,2.1,0,Math.PI*2);ctx.fill()}label(500,222,'PCB / LATO POSTERIORE',18,col.metal,'center')});textureFace(10,15,980,425,-23.1,backTex);box(10,15,980,425,-15,2,col.gold,col.gold,col.gold);box(10,15,980,425,-13,13,col.board,col.base,col.edge);
let boardTex=makeTexture('board',10,15,980,425,()=>{
let bg=ctx.createLinearGradient(10,15,990,440);bg.addColorStop(0,shade(col.board,1.15));bg.addColorStop(1,shade(col.board,.82));ctx.fillStyle=bg;ctx.fillRect(10,15,980,425);(()=>{ctx.strokeStyle=dark?'#7fb0c51b':'#f8ffff6b';ctx.lineWidth=1;for(let x=28;x<986;x+=18){for(let y=33;y<435;y+=18){ctx.fillStyle=dark?'#8eb6cb29':'#edf8ff9c';ctx.fillRect(x,y,1.8,1.8)}}for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(20+i*4,55);ctx.lineTo(20+i*4,420-i*4);ctx.lineTo(102+i*11,420-i*4);ctx.stroke()}for(let [x,y] of [[25,30],[975,30],[25,425],[975,425]]){ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fillStyle=col.metal;ctx.fill();ctx.beginPath();ctx.arc(x,y,2.7,0,Math.PI*2);ctx.fillStyle=col.base;ctx.fill()}})();
// Gold pins and solder pads around the CPU package.
(()=>{for(let i=0;i<35;i++){let x=40+i*18;for(let y of [42,400]){rounded(x,y,10,7,1,col.gold);}}for(let i=0;i<19;i++){let y=56+i*18;for(let x of [25,669])rounded(x,y,8,10,1,col.gold)}for(let i=0;i<3;i++){ctx.strokeStyle=dark?'#a1c9d329':'#41687829';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(712+i*5,45);ctx.lineTo(712+i*5,411);ctx.lineTo(951,411-i*5);ctx.stroke()}})();

label(727,58,'MEMORIA / I-O',13,col.txt);label(970,425,'MODELLO LOGICO',9,col.muted,'right');});textureFace(10,15,980,425,.1,boardTex);
box(32,48,638,350,0,5,col.base,col.base,col.edge);box(32,48,638,350,5,7,col.cpu,col.side,col.edge);
let coreTex=makeTexture('core',32,48,638,350,()=>{ctx.fillStyle=col.cpu;ctx.fillRect(32,48,638,350);label(50,62,'INTEL 8086',15,col.txt);label(648,62,'CORE · 16 BIT',10,col.muted,'right')});textureFace(32,48,638,350,12.1,coreTex);
const hub=[382,160,14],right=[690,160,3];function branch(id){let a=ports[id];return id==='M'||id==='S'||id==='D'?[a,[690,a[1],3],right,[670,160,14],hub]:[a,[382,a[1],14],hub]};
Object.keys(ports).filter(id=>visible.has(id)&&(!arch||arch.bus)).forEach(id=>line(branch(id),col.line));
hit=[];const ordered=chips.filter(c=>visible.has(c.id)).sort((a,b)=>camera(b.x+b.w/2,b.y+b.d/2,b.z)[2]-camera(a.x+a.w/2,a.y+a.d/2,a.z)[2]);for(const c of ordered){let hot=s.hot.has(c.id),color=s.read?col.read:col.write,raise=lift*(c.id==='R'?31:c.id==='A'?40:23)+(arch&&arch.newParts?.includes(c.id)&&!reduced?150*Math.pow(Math.max(0,1-(now-assembledAt)/750),3):0),baseZ=c.z+raise,thickness=c.id==='R'?22:c.id==='A'?24:17,z=baseZ+thickness,top=hot?(s.read?col.hot:col.warm):col.chip;
if(raise>1)for(let [x,y] of [[c.x+4,c.y+4],[c.x+c.w-4,c.y+4],[c.x+c.w-4,c.y+c.d-4],[c.x+4,c.y+c.d-4]])line([[x,y,c.z],[x,y,baseZ]],col.metal);
for(let i=0;i<Math.floor(c.w/16)-1;i++){let x=c.x+12+i*16;for(let y of [c.y-5,c.y+c.d])box(x,y,5,5,baseZ,2,col.metal,col.metal,col.metal);}
let q=box(c.x,c.y,c.w,c.d,baseZ,thickness,top,col.side,hot?color:col.edge);let qp=new Path2D();q.forEach((v,i)=>{let pt=P(...v);i?qp.lineTo(...pt):qp.moveTo(...pt)});qp.closePath();hit.push({id:c.id,path:qp,depth:camera(c.x+c.w/2,c.y+c.d/2,z)[2]});
const tex=makeTexture(c.id,c.x,c.y,c.w,c.d,()=>{let gradient=ctx.createLinearGradient(c.x,c.y,c.x+c.w,c.y+c.d);gradient.addColorStop(0,shade(top,1.08));gradient.addColorStop(1,shade(top,.88));ctx.fillStyle=gradient;ctx.fillRect(c.x,c.y,c.w,c.d);let {x,y,w:a,d:b}=c;label(x+13,y+15,c.title,14,col.txt);if(c.id!=='R'&&c.id!=='A')label(x+a-10,y+15,c.sub,8,col.muted,'right');ctx.strokeStyle=col.edge;ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x+10,y+26);ctx.lineTo(x+a-10,y+26);ctx.stroke();const cell=(xx,yy,ww,hh,name,v,on=false)=>{rounded(xx,yy,ww,hh,4,on?(s.read?col.hot:col.warm):col.cell,on?color:col.edge);label(xx+6,yy+9,name,10,col.muted);label(xx+ww-6,yy+hh-9,v,13,on?color:col.txt,'right')};
if(c.id==='R'){let focus=new Set(s.operands.filter(o=>o?.kind==='reg').map(o=>o.name));label(x+13,y+36,'WORD',9,col.muted);label(x+199,y+36,'HIGH',9,col.muted,'center');label(x+268,y+36,'LOW',9,col.muted,'center');names.forEach((n,i)=>{let yy=y+44+i*43,H=n[0]+'H',L=n[0]+'L';cell(x+12,yy,142,38,n,h(s.r[n]),focus.has(n)||focus.has(H)||focus.has(L));cell(x+161,yy,62,38,H,h(s.r[H],8),focus.has(n)||focus.has(H));cell(x+228,yy,62,38,L,h(s.r[L],8),focus.has(n)||focus.has(L))});let extra=supportNames(s,arch);if(extra.length)label(x+13,y+225,arch||advanced?'SEGMENTI / INDICI':'SUPPORTO',9,col.muted);extra.slice(0,8).forEach((n,i)=>{let xx=x+12+(i%4)*71,yy=y+233+Math.floor(i/4)*30;rounded(xx,yy,68,27,3,col.cell,focus.has(n)?color:col.edge);label(xx+4,yy+7,n,8,col.muted);label(xx+64,yy+19,h(s.r[n]),10,col.txt,'right')});if(arch&&arch.support)label(x+13,y+300,'IP · prossimo offset istruzione',10,col.muted);}
else if(c.id==='C'){label(x+a/2,y+45,arch?'DECODIFICA':t.i.text.length>25?t.i.text.slice(0,24)+'…':t.i.text,16,col.txt,'center');label(x+a/2,y+64,arch?'COORDINA LE UNITÀ':p>=2?'PROSSIMA RIGA '+(t.sourceNext??'FINE'):/^J/.test(s.op)&&p===1?String(m.operation).slice(0,29):'RIGA '+(t.i.line+1),10,col.muted,'center')}
else if(c.id==='A'){let X=x+21,Y=y+37,A=a-42;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X+A*.3,Y);ctx.lineTo(X+A*.5,Y+13);ctx.lineTo(X+A*.7,Y);ctx.lineTo(X+A,Y);ctx.lineTo(X+A-19,Y+54);ctx.lineTo(X+19,Y+54);ctx.closePath();ctx.fillStyle=s.calc?(dark?col.warm:'#fff0df'):col.cell;ctx.fill();ctx.strokeStyle=s.calc?col.write:col.edge;ctx.lineWidth=1.5;ctx.stroke();label(x+a/2,Y+29,arch?(arch.recall?'IN ATTESA':'3 + 2 = 5'):copyOps.has(s.op)?'BYPASS':s.calc?String(m.operation).slice(0,20):'IN ATTESA',s.calc?19:12,col.txt,'center');if(s.calc&&p>=2){let v=t.values,detail=t.result?t.result:s.op==='LOOP'?'CX → '+t.after.CX:['ADD','INC','SUB','DEC','CMP'].includes(s.op)?'= '+(s.op==='ADD'||s.op==='INC'?v[0]+(v[1]??1):v[0]-(v[1]??1)):'';label(x+a/2,Y+44,detail,11,col.muted,'center')}}
else if(c.id==='F'){['ZF','CF','SF','OF','AF','PF'].forEach((n,i)=>{let xx=x+10+i*36;rounded(xx,y+32,33,26,3,s.f[n]?col.warm:col.cell,s.f[n]?col.write:col.edge);label(xx+16,y+39,n,8,col.muted,'center');label(xx+16,y+50,s.f[n],13,s.f[n]?col.write:col.txt,'center')})}
else if(c.id==='M'){let mem=s.mem.slice(0,4);if(!mem.length)label(x+12,y+54,'Nessuna variabile',11,col.muted);mem.forEach((v,i)=>{let on=s.operands.some(o=>o?.kind==='mem'&&String(o.name||'').toUpperCase()===v.name.toUpperCase());cell(x+12,y+34+i*27,a-24,24,v.name,h(v.value,v.width),on)});}
else if(c.id==='S')label(x+12,y+41,h(s.r.SS)+':'+h(s.r.SP),13,col.txt);
else if(c.id==='D'){rounded(x+12,y+32,a-24,17,3,dark?'#0c1827':'#24394a');label(x+19,y+40,s.op==='INT'&&p>=2?String(t.output||([1,8].includes(t.before.AH)?'AL ← '+h(t.after.AL,8):t.before.AH===0x4c?'Fine programma':'_')).replace(/\s+/g,' ').slice(0,24):'_',12,'#b7efce')}
});textureFace(c.x,c.y,c.w,c.d,z+.15,tex);
if(hot||selected===c.id)gpu.line([...topQuad(c.x,c.y,c.w,c.d,z+.3),[c.x,c.y,z+.3]],selected===c.id?col.txt:color);}
hit.sort((a,b)=>b.depth-a.depth);
// The endpoints are coordinates on the actual textured register/memory cells.
// A single world-space route is projected by the orbit camera. No screen-space fake loop.
const topZ=id=>{let c=chips.find(c=>c.id===id);return c.z+(id==='R'?22:id==='A'?24:17)+lift*(id==='R'?31:id==='A'?40:23)+.8};
function endpoint(e){const c=chips.find(c=>c.id===e.id),o=e.operand;let x=c.x+c.w/2,y=c.y+c.d/2;
 if(e.id==='R'){x=c.x+295;if(o?.kind==='reg'){
  const n=o.name.toUpperCase(),i=names.indexOf(n.length===2&&['H','L'].includes(n[1])?n[0]+'X':n);
  if(i>=0)y=c.y+44+i*43+19;
  else{let j=supportNames(s,arch).indexOf(n);if(j>=0){x=c.x+12+(j%4)*71+67;y=c.y+233+Math.floor(j/4)*30+27;}}}
 }else if(e.id==='M'){x=c.x+12;
  let i=s.mem.slice(0,4).findIndex(v=>v.name.toUpperCase()===String(o?.name||'').toUpperCase());if(i>=0)y=c.y+34+i*27+12;
 }else if(e.id==='C'){x=c.x+8;y=c.y+45;}
 else if(e.id==='F'){x=c.x+8;y=c.y+45;}
 else x=c.x+12;
 return [x,y];
}
const raised=(pts,a,b,i)=>{const z=Math.max(topZ(a.id),topZ(b.id),topZ('R'),topZ('A'))+3+i*1.1;return [[...pts[0],topZ(a.id)],...pts.map(q=>[...q,z]),[...pts.at(-1),topZ(b.id)]];};
function packetAt(pts,progress){const lens=pts.slice(1).map((v,i)=>Math.hypot(...v.map((a,k)=>a-pts[i][k]))),total=lens.reduce((a,b)=>a+b,0);let d=progress*total,k=0;while(k<lens.length-1&&d>lens[k])d-=lens[k++];let q=lens[k]?d/lens[k]:0;return pts[k].map((v,j)=>v+(pts[k+1][j]-v)*q);}
function ribbon(pts,color,width){for(let j=1;j<pts.length;j++){let a=pts[j-1],b=pts[j],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<.01){gpu.line([a,b],color);continue;}let nx=-dy/len*width,ny=dx/len*width;gpu.quad([[a[0]+nx,a[1]+ny,a[2]],[b[0]+nx,b[1]+ny,b[2]],[b[0]-nx,b[1]-ny,b[2]],[a[0]-nx,a[1]-ny,a[2]]],color);}}
if((p===1||p===2)&&!arch){const links=transfers(t,s,p);let debug=[];const lines=routes(links,{pos:endpoint,alu:[432,233,243,255],reg:384,near:402,step:12,mem:699,bus:165});links.forEach(({a,b,value,width},i)=>{const pts=raised(lines[i],a,b,i),color=s.read?col.read:col.write,tag=typeof value==='number'?h(value,width):String(value??'—');debug.push({from:a.operand?.name||a.id,to:b.operand?.name||b.id,tag,points:pts});
 // Come nella vista 2D: alone largo, linea continua con gli angoli pieni e punta piena appoggiata alla cella di arrivo.
 const flat=pts.filter(q=>q[2]===pts[1][2]),tip=flat.at(-1),tail=flat.at(-2),dl=Math.hypot(tip[0]-tail[0],tip[1]-tail[1])||1,ux=(tip[0]-tail[0])/dl,uy=(tip[1]-tail[1])/dl,head=Math.min(17,dl*.8),neck=[tip[0]-ux*head,tip[1]-uy*head,tip[2]],body=[...pts.slice(0,pts.indexOf(tip)),neck];
 const joint=(w,c,dz)=>body.slice(1,-1).forEach(([x,y,z])=>gpu.quad([[x-w,y-w,z+dz],[x+w,y-w,z+dz],[x+w,y+w,z+dz],[x-w,y+w,z+dz]],c));
 ribbon(body.map(q=>[q[0],q[1],q[2]-.5]),color+'38',5.5);
 ribbon(body,color,2.4);joint(2.4,color,.05);
 if(pts.at(-1)!==tip&&tip[2]-pts.at(-1)[2]>6)gpu.line([tip,pts.at(-1)],color);
 {const zz=tip[2]+.3,wx=-uy*8,wy=ux*8;gpu.quad([[tip[0],tip[1],zz],[neck[0]+wx,neck[1]+wy,zz],[neck[0]-wx,neck[1]-wy,zz],[tip[0],tip[1],zz]],color);}

 const front=ca*ce>0.15,progress=reduced?.7:Math.min(1,((now-assembledAt+i*140)%1900)/1550),pos=packetAt(pts,progress),q=P(...pos);
 // The moving packet is a real solid on the path, not a dot projected above all surfaces.
 box(pos[0]-3,pos[1]-3,6,6,pos[2],4,color,color,color);
 if(front&&w>340&&q[0]>0&&q[0]<w&&q[1]>0&&q[1]<ht){ctx.save();ctx.font='650 '+Math.max(10,Math.min(13,sc*14))+'px ui-monospace, monospace';let tw=ctx.measureText(tag).width+14,xx=Math.max(2,Math.min(w-tw-2,q[0]-tw/2)),yy=Math.max(4,i%2?q[1]+8:q[1]-27);roundPath(xx,yy,tw,19,5);ctx.fillStyle=dark?'#102537ed':'#ffffffed';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke();ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(tag,xx+tw/2,yy+9.5);ctx.restore();}
 });cv.dataset.transfers=JSON.stringify(debug);}else cv.dataset.transfers='[]';

gpu.end?.();raf=requestAnimationFrame(safeDraw)}
function safeDraw(now){try{draw(now)}catch(e){stopped=true;console.error('CPU 3D:',e);fallback(stage,t,m,p,old,'Impossibile disegnare la scena 3D. Puoi usare il 2D o riprovare.')}}
raf=requestAnimationFrame(safeDraw);cancel=()=>{stopped=true;cancelAnimationFrame(raf);for(const tx of textures.values())gpu.gl?.deleteTexture(tx);gpu.dispose();gpu.gl?.getExtension("WEBGL_lose_context")?.loseContext()};
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded){expanded=false;document.querySelector('.dc3-expanded')?.classList.remove('dc3-expanded');let btn=document.querySelector('[data-expand]');if(btn)btn.textContent='Espandi'}});
function attach3D(stage,t,m,p,old){
 const bar=stage.querySelector('.board-switch');if(!bar||bar.querySelector('[data-3d-toggle]'))return;
 const b=document.createElement('button');b.textContent='CPU 3D';b.dataset['3dToggle']='1';b.title='Apri il modello 3D';b.onclick=()=>{prefer3D=true;DCBoard.render(stage,t,m,p,old)};bar.append(b);
}
DCBoard.attach3D=attach3D;DCBoard.transfers=(t,m,p)=>p===1||p===2?transfers(t,state(t,m,p),p):[];DCBoard.routes=routes;/* Mappa 2D della stessa CPU, con gli stessi dati */DCBoard.flat=(stage,t,m,p)=>{if(cancel){cancel();cancel=null}stopAuto();original(stage,t,m,p,'')};DCBoard.stop=()=>{if(cancel){cancel();cancel=null}stopAuto();expanded=false;};DCBoard.architecture=(stage,t,m,p,old)=>{prefer3D=true;selected='';focus=false;exploded=false;DCBoard.render(stage,t,m,p,old)};
function fallback(stage,t,m,p,old,reason){if(cancel){cancel();cancel=null}stopAuto();prefer3D=false;stage.closest('.visual-lesson')?.classList.remove('dc3-expanded');expanded=false;if(t.architecture){stage.innerHTML=old}else{original(stage,t,m,p,old);attach3D(stage,t,m,p,old)}const notice=document.createElement('p');notice.className='dc3-error';notice.setAttribute('role','status');notice.textContent=reason;stage.prepend(notice)}
DCBoard.render=function(stage,t,m,p,old){if(cancel){cancel();cancel=null}if(!supported.has(t.i.op)||!prefer3D)stopAuto();if(supported.has(t.i.op)&&prefer3D){try{mount(stage,t,m,p,old)}catch(e){console.error('CPU 3D:',e);fallback(stage,t,m,p,old,'Scena 3D non disponibile. Riprova con il pulsante CPU 3D.')}return}stage.closest('.visual-lesson')?.classList.remove('dc3-expanded');expanded=false;original(stage,t,m,p,old);attach3D(stage,t,m,p,old);};
})();
