# Raport de testare · V1.0 / Test report · V1.0

[English](#english) · [Română](#română)

## English

### Test environment

Windows 10 Pro, Intel Core i5-7400, NVIDIA GeForce GTX 1050 Ti, 8 GB RAM (8,524,664,832 bytes reported), and Node.js 26.15.1. The Edge smoke test used the DevTools Protocol at 1280 × 800. The GPU-enabled run used the GTX 1050 Ti through ANGLE / Direct3D11.

### Browser prototype

- The early unit tests covered the original 38-item catalog, all three holes, the 2,000 m² demo, overlap-aware area estimates, serialization, and invalid save formats.
- Edge verified launching the local server, entering the demo, switching cameras, moving forward, placing an object, changing time, and spawning five visitors.
- Real mouse events advanced minigolf from hole 1 to hole 2. Saving, reloading, and continuing retained the placed object. Screenshots are in `MENIU.png` and `MINIGOLF.png`.
- One GPU-accelerated headless Edge sample reported about **60 FPS (16.7 ms)** at 1280 × 800, with five visitors, shadows, and 109 objects. After hole 1, the HUD reported 20,846 triangles and 368 draw calls. Sustained and cross-resolution benchmarks remain untested.

### Desktop edition and revised controls

- The portable executable opened the demo, saved it, and restored it from a new process. The test confirmed the renderer did not expose Node.js `require` to the interface.
- Desktop pointer lock activated on demo entry without clicking the scene. The test confirmed that turning with the mouse changed the direction of forward movement.
- Edge covered W, D and S, the minimap toggle, all five camera options, and object placement with the Metal finish in first and third person. It also repeated the minigolf shot and hole transition. Headless Edge had rejected pointer lock in an earlier run. The shot test could still run, and the game provides arrow-key aiming.

### Shed acceptance test

Four unit tests passed, including support order for a plan rotated by 90°, overlap detection, and serialization. In the packaged Windows app, the test opened the book with B, anchored the shed, and mounted all 19 pieces through the UI while changing perspective. It checked that a foundation with dependent parts could not be removed, then removed and replaced the roof. All 19 pieces persisted after restarting the app. Screenshots are in `CARTE.png` and `MAGAZIE.png`.

The packaged app reported **60 FPS (16.7 ms)** at 1424 × 861 with 127 objects and no visitors on the GTX 1050 Ti through ANGLE / Direct3D11. This was a short sample after assembly.

### Areas requiring more testing

Player collision configurations, jumping, third-person camera avoidance, gate interaction, general object editing and undo/redo, measurements, GLB import and exports, all golf-piece collisions, completing holes 2 and 3, ball reset, visitor behavior, and running with the connection physically disconnected. Tests exercised camera switching and time controls without judging floor-plan accuracy or lighting visually.

### Reproduce

Run `node --test model.test.mjs` for unit tests. In PowerShell, set `$env:REALITY_TEST_GPU='1'` and run `node browser-test.mjs` for GPU-accelerated Edge. The browser test uses loopback ports 47831 and 47832 and writes screenshots in the project folder. Run `node desktop-test.mjs` after packaging to verify the executable.

---

## Română

### Mediu

Windows 10 Pro, Intel Core i5-7400, NVIDIA GeForce GTX 1050 Ti, 8 GB RAM instalați (8.524.664.832 octeți raportați de Windows). Node 26.15.1. Testul funcțional a rulat în Microsoft Edge prin DevTools Protocol, la 1280 × 800. Rendererul a raportat NVIDIA GTX 1050 Ti prin ANGLE / Direct3D11 când testul a fost configurat pentru GPU.

### Rezultate obținute

- Testele unitare Node au trecut. Acoperă catalogul de 38 de tipuri, cele trei găuri, aria demonstrativă de 2.000 m², calculul ocupării cu suprapunere, serializarea și respingerea formatelor de salvare invalide.
- Testul Edge a pornit serverul local, a deschis meniul, a intrat în demonstrație, a comutat prin toate cele cinci perspective și a verificat deplasarea W.
- A amplasat un obiect prin interfață, a schimbat ora de la miezul nopții la 15:00, a configurat cinci vizitatori și a pornit minigolful. A lansat mingea cu evenimente reale de mouse și a observat după o lovitură trecerea de la gaura 1 la gaura 2.
- A salvat proiectul, a reîncărcat pagina și a deschis salvarea. Obiectul amplasat a fost reținut.
- Capturi efective din testul de browser: MENIU.png și MINIGOLF.png.

### Performanță măsurată

Panoul F3 a indicat circa **60 FPS, 16,7 ms** în minigolf la 1280 × 800, cu cinci vizitatori, umbre active, 109 obiecte și GPU-ul detectat. Eșantionul după trecerea la gaura 2 a raportat 20.846 triunghiuri și 368 apeluri de randare. Aceasta este o măsurare scurtă în Edge headless accelerat hardware. Lipsesc măsurători susținute și comparații 720p/900p/1080p.

### Implementat, fără verificare completă

Privirea cu mouse-ul într-o fereastră vizibilă, coliziunile jucătorului în toate configurațiile, săritura, evitarea obstacolelor de către camera third-person, deschiderea porții, rotirea și mutarea obiectelor, ștergerea, Undo/Redo, măsurarea din interfață, importul GLB, exporturile, coliziunile tuturor pieselor de golf, finalizarea găurilor 2 și 3, resetarea mingii, parcursul NPC și funcționarea cu conexiunea fizic deconectată. Testul a verificat comutarea perspectivei către plan și schimbarea valorii orei, fără evaluare vizuală automată a preciziei planului sau a iluminatului.

Capturarea mouse-ului a fost refuzată în Edge headless. Controlul direcției pentru minigolf include și săgețile, iar lansarea prin click a trecut testul fără capturare.

### Reproducere

Rulează `node --test model.test.mjs` pentru testele unitare. În PowerShell, setează `$env:REALITY_TEST_GPU='1'` și rulează `node browser-test.mjs` pentru Edge accelerat hardware. Testul utilizează porturile loopback 47831 și 47832 și generează capturile în folderul aplicației.
### Ediția desktop

node desktop-test.mjs a trecut pe Windows. A lansat executabilul portabil, a deschis lumea demonstrativă și a salvat proiectul. A închis aplicația din meniu și a pornit un proces nou, care a regăsit proiectul prin Continuă proiectul. A verificat și că rendererul nu expune require către interfață.

### Comenzi revizuite

- Executabilul a capturat mouse-ul la intrarea în demonstrație, fără click în scenă. Mișcarea mouse-ului spre dreapta urmată de W a schimbat direcția deplasării. Au trecut și salvarea între procese și ieșirea din meniu.
- În Edge au trecut direcțiile W, D și S, afișarea și închiderea minimapei, selectarea celor cinci camere din meniul lateral și amplasarea cu finisaj Metal în First Person și Third Person.
- A trecut lansarea mingii și trecerea la gaura a doua. Panoul a afișat 60 FPS într-un eșantion la 1280 × 800 pe GTX 1050 Ti.

### Acceptare · montajul magaziei

Au trecut patru teste unitare, inclusiv ordinea și suporturile unui plan rotit la 90°, verificarea suprapunerilor și serializarea. În executabilul Windows, testul a deschis cartea cu B, a fixat planul pe teren și a montat 19 piese manual prin interfață, cu schimbarea perspectivei la jumătatea lucrării. A verificat blocarea demontării unei fundații, demontarea și remontarea acoperișului și păstrarea celor 19 piese după repornirea procesului. Capturi: CARTE.png și MAGAZIE.png.

Pe NVIDIA GTX 1050 Ti prin ANGLE / Direct3D11, panoul de diagnostic al executabilului a indicat 60 FPS (16,7 ms) la 1424 × 861, cu 127 obiecte și fără vizitatori. Măsurarea este un eșantion după montaj, nu un benchmark susținut. Regresia în Edge a confirmat plasarea liberă în ambele perspective, camerele, minimapa și trecerea la gaura a doua de minigolf.
