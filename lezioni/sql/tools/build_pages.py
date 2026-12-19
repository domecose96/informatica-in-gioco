#!/usr/bin/env python3
"""Genera le pagine statiche del programma del corso SQL (indicizzabili dai motori di ricerca).

Legge le lezioni da lessons.js tramite Node.js e scrive:
  programma/index.html            indice delle 21 lezioni con titolo e descrizione
  programma/<lezione>/index.html  una pagina per lezione, con link al laboratorio

Uso, dalla cartella del corso: python3 tools/build_pages.py
Rieseguilo dopo ogni modifica ai testi di lessons.js; tests/engine.test.js segnala le pagine non aggiornate.
"""
from html import escape as _escape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import shutil
import subprocess
import unicodedata


def escape(text, quote=False):
    return _escape(text, quote=quote)


COURSE = Path(__file__).resolve().parents[1]
OUTPUT = COURSE / "programma"
ALLOWED = {"b", "strong", "code", "br", "ul", "li", "p", "em", "i"}

DUMP = r"""
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');const root=process.argv[1];
const ctx=vm.createContext({localStorage:{getItem:()=>null,setItem:()=>{}},document:{documentElement:{}},location:{search:''},URLSearchParams,console});
for(const f of ['i18n.js','engine.js','lessons.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
process.stdout.write(JSON.stringify(vm.runInContext('({lessons,groups})',ctx)));
"""


def slug(text):
    text = unicodedata.normalize("NFD", text).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


class Clean(HTMLParser):
    """Mantiene solo una piccola serie di tag senza attributi; il resto diventa testo."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []

    def handle_starttag(self, tag, attrs):
        if tag in ALLOWED:
            self.out.append(f"<{tag}>")

    def handle_endtag(self, tag):
        if tag in ALLOWED and tag != "br":
            self.out.append(f"</{tag}>")

    def handle_data(self, data):
        self.out.append(escape(data, quote=False))


def clean(markup):
    parser = Clean()
    parser.feed(markup or "")
    parser.close()
    return "".join(parser.out).strip()


def plain(markup):
    return " ".join(re.sub(r"<[^>]+>", " ", clean(markup)).split())


def short(text, limit=158):
    words = text.split()
    while len(" ".join(words)) > limit and len(words) > 1:
        words.pop()
    result = " ".join(words)
    return result if result == text else result.rstrip(",;:") + "…"


def load():
    data = subprocess.run(["node", "-e", DUMP, str(COURSE)], check=True, capture_output=True, text=True).stdout
    data = json.loads(data)
    lessons, groups = data["lessons"], data["groups"]
    module = {}
    for name, start, end in groups:
        for i in range(start, end):
            module[i] = name
    items = []
    for i, lesson in enumerate(lessons):
        items.append({
            "n": i + 1, "id": lesson["id"], "topic": lesson["topic"], "title": lesson["title"],
            "scenario": plain(lesson.get("scenario", "")), "module": module.get(i, ""),
            "slug": slug(lesson["topic"]), "lesson": lesson,
        })
    assert len({x["slug"] for x in items}) == len(items), "slug ripetuto"
    return items


def page(title, description, depth, body, kicker):
    up = "../" * depth
    return f"""<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{escape(title)}</title>
<meta name="description" content="{escape(description, quote=True)}">
<link rel="icon" type="image/svg+xml" href="{up}assets/favicon.svg">
<link rel="stylesheet" href="{up}pagine.css">
<script>try{{document.documentElement.dataset.theme=localStorage.getItem('domecose-home-theme')==='dark'?'dark':'light'}}catch(e){{}}</script>
</head>
<body>
<header class="site-head"><a class="brand" href="{up}../../index.html"><img src="{up}../../domecose.svg" alt="" width="22" height="22"><span><em>D</em>OME<em>C</em>OSE</span></a>
<nav aria-label="Corso SQL"><a href="{up}index.html">Corso interattivo</a><a href="{up}programma/index.html">Programma</a><a href="{up}docenti/index.html">Per i docenti</a></nav></header>
<main class="page">
<p class="kicker">{escape(kicker)}</p>
{body}
</main>
<footer class="site-foot"><a href="{up}../../index.html">Informatica in Gioco</a> · <a href="{up}../../privacy.html">Privacy</a> · <a href="{up}../../cookie.html">Cookie</a> · <a href="{up}../../termini.html">Termini d’uso</a></footer>
</body>
</html>
"""


def lesson_page(item, items):
    lesson, total = item["lesson"], len(items)
    steps = []
    for step in lesson["steps"]:
        sql = f'<pre><code>{escape(step["sql"])}</code></pre>' if step.get("sql") else ""
        sub = f' <span class="sub">· {escape(plain(step.get("sub", "")))}</span>' if step.get("sub") else ""
        steps.append(f'<li><h3>{escape(plain(step.get("name", "")))}{sub}</h3><div class="text">{clean(step.get("text", ""))}</div>{sql}</li>')
    tasks = []
    for key, label in (("practice", "Esercitazione"), ("challenge", "Sfida")):
        prompt = (lesson.get(key) or {}).get("prompt")
        if prompt:
            tasks.append(f'<li><b>{label}.</b> {clean(prompt)}</li>')
    prev_link = next_link = ""
    if item["n"] > 1:
        p = items[item["n"] - 2]
        prev_link = f'<a rel="prev" href="../{p["slug"]}/index.html">← {escape(p["topic"])}</a>'
    if item["n"] < total:
        q = items[item["n"]]
        next_link = f'<a rel="next" href="../{q["slug"]}/index.html">{escape(q["topic"])} →</a>'
    heading = item["title"][:1].lower() + item["title"][1:]
    body = f"""<h1>{escape(item["topic"])}: {escape(heading)}</h1>
