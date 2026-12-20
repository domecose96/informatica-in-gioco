#!/usr/bin/env python3
"""Prepara dist/ con la home, il corso e i giochi; esclude test e strumenti locali."""
from pathlib import Path
import hashlib
import re
import shutil
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from site_seo import LEGACY_REDIRECTS, ORIGIN, nonpublic_path, optimize

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dist"
GOATCOUNTER_SNIPPET = '<script data-goatcounter="https://domecose.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>'
STANDARD_SECTIONS = {"home-assets", "lezioni", "exam-lab"}
_IGNORED_PATTERNS = shutil.ignore_patterns(
    ".DS_Store", ".*", "__pycache__", "tests", "test", "scripts", "tools", "docs",
    "node_modules", "*.md", "*.sql",
    "soluzioni", "soluzioni-docente.json", "robot-soluzioni-docente.js",
)


def IGNORED(directory, names):
    """Esclude i file locali; la cartella supabase/ (migrazioni) sì, vendor/supabase/ (libreria) no."""
    ignored = set(_IGNORED_PATTERNS(directory, names))
    if Path(directory).name != "vendor" and "supabase" in names:
        ignored.add("supabase")
    return ignored


def public_sections():
    return sorted(
        folder for folder in ROOT.iterdir()
        if folder.is_dir() and folder.name not in (*STANDARD_SECTIONS, OUTPUT.name, "dist")
        and (folder / "index.html").is_file()
        and not nonpublic_path(f"{folder.name}/index.html")
    )

def build():
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    OUTPUT.mkdir()
    shutil.copy2(ROOT / "domecose.svg", OUTPUT / "domecose.svg")
    for page in sorted(ROOT.glob("*.html")):
        if not page.name.startswith((".", "_")):
            shutil.copy2(page, OUTPUT / page.name)
    for name in sorted(STANDARD_SECTIONS):
        shutil.copytree(ROOT / name, OUTPUT / name, ignore=IGNORED)
    for source in public_sections():
        target = OUTPUT / source.name
        target.mkdir()
        for file in source.iterdir():
            if file.is_file() and file.suffix in (".html", ".css", ".js"):
                shutil.copy2(file, target / file.name)
            if file.is_dir() and (file.name in {"assets", "vendor", "runtime", "shared"} or (
                not nonpublic_path(f"{source.name}/{file.name}/index.html")
                and any(file.rglob("*.html"))
            )):
                shutil.copytree(file, target / file.name, ignore=IGNORED)
    (OUTPUT / ".nojekyll").touch()
    (OUTPUT / "CNAME").write_text(ORIGIN.removeprefix("https://") + "\n", encoding="utf-8")
    # Preserve shared/bookmarked old URLs, including exercise IDs and anchors.
    for name, destination in LEGACY_REDIRECTS.items():
        (OUTPUT / name).write_text(f'''<!doctype html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<script>location.replace("{destination}" + location.search + location.hash);</script>
</head><body><p><a href="{destination}">Apri il gioco</a></p></body></html>
''')
    optimize(OUTPUT)
    feedback = (ROOT / "home-assets" / "feedback.js").read_text(encoding="utf-8")
    counted_pages = set(re.findall(r"^    \['([^']+/index\.html)', '[^']+'\],?$", feedback, re.M))
    # Fingerprint Exam Lab assets in the published HTML. Browsers otherwise
    # tend to retain the large CSS/JS files while iterating through Live Server.
    exam_lab = OUTPUT / "exam-lab"
    exam_index = exam_lab / "index.html"
    if exam_index.is_file():
        html = exam_index.read_text(encoding="utf-8")
        for asset in ("styles.css", "app.js", "progetti.js", "progetti.css", "collabora.js", "java-hints.js", "member-hints.js", "vendor/python-parser.js", "python-hints.js", "vendor/pair.js"):
            asset_path = exam_lab / asset
            if asset_path.is_file():
                version = hashlib.sha256(asset_path.read_bytes()).hexdigest()[:12]
                html = html.replace(f'"{asset}"', f'"{asset}?v={version}"')
        exam_index.write_text(html, encoding="utf-8")
    for page in OUTPUT.rglob("*.html"):
        html = page.read_text(encoding="utf-8")
        relative = page.relative_to(OUTPUT).as_posix()
        if relative not in LEGACY_REDIRECTS:
            if "data-goatcounter=\"https://domecose.goatcounter.com/count\"" not in html and "</head>" in html:
                snippet = GOATCOUNTER_SNIPPET
                if relative in counted_pages:
                    snippet = snippet.replace(" async ", f""" data-goatcounter-settings='{{"path":"/{relative}"}}' async """)
                page.write_text(html.replace("</head>", snippet + "</head>", 1), encoding="utf-8")
    return OUTPUT

if __name__ == "__main__":
    print(build())
