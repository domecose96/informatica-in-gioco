"""Generate search and sharing metadata in the published HTML."""

import argparse
from dataclasses import dataclass
from html import escape, unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import quote
from xml.etree import ElementTree as ET

ORIGIN = "https://www.domecose.it"
SITE_NAME = "DomeCose · Informatica in Gioco"
SHARE_IMAGE = "home/assets/brand/og-domecose.png"
NONPUBLIC_PARTS = {
    "admin", "area-riservata", "assets", "auth", "callback", "debug", "dev",
    "docs", "error", "home-assets", "internal", "login", "preview", "private",
    "riservato", "scripts", "session", "sessions", "sql-editor", "technical",
    "test", "tests", "tmp", "tools", "vendor",
}
NONPUBLIC_HTML = {
    "404.html", "exam-lab/index.html", "giochi/programma-il-robot/robot-livello.html",
}
# Manuale di EMU8086 e guida di emu8086-web, in inglese: ripubblicati come sono, senza metadati, compressione o contatore.
VERBATIM = ("lezioni/assembly/8086/documentation/", "lezioni/assembly/8086/guide/")
DUPLICATE_PAGES = {"lezioni/sql/index 2.html": "lezioni/sql/index.html"}
LEGACY_REDIRECTS = {
    "archivio-ombra.html": "giochi/archivio-ombra/index.html",
    "programma-il-robot.html": "giochi/programma-il-robot/index.html",
    "robot-livello.html": "giochi/programma-il-robot/robot-livello.html",
}
# Redirect the original game paths to their new locations.
_GAMES_ROOT = Path(__file__).resolve().parents[1] / "giochi"
for _game in _GAMES_ROOT.iterdir():
    if not _game.is_dir() or _game.name == "domecose-8086":
        continue
    for _page in _game.rglob("*.html"):
        _relative = _page.relative_to(_game)
        if any(part in {"tests", "scripts", "node_modules", "dist"} for part in _relative.parts):
            continue
        LEGACY_REDIRECTS[f"{_game.name}/{_relative.as_posix()}"] = f"giochi/{_game.name}/{_relative.as_posix()}"

for _legal in ("privacy.html", "cookie.html", "termini.html"):
    LEGACY_REDIRECTS[_legal] = "legale/" + _legal

HEAD = re.compile(r"(<head\b[^>]*>)(.*?)(</head\s*>)", re.IGNORECASE | re.DOTALL)
TITLE = re.compile(r"<title\b[^>]*>(.*?)</title\s*>", re.IGNORECASE | re.DOTALL)
VERIFICATION_FILE = re.compile(r"google[0-9a-f]+\.html", re.IGNORECASE)


@dataclass(frozen=True)
class Metadata:
    title: str
    description: str
    kind: str = "WebPage"
    image: str = SHARE_IMAGE
    image_alt: str = "DomeCose · Informatica in Gioco"
    topic: str = ""


