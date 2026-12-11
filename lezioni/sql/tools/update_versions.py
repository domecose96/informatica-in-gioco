"""Refresh cache versions after modifying a JS/CSS file. Standard library only."""
from pathlib import Path
from hashlib import sha256
import re
root=Path(__file__).resolve().parents[1]
page=root/'index.html'
def version(m):
    p=root/m[2]
    return m[1]+m[2]+'?v='+sha256(p.read_bytes()).hexdigest()[:12]+m[3]
s=page.read_text(encoding='utf-8')
page.write_text(re.sub(r'((?:src|href)=")([^"?]+\.(?:js|css))(?:\?[^"\s]*)?(\")',version,s),encoding='utf-8')
print('Updated CSS/JS content hashes.')
