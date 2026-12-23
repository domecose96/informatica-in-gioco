# Domecose Universe

La mappa interattiva che riunisce corsi, giochi e strumenti di DomeCose in un'unica città 3D. I modelli e le luci nascono in Blender, il browser li mostra in tempo reale con WebGL. Nessun servizio esterno. Si apre anche con un doppio clic su `index.html`.

## Struttura

| File | Compito |
|---|---|
| `dati/distretti.js` | **Il file da modificare** per testi, contenuti, date e collegamenti |
| `tools/conteggi.cjs` | Conta lezioni, capitoli e missioni e genera `dati/conteggi.js` |
| `scripts/progressi.js` | Legge i salvataggi già scritti da corsi e giochi. Non scrive mai nulla |
| `scripts/avvio.js` | Carica la città 3D oppure, se il dispositivo non la regge, la mappa disegnata |
| `scripts/citta3d.js` | Il motore 3D: camera, materiali, riflessi, luci, percorsi, gesti |
| `scripts/percorsi.js` | Il tracciato dei percorsi luminosi lungo le strade |
| `scripts/interfaccia.js` | Etichette, pannello, guida, tastiera, indirizzo `#distretto` |
| `scripts/geometria.js`, `strutture.js`, `mappa.js` | La mappa disegnata, usata come riserva (`?vista=piatta` per vederla) |
| `modelli/` | File generati: geometria (`citta.js`) e luci (`luci-4096.js`, `luci-2048.js` per i telefoni). Non si modificano a mano |
| `tools/blender/distretti.py` | **Le architetture**, una funzione per distretto |
| `tools/blender/forme.py` | Forme di base, materiali e colori delle luci |
| `tools/blender/citta.py`, `luci.sh` | Città attorno, calcolo delle luci ed esportazione |
| `vendor/three.min.js` | Three.js r160, la stessa copia usata da Rete Zero |
| `tests/verifica.cjs` | Controlla dati, modelli, file collegati e lettura dei progressi |

## Cambiare un testo, un contenuto o un collegamento

Basta `dati/distretti.js`: la città non va rigenerata.

## Aggiungere un distretto o cambiarne l'architettura

1. In `dati/distretti.js` si aggiunge una voce a `distretti`:

```js
{
  id: 'python-lab', nome: 'Python Lab', disciplina: 'Python',
  cella: [2, 0],                 // x scende a destra, y scende a sinistra, [0, 0] è il centro
  struttura: 'python', colore: 'blu',   // arancio, ciano o blu
  giro: 45,                      // facoltativo: angolo da cui lo si guarda, in gradi
  stato: 'futuro',               // facoltativo
  icona: 'luogo',                // simbolo d-… in index.html; senza, si usa il segnaposto
  descrizione: '…',
  contenuti: [{ id: 'python', tipo: 'corso', titolo: '…', testo: '…', link: 'lezioni/python/index.html', immagine: '…' }]
}
```

   Compare subito come ologramma, già cliccabile.

2. In `tools/blender/distretti.py` si scrive la funzione con lo stesso nome di `struttura` (senza, si usa un edificio generico).
3. Si rigenera la città. Sul Mac M5 servono circa cinque minuti:

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P universe/tools/blender/citta.py -- --lato 4096 --campioni 256 && sh universe/tools/blender/luci.sh
```

Per un'anteprima senza calcolare le luci: al posto delle opzioni finali `--prova /percorso/immagine.png` (con `--distretto 4` si inquadra il quinto).

Campi dei contenuti: `progresso` (nome di un lettore in `progressi.js`), `dal` (data di apertura), `programma` (pagina del programma), `competenze`, `azione` (testo fisso del pulsante) e `rif` (richiama un contenuto descritto in un altro distretto).

## Come funziona la grafica

- **Luci precalcolate.** Cycles, il motore di Blender, calcola ombre, rimbalzi e aloni una volta sola e li salva in un'immagine. Il browser non deve calcolare nessuna ombra.
- **Una sola mesh per tutta la parte fissa.** Edifici e strade si disegnano in due chiamate, e altrettante per il riflesso sull'asfalto. Si muovono solo le parti con un nome (`g.parte(...)`), descritte in `MOTI` dentro `citta3d.js`.
- **Resa finale:** antialias, aloni di luce, correzione del tono. A camera ferma si disegna a 30 quadri al secondo.
- **Dispositivi lenti:** se i quadri scendono sotto i 22 al secondo si riducono i punti, poi si toglie il riflesso. Senza WebGL 2 si passa alla mappa disegnata.
- **Riduci movimento** attivo nel sistema: tutto è fermo e i passaggi sono immediati.

Etichette, pannello e comandi sono HTML vero, raggiungibili da tastiera e lettori di schermo.

## Progressi

`UniverseProgressi.leggi(nome)` restituisce `{ fatte, totale, unita, iniziato, finito, dettaglio, link }`, oppure `null` se non c'è nulla di affidabile. Il totale in alto usa lo stesso conto di "Il tuo percorso" nella home: le lezioni di tutti i corsi. Rete Zero ricorda il capitolo più alto raggiunto: quelli precedenti contano come fatti.

Una competenza si accende quando il contenuto che la insegna è completato. Obiettivi e achievement si possono aggiungere allo stesso modo: una lista nei dati con la condizione, calcolata sui valori di `leggi()`, senza nuovi salvataggi né account.

### Conteggi automatici

Lezioni, attività, livelli, capitoli, quadri, casi e missioni non si scrivono a mano: `tools/conteggi.cjs` li legge dai file di corsi e giochi e genera `dati/conteggi.js`. `scripts/build-site.py` lo esegue a ogni pubblicazione. In locale, dopo aver aggiunto una lezione o un capitolo:

```bash
node universe/tools/conteggi.cjs
```

Le missioni Java stanno sotto l'unica voce Java Missions: una missione nuova nel catalogo entra da sola nel conto, nelle competenze e nella data della prossima apertura. Un corso o un gioco del tutto nuovo va invece descritto in `dati/distretti.js`, con un lettore in `progressi.js`, perché ognuno salva i progressi a modo suo. Nei testi si usano `{lezioni}`, `{attivita}`, `{Numero}` e `{contenuti}`.

La verifica avvisa se i conteggi sono vecchi o diversi da quelli della home:

```bash
node universe/tests/verifica.cjs
```

### Luci della città

`UniverseProgressi.luce(distretto)` dà un valore da 0 a 1: la media dei contenuti aperti che salvano un progresso. Chi non ha nulla da misurare (Exam Lab) resta sempre acceso. Le finestre si accendono una alla volta, bordi e insegne crescono insieme. La mappa salva in `domecose-universe-luci-v1` solo l'ultimo livello visto, per mostrare cosa si è acceso dall'ultima visita.

Per provarla senza progressi si aggiunge `?luci=0`, `?luci=50` o `?luci=100` all'indirizzo: non salva nulla. La mappa disegnata di riserva non cambia luce.

## Prima di pubblicare

1. `scripts/build-site.py` copia la mappa con la funzione `universe`: controllare che ci sia.
2. Il corso Git è segnato `prossimamente: true` in `dati/distretti.js`: si vede ma non si apre e non conta in luci e totali. Quando va online basta togliere quella riga.
3. Vanno aggiunti titolo e descrizione della pagina in `scripts/site_seo.py` e un ingresso dalla home.
