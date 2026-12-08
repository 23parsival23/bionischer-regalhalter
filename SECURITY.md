# Security Policy & Architecture

## Security Architecture (v2.2)

**Bionik-Regalhalter Studio** is designed to run **100 % client-side and offline** across Windows, Linux, macOS, and mobile browsers:

- **Zero External Network Dependencies:** No external CDNs, analytics, telemetry, fonts, or third-party JavaScript are loaded at runtime. All CSS (`styles.css`), 3D geometry logic (`mesh-core.js`), UI logic (`app.js`), and icons (`icon.svg`) are bundled locally.
- **Strict Content Security Policy (CSP):** `index.html` enforces:
  `default-src 'none'; script-src 'self' blob:; worker-src 'self' blob:; style-src 'self'; img-src 'self' data: blob:; manifest-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none';`
- **No `innerHTML` or Dynamic Code Evaluation:** All UI rendering uses safe DOM APIs (`document.createElement`, `textContent`, `replaceChildren`) with zero `innerHTML`, `eval`, or `new Function`.
- **Resource & Memory Guards:**
  - All numeric inputs are strictly clamped (`clampNum` in JS, `[ValidateRange]` in PowerShell, `Clamp` in C#).
  - The browser 3D SDF engine enforces a hard `MAX_VOXELS` cap (`45,000,000` voxels) and runs fine `.STL`/`.3MF` export inside an isolated **Web Worker** so malformed or extreme inputs cannot crash or freeze the UI.
  - The C# CLI enforces `MaxVoxels = 65,000,000` and validates output paths and extensions (`.stl`, `.3mf`, `.png`) before writing files.

## Engineering & Physical Safety Scope

Calculated structural capacities are simplified analytical engineering approximations, not FEA certifications. Always verify print quality, wall anchors, and load limits physically before mounting shelves.

## Reporting a Vulnerability

If you discover a security vulnerability in this repository:
1. Please do **not** disclose it in a public issue before a fix is available.
2. Open a private **GitHub Security Advisory** (`Security → Advisories → Report a vulnerability`) in the repository or contact the repository maintainer directly.
3. Include reproduction steps, affected file(s), and potential impact. We aim to acknowledge reports within 72 hours.
