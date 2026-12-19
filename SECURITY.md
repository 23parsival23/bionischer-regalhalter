# Security Policy & Architecture (v3.10.0)

## Security Architecture

**Bionik-Regalhalter Studio** is engineered as a **100 % offline, zero-telemetry** CAD & 3D-FEM tool across Web/PWA and native Tauri v2 Desktop (Windows, Linux, macOS):

- **Offline by Default & Opt-In Updater Security:** Zero external CDNs, analytics, fonts, or automatic background pings unless the user explicitly checks for updates or enables the opt-in startup toggle. Desktop updates use `tauri-plugin-updater` with a compiled Ed25519 public key (`TAURI_UPDATER_PUBKEY`), hardcoded `releases/latest/download/latest.json` endpoint, concurrency lock (`UPDATE_IN_PROGRESS`), and anti-downgrade SemVer verification. GitHub Release Notes are displayed in English as plain text (`textContent`, zero `innerHTML`) and download links are allowlist-validated (`^https://github\.com/23parsival23/bionischer-regalhalter/releases/`).
- **Strict Content Security Policy (CSP):** Both [`index.html`](index.html) and [`src-tauri/tauri.conf.json`](src-tauri/tauri.conf.json) enforce:
  `default-src 'none'; script-src 'self' blob:; worker-src 'self' blob:; style-src 'self'; img-src 'self' data: blob:; manifest-src 'self'; connect-src 'self' ipc: http://ipc.localhost https://api.github.com; base-uri 'none'; form-action 'none'; object-src 'none';`
- **XSS & Prototype-Pollution Prevention:** Zero `innerHTML`, `eval`, `new Function`, or inline `style="..."` attributes. XML outputs (`.3mf`, `.svg` drill template) escape all metadata (`escapeXml` / `escape_xml`). Project `.json` imports and `localStorage` persistence enforce a **32 KB size limit**, strip `__proto__`/`constructor`/`prototype`, strictly clamp all numeric parameters, and allowlist-validate every enum.
- **Resource & Memory Guards:**
  - Strict voxel caps (`45,000,000` in JS, `65,000,000` in Rust) and FEM PCG iteration caps (`280` iterations).
  - Non-blocking isolated Blob Web Workers (`mesh-core.js`) for browser 3D meshing, FEM, and export.
  - Native Tauri IPC concurrency lock (`EXPORT_IN_PROGRESS` atomic guard), pure-Rust IEEE CRC-32 + `flate2` PKZIP `.3mf` writer (eliminating the `zip` crate CVE surface), and strict filename stem sanitization before sibling `_L.stl` / `_R.stl` writes in [`src-tauri/src/lib.rs`](src-tauri/src/lib.rs).
  - Least-privilege Tauri capability ([`default.json`](src-tauri/capabilities/default.json): `"core:default"` only) and least-privilege CI workflow ([`build-desktop.yml`](.github/workflows/build-desktop.yml)) with `cargo audit`, `scripts/check-docs-sync.py`, and CycloneDX SBOM generation.

## EU CRA & TARA Documentation

A full vulnerability audit, **EU Cyber Resilience Act (Regulation (EU) 2024/2847)** conformity analysis (Annex I Part I & II + SBOM), and **ISO/SAE 21434 + STRIDE TARA** are documented in:
- [`docs/SECURITY_CRA_TARA.md`](docs/SECURITY_CRA_TARA.md)

## Engineering & Physical Safety Scope

Calculated structural capacities (analytical table & 3D-FEM) are engineering approximations assuming sound print quality and proper wall anchors, and **do not replace certified structural engineering**. Always verify wall substrate, fasteners, and physical test loads before mounting heavy shelves.

## Reporting a Vulnerability (CVD)

In accordance with **EU CRA Annex I Part II**:
1. Please do **not** disclose vulnerabilities in public issues before a fix is released.
2. Report privately via **GitHub Security Advisories** (*Security → Advisories → Report a vulnerability*) or directly to the maintainer.
3. Include reproduction steps, affected file(s), version (`v3.10.0`), and impact. Reports are acknowledged within **72 hours**, with remediation targets prioritized by CVSS/TARA severity.
