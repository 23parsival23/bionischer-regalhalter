#!/usr/bin/env python3
"""Static Design-Specs, Slicer-Profile & I18N Consistency Gate (zero Node required)."""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_text(rel: str) -> str:
    with open(os.path.join(ROOT, rel), "r", encoding="utf-8") as f:
        return f.read()


def main() -> int:
    errors = []
    html = read_text("index.html")
    mesh = read_text("mesh-core.js")
    app = read_text("app.js")
    dts = read_text("types.d.ts")

    # 1. Design IDs across index.html <select id="selDesign">, .design-btn, mesh-core DESIGN_IDS, types.d.ts
    m_sel = re.search(r'<select id="selDesign"[^>]*>(.*?)</select>', html, re.S)
    html_opts = re.findall(r'<option value="([^"]+)"', m_sel.group(1)) if m_sel else []
    html_btns = re.findall(r'data-design="([^"]+)"', html)
    m_ids = re.search(r"const DESIGN_IDS\s*=\s*\[(.*?)\];", mesh, re.S)
    core_ids = re.findall(r"'([^']+)'", m_ids.group(1)) if m_ids else []

    if sorted(html_opts) != sorted(html_btns):
        errors.append(f"index.html selDesign options {html_opts} != design-btn {html_btns}")
    if sorted(html_opts) != sorted(core_ids):
        errors.append(f"index.html designs {html_opts} != mesh-core DESIGN_IDS {core_ids}")
    if len(core_ids) != 9:
        errors.append(f"Expected 9 designs in DESIGN_IDS, got {len(core_ids)}")

    # 2. Verify every DESIGN_ID has an entry in DESIGN_SPECS and types.d.ts DesignId union
    for did in core_ids:
        if not re.search(rf"^\s*{re.escape(did)}\s*:\s*\{{", mesh, re.M):
            errors.append(f"DESIGN_SPECS missing object entry for '{did}'")
        if f"'{did}'" not in dts:
            errors.append(f"types.d.ts missing DesignId literal '{did}'")

    # 3. Verify required declarative fields exist for each design spec
    required_keys = [
        "letter:", "asymmetric:", "supportFlat:", "stlPrefix:", "titlePrefix:",
        "pairTitlePrefix:", "objBase:", "filePrefix:", "uiKeys:", "defaultH:",
        "computeDims:", "computeTopArmM:", "computeArchProps:", "computeHoleLayout:"
    ]
    for rk in required_keys:
        cnt = mesh.count(rk)
        if cnt < len(core_ids):
            errors.append(f"DESIGN_SPECS field '{rk}' appears {cnt}x (expected >= {len(core_ids)})")

    # 4. Verify SLICER_PROFILE_IDS match <select id="selSlicerProfile"> in index.html & types.d.ts
    m_slicer_html = re.search(r'<select id="selSlicerProfile"[^>]*>(.*?)</select>', html, re.S)
    slicer_opts = re.findall(r'<option value="([^"]+)"', m_slicer_html.group(1)) if m_slicer_html else []
    m_slicer_core = re.search(r"const SLICER_PROFILE_IDS\s*=\s*\[(.*?)\];", mesh, re.S)
    slicer_core = re.findall(r"'([^']+)'", m_slicer_core.group(1)) if m_slicer_core else []
    if not slicer_opts or slicer_opts != slicer_core:
        errors.append(f"Slicer profile mismatch: index.html={slicer_opts} vs mesh-core={slicer_core}")
    if "universal" not in slicer_opts:
        errors.append("Slicer profiles must include 'universal' option")
    for sp in slicer_core:
        if f"'{sp}'" not in dts:
            errors.append(f"types.d.ts missing SlicerProfileId literal '{sp}'")

    # 5. Verify all 7 languages in EXTRA_I18N define the new slicer profile keys
    for key in ("lblSlicerProfile", "optSlicerUniv", "optSlicerAnycubic", "optSlicerPrusa", "optSlicerCura", "optSlicerAll", "slicerProfileNote"):
        cnt = app.count(f"{key}:")
        if cnt < 7:
            errors.append(f"app.js EXTRA_I18N key '{key}' found {cnt}x (expected 7 languages)")

    # 6. Verify app.js uses meshCore.DESIGN_SPECS & no broken getFemOptions() reference
    if "getFemOptions(" in app:
        errors.append("app.js contains undefined call getFemOptions() (should be getFemOpts())")
    for pat in ("meshCore.DESIGN_SPECS", "build3mfPairBufferAsync", "build3mfBufferAsync"):
        if pat not in app:
            errors.append(f"app.js missing expected integration '{pat}'")

    # 7. Verify Worker self-containment: no window./document. inside createBionicMeshCore()
    m_fn = re.search(r"function createBionicMeshCore\(\)\s*\{(.*?)\n\}\n\nif \(typeof window", mesh, re.S)
    if m_fn:
        body = m_fn.group(1)
        if re.search(r"\b(window|document)\.", body):
            errors.append("createBionicMeshCore() references window/document — breaks Blob Web Worker!")
    else:
        errors.append("Could not isolate createBionicMeshCore() body for Worker check")

    # 8. Verify solveBracketFEM() declares every legacy design flag it uses (prevents v3.10 ReferenceError)
    m_fem = re.search(r"function solveBracketFEM\([^)]*\)\s*\{(.*?)\n  return \{", mesh, re.S)
    fem_body = m_fem.group(1) if m_fem else ""
    if not fem_body:
        errors.append("Could not isolate solveBracketFEM() body for scope check")
    else:
        for flag in ("isTopo", "isCompact", "isGenArch", "isBrace", "isTruss", "isTough", "isTTruss"):
            if re.search(rf"\b{flag}\b", fem_body) and not re.search(rf"\bconst\s+{flag}\s*=", fem_body):
                errors.append(f"solveBracketFEM() uses '{flag}' without declaring it (ReferenceError!)")

    if errors:
        print("DESIGN SYNC CHECK FAILED:", file=sys.stderr)
        for e in errors:
            print(f"  - {e}", file=sys.stderr)
        return 1

    print(
        f"DESIGN SYNC CHECK PASSED: {len(core_ids)} designs ({','.join(core_ids)}), "
        f"{len(slicer_core)} slicer profiles ({','.join(slicer_core)}), 7 i18n langs, Worker self-contained."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
