# Sicherheitsanalyse, Schwachstellenprüfung, EU CRA & TARA (Stand v3.10.0)

Dieses Dokument fasst die technische Sicherheitsprüfung (**Code-Audit & Angriffsvektoren**), die Konformitätsanalyse nach dem **EU Cyber Resilience Act (Verordnung (EU) 2024/2847 – CRA)** sowie die strukturierte **Threat Analysis and Risk Assessment (TARA nach ISO/SAE 21434 & STRIDE)** für **Bionik-Regalhalter Studio (v3.10.0)** — 9 parametrische Design-Varianten `A`–`I` & Opt-In 1-Klick-Updater — zusammen.

---

## 1. Systemarchitektur & Trust Boundaries

Das Produkt wird in drei Ausführungen betrieben:
1. **PWA / Statische Web-App** (`index.html`, `styles.css`, `mesh-core.js`, `app.js`, `sw.js`, `manifest.webmanifest`)
2. **Eigenständige Offline-Einzeldatei** (`bionik_regalhalter_studio.html`, ohne Service Worker via `file://`)
3. **Native Desktop-App via Tauri v2** (`src-tauri/` mit Rust-Core `bionic_core.rs`, `mesh_gen.rs`, `lib.rs` für Windows, Linux und macOS)

```mermaid
flowchart LR
    U["Benutzer (UI / Schieberegler / JSON-Datei)"] -->|"TB1: Eingabe-Validierung & Clamping"| UI["Web-Frontend (app.js + Strict CSP)"]
    UI -->|"TB2: Copy/Transferables (kein eval)"| WK["Isolierte Blob-WebWorker (mesh-core.js)"]
    UI -->|"TB3: Tauri IPC (Export & Opt-in Updater)"| RS["Rust Backend (lib.rs / bionic_core.rs / mesh_gen.rs)"]
    RS -->|"Nur per nativem OS Save-Dialog"| FS["Lokales Dateisystem (.stl / .3mf)"]
    UI -->|"TextDecoder / SVG DOM / Blob Download"| DL["Browser-Downloads (.stl / .3mf / .zip / .svg / .json)"]
    UI <-->|"TB4: Strikt validiertes JSON (max 32 KB)"| LS["localStorage (Schluessel v39)"]
    GH["GitHub Actions CI/CD (.github/workflows/build-desktop.yml)"] -->|"cargo test + cargo audit + SBOM"| REL["Signatur-Kandidaten (MSI/EXE/DEB/AppImage/DMG)"]
```

**Grundsatzentscheidung „Security by Design“:**
- **0 Byte Telemetrie & 0 Netzwerk-Abhängigkeiten** im Frontend (`default-src 'none'`).
- Keine Authentifizierung, keine Cloud-Datenbank, keine Benutzerkonten, keine personenbezogene Datenverarbeitung zur Laufzeit.

---

## 2. Schwachstellenprüfung & Angriffsvektor-Audit (Stand v3.6.0)

