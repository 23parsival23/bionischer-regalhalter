# Bionik-Regalhalter Studio & 3D-Skulptur-Generator (v2.2)

![Bionischer Regalhalter v2.1 Preview](preview.png)

Parametrisches 3D-CAD-Projekt und **100 % offline-fähige Web-App / PWA** für den **bionischen Schwerlast-Regalhalter**: weich geglättete, organische Längsrinnen (Hohlkehlen) ohne Voronoi-Knicke, verstärkte untere Druckstrebe, kontinuierliche 3D-Z-Aufweitung, G2-Wurzelübergänge sowie direkter **`.STL`- und `.3MF`-Export** im Browser (Windows, Linux, macOS & mobil).

![4-Ansichten Kontrollrender](control_4view.png)

---

## Neu in Version 2.2 (Sicherheits-Härtung & Offline-PWA)

* **100 % Offline & DSGVO-konform:** Externes CDN-Skript vollständig entfernt; alle Styles (`styles.css`), Skripte (`mesh-core.js`, `app.js`) und Icons (`icon.svg`) liegen lokal im Projekt (`0` externe Requests).
* **Strikte Content Security Policy (CSP) & DOM-Härtung:** Keine Inline-Skripte, keine Inline-Styles, kein `innerHTML` / `eval` – reiner Aufbau aller Tabellen und Status-Anzeigen über sichere DOM-APIs (`textContent`, `replaceChildren`, `<progress>`).
* **Nicht-blockierender Web Worker & Browser-`.3MF`-Export:** Hochauflösende **`.STL`**- und **`.3MF`**-Dateien werden im Hintergrund in einem Web Worker erzeugt, sodass die 3D-Vorschau flüssig bleibt.
* **Speicher- & Eingabeschutz (DoS-Schutz):** Strikte Ober-/Untergrenzen (`clampNum`, `[ValidateRange]`, C#-Clamps) sowie hartes Voxel-Budget (`45 Mio.` im Browser, `65 Mio.` im C#-Generator) und Ausgabepfad-Prüfung (`ValidateOutputPath`).
* **Installierbare PWA (Win / Linux / macOS):** Über `manifest.webmanifest` + Service Worker (`sw.js`) auf GitHub Pages oder lokalem HTTPS/Localhost als eigenständige App installierbar; per Doppelklick auf `index.html` weiterhin direkt im Browser nutzbar.
* **Rechtliche Absicherung:** MIT-Lizenz (`LICENSE`), Sicherheitsrichtlinie (`SECURITY.md`) und 7-sprachiger Statik-/Haftungshinweis direkt in der Oberfläche.

---

## Web-App starten (Windows, Linux & macOS)

1. **Sofort lokal (ohne Installation):** Doppelklick auf [`index.html`](index.html) – läuft im Browser direkt von Festplatte (`file://`).
2. **Als PWA / Desktop-Web-App:** Ordner über einen lokalen Webserver (z. B. `npx serve .` oder `python -m http.server`) bzw. über **GitHub Pages** öffnen und im Browser auf *„App installieren“* klicken.

---

## Enthaltene Dateien

* **`index.html`, `styles.css`, `mesh-core.js`, `app.js`** – Gehärtetes **7-sprachiges Bionik-Regalhalter Studio** (`DE, EN, ES, FR, PT, ZH, JA`) mit Echtzeit-WebGL-Vorschau, Plattenmaterial-Datenbank (`Custom Material`), dynamischen Slicer-Empfehlungen, Traglastvergleich und Web-Worker-Export für `.STL` & `.3MF`.
* **`manifest.webmanifest`, `sw.js`, `icon.svg`** – Offline-fähige Progressive Web App (PWA).
* **`BionicCore.cs` & `MeshGenerator3D.cs`** – Paralleler C#-3D-SDF-Kern mit 2-Pass-Gaussian-Smoothing auf dem Medialfeld, Marching Cubes, 10× Taubin-Glättung, Voxel-Budget-Prüfung, Pfadvalidierung, nativem `.stl`- & `.3mf`-Export sowie 4-Ansichten-Studio-Renderer.
* **`Erzeuge-STL.ps1`** – Parametrischer PowerShell-Generator mit `[ValidateRange]`-Prüfung:
  ```powershell
  .\Erzeuge-STL.ps1 -RegaltiefeMm 300 -TraglastKg 50 -AnzahlHalter 2
  ```
* **`LICENSE` & `SECURITY.md`** – MIT-Lizenz inkl. Statik-Haftungsausschluss und Sicherheitsdokumentation.
* **Fertige 3D-Druck-Modelle (`100 %` wasserdicht):**
  * `bionischer_regalhalter.stl` & `bionischer_regalhalter.3mf` (`300 × 205 × 30 mm`, `645.740` Dreiecke, `294,8 cm³`, `Watertight=True (bnd=0, nm=0)`)
  * `bionischer_regalhalter_300mm_50kg.stl` (`300 × 205 × 30 mm`)
  * `bionischer_regalhalter_250mm_35kg.stl` (`250 × 171 × 26 mm`)

---

## Roadmap Desktop-App (Phase 2)

Für native Desktop-Pakete ohne Browser-Sandbox ist als nächster Ausbauschritt eine **Tauri-v2-App** (vorhandene HTML/CSS/JS-UI + nativer, speichersicherer **Rust-SDF-Kern** mit GitHub-Actions-Builds für `.msi`/`.exe`, `.dmg` und `.AppImage`/`.deb`) vorgesehen.
