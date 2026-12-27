# Reality Builder 3D

Păstrează prototipul în acest folder și păstrează PORNESTE.bat ca punct unic de pornire. Citește PROJECT_STATE.md înainte de schimbări. Unitatea scenei este metrul și interfața este în limba română.

Păstrează aplicația locală și gratuită. Modelele utilizatorului sunt procesate local. Menține compatibilitatea formatului de salvare sau adaugă o migrare versionată. Schimbările editorului nu trebuie să suprascrie stratul original.

Rulează node --test model.test.mjs și, pentru schimbări de interfață sau integrare, node browser-test.mjs. Actualizează PROJECT_STATE.md, TEST_REPORT.md și CHANGELOG.md cu rezultatele verificate.
Pentru schimbări desktop, reconstruiește cu node build-desktop.mjs și rulează node desktop-test.mjs. Datele utilizatorului din Aplicatie Windows/Date locale nu se rescriu la build și nu se includ în arhivă.
