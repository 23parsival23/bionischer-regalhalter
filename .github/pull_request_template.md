## Summary

Describe the geometry, FEM, UI, or security changes in this pull request.

## Documentation & UI Sync Checklist (Required)

- [ ] Updated version strings consistently (`src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `index.html`, `sw.js`, `README.md`, `SECURITY.md`, `docs/SECURITY_CRA_TARA.md`).
- [ ] Updated `README.md` feature tables / design matrix if bracket designs (`A`–`H`), presets, or slicer/FEM parameters changed.
- [ ] Refreshed `docs/screenshots/*.png` if any UI controls, layout, or 3D viewports changed (`./scripts/update-docs-screenshots.ps1` locally or *Update Documentation Screenshots* workflow on GitHub Actions).
- [ ] Verified `python scripts/check-docs-sync.py` passes locally before push.
