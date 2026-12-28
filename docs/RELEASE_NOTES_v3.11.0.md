# Release Notes — Bionic Shelf Bracket Studio v3.11.0

## CAD Engineering Audit Quick Wins
This release implements all actionable quick wins identified in the `/cad-engineering-audit`:

- **F-01 — Upright Z-Layer Delamination Warning:** When `upright` (wall-plate down) print orientation is active with brittle/CF filaments (`PLA`, `PETG-CF`, `PA6-CF/PA12-CF`) or low safety factor (`SF < 2.0`), the slicer advice panel now displays an explicit warning recommending side-lying (`flat`) or `45°` diagonal anti-delamination pose for heavy loads.
- **F-02 — Honest FEM PCG Convergence Flag:** Removed the forced `converged = true` fallback in `mesh-core.js` when the PCG solver hits `maxIter = 280`. If a solve does not meet residual tolerance, the FEM deflection readout now flags `(⚠ PCG)` visibly instead of silently masking non-convergence.
- **F-03 — Countersunk Wedge-Stress & Fastener Warning (`DIN 7997` vs `DIN 9021`):** When `DIN 7997` 90° countersunk screws are selected with brittle/CF polymers (`PLA`, `PETG-CF`, `PA6-CF/PA12-CF`), the advice panel now warns about radial wedge-splitting stress, recommends **`DIN 9021`** flat washers, and reminds users to verify wall substrate/dowel class and limit tightening torque.
- **F-08 — 1:1 `.svg` Drill Template Scale Ruler:** Verified already present in `buildDrillTemplateSvg()` (`100 mm` calibration ruler with `10 mm` / `50 mm` ticks and scale-verification notice), updated header label to `v3.11`.

## Signed In-App Updates
- Desktop users on **`v3.10.2`** can update directly to **`v3.11.0`** via the built-in **Ed25519-verified 1-click updater** (`latest.json` + `.sig` assets published automatically).
- **First-time Windows installs:** Verify SHA-256 against `SHA256SUMS.txt` and click **More info** (*Weitere Informationen*) → **Run anyway** (*Trotzdem ausführen*) if SmartScreen prompts for an unsigned installer.
