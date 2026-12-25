#!/usr/bin/env python3
"""Prepara dist/ con la home, il corso e i giochi; esclude test e strumenti locali."""
from pathlib import Path
import hashlib
import re
import os
import shutil
import subprocess
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from site_seo import LEGACY_REDIRECTS, ORIGIN, VERBATIM, nonpublic_path, optimize

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dist"
GOATCOUNTER_SNIPPET = '<script data-goatcounter="https://domecose.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>'
STANDARD_SECTIONS = {"home", "legale", "lezioni", "exam-lab", "maturita"}
_IGNORED_PATTERNS = shutil.ignore_patterns(
    ".DS_Store", ".*", "__pycache__", "tests", "test", "scripts", "tools", "docs",
    "node_modules", "*.md", "*.sql",
    "soluzioni", "soluzioni-docente.json", "robot-soluzioni-docente.js",
)


def IGNORED(directory, names):
    """Esclude i file locali; la cartella supabase/ (migrazioni) sì, vendor/supabase/ (libreria) no."""
    ignored = set(_IGNORED_PATTERNS(directory, names))
    if Path(directory) in (ROOT / "home" / "assets", ROOT / "universe"):
        ignored.discard("scripts")
    if Path(directory).name != "vendor" and "supabase" in names:
        ignored.add("supabase")
    return ignored


def public_sections():
    return sorted(folder for folder in (ROOT / "giochi").iterdir()
                  if folder.is_dir() and folder.name != "domecose-8086"
                  and (folder / "index.html").is_file())


def find_esbuild():
    """esbuild serve solo per comprimere; senza, la build resta valida ma non compressa."""
    for candidate in (os.environ.get("ESBUILD"), ROOT / "node_modules" / ".bin" / "esbuild", shutil.which("esbuild")):
        if candidate and Path(candidate).is_file():
            return str(candidate)
    return None


def minify(output):
    """Comprime CSS e JS solo nella copia pubblicata (dist/); i sorgenti restano leggibili.

    Esclude le librerie già pronte (vendor/, runtime/, *.min.*): sono già compresse
    o troppo grandi per guadagnare qualcosa. esbuild non rinomina le variabili
    globali dei file non uniti, quindi i giochi che condividono funzioni tra file
    continuano a funzionare.
    """
    esbuild = find_esbuild()
    if not esbuild:
        if os.environ.get("REQUIRE_MINIFY"):
            raise SystemExit("esbuild non trovato: impossibile comprimere CSS e JS.")
        print("Avviso: esbuild non trovato, CSS e JS non compressi.", file=sys.stderr)
        return
    files = sorted(
        path for path in output.rglob("*")
        if path.suffix in (".js", ".css") and path.is_file()
        and not {"vendor", "runtime"} & set(path.relative_to(output).parts)
        and ".min." not in path.name
        and not path.relative_to(output).as_posix().startswith(VERBATIM)
    )
    if not files:
        return
    before = sum(path.stat().st_size for path in files)
    subprocess.run([
        esbuild, *map(str, files), f"--outdir={output}", f"--outbase={output}",
        "--minify", "--charset=utf8", "--legal-comments=none", "--allow-overwrite", "--log-level=warning",
    ], check=True)
    after = sum(path.stat().st_size for path in files)
    print(f"CSS e JS compressi: {len(files)} file, {before // 1024} KB -> {after // 1024} KB", file=sys.stderr)


def universe(output):
    """Copia la mappa, se c'è, e ne ricalcola i conteggi da corsi e giochi di adesso."""
    source = ROOT / "universe"
    if not (source / "index.html").is_file():
        return
    shutil.copytree(source, output / "universe", ignore=IGNORED)
    node = shutil.which("node")
    if not node:
        print("Avviso: node non trovato, la mappa usa gli ultimi conteggi salvati.", file=sys.stderr)
        return
    result = subprocess.run([node, str(source / "tools" / "conteggi.cjs"), "--in", str(output / "universe" / "dati")], capture_output=True, text=True)
    print(f"Conteggi della mappa: {(result.stdout + result.stderr).strip()}", file=sys.stderr)


