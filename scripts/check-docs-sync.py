#!/usr/bin/env python3
"""CI Documentation & Screenshot Sync Gate for Bionic Shelf Bracket Studio."""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_text(rel_path: str) -> str:
    full = os.path.join(ROOT, rel_path)
    if not os.path.isfile(full):
        raise FileNotFoundError(f"Missing required file: {rel_path}")
    with open(full, "r", encoding="utf-8") as f:
        return f.read()


def main() -> int:
    errors = []

    cargo = read_text("src-tauri/Cargo.toml")
    m_cargo = re.search(r'^version\s*=\s*"([0-9]+\.[0-9]+\.[0-9]+)"', cargo, re.M)
    if not m_cargo:
        errors.append("src-tauri/Cargo.toml missing semantic version")
        return 1
    semver = m_cargo.group(1)
    short_ver = "v" + ".".join(semver.split(".")[:2])  # e.g. v3.7

    tauri_conf = json.loads(read_text("src-tauri/tauri.conf.json"))
    if tauri_conf.get("version") != semver:
        errors.append(f"src-tauri/tauri.conf.json version={tauri_conf.get('version')} != {semver}")

    html = read_text("index.html")
    if short_ver not in html:
        errors.append(f"index.html missing {short_ver} badge")

    # Count designs in <select id="selDesign">...</select> and .design-btn buttons
    m_sel = re.search(r'<select id="selDesign"[^>]*>(.*?)</select>', html, re.S)
    n_opts = len(re.findall(r"<option\b", m_sel.group(1))) if m_sel else 0
    n_btns = len(re.findall(r'class="design-btn\b', html))
    if n_opts == 0 or n_opts != n_btns:
        errors.append(f"Design mismatch in index.html: {n_opts} <option>s vs {n_btns} .design-btn buttons")

    sw = read_text("sw.js")
    if f"bionik-studio-{short_ver}" not in sw:
        errors.append(f"sw.js missing cache key 'bionik-studio-{short_ver}'")

    readme = read_text("README.md")
    if short_ver not in readme:
        errors.append(f"README.md missing current minor version {short_ver}")
    if f"{n_opts} Designs" not in readme and f"{n_opts} parametric" not in readme.lower():
        errors.append(f"README.md does not document all {n_opts} designs")

    for doc_rel in ("SECURITY.md", "docs/SECURITY_CRA_TARA.md"):
        doc_txt = read_text(doc_rel)
        if semver not in doc_txt:
            errors.append(f"{doc_rel} missing current version {semver}")

    # Verify every screenshot referenced in README.md exists and is valid PNG (> 5 KB)
    img_refs = re.findall(r"!\[[^\]]*\]\((docs/screenshots/[^)]+\.png)\)", readme)
    if not img_refs:
        errors.append("README.md references zero PNG screenshots in docs/screenshots/")
    for rel_img in img_refs:
        full_img = os.path.join(ROOT, rel_img)
        if not os.path.isfile(full_img):
            errors.append(f"Missing screenshot referenced in README.md: {rel_img}")
        elif os.path.getsize(full_img) < 5120:
            errors.append(f"Screenshot {rel_img} looks empty/corrupt (< 5 KB)")

    # Verify all design variants in index.html are present in app.js & mesh-core.js
    mesh_js = read_text("mesh-core.js")
    app_js = read_text("app.js")
    if short_ver not in app_js:
        errors.append(f"app.js missing {short_ver}")
    if short_ver not in mesh_js:
        errors.append(f"mesh-core.js missing {short_ver}")

    if errors:
        print("DOCS SYNC CHECK FAILED:", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1

    print(
        f"DOCS SYNC CHECK PASSED: version={semver} ({short_ver}), "
        f"designs={n_opts}, screenshots={len(img_refs)} verified."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
