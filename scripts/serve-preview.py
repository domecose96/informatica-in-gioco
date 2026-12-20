#!/usr/bin/env python3
"""Avvia una cartella di gioco o la home comune con Python 3."""
import argparse
from urllib.parse import urlsplit
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

class NoCacheHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path)
        redirects = {
            '/archivio-ombra.html': '/giochi/archivio-ombra/index.html',
            '/programma-il-robot.html': '/giochi/programma-il-robot/index.html',
            '/robot-livello.html': '/giochi/programma-il-robot/robot-livello.html',
        }
        for name in ('privacy.html', 'cookie.html', 'termini.html'):
            redirects['/' + name] = '/legale/' + name
        redirects['/domecose.svg'] = '/home/assets/brand/domecose.svg'
        parts = path.path.lstrip('/').split('/')
        games = {'archivio-ombra', 'atelier-java', 'java-missions', 'programma-il-robot', 'rete-zero'}
        if parts[0] in games:
            redirects[path.path] = '/giochi' + path.path
        elif parts[0] == 'home-assets':
            redirects[path.path] = '/home/assets/' + '/'.join(parts[1:])
        if path.path in redirects and (Path(self.directory) / 'giochi').is_dir():
            self.send_response(302)
            self.send_header('Location', redirects[path.path] + ('?' + path.query if path.query else ''))
            self.end_headers()
            return
        super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        super().end_headers()

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8081)
    args = parser.parse_args()
    directory = Path(__file__).resolve().parents[1]
    handler = partial(NoCacheHandler, directory=str(directory))
    print(f"Apri http://127.0.0.1:{args.port}/", flush=True)
    ThreadingHTTPServer(("127.0.0.1", args.port), handler).serve_forever()
