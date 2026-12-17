# Regenerate the local Java API index from the bundled TeaVM compiler.
import gzip,subprocess,re,json,base64,tempfile
from pathlib import Path
root=Path(__file__).resolve().parents[2]
runtime=(root/'vendor/java-runtime.js').read_text()
worker=json.loads(runtime.split('window.examJavaSource=',1)[1].strip()[:-1])
assets=json.loads(worker.split('=',1)[1].split(';',1)[0])
d=gzip.decompress(base64.b64decode(assets['compile-classlib-teavm.bin']))
tmp=tempfile.TemporaryDirectory()
files=[]
while d:
 n=int.from_bytes(d[:2],'big');k=d[2:2+n].decode();m=int.from_bytes(d[2+n:6+n],'big');v=d[6+n:6+n+m];d=d[6+n+m:]
 if re.fullmatch('java/(lang|io|util|math|time)/[A-Za-z0-9]+.class',k):
  f=Path(tmp.name,k);f.parent.mkdir(exist_ok=True,parents=True);f.write_bytes(v);files.append(str(f))
out=subprocess.check_output(['javap','-public',*files]).decode()
tmp.cleanup()
db={}
for line in out.splitlines():
 if not line.startswith(' '):
  match=re.match(r'public .*?(?:class|interface) java\.\w+\.(\w+)',line)
  cls=match[1] if match else None
  if cls not in 'System PrintStream InputStream Math String Scanner Integer Float Double Character Long Short Byte Boolean Random List ArrayList LinkedList HashMap Map Set HashSet Collections Arrays StringBuilder StringBuffer Object LocalDate LocalTime LocalDateTime BigInteger BigDecimal Thread File Optional Comparator Queue Stack Vector Console'.split():cls=None
  if cls:db[cls]=[]
  continue
 if not cls:continue
 line=re.sub(r'\b(?:[a-z]+\.)+([A-Z])',r'\1',line.strip().split(' throws ')[0].rstrip(';'))
 line=re.sub(r'\b(public|abstract|default|final|native|synchronized|strictfp) ','',line)
 static=line.startswith('static ')
 line=re.sub('^static ','',line)
 line=re.sub('^<.*?> ','',line)
 m=re.fullmatch(r'([^()]+) (\w+)(\(.*\))?',line)
 if m and m[2]!=cls:db[cls].append([m[2],m[3],m[1],int(static)])

target=root/'java-hints.js'
lines=target.read_text().splitlines()
index=next(i for i,line in enumerate(lines) if line.startswith('  const library='))
lines[index]='  const library=new Map(Object.entries('+json.dumps(db,separators=(',',':'))+'));'
target.write_text('\n'.join(lines)+'\n')
