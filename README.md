# Bionik-Regalhalter Studio & 3D-Skulptur-Generator (v2.5)

![Bionischer Regalhalter v2.5 Preview](preview.png)

Parametrisches 3D-CAD-Projekt als **100 % offline-fähige Web-App / PWA** sowie **native Desktop-App (Windows, Linux, macOS)** mit **multi-threaded Rust-3D-SDF-Kern** (`src-tauri/`): weich geglättete, organische Längsrinnen (Hohlkehlen), **asymmetrisch versetzte bionische Rippenstruktur auf durchgehendem `42 mm`-Flansch**, **3 frei zugängliche Wand-Senkbohrungen in vertikaler Linie neben dem Steg**, **Links/Rechts-Spiegelung (`L`/`R`)**, **variable, nicht-mitskalierende Schraubengrößen** sowie direkter **`.STL`- und `.3MF`-Export**.

![4-Ansichten Kontrollrender v2.5](control_4view.png)

---

## Neu in Version 2.5 (Asymmetrischer Offset-Flansch exakt nach Referenzfoto)

* **Asymmetrisch versetzte bionische Struktur auf durchgehendem `42 mm`-Flansch:**
  * Die bionische Fachwerk-Struktur sitzt seitlich versetzt nahe der einen Flanschkante (`Z ≈ 10,2 mm`), sodass über die gesamte Höhe des Wandflansches (und entlang der Regalauflage) ein **~22 mm breiter, komplett freier Schraubstreifen** entsteht.
* **3+2 werkzeugfrei zugängliche Senkbohrungen:**
  * **Wandflansch (`3×` in gerader Linie NEBEN der Struktur):** oben (`166 mm`), Mitte (`108 mm`) und unten (`18 mm`) komplett seitlich neben Steg und Bogenfuß – kein Loch unter der Struktur, volle Freiheit für jeden Akkuschrauber.
  * **Regalflansch (`2×`):** hinten seitlich neben dem Steg (`X = 52 mm`) + vorne an der Spitze (`X = 274 mm`).
* **Links / Rechts-Spiegelung (`L`/`R`):**
  * Im UI per Auswahlfeld **„Ausrichtung (L/R)“** (bzw. per `-SpiegelnRechts` im PowerShell-Skript) sofort als linker oder spiegelbildlicher rechter Halter exportierbar.
* **Variable, absolut fixe Schraubengrößen (skalieren NICHT mit dem Halter):**
  * **Wandschraube** (`Ø 3,0–6,0 mm`, Standard **`4,0 mm`**) und **Holzschraube** (`Ø 2,5–5,0 mm`, Standard **`2,5 mm`**) behalten unabhängig von der Haltertiefe stets ihre exakten Millimeter-Maße.

---

## Nutzung & Installation

### A) Web-App / PWA (sofort auf jedem OS, ohne Installation)
1. **Lokal per Doppelklick:** [`index.html`](index.html) direkt im Browser öffnen (`file://`).
2. **Als PWA installieren:** Ordner über HTTPS (z. B. GitHub Pages) oder `localhost` öffnen und im Browser *„App installieren“* wählen.

### B) Native Desktop-App (Windows, Linux, macOS)
- **Über GitHub Actions:** Unter *Actions → Build Desktop Installers (Windows, Linux, macOS)* den Workflow manuell starten (*Run workflow*) oder ein Git-Tag (z. B. `v2.5.0`) pushen.
- **Lokal selbst bauen** *(erfordert [Rust](https://rustup.rs/), `cargo install tauri-cli@^2`)*:
  ```bash
  cargo test --manifest-path src-tauri/Cargo.toml
  cargo tauri build
  ```

---

## Enthaltene Dateien

* **`index.html`, `styles.css`, `mesh-core.js`, `app.js`, `manifest.webmanifest`, `sw.js`, `icon.svg`** – Gehärtete **7-sprachige Offline-Web-App / PWA** mit Echtzeit-WebGL-Vorschau, L/R-Ausrichtung, Plattenmaterial-Datenbank, Slicer-Empfehlungen und Web-Worker-/Tauri-Export für `.STL` & `.3MF`.
* **`src-tauri/`** – Native **Tauri-v2-Desktop-App** (`Cargo.toml`, `tauri.conf.json`, `capabilities/default.json`, `icons/`, `dist/`, `src/bionic_core.rs`, `src/mesh_gen.rs`, `src/lib.rs`, `src/main.rs`).
* **`.github/workflows/build-desktop.yml`** – GitHub-Actions-Matrix-Build inkl. Rust-Unit-Tests für Windows, Linux & macOS.
* **`BionicCore.cs`, `MeshGenerator3D.cs`, `Erzeuge-STL.ps1`** – Windows-PowerShell-/C#-Batch-Generator.
* **`LICENSE` & `SECURITY.md`** – MIT-Lizenz inkl. Statik-Haftungsausschluss und Sicherheitsrichtlinie.
* **Fertiges Referenz-Modell (`100 %` wasserdicht):**
  * `bionischer_regalhalter.stl` & `bionischer_regalhalter.3mf` (`300 × 205 × 42 mm (L)`, `666.944` Dreiecke, `293,7 cm³`, `Watertight=True (bnd=0, nm=0)`, Wand `4,0 mm`, Regal `2,5 mm`).
