# Release Notes — Bionic Shelf Bracket Studio v3.13.0

## Optional Front Trim Strips, Custom Scene Colors & Photorealistic 3-Point Lighting
- **Optional Front Trim Strips (`Stirnseitige Zierleiste`)** rendered live along the shelf front edge in **`Regal-Montage`** and exportable directly as a binary **`.STL`** (`Zierleiste .STL`):
  - **4 Hatching / Rib Profiles:** `horizontal_ribs` (Längsrippen), `smooth` (glatt), `diagonal_45` (45°-Schraffur), `diamond_knurl` (Rauten-Struktur).
  - Configurable thickness (`2–12 mm`).
- **Live Scene Color Pickers** for **Bracket (`Halter`)**, **Shelf Board (`Platte`)**, and **Trim Strip (`Zierleiste`)**, with 1-click **`Auto-Farbe`** reset.
- **Upgraded WebGL Lighting Shader:** Warm key light + cool sky fill + hemisphere ambient bounce + dual Blinn-Phong specular lobes + Fresnel rim + ACES filmic tone mapping (zero external dependencies).

## 3-Mode Support Interface Strategy (JS & Rust `.3MF` Parity)
Mutually exclusive `#selSupportInterface` dropdown (default **`standard`** keeps single-extruder workflows unchanged):
1. **`standard`** — default tree support (build plate only).
2. **`ironed_interface`** — single-material **Support-Interface-Ironing** (Bambu Studio `>= 2.9.1` *Preferences → Other → Develop mode → Enable ironing support interface*): `rectilinear`, `0 mm` interface spacing, `2` top layers, **`Top Z distance >= 0.2 mm`** strictly enforced to prevent fusing!
3. **`petg_interface`** — multi-material **PETG interface for PLA brackets** (requires AMS/MMU/Toolchanger): `2` top layers, `0 mm` Z-distance, `0 mm` spacing, **Extruder 2**, plus critical **`PETG → PLA` purge/flushing warning** to protect load-bearing PLA layer adhesion.

Verified by Rust unit test `test_support_interface_modes` in `src-tauri/src/mesh_gen.rs`.

## 1-Click „↗ Im Slicer öffnen“ (Tauri Desktop)
- Exports the active optimized `.3mf` (with slicer profile, support-interface mode, and print orientation) to a safe temp path and launches installed **Anycubic Slicer Next**, **OrcaSlicer**, **Bambu Studio**, or **PrusaSlicer** from a fixed allowlist (zero shell interpolation; falls back to OS file association / browser `.3mf` download).