| ID | Geprüfter Angriffsvektor / Schwachstelle | Prüfungsgegenstand | Bewertung (v3.6.0) | Implementierte Gegenmaßnahme |
| :--- | :--- | :--- | :--- | :--- |
| **V01** | **DOM-XSS / HTML-Injection / Script-Execution** | `index.html`, `app.js`, `tauri.conf.json` | Behoben / Sicher | Null Verwendung von `innerHTML`, `outerHTML`, `document.write`, `eval` oder `new Function`. Alle dynamischen UI-Texte und Tabellenzeilen nutzen `document.createElement`, `textContent` und `replaceChildren`. Strenge CSP (`default-src 'none'; script-src 'self' blob:; style-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none';`). Standalone-HTML nutzt eine eigene strikte Einzeldatei-CSP ohne externe Quellen. |
| **V02** | **Inline-Style-Injection / CSS Exfiltration** | `index.html`, `styles.css`, `app.js` | Behoben / Sicher | `0` Inline-`style="..."`-Attribute im gesamten Markup und JS (`style-src 'self'`). Verifiziert per automatischer Regex-Prüfung beim Build. |
| **V03** | **Prototype Pollution & JSON-Deserialisierungs-DoS** | `app.js` (`#inpLoadProject`, `localStorage`) | Mitigiert (neu v3.6) | Beim Laden von `.json`-Projektdateien und `localStorage`-Einträgen greift ein hartes **32-KB-Größenlimit** (`file.size <= 32768`), ein JSON-Reviver verwirft `__proto__`, `constructor` und `prototype`, `applyProjectState()` prüft Plain-Object-Struktur, klemmt jede Zahl über `clampNum()` ein und validiert alle Enums gegen feste Allowlists. |
| **V04** | **SVG / 3MF XML-Injection & Script-Embedding** | `app.js` (`buildDrillTemplateSvg`), `mesh-core.js`, `mesh_gen.rs` | Mitigiert (neu v3.6) | Alle dynamischen Metadaten in 3MF (`Title`, `name`) und in der 1:1-Bohrschablone (`.svg`) werden über `escapeXml()` (JS) bzw. `escape_xml()` (Rust) maskiert. Die `.svg`-Vorlage enthält keinerlei `<script>`-, `<foreignObject>`- oder Event-Handler-Tags. |
| **V05** | **Ressourcen-Erschöpfung / OOM / Main-Thread-Freeze (3D-SDF & FEM)** | `mesh-core.js`, `bionic_core.rs`, `app.js` | Sicher | Hartes Voxel-Limit (`MAX_VOXELS = 45_000_000` in JS, `65_000_000` in Rust); Schrittweite wird bei Überschreitung automatisch hochskaliert bzw. abgelehnt (`test_voxel_budget_guard`). Konvergierende FEM-Iterationen auf `maxIter = 280` gedeckelt. Beide Worker (`createFemWorkerScript`, `createExportWorkerScript`) laufen seit v3.4 ohne Main-Thread-Freeze als isolierte IIFE im Blob-WebWorker. |
| **V06** | **Concurrent Export DoS über Tauri IPC** | `src-tauri/src/lib.rs` | Mitigiert (neu v3.6) | Globale `AtomicBool` + RAII-Guard (`EXPORT_IN_PROGRESS` / `ExportBusyGuard`) verhindert parallele Multi-Millionen-Voxel-Läufe durch schnelles Doppelklicken oder geskriptete IPC-Aufrufe. |
| **V07** | **Path Traversal bei paarweisem STL-Export (`L`+`R`)** | `src-tauri/src/lib.rs` | Gehärtet (v3.6) | Dateipfadwahl ausschließlich durch nativen OS-Save-Dialog (`tauri_plugin_dialog`). Der Dateistamm wird vor Erzeugung der `_L.stl` / `_R.stl` Geschwisterdateien auf ASCII-Alphanumerik (`_`, `-`) bereinigt; bei leerem Ergebnis greift ein sicherer Fallback-Stamm. |
| **V08** | **Tauri Capabilities / Over-Privileged IPC** | `src-tauri/capabilities/default.json` | Minimal / Sicher | Ausschließlich `"core:default"`; kein `fs:allow-*`, kein `shell:allow-open`, kein `http:allow-*` aktiviert. Exponiert nur `get_app_info` und `export_bracket_file`. |
| **V09** | **Cache-Poisoning / Origin-Leak im Service Worker** | `sw.js` | Sicher | Reagiert nur auf `GET`-Anfragen derselben Origin (`url.origin === self.location.origin`), versionierter Cache-Schlüssel (`bionik-studio-v3.10`), alte Caches werden beim Aktivieren bereinigt; `SKIP_WAITING` erst nach Nutzerklick im Update-Menü. |
| **V10** | **GitHub Actions Token Over-Privilege & Supply Chain** | `.github/workflows/build-desktop.yml`, `src-tauri/Cargo.toml` | Behoben (v3.7) | Top-Level `permissions: contents: read` nach Minimalprinzip; `contents: write` ausschließlich auf dem Release-Job `build-desktop` bei Tag-Push / manuellem Start. `zip 2.6.1` (6 gemeldete RUSTSEC-Advisories + transitive `chrono`-Warnung) in v3.7 komplett durch eigenen Pure-Rust-PKZIP-Writer + `flate2` ersetzt; automatisches `cargo test`, strikt fehlschlagendes `cargo audit`, `check-docs-sync.py` und CycloneDX-SBOM-Artefakt in CI. **Hinweis:** Die ältere C#-Batch-Hilfsdatei [`archive/legacy-csharp/MeshGenerator3D.cs`](../archive/legacy-csharp/MeshGenerator3D.cs) liegt archiviert und ist nicht Teil der Desktop-App. |
| **V11** | **Updater MITM / Rollback / Release-Notes-XSS** | `src-tauri/src/lib.rs`, `app.js`, `index.html` | Gehärtet (v3.9) | Standardmäßig **100 % offline** (`0` Netzwerkanfragen ohne Klick oder Opt-in-Haken). Desktop-Updates über fest codierte `https://github.com/23parsival23/bionischer-regalhalter/releases/latest/download/latest.json` mit Ed25519-Signaturpflicht (`tauri-plugin-updater` + `TAURI_UPDATER_PUBKEY`), `UPDATE_IN_PROGRESS`-Lock, Anti-Downgrade-SemVer (`compareSemver > 0`), `textContent`-Darstellung englischer Release Notes (`0 innerHTML`) und Allowlist-Check auf Release-URLs. |

