# Code-Signing & Release Checksums Setup (`build-desktop.yml`)

Die GitHub-Actions-Pipeline [`.github/workflows/build-desktop.yml`](../.github/workflows/build-desktop.yml) ist ab sofort vollständig für **Windows Authenticode**, **macOS Developer ID Signing + Notarization** sowie die automatische Veröffentlichung von **`SHA256SUMS.txt`** eingerichtet.

Solange keine Zertifikate als GitHub-Secrets hinterlegt sind, laufen die Community-Builds automatisch als unsignierte Pakete weiter. Sobald die entsprechenden Secrets unter **GitHub → Repository → Settings → Secrets and variables → Actions** eingetragen werden, signiert CI alle Release-Installer vollautomatisch.

---

## 1. Windows Authenticode Signing (SmartScreen-frei)

| GitHub Secret | Erforderlich | Inhalt |
| :--- | :---: | :--- |
| `WINDOWS_CERT_PFX_BASE64` | Ja | Base64-kodierte `.pfx`/`.p12`-Zertifikatsdatei (z. B. `[Convert]::ToBase64String([IO.File]::ReadAllBytes('cert.pfx'))`) |
| `WINDOWS_CERT_PASSWORD` | Ja | Passwort der `.pfx`-Datei |
| `WINDOWS_TIMESTAMP_URL` | Optional | RFC-3161 Zeitstempelserver (Standard: `http://timestamp.digicert.com`) |

> **Hinweis zu EV-Zertifikaten / Azure Trusted Signing:** Bei Cloud-HSM- oder Azure-Trusted-Signing-Lösungen statt klassischem `.pfx` kann der Signierschritt im Windows-Job auf das jeweilige Signatur-Action-Tool (`azure/trusted-signing-action`) umgestellt werden.

---

## 2. macOS Developer ID Signing & Apple Notarization (Gatekeeper-frei)

Benötigt ein **Apple Developer Program**-Konto (`Developer ID Application`-Zertifikat im Schlüsselbund als `.p12` exportiert) sowie ein App-spezifisches Passwort unter `appleid.apple.com`:

| GitHub Secret | Erforderlich | Inhalt |
| :--- | :---: | :--- |
| `APPLE_CERTIFICATE` | Ja | Base64-kodierte `.p12`-Datei (`base64 -i cert.p12`) |
| `APPLE_CERTIFICATE_PASSWORD` | Ja | Passwort der `.p12`-Datei |
| `APPLE_SIGNING_IDENTITY` | Ja | Vollständiger Name der Signaturidentität (z. B. `Developer ID Application: Max Mustermann (TEAMID)`) |
| `APPLE_ID` | Ja | Apple-ID E-Mail-Adresse für die Notarisierung |
| `APPLE_PASSWORD` | Ja | App-spezifisches Passwort für `notarytool` |
| `APPLE_TEAM_ID` | Ja | 10-stellige Apple Developer Team ID |

---

## 3. Tauri v2 Ed25519 Updater-Signatur (1-Klick-Desktop-Updates)

Für signierte 1-Klick-In-App-Updates per `tauri-plugin-updater` einmalig ein Ed25519-Schlüsselpaar erzeugen:

```bash
npx @tauri-apps/cli signer generate -w ~/.tauri/bionik-studio.key
```

| GitHub Secret | Erforderlich | Inhalt |
| :--- | :---: | :--- |
| `TAURI_SIGNING_PRIVATE_KEY` | Ja | Inhalt der privaten `.key`-Datei |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | Falls gesetzt | Passwort des privaten Update-Schlüssels |
| `TAURI_SIGNING_PUBLIC_KEY` | Ja | Zugehöriger öffentlicher Ed25519-Schlüssel (wird fest ins Binary eincompiliert) |

Sind `TAURI_SIGNING_PRIVATE_KEY` und `TAURI_SIGNING_PUBLIC_KEY` gesetzt, erzeugt `tauri-action` beim Tag-Release automatisch `.sig`-Signaturen und die signierte `latest.json` für Windows, Linux und macOS. Fehlt das Schlüsselpaar, bleibt die App trotzdem voll funktionsfähig und verweist im Update-Dialog sicher auf das GitHub Release.

---

## 4. Automatische Prüfsummen (`SHA256SUMS.txt`)

Bei jedem Tag-Release (`v*`) lädt der Job `publish-checksums` automatisch alle erzeugten `.msi`, `.exe`, `.deb`, `.rpm`, `.AppImage`, `.dmg` und `.app.tar.gz`-Pakete herunter, berechnet einheitliche `sha256sum`-Hashes und hängt `SHA256SUMS.txt` direkt an das GitHub Release an.

### Lokale Verifikation signierter Binaries

- **Windows:** Rechtsklick auf `.exe`/`.msi` → *Eigenschaften → Digitale Signaturen* oder `Get-AuthenticodeSignature .\Bionik-Regalhalter.Studio_*.exe`
- **macOS:** `codesign --verify --deep --strict "/Applications/Bionik-Regalhalter Studio.app"` und `spctl --assess --type exec "/Applications/Bionik-Regalhalter Studio.app"`
- **Linux / alle Systeme:** `sha256sum -c SHA256SUMS.txt`
