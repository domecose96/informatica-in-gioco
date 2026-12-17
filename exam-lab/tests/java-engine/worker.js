globalThis.examRaw=fn=>fn;
// Exam Lab adapter for @live-codes/java-wasm 0.1.0, Apache-2.0.
// One worker per project snapshot. Never share compiler state between projects.
let reply,bytes=[],offset=0,ended=false,buffer='',channel='',total=0;
function flushConsole(){
  if(buffer)postMessage({type:'output',text:buffer,stream:channel});
  buffer='';
}
function put(unit,stream){
  if(++total>100000){
    flushConsole();
    postMessage({type:'limit'});
    throw Error('Limite di output superato.');
  }
  if(stream!==channel)flushConsole();
  channel=stream;
  buffer+=String.fromCharCode(unit&65535);
  if(unit===10||buffer.length>=1024)flushConsole();
}
async function readByte(){
  if(offset>=bytes.length&&!ended){
    flushConsole();
    const text=await new Promise(resolve=>{
      reply=resolve;
      postMessage({type:'waiting'});
    });
    ended=text===null;
    bytes=new TextEncoder().encode(ended?'':text+'\n');
    offset=0;
  }
  return ended?-1:bytes[offset++];
}
async function execute(job){
  await ot('https://examlab.invalid/');
  postMessage({type:'progress',text:'Compilazione…'});
  z.clearSourceFiles();
  B=[];
  const paths=new Map();
  for(const [path,text] of Object.entries(job.files)){
    if(typeof text!=='string'||!path.endsWith('.java'))continue;
    const name=path.split('/').pop();
    if(paths.has(name))throw Error('Servono nomi di file distinti per '+paths.get(name)+' e '+path+'.');
    paths.set(name,path);
    z.addSourceFile(name,text);
  }
  const compiled=z.compile();
  const items=B.filter(item=>item.severity==='error'||item.severity==='warning').map(item=>({
    file:paths.get(item.fileName)||item.fileName||'',line:Number(item.lineNumber)||0,
    col:0,kind:item.severity,message:item.message||'Diagnostica Java'
  }));
  if(items.length)postMessage({type:'problems',items});
  if(!compiled){
    if(items.some(item=>item.kind==='error'))return 1;
    throw Error(ie()||'Compilazione non riuscita.');
  }
  if(job.check)return 0;
  const source=job.files[job.main].replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,' ');
  const pkg=source.match(/(?:^|\s)package\s+([^;]+);/);
  const mainClass=(pkg?pkg[1].replace(/\s/g,'')+'.':'')+job.main.split('/').pop().slice(0,-5);
  postMessage({type:'progress',text:'Preparazione di '+mainClass+'…'});
  const generated=z.generateWebAssembly({outputName:'app',mainClass,optimizationLevel:'SIMPLE'});
  if(!generated)throw Error(ie()||'Verifica la classe '+mainClass+' e il metodo public static void main(String[] args).');
  const binary=z.getWebAssemblyOutputFile('app.wasm');
  if(!binary)throw Error(ie()||'Generazione WebAssembly non riuscita.');
  const interactive=job.input===null;
  if(!interactive)bytes=new TextEncoder().encode(job.input);
  // TeaVM translates synchronous exceptions. Apply the same translation to JSPI rejections.
  if(interactive)globalThis.examRaw=(fn,rethrow)=>{
    const call=WebAssembly.promising(fn);
    return (...args)=>call(...args).catch(rethrow);
  };
  const program=await Te(binary,{installImports(imports){
    const io=imports.teavmConsole??={};
    io.readStdin=interactive?new WebAssembly.Suspending(readByte):()=>offset<bytes.length?bytes[offset++]:-1;
    io.putcharStdout=c=>put(c,'out');
    io.putcharStderr=c=>put(c,'err');
    ft(imports);
  }});
  postMessage({type:'running'});
  let done=false;
  const main=program.exports.main;
  await main([],()=>{done=true;});
  while(!done&&!program.instance.exports.teavm_stopped?.())await new Promise(resolve=>setTimeout(resolve,5));
  return 0;
}
self.onmessage=async({data:job})=>{
  if(job.type==='input'||job.type==='eof'){
    reply?.(job.type==='input'?job.text:null);
    reply=null;
    return;
  }
  try{
    const code=await execute(job);
    flushConsole();
    postMessage({type:'done',code});
  }catch(error){
    flushConsole();
    postMessage({type:'error',text:String(error.message||error).slice(0,8000)});
  }
};