---

## 3. Konformitätsanalyse nach EU Cyber Resilience Act (Verordnung (EU) 2024/2847)

### 3.1 Regulatorische Einordnung
- **Produkt mit digitalen Elementen:** Bionik-Regalhalter Studio (Desktop-Anwendung mit nativen Installern + PWA/Web-App).
- **Klassifizierung:** **Standard-Produkt (keine „Wichtig“- oder „Kritisch“-Klasse nach Anhang III/IV)** — reine lokale Offline-CAD-/FEM-Berechnungssoftware ohne Netzwerk-Konnektivität, Kryptografie-Infrastruktur oder Industrie-Steuerungsanbindung.
- **Open-Source- & Lizenz-Hinweis (Art. 2 Abs. 1 CRA):** Veröffentlicht unter einer nicht-kommerziellen Open-Source-Lizenz (`PolyForm-NC-1.0.0`-kompatibel, Rechteinhaber `23parsival23`). Solange die Software **kostenlos ohne kommerzielle Tätigkeit** (z. B. ohne Vertrieb gegen Entgelt, ohne kostenpflichtige Support-Verträge oder Monetarisierung) bereitgestellt wird, fällt sie nicht unter die Herstellerpflichten des CRA. Kommerzielle Nutzung bedarf zudem der ausdrücklichen Zustimmung des Rechteinhabers; ab dem **11.12.2027** gelten bei kommerzieller Bereitstellung Art. 13–14 & Anhang I (Meldepflichten Art. 14 bereits ab **11.09.2026**).

### 3.2 Bewertung nach Anhang I Teil I — Grundlegende Sicherheitsanforderungen an das Produkt

| CRA Anhang I Teil I | Anforderung | Status | Konkrete Evidenz im Projekt |
| :--- | :--- | :--- | :--- |
| **1. Sicherheitsniveau (Design/Default)** | Auslieferung ohne bekannte ausnutzbare Schwachstellen & sichere Standardkonfiguration | **Erfüllt** | Minimale Angriffsfläche (0 externe Web-Abhängigkeiten), strikte CSP in `index.html` & `tauri.conf.json`, `Cargo.lock` gepinnt, Tauri Capability minimal (`core:default`), alle Eingaben server- wie clientseitig geklemmt. |
| **2(a) Unbefugter Zugriff** | Schutz durch geeignete Authentifizierungs- / Zugriffsmechanismen | **N/A (Kein Remote-Zugang)** | Rein lokales Einzelbenutzer-Werkzeug ohne Netzwerk-Sockets, APIs oder Fernzugriff. Schreibzugriff erfolgt ausschließlich benutzerinitiiert via OS-Dateidialog. |
| **2(b) Vertraulichkeit** | Schutz gespeicherter/übertragener Daten | **Erfüllt** | Keine Nutzerkonten, keine Passwörter, keine Netzwerkübertragung (`connect-src 'self' ipc:`). Lokale Projektkonfiguration bleibt rein auf dem Gerät (`localStorage`). |
| **2(c) Integrität** | Schutz vor Manipulation von Code, Konfiguration & Ausgaben | **Teilweise (Signierung offen)** | Web-Ressourcen lokal gebündelt, JSON-Import schema- und typgeprüft. **Offen für kommerzielle Installer:** Authenticode (Windows) & Apple Notarization + `SHA256SUMS` für Releases. |
| **2(d) Datenminimierung** | Verarbeitung nur zwingend notwendiger Daten | **Erfüllt** | Zero-Telemetry; weder Analytics noch Crash-Uploads noch Update-Pings. |
| **2(e) Verfügbarkeit / Resilienz (DoS)** | Schutz gegen Überlastung und Verweigerung wesentlicher Funktionen | **Erfüllt** | `MAX_VOXELS`-Limits in JS (`45 Mio.`) & Rust (`65 Mio.`), FEM-Iterationslimit (`280`), File-Upload-Größenlimit (`32 KB`), Rust Export-Concurrency-Lock (`EXPORT_IN_PROGRESS`). |
| **2(f) Minimale Auswirkungen auf andere Dienste** | Keine negative Beeinträchtigung verbundener Netze/Geräte | **Erfüllt** | 0 ausgehende Verbindungen (`default-src 'none'`). |
| **2(g) Angriffsflächen-Begrenzung** | Minimierung von Schnittstellen & Privilegien | **Erfüllt** | Nur 2 Tauri-IPC-Commands (`get_app_info`, `export_bracket_file`), keine Shell-/Network-Plugins aktiviert. |
| **2(h)–(l) Protokollierung, Diagnose & Sicheres Löschen** | Logging, Sicherheitsupdates, Reset | **Erfüllt / Vorbereitet** | `#btnResetProject` löscht gespeicherte `localStorage`-Daten rückstandsfrei. Updates über neue signierte Releases / GitHub Releases; Service-Worker-Cache rotiert per Versionsnummer (`bionik-studio-v3.7`). |

