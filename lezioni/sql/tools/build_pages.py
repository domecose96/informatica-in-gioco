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
SEO = json.loads((COURSE / "tools" / "seo_lezioni.json").read_text(encoding="utf-8"))
ORIGIN = "https://www.domecose.it/lezioni/sql/"
# Lezioni allenate dal gioco Archivio Ombra: ricevono un link al gioco.
ARCHIVIO = {"select-e-from", "where-e-confronti", "and-or-e-not", "order-by-e-limit",
            "funzioni-di-aggregazione", "group-by-e-having", "join", "sottoquery"}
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


def breadcrumb(trail):
    """Briciole di pane visibili e BreadcrumbList; trail = [(nome, percorso dal corso)], l'ultimo senza link."""
    items, links = [], []
    for i, (name, path) in enumerate(trail, 1):
        entry = {"@type": "ListItem", "position": i, "name": name}
        if path is not None:
            entry["item"] = ORIGIN + path + "index.html"
        items.append(entry)
    data = json.dumps({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": items},
                      ensure_ascii=False).replace("<", "\\u003c")
    return data


def page(title, description, depth, body, kicker, trail):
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
<script id="sql-breadcrumb" type="application/ld+json">{breadcrumb(trail)}</script>
</head>
<body>
<header class="site-head"><a class="brand" href="{up}../../index.html"><img src="{up}../../domecose.svg" alt="" width="22" height="22"><span><em>D</em>OME<em>C</em>OSE</span></a>
<nav aria-label="Corso SQL"><a href="{up}index.html">Corso interattivo</a><a href="{up}programma/index.html">Programma</a><a href="{up}docenti/index.html">Per i docenti</a></nav></header>
<main class="page">
<nav class="crumbs" aria-label="Percorso">{crumbs(trail, up)}</nav>
<p class="kicker">{escape(kicker)}</p>
{body}
</main>
<footer class="site-foot"><a href="{up}../../index.html">Informatica in Gioco</a> · <a href="{up}autore/index.html">Chi ha creato il corso</a> · <a href="{up}../../privacy.html">Privacy</a> · <a href="{up}../../cookie.html">Cookie</a> · <a href="{up}../../termini.html">Termini d’uso</a></footer>
</body>
</html>
"""


def crumbs(trail, up):
    parts = []
    for name, path in trail:
        if path is None:
            parts.append(f'<span aria-current="page">{escape(name)}</span>')
        else:
            href = up + (path + "index.html" if path else "index.html")
            parts.append(f'<a href="{href}">{escape(name)}</a>')
    return " › ".join(parts)


def lesson_page(item, items):
    lesson, total = item["lesson"], len(items)
    seo = SEO[item["slug"]]
    by_slug = {x["slug"]: x for x in items}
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
<h2>Approfondimenti</h2>
<details class="more"><summary>Errori comuni</summary>
<ul class="mistakes">
{chr(10).join(f"<li>{escape(m)}</li>" for m in seo["mistakes"])}
</ul>
</details>
<details class="more"><summary>Domande frequenti</summary>
<div class="faq">
{chr(10).join(f"<h3>{escape(q)}</h3>{chr(10)}<p>{escape(a)}</p>" for q, a in seo["faq"])}
</div>
</details>
<h2>Lezioni collegate</h2>
<ul class="related">
{chr(10).join(f'<li><a href="../{r}/index.html"><b>{escape(by_slug[r]["topic"])}</b> · {escape(by_slug[r]["title"])}</a></li>' for r in seo["related"])}
</ul>
{ARCHIVIO_NOTE if item["slug"] in ARCHIVIO else ""}
<nav class="pager" aria-label="Altre lezioni">{prev_link}<a href="../index.html">Tutte le lezioni</a>{next_link}</nav>"""
    trail = [("Corso SQL", ""), ("Programma", "programma/"), (item["topic"], None)]
    return page(seo["title"], seo["description"], 2, body, "Corso SQL · " + item["module"], trail)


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
<h2>Come funziona</h2>
<p>Ogni lezione spiega un argomento in pochi passi, con esempi che puoi eseguire subito su un piccolo database già pronto (ordini, clienti, inventario). Alla fine ci sono due attività: un'esercitazione e una sfida. Scrivi la query nell'editor, la esegui e il corso controlla da solo se il risultato è giusto, con suggerimenti se sbagli.</p>
<p>Non devi installare MySQL o altri programmi e non serve registrarsi: il laboratorio SQL funziona nel browser e i progressi restano salvati sul tuo dispositivo.</p>
<h2>A chi è rivolto</h2>
<p>A chi parte da zero e vuole imparare SQL con calma, agli studenti delle scuole superiori e dell'università che preparano un compito o un esame di basi di dati, e ai docenti che cercano esercizi pronti da usare in classe. Per loro c'è una <a href="../docenti/index.html">guida per i docenti</a> con il percorso consigliato.</p>
{chr(10).join(sections)}
<details class="more"><summary>Domande frequenti sul corso</summary>
<div class="faq">
<h3>Il corso SQL è gratis?</h3>
<p>Sì, tutte le lezioni e gli esercizi sono gratuiti.</p>
<h3>Serve registrarsi o installare qualcosa?</h3>
<p>No. Basta aprire il corso nel browser. I progressi vengono salvati sul dispositivo che usi.</p>
<h3>Quale SQL si impara?</h3>
<p>SQL standard, quello comune a MySQL, PostgreSQL, SQLite e SQL Server. Dove i sistemi si comportano in modo diverso, la lezione lo segnala.</p>
<h3>Posso usarlo a scuola?</h3>
<p>Sì, il corso è pensato anche per la scuola: ogni lezione ha un link diretto da condividere con la classe e la guida per i docenti propone come organizzarlo per moduli.</p>
</div>
</details>"""
    description = (f"Corso SQL gratis in italiano: {len(items)} lezioni su tabelle, chiavi, SELECT, WHERE, GROUP BY, "
                   "JOIN, sottoquery e transazioni, con esercizi online corretti in automatico.")
    trail = [("Corso SQL", ""), ("Programma", None)]
    return page("Corso SQL gratis: programma di 21 lezioni con esercizi online", description, 1, body,
                "Corso SQL · Programma", trail)


ARCHIVIO_NOTE = ('<p class="tip">Vuoi allenare questi comandi giocando? In <a href="../../../../giochi/archivio-ombra/index.html">'
                 'Archivio Ombra</a> risolvi casi investigativi scrivendo vere query SQL.</p>')


def main():
    items = load()
    missing = {x["slug"] for x in items} ^ set(SEO)
    assert not missing, f"tools/seo_lezioni.json non allineato: {sorted(missing)}"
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
