from pathlib import Path
import gzip,struct,subprocess
root='org/teavm/classlib/java/util/'
archive=Path('package/dist/teavm/runtime-classlib-teavm.bin')
raw=gzip.decompress(archive.read_bytes())
def record(name):
    key=name.encode()
    index=raw.index(struct.pack('>H',len(key))+key)+2+len(key)
    length=int.from_bytes(raw[index:index+4],'big')
    return index,raw[index+4:index+4+length]
p=Path('classes/'+root)
p.mkdir(parents=True,exist_ok=True)
(p/'TInputMismatchException.class').write_bytes(record(root+'TInputMismatchException.class')[1])
s=Path('TScanner.java').read_text().replace('public final class TScanner','// Exam Lab: read System.in incrementally for interactive programs.\npublic final class TScanner')
s=s.replace('this(new InputStreamReader(Objects.requireNonNull(source), Charset.defaultCharset()));','this(source, Charset.defaultCharset());').replace('this(new InputStreamReader(Objects.requireNonNull(source), Objects.requireNonNull(charset)));','''this(new InputStreamReader(Objects.requireNonNull(source), Objects.requireNonNull(charset)));
        if (source == System.in) {
            terminal = source;
            encoding = charset;
            input = "";
        }''')
s=s.replace('    private void ensureLoaded() {','''    private InputStream terminal;
    private Charset encoding;
    private void readConsoleLine() {
        java.io.ByteArrayOutputStream bytes = new java.io.ByteArrayOutputStream();
        try {
            while (true) {
                int b = terminal.read();
                if (b < 0) { terminal = null; break; }
                bytes.write(b);
                if (b == 10) break;
            }
        } catch (IOException e) {
            lastIOException = e;
            terminal = null;
        }
        input += new String(bytes.toByteArray(), encoding);
    }
    private void ensureLoaded() {
        if (terminal != null && position >= input.length()) readConsoleLine();''')
s=s.replace('int start = skipDelimiters(position);','''int start = skipDelimiters(position);
        while (terminal != null && start == input.length()) {
            readConsoleLine();
            start = skipDelimiters(position);
        }''')
Path('classes/TScanner.java').write_text(s)
subprocess.run(['javac','-cp','classes','-d','classes','classes/TScanner.java'],check=True)
idx,old=record(root+'TScanner.class')
new=(p/'TScanner.class').read_bytes()
Path('runtime.bin').write_bytes(gzip.compress(raw[:idx]+struct.pack('>I',len(new))+new+raw[idx+4+len(old):],mtime=0))