### 3.3 Bewertung nach Anhang I Teil II — Schwachstellenbehandlung & Dokumentation

| CRA Anhang I Teil II / Art. 13–14 | Anforderung | Status | Evidenz & To-Do |
| :--- | :--- | :--- | :--- |
| **1. SBOM (Software Bill of Materials)** | Maschinenlesbare Komponentenliste (mind. Top-Level-Abhängigkeiten) | **Implementiert** | Web-Frontend: **0 externe Pakete**. Rust-Backend: in `src-tauri/Cargo.lock` gepinnt; CI-Job `ci-security-and-tests` erzeugt `rust-sbom-metadata.json` / CycloneDX JSON als Workflow-Artefakt (`eu-cra-sbom`). |
| **2. Schwachstellenprüfung & Behebung** | Regelmäßige Überprüfung & zeitnahe Updates ohne Verzögerung | **Implementiert (CI)** | `cargo test` & `cargo audit` im CI-Workflow verankert; empfohlen: GitHub Dependabot für Cargo & Actions aktivieren. |
| **3. Coordinated Vulnerability Disclosure (CVD)** | Kontaktstelle & veröffentlichte Richtlinie | **Erfüllt** | Veröffentlicht in [`SECURITY.md`](../SECURITY.md) mit 72-h-Rückmeldeziel und Hinweis auf GitHub Private Security Advisories. |
| **4. Support-Zeitraum & Nutzerhinweise** | Klare Angabe der Unterstützungsdauer & Sicherheitsanleitung | **Dokumentiert** | Support-Zeitraum & physischer Sicherheitshinweis sind im UI-Footer sowie in `SECURITY.md` und Abschnitt 5 festgelegt. |
| **5. Meldepflichten (Art. 14 CRA)** | Aktiv ausgenutzte Schwachstellen / schwere Vorfälle an CSIRT (BSI in DE) + ENISA | **Prozess definiert** | Bei kommerzieller Bereitstellung: Frühwarnung innerhalb **24 h**, Schwachstellenmeldung innerhalb **72 h**, Abschlussbericht nach **14 Tagen / 1 Monat** über das ENISA Single Reporting Platform Portal. |

### 3.4 SBOM-Kernübersicht (Direct Dependencies)

