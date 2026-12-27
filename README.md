# Reality Builder 3D · V1.0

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

Aceasta este fotografia prototipului V1.0. Include explorarea proprietății demonstrative, cartea de construcție, magazia ghidată din 19 piese, construcția liberă, minigolful demonstrativ, vizitatorii simpli, salvarea locală și importul GLB. Fotogrammetria, editarea terenului, importul KML/KMZ și simularea avansată rămân neimplementate. Consultă [starea proiectului](PROJECT_STATE.md) pentru limitările fiecărui modul.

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
