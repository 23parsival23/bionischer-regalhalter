# Release Notes — Bionic Shelf Bracket Studio v3.10.0

## Highlights

### Upright Wall-Down Default & Centered Print Bed (New in v3.10.0)
- **Upright orientation by default (`upright`):** Wall plate now sits flat on the build plate (`Z = 0`) across UI dropdowns (`selExportOrient`, `selFemOrient`), JS exports (`mesh-core.js`), and Rust desktop exports (`src-tauri/src/`), giving optimal flatness on the wall-mounting surface.
- **Always centered on the heated bed:** Both single brackets and L+R pairs are mathematically centered at `(0, 0)` on `Z = 0` in exported STL/3MF files and in the `FDM-Drucklage` 3D preview for uniform bed heating.

### Bug Fixes
- **3D-FEM Stress Analysis restored:** Fixed a `ReferenceError` in `solveBracketFEM()` caused by missing legacy design-flag declarations after the `DESIGN_SPECS` refactor. Added a resilient error/fallback handler in `scheduleFemSolve()` so the UI never hangs silently on `FEM...`, plus CI regression guard #8 in `scripts/check-design-sync.py`.

### Multi-Slicer `.3MF` Export Profiles (with Universal Default)
Exported `.3mf` files now include a dedicated **3MF Slicer Profile** selector alongside print orientation (translated across all 7 languages and persisted in `.json` project files):
- **Universal (Default — all slicers):** Clean OPC `.3mf` with neutral `<metadata>` recommendations (walls, infill %, infill pattern, layer height, line width, top/bottom layers, support advice, and material safety note). Zero proprietary config files — compatible everywhere.
- **Anycubic Slicer Next / OrcaSlicer / Bambu Studio:** Embeds `Metadata/project_settings.config` (JSON) and `Metadata/model_settings.config` (XML) with neutral process settings (wall loops, infill density/pattern, layer height, line width, top/bottom shell layers, tree support build-plate-only).
- **PrusaSlicer / SuperSlicer:** Embeds `Metadata/Slic3r_PE.config` (INI) and `Metadata/Slic3r_PE_model.config` (XML) with equivalent neutral process settings (`organic` build-plate-only supports).
- **UltiMaker Cura:** Clean Universal `.3mf` enriched with human-readable Cura `Description` metadata.
- **Multi-Slicer (Combined):** Optional power-user mode embedding both Anycubic/Orca/Bambu and PrusaSlicer metadata files side by side.

> **Safety Notice:** Exported `.3mf` profiles intentionally include **only neutral process parameters** — never printer presets, bed sizes, start G-code, or filament temperatures. Always verify filament temperatures, nozzle type (hardened nozzle for CF filaments), and cooling in your slicer before printing.

### Lossless `DEFLATE` `.3MF` Compression (~85–87% Smaller Files)
- Added `buildZipBufferAsync`, `build3mfBufferAsync`, and `build3mfPairBufferAsync` using native browser `CompressionStream('deflate-raw')` (ZIP method 8) with concurrent stream reading to prevent backpressure deadlocks.
- Transparently falls back to `ZIP_STORED` (method 0) if `CompressionStream` is unavailable or does not reduce file size.
- Sync `.3mf` builders (`build3mfBuffer`, `build3mfPairBuffer`) remain intact for backward compatibility.
- Real-world reference reduction (Design A pair): **31.68 MB → 4.14 MB (−86.9%)**.

### Declarative `DESIGN_SPECS` Registry (Single Source of Truth)
- Centralized all 9 bracket designs (`A`–`I`) inside `createBionicMeshCore()` (`DESIGN_IDS`, `DESIGN_SPECS`), unifying dimensions, top-anchor lever arms, structural arch properties, mounting hole layouts, STL/3MF prefixes, default support recommendations, and UI i18n keys.
- Eliminates duplicate `if/else if` branching across `mesh-core.js` and `app.js` while keeping Blob Web Workers 100% self-contained.
- Verified against the `v3.9.0` golden-master baseline with zero deviation in dimensions or wall-anchor pull-out forces across all 9 designs.

### Type Contracts, JSDoc & CI Validation Gates
- Added dev/CI-only `types.d.ts` and `tsconfig.check.json` defining strict contracts for designs, slicer profiles, hole layouts, mesh buffers, and `BionicMeshCoreApi` (never bundled into `src-tauri/dist/`).
- Added `scripts/check-design-sync.py` verifying consistency across `index.html`, `mesh-core.js`, `app.js`, `types.d.ts`, all 7 I18N languages, and Web Worker self-containment.
- Added a pinned TypeScript check (`typescript@5.8.3`, no `@latest`) and `check-design-sync.py` to `.github/workflows/build-desktop.yml`.

## Installation & Security Notice (Unsigned Builds)
- **Windows SmartScreen:** Desktop installers are currently built unsigned in GitHub Actions. On first launch:
  1. Verify the downloaded file's SHA-256 checksum against **`SHA256SUMS.txt`** from the release assets.
  2. Click **More info** (*Weitere Informationen*) → **Run anyway** (*Trotzdem ausführen*).
- **Microsoft Reputation Submission (Maintainer):** After publishing a release, the Windows `.exe` can be submitted free of charge as a software developer in the [Microsoft Security Intelligence Portal](https://www.microsoft.com/en-us/wdsi/filesubmission) (helps build reputation over time, though it does not replace a paid code-signing certificate).
- **In-App Updater (`TAURI_UPDATER_PUBKEY`):** Using a free Ed25519 keypair stored in GitHub Secrets (`TAURI_SIGNING_PRIVATE_KEY` + `TAURI_SIGNING_PUBLIC_KEY`, optional `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`) enables cryptographically verified **1-click in-app updates**. Note that this protects subsequent updates inside the app, not the initial SmartScreen warning during first installation.

## Compatibility & Scope Notes
- **Desktop (Tauri) Native Export Parity:** Ported the exact same neutral multi-slicer `.3mf` profile generator (`universal`, `anycubic`, `prusa`, `cura`, `all_profiles`) into `src-tauri/src/bionic_core.rs` and `src-tauri/src/mesh_gen.rs` (compressed with existing `flate2` `DEFLATE` writer), and wired `app.js` to pass active FEM/slicer parameters to `export_bracket_file`.
- **No Breaking Changes:** Existing `.json` project files load cleanly (defaulting `slicerProfile` to `universal` and `exportOrient` fallback to `upright`).
- **Verification:** All CI security, Rust unit tests, `check-docs-sync.py`, `check-design-sync.py`, pinned TypeScript checks, and Windows/Linux/macOS desktop builds passed (Run `50546096105`), plus user-verified functional testing.
