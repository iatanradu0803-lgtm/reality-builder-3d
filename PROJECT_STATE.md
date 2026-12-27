# Starea proiectului / Project status

[English](#english) · [Română](#română)

## English

### Architecture and startup

Portable Windows desktop app built with Electron 45.8.2, Three.js 0.180.0, and Rapier 0.19.3. `PORNESTE.bat` starts the packaged executable in `Aplicatie Windows`. Run `npm ci` and `node build-desktop.mjs` to rebuild. Electron loads the scene through `reality-builder://app/`. The portable build includes Chromium and runs without a separate browser, Node.js installation, or HTTP server.

- `desktop.cjs` and `desktop-preload.cjs` handle the window, local resources, and exit. `server.mjs` serves the Edge development tests.
- `index.html` and `style.css` define the menu and HUD. `model.mjs` defines the catalog, demo, validation, and area estimates.
- `world.mjs` generates the environment, procedural models, and characters and loads GLB files. `game.mjs` handles physics, input, editing, simulation, and saves.
- `model.test.mjs` runs unit tests. `browser-test.mjs` tests the Edge flow. `desktop-test.mjs` verifies the portable executable and persistence across restarts.
- JSON v1 uses meters and stores the original property and edits in separate layers. Manual saves keep a previous copy when storage permits. Desktop data is under `Aplicatie Windows/Date locale`. Browser saves can be moved through JSON export and import.

To add an object, extend the catalog in `model.mjs` and add geometry to `visual` in `world.mjs` as needed. Check dimensions, `staticCollider`, and the footprint. A new simulation can share the project model and Rapier world. Create and release its bodies when entering and leaving the mode, and update it at the fixed physics timestep.

### Implemented

- A 2,000 m² demo, rectangular properties, a stylized character, an interactive gate, four 3D views, and an orthographic grid.
- Procedural object catalog, boundary checks, adjustable grid, numeric editing, click-to-move, duplication, deletion, rotation, colors, and undo/redo.
- Three editable minigolf holes with charged shots, gravity, collisions, bounce, scoring, and progression.
- Simple visitors with local avoidance, adjustable time and lighting, fog, a minimap, geographic coordinates, and external map links.
- Original/edited comparison, ground distance, area and cost estimates, CSV and SVG export, self-contained GLB import, JSON projects, autosave, backup, and FPS display.

### Controls and piece-by-piece construction

Use WASD and the mouse, B for the construction book, M for the minimap, and Esc for the side menu. The menu provides camera, environment, project, and minigolf options. Building works from the current perspective. Finishes are optional fields in JSON v1. The local `PORNESTE.lnk` uses the packaged executable's icon.

`construction.mjs` defines the shed's 19 slots, assembly order, support relationships, and oriented-box overlap checks. `book.mjs` handles pages, original illustrations, and selection. `game.mjs` manages the placement preview and interactions. Free building snaps to points on top surfaces, and the guided plan provides exact positions. The book animation and stylized hands are part of the game UI.

JSON v1 optionally stores the guide and piece relationships. Earlier saves remain compatible. Support checks block removal while other pieces depend on the target. Structural load and strength are outside the simulation. The shed is the available guided plan.

### Partial features and limitations

- The character and materials are stylized. Walking and running are procedural. Detailed rigging, in-world first-person hands, and a club-swing animation are unavailable. Adjustable height affects appearance and camera placement. The physics capsule is fixed.
- The 2D plan includes an orthographic grid. SVG export provides the boundary and dimensions of the lot. Individual dimensions, drawn boundaries, and terrain brushes are unavailable. Terrain is flat.
- Many procedural objects use simplified meshes and approximate colliders. Area estimates account for overlaps. Multi-select and grouping are unavailable.
- Visitors use local navigation and avoidance. NavMesh, points of interest, queues, seating, heatmaps, and layout generation are unavailable.
- Time drives a visual sun path. Date, season, timezone, location-based solar calculations, rain, and realistic nighttime spot lighting are unavailable.
- Geographic tools save coordinates and open Google Maps or OpenStreetMap. Google Earth, georeferenced maps inside the app, KML/KMZ, and elevation data are unavailable.
- Local photogrammetry is unavailable. Model import supports self-contained GLB files. External-resource glTF files are unsupported.
- Measurements and costs cover ground distance, estimated area, and per-object prices. Two-point calibration, volumes, material consumption, and labor formulas are unavailable.
- Original/edited comparison is a toggle. Split view, A/B/C alternatives, and multi-project management are unavailable. Saves omit minigolf progress, visitor positions, and gate state.
- Settings cover render scale, shadows, field of view, and sensitivity. Complete presets, key remapping, frame caps, CPU/GPU profiling, and zone optimization are unavailable. `create-icon.ps1` generates the icon, and `build-desktop.mjs` applies it to the executable.

---

## Română

### Arhitectură și rulare

Aplicație desktop portabilă pentru Windows, construită cu Electron 45.8.2, Three.js 0.180.0 și Rapier 0.19.3. PORNESTE.bat lansează executabilul din Aplicatie Windows. Pentru reconstrucție, instalează dependențele cu npm ci și rulează node build-desktop.mjs. Electron preia modulele scenei prin protocolul intern reality-builder://app/. Distribuția include motorul Chromium și nu are nevoie de Chrome, Node.js sau server HTTP la rulare.

- desktop.cjs și desktop-preload.cjs definesc fereastra, încărcarea resurselor locale și comanda de ieșire. server.mjs rămâne pentru testele de dezvoltare în Edge.
- index.html și style.css definesc meniul și HUD-ul.
- model.mjs definește catalogul, proiectul demonstrativ, validarea și estimarea suprafeței.
- world.mjs generează mediul, modelele procedurale și personajele și încarcă modelele GLB.
- game.mjs gestionează lumea, fizica, intrările, editarea, interfața, simularea și salvarea.
- model.test.mjs rulează testele unitare. browser-test.mjs verifică scenariul în Edge. desktop-test.mjs verifică executabilul portabil, inclusiv salvarea între procese.
- Datele din formatul JSON v1 folosesc metri. Straturile base și edits sunt serializate separat. Salvarea este în localStorage și are o copie anterioară la salvarea manuală, în limita spațiului disponibil.

Pentru obiecte noi, adaugă o definiție în catalog din model.mjs și, dacă este nevoie, geometrie în visual din world.mjs. Verifică dimensiunile, coliziunea din staticCollider și amprenta. Pentru alt simulator, folosește același proiect și aceeași lume Rapier. Inițializează și eliberează corpurile simulatorului la intrarea și ieșirea din mod, apoi actualizează simularea la pasul fizic fix.

### Livrat

- Meniu, proprietate demonstrativă 2.000 m², proprietate nouă dreptunghiulară, personaj stilizat, poartă interactivă, patru perspective 3D și vedere ortografică cu grilă.
- Catalog cu 38 de tipuri, amplasare, limite de proprietate, grilă configurabilă, editare numerică, mutare cu click, duplicare, ștergere, rotire, culoare și istoric.
- Minigolf cu trei găuri editabile, lansare cu încărcare, gravitație, coliziuni, ricoșeu, scor și trecere între găuri.
- Vizitatori simpli cu evitare locală, mediu cu oră și iluminare variabilă, ceață, hartă simplă, coordonate și linkuri externe.
- Original/modificat, distanță între două puncte pe sol, estimări de ocupare și cost, export CSV, import GLB autonom, export/import JSON, autosalvare, backup anterior și panou FPS.

### Parțial și indisponibil

- Personajul și materialele sunt stilizate. Personajul are animație procedurală de mers și alergare. Lipsesc rigul realist, mâinile la First Person și animația crosei. Înălțimea configurabilă schimbă aspectul și camera, cu capsulă fizică fixă.
- Planul 2D afișează grilă ortografică. Exportul SVG include conturul și dimensiunile parcelei. Lipsesc cotele individuale. Terenul este plat. Lipsesc contururile desenate și pensulele de teren.
- Catalogul este procedural. Mai multe tipuri folosesc modele simplificate. Coliziunile sunt aproximative. Editorul include verificarea limitelor și omiterea suprapunerilor la estimarea suprafeței. Lipsesc marcarea suprapunerilor, selecția multiplă, alinierea automată și gruparea.
- Vizitatorii folosesc deplasare și evitare locală. Lipsesc NavMesh, puncte de interes, cozi, așezare, heatmap și generarea de amenajări.
- Ora controlează o traiectorie solară vizuală. Lipsesc dată, anotimp, fus orar, calcul solar geografic, ploaie și iluminare punctuală nocturnă realistă.
- Panoul geografic salvează coordonate și deschide Google Maps sau OpenStreetMap. Lipsesc Google Earth, harta georeferențiată internă, KML/KMZ și datele de altitudine.
- Fotogrammetria locală este indisponibilă. Nu au fost instalate componentele de reconstrucție. Importul disponibil folosește modele GLB autonome, fără GLTF cu fișiere separate.
- Măsurarea și costurile acoperă distanța pe sol, ocuparea estimată și prețurile per obiect. Lipsesc calibrarea pe două puncte, volumele, consumurile și formulele de manoperă.
- Comparația comută între original și editări. Lipsesc ecranul împărțit, variantele A/B/C și managementul mai multor proiecte. Starea de minigolf, pozițiile vizitatorilor și starea porții nu sunt salvate.
- Setările includ scară de randare, umbre, FOV și sensibilitate. Lipsesc presetările complete, remaparea tastelor, limitarea FPS, profilingul CPU/GPU și optimizarea pe zone.
- Datele persistente desktop sunt în Aplicatie Windows/Date locale. Salvările din browser se transferă prin export și import JSON. Pictograma multirezoluție este generată de create-icon.ps1 și aplicată executabilului în build-desktop.mjs.
### Comenzi revizuite

Interacțiunea principală folosește WASD, mouse-ul, B pentru catalog, M pentru minimapă și Esc pentru meniul lateral. Meniul oferă acces la camere, mediu, proiect și minigolf. Construcția funcționează din perspectiva curentă și salvează opțional finisajul pieselor în același format JSON v1. PORNESTE.lnk lansează distribuția locală cu pictograma executabilului.

### Construcție pe piese

construction.mjs conține cele 19 poziții ale planului magaziei, ordinea montajului, relațiile de sprijin și testul de suprapunere pentru volume orientate. book.mjs controlează cartea, ilustrațiile, paginile și selecția. game.mjs gestionează markerul de amplasare și interacțiunile. Modul liber are puncte de aliniere pe suprafețele superioare, iar planul rezervă pozițiile exacte. Cartea este animată în interfața jocului și folosește ilustrații procedurale. Mâinile sunt reprezentate stilizat.

JSON v1 păstrează opțional ghidul și legăturile dintre piese. Salvările anterioare continuă să funcționeze fără aceste câmpuri. Relațiile de sprijin blochează demontarea în ordinea greșită. Nu există analiză de rezistență sau simulare de sarcină structurală. Magazia este planul ghidat disponibil. Minigolful rămâne accesibil prin meniul lateral.
