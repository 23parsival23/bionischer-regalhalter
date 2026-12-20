# Release Notes — Bionic Shelf Bracket Studio v3.10.1

## Highlights
- **Signed Ed25519 In-App Updater Activated:** This is the first release built with `TAURI_UPDATER_PUBKEY` embedded and cryptographically signed updater artifacts (`latest.json` + Ed25519 signatures) generated in GitHub Actions. From `v3.10.1` onward, desktop users can verify and install future releases with **1 click** inside the app (remains strictly opt-in / offline until clicked).
- **Security & Repo Hygiene:** Includes the pre-release privacy audit cleanups (anonymized local documentation path, hardened `.gitignore`, removal of legacy `v3.8.2` installer binaries from Git, and consolidated GitHub Releases download links).

## Installation & Security Notice (Unsigned OS Installers)
- **Windows SmartScreen:** While in-app updates are now cryptographically signed with **Ed25519**, first-time OS installers remain unsigned until a commercial Authenticode / Apple Developer ID certificate is added. On first launch:
  1. Verify the downloaded file's SHA-256 checksum against **`SHA256SUMS.txt`** from the release assets.
  2. Click **More info** (*Weitere Informationen*) → **Run anyway** (*Trotzdem ausführen*).
- **Microsoft Reputation Submission:** New Windows `.exe` releases can be submitted free of charge as a software developer via the [Microsoft Security Intelligence Portal](https://www.microsoft.com/en-us/wdsi/filesubmission).

## Verification
- All existing `v3.10.0` features remain intact (9 parametric designs `A`–`I`, restored 3D-FEM stress analysis, upright wall-down default & centered heated bed, multi-slicer `.3mf` export profiles with lossless `DEFLATE`).
