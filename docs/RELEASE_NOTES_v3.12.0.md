# Release Notes — Bionic Shelf Bracket Studio v3.12.0

## SolidCraft Settings Modal & 14 CAD Mouse Presets
- **New `⚙ Einstellungen` Modal** with left category rail (**Erscheinungsbild**, **Navigation**, **Updates**) and footer actions (`Standardwerte`, `Abbrechen`, `Anwenden`, `OK`):
  - **Dual Themes:** `SolidCraft Slate` (default `#1b1f26`/`#e6edf3`) and `Dunkelblau (WCAG AAA)` (`#0b1220`/`#f8fafc`).
  - **UI Text Scaling:** `75–200 %` live slider persisted in `localStorage`.
  - **Color Vision Deficiency Modes:** `off`, `protan`, `deutan`, `tritan` via CSS filter (`data-cvd`).
  - **14 CAD Mouse Presets** wired directly into the WebGL 3D viewport (`SolidWorks` default, `FreeCAD`, `Onshape`, `Fusion`, `Creo`, `CATIA`, `NX`, `Inventor`, `Alias`, `Maya`, `Tinkercad`, `Blender`, `OpenSCAD`, `HFSS`) with safe DOM-built **SVG mouse diagram** (zero `innerHTML`) and `<kbd>` shortcut table.

## Upgraded Signed Tauri v2 Updater & Windows `.msi` Packaging
- **WiX `.msi` only on Windows:** `bundle.targets` set to `["msi", "deb", "rpm", "appimage", "dmg", "app"]` (removes NSIS `.exe` browser-title process-lock conflicts).
- **Clean Desktop Lifecycle (`src-tauri/src/lib.rs`):**
  - One-time WebView cache reset marker (`.webview_cache_version`) on version bump to eliminate stale cache white screens.
  - `WindowEvent::Destroyed` exits cleanly (`std::process::exit(0)`) so WebView2 child processes never lock files during upgrades.
  - Dark startup `backgroundColor: "#1b1f26"` in `tauri.conf.json`.
  - Service Worker cleanup/unregister automatically executed inside Tauri Desktop.
- **Updater UX:**
  - `autoCheck` defaults to **`true`** (checks on startup & daily, toggleable anytime).
  - Subtle green **Header Update Pill** (`Update auf vX.Y.Z`), **30 s manual cooldown**, **Skip version** (`skippedVersion`), **Snooze 3 days** (`remindUntilMs`), and persisted `lastCheckedAt` timestamp.
