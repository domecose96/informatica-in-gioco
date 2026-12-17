# Python nel laboratorio libero

Il browser carica vendor/python-runtime.js al primo controllo o avvio. Il pacchetto contiene Pyodide 0.29.3 e la libreria standard inclusa nella distribuzione base. Il file viene generato anche per l'apertura locale senza server. Per ogni avvio si crea un worker nuovo con una copia dei file del progetto. Le scritture del programma sono temporanee. La directory corrente è la radice del progetto. Il percorso di importazione comprende anche la cartella del file principale.

Il controllo di sintassi compila tutti i file .py senza eseguirli. L'esecuzione usa il file contrassegnato dalla stella. Il limite è di 100 000 caratteri e 15 secondi per intervallo tra due richieste di input. I browser senza JSPI usano il campo di input anticipato. Il worker non è un ambiente di sicurezza per eseguire programmi non fidati.

## Rigenerazione

Dalla cartella exam-lab, con npm e Python 3, usare una directory temporanea vuota.

    root="$PWD"
    cd "$(mktemp -d)"
    mkdir vendor
    cp "$root/tests/python-engine/"* .
    npm pack pyodide@0.29.3 --ignore-scripts
    tar -xzf pyodide-0.29.3.tgz
    curl -fsSL https://raw.githubusercontent.com/pyodide/pyodide/0.29.3/LICENSE -o LICENSE
    curl -fsSL https://raw.githubusercontent.com/python/cpython/3.13/LICENSE -o LICENSE-python
    python3 build-python.py
    cp vendor/python-* "$root/vendor/"

Aggiornare la versione nella URL del pacchetto in app.js quando il contenuto cambia. Eseguire i test validate-python.cjs e validate-projects.cjs con Node, Playwright e CHROMIUM_PATH. Il test validate-engines.cjs richiede anche il collegamento al CDN di Clang.
