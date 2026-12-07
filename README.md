# Bionik-Regalhalter Studio & 3D-Skulptur-Generator (v2.0)

![Bionischer Regalhalter v2.0 Preview](preview.png)

Parametrisches 3D-CAD-Projekt und interaktives Berechnungs-/Konstruktionsstudio für den **bionischen Schwerlast-Regalhalter** in **Version 2.0**: vollständig überarbeitet von einer flachen 2,5D-Extrusion hin zu einer **volumetrisch skulpturierten 3D-Bionik** mit konkaven Längsrinnen (Hohlkehlen), kontinuierlicher 3D-Z-Aufweitung und nahtlosen G2-Wurzelübergängen.

![4-Ansichten Kontrollrender v2.0](control_4view.png)

## Neuerungen in Version 2.0

* **Echte 3D-Seitenprofilierung (Hohlkehlen / Längsrinnen):** Entlang der geschwungenen Mittellinie jeder Strebe formen sanft eingetiefte Längsrinnen zwischen erhabenen Randwülsten einen guss- und knochenähnlichen Doppel-T-Querschnitt, der sich an jedem Knoten nahtlos verzweigt.
* **Kontinuierliche 3D-Breitenvariation (Z-Achse) & G2 Root Blending:** Im Fachwerk schmaler (`~13–17 mm`) schwellen alle Streben zu Wand- und Regalflansch hin organisch auf bis zu `~28–30 mm` an und verschmelzen kantenfrei per kubischem `Smooth-Min`.
* **100 % plane Montageflächen & freier Zugang:** Wandseite (`X = 0`) und Regalauflage (`Y = 205 mm`) sind exakt plan; **3 Wand-Senkbohrungen** + **2 Regal-Senkbohrungen** (`X = 48 mm` im oberen Eckfenster sowie `X = 274 mm` vorn) sind frei von Überhängen.
* **Natives `.3mf` & hochauflösendes `.stl`:** Direkt über das Marching-Cubes-Verfahren (`0,48 mm` Voxelgröße, Taubin-Glättung, 100 % wasserdicht) generiert.

## Enthaltene Dateien

- **`BionicCore.cs` & `MeshGenerator3D.cs`** – Hochauflösender paralleler C#-3D-SDF-Kern mit Marching-Cubes-Extraktion, Taubin-Glättung, nativem `.stl`- & `.3mf`-Export sowie 4-Ansichten-Studio-Renderer.
- **`Erzeuge-STL.ps1`** – Parametrischer PowerShell-Generator für beliebige Regaltiefen, Traglasten und Halteranzahlen:
  ```powershell
  .\Erzeuge-STL.ps1 -RegaltiefeMm 300 -TraglastKg 50 -AnzahlHalter 2
  ```
- **Fertige 3D-Druck-Modelle (`100 %` wasserdicht):**
  - **`bionischer_regalhalter.stl`** & **`bionischer_regalhalter.3mf`** (`300 × 205 × 30 mm`, `640.804` Dreiecke, `270,1 cm³`, `bnd = 0, nm = 0`)
  - **`bionischer_regalhalter_300mm_50kg.stl`** (`300 × 205 × 30 mm`, Referenzgröße)
  - **`bionischer_regalhalter_250mm_35kg.stl`** (`250 × 171 × 26 mm`, `390.708` Dreiecke, `162,9 cm³`)
- **`bionischer_regalhalter.sc` / `.step` / `_script.json`** – SolidCraft-CAD-Varianten & Referenzdokumentation (`Meshy Bionischer Wandhalter.md`).
- **`index.html`** – Interaktives **7-sprachiges Bionik-Regalhalter Studio** (`DE, EN, ES, FR, PT, ZH, JA`), direkt im Browser per Doppelklick startbar, synchronisiert auf den **v2.0-3D-Hohlkehlen-Kern** inkl. Plattenmaterial-Datenbank (`Custom Material`), dynamischer FDM-Einstellungen und Traglastvergleich.
