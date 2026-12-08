# Bionik-Regalhalter Studio & 3D-Skulptur-Generator (v2.3)

![Bionischer Regalhalter v2.1 Preview](preview.png)

Parametrisches 3D-CAD-Projekt als **100 % offline-fähige Web-App / PWA** sowie **native Desktop-App (Windows, Linux, macOS)** mit **multi-threaded Rust-3D-SDF-Kern** (`src-tauri/`): weich geglättete, organische Längsrinnen (Hohlkehlen) ohne Voronoi-Knicke, verstärkte untere Druckstrebe, kontinuierliche 3D-Z-Aufweitung, G2-Wurzelübergänge sowie direkter **`.STL`- und `.3MF`-Export**.

![4-Ansichten Kontrollrender](control_4view.png)

---

## Neu in Version 2.3 (Native Desktop-App für Win / Linux / macOS)

* **Tauri v2 + Rust-3D-Backend (`src-tauri/`):**
  * 1:1-Portierung der bionischen 3D-SDF- & Marching-Cubes-Engine (`bionic_core.rs`, `mesh_gen.rs`) in speichersicheres, mit **`rayon` parallelisiertes Rust**.
  * Nutzt alle CPU-Kerne für den hochauflösenden `.STL`- & `.3MF`-Export (`0,48 mm` + 10× Taubin-Glättung) inklusive Wasserdichtigkeits-Check (`Watertight`, `0` offene Kanten) und nativem OS-Speichern-Dialog (`tauri-plugin-dialog`).
* **Cross-Platform CI/CD via GitHub Actions:**
  * Automatische Builds über [`.github/workflows/build-desktop.yml`](.github/workflows/build-desktop.yml) für:
    * **Windows** (x64 `.msi` & `.exe` Setup)
    * **Linux** (x64 `.AppImage` & `.deb`)
    * **macOS** (Apple Silicon ARM64 `.dmg` & Intel x64 `.dmg`)
* **Einheitliches gehärtetes Frontend (Web + Desktop):**
  * Automatische Erkennung (`window.__TAURI__`), strikte CSP ohne externe CDNs, 0 `innerHTML`, 7 Sprachen (`DE, EN, ES, FR, PT, ZH, JA`).

---

## Nutzung & Installation

### A) Web-App / PWA (sofort auf jedem OS, ohne Installation)
1. **Lokal per Doppelklick:** [`index.html`](index.html) direkt im Browser öffnen (`file://`).
2. **Als PWA installieren:** Ordner über HTTPS (z. B. GitHub Pages) oder `localhost` öffnen und im Browser *„App installieren“* wählen.

### B) Native Desktop-App (Windows, Linux, macOS)
- **Über GitHub Actions (empfohlen):** Unter *Actions → Build Desktop Installers (Windows, Linux, macOS)* den Workflow manuell starten (*Run workflow*) oder ein Git-Tag (z. B. `v2.3.0`) pushen. Die fertigen Installer stehen danach direkt als Workflow-Artefakte bzw. Release-Draft zum Download bereit.
- **Lokal selbst bauen** *(erfordert [Rust](https://rustup.rs/), Tauri CLI `cargo install tauri-cli@^2` und auf Windows WebView2/MSVC bzw. auf Linux `libwebkit2gtk-4.1-dev`)*:
  ```bash
  cargo test --manifest-path src-tauri/Cargo.toml
  cargo tauri build
  ```

---

## Enthaltene Dateien

* **`index.html`, `styles.css`, `mesh-core.js`, `app.js`, `manifest.webmanifest`, `sw.js`, `icon.svg`** – Gehärtete **7-sprachige Offline-Web-App / PWA** mit Echtzeit-WebGL-Vorschau, Plattenmaterial-Datenbank, Slicer-Empfehlungen und Web-Worker-/Tauri-Export für `.STL` & `.3MF`.
* **`src-tauri/`** – Native **Tauri-v2-Desktop-App** (`Cargo.toml`, `tauri.conf.json`, `capabilities/default.json`, `icons/`, `dist/`, `src/bionic_core.rs`, `src/mesh_gen.rs`, `src/lib.rs`, `src/main.rs`).
* **`.github/workflows/build-desktop.yml`** – GitHub-Actions-Matrix-Build inkl. Rust-Unit-Tests für Windows, Linux & macOS.
* **`BionicCore.cs`, `MeshGenerator3D.cs`, `Erzeuge-STL.ps1`** – Windows-PowerShell-/C#-Batch-Generator.
* **`LICENSE` & `SECURITY.md`** – MIT-Lizenz inkl. Statik-Haftungsausschluss und Sicherheitsrichtlinie.
* **Fertige 3D-Druck-Modelle (`100 %` wasserdicht):**
  * `bionischer_regalhalter.stl` & `bionischer_regalhalter.3mf` (`300 × 205 × 30 mm`, `645.740` Dreiecke, `294,8 cm³`)
  * `bionischer_regalhalter_300mm_50kg.stl` & `bionischer_regalhalter_250mm_35kg.stl`