PAGES = {
    "index.html": Metadata(
        "Informatica in Gioco · Lezioni e giochi didattici | DomeCose",
        "Impara l’informatica con esercizi guidati e giochi interattivi in italiano: "
        "basi di dati SQL, programmazione in C++ e Java, reti e subnetting.",
    ),
    "giochi/archivio-ombra/index.html": Metadata(
        "Archivio Ombra · Gioco investigativo SQL | DomeCose",
        "Risolvi misteri con vere query SQL. Interroga i registri, confronta documenti "
        "e ricostruisci i fatti nei fascicoli di Archivio Ombra.",
        "VideoGame", "giochi/archivio-ombra/assets/caso01-fascicolo-scomparso-sfondo.webp",
        "L’ufficio dell’investigatore in Archivio Ombra", "Basi di dati e SQL",
    ),
    "giochi/programma-il-robot/index.html": Metadata(
        "Programma il robot · Gioco didattico C++ | DomeCose",
        "Programma un robot in C++ e guidalo nei labirinti. Allena la logica con "
        "funzioni, cicli, sensori e gestione della batteria.",
        "VideoGame", "giochi/programma-il-robot/assets/robot-officina.webp",
        "Il robot didattico nell’officina", "Programmazione in C++",
    ),
    "giochi/rete-zero/index.html": Metadata(
        "Rete Zero · Simulatore di reti e subnetting | DomeCose",
        "Riconnetti la città di Valle Nord in un simulatore didattico 3D. "
        "Sperimenta indirizzamento IPv4, subnetting e diagnosi di rete.",
        "VideoGame", "home/assets/previews/rete-zero-anteprima.jpg",
        "Mappa originale di Valle Nord in Rete Zero", "Reti informatiche",
    ),
    "giochi/atelier-java/index.html": Metadata(
        "Atelier Java · Gioco di programmazione Java Swing | DomeCose",
        "Ricostruisci i quadri di un museo con sfide di programmazione. "
        "Impara a disegnare forme, usare coordinate e comporre immagini con Java Swing.",
        "VideoGame", "giochi/atelier-java/assets/museo.webp",
        "Il museo di Atelier Java", "Grafica e programmazione Java Swing",
    ),
    "giochi/java-missions/index.html": Metadata(
        "Java Missions · Avventure per imparare Java | DomeCose",
        "Impara Java giocando: missioni a capitoli su classi, oggetti, ereditarietà, "
        "polimorfismo e strutture dati, con il codice che si compila nel browser.",
        "VideoGame", "giochi/java-missions/missione-01/assets/hollow/cover.webp",
        "Copertina di una missione di Java Missions", "Programmazione Java e OOP",
    ),
    "giochi/java-missions/missione-01/index.html": Metadata(
        "Il mistero di Villa Hollow · Missione Java su classi e array | DomeCose",
        "Esplora Villa Hollow e restituisci i ricordi ai cinque custodi: sette capitoli "
        "per imparare classi, oggetti, array e interazione tra oggetti in Java.",
        "VideoGame", "giochi/java-missions/missione-01/assets/hollow/cover.webp",
        "Villa Hollow, copertina della missione", "Programmazione Java e OOP",
    ),
    "giochi/java-missions/missione-02/index.html": Metadata(
        "Operazione Natale · Missione Java su ereditarietà e polimorfismo | DomeCose",
        "Ricostruisci in Java il sistema delle consegne di Natale: nove capitoli su "
        "classi, ereditarietà e polimorfismo, da completare prima di mezzanotte.",
        "VideoGame", "giochi/java-missions/missione-02/assets/prologue.webp",
        "Il Polo Nord di Operazione Natale", "Programmazione Java e OOP",
    ),
    "giochi/java-missions/missione-03/index.html": Metadata(
        "Il labirinto di ghiaccio · Missione Java su pile, code e liste | DomeCose",
        "Esplora il labirinto con Kai e Nix e riattiva il portale: sei capitoli per "
        "imparare pila, coda e liste concatenate in Java.",
        "VideoGame", "giochi/java-missions/missione-03/assets/cover.webp",
        "Il labirinto di ghiaccio, copertina della missione", "Strutture dati in Java",
    ),
    "giochi/java-missions/missione-04/index.html": Metadata(
        "Protocollo Orion · Missione Java su file, alberi e ricorsione | DomeCose",
        "Aiuta Mira e PIP a recuperare la memoria di Orion in sette capitoli Java, "
        "tra eccezioni, file di testo, alberi binari e ricorsione.",
        "VideoGame", "giochi/java-missions/missione-04/assets/cover.webp",
        "Mira e PIP nella stazione orbitale Orion", "Strutture dati e file in Java",
    ),
    "lezioni/sql/index.html": Metadata(
        "Corso SQL interattivo · Dalle tabelle alle transazioni | DomeCose",
        "Impara SQL passo dopo passo: progetta tabelle, interroga i dati e affronta JOIN, "
        "sottoquery, viste e transazioni direttamente nel browser.",
        "Course", "home/assets/previews/sql-preview.webp",
        "Anteprima del corso SQL con editor e tabella dei risultati", "Basi di dati e SQL",
    ),
    "lezioni/assembly/index.html": Metadata(
        "Corso Assembly 8086 interattivo · Dai registri ai cicli | DomeCose",
        "Impara Assembly 8086 un’istruzione alla volta: registri, variabili, salti, cicli e stringhe, "
        "con esercizi verificati in un emulatore nel browser.",
        "Course", "home/assets/previews/assembly-preview-1200.webp",
        "Lezione del corso Assembly 8086 con programma e registri", "Assembly 8086",
    ),
    "lezioni/assembly/8086/index.html": Metadata(
        "Emulatore 8086 online in italiano · Scrivi ed esegui Assembly | DomeCose",
        "Scrivi, assembla ed esegui programmi Assembly 8086 nel browser, un’istruzione alla volta, "
        "con registri, flag, memoria e schermo. Senza installare niente.",
        "LearningResource", "home/assets/previews/assembly-preview-1200.webp",
        "Emulatore 8086 di DomeCose", "Assembly 8086",
    ),
    "maturita/index.html": Metadata(
        "Seconda prova di Informatica, tracce guidate | DomeCose",
        "Dentro la traccia: analizza le seconde prove di Informatica 2023 e 2025 passo dopo passo, "
        "con schema E-R, query SQL, PHP e aiuti graduali.",
        image="home/assets/previews/dentro-la-traccia-preview-1500.webp",
        image_alt="Dentro la traccia, guida alla seconda prova di Informatica",
    ),
    "legale/privacy.html": Metadata(
        "Informativa privacy · Dati e servizi di DomeCose",
        "Informazioni sul trattamento dei dati in Informatica in Gioco, sui servizi "
        "esterni, sulle verifiche di Exam Lab e sui diritti degli interessati.",
    ),
    "legale/cookie.html": Metadata(
        "Cookie e archiviazione locale · DomeCose",
        "Come DomeCose usa la memoria del browser per progressi, sessioni e mi piace, "
        "e come vengono rilevate le statistiche aggregate delle visite.",
    ),
    "legale/termini.html": Metadata(
        "Termini d’uso · Informatica in Gioco | DomeCose",
        "Condizioni d’uso dei giochi, delle lezioni e di Exam Lab, indicazioni per "
        "le verifiche scolastiche e contatti del progetto DomeCose.",
    ),
    "exam-lab/index.html": Metadata(
        "Exam Lab · C, C++, Python, Java e SQL | DomeCose",
        "Ambiente di programmazione per esercitazioni e verifiche in C, C++, Python, Java e SQL, "
        "con accessi e sessioni per studenti e docenti.",
    ),
    "giochi/programma-il-robot/robot-livello.html": Metadata(
        "Livello di Programma il robot · C++ | DomeCose",
        "Area di gioco in cui eseguire il codice C++ e guidare il robot nella missione selezionata.",
    ),
    "archivio-ombra.html": Metadata(
        "Archivio Ombra · Nuovo indirizzo del gioco SQL",
        "Reindirizzamento alla pagina del gioco investigativo Archivio Ombra.",
    ),
    "programma-il-robot.html": Metadata(
        "Programma il robot · Nuovo indirizzo del gioco C++",
        "Reindirizzamento alla pagina del gioco didattico Programma il robot.",
    ),
    "robot-livello.html": Metadata(
        "Programma il robot · Nuovo indirizzo dei livelli",
        "Reindirizzamento al livello selezionato di Programma il robot.",
    ),
    "lezioni/sql/index 2.html": Metadata(
        "Corso SQL DomeCose · Copia del percorso didattico",
        "Copia del corso interattivo di basi di dati SQL, con collegamento alla versione principale.",
    ),
}


