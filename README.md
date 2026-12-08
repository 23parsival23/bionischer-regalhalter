# Bionik-Regalhalter Studio & 3D-Skulptur-Generator (v2.4)

![Bionischer Regalhalter v2.4 Preview](preview.png)

Parametrisches 3D-CAD-Projekt als **100 % offline-fähige Web-App / PWA** sowie **native Desktop-App (Windows, Linux, macOS)** mit **multi-threaded Rust-3D-SDF-Kern** (`src-tauri/`): weich geglättete, organische Längsrinnen (Hohlkehlen), verbreiterter **50-mm-Befestigungsflansch** (weich auf 30 mm verjüngt), **werkzeugfrei zugängliche 3+3 Senkbohrungen (`±15 mm`)** mit **variablen, nicht-mitskalierenden Schraubengrößen** sowie direkter **`.STL`- und `.3MF`-Export**.

![4-Ansichten Kontrollrender v2.4](control_4view.png)

---

## Neu in Version 2.4 (Werkzeugfreie Montage & variable feste Schraubenmaße)

* **Verbreiterter 50-mm-Befestigungsflansch (weich verjüngt auf 30 mm):**
  * Oberer Wandflansch und hinterer Regalflansch verbreitern sich symmetrisch auf **`50 mm`** (bzw. skalierend `≥ 48 mm`) und verjüngen sich organisch bis auf `30 mm` an der unteren Zunge bzw. vorderen Regalspitze.
* **Frei zugängliches 3+3 Bohrbild (`±15 mm` Seitenversatz):**
  * **Wandflansch:** **2× oben seitlich (`±15 mm` neben dem Mittelsteg)** + **1× unten mittig** – gerades Ansetzen von Akkuschrauber / Bithalter ohne Steg-Kollision und komplett ohne Kippeln (1 symmetrische Datei für links & rechts).
  * **Regalflansch:** **2× hinten seitlich (`±15 mm`)** + **1× vorn mittig**.
* **Variable, absolut fixe Schraubengrößen (skalieren NICHT mit dem Halter):**
  * Wählbare **Wandschraube** (`Ø 3,0–6,0 mm`, Standard **`4,0 mm`**) und **Holzschraube** (`Ø 2,5–5,0 mm`, Standard **`2,5 mm`**) behalten unabhängig von der Haltertiefe stets ihre exakten Millimeter-Bohrungs- und Senkdurchmesser.

---

## Nutzung & Installation

### A) Web-App / PWA (sofort auf jedem OS, ohne Installation)
1. **Lokal per Doppelklick:** [`index.html`](index.html) direkt im Browser öffnen (`file://`).
2. **Als PWA installieren:** Ordner über HTTPS (z. B. GitHub Pages) oder `localhost` öffnen und im Browser *„App installieren“* wählen.

### B) Native Desktop-App (Windows, Linux, macOS)
- **Über GitHub Actions:** Unter *Actions → Build Desktop Installers (Windows, Linux, macOS)* den Workflow manuell starten (*Run workflow*) oder ein Git-Tag (z. B. `v2.4.0`) pushen.
- **Lokal selbst bauen** *(erfordert [Rust](https://rustup.rs/), `cargo install tauri-cli@^2`)*:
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
* **Fertiges Referenz-Modell (`100 %` wasserdicht):**
  * `bionischer_regalhalter.stl` & `bionischer_regalhalter.3mf` (`300 × 205 × 50/30 mm`, `614.536` Dreiecke, `293,0 cm³`, `Watertight=True (bnd=0, nm=0)`, Wand `4,0 mm`, Regal `2,5 mm`).