| Komponente | Ökosystem | Version / Constraint | Lizenz | Netzwerk- / Sicherheitsrolle |
| :--- | :--- | :--- | :--- | :--- |
| Web-UI & 3D/FEM-Core (`app.js`, `mesh-core.js`, `styles.css`) | Vanilla ES / WebGL1 / CSS | `v3.7.0` (Eigenentwicklung) | MIT | 0 Drittanbieter-Bibliotheken; läuft in Browser & Blob-WebWorker |
| `tauri` | Rust (`crates.io`) | `2.x` (`Cargo.toml`) | Apache-2.0 / MIT | Desktop-Fenster, WebView-Isolation & CSP-Durchsetzung |
| `tauri-plugin-dialog` | Rust (`crates.io`) | `2.x` (`Cargo.toml`) | Apache-2.0 / MIT | Nativer OS „Speichern unter“-Dialog |
| `serde` / `serde_json` | Rust (`crates.io`) | `1.x` (`Cargo.toml`) | MIT / Apache-2.0 | Typsichere IPC-Parameter-Deserialisierung |
| `rayon` | Rust (`crates.io`) | `1.10.x` (`Cargo.toml`) | MIT / Apache-2.0 | Datenparallele Voxel-Auswertung |
| `flate2` + Pure-Rust PKZIP | Rust (`crates.io` + Eigenanteil) | `1.x` | MIT / Apache-2.0 | DEFLATE-Kompression für `.3mf`-Archive ohne `zip`-Crate (`0` bekannte CVEs) |

---

## 4. TARA — Threat Analysis and Risk Assessment (ISO/SAE 21434 + STRIDE)

### 4.1 Schutzgüter (Assets)

| Asset ID | Schutzgut | Relevante Schutzziele |
| :--- | :--- | :--- |
| **A1** | WebView- & Browser-Ausführungskontext (JS + WebWorker + IPC) | Integrität, Vertraulichkeit |
| **A2** | Lokales Dateisystem des Nutzers (Exportierte `.stl`/`.3mf`/`.svg`/`.json`) | Integrität, Verfügbarkeit |
| **A3** | Parametrische Konstruktionsdaten & Material-/FEM-Berechnungskern | Integrität, Korrektheit, Physische Sicherheit (*Safety*) |
| **A4** | Verfügbarkeit von UI / CPU / RAM während Voxel-Meshing & FEM | Verfügbarkeit (*Availability*) |
| **A5** | Build- & Auslieferungskette (GitHub Actions, `Cargo.lock`, Release-Installer) | Integrität, Authentizität |
| **A6** | Lokale Persistenz (`localStorage` + exportierte Projekt-JSONs) | Integrität |

### 4.2 Bedrohungs- & Risikobewertung

**Bewertungsskala:**
- **Attack Feasibility:** `Low` (hoher Aufwand/spezialisiert), `Medium` (moderater Aufwand), `High` (trivial/ohne Hürde)
- **Impact:** `Low`, `Moderate`, `Major`, `Severe` (bei Personenschaden durch Regalbruch = *Safety / Severe*)
- **Risk:** `1` (vernachlässigbar) bis `5` (kritisch)

