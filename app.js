/* Bionik-Regalhalter Studio v3.0 - Hardened UI, WebGL FEM Stress & Web Worker Export */
(() => {
  'use strict';
  if (typeof document === 'undefined' || !window.BionicMeshCore) return;

  const meshCore = window.BionicMeshCore;
  const isTauriDesktop = Boolean(
    window.__TAURI__ &&
    window.__TAURI__.core &&
    typeof window.__TAURI__.core.invoke === 'function'
  );

  // =========================================================================
  // 1. MULTI-LANGUAGE DICTIONARY (DE primary + EN + ES, FR, PT, ZH, JA)
  // =========================================================================
  const I18N = {
    de: {
      appTitle: "Bionik-Regalhalter Studio",
      appBadge: "v3.0 • Offline PWA • 3 Designs • 3D-FEM",
      appBadgeDesktop: "v3.0 Desktop • Rust 3D • 3D-FEM",
      appSub: "Automatische 3D-Konstruktion im organischen Referenzdesign inkl. Platten-Kennwerten, Slicer-Profil & Traglasttabelle",
      dlStl: ".STL herunterladen",
      dlStlPair: ".STL-Paar (L+R ZIP)",
      calcStl: "Berechne Fein-STL...",
      doneStl: "STL gespeichert",
      dl3mf: ".3MF herunterladen",
      dl3mfPair: ".3MF-Paar (L+R)",
      calc3mf: "Berechne Fein-3MF...",
      done3mf: "3MF gespeichert",
      nativeExporting: "Rust 3D-Export läuft...",
      workerErr: "Export fehlgeschlagen",
      presetsLabel: "Vorlagen:",
      pre1: "Bücherbord (200 mm • 20 kg)",
      pre2: "Wohnregal (250 mm • 35 kg)",
      pre3: "Referenz-Design (300 mm • 50 kg)",
      pre4: "Schwerlast (350 mm • 80 kg • 3×)",
      pre5: "Kompakt 125×125 (15 kg)",
      sec1Title: "1. Regalboden, Plattenmaterial & Gewicht",
      lblFilament: "Halter-Material (Filament für FEM & Slicer)",
      boardBadge: "Platte",
      lblDepth: "Regalbodentiefe",
      lblLength: "Regalbodenlänge (Breite)",
      lblLoad: "Gewünschte Nutzlast",
      lblCount: "Anzahl Halter",
      lblBoardThick: "Plattendicke",
      lblBoardMat: "Platten- / Holzmaterial",
      matPropsHeader: "Hinterlegte Platten-Kennwerte (editierbar → Custom Material)",
      lblRho: "Dichte (kg/m³)",
      lblEMod: "E-Modul (MPa)",
      lblSigma: "Biegefest. (MPa)",
      boardSagOk: "Brett-Durchbiegung",
      boardSagWarn: "Brett biegt durch – mehr Halter oder dickere Platte empfohlen!",
      advTitle: "Feinabstimmung (Ausrichtung L/R, Strebenstärke & Schrauben-Ø)",
      lblSide: "Ausrichtung (L/R)",
      sideLeft: "Links (L)",
      sideRight: "Rechts (R – gespiegelt)",
      sidePair: "Paar: Links + Rechts (L+R)",
      sideBarLbl: "Ausgabe / Seite:",
      sideBtnL: "Links (L)",
      sideBtnR: "Rechts (R)",
      sideBtnPair: "Paar (L+R)",
      lblBeef: "Bionik-Strebenstärke",
      designLbl: "Design-Variante",
      optDesignA: "Design A: Organisch (Rundstreben)",
      optDesignB: "Design B: Topologie-Fachwerk (3D-Gabel)",
      optDesignC: "Design C: Kompakt 125×125 (Offene Ecke)",
      desATitle: "A: Organisch",
      desASub: "42 mm • 3+2",
      desBTitle: "B: Topologie 3D",
      desBSub: "3D-Gabel • 2+2",
      desCTitle: "C: Kompakt 1:1",
      desCSub: "Offene Ecke • 3+3",
      lblWallScrew: "3× Wandschrauben-Ø (fix)",
      lblWallScrewTopo: "2× Wandschrauben-Ø (fix)",
      lblWallScrewCompact: "3× Wandschrauben-Ø (fix)",
      lblShelfScrew: "2× Holzschrauben-Ø (fix)",
      lblShelfScrewCompact: "3× Holzschrauben-Ø (fix)",
      tabSingle: "3D-Einzelhalter",
      tabAssembly: "Regal-Montage",
      tabStress: "Stress-Analyse (FEM)",
      tabBed: "FDM-Drucklage",
      femLoadLbl: "Last-Position",
      femLoadUniform: "Flächenlast (50 %)",
      femLoadFront: "Vorderlast (75 %)",
      femLoadEdge: "Vorderkante (90 %)",
      femInfillLbl: "FDM-Füllung",
      femInfillStd: "Standard (4W / 35%)",
      femInfillStrong: "Stark (6W / 50%)",
      femInfillSolid: "Massiv (100 %)",
      femOrientLbl: "Druckrichtung",
      femOrientFlat: "Liegend (X/Y)",
      femOrientUp: "Stehend (Z-Layer)",
      femDurLbl: "Belastungsdauer",
      femDurLong: "Dauerlast (Creep)",
      femDurShort: "Kurzzeitlast",
      femExagLbl: "Verformung",
      femLegTitle: "Von-Mises",
      resetCam: "Kamera zentrieren",
      screwOverlay: "3× Wand (Ø {w}, seitl. +{off} mm) • 2× Brett (Ø {s})",
      screwOverlayTopo: "2× Wand (Ø {w}, Kanal frei) • 2× Brett (Ø {s})",
      screwOverlayCompact: "3× Wand (Ø {w}) • 3× Brett (Ø {s}, offene Ecke)",
      orbitHint: "Dreiecke • Links: Drehen • Rechts/Shift: Schieben • Mausrad: Maus-Zoom",
      kpi1: "Halter-Maße (L×H×Flansch)",
      kpi2: "Biegemoment / Halter",
      kpi3: "Zugkraft oberer Dübel",
      kpi4: "Befestigungs-Bohrungen",
      holesVal: "3× Wand (seitlich) / 2× Brett",
      holesValTopo: "2× Wand (Kanal) / 2× Brett",
      holesValCompact: "3× Wand / 3× Brett (1:1)",
      sec2Title: "2. Empfohlene FDM-Druckereinstellungen",
      sec2Sub: "Abgestimmt auf die echte 3D-T-Flansch- & Rundstreben-Bionik – klicken Sie in der Tabelle auf ein Material",
      sl1: "Drucklage", slOrient: "Seitenlage (X/Y-Bahnen)", sl1Sub: "Max. Faser-Zugfestigkeit",
      sl2: "Wandlinien (Walls)", slWallsUnit: "Linien", sl2Sub: "Trägt Hauptbiegelast",
      sl3: "Infill & Muster", sl3Sub: "Isotroper 3D-Kern",
      sl4: "Schichthöhe / Deckel", sl4Sub: "Saubere 3D-Rundungen",
      sl5: "Düse / Heizbett", slFanLbl: "Lüfter",
      sl6: "Stützstruktur", slSupport: "Baum-Support (Tree)", sl6Sub: "Nur auf Druckbett (~8 g)",
      slicerTip: "Druck-Empfehlung ({mat}): Da die runden bionischen Streben wie im Vorbild mittig auf dem 30-mm-T-Flansch sitzen, ergibt Seitenlage mit aktiviertem Baum-Support (Tree Support nur vom Druckbett) endlose X/Y-Perimeter entlang Zuggurt & Druckbogen. Alternativ komplett stützfrei: Wandplatte flach aufs Druckbett legen (reduziert maximale Zuglast um ca. 30 %).",
      slicerTipTopo: "Druck-Empfehlung Topologie ({mat}): Im Fachwerk-Design laufen die 3D-Gabelstreben räumlich zusammen. Seitenlage mit Baum-Support (nur auf Druckbett) richtet alle X/Y-Perimeter exakt entlang von Druckgurt und V-Zugstreben aus. Die 2×2 zentrischen Bohrungen behalten ≥ 14 mm freien Schraubkanal.",
      slicerTipCompact: "Druck-Empfehlung Kompakt 1:1 ({mat}): Im 125×125-Design mit getrennten Flanschen tragen geschlossene Seitenwände das Biegemoment über Zugmembran und vordere 3-Gabel-Streben ab. Seitenlage mit Baum-Support (nur auf Druckbett) sorgt für endlose Zugfasern entlang der Diagonalen.",
      sec3Title: "3. Tabellarische Traglast-Abschätzung nach Druckmaterial (Gesamtregal)",
      sec3Sub: "Sichere Dauer-Traglast des Regals inkl. Kriechfaktor (Creep), Knickprüfung der runden Hauptstrebe & Sicherheitsfaktor SF = 2,5",
      matSummaryOk: "{n} von {tot} Materialien halten {w} kg Dauerlast sicher",
      matSummaryLow: "Für {w} kg bitte Halteranzahl erhöhen oder Carbon-/PC-Filament wählen",
      th1: "FDM-Material", th2: "Max. Dauerlast (SF 2,5)", th3: "Kurzzeit-Last", th4: "Eignung für Zielgewicht",
      th5: "Durchbiegung", th6: "Filament (alle Halter)", th7: "Eigenschaften & Dauerlast-Hinweis",
      stOpt: "Optimal geeignet", stOk: "Geeignet", stWarn: "Grenzwertig (+1 Halter)", stNo: "Nicht ausreichend",
      disclaimerTitle: "Hinweis zur Statik & Eigenverantwortung:",
      disclaimerText: "Alle Berechnungen sind vereinfachte Ingenieur-Richtwerte und ersetzen keine geprüfte Statik bzw. FEM-Analyse. Die tatsächliche Tragfähigkeit hängt maßgeblich von Druckqualität, Layer-Haftung, Materialfeuchte, Schrauben, Dübeln und der Wandbeschaffenheit ab. Verwendung auf eigene Verantwortung; 100 % Offline-Ausführung ohne Telemetrie.",
      boards: {
        oak: "Eiche Massivholz", beech: "Buche Massivholz", spruce: "Fichte / Kiefer Leimholz",
        walnut: "Nussbaum Massivholz", ash: "Esche Massivholz", bamboo: "Bambus Massivplatte",
        birch_ply: "Birke Multiplex (Sperrholz)", mdf: "MDF-Platte", chipboard: "Spanplatte / Dekorplatte",
        osb: "OSB-Platte", acrylic: "Acrylglas (PMMA)", glass: "ESG-Sicherheitsglas",
        custom: "★ Custom Material (Eigene Werte)"
      },
      matNotes: {
        pla: "Hohe Steifigkeit, kriecht jedoch unter Dauerlast (Creep) und erweicht ab 50 °C.",
        plaplus: "Zäher als Standard-PLA; gut für leichte bis mittlere Bücher- & Dekoregale.",
        petg: "Zäh-elastisch ohne Sprödbruch, wenig Kriechen – Preis-Leistungs-Empfehlung!",
        asa: "Wärmefest bis 95 °C, UV-stabil und dauerstandfest (geschlossener Bauraum).",
        petgcf: "Extrem steif, minimale Durchbiegung & edle matte Optik wie gepulverter Stahl.",
        pc: "Sehr hohe Zug- und Dauerfestigkeit für schwere Lastregale (Heißend ≥ 270 °C).",
        pacf: "Maximale Tragfähigkeit & Steifigkeit im FDM-Druck (gehärtete Düse nötig)."
      }
    },
    en: {
      appTitle: "Bionic Shelf Bracket Studio",
      appBadge: "v3.0 • Offline PWA • 3 Designs • 3D-FEM",
      appBadgeDesktop: "v3.0 Desktop • Rust 3D • 3D-FEM",
      appSub: "Automated 3D CAD generator matching the organic reference aesthetic with editable board properties, slicer settings & load table",
      dlStl: "Download .STL",
      dlStlPair: "Download .STL Pair (L+R ZIP)",
      calcStl: "Generating Fine STL...",
      doneStl: "STL Downloaded",
      dl3mf: "Download .3MF",
      dl3mfPair: "Download .3MF Pair (L+R)",
      calc3mf: "Generating Fine 3MF...",
      done3mf: "3MF Downloaded",
      nativeExporting: "Rust 3D Export...",
      workerErr: "Export failed",
      presetsLabel: "Presets:",
      pre1: "Book Ledge (200 mm • 20 kg)",
      pre2: "Living Shelf (250 mm • 35 kg)",
      pre3: "Reference Design (300 mm • 50 kg)",
      pre4: "Heavy Duty (350 mm • 80 kg • 3×)",
      pre5: "Compact 125×125 (15 kg)",
      sec1Title: "1. Shelf Board, Material & Target Load",
      lblFilament: "Bracket Material (Filament for FEM & Slicer)",
      boardBadge: "Board",
      lblDepth: "Shelf Board Depth",
      lblLength: "Shelf Board Length (Width)",
      lblLoad: "Desired Payload Weight",
      lblCount: "Bracket Count",
      lblBoardThick: "Board Thickness",
      lblBoardMat: "Board / Wood Material",
      matPropsHeader: "Stored Board Properties (edit any field → Custom Material)",
      lblRho: "Density (kg/m³)",
      lblEMod: "Young's Mod. (MPa)",
      lblSigma: "Bending Str. (MPa)",
      boardSagOk: "Mid-span sag",
      boardSagWarn: "Board span sag high – add a bracket or increase thickness!",
      advTitle: "Fine-Tuning (L/R Side, Strut Scale & Fixed Screw Sizes)",
      lblSide: "Orientation (L/R)",
      sideLeft: "Left (L)",
      sideRight: "Right (R – Mirrored)",
      sidePair: "Pair: Left + Right (L+R)",
      sideBarLbl: "Output / Side:",
      sideBtnL: "Left (L)",
      sideBtnR: "Right (R)",
      sideBtnPair: "Pair (L+R)",
      lblBeef: "Bionic Strut Scale",
      designLbl: "Design Variant",
      optDesignA: "Design A: Organic Web (Round Struts)",
      optDesignB: "Design B: Topology Truss (3D Wishbone)",
      optDesignC: "Design C: Compact 125×125 (Open Corner)",
      desATitle: "A: Organic",
      desASub: "42 mm • 3+2",
      desBTitle: "B: Topology 3D",
      desBSub: "3D Wishbone • 2+2",
      desCTitle: "C: Compact 1:1",
      desCSub: "Open Corner • 3+3",
      lblWallScrew: "3× Wall Screw Ø (fixed)",
      lblWallScrewTopo: "2× Wall Screw Ø (fixed)",
      lblWallScrewCompact: "3× Wall Screw Ø (fixed)",
      lblShelfScrew: "2× Wood Screw Ø (fixed)",
      lblShelfScrewCompact: "3× Wood Screw Ø (fixed)",
      tabSingle: "3D Single Bracket",
      tabAssembly: "Shelf Assembly",
      tabStress: "Stress Analysis (FEM)",
      tabBed: "FDM Print Bed",
      femLoadLbl: "Load Position",
      femLoadUniform: "Uniform (50%)",
      femLoadFront: "Front-Weighted (75%)",
      femLoadEdge: "Front Edge (90%)",
      femInfillLbl: "FDM Infill",
      femInfillStd: "Standard (4W / 35%)",
      femInfillStrong: "Strong (6W / 50%)",
      femInfillSolid: "Solid (100%)",
      femOrientLbl: "Print Orientation",
      femOrientFlat: "Side-Lying (X/Y)",
      femOrientUp: "Upright (Z-Layer)",
      femDurLbl: "Load Duration",
      femDurLong: "Sustained (Creep)",
      femDurShort: "Short-Term",
      femExagLbl: "Deformation",
      femLegTitle: "Von Mises",
      resetCam: "Center Camera",
      screwOverlay: "3× Wall (Ø {w}, side +{off} mm) • 2× Shelf (Ø {s})",
      screwOverlayTopo: "2× Wall (Ø {w}, clear channel) • 2× Shelf (Ø {s})",
      screwOverlayCompact: "3× Wall (Ø {w}) • 3× Shelf (Ø {s}, open corner)",
      orbitHint: "tris • Left: Orbit • Right/Shift: Pan • Wheel: Cursor Zoom",
      kpi1: "Size (L×H×Flange)",
      kpi2: "Moment / Bracket",
      kpi3: "Top Wall Plug Pull",
      kpi4: "Mounting Holes",
      holesVal: "3× Wall (Side) / 2× Shelf",
      holesValTopo: "2× Wall (Clear) / 2× Shelf",
      holesValCompact: "3× Wall / 3× Shelf (1:1)",
      sec2Title: "2. Recommended FDM Printer Settings",
      sec2Sub: "Tuned for true 3D T-flange + round bionic struts – click any filament row below to switch profile",
      sl1: "Orientation", slOrient: "Side-Lying (X/Y Loops)", sl1Sub: "Max tensile strand strength",
      sl2: "Wall Loops (Perimeters)", slWallsUnit: "walls", sl2Sub: "Carries primary load",
      sl3: "Infill & Pattern", sl3Sub: "Isotropic shear core",
      sl4: "Layer Height / Shells", sl4Sub: "Smooth 3D round tubes",
      sl5: "Nozzle / Bed Temp", slFanLbl: "Fan",
      sl6: "Supports", slSupport: "Tree Support (Auto)", sl6Sub: "Build plate only (~8 g)",
      slicerTip: "Print Tip ({mat}): Because the cylindrical bionic struts sit centered on the 30 mm T-straps like the reference design, printing on its side with Tree Supports (build plate only) aligns continuous X/Y filament loops along tension & compression paths.",
      slicerTipTopo: "Topology Print Tip ({mat}): Printing on its side with Tree Supports (build plate only) aligns continuous X/Y perimeters along the 3D double-wishbone compression arch and inclined tension struts. All 2×2 centered holes retain ≥ 14 mm unobstructed driver clearance.",
      slicerTipCompact: "Compact 1:1 Print Tip ({mat}): Side-lying orientation with Tree Supports (build plate only) keeps continuous X/Y perimeters along the organic sail membrane, compression arch and 3 front twin fingers across the open inner corner.",
      sec3Title: "3. Shelf Load Capacity Estimation by Filament (Total Shelf)",
      sec3Sub: "Safe sustained payload including long-term creep derating, arch buckling check & Safety Factor SF = 2.5",
      matSummaryOk: "{n} of {tot} materials safely hold {w} kg sustained load",
      matSummaryLow: "For {w} kg, increase bracket count or choose Carbon/PC filament",
      th1: "FDM Filament", th2: "Safe Sustained Load", th3: "Short-Term Load", th4: "Target Weight Status",
      th5: "Tip Deflection", th6: "Filament (Total)", th7: "Engineering & Creep Behavior",
      stOpt: "Optimal", stOk: "Suitable", stWarn: "Marginal (+1 Bracket)", stNo: "Insufficient",
      disclaimerTitle: "Engineering & Liability Notice:",
      disclaimerText: "Load figures are simplified analytical estimates and do not replace structural engineering or FEA certification. Real-world capacity depends heavily on print quality, layer adhesion, filament dryness, screws, wall anchors, and wall substrate. Use at your own risk; 100% offline execution with zero telemetry.",
      boards: {
        oak: "Solid Oak", beech: "Solid Beech", spruce: "Spruce / Pine Softwood",
        walnut: "Solid Walnut", ash: "Solid Ash", bamboo: "Solid Bamboo Panel",
        birch_ply: "Birch Plywood (Multiplex)", mdf: "MDF Board", chipboard: "Particleboard / Melamine",
        osb: "OSB Board", acrylic: "Acrylic (PMMA)", glass: "Tempered Safety Glass",
        custom: "★ Custom Material (User Defined)"
      },
      matNotes: {
        pla: "High initial stiffness, but creeps under sustained heavy load & softens > 50 °C.",
        plaplus: "Tougher than standard PLA; suitable for light to medium indoor bookshelves.",
        petg: "Ductile failure behavior, low creep – best all-round value for wall shelves!",
        asa: "Heat resistant up to 95 °C, UV stable & creep resistant (enclosure required).",
        petgcf: "Ultra-stiff, minimal deflection & matte finish matching powder-coated steel.",
        pc: "Very high tensile & long-term strength for heavy utility shelves.",
        pacf: "Highest FDM load capacity & stiffness (hardened steel nozzle required)."
      }
    },
    es: {
      appTitle: "Estudio de Soporte Biónico",
      appBadge: "v3.0 • PWA Offline • 3 Diseños • 3D-FEM",
      appBadgeDesktop: "v3.0 Escritorio • Rust 3D • 3D-FEM",
      appSub: "Generador CAD 3D orgánico con propiedades editables del tablero, ajustes FDM y tabla de carga",
      dlStl: "Descargar .STL",
      dlStlPair: "Par .STL (I+D ZIP)",
      calcStl: "Generando STL fino...",
      doneStl: "STL descargado",
      dl3mf: "Descargar .3MF",
      dl3mfPair: "Par .3MF (I+D)",
      calc3mf: "Generando 3MF fino...",
      done3mf: "3MF descargado",
      nativeExporting: "Exportando en Rust 3D...",
      workerErr: "Error de exportación",
      presetsLabel: "Ajustes rápidos:",
      pre1: "Estante ligero (200 mm • 20 kg)",
      pre2: "Estante salón (250 mm • 35 kg)",
      pre3: "Diseño Referencia (300 mm • 50 kg)",
      pre4: "Carga pesada (350 mm • 80 kg • 3×)",
      pre5: "Compacto 125×125 (15 kg)",
      sec1Title: "1. Tablero de Estante, Material y Peso",
      lblFilament: "Material soporte (Filamento para FEM y Slicer)",
      boardBadge: "Tablero",
      lblDepth: "Profundidad del estante",
      lblLength: "Longitud del estante (ancho)",
      lblLoad: "Carga útil deseada",
      lblCount: "N.º de soportes",
      lblBoardThick: "Espesor tablero",
      lblBoardMat: "Material del tablero / madera",
      matPropsHeader: "Valores del material (editar cambia a Custom Material)",
      lblRho: "Densidad (kg/m³)",
      lblEMod: "Módulo E (MPa)",
      lblSigma: "Flexión máx. (MPa)",
      boardSagOk: "Flecha del tablero",
      boardSagWarn: "¡Exceso de flecha – añada un soporte o mayor espesor!",
      advTitle: "Ajuste fino (grosor biónico y tornillos)",
      lblSide: "Lado (I/D)",
      sideLeft: "Izquierda (I)",
      sideRight: "Derecha (D – Espejo)",
      sidePair: "Par: Izq. + Der. (I+D)",
      sideBarLbl: "Salida / Lado:",
      sideBtnL: "Izq. (L)",
      sideBtnR: "Der. (R)",
      sideBtnPair: "Par (L+R)",
      lblBeef: "Escala de nervios biónicos",
      designLbl: "Variante de diseño",
      optDesignA: "Diseño A: Orgánico",
      optDesignB: "Diseño B: Celosía Topológica 3D",
      optDesignC: "Diseño C: Compacto 125×125 (Esquina abierta)",
      desATitle: "A: Orgánico",
      desASub: "42 mm • 3+2",
      desBTitle: "B: Topología 3D",
      desBSub: "Horquilla 3D • 2+2",
      desCTitle: "C: Compacto 1:1",
      desCSub: "Esquina abierta • 3+3",
      lblWallScrew: "3× Tornillo pared Ø (fijo)",
      lblWallScrewTopo: "2× Tornillo pared Ø (fijo)",
      lblWallScrewCompact: "3× Tornillo pared Ø (fijo)",
      lblShelfScrew: "2× Tornillo madera Ø (fijo)",
      lblShelfScrewCompact: "3× Tornillo madera Ø (fijo)",
      tabSingle: "Soporte 3D",
      tabAssembly: "Montaje completo",
      tabStress: "Análisis Estrés (FEM)",
      tabBed: "Cama de impresión FDM",
      femLoadLbl: "Posición carga",
      femLoadUniform: "Uniforme (50 %)",
      femLoadFront: "Frontal (75 %)",
      femLoadEdge: "Borde frontal (90 %)",
      femInfillLbl: "Relleno FDM",
      femInfillStd: "Estándar (4P / 35%)",
      femInfillStrong: "Fuerte (6P / 50%)",
      femInfillSolid: "Macizo (100 %)",
      femOrientLbl: "Orientación",
      femOrientFlat: "Tumbado (X/Y)",
      femOrientUp: "Vertical (Capas Z)",
      femDurLbl: "Duración",
      femDurLong: "Continua (Creep)",
      femDurShort: "Corto plazo",
      femExagLbl: "Deformación",
      femLegTitle: "Von Mises",
      resetCam: "Centrar cámara",
      screwOverlay: "3× Pared (Ø {w}, lat. +{off} mm) • 2× Estante (Ø {s})",
      screwOverlayTopo: "2× Pared (Ø {w}, canal libre) • 2× Estante (Ø {s})",
      screwOverlayCompact: "3× Pared (Ø {w}) • 3× Estante (Ø {s}, esquina abierta)",
      orbitHint: "triángulos • Izq.: Girar • Der./Shift: Mover • Rueda: Zoom al cursor",
      kpi1: "Dimensiones (L×A×Brida)",
      kpi2: "Momento / Soporte",
      kpi3: "Tracción taco sup.",
      kpi4: "Taladros fijación",
      holesVal: "3× Pared (Lat.) / 2× Tablero",
      holesValTopo: "2× Pared (Canal) / 2× Tablero",
      holesValCompact: "3× Pared / 3× Tablero (1:1)",
      sec2Title: "2. Ajustes Recomendados de Impresión FDM",
      sec2Sub: "Optimizado para perfil en T de 30 mm y nervios redondos 3D – pulse una fila para cambiar material",
      sl1: "Orientación", slOrient: "De lado (perímetros X/Y)", sl1Sub: "Máx. resistencia a tracción",
      sl2: "Perímetros (Paredes)", slWallsUnit: "líneas", sl2Sub: "Soporta carga principal",
      sl3: "Relleno y patrón", sl3Sub: "Núcleo Gyroid 3D",
      sl4: "Altura de capa", sl4Sub: "Tubos orgánicos suaves",
      sl5: "Temp. Boquilla / Cama", slFanLbl: "Ventilador",
      sl6: "Soportes", slSupport: "Soporte Árbol (Tree)", sl6Sub: "Solo desde cama (~8 g)",
      slicerTip: "Consejo ({mat}): Imprima el soporte tumbado de lado con soporte tipo Árbol (solo en placa) para alinear filamentos continuos X/Y con los esfuerzos de tracción y compresión.",
      slicerTipTopo: "Consejo Topología ({mat}): Imprima tumbado de lado con soporte Árbol (solo en placa) para alinear perímetros X/Y a lo largo de la horquilla 3D y tirantes superiores, manteniendo canal libre ≥ 14 mm.",
      slicerTipCompact: "Consejo Compacto 1:1 ({mat}): Imprima tumbado con soporte Árbol (solo en placa) para mantener fibras continuas X/Y en la membrana orgánica, el arco de compresión y los 3 tirantes delanteros.",
      sec3Title: "3. Capacidad de Carga Estimada por Material (Estante Total)",
      sec3Sub: "Carga permanente segura incluyendo fluencia lenta (creep), pandeo y Factor de Seguridad SF = 2,5",
      matSummaryOk: "{n} de {tot} materiales soportan {w} kg de forma segura",
      matSummaryLow: "Para {w} kg aumente soportes o use filamento Carbono/PC",
      th1: "Filamento FDM", th2: "Carga Continua Máx.", th3: "Carga Corta", th4: "Estado para meta",
      th5: "Deflexión punta", th6: "Filamento (total)", th7: "Notas de ingeniería y fluencia",
      stOpt: "Óptimo", stOk: "Adecuado", stWarn: "Justo (+1 soporte)", stNo: "Insuficiente",
      disclaimerTitle: "Aviso técnico y de responsabilidad:",
      disclaimerText: "Los cálculos son estimaciones orientativas simplificadas y no sustituyen un cálculo estructural ni análisis FEA. La resistencia real depende de la calidad de impresión, adhesión entre capas, humedad, tornillería y tipo de pared. Uso bajo su propia responsabilidad; 100 % offline y sin telemetría.",
      boards: {
        oak: "Roble macizo", beech: "Haya maciza", spruce: "Abeto / Pino alistonado",
        walnut: "Nogal macizo", ash: "Fresno macizo", bamboo: "Panel de bambú macizo",
        birch_ply: "Contrachapado de abedul", mdf: "Tablero MDF", chipboard: "Aglomerado / Melamina",
        osb: "Tablero OSB", acrylic: "Acrílico (PMMA)", glass: "Vidrio templado ESG",
        custom: "★ Custom Material (Personalizado)"
      },
      matNotes: {
        pla: "Alta rigidez inicial, pero sufre fluencia (creep) bajo carga continua y > 50 °C.",
        plaplus: "Más tenaz que el PLA estándar; apto para estanterías ligeras o medianas.",
        petg: "Comportamiento dúctil, baja fluencia – ¡mejor relación calidad-precio!",
        asa: "Resistente hasta 95 °C y rayos UV (requiere impresora cerrada).",
        petgcf: "Ultra rígido, mínima deflexión y acabado mate idéntico al acero lacado.",
        pc: "Altísima resistencia mecánica para estantes pesados.",
        pacf: "Máxima capacidad de carga FDM (requiere boquilla endurecida)."
      }
    },
    fr: {
      appTitle: "Studio d'Équerre Bionique",
      appBadge: "v3.0 • PWA Hors-ligne • 3 Designs • 3D-FEM",
      appBadgeDesktop: "v3.0 Bureau • Rust 3D • 3D-FEM",
      appSub: "Conception 3D organique fidèle au modèle avec valeurs de planche éditables, profil FDM et tableau de charge",
      dlStl: "Télécharger .STL",
      dlStlPair: "Paire .STL (G+D ZIP)",
      calcStl: "Calcul du maillage STL...",
      doneStl: "STL téléchargé",
      dl3mf: "Télécharger .3MF",
      dl3mfPair: "Paire .3MF (G+D)",
      calc3mf: "Calcul du maillage 3MF...",
      done3mf: "3MF téléchargé",
      nativeExporting: "Export Rust 3D...",
      workerErr: "Échec de l'export",
      presetsLabel: "Modèles :",
      pre1: "Étagère livres (200 mm • 20 kg)",
      pre2: "Étagère salon (250 mm • 35 kg)",
      pre3: "Design Référence (300 mm • 50 kg)",
      pre4: "Charge lourde (350 mm • 80 kg • 3×)",
      pre5: "Compact 125×125 (15 kg)",
      sec1Title: "1. Planche d'Étagère, Matériau & Charge",
      lblFilament: "Matériau équerre (Filament FEM & Slicer)",
      boardBadge: "Planche",
      lblDepth: "Profondeur de l'étagère",
      lblLength: "Longueur de l'étagère (largeur)",
      lblLoad: "Charge utile souhaitée",
      lblCount: "Nb d'équerres",
      lblBoardThick: "Épaisseur planche",
      lblBoardMat: "Matériau / Essence de bois",
      matPropsHeader: "Propriétés du matériau (modifier bascule sur Custom Material)",
      lblRho: "Densité (kg/m³)",
      lblEMod: "Module E (MPa)",
      lblSigma: "Contrainte adm. (MPa)",
      boardSagOk: "Flèche planche",
      boardSagWarn: "Flèche élevée – ajoutez une équerre ou augmentez l'épaisseur !",
      advTitle: "Réglages fins (épaisseur bionique & vis)",
      lblSide: "Côté (G/D)",
      sideLeft: "Gauche (G)",
      sideRight: "Droite (D – Miroir)",
      sidePair: "Paire : Gauche + Droite",
      sideBarLbl: "Sortie / Côté :",
      sideBtnL: "Gauche (L)",
      sideBtnR: "Droite (R)",
      sideBtnPair: "Paire (L+R)",
      lblBeef: "Épaisseur branches bioniques",
      designLbl: "Variante de design",
      optDesignA: "Design A : Organique",
      optDesignB: "Design B : Treillis Topologique 3D",
      optDesignC: "Design C : Compact 125×125 (Angle ouvert)",
      desATitle: "A : Organique",
      desASub: "42 mm • 3+2",
      desBTitle: "B : Topologie 3D",
      desBSub: "Fourche 3D • 2+2",
      desCTitle: "C : Compact 1:1",
      desCSub: "Angle ouvert • 3+3",
      lblWallScrew: "3× Vis murale Ø (fixe)",
      lblWallScrewTopo: "2× Vis murale Ø (fixe)",
      lblWallScrewCompact: "3× Vis murale Ø (fixe)",
      lblShelfScrew: "2× Vis bois Ø (fixe)",
      lblShelfScrewCompact: "3× Vis bois Ø (fixe)",
      tabSingle: "Équerre 3D",
      tabAssembly: "Montage étagère",
      tabStress: "Analyse Contraintes (FEM)",
      tabBed: "Plateau FDM",
      femLoadLbl: "Position charge",
      femLoadUniform: "Répartie (50 %)",
      femLoadFront: "Avant (75 %)",
      femLoadEdge: "Bord avant (90 %)",
      femInfillLbl: "Remplissage FDM",
      femInfillStd: "Standard (4P / 35%)",
      femInfillStrong: "Renforcé (6P / 50%)",
      femInfillSolid: "Plein (100 %)",
      femOrientLbl: "Orientation",
      femOrientFlat: "Sur le flanc (X/Y)",
      femOrientUp: "Debout (Couches Z)",
      femDurLbl: "Durée charge",
      femDurLong: "Permanente (Fluage)",
      femDurShort: "Court terme",
      femExagLbl: "Déformation",
      femLegTitle: "Von Mises",
      resetCam: "Centrer la caméra",
      screwOverlay: "3× Mur (Ø {w}, côté +{off} mm) • 2× Planche (Ø {s})",
      screwOverlayTopo: "2× Mur (Ø {w}, canal libre) • 2× Planche (Ø {s})",
      screwOverlayCompact: "3× Mur (Ø {w}) • 3× Planche (Ø {s}, angle ouvert)",
      orbitHint: "triangles • Gauche : Pivoter • Droite/Shift : Déplacer • Molette : Zoom curseur",
      kpi1: "Dimensions (L×H×Bride)",
      kpi2: "Moment / Équerre",
      kpi3: "Traction cheville sup.",
      kpi4: "Perçages fixation",
      holesVal: "3× Mur (Côté) / 2× Planche",
      holesValTopo: "2× Mur (Canal) / 2× Planche",
      holesValCompact: "3× Mur / 3× Planche (1:1)",
      sec2Title: "2. Paramètres d'Impression FDM Recommandés",
      sec2Sub: "Adapté au profil en T de 30 mm à branches rondes 3D – cliquez sur un matériau ci-dessous",
      sl1: "Orientation", slOrient: "Sur le côté (lignes X/Y)", sl1Sub: "Traction continue max.",
      sl2: "Périmètres (Parois)", slWallsUnit: "parois", sl2Sub: "Porte la flexion",
      sl3: "Remplissage", sl3Sub: "Cœur Gyroïde 3D",
      sl4: "Hauteur de couche", sl4Sub: "Branches rondes lisses",
      sl5: "Temp. Buse / Lit", slFanLbl: "Ventil.",
      sl6: "Supports", slSupport: "Support Arborescent", sl6Sub: "Plateau seul (~8 g)",
      slicerTip: "Conseil ({mat}) : Imprimez sur le flanc avec supports arborescents (plateau uniquement) pour orienter les fibres X/Y continues dans le sens des efforts de traction et compression.",
      slicerTipTopo: "Conseil Topologie ({mat}) : Imprimez sur le flanc avec supports arborescents (plateau seul) afin d'aligner les périmètres X/Y le long de la fourche 3D tout en préservant un accès vissage ≥ 14 mm.",
      slicerTipCompact: "Conseil Compact 1:1 ({mat}) : Imprimez sur le flanc avec supports arborescents (plateau seul) pour garder des fibres X/Y continues dans la voile centrale et les 3 bras avant.",
      sec3Title: "3. Charge Maximale Estimée par Filament (Étagère Complète)",
      sec3Sub: "Charge permanente sûre incluant fluage (creep), flambement et coefficient de sécurité SF = 2,5",
      matSummaryOk: "{n} sur {tot} matériaux supportent {w} kg durablement",
      matSummaryLow: "Pour {w} kg, ajoutez une équerre ou choisissez Carbone/PC",
      th1: "Filament FDM", th2: "Charge Permanente", th3: "Charge Courte", th4: "Statut objectif",
      th5: "Flèche avant", th6: "Filament (total)", th7: "Comportement mécanique & fluage",
      stOpt: "Optimal", stOk: "Adapté", stWarn: "Limite (+1 équerre)", stNo: "Insuffisant",
      disclaimerTitle: "Avertissement technique & responsabilité :",
      disclaimerText: "Les valeurs affichées sont des estimations analytiques simplifiées et ne remplacent pas une note de calcul ou analyse EF certifiée. La tenue réelle dépend de la qualité d'impression, de l'adhésion inter-couches, de la visserie et du support mural. Utilisation sous votre responsabilité ; 100 % hors-ligne sans télémétrie.",
      boards: {
        oak: "Chêne massif", beech: "Hêtre massif", spruce: "Épicéa / Pin lamellé",
        walnut: "Noyer massif", ash: "Frêne massif", bamboo: "Bambou massif",
        birch_ply: "Contreplaqué bouleau", mdf: "Panneau MDF", chipboard: "Aggloméré / Mélaminé",
        osb: "Panneau OSB", acrylic: "Acrylique (PMMA)", glass: "Verre trempé sécurit",
        custom: "★ Custom Material (Personnalisé)"
      },
      matNotes: {
        pla: "Rigide à court terme mais flue sous charge permanente et ramollit dès 50 °C.",
        plaplus: "Plus tenace que le PLA standard ; idéal pour petites étagères murales.",
        petg: "Rupture ductile, faible fluage – meilleur choix polyvalent !",
        asa: "Résiste à 95 °C et aux UV (enceinte fermée recommandée).",
        petgcf: "Très rigide, flèche minimale et aspect noir mat acier thermolaqué.",
        pc: "Très haute résistance mécanique pour charges lourdes.",
        pacf: "Capacité maximale en impression FDM (buse acier trempé requise)."
      }
    },
    pt: {
      appTitle: "Estúdio de Suporte Biônico",
      appBadge: "v3.0 • PWA Offline • 3 Designs • 3D-FEM",
      appBadgeDesktop: "v3.0 Desktop • Rust 3D • 3D-FEM",
      appSub: "Geração automática 3D fiel ao design de referência com propriedades editáveis da prateleira e tabela de carga",
      dlStl: "Baixar .STL",
      dlStlPair: "Par .STL (E+D ZIP)",
      calcStl: "Gerando malha STL...",
      doneStl: "STL baixado",
      dl3mf: "Baixar .3MF",
      dl3mfPair: "Par .3MF (E+D)",
      calc3mf: "Gerando malha 3MF...",
      done3mf: "3MF baixado",
      nativeExporting: "Exportando em Rust 3D...",
      workerErr: "Falha na exportação",
      presetsLabel: "Modelos:",
      pre1: "Estante livros (200 mm • 20 kg)",
      pre2: "Prateleira sala (250 mm • 35 kg)",
      pre3: "Design Referência (300 mm • 50 kg)",
      pre4: "Carga pesada (350 mm • 80 kg • 3×)",
      pre5: "Compacto 125×125 (15 kg)",
      sec1Title: "1. Prateleira, Material da Chapa & Peso",
      lblFilament: "Material do suporte (Filamento FEM & Slicer)",
      boardBadge: "Tábua",
      lblDepth: "Profundidade da prateleira",
      lblLength: "Comprimento da prateleira",
      lblLoad: "Carga desejada",
      lblCount: "N.º de suportes",
      lblBoardThick: "Espessura",
      lblBoardMat: "Material da prateleira / madeira",
      matPropsHeader: "Propriedades armazenadas (editar muda para Custom Material)",
      lblRho: "Densidade (kg/m³)",
      lblEMod: "Módulo E (MPa)",
      lblSigma: "Tensão flex. (MPa)",
      boardSagOk: "Flecha da tábua",
      boardSagWarn: "Deflexão alta na tábua – adicione suporte ou aumente a espessura!",
      advTitle: "Ajuste fino (espessura biônica e parafusos)",
      lblSide: "Lado (E/D)",
      sideLeft: "Esquerda (E)",
      sideRight: "Direita (D – Espelho)",
      sidePair: "Par: Esq. + Dir. (E+D)",
      sideBarLbl: "Saída / Lado:",
      sideBtnL: "Esq. (L)",
      sideBtnR: "Dir. (R)",
      sideBtnPair: "Par (L+R)",
      lblBeef: "Escala das hastes biônicas",
      designLbl: "Variante de design",
      optDesignA: "Design A: Orgânico",
      optDesignB: "Design B: Topologia 3D",
      optDesignC: "Design C: Compacto 125×125 (Canto aberto)",
      desATitle: "A: Orgânico",
      desASub: "42 mm • 3+2",
      desBTitle: "B: Topologia 3D",
      desBSub: "Forquilha 3D • 2+2",
      desCTitle: "C: Compacto 1:1",
      desCSub: "Canto aberto • 3+3",
      lblWallScrew: "3× Parafuso parede Ø (fixo)",
      lblWallScrewTopo: "2× Parafuso parede Ø (fixo)",
      lblWallScrewCompact: "3× Parafuso parede Ø (fixo)",
      lblShelfScrew: "2× Parafuso madeira Ø (fixo)",
      lblShelfScrewCompact: "3× Parafuso madeira Ø (fixo)",
      tabSingle: "Suporte 3D",
      tabAssembly: "Montagem completa",
      tabStress: "Análise Tensão (FEM)",
      tabBed: "Mesa de impressão FDM",
      femLoadLbl: "Posição carga",
      femLoadUniform: "Uniforme (50 %)",
      femLoadFront: "Frontal (75 %)",
      femLoadEdge: "Borda frontal (90 %)",
      femInfillLbl: "Preenchimento",
      femInfillStd: "Padrão (4P / 35%)",
      femInfillStrong: "Forte (6P / 50%)",
      femInfillSolid: "Maciço (100 %)",
      femOrientLbl: "Orientação",
      femOrientFlat: "Deitado (X/Y)",
      femOrientUp: "Em pé (Camadas Z)",
      femDurLbl: "Duração",
      femDurLong: "Contínua (Creep)",
      femDurShort: "Curto prazo",
      femExagLbl: "Deformação",
      femLegTitle: "Von Mises",
      resetCam: "Centralizar câmera",
      screwOverlay: "3× Parede (Ø {w}, lat. +{off} mm) • 2× Tábua (Ø {s})",
      screwOverlayTopo: "2× Parede (Ø {w}, canal livre) • 2× Tábua (Ø {s})",
      screwOverlayCompact: "3× Parede (Ø {w}) • 3× Tábua (Ø {s}, canto aberto)",
      orbitHint: "triângulos • Esq.: Girar • Dir./Shift: Mover • Roda: Zoom no cursor",
      kpi1: "Dimensões (C×A×Flange)",
      kpi2: "Momento / Suporte",
      kpi3: "Tração bucha sup.",
      kpi4: "Furos de fixação",
      holesVal: "3× Parede (Lat.) / 2× Tábua",
      holesValTopo: "2× Parede (Canal) / 2× Tábua",
      holesValCompact: "3× Parede / 3× Tábua (1:1)",
      sec2Title: "2. Configurações Recomendadas de Impressão FDM",
      sec2Sub: "Otimizado para perfil T de 30 mm com hastes tubulares 3D – clique na tabela para alternar material",
      sl1: "Orientação", slOrient: "Deitado de lado (X/Y)", sl1Sub: "Máx. tração contínua",
      sl2: "Paredes (Walls)", slWallsUnit: "paredes", sl2Sub: "Suporta flexão principal",
      sl3: "Preenchimento", sl3Sub: "Núcleo Gyroid 3D",
      sl4: "Altura de camada", sl4Sub: "Tubos orgânicos suaves",
      sl5: "Temp. Bico / Mesa", slFanLbl: "Cooler",
      sl6: "Suportes", slSupport: "Suporte Árvore (Tree)", sl6Sub: "Apenas na mesa (~8 g)",
      slicerTip: "Dica ({mat}): Imprima deitado de lado com Suporte em Árvore (apenas na mesa) para garantir perímetros X/Y contínuos ao longo do braço superior e arco de compressão.",
      slicerTipTopo: "Dica Topologia ({mat}): Imprima deitado com Suporte em Árvore (apenas mesa) para alinhar perímetros X/Y nos braços em forquilha 3D mantendo canal livre ≥ 14 mm.",
      slicerTipCompact: "Dica Compacto 1:1 ({mat}): Imprima deitado com Suporte em Árvore (apenas mesa) para manter perímetros contínuos X/Y na membrana orgânica e nos 3 braços frontais.",
      sec3Title: "3. Estimativa de Carga por Material FDM (Prateleira Total)",
      sec3Sub: "Carga contínua segura incluindo fluência (creep), flambagem e Fator de Segurança SF = 2,5",
      matSummaryOk: "{n} de {tot} materiais suportam {w} kg com segurança",
      matSummaryLow: "Para {w} kg aumente os suportes ou use Carbono/PC",
      th1: "Filamento FDM", th2: "Carga Contínua Máx.", th3: "Carga Curta", th4: "Status da meta",
      th5: "Deflexão ponta", th6: "Filamento (total)", th7: "Propriedades e fluência",
      stOpt: "Ideal", stOk: "Adequado", stWarn: "No limite (+1 sup.)", stNo: "Insuficiente",
      disclaimerTitle: "Aviso técnico e de responsabilidade:",
      disclaimerText: "Os valores são estimativas analíticas simplificadas e não substituem engenharia estrutural ou FEA certificada. A resistência real depende da qualidade de impressão, adesão entre camadas, fixadores e parede. Uso por conta e risco; execução 100 % offline sem telemetria.",
      boards: {
        oak: "Carvalho maciço", beech: "Faia maciça", spruce: "Pinus / Abeto colado",
        walnut: "Nogueira maciça", ash: "Freixo maciço", bamboo: "Painel de bambu",
        birch_ply: "Compensado naval / Bétula", mdf: "Chapa MDF", chipboard: "MDP / Aglomerado",
        osb: "Painel OSB", acrylic: "Acrílico (PMMA)", glass: "Vidro temperado",
        custom: "★ Custom Material (Personalizado)"
      },
      matNotes: {
        pla: "Alta rigidez inicial, mas sofre fluência (creep) sob carga contínua e > 50 °C.",
        plaplus: "Mais tenaz que PLA comum; bom para prateleiras leves e médias.",
        petg: "Falha dúctil segura, baixa fluência – melhor custo-benefício!",
        asa: "Resistente ao calor (95 °C) e raios UV (impressora fechada).",
        petgcf: "Altíssima rigidez e visual preto fosco idêntico ao aço pintado.",
        pc: "Resistência mecânica superior para cargas elevadas.",
        pacf: "Capacidade máxima em FDM (requer bico endurecido)."
      }
    },
    zh: {
      appTitle: "仿生层板托架设计工作室",
      appBadge: "v3.0 • 离线PWA • 3套方案 • 3D-FEM",
      appBadgeDesktop: "v3.0 桌面版 • Rust 3D • 3D-FEM",
      appSub: "1:1还原参考图有机圆管T型翼缘造型，支持板材参数自定义、FDM切片建议与材料承重对比表",
      dlStl: "下载 .STL",
      dlStlPair: "下载 .STL 成对 (L+R ZIP)",
      calcStl: "正在生成高精度 STL...",
      doneStl: "STL 已保存",
      dl3mf: "下载 .3MF",
      dl3mfPair: "下载 .3MF 成对 (L+R)",
      calc3mf: "正在生成高精度 3MF...",
      done3mf: "3MF 已保存",
      nativeExporting: "Rust 原生 3D 导出中...",
      workerErr: "导出失败",
      presetsLabel: "快速预设：",
      pre1: "轻型书架 (200 mm • 20 kg)",
      pre2: "标准壁架 (250 mm • 35 kg)",
      pre3: "参考图同款 (300 mm • 50 kg)",
      pre4: "重型置物架 (350 mm • 80 kg • 3只)",
      pre5: "紧凑型 125×125 (15 kg)",
      sec1Title: "1. 层板尺寸、板材属性与目标承重",
      lblFilament: "托架耗材 (用于 FEM 应力仿真与切片)",
      boardBadge: "层板自重",
      lblDepth: "层板深度",
      lblLength: "层板长度（宽度）",
      lblLoad: "期望承重（净载重）",
      lblCount: "托架数量",
      lblBoardThick: "板材厚度",
      lblBoardMat: "层板木材 / 材质",
      matPropsHeader: "预设板材力学参数（直接修改数值自动切换为 Custom Material）",
      lblRho: "密度 (kg/m³)",
      lblEMod: "弹性模量 (MPa)",
      lblSigma: "许用弯应力 (MPa)",
      boardSagOk: "层板跨中挠度",
      boardSagWarn: "跨度挠度偏大——建议增加托架数量或加厚板材！",
      advTitle: "高级微调（仿生筋粗细与螺丝孔径）",
      lblSide: "方向 (左/右)",
      sideLeft: "左侧 (L)",
      sideRight: "右侧 (R – 镜像)",
      sidePair: "成对：左 + 右 (L+R)",
      sideBarLbl: "输出 / 方向：",
      sideBtnL: "左侧 (L)",
      sideBtnR: "右侧 (R)",
      sideBtnPair: "成对 (L+R)",
      lblBeef: "仿生圆筋粗细比例",
      designLbl: "造型方案",
      optDesignA: "方案A：有机圆管仿生",
      optDesignB: "方案B：拓扑优化3D桁架",
      optDesignC: "方案C：紧凑125×125 (开放内角)",
      desATitle: "A：有机圆管筋",
      desASub: "42mm偏置 • 3+2孔",
      desBTitle: "B：拓扑3D桁架",
      desBSub: "分叉双拱 • 2+2通道",
      desCTitle: "C：紧凑 1:1",
      desCSub: "开放内角 • 3+3孔",
      lblWallScrew: "3× 墙面螺丝 Ø (固定)",
      lblWallScrewTopo: "2× 墙面螺丝 Ø (固定)",
      lblWallScrewCompact: "3× 墙面螺丝 Ø (固定)",
      lblShelfScrew: "2× 木螺丝 Ø (固定)",
      lblShelfScrewCompact: "3× 木螺丝 Ø (固定)",
      tabSingle: "3D 单件视图",
      tabAssembly: "层板装配预览",
      tabStress: "应力分析 (FEM)",
      tabBed: "FDM 打印摆放",
      femLoadLbl: "载荷位置",
      femLoadUniform: "均布载荷 (50%)",
      femLoadFront: "偏前载荷 (75%)",
      femLoadEdge: "前缘载荷 (90%)",
      femInfillLbl: "FDM 填充率",
      femInfillStd: "标准 (4圈 / 35%)",
      femInfillStrong: "高强 (6圈 / 50%)",
      femInfillSolid: "实心 (100%)",
      femOrientLbl: "打印方向",
      femOrientFlat: "侧放 (X/Y路径)",
      femOrientUp: "立放 (Z层间)",
      femDurLbl: "受力时长",
      femDurLong: "长期蠕变 (Creep)",
      femDurShort: "短期峰值",
      femExagLbl: "变形放大",
      femLegTitle: "Von-Mises",
      resetCam: "重置视角",
      screwOverlay: "3× 墙孔 (Ø {w}, 侧移 +{off} mm) • 2× 板孔 (Ø {s})",
      screwOverlayTopo: "2× 墙孔 (Ø {w}, 畅通批头通道) • 2× 板孔 (Ø {s})",
      screwOverlayCompact: "3× 墙孔 (Ø {w}) • 3× 板孔 (Ø {s}, 开放内角)",
      orbitHint: "三角面 • 左键旋转 • 右键/Shift平移 • 滚轮以鼠标为中心缩放",
      kpi1: "托架尺寸 (长×高×底板)",
      kpi2: "单只弯矩",
      kpi3: "上部膨胀塞拉力",
      kpi4: "安装沉头孔数",
      holesVal: "3× 墙面(侧边) / 2× 层板",
      holesValTopo: "2× 墙面(居中通道) / 2× 层板",
      holesValCompact: "3× 墙面 / 3× 层板 (1:1)",
      sec2Title: "2. 推荐 FDM 3D 打印机切片参数",
      sec2Sub: "针对30mm宽T型安装板+中央立体圆管仿生筋优化——点击下方材料行可切换配置",
      sl1: "摆放方向", slOrient: "侧放打印 (X/Y连续走线)", sl1Sub: "最大化抗拉层间强度",
      sl2: "壁厚圈数 (Walls)", slWallsUnit: "圈", sl2Sub: "承担主要弯曲载荷",
      sl3: "填充率与图案", sl3Sub: "三维各向同性支撑",
      sl4: "层高 / 顶底壳", sl4Sub: "圆润有机曲面",
      sl5: "喷嘴 / 热床温度", slFanLbl: "风扇",
      sl6: "支撑结构", slSupport: "树状支撑 (Tree)", sl6Sub: "仅接触热床 (~8 g)",
      slicerTip: "打印建议 ({mat})：由于仿生圆管筋位于30mm安装板中央，侧躺摆放并开启“树状支撑（仅构建板）”可使连续灯丝沿受拉上臂与受压主拱分布，获得最高承载力。",
      slicerTipTopo: "拓扑版打印建议 ({mat})：侧放并启用树状支撑（仅构建板），使连续灯丝沿3D分叉受压拱与倾斜拉杆走线；2×2螺丝孔均预留 ≥ 14 mm 拧紧通道。",
      slicerTipCompact: "紧凑 1:1 打印建议 ({mat})：侧放并启用树状支撑（仅构建板），沿有机中央腹板薄膜与3根前端斜支杆布置连续 X/Y 路径。",
      sec3Title: "3. 不同 FDM 耗材安全承重对比表（整套层板）",
      sec3Sub: "计入长期蠕变折减 (Creep)、主压拱屈曲校核及 2.5 倍安全系数 (SF = 2.5)",
      matSummaryOk: "{tot} 种材料中有 {n} 种可安全承受 {w} kg 长期载荷",
      matSummaryLow: "若需承受 {w} kg，建议增加托架数量或选用碳纤/PC耗材",
      th1: "FDM 打印材料", th2: "长期安全承重", th3: "短期极限承重", th4: "是否满足目标",
      th5: "前端下沉量", th6: "耗材总重", th7: "工程特性与长期蠕变说明",
      stOpt: "极佳推荐", stOk: "满足要求", stWarn: "临界 (建议+1托架)", stNo: "承重不足",
      disclaimerTitle: "工程安全与免责声明：",
      disclaimerText: "所有承重数据均为简化估算参考值，不可替代专业结构验算或有限元认证。实际承载高度依赖打印质量、层间结合力、耗材干燥度及墙体膨胀螺丝锚固条件。请自行评估安全余量；程序 100% 本地离线运行，无任何遥测上传。",
      boards: {
        oak: "实木橡木 (Oak)", beech: "实木榉木 (Beech)", spruce: "云杉 / 松木拼板",
        walnut: "实木黑胡桃", ash: "实木白蜡木", bamboo: "楠竹实心板",
        birch_ply: "桦木多层海洋板", mdf: "中密度纤维板 (MDF)", chipboard: "颗粒板 / 刨花板",
        osb: "欧松板 (OSB)", acrylic: "亚克力板 (PMMA)", glass: "钢化安全玻璃",
        custom: "★ Custom Material (自定义板材)"
      },
      matNotes: {
        pla: "初始刚度高，但长期重载易发生蠕变变形，且耐温仅 50 °C。",
        plaplus: "韧性优于普通 PLA，适合轻中型室内书架与装饰架。",
        petg: "韧性好无脆断风险，抗蠕变佳——家用壁架综合性价比首选！",
        asa: "耐温 95 °C 且抗紫外线老化（需封箱打印）。",
        petgcf: "碳纤增强极高刚度，形变极小，哑光质感媲美黑色喷塑钢件。",
        pc: "极高拉伸与长期耐久强度，适合重型储物层板。",
        pacf: "FDM 最高级别承载与刚度（必须使用硬化钢喷嘴）。"
      }
    },
    ja: {
      appTitle: "バイオニック棚受けスタジオ",
      appBadge: "v3.0 • オフラインPWA • 3デザイン • 3D-FEM",
      appBadgeDesktop: "v3.0 デスクトップ • Rust 3D • 3D-FEM",
      appSub: "参考デザインを忠実に再現した有機3D設計・棚板物性カスタム編集・FDM推奨設定＆耐荷重比較表",
      dlStl: ".STL を保存",
      dlStlPair: ".STL ペア保存 (L+R ZIP)",
      calcStl: "高精度STLを生成中...",
      doneStl: "STL保存完了",
      dl3mf: ".3MF を保存",
      dl3mfPair: ".3MF ペア保存 (L+R)",
      calc3mf: "高精度3MFを生成中...",
      done3mf: "3MF保存完了",
      nativeExporting: "Rust 3D 書き出し中...",
      workerErr: "書き出し失敗",
      presetsLabel: "プリセット：",
      pre1: "飾り棚・本棚 (200 mm • 20 kg)",
      pre2: "標準ウォール棚 (250 mm • 35 kg)",
      pre3: "参考モデル (300 mm • 50 kg)",
      pre4: "重量ラック (350 mm • 80 kg • 3個)",
      pre5: "コンパクト 125×125 (15 kg)",
      sec1Title: "1. 棚板サイズ・板材物性・目標耐荷重",
      lblFilament: "ブラケット材質 (FEM・スライサー用フィラメント)",
      boardBadge: "棚板自重",
      lblDepth: "棚板の奥行",
      lblLength: "棚板の長さ（幅）",
      lblLoad: "目標積載重量",
      lblCount: "ブラケット数",
      lblBoardThick: "棚板の厚み",
      lblBoardMat: "棚板の材質・木材",
      matPropsHeader: "登録された板材物性値（数値を編集すると Custom Material に自動切替）",
      lblRho: "密度 (kg/m³)",
      lblEMod: "ヤング率 (MPa)",
      lblSigma: "許容曲げ応力 (MPa)",
      boardSagOk: "棚板のたわみ",
      boardSagWarn: "たわみ大：ブラケットを増やすか厚い板材を推奨！",
      advTitle: "詳細調整（リブ太さ・ネジ穴径）",
      lblSide: "向き (左/右)",
      sideLeft: "左側 (L)",
      sideRight: "右側 (R – 反転)",
      sidePair: "ペア：左＋右 (L+R)",
      sideBarLbl: "出力 / 向き：",
      sideBtnL: "左側 (L)",
      sideBtnR: "右側 (R)",
      sideBtnPair: "ペア (L+R)",
      lblBeef: "バイオニックリブ太さ倍率",
      designLbl: "デザイン選択",
      optDesignA: "案A：有機リブ",
      optDesignB: "案B：3Dトポロジートラス",
      optDesignC: "案C：コンパクト125×125 (解放角)",
      desATitle: "A：有機丸リブ",
      desASub: "42mm • 3+2穴",
      desBTitle: "B：トポロジー3D",
      desBSub: "3D分岐 • 2+2穴",
      desCTitle: "C：コンパクト 1:1",
      desCSub: "解放角 • 3+3穴",
      lblWallScrew: "3× 壁ネジ径 Ø (固定)",
      lblWallScrewTopo: "2× 壁ネジ径 Ø (固定)",
      lblWallScrewCompact: "3× 壁ネジ径 Ø (固定)",
      lblShelfScrew: "2× 木ネジ径 Ø (固定)",
      lblShelfScrewCompact: "3× 木ネジ径 Ø (固定)",
      tabSingle: "3D 単体ビュー",
      tabAssembly: "棚板組立イメージ",
      tabStress: "応力解析 (FEM)",
      tabBed: "FDM 造形配置",
      femLoadLbl: "荷重位置",
      femLoadUniform: "等分布 (50%)",
      femLoadFront: "前方寄り (75%)",
      femLoadEdge: "前端集中 (90%)",
      femInfillLbl: "FDM 充填率",
      femInfillStd: "標準 (4周 / 35%)",
      femInfillStrong: "高強度 (6周 / 50%)",
      femInfillSolid: "ソリッド (100%)",
      femOrientLbl: "造形向き",
      femOrientFlat: "横置き (X/Y)",
      femOrientUp: "縦置き (Z層間)",
      femDurLbl: "負荷期間",
      femDurLong: "長期 (クリープ)",
      femDurShort: "短期ピーク",
      femExagLbl: "変形倍率",
      femLegTitle: "Von Mises",
      resetCam: "カメラをリセット",
      screwOverlay: "3× 壁穴 (Ø {w}, +{off} mm) • 2× 棚穴 (Ø {s})",
      screwOverlayTopo: "2× 壁穴 (Ø {w}, 工具クリア) • 2× 棚穴 (Ø {s})",
      screwOverlayCompact: "3× 壁穴 (Ø {w}) • 3× 棚穴 (Ø {s}, 解放コーナー)",
      orbitHint: "ポリゴン • 左ドラッグ: 回転 • 右/Shift: 移動 • ホイール: カーソル中心ズーム",
      kpi1: "寸法 (奥行×高×フランジ)",
      kpi2: "曲げモーメント/個",
      kpi3: "上部アンカー引抜力",
      kpi4: "皿ネジ取付穴数",
      holesVal: "3× 壁(側面) / 2× 棚板",
      holesValTopo: "2× 壁(中央) / 2× 棚板",
      holesValCompact: "3× 壁 / 3× 棚板 (1:1)",
      sec2Title: "2. 推奨 FDM 3Dプリンター設定",
      sec2Sub: "30mm幅フラットプレート＋中央丸断面バイオニックリブ専用設定（下の表クリックで材質切替）",
      sl1: "造形向き", slOrient: "横置き配置 (X/Y連続経路)", sl1Sub: "引張強度を最大化",
      sl2: "壁ライン数 (Walls)", slWallsUnit: "周", sl2Sub: "主荷重を負担",
      sl3: "インフィル", sl3Sub: "3Dジャイロイド構造",
      sl4: "積層ピッチ", sl4Sub: "滑らかな有機曲面",
      sl5: "ノズル / ベッド温度", slFanLbl: "ファン",
      sl6: "サポート材", slSupport: "ツリーサポート推奨", sl6Sub: "ビルドプレートのみ",
      slicerTip: "造形ヒント ({mat})：丸断面の有機リブが30mmプレート中央に配置されているため、横向き配置＋ツリーサポート（プレート上のみ）で連続フィラメントを引張・圧縮方向へ一致させるのが最強です。",
      slicerTipTopo: "トポロジー造形ヒント ({mat})：横置き＋ツリーサポート（プレートのみ）で3D分岐アーチに沿って連続パスを形成し、2×2取付穴に ≥ 14 mm のドライバー空間を確保しています。",
      slicerTipCompact: "コンパクト 1:1 造形ヒント ({mat})：横置き＋ツリーサポート（プレートのみ）により、有機膜面と3本の前方リブに連続X/Yフィラメントを配置できます。",
      sec3Title: "3. フィラメント材質別・安全耐荷重比較表（棚全体）",
      sec3Sub: "長期クリープ係数・圧縮アーチ座屈検算・安全率 SF = 2.5 を考慮した実用耐荷重",
      matSummaryOk: "{tot} 種類中 {n} 種類の材質が {w} kg の長期荷重に対応",
      matSummaryLow: "{w} kg にはブラケット追加またはCF/PC材を推奨",
      th1: "FDMフィラメント", th2: "長期安全耐荷重", th3: "短期耐荷重", th4: "目標重量の判定",
      th5: "先端たわみ", th6: "使用量 (合計)", th7: "材質特性・長期クリープ注意点",
      stOpt: "最適", stOk: "適合", stWarn: "限界 (+1個推奨)", stNo: "不足",
      disclaimerTitle: "構造設計および免責事項：",
      disclaimerText: "表示される耐荷重は簡易解析による参考値であり、構造計算やFEM認定に代わるものではありません。実際の強度は造形品質・積層間強度・吸湿状態・アンカーおよび壁材に大きく依存します。自己責任にてご使用ください（完全オフライン動作・テレメトリー送信なし）。",
      boards: {
        oak: "オーク無垢材 (楢)", beech: "ビーチ無垢材 (ブナ)", spruce: "スプルース / パイン集成材",
        walnut: "ウォールナット無垢材", ash: "アッシュ無垢材 (タモ)", bamboo: "竹集成パネル",
        birch_ply: "バーチ合板 (マルチプレックス)", mdf: "MDFボード", chipboard: "パーティクルボード",
        osb: "OSB合板", acrylic: "アクリル板 (PMMA)", glass: "強化ガラス",
        custom: "★ Custom Material (カスタム材質)"
      },
      matNotes: {
        pla: "初期剛性は高いが、長期荷重でクリープ変形しやすく50℃以上で軟化します。",
        plaplus: "標準PLAより粘り強く、軽量〜中量級の室内本棚に好適。",
        petg: "粘り強く脆性破壊しにくい低クリープ材。棚受けのベストバランス！",
        asa: "耐熱95℃・耐候性に優れ長期荷重に強い（エンクロージャー推奨）。",
        petgcf: "高剛性でたわみ極小。粉体塗装スチールのような美しいマット黒質感。",
        pc: "非常に高い引張強度と耐熱・耐クリープ性を持つ高強度材。",
        pacf: "FDM最高クラスの耐荷重と剛性（硬化ノズル必須）。"
      }
    }
  };

  let curLang = 'de';
  function tr(key, vars) {
    const dict = I18N[curLang] || I18N.de;
    let s = dict[key] !== undefined ? dict[key] : (I18N.de[key] || key);
    if (vars) {
      for (const [k, v] of Object.entries(vars)) s = s.replace('{' + k + '}', String(v));
    }
    return s;
  }

  function clampNum(raw, min, max, fallback) {
    const n = typeof raw === 'number' ? raw : parseFloat(String(raw));
    if (!Number.isFinite(n)) return fallback;
    return n < min ? min : (n > max ? max : n);
  }

  function sanitizeFilenamePart(val) {
    return String(val).replace(/[^a-zA-Z0-9_.-]/g, '');
  }

  // =========================================================================
  // 2. SHELF BOARD MATERIALS & FDM FILAMENT DATABASES
  // =========================================================================
  const BOARD_MATERIALS = [
    { id: 'oak',       rho: 690,  E: 11500, sigma: 14.0, rgb: [0.72, 0.53, 0.33] },
    { id: 'beech',     rho: 720,  E: 13500, sigma: 16.0, rgb: [0.78, 0.58, 0.42] },
    { id: 'spruce',    rho: 470,  E: 9800,  sigma: 10.0, rgb: [0.86, 0.73, 0.52] },
    { id: 'walnut',    rho: 640,  E: 11200, sigma: 13.5, rgb: [0.38, 0.25, 0.17] },
    { id: 'ash',       rho: 680,  E: 12800, sigma: 15.0, rgb: [0.82, 0.72, 0.56] },
    { id: 'bamboo',    rho: 720,  E: 14000, sigma: 17.0, rgb: [0.80, 0.66, 0.40] },
    { id: 'birch_ply', rho: 650,  E: 9200,  sigma: 12.5, rgb: [0.83, 0.70, 0.52] },
    { id: 'mdf',       rho: 740,  E: 3400,  sigma: 4.5,  rgb: [0.68, 0.57, 0.44] },
    { id: 'chipboard', rho: 660,  E: 2600,  sigma: 3.5,  rgb: [0.75, 0.73, 0.70] },
    { id: 'osb',       rho: 620,  E: 3800,  sigma: 5.5,  rgb: [0.76, 0.62, 0.41] },
    { id: 'acrylic',   rho: 1190, E: 3200,  sigma: 11.0, rgb: [0.72, 0.84, 0.92] },
    { id: 'glass',     rho: 2500, E: 70000, sigma: 22.0, rgb: [0.64, 0.82, 0.84] },
    { id: 'custom',    rho: 690,  E: 11500, sigma: 14.0, rgb: [0.62, 0.54, 0.46] }
  ];

  const customBoardStore = { rho: 690, E: 11500, sigma: 14.0 };

  function populateBoardMaterialDropdown(keepSelection) {
    const sel = document.getElementById('selBoardMat');
    const prev = keepSelection && sel.value ? sel.value : 'oak';
    sel.replaceChildren();
    const names = (I18N[curLang] || I18N.de).boards;
    for (const bm of BOARD_MATERIALS) {
      const opt = document.createElement('option');
      opt.value = bm.id;
      opt.textContent = names[bm.id] || bm.id;
      sel.appendChild(opt);
    }
    sel.value = BOARD_MATERIALS.some(b => b.id === prev) ? prev : 'oak';
  }

  const FILAMENTS = [
    { id: 'pla',     name: 'PLA',              sigmaY: 54, E: 3100, creep: 0.40, rho: 1.24, color: [0.28, 0.52, 0.43], temp: '210 °C / 60 °C',  fan: '100 %',   nozzle: '0.4 / 0.6 mm Standard' },
    { id: 'plaplus', name: 'PLA+ / Tough PLA', sigmaY: 52, E: 2850, creep: 0.52, rho: 1.24, color: [0.26, 0.46, 0.64], temp: '215 °C / 60 °C',  fan: '90 %',    nozzle: '0.4 / 0.6 mm Standard' },
    { id: 'petg',    name: 'PETG ★',           sigmaY: 50, E: 2150, creep: 0.74, rho: 1.27, color: [0.17, 0.18, 0.20], temp: '240 °C / 80 °C',  fan: '25–35 %', nozzle: '0.4 / 0.6 mm Brass/Steel' },
    { id: 'asa',     name: 'ASA / ABS',        sigmaY: 46, E: 2250, creep: 0.79, rho: 1.07, color: [0.30, 0.31, 0.34], temp: '255 °C / 100 °C', fan: '10–25 %', nozzle: 'Enclosed Printer' },
    { id: 'petgcf',  name: 'PETG-CF (Carbon)', sigmaY: 66, E: 4800, creep: 0.86, rho: 1.30, color: [0.13, 0.14, 0.15], temp: '250 °C / 80 °C',  fan: '20–30 %', nozzle: 'Hardened Nozzle ≥ 0.4 mm' },
    { id: 'pc',      name: 'Polycarbonat (PC)',sigmaY: 70, E: 2450, creep: 0.89, rho: 1.20, color: [0.38, 0.41, 0.46], temp: '275 °C / 110 °C', fan: '0–15 %',  nozzle: 'All-Metal + Enclosure' },
    { id: 'pacf',    name: 'PA6-CF / PA12-CF', sigmaY: 86, E: 6200, creep: 0.87, rho: 1.22, color: [0.11, 0.12, 0.13], temp: '285 °C / 90 °C',  fan: '0–10 %',  nozzle: 'Hardened Nozzle + Dry!' }
  ];

  let selectedMatId = 'petg';
  let selectedDesignType = 'bionic';
  let viewMode = 'single';
  let currentParams = null;
  let lastVolumeCm3 = 208;
  let lastAreaCm2 = 340;
  let lastMeshL = null;
  let lastMeshR = null;
  let lastFemResult = null;
  let lastFemSig = '';
  let femWorker = null;
  let femSeq = 0;

  function populateFilamentDropdown() {
    const sel = document.getElementById('selFilament');
    if (!sel) return;
    sel.replaceChildren();
    for (const f of FILAMENTS) {
      const opt = document.createElement('option');
      opt.value = f.id;
      opt.textContent = f.name + ' (E ' + f.E + ' MPa • ' + f.sigmaY + ' MPa)';
      sel.appendChild(opt);
    }
    sel.value = selectedMatId;
  }

  // =========================================================================
  // 3. PARAMETER COMPUTATION & STRICT INPUT CLAMPING
  // =========================================================================
  function computeBracketParams() {
    const shelfDepth = clampNum(document.getElementById('inpDepth').value, 120, 420, 300);
    const shelfLength = clampNum(document.getElementById('inpLength').value, 300, 2400, 1000);
    const targetLoadKg = clampNum(document.getElementById('inpLoad').value, 5, 120, 50);
    const bracketCount = Math.round(clampNum(document.getElementById('inpCount').value, 2, 6, 2));
    const boardThick = clampNum(document.getElementById('inpBoardThickCustom').value, 6, 80, 25);
    const boardRho = clampNum(document.getElementById('inpBoardRho').value, 100, 8000, 690);
    const boardE = clampNum(document.getElementById('inpBoardE').value, 200, 210000, 11500);
    const boardSigma = clampNum(document.getElementById('inpBoardSigma').value, 1, 500, 14.0);
    const rawMatId = document.getElementById('selBoardMat').value || 'oak';
    const bmRef = BOARD_MATERIALS.find(b => b.id === rawMatId) || BOARD_MATERIALS[0];
    const boardMatId = bmRef.id;

    const beefPct = clampNum(document.getElementById('inpBeef').value, 80, 135, 100) / 100.0;
    const rawSide = document.getElementById('selSide').value;
    const sideMode = (rawSide === 'right' || rawSide === 'pair') ? rawSide : 'left';
    const mirrorZ = sideMode === 'right';
    const wallScrewD = clampNum(document.getElementById('inpWallScrew').value, 2.5, 10.0, 4.0);
    const shelfScrewD = clampNum(document.getElementById('inpShelfScrew').value, 2.0, 8.0, 2.5);

    const boardMassKg = (shelfDepth / 1000) * (shelfLength / 1000) * (boardThick / 1000) * boardRho;
    const totalMassKg = targetLoadKg + boardMassKg;

    const L = Math.round(Math.max(120, shelfDepth));
    const designType = selectedDesignType === 'compact' ? 'compact' : (selectedDesignType === 'topology' ? 'topology' : 'bionic');
    const isTopo = designType === 'topology';
    const isCompact = designType === 'compact';
    const sizeScale = L / 300.0;

    const distFactor = bracketCount >= 3 ? 1.15 : 1.06;
    const forcePerBracketN = (totalMassKg * 9.81 / bracketCount) * distFactor;
    const momentNm = forcePerBracketN * ((shelfDepth * 0.54) / 1000.0);

    const loadScale = Math.max(0.85, Math.min(1.45, Math.pow(Math.max(6, momentNm) / 48.0, 0.22))) * beefPct;
    const B = Math.round(Math.max(22, Math.min(44, 30.0 * Math.pow(sizeScale, 0.55) * Math.pow(loadScale, 0.45))));

    let H, BFlange, TPlate, offsetZ;
    if (isCompact) {
      H = L;
      BFlange = Math.max(42, Math.round(40.0 * Math.pow(L / 125.0, 0.35) * Math.pow(loadScale, 0.25)));
      TPlate = Math.round(Math.max(5.0, Math.min(10.5, 5.2 * Math.pow(L / 125.0, 0.42) * Math.pow(loadScale, 0.30))) * 10) / 10;
      offsetZ = 0;
    } else if (isTopo) {
      H = Math.round(L * 0.75);
      BFlange = Math.max(42, Math.round(40.0 * Math.pow(L / 200.0, 0.45) * Math.pow(loadScale, 0.30)));
      TPlate = Math.round(Math.max(5.5, Math.min(11.0, 5.4 * Math.pow(L / 200.0, 0.48) * Math.pow(loadScale, 0.35))) * 10) / 10;
      offsetZ = 0;
    } else {
      H = Math.round(L * (205.0 / 300.0));
      BFlange = Math.max(40, Math.round(Math.max(42, B + 12)));
      const hScale = Math.pow(sizeScale, 0.55) * Math.pow(loadScale, 0.35);
      const zWeb = Math.min(BFlange * 0.5 - 2.0, Math.max(9.2, 10.2 * hScale));
      const hFlareMax = Math.max(7.2, Math.min(zWeb - 0.8, 9.4 * hScale));
      const zHole = Math.max(zWeb + hFlareMax + 10.5, BFlange - 10.5);
      offsetZ = Math.round(zHole - zWeb);
      TPlate = Math.round(Math.max(6.0, Math.min(11.0, 7.2 * Math.pow(sizeScale, 0.50) * Math.pow(loadScale, 0.35))) * 10) / 10;
    }

    const overhangEnd = Math.min(120, shelfLength * 0.10);
    const clearSpanMm = Math.max(80, (shelfLength - 2 * overhangEnd) / Math.max(1, bracketCount - 1));
    const iBoardMm4 = (shelfDepth * Math.pow(boardThick, 3)) / 12.0;
    const totalForceN = totalMassKg * 9.81;
    const spanLoadN = totalForceN * (clearSpanMm / shelfLength);
    const sagCoeff = bracketCount >= 3 ? (2.1 / 384.0) : (5.0 / 384.0);
    const boardSagMm = (sagCoeff * spanLoadN * Math.pow(clearSpanMm, 3)) / (boardE * iBoardMm4);
    const mSpanNmm = (spanLoadN * clearSpanMm) / (bracketCount >= 3 ? 10.0 : 8.0);
    const sigmaBoardMpa = (mSpanNmm * (boardThick * 0.5)) / iBoardMm4;

    const recWalls = momentNm > 58 ? 6 : (momentNm > 28 ? 5 : 4);
    const recInfill = momentNm > 65 ? 50 : (momentNm > 38 ? 45 : 35);

    return {
      shelfDepth, shelfLength, targetLoadKg, bracketCount,
      boardThick, boardRho, boardE, boardSigma, boardMatId, boardRgb: bmRef.rgb,
      boardMassKg, totalMassKg, boardSagMm, sigmaBoardMpa, clearSpanMm,
      L, H, B, BFlange, designType, sideMode, mirrorZ, offsetZ, TPlate, sizeScale, loadScale,
      forcePerBracketN, momentNm, distFactor, wallScrewD, shelfScrewD,
      recWalls, recInfill
    };
  }

  // =========================================================================
  // 4. STRUCTURAL LOAD CAPACITY EVALUATION
  // =========================================================================
  function evaluateFilaments(p, volCm3, areaCm2) {
    const wallThickMm = p.recWalls * 0.42;
    const infillFrac = p.recInfill / 100.0;
    const shellVol = Math.min(volCm3 * 0.88, areaCm2 * (wallThickMm / 10.0) * 0.74);
    const effVolCm3 = shellVol + Math.max(0, volCm3 - shellVol) * infillFrac + 6.5;

    const isTopo = p.designType === 'topology';
    const isCompact = p.designType === 'compact';
    let areaArchFull, etaArch, hLeverMm, archLenMm, iMinArchMm4;
    if (isCompact) {
      const rLeg = 5.0 * Math.pow(p.L / 125.0, 0.60) * Math.pow(p.loadScale, 0.32);
      areaArchFull = 1.90 * Math.PI * rLeg * rLeg;
      const perimLeg = 2.0 * Math.PI * rLeg;
      etaArch = Math.min(0.95, (perimLeg * wallThickMm) / (Math.PI * rLeg * rLeg) + 0.55 * infillFrac * 0.5);
      hLeverMm = 0.74 * p.H;
      archLenMm = Math.hypot(0.84 * p.L, 0.86 * p.H);
      iMinArchMm4 = 1.90 * (Math.PI * Math.pow(rLeg, 4) / 4.0) * etaArch;
    } else if (isTopo) {
      const rLeg = 5.4 * Math.pow(p.L / 200.0, 0.62) * Math.pow(p.loadScale, 0.35);
      areaArchFull = 1.75 * Math.PI * rLeg * rLeg;
      const perimLeg = 2.0 * Math.PI * rLeg;
      etaArch = Math.min(0.95, (perimLeg * wallThickMm) / (Math.PI * rLeg * rLeg) + 0.55 * infillFrac * 0.5);
      hLeverMm = 0.72 * p.H;
      archLenMm = Math.hypot(0.86 * p.L, 0.88 * p.H);
      iMinArchMm4 = 1.75 * (Math.PI * Math.pow(rLeg, 4) / 4.0) * etaArch;
    } else {
      const sc = Math.pow(p.sizeScale, 0.75) * p.loadScale;
      const rArchXY = 8.2 * sc, rArchZ = p.B * 0.27;
      areaArchFull = Math.PI * rArchXY * rArchZ;
      const perimArch = Math.PI * (1.5 * (rArchXY + rArchZ) - Math.sqrt(rArchXY * rArchZ));
      etaArch = Math.min(0.95, (perimArch * wallThickMm) / areaArchFull + 0.55 * infillFrac * 0.5);
      hLeverMm = 0.66 * p.H;
      archLenMm = Math.hypot(0.81 * p.L, 0.84 * p.H);
      iMinArchMm4 = (Math.PI * rArchXY * Math.pow(rArchZ, 3) / 4.0) * etaArch;
    }

    const areaStrapNet = ((p.BFlange || p.B) - 2.0 * (p.shelfScrewD + 1.0)) * p.TPlate;
    const etaStrap = Math.min(0.96, (2 * wallThickMm / p.TPlate) + 0.6 * infillFrac * 0.4);

    return FILAMENTS.map(mat => {
      const sigmaLong = (mat.sigmaY * mat.creep) / 2.5;
      const sigmaShort = (mat.sigmaY * 0.92) / 1.65;

      const fTensLong = areaStrapNet * etaStrap * sigmaLong;
      const fCompLong = areaArchFull * etaArch * sigmaLong * 0.78;
      const mStressLong = Math.min(fTensLong, fCompLong) * hLeverMm;

      const mStressShort = Math.min(areaStrapNet * etaStrap * sigmaShort, areaArchFull * etaArch * sigmaShort * 0.78) * hLeverMm;

      const lEff = 0.65 * archLenMm;
      const fCritBuckle = (Math.PI * Math.PI * (mat.E * (0.65 + 0.35 * mat.creep)) * iMinArchMm4) / (lEff * lEff);
      const mBuckleSafe = (fCritBuckle / 2.8) * hLeverMm * 0.74;

      const safeMoment = Math.min(mStressLong, mBuckleSafe);
      const shortMoment = Math.min(mStressShort, mBuckleSafe * 1.65);

      const eccMm = p.shelfDepth * 0.54;
      const safeTotKg = ((safeMoment / eccMm) * p.bracketCount / p.distFactor) / 9.81;
      const shortTotKg = ((shortMoment / eccMm) * p.bracketCount / p.distFactor) / 9.81;

      const safePayloadKg = Math.max(0, Math.round(safeTotKg - p.boardMassKg));
      const shortPayloadKg = Math.max(safePayloadKg, Math.round(shortTotKg - p.boardMassKg));

      const eEff = mat.E * 0.75;
      const tipDeflMm = (p.forcePerBracketN * Math.pow(p.L, 3)) / (3.0 * eEff * (p.B * Math.pow(hLeverMm * 0.38, 3) / 12.0));

      const gPerBracket = Math.round(effVolCm3 * mat.rho);
      const gTotal = gPerBracket * p.bracketCount;

      const ratio = safePayloadKg / Math.max(1, p.targetLoadKg);
      let stKey, tone;
      if (ratio >= 1.22 && tipDeflMm <= 3.2) { stKey = 'stOpt'; tone = 'success'; }
      else if (ratio >= 1.0 && tipDeflMm <= 4.8) { stKey = 'stOk'; tone = 'success'; }
      else if (ratio >= 0.78) { stKey = 'stWarn'; tone = 'warning'; }
      else { stKey = 'stNo'; tone = 'error'; }

      return Object.assign({}, mat, { safePayloadKg, shortPayloadKg, tipDeflMm, gPerBracket, gTotal, stKey, tone });
    });
  }

  // =========================================================================
  // 5. WEBGL1 3D VIEWPORT
  // =========================================================================
  const canvas = document.getElementById('glCanvas');
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false });

  const vsSrc = `
    attribute vec3 aPos;
    attribute vec3 aNrm;
    attribute vec3 aColor;
    uniform mat4 uProj, uView, uModel;
    varying vec3 vNrm, vWorldPos, vColor;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vNrm = mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * aNrm;
      vColor = aColor;
      gl_Position = uProj * uView * wp;
    }
  `;
  const fsSrc = `
    precision mediump float;
    varying vec3 vNrm, vWorldPos, vColor;
    uniform vec3 uColor, uCamPos;
    uniform float uUseVCol;
    void main() {
      vec3 N = normalize(vNrm);
      vec3 V = normalize(uCamPos - vWorldPos);
      vec3 upRef = abs(V.y) > 0.98 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
      vec3 camR = normalize(cross(upRef, V));
      vec3 camU = normalize(cross(V, camR));
      vec3 L1 = normalize(V * 0.72 + camR * 0.36 + camU * 0.58);
      vec3 L2 = normalize(V * 0.54 - camR * 0.66 + camU * 0.24);
      vec3 L3 = normalize(-V * 0.70 + camU * 0.60);
      float d1 = max(dot(N, L1), 0.0);
      float d2 = max(dot(N, L2), 0.0);
      float d3 = max(dot(N, L3), 0.0);
      float spec = pow(max(dot(N, normalize(L1 + V)), 0.0), 36.0);
      float rim = pow(1.0 - max(dot(N, V), 0.0), 2.8) * 0.16;
      vec3 baseCol = mix(uColor, vColor, uUseVCol);
      vec3 col = baseCol * (0.24 + 0.54 * d1 + 0.24 * d2 + 0.14 * d3) + vec3(0.24) * spec + vec3(rim);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function mkShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  let prog = null, locPos = -1, locNrm = -1, locCol = -1, uProj = null, uView = null, uModel = null, uColor = null, uCamPos = null, uUseVCol = null;
  let bracketVboL = null, bracketVboR = null, stressVboL = null, stressVboR = null, boxVbo = null;
  let bracketVertCount = 0, stressVertCount = 0;

  if (gl) {
    prog = gl.createProgram();
    gl.attachShader(prog, mkShader(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, mkShader(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    locPos = gl.getAttribLocation(prog, 'aPos');
    locNrm = gl.getAttribLocation(prog, 'aNrm');
    locCol = gl.getAttribLocation(prog, 'aColor');
    uProj = gl.getUniformLocation(prog, 'uProj');
    uView = gl.getUniformLocation(prog, 'uView');
    uModel = gl.getUniformLocation(prog, 'uModel');
    uColor = gl.getUniformLocation(prog, 'uColor');
    uCamPos = gl.getUniformLocation(prog, 'uCamPos');
    uUseVCol = gl.getUniformLocation(prog, 'uUseVCol');

    bracketVboL = gl.createBuffer();
    bracketVboR = gl.createBuffer();
    stressVboL = gl.createBuffer();
    stressVboR = gl.createBuffer();
    boxVbo = gl.createBuffer();

    (function initUnitCube() {
      const faces = [
        [[0,1,0],[0,1,1],[1,1,1],[1,1,0],[0,1,0]],
        [[0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,-1,0]],
        [[1,0,0],[1,1,0],[1,1,1],[1,0,1],[1,0,0]],
        [[0,0,0],[0,0,1],[0,1,1],[0,1,0],[-1,0,0]],
        [[0,0,1],[1,0,1],[1,1,1],[0,1,1],[0,0,1]],
        [[0,0,0],[0,1,0],[1,1,0],[1,0,0],[0,0,-1]]
      ];
      const data = [];
      for (const [a, b, c, d, n] of faces) {
        for (const pt of [a, b, c, a, c, d]) data.push(pt[0], pt[1], pt[2], n[0], n[1], n[2], 1, 1, 1);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, boxVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    })();
  }

  function uploadVbo(vbo, mesh) {
    const { verts, vnorm, tris, nt } = mesh;
    const buf = new Float32Array(nt * 3 * 9);
    let ptr = 0;
    for (let i = 0; i < nt * 3; i++) {
      const vi = tris[i] * 3;
      buf[ptr++] = verts[vi]; buf[ptr++] = verts[vi + 1]; buf[ptr++] = verts[vi + 2];
      buf[ptr++] = vnorm[vi]; buf[ptr++] = vnorm[vi + 1]; buf[ptr++] = vnorm[vi + 2];
      buf[ptr++] = 1.0; buf[ptr++] = 1.0; buf[ptr++] = 1.0;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, buf, gl.DYNAMIC_DRAW);
  }

  function uploadMeshPair(meshL, meshR) {
    if (!gl || !bracketVboL || !bracketVboR) return;
    uploadVbo(bracketVboL, meshL);
    uploadVbo(bracketVboR, meshR);
    bracketVertCount = meshL.nt * 3;
  }

  function stressToRgb(valMpa, sigmaLimitMpa) {
    const t = Math.max(0.0, Math.min(1.08, valMpa / Math.max(1.0, sigmaLimitMpa)));
    const stops = [
      [0.00, 0.08, 0.50, 0.85], // Deep CAD Blue (#1580d8)
      [0.18, 0.05, 0.65, 0.91], // Bright Cyan-Blue (#0ea5e9)
      [0.42, 0.09, 0.64, 0.29], // Ideal Green (#16a34a)
      [0.72, 0.92, 0.70, 0.03], // Amber Warning (#eab308)
      [1.00, 0.94, 0.27, 0.27]  // Hot Red Limit (#ef4444)
    ];
    for (let s = 0; s < stops.length - 1; s++) {
      const a = stops[s], b = stops[s + 1];
      if (t <= b[0]) {
        const f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
        return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f];
      }
    }
    return [0.94, 0.27, 0.27];
  }

  function getFemDisplayScale(res) {
    if (!res) return 40.0;
    const lim = Math.max(1.0, res.sigmaLimitMpa);
    const sig = Math.max(0.2, res.sigmaMaxMpa);
    return sig >= lim * 0.78 ? lim : Math.max(sig * 1.15, lim * 0.04);
  }

  function rebuildStressVbos() {
    if (!gl || !lastMeshL || !lastMeshR || !lastFemResult || !currentParams) return;
    const exag = clampNum(document.getElementById('inpFemExag').value, 0, 20, 8);
    const { vStress, vDisp } = lastFemResult;
    const scaleMax = getFemDisplayScale(lastFemResult);
    const bf = currentParams.BFlange || currentParams.B || 42;

    const vCol = new Float32Array(lastMeshL.nv * 3);
    for (let v = 0; v < lastMeshL.nv; v++) {
      const rgb = stressToRgb(vStress[v], scaleMax);
      vCol[v * 3] = rgb[0]; vCol[v * 3 + 1] = rgb[1]; vCol[v * 3 + 2] = rgb[2];
    }

    const { verts: vL, vnorm: nL, tris: tL, nt } = lastMeshL;
    const bufL = new Float32Array(nt * 3 * 9);
    let ptr = 0;
    for (let i = 0; i < nt * 3; i++) {
      const vIdx = tL[i];
      const vi = vIdx * 3;
      bufL[ptr++] = vL[vi]     + exag * vDisp[vi];
      bufL[ptr++] = vL[vi + 1] + exag * vDisp[vi + 1];
      bufL[ptr++] = vL[vi + 2] + exag * vDisp[vi + 2];
      bufL[ptr++] = nL[vi]; bufL[ptr++] = nL[vi + 1]; bufL[ptr++] = nL[vi + 2];
      bufL[ptr++] = vCol[vi]; bufL[ptr++] = vCol[vi + 1]; bufL[ptr++] = vCol[vi + 2];
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, stressVboL);
    gl.bufferData(gl.ARRAY_BUFFER, bufL, gl.DYNAMIC_DRAW);

    const bufR = new Float32Array(nt * 3 * 9);
    ptr = 0;
    for (let i = 0; i < nt; i++) {
      const idxOrder = [tL[i * 3], tL[i * 3 + 2], tL[i * 3 + 1]];
      for (let k = 0; k < 3; k++) {
        const vIdx = idxOrder[k];
        const vi = vIdx * 3;
        bufR[ptr++] = vL[vi] + exag * vDisp[vi];
        bufR[ptr++] = vL[vi + 1] + exag * vDisp[vi + 1];
        bufR[ptr++] = bf - (vL[vi + 2] + exag * vDisp[vi + 2]);
        bufR[ptr++] = nL[vi]; bufR[ptr++] = nL[vi + 1]; bufR[ptr++] = -nL[vi + 2];
        bufR[ptr++] = vCol[vi]; bufR[ptr++] = vCol[vi + 1]; bufR[ptr++] = vCol[vi + 2];
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, stressVboR);
    gl.bufferData(gl.ARRAY_BUFFER, bufR, gl.DYNAMIC_DRAW);
    stressVertCount = nt * 3;
  }

  const CAM_FOV = 0.64;
  const TAN_HALF_FOV = Math.tan(CAM_FOV * 0.5);
  let camYaw = 0.54, camPitch = -0.12, camDist = 445;
  let camPan = [0, 0, 0];
  let dragMode = null, lx = 0, ly = 0;

  function getBaseTarget(p) {
    const bMid = (p.BFlange || p.B || 50) * 0.5;
    const isPair = p.sideMode === 'pair';
    const pairGap = Math.max(110, (p.BFlange || 42) * 2.8);
    if (viewMode === 'assembly') return [p.shelfDepth * 0.42, p.H * 0.72, p.shelfLength * 0.5];
    if (viewMode === 'printbed') {
      return isPair ? [p.L * 0.5 + 12, bMid, -p.H * 0.5 - 12] : [p.L * 0.45, bMid, -p.H * 0.5];
    }
    return isPair
      ? [p.L * 0.36, p.H * 0.58, ((p.BFlange || 42) + pairGap) * 0.5]
      : [p.L * 0.36, p.H * 0.58, bMid];
  }

  function getCameraState(aspect) {
    const p = currentParams || { L: 300, H: 205, B: 30, BFlange: 42, shelfDepth: 300, shelfLength: 1000, sideMode: 'left' };
    const baseTgt = getBaseTarget(p);
    const tgt = [baseTgt[0] + camPan[0], baseTgt[1] + camPan[1], baseTgt[2] + camPan[2]];
    const eye = [
      tgt[0] + camDist * Math.cos(camPitch) * Math.sin(camYaw),
      tgt[1] + camDist * Math.sin(camPitch),
      tgt[2] + camDist * Math.cos(camPitch) * Math.cos(camYaw)
    ];
    let zx = eye[0] - tgt[0], zy = eye[1] - tgt[1], zz = eye[2] - tgt[2];
    const zl = Math.hypot(zx, zy, zz) || 1; zx /= zl; zy /= zl; zz /= zl;
    let xx = zz, xy = 0, xz = -zx; // cross([0,1,0], zAxis)
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    const halfH = camDist * TAN_HALF_FOV;
    const halfW = halfH * aspect;
    return { tgt, eye, xAxis: [xx, xy, xz], yAxis: [yx, yy, yz], halfW, halfH };
  }

  function clampCamPan() {
    const p = currentParams || { L: 300, H: 205, shelfLength: 1000 };
    const maxPan = Math.max(320, Math.max(p.L || 300, p.H || 205, p.shelfLength || 0) * 1.4);
    const len = Math.hypot(camPan[0], camPan[1], camPan[2]);
    if (len > maxPan) {
      const s = maxPan / len;
      camPan[0] *= s; camPan[1] *= s; camPan[2] *= s;
    }
  }

  function resetCamera() {
    const p = currentParams || { L: 300, shelfLength: 1000, sideMode: 'left' };
    camPan = [0, 0, 0];
    if (viewMode === 'single' || viewMode === 'stress') {
      if (p.sideMode === 'right') {
        camYaw = Math.PI - 0.54; camPitch = -0.12; camDist = Math.max(240, p.L * 1.48);
      } else if (p.sideMode === 'pair') {
        camYaw = 0.96; camPitch = -0.11; camDist = Math.max(320, p.L * 1.72);
      } else {
        camYaw = 0.54; camPitch = -0.12; camDist = Math.max(240, p.L * 1.48);
      }
    } else if (viewMode === 'assembly') {
      camYaw = 0.58; camPitch = -0.16; camDist = Math.max(580, p.shelfLength * 0.98);
    } else {
      camYaw = 0.48; camPitch = 0.72; camDist = Math.max(280, p.L * (p.sideMode === 'pair' ? 1.88 : 1.65));
    }
    drawScene();
  }

  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('dblclick', resetCamera);
  canvas.addEventListener('pointerdown', e => {
    dragMode = (e.button === 1 || e.button === 2 || e.shiftKey) ? 'pan' : 'orbit';
    lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragMode) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    if (dragMode === 'pan') {
      const rect = canvas.getBoundingClientRect();
      const asp = Math.max(0.1, rect.width / Math.max(1, rect.height));
      const cam = getCameraState(asp);
      const worldPerPx = (2 * camDist * TAN_HALF_FOV) / Math.max(1, rect.height);
      camPan[0] += (-cam.xAxis[0] * dx + cam.yAxis[0] * dy) * worldPerPx;
      camPan[1] += (-cam.xAxis[1] * dx + cam.yAxis[1] * dy) * worldPerPx;
      camPan[2] += (-cam.xAxis[2] * dx + cam.yAxis[2] * dy) * worldPerPx;
      clampCamPan();
    } else {
      camYaw -= dx * 0.009;
      camPitch = Math.max(-1.35, Math.min(1.40, camPitch + dy * 0.009));
    }
    lx = e.clientX; ly = e.clientY;
    drawScene();
  });
  canvas.addEventListener('pointerup', () => { dragMode = null; });
  canvas.addEventListener('pointercancel', () => { dragMode = null; });
  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const cw = Math.max(1, rect.width), ch = Math.max(1, rect.height);
    const ndcX = ((e.clientX - rect.left) / cw) * 2 - 1;
    const ndcY = 1 - ((e.clientY - rect.top) / ch) * 2;
    const cam = getCameraState(Math.max(0.1, cw / ch));
    const dy = Math.max(-180, Math.min(180, e.deltaY));
    const factor = Math.exp(dy * 0.0014);
    const newDist = Math.max(35, Math.min(2800, camDist * factor));
    const shiftFrac = 1 - (newDist / camDist);
    if (Math.abs(shiftFrac) > 1e-7) {
      const offX = cam.xAxis[0] * (ndcX * cam.halfW) + cam.yAxis[0] * (ndcY * cam.halfH);
      const offY = cam.xAxis[1] * (ndcX * cam.halfW) + cam.yAxis[1] * (ndcY * cam.halfH);
      const offZ = cam.xAxis[2] * (ndcX * cam.halfW) + cam.yAxis[2] * (ndcY * cam.halfH);
      camPan[0] += offX * shiftFrac;
      camPan[1] += offY * shiftFrac;
      camPan[2] += offZ * shiftFrac;
      clampCamPan();
      camDist = newDist;
    }
    drawScene();
  }, { passive: false });

  function mat4Persp(fov, asp, n, f) {
    const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, (2 * f * n) * nf, 0]);
  }
  function mat4Look(eye, tgt, up) {
    let zx = eye[0] - tgt[0], zy = eye[1] - tgt[1], zz = eye[2] - tgt[2];
    const zl = Math.hypot(zx, zy, zz) || 1; zx /= zl; zy /= zl; zz /= zl;
    let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx;
    const xl = Math.hypot(xx, xy, xz) || 1; xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return new Float32Array([
      xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
      -(xx * eye[0] + xy * eye[1] + xz * eye[2]),
      -(yx * eye[0] + yy * eye[1] + yz * eye[2]),
      -(zx * eye[0] + zy * eye[1] + zz * eye[2]), 1
    ]);
  }
  function mat4ST(sx, sy, sz, tx, ty, tz) {
    return new Float32Array([sx,0,0,0, 0,sy,0,0, 0,0,sz,0, tx,ty,tz,1]);
  }
  function mat4PrintBed(tx, ty, tz) {
    return new Float32Array([1,0,0,0, 0,0,-1,0, 0,1,0,0, tx,ty,tz,1]);
  }
  function mat4PrintBedRot180(tx, ty, tz) {
    return new Float32Array([-1,0,0,0, 0,0,1,0, 0,1,0,0, tx,ty,tz,1]);
  }

  function getBgRgb() {
    return [0.93, 0.94, 0.96];
  }

  function bindVbo(vbo) {
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.enableVertexAttribArray(locPos); gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, 36, 0);
    gl.enableVertexAttribArray(locNrm); gl.vertexAttribPointer(locNrm, 3, gl.FLOAT, false, 36, 12);
    if (locCol >= 0) {
      gl.enableVertexAttribArray(locCol);
      gl.vertexAttribPointer(locCol, 3, gl.FLOAT, false, 36, 24);
    }
  }

  function drawScene() {
    if (!gl || !currentParams || bracketVertCount === 0) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(10, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(10, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);

    const bg = getBgRgb();
    gl.clearColor(bg[0], bg[1], bg[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);

    const p = currentParams;
    const fil = FILAMENTS.find(f => f.id === selectedMatId) || FILAMENTS[2];

    const bMid = (p.BFlange || p.B || 50) * 0.5;
    const isPair = p.sideMode === 'pair';
    const pairGap = Math.max(110, (p.BFlange || 42) * 2.8);
    const cam = getCameraState(w / h);
    const tgt = cam.tgt;
    const eye = cam.eye;

    gl.useProgram(prog);
    gl.uniformMatrix4fv(uProj, false, mat4Persp(CAM_FOV, w / h, 1.5, 7000));
    gl.uniformMatrix4fv(uView, false, mat4Look(eye, tgt, [0, 1, 0]));
    gl.uniform3fv(uCamPos, eye);
    gl.uniform1f(uUseVCol, 0.0);

    if (viewMode === 'stress') {
      if (lastFemResult && stressVertCount > 0) {
        const exag = clampNum(document.getElementById('inpFemExag').value, 0, 20, 8);
        const hs = lastFemResult.hotspot, hd = lastFemResult.hotspotDisp;
        const hx = hs[0] + exag * hd[0], hy = hs[1] + exag * hd[1], hz = hs[2] + exag * hd[2];
        const mSz = Math.max(4.5, p.L * 0.026);
        const bf = p.BFlange || p.B || 42;

        gl.uniform1f(uUseVCol, 1.0);
        if (isPair) {
          bindVbo(stressVboL);
          gl.uniformMatrix4fv(uModel, false, mat4ST(1, 1, 1, 0, 0, 0));
          gl.drawArrays(gl.TRIANGLES, 0, stressVertCount);

          bindVbo(stressVboR);
          gl.uniformMatrix4fv(uModel, false, mat4ST(1, 1, 1, 0, 0, pairGap));
          gl.drawArrays(gl.TRIANGLES, 0, stressVertCount);

          gl.uniform1f(uUseVCol, 0.0);
          bindVbo(boxVbo);
          gl.uniform3fv(uColor, [1.0, 0.14, 0.14]);
          gl.uniformMatrix4fv(uModel, false, mat4ST(mSz, mSz, mSz, hx - mSz * 0.5, hy - mSz * 0.5, hz - mSz * 0.5));
          gl.drawArrays(gl.TRIANGLES, 0, 36);
          gl.uniformMatrix4fv(uModel, false, mat4ST(mSz, mSz, mSz, hx - mSz * 0.5, hy - mSz * 0.5, (bf - hz) + pairGap - mSz * 0.5));
          gl.drawArrays(gl.TRIANGLES, 0, 36);
        } else {
          const useR = p.sideMode === 'right';
          bindVbo(useR ? stressVboR : stressVboL);
          gl.uniformMatrix4fv(uModel, false, mat4ST(1, 1, 1, 0, 0, 0));
          gl.drawArrays(gl.TRIANGLES, 0, stressVertCount);

          gl.uniform1f(uUseVCol, 0.0);
          bindVbo(boxVbo);
          gl.uniform3fv(uColor, [1.0, 0.14, 0.14]);
          const hzShow = useR ? (bf - hz) : hz;
          gl.uniformMatrix4fv(uModel, false, mat4ST(mSz, mSz, mSz, hx - mSz * 0.5, hy - mSz * 0.5, hzShow - mSz * 0.5));
          gl.drawArrays(gl.TRIANGLES, 0, 36);
        }
      } else {
        gl.uniform3fv(uColor, fil.color);
        bindVbo(p.sideMode === 'right' ? bracketVboR : bracketVboL);
        gl.uniformMatrix4fv(uModel, false, mat4ST(1, 1, 1, 0, 0, 0));
        gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);
      }
    } else if (viewMode === 'single') {
      gl.uniform3fv(uColor, fil.color);
      if (isPair) {
        bindVbo(bracketVboL);
        gl.uniformMatrix4fv(uModel, false, mat4ST(1, 1, 1, 0, 0, 0));
        gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);

        bindVbo(bracketVboR);
        gl.uniformMatrix4fv(uModel, false, mat4ST(1, 1, 1, 0, 0, pairGap));
        gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);
      } else {
        bindVbo(p.sideMode === 'right' ? bracketVboR : bracketVboL);
        gl.uniformMatrix4fv(uModel, false, mat4ST(1, 1, 1, 0, 0, 0));
        gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);
      }
    } else if (viewMode === 'assembly') {
      gl.uniform3fv(uColor, fil.color);
      const overhang = Math.min(120, p.shelfLength * 0.10);
      const spanTot = Math.max(40, p.shelfLength - 2 * overhang - (p.BFlange || p.B));
      const splitIdx = Math.ceil(p.bracketCount / 2);
      for (let i = 0; i < p.bracketCount; i++) {
        const useR = p.sideMode === 'right' || (isPair && i >= splitIdx);
        bindVbo(useR ? bracketVboR : bracketVboL);
        const frac = p.bracketCount === 1 ? 0.5 : i / (p.bracketCount - 1);
        gl.uniformMatrix4fv(uModel, false, mat4ST(1, 1, 1, 0, 0, overhang + frac * spanTot));
        gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);
      }
      bindVbo(boxVbo);
      gl.uniform3fv(uColor, p.boardRgb);
      gl.uniformMatrix4fv(uModel, false, mat4ST(p.shelfDepth, p.boardThick, p.shelfLength, 0, p.H, 0));
      gl.drawArrays(gl.TRIANGLES, 0, 36);
    } else {
      bindVbo(boxVbo);
      const bedSpan = isPair ? Math.max(p.L + 24, p.H + 24) + 30 : Math.max(p.L, p.H);
      const bed = Math.max(256, Math.ceil(bedSpan / 50) * 50 + 40);
      gl.uniform3fv(uColor, bg[0] > 0.5 ? [0.80, 0.82, 0.86] : [0.18, 0.20, 0.24]);
      const bedOffsetZ = isPair ? -bed + 12 : -bed + 20;
      gl.uniformMatrix4fv(uModel, false, mat4ST(bed, 2.5, bed, -20, -2.5, bedOffsetZ));
      gl.drawArrays(gl.TRIANGLES, 0, 36);

      gl.uniform3fv(uColor, fil.color);
      if (isPair) {
        bindVbo(bracketVboL);
        gl.uniformMatrix4fv(uModel, false, mat4PrintBed(0, 0, 0));
        gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);

        bindVbo(bracketVboR);
        gl.uniformMatrix4fv(uModel, false, mat4PrintBedRot180(p.L + 24, 0, -(p.H + 24)));
        gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);
      } else {
        bindVbo(p.sideMode === 'right' ? bracketVboR : bracketVboL);
        gl.uniformMatrix4fv(uModel, false, mat4PrintBed(0, 0, 0));
        gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);
      }
    }
  }

  window.addEventListener('resize', drawScene);
  window.addEventListener('themechange', drawScene);

  // =========================================================================
  // 6. LANGUAGE SWITCHING & HARDENED DOM UI UPDATES (NO innerHTML)
  // =========================================================================
  function applyStaticTranslations() {
    const map = [
      ['t_appTitle','appTitle'],['t_appBadge', isTauriDesktop ? 'appBadgeDesktop' : 'appBadge'],['t_appSub','appSub'],
      ['stlBtnLabel','dlStl'],['threemfBtnLabel','dl3mf'],['t_presetsLabel','presetsLabel'],
      ['t_pre1','pre1'],['t_pre2','pre2'],['t_pre3','pre3'],['t_pre4','pre4'],['t_pre5','pre5'],
      ['t_sec1Title','sec1Title'],['t_lblFilament','lblFilament'],
      ['t_designLbl','designLbl'],['t_optDesignA','optDesignA'],['t_optDesignB','optDesignB'],['t_optDesignC','optDesignC'],
      ['t_desATitle','desATitle'],['t_desASub','desASub'],['t_desBTitle','desBTitle'],['t_desBSub','desBSub'],
      ['t_desCTitle','desCTitle'],['t_desCSub','desCSub'],
      ['t_lblDepth','lblDepth'],['t_lblLength','lblLength'],
      ['t_lblLoad','lblLoad'],['t_lblCount','lblCount'],['t_lblBoardThick','lblBoardThick'],
      ['t_lblBoardMat','lblBoardMat'],['t_matPropsHeader','matPropsHeader'],
      ['t_lblRho','lblRho'],['t_lblEMod','lblEMod'],['t_lblSigma','lblSigma'],
      ['t_advTitle','advTitle'],['t_lblSide','lblSide'],['t_sideLeft','sideLeft'],['t_sideRight','sideRight'],['t_sidePair','sidePair'],
      ['t_sideBarLbl','sideBarLbl'],['btnSideLeft','sideBtnL'],['btnSideRight','sideBtnR'],['btnSidePair','sideBtnPair'],
      ['t_lblBeef','lblBeef'],
      ['t_lblWallScrew','lblWallScrew'],['t_lblShelfScrew','lblShelfScrew'],
      ['t_tabSingle','tabSingle'],['t_tabAssembly','tabAssembly'],['t_tabStress','tabStress'],['t_tabBed','tabBed'],
      ['t_femLoadLbl','femLoadLbl'],['t_femLoadUniform','femLoadUniform'],['t_femLoadFront','femLoadFront'],['t_femLoadEdge','femLoadEdge'],
      ['t_femInfillLbl','femInfillLbl'],['t_femInfillStd','femInfillStd'],['t_femInfillStrong','femInfillStrong'],['t_femInfillSolid','femInfillSolid'],
      ['t_femOrientLbl','femOrientLbl'],['t_femOrientFlat','femOrientFlat'],['t_femOrientUp','femOrientUp'],
      ['t_femDurLbl','femDurLbl'],['t_femDurLong','femDurLong'],['t_femDurShort','femDurShort'],
      ['t_femExagLbl','femExagLbl'],['t_femLegTitle','femLegTitle'],
      ['btnResetCam','resetCam'],['t_kpi1','kpi1'],['t_kpi2','kpi2'],['t_kpi3','kpi3'],['t_kpi4','kpi4'],
      ['kpiHoles','holesVal'],['t_sec2Title','sec2Title'],['t_sec2Sub','sec2Sub'],
      ['t_sl1','sl1'],['slOrient','slOrient'],['t_sl1Sub','sl1Sub'],
      ['t_sl2','sl2'],['t_sl2Sub','sl2Sub'],['t_sl3','sl3'],['t_sl3Sub','sl3Sub'],
      ['t_sl4','sl4'],['t_sl4Sub','sl4Sub'],['t_sl5','sl5'],
      ['t_sl6','sl6'],['slSupport','slSupport'],['t_sl6Sub','sl6Sub'],
      ['t_sec3Title','sec3Title'],['t_sec3Sub','sec3Sub'],
      ['t_th1','th1'],['t_th2','th2'],['t_th3','th3'],['t_th4','th4'],['t_th5','th5'],['t_th6','th6'],['t_th7','th7'],
      ['t_disclaimerTitle','disclaimerTitle'],['t_disclaimerText','disclaimerText']
    ];
    for (const [id, key] of map) {
      const el = document.getElementById(id);
      if (el) el.textContent = tr(key);
    }
    populateBoardMaterialDropdown(true);
    populateFilamentDropdown();
  }

  let meshTimer = null;
  let femTimer = null;
  let lastGeoSignature = '';
  let exportBusy = false;

  function syncDesignUi(rawDesign) {
    selectedDesignType = rawDesign === 'compact' ? 'compact' : (rawDesign === 'topology' ? 'topology' : 'bionic');
    const selDesign = document.getElementById('selDesign');
    if (selDesign && selDesign.value !== selectedDesignType) selDesign.value = selectedDesignType;
    document.querySelectorAll('.design-btn').forEach(btn => {
      const active = btn.dataset.design === selectedDesignType;
      btn.classList.toggle('is-active', active);
    });
    const isTopo = selectedDesignType === 'topology';
    const isCompact = selectedDesignType === 'compact';
    const lblWall = document.getElementById('t_lblWallScrew');
    if (lblWall) lblWall.textContent = tr(isCompact ? 'lblWallScrewCompact' : (isTopo ? 'lblWallScrewTopo' : 'lblWallScrew'));
    const lblShelf = document.getElementById('t_lblShelfScrew');
    if (lblShelf) lblShelf.textContent = tr(isCompact ? 'lblShelfScrewCompact' : 'lblShelfScrew');
    const kpiH = document.getElementById('kpiHoles');
    if (kpiH) kpiH.textContent = tr(isCompact ? 'holesValCompact' : (isTopo ? 'holesValTopo' : 'holesVal'));
  }

  function syncViewModeUi() {
    const isStress = viewMode === 'stress';
    for (const id of ['femControlsBar', 'stressLegend', 'femSummaryOverlay']) {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', !isStress);
    }
  }

  function getFemOpts() {
    const fil = FILAMENTS.find(f => f.id === selectedMatId) || FILAMENTS[2];
    return {
      matId: fil.id,
      matE: fil.E,
      matSigmaY: fil.sigmaY,
      matCreep: fil.creep,
      loadPos: (document.getElementById('selFemLoadPos') || {}).value || 'uniform',
      infillLevel: (document.getElementById('selFemInfill') || {}).value || 'std',
      orientation: (document.getElementById('selFemOrient') || {}).value || 'flat',
      loadDuration: (document.getElementById('selFemDuration') || {}).value || 'long'
    };
  }

  function applyFemResult(res, p) {
    lastFemResult = res;
    rebuildStressVbos();
    const scaleMax = getFemDisplayScale(res);
    const legH = document.getElementById('legHigh');
    const legM = document.getElementById('legMid');
    const legL = document.getElementById('legLow');
    if (legH) legH.textContent = scaleMax.toFixed(1) + ' MPa';
    if (legM) legM.textContent = (scaleMax * 0.42).toFixed(1) + ' MPa';
    if (legL) legL.textContent = '0 MPa';

    const maxEl = document.getElementById('femMaxMpa');
    const limEl = document.getElementById('femLimMpa');
    const sfEl = document.getElementById('femSfPill');
    const deflEl = document.getElementById('femDeflText');
    const hotEl = document.getElementById('femHotspotText');
    if (maxEl) maxEl.textContent = 'σ_max ' + res.sigmaMaxMpa.toFixed(1) + ' MPa';
    if (limEl) limEl.textContent = 'Zul. ' + res.sigmaLimitMpa.toFixed(1) + ' MPa';
    if (sfEl) {
      sfEl.textContent = 'SF ' + res.safetyFactor.toFixed(2);
      sfEl.className = 'status-pill ' + (res.safetyFactor >= 2.0 ? 'tone-success' : (res.safetyFactor >= 1.2 ? 'tone-warning' : 'tone-error'));
    }
    if (deflEl) deflEl.textContent = 'Δmax ' + res.tipDeflMm.toFixed(2) + ' mm';
    if (hotEl) hotEl.textContent = 'Hotspot (' + Math.round(res.hotspot[0]) + ', ' + Math.round(res.hotspot[1]) + ', ' + Math.round(res.hotspot[2]) + ' mm)';

    if (viewMode === 'stress') {
      const ms = document.getElementById('meshStatus');
      if (ms) ms.textContent = '3D-FEM: ' + res.nElem.toLocaleString() + ' Hex-Elem • ' + res.elapsedMs + ' ms (' + res.iterUsed + ' It)';
      drawScene();
    }
  }

  function createFemWorkerScript() {
    return (
      '(' + window.createBionicMeshCore.toString() + ');\n' +
      'var core = createBionicMeshCore();\n' +
      'self.onmessage = function(e) {\n' +
      '  try {\n' +
      '    var d = e.data;\n' +
      '    var res = core.solveBracketFEM(d.params, { verts: d.verts, nv: d.nv }, d.femOpts);\n' +
      '    self.postMessage({ ok: true, seq: d.seq, sig: d.sig, res: res }, [res.vStress.buffer, res.vDisp.buffer]);\n' +
      '  } catch (err) {\n' +
      '    self.postMessage({ ok: false, seq: e.data ? e.data.seq : 0, error: err && err.message ? err.message : String(err) });\n' +
      '  }\n' +
      '};\n'
    );
  }

  function scheduleFemSolve(immediate) {
    if (viewMode !== 'stress' || !currentParams || !lastMeshL) return;
    const p = currentParams;
    const femOpts = getFemOpts();
    const sig = lastGeoSignature + '_' + p.targetLoadKg + '_' + p.boardMassKg.toFixed(2) + '_' + p.bracketCount + '_' +
      femOpts.matId + '_' + femOpts.loadPos + '_' + femOpts.infillLevel + '_' + femOpts.orientation + '_' + femOpts.loadDuration;
    if (sig === lastFemSig && lastFemResult) {
      applyFemResult(lastFemResult, p);
      return;
    }

    const launch = () => {
      const mySeq = ++femSeq;
      if (femWorker) { try { femWorker.terminate(); } catch (_e) {} femWorker = null; }
      const hotEl = document.getElementById('femHotspotText');
      if (hotEl) hotEl.textContent = 'FEM...';

      if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
        const syncRes = meshCore.solveBracketFEM(p, lastMeshL, femOpts);
        lastFemSig = sig;
        applyFemResult(syncRes, p);
        return;
      }

      let workerUrl = null;
      try {
        const blob = new Blob([createFemWorkerScript()], { type: 'application/javascript' });
        workerUrl = URL.createObjectURL(blob);
        femWorker = new Worker(workerUrl);
      } catch (_blk) {
        if (workerUrl) URL.revokeObjectURL(workerUrl);
        const syncRes = meshCore.solveBracketFEM(p, lastMeshL, femOpts);
        lastFemSig = sig;
        applyFemResult(syncRes, p);
        return;
      }

      const wRef = femWorker;
      wRef.onmessage = ev => {
        if (workerUrl) URL.revokeObjectURL(workerUrl);
        wRef.terminate();
        if (femWorker === wRef) femWorker = null;
        if (mySeq !== femSeq || !ev.data || !ev.data.ok) return;
        lastFemSig = ev.data.sig;
        applyFemResult(ev.data.res, currentParams || p);
      };
      wRef.onerror = () => {
        if (workerUrl) URL.revokeObjectURL(workerUrl);
        wRef.terminate();
        if (femWorker === wRef) femWorker = null;
        if (mySeq === femSeq) {
          const syncRes = meshCore.solveBracketFEM(p, lastMeshL, femOpts);
          lastFemSig = sig;
          applyFemResult(syncRes, currentParams || p);
        }
      };
      wRef.postMessage({ seq: mySeq, sig: sig, params: p, verts: lastMeshL.verts, nv: lastMeshL.nv, femOpts: femOpts });
    };

    clearTimeout(femTimer);
    if (immediate) launch();
    else femTimer = setTimeout(launch, 70);
  }

  function syncSideUi(rawSide) {
    const mode = (rawSide === 'right' || rawSide === 'pair') ? rawSide : 'left';
    const selSide = document.getElementById('selSide');
    if (selSide && selSide.value !== mode) selSide.value = mode;
    document.querySelectorAll('.side-btn').forEach(btn => {
      const active = btn.dataset.side === mode;
      btn.className = active
        ? 'side-btn px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer'
        : 'side-btn px-2.5 py-1 rounded-md text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer';
    });
    if (!exportBusy) {
      const lblStl = document.getElementById('stlBtnLabel');
      const lbl3mf = document.getElementById('threemfBtnLabel');
      if (mode === 'pair') {
        if (lblStl) lblStl.textContent = tr('dlStlPair');
        if (lbl3mf) lbl3mf.textContent = tr('dl3mfPair');
      } else {
        const suf = mode === 'right' ? ' (R)' : ' (L)';
        if (lblStl) lblStl.textContent = tr('dlStl') + suf;
        if (lbl3mf) lbl3mf.textContent = tr('dl3mf') + suf;
      }
    }
  }

  function renderBoardMechanicsInfo(mechEl, p, sagLimitMm, sagOk) {
    if (sagOk) {
      const leftSpan = document.createElement('span');
      leftSpan.className = 'text-[var(--foreground)]';
      leftSpan.appendChild(document.createTextNode(tr('boardSagOk') + ': '));
      const strong = document.createElement('strong');
      strong.textContent = p.boardSagMm.toFixed(2) + ' mm';
      leftSpan.appendChild(strong);
      leftSpan.appendChild(document.createTextNode(' (≤ ' + sagLimitMm.toFixed(1) + ' mm)'));

      const rightSpan = document.createElement('span');
      rightSpan.className = 'text-[var(--success)]';
      rightSpan.textContent = 'σ = ' + p.sigmaBoardMpa.toFixed(1) + ' / ' + p.boardSigma.toFixed(1) + ' MPa ✓';

      mechEl.replaceChildren(leftSpan, rightSpan);
    } else {
      const warnSpan = document.createElement('span');
      warnSpan.className = 'text-[var(--warning)]';
      warnSpan.textContent = tr('boardSagWarn') + ' (' + p.boardSagMm.toFixed(1) + ' mm)';
      mechEl.replaceChildren(warnSpan);
    }
  }

  function updateAll(immediateMesh) {
    const p = computeBracketParams();
    currentParams = p;

    document.getElementById('valDepth').textContent = p.shelfDepth + ' mm';
    document.getElementById('valLength').textContent = p.shelfLength + ' mm';
    document.getElementById('valLoad').textContent = p.targetLoadKg + ' kg';
    document.getElementById('valBeef').textContent = Math.round(clampNum(document.getElementById('inpBeef').value, 80, 135, 100)) + ' %';
    document.getElementById('boardWeightBadge').textContent = tr('boardBadge') + ': ' + p.boardMassKg.toFixed(1) + ' kg';

    const sideTag = p.sideMode === 'pair' ? 'L+R' : (p.mirrorZ ? 'R' : 'L');
    const isTopo = p.designType === 'topology';
    const isCompact = p.designType === 'compact';
    const dims = p.L + ' × ' + p.H + ' × ' + p.BFlange + ' mm (' + sideTag + ')';
    document.getElementById('specDims').textContent = dims;
    document.getElementById('kpiDims').textContent = dims;
    syncDesignUi(p.designType);
    syncSideUi(p.sideMode);
    document.getElementById('specScrews').textContent = tr(isCompact ? 'screwOverlayCompact' : (isTopo ? 'screwOverlayTopo' : 'screwOverlay'), {
      w: p.wallScrewD.toFixed(1),
      s: p.shelfScrewD.toFixed(1),
      off: Math.round(p.offsetZ)
    });
    document.getElementById('kpiMoment').textContent = p.momentNm.toFixed(1) + ' Nm';

    const topArmM = isCompact
      ? (93.0 * (p.H / 125.0)) / 1000.0
      : (isTopo ? (p.H - Math.max(22.0, 25.0 * (p.H / 150.0))) / 1000.0 : (0.757 * p.H) / 1000.0);
    const pullN = Math.round(p.momentNm / Math.max(0.05, topArmM));
    document.getElementById('kpiAnchor').textContent = pullN + ' N (~' + Math.round(pullN / 9.81) + ' kg)';

    const sagLimitMm = p.clearSpanMm / 300.0;
    const sagOk = p.boardSagMm <= sagLimitMm && p.sigmaBoardMpa <= p.boardSigma;
    renderBoardMechanicsInfo(document.getElementById('boardMechanicsInfo'), p, sagLimitMm, sagOk);

    const geoSig = p.designType + '_' + p.L + '_' + p.H + '_' + p.B + '_' + p.BFlange + '_' + p.TPlate + '_' + p.loadScale.toFixed(3) + '_' + p.wallScrewD + '_' + p.shelfScrewD;
    const rebuildMesh = () => {
      if (geoSig !== lastGeoSignature || bracketVertCount === 0) {
        const t0 = performance.now();
        const step3 = Math.max(1.05, Math.min(1.55, p.L / 215));
        const meshL = meshCore.generateTrue3DMesh(Object.assign({}, p, { mirrorZ: false }), step3, 5);
        const meshR = meshCore.mirrorMeshZ(meshL, p.BFlange);
        lastMeshL = meshL;
        lastMeshR = meshR;
        lastFemResult = null;
        lastFemSig = '';
        stressVertCount = 0;
        lastVolumeCm3 = meshL.volCm3;
        lastAreaCm2 = meshL.areaCm2;
        lastGeoSignature = geoSig;
        uploadMeshPair(meshL, meshR);
        const dt = Math.round(performance.now() - t0);
        document.getElementById('meshStatus').textContent = meshL.nt.toLocaleString() + ' ' + tr('orbitHint') + ' (' + dt + ' ms)';
      }
      drawScene();
      renderSlicerAndMaterialTable(p, lastVolumeCm3, lastAreaCm2);
      if (viewMode === 'stress') scheduleFemSolve(immediateMesh);
    };

    if (immediateMesh) {
      rebuildMesh();
    } else {
      renderSlicerAndMaterialTable(p, lastVolumeCm3, lastAreaCm2);
      drawScene();
      clearTimeout(meshTimer);
      meshTimer = setTimeout(rebuildMesh, 45);
      if (viewMode === 'stress' && geoSig === lastGeoSignature) scheduleFemSolve(false);
    }
  }

  function renderSlicerAndMaterialTable(p, volCm3, areaCm2) {
    const rows = evaluateFilaments(p, volCm3, areaCm2);
    const sel = rows.find(r => r.id === selectedMatId) || rows[2];
    const selFil = document.getElementById('selFilament');
    if (selFil && selFil.value !== selectedMatId) selFil.value = selectedMatId;

    document.getElementById('selectedMatTitle').textContent = sel.name;
    document.getElementById('slicerNozzleBadge').textContent = sel.nozzle;
    document.getElementById('slWalls').textContent = p.recWalls + ' ' + tr('slWallsUnit') + ' (' + (p.recWalls * 0.42).toFixed(1) + ' mm)';
    document.getElementById('slInfill').textContent = p.recInfill + ' % Gyroid';
    document.getElementById('slLayer').textContent = '0.20 mm • 5 Top/Bot';
    document.getElementById('slTemp').textContent = sel.temp;
    document.getElementById('slFan').textContent = tr('slFanLbl') + ': ' + sel.fan;
    const tipKey = p.designType === 'compact' ? 'slicerTipCompact' : (p.designType === 'topology' ? 'slicerTipTopo' : 'slicerTip');
    document.getElementById('slicerAdviceText').textContent = tr(tipKey, { mat: sel.name });

    const okCount = rows.filter(r => r.safePayloadKg >= p.targetLoadKg).length;
    document.getElementById('bestMatSummary').textContent = okCount > 0
      ? tr('matSummaryOk', { n: okCount, tot: rows.length, w: p.targetLoadKg })
      : tr('matSummaryLow', { w: p.targetLoadKg });

    const tbody = document.getElementById('materialTableBody');
    const notesDict = (I18N[curLang] || I18N.de).matNotes;
    const trNodes = [];

    for (const r of rows) {
      const active = r.id === selectedMatId;
      const trEl = document.createElement('tr');
      trEl.className = 'cursor-pointer transition ' + (active ? 'bg-[var(--secondary)]/65 font-medium' : 'hover:bg-[var(--secondary)]/30');
      trEl.addEventListener('click', () => {
        selectedMatId = r.id;
        renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
        drawScene();
        if (viewMode === 'stress') scheduleFemSolve(true);
      });

      const toneCls = 'tone-' + r.tone;
      const barPct = Math.max(0, Math.min(100, Math.round((r.safePayloadKg / Math.max(10, p.targetLoadKg * 1.4)) * 100)));

      // Col 1: Material name + active dot
      const tdName = document.createElement('td');
      tdName.className = 'py-2.5 pr-3';
      const nameWrap = document.createElement('div');
      nameWrap.className = 'flex items-center gap-2';
      const dot = document.createElement('span');
      dot.className = 'dot-indicator' + (active ? ' is-active' : '');
      const nameSpan = document.createElement('span');
      nameSpan.className = 'font-semibold text-[var(--foreground)]';
      nameSpan.textContent = r.name;
      nameWrap.append(dot, nameSpan);
      tdName.appendChild(nameWrap);

      // Col 2: Safe sustained load + <progress> meter (no inline style)
      const tdSafe = document.createElement('td');
      tdSafe.className = 'py-2.5 px-3 font-mono tabular-nums';
      const safeVal = document.createElement('div');
      safeVal.className = 'font-semibold text-sm';
      safeVal.textContent = r.safePayloadKg + ' kg';
      const meter = document.createElement('progress');
      meter.className = 'load-meter ' + toneCls;
      meter.max = 100;
      meter.value = barPct;
      tdSafe.append(safeVal, meter);

      // Col 3: Short-term load
      const tdShort = document.createElement('td');
      tdShort.className = 'py-2.5 px-3 font-mono tabular-nums text-[var(--muted-foreground)]';
      tdShort.textContent = '~' + r.shortPayloadKg + ' kg';

      // Col 4: Status pill
      const tdStatus = document.createElement('td');
      tdStatus.className = 'py-2.5 px-3';
      const pill = document.createElement('span');
      pill.className = 'status-pill ' + toneCls;
      pill.textContent = tr(r.stKey);
      tdStatus.appendChild(pill);

      // Col 5: Deflection
      const tdDefl = document.createElement('td');
      tdDefl.className = 'py-2.5 px-3 font-mono tabular-nums';
      tdDefl.textContent = r.tipDeflMm.toFixed(1) + ' mm';

      // Col 6: Filament weight
      const tdGram = document.createElement('td');
      tdGram.className = 'py-2.5 px-3 font-mono tabular-nums';
      tdGram.appendChild(document.createTextNode(r.gTotal + ' g '));
      const perSpan = document.createElement('span');
      perSpan.className = 'text-[var(--muted-foreground)]';
      perSpan.textContent = '(' + p.bracketCount + '× ' + r.gPerBracket + ' g)';
      tdGram.appendChild(perSpan);

      // Col 7: Notes
      const tdNote = document.createElement('td');
      tdNote.className = 'py-2.5 pl-3 text-[var(--muted-foreground)] max-w-xs';
      tdNote.textContent = notesDict[r.id] || '';

      trEl.append(tdName, tdSafe, tdShort, tdStatus, tdDefl, tdGram, tdNote);
      trNodes.push(trEl);
    }

    tbody.replaceChildren(...trNodes);
  }

  // =========================================================================
  // 7. NON-BLOCKING WEB WORKER EXPORT (STL & 3MF, works under file:// & CSP)
  // =========================================================================
  function createExportWorkerScript() {
    return (
      '(' + window.createBionicMeshCore.toString() + ');\n' +
      'var core = createBionicMeshCore();\n' +
      'self.onmessage = function(e) {\n' +
      '  try {\n' +
      '    var d = e.data;\n' +
      '    var pL = Object.assign({}, d.params, { mirrorZ: false });\n' +
      '    var meshL = core.generateTrue3DMesh(pL, d.stepFine, 6);\n' +
      '    var fileBuf;\n' +
      '    if (d.params.sideMode === "pair") {\n' +
      '      var meshR = core.mirrorMeshZ(meshL, d.params.BFlange);\n' +
      '      fileBuf = d.format === "3mf"\n' +
      '        ? core.build3mfPairBuffer(meshL, meshR, d.params)\n' +
      '        : core.buildStlPairZipBuffer(meshL, meshR, d.params, d.baseName);\n' +
      '    } else if (d.params.sideMode === "right") {\n' +
      '      var meshOnlyR = core.mirrorMeshZ(meshL, d.params.BFlange);\n' +
      '      fileBuf = d.format === "3mf"\n' +
      '        ? core.build3mfBuffer(meshOnlyR, Object.assign({}, d.params, { mirrorZ: true }))\n' +
      '        : core.buildBinaryStlBuffer(meshOnlyR, Object.assign({}, d.params, { mirrorZ: true }));\n' +
      '    } else {\n' +
      '      fileBuf = d.format === "3mf" ? core.build3mfBuffer(meshL, pL) : core.buildBinaryStlBuffer(meshL, pL);\n' +
      '    }\n' +
      '    self.postMessage({ ok: true, fileBuf: fileBuf, verts: meshL.verts, vnorm: meshL.vnorm, tris: meshL.tris, nv: meshL.nv, nt: meshL.nt, stepUsed: meshL.stepUsed, volCm3: meshL.volCm3, areaCm2: meshL.areaCm2 }, [fileBuf, meshL.verts.buffer, meshL.vnorm.buffer, meshL.tris.buffer]);\n' +
      '  } catch (err) {\n' +
      '    self.postMessage({ ok: false, error: err && err.message ? err.message : String(err) });\n' +
      '  }\n' +
      '};\n'
    );
  }

  function runExportSync(format, p, stepFine, baseName) {
    const pL = Object.assign({}, p, { mirrorZ: false });
    const meshL = meshCore.generateTrue3DMesh(pL, stepFine, 6);
    let fileBuf;
    if (p.sideMode === 'pair') {
      const meshR = meshCore.mirrorMeshZ(meshL, p.BFlange);
      fileBuf = format === '3mf'
        ? meshCore.build3mfPairBuffer(meshL, meshR, p)
        : meshCore.buildStlPairZipBuffer(meshL, meshR, p, baseName);
    } else if (p.sideMode === 'right') {
      const meshR = meshCore.mirrorMeshZ(meshL, p.BFlange);
      fileBuf = format === '3mf'
        ? meshCore.build3mfBuffer(meshR, Object.assign({}, p, { mirrorZ: true }))
        : meshCore.buildBinaryStlBuffer(meshR, Object.assign({}, p, { mirrorZ: true }));
    } else {
      fileBuf = format === '3mf' ? meshCore.build3mfBuffer(meshL, pL) : meshCore.buildBinaryStlBuffer(meshL, pL);
    }
    return { fileBuf, mesh: meshL };
  }

  function runExportInWorker(format, p, baseName) {
    const stepFine = Math.max(0.72, Math.min(0.95, p.L / 320));
    return new Promise((resolve, reject) => {
      if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
        try {
          resolve(runExportSync(format, p, stepFine, baseName));
        } catch (err) {
          reject(err);
        }
        return;
      }

      let workerUrl = null;
      let worker = null;
      try {
        const blob = new Blob([createExportWorkerScript()], { type: 'application/javascript' });
        workerUrl = URL.createObjectURL(blob);
        worker = new Worker(workerUrl);
      } catch (_workerBlocked) {
        if (workerUrl) URL.revokeObjectURL(workerUrl);
        try {
          resolve(runExportSync(format, p, stepFine, baseName));
        } catch (err) {
          reject(err);
        }
        return;
      }

      worker.onmessage = (ev) => {
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
        if (!ev.data || !ev.data.ok) {
          reject(new Error((ev.data && ev.data.error) || 'Worker error'));
          return;
        }
        resolve({
          fileBuf: ev.data.fileBuf,
          mesh: {
            verts: ev.data.verts,
            vnorm: ev.data.vnorm,
            tris: ev.data.tris,
            nv: ev.data.nv,
            nt: ev.data.nt,
            stepUsed: ev.data.stepUsed,
            volCm3: ev.data.volCm3,
            areaCm2: ev.data.areaCm2
          }
        });
      };
      worker.onerror = (err) => {
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
        reject(new Error(err && err.message ? err.message : 'Worker error'));
      };
      worker.postMessage({ format, params: p, stepFine, baseName });
    });
  }

  function triggerBinaryDownload(buf, mime, filename) {
    const url = URL.createObjectURL(new Blob([buf], { type: mime }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      if (a.parentNode) a.parentNode.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1500);
  }

  async function handleExport(format) {
    if (exportBusy) return;
    exportBusy = true;

    const btnStl = document.getElementById('btnExportStl');
    const btn3mf = document.getElementById('btnExport3mf');
    const lblStl = document.getElementById('stlBtnLabel');
    const lbl3mf = document.getElementById('threemfBtnLabel');
    const is3mf = format === '3mf';

    btnStl.disabled = true;
    btn3mf.disabled = true;
    (is3mf ? lbl3mf : lblStl).textContent = tr(isTauriDesktop ? 'nativeExporting' : (is3mf ? 'calc3mf' : 'calcStl'));

    try {
      const p = computeBracketParams();

      if (isTauriDesktop) {
        const res = await window.__TAURI__.core.invoke('export_bracket_file', {
          request: {
            format,
            exportPair: p.sideMode === 'pair',
            params: {
              shelfDepthMm: p.shelfDepth,
              targetLoadKg: p.targetLoadKg,
              bracketCount: p.bracketCount,
              beefScale: clampNum(document.getElementById('inpBeef').value, 80, 135, 100) / 100.0,
              mirrorZ: p.mirrorZ,
              designType: p.designType,
              wallScrewD: p.wallScrewD,
              shelfScrewD: p.shelfScrewD
            }
          }
        });
        if (!res || res.cancelled) {
          exportBusy = false;
          syncSideUi(p.sideMode);
          return;
        }
        const sizeMb = (res.bytes / (1024 * 1024)).toFixed(1);
        const sec = (res.elapsedMs / 1000).toFixed(1);
        (is3mf ? lbl3mf : lblStl).textContent = tr(is3mf ? 'done3mf' : 'doneStl') + ' (' + sizeMb + ' MB • ' + sec + ' s)';
        setTimeout(() => {
          if (!exportBusy) syncSideUi((currentParams && currentParams.sideMode) || p.sideMode);
        }, 3500);
        return;
      }

      const sideBase = p.sideMode === 'pair' ? 'LR_Paar' : (p.mirrorZ ? 'R' : 'L');
      const designPrefix = p.designType === 'compact' ? 'kompakt_topologie_regalhalter_' : (p.designType === 'topology' ? 'topologie_regalhalter_' : 'bionischer_regalhalter_');
      const pairBase = designPrefix + sanitizeFilenamePart(p.L) + 'x' + sanitizeFilenamePart(p.H) + 'x' + sanitizeFilenamePart(p.BFlange) + 'mm_' + sanitizeFilenamePart(p.targetLoadKg) + 'kg';
      const base = designPrefix + sanitizeFilenamePart(p.L) + 'x' + sanitizeFilenamePart(p.H) + 'x' + sanitizeFilenamePart(p.BFlange) + 'mm_' + sideBase + '_' + sanitizeFilenamePart(p.targetLoadKg) + 'kg';

      const { fileBuf, mesh } = await runExportInWorker(format, p, pairBase);
      const meshR = meshCore.mirrorMeshZ(mesh, p.BFlange);
      lastMeshL = mesh;
      lastMeshR = meshR;
      lastFemResult = null;
      lastFemSig = '';
      stressVertCount = 0;
      lastVolumeCm3 = mesh.volCm3;
      lastAreaCm2 = mesh.areaCm2;
      uploadMeshPair(mesh, meshR);
      drawScene();
      if (viewMode === 'stress') scheduleFemSolve(true);
      document.getElementById('meshStatus').textContent = mesh.nt.toLocaleString() + ' ' + tr('orbitHint');

      let filename, mime;
      if (p.sideMode === 'pair' && !is3mf) {
        filename = base + '_STL.zip';
        mime = 'application/zip';
      } else {
        filename = base + (is3mf ? '.3mf' : '.stl');
        mime = is3mf ? 'model/3mf' : 'model/stl';
      }
      triggerBinaryDownload(fileBuf, mime, filename);

      const sizeMb = (fileBuf.byteLength / (1024 * 1024)).toFixed(1);
      (is3mf ? lbl3mf : lblStl).textContent = tr(is3mf ? 'done3mf' : 'doneStl') + ' (' + sizeMb + ' MB)';
      setTimeout(() => {
        if (!exportBusy) syncSideUi((currentParams && currentParams.sideMode) || p.sideMode);
      }, 3000);
    } catch (_err) {
      (is3mf ? lbl3mf : lblStl).textContent = tr('workerErr');
      setTimeout(() => {
        if (!exportBusy) syncSideUi((currentParams && currentParams.sideMode) || 'left');
      }, 3000);
    } finally {
      btnStl.disabled = false;
      btn3mf.disabled = false;
      exportBusy = false;
    }
  }

  // =========================================================================
  // 8. EVENT LISTENERS & PWA REGISTRATION
  // =========================================================================
  const selBoardThick = document.getElementById('selBoardThick');
  const inpBoardThickCustom = document.getElementById('inpBoardThickCustom');
  const selBoardMat = document.getElementById('selBoardMat');
  const inpBoardRho = document.getElementById('inpBoardRho');
  const inpBoardE = document.getElementById('inpBoardE');
  const inpBoardSigma = document.getElementById('inpBoardSigma');

  selBoardThick.addEventListener('change', () => {
    if (selBoardThick.value !== 'custom') {
      inpBoardThickCustom.value = selBoardThick.value;
    } else {
      inpBoardThickCustom.focus();
    }
    updateAll(false);
  });

  inpBoardThickCustom.addEventListener('input', () => {
    const valStr = String(parseFloat(inpBoardThickCustom.value));
    let matched = false;
    for (const opt of selBoardThick.options) {
      if (opt.value === valStr) { selBoardThick.value = valStr; matched = true; break; }
    }
    if (!matched) selBoardThick.value = 'custom';
    updateAll(false);
  });

  selBoardMat.addEventListener('change', () => {
    const id = selBoardMat.value;
    if (id === 'custom') {
      inpBoardRho.value = customBoardStore.rho;
      inpBoardE.value = customBoardStore.E;
      inpBoardSigma.value = customBoardStore.sigma;
    } else {
      const bm = BOARD_MATERIALS.find(b => b.id === id);
      if (bm) {
        inpBoardRho.value = bm.rho;
        inpBoardE.value = bm.E;
        inpBoardSigma.value = bm.sigma;
        customBoardStore.rho = bm.rho;
        customBoardStore.E = bm.E;
        customBoardStore.sigma = bm.sigma;
      }
    }
    updateAll(false);
  });

  for (const el of [inpBoardRho, inpBoardE, inpBoardSigma]) {
    el.addEventListener('input', () => {
      selBoardMat.value = 'custom';
      customBoardStore.rho = clampNum(inpBoardRho.value, 100, 8000, customBoardStore.rho);
      customBoardStore.E = clampNum(inpBoardE.value, 200, 210000, customBoardStore.E);
      customBoardStore.sigma = clampNum(inpBoardSigma.value, 1, 500, customBoardStore.sigma);
      updateAll(false);
    });
  }

  document.getElementById('selLang').addEventListener('change', e => {
    const val = e.target.value;
    curLang = Object.prototype.hasOwnProperty.call(I18N, val) ? val : 'de';
    document.documentElement.lang = curLang;
    applyStaticTranslations();
    syncDesignUi(selectedDesignType);
    updateAll(false);
    syncSideUi((currentParams && currentParams.sideMode) || document.getElementById('selSide').value);
  });

  document.getElementById('selDesign').addEventListener('change', e => {
    syncDesignUi(e.target.value);
    updateAll(true);
    resetCamera();
  });

  document.querySelectorAll('.design-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      syncDesignUi(btn.dataset.design);
      updateAll(true);
      resetCamera();
    });
  });

  for (const id of ['inpDepth', 'inpLength', 'inpLoad', 'inpCount', 'inpBeef', 'inpWallScrew', 'inpShelfScrew']) {
    const node = document.getElementById(id);
    node.addEventListener('input', () => updateAll(false));
    node.addEventListener('change', () => updateAll(false));
  }

  document.getElementById('selSide').addEventListener('change', e => {
    syncSideUi(e.target.value);
    updateAll(false);
    resetCamera();
  });

  document.querySelectorAll('.side-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      syncSideUi(btn.dataset.side);
      updateAll(false);
      resetCamera();
    });
  });

  document.getElementById('selFilament').addEventListener('change', e => {
    selectedMatId = e.target.value || 'petg';
    renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
    drawScene();
    if (viewMode === 'stress') scheduleFemSolve(true);
  });

  for (const id of ['selFemLoadPos', 'selFemInfill', 'selFemOrient', 'selFemDuration']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => scheduleFemSolve(true));
  }

  document.getElementById('inpFemExag').addEventListener('input', e => {
    document.getElementById('valFemExag').textContent = Math.round(clampNum(e.target.value, 0, 20, 8)) + '×';
    rebuildStressVbos();
    drawScene();
  });

  document.querySelectorAll('.view-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      viewMode = btn.dataset.view;
      document.querySelectorAll('.view-tab').forEach(b => {
        b.className = b === btn
          ? 'view-tab px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--primary)] text-[var(--primary-foreground)] cursor-pointer'
          : 'view-tab px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--secondary)] text-[var(--secondary-foreground)] cursor-pointer';
      });
      syncViewModeUi();
      resetCamera();
      if (viewMode === 'stress') scheduleFemSolve(true);
    });
  });

  document.getElementById('btnResetCam').addEventListener('click', resetCamera);

  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const [d, len, load, cnt, thk, mat, des] = btn.dataset.preset.split(',');
      if (des) syncDesignUi(des);
      document.getElementById('inpDepth').value = d;
      document.getElementById('inpLength').value = len;
      document.getElementById('inpLoad').value = load;
      document.getElementById('inpCount').value = cnt;
      inpBoardThickCustom.value = thk;
      selBoardThick.value = [...selBoardThick.options].some(o => o.value === thk) ? thk : 'custom';
      selBoardMat.value = mat;
      const bm = BOARD_MATERIALS.find(b => b.id === mat);
      if (bm) {
        inpBoardRho.value = bm.rho; inpBoardE.value = bm.E; inpBoardSigma.value = bm.sigma;
      }
      document.querySelectorAll('.preset-btn').forEach(b => {
        b.classList.toggle('border-[var(--primary)]', b === btn);
        b.classList.toggle('font-medium', b === btn);
        b.classList.toggle('border-[var(--border)]', b !== btn);
      });
      updateAll(true);
      resetCamera();
    });
  });

  document.getElementById('btnExportStl').addEventListener('click', () => handleExport('stl'));
  document.getElementById('btnExport3mf').addEventListener('click', () => handleExport('3mf'));

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    });
  }

  // Boot
  populateBoardMaterialDropdown(false);
  populateFilamentDropdown();
  applyStaticTranslations();
  syncViewModeUi();
  updateAll(true);
  resetCamera();
})();
