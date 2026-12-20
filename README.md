# Bionic Shelf Bracket Studio (v3.10)

[![Build Desktop Installers & CRA Security Checks](https://github.com/23parsival23/bionischer-regalhalter/actions/workflows/build-desktop.yml/badge.svg)](https://github.com/23parsival23/bionischer-regalhalter/actions/workflows/build-desktop.yml)
[![License: Noncommercial](https://img.shields.io/badge/License-PolyForm--NC--1.0-f59e0b.svg)](LICENSE)
[![Security: EU CRA & TARA](https://img.shields.io/badge/Security-EU%20CRA%20%2B%20TARA-16a34a.svg)](docs/SECURITY_CRA_TARA.md)

**Bionic Shelf Bracket Studio** is a **100% offline parametric 3D-CAD generator and 3D Hex8 Finite-Element (FEM) structural studio** for 3D-printed shelf brackets. It exports watertight binary `.STL` files, multi-part `.3MF` build plates (`L`, `R`, or `L+R` pair side-by-side at `z = 0`), `.ZIP` STL pairs, and **1:1 printable `.SVG` wall drilling templates** — running with zero external network requests or telemetry across:

1. **Web-App / Progressive Web App (PWA)** — runs directly in any modern browser ([`index.html`](index.html), strict `default-src 'none'` CSP, WebGL1 + isolated Blob WebWorkers).
2. **Native Cross-Platform Desktop App (Tauri v2 + Multi-Threaded Rust Core)** — native installers for **Windows (x64)**, **Linux (x64)**, and **macOS (Universal Apple Silicon + Intel)**.

![Bionic Shelf Bracket Studio Overview](docs/screenshots/01-studio-overview.png)

---

## Key Capabilities (v3.10)

- **Opt-In Secure 1-Click Updater (v3.9, Offline by Default):** Stays **100% offline** with zero background network calls until you click **Updates** (or explicitly enable opt-in startup checks in the submenu). Desktop uses Tauri v2 + Ed25519 signature verification (`tauri-plugin-updater`) with hardcoded GitHub Releases endpoints and anti-downgrade SemVer checks; Web/PWA stages Service Worker updates for 1-click activation; Standalone HTML fetches read-only English GitHub Release Notes (`textContent`-only, zero `innerHTML`) and links directly to the verified GitHub release.

- **9 Parametric Design Variants (`A`–`I`):** From organic bionic struts with offset mounting channels (**A**) and symmetrical `2+1` centered bionic (**B**) to 3D double-wishbone topology (**C**), compact open-corner cages (**D**), generative X-arch trusses (**E**), `45°` heavy braces (**F**), rib trusses with fixed `Ø 10 mm` screwdriver channels (**G**), heavy-duty chamfered gussets with `Ø 14 mm` bores (**H**), and T-profile K-truss brackets with `4+4` dual-row flange screws (**I**).
- **Planar Inner Flanges & Clean Root Fillets (v3.8):** Open wall and shelf plate faces on all bionic and topology variants stay strictly flat right up to compact `~4 mm` strut exit fillets — eliminating contour-ring ripples on upright or angled slicer cuts.
- **Anti-Delamination `45° Diagonal` Print Orientation & Fiber Guidance (v3.8):** Choose between **Side-Lying (`flat`, optimal X/Y tensile loops)**, **`45° Diagonal` (`tilted45`, balanced V-pose on the outer L-corner so Z-layers cut diagonally through corners with zero `90°` shear cleavage)**, and **Wall Plate Down (`upright`, support-free Z-layers with automatic wall/temp guidance)**. Exported `.3MF` files embed `<metadata name="PrintOrientation">` and `<metadata name="FiberDirectionAdvice">`.
- **High-Contrast Color-Vision Accessible UI (v3.8):** Zero white-on-blue buttons; `.STL`, `.3MF`, view tabs, Left/Right/Pair selectors, and FEM toggles all use neutral high-contrast buttons and crisp foreground borders for deuteranopia/protanopia/tritanopia legibility.
- **Fixed Screw Holes Across Any Scaling:** Screw diameters (`Ø 2.5–10 mm` wall / `Ø 2.0–8 mm` shelf) stay **pinned at exact millimeter sizes** even when scaling shelf depth (`105–420 mm`), load factor (`80–135%`), or payload (`5–250` in `kg`, `×10 kg`, `kN`, `N`, `lbs`).
- **Two Screw Head Geometries:** Switch dynamically between **90° Countersunk (DIN 7997)** and **Pan Head / Fender Washer Counterbore (DIN 9021)**, updating both 3D CAD cutouts and FEM bolt-head bearing stress (`boltBearingMpa`).
- **Real-Time 3D Hex8 Voxel-FEM Solver (`mesh-core.js` Worker):**
  - 2-zone orthotropic model separating **solid perimeter walls/top-bottom shells** from **12 selectable infill patterns** (`0–100%` Gyroid, Cubic, Adaptive Cubic, Triangles, Tri-Hexagon, Grid, Honeycomb, 3D Honeycomb, Rectilinear, Concentric, Cross, Lightning), nozzle line width, layer height, print quality, and load duration.
  - **Thermal & Creep Derating (`-10 °C` to `+60 °C`):** Side-by-side comparison for **Winter (`0 °C`)**, **Room (`23 °C`)**, **Summer (`40 °C`)**, and **Direct Sun (`50 °C`)** across Tsai-Wu failure index, $\sigma_1$, $\sigma_{\text{Layer}}$, $\varepsilon_1$, displacement $u$, and Safety Factor (`SF`), including Saint-Venant singularity filtering and 3D boundary condition symbols.
  - **FEM-Synced 7-Filament Load Table:** Dynamically evaluates PLA, PLA+, PETG, ASA/ABS, PETG-CF, PC, and PA-CF using live FEM temperature, orientation, infill, and wall settings.
- **1:1 Printable Drilling Template (`.SVG`):** Exports true-scale hole centers, corner offsets, access bore indicators, and a `100 mm` calibration ruler for verifying printer scaling before drilling.
- **Hardened Project Persistence & 7 Languages:** Automatic `localStorage` autosave, `.JSON` project export/import (`<= 32 KB`, prototype-pollution reviver, allowlists, clamping), one-click Reset, and complete UI translation in **DE, EN, ES, FR, PT, ZH, JA**.

---

## 9 Parametric Bracket Designs (`A`–`I`)

| ID | Design Variant | Ref. Size (`L × H × Flange`) | Mounting Pattern | Structural Highlight & Slicer Notes |
| :---: | :--- | :---: | :---: | :--- |
| **A** | **Organic Bionic Web** | `300 × 205 × 42 mm` | `3` Wall (offset) + `2` Shelf | Asymmetric `42+ mm` flange moves wall screws outside bionic tubes for unobstructed screwdriver access; planar inner flanges. |
| **B** | **Symmetrical Bionic** | `300 × 205 × 50 mm` | `3` Wall (`2+1`) + `3` Shelf (`2+1`) | Centered round bionic struts on wide `50 mm` planar flanges with symmetric twin upper/inner screws flanking the strut. |
| **C** | **Topology 3D Truss** | `200 × 150 × 42 mm` | `2` Wall + `2` Shelf (`≥14 mm` clear) | 3D double-wishbone spatial struts centered over unobstructed screw channels. |
| **D** | **Compact 1:1** | `125 × 125 × 42 mm` | `3` Wall + `3` Shelf (open corner) | Twin upper screws straddle an open inner corner; front `3`-finger organic tensile membrane. |
| **E** | **Generative X-Arch** | `105 × 128 × 46 mm` | `3` Wall + `3` Shelf (open corner) | Crossed lower X-hub + twin outer compression arches around a teardrop cutout. |
| **F** | **Heavy 45° Brace** | `240 × 240 × 40 mm` | `2` Wall + `2` Shelf (deep c'bore) | Solid chamfered L-flanges + full-width `45°` compression strut; nearly 100% support-free side-lying. |
| **G** | **1:1 Rib Truss** | `170 × 175 × 30 mm` | `2` Wall + `2` Shelf + **`2× Ø10`** | Three `45°` structural ribs with central spine and fixed **`Ø 10 mm`** coaxial screwdriver tunnels. |
| **H** | **Heavy-Duty Gusset** | `200 × 200 × 40 mm` | `3` Wall + `2` Shelf + **`Ø14` bores** | Full-width right-triangle gusset with two rounded windows, Z-chamfers & coaxial `Ø14 mm` nose access tunnels. |
| **I** | **T-Beam K-Truss** | `240 × 194 × 40 mm` | **`4` Wall + `4` Shelf (`2+2 L/R`)** | Thick `10 mm` K-truss central web smoothly filleted into `40 mm` wide T-flanges; all 8 screws clear the web. |

| Design B — Symmetrical Bionic (`300×205`, Planar Flanges) | Print Bed `45° Diagonal` Anti-Delamination Pose |
| :---: | :---: |
| ![Design B Symmetrical Bionic](docs/screenshots/07-design-b-symmetrical.png) | ![45-Degree Print Bed Pose](docs/screenshots/08-printbed-45deg.png) |

| Design H — Heavy-Duty Gusset (`200×200`) | Design I — T-Beam K-Truss (`240×194`) |
| :---: | :---: |
| ![Design H Heavy-Duty Gusset](docs/screenshots/02-design-h-heavy-gusset.png) | ![Design I T-Beam K-Truss](docs/screenshots/03-design-i-tbeam-truss.png) |

---

## 3D-FEM Analysis, Shelf Assembly & 1:1 Drilling Template

| 3D Hex8 FEM & Advanced Slicer Physics | Shelf Assembly Preview | 1:1 SVG Wall Drilling Template |
| :---: | :---: | :---: |
| ![FEM Stress View](docs/screenshots/04-fem-stress-advanced.png) | ![Shelf Assembly](docs/screenshots/05-shelf-assembly.png) | ![Drill Template SVG](docs/screenshots/06-drill-template-svg.png) |

- **Switch between Simple & Advanced FEM:** Standard view exposes load position, infill %, orientation, and temperature presets; **Experts / Advanced** unlocks nozzle line width, layer height, top/bottom skins, print quality/dryness, sustained vs. short-term creep, deformation magnification, result fields (`Tsai-Wu`, $\sigma_1$, $\sigma_{\text{Layer}}$, $\varepsilon_1$, $\sigma_v$, $u$, `SF`), and boundary-condition symbols.
- **Drilling Template Verification:** Print the exported `.svg` at **100% / Actual Size** and check the bottom calibration bar with a ruler (`100 mm`) before drilling wall anchors.

---

## Downloads & Installation

### Option 1 — Pre-Built Desktop Installers (Windows, Linux, macOS)

Download ready-to-run offline installers (`v3.8.2`) either directly from this repository under **[`installers/`](installers/README.md)** or from **[GitHub Releases (`v3.8.2`)](https://github.com/23parsival23/bionischer-regalhalter/releases/tag/v3.8.2)**:

- **Windows (`x64`):** [`installers/windows/`](installers/windows/) — `.exe` NSIS setup (`2.07 MB`) & `.msi` installer (`3.09 MB`, `WebView2` built-in on Windows 10/11).
- **Linux (`x64`):** [`installers/linux/`](installers/linux/) — `.deb` (`2.63 MB`), `.rpm` (`2.64 MB`), & portable `.AppImage` (`77.41 MB`).
- **macOS (`Universal`):** [`installers/macos/`](installers/macos/) — `.dmg` (`4.78 MB`) & `.app.tar.gz` (`4.74 MB`, Apple Silicon + Intel).
- **Checksums:** [`installers/SHA256SUMS.txt`](installers/SHA256SUMS.txt) (published both in-repo and on GitHub Releases).

> **Note (Unsigned Builds / Windows SmartScreen):** Desktop binaries are compiled in GitHub Actions and distributed unsigned; on first launch, Windows SmartScreen / macOS Gatekeeper may show a standard unknown-publisher prompt.
> 1. **Verify integrity:** Compare the downloaded file's SHA-256 hash against `SHA256SUMS.txt` on the [Releases page](https://github.com/23parsival23/bionischer-regalhalter/releases/latest) (or [`installers/SHA256SUMS.txt`](installers/SHA256SUMS.txt)).
> 2. **Run on Windows:** Click **More info** (*Weitere Informationen*) → **Run anyway** (*Trotzdem ausführen*).
> 3. **Maintainer note (Microsoft submission):** After each release, the `.exe` can optionally be submitted as a software developer via the free [Microsoft Security Intelligence Portal](https://www.microsoft.com/en-us/wdsi/filesubmission) to help build reputation (note: this does not replace a code-signing certificate).
>
> See [`docs/SECURITY_CRA_TARA.md`](docs/SECURITY_CRA_TARA.md) for full details.

### Option 2 — Web-App / Offline PWA (Zero Install)

1. Serve the repository locally (e.g. `python -m http.server 8080`) and open `http://localhost:8080/index.html`, **or**
2. Install as an offline Desktop/Mobile PWA via your browser's address bar.

### Option 3 — Build Native Desktop App from Source

Requires [Rust (`rustup`)](https://rustup.rs/) and Tauri CLI v2 (`cargo install tauri-cli@^2`):

```bash
# Run multi-threaded Rust SDF, pure-Rust 3MF PKZIP, and watertightness tests
cargo test --manifest-path src-tauri/Cargo.toml

# Build native release installer for your host OS
mkdir -p src-tauri/dist && cp index.html styles.css mesh-core.js app.js manifest.webmanifest sw.js icon.svg src-tauri/dist/
cargo tauri build
```

---

## Repository Structure

```text
├── index.html / styles.css / app.js / mesh-core.js / sw.js   # Offline Web-App & PWA (Strict CSP)
├── installers/
│   ├── windows/         # v3.8.2 Windows x64 (.exe, .msi)
│   ├── linux/           # v3.8.2 Linux x64 (.deb, .rpm, .AppImage)
│   ├── macos/           # v3.8.2 macOS Universal (.dmg, .app.tar.gz)
│   └── SHA256SUMS.txt   # SHA-256 verification hashes
├── src-tauri/           # Native Tauri v2 + Multi-Threaded Rust Core
├── docs/                # EU CRA / TARA documentation & automated screenshots
├── scripts/             # CI consistency gate (check-docs-sync.py) & screenshot automation
└── archive/             # Legacy C# prototype scripts, reference CAD models & media
```

---

## Automated Documentation & Screenshot Sync

To prevent documentation and screenshots from drifting behind UI or CAD changes:

1. **Automated Screenshot Pipeline ([`scripts/update-docs-screenshots.ps1`](scripts/update-docs-screenshots.ps1)):** Launches headless Edge with WebGL/CDP, switches to English, selects Designs A/B/H/I, opens `45° Diagonal` Print Bed, Stress, Assembly, and SVG views, and refreshes all 8 PNGs inside [`docs/screenshots/`](docs/screenshots/). The companion GitHub workflow [`.github/workflows/update-docs-screenshots.yml`](.github/workflows/update-docs-screenshots.yml) runs the exact same flow via Playwright/Chromium on demand.
2. **CI Consistency Gate ([`scripts/check-docs-sync.py`](scripts/check-docs-sync.py)):** Executed on **every push and pull request** inside `ci-security-and-tests`. It fails CI if:
   - Versions diverge across `Cargo.toml`, `tauri.conf.json`, `index.html`, `sw.js`, `app.js`, `mesh-core.js`, `README.md`, `SECURITY.md`, or `docs/SECURITY_CRA_TARA.md`,
   - Design counts in `index.html` disagree with `README.md`, or
   - Any screenshot referenced in `README.md` is missing or empty.
3. **Pull Request Checklist ([`.github/pull_request_template.md`](.github/pull_request_template.md)):** Enforces documentation & screenshot review on every PR.

---

## Security, EU CRA Compliance & TARA

- **Zero Telemetry & Opt-In Update Check:** Strictly enforced CSP (`default-src 'none'; object-src 'none'; connect-src 'self' ipc: http://ipc.localhost https://api.github.com;`) with zero network activity until the user explicitly checks for updates or enables the startup opt-in toggle. Desktop in-place updates require compiled Ed25519 signature verification (`TAURI_UPDATER_PUBKEY`).
  - **Signed In-App Updater Setup (Free Ed25519 Key):** The release workflow already supports free Tauri Ed25519 update signing via GitHub Secrets: `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PUBLIC_KEY` (mapped automatically to `TAURI_UPDATER_PUBKEY`), and optional `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. Generate the keypair locally (`cargo tauri signer generate -w ~/.tauri/bionik.key`) and never commit the private key. This secures future **1-click in-app updates**, but does **not** remove the initial Windows SmartScreen prompt during first-time setup.
- **Zero-CVE Pure-Rust 3MF Packaging (v3.7):** Replaced the external `zip` crate with an in-repo IEEE CRC-32 + `flate2` DEFLATE PKZIP writer to eliminate all upstream `zip` advisories; continuously audited via `cargo audit` + CycloneDX SBOM generation (`eu-cra-sbom` workflow artifact).
- **Full Audit & Conformity Docs:**
  - **[`docs/SECURITY_CRA_TARA.md`](docs/SECURITY_CRA_TARA.md)** — Attack vector audit (`V01`–`V10`), EU Cyber Resilience Act (Regulation (EU) 2024/2847) Annex I Part I & II compliance matrix, SBOM, and ISO/SAE 21434 + STRIDE TARA (`T01`–`T09`).
  - **[`SECURITY.md`](SECURITY.md)** — Security architecture summary and Coordinated Vulnerability Disclosure (CVD) policy.
  - **[`LICENSE`](LICENSE)** — Open-source **Noncommercial License (PolyForm-NC-1.0.0 terms)**: copyright retained by `23parsival23`; free for personal/noncommercial use & 3D printing; commercial use requires explicit written permission; includes engineering disclaimer.
