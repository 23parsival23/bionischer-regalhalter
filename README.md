# Bionik-Regalhalter Studio & SolidCraft B-Rep Generator

![Bionischer Regalhalter 1:1 SolidCraft](preview.png)

Parametrisches CAD-Projekt und interaktives Berechnungs-/Konstruktionsstudio für den **bionischen Schwerlast-Regalhalter** im 1:1-Referenzdesign (`300 × 205 × 30 mm`, 3 Senkbohrungen an der Wandplatte, 1 vordere Senkbohrung im Auflageschenkel, zentrale B-Rep-Spline-Stegstruktur mit 3 organischen Aussparungen).

## Enthaltene Dateien

- **`bionischer_regalhalter.sc`** – Natives parametrisches **SolidCraft**-CAD-Modell (`300 × 205 × 30 mm`, geschlossener Wasserdicht-Einzelkörper `Bracket`, `188,0 cm³`).
- **`bionischer_regalhalter.step`** – Exaktes B-Rep **STEP**-CAD-Modell für weitere CAD-Bearbeitung.
- **`bionischer_regalhalter.stl`** & **`bionischer_regalhalter.3mf`** – Fein aufgelöste, 100 % wasserdichte 3D-Druck-Dateien für Bambu Studio, PrusaSlicer und OrcaSlicer.
- **`bionischer_regalhalter_script.json`** – Vollständiges 26-Schritte SolidCraft-Skript des Modells.
- **`Erzeuge-STL.ps1`** – Parametrischer **SolidCraft-CLI-Generator** für exakte B-Rep `.stl`, `.3mf` oder `.step`-Varianten bei beliebiger Regaltiefe, Traglast und Halteranzahl:
  ```powershell
  .\Erzeuge-STL.ps1 -RegaltiefeMm 250 -TraglastKg 35 -AnzahlHalter 2
  ```
- **Vorexportierte SolidCraft-Varianten**:
  - **`bionischer_regalhalter_300mm_50kg.stl`** (`300 × 205 × 30 mm`, Referenzdesign)
  - **`bionischer_regalhalter_250mm_35kg.stl`** (`250 × 170,8 × 26,3 mm`)
- **`index.html`** – Interaktives **7-sprachiges Bionik-Regalhalter Studio** (`DE, EN, ES, FR, PT, ZH, JA`), direkt im Browser per Doppelklick startbar:
  - Eingabe von **Regalbodentiefe, Regallänge, Plattendicke, Plattenmaterial (`Custom Material` editierbar), Ziel-Traglast (kg)** und **Halteranzahl**
  - **Echtzeit-3D-Vorschau** (synchronisiert auf die exakte 1:1 SolidCraft-Spline-Geometrie) & 1-Klick-STL-Export
  - Dynamische **FDM-Druckereinstellungen** und **tabellarischer Traglast-Vergleich** (`PLA`, `PLA+`, `PETG`, `ASA/ABS`, `PETG-CF`, `PC`, `PA6-CF`) mit Dauerlast-Kriechfaktor & Sicherheitsfaktor `SF = 2,5`
