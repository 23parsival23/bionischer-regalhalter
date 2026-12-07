# Produktdokumentation: Bionische Regalhalterung (3D-Modell)

## 1. Übersicht & Konzept
- **Objekttyp:** Bionisch optimierte Schwerlast-Regalhalterung
- **Designprinzip:** Organische Verästelung zur gleichmäßigen Kraftableitung, inspiriert von natürlichen Baum- und Knochenstrukturen.
- **Einsatzbereich:** Wandmontage für Regalböden (Innenbereich, Werkstatt, Wohnraum).

---

## 2. Technische Spezifikationen (Referenzwerte)

| Parameter | Wert (Originalvorlage) | Modellskalierung (Empfehlung) |
| :--- | :--- | :--- |
| **Höhe (Wandschenkel)** | 205 mm | 205 mm |
| **Tiefe (Auflageschenkel)** | 300 mm | ~300 mm (proportional skaliert) |
| **Breite / Schenkeldicke** | 30 mm | ~30 mm |
| **Befestigung Wand** | 3 Bohrungen (für Schrauben Ø 6–8 mm) | Integrierte Senkbohrungen |
| **Befestigung Regalbrett** | 1 Bohrung (vorderes Ende) | Integrierte Bohrung |
| **Empfohlene Traglast (Stahl)** | ≥ 50 kg pro Paar | *Hinweis beachten!* |

> **Wichtiger statischer Hinweis:** Das KI-generierte 3D-Modell dient als **Form- und Geometriereferenz**. Die reale Tragfähigkeit bei 3D-gedruckten Bauteilen hängt maßgeblich vom verwendeten Material (z. B. PETG, ABS, PA-CF), der Druckorientierung und dem Infill ab.

---

## 3. Analyse & Geometriedaten

- **Modell-Topologie:** Dreiecksnetz (Triangulated Mesh)
- **Wasserdicht (Watertight):** Ja (vollständig geschlossenes Volumen, keine offenen Löcher)
- **Nicht-mannigfaltige Kanten (Non-manifold edges):** 0
- **Wandstärken-Status (bei 205 mm Höhe):**
  - Getestet für FDM-Druckverfahren (Mindestwandstärke: 1,0 mm)
  - **Ergebnis:** 0 % kritische Dünnwände (hervorragend für FDM-Fertigung geeignet)

---

## 4. Empfohlene 3D-Druckeinstellungen (FDM)

Um maximale Stabilität für eine Regalhalterung zu erreichen:

| Einstellung | Empfohlener Wert |
| :--- | :--- |
| **Druckorientierung** | Flach auf die Seite legen (Layer verlaufen entlang der Schenkel für optimale Zug-/Biegefestigkeit) |
| **Material** | PETG, ASA/ABS oder kohlefaserverstärktes Filament (z. B. PETG-CF / PA-CF) |
| **Wandlinien (Perimeter)** | 4 bis 6 Wandlinien (erhöht die Festigkeit deutlich mehr als nur Infill) |
| **Infill (Füllung)** | 35 % – 50 % (Gyroid oder kubisch) |
| **Deck-/Bodenschichten** | Mindestens 5 Schichten oben und unten |
| **Stützstrukturen (Supports)** | Kaum bis gar nicht nötig, wenn flach auf die Seite gelegt gedruckt wird |

---

## 5. Export & Download-Schritte

1. Wählen Sie die Modellkarte in der Canvas-Ansicht aus.
2. Klicken Sie auf **Download**.
3. Wählen Sie das Format **STL** (oder alternativ OBJ / 3MF).
4. Im Export-Dialog können Sie die Zielhöhe direkt auf **205 mm** einstellen.
