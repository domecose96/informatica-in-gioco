#!/usr/bin/env python3
"""Verify the Pages release against its sitemap and SEO metadata."""

import argparse
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree as ET

from site_seo import (
    DUPLICATE_PAGES, LEGACY_REDIRECTS, ORIGIN, PAGES, VERBATIM, VERIFICATION_FILE,
    canonical, nonpublic_path,
)


class Document(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.lang = ""
        self.titles = []
        self.descriptions = []
        self.canonicals = []
        self.robots = []
        self.og = {}
        self.missing_alt = []
        self.h1_count = 0
        self.schemas = []
        self.capture = ""
        self.feed(source)

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if tag == "html":
            self.lang = data.get("lang", "")
        elif tag == "title":
            self.capture = "title"
            self.titles.append("")
        elif tag == "script" and data.get("type") == "application/ld+json":
            self.capture = "script"
            self.schemas.append("")
        elif tag == "meta":
            name, prop = data.get("name"), data.get("property", "")
            if name == "description":
                self.descriptions.append(data.get("content", ""))
            if name == "robots":
                self.robots.append(data.get("content", ""))
            if prop.startswith("og:"):
                self.og.setdefault(prop[3:], []).append(data.get("content", ""))
        elif tag == "link" and "canonical" in data.get("rel", "").split():
            self.canonicals.append(data.get("href"))
        elif tag == "img" and "alt" not in data:
            self.missing_alt.append(self.getpos())
        elif tag == "h1":
            self.h1_count += 1

    def handle_data(self, data):
        if self.capture == "title":
            self.titles[-1] += data
        elif self.capture == "script":
            self.schemas[-1] += data

    def handle_endtag(self, tag):
        if tag == self.capture:
            self.capture = ""


def verify(output):
    namespace = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locations = [loc.text for loc in ET.parse(output / "sitemap.xml").findall("s:url/s:loc", namespace)]
    assert len(locations) == len(set(locations)), "URL ripetuta nella sitemap"
    assert locations and all(url.startswith(ORIGIN + "/") for url in locations)
    robots = (output / "robots.txt").read_text()
    assert "Allow: /" in robots and "Disallow: /" not in robots
    assert f"Sitemap: {ORIGIN}/sitemap.xml" in robots
    assert all(canonical(p) in locations for p in PAGES if not nonpublic_path(p))
    titles, descriptions, expected, excluded = set(), set(), set(), []
    for file in sorted(output.rglob("*.html")):
        path = file.relative_to(output).as_posix()
        if VERIFICATION_FILE.fullmatch(path) or path.startswith(VERBATIM):
            continue
        html = file.read_text()
        page = Document(html)
        assert page.lang == "it", path
        assert len(page.titles) == len(page.descriptions) == len(page.robots) == 1, path
        assert not page.missing_alt, (path, page.missing_alt)
        assert "https://domecose96.github.io/informatica-in-gioco" not in html, path
        should_exclude = "noindex" in page.robots[0]
        assert not nonpublic_path(path) or should_exclude, path
        if should_exclude:
            target = LEGACY_REDIRECTS.get(path) or DUPLICATE_PAGES.get(path)
            assert page.canonicals == ([canonical(target)] if target else []), path
            excluded.append(path)
            continue
        url = canonical(path)
        expected.add(url)
        assert page.canonicals == page.og.get("url") == [url], path
        assert page.og.get("title") == page.titles and page.og.get("description") == page.descriptions, path
        assert page.og.get("locale") == ["it_IT"] and page.og.get("image:alt"), path
        image, = page.og["image"]
        assert image.startswith(ORIGIN + "/") and (output / unquote(urlsplit(image).path[1:])).is_file(), path
        assert page.titles[0] and page.titles[0] not in titles, path
        assert page.descriptions[0] and page.descriptions[0] not in descriptions, path
        titles.add(page.titles[0])
        descriptions.add(page.descriptions[0])
        # Una pagina può avere più blocchi JSON-LD (per esempio le briciole di pane del corso SQL).
        payloads = [json.loads(schema) for schema in page.schemas]
        assert all(payload["@context"] == "https://schema.org" for payload in payloads), path
        assert any(node.get("@type") == "WebPage" and node.get("url") == url
                   for payload in payloads for node in payload.get("@graph", [payload])), path
        assert page.h1_count or path not in PAGES, path
    assert set(locations) == expected, locations
    print(f"{len(expected)} URL nella sitemap, {len(excluded)} pagine noindex.")
    for path in excluded:
        print(f"  noindex: {path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", type=Path, default=Path(__file__).resolve().parents[1] / "dist")
    verify(parser.parse_args().output)