| ID | Asset | STRIDE | Bedrohungsszenario | Feasibility | Impact | Initial Risk | Bestehende / v3.6-Controls | Residual Risk | Entscheidung |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **T01** | A1 | Tampering / Elevation | Einschleusen von Schadcode (XSS) über manipulierte Projektdatei, Namen oder UI-Eingaben | Medium | Major | **3 (Hoch)** | Striktes CSP (`default-src 'none'`, `object-src 'none'`), Verzicht auf `innerHTML`/`eval`, `escapeXml()`, Prototype-Pollution-Reviver + JSON-Schema-Validierung | **1 (Niedrig)** | **Mitigiert** |
| **T02** | A1/A6 | Tampering | Manipulation von `localStorage` durch lokale Dritte / Erweiterungen zwecks Absturz oder extremen Maßen | Low | Moderate | **2 (Mittel)** | Try/Catch-JSON-Parse, Größenlimit `32 KB`, vollständiges Re-Clamping (`clampNum`) und Enum-Allowlist in `applyProjectState()` | **1 (Niedrig)** | **Mitigiert** |
| **T03** | A2 | Tampering | Unerwartetes Überschreiben sensibler Dateien via manipuliertem Pfad beim paarweisen Export (`_L`/`_R`) | Low | Major | **3 (Hoch)** | Pfadauswahl nur über OS-Save-Dialog; bereinigter ASCII-Alphanum-Dateistamm (`safe_stem`) in `lib.rs` | **1 (Niedrig)** | **Mitigiert** |
| **T04** | A4 | Denial of Service | Speicherüberlauf / System-Freeze durch extreme Voxel-Auflösung oder parallele IPC-Exportaufrufe | Medium | Moderate | **3 (Hoch)** | Hartes `MAX_VOXELS`-Limit (JS 45M, Rust 65M), `EXPORT_IN_PROGRESS`-Atomics-Lock in `lib.rs`, Worker-Auslagerung | **1 (Niedrig)** | **Mitigiert** |
| **T05** | A2 | Tampering | Ausführung von Skripten beim Öffnen exportierter `.svg`-Bohrschablonen in Drittanbietern | Low | Moderate | **2 (Mittel)** | Kein `<script>`/`<foreignObject>`, striktes `escapeXml()` auf allen Textfeldern, numerisch gerundete Koordinaten | **1 (Niedrig)** | **Mitigiert** |
| **T06** | A5 | Spoofing / Tampering | Manipulation von Drittanbieter-Crates oder Build-Artefakten (Supply Chain Attack) | Low | Severe | **4 (Hoch)** | Gepinnte `Cargo.lock`, reduzierte `zip`-Features, `cargo audit` + SBOM in CI, minimale `permissions` in GitHub Actions. **Offen:** Code Signing für Windows/macOS | **2 (Mittel — offen bis Signing)** | **Teilweise mitigiert (To-Do vor Release)** |
| **T07** | A3 | Information Disclosure | Abfluss lokaler Konstruktionsdaten ins Internet | Low | Low | **1 (Niedrig)** | 100 % Offline, CSP verbietet ausgehende Connections, Service Worker origin-beschränkt | **1 (Sehr niedrig)** | **Akzeptiert** |
| **T08** | A3 | *Safety* (Physisch) | Überlastung eines montierten Regals durch Fehlinterpretation vereinfachter FEM-/Dauerlastwerte, schlechte Layer-Haftung oder falsche Dübel | Medium | Severe | **4 (Hoch)** | Synchronisierte Materialtabelle + FEM (Kriechen, Temperatur 0–50 °C, Z-Druckrichtung, Infill-Modell, SF 2,5, Warnsymbole, DIN-9021 U-Scheiben-Option), prominenter Haftungshinweis | **2 (Mittel — Nutzerverantwortung)** | **Mitigiert & Akzeptiert (Kein Ersatz für geprüfte Baustatik)** |
| **T09** | A2 | Information Disclosure | Browser öffnet lokale `.html` über `file://` mit nachgeladenen Fremdskripten | Low | Moderate | **2 (Mittel)** | Eigenständige Standalone-HTML mit komplett eingebettetem JS/CSS und eigener restriktiver CSP (`default-src 'none'`); 0 CDN-Links | **1 (Niedrig)** | **Mitigiert** |

---

## 5. Veröffentlichungs-Checkliste (Vor öffentlichem / kommerziellem Release)

1. **Code-Signing einrichten (Pflicht für Vertrauen & Windows SmartScreen / macOS Gatekeeper):**
   - Pipeline-Integration ist in [`.github/workflows/build-desktop.yml`](../.github/workflows/build-desktop.yml) und [`docs/CODE_SIGNING_SETUP.md`](CODE_SIGNING_SETUP.md) vorbereitet (`✓`, fällt ohne hinterlegte Secrets sauber auf unsignierte Community-Builds zurück).
   - Windows: EV-/Authenticode-Zertifikat via `WINDOWS_CERT_PFX_BASE64` + `WINDOWS_CERT_PASSWORD` (bzw. Azure Trusted Signing) als Repository Secrets hinterlegen.
   - macOS: Apple Developer ID Application + Notarization (`APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY`, `APPLE_ID`, `APPLE_PASSWORD`, `APPLE_TEAM_ID` Secrets).
   - Linux & Release-Assets: Automatischer Job `publish-checksums` erzeugt bei jedem `v*`-Tag-Release `SHA256SUMS.txt` (sowie [`installers/SHA256SUMS.txt`](../installers/SHA256SUMS.txt) im Repo `✓`).
2. **Kontinuierliche Schwachstellenüberwachung:**
   - GitHub *Dependabot* (Cargo & GitHub Actions) + *Private Vulnerability Reporting* in den Repository-Einstellungen aktivieren.
   - CI-Workflow auf GitHub erfolgreich geprüft (`✓ cargo test`, `cargo audit`, `check-docs-sync.py`, `eu-cra-sbom` in Run `49141561282`).
3. **Physische Kalibrierungsprüfung (Engineering-Praxis):**
   - 1–2 Referenzhalter (z. B. Design A PETG 300 mm und Design F 170 mm) real bis zum Bruch bzw. mit Prüfgewicht belasten und Verformung $\Delta$ mit den FEM-Prognosen abgleichen.
