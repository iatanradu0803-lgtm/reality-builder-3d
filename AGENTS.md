# Reality Builder 3D / Instructions for contributors

[English](#english) · [Română](#română)

## English

Keep the prototype in this folder and retain `PORNESTE.bat` as the launcher. Read `PROJECT_STATE.md` before making changes. Scene dimensions use meters, and the game interface is in Romanian.

Keep the application local and free of mandatory costs. Process user models locally. Retain save compatibility or add a versioned migration. Editing must preserve the original property layer.

Run `node --test model.test.mjs`, and run `node browser-test.mjs` for UI or integration changes. Update `PROJECT_STATE.md`, `TEST_REPORT.md`, and `CHANGELOG.md` with verified results.

For desktop changes, rebuild with `node build-desktop.mjs` and run `node desktop-test.mjs`. Preserve user data under `Aplicatie Windows/Date locale` and exclude it from archives.

---

## Română

Păstrează prototipul în acest folder și păstrează PORNESTE.bat ca punct unic de pornire. Citește PROJECT_STATE.md înainte de schimbări. Unitatea scenei este metrul și interfața este în limba română.

Păstrează aplicația locală și gratuită. Modelele utilizatorului sunt procesate local. Menține compatibilitatea formatului de salvare sau adaugă o migrare versionată. Schimbările editorului nu trebuie să suprascrie stratul original.

Rulează node --test model.test.mjs și, pentru schimbări de interfață sau integrare, node browser-test.mjs. Actualizează PROJECT_STATE.md, TEST_REPORT.md și CHANGELOG.md cu rezultatele verificate.
Pentru schimbări desktop, reconstruiește cu node build-desktop.mjs și rulează node desktop-test.mjs. Datele utilizatorului din Aplicatie Windows/Date locale nu se rescriu la build și nu se includ în arhivă.
