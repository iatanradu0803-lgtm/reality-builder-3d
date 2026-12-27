# Reality Builder 3D · V1.0

[English](#english) · [Română](#română)

## English

Reality Builder 3D is a Windows prototype with an in-game interface in Romanian. Explore and edit the 50 × 40 m demo property, build a shed piece by piece, or play three holes of minigolf.

### Getting started

1. Download the Windows x64 portable archive from [Releases](../../releases), extract it, and open **Reality Builder 3D.exe**. Keep the executable and its supporting files together. The original local installation also has a **PORNESTE** shortcut.
2. Select **Lume demonstrativă** (Demo world). You start in first person with mouse look enabled. Move with **WASD**.
3. Press **B** for the construction book, **M** for the minimap, or **Esc** for the side menu. The menu provides camera, environment, simulation, save, and settings options.
4. In minigolf, aim with the mouse, hold the left mouse button to charge the shot, then release to hit the ball. The score is tracked per hole.
5. Press **Ctrl+S** to save. On the next launch, select **Continuă proiectul** (Continue project). From the pause menu, you can export the project, an SVG floor plan, or the cost list. Close the window or select **Ieșire** (Exit) to quit.

### Build the shed

Press **B**, open **Planuri** (Plans), and select **Magazie** (Shed). Aim at clear ground, rotate the footprint with **R** if needed, and left-click to anchor it. Aim at each highlighted piece and click to mount it. Materials are unlimited in the demo. Switch between first and third person from **Esc → Cameră** (Camera) while building.

For free building, choose a piece and finish under **B → Piese** (Parts), then place it in the world. Aim at a mounted piece and press **F** to remove it. If other pieces depend on it, the game tells you which ones to remove first. **Ctrl+Z** undoes an edit.

Minigolf props are under **B → Obiecte** (Objects). While building, use **Esc → Unelte de editare** (Editing tools) to change advanced settings such as the hole number assigned to a selected piece.

For custom models, select **Importă proprietate** (Import property) and choose a self-contained GLB file up to 2.5 MB. Desktop saves are stored locally in the `Date locale` folder next to the executable. Export a project as JSON to transfer it to another computer or migrate from the browser prototype.

The portable build runs offline. Google Maps and OpenStreetMap links open your default browser when selected. Rebuilding from source requires Node.js and internet access to install dependencies. There are no mandatory paid services.

### Published state

This repository is a snapshot of the V1.0 prototype. It includes demo exploration, the illustrated construction book, the guided 19-piece shed, free building, minigolf, simple visitors, local saves, and GLB import. Photogrammetry, terrain editing, KML/KMZ import, and advanced simulation are unimplemented.

| Files | Purpose |
| --- | --- |
| `game.mjs`, `world.mjs`, `model.mjs` | Game loop, procedural scene, and project model |
| `construction.mjs`, `book.mjs` | Piece-by-piece assembly and illustrated construction book |
| `index.html`, `style.css` | Game interface |
| `desktop.cjs`, `desktop-preload.cjs`, `build-desktop.mjs` | Electron app and Windows packaging |
| `PORNESTE.bat`, `INSTALARE.bat`, `DIAGNOSTIC.bat` | Launcher, dependency setup, and diagnostics |
| `package.json`, `package-lock.json` | npm dependencies and pinned versions |
| `server.mjs` and test files | Development server, unit tests, Edge tests, and Windows executable tests |
| `create-icon.ps1`, `reality-builder.ico`, PNG files | App icon and screenshots |
| `LICENSES.md` and included license texts | Third-party library and asset notices |
| `AGENTS.md`, `CHANGELOG.md`, `PROJECT_STATE.md`, `RESEARCH.md`, `TEST_REPORT.md` | Contributor context, technical decisions, limitations, and measured results |

### Build and test on Windows

Run `npm ci`, then `node build-desktop.mjs`. The output is placed in `Aplicatie Windows`. Run `node --test model.test.mjs` for unit tests and `node desktop-test.mjs` to test the packaged executable. npm installs dependencies locally, and personal saves stay on the user's computer.

See the [project status](PROJECT_STATE.md), [research notes](RESEARCH.md), and [test report](TEST_REPORT.md). These documents are available in English and Romanian.

---

## Română

Prototip Windows cu interfață în română. Proprietatea Valea Stejarilor are 50 × 40 m și poate fi explorată, modificată și folosită pentru minigolf.

## Pornire

1. Deschide scurtătura **PORNESTE** cu pictograma jocului sau **Aplicatie Windows/Reality Builder 3D.exe**. Distribuția portabilă include motorul desktop. Păstrează fișierele din Aplicatie Windows împreună.
2. Alege **Lume demonstrativă**. Intri în First Person și mouse-ul controlează imediat privirea. Folosește **WASD** pentru deplasare.
3. Apasă **B** pentru cartea de construcție, **M** pentru minimapă sau **Esc** pentru meniul din stânga. Din meniu alegi camera, mediul, simularea, salvarea și setările.
4. În minigolf, țintește cu mouse-ul. Ține apăsat click stânga pentru putere și eliberează pentru a lovi. Traseul are trei găuri și afișează scorul fiecăreia.
5. Apasă **Ctrl+S** pentru salvare. La redeschidere alege **Continuă proiectul** din aplicația desktop.
6. Apasă **Esc** pentru pauză și exportul proiectului, planului SVG sau al costurilor. Închide fereastra aplicației sau alege **Ieșire** din meniul principal.

## Construiește magazia

Apasă **B**, intră la **Planuri** și alege **Magazie**. Țintește o zonă liberă, rotește conturul cu **R** dacă vrei, apoi fixează-l cu click stânga. Țintește fiecare piesă evidențiată și dă click pentru montare. Cartea îți pune la dispoziție materiale nelimitate. Poți schimba perspectiva din **Esc → Cameră** în timpul lucrului.

Pentru construcție liberă, intră la **B → Piese**, alege elementul și finisajul și așază-l în lume. Ca să demontezi, țintește o piesă montată și apasă **F**. Dacă are piese dependente, jocul îți arată ce trebuie scos înainte. **Ctrl+Z** anulează o modificare și **Ctrl+S** salvează.

Accesoriile de minigolf sunt la **B → Obiecte**. Proprietățile avansate, inclusiv numărul găurii pentru o piesă selectată, sunt la **Esc → Unelte de editare** în modul construcție.

Pentru modele proprii, deschide **Importă proprietate** și selectează un GLB autonom de cel mult 2,5 MB. Salvările desktop sunt locale, în Aplicatie Windows/Date locale. Pentru un proiect din ediția de browser, exportă fișierul JSON din ediția veche și importă-l în aplicația desktop. Păstrează un export JSON pentru a-l muta pe alt calculator.

Distribuția portabilă pornește offline. Legăturile Google Maps și OpenStreetMap deschid browserul implicit numai când le alegi. Reconstruirea distribuției din arhiva cu surse cere Node.js și acces la internet pentru descărcarea dependențelor. Jocul și datele proiectului sunt locale. Cost extern obligatoriu **0 RON**.

Vezi [starea proiectului](PROJECT_STATE.md), [cercetarea](RESEARCH.md) și [raportul de testare](TEST_REPORT.md).

## Starea publicată

Acest repository conține starea prototipului V1.0. Include explorarea proprietății demonstrative, cartea de construcție, magazia ghidată din 19 piese, construcția liberă, minigolful demonstrativ, vizitatorii simpli, salvarea locală și importul GLB. Fotogrammetria, editarea terenului, importul KML/KMZ și simularea avansată rămân neimplementate. Consultă [starea proiectului](PROJECT_STATE.md) pentru limitările fiecărui modul.

### Ce găsești în repository

| Fișiere | Rol |
| --- | --- |
| game.mjs, world.mjs, model.mjs | Bucla de joc, scena procedurală și modelul proiectului |
| construction.mjs, book.mjs | Montajul pe piese și cartea ilustrată |
| index.html, style.css | Interfața jocului |
| desktop.cjs, desktop-preload.cjs, build-desktop.mjs | Aplicația Electron și generarea distribuției Windows |
| PORNESTE.bat, INSTALARE.bat, DIAGNOSTIC.bat | Pornire, instalare și diagnostic |
| package.json, package-lock.json | Versiunile dependențelor reinstalabile prin npm |
| server.mjs și fișierele de test | Server de dezvoltare, teste unitare, Edge și executabil Windows |
| create-icon.ps1, reality-builder.ico, capturile PNG | Pictograma și imagini din prototip |
| LICENSES.md și textele de licență incluse | Proveniența bibliotecilor și a resurselor |
| AGENTS.md, CHANGELOG.md, PROJECT_STATE.md, RESEARCH.md, TEST_REPORT.md | Context pentru contribuții, decizii tehnice și rezultate măsurate |

### Distribuția Windows

Arhiva portabilă se descarcă din [Releases](../../releases). Extrage tot folderul și deschide Reality Builder 3D.exe. Scurtătura locală PORNESTE.lnk depinde de calea de instalare. PORNESTE.bat este inclus în surse.

Dezvoltarea pornește cu npm ci, apoi node build-desktop.mjs. În continuare poți rula node --test model.test.mjs și node desktop-test.mjs. Modulele npm și cache-ul se generează local. Profilurile și salvările personale sunt păstrate pe calculatorul utilizatorului.
