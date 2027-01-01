/* Bionik-Regalhalter Studio v3.10 - 9 Parametric Designs (A-I), Declarative DESIGN_SPECS, Multi-Slicer 3MF + DEFLATE, Planar Flange Fillets, 45-Deg Anti-Delamination Pose, PolyForm Noncommercial, Opt-In 1-Click Updater */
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
      appBadge: "v3.13 • Offline PWA • 9 Designs • 3D-FEM",
      appBadgeDesktop: "v3.13 Desktop • Rust 3D • 3D-FEM",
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
      pre_sym: "B: Bionik Symmetrisch (300 mm • 50 kg)",
      pre4: "Schwerlast (350 mm • 80 kg • 3×)",
      pre5: "D: Kompakt 125×125 (15 kg)",
      pre6: "E: X-Bogen 105×128 (20 kg)",
      pre7: "F: 45°-Strebe 240×240 (75 kg)",
      pre8: "G: Fachwerk 170×175 Ø10 (35 kg)",
      pre9: "H: Schwerlast-Dreieck 200×200 (85 kg)",
      pre10: "I: T-Profil K-Fachwerk 240×194 (65 kg)",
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
      optDesignA: "Design A: Organisch (Versetzt 42 mm)",
      optDesignB: "Design B: Bionik Symmetrisch (50 mm • 3+3)",
      optDesignC: "Design C: Topologie-Fachwerk (3D-Gabel)",
      optDesignD: "Design D: Kompakt 125×125 (Offene Ecke)",
      optDesignE: "Design E: X-Bogen 105×128 (Offene Ecke)",
      optDesignF: "Design F: Schwerlast 45°-Strebe (240×240)",
      optDesignG: "Design G: Fachwerk 170×175 (Ø10 Zugang)",
      optDesignH: "Design H: Schwerlast-Dreieck 200×200 (Ø14)",
      optDesignI: "Design I: T-Profil K-Fachwerk 240×194 (4+4)",
      desATitle: "A: Organisch",
      desASub: "42 mm • 3+2",
      desBTitle: "B: Bionik Sym.",
      desBSub: "50 mm • 3+3",
      desCTitle: "C: Topologie 3D",
      desCSub: "3D-Gabel • 2+2",
      desDTitle: "D: Kompakt 1:1",
      desDSub: "Offene Ecke • 3+3",
      desETitle: "E: X-Bogen 3D",
      desESub: "Offene Ecke • 3+3",
      desFTitle: "F: 45°-Strebe",
      desFSub: "Massiv 1:1 • 2+2",
      desGTitle: "G: Fachwerk 1:1",
      desGSub: "Ø10 Zugang • 2+2",
      desHTitle: "H: Gusset 1:1",
      desHSub: "Ø14 Zugang • 3+2",
      desITitle: "I: T-K-Fachwerk",
      desISub: "T-Flansch • 4+4",
      lblWallScrew: "3× Wandschrauben-Ø (fix)",
      lblWallScrewSym: "3× Wandschrauben-Ø (2+1 Sym.)",
      lblWallScrewTopo: "2× Wandschrauben-Ø (fix)",
      lblWallScrewCompact: "3× Wandschrauben-Ø (fix)",
      lblWallScrewGenArch: "3× Wandschrauben-Ø (fix)",
      lblWallScrewBrace: "2× Wandschrauben-Ø (fix)",
      lblWallScrewTruss: "2× Wandschrauben-Ø + Ø10 (fix)",
      lblWallScrewTough: "3× Wandschrauben-Ø + Ø14 (fix)",
      lblWallScrewTTruss: "4× Wandschrauben-Ø (T-Flansch 2+2)",
      lblShelfScrew: "2× Holzschrauben-Ø (fix)",
      lblShelfScrewSym: "3× Holzschrauben-Ø (2+1 Sym.)",
      lblShelfScrewCompact: "3× Holzschrauben-Ø (fix)",
      lblShelfScrewGenArch: "3× Holzschrauben-Ø (fix)",
      lblShelfScrewBrace: "2× Holzschrauben-Ø (fix)",
      lblShelfScrewTruss: "2× Holzschrauben-Ø + Ø10 (fix)",
      lblShelfScrewTough: "2× Holzschrauben-Ø + Ø14 (fix)",
      lblShelfScrewTTruss: "4× Holzschrauben-Ø (T-Flansch 2+2)",
      tabSingle: "3D-Einzelhalter",
      tabAssembly: "Regal-Montage",
      tabStress: "Stress-Analyse (FEM)",
      tabBed: "FDM-Drucklage",
      femLoadLbl: "Last-Position",
      femLoadUniform: "Flächenlast (50 %)",
      femLoadFront: "Vorderlast (75 %)",
      femLoadEdge: "Vorderkante (90 %)",
      femInfillPatLbl: "Infill-Muster",
      femInfillPctLbl: "Füllung:",
      femWallsLbl: "Wände:",
      pat_gyroid: "Gyroid (3D-Isotrop)",
      pat_cubic: "Kubisch (Cubic 3D)",
      pat_adaptive_cubic: "Adaptiv Kubisch",
      pat_triangles: "Dreiecke (Max XY)",
      pat_tri_hexagon: "Tri-Hexagon",
      pat_grid: "Gitter (Grid)",
      pat_honeycomb: "Waben (Honeycomb 2D)",
      pat_honeycomb3d: "3D-Waben (3D Honeycomb)",
      pat_rectilinear: "Geradlinig / Linien",
      pat_concentric: "Konzentrisch",
      pat_cross: "Kreuz (Flexibel)",
      pat_lightning: "Blitz (Lightning)",
      patShort: {
        gyroid: "Gyroid", cubic: "Kubisch", adaptive_cubic: "Adaptiv-Kub.",
        triangles: "Dreiecke", tri_hexagon: "Tri-Hex", grid: "Gitter",
        honeycomb: "Waben", honeycomb3d: "3D-Waben", rectilinear: "Linien",
        concentric: "Konzentr.", cross: "Kreuz", lightning: "Blitz"
      },
      femModeSimple: "Einfach",
      femModeAdv: "Experten / Advanced",
      femAdvSlicerTitle: "Slicer- & Schichtphysik (Wand, Düse, Layer, Qualität)",
      femAdvViewTitle: "FEM-Auswertung & Visualisierung",
      femLineWLbl: "Linienbreite (Düse)",
      femLayerHLbl: "Schichthöhe (Layer)",
      femTopBotLbl: "Top/Bot-Layer",
      femQualLbl: "Druckqualität / Feuchte",
      femQualStd: "Standard (Alltag)",
      femQualOpt: "Optimal (Trocken + Warm)",
      femQualPoor: "Feucht / Zu viel Lüfter",
      femQualAnn: "Getempert (Annealed)",
      femOrientLbl: "Druckrichtung:",
      femOrientFlat: "Liegend (X/Y)",
      femOrientUp: "Stehend (Z-Layer)",
      femDurLbl: "Belastungsdauer",
      femDurLong: "Dauerlast (Creep)",
      femDurShort: "Kurzzeitlast",
      femExagLbl: "Verformung",
      femFieldLbl: "FEM-Darstellung",
      femF_tw: "Tsai-Wu / FDM-Index",
      femF_s1: "1. Hauptspannung σ₁ (Zug)",
      femF_sz: "Schicht-Zug σ_Layer",
      femF_e1: "1. Hauptdehnung ε₁ (%)",
      femF_vm: "Von-Mises σ_v",
      femF_u: "Verschiebung u (mm)",
      femF_sf: "Sicherheitsfaktor SF",
      femScaleLbl: "Farbskala",
      femScLimit: "Grenzwert (Gekappt)",
      femScAuto: "Auto-Skala (Kraftfluss)",
      femTempLbl: "Temperatur:",
      femTempW: "Winter 0°C",
      femTempR: "Raum 23°C",
      femTempS: "Sommer 40°C",
      femTempH: "Sonne 50°C",
      femSymChk: "Lager & Kräfte",
      femSingChk: "Singularitäten filtern",
      femGhostChk: "1:1 Ghost",
      symFix: "Festlager (Schrauben u=0)",
      symRoll: "Loslager (Wand-Druck u_x=0)",
      symForce: "Lastpfeile F",
      symZ: "Z-Druckrichtung",
      symFail: "Magenta = Versagen (> Limit)",
      failTitle: "⚠ VERSAGEN",
      failStrainBreak: "Bruchdehnung ε₁ > Limit",
      failStrainCreep: "Kriechdehnung ε₁ > zul.",
      failDelam: "Schicht-Delamination (σ_Layer)",
      failTensile: "Zugfestigkeit σ₁ überschritten",
      failThermal: "Wärme-Kriechen / Erweichung",
      failTsaiWu: "Tsai-Wu Kombi-Versagen (>1,0)",
      singTag: "Sing. gefiltert",
      boltWarn: "Schraubenkopf-Pressung hoch: DIN-9021 U-Scheibe empfohlen!",
      femLegTitle: "Tsai-Wu Index",
      resetCam: "Kamera zentrieren",
      screwOverlay: "3× Wand (Ø {w}, seitl. +{off} mm) • 2× Brett (Ø {s})",
      screwOverlaySym: "3× Wand (Ø {w}, sym. 2+1) • 3× Brett (Ø {s})",
      screwOverlayTopo: "2× Wand (Ø {w}, Kanal frei) • 2× Brett (Ø {s})",
      screwOverlayCompact: "3× Wand (Ø {w}) • 3× Brett (Ø {s}, offene Ecke)",
      screwOverlayGenArch: "3× Wand (Ø {w}) • 3× Brett (Ø {s}, X-Bogen)",
      screwOverlayBrace: "2× Wand (Ø {w}, tief) • 2× Brett (Ø {s})",
      screwOverlayTruss: "2× Wand (Ø {w}) • 2× Brett (Ø {s}) • 2× Ø10 Zugang",
      screwOverlayTough: "3× Wand (Ø {w}) • 2× Brett (Ø {s}) • Ø14 Zugang",
      screwOverlayTTruss: "4× Wand (Ø {w}, L+R) • 4× Brett (Ø {s}, T-Flansch)",
      orbitHint: "Dreiecke • Links: Drehen • Rechts/Shift: Schieben • Mausrad: Maus-Zoom",
      kpi1: "Halter-Maße (L×H×Flansch)",
      kpi2: "Biegemoment / Halter",
      kpi3: "Zugkraft oberer Dübel",
      kpi4: "Befestigungs-Bohrungen",
      holesVal: "3× Wand (seitlich) / 2× Brett",
      holesValSym: "3× Wand (2+1 sym.) / 3× Brett",
      holesValTopo: "2× Wand (Kanal) / 2× Brett",
      holesValCompact: "3× Wand / 3× Brett (1:1)",
      holesValGenArch: "3× Wand / 3× Brett (X-Bogen)",
      holesValBrace: "2× Wand / 2× Brett (Massiv)",
      holesValTruss: "2× Wand / 2× Brett (+2× Ø10)",
      holesValTough: "3× Wand / 2× Brett (+Ø14)",
      holesValTTruss: "4× Wand / 4× Brett (T-Flansch)",
      sec2Title: "2. Empfohlene FDM-Druckereinstellungen",
      sec2Sub: "Abgestimmt auf die echte 3D-T-Flansch- & Rundstreben-Bionik – klicken Sie in der Tabelle auf ein Material",
      sl1: "Drucklage", slOrient: "Seitenlage (X/Y-Bahnen)", sl1Sub: "Max. Faser-Zugfestigkeit",
      slOrient45: "45°-Diagonal (keine 90°-Sollbruchstelle)", sl1Sub45: "Schräg durch Ecken + Baum-Support",
      slOrientUp: "Wandplatte flach (Z-Schicht-Warnung)", sl1SubUp: "+5–10 °C Düse, 5–6 Wände, ±45° Infill",
      fiberNote45: " Faserverlauf-Schutz (45°-Lage): Durch 45°-Kippung kreuzt keine Z-Schicht parallel zur Eck-Zugspannung; bitte Baum-Support nur auf Druckplatte aktivieren.",
      fiberNoteUp: " Faserverlauf-Hinweis (Hochkant/Z-Schichten): Z-Schichtgrenzen liegen quer zur Zugkraft — für volle Haftung 5–6 Wandlinien, Düse +5–10 °C, Lüfter max. 25 % und ±45°-Gyroid wählen (alternativ 45°-Diagonallage nutzen).",
      sl2: "Wandlinien (Walls)", slWallsUnit: "Linien", sl2Sub: "Trägt Hauptbiegelast",
      sl3: "Infill & Muster", sl3Sub: "Isotroper 3D-Kern",
      sl4: "Schichthöhe / Deckel", sl4Sub: "Saubere 3D-Rundungen",
      sl5: "Düse / Heizbett", slFanLbl: "Lüfter",
      sl6: "Stützstruktur", slSupport: "Baum-Support (Tree)", sl6Sub: "Nur auf Druckbett (~8 g)",
      slicerTip: "Druck-Empfehlung ({mat}): Da die runden bionischen Streben wie im Vorbild mittig auf dem 30-mm-T-Flansch sitzen, ergibt Seitenlage mit aktiviertem Baum-Support (Tree Support nur vom Druckbett) endlose X/Y-Perimeter entlang Zuggurt & Druckbogen. Alternativ komplett stützfrei: Wandplatte flach aufs Druckbett legen (reduziert maximale Zuglast um ca. 30 %).",
      slicerTipTopo: "Druck-Empfehlung Topologie ({mat}): Im Fachwerk-Design laufen die 3D-Gabelstreben räumlich zusammen. Seitenlage mit Baum-Support (nur auf Druckbett) richtet alle X/Y-Perimeter exakt entlang von Druckgurt und V-Zugstreben aus. Die 2×2 zentrischen Bohrungen behalten ≥ 14 mm freien Schraubkanal.",
      slicerTipCompact: "Druck-Empfehlung Kompakt 1:1 ({mat}): Im 125×125-Design mit getrennten Flanschen tragen geschlossene Seitenwände das Biegemoment über Zugmembran und vordere 3-Gabel-Streben ab. Seitenlage mit Baum-Support (nur auf Druckbett) sorgt für endlose Zugfasern entlang der Diagonalen.",
      slicerTipGenArch: "Druck-Empfehlung X-Bogen ({mat}): Im generativen D-Design bilden die gekreuzten unteren X-Bögen und äußeren Twin-Bögen einen geschlossenen 3D-Kraftfluss um das Tropfenfenster. Seitenlage mit Baum-Support richtet alle X/Y-Perimeter exakt entlang der Hauptbögen aus.",
      slicerTipBrace: "Druck-Empfehlung 45°-Strebe ({mat}): Durch die geraden gefasten Flansche und den vollbreiten 45°-Druckbalken druckt Design E in Seitenlage nahezu komplett stützfrei (nur Bohrungsbögen überbrückt). Ideal für 5–6 Wandlinien und hohe Lasten.",
      slicerTipSym: "Druck-Empfehlung Symmetrisch ({mat}): Die mittig sitzenden runden Streben verlassen die absolut ebenen Wand- und Brettplatten mit präzisen 4-mm-Wurzelfasen. In Seitenlage (oder 45°-Diagonale) entstehen glatte Flächen ohne Konturwellen.",
      slicerTipTruss: "Druck-Empfehlung Fachwerk ({mat}): Design G liegt komplett flach und stützfrei auf einer Seite! Die 3 parallelen 45°-Rippen mit Mittelsteg bilden ein steifes I-Fachwerk; beide fixen Ø 10 mm Werkzeug-Durchgänge bleiben sauber durch alle Rippen offen.",
      slicerTipTough: "Druck-Empfehlung Schwerlast-Dreieck ({mat}): Vollbreites massives Dreieck (Design H) mit verrundeten Fenstern und Z-Fasen. In Seitenlage komplett flach und stützfrei mit extrem hoher Beulsicherheit druckbar.",
      slicerTipTTruss: "Druck-Empfehlung T-Profil K-Fachwerk ({mat}): 4 symmetrische K-Fachwerkfelder im Mittelsteg (Design I) plus volle 40-mm-T-Flansche mit 4+4 freien Schrauben außerhalb des Stegs. Empfehlung: 5 Wandlinien in Seitenlage.",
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
      appBadge: "v3.13 • Offline PWA • 9 Designs • 3D-FEM",
      appBadgeDesktop: "v3.13 Desktop • Rust 3D • 3D-FEM",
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
      pre_sym: "B: Symmetrical Bionic (300 mm • 50 kg)",
      pre4: "Heavy Duty (350 mm • 80 kg • 3×)",
      pre5: "Compact 125×125 (15 kg)",
      pre6: "E: X-Arch 105×128 (20 kg)",
      pre7: "F: 45° Brace 240×240 (75 kg)",
      pre8: "G: Rib Truss 170×175 Ø10 (35 kg)",
      pre9: "H: Heavy Gusset 200×200 (85 kg)",
      pre10: "I: T-Beam K-Truss 240×194 (65 kg)",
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
      optDesignA: "Design A: Organic Web (Offset Screws)",
      optDesignB: "Design B: Symmetrical Bionic (2+1 Holes)",
      optDesignC: "Design C: Topology Truss (3D Wishbone)",
      optDesignD: "Design D: Compact 125×125 (Open Corner)",
      optDesignE: "Design E: Generative X-Arch (105×128)",
      optDesignF: "Design F: Heavy 45° Brace (240×240)",
      optDesignG: "Design G: Rib Truss 170×175 (Ø10 Access)",
      optDesignH: "Design H: Heavy-Duty Gusset 200×200 (Ø14 Access)",
      optDesignI: "Design I: T-Beam K-Truss 240×194 (4+4 Flange)",
      desATitle: "A: Organic",
      desASub: "42 mm • 3+2",
      desBTitle: "B: Symmetrical",
      desBSub: "2+1 • 50 mm",
      desCTitle: "C: Topology 3D",
      desCSub: "3D Wishbone • 2+2",
      desDTitle: "D: Compact 1:1",
      desDSub: "Open Corner • 3+3",
      desETitle: "E: X-Arch 3D",
      desESub: "Open Corner • 3+3",
      desFTitle: "F: 45° Brace",
      desFSub: "Heavy 1:1 • 2+2",
      desGTitle: "G: Rib Truss",
      desGSub: "Ø10 Access • 2+2",
      desHTitle: "H: Heavy Gusset",
      desHSub: "Ø14 Access • 3+2",
      desITitle: "I: T-K-Truss",
      desISub: "T-Flange • 4+4",
      lblWallScrew: "3× Wall Screw Ø (fixed)",
      lblWallScrewSym: "3× Wall Screw Ø (2+1 Sym.)",
      lblWallScrewTopo: "2× Wall Screw Ø (fixed)",
      lblWallScrewCompact: "3× Wall Screw Ø (fixed)",
      lblWallScrewGenArch: "3× Wall Screw Ø (fixed)",
      lblWallScrewBrace: "2× Wall Screw Ø (fixed)",
      lblWallScrewTruss: "2× Wall Screw Ø + Ø10 (fixed)",
      lblWallScrewTough: "3× Wall Screw Ø + Ø14 (fixed)",
      lblWallScrewTTruss: "4× Wall Screw Ø (T-Flange 2+2)",
      lblShelfScrew: "2× Wood Screw Ø (fixed)",
      lblShelfScrewSym: "3× Wood Screw Ø (2+1 Sym.)",
      lblShelfScrewCompact: "3× Wood Screw Ø (fixed)",
      lblShelfScrewGenArch: "3× Wood Screw Ø (fixed)",
      lblShelfScrewBrace: "2× Wood Screw Ø (fixed)",
      lblShelfScrewTruss: "2× Wood Screw Ø + Ø10 (fixed)",
      lblShelfScrewTough: "2× Wood Screw Ø + Ø14 (fixed)",
      lblShelfScrewTTruss: "4× Wood Screw Ø (T-Flange 2+2)",
      tabSingle: "3D Single Bracket",
      tabAssembly: "Shelf Assembly",
      tabStress: "Stress Analysis (FEM)",
      tabBed: "FDM Print Bed",
      femLoadLbl: "Load Position",
      femLoadUniform: "Uniform (50%)",
      femLoadFront: "Front-Weighted (75%)",
      femLoadEdge: "Front Edge (90%)",
      femInfillPatLbl: "Infill Pattern",
      femInfillPctLbl: "Infill:",
      femWallsLbl: "Walls:",
      pat_gyroid: "Gyroid (3D Isotropic)",
      pat_cubic: "Cubic (3D Truss)",
      pat_adaptive_cubic: "Adaptive Cubic",
      pat_triangles: "Triangles (Max XY)",
      pat_tri_hexagon: "Tri-Hexagon",
      pat_grid: "Grid",
      pat_honeycomb: "Honeycomb (2D)",
      pat_honeycomb3d: "3D Honeycomb",
      pat_rectilinear: "Rectilinear / Lines",
      pat_concentric: "Concentric",
      pat_cross: "Cross (Compliant)",
      pat_lightning: "Lightning",
      patShort: {
        gyroid: "Gyroid", cubic: "Cubic", adaptive_cubic: "Adapt.Cubic",
        triangles: "Triangles", tri_hexagon: "Tri-Hex", grid: "Grid",
        honeycomb: "Honeycomb", honeycomb3d: "3D-Honey.", rectilinear: "Lines",
        concentric: "Concentric", cross: "Cross", lightning: "Lightning"
      },
      femModeSimple: "Simple",
      femModeAdv: "Experts / Advanced",
      femAdvSlicerTitle: "Slicer & Layer Physics (Walls, Nozzle, Layer, Quality)",
      femAdvViewTitle: "FEM Post-Processing & Visualization",
      femLineWLbl: "Line Width (Nozzle)",
      femLayerHLbl: "Layer Height",
      femTopBotLbl: "Top/Bot Layers",
      femQualLbl: "Print Quality / Dryness",
      femQualStd: "Standard (Everyday)",
      femQualOpt: "Optimal (Dry + Warm)",
      femQualPoor: "Wet / Excess Fan",
      femQualAnn: "Annealed (Heat-Treated)",
      femOrientLbl: "Print Orientation:",
      femOrientFlat: "Side-Lying (X/Y)",
      femOrientUp: "Upright (Z-Layer)",
      femDurLbl: "Load Duration",
      femDurLong: "Sustained (Creep)",
      femDurShort: "Short-Term",
      femExagLbl: "Deformation",
      femFieldLbl: "FEM Result Field",
      femF_tw: "Tsai-Wu / FDM Index",
      femF_s1: "1st Principal Stress σ₁",
      femF_sz: "Layer Tension σ_Layer",
      femF_e1: "1st Principal Strain ε₁ (%)",
      femF_vm: "Von Mises σ_v",
      femF_u: "Displacement u (mm)",
      femF_sf: "Safety Factor SF",
      femScaleLbl: "Color Scale",
      femScLimit: "Capped @ Limit",
      femScAuto: "Auto-Scale (Flow)",
      femTempLbl: "Temperature:",
      femTempW: "Winter 0°C",
      femTempR: "Room 23°C",
      femTempS: "Summer 40°C",
      femTempH: "Sun 50°C",
      femSymChk: "BCs & Loads",
      femSingChk: "Filter Singularities",
      femGhostChk: "1:1 Ghost",
      symFix: "Fixed Support (Screws u=0)",
      symRoll: "Roller Bearing (Wall u_x=0)",
      symForce: "Force Arrows F",
      symZ: "Print Z-Direction",
      symFail: "Magenta = Failure (> Limit)",
      failTitle: "⚠ FAILURE",
      failStrainBreak: "Elongation at Break Exceeded",
      failStrainCreep: "Creep Strain > Allowable",
      failDelam: "Layer Delamination (σ_Layer)",
      failTensile: "Tensile Strength σ₁ Exceeded",
      failThermal: "Thermal Creep Softening",
      failTsaiWu: "Tsai-Wu Combined Failure",
      singTag: "Sing. filtered",
      boltWarn: "High bolt-head bearing stress: use DIN 9021 fender washer!",
      femLegTitle: "Tsai-Wu Index",
      resetCam: "Center Camera",
      screwOverlay: "3× Wall (Ø {w}, side +{off} mm) • 2× Shelf (Ø {s})",
      screwOverlaySym: "3× Wall (Ø {w}, sym. 2+1) • 3× Shelf (Ø {s})",
      screwOverlayTopo: "2× Wall (Ø {w}, clear channel) • 2× Shelf (Ø {s})",
      screwOverlayCompact: "3× Wall (Ø {w}) • 3× Shelf (Ø {s}, open corner)",
      screwOverlayGenArch: "3× Wall (Ø {w}) • 3× Shelf (Ø {s}, X-arch)",
      screwOverlayBrace: "2× Wall (Ø {w}, c'bore) • 2× Shelf (Ø {s})",
      screwOverlayTruss: "2× Wall (Ø {w}) • 2× Shelf (Ø {s}) • 2× Ø10 access",
      screwOverlayTough: "3× Wall (Ø {w}) • 2× Shelf (Ø {s}) • Ø14 access",
      screwOverlayTTruss: "4× Wall (Ø {w}, L+R) • 4× Shelf (Ø {s}, T-Flange)",
      orbitHint: "tris • Left: Orbit • Right/Shift: Pan • Wheel: Cursor Zoom",
      kpi1: "Size (L×H×Flange)",
      kpi2: "Moment / Bracket",
      kpi3: "Top Wall Plug Pull",
      kpi4: "Mounting Holes",
      holesVal: "3× Wall (Side) / 2× Shelf",
      holesValSym: "3× Wall (2+1 Sym.) / 3× Shelf",
      holesValTopo: "2× Wall (Clear) / 2× Shelf",
      holesValCompact: "3× Wall / 3× Shelf (1:1)",
      holesValGenArch: "3× Wall / 3× Shelf (X-Arch)",
      holesValBrace: "2× Wall / 2× Shelf (Heavy)",
      holesValTruss: "2× Wall / 2× Shelf (+2× Ø10)",
      holesValTough: "3× Wall / 2× Shelf (+Ø14)",
      holesValTTruss: "4× Wall / 4× Shelf (T-Flange)",
      sec2Title: "2. Recommended FDM Printer Settings",
      sec2Sub: "Tuned for true 3D T-flange + round bionic struts – click any filament row below to switch profile",
      sl1: "Orientation", slOrient: "Side-Lying (X/Y Loops)", sl1Sub: "Max tensile strand strength",
      slOrient45: "45° Diagonal (Zero 90° Cleavage)", sl1Sub45: "Tilted across corners + tree support",
      slOrientUp: "Wall Plate Down (Z-Layer Caution)", sl1SubUp: "+5–10 °C nozzle, 5–6 walls, ±45° infill",
      fiberNote45: " Fiber-Direction Protection (45° Pose): Tilting 45° ensures Z-layers cut diagonally through corners rather than aligning parallel to tensile shear; enable Tree Support (build plate only).",
      fiberNoteUp: " Fiber-Direction Note (Upright Z-Layers): Layer planes lie perpendicular to tension — use 5–6 walls, +5–10 °C nozzle temp, max 25% fan, and ±45° Gyroid (or choose 45° Diagonal pose).",
      sl2: "Wall Loops (Perimeters)", slWallsUnit: "walls", sl2Sub: "Carries primary load",
      sl3: "Infill & Pattern", sl3Sub: "Isotropic shear core",
      sl4: "Layer Height / Shells", sl4Sub: "Smooth 3D round tubes",
      sl5: "Nozzle / Bed Temp", slFanLbl: "Fan",
      sl6: "Supports", slSupport: "Tree Support (Auto)", sl6Sub: "Build plate only (~8 g)",
      slicerTip: "Print Tip ({mat}): Because the cylindrical bionic struts sit centered on the 30 mm T-straps like the reference design, printing on its side with Tree Supports (build plate only) aligns continuous X/Y filament loops along tension & compression paths.",
      slicerTipTopo: "Topology Print Tip ({mat}): Printing on its side with Tree Supports (build plate only) aligns continuous X/Y perimeters along the 3D double-wishbone compression arch and inclined tension struts. All 2×2 centered holes retain ≥ 14 mm unobstructed driver clearance.",
      slicerTipCompact: "Compact 1:1 Print Tip ({mat}): Side-lying orientation with Tree Supports (build plate only) keeps continuous X/Y perimeters along the organic sail membrane, compression arch and 3 front twin fingers across the open inner corner.",
      slicerTipGenArch: "X-Arch Print Tip ({mat}): Side-lying orientation with Tree Supports (build plate only) aligns continuous X/Y perimeters along the crossed lower X-hub and twin compression arches.",
      slicerTipSym: "Symmetrical Bionic Tip ({mat}): Centered round struts exit planar inner wall and shelf flanges with crisp 4 mm fillets—eliminating contour rings when sliced upright or tilted 45°.",
      slicerTipBrace: "45° Brace Print Tip ({mat}): Chamfered flat flanges and the full-width 45° strut (Design F) print cleanly side-lying with zero external supports.",
      slicerTipTruss: "Rib Truss Print Tip ({mat}): Design G prints 100% flat on one side with zero supports needed! Fixed Ø 10 mm screwdriver access bores stay wide open through all 45° ribs.",
      slicerTipTough: "Heavy Gusset Print Tip ({mat}): Full-width triangular gusset (Design H) with dual chamfered pockets prints 100% flat side-lying with zero supports and peak buckling stiffness.",
      slicerTipTTruss: "T-Beam K-Truss Print Tip ({mat}): 4 triangular K-truss windows (Design I) inside a 10 mm central web bounded by wide 40 mm T-flanges with 4+4 unobstructed edge screws.",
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
      appBadge: "v3.6 • PWA Offline • 6 Diseños • 3D-FEM",
      appBadgeDesktop: "v3.6 Escritorio • Rust 3D • 3D-FEM",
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
      appBadge: "v3.6 • PWA Hors-ligne • 6 Designs • 3D-FEM",
      appBadgeDesktop: "v3.6 Bureau • Rust 3D • 3D-FEM",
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
      pre6: "D: X-Arch 105×128 (20 kg)",
      pre7: "E: 45° Brace 240×240 (75 kg)",
      pre8: "F: Rib Truss 170×175 Ø10 (35 kg)",
      pre9: "G: Heavy Gusset 200×200 (85 kg)",
      pre10: "H: T-Beam K-Truss 240×194 (65 kg)",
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
      appBadge: "v3.6 • PWA Offline • 6 Designs • 3D-FEM",
      appBadgeDesktop: "v3.6 Desktop • Rust 3D • 3D-FEM",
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
      appBadge: "v3.6 • 离线PWA • 6套方案 • 3D-FEM",
      appBadgeDesktop: "v3.6 桌面版 • Rust 3D • 3D-FEM",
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
      appBadge: "v3.6 • オフラインPWA • 6デザイン • 3D-FEM",
      appBadgeDesktop: "v3.6 デスクトップ • Rust 3D • 3D-FEM",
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

  // Complete v3.3-v3.6 keys across all 7 languages (zero missing-key fallbacks)
  const EXTRA_I18N = {
    de: {
      btnDrillSvg: "1:1 Bohrschablone (.SVG)", btnSaveProj: "Speichern (.JSON)", btnLoadProj: "Laden", btnResetProj: "Reset",
      lblScrewHead: "Schraubenkopf-Form", optScrewCsk: "Senkkopf 90° (DIN 7997)", optScrewFlat: "Flachkopf / U-Scheibe (DIN 9021)",
      lblExportOrient: "Export-Drucklage (STL/3MF)", optExpFlat: "Seitenlage (optimal X/Y)", optExp45: "45°-Diagonale (Faser-Schutz)", optExpUp: "Wandplatte flach (stützfrei)",
      projSaved: "Projekt gespeichert", projLoaded: "Projekt geladen", projReset: "Standard wiederhergestellt", projInvalid: "Ungültige Projektdatei",
      btnUpdates: "Updates", updTitle: "Software-Updates & Release Notes", updClose: "Schließen",
      updAutoLbl: "Beim Programmstart automatisch nach Updates suchen (Opt-in)",
      updNotesLbl: "Release Notes (English / GitHub Releases):",
      updBtnCheck: "Nach Updates suchen", updBtnInstall: "Jetzt mit 1 Klick aktualisieren",
      updBtnInstallPwa: "PWA-Update mit 1 Klick aktivieren", updBtnGitHub: "GitHub Release öffnen",
      updSecNote: "Offline bis Klick • Verifiziert über GitHub HTTPS / Ed25519",
      updStatOffline: "Offline-Modus aktiv — Update-Prüfung erst auf Klick oder per Opt-in.",
      updStatChecking: "Prüfe signierte Releases auf GitHub...",
      updStatUpToDate: "Aktuell: v{cur} ist bereits die neueste Version.",
      updStatAvail: "Neue Version v{new} verfügbar (aktuell v{cur})!",
      updStatSignedAvail: "Signiertes 1-Klick-Update v{new} bereit (Ed25519 verifiziert)!",
      updStatPwaReady: "Neue Web/PWA-Version geladen — jetzt per 1 Klick aktivieren!",
      updStatInstalling: "Lade & verifiziere signiertes Update...",
      updStatRepoPrivate: "Kein öffentliches GitHub-Release gefunden (HTTP 404 — Repo noch privat oder offline).",
      updStatErr: "Update-Prüfung fehlgeschlagen (Offline oder GitHub nicht erreichbar).",
      lblSlicerProfile: "3MF Slicer-Profil (DEFLATE-komprimiert)",
      optSlicerUniv: "Universal (Standard — alle Slicer)",
      optSlicerAnycubic: "Anycubic Slicer Next / OrcaSlicer / Bambu Studio",
      optSlicerPrusa: "PrusaSlicer / SuperSlicer",
      optSlicerCura: "UltiMaker Cura (Universal + Hinweise)",
      optSlicerAll: "Multi-Slicer (Anycubic/Orca/Bambu + Prusa kombiniert)",
      slicerProfileNote: "Nur neutrale Prozesswerte (Wandlinien, Infill, Support) — Filamenttemperatur, Düse & Kühlung stets im Slicer prüfen."
    },
    en: {
      btnDrillSvg: "1:1 Drill Template (.SVG)", btnSaveProj: "Save (.JSON)", btnLoadProj: "Load", btnResetProj: "Reset",
      lblScrewHead: "Screw Head Type", optScrewCsk: "Countersunk 90° (DIN 7997)", optScrewFlat: "Pan / Washer Bore (DIN 9021)",
      lblExportOrient: "Export Print Bed Pose", optExpFlat: "Side-Lying (Optimal X/Y)", optExp45: "45° Diagonal (Anti-Delamination)", optExpUp: "Wall Plate Down (Support-Free)",
      projSaved: "Project saved", projLoaded: "Project loaded", projReset: "Defaults restored", projInvalid: "Invalid project file",
      btnUpdates: "Updates", updTitle: "Software Updates & Release Notes", updClose: "Close",
      updAutoLbl: "Automatically check for updates on startup (Opt-in)",
      updNotesLbl: "Release Notes (English / GitHub Releases):",
      updBtnCheck: "Check for Updates", updBtnInstall: "1-Click Update & Restart",
      updBtnInstallPwa: "1-Click Activate PWA Update", updBtnGitHub: "Open GitHub Release",
      updSecNote: "Offline until click • Verified via GitHub HTTPS / Ed25519",
      updStatOffline: "Offline mode active — update check runs only on click or opt-in.",
      updStatChecking: "Checking signed releases on GitHub...",
      updStatUpToDate: "Up to date: v{cur} is already the latest version.",
      updStatAvail: "New version v{new} available (current v{cur})!",
      updStatSignedAvail: "Signed 1-click update v{new} ready (Ed25519 verified)!",
      updStatPwaReady: "New Web/PWA update staged — activate with 1 click!",
      updStatInstalling: "Downloading & verifying signed update...",
      updStatRepoPrivate: "No public GitHub release found (HTTP 404 — repository is still private or offline).",
      updStatErr: "Update check failed (offline or GitHub unreachable).",
      lblSlicerProfile: "3MF Slicer Profile (DEFLATE compressed)",
      optSlicerUniv: "Universal (Default — all slicers)",
      optSlicerAnycubic: "Anycubic Slicer Next / OrcaSlicer / Bambu Studio",
      optSlicerPrusa: "PrusaSlicer / SuperSlicer",
      optSlicerCura: "UltiMaker Cura (Universal + Notes)",
      optSlicerAll: "Multi-Slicer (Anycubic/Orca/Bambu + Prusa combined)",
      slicerProfileNote: "Neutral process values only (walls, infill, support) — always verify filament temperature, nozzle & cooling in your slicer."
    },
    es: {
      appBadge: "v3.13 • PWA Offline • 9 Diseños • 3D-FEM",
      appBadgeDesktop: "v3.13 Escritorio • Rust 3D • 3D-FEM",
      btnDrillSvg: "Plantilla 1:1 (.SVG)", btnSaveProj: "Guardar (.JSON)", btnLoadProj: "Cargar", btnResetProj: "Restaurar",
      lblScrewHead: "Cabeza de tornillo", optScrewCsk: "Avellanado 90° (DIN 7997)", optScrewFlat: "Arandela plana (DIN 9021)",
      lblExportOrient: "Orientación exportación", optExpFlat: "De lado (óptimo X/Y)", optExp45: "Diagonal 45° (Anti-Delaminación)", optExpUp: "Placa mural abajo (sin soporte)",
      projSaved: "Proyecto guardado", projLoaded: "Proyecto cargado", projReset: "Valores restaurados", projInvalid: "Archivo JSON no válido",
      pre_sym: "B: Biónico simétrico 300×205 (50 kg)", pre6: "E: Arco X 105×128 (20 kg)", pre7: "F: Puntal 45° 240×240 (75 kg)", pre8: "G: Celosía 170×175 Ø10 (35 kg)",
      pre9: "H: Escuadra maciza 200×200 (85 kg)", pre10: "I: Perfil T Celosía K 240×194 (65 kg)",
      optDesignB: "Diseño B: Biónico simétrico (2+1)", optDesignC: "Diseño C: Topología 3D", optDesignD: "Diseño D: Compacto 125×125",
      optDesignE: "Diseño E: Arco X 105×128", optDesignF: "Diseño F: Puntal 45° (240×240)", optDesignG: "Diseño G: Celosía Ø10 (170×175)",
      optDesignH: "Diseño H: Escuadra maciza 200×200 (Ø14)", optDesignI: "Diseño I: Perfil T Celosía K 240×194 (4+4)",
      desBTitle: "B: Simétrico", desBSub: "2+1 • 50 mm", desCTitle: "C: Topología 3D", desCSub: "Horquilla • 2+2", desDTitle: "D: Compacto 1:1", desDSub: "Esquina abierta • 3+3",
      desETitle: "E: Arco X 3D", desESub: "Esquina abierta • 3+3", desFTitle: "F: Puntal 45°", desFSub: "Macizo 1:1 • 2+2", desGTitle: "G: Celosía 1:1", desGSub: "Acceso Ø10 • 2+2",
      desHTitle: "H: Gusset 1:1", desHSub: "Acceso Ø14 • 3+2", desITitle: "I: Perfil T-K", desISub: "Brida T • 4+4",
      lblWallScrewSym: "3× Tornillo pared Ø (2+1)", lblShelfScrewSym: "3× Tornillo balda Ø (2+1)",
      holesValSym: "3× Pared (2+1 sim.) / 3× Balda", screwOverlaySym: "3× Pared (Ø {w}, 2+1) • 3× Balda (Ø {s})",
      slicerTipSym: "Biónico simétrico ({mat}): Placas interiores totalmente planas con filetes de 4 mm; cero ondas al laminar vertical o a 45°.",
      slOrient45: "Diagonal 45° (sin corte 90°)", sl1Sub45: "Capas en ángulo + soporte árbol", slOrientUp: "Placa en cama (aviso capas Z)", sl1SubUp: "+5–10 °C boquilla, 5–6 paredes",
      fiberNote45: " Protección de fibras (45°): las capas Z cruzan diagonalmente sin plano de delaminación a 90°.",
      fiberNoteUp: " Aviso de capas Z: use 5–6 paredes, +5–10 °C boquilla y Gyroid ±45° (o use modo 45° Diagonal).",
      lblWallScrewTough: "3× Tornillo pared Ø + Ø14", lblWallScrewTTruss: "4× Tornillo pared Ø (T 2+2)",
      lblShelfScrewTough: "2× Tornillo balda Ø + Ø14", lblShelfScrewTTruss: "4× Tornillo balda Ø (T 2+2)",
      holesValTough: "3× Pared / 2× Balda (+Ø14)", holesValTTruss: "4× Pared / 4× Balda (Brida T)",
      screwOverlayTough: "3× Pared (Ø {w}) • 2× Balda (Ø {s}) • Ø14", screwOverlayTTruss: "4× Pared (Ø {w}) • 4× Balda (Ø {s}, T)",
      slicerTipTough: "Escuadra pesada ({mat}): Triángulo macizo con chaflanes; impresión de lado plana sin soportes.",
      slicerTipTTruss: "Perfil T Celosía K ({mat}): 4 ventanas en K y bridas de 40 mm con 4+4 tornillos libres.",
      femModeSimple: "Simple", femModeAdv: "Experto / Avanzado",
      femInfillPatLbl: "Patrón relleno", femInfillPctLbl: "Relleno:", femWallsLbl: "Paredes:",
      femTempLbl: "Temperatura:", femTempW: "Invierno 0°C", femTempR: "Sala 23°C", femTempS: "Verano 40°C", femTempH: "Sol 50°C",
      btnUpdates: "Actualizaciones", updTitle: "Actualizaciones y Notas (EN)", updClose: "Cerrar",
      updAutoLbl: "Buscar actualizaciones al iniciar (Opt-in)", updNotesLbl: "Release Notes (English / GitHub Releases):",
      updBtnCheck: "Buscar actualizaciones", updBtnInstall: "Actualizar en 1 clic", updBtnInstallPwa: "Activar PWA en 1 clic",
      updBtnGitHub: "Abrir Release en GitHub", updSecNote: "Offline hasta clic • Verificado vía HTTPS / Ed25519",
      updStatOffline: "Modo offline activo — sin peticiones hasta clic o opt-in.", updStatChecking: "Comprobando releases en GitHub...",
      updStatUpToDate: "Al día: v{cur} es la última versión.", updStatAvail: "¡Nueva versión v{new} disponible (actual v{cur})!",
      updStatSignedAvail: "¡Actualización firmada v{new} lista (Ed25519)!", updStatPwaReady: "¡Nueva versión PWA lista para activar en 1 clic!",
      updStatInstalling: "Descargando y verificando actualización...",
      updStatRepoPrivate: "No hay release público en GitHub (HTTP 404 — repositorio privado u offline).",
      updStatErr: "Error al comprobar actualizaciones (sin red).",
      lblSlicerProfile: "Perfil de laminador 3MF (DEFLATE)",
      optSlicerUniv: "Universal (Estándar — todos los laminadores)",
      optSlicerAnycubic: "Anycubic Slicer Next / OrcaSlicer / Bambu Studio",
      optSlicerPrusa: "PrusaSlicer / SuperSlicer",
      optSlicerCura: "UltiMaker Cura (Universal + notas)",
      optSlicerAll: "Multi-laminador (Anycubic/Orca/Bambu + Prusa)",
      slicerProfileNote: "Solo parámetros de proceso neutros (paredes, relleno, soporte) — revise temperatura y ventilación en el laminador."
    },
    fr: {
      appBadge: "v3.13 • PWA Hors-ligne • 9 Designs • 3D-FEM",
      appBadgeDesktop: "v3.13 Bureau • Rust 3D • 3D-FEM",
      btnDrillSvg: "Gabarit 1:1 (.SVG)", btnSaveProj: "Enregistrer (.JSON)", btnLoadProj: "Charger", btnResetProj: "Réinitialiser",
      lblScrewHead: "Tête de vis", optScrewCsk: "Fraisée 90° (DIN 7997)", optScrewFlat: "Tête plate / Rondelle (DIN 9021)",
      lblExportOrient: "Orientation export STL/3MF", optExpFlat: "Sur le flanc (optimal X/Y)", optExp45: "Diagonale 45° (Anti-délaminage)", optExpUp: "Platine murale à plat",
      projSaved: "Projet enregistré", projLoaded: "Projet chargé", projReset: "Réglages réinitialisés", projInvalid: "Fichier JSON invalide",
      pre_sym: "B : Bionique symétrique 300×205 (50 kg)", pre6: "E : Arche X 105×128 (20 kg)", pre7: "F : Jambe 45° 240×240 (75 kg)", pre8: "G : Treillis 170×175 Ø10 (35 kg)",
      pre9: "H : Gousset fort 200×200 (85 kg)", pre10: "I : Profilé T Treillis K 240×194 (65 kg)",
      optDesignB: "Design B : Bionique symétrique (2+1)", optDesignC: "Design C : Topologie 3D", optDesignD: "Design D : Compact 125×125",
      optDesignE: "Design E : Arche X 105×128", optDesignF: "Design F : Jambe 45° (240×240)", optDesignG: "Design G : Treillis Ø10 (170×175)",
      optDesignH: "Design H : Gousset fort 200×200 (Ø14)", optDesignI: "Design I : Profilé T Treillis K 240×194 (4+4)",
      desBTitle: "B : Symétrique", desBSub: "2+1 • 50 mm", desCTitle: "C : Topologie 3D", desCSub: "Fourche • 2+2", desDTitle: "D : Compact 1:1", desDSub: "Angle ouvert • 3+3",
      desETitle: "E : Arche X", desESub: "Angle ouvert • 3+3", desFTitle: "F : Jambe 45°", desFSub: "Massif 1:1 • 2+2", desGTitle: "G : Treillis 1:1", desGSub: "Accès Ø10 • 2+2",
      desHTitle: "H : Gousset 1:1", desHSub: "Accès Ø14 • 3+2", desITitle: "I : Profil T-K", desISub: "Aile T • 4+4",
      lblWallScrewSym: "3× Vis mur Ø (sym. 2+1)", lblShelfScrewSym: "3× Vis tablette Ø (2+1)",
      holesValSym: "3× Mur (2+1 sym.) / 3× Tablette", screwOverlaySym: "3× Mur (Ø {w}, 2+1) • 3× Tabl. (Ø {s})",
      slicerTipSym: "Bionique symétrique ({mat}) : Flasques intérieurs parfaitement plans (congés 4 mm) sans ondes en coupe verticale ou à 45°.",
      slOrient45: "Diagonale 45° (zéro clivage 90°)", sl1Sub45: "Couches obliques + support arbre", slOrientUp: "Platine à plat (alerte couches Z)", sl1SubUp: "+5–10 °C buse, 5–6 parois",
      fiberNote45: " Protection fibres (45°) : les strates coupent en biais sans plan fragile à 90°.",
      fiberNoteUp: " Note couches Z : utilisez 5–6 parois, +5–10 °C buse et Gyroid ±45° (ou mode Diagonale 45°).",
      lblWallScrewTough: "3× Vis mur Ø + Ø14 (fixe)", lblWallScrewTTruss: "4× Vis mur Ø (Profil T 2+2)",
      lblShelfScrewTough: "2× Vis tablette Ø + Ø14", lblShelfScrewTTruss: "4× Vis tablette Ø (T 2+2)",
      holesValTough: "3× Mur / 2× Tablette (+Ø14)", holesValTTruss: "4× Mur / 4× Tablette (T)",
      screwOverlayTough: "3× Mur (Ø {w}) • 2× Tabl. (Ø {s}) • Ø14", screwOverlayTTruss: "4× Mur (Ø {w}) • 4× Tabl. (Ø {s}, T)",
      slicerTipTough: "Gousset fort ({mat}) : Équerre pleine largeur chanfreinée ; impression sur le flanc sans support.",
      slicerTipTTruss: "Profilé T Treillis K ({mat}) : 4 ouvertures en K et ailes 40 mm avec 4+4 vis dégagées.",
      femModeSimple: "Simple", femModeAdv: "Expert / Avancé",
      femInfillPatLbl: "Motif", femInfillPctLbl: "Taux:", femWallsLbl: "Parois:",
      femTempLbl: "Température :", femTempW: "Hiver 0°C", femTempR: "Pièce 23°C", femTempS: "Été 40°C", femTempH: "Soleil 50°C",
      btnUpdates: "Mises à jour", updTitle: "Mises à jour & Notes de version (EN)", updClose: "Fermer",
      updAutoLbl: "Vérifier automatiquement au démarrage (Opt-in)", updNotesLbl: "Release Notes (English / GitHub Releases):",
      updBtnCheck: "Rechercher des mises à jour", updBtnInstall: "Installer en 1 clic", updBtnInstallPwa: "Activer la PWA en 1 clic",
      updBtnGitHub: "Ouvrir la release GitHub", updSecNote: "Hors ligne jusqu'au clic • Vérifié HTTPS / Ed25519",
      updStatOffline: "Mode hors ligne actif — aucune requête avant votre clic.", updStatChecking: "Vérification sur GitHub...",
      updStatUpToDate: "À jour : v{cur} est la version actuelle.", updStatAvail: "Nouvelle version v{new} disponible (actuelle v{cur}) !",
      updStatSignedAvail: "Mise à jour signée v{new} prête (Ed25519) !", updStatPwaReady: "Nouvelle version PWA prête — activer en 1 clic !",
      updStatInstalling: "Téléchargement et vérification...",
      updStatRepoPrivate: "Aucune release publique trouvée (HTTP 404 — dépôt encore privé ou hors ligne).",
      updStatErr: "Échec de vérification (hors ligne ou GitHub inaccessible).",
      lblSlicerProfile: "Profil slicer 3MF (compressé DEFLATE)",
      optSlicerUniv: "Universel (Standard — tous slicers)",
      optSlicerAnycubic: "Anycubic Slicer Next / OrcaSlicer / Bambu Studio",
      optSlicerPrusa: "PrusaSlicer / SuperSlicer",
      optSlicerCura: "UltiMaker Cura (Universel + notes)",
      optSlicerAll: "Multi-slicer (Anycubic/Orca/Bambu + Prusa)",
      slicerProfileNote: "Paramètres de processus neutres uniquement (parois, remplissage, supports) — vérifiez température et refroidissement."
    },
    pt: {
      appBadge: "v3.13 • PWA Offline • 9 Designs • 3D-FEM",
      appBadgeDesktop: "v3.13 Desktop • Rust 3D • 3D-FEM",
      btnDrillSvg: "Gabarito 1:1 (.SVG)", btnSaveProj: "Salvar (.JSON)", btnLoadProj: "Carregar", btnResetProj: "Reset",
      lblScrewHead: "Cabeça do parafuso", optScrewCsk: "Escareada 90° (DIN 7997)", optScrewFlat: "Arruela plana (DIN 9021)",
      lblExportOrient: "Orientação exportação", optExpFlat: "Deitado de lado (X/Y)", optExp45: "Diagonal 45° (Proteção fibra)", optExpUp: "Flange parede na mesa",
      projSaved: "Projeto salvo", projLoaded: "Projeto carregado", projReset: "Padrões restaurados", projInvalid: "Arquivo JSON inválido",
      pre_sym: "B: Biônico simétrico 300×205 (50 kg)", pre6: "E: Arco X 105×128 (20 kg)", pre7: "F: Mão francesa 240×240 (75 kg)", pre8: "G: Treliça 170×175 Ø10 (35 kg)",
      pre9: "H: Reforço total 200×200 (85 kg)", pre10: "I: Perfil T Treliça K 240×194 (65 kg)",
      optDesignB: "Design B: Biônico simétrico (2+1)", optDesignC: "Design C: Topologia 3D", optDesignD: "Design D: Compacto 125×125",
      optDesignE: "Design E: Arco X 105×128", optDesignF: "Design F: Mão francesa 45°", optDesignG: "Design G: Treliça Ø10 (170×175)",
      optDesignH: "Design H: Reforço 200×200 (Ø14)", optDesignI: "Design I: Perfil T Treliça K 240×194 (4+4)",
      desBTitle: "B: Simétrico", desBSub: "2+1 • 50 mm", desCTitle: "C: Topologia 3D", desCSub: "Forquilha • 2+2", desDTitle: "D: Compacto 1:1", desDSub: "Canto aberto • 3+3",
      desETitle: "E: Arco X 3D", desESub: "Canto aberto • 3+3", desFTitle: "F: Escora 45°", desFSub: "Robusto 1:1 • 2+2", desGTitle: "G: Treliça 1:1", desGSub: "Acesso Ø10 • 2+2",
      desHTitle: "H: Maciço 1:1", desHSub: "Acesso Ø14 • 3+2", desITitle: "I: Perfil T-K", desISub: "Aba T • 4+4",
      lblWallScrewSym: "3× Paraf. parede Ø (2+1)", lblShelfScrewSym: "3× Paraf. prateleira Ø (2+1)",
      holesValSym: "3× Parede (2+1) / 3× Tábua", screwOverlaySym: "3× Parede (Ø {w}, 2+1) • 3× Tábua (Ø {s})",
      slicerTipSym: "Biônico simétrico ({mat}): Faces internas planas com filetes de 4 mm sem ondulações ao fatiar em pé ou a 45°.",
      slOrient45: "Diagonal 45° (sem cisalhamento 90°)", sl1Sub45: "Camadas oblíquas + suporte árvore", slOrientUp: "Flange na mesa (aviso camadas Z)", sl1SubUp: "+5–10 °C bico, 5–6 paredes",
      fiberNote45: " Proteção de fibra (45°): camadas Z diagonais evitam plano frágil a 90°.",
      fiberNoteUp: " Aviso de camada Z: use 5–6 paredes, +5–10 °C bico e Gyroid ±45° (ou use Diagonal 45°).",
      lblWallScrewTough: "3× Paraf. parede Ø + Ø14", lblWallScrewTTruss: "4× Paraf. parede Ø (T 2+2)",
      lblShelfScrewTough: "2× Paraf. prateleira Ø + Ø14", lblShelfScrewTTruss: "4× Paraf. prateleira Ø (T)",
      holesValTough: "3× Parede / 2× Tábua (+Ø14)", holesValTTruss: "4× Parede / 4× Tábua (T)",
      screwOverlayTough: "3× Parede (Ø {w}) • 2× Tábua (Ø {s}) • Ø14", screwOverlayTTruss: "4× Parede (Ø {w}) • 4× Tábua (Ø {s})",
      slicerTipTough: "Reforço pesado ({mat}): Triângulo chanfrado sem suportes deitado na mesa.",
      slicerTipTTruss: "Perfil T Treliça K ({mat}): 4 janelas K e abas de 40 mm com 4+4 parafusos livres.",
      femModeSimple: "Simples", femModeAdv: "Avançado",
      femInfillPatLbl: "Padrão", femInfillPctLbl: "Enchimento:", femWallsLbl: "Paredes:",
      femTempLbl: "Temperatura:", femTempW: "Inverno 0°C", femTempR: "Sala 23°C", femTempS: "Verão 40°C", femTempH: "Sol 50°C",
      btnUpdates: "Atualizações", updTitle: "Atualizações e Notas (EN)", updClose: "Fechar",
      updAutoLbl: "Verificar atualizações ao iniciar (Opt-in)", updNotesLbl: "Release Notes (English / GitHub Releases):",
      updBtnCheck: "Verificar atualizações", updBtnInstall: "Atualizar em 1 clique", updBtnInstallPwa: "Ativar PWA em 1 clique",
      updBtnGitHub: "Abrir Release no GitHub", updSecNote: "Offline até clicar • Verificado via HTTPS / Ed25519",
      updStatOffline: "Modo offline ativo — nenhuma conexão sem clique ou opt-in.", updStatChecking: "Verificando releases no GitHub...",
      updStatUpToDate: "Atualizado: v{cur} já é a versão mais recente.", updStatAvail: "Nova versão v{new} disponível (atual v{cur})!",
      updStatSignedAvail: "Atualização assinada v{new} pronta (Ed25519)!", updStatPwaReady: "Nova versão PWA pronta — ativar em 1 clique!",
      updStatInstalling: "Baixando e verificando atualização...",
      updStatRepoPrivate: "Nenhum release público encontrado (HTTP 404 — repositório privado ou offline).",
      updStatErr: "Falha ao verificar atualizações (offline ou erro de rede).",
      lblSlicerProfile: "Perfil de fatiador 3MF (DEFLATE)",
      optSlicerUniv: "Universal (Padrão — todos os fatiadores)",
      optSlicerAnycubic: "Anycubic Slicer Next / OrcaSlicer / Bambu Studio",
      optSlicerPrusa: "PrusaSlicer / SuperSlicer",
      optSlicerCura: "UltiMaker Cura (Universal + notas)",
      optSlicerAll: "Multi-fatiador (Anycubic/Orca/Bambu + Prusa)",
      slicerProfileNote: "Apenas valores de processo neutros (paredes, preenchimento, suporte) — confira temperatura e refrigeração no fatiador."
    },
    zh: {
      appBadge: "v3.13 • 离线PWA • 9套方案 • 3D-FEM",
      appBadgeDesktop: "v3.13 桌面版 • Rust 3D • 3D-FEM",
      btnDrillSvg: "1:1 钻孔模板 (.SVG)", btnSaveProj: "保存 (.JSON)", btnLoadProj: "导入", btnResetProj: "重置",
      lblScrewHead: "螺丝沉孔形式", optScrewCsk: "90° 沉头锥孔 (DIN 7997)", optScrewFlat: "平头/垫片平底孔 (DIN 9021)",
      lblExportOrient: "导出打印摆放方向", optExpFlat: "侧卧摆放 (X/Y最优强度)", optExp45: "45°斜立 (防层间断裂)", optExpUp: "墙板平贴热床 (免支撑)",
      projSaved: "项目已保存", projLoaded: "项目已载入", projReset: "已恢复默认设置", projInvalid: "无效的 JSON 项目文件",
      pre_sym: "B：对称仿生 300×205 (50 kg)", pre6: "E：X交叉拱 105×128 (20 kg)", pre7: "F：45°斜撑 240×240 (75 kg)", pre8: "G：桁架 Ø10通道 170×175 (35 kg)",
      pre9: "H：重型三角加强角 200×200 (85 kg)", pre10: "I：T型K形桁架 240×194 (65 kg)",
      optDesignB: "方案B：对称仿生 (2+1孔)", optDesignC: "方案C：3D拓扑叉骨", optDesignD: "方案D：紧凑 125×125",
      optDesignE: "方案E：X交叉拱 (105×128)", optDesignF: "方案F：重载45°斜撑 (240×240)", optDesignG: "方案G：肋片桁架 Ø10 (170×175)",
      optDesignH: "方案H：重型三角加强 200×200 (Ø14)", optDesignI: "方案I：T型翼缘K桁架 240×194 (4+4)",
      desBTitle: "B：对称仿生", desBSub: "2+1 • 50 mm", desCTitle: "C：3D拓扑", desCSub: "叉骨 • 2+2孔", desDTitle: "D：紧凑 1:1", desDSub: "开放内角 • 3+3",
      desETitle: "E：X交叉拱", desESub: "开放内角 • 3+3孔", desFTitle: "F：45°厚斜撑", desFSub: "实心1:1 • 2+2孔", desGTitle: "G：肋片桁架", desGSub: "Ø10批头孔 • 2+2",
      desHTitle: "H：重型三角", desHSub: "Ø14通道 • 3+2孔", desITitle: "I：T型K桁架", desISub: "T翼缘 • 4+4孔",
      lblWallScrewSym: "3× 墙面螺丝 Ø (对称 2+1)", lblShelfScrewSym: "3× 层板螺丝 Ø (对称 2+1)",
      holesValSym: "3× 墙 (2+1) / 3× 板", screwOverlaySym: "3× 墙 ({w}, 2+1) • 3× 板 ({s})",
      slicerTipSym: "对称仿生 ({mat})：内侧板面保持绝对平整（4 mm圆角过渡），竖直或45°切片无波纹。",
      slOrient45: "45°斜角 (消除90°层间弱面)", sl1Sub45: "斜向切片 + 树状支撑", slOrientUp: "墙板贴床 (注意Z层间强度)", sl1SubUp: "喷嘴+5–10°C，5–6圈壁厚",
      fiberNote45: " 纤维方向保护 (45°)：层间斜切L拐角，避免90°水平剥离断裂面。",
      fiberNoteUp: " 纤维方向提示：建议5–6圈壁厚、喷嘴+5–10°C、±45°陀螺填充（或切换45°斜立）。",
      lblWallScrewTough: "3× 墙面螺丝 Ø + Ø14", lblWallScrewTTruss: "4× 墙面螺丝 Ø (T翼缘 2+2)",
      lblShelfScrewTough: "2× 层板螺丝 Ø + Ø14", lblShelfScrewTTruss: "4× 层板螺丝 Ø (T翼缘 2+2)",
      holesValTough: "3× 墙 / 2× 板 (+Ø14)", holesValTTruss: "4× 墙 / 4× 板 (T型翼缘)",
      screwOverlayTough: "3× 墙 ({w}) • 2× 板 ({s}) • Ø14", screwOverlayTTruss: "4× 墙 ({w}) • 4× 板 ({s}, T翼缘)",
      slicerTipTough: "重型三角 ({mat})：全宽双镂空倒角三角支架，侧卧打印无需支撑，抗屈曲极强。",
      slicerTipTTruss: "T型K桁架 ({mat})：10 mm 中心腹板+40 mm 宽翼缘，4+4螺丝位完全避开中肋。",
      femModeSimple: "简洁模式", femModeAdv: "专家模式 / Advanced",
      femInfillPatLbl: "填充图案", femInfillPctLbl: "填充:", femWallsLbl: "壁厚:",
      femTempLbl: "环境温度:", femTempW: "冬季 0°C", femTempR: "室温 23°C", femTempS: "夏季 40°C", femTempH: "日照 50°C",
      btnUpdates: "检查更新", updTitle: "软件更新与发行说明 (EN)", updClose: "关闭",
      updAutoLbl: "启动时自动检查更新（可选开启）", updNotesLbl: "Release Notes (English / GitHub Releases):",
      updBtnCheck: "立即检查更新", updBtnInstall: "一键更新并重启", updBtnInstallPwa: "一键启用新版 PWA",
      updBtnGitHub: "打开 GitHub 发布页", updSecNote: "点击前保持纯离线 • HTTPS / Ed25519 签名验证",
      updStatOffline: "当前为纯离线模式 — 仅在点击或开启自动检查后联网。", updStatChecking: "正在从 GitHub 获取签名版本信息...",
      updStatUpToDate: "已是最新：当前 v{cur} 即为最新版本。", updStatAvail: "发现新版本 v{new}（当前 v{cur}）！",
      updStatSignedAvail: "已验证 Ed25519 签名，一键更新 v{new} 已就绪！", updStatPwaReady: "新版 Web/PWA 已就绪 — 点击即可一键启用！",
      updStatInstalling: "正在下载并校验更新包...",
      updStatRepoPrivate: "未找到公开 GitHub 版本（HTTP 404 — 仓库仍为私有或未联网）。",
      updStatErr: "检查更新失败（当前离线或无法连接 GitHub）。",
      lblSlicerProfile: "3MF 切片器配置（DEFLATE 压缩）",
      optSlicerUniv: "通用格式（默认 — 兼容所有切片器）",
      optSlicerAnycubic: "Anycubic Slicer Next / OrcaSlicer / Bambu Studio",
      optSlicerPrusa: "PrusaSlicer / SuperSlicer",
      optSlicerCura: "UltiMaker Cura（通用 + 建议说明）",
      optSlicerAll: "多切片器（Anycubic/Orca/Bambu + Prusa 组合）",
      slicerProfileNote: "仅包含中性工艺参数（壁厚、填充、支撑）— 请在切片器中核对材料温度、喷嘴与散热。"
    },
    ja: {
      appBadge: "v3.13 • オフラインPWA • 9デザイン • 3D-FEM",
      appBadgeDesktop: "v3.13 デスクトップ • Rust 3D • 3D-FEM",
      btnDrillSvg: "1:1 穴あけ型紙 (.SVG)", btnSaveProj: "保存 (.JSON)", btnLoadProj: "読込", btnResetProj: "リセット",
      lblScrewHead: "ネジ頭形状", optScrewCsk: "皿ネジ90° (DIN 7997)", optScrewFlat: "平座金 / ナベ頭 (DIN 9021)",
      lblExportOrient: "エクスポート造形向き", optExpFlat: "横置き (X/Y最適強)", optExp45: "45°斜め (層間剥離防止)", optExpUp: "壁板を下にフラット (サポート不要)",
      projSaved: "設定を保存しました", projLoaded: "設定を読み込みました", projReset: "初期値に戻しました", projInvalid: "無効なJSONファイルです",
      pre_sym: "B: 対称バイオニック 300×205 (50 kg)", pre6: "E: Xアーチ 105×128 (20 kg)", pre7: "F: 45°支柱 240×240 (75 kg)", pre8: "G: リブトラス Ø10 (35 kg)",
      pre9: "H: ヘビーガセット 200×200 (85 kg)", pre10: "I: T形Kトラス 240×194 (65 kg)",
      optDesignB: "案B：対称バイオニック (2+1穴)", optDesignC: "案C：3Dトポロジー", optDesignD: "案D：コンパクト 125×125",
      optDesignE: "案E：Xアーチ (105×128)", optDesignF: "案F：重量45°支柱 (240×240)", optDesignG: "案G：リブトラス Ø10 (170×175)",
      optDesignH: "案H：ヘビーガセット 200×200 (Ø14)", optDesignI: "案I：T形Kトラス 240×194 (4+4)",
      desBTitle: "B：対称型", desBSub: "2+1 • 50 mm", desCTitle: "C：トポロジー", desCSub: "Y字 • 2+2穴", desDTitle: "D：小型 1:1", desDSub: "解放角 • 3+3",
      desETitle: "E：Xアーチ 3D", desESub: "解放角 • 3+3穴", desFTitle: "F：45°支柱", desFSub: "高強度 1:1 • 2+2穴", desGTitle: "G：トラス 1:1", desGSub: "Ø10貫通 • 2+2穴",
      desHTitle: "H：ガセット", desHSub: "Ø14貫通 • 3+2穴", desITitle: "I：T形Kトラス", desISub: "Tフランジ • 4+4穴",
      lblWallScrewSym: "3× 壁ネジ Ø (対称 2+1)", lblShelfScrewSym: "3× 棚板ネジ Ø (対称 2+1)",
      holesValSym: "3× 壁 (2+1対称) / 3× 板", screwOverlaySym: "3× 壁 ({w}, 2+1) • 3× 板 ({s})",
      slicerTipSym: "対称バイオニック ({mat})：内面プレートは完全平面＋4 mmフィレットで縦置き・45°スライスでも段差波打ちを防止。",
      slOrient45: "45°斜め造形 (90°層間弱点回避)", sl1Sub45: "斜めスライス＋ツリーサポート", slOrientUp: "壁板を下にフラット (Z積層注意)", sl1SubUp: "ノズル+5–10°C・5–6壁",
      fiberNote45: " 繊維配向保護 (45°)：積層面が角の引張応力を斜めに横切り、層間剥離を防ぎます。",
      fiberNoteUp: " 繊維配向注意：5–6壁・ノズル+5–10°C・±45°ジャイロイドを推奨（または45°斜めを使用）。",
      lblWallScrewTough: "3× 壁ネジ Ø + Ø14貫通", lblWallScrewTTruss: "4× 壁ネジ Ø (Tフランジ)",
      lblShelfScrewTough: "2× 棚板ネジ Ø + Ø14", lblShelfScrewTTruss: "4× 棚板ネジ Ø (Tフランジ)",
      holesValTough: "3× 壁 / 2× 板 (+Ø14)", holesValTTruss: "4× 壁 / 4× 板 (Tフランジ)",
      screwOverlayTough: "3× 壁 ({w}) • 2× 板 ({s}) • Ø14", screwOverlayTTruss: "4× 壁 ({w}) • 4× 板 ({s}, T形)",
      slicerTipTough: "ヘビーガセット ({mat})：面取り付の全幅三角ブラケット。横置きでサポート不要。",
      slicerTipTTruss: "T形Kトラス ({mat})：10 mm中央ウェブ＋40 mm幅フランジの4+4ネジ配置。",
      femModeSimple: "シンプル", femModeAdv: "詳細 / エキスパート",
      femInfillPatLbl: "パターン", femInfillPctLbl: "充填率:", femWallsLbl: "壁:",
      femTempLbl: "環境温度:", femTempW: "冬 0°C", femTempR: "室温 23°C", femTempS: "夏 40°C", femTempH: "直射 50°C",
      btnUpdates: "アップデート", updTitle: "ソフトウェア更新・リリースノート (EN)", updClose: "閉じる",
      updAutoLbl: "起動時に自動で更新を確認する（オプトイン）", updNotesLbl: "Release Notes (English / GitHub Releases):",
      updBtnCheck: "更新を確認", updBtnInstall: "ワンクリック更新＆再起動", updBtnInstallPwa: "ワンクリックでPWAを更新",
      updBtnGitHub: "GitHubリリースを開く", updSecNote: "クリックまで完全オフライン • HTTPS / Ed25519 検証",
      updStatOffline: "オフライン動作中 — 更新ボタン押下時のみ通信します。", updStatChecking: "GitHubの署名付きリリースを確認中...",
      updStatUpToDate: "最新です：v{cur} が最新版です。", updStatAvail: "新しいバージョン v{new} が利用可能です（現在 v{cur}）！",
      updStatSignedAvail: "署名済みアップデート v{new} の準備完了（Ed25519検証済）！", updStatPwaReady: "新しいPWA版が待機中です — ワンクリックで適用可能！",
      updStatInstalling: "署名付き更新をダウンロード・検証中...",
      updStatRepoPrivate: "公開GitHubリリースが見つかりません（HTTP 404 — 非公開リポジトリまたはオフライン）。",
      updStatErr: "更新確認に失敗しました（オフラインまたは接続不可）。",
      lblSlicerProfile: "3MFスライサー設定（DEFLATE圧縮）",
      optSlicerUniv: "ユニバーサル（標準・全スライサー対応）",
      optSlicerAnycubic: "Anycubic Slicer Next / OrcaSlicer / Bambu Studio",
      optSlicerPrusa: "PrusaSlicer / SuperSlicer",
      optSlicerCura: "UltiMaker Cura（ユニバーサル＋注記）",
      optSlicerAll: "マルチスライサー（Anycubic/Orca/Bambu + Prusa）",
      slicerProfileNote: "中立プロセス値のみ（壁・充填・サポート）— 温度・ノズル・冷却はスライサーで確認してください。"
    }
  };
  for (const lk of Object.keys(I18N)) {
    Object.assign(I18N[lk], EXTRA_I18N[lk] || {});
  }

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

  function escapeXml(str) {
    return String(str).replace(/[&<>"']/g, c => (
      c === '&' ? '&amp;' : (c === '<' ? '&lt;' : (c === '>' ? '&gt;' : (c === '"' ? '&quot;' : '&apos;')))
    ));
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
    { id: 'pla',     name: 'PLA',              sigmaY: 54, E: 3100, creep: 0.40, rho: 1.24, hdt: 52,  ecFrac: 0.28, sigLongFrac: 0.18, epsBreak23: 2.5, epsCreepLim: 0.50, zFactor: 0.46, coldDrop: 0.28, color: [0.28, 0.52, 0.43], temp: '210 °C / 60 °C',  fan: '100 %',   nozzle: '0.4 / 0.6 mm Standard' },
    { id: 'plaplus', name: 'PLA+ / Tough PLA', sigmaY: 52, E: 2850, creep: 0.52, rho: 1.24, hdt: 56,  ecFrac: 0.36, sigLongFrac: 0.24, epsBreak23: 4.2, epsCreepLim: 0.65, zFactor: 0.50, coldDrop: 0.24, color: [0.26, 0.46, 0.64], temp: '215 °C / 60 °C',  fan: '90 %',    nozzle: '0.4 / 0.6 mm Standard' },
    { id: 'petg',    name: 'PETG ★',           sigmaY: 50, E: 2150, creep: 0.74, rho: 1.27, hdt: 72,  ecFrac: 0.48, sigLongFrac: 0.32, epsBreak23: 6.5, epsCreepLim: 0.90, zFactor: 0.62, coldDrop: 0.26, color: [0.17, 0.18, 0.20], temp: '240 °C / 80 °C',  fan: '25–35 %', nozzle: '0.4 / 0.6 mm Brass/Steel' },
    { id: 'asa',     name: 'ASA / ABS',        sigmaY: 46, E: 2250, creep: 0.79, rho: 1.07, hdt: 94,  ecFrac: 0.58, sigLongFrac: 0.38, epsBreak23: 6.0, epsCreepLim: 1.20, zFactor: 0.56, coldDrop: 0.12, color: [0.30, 0.31, 0.34], temp: '255 °C / 100 °C', fan: '10–25 %', nozzle: 'Enclosed Printer' },
    { id: 'petgcf',  name: 'PETG-CF (Carbon)', sigmaY: 66, E: 4800, creep: 0.86, rho: 1.30, hdt: 78,  ecFrac: 0.62, sigLongFrac: 0.42, epsBreak23: 2.0, epsCreepLim: 0.60, zFactor: 0.44, coldDrop: 0.22, color: [0.13, 0.14, 0.15], temp: '250 °C / 80 °C',  fan: '20–30 %', nozzle: 'Hardened Nozzle ≥ 0.4 mm' },
    { id: 'pc',      name: 'Polycarbonat (PC)',sigmaY: 70, E: 2450, creep: 0.89, rho: 1.20, hdt: 128, ecFrac: 0.72, sigLongFrac: 0.46, epsBreak23: 8.0, epsCreepLim: 1.20, zFactor: 0.58, coldDrop: 0.08, color: [0.38, 0.41, 0.46], temp: '275 °C / 110 °C', fan: '0–15 %',  nozzle: 'All-Metal + Enclosure' },
    { id: 'pacf',    name: 'PA6-CF / PA12-CF', sigmaY: 86, E: 6200, creep: 0.87, rho: 1.22, hdt: 145, ecFrac: 0.68, sigLongFrac: 0.48, epsBreak23: 2.6, epsCreepLim: 0.75, zFactor: 0.46, coldDrop: 0.15, color: [0.11, 0.12, 0.13], temp: '285 °C / 90 °C',  fan: '0–10 %',  nozzle: 'Hardened Nozzle + Dry!' }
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

  const LOAD_UNITS = {
    kg:     { factor: 1.0,        label: 'kg' },
    '10kg': { factor: 10.0,       label: '×10 kg' },
    kn:     { factor: 101.971621, label: 'kN' },
    n:      { factor: 0.10197162, label: 'N' },
    lbs:    { factor: 0.45359237, label: 'lbs' }
  };

  function formatKgCompact(kgVal) {
    if (!Number.isFinite(kgVal)) return '0';
    if (kgVal >= 100 || Math.abs(kgVal - Math.round(kgVal)) < 0.05) return String(Math.round(kgVal));
    return kgVal.toFixed(1);
  }

  function formatLoadDisplay(rawVal, unitId, kgVal) {
    const u = LOAD_UNITS[unitId] || LOAD_UNITS.kg;
    if (unitId === 'kg') return rawVal + ' kg';
    if (unitId === '10kg') return rawVal + ' ' + u.label + ' (' + Math.round(kgVal) + ' kg)';
    return rawVal + ' ' + u.label + ' (~' + formatKgCompact(kgVal) + ' kg)';
  }

  /** @param {string} raw @returns {DesignId} */
  function normalizeDesignType(raw) {
    return meshCore.normalizeDesignType(raw);
  }

  // =========================================================================
  // 3. PARAMETER COMPUTATION & STRICT INPUT CLAMPING
  // =========================================================================
  function computeBracketParams() {
    const shelfDepth = clampNum(document.getElementById('inpDepth').value, 100, 420, 300);
    const shelfLength = clampNum(document.getElementById('inpLength').value, 300, 2400, 1000);
    const loadRaw = clampNum(document.getElementById('inpLoad').value, 5, 250, 50);
    const selLoadUnitEl = document.getElementById('selLoadUnit');
    const rawUnit = selLoadUnitEl ? selLoadUnitEl.value : 'kg';
    const loadUnit = Object.prototype.hasOwnProperty.call(LOAD_UNITS, rawUnit) ? rawUnit : 'kg';
    const targetLoadKg = clampNum(loadRaw * LOAD_UNITS[loadUnit].factor, 0.5, 30000, 50);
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
    const rawHead = (document.getElementById('selScrewHead') || {}).value;
    const screwHead = rawHead === 'flat_washer' ? 'flat_washer' : 'countersink';
    const rawExpOrient = (document.getElementById('selExportOrient') || {}).value;
    const exportOrient = (rawExpOrient === 'flat' || rawExpOrient === 'tilted45') ? rawExpOrient : 'upright';
    const rawSlicerProf = (document.getElementById('selSlicerProfile') || {}).value;
    const slicerProfile = (meshCore.SLICER_PROFILE_IDS && meshCore.SLICER_PROFILE_IDS.indexOf(rawSlicerProf) >= 0) ? rawSlicerProf : 'universal';

    const boardMassKg = (shelfDepth / 1000) * (shelfLength / 1000) * (boardThick / 1000) * boardRho;
    const totalMassKg = targetLoadKg + boardMassKg;

    const L = Math.round(Math.max(100, shelfDepth));
    const designType = normalizeDesignType(selectedDesignType);
    const sizeScale = L / 300.0;

    const distFactor = bracketCount >= 3 ? 1.15 : 1.06;
    const forcePerBracketN = (totalMassKg * 9.81 / bracketCount) * distFactor;
    const momentNm = forcePerBracketN * ((shelfDepth * 0.54) / 1000.0);

    const loadScale = Math.max(0.85, Math.min(1.45, Math.pow(Math.max(6, momentNm) / 48.0, 0.22))) * beefPct;
    const baseB = Math.round(Math.max(22, Math.min(44, 30.0 * Math.pow(sizeScale, 0.55) * Math.pow(loadScale, 0.45))));
    const dimSpec = meshCore.DESIGN_SPECS[designType].computeDims(L, baseB, loadScale, sizeScale);
    const H = dimSpec.H;
    const B = dimSpec.B;
    const BFlange = dimSpec.BFlange;
    const TPlate = dimSpec.TPlate;
    const offsetZ = dimSpec.offsetZ;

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
    const femOptsNow = (typeof getFemOpts === 'function') ? getFemOpts() : null;
    const slicerParams = {
      wallCount: femOptsNow ? femOptsNow.walls : recWalls,
      infillPct: femOptsNow ? femOptsNow.infillPct : recInfill,
      infillPattern: femOptsNow ? femOptsNow.infillPattern : 'gyroid',
      layerHeightMm: femOptsNow ? femOptsNow.layerHeightMm : 0.20,
      lineWidthMm: femOptsNow ? femOptsNow.lineWidthMm : 0.42,
      topBotLayers: femOptsNow ? femOptsNow.topBotLayers : 5
    };

    const rawSupMode = (document.getElementById('selSupportInterface') || {}).value;
    const supportInterfaceMode = (rawSupMode === 'ironed_interface' || rawSupMode === 'petg_interface') ? rawSupMode : 'standard';

    return {
      shelfDepth, shelfLength, targetLoadKg, loadRaw, loadUnit, bracketCount,
      boardThick, boardRho, boardE, boardSigma, boardMatId, boardRgb: bmRef.rgb,
      boardMassKg, totalMassKg, boardSagMm, sigmaBoardMpa, clearSpanMm,
      L, H, B, BFlange, designType, sideMode, mirrorZ, offsetZ, TPlate, sizeScale, loadScale,
      forcePerBracketN, momentNm, distFactor, wallScrewD, shelfScrewD, screwHead, exportOrient,
      slicerProfile, supportInterfaceMode, slicerParams,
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

    const dtEval = normalizeDesignType(p.designType);
    const archProps = meshCore.DESIGN_SPECS[dtEval].computeArchProps(p, wallThickMm, infillFrac);
    const areaArchFull = archProps.areaArchFull;
    const etaArch = archProps.etaArch;
    const hLeverMm = archProps.hLeverMm;
    const archLenMm = archProps.archLenMm;
    const iMinArchMm4 = archProps.iMinArchMm4;

    const areaStrapNet = ((p.BFlange || p.B) - 2.0 * (p.shelfScrewD + 1.0)) * p.TPlate;
    const fOpts = typeof getFemOpts === 'function' ? getFemOpts() : { tempC: 23, infillPattern: 'gyroid', infillPct: 35, walls: 4, lineWidthMm: 0.42, layerHeightMm: 0.20, topBotLayers: 5, printQuality: 'std', orientation: 'flat', loadDuration: 'long' };
    const wallThickMmAct = fOpts.walls * fOpts.lineWidthMm;
    const infFracAct = clampNum(fOpts.infillPct, 0, 100, 35) / 100.0;
    const etaStrap = Math.min(0.96, (2 * wallThickMmAct / p.TPlate) + 0.6 * infFracAct * 0.45);
    const ratioToDurLong = 1.0 / Math.max(0.18, 0.85); // Normalize SF 2.5 / 1.65 vs FEM thermal allowances

    return FILAMENTS.map(mat => {
      const matOpts = Object.assign({}, fOpts, {
        matId: mat.id,
        matE: mat.E,
        matSigmaY: mat.sigmaY,
        hdt: mat.hdt,
        ecFrac: mat.ecFrac,
        sigLongFrac: mat.sigLongFrac,
        epsBreak23: mat.epsBreak23,
        epsCreepLim: mat.epsCreepLim,
        zFactor: mat.zFactor,
        coldDrop: mat.coldDrop
      });
      const stLong = meshCore.computeThermalMaterialState(matOpts, fOpts.tempC);
      const stShort = meshCore.computeThermalMaterialState(Object.assign({}, matOpts, { loadDuration: 'short' }), fOpts.tempC);
      const isUp = fOpts.orientation === 'upright';
      // When printed upright on wall flange, bending strap tension pulls directly across Z layers!
      const sigmaTensLong = isUp ? Math.min(stLong.xtAllow, stLong.ztAllow * 1.15) : stLong.xtAllow;
      const sigmaTensShort = (isUp ? Math.min(stShort.xtAllow, stShort.ztAllow * 1.15) : stShort.xtAllow) * ratioToDurLong * 1.15;

      const fTensLong = areaStrapNet * etaStrap * sigmaTensLong;
      const fCompLong = areaArchFull * etaArch * stLong.xcAllow * 0.72;
      const mStressLong = Math.min(fTensLong, fCompLong) * hLeverMm;

      const mStressShort = Math.min(areaStrapNet * etaStrap * sigmaTensShort, areaArchFull * etaArch * stShort.xcAllow * 0.85) * hLeverMm;

      const lEff = 0.65 * archLenMm;
      const fCritBuckle = (Math.PI * Math.PI * stLong.eShell * iMinArchMm4) / (lEff * lEff);
      const mBuckleSafe = (fCritBuckle / 2.6) * hLeverMm * 0.74;

      const safeMoment = Math.min(mStressLong, mBuckleSafe);
      const shortMoment = Math.min(mStressShort, mBuckleSafe * 1.65);

      const eccMm = p.shelfDepth * 0.54;
      const safeTotKg = ((safeMoment / eccMm) * p.bracketCount / p.distFactor) / 9.81;
      const shortTotKg = ((shortMoment / eccMm) * p.bracketCount / p.distFactor) / 9.81;

      const safePayloadKg = Math.max(0, Math.round(safeTotKg - p.boardMassKg));
      const shortPayloadKg = Math.max(safePayloadKg, Math.round(shortTotKg - p.boardMassKg));

      const tipDeflMm = (p.forcePerBracketN * Math.pow(p.L, 3)) / (3.0 * Math.max(40.0, stLong.eShell) * (p.B * Math.pow(hLeverMm * 0.38, 3) / 12.0));

      const gPerBracket = Math.round((shellVol + Math.max(0, volCm3 - shellVol) * infFracAct + 5.5) * mat.rho);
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
  const overlayCanvas = document.getElementById('femOverlayCanvas');
  const overlayCtx = overlayCanvas ? overlayCanvas.getContext('2d') : null;
  const fsSrc = `
    precision mediump float;
    varying vec3 vNrm, vWorldPos, vColor;
    uniform vec3 uColor, uCamPos;
    uniform float uUseVCol, uAlpha;
    vec3 acesFilm(vec3 x) {
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }
    void main() {
      vec3 N = normalize(vNrm);
      vec3 V = normalize(uCamPos - vWorldPos);
      vec3 upRef = abs(V.y) > 0.98 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
      vec3 camR = normalize(cross(upRef, V));
      vec3 camU = normalize(cross(V, camR));
      // Studio 3-point lighting: warm key + cool sky fill + subtle rim bounce
      vec3 L1 = normalize(V * 0.68 + camR * 0.42 + camU * 0.60);
      vec3 L2 = normalize(V * 0.50 - camR * 0.72 + camU * 0.28);
      vec3 L3 = normalize(-V * 0.68 + camU * 0.62);
      float d1 = max(dot(N, L1), 0.0);
      float d2 = max(dot(N, L2), 0.0);
      float d3 = max(dot(N, L3), 0.0);
      vec3 H1 = normalize(L1 + V);
      float specTight = pow(max(dot(N, H1), 0.0), 64.0);
      float specSoft = pow(max(dot(N, H1), 0.0), 14.0);
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);
      float hemi = N.y * 0.5 + 0.5;
      vec3 ambCol = mix(vec3(0.18, 0.17, 0.16), vec3(0.32, 0.34, 0.38), hemi);
      vec3 baseCol = mix(uColor, vColor, uUseVCol);
      vec3 lit = baseCol * (ambCol + vec3(1.04, 0.99, 0.93) * (0.64 * d1) + vec3(0.84, 0.92, 1.04) * (0.28 * d2) + vec3(0.95) * (0.14 * d3));
      lit += vec3(1.00, 0.97, 0.92) * (0.22 * specTight + 0.06 * specSoft);
      lit += vec3(0.88, 0.94, 1.00) * (fresnel * 0.18);
      vec3 finalCol = mix(acesFilm(lit * 1.08), lit, uUseVCol * 0.85);
      gl_FragColor = vec4(finalCol, uAlpha);
    }
  `;

  function mkShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }

  let prog = null, locPos = -1, locNrm = -1, locCol = -1, uProj = null, uView = null, uModel = null, uColor = null, uCamPos = null, uUseVCol = null, uAlpha = null;
  let bracketVboL = null, bracketVboR = null, stressVboL = null, stressVboR = null, boxVbo = null;
  let coneVbo = null, cylVbo = null, octaVbo = null;
  let bracketVertCount = 0, stressVertCount = 0, coneVertCount = 0, cylVertCount = 0, octaVertCount = 0;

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
    uAlpha = gl.getUniformLocation(prog, 'uAlpha');

    bracketVboL = gl.createBuffer();
    bracketVboR = gl.createBuffer();
    stressVboL = gl.createBuffer();
    stressVboR = gl.createBuffer();
    boxVbo = gl.createBuffer();
    coneVbo = gl.createBuffer();
    cylVbo = gl.createBuffer();
    octaVbo = gl.createBuffer();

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

    (function initFemPrimitives() {
      const pushTri = (out, a, b, c) => {
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const l = Math.hypot(nx, ny, nz) || 1;
        nx /= l; ny /= l; nz /= l;
        out.push(
          a[0], a[1], a[2], nx, ny, nz, 1, 1, 1,
          b[0], b[1], b[2], nx, ny, nz, 1, 1, 1,
          c[0], c[1], c[2], nx, ny, nz, 1, 1, 1
        );
      };
      const SEGS = 12, R = 0.5;
      const coneData = [], cylData = [];
      for (let i = 0; i < SEGS; i++) {
        const a0 = (i / SEGS) * Math.PI * 2;
        const a1 = ((i + 1) / SEGS) * Math.PI * 2;
        const x0 = Math.cos(a0) * R, z0 = Math.sin(a0) * R;
        const x1 = Math.cos(a1) * R, z1 = Math.sin(a1) * R;
        pushTri(coneData, [x0, 0, z0], [x1, 0, z1], [0, 1, 0]);
        pushTri(coneData, [0, 0, 0], [x1, 0, z1], [x0, 0, z0]);

        pushTri(cylData, [x0, 0, z0], [x1, 0, z1], [x1, 1, z1]);
        pushTri(cylData, [x0, 0, z0], [x1, 1, z1], [x0, 1, z0]);
        pushTri(cylData, [0, 1, 0], [x0, 1, z0], [x1, 1, z1]);
        pushTri(cylData, [0, 0, 0], [x1, 0, z1], [x0, 0, z0]);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, coneVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(coneData), gl.STATIC_DRAW);
      coneVertCount = coneData.length / 9;

      gl.bindBuffer(gl.ARRAY_BUFFER, cylVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cylData), gl.STATIC_DRAW);
      cylVertCount = cylData.length / 9;

      const octData = [];
      const top = [0, R, 0], bot = [0, -R, 0];
      const eq = [[R, 0, 0], [0, 0, R], [-R, 0, 0], [0, 0, -R]];
      for (let i = 0; i < 4; i++) {
        const p0 = eq[i], p1 = eq[(i + 1) % 4];
        pushTri(octData, p0, p1, top);
        pushTri(octData, p1, p0, bot);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, octaVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(octData), gl.STATIC_DRAW);
      octaVertCount = octData.length / 9;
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

  function scalarToRgb(val, limitVal, scaleMax, isSfMode) {
    if (isSfMode) {
      if (val < 1.0) return [0.92, 0.08, 0.62]; // Magenta overload SF < 1.0
      const t = Math.max(0.0, Math.min(1.0, (val - 1.0) / Math.max(0.5, scaleMax - 1.0)));
      const sfStops = [
        [0.00, 0.86, 0.15, 0.15], // SF 1.0 Red
        [0.15, 0.98, 0.45, 0.09], // Orange
        [0.32, 0.92, 0.70, 0.03], // Yellow
        [0.50, 0.52, 0.80, 0.09], // Lime
        [0.68, 0.06, 0.73, 0.51], // Emerald
        [0.84, 0.02, 0.71, 0.83], // Cyan
        [1.00, 0.05, 0.18, 0.51]  // Deep Blue
      ];
      for (let s = 0; s < sfStops.length - 1; s++) {
        const a = sfStops[s], b = sfStops[s + 1];
        if (t <= b[0]) {
          const f = (t - a[0]) / (b[0] - a[0]);
          return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f];
        }
      }
      return [0.05, 0.18, 0.51];
    }

    if (limitVal > 0 && val > limitVal) return [0.92, 0.08, 0.62]; // Magenta > 100% Limit!
    const t = Math.max(0.0, Math.min(1.0, val / Math.max(1e-4, scaleMax)));
    const stops = [
      [0.00, 0.05, 0.18, 0.51], // Deep Navy Blue (#0c2d83)
      [0.15, 0.11, 0.42, 0.88], // Royal Blue (#1d6ce0)
      [0.30, 0.02, 0.71, 0.83], // Cyan (#06b6d4)
      [0.45, 0.06, 0.73, 0.51], // Emerald Green (#10b981)
      [0.60, 0.52, 0.80, 0.09], // Lime (#84cc16)
      [0.75, 0.92, 0.70, 0.03], // Yellow (#eab308)
      [0.88, 0.98, 0.45, 0.09], // Orange (#f97316)
      [1.00, 0.86, 0.15, 0.15]  // Red (#dc2626)
    ];
    for (let s = 0; s < stops.length - 1; s++) {
      const a = stops[s], b = stops[s + 1];
      if (t <= b[0]) {
        const f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
        return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f];
      }
    }
    return [0.86, 0.15, 0.15];
  }

  function getActiveFemFieldData(res, p) {
    const field = (document.getElementById('selFemField') || {}).value || 'tsai_wu';
    const scaleMode = (document.getElementById('selFemScale') || {}).value || 'limit';
    const noSingEl = document.getElementById('chkFemNoSing');
    const noSing = noSingEl ? noSingEl.checked : true;
    const lim = res.limits || { xtAllow: res.sigmaLimitMpa || 16, ztAllow: 10, epsAllowPct: 0.9, epsBreakPct: 6.0 };
    const pk = noSing ? (res.peaksStruct || {}) : (res.peaksRaw || {});
    const vDisp = res.vDisp;
    const nv = vDisp ? (vDisp.length / 3) : 0;

    let rawArr, limitVal, peakVal, unit, title, isSf = false, dec = 1;
    if (field === 'sigma1') {
      rawArr = res.vSig1 || res.vStress;
      limitVal = lim.xtAllow;
      peakVal = pk.sig1 !== undefined ? pk.sig1 : res.sigmaMaxMpa;
      unit = ' MPa';
      title = '1. Hauptspannung σ₁';
    } else if (field === 'sigma_z') {
      rawArr = res.vSigLayer || res.vStress;
      limitVal = lim.ztAllow;
      peakVal = pk.sigLayer !== undefined ? pk.sigLayer : res.sigmaMaxMpa * 0.5;
      unit = ' MPa';
      title = 'Schicht-Zug σ_Layer';
    } else if (field === 'eps1') {
      rawArr = res.vEps1Pct || res.vStress;
      limitVal = lim.epsAllowPct;
      peakVal = pk.eps1Pct !== undefined ? pk.eps1Pct : 0.2;
      unit = ' %';
      title = '1. Hauptdehnung ε₁';
      dec = 2;
    } else if (field === 'vm') {
      rawArr = res.vVm || res.vStress;
      limitVal = lim.xtAllow;
      peakVal = pk.vm !== undefined ? pk.vm : res.sigmaMaxMpa;
      unit = ' MPa';
      title = 'Von-Mises σ_v';
    } else if (field === 'disp') {
      rawArr = new Float32Array(nv);
      for (let v = 0; v < nv; v++) {
        rawArr[v] = Math.hypot(vDisp[v * 3], vDisp[v * 3 + 1], vDisp[v * 3 + 2]);
      }
      limitVal = Math.max(1.5, ((p && p.L) || 300) / 100.0);
      peakVal = res.maxDispMm || 0.2;
      unit = ' mm';
      title = 'Verschiebung u';
      dec = 2;
    } else if (field === 'sf') {
      rawArr = new Float32Array(nv);
      const vTw = res.vTw, vS1 = res.vSig1, vLy = res.vSigLayer, vEp = res.vEps1Pct;
      for (let v = 0; v < nv; v++) {
        const sTw = 1.0 / Math.max(0.05, vTw ? vTw[v] : 0.1);
        const s1 = lim.xtAllow / Math.max(0.05, vS1 ? vS1[v] : 0.1);
        const sL = lim.ztAllow / Math.max(0.05, vLy ? vLy[v] : 0.1);
        const sE = lim.epsAllowPct / Math.max(0.01, vEp ? vEp[v] : 0.01);
        rawArr[v] = Math.min(10.0, Math.min(sTw, s1, sL, sE));
      }
      const fs = noSing ? (res.failStruct || {}) : (res.failRaw || {});
      limitVal = 1.0;
      peakVal = fs.sf !== undefined ? fs.sf : res.safetyFactor;
      unit = '';
      title = 'Sicherheitsfaktor SF';
      isSf = true;
      dec = 2;
    } else {
      rawArr = res.vTw || res.vStress;
      limitVal = 1.0;
      peakVal = pk.tw !== undefined ? pk.tw : 0.5;
      unit = '';
      title = 'Tsai-Wu / FDM-Index';
      dec = 2;
    }

    const scaleMax = isSf
      ? 4.0
      : (scaleMode === 'auto' ? Math.max(peakVal * 1.12, limitVal * 0.06) : limitVal);

    return { arr: rawArr, limitVal, peakVal, scaleMax, unit, title, isSf, noSing, scaleMode, dec };
  }

  function rebuildStressVbos() {
    if (!gl || !lastMeshL || !lastMeshR || !lastFemResult || !currentParams) return;
    const exag = clampNum(document.getElementById('inpFemExag').value, 1, 20, 5);
    const { vDisp, vBcRing } = lastFemResult;
    const fd = getActiveFemFieldData(lastFemResult, currentParams);
    const bf = currentParams.BFlange || currentParams.B || 42;

    const vCol = new Float32Array(lastMeshL.nv * 3);
    for (let v = 0; v < lastMeshL.nv; v++) {
      let val = fd.arr[v];
      if (fd.noSing && vBcRing && vBcRing[v]) {
        val = fd.isSf ? Math.max(val, fd.peakVal) : Math.min(val, fd.peakVal);
      }
      const rgb = scalarToRgb(val, fd.limitVal, fd.scaleMax, fd.isSf);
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
      const bfCam = p.BFlange || p.B || 50;
      const xMidCam = isPair ? (bfCam + 12) : bMid;
      if (p.exportOrient === 'tilted45') {
        return [xMidCam, Math.max(p.L, p.H) * 0.32, -(p.L + p.H) * 0.34];
      }
      if (p.exportOrient === 'upright') {
        return [xMidCam, p.L * 0.42, -p.H * 0.45];
      }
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
      const distMult = viewMode === 'stress' ? 1.72 : 1.48;
      if (p.sideMode === 'right') {
        camYaw = Math.PI - 0.54; camPitch = -0.14; camDist = Math.max(255, p.L * distMult);
      } else if (p.sideMode === 'pair') {
        camYaw = 0.96; camPitch = -0.13; camDist = Math.max(340, p.L * (distMult + 0.24));
      } else {
        camYaw = 0.54; camPitch = -0.14; camDist = Math.max(255, p.L * distMult);
      }
    } else if (viewMode === 'assembly') {
      camYaw = 0.58; camPitch = -0.16; camDist = Math.max(580, p.shelfLength * 0.98);
    } else {
      if (p.exportOrient === 'tilted45') {
        camYaw = 1.15; camPitch = 0.36; camDist = Math.max(360, (p.L + p.H) * (p.sideMode === 'pair' ? 1.25 : 1.05));
      } else if (p.exportOrient === 'upright') {
        camYaw = 1.15; camPitch = 0.34; camDist = Math.max(340, Math.max(p.L, p.H) * (p.sideMode === 'pair' ? 2.1 : 1.85));
      } else {
        camYaw = 0.48; camPitch = 0.72; camDist = Math.max(280, p.L * (p.sideMode === 'pair' ? 1.88 : 1.65));
      }
    }
    drawScene();
  }

  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('dblclick', resetCamera);
  canvas.addEventListener('pointerdown', e => {
    const preset = getCadNavPreset(appSettings.navPreset);
    const mode = preset.resolveDrag(e.button, e.shiftKey, e.ctrlKey || e.metaKey, e.altKey);
    dragMode = mode === 'none' ? null : mode;
    lx = e.clientX; ly = e.clientY;
    if (dragMode) canvas.setPointerCapture(e.pointerId);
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
    } else if (dragMode === 'zoom') {
      const factor = Math.exp(dy * 0.008);
      camDist = Math.max(35, Math.min(2800, camDist * factor));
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
  function mat4Orient(p0, p1, r) {
    const vx = p1[0] - p0[0], vy = p1[1] - p0[1], vz = p1[2] - p0[2];
    const len = Math.hypot(vx, vy, vz) || 1;
    const dx = vx / len, dy = vy / len, dz = vz / len;
    const ux = Math.abs(dy) < 0.9 ? 0 : 1, uy = Math.abs(dy) < 0.9 ? 1 : 0, uz = 0;
    let rx = uy * dz - uz * dy, ry = uz * dx - ux * dz, rz = ux * dy - uy * dx;
    const rl = Math.hypot(rx, ry, rz) || 1;
    rx /= rl; ry /= rl; rz /= rl;
    const fx = dy * rz - dz * ry, fy = dz * rx - dx * rz, fz = dx * ry - dy * rx;
    return new Float32Array([
      rx * r, ry * r, rz * r, 0,
      dx * len, dy * len, dz * len, 0,
      fx * r, fy * r, fz * r, 0,
      p0[0], p0[1], p0[2], 1
    ]);
  }
  function project3D(x, y, z, proj, view, cw, ch) {
    const vx = view[0] * x + view[4] * y + view[8] * z + view[12];
    const vy = view[1] * x + view[5] * y + view[9] * z + view[13];
    const vz = view[2] * x + view[6] * y + view[10] * z + view[14];
    const vw = view[3] * x + view[7] * y + view[11] * z + view[15];
    const cx = proj[0] * vx + proj[4] * vy + proj[8] * vz + proj[12] * vw;
    const cy = proj[1] * vx + proj[5] * vy + proj[9] * vz + proj[13] * vw;
    const cwClip = proj[3] * vx + proj[7] * vy + proj[11] * vz + proj[15] * vw;
    if (cwClip <= 0.1) return { sx: 0, sy: 0, visible: false };
    const ndcX = cx / cwClip, ndcY = cy / cwClip;
    return {
      sx: (ndcX * 0.5 + 0.5) * cw,
      sy: (0.5 - ndcY * 0.5) * ch,
      visible: ndcX >= -1.15 && ndcX <= 1.15 && ndcY >= -1.15 && ndcY <= 1.15
    };
  }
  function getFailModeLabel(res, noSing) {
    const fs = noSing ? (res.failStruct || {}) : (res.failRaw || {});
    const mode = fs.mode || 'none';
    if (mode === 'strain_break') return tr('failStrainBreak');
    if (mode === 'delamination') return tr('failDelam');
    if (mode === 'tensile') return tr('failTensile');
    if (mode === 'thermal_creep') return tr('failThermal');
    if (mode === 'strain_creep') return tr('failStrainCreep');
    return tr('failTsaiWu');
  }
  function drawFemSymbols(p, res, zOffset, mirrorZ, showBCs, noSing) {
    const sym = res.symbols || {};
    const L = sym.L || p.L;
    const H = sym.H || p.H;
    const bf = sym.BFlange || p.BFlange || p.B || 42;
    const compTopY = sym.compTopY || H * 0.55;
    const holes = sym.wallHoles || [[H * 0.8, bf * 0.5], [H * 0.12, bf * 0.5]];
    const sc = Math.max(0.65, Math.min(1.4, L / 260.0));
    const mapZ = z => (mirrorZ ? (bf - z) : z) + zOffset;

    gl.uniform1f(uUseVCol, 0.0);
    gl.uniform1f(uAlpha, 1.0);

    const anchors = {};
    if (showBCs) {
      const fixCol = [0.06, 0.73, 0.50];
      const darkGreen = [0.03, 0.45, 0.30];
      for (let i = 0; i < holes.length; i++) {
        const yh = holes[i][0], zh = mapZ(holes[i][1]);
        bindVbo(coneVbo);
        gl.uniform3fv(uColor, fixCol);
        gl.uniformMatrix4fv(uModel, false, mat4Orient([-13 * sc, yh, zh], [0.5, yh, zh], 11.5 * sc));
        gl.drawArrays(gl.TRIANGLES, 0, coneVertCount);

        bindVbo(boxVbo);
        gl.uniform3fv(uColor, darkGreen);
        gl.uniformMatrix4fv(uModel, false, mat4ST(2.4 * sc, 13 * sc, 13 * sc, -15.4 * sc, yh - 6.5 * sc, zh - 6.5 * sc));
        gl.drawArrays(gl.TRIANGLES, 0, 36);

        bindVbo(cylVbo);
        gl.uniform3fv(uColor, fixCol);
        gl.uniformMatrix4fv(uModel, false, mat4Orient([-1.2 * sc, yh, zh], [1.2 * sc, yh, zh], 8.5 * sc));
        gl.drawArrays(gl.TRIANGLES, 0, cylVertCount);
      }
      anchors.fest = [-15 * sc, holes[0][0], mapZ(holes[0][1])];

      const rollCol = [0.15, 0.44, 0.94];
      const rollPts = [
        [compTopY * 0.34, mapZ(bf * 0.28)],
        [compTopY * 0.50, mapZ(bf * 0.68)]
      ];
      for (let i = 0; i < rollPts.length; i++) {
        const yr = rollPts[i][0], zr = rollPts[i][1];
        bindVbo(coneVbo);
        gl.uniform3fv(uColor, rollCol);
        gl.uniformMatrix4fv(uModel, false, mat4Orient([-9.5 * sc, yr, zr], [0.2, yr, zr], 9.0 * sc));
        gl.drawArrays(gl.TRIANGLES, 0, coneVertCount);

        bindVbo(cylVbo);
        for (const dyOff of [-2.8 * sc, 2.8 * sc]) {
          gl.uniformMatrix4fv(uModel, false, mat4Orient([-11.5 * sc, yr + dyOff, zr - 5 * sc], [-11.5 * sc, yr + dyOff, zr + 5 * sc], 2.5 * sc));
          gl.drawArrays(gl.TRIANGLES, 0, cylVertCount);
        }
        bindVbo(boxVbo);
        gl.uniform3fv(uColor, [0.09, 0.26, 0.65]);
        gl.uniformMatrix4fv(uModel, false, mat4ST(1.8 * sc, 11 * sc, 11 * sc, -14.8 * sc, yr - 5.5 * sc, zr - 5.5 * sc));
        gl.drawArrays(gl.TRIANGLES, 0, 36);
      }
      anchors.los = [-14 * sc, rollPts[0][0], rollPts[0][1]];

      const loadPos = sym.loadPos || 'uniform';
      const sMinX = sym.shelfMinX || 0;
      const sSpan = Math.max(20, L - sMinX);
      const zArrow = mapZ(bf * 0.5);
      for (let i = 0; i < 5; i++) {
        const t = 0.08 + 0.84 * (i / 4.0);
        const ax = sMinX + t * sSpan;
        let fac = 1.0;
        if (loadPos === 'front') fac = 0.45 + 1.05 * t * t;
        else if (loadPos === 'edge') fac = t >= 0.72 ? 1.55 : 0.30;
        const hArr = (20.0 + 18.0 * fac) * sc;
        const headLen = 9.0 * sc;
        gl.uniform3fv(uColor, [0.96, 0.34, 0.10]);
        bindVbo(cylVbo);
        gl.uniformMatrix4fv(uModel, false, mat4Orient([ax, H + hArr, zArrow], [ax, H + headLen, zArrow], 3.2 * sc));
        gl.drawArrays(gl.TRIANGLES, 0, cylVertCount);
        bindVbo(coneVbo);
        gl.uniformMatrix4fv(uModel, false, mat4Orient([ax, H + headLen, zArrow], [ax, H + 0.8, zArrow], 7.8 * sc));
        gl.drawArrays(gl.TRIANGLES, 0, coneVertCount);
      }
      const xMainArr = sMinX + (loadPos === 'edge' ? 0.88 : (loadPos === 'front' ? 0.72 : 0.50)) * sSpan;
      anchors.force = [xMainArr, H + 34 * sc, zArrow];

      const isUp = (sym.orientation || 'flat') === 'upright';
      const zx0 = L * 0.56, zy0 = H * 0.38, zz0 = zOffset + bf + 12 * sc;
      const zLen = 28 * sc;
      const zp1 = isUp ? [zx0, zy0 + zLen, zz0] : [zx0, zy0, zz0 + zLen];
      const zpTip = isUp ? [zx0, zy0 + zLen + 9 * sc, zz0] : [zx0, zy0, zz0 + zLen + 9 * sc];
      gl.uniform3fv(uColor, [0.55, 0.36, 0.96]);
      bindVbo(cylVbo);
      gl.uniformMatrix4fv(uModel, false, mat4Orient([zx0, zy0, zz0], zp1, 3.0 * sc));
      gl.drawArrays(gl.TRIANGLES, 0, cylVertCount);
      for (const frac of [0.15, 0.35, 0.55]) {
        const pa = [zx0 + (zp1[0] - zx0) * frac, zy0 + (zp1[1] - zy0) * frac, zz0 + (zp1[2] - zz0) * frac];
        const pb = [zx0 + (zp1[0] - zx0) * (frac + 0.07), zy0 + (zp1[1] - zy0) * (frac + 0.07), zz0 + (zp1[2] - zz0) * (frac + 0.07)];
        gl.uniformMatrix4fv(uModel, false, mat4Orient(pa, pb, 7.2 * sc));
        gl.drawArrays(gl.TRIANGLES, 0, cylVertCount);
      }
      bindVbo(coneVbo);
      gl.uniformMatrix4fv(uModel, false, mat4Orient(zp1, zpTip, 7.5 * sc));
      gl.drawArrays(gl.TRIANGLES, 0, coneVertCount);
      anchors.printZ = zpTip;
    }

    const exag = clampNum(document.getElementById('inpFemExag').value, 1, 20, 5);
    const fs = noSing ? (res.failStruct || {}) : (res.failRaw || {});
    const hs = noSing ? res.hotspot : (res.hotspotRaw || res.hotspot);
    const hd = noSing ? res.hotspotDisp : (res.hotspotRawDisp || res.hotspotDisp);
    const hx = hs[0] + exag * hd[0], hy = hs[1] + exag * hd[1], hz = mapZ(hs[2] + exag * hd[2]);
    const mSz = Math.max(8.0, L * 0.044);

    if (fs.failed) {
      bindVbo(octaVbo);
      gl.uniform3fv(uColor, [0.98, 0.06, 0.56]);
      gl.uniformMatrix4fv(uModel, false, mat4ST(mSz * 1.45, mSz * 1.45, mSz * 1.45, hx, hy, hz));
      gl.drawArrays(gl.TRIANGLES, 0, octaVertCount);
      bindVbo(cylVbo);
      gl.uniform3fv(uColor, [1.0, 0.12, 0.25]);
      gl.uniformMatrix4fv(uModel, false, mat4Orient([hx - mSz * 1.2, hy, hz], [hx + mSz * 1.2, hy, hz], mSz * 0.14));
      gl.drawArrays(gl.TRIANGLES, 0, cylVertCount);
      gl.uniformMatrix4fv(uModel, false, mat4Orient([hx, hy - mSz * 1.2, hz], [hx, hy + mSz * 1.2, hz], mSz * 0.14));
      gl.drawArrays(gl.TRIANGLES, 0, cylVertCount);
    } else {
      bindVbo(octaVbo);
      gl.uniform3fv(uColor, [1.0, 0.22, 0.18]);
      gl.uniformMatrix4fv(uModel, false, mat4ST(mSz, mSz, mSz, hx, hy, hz));
      gl.drawArrays(gl.TRIANGLES, 0, octaVertCount);
    }
    anchors.hot = [hx, hy, hz];
    anchors.failed = Boolean(fs.failed);
    anchors.totalLoadN = sym.totalLoadN || res.totalLoadN || 0;
    return anchors;
  }

  function drawFemOverlay2D(projMat, viewMat, res, anchors) {
    if (!overlayCanvas || !overlayCtx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.max(10, canvas.clientWidth);
    const ch = Math.max(10, canvas.clientHeight);
    const pw = Math.floor(cw * dpr), ph = Math.floor(ch * dpr);
    if (overlayCanvas.width !== pw || overlayCanvas.height !== ph) {
      overlayCanvas.width = pw;
      overlayCanvas.height = ph;
    }
    overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    overlayCtx.clearRect(0, 0, cw, ch);
    if (!res || !anchors) return;

    const rRect = (x, y, rw, rh, rad) => {
      if (typeof overlayCtx.roundRect === 'function') {
        overlayCtx.roundRect(x, y, rw, rh, rad);
      } else {
        overlayCtx.rect(x, y, rw, rh);
      }
    };

    const drawTag = (pt, text, bg, borderCol, offX, offY) => {
      if (!pt) return;
      const pr = project3D(pt[0], pt[1], pt[2], projMat, viewMat, cw, ch);
      if (!pr.visible) return;
      overlayCtx.font = '600 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      const padX = 6, bw = overlayCtx.measureText(text).width + padX * 2, bh = 18;
      const maxBx = cw - bw - 118;
      const maxBy = ch - bh - 92;
      const minBy = (pr.sx + offX - bw * 0.5) < 265 ? 58 : 8;
      const bx = Math.max(8, Math.min(maxBx, pr.sx + offX - bw * 0.5));
      const by = Math.max(minBy, Math.min(maxBy, pr.sy + offY - bh * 0.5));
      overlayCtx.strokeStyle = borderCol;
      overlayCtx.lineWidth = 1.3;
      overlayCtx.beginPath();
      overlayCtx.moveTo(pr.sx, pr.sy);
      overlayCtx.lineTo(bx + bw * 0.5, by + bh * 0.5);
      overlayCtx.stroke();

      overlayCtx.fillStyle = bg;
      overlayCtx.beginPath();
      rRect(bx, by, bw, bh, 4);
      overlayCtx.fill();
      overlayCtx.stroke();
      overlayCtx.fillStyle = '#ffffff';
      overlayCtx.textBaseline = 'middle';
      overlayCtx.fillText(text, bx + padX, by + bh * 0.5 + 0.5);
    };

    if (anchors.fest) drawTag(anchors.fest, 'Festlager u=0', 'rgba(6, 95, 70, 0.92)', '#10b981', -18, -24);
    if (anchors.los) drawTag(anchors.los, 'Loslager u_x=0', 'rgba(30, 58, 138, 0.92)', '#3b82f6', -14, -22);
    if (anchors.force) drawTag(anchors.force, 'F = ' + Math.round(anchors.totalLoadN) + ' N', 'rgba(154, 52, 18, 0.92)', '#f97316', 10, -24);
    if (anchors.printZ) drawTag(anchors.printZ, 'Z-Druck', 'rgba(91, 33, 182, 0.92)', '#8b5cf6', 28, -10);

    if (anchors.hot) {
      const prH = project3D(anchors.hot[0], anchors.hot[1], anchors.hot[2], projMat, viewMat, cw, ch);
      if (prH.visible) {
        const noSing = (document.getElementById('chkFemNoSing') || {}).checked !== false;
        if (anchors.failed) {
          const reason = getFailModeLabel(res, noSing);
          const lbl = tr('failTitle').replace(/^⚠\s*/, '') + ' • ' + reason;
          overlayCtx.font = '700 11px system-ui, -apple-system, Segoe UI, sans-serif';
          const tw = overlayCtx.measureText(lbl).width + 32;
          const bx = Math.max(8, Math.min(cw - tw - 118, prH.sx - tw * 0.35));
          const by = Math.max(58, Math.min(ch - 116, prH.sy - 46));
          overlayCtx.strokeStyle = '#f43f5e';
          overlayCtx.lineWidth = 2.0;
          overlayCtx.beginPath();
          overlayCtx.moveTo(prH.sx, prH.sy);
          overlayCtx.lineTo(bx + tw * 0.4, by + 12);
          overlayCtx.stroke();

          overlayCtx.beginPath();
          overlayCtx.arc(prH.sx, prH.sy, 7, 0, Math.PI * 2);
          overlayCtx.strokeStyle = '#ff1493';
          overlayCtx.stroke();

          overlayCtx.fillStyle = 'rgba(159, 18, 57, 0.95)';
          overlayCtx.beginPath();
          rRect(bx, by, tw, 24, 5);
          overlayCtx.fill();
          overlayCtx.strokeStyle = '#fb7185';
          overlayCtx.lineWidth = 1.5;
          overlayCtx.stroke();

          overlayCtx.fillStyle = '#fde047';
          overlayCtx.beginPath();
          overlayCtx.moveTo(bx + 12, by + 5);
          overlayCtx.lineTo(bx + 19, by + 18);
          overlayCtx.lineTo(bx + 5, by + 18);
          overlayCtx.closePath();
          overlayCtx.fill();
          overlayCtx.fillStyle = '#111827';
          overlayCtx.font = '900 10px sans-serif';
          overlayCtx.textBaseline = 'middle';
          overlayCtx.fillText('!', bx + 10.5, by + 13.5);

          overlayCtx.fillStyle = '#ffffff';
          overlayCtx.font = '700 11px system-ui, -apple-system, Segoe UI, sans-serif';
          overlayCtx.fillText(lbl, bx + 23, by + 12.5);
        } else {
          drawTag(anchors.hot, 'Max Hotspot', 'rgba(127, 29, 29, 0.88)', '#ef4444', 26, -24);
        }
      }
    }
  }

  function mat4PrintBed(tx, ty, tz) {
    return new Float32Array([1,0,0,0, 0,0,-1,0, 0,1,0,0, tx,ty,tz,1]);
  }
  function mat4PrintBedRot180(tx, ty, tz) {
    return new Float32Array([-1,0,0,0, 0,0,1,0, 0,1,0,0, tx,ty,tz,1]);
  }
  function mat4PrintBedUpright(tx, ty, tz) {
    return new Float32Array([0,1,0,0, 0,0,-1,0, -1,0,0,0, tx,ty,tz,1]);
  }
  function mat4PrintBedTilted45(tx, ty, tz) {
    const c = 0.70710678;
    return new Float32Array([0,c,-c,0, 0,-c,-c,0, -1,0,0,0, tx,ty,tz,1]);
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
    const projMat = mat4Persp(CAM_FOV, w / h, 1.5, 7000);
    const viewMat = mat4Look(eye, tgt, [0, 1, 0]);

    gl.useProgram(prog);
    gl.uniformMatrix4fv(uProj, false, projMat);
    gl.uniformMatrix4fv(uView, false, viewMat);
    gl.uniform3fv(uCamPos, eye);
    gl.uniform1f(uUseVCol, 0.0);
    gl.uniform1f(uAlpha, 1.0);

    if (viewMode === 'stress') {
      if (lastFemResult && stressVertCount > 0) {
        const showGhost = (document.getElementById('chkFemGhost') || {}).checked === true;
        const showSymbols = (document.getElementById('chkFemSymbols') || {}).checked !== false;
        const noSing = (document.getElementById('chkFemNoSing') || {}).checked !== false;

        gl.uniform1f(uUseVCol, 1.0);
        if (isPair) {
          bindVbo(stressVboL);
          gl.uniformMatrix4fv(uModel, false, mat4ST(1, 1, 1, 0, 0, 0));
          gl.drawArrays(gl.TRIANGLES, 0, stressVertCount);

          bindVbo(stressVboR);
          gl.uniformMatrix4fv(uModel, false, mat4ST(1, 1, 1, 0, 0, pairGap));
          gl.drawArrays(gl.TRIANGLES, 0, stressVertCount);
        } else {
          const useR = p.sideMode === 'right';
          bindVbo(useR ? stressVboR : stressVboL);
          gl.uniformMatrix4fv(uModel, false, mat4ST(1, 1, 1, 0, 0, 0));
          gl.drawArrays(gl.TRIANGLES, 0, stressVertCount);
        }

        if (showGhost && bracketVertCount > 0) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.depthMask(false);
          gl.uniform1f(uUseVCol, 0.0);
          gl.uniform1f(uAlpha, 0.22);
          gl.uniform3fv(uColor, [0.45, 0.55, 0.68]);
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
          gl.depthMask(true);
          gl.disable(gl.BLEND);
          gl.uniform1f(uAlpha, 1.0);
        }

        let anchors = null;
        if (isPair) {
          anchors = drawFemSymbols(p, lastFemResult, 0, false, showSymbols, noSing);
          drawFemSymbols(p, lastFemResult, pairGap, true, showSymbols, noSing);
        } else {
          anchors = drawFemSymbols(p, lastFemResult, 0, p.sideMode === 'right', showSymbols, noSing);
        }
        drawFemOverlay2D(projMat, viewMat, lastFemResult, anchors);
      } else {
        gl.uniform3fv(uColor, customSceneColors.active ? customSceneColors.bracket : fil.color);
        bindVbo(p.sideMode === 'right' ? bracketVboR : bracketVboL);
        gl.uniformMatrix4fv(uModel, false, mat4ST(1, 1, 1, 0, 0, 0));
        gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);
        drawFemOverlay2D(projMat, viewMat, null, null);
      }
    } else if (viewMode === 'single') {
      gl.uniform3fv(uColor, customSceneColors.active ? customSceneColors.bracket : fil.color);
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
      gl.uniform3fv(uColor, customSceneColors.active ? customSceneColors.bracket : fil.color);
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
      gl.uniform3fv(uColor, customSceneColors.active ? customSceneColors.board : p.boardRgb);
      gl.uniformMatrix4fv(uModel, false, mat4ST(p.shelfDepth, p.boardThick, p.shelfLength, 0, p.H, 0));
      gl.drawArrays(gl.TRIANGLES, 0, 36);
      // Optional front trim strip (stirnseitige Zierleiste) with hatching/rib profile
      if (trimState.enabled) {
        const tCol = customSceneColors.active ? customSceneColors.trim : [0.12, 0.13, 0.15];
        const tThk = trimState.thickMm;
        gl.uniform3fv(uColor, tCol);
        gl.uniformMatrix4fv(uModel, false, mat4ST(tThk, p.boardThick, p.shelfLength, p.shelfDepth, p.H, 0));
        gl.drawArrays(gl.TRIANGLES, 0, 36);
        const ribCol = [Math.min(1, tCol[0] + 0.08), Math.min(1, tCol[1] + 0.08), Math.min(1, tCol[2] + 0.09)];
        gl.uniform3fv(uColor, ribCol);
        if (trimState.pattern === 'horizontal_ribs') {
          const nRibs = Math.max(3, Math.floor(p.boardThick / 3.8));
          const pitch = p.boardThick / nRibs;
          for (let r = 0; r < nRibs; r++) {
            const yr = p.H + r * pitch + pitch * 0.25;
            gl.uniformMatrix4fv(uModel, false, mat4ST(1.2, pitch * 0.42, p.shelfLength, p.shelfDepth + tThk, yr, 0));
            gl.drawArrays(gl.TRIANGLES, 0, 36);
          }
        } else if (trimState.pattern === 'diagonal_45' || trimState.pattern === 'diamond_knurl') {
          const stepZ = Math.max(18, p.shelfLength / 32);
          for (let z = 0; z < p.shelfLength - stepZ * 0.5; z += stepZ) {
            gl.uniformMatrix4fv(uModel, false, mat4ST(1.1, p.boardThick * 0.85, 2.6, p.shelfDepth + tThk, p.H + p.boardThick * 0.075, z));
            gl.drawArrays(gl.TRIANGLES, 0, 36);
            if (trimState.pattern === 'diamond_knurl') {
              gl.uniformMatrix4fv(uModel, false, mat4ST(1.1, 2.0, stepZ * 0.72, p.shelfDepth + tThk, p.H + p.boardThick * 0.42, z));
              gl.drawArrays(gl.TRIANGLES, 0, 36);
            }
          }
        }
      }
    } else {
      bindVbo(boxVbo);
      const isUpright = p.exportOrient === 'upright';
      const isTilted = p.exportOrient === 'tilted45';
      const bfBed = p.BFlange || p.B || 50;
      const c45 = 0.70710678;
      const bedSpanZ = isUpright ? p.H : (isTilted ? (p.L + p.H) * c45 : (isPair ? p.H * 2 + 24 : p.H));
      const bedSpanX = (isUpright || isTilted) ? (isPair ? bfBed * 2 + 24 : bfBed) : p.L;
      const bed = Math.max(256, Math.ceil(Math.max(bedSpanX, bedSpanZ) / 50) * 50 + 40);
      gl.uniform3fv(uColor, bg[0] > 0.5 ? [0.80, 0.82, 0.86] : [0.18, 0.20, 0.24]);
      // Always center the heated bed at (0, 0) and place single/pair centered for uniform heating
      gl.uniformMatrix4fv(uModel, false, mat4ST(bed, 2.5, bed, -bed * 0.5, -2.5, -bed * 0.5));
      gl.drawArrays(gl.TRIANGLES, 0, 36);

      gl.uniform3fv(uColor, customSceneColors.active ? customSceneColors.bracket : fil.color);
      if (isPair) {
        if (isTilted) {
          const tz45 = (p.L + p.H) * c45 * 0.5;
          const ty45 = p.H * c45;
          bindVbo(bracketVboL);
          gl.uniformMatrix4fv(uModel, false, mat4PrintBedTilted45(-12, ty45, tz45));
          gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);

          bindVbo(bracketVboR);
          gl.uniformMatrix4fv(uModel, false, mat4PrintBedTilted45(bfBed + 12, ty45, tz45));
          gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);
        } else if (isUpright) {
          const tzUp = p.H * 0.5;
          bindVbo(bracketVboL);
          gl.uniformMatrix4fv(uModel, false, mat4PrintBedUpright(-12, 0, tzUp));
          gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);

          bindVbo(bracketVboR);
          gl.uniformMatrix4fv(uModel, false, mat4PrintBedUpright(bfBed + 12, 0, tzUp));
          gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);
        } else {
          bindVbo(bracketVboL);
          gl.uniformMatrix4fv(uModel, false, mat4PrintBed(-p.L * 0.5, 0, -12));
          gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);

          bindVbo(bracketVboR);
          gl.uniformMatrix4fv(uModel, false, mat4PrintBedRot180(p.L * 0.5, 0, 12));
          gl.drawArrays(gl.TRIANGLES, 0, bracketVertCount);
        }
      } else {
        bindVbo(p.sideMode === 'right' ? bracketVboR : bracketVboL);
        const mSingle = isTilted
          ? mat4PrintBedTilted45(bfBed * 0.5, p.H * c45, (p.L + p.H) * c45 * 0.5)
          : (isUpright
            ? mat4PrintBedUpright(bfBed * 0.5, 0, p.H * 0.5)
            : mat4PrintBed(-p.L * 0.5, 0, p.H * 0.5));
        gl.uniformMatrix4fv(uModel, false, mSingle);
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
      ['t_pre1','pre1'],['t_pre2','pre2'],['t_pre3','pre3'],['t_pre_sym','pre_sym'],['t_pre4','pre4'],['t_pre5','pre5'],
      ['t_pre6','pre6'],['t_pre7','pre7'],['t_pre8','pre8'],['t_pre9','pre9'],['t_pre10','pre10'],
      ['t_sec1Title','sec1Title'],['t_lblFilament','lblFilament'],
      ['t_designLbl','designLbl'],['t_optDesignA','optDesignA'],['t_optDesignB','optDesignB'],['t_optDesignC','optDesignC'],
      ['t_optDesignD','optDesignD'],['t_optDesignE','optDesignE'],['t_optDesignF','optDesignF'],['t_optDesignG','optDesignG'],['t_optDesignH','optDesignH'],['t_optDesignI','optDesignI'],
      ['t_desATitle','desATitle'],['t_desASub','desASub'],['t_desBTitle','desBTitle'],['t_desBSub','desBSub'],
      ['t_desCTitle','desCTitle'],['t_desCSub','desCSub'],['t_desDTitle','desDTitle'],['t_desDSub','desDSub'],
      ['t_desETitle','desETitle'],['t_desESub','desESub'],['t_desFTitle','desFTitle'],['t_desFSub','desFSub'],
      ['t_desGTitle','desGTitle'],['t_desGSub','desGSub'],['t_desHTitle','desHTitle'],['t_desHSub','desHSub'],['t_desITitle','desITitle'],['t_desISub','desISub'],
      ['t_lblDepth','lblDepth'],['t_lblLength','lblLength'],
      ['t_lblLoad','lblLoad'],['t_lblCount','lblCount'],['t_lblBoardThick','lblBoardThick'],
      ['t_lblBoardMat','lblBoardMat'],['t_matPropsHeader','matPropsHeader'],
      ['t_lblRho','lblRho'],['t_lblEMod','lblEMod'],['t_lblSigma','lblSigma'],
      ['t_advTitle','advTitle'],['t_lblSide','lblSide'],['t_sideLeft','sideLeft'],['t_sideRight','sideRight'],['t_sidePair','sidePair'],
      ['t_sideBarLbl','sideBarLbl'],['btnSideLeft','sideBtnL'],['btnSideRight','sideBtnR'],['btnSidePair','sideBtnPair'],
      ['t_lblBeef','lblBeef'],
      ['t_lblWallScrew','lblWallScrew'],['t_lblShelfScrew','lblShelfScrew'],
      ['t_btnDrillSvg','btnDrillSvg'],['t_btnSaveProj','btnSaveProj'],['t_btnLoadProj','btnLoadProj'],['t_btnResetProj','btnResetProj'],['t_btnUpdates','btnUpdates'],
      ['t_updTitle','updTitle'],['t_updClose','updClose'],['t_updAutoLbl','updAutoLbl'],['t_updNotesLbl','updNotesLbl'],['t_updBtnCheck','updBtnCheck'],['t_updBtnGitHub','updBtnGitHub'],['updSecurityNote','updSecNote'],
      ['t_lblScrewHead','lblScrewHead'],['t_optScrewCsk','optScrewCsk'],['t_optScrewFlat','optScrewFlat'],
      ['t_lblExportOrient','lblExportOrient'],['t_optExpFlat','optExpFlat'],['t_optExp45','optExp45'],['t_optExpUp','optExpUp'],
      ['t_lblSlicerProfile','lblSlicerProfile'],['t_optSlicerUniv','optSlicerUniv'],['t_optSlicerAnycubic','optSlicerAnycubic'],['t_optSlicerPrusa','optSlicerPrusa'],['t_optSlicerCura','optSlicerCura'],['t_optSlicerAll','optSlicerAll'],['t_slicerProfileNote','slicerProfileNote'],
      ['t_tabSingle','tabSingle'],['t_tabAssembly','tabAssembly'],['t_tabStress','tabStress'],['t_tabBed','tabBed'],
      ['t_femLoadLbl','femLoadLbl'],['t_femLoadUniform','femLoadUniform'],['t_femLoadFront','femLoadFront'],['t_femLoadEdge','femLoadEdge'],
      ['t_femInfillPatLbl','femInfillPatLbl'],['t_femInfillPctLbl','femInfillPctLbl'],['t_femWallsLbl','femWallsLbl'],
      ['t_pat_gyroid','pat_gyroid'],['t_pat_cubic','pat_cubic'],['t_pat_adaptive_cubic','pat_adaptive_cubic'],
      ['t_pat_triangles','pat_triangles'],['t_pat_tri_hexagon','pat_tri_hexagon'],['t_pat_grid','pat_grid'],
      ['t_pat_honeycomb','pat_honeycomb'],['t_pat_honeycomb3d','pat_honeycomb3d'],['t_pat_rectilinear','pat_rectilinear'],
      ['t_pat_concentric','pat_concentric'],['t_pat_cross','pat_cross'],['t_pat_lightning','pat_lightning'],
      ['btnFemModeSimple','femModeSimple'],['btnFemModeAdv','femModeAdv'],
      ['t_femAdvSlicerTitle','femAdvSlicerTitle'],['t_femAdvViewTitle','femAdvViewTitle'],
      ['t_femLineWLbl','femLineWLbl'],['t_femLayerHLbl','femLayerHLbl'],['t_femTopBotLbl','femTopBotLbl'],
      ['t_femQualLbl','femQualLbl'],['t_femQualStd','femQualStd'],['t_femQualOpt','femQualOpt'],
      ['t_femQualPoor','femQualPoor'],['t_femQualAnn','femQualAnn'],
      ['t_femOrientLbl','femOrientLbl'],['t_femOrientFlat','femOrientFlat'],['t_femOrientUp','femOrientUp'],
      ['t_femDurLbl','femDurLbl'],['t_femDurLong','femDurLong'],['t_femDurShort','femDurShort'],
      ['t_femExagLbl','femExagLbl'],['t_femLegTitle','femLegTitle'],
      ['t_femFieldLbl','femFieldLbl'],['t_femF_tw','femF_tw'],['t_femF_s1','femF_s1'],['t_femF_sz','femF_sz'],
      ['t_femF_e1','femF_e1'],['t_femF_vm','femF_vm'],['t_femF_u','femF_u'],['t_femF_sf','femF_sf'],
      ['t_femScaleLbl','femScaleLbl'],['t_femScLimit','femScLimit'],['t_femScAuto','femScAuto'],
      ['t_femTempLbl','femTempLbl'],['t_femTempW','femTempW'],['t_femTempR','femTempR'],['t_femTempS','femTempS'],['t_femTempH','femTempH'],
      ['t_femSymChk','femSymChk'],['t_femSingChk','femSingChk'],['t_femGhostChk','femGhostChk'],
      ['t_symFix','symFix'],['t_symRoll','symRoll'],['t_symForce','symForce'],['t_symZ','symZ'],['t_symFail','symFail'],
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
    if (typeof syncFemModeUi === 'function') syncFemModeUi();
    if (typeof syncInfillUi === 'function') syncInfillUi();
    if (typeof syncUpdaterModalText === 'function') syncUpdaterModalText();
  }

  let femAdvancedMode = false;
  let meshTimer = null;
  let femTimer = null;
  let lastGeoSignature = '';
  let exportBusy = false;

  const DESIGN_UI_KEYS = Object.create(null);
  for (const id of meshCore.DESIGN_IDS) {
    const spec = meshCore.DESIGN_SPECS[id];
    DESIGN_UI_KEYS[id] = Object.assign({}, spec.uiKeys, { prefix: spec.filePrefix });
  }

  function syncDesignUi(rawDesign) {
    selectedDesignType = normalizeDesignType(rawDesign);
    const selDesign = document.getElementById('selDesign');
    if (selDesign && selDesign.value !== selectedDesignType) selDesign.value = selectedDesignType;
    document.querySelectorAll('.design-btn').forEach(btn => {
      const active = btn.dataset.design === selectedDesignType;
      btn.classList.toggle('is-active', active);
    });
    const keys = DESIGN_UI_KEYS[selectedDesignType];
    const lblWall = document.getElementById('t_lblWallScrew');
    if (lblWall) lblWall.textContent = tr(keys.wall);
    const lblShelf = document.getElementById('t_lblShelfScrew');
    if (lblShelf) lblShelf.textContent = tr(keys.shelf);
    const kpiH = document.getElementById('kpiHoles');
    if (kpiH) kpiH.textContent = tr(keys.holes);
  }

  function syncViewModeUi() {
    const isStress = viewMode === 'stress';
    for (const id of ['femControlsBar', 'stressLegend', 'femSummaryOverlay', 'femOverlayCanvas', 'femSymbolBar']) {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', !isStress);
    }
    if (!isStress && overlayCtx && overlayCanvas) {
      overlayCtx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
    }
  }

  function getPatternShortName(patId) {
    const dict = (I18N[curLang] || I18N.de).patShort || I18N.de.patShort;
    return dict[patId] || patId;
  }

  function syncFemModeUi() {
    const advPanel = document.getElementById('femAdvancedPanel');
    const btnS = document.getElementById('btnFemModeSimple');
    const btnA = document.getElementById('btnFemModeAdv');
    if (advPanel) advPanel.classList.toggle('hidden', !femAdvancedMode);
    if (btnS) btnS.classList.toggle('is-active', !femAdvancedMode);
    if (btnA) btnA.classList.toggle('is-active', femAdvancedMode);

    const sumEl = document.getElementById('femModeSummary');
    if (sumEl) {
      const patEl = document.getElementById('selFemInfillPattern');
      const wallEl = document.getElementById('inpFemWalls');
      const lwEl = document.getElementById('selFemLineWidth');
      const lhEl = document.getElementById('selFemLayerH');
      const qEl = document.getElementById('selFemQuality');
      const fldEl = document.getElementById('selFemField');
      const patName = getPatternShortName(patEl ? patEl.value : 'gyroid');
      const walls = wallEl ? Math.round(clampNum(wallEl.value, 2, 10, 4)) : 4;
      const lw = lwEl ? clampNum(lwEl.value, 0.3, 1.2, 0.42) : 0.42;
      const lh = lhEl ? clampNum(lhEl.value, 0.08, 0.4, 0.20) : 0.20;
      const q = qEl ? qEl.value : 'std';
      const qTxt = q === 'optimal' ? 'Optimal' : (q === 'poor' ? 'Feucht' : (q === 'annealed' ? 'Annealed' : 'Std'));
      const fldVal = fldEl ? fldEl.value : 'tsai_wu';
      const fldName = fldVal === 'sigma1' ? 'σ₁' : (fldVal === 'sigma_z' ? 'σ_Layer' : (fldVal === 'eps1' ? 'ε₁' : (fldVal === 'vm' ? 'σ_v' : (fldVal === 'disp' ? 'u' : (fldVal === 'sf' ? 'SF' : 'Tsai-Wu')))));
      sumEl.textContent = patName + ' • ' + walls + 'W×' + lw.toFixed(2) + 'mm • ' + lh.toFixed(2) + 'mm Layer • ' + qTxt + ' • ' + fldName;
    }
  }

  function syncInfillUi() {
    const patEl = document.getElementById('selFemInfillPattern');
    const pctEl = document.getElementById('inpFemInfillPct');
    const wallEl = document.getElementById('inpFemWalls');
    const lwEl = document.getElementById('selFemLineWidth');
    const lhEl = document.getElementById('selFemLayerH');
    const tbEl = document.getElementById('inpFemTopBot');
    const qEl = document.getElementById('selFemQuality');
    const orientEl = document.getElementById('selFemOrient');

    const pat = patEl ? patEl.value : 'gyroid';
    const pct = pctEl ? Math.round(clampNum(pctEl.value, 0, 100, 35)) : 35;
    const walls = wallEl ? Math.round(clampNum(wallEl.value, 2, 10, 4)) : 4;
    const lw = lwEl ? clampNum(lwEl.value, 0.30, 1.20, 0.42) : 0.42;
    const lh = lhEl ? clampNum(lhEl.value, 0.08, 0.40, 0.20) : 0.20;
    const tb = tbEl ? Math.round(clampNum(tbEl.value, 2, 12, 5)) : 5;
    const qual = qEl ? qEl.value : 'std';
    const orient = orientEl ? orientEl.value : 'flat';

    const valPct = document.getElementById('valFemInfillPct');
    if (valPct) valPct.textContent = pct + ' %';
    const valW = document.getElementById('valFemWalls');
    if (valW) valW.textContent = walls + 'W · ' + (walls * lw).toFixed(1) + ' mm';
    const valTb = document.getElementById('valFemTopBot');
    if (valTb) valTb.textContent = tb + '× · ' + (tb * lh).toFixed(1) + ' mm';
    document.querySelectorAll('.fem-infill-btn[data-infill]').forEach(btn => {
      btn.classList.toggle('is-active', Number(btn.dataset.infill) === pct);
    });
    const infoEl = document.getElementById('femInfillInfo');
    if (infoEl && typeof meshCore.resolveInfillSpec === 'function') {
      const spec = meshCore.resolveInfillSpec({
        infillPattern: pat, infillPct: pct, walls: walls,
        lineWidthMm: lw, layerHeightMm: lh, topBotLayers: tb, printQuality: qual, orientation: orient
      });
      infoEl.textContent = 'Kern: ~' + Math.round(spec.coreRelE * 100) + ' % E • Wand: ' + spec.wallThickMm.toFixed(1) + ' mm';
    }
    const slInfill = document.getElementById('slInfill');
    if (slInfill && currentParams) {
      slInfill.textContent = pct + ' % ' + getPatternShortName(pat);
    }
    const slWalls = document.getElementById('slWalls');
    if (slWalls && currentParams) {
      slWalls.textContent = walls + ' ' + tr('slWallsUnit') + ' (' + (walls * lw).toFixed(1) + ' mm)';
    }
    const slLayer = document.getElementById('slLayer');
    if (slLayer && currentParams) {
      slLayer.textContent = lh.toFixed(2) + ' mm • ' + tb + ' Top/Bot';
    }
    syncFemModeUi();
  }

  function getFemOpts() {
    const fil = FILAMENTS.find(f => f.id === selectedMatId) || FILAMENTS[2];
    const tempEl = document.getElementById('inpFemTemp');
    const patEl = document.getElementById('selFemInfillPattern');
    const pctEl = document.getElementById('inpFemInfillPct');
    const wallEl = document.getElementById('inpFemWalls');
    const lwEl = document.getElementById('selFemLineWidth');
    const lhEl = document.getElementById('selFemLayerH');
    const tbEl = document.getElementById('inpFemTopBot');
    const qEl = document.getElementById('selFemQuality');
    return {
      matId: fil.id,
      matE: fil.E,
      matSigmaY: fil.sigmaY,
      matCreep: fil.creep,
      hdt: fil.hdt,
      ecFrac: fil.ecFrac,
      sigLongFrac: fil.sigLongFrac,
      epsBreak23: fil.epsBreak23,
      epsCreepLim: fil.epsCreepLim,
      zFactor: fil.zFactor,
      coldDrop: fil.coldDrop,
      tempC: tempEl ? clampNum(tempEl.value, -10, 60, 23) : 23,
      loadPos: (document.getElementById('selFemLoadPos') || {}).value || 'uniform',
      infillPattern: patEl ? patEl.value : 'gyroid',
      infillPct: pctEl ? clampNum(pctEl.value, 0, 100, 35) : 35,
      walls: wallEl ? Math.round(clampNum(wallEl.value, 2, 10, 4)) : 4,
      lineWidthMm: lwEl ? clampNum(lwEl.value, 0.30, 1.20, 0.42) : 0.42,
      layerHeightMm: lhEl ? clampNum(lhEl.value, 0.08, 0.40, 0.20) : 0.20,
      topBotLayers: tbEl ? Math.round(clampNum(tbEl.value, 2, 12, 5)) : 5,
      printQuality: qEl ? qEl.value : 'std',
      orientation: (document.getElementById('selFemOrient') || {}).value || 'flat',
      loadDuration: (document.getElementById('selFemDuration') || {}).value || 'long'
    };
  }

  function refreshFemPresentation() {
    if (!lastFemResult || !currentParams) return;
    const res = lastFemResult;
    const p = currentParams;
    rebuildStressVbos();

    const fd = getActiveFemFieldData(res, p);
    const fs = fd.noSing ? (res.failStruct || {}) : (res.failRaw || {});
    const pk = fd.noSing ? (res.peaksStruct || {}) : (res.peaksRaw || {});
    const lim = res.limits || {};

    const legTitle = document.getElementById('t_femLegTitle');
    const legSub = document.getElementById('femLegSub');
    const gradEl = document.getElementById('femColorbarGrad');
    const capEl = document.getElementById('femOverflowCap');
    if (legTitle) legTitle.textContent = fd.title;
    if (legSub) {
      legSub.textContent = fd.isSf
        ? 'SF < 1.0 = Magenta'
        : (fd.scaleMode === 'auto' ? 'Auto-Skala (Kraftfluss)' : 'Gekappt @ ' + fd.limitVal.toFixed(fd.dec) + fd.unit);
    }
    if (gradEl) gradEl.classList.toggle('is-sf-scale', fd.isSf);
    if (capEl) capEl.classList.toggle('hidden', false);

    const fmtTick = v => v.toFixed(fd.dec) + fd.unit;
    const legOverflow = document.getElementById('legOverflow');
    if (legOverflow) legOverflow.textContent = fd.isSf ? '< 1.0!' : '> Limit';
    const ticks = fd.isSf
      ? [4.0, 3.4, 2.8, 2.2, 1.6, 1.0]
      : [fd.scaleMax, fd.scaleMax * 0.8, fd.scaleMax * 0.6, fd.scaleMax * 0.4, fd.scaleMax * 0.2, 0.0];
    const tickIds = ['legT100', 'legT80', 'legT60', 'legT40', 'legT20', 'legT0'];
    for (let i = 0; i < tickIds.length; i++) {
      const el = document.getElementById(tickIds[i]);
      if (el) el.textContent = fmtTick(ticks[i]);
    }

    const maxEl = document.getElementById('femMaxMpa');
    const limEl = document.getElementById('femLimMpa');
    const sfEl = document.getElementById('femSfPill');
    const failEl = document.getElementById('femFailBadge');
    const singEl = document.getElementById('femSingBadge');
    const deflEl = document.getElementById('femDeflText');
    const strainEl = document.getElementById('femStrainText');
    const layerEl = document.getElementById('femLayerText');
    const boltEl = document.getElementById('femBoltNote');

    const sig1Val = pk.sig1 !== undefined ? pk.sig1 : res.sigmaMaxMpa;
    const sfVal = fs.sf !== undefined ? fs.sf : res.safetyFactor;
    if (maxEl) maxEl.textContent = 'σ₁ ' + sig1Val.toFixed(1) + ' MPa';
    if (limEl) limEl.textContent = 'Zul. ' + (lim.xtAllow || res.sigmaLimitMpa).toFixed(1) + ' MPa';
    if (sfEl) {
      sfEl.textContent = 'SF ' + sfVal.toFixed(2);
      sfEl.className = 'status-pill ' + (sfVal >= 2.0 ? 'tone-success' : (sfVal >= 1.0 ? 'tone-warning' : 'tone-error'));
    }
    if (failEl) {
      failEl.classList.toggle('hidden', !fs.failed);
      if (fs.failed) failEl.textContent = tr('failTitle') + ': ' + getFailModeLabel(res, fd.noSing);
    }
    if (singEl) {
      const showSing = fd.noSing && res.singularityDetected;
      singEl.classList.toggle('hidden', !showSing);
      if (showSing) singEl.textContent = tr('singTag') + ' (' + res.singularityRatio.toFixed(1) + '×)';
    }
    if (deflEl) deflEl.textContent = 'Δ ' + res.tipDeflMm.toFixed(2) + ' mm' + (res.converged === false ? ' (⚠ PCG)' : '');
    if (strainEl) {
      const ep = pk.eps1Pct !== undefined ? pk.eps1Pct : 0.0;
      strainEl.textContent = 'ε₁ ' + ep.toFixed(2) + ' % / Bruch ' + (lim.epsBreakPct || 6.0).toFixed(1) + ' %';
    }
    if (layerEl) {
      const ly = pk.sigLayer !== undefined ? pk.sigLayer : 0.0;
      layerEl.textContent = 'σ_Layer ' + ly.toFixed(1) + ' / ' + (lim.ztAllow || 10.0).toFixed(1) + ' MPa';
    }
    if (boltEl) {
      boltEl.classList.toggle('hidden', !res.boltBearingWarn);
      if (res.boltBearingWarn) boltEl.textContent = tr('boltWarn') + ' (' + res.boltBearingMpa.toFixed(1) + ' MPa)';
    }

    const ss = res.seasonSummary || {};
    const setSeason = (id, prefix, data) => {
      const el = document.getElementById(id);
      if (!el || !data) return;
      el.textContent = prefix + ': SF ' + data.sf.toFixed(2) + ' (' + data.safePayloadKg + ' kg)';
      el.className = 'fem-season-chip ' + (data.sf >= 1.6 ? 'tone-success' : (data.sf >= 1.0 ? 'tone-warning' : 'tone-error'));
    };
    setSeason('femSeasonWinter', 'Winter 0°C', ss.winter);
    setSeason('femSeasonRoom', 'Raum 23°C', ss.room);
    setSeason('femSeasonSummer', 'Sommer 40°C', ss.summer);

    if (viewMode === 'stress') {
      const ms = document.getElementById('meshStatus');
      const dispTemp = lim.tempC !== undefined ? lim.tempC : 23;
      const inf = res.infill || { walls: 4, infillPct: 35, patternId: 'gyroid' };
      const infTag = inf.walls + 'W/' + Math.round(inf.infillPct) + '% ' + getPatternShortName(inf.patternId);
      if (ms) ms.textContent = '3D-FEM: ' + res.nElem.toLocaleString() + ' Hex • ' + Math.round(dispTemp) + ' °C • ' + infTag + ' • E_eff ' + Math.round(res.eEff) + ' MPa (' + res.elapsedMs + ' ms)';
      drawScene();
    }
  }

  function applyFemResult(res, _p) {
    lastFemResult = res;
    refreshFemPresentation();
  }

  function createFemWorkerScript() {
    return (
      'var core = (' + window.createBionicMeshCore.toString() + ')();\n' +
      'self.onmessage = function(e) {\n' +
      '  try {\n' +
      '    var d = e.data;\n' +
      '    var res = core.solveBracketFEM(d.params, { verts: d.verts, nv: d.nv }, d.femOpts);\n' +
      '    self.postMessage({ ok: true, seq: d.seq, sig: d.sig, res: res }, [\n' +
      '      res.vVm.buffer, res.vSig1.buffer, res.vSigLayer.buffer, res.vEps1Pct.buffer,\n' +
      '      res.vTw.buffer, res.vDisp.buffer, res.vBcRing.buffer\n' +
      '    ]);\n' +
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
      femOpts.matId + '_' + femOpts.loadPos + '_' + femOpts.infillPattern + '_' + femOpts.infillPct + '_' + femOpts.walls + '_' +
      femOpts.lineWidthMm + '_' + femOpts.layerHeightMm + '_' + femOpts.topBotLayers + '_' + femOpts.printQuality + '_' +
      femOpts.orientation + '_' + femOpts.loadDuration + '_' + femOpts.tempC;
    if (sig === lastFemSig && lastFemResult) {
      applyFemResult(lastFemResult, p);
      return;
    }

    const launch = () => {
      const mySeq = ++femSeq;
      if (femWorker) { try { femWorker.terminate(); } catch (_e) {} femWorker = null; }
      const deflEl = document.getElementById('femDeflText');
      if (deflEl) deflEl.textContent = 'FEM...';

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
        if (mySeq !== femSeq) return;
        if (!ev.data || !ev.data.ok) {
          console.error('[FEM worker error]', ev.data && ev.data.error);
          try {
            const syncRes = meshCore.solveBracketFEM(p, lastMeshL, femOpts);
            lastFemSig = sig;
            applyFemResult(syncRes, currentParams || p);
          } catch (syncErr) {
            console.error('[FEM sync fallback error]', syncErr);
            if (deflEl) deflEl.textContent = 'FEM Err';
          }
          return;
        }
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
        ? 'side-btn px-2.5 py-1 rounded-md text-xs font-medium btn-active-hc cursor-pointer'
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
    document.getElementById('valLoad').textContent = formatLoadDisplay(p.loadRaw, p.loadUnit, p.targetLoadKg);
    document.getElementById('valBeef').textContent = Math.round(clampNum(document.getElementById('inpBeef').value, 80, 135, 100)) + ' %';
    document.getElementById('boardWeightBadge').textContent = tr('boardBadge') + ': ' + p.boardMassKg.toFixed(1) + ' kg';

    const sideTag = p.sideMode === 'pair' ? 'L+R' : (p.mirrorZ ? 'R' : 'L');
    const dt = normalizeDesignType(p.designType);
    const keys = DESIGN_UI_KEYS[dt];
    const dims = p.L + ' × ' + p.H + ' × ' + p.BFlange + ' mm (' + sideTag + ')';
    document.getElementById('specDims').textContent = dims;
    document.getElementById('kpiDims').textContent = dims;
    syncDesignUi(dt);
    syncSideUi(p.sideMode);
    document.getElementById('specScrews').textContent = tr(keys.overlay, {
      w: p.wallScrewD.toFixed(1),
      s: p.shelfScrewD.toFixed(1),
      off: Math.round(p.offsetZ)
    });
    document.getElementById('kpiMoment').textContent = p.momentNm.toFixed(1) + ' Nm';

    const topArmM = meshCore.DESIGN_SPECS[dt].computeTopArmM(p.H);
    const pullN = Math.round(p.momentNm / Math.max(0.05, topArmM));
    document.getElementById('kpiAnchor').textContent = pullN + ' N (~' + Math.round(pullN / 9.81) + ' kg)';

    const sagLimitMm = p.clearSpanMm / 300.0;
    const sagOk = p.boardSagMm <= sagLimitMm && p.sigmaBoardMpa <= p.boardSigma;
    renderBoardMechanicsInfo(document.getElementById('boardMechanicsInfo'), p, sagLimitMm, sagOk);

    const geoSig = p.designType + '_' + p.L + '_' + p.H + '_' + p.B + '_' + p.BFlange + '_' + p.TPlate + '_' + p.loadScale.toFixed(3) + '_' + p.wallScrewD + '_' + p.shelfScrewD + '_' + p.screwHead;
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
    if (typeof scheduleSaveProject === 'function') scheduleSaveProject();
  }

  function renderSlicerAndMaterialTable(p, volCm3, areaCm2) {
    const rows = evaluateFilaments(p, volCm3, areaCm2);
    const sel = rows.find(r => r.id === selectedMatId) || rows[2];
    const selFil = document.getElementById('selFilament');
    if (selFil && selFil.value !== selectedMatId) selFil.value = selectedMatId;

    document.getElementById('selectedMatTitle').textContent = sel.name;
    document.getElementById('slicerNozzleBadge').textContent = sel.nozzle;
    const lwS = clampNum((document.getElementById('selFemLineWidth') || {}).value, 0.30, 1.20, 0.42);
    const lhS = clampNum((document.getElementById('selFemLayerH') || {}).value, 0.08, 0.40, 0.20);
    const wallElS = document.getElementById('inpFemWalls');
    const tbElS = document.getElementById('inpFemTopBot');
    const activeW = wallElS ? Math.round(clampNum(wallElS.value, 2, 10, p.recWalls)) : p.recWalls;
    const activeTb = tbElS ? Math.round(clampNum(tbElS.value, 2, 12, 5)) : 5;
    document.getElementById('slWalls').textContent = activeW + ' ' + tr('slWallsUnit') + ' (' + (activeW * lwS).toFixed(1) + ' mm)';
    const patElS = document.getElementById('selFemInfillPattern');
    const pctElS = document.getElementById('inpFemInfillPct');
    const activePat = patElS ? patElS.value : 'gyroid';
    const activePct = pctElS ? Math.round(clampNum(pctElS.value, 0, 100, p.recInfill)) : p.recInfill;
    document.getElementById('slInfill').textContent = activePct + ' % ' + getPatternShortName(activePat);
    document.getElementById('slLayer').textContent = lhS.toFixed(2) + ' mm • ' + activeTb + ' Top/Bot';
    document.getElementById('slTemp').textContent = sel.temp;
    document.getElementById('slFan').textContent = tr('slFanLbl') + ': ' + sel.fan;
    const slOrientEl = document.getElementById('slOrient');
    const sl1SubEl = document.getElementById('t_sl1Sub');
    if (slOrientEl) slOrientEl.textContent = p.exportOrient === 'tilted45' ? tr('slOrient45') : (p.exportOrient === 'upright' ? tr('slOrientUp') : tr('slOrient'));
    if (sl1SubEl) sl1SubEl.textContent = p.exportOrient === 'tilted45' ? tr('sl1Sub45') : (p.exportOrient === 'upright' ? tr('sl1SubUp') : tr('sl1Sub'));
    const tipKey = DESIGN_UI_KEYS[normalizeDesignType(p.designType)].tip;
    const fiberSuffix = p.exportOrient === 'tilted45' ? tr('fiberNote45') : (p.exportOrient === 'upright' ? tr('fiberNoteUp') : '');
    const isBrittleOrCf = sel.id === 'pla' || sel.id === 'petgcf' || sel.id === 'pacf';
    const isDeUi = currentLang === 'de';
    let auditWarn = '';
    if (p.exportOrient === 'upright' && (isBrittleOrCf || sel.sf < 2.0)) {
      auditWarn += isDeUi
        ? ' ⚠️ CAD-Hinweis (F-01): Hochkant-Druck legt Z-Layer quer zur Biegezugspannung (Delaminations-Risiko bei ' + sel.name + '/SF ' + sel.sf.toFixed(1) + ') — für hohe Lasten Seitenlage oder 45°-Diagonale wählen.'
        : ' ⚠️ CAD Note (F-01): Upright pose places Z-layers perpendicular to peak bending tension (' + sel.name + '/SF ' + sel.sf.toFixed(1) + ') — prefer side-lying or 45° diagonal pose for heavy loads.';
    }
    if (p.screwHead === 'countersink' && isBrittleOrCf) {
      auditWarn += isDeUi
        ? ' ⚠️ Schrauben-Hinweis (F-03): 90°-Senkkopf (DIN 7997) wirkt in ' + sel.name + ' als Spreizkeil — DIN 9021 (Flachkopf + U-Scheibe) empfohlen. Dübelklasse/Wandbaustoff prüfen & Drehmoment begrenzen.'
        : ' ⚠️ Fastener Note (F-03): 90° countersunk screw (DIN 7997) creates radial wedge stress in ' + sel.name + ' — DIN 9021 flat washer recommended. Verify wall substrate/anchors and limit torque.';
    }
    document.getElementById('slicerAdviceText').textContent = tr(tipKey, { mat: sel.name }) + fiberSuffix + auditWarn;

    const syncEl = document.getElementById('tableFemSyncBadge');
    if (syncEl) {
      const fSync = getFemOpts();
      const orTxt = fSync.orientation === 'upright' ? 'Stehend' : 'Liegend';
      syncEl.textContent = Math.round(fSync.tempC) + ' °C • ' + fSync.walls + 'W/' + Math.round(fSync.infillPct) + '% ' + getPatternShortName(fSync.infillPattern) + ' • ' + orTxt;
    }

    const okCount = rows.filter(r => r.safePayloadKg >= p.targetLoadKg).length;
    const loadSummaryKg = formatKgCompact(p.targetLoadKg);
    document.getElementById('bestMatSummary').textContent = okCount > 0
      ? tr('matSummaryOk', { n: okCount, tot: rows.length, w: loadSummaryKg })
      : tr('matSummaryLow', { w: loadSummaryKg });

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
      'var core = (' + window.createBionicMeshCore.toString() + ')();\n' +
      'self.onmessage = async function(e) {\n' +
      '  try {\n' +
      '    var d = e.data;\n' +
      '    var pL = Object.assign({}, d.params, { mirrorZ: false });\n' +
      '    var meshL = core.generateTrue3DMesh(pL, d.stepFine, 6);\n' +
      '    var fileBuf;\n' +
      '    if (d.params.sideMode === "pair") {\n' +
      '      var meshR = core.mirrorMeshZ(meshL, d.params.BFlange);\n' +
      '      fileBuf = d.format === "3mf"\n' +
      '        ? await core.build3mfPairBufferAsync(meshL, meshR, d.params)\n' +
      '        : core.buildStlPairZipBuffer(meshL, meshR, d.params, d.baseName);\n' +
      '    } else if (d.params.sideMode === "right") {\n' +
      '      var meshOnlyR = core.mirrorMeshZ(meshL, d.params.BFlange);\n' +
      '      fileBuf = d.format === "3mf"\n' +
      '        ? await core.build3mfBufferAsync(meshOnlyR, Object.assign({}, d.params, { mirrorZ: true }))\n' +
      '        : core.buildBinaryStlBuffer(meshOnlyR, Object.assign({}, d.params, { mirrorZ: true }));\n' +
      '    } else {\n' +
      '      fileBuf = d.format === "3mf" ? await core.build3mfBufferAsync(meshL, pL) : core.buildBinaryStlBuffer(meshL, pL);\n' +
      '    }\n' +
      '    self.postMessage({ ok: true, fileBuf: fileBuf, verts: meshL.verts, vnorm: meshL.vnorm, tris: meshL.tris, nv: meshL.nv, nt: meshL.nt, stepUsed: meshL.stepUsed, volCm3: meshL.volCm3, areaCm2: meshL.areaCm2 }, [fileBuf, meshL.verts.buffer, meshL.vnorm.buffer, meshL.tris.buffer]);\n' +
      '  } catch (err) {\n' +
      '    self.postMessage({ ok: false, error: err && err.message ? err.message : String(err) });\n' +
      '  }\n' +
      '};\n'
    );
  }

  async function runExportSync(format, p, stepFine, baseName) {
    const pL = Object.assign({}, p, { mirrorZ: false });
    const meshL = meshCore.generateTrue3DMesh(pL, stepFine, 6);
    let fileBuf;
    if (p.sideMode === 'pair') {
      const meshR = meshCore.mirrorMeshZ(meshL, p.BFlange);
      fileBuf = format === '3mf'
        ? await meshCore.build3mfPairBufferAsync(meshL, meshR, p)
        : meshCore.buildStlPairZipBuffer(meshL, meshR, p, baseName);
    } else if (p.sideMode === 'right') {
      const meshR = meshCore.mirrorMeshZ(meshL, p.BFlange);
      fileBuf = format === '3mf'
        ? await meshCore.build3mfBufferAsync(meshR, Object.assign({}, p, { mirrorZ: true }))
        : meshCore.buildBinaryStlBuffer(meshR, Object.assign({}, p, { mirrorZ: true }));
    } else {
      fileBuf = format === '3mf' ? await meshCore.build3mfBufferAsync(meshL, pL) : meshCore.buildBinaryStlBuffer(meshL, pL);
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
              shelfScrewD: p.shelfScrewD,
              screwHead: p.screwHead,
              exportOrient: p.exportOrient,
              slicerProfile: p.slicerProfile,
              supportInterfaceMode: p.supportInterfaceMode,
              slicerWalls: Math.round(p.slicerParams.wallCount),
              slicerInfillPct: Math.round(p.slicerParams.infillPct),
              slicerInfillPattern: p.slicerParams.infillPattern,
              slicerLayerHeightMm: p.slicerParams.layerHeightMm,
              slicerLineWidthMm: p.slicerParams.lineWidthMm,
              slicerTopBotLayers: Math.round(p.slicerParams.topBotLayers)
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
      const designPrefix = DESIGN_UI_KEYS[normalizeDesignType(p.designType)].prefix;
      const pairBase = designPrefix + sanitizeFilenamePart(p.L) + 'x' + sanitizeFilenamePart(p.H) + 'x' + sanitizeFilenamePart(p.BFlange) + 'mm_' + sanitizeFilenamePart(Math.round(p.targetLoadKg)) + 'kg';
      const base = designPrefix + sanitizeFilenamePart(p.L) + 'x' + sanitizeFilenamePart(p.H) + 'x' + sanitizeFilenamePart(p.BFlange) + 'mm_' + sideBase + '_' + sanitizeFilenamePart(Math.round(p.targetLoadKg)) + 'kg';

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
  // 7B. 1:1 PRINTABLE DRILLING TEMPLATE (.SVG) & HARDENED PROJECT PERSISTENCE
  // =========================================================================
  const STORAGE_KEY = 'bionik_regalhalter_studio_v39';
  let saveTimer = null;
  let statusBadgeTimer = null;

  function showProjectStatus(msgKey, isError) {
    const el = document.getElementById('projectStatusBadge');
    if (!el) return;
    el.textContent = tr(msgKey);
    el.className = 'px-2 py-0.5 text-xs font-medium rounded-md bg-[var(--secondary)] ' + (isError ? 'text-[var(--error)]' : 'text-[var(--success)]');
    clearTimeout(statusBadgeTimer);
    statusBadgeTimer = setTimeout(() => { el.classList.add('hidden'); }, 3500);
  }

  function buildDrillTemplateSvg(p) {
    const lay = meshCore.getBracketHoleLayout(p);
    const isDe = curLang === 'de';
    const padL = 22, padT = 26, padR = 72, padB = 34;
    const plateH = lay.wallTopY;
    const svgW = Math.round(Math.max(178, padL + lay.BFlange + padR) * 10) / 10;
    const svgH = Math.round((padT + plateH + padB) * 10) / 10;
    const mirror = Boolean(p.mirrorZ);

    const out = [];
    out.push('<?xml version="1.0" encoding="UTF-8"?>\n');
    out.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + svgW + 'mm" height="' + svgH + 'mm" viewBox="0 0 ' + svgW + ' ' + svgH + '">\n');
    out.push('  <rect x="0" y="0" width="' + svgW + '" height="' + svgH + '" fill="#ffffff"/>\n');
    out.push('  <g font-family="Arial, Helvetica, sans-serif" fill="#0f172a">\n');
    out.push('    <text x="' + padL + '" y="9" font-size="3.8" font-weight="bold">' +
      (isDe ? 'Bionik-Regalhalter Studio v3.13 — 1:1 Wand-Bohrschablone' : 'Bionic Shelf Bracket Studio v3.13 — 1:1 Wall Drilling Template') +
      '</text>\n');
    out.push('    <text x="' + padL + '" y="14.5" font-size="3.1" fill="#475569">' +
      escapeXml(
        'Design ' + lay.designType.toUpperCase() + ' | ' + lay.L + 'x' + lay.H + 'x' + lay.BFlange + ' mm (' +
        (isDe ? (mirror ? 'Rechts' : 'Links') : (mirror ? 'Right' : 'Left')) + ') | ' +
        (isDe ? 'Schraubenkopf: ' : 'Screw head: ') +
        (lay.isFlatWasher ? (isDe ? 'DIN 9021 U-Scheibe' : 'DIN 9021 Flat Washer') : (isDe ? 'Senkkopf' : 'Countersunk'))
      ) +
      '</text>\n');
    out.push('    <line x1="' + padL + '" y1="' + padT + '" x2="' + (padL + lay.BFlange + 18) + '" y2="' + padT + '" stroke="#dc2626" stroke-width="0.45" stroke-dasharray="2.5,1.5"/>\n');
    out.push('    <text x="' + (padL + lay.BFlange + 2) + '" y="' + (padT - 1.5) + '" font-size="2.9" fill="#dc2626">' +
      (isDe ? 'Regalboden-Unterkante (y=0)' : 'Shelf underside (y=0)') +
      '</text>\n');
    out.push('    <rect x="' + padL + '" y="' + padT + '" width="' + lay.BFlange + '" height="' + plateH.toFixed(2) + '" rx="3" fill="none" stroke="#0f172a" stroke-width="0.55"/>\n');

    const rowGroups = [];
    for (let i = 0; i < lay.wallHoles.length; i++) {
      const h = lay.wallHoles[i];
      const zDraw = mirror ? (lay.BFlange - h.z) : h.z;
      const distFromTop = lay.H - h.y;
      const cx = padL + zDraw;
      const cy = padT + distFromTop;
      const r = h.d * 0.5;
      out.push('    <circle cx="' + cx.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="' + r.toFixed(2) + '" fill="none" stroke="#2563eb" stroke-width="0.45"/>\n');
      out.push('    <line x1="' + (cx - r - 2.5).toFixed(2) + '" y1="' + cy.toFixed(2) + '" x2="' + (cx + r + 2.5).toFixed(2) + '" y2="' + cy.toFixed(2) + '" stroke="#2563eb" stroke-width="0.28"/>\n');
      out.push('    <line x1="' + cx.toFixed(2) + '" y1="' + (cy - r - 2.5).toFixed(2) + '" x2="' + cx.toFixed(2) + '" y2="' + (cy + r + 2.5).toFixed(2) + '" stroke="#2563eb" stroke-width="0.28"/>\n');
      if (h.accessD) {
        out.push('    <circle cx="' + cx.toFixed(2) + '" cy="' + cy.toFixed(2) + '" r="' + (h.accessD * 0.5).toFixed(2) + '" fill="none" stroke="#94a3b8" stroke-width="0.25" stroke-dasharray="1.2,1.2"/>\n');
      }
      const existingRow = rowGroups.find(g => Math.abs(g.distFromTop - distFromTop) < 1.2);
      if (existingRow) {
        existingRow.nums.push(i + 1);
        existingRow.xs.push(zDraw.toFixed(1));
      } else {
        rowGroups.push({ nums: [i + 1], xs: [zDraw.toFixed(1)], d: h.d, distFromTop, cy });
      }
    }
    const holeWord = isDe ? 'Loch ' : 'Hole ';
    for (const rg of rowGroups) {
      const idxLabel = rg.nums.join('+');
      const xLabel = rg.xs.join(' & ');
      out.push('    <text x="' + (padL + lay.BFlange + 2.5).toFixed(2) + '" y="' + (rg.cy + 1.0).toFixed(2) + '" font-size="2.9">' +
        escapeXml(holeWord + idxLabel + ': Ø' + rg.d.toFixed(1) + ' | x=' + xLabel + ' mm | y=' + rg.distFromTop.toFixed(1) + ' mm') +
        '</text>\n');
    }

    // 100 mm Calibration Ruler at bottom
    const calLen = Math.min(100, svgW - padL - 10);
    const ry = padT + plateH + 10;
    out.push('    <rect x="' + padL + '" y="' + ry.toFixed(2) + '" width="' + calLen + '" height="6" fill="none" stroke="#0f172a" stroke-width="0.4"/>\n');
    for (let tx = 0; tx <= calLen; tx += 10) {
      out.push('    <line x1="' + (padL + tx) + '" y1="' + ry.toFixed(2) + '" x2="' + (padL + tx) + '" y2="' + (ry + (tx % 50 === 0 ? 6 : 3)).toFixed(2) + '" stroke="#0f172a" stroke-width="0.3"/>\n');
    }
    out.push('    <text x="' + padL + '" y="' + (ry + 10.5).toFixed(2) + '" font-size="2.7" font-weight="bold">' +
      (isDe
        ? ('Kalibrierung: ' + calLen + ' mm (100 % Skalierung prüfen!) • Abstand Halter: ~' + Math.round(p.clearSpanMm) + ' mm (' + p.bracketCount + 'x)')
        : ('Calibration: ' + calLen + ' mm (verify 100% print scale!) • Bracket spacing: ~' + Math.round(p.clearSpanMm) + ' mm (' + p.bracketCount + 'x)')) +
      '</text>\n');
    out.push('  </g>\n</svg>\n');
    return out.join('');
  }

  function serializeProjectState() {
    const p = computeBracketParams();
    const f = getFemOpts();
    return {
      app: 'bionik-regalhalter-studio',
      schemaVersion: 1,
      designType: p.designType,
      shelfDepth: p.shelfDepth,
      shelfLength: p.shelfLength,
      loadRaw: p.loadRaw,
      loadUnit: p.loadUnit,
      bracketCount: p.bracketCount,
      boardThick: p.boardThick,
      boardMatId: p.boardMatId,
      boardRho: p.boardRho,
      boardE: p.boardE,
      boardSigma: p.boardSigma,
      filamentId: selectedMatId,
      beefPct: Math.round(clampNum(document.getElementById('inpBeef').value, 80, 135, 100)),
      sideMode: p.sideMode,
      wallScrewD: p.wallScrewD,
      shelfScrewD: p.shelfScrewD,
      screwHead: p.screwHead,
      exportOrient: p.exportOrient,
      slicerProfile: p.slicerProfile,
      fem: {
        loadPos: f.loadPos,
        infillPattern: f.infillPattern,
        infillPct: f.infillPct,
        walls: f.walls,
        lineWidthMm: f.lineWidthMm,
        layerHeightMm: f.layerHeightMm,
        topBotLayers: f.topBotLayers,
        printQuality: f.printQuality,
        orientation: f.orientation,
        loadDuration: f.loadDuration,
        tempC: f.tempC
      }
    };
  }

  function applyProjectState(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    if (Object.prototype.hasOwnProperty.call(raw, '__proto__') || Object.prototype.hasOwnProperty.call(raw, 'constructor')) {
      return false;
    }
    const ALLOWED_UNITS = ['kg', '10kg', 'kn', 'n', 'lbs'];
    const ALLOWED_HEADS = ['countersink', 'flat_washer'];
    const ALLOWED_OR = ['flat', 'tilted45', 'upright'];
    const ALLOWED_SIDES = ['left', 'right', 'pair'];
    const ALLOWED_LOAD_POS = ['uniform', 'front', 'edge'];
    const ALLOWED_QUAL = ['std', 'optimal', 'poor', 'annealed'];
    const ALLOWED_DUR = ['long', 'short'];

    if (raw.designType) selectedDesignType = normalizeDesignType(String(raw.designType));
    document.getElementById('inpDepth').value = String(clampNum(raw.shelfDepth, 105, 420, 300));
    document.getElementById('inpLength').value = String(clampNum(raw.shelfLength, 300, 2400, 1000));
    const selU = document.getElementById('selLoadUnit');
    if (selU) selU.value = ALLOWED_UNITS.includes(raw.loadUnit) ? raw.loadUnit : 'kg';
    document.getElementById('inpLoad').value = String(clampNum(raw.loadRaw, 5, 250, 50));
    document.getElementById('inpCount').value = String(Math.round(clampNum(raw.bracketCount, 2, 6, 2)));

    const bThk = clampNum(raw.boardThick, 6, 80, 25);
    inpBoardThickCustom.value = String(bThk);
    selBoardThick.value = [...selBoardThick.options].some(o => Number(o.value) === bThk) ? String(bThk) : 'custom';

    const bm = BOARD_MATERIALS.find(b => b.id === raw.boardMatId) || BOARD_MATERIALS[0];
    selBoardMat.value = bm.id;
    inpBoardRho.value = String(clampNum(raw.boardRho, 100, 8000, bm.rho));
    inpBoardE.value = String(clampNum(raw.boardE, 200, 210000, bm.E));
    inpBoardSigma.value = String(clampNum(raw.boardSigma, 1, 500, bm.sigma));

    if (FILAMENTS.some(f => f.id === raw.filamentId)) selectedMatId = raw.filamentId;
    document.getElementById('inpBeef').value = String(clampNum(raw.beefPct, 80, 135, 100));
    const side = ALLOWED_SIDES.includes(raw.sideMode) ? raw.sideMode : 'left';
    syncSideUi(side);
    const setOptVal = (id, v, fb) => {
      const el = document.getElementById(id);
      if (!el) return;
      const sv = String(v);
      el.value = [...el.options].some(o => Number(o.value) === Number(v) || o.value === sv) ? sv : fb;
    };
    setOptVal('inpWallScrew', clampNum(raw.wallScrewD, 2.5, 10, 4.0).toFixed(1), '4.0');
    setOptVal('inpShelfScrew', clampNum(raw.shelfScrewD, 2.0, 8, 2.5).toFixed(1), '2.5');
    const selHead = document.getElementById('selScrewHead');
    if (selHead) selHead.value = ALLOWED_HEADS.includes(raw.screwHead) ? raw.screwHead : 'countersink';
    const selExp = document.getElementById('selExportOrient');
    if (selExp) selExp.value = ALLOWED_OR.includes(raw.exportOrient) ? raw.exportOrient : 'upright';
    const selSlicer = document.getElementById('selSlicerProfile');
    if (selSlicer) {
      const allowedProf = meshCore.SLICER_PROFILE_IDS || ['universal', 'anycubic', 'prusa', 'cura', 'all_profiles'];
      selSlicer.value = allowedProf.includes(raw.slicerProfile) ? raw.slicerProfile : 'universal';
    }

    if (raw.fem && typeof raw.fem === 'object' && !Array.isArray(raw.fem)) {
      const fm = raw.fem;
      const setId = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v); };
      if (ALLOWED_LOAD_POS.includes(fm.loadPos)) setId('selFemLoadPos', fm.loadPos);
      if (meshCore.INFILL_PATTERNS && Object.prototype.hasOwnProperty.call(meshCore.INFILL_PATTERNS, fm.infillPattern)) setId('selFemInfillPattern', fm.infillPattern);
      setId('inpFemInfillPct', Math.round(clampNum(fm.infillPct, 0, 100, 35)));
      setId('inpFemWalls', Math.round(clampNum(fm.walls, 2, 10, 4)));
      setOptVal('selFemLineWidth', clampNum(fm.lineWidthMm, 0.3, 1.2, 0.42).toFixed(2), '0.42');
      setOptVal('selFemLayerH', clampNum(fm.layerHeightMm, 0.08, 0.4, 0.20).toFixed(2), '0.20');
      setId('inpFemTopBot', Math.round(clampNum(fm.topBotLayers, 2, 12, 5)));
      if (ALLOWED_QUAL.includes(fm.printQuality)) setId('selFemQuality', fm.printQuality);
      if (ALLOWED_OR.includes(fm.orientation)) setId('selFemOrient', fm.orientation);
      if (ALLOWED_DUR.includes(fm.loadDuration)) setId('selFemDuration', fm.loadDuration);
      if (typeof syncTempButtons === 'function') syncTempButtons(clampNum(fm.tempC, -10, 60, 23));
    }
    syncDesignUi(selectedDesignType);
    populateFilamentDropdown();
    syncInfillUi();
    updateAll(true);
    return true;
  }

  function scheduleSaveProject() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeProjectState()));
      } catch (_e) {}
    }, 250);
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
  const selLoadUnitEl = document.getElementById('selLoadUnit');
  if (selLoadUnitEl) {
    selLoadUnitEl.addEventListener('change', () => updateAll(true));
  }
  const selScrewHeadEl = document.getElementById('selScrewHead');
  if (selScrewHeadEl) {
    selScrewHeadEl.addEventListener('change', () => updateAll(true));
  }
  const selExportOrientEl = document.getElementById('selExportOrient');
  if (selExportOrientEl) {
    selExportOrientEl.addEventListener('change', () => {
      updateAll(false);
      if (viewMode === 'printbed') resetCamera();
    });
  }
  const selSlicerProfileEl = document.getElementById('selSlicerProfile');
  if (selSlicerProfileEl) {
    selSlicerProfileEl.addEventListener('change', () => {
      if (typeof scheduleSaveProject === 'function') scheduleSaveProject();
    });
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

  const btnFemModeSimple = document.getElementById('btnFemModeSimple');
  const btnFemModeAdv = document.getElementById('btnFemModeAdv');
  if (btnFemModeSimple) btnFemModeSimple.addEventListener('click', () => { femAdvancedMode = false; syncFemModeUi(); });
  if (btnFemModeAdv) btnFemModeAdv.addEventListener('click', () => { femAdvancedMode = true; syncFemModeUi(); });

  for (const id of ['selFemLoadPos', 'selFemInfillPattern', 'selFemOrient', 'selFemDuration', 'selFemLineWidth', 'selFemLayerH', 'selFemQuality']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => {
      syncInfillUi();
      if (currentParams) renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
      scheduleSaveProject();
      scheduleFemSolve(true);
    });
  }

  const inpFemTopBot = document.getElementById('inpFemTopBot');
  if (inpFemTopBot) {
    inpFemTopBot.addEventListener('input', () => {
      syncInfillUi();
      if (currentParams) renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
      scheduleFemSolve(false);
    });
    inpFemTopBot.addEventListener('change', () => {
      syncInfillUi();
      if (currentParams) renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
      scheduleSaveProject();
      scheduleFemSolve(true);
    });
  }

  const inpFemInfillPct = document.getElementById('inpFemInfillPct');
  if (inpFemInfillPct) {
    inpFemInfillPct.addEventListener('input', () => {
      syncInfillUi();
      if (currentParams) renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
      scheduleFemSolve(false);
    });
    inpFemInfillPct.addEventListener('change', () => {
      syncInfillUi();
      if (currentParams) renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
      scheduleSaveProject();
      scheduleFemSolve(true);
    });
  }
  document.querySelectorAll('.fem-infill-btn[data-infill]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pctEl = document.getElementById('inpFemInfillPct');
      if (pctEl) pctEl.value = btn.dataset.infill;
      syncInfillUi();
      if (currentParams) renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
      scheduleSaveProject();
      scheduleFemSolve(true);
    });
  });

  const inpFemWalls = document.getElementById('inpFemWalls');
  if (inpFemWalls) {
    inpFemWalls.addEventListener('input', () => {
      syncInfillUi();
      if (currentParams) renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
      scheduleFemSolve(false);
    });
    inpFemWalls.addEventListener('change', () => {
      syncInfillUi();
      if (currentParams) renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
      scheduleSaveProject();
      scheduleFemSolve(true);
    });
  }

  for (const id of ['selFemField', 'selFemScale', 'chkFemNoSing']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => {
      syncFemModeUi();
      refreshFemPresentation();
    });
  }
  for (const id of ['chkFemSymbols', 'chkFemGhost']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', drawScene);
  }

  function syncTempButtons(tempVal) {
    const t = Math.round(clampNum(tempVal, -10, 60, 23));
    const inpT = document.getElementById('inpFemTemp');
    const valT = document.getElementById('valFemTemp');
    if (inpT && Number(inpT.value) !== t) inpT.value = String(t);
    if (valT) valT.textContent = t + ' °C';
    document.querySelectorAll('.fem-temp-btn[data-temp]').forEach(btn => {
      btn.classList.toggle('is-active', Number(btn.dataset.temp) === t);
    });
  }
  const inpFemTemp = document.getElementById('inpFemTemp');
  if (inpFemTemp) {
    inpFemTemp.addEventListener('input', e => {
      syncTempButtons(e.target.value);
      if (currentParams) renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
      scheduleFemSolve(false);
    });
    inpFemTemp.addEventListener('change', e => {
      syncTempButtons(e.target.value);
      if (currentParams) renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
      scheduleSaveProject();
      scheduleFemSolve(true);
    });
  }
  document.querySelectorAll('.fem-temp-btn[data-temp]').forEach(btn => {
    btn.addEventListener('click', () => {
      syncTempButtons(btn.dataset.temp);
      if (currentParams) renderSlicerAndMaterialTable(currentParams, lastVolumeCm3, lastAreaCm2);
      scheduleSaveProject();
      scheduleFemSolve(true);
    });
  });

  const btnFem1to1 = document.getElementById('btnFem1to1');
  if (btnFem1to1) {
    btnFem1to1.addEventListener('click', () => {
      const inpEx = document.getElementById('inpFemExag');
      if (inpEx) inpEx.value = '1';
      document.getElementById('valFemExag').textContent = '1×';
      rebuildStressVbos();
      drawScene();
    });
  }

  document.getElementById('inpFemExag').addEventListener('input', e => {
    document.getElementById('valFemExag').textContent = Math.round(clampNum(e.target.value, 1, 20, 5)) + '×';
    rebuildStressVbos();
    drawScene();
  });

  document.querySelectorAll('.view-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      viewMode = btn.dataset.view;
      document.querySelectorAll('.view-tab').forEach(b => {
        b.className = b === btn
          ? 'view-tab px-2.5 py-1 rounded-md text-xs font-medium btn-active-hc cursor-pointer'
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
      const selU = document.getElementById('selLoadUnit');
      if (selU) selU.value = 'kg';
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

  const btnDrillSvg = document.getElementById('btnExportDrillSvg');
  if (btnDrillSvg) {
    btnDrillSvg.addEventListener('click', () => {
      const p = computeBracketParams();
      const svg = buildDrillTemplateSvg(p);
      const fname = 'bohrschablone_1zu1_' + sanitizeFilenamePart(p.designType) + '_' + sanitizeFilenamePart(p.L) + 'x' + sanitizeFilenamePart(p.H) + 'mm.svg';
      triggerBinaryDownload(new TextEncoder().encode(svg), 'image/svg+xml;charset=utf-8', fname);
    });
  }

  const btnSaveProj = document.getElementById('btnSaveProject');
  if (btnSaveProj) {
    btnSaveProj.addEventListener('click', () => {
      const jsonStr = JSON.stringify(serializeProjectState(), null, 2);
      const p = computeBracketParams();
      triggerBinaryDownload(new TextEncoder().encode(jsonStr), 'application/json;charset=utf-8', 'regalhalter_' + sanitizeFilenamePart(p.designType) + '_' + sanitizeFilenamePart(p.L) + 'mm.json');
      showProjectStatus('projSaved', false);
    });
  }

  const btnLoadProj = document.getElementById('btnLoadProject');
  const inpLoadProj = document.getElementById('inpLoadProject');
  if (btnLoadProj && inpLoadProj) {
    btnLoadProj.addEventListener('click', () => inpLoadProj.click());
    inpLoadProj.addEventListener('change', e => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (file.size > 32768) { showProjectStatus('projInvalid', true); return; }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
          if (applyProjectState(parsed)) {
            scheduleSaveProject();
            showProjectStatus('projLoaded', false);
          } else {
            showProjectStatus('projInvalid', true);
          }
        } catch (_err) {
          showProjectStatus('projInvalid', true);
        }
      };
      reader.readAsText(file);
    });
  }

  const btnResetProj = document.getElementById('btnResetProject');
  if (btnResetProj) {
    btnResetProj.addEventListener('click', () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch (_e) {}
      applyProjectState({
        designType: 'bionic', shelfDepth: 300, shelfLength: 1000, loadRaw: 50, loadUnit: 'kg',
        bracketCount: 2, boardThick: 25, boardMatId: 'oak', boardRho: 690, boardE: 11500, boardSigma: 14,
        filamentId: 'petg', beefPct: 100, sideMode: 'left', wallScrewD: 4.0, shelfScrewD: 2.5,
        screwHead: 'countersink', exportOrient: 'flat',
        fem: { loadPos: 'uniform', infillPattern: 'gyroid', infillPct: 35, walls: 4, lineWidthMm: 0.42, layerHeightMm: 0.20, topBotLayers: 5, printQuality: 'std', orientation: 'flat', loadDuration: 'long', tempC: 23 }
      });
      clearTimeout(saveTimer);
      try { localStorage.removeItem(STORAGE_KEY); } catch (_e) {}
      showProjectStatus('projReset', false);
      resetCamera();
    });
  }

  // =========================================================================
  // 8. SOLIDCRAFT SETTINGS MODAL & 14 CAD MOUSE PRESETS (ZERO innerHTML)
  // =========================================================================
  const SETTINGS_STORAGE_KEY = 'bionik_app_settings_v1';
  const CAD_NAV_PRESETS = [
    { id: 'solidworks', label: 'SolidWorks (Standard)', hi: 'M', rows: [['MMB', 'Drehen'], ['Strg + MMB', 'Schieben'], ['Shift + MMB', 'Zoom']], resolveDrag: (b, s, c) => (b === 1 ? (c ? 'pan' : (s ? 'zoom' : 'orbit')) : (b === 2 ? 'pan' : 'none')) },
    { id: 'freecad', label: 'FreeCAD (CAD)', hi: 'M', rows: [['MMB + RMB', 'Drehen'], ['MMB', 'Schieben'], ['LMB', 'Drehen']], resolveDrag: (b, s, c) => (b === 1 ? (s ? 'orbit' : 'pan') : (b === 0 ? (c ? 'pan' : 'orbit') : (b === 2 ? 'orbit' : 'none'))) },
    { id: 'onshape', label: 'Onshape', hi: 'R', rows: [['RMB', 'Drehen'], ['MMB', 'Schieben'], ['Strg + RMB', 'Schieben']], resolveDrag: (b, s, c) => (b === 2 ? (c || s ? 'pan' : 'orbit') : (b === 1 ? 'pan' : 'none')) },
    { id: 'fusion', label: 'Autodesk Fusion', hi: 'M', rows: [['Shift + MMB', 'Drehen'], ['MMB', 'Schieben'], ['LMB', 'Drehen']], resolveDrag: (b, s) => (b === 1 ? (s ? 'orbit' : 'pan') : (b === 0 ? 'orbit' : (b === 2 ? 'pan' : 'none'))) },
    { id: 'creo', label: 'PTC Creo', hi: 'M', rows: [['MMB', 'Drehen'], ['Shift + MMB', 'Schieben'], ['Strg + MMB', 'Zoom']], resolveDrag: (b, s, c) => (b === 1 ? (s ? 'pan' : (c ? 'zoom' : 'orbit')) : (b === 2 ? 'pan' : 'none')) },
    { id: 'catia', label: 'CATIA V5 / 3DEXPERIENCE', hi: 'M', rows: [['MMB', 'Schieben'], ['Strg + MMB', 'Zoom'], ['MMB + RMB', 'Drehen']], resolveDrag: (b, s, c) => (b === 1 ? (c ? 'zoom' : (s ? 'orbit' : 'pan')) : (b === 2 ? 'orbit' : 'none')) },
    { id: 'nx', label: 'Siemens NX', hi: 'M', rows: [['MMB', 'Drehen'], ['Shift + MMB', 'Schieben'], ['Strg + MMB', 'Zoom']], resolveDrag: (b, s, c) => (b === 1 ? (s ? 'pan' : (c ? 'zoom' : 'orbit')) : (b === 2 ? 'pan' : 'none')) },
    { id: 'inventor', label: 'Autodesk Inventor', hi: 'M', rows: [['Shift + MMB', 'Drehen'], ['MMB', 'Schieben'], ['RMB', 'Drehen']], resolveDrag: (b, s) => (b === 1 ? (s ? 'orbit' : 'pan') : (b === 2 ? 'orbit' : 'none')) },
    { id: 'alias', label: 'Autodesk Alias', hi: 'L', rows: [['Alt + LMB', 'Drehen'], ['Alt + MMB', 'Schieben'], ['Alt + RMB', 'Zoom']], resolveDrag: (b, _s, _c, a) => (a ? (b === 0 ? 'orbit' : (b === 1 ? 'pan' : (b === 2 ? 'zoom' : 'none'))) : (b === 0 ? 'orbit' : (b === 1 || b === 2 ? 'pan' : 'none'))) },
    { id: 'maya', label: 'Autodesk Maya', hi: 'L', rows: [['Alt + LMB', 'Drehen'], ['Alt + MMB', 'Schieben'], ['Alt + RMB', 'Zoom']], resolveDrag: (b, _s, _c, a) => (a ? (b === 0 ? 'orbit' : (b === 1 ? 'pan' : (b === 2 ? 'zoom' : 'none'))) : (b === 0 ? 'orbit' : 'pan')) },
    { id: 'tinkercad', label: 'Tinkercad', hi: 'R', rows: [['RMB', 'Drehen'], ['MMB', 'Schieben'], ['Shift + RMB', 'Schieben']], resolveDrag: (b, s) => (b === 2 ? (s ? 'pan' : 'orbit') : (b === 1 ? 'pan' : (b === 0 ? 'orbit' : 'none'))) },
    { id: 'blender', label: 'Blender', hi: 'M', rows: [['MMB', 'Drehen'], ['Shift + MMB', 'Schieben'], ['Strg + MMB', 'Zoom']], resolveDrag: (b, s, c) => (b === 1 ? (s ? 'pan' : (c ? 'zoom' : 'orbit')) : (b === 0 ? 'orbit' : 'pan')) },
    { id: 'openscad', label: 'OpenSCAD', hi: 'L', rows: [['LMB', 'Drehen'], ['RMB', 'Schieben'], ['Shift + LMB', 'Schieben']], resolveDrag: (b, s) => (b === 0 ? (s ? 'pan' : 'orbit') : (b === 1 || b === 2 ? 'pan' : 'none')) },
    { id: 'hfss', label: 'Ansys HFSS / AEDT', hi: 'M', rows: [['Alt + LMB', 'Drehen'], ['Shift + LMB', 'Schieben'], ['MMB', 'Drehen']], resolveDrag: (b, s, _c, a) => (b === 1 ? 'orbit' : (b === 0 ? (s ? 'pan' : (a ? 'orbit' : 'orbit')) : 'pan')) }
  ];
  const ALLOWED_THEMES = ['solidcraft', 'navy'];
  const ALLOWED_CVD = ['off', 'protan', 'deutan', 'tritan'];
  const DEFAULT_APP_SETTINGS = { theme: 'solidcraft', uiScalePct: 100, colorVision: 'off', navPreset: 'solidworks' };

  function getCadNavPreset(id) {
    return CAD_NAV_PRESETS.find(p => p.id === id) || CAD_NAV_PRESETS[0];
  }

  function sanitizeAppSettings(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return Object.assign({}, DEFAULT_APP_SETTINGS);
    const theme = ALLOWED_THEMES.includes(raw.theme) ? raw.theme : DEFAULT_APP_SETTINGS.theme;
    const cvd = ALLOWED_CVD.includes(raw.colorVision) ? raw.colorVision : DEFAULT_APP_SETTINGS.colorVision;
    const scaleNum = Math.round(Number(raw.uiScalePct));
    const uiScalePct = Number.isFinite(scaleNum) ? Math.max(75, Math.min(200, scaleNum)) : 100;
    const navPreset = CAD_NAV_PRESETS.some(p => p.id === raw.navPreset) ? raw.navPreset : DEFAULT_APP_SETTINGS.navPreset;
    return { theme, uiScalePct, colorVision: cvd, navPreset };
  }

  function loadAppSettings() {
    try {
      const s = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (s && s.length <= 4096) return sanitizeAppSettings(JSON.parse(s));
    } catch (_e) {}
    return Object.assign({}, DEFAULT_APP_SETTINGS);
  }

  function saveAppSettings(s) {
    try { localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(sanitizeAppSettings(s))); } catch (_e) {}
  }

  function applyAppSettingsToDom(s) {
    document.documentElement.setAttribute('data-theme', s.theme);
    document.documentElement.setAttribute('data-cvd', s.colorVision);
    document.documentElement.style.fontSize = s.uiScalePct + '%';
    if (typeof drawScene === 'function' && gl) drawScene();
  }

  function renderNavMouseDiagram(preset) {
    const wrap = document.getElementById('navMouseDiagramWrap');
    const tbody = document.getElementById('navShortcutsBody');
    if (wrap) {
      while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('viewBox', '0 0 80 120');
      svg.setAttribute('width', '78');
      svg.setAttribute('height', '117');
      const mk = (tag, attrs) => {
        const el = document.createElementNS(ns, tag);
        for (const k of Object.keys(attrs)) el.setAttribute(k, attrs[k]);
        return el;
      };
      const hiCol = '#38bdf8';
      const baseCol = '#2b313c';
      svg.appendChild(mk('rect', { x: '10', y: '8', width: '60', height: '104', rx: '28', fill: '#1b1f26', stroke: '#64748b', 'stroke-width': '2' }));
      svg.appendChild(mk('path', { d: 'M12 48 L12 36 A26 26 0 0 1 38 10 L38 48 Z', fill: preset.hi === 'L' ? hiCol : baseCol, stroke: '#64748b', 'stroke-width': '1.2' }));
      svg.appendChild(mk('path', { d: 'M42 48 L42 10 A26 26 0 0 1 68 36 L68 48 Z', fill: preset.hi === 'R' ? hiCol : baseCol, stroke: '#64748b', 'stroke-width': '1.2' }));
      svg.appendChild(mk('rect', { x: '34', y: '18', width: '12', height: '24', rx: '5', fill: preset.hi === 'M' ? hiCol : '#475569', stroke: '#0f172a', 'stroke-width': '1.2' }));
      wrap.appendChild(svg);
    }
    if (tbody) {
      while (tbody.firstChild) tbody.removeChild(tbody.firstChild);
      for (const row of preset.rows) {
        const trEl = document.createElement('tr');
        const td1 = document.createElement('td');
        const kbd = document.createElement('kbd');
        kbd.className = 'cad-kbd';
        kbd.textContent = row[0];
        td1.appendChild(kbd);
        const td2 = document.createElement('td');
        td2.textContent = row[1];
        trEl.appendChild(td1);
        trEl.appendChild(td2);
        tbody.appendChild(trEl);
      }
    }
  }

  let appSettings = loadAppSettings();
  let draftSettings = Object.assign({}, appSettings);
  applyAppSettingsToDom(appSettings);

  // v3.13: Scene Color Overrides & Optional Front Trim Strip State
  const trimState = { enabled: false, pattern: 'horizontal_ribs', thickMm: 4.0 };
  const customSceneColors = { active: false, bracket: [0.15, 0.16, 0.18], board: [0.84, 0.75, 0.61], trim: [0.12, 0.13, 0.15] };

  function hexToRgb01(hex, fb) {
    const m = /^#([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return fb;
    const n = parseInt(m[1], 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  function buildTrimStripBinaryStl(lengthMm, heightMm, thickMm, pattern) {
    const tris = [];
    const pushBox = (x0, y0, z0, x1, y1, z1) => {
      const p000 = [x0, y0, z0], p100 = [x1, y0, z0], p110 = [x1, y1, z0], p010 = [x0, y1, z0];
      const p001 = [x0, y0, z1], p101 = [x1, y0, z1], p111 = [x1, y1, z1], p011 = [x0, y1, z1];
      const addQ = (a, b, c, d, nx, ny, nz) => {
        tris.push([nx, ny, nz, a, b, c]);
        tris.push([nx, ny, nz, a, c, d]);
      };
      addQ(p000, p010, p110, p100, 0, 0, -1); // bottom
      addQ(p001, p101, p111, p011, 0, 0, 1);  // top
      addQ(p000, p100, p101, p001, 0, -1, 0); // front
      addQ(p110, p010, p011, p111, 0, 1, 0);  // back
      addQ(p010, p000, p001, p011, -1, 0, 0); // left
      addQ(p100, p110, p111, p101, 1, 0, 0);  // right
    };
    pushBox(0, 0, 0, lengthMm, thickMm, heightMm);
    if (pattern === 'horizontal_ribs') {
      const nRibs = Math.max(3, Math.floor(heightMm / 3.8));
      const pitch = heightMm / nRibs;
      for (let r = 0; r < nRibs; r++) {
        const z0 = r * pitch + pitch * 0.25;
        pushBox(0, thickMm, z0, lengthMm, thickMm + 1.2, z0 + pitch * 0.42);
      }
    } else if (pattern === 'diagonal_45' || pattern === 'diamond_knurl') {
      const step = Math.max(18, lengthMm / 32);
      for (let x = 0; x < lengthMm - step * 0.5; x += step) {
        pushBox(x, thickMm, heightMm * 0.08, x + 2.6, thickMm + 1.1, heightMm * 0.92);
        if (pattern === 'diamond_knurl') {
          pushBox(x, thickMm, heightMm * 0.42, x + step * 0.72, thickMm + 1.1, heightMm * 0.42 + 2.0);
        }
      }
    }
    const buf = new ArrayBuffer(84 + tris.length * 50);
    const dv = new DataView(buf);
    const hdr = 'Bionik Shelf Trim Strip ' + Math.round(lengthMm) + 'x' + Math.round(heightMm) + 'x' + thickMm.toFixed(1) + 'mm';
    for (let i = 0; i < Math.min(79, hdr.length); i++) dv.setUint8(i, hdr.charCodeAt(i));
    dv.setUint32(80, tris.length, true);
    let off = 84;
    for (let i = 0; i < tris.length; i++) {
      const t = tris[i];
      dv.setFloat32(off, t[0], true); dv.setFloat32(off + 4, t[1], true); dv.setFloat32(off + 8, t[2], true);
      for (let k = 0; k < 3; k++) {
        const v = t[3 + k];
        dv.setFloat32(off + 12 + k * 12, v[0], true);
        dv.setFloat32(off + 16 + k * 12, v[1], true);
        dv.setFloat32(off + 20 + k * 12, v[2], true);
      }
      dv.setUint16(off + 48, 0, true);
      off += 50;
    }
    return buf;
  }

  function syncSupportInterfaceNote() {
    const sel = document.getElementById('selSupportInterface');
    const note = document.getElementById('supportInterfaceNote');
    if (!sel || !note) return;
    const mode = sel.value;
    if (mode === 'ironed_interface') {
      note.textContent = 'Single-Material Support-Ironing (Bambu Studio ≥ 2.9.1 Develop Mode): Rectilinear, 0 mm Spacing, Top-Z ≥ 0,2 mm! (+~4 Min. Druckzeit; Ablösen pro Filament testen.)';
    } else if (mode === 'petg_interface') {
      note.textContent = '⚠️ Multi-Material PETG-Interface für PLA (AMS/MMU nötig): 2 Layer, 0 mm Top-Z, 0 mm Spacing. WICHTIG: Spülvolumen PETG→PLA stark erhöhen, sonst bricht die Layerhaftung!';
    } else {
      note.textContent = 'Standard: Baum-Stützen nur von der Druckplatte.';
    }
  }

  const selSupportIntEl = document.getElementById('selSupportInterface');
  if (selSupportIntEl) {
    selSupportIntEl.addEventListener('change', () => {
      syncSupportInterfaceNote();
      if (typeof scheduleSaveProject === 'function') scheduleSaveProject();
    });
    syncSupportInterfaceNote();
  }

  const chkTrimEl = document.getElementById('chkTrimEnabled');
  const trimRowEl = document.getElementById('trimOptionsRow');
  const selTrimPatEl = document.getElementById('selTrimPattern');
  const inpTrimThkEl = document.getElementById('inpTrimThick');
  const btnExportTrimEl = document.getElementById('btnExportTrimStl');
  if (chkTrimEl) chkTrimEl.addEventListener('change', () => {
    trimState.enabled = Boolean(chkTrimEl.checked);
    if (trimRowEl) trimRowEl.classList.toggle('hidden', !trimState.enabled);
    drawScene();
  });
  if (selTrimPatEl) selTrimPatEl.addEventListener('change', () => { trimState.pattern = selTrimPatEl.value; drawScene(); });
  if (inpTrimThkEl) inpTrimThkEl.addEventListener('input', () => {
    trimState.thickMm = Math.max(2, Math.min(12, Number(inpTrimThkEl.value) || 4));
    drawScene();
  });
  if (btnExportTrimEl) btnExportTrimEl.addEventListener('click', () => {
    const p = computeBracketParams();
    const buf = buildTrimStripBinaryStl(p.shelfLength, p.boardThick, trimState.thickMm, trimState.pattern);
    const blob = new Blob([buf], { type: 'application/octet-stream' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'zierleiste_' + Math.round(p.shelfLength) + 'x' + Math.round(p.boardThick) + '_' + trimState.pattern + '.stl';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  });

  const inpColBr = document.getElementById('inpColorBracket');
  const inpColBd = document.getElementById('inpColorBoard');
  const inpColTr = document.getElementById('inpColorTrim');
  const btnResetCol = document.getElementById('btnResetSceneColors');
  const onColorPick = () => {
    customSceneColors.active = true;
    if (inpColBr) customSceneColors.bracket = hexToRgb01(inpColBr.value, customSceneColors.bracket);
    if (inpColBd) customSceneColors.board = hexToRgb01(inpColBd.value, customSceneColors.board);
    if (inpColTr) customSceneColors.trim = hexToRgb01(inpColTr.value, customSceneColors.trim);
    drawScene();
  };
  if (inpColBr) inpColBr.addEventListener('input', onColorPick);
  if (inpColBd) inpColBd.addEventListener('input', onColorPick);
  if (inpColTr) inpColTr.addEventListener('input', onColorPick);
  if (btnResetCol) btnResetCol.addEventListener('click', () => {
    customSceneColors.active = false;
    drawScene();
  });

  const btnOpenSlicerEl = document.getElementById('btnOpenInSlicer');
  if (btnOpenSlicerEl) {
    btnOpenSlicerEl.addEventListener('click', async () => {
      const p = computeBracketParams();
      if (isTauriDesktop) {
        btnOpenSlicerEl.disabled = true;
        try {
          const msg = await window.__TAURI__.core.invoke('open_in_slicer', {
            params: {
              shelfDepthMm: p.shelfDepth,
              targetLoadKg: p.targetLoadKg,
              bracketCount: p.bracketCount,
              beefScale: clampNum(document.getElementById('inpBeef').value, 80, 135, 100) / 100.0,
              mirrorZ: p.mirrorZ,
              designType: p.designType,
              wallScrewD: p.wallScrewD,
              shelfScrewD: p.shelfScrewD,
              screwHead: p.screwHead,
              exportOrient: p.exportOrient,
              slicerProfile: p.slicerProfile,
              supportInterfaceMode: p.supportInterfaceMode,
              slicerWalls: Math.round(p.slicerParams.wallCount),
              slicerInfillPct: Math.round(p.slicerParams.infillPct),
              slicerInfillPattern: p.slicerParams.infillPattern,
              slicerLayerHeightMm: p.slicerParams.layerHeightMm,
              slicerLineWidthMm: p.slicerParams.lineWidthMm,
              slicerTopBotLayers: Math.round(p.slicerParams.topBotLayers)
            },
            step3d: 1.0,
            baseName: 'bionik_' + p.designType + '_' + Math.round(p.L) + 'x' + Math.round(p.H)
          });
          showProjectStatus('projLoaded', false);
          if (msg) console.info('[Slicer Launch]', msg);
        } catch (err) {
          console.error('[Slicer Launch Error]', err);
        } finally {
          btnOpenSlicerEl.disabled = false;
        }
      } else {
        const btn3mfEl = document.getElementById('btnExport3mf');
        if (btn3mfEl) btn3mfEl.click();
      }
    });
  }

  // =========================================================================
  // 9. SECURE SIGNED 1-CLICK UPDATER (DESKTOP TAURI ED25519 + PWA + STANDALONE)
  // =========================================================================
  const APP_SEMVER = '3.13.0';
  const AUTO_UPDATE_KEY = 'bionik_auto_update_optin';
  const UPD_LAST_CHECK_KEY = 'bionik_upd_last_checked';
  const UPD_SKIP_VER_KEY = 'bionik_upd_skipped_ver';
  const UPD_SNOOZE_KEY = 'bionik_upd_snooze_until';
  const MANUAL_COOLDOWN_MS = 30000;
  const SNOOZE_MS = 3 * 24 * 60 * 60 * 1000;
  const GITHUB_RELEASE_API = 'https://api.github.com/repos/23parsival23/bionischer-regalhalter/releases/latest';
  const RELEASES_LATEST_URL = 'https://github.com/23parsival23/bionischer-regalhalter/releases/latest';
  const ALLOWED_RELEASE_URL_RE = /^https:\/\/github\.com\/23parsival23\/bionischer-regalhalter\/releases\/.+$/;

  let swRegistration = null;
  let swReloadPending = false;
  let desktopSignedUpdateReady = false;
  let updateCheckBusy = false;
  let lastManualCheckMs = 0;
  let updaterState = { kind: 'offline', ver: null };

  function parseSemverParts(raw) {
    const clean = String(raw || '').trim().replace(/^v/i, '').split('-')[0];
    const parts = clean.split('.').map(n => parseInt(n, 10));
    if (parts.length < 2 || parts.some(x => !Number.isFinite(x) || x < 0)) return null;
    return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
  }

  function compareSemver(remoteVer, currentVer) {
    const a = parseSemverParts(remoteVer);
    const b = parseSemverParts(currentVer);
    if (!a || !b) return 0;
    for (let i = 0; i < 3; i++) {
      if (a[i] > b[i]) return 1;
      if (a[i] < b[i]) return -1;
    }
    return 0;
  }

  function sanitizeReleaseUrl(rawUrl) {
    const s = String(rawUrl || '').trim();
    return ALLOWED_RELEASE_URL_RE.test(s) ? s : RELEASES_LATEST_URL;
  }

  function getAutoUpdateOptIn() {
    try {
      const v = localStorage.getItem(AUTO_UPDATE_KEY);
      // Default true per v3.12 (checks startup & daily unless explicitly disabled)
      return v === null ? true : v === 'true';
    } catch (_e) {
      return true;
    }
  }

  function setAutoUpdateOptIn(enabled) {
    try {
      localStorage.setItem(AUTO_UPDATE_KEY, enabled ? 'true' : 'false');
    } catch (_e) {}
  }

  function getLastCheckedAt() {
    try { return localStorage.getItem(UPD_LAST_CHECK_KEY) || ''; } catch (_e) { return ''; }
  }
  function setLastCheckedAt(iso) {
    try { localStorage.setItem(UPD_LAST_CHECK_KEY, iso); } catch (_e) {}
  }
  function getSkippedVersion() {
    try { return localStorage.getItem(UPD_SKIP_VER_KEY) || ''; } catch (_e) { return ''; }
  }
  function setSkippedVersion(ver) {
    try { localStorage.setItem(UPD_SKIP_VER_KEY, String(ver || '')); } catch (_e) {}
  }
  function getRemindUntilMs() {
    try {
      const n = Number(localStorage.getItem(UPD_SNOOZE_KEY));
      return Number.isFinite(n) && n > 0 ? n : 0;
    } catch (_e) { return 0; }
  }
  function setRemindUntilMs(ms) {
    try { localStorage.setItem(UPD_SNOOZE_KEY, String(Math.max(0, Math.round(ms)))); } catch (_e) {}
  }
  function formatLastChecked(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString();
  }
  function shouldSuppressNotification(ver) {
    if (!ver) return false;
    if (getSkippedVersion() === ver) return true;
    if (Date.now() < getRemindUntilMs()) return true;
    return false;
  }

  function syncUpdaterModalText() {
    const metaEl = document.getElementById('updCurrentMeta');
    const edition = isTauriDesktop
      ? 'Desktop (Tauri v2 / Rust)'
      : ((location.protocol === 'file:') ? 'Standalone HTML' : 'Web-App / Offline PWA');
    if (metaEl) metaEl.textContent = 'v' + APP_SEMVER + ' • ' + edition;

    const lastTxt = 'Zuletzt geprüft: ' + formatLastChecked(getLastCheckedAt());
    const lastEl = document.getElementById('updLastChecked');
    if (lastEl) lastEl.textContent = lastTxt;
    const setLastEl = document.getElementById('settingsUpdLast');
    if (setLastEl) setLastEl.textContent = formatLastChecked(getLastCheckedAt());
    const setVerEl = document.getElementById('settingsUpdVer');
    if (setVerEl) setVerEl.textContent = 'v' + APP_SEMVER;

    const statEl = document.getElementById('updStatusText');
    if (statEl) {
      if (updaterState.kind === 'offline') statEl.textContent = tr('updStatOffline');
      else if (updaterState.kind === 'checking') statEl.textContent = tr('updStatChecking');
      else if (updaterState.kind === 'uptodate') statEl.textContent = tr('updStatUpToDate', { cur: APP_SEMVER });
      else if (updaterState.kind === 'avail') statEl.textContent = tr('updStatAvail', { new: updaterState.ver || '', cur: APP_SEMVER });
      else if (updaterState.kind === 'signed') statEl.textContent = tr('updStatSignedAvail', { new: updaterState.ver || '' });
      else if (updaterState.kind === 'pwaready') statEl.textContent = tr('updStatPwaReady');
      else if (updaterState.kind === 'installing') statEl.textContent = tr('updStatInstalling');
      else if (updaterState.kind === 'private404') statEl.textContent = tr('updStatRepoPrivate');
      else if (updaterState.kind === 'error') statEl.textContent = tr('updStatErr');
    }

    const instSpan = document.getElementById('t_updBtnInstall');
    if (instSpan) {
      instSpan.textContent = desktopSignedUpdateReady ? 'Installieren (schließt App)' : tr('updBtnInstallPwa');
    }
    const hasNewVer = (updaterState.kind === 'signed' || updaterState.kind === 'avail') && Boolean(updaterState.ver);
    const btnSkip = document.getElementById('btnSkipUpdate');
    const btnSnooze = document.getElementById('btnSnoozeUpdate');
    if (btnSkip) btnSkip.classList.toggle('hidden', !hasNewVer);
    if (btnSnooze) btnSnooze.classList.toggle('hidden', !hasNewVer);
  }

  function markUpdateAvailable(hasUpdate, ver) {
    const suppressed = hasUpdate && ver ? shouldSuppressNotification(ver) : false;
    const show = hasUpdate && !suppressed;
    const dot = document.getElementById('updateBadgeDot');
    if (dot) dot.classList.toggle('hidden', !show);
    const pill = document.getElementById('btnUpdatePill');
    const pillTxt = document.getElementById('updatePillText');
    if (pill) {
      pill.classList.toggle('hidden', !show);
      if (show && pillTxt) pillTxt.textContent = ver ? ('Update auf v' + ver) : 'Update verfügbar';
    }
  }

  function openUpdateModal() {
    const modal = document.getElementById('updateModal');
    const chk = document.getElementById('chkAutoUpdateCheck');
    if (chk) chk.checked = getAutoUpdateOptIn();
    syncUpdaterModalText();
    if (modal) modal.classList.remove('hidden');
  }

  function closeUpdateModal() {
    const modal = document.getElementById('updateModal');
    if (modal) modal.classList.add('hidden');
  }

  async function fetchGitHubLatestRelease() {
    const resp = await fetch(GITHUB_RELEASE_API, {
      method: 'GET',
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer'
    });
    if (!resp.ok) {
      const err = new Error('HTTP ' + resp.status);
      err.httpStatus = resp.status;
      throw err;
    }
    const data = await resp.json();
    if (!data || typeof data !== 'object') throw new Error('Invalid release payload');
    const tag = String(data.tag_name || data.name || '').trim().replace(/^v/i, '');
    const notes = String(data.body || '').trim() || 'No English release notes provided on GitHub.';
    const url = sanitizeReleaseUrl(data.html_url);
    return { version: tag, notes: notes.slice(0, 16000), url };
  }

  async function checkForUpdates(isAuto) {
    if (updateCheckBusy) return null;
    if (!isAuto && (Date.now() - lastManualCheckMs) < MANUAL_COOLDOWN_MS) {
      syncUpdaterModalText();
      return null;
    }
    if (!isAuto) lastManualCheckMs = Date.now();
    updateCheckBusy = true;
    const btnCheck = document.getElementById('btnCheckUpdates');
    const btnInstall = document.getElementById('btnInstallUpdate');
    const linkGh = document.getElementById('linkReleaseDownload');
    const notesBox = document.getElementById('updNotesBox');
    const progWrap = document.getElementById('updProgressWrap');
    if (btnCheck) btnCheck.disabled = true;
    if (progWrap) progWrap.classList.add('hidden');
    if (!isAuto) {
      updaterState = { kind: 'checking', ver: null };
      syncUpdaterModalText();
    }

    try {
      desktopSignedUpdateReady = false;
      if (btnInstall) btnInstall.classList.add('hidden');
      if (linkGh) linkGh.classList.add('hidden');

      // 1. Desktop (Tauri v2 + Ed25519 Signed Updater if public key compiled)
      if (isTauriDesktop) {
        const res = await window.__TAURI__.core.invoke('check_desktop_update');
        if (res && res.signedUpdaterReady) {
          if (res.updateAvailable && res.latestVersion && compareSemver(res.latestVersion, APP_SEMVER) > 0) {
            desktopSignedUpdateReady = true;
            updaterState = { kind: 'signed', ver: res.latestVersion };
            if (notesBox) notesBox.textContent = String(res.releaseNotes || 'Release v' + res.latestVersion + ' ready for 1-click installation.');
            if (btnInstall) btnInstall.classList.remove('hidden');
            if (linkGh) {
              linkGh.href = sanitizeReleaseUrl(res.releaseUrl);
              linkGh.classList.remove('hidden');
            }
            markUpdateAvailable(true, res.latestVersion);
            setLastCheckedAt(new Date().toISOString());
            syncUpdaterModalText();
            return { updateAvailable: true, mode: 'tauri-signed', version: res.latestVersion };
          }
          // Already up to date on signed channel — still show latest English GitHub notes on manual check
          updaterState = { kind: 'uptodate', ver: null };
          setLastCheckedAt(new Date().toISOString());
          if (!isAuto && notesBox) {
            try {
              const gh = await fetchGitHubLatestRelease();
              notesBox.textContent = gh.notes;
            } catch (_e) {
              notesBox.textContent = 'Running latest signed release v' + APP_SEMVER + '.';
            }
          }
          markUpdateAvailable(false);
          syncUpdaterModalText();
          return { updateAvailable: false, mode: 'tauri-signed', version: APP_SEMVER };
        }
      }

      // 2. PWA Service Worker update ping (if running on HTTPS / localhost)
      if (swRegistration && typeof swRegistration.update === 'function') {
        try { await swRegistration.update(); } catch (_e) {}
      }
      const pwaWaiting = Boolean(swRegistration && swRegistration.waiting);

      // 3. GitHub Releases latest API check (returns English Release Notes verbatim)
      const gh = await fetchGitHubLatestRelease();
      setLastCheckedAt(new Date().toISOString());
      if (notesBox) notesBox.textContent = gh.notes;
      const isNewer = Boolean(gh.version && compareSemver(gh.version, APP_SEMVER) > 0);

      if (pwaWaiting) {
        updaterState = { kind: 'pwaready', ver: gh.version || APP_SEMVER };
        if (btnInstall) btnInstall.classList.remove('hidden');
        if (linkGh && isNewer) {
          linkGh.href = gh.url;
          linkGh.classList.remove('hidden');
        }
        markUpdateAvailable(true, gh.version || APP_SEMVER);
      } else if (isNewer) {
        updaterState = { kind: 'avail', ver: gh.version };
        if (linkGh) {
          linkGh.href = gh.url;
          linkGh.classList.remove('hidden');
        }
        markUpdateAvailable(true, gh.version);
      } else {
        updaterState = { kind: 'uptodate', ver: null };
        markUpdateAvailable(false);
      }
      syncUpdaterModalText();
      return { updateAvailable: isNewer || pwaWaiting, version: gh.version || APP_SEMVER, pwaWaiting };
    } catch (err) {
      if (!isAuto) {
        const is404 = err && err.httpStatus === 404;
        updaterState = { kind: is404 ? 'private404' : 'error', ver: null };
        if (is404 && linkGh) {
          linkGh.href = RELEASES_LATEST_URL;
          linkGh.classList.remove('hidden');
        }
        syncUpdaterModalText();
      }
      return null;
    } finally {
      if (btnCheck) btnCheck.disabled = false;
      updateCheckBusy = false;
    }
  }

  async function installAvailableUpdate() {
    const btnCheck = document.getElementById('btnCheckUpdates');
    const btnInstall = document.getElementById('btnInstallUpdate');
    const progWrap = document.getElementById('updProgressWrap');
    const progBar = document.getElementById('updProgressBar');
    const progTxt = document.getElementById('updProgressText');

    if (desktopSignedUpdateReady && isTauriDesktop) {
      updaterState = { kind: 'installing', ver: updaterState.ver };
      syncUpdaterModalText();
      if (btnCheck) btnCheck.disabled = true;
      if (btnInstall) btnInstall.disabled = true;
      if (progWrap) progWrap.classList.remove('hidden');
      let unlisten = null;
      try {
        if (window.__TAURI__.event && typeof window.__TAURI__.event.listen === 'function') {
          unlisten = await window.__TAURI__.event.listen('updater-progress', (ev) => {
            const pl = ev && ev.payload ? ev.payload : {};
            const dl = Number(pl.downloaded) || 0;
            const tot = Number(pl.total) || 0;
            if (tot > 0 && progBar && progTxt) {
              const pct = Math.min(100, Math.round((dl / tot) * 100));
              progBar.value = pct;
              progTxt.textContent = pct + ' % (' + (dl / (1024 * 1024)).toFixed(1) + ' / ' + (tot / (1024 * 1024)).toFixed(1) + ' MB)';
            } else if (progTxt) {
              progTxt.textContent = (dl / (1024 * 1024)).toFixed(1) + ' MB';
            }
          });
        }
        await window.__TAURI__.core.invoke('install_desktop_update');
      } catch (_err) {
        if (typeof unlisten === 'function') unlisten();
        updaterState = { kind: 'error', ver: null };
        syncUpdaterModalText();
        if (btnCheck) btnCheck.disabled = false;
        if (btnInstall) btnInstall.disabled = false;
      }
      return;
    }

    if (swRegistration && swRegistration.waiting) {
      swReloadPending = true;
      swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
  }

  const btnOpenUpdates = document.getElementById('btnOpenUpdates');
  const btnUpdatePill = document.getElementById('btnUpdatePill');
  const btnSkipUpdate = document.getElementById('btnSkipUpdate');
  const btnSnoozeUpdate = document.getElementById('btnSnoozeUpdate');
  const btnCloseUpdateModal = document.getElementById('btnCloseUpdateModal');
  const updateModalEl = document.getElementById('updateModal');
  const chkAutoUpdateEl = document.getElementById('chkAutoUpdateCheck');
  const btnCheckUpdatesEl = document.getElementById('btnCheckUpdates');
  const btnInstallUpdateEl = document.getElementById('btnInstallUpdate');

  if (btnOpenUpdates) btnOpenUpdates.addEventListener('click', openUpdateModal);
  if (btnUpdatePill) btnUpdatePill.addEventListener('click', openUpdateModal);
  if (btnSkipUpdate) {
    btnSkipUpdate.addEventListener('click', () => {
      if (updaterState.ver) setSkippedVersion(updaterState.ver);
      markUpdateAvailable(false);
      closeUpdateModal();
    });
  }
  if (btnSnoozeUpdate) {
    btnSnoozeUpdate.addEventListener('click', () => {
      setRemindUntilMs(Date.now() + SNOOZE_MS);
      markUpdateAvailable(false);
      closeUpdateModal();
    });
  }
  if (btnCloseUpdateModal) btnCloseUpdateModal.addEventListener('click', closeUpdateModal);
  if (updateModalEl) {
    updateModalEl.addEventListener('click', (e) => {
      if (e.target === updateModalEl) closeUpdateModal();
    });
  }

  // Settings Modal wiring
  const settingsModalEl = document.getElementById('settingsModal');
  const btnOpenSettings = document.getElementById('btnOpenSettings');
  const btnCloseSettingsX = document.getElementById('btnCloseSettingsX');
  const selSettingTheme = document.getElementById('selSettingTheme');
  const inpSettingScale = document.getElementById('inpSettingScale');
  const lblSettingScaleVal = document.getElementById('lblSettingScaleVal');
  const selSettingCvd = document.getElementById('selSettingCvd');
  const selSettingNavPreset = document.getElementById('selSettingNavPreset');
  const chkSettingsAutoUpdate = document.getElementById('chkSettingsAutoUpdate');
  const btnSettingsCheckUpdates = document.getElementById('btnSettingsCheckUpdates');
  const btnSettingsOpenUpdateDlg = document.getElementById('btnSettingsOpenUpdateDlg');
  const btnSettingsDefaults = document.getElementById('btnSettingsDefaults');
  const btnSettingsCancel = document.getElementById('btnSettingsCancel');
  const btnSettingsApply = document.getElementById('btnSettingsApply');
  const btnSettingsOk = document.getElementById('btnSettingsOk');

  if (selSettingNavPreset) {
    while (selSettingNavPreset.firstChild) selSettingNavPreset.removeChild(selSettingNavPreset.firstChild);
    for (const p of CAD_NAV_PRESETS) {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.label;
      selSettingNavPreset.appendChild(opt);
    }
  }

  function syncSettingsControls(s) {
    if (selSettingTheme) selSettingTheme.value = s.theme;
    if (inpSettingScale) inpSettingScale.value = String(s.uiScalePct);
    if (lblSettingScaleVal) lblSettingScaleVal.textContent = s.uiScalePct + ' %';
    if (selSettingCvd) selSettingCvd.value = s.colorVision;
    if (selSettingNavPreset) selSettingNavPreset.value = s.navPreset;
    if (chkSettingsAutoUpdate) chkSettingsAutoUpdate.checked = getAutoUpdateOptIn();
    renderNavMouseDiagram(getCadNavPreset(s.navPreset));
    syncUpdaterModalText();
  }

  function openSettingsModal() {
    draftSettings = Object.assign({}, appSettings);
    syncSettingsControls(draftSettings);
    if (settingsModalEl) settingsModalEl.classList.remove('hidden');
  }

  function closeSettingsModal(revert) {
    if (revert) applyAppSettingsToDom(appSettings);
    if (settingsModalEl) settingsModalEl.classList.add('hidden');
  }

  function commitDraftSettings() {
    appSettings = sanitizeAppSettings(draftSettings);
    saveAppSettings(appSettings);
    applyAppSettingsToDom(appSettings);
  }

  document.querySelectorAll('.settings-rail-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.settingsTab || 'appearance';
      document.querySelectorAll('.settings-rail-btn').forEach(b => b.classList.toggle('active', b === btn));
      const pApp = document.getElementById('settingsPaneAppearance');
      const pNav = document.getElementById('settingsPaneNavigation');
      const pUpd = document.getElementById('settingsPaneUpdates');
      if (pApp) pApp.classList.toggle('hidden', tab !== 'appearance');
      if (pNav) pNav.classList.toggle('hidden', tab !== 'navigation');
      if (pUpd) pUpd.classList.toggle('hidden', tab !== 'updates');
    });
  });

  if (btnOpenSettings) btnOpenSettings.addEventListener('click', openSettingsModal);
  if (btnCloseSettingsX) btnCloseSettingsX.addEventListener('click', () => closeSettingsModal(true));
  if (settingsModalEl) {
    settingsModalEl.addEventListener('click', (e) => {
      if (e.target === settingsModalEl) closeSettingsModal(true);
    });
  }
  if (selSettingTheme) selSettingTheme.addEventListener('change', () => { draftSettings.theme = selSettingTheme.value; applyAppSettingsToDom(sanitizeAppSettings(draftSettings)); });
  if (inpSettingScale) inpSettingScale.addEventListener('input', () => {
    const v = Math.round(Number(inpSettingScale.value)) || 100;
    draftSettings.uiScalePct = Math.max(75, Math.min(200, v));
    if (lblSettingScaleVal) lblSettingScaleVal.textContent = draftSettings.uiScalePct + ' %';
    applyAppSettingsToDom(sanitizeAppSettings(draftSettings));
  });
  if (selSettingCvd) selSettingCvd.addEventListener('change', () => { draftSettings.colorVision = selSettingCvd.value; applyAppSettingsToDom(sanitizeAppSettings(draftSettings)); });
  if (selSettingNavPreset) selSettingNavPreset.addEventListener('change', () => {
    draftSettings.navPreset = selSettingNavPreset.value;
    renderNavMouseDiagram(getCadNavPreset(draftSettings.navPreset));
  });
  if (chkSettingsAutoUpdate) chkSettingsAutoUpdate.addEventListener('change', () => {
    const en = Boolean(chkSettingsAutoUpdate.checked);
    setAutoUpdateOptIn(en);
    if (chkAutoUpdateEl) chkAutoUpdateEl.checked = en;
  });
  if (btnSettingsCheckUpdates) btnSettingsCheckUpdates.addEventListener('click', () => checkForUpdates(false));
  if (btnSettingsOpenUpdateDlg) btnSettingsOpenUpdateDlg.addEventListener('click', () => { closeSettingsModal(true); openUpdateModal(); });
  if (btnSettingsDefaults) btnSettingsDefaults.addEventListener('click', () => {
    draftSettings = Object.assign({}, DEFAULT_APP_SETTINGS);
    syncSettingsControls(draftSettings);
    applyAppSettingsToDom(draftSettings);
  });
  if (btnSettingsCancel) btnSettingsCancel.addEventListener('click', () => closeSettingsModal(true));
  if (btnSettingsApply) btnSettingsApply.addEventListener('click', () => commitDraftSettings());
  if (btnSettingsOk) btnSettingsOk.addEventListener('click', () => { commitDraftSettings(); closeSettingsModal(false); });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (settingsModalEl && !settingsModalEl.classList.contains('hidden')) closeSettingsModal(true);
      else if (updateModalEl && !updateModalEl.classList.contains('hidden')) closeUpdateModal();
    }
  });
  if (chkAutoUpdateEl) {
    chkAutoUpdateEl.checked = getAutoUpdateOptIn();
    chkAutoUpdateEl.addEventListener('change', () => {
      const enabled = Boolean(chkAutoUpdateEl.checked);
      setAutoUpdateOptIn(enabled);
      if (enabled) checkForUpdates(false);
    });
  }
  if (btnCheckUpdatesEl) btnCheckUpdatesEl.addEventListener('click', () => checkForUpdates(false));
  if (btnInstallUpdateEl) btnInstallUpdateEl.addEventListener('click', installAvailableUpdate);

  // Expose pure helpers on window only for safe automated testing of SVG / persistence / updater
  window.__BionikStudioApi = {
    buildDrillTemplateSvg: () => buildDrillTemplateSvg(computeBracketParams()),
    serializeProjectState,
    applyProjectState,
    compareSemver,
    checkForUpdates: () => checkForUpdates(false),
    getAutoUpdateOptIn
  };

  if (isTauriDesktop) {
    // Unregister any leftover Service Worker & clear stale caches inside Tauri desktop shell
    if ('serviceWorker' in navigator && typeof navigator.serviceWorker.getRegistrations === 'function') {
      navigator.serviceWorker.getRegistrations().then(regs => regs.forEach(r => { try { r.unregister(); } catch (_e) {} })).catch(() => {});
    }
    if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
      caches.keys().then(keys => keys.forEach(k => { try { caches.delete(k); } catch (_e) {} })).catch(() => {});
    }
  } else if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swReloadPending) window.location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).then((reg) => {
        swRegistration = reg;
        if (reg.waiting) {
          updaterState = { kind: 'pwaready', ver: APP_SEMVER };
          markUpdateAvailable(true);
          const btnInst = document.getElementById('btnInstallUpdate');
          if (btnInst) btnInst.classList.remove('hidden');
          syncUpdaterModalText();
        }
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', () => {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              updaterState = { kind: 'pwaready', ver: APP_SEMVER };
              markUpdateAvailable(true);
              const btnInst = document.getElementById('btnInstallUpdate');
              if (btnInst) btnInst.classList.remove('hidden');
              syncUpdaterModalText();
            }
          });
        });
      }).catch(() => {});
    });
  }

  // Boot (100% offline unless user previously opted in via checkbox)
  populateBoardMaterialDropdown(false);
  populateFilamentDropdown();
  applyStaticTranslations();
  let restored = false;
  try {
    const savedStr = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('bionik_regalhalter_studio_v38') || localStorage.getItem('bionik_regalhalter_studio_v37') || localStorage.getItem('bionik_regalhalter_studio_v36');
    if (savedStr && savedStr.length <= 32768) {
      const parsed = JSON.parse(savedStr, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
      restored = applyProjectState(parsed);
    }
  } catch (_e) {}
  if (!restored) {
    syncFemModeUi();
    syncInfillUi();
    syncViewModeUi();
    updateAll(true);
  } else {
    syncFemModeUi();
    syncViewModeUi();
  }
  resetCamera();
  if (getAutoUpdateOptIn()) {
    setTimeout(() => { checkForUpdates(true); }, 1200);
  }
})();
