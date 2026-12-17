# Java nel laboratorio libero

Il pulsante Compila controlla tutti i sorgenti Java. Esegui compila il progetto e avvia la classe indicata dalla stella. Il nome della classe di avvio deve corrispondere al nome del file e il metodo deve essere public static void main(String[] args). Il progetto può usare package. Il compilatore integrato richiede nomi di file distinti anche tra package diversi.

L'esecuzione usa la libreria di classi di TeaVM e WebAssembly GC. È pensata per esercizi da terminale. Le API del JDK desktop e le dipendenze JAR esterne non sono garantite. Ogni esecuzione crea un worker isolato con limite di 100 000 caratteri e 15 secondi per intervallo tra due input. L'input interattivo di Scanner(System.in) usa JSPI. Negli altri browser si può inserire il testo prima di eseguire.

## Rigenerazione del pacchetto

Dalla cartella exam-lab con npm, Python 3 e JDK 25 in una cartella temporanea vuota.

    root="$PWD"
    cd "$(mktemp -d)"
    cp "$root/tests/java-engine/"* .
    npm pack @live-codes/java-wasm@0.1.0 --ignore-scripts
    tar -xzf live-codes-java-wasm-0.1.0.tgz
    python3 scanner.py
    python3 build.py
    cp java-runtime.js java-LICENSE.txt "$root/vendor/"

Il sorgente TScanner.java proviene da https://github.com/Vsprocessing/teavm-javac/blob/d1514ab/compiler/src/sharedClasslibEmu/java/org/teavm/classlib/java/util/TScanner.java e mantiene la licenza Apache 2.0. scanner.py modifica la lettura da console per permettere più richieste successive senza attendere EOF. build.py adatta il worker LiveCodes e incorpora le risorse. Incrementare la versione della URL del pacchetto in app.js quando cambia il contenuto.

Con Playwright e CHROMIUM_PATH eseguire i test validate-java.cjs, validate-projects.cjs, validate-python.cjs e validate-engines.cjs. Solo l'ultimo richiede il CDN del compilatore C/C++.
