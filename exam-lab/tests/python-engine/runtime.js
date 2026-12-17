// One disposable worker per run. The two binaries are bundled for file:// use.
const root='https://examlab.invalid/';
const binaries=new Map([
  [root+'pyodide.asm.wasm',['application/wasm','WASM_DATA']],
  [root+'python_stdlib.zip',['application/zip','ZIP_DATA']]
]);
self.fetch=async url=>{
  const file=binaries.get(String(url));
  if(!file)throw Error('Risorsa non disponibile nel laboratorio offline.');
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(file[1]):Uint8Array.from(atob(file[1]),s=>s.charCodeAt(0));
  return new Response(bytes,{headers:{'Content-Type':file[0]}});
};
let answer,remaining=100000,pending='',stream='out',scheduled=false;
function flush(){
  if(pending)postMessage({type:'output',text:pending,stream});
  pending='';
}
self.writeText=(text,kind)=>{
  if(kind!==stream)flush();
  stream=kind;
  pending+=text.slice(0,remaining);
  remaining-=text.length;
  if(remaining<0){flush();postMessage({type:'limit'});close();throw Error('Limite di output');}
  if(!scheduled){scheduled=true;setTimeout(()=>{scheduled=false;flush();},15);}
  if(pending.length>=2048)flush();
};
self.readLine=()=>new Promise(resolve=>{
  answer=resolve;
  flush();
  postMessage({type:'waiting'});
});
self.onmessage=async({data:job})=>{
  if(job.type==='input'||job.type==='eof'){
    if(answer){answer(job.type==='input'?job.text+'\n':'');answer=null;}
    return;
  }
  try{
    const py=await loadPyodide({indexURL:root,lockFileContents:LOCK_DATA});
    binaries.clear();
    const fs=py.FS;
    fs.mkdir('/project');
    fs.chdir('/project');
    for(const [path,value] of Object.entries(job.files)){
      if(path.split('/').some(part=>!part||part==='.'||part==='..'||part.includes('\\')||part.includes('\0')))throw Error('Percorso non valido');
      if(value===null)fs.mkdirTree(path);
      else{
        if(path.includes('/'))fs.mkdirTree(path.slice(0,path.lastIndexOf('/')));
        fs.writeFile(path,value);
      }
    }
    self.reportProblem=value=>postMessage({type:'problems',items:[JSON.parse(value)]});
    py.globals.set('_job',JSON.stringify({main:job.main,check:job.check,input:job.input}));
    postMessage({type:'running'});
    const code=await py.runPythonAsync(String.raw`
import io, sys, os, traceback, json, types, js
from pyodide.ffi import run_sync
class Output(io.TextIOBase):
    def __init__(self, kind):
        self.kind = kind
    def write(self, text):
        js.writeText(text, self.kind)
        return len(text)
    def writable(self):
        return True
class Console(io.TextIOBase):
    ended = False
    buffer_text = ""
    def readable(self):
        return True
    def readline(self, size=-1):
        if not self.ended and not self.buffer_text and size:
            self.buffer_text = run_sync(js.readLine())
            self.ended = not self.buffer_text
        if size < 0:
            size = len(self.buffer_text)
        result, self.buffer_text = self.buffer_text[:size], self.buffer_text[size:]
        return result
    def read(self, size=-1):
        parts = []
        while size:
            part = self.readline(size)
            if not part:
                break
            parts.append(part)
            if size > 0:
                size -= len(part)
        return ''.join(parts)

import warnings
def report(exc, kind="error", filename="", line=0):
    col = 0
    detail = ""
    if kind == "error":
        tb = exc.__traceback__.tb_next
        detail = "".join(traceback.format_exception(type(exc), exc, tb))
        if isinstance(exc, SyntaxError) and exc.filename:
            filename, line, col = exc.filename, exc.lineno, exc.offset
        else:
            for frame in traceback.extract_tb(tb):
                if frame.filename.startswith("/project/") or not os.path.isabs(frame.filename):
                    filename, line = frame.filename, frame.lineno
                    col = (frame.colno or 0) + 1
    message = type(exc).__name__ + ": " + (exc.msg if isinstance(exc, SyntaxError) else str(exc))
    js.reportProblem(json.dumps(dict(file=filename.removeprefix("/project/"), line=line or 0,
        col=col or 0, kind=kind, message=message[:4000], detail=detail[-16000:])))

def execute(main, check, input):
    warnings.showwarning = lambda message, category, filename, lineno, *args, **kwargs: report(message, "warning", filename, lineno)
    sys.stdout, sys.stderr = Output("out"), Output("err")
    sys.stdin = Console() if input is None else io.StringIO(input)
    sys.dont_write_bytecode = True
    try:
        if check:
            failed = False
            for folder, dirs, files in os.walk('.'):
                for name in sorted(files):
                    if name.endswith('.py'):
                        path = os.path.relpath(os.path.join(folder, name))
                        with open(path, 'rb') as source:
                            try:
                                compile(source.read(), path, 'exec')
                            except SyntaxError as exc:
                                report(exc)
                                failed = True
            return int(failed)
        sys.argv = [main]
        sys.path[:0] = [os.path.abspath(os.path.dirname(main)), os.getcwd()]
        module = types.ModuleType('__main__')
        sys.modules['__main__'] = module
        module.__file__ = os.path.abspath(main)
        with open(main, 'rb') as source:
            program = compile(source.read(), main, 'exec')
        exec(program, vars(module))
        return 0
    except SystemExit as exc:
        if exc.code is None:
            return 0
        if isinstance(exc.code, int):
            return exc.code
        print(exc.code, file=sys.stderr)
        return 1
    except BaseException as exc:
        report(exc)
        return 1
execute(**json.loads(_job))
`);
    flush();
    postMessage({type:'done',code:Number(code)});
  }catch(error){
    flush();
    postMessage({type:'error',text:String(error.message||error).slice(-1800)});
  }
};
