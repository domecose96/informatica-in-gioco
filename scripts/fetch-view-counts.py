#!/usr/bin/env python3
"""Read the public GoatCounter totals for the cards on the home page."""
import json
import re
import sys
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import quote
from urllib.request import urlopen


def fetch_count(path):
    endpoint = 'https://domecose.goatcounter.com/counter/'
    try:
        response = urlopen(f'{endpoint}{quote(path, safe="")}.json', timeout=15)
    except HTTPError as error:
        if error.code != 404 or error.headers.get_content_type() != 'application/json':
            raise
        response = error
    with response:
        count = json.load(response)['count']
        if not isinstance(count, str) or not re.fullmatch(r'\d[\d.,\s]*', count):
            raise ValueError(f'Conteggio non valido per {path}')
        total = int(re.sub(r'\D', '', count))
        if response.status == 404 and total != 0:
            raise ValueError(f'Risposta non valida per {path}')
        return total


if __name__ == '__main__':
    source = Path(__file__).resolve().parents[1] / 'home' / 'assets' / 'scripts' / 'feedback.js'
    paths = re.findall(r"^    \['([^']+/index\.html)', '[^']+'\],?$", source.read_text(), re.M)
    if not paths:
        sys.exit('Nessuna scheda con contatore trovata.')
    pages = [f'/{path}' for path in paths]
    # Games moved to /giochi/ on 20/12/2026: keep counting the old addresses too.
    pages += [page.replace('/giochi/', '/', 1) for page in pages if page.startswith('/giochi/')]
    aliases = [page.removesuffix('index.html') for page in pages]
    counts = {path: fetch_count(path) for path in [*pages, *aliases]}
    print(json.dumps(counts, indent=2, sort_keys=True))