def build():
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    OUTPUT.mkdir()
    shutil.copy2(ROOT / "home" / "assets" / "brand" / "domecose.svg", OUTPUT / "domecose.svg")  # Legacy logo URL
    for page in sorted(ROOT.glob("*.html")):
        if not page.name.startswith((".", "_")):
            shutil.copy2(page, OUTPUT / page.name)
    for name in sorted(STANDARD_SECTIONS):
        shutil.copytree(ROOT / name, OUTPUT / name, ignore=IGNORED)
    for source in public_sections():
        shutil.copytree(source, OUTPUT / "giochi" / source.name, ignore=IGNORED)
    universe(OUTPUT)
    (OUTPUT / ".nojekyll").touch()
    (OUTPUT / "CNAME").write_text(ORIGIN.removeprefix("https://") + "\n", encoding="utf-8")
    # Preserve shared/bookmarked old URLs, including exercise IDs and anchors.
    for name, destination in LEGACY_REDIRECTS.items():
        (OUTPUT / name).parent.mkdir(parents=True, exist_ok=True)
        (OUTPUT / name).write_text(f'''<!doctype html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script>location.replace("{destination}" + location.search + location.hash);</script>
</head><body><p><a href="{destination}">Apri il gioco</a></p></body></html>
''')
    # Keep previously shared game URLs working after the source reorganization.
    for source in public_sections():
        for page in (OUTPUT / "giochi" / source.name).rglob("*.html"):
            relative = page.relative_to(OUTPUT / "giochi" / source.name)
            old = OUTPUT / source.name / relative
            old.parent.mkdir(parents=True, exist_ok=True)
            destination = os.path.relpath(page, old.parent).replace(os.sep, "/")
            html = ('<!doctype html><html lang="it"><head><meta charset="utf-8">'
                    '<meta name="robots" content="noindex">'
                    f'<script>location.replace("{destination}" + location.search + location.hash);</script>'
                    f'</head><body><a href="{destination}">Apri la pagina</a></body></html>')
            old.write_text(html, encoding="utf-8")
    optimize(OUTPUT)
    minify(OUTPUT)
    feedback = (ROOT / "home" / "assets" / "scripts" / "feedback.js").read_text(encoding="utf-8")
    counted_pages = set(re.findall(r"^    \['([^']+/index\.html)', '[^']+'\],?$", feedback, re.M))
    # Fingerprint Exam Lab assets in the published HTML. Browsers otherwise
    # tend to retain the large CSS/JS files while iterating through Live Server.
    exam_lab = OUTPUT / "exam-lab"
    exam_index = exam_lab / "index.html"
    if exam_index.is_file():
        html = exam_index.read_text(encoding="utf-8")
        for asset in ("styles.css", "app.js", "progetti.js", "progetti.css", "collabora.js", "java-hints.js", "member-hints.js", "vendor/python-parser.js", "python-hints.js", "vendor/pair.js", "sql-lab.js", "sql-lab.css"):
            asset_path = exam_lab / asset
            if asset_path.is_file():
                version = hashlib.sha256(asset_path.read_bytes()).hexdigest()[:12]
                html = html.replace(f'"{asset}"', f'"{asset}?v={version}"')
        exam_index.write_text(html, encoding="utf-8")
    for page in OUTPUT.rglob("*.html"):
        html = page.read_text(encoding="utf-8")
        relative = page.relative_to(OUTPUT).as_posix()
        if relative not in LEGACY_REDIRECTS and not relative.startswith(VERBATIM):
            if "data-goatcounter=\"https://domecose.goatcounter.com/count\"" not in html and "</head>" in html:
                snippet = GOATCOUNTER_SNIPPET
                if relative in counted_pages:
                    snippet = snippet.replace(" async ", f""" data-goatcounter-settings='{{"path":"/{relative}"}}' async """)
                page.write_text(html.replace("</head>", snippet + "</head>", 1), encoding="utf-8")
    return OUTPUT

if __name__ == "__main__":
    print(build())
