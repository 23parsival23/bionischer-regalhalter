# Bionik-Regalhalter Studio (v3.6)

![Bionischer Regalhalter Preview](preview.png)

Parametrischer **3D-CAD-Generator & 3D-FEM-Statikstudio** als **100 % offline-fähige Web-App / PWA**, **eigenständige Offline-HTML-Einzeldatei** sowie **native Desktop-App (Windows, Linux, macOS)** über **Tauri v2 + multi-threaded Rust-Core** (`src-tauri/`).

---

## Highlights & Features (Stand v3.6)

- **6 parametrische Design-Varianten (`A`–`F`):**
  - **A — Organisch:** Asymmetrisch versetzte bionische Rundstreben auf `42+ mm` Flansch (komplett freier `3+2`-Schraubkanal).
  - **B — Topologie 3D:** 3D-Doppelgabel-Fachwerk mit zentrischen `2+2`-Bohrungen & `≥ 14 mm` Schraubkanal.
  - **C — Kompakt 125×125:** Offene Innenecke mit organischer Zugmembran, `3`-Gabel-Frontstreben & `3+3` Bohrungen.
  - **D — X-Bogen 3D (`105×128`):** Offene Innenecke, gekreuzter unterer X-Knoten, Twin-Druckbögen & `3+3` Bohrungen.
  - **E — Schwerlast 45°-Strebe (`240×240`):** Massiver 1:1-Winkel mit gefasten L-Flanschen, vollbreiter 45°-Strebe & tiefen Senkungen (`2+2`).
  - **F — Fachwerk 1:1 (`170×175`):** 3 parallele 45°-Rippen mit Mittelsteg, `2+2`-Bohrungen und **fixem Ø 10 mm Werkzeug-Durchgangsloch**.
- **Schrauben- & Drucklagen-Optionen (neu in v3.6):**
  - Umschaltbare Kopfform: **Senkkopf 90° (DIN 7997)** oder **Flachkopf / DIN-9021-U-Scheibe** (reduziert Spaltkräfte & Flächenpressung).
  - Umschaltbare **Export-Drucklage**: direkt druckfertig in **Seitenlage (X/Y-Zugfasern, Standard)** oder **Wandplatte flach (stützfrei)** — inkl. seitlich nebeneinander liegendem Paar-Layout auf `z = 0` im `.3MF`.
- **Flexible Nutzlast-Skala (`5–250`):** Direkte Einheitenwahl (`kg`, `×10 kg`, `kN`, `N`, `lbs`) neben dem Regler bis in den Überlastbereich.
- **Echtzeit-3D-Hex8-FEM im WebWorker:**
  - 2-Zonen-Modell (**Schale + 12 anisotrope Infill-Muster** von `0–100 %`, Wandlinien, Düse, Layer-Höhe, Top/Bottom-Layer, Druckqualität).
  - **Temperatur- & Kriechmodell (`-10 °C` bis `+60 °C`)**, Winter/Raum/Sommer-Vergleich, Tsai-Wu / $\sigma_1$ / $\sigma_{\text{Layer}}$ / $\varepsilon_1$, Singularitätenfilter, 3D-Lagersymbole & Überlastanzeige.
  - **Voll synchronisierte Material-Traglasttabelle (v3.6):** Alle 7 FDM-Filamente übernehmen Temperatur, Druckrichtung, Infill & Wandstärke live aus den FEM-Einstellungen.
- **1:1-Bohrschablone (`.SVG`) & Projekt-Speicherung:**
  - Druckfertige maßstabsgetreue Wand-Bohrschablone inkl. `100 mm`-Kalibrierlineal.
  - Automatisches Speichern im Browser (`localStorage`), `.JSON`-Export/-Import und Ein-Klick-Reset.

---

## Nutzung & Installation

### A) Web-App / PWA (sofort auf jedem OS, 100 % offline)
1. [`index.html`](index.html) lokal öffnen oder über HTTPS/localhost als PWA installieren.

### B) Native Desktop-App (Windows, Linux, macOS via Tauri v2)
- **GitHub Actions:** Workflow [`.github/workflows/build-desktop.yml`](.github/workflows/build-desktop.yml) baut Installer für Windows, Linux & macOS (bei Tag-Push `v*` oder manuellem Start) und führt automatisch `cargo test`, `cargo audit` sowie CycloneDX-SBOM-Erzeugung aus.
- **Lokal bauen** *(benötigt [Rust](https://rustup.rs/) und `cargo install tauri-cli@^2`)*:
  ```bash
  cargo test --manifest-path src-tauri/Cargo.toml
  cargo tauri build
  ```

---

## Sicherheit, Schwachstellenanalyse, EU CRA & TARA

Das Projekt lädt **keinerlei externe Ressourcen** (`default-src 'none'`, 0 Telemetrie). Die vollständige Schwachstellen- und Angriffsvektor-Prüfung, die **EU Cyber Resilience Act (Verordnung (EU) 2024/2847)** Konformitätsmatrix inkl. SBOM sowie die **ISO/SAE 21434 + STRIDE TARA** sind dokumentiert in:
- **[`docs/SECURITY_CRA_TARA.md`](docs/SECURITY_CRA_TARA.md)**
- **[`SECURITY.md`](SECURITY.md)**
- **Lizenz:** [`LICENSE`](LICENSE) (MIT inkl. Ingenieur-Haftungsausschluss)
