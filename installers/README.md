# Pre-Built Desktop Installers

Pre-built cross-platform offline desktop installers (**Windows x64**, **Linux x64**, **macOS Universal**) and `SHA256SUMS.txt` are published directly on **[GitHub Releases (`latest`)](https://github.com/23parsival23/bionischer-regalhalter/releases/latest)**.

Legacy `v3.8.2` binaries were removed from the Git repository to keep it lean and avoid serving outdated builds. Older versions remain available under **[GitHub Releases](https://github.com/23parsival23/bionischer-regalhalter/releases)**.

## Verify Before Installing (Unsigned Builds)

1. Download the installer and `SHA256SUMS.txt` from [GitHub Releases (`latest`)](https://github.com/23parsival23/bionischer-regalhalter/releases/latest).
2. Verify the SHA-256 checksum:
   - **Windows (PowerShell):** `Get-FileHash .\<installer-file> -Algorithm SHA256`
   - **Linux / macOS:** `sha256sum -c SHA256SUMS.txt`
3. On Windows SmartScreen (*"Windows protected your PC"*), click **More info** (*Weitere Informationen*) → **Run anyway** (*Trotzdem ausführen*).