class HeadTags(HTMLParser):
    """Find metadata spans without reserializing script or stylesheet contents."""

    def __init__(self, source):
        super().__init__(convert_charrefs=False)
        self.source = source
        self.lines = [0, *(m.end() for m in re.finditer("\n", source))]
        self.remove = []
        self.description = ""
        self.exclude = False
        self.title_start = None
        self.feed(source)

    def char_offset(self):
        line, column = self.getpos()
        return self.lines[line - 1] + column

    def handle_starttag(self, tag, attrs):
        values = {key: value or "" for key, value in attrs}
        name = values.get("name", "").lower()
        prop = values.get("property", "").lower()
        rel = values.get("rel", "").lower().split()
        if tag == "title":
            self.title_start = self.char_offset()
        if tag == "meta":
            if name == "description":
                self.description = values.get("content", "")
            if name in {"robots", "googlebot"}:
                self.exclude |= bool(re.search(r"\b(?:noindex|none)\b", values.get("content", ""), re.I))
            self.exclude |= values.get("http-equiv", "").lower() == "refresh"
        managed = (
            tag == "meta" and (name in {"description", "robots"} or prop.startswith("og:"))
            or tag == "link" and "canonical" in rel
        )
        if managed:
            start = self.char_offset()
            self.remove.append((start, start + len(self.get_starttag_text())))

    def handle_endtag(self, tag):
        if tag == "title" and self.title_start is not None:
            end = self.source.index(">", self.char_offset()) + 1
            self.remove.append((self.title_start, end))
            self.title_start = None

    def cleaned(self):
        head = self.source
        for start, end in sorted(self.remove, reverse=True):
            line_start = self.source.rfind("\n", 0, start) + 1
            line_end = self.source.find("\n", end)
            if line_end != -1 and not self.source[line_start:start].strip() and not self.source[end:line_end].strip():
                start, end = line_start, line_end + 1
            head = head[:start] + head[end:]
        return head.rstrip()


