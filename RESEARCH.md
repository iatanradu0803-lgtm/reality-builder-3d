# Cercetare și alegerea arhitecturii / Research and architecture decisions

[English](#english) · [Română](#română)

## English

The GitHub projects below were compared by subsystem, license, and integration cost. Driver and GPU compatibility require hardware testing. This is a snapshot of the evaluation. The prototype bundles Three.js and Rapier. Other candidates remain references.

| Candidate | Source license | Features and integration trade-offs |
| --- | --- | --- |
| [Pascal Editor](https://github.com/pascalorg/editor) | MIT for code packages, separate asset terms | WebGPU architectural editor using React Three Fiber. Useful as a scene and layer reference. Adapting the game flow and checking bundled assets would take time. |
| [Three.js](https://github.com/mrdoob/three.js) | MIT | Rendering, cameras, shadows, raycasting, and GLTFLoader. Selected for WebGL2 rendering. The app supplies its own editor and simulation loop. Instancing and fewer draw calls remain relevant. |
| [Godot](https://github.com/godotengine/godot) | MIT | Full engine with physics, animation, navigation, a Compatibility renderer, and Windows export. Requires editor, export templates, and a separate pipeline. |
| [CesiumJS](https://github.com/CesiumGS/cesium) | Apache-2.0 | Globe, 3D Tiles, and geographic coordinates. Useful for GIS. Provider data has separate terms and a globe exceeds the initial parcel scope. |
| [Meshroom](https://github.com/alicevision/Meshroom) | MPL-2.0 | AliceVision-based reconstruction. Dense steps may require CUDA, compatible drivers and VRAM, and testing with real image sets. |
| [COLMAP](https://github.com/colmap/colmap) | BSD-3-Clause, with separately licensed dependencies | SfM/MVS, camera recovery, and point clouds. Some steps support CPU processing. Dense reconstruction calls for GPU, memory, and calibration tests. |
| [OpenDroneMap](https://github.com/OpenDroneMap/ODM) | AGPL-3.0 | Drone imagery, DEM, orthophotos, and meshes. Docker and optional GPU support increase installation cost. Review license obligations before integration. |
| [Rapier](https://github.com/dimforge/rapier) | Apache-2.0 | Rigid bodies, CCD, shape casts, and character controls via Rust and WASM. Selected for local physics. The app is responsible for collider design and ball tuning. |
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber) | MIT | Declarative Three.js rendering in React. The prototype uses direct DOM and game input, so it avoids an additional UI dependency. |
| [Drei](https://github.com/pmndrs/drei) | MIT | Helpers for cameras, loading, and React Three Fiber components. The current camera and import implementation does not depend on it. |
| [OpenCV](https://github.com/opencv/opencv) | Apache-2.0 for current versions | Blur checks, features, camera estimation, and frame processing. Useful for filtering in a future local pipeline. |
| [Blender](https://github.com/blender/blender) | GPL-3.0-or-later | External modeling, mesh reduction, rigging, materials, and glTF conversion. Automation would require a pinned version and an add-on license review. |

V1 uses one renderer with **Three.js and Rapier**. Both are loaded locally through JavaScript and WASM. Godot remains a desktop-engine candidate, and Pascal Editor remains a design reference for scenes and layers.

### Complementary components

- Leaflet (BSD-2-Clause) can display 2D maps and MapLibre GL JS (BSD-3-Clause) can display vector maps. Data provider terms apply separately. Bulk offline downloading is prohibited on the standard OpenStreetMap tile server. [Leaflet](https://github.com/Leaflet/Leaflet) · [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) · [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/)
- OpenAerialMap provides aerial images with variable coverage and dataset-specific terms. Copernicus DEM can provide regional elevation context. User-supplied georeferenced media can be processed locally. [OpenAerialMap](https://openaerialmap.org/) · [Copernicus DEM](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)
- Google Maps URLs provide search links. KML is a candidate for exchanging boundaries and opening them in Google Earth. [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) · [KML documentation](https://developers.google.com/kml/documentation/)
- FFmpeg can extract frames under LGPL or GPL depending on the build. OpenCV can filter frames before COLMAP, and GLB provides a handoff to the simulator. [FFmpeg](https://github.com/FFmpeg/FFmpeg)
- Recast Navigation JS, MeshWalk, and SunCalc are candidates for navigation, character control, and solar position. The prototype reuses Rapier collisions between exploration and minigolf. [Recast Navigation JS](https://github.com/isaac-mason/recast-navigation-js) · [MeshWalk](https://github.com/yomotsu/meshwalk) · [SunCalc](https://github.com/mourner/suncalc)
- The prototype uses its own procedural models and materials. Check each asset's license before adding it. [Poly Haven](https://polyhaven.com/license) · [ambientCG](https://docs.ambientcg.com/license/) · [Kenney](https://kenney.nl/assets) · [Quaternius](https://quaternius.com/)

---

## Română

Am comparat proiectele pe GitHub după subsistem, licență și cost de integrare. Compatibilitatea cu placa video țintă necesită verificare pe hardware. Activitatea upstream și licențele se pot schimba. Niciun candidat suplimentar din tabel nu este distribuit cu prototipul.

| Candidat | Licența sursei | Funcții și dependențe relevante | Integrare și risc |
|---|---|---|---|
| [Pascal Editor](https://github.com/pascalorg/editor) | MIT pentru pachetele de cod. Resursele au condiții separate. | Editor de arhitectură și scenă, React Three Fiber, WebGPU, pachete modulare. | Ar accelera editarea arhitecturală. Portarea fluxului de joc, reducerea pachetelor și verificarea resurselor ar costa timp. Suportul WebGPU depinde de browser și driver. |
| [Three.js](https://github.com/mrdoob/three.js) | MIT | Renderer, camere, umbre, raycasting și GLTFLoader, fără framework UI obligatoriu. | Alegerea de randare WebGL2. Editorul și bucla simulării se implementează în proiect. Instancing și diminuarea draw calls rămân relevante. |
| [Godot](https://github.com/godotengine/godot) | MIT | Motor complet, fizică, animație, navigație, export Windows, renderer Compatibility. | Candidat bun pentru desktop. Cere editorul, template-uri de export și un pipeline desktop separat. |
| [CesiumJS](https://github.com/CesiumGS/cesium) | Apache-2.0 | Glob, 3D Tiles și coordonate, WebGL și furnizori externi. | Util la scară GIS. Sursele de date au termeni proprii. Un glob complet nu este necesar în parcela inițială. |
| [Meshroom](https://github.com/alicevision/Meshroom) | MPL-2.0 | Grafic de procesare și reconstrucție prin AliceVision. Etapele dense pot depinde de CUDA. | Necesită test cu driver, VRAM, seturi foto reale și măsurarea duratei; nu este instalat. |
| [COLMAP](https://github.com/colmap/colmap) | BSD-3-Clause, cu dependențe licențiate separat | SfM/MVS, import imagini, camere și nori de puncte. CPU pentru etape compatibile, CUDA disponibil pentru etape GPU. | Candidat pentru proces local ulterior. Segmentele dense necesită verificări de driver, GPU, memorie și calibrare. |
| [ODM](https://github.com/OpenDroneMap/ODM) | AGPL-3.0 | Pipeline aerian, DEM, ortofoto și mesh. Distribuții Docker și opțiuni GPU. | Bun pentru dronă. Containerul și resursele suplimentare cresc costul de instalare. Verifică obligațiile AGPL înainte de integrare. |
| [Rapier](https://github.com/dimforge/rapier) | Apache-2.0 | Fizică rigidă, CCD, shape casts și controler de personaj. Rust și distribuție WASM pentru browser. | Alegerea de fizică. Funcționează local. Contururile coliziunilor și calibrarea mingii rămân responsabilitatea aplicației. |
| [React Three Fiber](https://github.com/pmndrs/react-three-fiber) | MIT | Renderer declarativ React pentru Three.js. | Ajută la integrarea unui UI React. Prototipul folosește intrări de joc și DOM direct, deci React ar adăuga dependențe. |
| [Drei](https://github.com/pmndrs/drei) | MIT | Camere, încărcare și componente pentru React Three Fiber. | Util în stack React. Nu este necesar pentru camerele și importul curent. |
| [OpenCV](https://github.com/opencv/opencv) | Apache-2.0 pentru versiunile actuale | Blur, trăsături, estimare cameră, procesare cadre. | Util pentru prefiltrare. Cere un proces local separat și testarea formatelor. |
| [Blender](https://github.com/blender/blender) | GPL-3.0-or-later | Modelare, reducere mesh, rig, materiale, conversie glTF. | Bun ca program extern de pregătire a modelelor. Automatizarea cu Blender necesită versiune fixată și evaluarea licențelor addonurilor. |

Pentru V1 am ales **Three.js + Rapier**, cu un singur renderer. Motorul folosește module JavaScript și WASM din două pachete locale. Licențele MIT și Apache-2.0 permit redistribuția comercială în condițiile lor. Pentru candidatul Godot, rendererul Compatibility și formatul executabil Windows devin relevante dacă produsul trece la distribuție desktop. Pascal rămâne un reper pentru organizarea scenelor și straturilor.

### Componente complementare

- [Leaflet](https://github.com/Leaflet/Leaflet) (BSD-2-Clause) pentru hartă 2D simplă, [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) (BSD-3-Clause) pentru hărți vectoriale. Furnizorul datelor se licențiază separat. [Politica de dale OpenStreetMap](https://operations.osmfoundation.org/policies/tiles/) interzice predescărcarea în masă pentru offline de pe serverul standard.
- [OpenAerialMap](https://openaerialmap.org/) pentru imagini aeriene, cu acoperire variabilă și verificarea licenței fiecărui set. [Copernicus DEM](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) poate furniza context de relief regional. Media georeferențiată proprie poate fi interpretată local.
- [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) oferă legături de căutare. [KML](https://developers.google.com/kml/documentation/) este candidat pentru schimb local de contururi și deschidere în Google Earth. Linkurile și importul permis sunt abordările potrivite pentru date Google.
- [FFmpeg](https://github.com/FFmpeg/FFmpeg) pentru extragere cadre, cu LGPL sau GPL în funcție de distribuție. OpenCV poate filtra cadrele înaintea COLMAP. Exportul GLB permite testarea fluxului separat de simulator.
- [Recast Navigation JS](https://github.com/isaac-mason/recast-navigation-js) pentru NavMesh, [MeshWalk](https://github.com/yomotsu/meshwalk) pentru control de personaj și [SunCalc](https://github.com/mourner/suncalc) pentru poziție solară. Pentru deplasarea și golful inițiale, Rapier permite utilizarea coliziunilor aceleiași proprietăți.
- [Poly Haven](https://polyhaven.com/license), [ambientCG](https://docs.ambientcg.com/license/), [Kenney](https://kenney.nl/assets) și [Quaternius](https://quaternius.com/) sunt surse candidate pentru texturi și modele. Verifică licența setului individual înainte de includere. Prototipul folosește modele și materiale procedurale proprii.
