# Asset grafici

> **Aggiornamento:** la città ora è in 3D e i suoi modelli sono costruiti in Blender con `tools/blender/`. Le immagini descritte qui non servono più alla vista principale: riguardano solo la mappa disegnata, usata quando un dispositivo non può mostrare il 3D. Resta utile l'anteprima per la home.

La mappa è completa senza immagini: gli edifici sono disegnati dal codice. Queste immagini servono solo se si vuole passare a un aspetto renderizzato. Si possono sostituire **un distretto alla volta**, ma il risultato è coerente solo quando sono tutti dello stesso tipo.

## Misure comuni

- **1600 × 2000 px**, WebP con trasparenza, massimo 350 KB.
- Proiezione isometrica vera (30°), senza prospettiva.
- La piattaforma ottagonale è inclusa. Il suo centro, a terra, è a **x 800, y 1500**. Il rombo che la contiene è largo **1580 px** e alto **912 px** (da x 10 a 1590, da y 1044 a 1956).
- L'edificio può salire fino a y 60. Niente ombre fuori dalla piattaforma, niente sfondo, niente nomi o etichette.
- Due file per distretto, perfettamente sovrapponibili: `nome.webp` (scena) e `nome-luci.webp` (solo le parti luminose su trasparente). Le luci sono sommate alla scena e pulsano da sole.

Collegamento in `dati/distretti.js`:

```js
immagine: { base: 'assets/cpu-core.webp', luci: 'assets/cpu-core-luci.webp', altezza: 12 }
```

`altezza` è la quota dell'etichetta: 1 unità = 80 px dell'immagine, contate dal centro della piattaforma.

## Elenco

| File (più `-luci`) | Posizione | Funzione |
|---|---|---|
| `examlab-hq.webp` | centro | sede principale, nodo dei percorsi |
| `code-foundry.webp` | in basso a sinistra | C e C++ |
| `java-academy.webp` | in basso a destra | Java e missioni |
| `data-district.webp` | a destra | SQL |
| `cpu-core.webp` | a sinistra | Assembly 8086 |
| `network-city.webp` | in alto a sinistra | reti |
| `version-control.webp` | in alto a destra | Git e GitHub |
| `mission-portal.webp` | in basso al centro | giochi |
| `nuovi-distretti.webp` | in alto al centro | espansioni future |

Serve anche `home/assets/previews/universe-preview-1200.webp` (1200 × 658, senza trasparenza) per la futura scheda nella home. Può essere una cattura della mappa.

## Prompt

Ogni prompt è formato dalla **base comune** seguita dal soggetto. Conviene generare prima ExamLab HQ e usarlo come riferimento di stile per gli altri.

**Base comune**

> Single isolated isometric 3D building on an octagonal dark navy platform, true isometric orthographic projection at 30 degrees, no perspective distortion. Premium futuristic technology architecture, precise clean geometry, matte navy metal (#13244a, #21396a, #35558c) with lighter steel edges (#7d9fd2). Cinematic night lighting: cool soft key light from the upper left, faces toward the lower left brighter than faces toward the lower right. Restrained emissive accents only in orange #ff9b44, cyan #5fd0f5 and blue #6aa2ff, soft light pools on the platform, no excessive neon. Highly detailed, professional, realistic materials, consistent scale: one storey is about 80 pixels. Transparent background, centered, full platform visible, vertical canvas 4:5. No text, no letters, no logos, no people, no cartoon style, no glass cards, no watermark.

**Versione luci**

> Same image, identical framing and geometry. Keep only the light-emitting parts (windows, light strips, screens, beacons) with a subtle glow. Everything else fully transparent.

| Distretto | Soggetto |
|---|---|
| ExamLab HQ | A central headquarters: one tall tower with a very large dark vertical screen on its lower-left face showing abstract lines of code as colored bars, a lower side wing, a glazed entrance hall, a flat crown with a thin orange light line and one antenna. Five small identical plinths in a row along the front edge. |
| Code Foundry | An industrial robotics workshop: long hall with a four-ridge sawtooth roof whose glazing glows warm orange, an open furnace door with bright light, two chimneys with glowing rings, a crucible of molten metal, a conveyor belt with small cubes and one articulated robotic arm in front. |
| Java Academy | A technological academy: classical colonnade in brushed steel on a two-step base, wide entablature, central ribbed dome on a drum with small lit windows and an orange lantern on top. Four obelisks along the right edge, two lit and two unlit. |
| Data District | A data archive: three cylindrical database towers of different heights, each made of stacked discs separated by thin cyan light rings, and three rows of server racks with tiny status lights in the front. |
| CPU Core | A monumental processor: a huge square chip seen as a building, stepped in three plates with orange light between them, metal pins along both visible sides, orange circuit traces running across the platform, four slender pylons at the corners holding a faint square energy field above the core. |
| Network City | A dense connected neighborhood: ten slim towers of different heights with lit windows and thin cyan roof lines, four antennas, one satellite dish on the lowest roof, thin arcs of cyan light linking the rooftops. |
| Version Control | A railway-like control center: a control tower with a glazed cabin at the back, a long low depot, and in front three elevated tracks that split from one main line, run in parallel and merge again, with round glowing nodes. Main track orange, branches cyan and blue. |
| Mission Portal | A large vertical ring gate standing on a circular dais, thick steel frame with small lights, a deep blue and cyan swirling energy surface inside, three steps in front and five small lit plinths around it. |
| Nuovi distretti | A construction site: concrete foundation with four short pillars, a translucent dashed cyan hologram of the future building above it, one orange tower crane. Calm and mostly dark, clearly unfinished. |
