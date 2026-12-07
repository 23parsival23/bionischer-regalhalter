# Bionik-Regalhalter Studio & 3D-Skulptur-Generator (v2.1)

![Bionischer Regalhalter v2.1 Preview](preview.png)

Parametrisches 3D-CAD-Projekt und interaktives Berechnungs-/Konstruktionsstudio für den **bionischen Schwerlast-Regalhalter** in **Version 2.1**: weich geglättete, organische Längsrinnen (Hohlkehlen) ohne Voronoi-Knicke, verstärkte untere Druckstrebe sowie kontinuierliche 3D-Z-Aufweitung und G2-Wurzelübergänge.

![4-Ansichten Kontrollrender v2.1](control_4view.png)

## Verbesserungen in Version 2.1

* **Silky-Smooth Hohlkehlen (2-Pass 2D-Gaussian-Blur + Taubin 10×):** Beseitigt jede kantige Linie in den Kehlen und lässt die flachen, organisch geschwungenen Längsrinnen zwischen leicht erhabenen, abgerundeten Randwülsten weich an den Knoten verzweigen und sanft auslaufen.
* **Verstärkte untere Druckstrebe & ausgewogene Proportionen:** Die unterste Strebe zwischen unterem Durchbruch und unterer Wandwurzel wurde muskulös verbreitert, passend zur oberen Fachwerk-Geometrie der Referenzbilder.
* **Kontinuierliche 3D-Breitenvariation & G2 Root Blending:** Nahtloser Z-Übergang von `~13–17 mm` Strebenbreite auf volle `30 mm` Flanschbreite mit `R = 2,2 mm` Außenkanten-Verrundung.
* **100 % plane Kontaktflächen & `3+2` freie Senkbohrungen:** Wand (`X = 0`) und Regalbrettauflage (`Y = 205 mm`) plan; **3 Wand-** und **2 Regal-Senkbohrungen** frei zugänglich.

## Enthaltene Dateien

- **`BionicCore.cs` & `MeshGenerator3D.cs`** – Paralleler C#-3D-SDF-Kern mit 2-Pass-Gaussian-Smoothing auf dem Medialfeld, Marching-Cubes-Extraktion, 10× Taubin-Glättung, nativem `.stl`- & `.3mf`-Export sowie 4-Ansichten-Studio-Renderer.
- **`Erzeuge-STL.ps1`** – Parametrischer PowerShell-Generator für beliebige Regaltiefen, Traglasten und Halteranzahlen:
  ```powershell
  .\Erzeuge-STL.ps1 -RegaltiefeMm 300 -TraglastKg 50 -AnzahlHalter 2
  ```
- **Fertige 3D-Druck-Modelle (`100 %` wasserdicht):**
  - **`bionischer_regalhalter.stl`** & **`bionischer_regalhalter.3mf`** (`300 × 205 × 30 mm`, `645.740` Dreiecke, `294,8 cm³`, `Watertight=True (bnd=0, nm=0)`)
  - **`bionischer_regalhalter_300mm_50kg.stl`** (`300 × 205 × 30 mm`, Referenzgröße)
  - **`bionischer_regalhalter_250mm_35kg.stl`** (`250 × 171 × 26 mm`, `392.544` Dreiecke, `177,6 cm³`, `Watertight=True`)
- **`bionischer_regalhalter.sc` / `.step` / `_script.json`** – SolidCraft-CAD-Varianten & Referenzdokumentation (`Meshy Bionischer Wandhalter.md`).
- **`index.html`** – Interaktives **7-sprachiges Bionik-Regalhalter Studio** (`DE, EN, ES, FR, PT, ZH, JA`), direkt im Browser per Doppelklick startbar, synchronisiert auf den **v2.1-3D-Hohlkehlen-Kern** inkl. Plattenmaterial-Datenbank (`Custom Material`), dynamischer FDM-Einstellungen und Traglastvergleich.
