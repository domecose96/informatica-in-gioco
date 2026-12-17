from pathlib import Path
import base64,json
p=Path('package/dist')
assets={f.name:base64.b64encode((Path('runtime.bin') if f.name.startswith('runtime-') else f).read_bytes()).decode() for f in (p/'teavm').iterdir() if f.name in ['compiler.wasm','compile-classlib-teavm.bin','runtime-classlib-teavm.bin']}
loader="""const localAssets=ASSETS;
self.fetch=async url=>{
  const data=localAssets[String(url).split('/').pop()];
  if(typeof data!=='string')throw Error('Risorsa non disponibile.');
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0));
  return new Response(bytes,{headers:{'Content-Type':'application/wasm'}});
};
""".replace('ASSETS',json.dumps(assets))
src=(p/'worker-java.js').read_text()
assert 'async function mt(' in src and 'function ie()' in src
src=src.replace(")(I,n)}function U(", ")(I,globalThis.examRaw(n,I))}function U(")
src=src[:src.index('async function mt(')]+src[src.index('function ie()'):src.index('async function pt(')]+Path('worker.js').read_text()+'})();'
Path('java-runtime.js').write_text('// Modified LiveCodes 0.1.0 worker for Exam Lab. See java-LICENSE.txt\nwindow.examJavaSource='+json.dumps(loader+src)+';\n')
Path('java-LICENSE.txt').write_text('Modified @live-codes/java-wasm 0.1.0 https://github.com/live-codes/java\n'+Path('package/LICENSE').read_text()+'\n'+Path('package/THIRD-PARTY-NOTICES.md').read_text())
