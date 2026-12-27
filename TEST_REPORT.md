# Raport de testare · V1.0

## Mediu

Windows 10 Pro, Intel Core i5-7400, NVIDIA GeForce GTX 1050 Ti, 8 GB RAM instalați (8.524.664.832 octeți raportați de Windows). Node 26.15.1. Testul funcțional a rulat în Microsoft Edge prin DevTools Protocol, la 1280 × 800. Rendererul a raportat NVIDIA GTX 1050 Ti prin ANGLE / Direct3D11 când testul a fost configurat pentru GPU.

## Rezultate obținute

- Testele unitare Node au trecut. Acoperă catalogul de 38 de tipuri, cele trei găuri, aria demonstrativă de 2.000 m², calculul ocupării cu suprapunere, serializarea și respingerea formatelor de salvare invalide.
- Testul Edge a pornit serverul local, a deschis meniul, a intrat în demonstrație, a comutat prin toate cele cinci perspective și a verificat deplasarea W.
- A amplasat un obiect prin interfață, a schimbat ora de la miezul nopții la 15:00, a configurat cinci vizitatori și a pornit minigolful. A lansat mingea cu evenimente reale de mouse și a observat după o lovitură trecerea de la gaura 1 la gaura 2.
- A salvat proiectul, a reîncărcat pagina și a deschis salvarea. Obiectul amplasat a fost reținut.
- Capturi efective din testul de browser: MENIU.png și MINIGOLF.png.

## Performanță măsurată

Panoul F3 a indicat circa **60 FPS, 16,7 ms** în minigolf la 1280 × 800, cu cinci vizitatori, umbre active, 109 obiecte și GPU-ul detectat. Eșantionul după trecerea la gaura 2 a raportat 20.846 triunghiuri și 368 apeluri de randare. Aceasta este o măsurare scurtă în Edge headless accelerat hardware. Lipsesc măsurători susținute și comparații 720p/900p/1080p.

## Implementat, fără verificare completă

Privirea cu mouse-ul într-o fereastră vizibilă, coliziunile jucătorului în toate configurațiile, săritura, evitarea obstacolelor de către camera third-person, deschiderea porții, rotirea și mutarea obiectelor, ștergerea, Undo/Redo, măsurarea din interfață, importul GLB, exporturile, coliziunile tuturor pieselor de golf, finalizarea găurilor 2 și 3, resetarea mingii, parcursul NPC și funcționarea cu conexiunea fizic deconectată. Testul a verificat comutarea perspectivei către plan și schimbarea valorii orei, fără evaluare vizuală automată a preciziei planului sau a iluminatului.

Capturarea mouse-ului a fost refuzată în Edge headless. Controlul direcției pentru minigolf include și săgețile, iar lansarea prin click a trecut testul fără capturare.

## Reproducere

Rulează `node --test model.test.mjs` pentru testele unitare. În PowerShell, setează `$env:REALITY_TEST_GPU='1'` și rulează `node browser-test.mjs` pentru Edge accelerat hardware. Testul utilizează porturile loopback 47831 și 47832 și generează capturile în folderul aplicației.
## Ediția desktop

node desktop-test.mjs a trecut pe Windows. A lansat executabilul portabil, a deschis lumea demonstrativă și a salvat proiectul. A închis aplicația din meniu și a pornit un proces nou, care a regăsit proiectul prin Continuă proiectul. A verificat și că rendererul nu expune require către interfață.

## Comenzi revizuite

- Executabilul a capturat mouse-ul la intrarea în demonstrație, fără click în scenă. Mișcarea mouse-ului spre dreapta urmată de W a schimbat direcția deplasării. Au trecut și salvarea între procese și ieșirea din meniu.
- În Edge au trecut direcțiile W, D și S, afișarea și închiderea minimapei, selectarea celor cinci camere din meniul lateral și amplasarea cu finisaj Metal în First Person și Third Person.
- A trecut lansarea mingii și trecerea la gaura a doua. Panoul a afișat 60 FPS într-un eșantion la 1280 × 800 pe GTX 1050 Ti.

## Acceptare · montajul magaziei

Au trecut patru teste unitare, inclusiv ordinea și suporturile unui plan rotit la 90°, verificarea suprapunerilor și serializarea. În executabilul Windows, testul a deschis cartea cu B, a fixat planul pe teren și a montat 19 piese manual prin interfață, cu schimbarea perspectivei la jumătatea lucrării. A verificat blocarea demontării unei fundații, demontarea și remontarea acoperișului și păstrarea celor 19 piese după repornirea procesului. Capturi: CARTE.png și MAGAZIE.png.

Pe NVIDIA GTX 1050 Ti prin ANGLE / Direct3D11, panoul de diagnostic al executabilului a indicat 60 FPS (16,7 ms) la 1424 × 861, cu 127 obiecte și fără vizitatori. Măsurarea este un eșantion după montaj, nu un benchmark susținut. Regresia în Edge a confirmat plasarea liberă în ambele perspective, camerele, minimapa și trecerea la gaura a doua de minigolf.