def nonpublic_path(path):
    relative = Path(path)
    if path in NONPUBLIC_HTML or path in LEGACY_REDIRECTS or path in DUPLICATE_PAGES:
        return True
    if relative.parts[0] == "exam-lab" and relative.name != "presentazione.html":
        return True
    if re.match(r"^(?:sessione?|login|callback|anteprima|preview|debug|test)[-_]", relative.stem, re.I):
        return True
    return any(
        part.startswith((".", "_")) or part.lower() in NONPUBLIC_PARTS
        for part in (*relative.parts[:-1], relative.stem)
    )


def canonical(path):
    return ORIGIN + "/" + ("" if path == "index.html" else quote(path, safe="/"))


def plain_text(markup):
    return " ".join(unescape(re.sub(r"<[^>]*>", " ", markup)).split())


def metadata_for(path, html, head):
    if path in PAGES:
        return PAGES[path]
    original = TITLE.search(head.source)
    heading = re.search(r"<h1\b[^>]*>(.*?)</h1\s*>", html, re.I | re.S)
    label = plain_text(original[1]) if original else ""
    if not label and heading:
        label = plain_text(heading[1])
    if not label:
        location = Path(path)
        slug = location.parent.name if location.stem == "index" else location.stem
        label = slug.replace("-", " ").replace("_", " ").capitalize()
    description = head.description
    if not description:
        paragraphs = re.findall(r"<p\b[^>]*>(.*?)</p\s*>", html, re.I | re.S)
        description = next((text for p in paragraphs if len(text := plain_text(p)) >= 70), "")
    if not description:
        description = f"Scopri {label} sul sito didattico Informatica in Gioco di DomeCose."
    words = description.split()
    while len(" ".join(words)) > 165 and len(words) > 1:
        words.pop()
    # Le pagine del programma SQL hanno già titoli pensati per la ricerca: niente suffisso, resterebbero troppo lunghi.
    keep = "domecose" in label.lower() or path.startswith(("lezioni/sql/programma/", "lezioni/assembly/programma/"))
    title = label if keep else f"{label} | DomeCose"
    if path.startswith("lezioni/"):
        return Metadata(title, " ".join(words), "LearningResource", topic=label)
    return Metadata(title, " ".join(words))


def structured_data(path, data, image):
    url = canonical(path)
    site_id = ORIGIN + "/#website"
    publisher = {"@type": "Organization", "@id": ORIGIN + "/#publisher", "name": "DomeCose", "url": ORIGIN + "/"}
    page = {
        "@type": "WebPage", "@id": url + "#webpage", "url": url, "name": data.title,
        "description": data.description, "inLanguage": "it", "isPartOf": {"@id": site_id},
        "primaryImageOfPage": {"@type": "ImageObject", "url": image},
    }
    if path == "index.html":
        website = {
            "@type": "WebSite", "@id": site_id, "url": ORIGIN + "/", "name": SITE_NAME,
            "alternateName": "Informatica in Gioco", "inLanguage": "it", "publisher": {"@id": publisher["@id"]},
        }
        return {"@context": "https://schema.org", "@graph": [website, publisher, page]}
    if data.kind == "WebPage":
        return {"@context": "https://schema.org", **page}
    entity = {
        "@type": data.kind, "@id": url + "#content", "url": url,
        "name": data.title.split(" | ")[0], "description": data.description,
        "inLanguage": "it", "image": image, "isAccessibleForFree": True,
        "about": {"@type": "Thing", "name": data.topic},
    }
    if data.kind == "Course":
        entity["provider"] = publisher
    if data.kind == "LearningResource":
        entity["learningResourceType"] = "Lezione interattiva"
        for course in ("lezioni/sql/", "lezioni/assembly/"):
            if path.startswith(course):
                entity["isPartOf"] = {"@id": canonical(course + "index.html") + "#content"}
    if data.kind == "VideoGame":
        entity.update(gamePlatform="Browser web", genre="Didattico", publisher=publisher)
    page["mainEntity"] = {"@id": entity["@id"]}
    return {"@context": "https://schema.org", "@graph": [page, entity]}