<p class="lede">{escape(item["scenario"])}</p>
<p class="meta">Lezione {item["n"]} di {total} · Modulo {escape(item["module"])} · {len(lesson["steps"])} passi · 2 attività</p>
<p class="cta"><a class="button" href="../../index.html?lezione={item["id"]}">Apri la lezione interattiva</a> <span>Esegui gli esempi nel laboratorio SQL, senza registrazione.</span></p>
<h2>Cosa impari</h2>
<ol class="steps">
{chr(10).join(steps)}
</ol>
<h2>Attività da svolgere</h2>
<ul class="tasks">
{chr(10).join(tasks)}
</ul>
<p>Le soluzioni, i suggerimenti e la verifica automatica sono nel <a href="../../index.html?lezione={item["id"]}">laboratorio interattivo</a>.</p>
<nav class="pager" aria-label="Altre lezioni">{prev_link}<a href="../index.html">Tutte le lezioni</a>{next_link}</nav>"""
    title = f'{item["topic"]} · {item["title"]} | Corso SQL DomeCose'
    description = short(f'Lezione {item["n"]} del corso SQL: {item["title"].lower()}. {item["scenario"]}')
    return page(title, description, 2, body, "Corso SQL · " + item["module"])


def index_page(items):
    sections, current = [], None
    for item in items:
        if item["module"] != current:
            if current is not None:
                sections.append("</ol></section>")
            current = item["module"]
            sections.append(f'<section><h2>Modulo {escape(current)}</h2><ol class="lessons" start="{item["n"]}">')
        sections.append(
            f'<li><a href="{item["slug"]}/index.html"><b>{escape(item["topic"])}</b> · {escape(item["title"])}</a>'
            f'<p>{escape(item["scenario"])}</p></li>'
        )
    sections.append("</ol></section>")
    steps = sum(len(x["lesson"]["steps"]) for x in items)
    body = f"""<h1>Programma del corso SQL</h1>
<p class="lede">{len(items)} lezioni in 7 moduli, {steps} passi guidati e {len(items) * 2} attività: dalla creazione delle tabelle a JOIN, sottoquery, viste, privilegi e transazioni. Ogni lezione si svolge nel browser, con un laboratorio SQL e la verifica automatica delle soluzioni.</p>
<p class="cta"><a class="button" href="../index.html">Inizia il corso</a> <a href="../docenti/index.html">Guida per i docenti</a></p>
{chr(10).join(sections)}"""
    description = (f"Programma del corso SQL interattivo: {len(items)} lezioni su tabelle, chiavi, SELECT, WHERE, "
                   "GROUP BY, JOIN, sottoquery, viste e transazioni, con esercizi nel browser.")
    return page("Programma del corso SQL · 21 lezioni interattive | DomeCose", description, 1, body, "Corso SQL · Programma")


def main():
    items = load()
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    OUTPUT.mkdir()
    (OUTPUT / "index.html").write_text(index_page(items), encoding="utf-8")
    for item in items:
        folder = OUTPUT / item["slug"]
        folder.mkdir()
        (folder / "index.html").write_text(lesson_page(item, items), encoding="utf-8")
    print(f"{len(items)} pagine di lezione e indice in {OUTPUT.relative_to(COURSE)}/")


if __name__ == "__main__":
    main()
