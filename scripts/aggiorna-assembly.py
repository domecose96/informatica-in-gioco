#!/usr/bin/env python3
"""Compila il progetto Assembly 8086 e ne copia la versione web in lezioni/assembly/.

I sorgenti stanno in giochi/domecose-8086/ (solo in locale). Nel sito:
  lezioni/assembly/         corso interattivo, programma e guida docenti
  lezioni/assembly/8086/    emulatore, usato da solo e dentro le esercitazioni
I file generati non vanno modificati a mano: si cambiano i sorgenti e si rilancia.
"""
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "giochi" / "domecose-8086"
TARGET = ROOT / "lezioni" / "assembly"
EMULATOR = "8086"
KEEP = {"anteprima.webp"}  # immagine della scheda in home
EMULATOR_FILES = ("index.html", "app-info.css", "domecose.svg", "LICENSES.txt", "assets", "fonts", "guide", "documentation")
SKIP = shutil.ignore_patterns(".DS_Store", "curriculum-v18.js", "* [2-9].*", "* [2-9]")


def replace(path, old, new, count=1):
    text = path.read_text(encoding="utf-8")
    assert text.count(old) == count, f"{path.name}: attese {count} occorrenze di {old!r}, trovate {text.count(old)}"
    path.write_text(text.replace(old, new), encoding="utf-8")


def main():
    with tempfile.TemporaryDirectory(prefix="assembly-") as tmp:
        dist = Path(tmp) / "dist"
        subprocess.run(["npx", "tsc", "--noEmit", "-p", "."], cwd=SOURCE, check=True)
        subprocess.run(["npx", "vite", "build", "--outDir", str(dist), "--emptyOutDir", "--logLevel", "warn"], cwd=SOURCE, check=True)

        for old in TARGET.iterdir():
            if old.name not in KEEP:
                shutil.rmtree(old) if old.is_dir() else old.unlink()
        shutil.copytree(dist / "corso-assembly", TARGET, ignore=SKIP, dirs_exist_ok=True)
        shutil.copy2(dist / "domecose.svg", TARGET)
        shutil.copy2(dist / "favicon.svg", TARGET)
        emulator = TARGET / EMULATOR
        emulator.mkdir()
        for name in EMULATOR_FILES:
            if (dist / name).is_dir():
                shutil.copytree(dist / name, emulator / name, ignore=SKIP)
            else:
                shutil.copy2(dist / name, emulator / name)

    # In sviluppo l'emulatore è alla radice e il corso in /corso-assembly/.
    replace(TARGET / "index.html", 'href="/"', f'href="{EMULATOR}/index.html"')
    replace(TARGET / "bridge.js", "return '/?corso='", f"return '{EMULATOR}/index.html?corso='")
    replace(TARGET / "course-v18.js", 'href="/"', f'href="{EMULATOR}/index.html"')
    replace(emulator / "index.html", './corso-assembly/index.html', "../index.html")
    replace(TARGET / "corso.css", '../../domecose.svg' if '../../domecose.svg' in (TARGET / "corso.css").read_text(encoding="utf-8") else '../domecose.svg', "domecose.svg")
    for script in (emulator / "assets").glob("*.js"):
        text = script.read_text(encoding="utf-8")
        script.write_text(text.replace("/corso-assembly/index.html", "../index.html"), encoding="utf-8")
    for page in TARGET.rglob("*.html"):
        if emulator in page.parents:
            continue
        text = page.read_text(encoding="utf-8")
        page.write_text(re.sub(r'"\.\./((?:\.\./)*)(domecose|favicon)\.svg"', r'"\1\2.svg"', text), encoding="utf-8")

    left = [p for p in TARGET.rglob("*") if p.suffix in (".html", ".js", ".css") and "documentation" not in p.parts
            and re.search(r"""(?:href|src)=["']/(?!/)|["'`]/(?:corso-assembly|\?corso)""", p.read_text(encoding="utf-8"))]
    assert not left, f"Percorsi assoluti rimasti: {left}"
    files = [p for p in TARGET.rglob("*") if p.is_file()]
    print(f"{TARGET.relative_to(ROOT)}: {len(files)} file, {sum(p.stat().st_size for p in files) // 1024} KB")


if __name__ == "__main__":
    main()
