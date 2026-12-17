from pathlib import Path
import base64,json
p=Path('package')
runtime=Path('runtime.js').read_text()
for key,name in [('WASM_DATA','pyodide.asm.wasm'),('ZIP_DATA','python_stdlib.zip')]:
 runtime=runtime.replace(key,base64.b64encode((p/name).read_bytes()).decode())
runtime=runtime.replace('LOCK_DATA',(p/'pyodide-lock.json').read_text())
src='\n'.join([(p/'pyodide.js').read_text(),(p/'pyodide.asm.js').read_text(),runtime])
Path('vendor/python-runtime.js').write_text('// Pyodide 0.29.3, CPython 3.13.2. See python-LICENSE.txt\nwindow.examPythonSource='+json.dumps(src)+';\n')
Path('vendor/python-LICENSE.txt').write_text('Pyodide 0.29.3 https://github.com/pyodide/pyodide/tree/0.29.3 (npm pyodide@0.29.3)\n'+Path('LICENSE').read_text()+'\nCPython 3.13.2 https://github.com/python/cpython/tree/v3.13.2\n'+Path('LICENSE-python').read_text())
