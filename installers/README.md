# Pre-Built Desktop Installers (v3.8.2)

This folder stores the official cross-platform offline desktop binaries for **Bionik-Regalhalter Studio v3.8.2**, built cleanly via GitHub Actions ([Run 49141561282](https://github.com/23parsival23/bionischer-regalhalter/actions/runs/49141561282)) from the Rust + Tauri v2 codebase.

Also mirrored on [GitHub Releases (`v3.8.2`)](https://github.com/23parsival23/bionischer-regalhalter/releases/tag/v3.8.2).

## Available Packages

| Operating System | Architecture | File | Size | Install Notes |
| :--- | :--- | :--- | :---: | :--- |
| **Windows** | `x64` | [`windows/Bionik-Regalhalter.Studio_3.8.2_x64-setup.exe`](windows/Bionik-Regalhalter.Studio_3.8.2_x64-setup.exe) | 2.07 MB | NSIS Installer (`WebView2` built-in on Windows 10/11) |
| **Windows** | `x64` | [`windows/Bionik-Regalhalter.Studio_3.8.2_x64_en-US.msi`](windows/Bionik-Regalhalter.Studio_3.8.2_x64_en-US.msi) | 3.09 MB | Windows MSI Installer |
| **Linux** | `amd64 / x86_64` | [`linux/Bionik-Regalhalter.Studio_3.8.2_amd64.deb`](linux/Bionik-Regalhalter.Studio_3.8.2_amd64.deb) | 2.63 MB | Debian / Ubuntu (`sudo apt install ./Bionik-Regalhalter.Studio_3.8.2_amd64.deb`) |
| **Linux** | `x86_64` | [`linux/Bionik-Regalhalter.Studio-3.8.2-1.x86_64.rpm`](linux/Bionik-Regalhalter.Studio-3.8.2-1.x86_64.rpm) | 2.64 MB | Fedora / RHEL / openSUSE (`sudo dnf install ...`) |
| **Linux** | `amd64` | [`linux/Bionik-Regalhalter.Studio_3.8.2_amd64.AppImage`](linux/Bionik-Regalhalter.Studio_3.8.2_amd64.AppImage) | 77.41 MB | Portable single binary (`chmod +x` and run) |
| **macOS** | `Universal (Apple Silicon + Intel)` | [`macos/Bionik-Regalhalter.Studio_3.8.2_universal.dmg`](macos/Bionik-Regalhalter.Studio_3.8.2_universal.dmg) | 4.78 MB | Drag-and-drop macOS `.app` disk image |
| **macOS** | `Universal` | [`macos/Bionik-Regalhalter.Studio_universal.app.tar.gz`](macos/Bionik-Regalhalter.Studio_universal.app.tar.gz) | 4.74 MB | Standalone `.app` bundle archive |

## SHA-256 Checksum Verification

All binaries are unsigned community builds. Before installing, verify checksums against [`SHA256SUMS.txt`](SHA256SUMS.txt):

```bash
# Linux / macOS
cd installers && sha256sum -c SHA256SUMS.txt
```

```powershell
# Windows PowerShell
Get-FileHash .\windows\Bionik-Regalhalter.Studio_3.8.2_x64-setup.exe -Algorithm SHA256
```

> **Unsigned Binary Note:** On Windows SmartScreen ("Windows protected your PC") click *More info -> Run anyway*. On macOS Gatekeeper right-click the app -> *Open* (or `xattr -cr /Applications/Bionik-Regalhalter\ Studio.app`).

Licensed for **noncommercial use only** under [`../LICENSE`](../LICENSE).