def seo_head(path, data, image, excluded):
    tags = [
        f"<title>{escape(data.title)}</title>",
        f'<meta name="description" content="{escape(data.description, quote=True)}">',
    ]
    if excluded:
        tags.append('<meta name="robots" content="noindex, follow">')
        destination = LEGACY_REDIRECTS.get(path) or DUPLICATE_PAGES.get(path)
        if destination:
            tags.append(f'<link rel="canonical" href="{canonical(destination)}">')
        return "\n".join(tags)
    tags.extend([
        f'<link rel="canonical" href="{canonical(path)}">',
        '<meta name="robots" content="index, follow, max-image-preview:large">',
    ])
    for prop, value in {
        "type": "website", "locale": "it_IT", "site_name": SITE_NAME,
        "url": canonical(path), "title": data.title, "description": data.description,
        "image": image, "image:alt": data.image_alt,
    }.items():
        tags.append(f'<meta property="og:{prop}" content="{escape(value, quote=True)}">')
    if image == canonical(SHARE_IMAGE):
        tags.extend([
            '<meta property="og:image:type" content="image/png">',
            '<meta property="og:image:width" content="1200">',
            '<meta property="og:image:height" content="630">',
        ])
    payload = json.dumps(structured_data(path, data, image), ensure_ascii=False).replace("<", "\\u003c")
    tags.append(f'<script id="domecose-json-ld" type="application/ld+json">{payload}</script>')
    return "\n".join(tags)


def last_modified(path):
    """Data dell'ultimo commit del file sorgente; nessuna data se la storia git non è completa."""
    root = Path(__file__).resolve().parents[1]
    try:
        shallow = subprocess.run(["git", "rev-parse", "--is-shallow-repository"], cwd=root,
                                 capture_output=True, text=True, check=True).stdout.strip()
        if shallow != "false":
            return ""
        return subprocess.run(["git", "log", "-1", "--format=%cs", "--", path], cwd=root,
                              capture_output=True, text=True, check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        return ""


def optimize(output):
    urls = []
    for page in sorted(output.rglob("*.html")):
        path = page.relative_to(output).as_posix()
        if VERIFICATION_FILE.fullmatch(path) or path.startswith(VERBATIM):
            continue
        html = page.read_text(encoding="utf-8")
        # Replace the two legacy absolute logo references in Exam Lab.
        if path == "exam-lab/index.html":
            html = html.replace("https://domecose96.github.io/informatica-in-gioco/domecose.svg", "../home/assets/brand/domecose.svg")
        # The course fills this title with the selected lesson on initialization.
        if path == "lezioni/sql/index.html":
            html = html.replace('<h1 id="title"></h1>', '<h1 id="title">Corso interattivo SQL</h1>')
        match = HEAD.search(html)
        if not match:
            # Legacy Pages redirects can contain an implied head.
            if path in LEGACY_REDIRECTS:
                html = re.sub(r'(<html\b[^>]*>)(.*?)(<p\b)', r'\1<head>\2</head><body>\3', html, count=1, flags=re.I | re.S)
                match = HEAD.search(html)
            if not match:
                raise ValueError(f"{path}: manca un elemento head utilizzabile")
        head = HeadTags(re.sub(r'\s*<script id="domecose-json-ld"[^>]*>.*?</script>', "", match[2], flags=re.S))
        excluded = head.exclude or nonpublic_path(path)
        data = metadata_for(path, html, head)
        if not (output / data.image).is_file():
            data = Metadata(data.title, data.description, data.kind, topic=data.topic)
        if not excluded and not (output / data.image).is_file():
            raise FileNotFoundError(f"Immagine social assente: {data.image}")
        insert = seo_head(path, data, canonical(data.image), excluded)
        merged = match[1] + head.cleaned() + "\n" + insert + "\n" + match[3]
        page.write_text(html[:match.start()] + merged + html[match.end():], encoding="utf-8")
        if not excluded:
            urls.append((canonical(path), path))

    namespace = "http://www.sitemaps.org/schemas/sitemap/0.9"
    ET.register_namespace("", namespace)
    sitemap = ET.Element(f"{{{namespace}}}urlset")
    for url, path in sorted(urls):
        entry = ET.SubElement(sitemap, f"{{{namespace}}}url")
        ET.SubElement(entry, f"{{{namespace}}}loc").text = url
        if modified := last_modified(path):
            ET.SubElement(entry, f"{{{namespace}}}lastmod").text = modified
    ET.indent(sitemap)
    ET.ElementTree(sitemap).write(output / "sitemap.xml", encoding="utf-8", xml_declaration=True)
    (output / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {ORIGIN}/sitemap.xml\n", encoding="utf-8")
    return [url for url, _ in urls]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="directory di distribuzione già costruita")
    args = parser.parse_args()
    print(f"{len(optimize(args.output))} URL indicizzabili")
