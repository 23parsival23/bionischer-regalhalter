/* Bionik-Regalhalter Studio v3.0 - Hardened 3D SDF, Marching Cubes & 3D Voxel-FEM Core
 * Self-contained factory so it runs cleanly on the main thread, inside a Blob Web Worker,
 * under file:// double-click, and under strict CSP without eval or external scripts.
 */
function createBionicMeshCore() {
  'use strict';

  const MAX_VOXELS = 45000000;

  const MC_HEX = "|083|019|183981|12a|08312a|92a029|2832a8a98|3b2|0b28b0|19023b|1b219b98b|3a1ba3|0a108a8ba|3903b9ba9|98aa8b|478|430734|019847|419471731|12a847|34730412a|92a902847|2a9297273794|8473b2|b47b24204|90184723b|47b94b9b2921|3a13ba784|1ba14b1047b4|47890b9bab03|47b4b99ba|954|954083|054150|854835315|12a954|30812a495|52a542402|2a5325354348|95423b|0b208b495|05401523b|21525828b485|a3ba13954|4950818a18ba|54050b5bab03|54858aa8b|978579|930953573|078017157|153357|978957a12|a12950530573|802825857a52|2a5253357|7957893b2|95797292027b|23b018178157|b21b17715|958857a13a3b|5705097b010aba0|ba0b03a50807570|ba57b5|a65|0835a6|9015a6|1831985a6|165261|165126308|965906026|598582526328|23ba65|b08b20a65|01923b5a6|5a61929b298b|63b653513|08b0b50515b6|3b6036065059|65969bb98|5a6478|43047365a|1905a6847|a65197173794|612651478|125526304347|847905065026|739794329596269|3b2784a65|5a647242027b|01947823b5a6|9219b294b7b45a6|8473b53515b6|51b5b610b7b404b|059065036b63847|65969b4797b9|a4964a|4a649a083|a01a60640|83181686461a|149124264|308129249264|024426|832824426|a49a64b23|08228b49a4a6|3b201606461a|64161a48121b8b1|964936913b63|8b1810b61914641|3b6360064|648b68|7a678a89a|0730a709a67a|a671a7178180|a67a71173|126168189867|269291679093739|780706602|732672|23ba68a89867|20727b09767a9a7|1801781a767a23b|b21b17a61671|896867916b63136|091b67|7807063b0b60|7b6|76b|308b76|019b76|819831b76|a126b7|12a3086b7|2902a96b7|6b72a3a83a98|723627|708760620|276237019|162186198876|a76a17137|a7617a187108|03707a0a96a7|76a7a88a9|684b86|36b306046|86b846901|946963931b36|6846b82a1|12a30b06b046|4b846b0292a9|a93a32943b36463|823842462|042462|190234246438|194142246|8138618466a1|a10a06604|4634386a3039a93|a946a4|49576b|083495b76|50154076b|b76834354315|954a1276b|6b712a083495|76b54a42a402|348354325a52b76|723762549|954086062687|362376150540|628687218485158|954a16176137|16a176107870954|40a4a503a6a737a|76a7a854a48a|6956b9b89|36b063056095|0b805b01556b|6b3635531|12a95b9b8b56|0b306b09656912a|b85b56805a52025|6b36352a3a53|589528562382|956960062|158180568382628|156216|13616a386569896|a10a06950560|03856a|a56|b5a75b|b5ab75830|5b75ab190|a75ab7981831|b12b71751|08312717572b|9759279022b7|75272b592328982|25a235375|820852875a25|9015a35373a2|982921872a25752|135375|087071175|903935537|987597|5845a8ab8|5045b05abb30|01984a8aba45|ab4a45b34941314|2512852b8458|04b0b345b2b151b|0250592b5458b85|9452b3|25a352345384|5a2524420|3a235a385458019|5a2524192942|845853351|045105|845853905035|945|4b749b9ab|0834979b79ab|1ab1b414074b|3143481a474bab4|4b79b492b912|9749b791b2b1083|b74b42240|b74b42834324|29a279237749|9a7974a27870207|37a3a274a1a040a|1a2874|491417713|491417081871|403743|487|9a8ab8|30939bb9a|01a0a88ab|31ab3a|12b1b99b8|30939b1292b9|02b80b|32b|23828aa89|9a2092|23828a0181a8|1a2|138918|091|038|";
  const TRI_TABLE = MC_HEX.split('|').slice(0, 256).map(function (s) {
    const arr = [];
    for (let i = 0; i < s.length; i++) arr.push(parseInt(s[i], 16));
    return arr;
  });
  const EDGE_MASK = new Int32Array(256);
  for (let c = 0; c < 256; c++) {
    let m = 0;
    const row = TRI_TABLE[c];
    for (let i = 0; i < row.length; i++) m |= (1 << row[i]);
    EDGE_MASK[c] = m;
  }
  const C_OFF = [[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
  const E_PAIR = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];

  function clamp(v, lo, hi, fb) {
    if (!Number.isFinite(v)) return fb;
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function evalCentripetalCR(p0, p1, p2, p3, t) {
    const d01 = Math.max(1e-4, Math.sqrt(Math.hypot(p1[0] - p0[0], p1[1] - p0[1])));
    const d12 = Math.max(1e-4, Math.sqrt(Math.hypot(p2[0] - p1[0], p2[1] - p1[1])));
    const d23 = Math.max(1e-4, Math.sqrt(Math.hypot(p3[0] - p2[0], p3[1] - p2[1])));
    const t0 = 0, t1 = t0 + d01, t2 = t1 + d12, t3 = t2 + d23;
    const u = t1 + t * d12;
    const lerp = function (a, b, ta, tb) {
      const f = (u - ta) / (tb - ta);
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    };
    const A1 = lerp(p0, p1, t0, t1), A2 = lerp(p1, p2, t1, t2), A3 = lerp(p2, p3, t2, t3);
    const B1 = lerp(A1, A2, t0, t2), B2 = lerp(A2, A3, t1, t3);
    return lerp(B1, B2, t1, t2);
  }

  function sampleCatmullRomPolygon(pts, closed, samplesPerSeg, sx, sy) {
    const sPts = pts.map(function (pt) { return [pt[0] * sx, pt[1] * sy]; });
    const n = sPts.length;
    const out = [];
    if (closed) {
      for (let i = 0; i < n; i++) {
        const p0 = sPts[(i - 1 + n) % n], p1 = sPts[i], p2 = sPts[(i + 1) % n], p3 = sPts[(i + 2) % n];
        for (let k = 0; k < samplesPerSeg; k++) {
          out.push(evalCentripetalCR(p0, p1, p2, p3, k / samplesPerSeg));
        }
      }
    } else {
      for (let i = 0; i < n - 1; i++) {
        const p0 = i === 0 ? [2 * sPts[0][0] - sPts[1][0], 2 * sPts[0][1] - sPts[1][1]] : sPts[i - 1];
        const p1 = sPts[i], p2 = sPts[i + 1];
        const p3 = i + 2 < n ? sPts[i + 2] : [2 * sPts[n - 1][0] - sPts[n - 2][0], 2 * sPts[n - 1][1] - sPts[n - 2][1]];
        for (let k = 0; k < samplesPerSeg; k++) {
          out.push(evalCentripetalCR(p0, p1, p2, p3, k / samplesPerSeg));
        }
      }
      out.push(sPts[n - 1]);
    }
    return out;
  }

  function polyBBox(poly) {
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    for (let i = 0; i < poly.length; i++) {
      const x = poly[i][0], y = poly[i][1];
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    return { poly: poly, minX: minX, maxX: maxX, minY: minY, maxY: maxY };
  }

  function signedDistPolygon2D(px, py, pObj) {
    const poly = pObj.poly;
    const n = poly.length;
    let d2 = 1e18;
    let s = 1.0;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const ax = poly[j][0], ay = poly[j][1];
      const bx = poly[i][0], by = poly[i][1];
      const ex = bx - ax, ey = by - ay;
      const wx = px - ax, wy = py - ay;
      const ee = ex * ex + ey * ey;
      let t = ee > 1e-12 ? (wx * ex + wy * ey) / ee : 0;
      if (t < 0) t = 0; else if (t > 1) t = 1;
      const dx = wx - ex * t, dy = wy - ey * t;
      const sq = dx * dx + dy * dy;
      if (sq < d2) d2 = sq;
      const c1 = ay <= py, c2 = by > py, c3 = ex * wy > ey * wx;
      if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
    }
    return s * Math.sqrt(d2);
  }

  function sminCubic(a, b, k) {
    if (k <= 1e-6) return Math.min(a, b);
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * h * k * (1 / 6);
  }

  function smaxCubic(a, b, k) {
    return -sminCubic(-a, -b, k);
  }

  function sdRoundedBox2D(u, v, hu, hv, r) {
    const qu = Math.abs(u) - (hu - r);
    const qv = Math.abs(v) - (hv - r);
    const outD = Math.hypot(Math.max(qu, 0), Math.max(qv, 0));
    const inD = Math.min(Math.max(qu, qv), 0);
    return outD + inD - r;
  }

  function sdBox2D(u, v, hu, hv) {
    return sdRoundedBox2D(u, v, hu, hv, 0.0);
  }

  function sdTaperedCapsule3D(px, py, pz, ax, ay, az, ra, bx, by, bz, rb) {
    const vx = bx - ax, vy = by - ay, vz = bz - az;
    const wx = px - ax, wy = py - ay, wz = pz - az;
    const vv = vx * vx + vy * vy + vz * vz;
    let t = vv > 1e-12 ? (wx * vx + wy * vy + wz * vz) / vv : 0.0;
    if (t < 0.0) t = 0.0; else if (t > 1.0) t = 1.0;
    const dx = wx - vx * t, dy = wy - vy * t, dz = wz - vz * t;
    const r = ra + (rb - ra) * t;
    return Math.hypot(dx, dy, dz) - r;
  }

  const TOPO_RAW_SEGS = [
    // Group 0: Main 3D Double-Wishbone Compression Arch (7 continuous C1 segments, indices 0..6)
    [  4.5,  17.5, 13.0, 4.80,   24.0,  31.0, 10.2, 4.80],
    [ 24.0,  31.0, 10.2, 4.80,   46.0,  48.0,  4.8, 5.60],
    [ 46.0,  48.0,  4.8, 5.60,   74.0,  70.0,  1.8, 6.60],
    [ 74.0,  70.0,  1.8, 6.60,  102.0,  91.0,  2.2, 7.00],
    [102.0,  91.0,  2.2, 7.00,  128.0, 112.0,  9.6, 4.20],
    [128.0, 112.0,  9.6, 4.20,  153.0, 132.0, 10.6, 3.80],
    [153.0, 132.0, 10.6, 3.80,  175.0, 146.0, 12.2, 4.00],
    // Group 2: Tension V-Branch emerging from sculpted solid corner gusset (indices 7..9)
    [ 17.5, 137.5, 12.4, 4.20,   69.0, 104.0, 10.8, 3.30],
    [ 69.0, 104.0, 10.8, 3.30,   96.0,  97.0,  9.8, 3.70],
    [ 96.0,  97.0,  9.8, 3.70,  102.0,  91.0,  3.2, 5.20],
    // Group 3..5: 3 Slender Inclined Twin-Rib Columns under Shelf (indices 10..12)
    [ 69.0, 104.0, 10.8, 2.35,   75.0, 146.0, 11.4, 2.65],
    [ 96.0,  97.0,  9.8, 2.55,  108.0, 146.0, 11.0, 2.85],
    [121.0, 106.0,  9.6, 2.45,  136.0, 146.0, 10.8, 2.75]
  ];

  const COMPACT_RAW_SEGS = [
    // Group 0: Main Compression Arch + Lower U-Saddle + Front Wishbone (indices 0..4)
    [  4.0,   8.0, 10.8, 3.6,   16.5,  19.5,  6.8, 4.5],
    [ 16.5,  19.5,  6.8, 4.5,   39.0,  41.0,  1.2, 6.2],
    [ 39.0,  41.0,  1.2, 6.2,   66.0,  72.0,  1.4, 6.5],
    [ 66.0,  72.0,  1.4, 6.5,   89.0,  97.0,  7.8, 4.0],
    [ 89.0,  97.0,  7.8, 4.0,  110.0, 121.0, 10.8, 3.8],
    // Group 1: Rear-most steep front twin finger (index 5)
    [ 66.0,  81.0,  6.2, 2.7,   77.0, 121.0,  9.2, 2.9],
    // Group 2: Middle diagonal front twin finger (indices 6..7)
    [ 68.0,  78.0,  4.8, 3.0,   84.0, 100.0,  8.6, 2.8],
    [ 84.0, 100.0,  8.6, 2.8,   97.0, 121.0,  9.6, 3.0],
    // Group 3: Upper wall sail-collar reinforcement (index 8)
    [  4.0,  90.5,  4.5, 3.3,   20.0,  92.0,  2.0, 2.9]
  ];

  const COMPACT_SAIL_CTRL = [
    [ 2.5,  96.0], [14.0,  99.0], [26.5, 107.0], [33.0, 122.0], [58.0, 122.0],
    [67.0, 104.0], [72.0,  82.0], [52.0,  51.0], [32.0,  58.0], [16.0,  70.0], [2.5, 78.5]
  ];

  // Reference 105 x 128 x 45.6 mm Generative X-Arch (Symmetric half Z >= 0, [ax, ay, az, ra, bx, by, bz, rb])
  const GENARCH_RAW_SEGS = [
    // Group 0: Lower X-arch crossing into sculpted central hub (indices 0..1)
    [  4.5,  13.0, 15.0, 5.8,   21.0,  26.0,  8.5, 6.8],
    [ 21.0,  26.0,  8.5, 6.8,   35.0,  38.0,  2.5, 8.2],
    // Group 0: Main twin compression arch sweeping outward smoothly up to shelf (indices 2..6)
    [ 35.0,  38.0,  2.5, 8.2,   48.0,  58.0, 10.5, 8.2],
    [ 48.0,  58.0, 10.5, 8.2,   60.0,  84.0, 14.0, 8.4],
    [ 60.0,  84.0, 14.0, 8.4,   73.0, 110.0, 13.8, 8.6],
    [ 73.0, 110.0, 13.8, 8.6,   82.0, 124.0, 10.5, 7.6],
    [ 60.0,  84.0, 14.0, 8.4,   64.0, 124.0, 16.5, 7.2],
    // Group 1: Upper 45 deg open-corner bridge + thick organic inner web down to main arch (indices 7..10)
    [  4.5,  99.0, 10.2, 5.6,   17.0, 114.0, 10.8, 6.4],
    [ 17.0, 114.0, 10.8, 6.4,   33.0, 124.0,  8.2, 6.8],
    [ 29.0, 118.0,  6.5, 6.8,   43.0,  94.0,  3.2, 7.6],
    [ 43.0,  94.0,  3.2, 7.6,   52.0,  72.0,  9.2, 6.8],
    // Group 2: Two flared horizontal tie-webs creating the 3 stacked wall windows (indices 11..12)
    [  4.0,  74.0,  9.2, 4.2,   45.0,  72.0, 10.2, 4.6],
    [  4.0,  43.0,  9.2, 4.0,   32.0,  41.0,  7.5, 4.4]
  ];

  /** @type {readonly DesignId[]} */
  const DESIGN_IDS = [
    'bionic', 'bionic_sym', 'topology', 'compact',
    'genarch', 'brace', 'truss', 'tough', 'ttruss'
  ];

  function makeBionicArchProps(p, wallThickMm, infillFrac) {
    const sc = Math.pow(p.sizeScale, 0.75) * p.loadScale;
    const rArchXY = 8.2 * sc, rArchZ = p.B * 0.27;
    const areaArchFull = Math.PI * rArchXY * rArchZ;
    const perimArch = Math.PI * (1.5 * (rArchXY + rArchZ) - Math.sqrt(rArchXY * rArchZ));
    const etaArch = Math.min(0.95, (perimArch * wallThickMm) / areaArchFull + 0.55 * infillFrac * 0.5);
    return {
      areaArchFull: areaArchFull,
      etaArch: etaArch,
      hLeverMm: 0.66 * p.H,
      archLenMm: Math.hypot(0.81 * p.L, 0.84 * p.H),
      iMinArchMm4: (Math.PI * rArchXY * Math.pow(rArchZ, 3) / 4.0) * etaArch
    };
  }

  /**
   * Declarative Single-Source-of-Truth registry for all 9 parametric bracket designs (A-I).
   * Kept strictly inside createBionicMeshCore() so Blob Web Workers remain self-contained.
   * @type {Record<DesignId, DesignSpec>}
   */
  const DESIGN_SPECS = {
    bionic: {
      id: 'bionic',
      letter: 'A',
      asymmetric: true,
      supportFlat: 'tree_build_plate',
      stlPrefix: 'Bionic Shelf Bracket v3.9 ',
      titlePrefix: 'Bionischer Regalhalter v3.9 ',
      pairTitlePrefix: 'Bionischer Regalhalter v3.9 Paar L+R (',
      objBase: 'Bionik_Regalhalter',
      filePrefix: 'bionischer_regalhalter_',
      uiKeys: { wall: 'lblWallScrew', shelf: 'lblShelfScrew', holes: 'holesVal', overlay: 'screwOverlay', tip: 'slicerTip' },
      defaultH: function (_L) { return 205; },
      computeDims: function (L, B, loadScale, sizeScale) {
        const H = Math.round(L * (205.0 / 300.0));
        const BFlange = Math.max(40, Math.round(Math.max(42, B + 12)));
        const hScale = Math.pow(sizeScale, 0.55) * Math.pow(loadScale, 0.35);
        const zWeb = Math.min(BFlange * 0.5 - 2.0, Math.max(9.2, 10.2 * hScale));
        const hFlareMax = Math.max(7.2, Math.min(zWeb - 0.8, 9.4 * hScale));
        const zHole = Math.max(zWeb + hFlareMax + 10.5, BFlange - 10.5);
        return {
          H: H,
          B: B,
          BFlange: BFlange,
          offsetZ: Math.round(zHole - zWeb),
          TPlate: Math.round(Math.max(6.0, Math.min(11.0, 7.2 * Math.pow(sizeScale, 0.50) * Math.pow(loadScale, 0.35))) * 10) / 10
        };
      },
      computeTopArmM: function (H) { return (0.757 * H) / 1000.0; },
      computeArchProps: makeBionicArchProps,
      computeHoleLayout: function (ctx) {
        const sx = ctx.L / 300.0, sy = ctx.H / 205.0;
        const hScale = Math.pow(sx, 0.55) * Math.pow(ctx.loadScale, 0.35);
        const zWeb = Math.min(ctx.hwFlange - 2.0, Math.max(9.2, 10.2 * hScale));
        const hFlareMax = Math.max(7.2, Math.min(zWeb - 0.8, 9.4 * hScale));
        const zHole = Math.max(zWeb + hFlareMax + 10.5, ctx.BFlange - 10.5);
        return {
          wallTopY: ctx.H,
          shelfStartX: 0.0,
          wallHoles: [
            { y: 166.0 * sy, z: zHole, d: ctx.wallScrewD },
            { y: 108.0 * sy, z: zHole, d: ctx.wallScrewD },
            { y: 18.0 * sy, z: zHole, d: ctx.wallScrewD }
          ],
          shelfHoles: [
            { x: 52.0 * sx, z: zHole, d: ctx.shelfScrewD },
            { x: 274.0 * sx, z: ctx.hwFlange, d: ctx.shelfScrewD }
          ],
          accessBores: []
        };
      }
    },
    bionic_sym: {
      id: 'bionic_sym',
      letter: 'B',
      asymmetric: false,
      supportFlat: 'tree_build_plate',
      stlPrefix: 'Symmetric Bionic v3.9 ',
      titlePrefix: 'Bionischer Regalhalter Symmetrisch v3.9 ',
      pairTitlePrefix: 'Bionischer Regalhalter Symmetrisch v3.9 Paar L+R (',
      objBase: 'Bionik_Sym_Regalhalter',
      filePrefix: 'bionik_sym_regalhalter_',
      uiKeys: { wall: 'lblWallScrewSym', shelf: 'lblShelfScrewSym', holes: 'holesValSym', overlay: 'screwOverlaySym', tip: 'slicerTipSym' },
      defaultH: function (_L) { return 205; },
      computeDims: function (L, B, loadScale, sizeScale) {
        const H = Math.round(L * (205.0 / 300.0));
        const BFlange = Math.max(48, Math.round(Math.max(48, B + 20)));
        return {
          H: H,
          B: B,
          BFlange: BFlange,
          offsetZ: Math.min(BFlange * 0.5 - 5.5, Math.max(12.5, 15.0 * (BFlange / 50.0))),
          TPlate: Math.round(Math.max(6.0, Math.min(11.0, 7.2 * Math.pow(sizeScale, 0.50) * Math.pow(loadScale, 0.35))) * 10) / 10
        };
      },
      computeTopArmM: function (H) { return (0.757 * H) / 1000.0; },
      computeArchProps: makeBionicArchProps,
      computeHoleLayout: function (ctx) {
        const sx = ctx.L / 300.0, sy = ctx.H / 205.0;
        const zOffW = Math.min(ctx.hwFlange - ctx.rWallOuter - 2.0, Math.max(12.5, 15.0 * (ctx.BFlange / 50.0)));
        const zOffS = Math.min(ctx.hwFlange - ctx.rShelfOuter - 2.0, Math.max(12.5, 15.0 * (ctx.BFlange / 50.0)));
        return {
          wallTopY: ctx.H,
          shelfStartX: 0.0,
          wallHoles: [
            { y: 158.0 * sy, z: ctx.hwFlange - zOffW, d: ctx.wallScrewD },
            { y: 158.0 * sy, z: ctx.hwFlange + zOffW, d: ctx.wallScrewD },
            { y: 13.5 * sy, z: ctx.hwFlange, d: ctx.wallScrewD }
          ],
          shelfHoles: [
            { x: 48.0 * sx, z: ctx.hwFlange - zOffS, d: ctx.shelfScrewD },
            { x: 48.0 * sx, z: ctx.hwFlange + zOffS, d: ctx.shelfScrewD },
            { x: 274.0 * sx, z: ctx.hwFlange, d: ctx.shelfScrewD }
          ],
          accessBores: []
        };
      }
    },
    topology: {
      id: 'topology',
      letter: 'C',
      asymmetric: false,
      supportFlat: 'tree_build_plate',
      stlPrefix: 'Topology Bracket v3.9 ',
      titlePrefix: 'Topologie-Regalhalter v3.9 ',
      pairTitlePrefix: 'Topologie-Regalhalter v3.9 Paar L+R (',
      objBase: 'Topologie_Regalhalter',
      filePrefix: 'topologie_regalhalter_',
      uiKeys: { wall: 'lblWallScrewTopo', shelf: 'lblShelfScrew', holes: 'holesValTopo', overlay: 'screwOverlayTopo', tip: 'slicerTipTopo' },
      defaultH: function (L) { return Math.round(L * 0.75); },
      computeDims: function (L, B, loadScale, _sizeScale) {
        return {
          H: Math.round(L * 0.75),
          B: B,
          BFlange: Math.max(42, Math.round(40.0 * Math.pow(L / 200.0, 0.45) * Math.pow(loadScale, 0.30))),
          offsetZ: 0,
          TPlate: Math.round(Math.max(5.5, Math.min(11.0, 5.4 * Math.pow(L / 200.0, 0.48) * Math.pow(loadScale, 0.35))) * 10) / 10
        };
      },
      computeTopArmM: function (H) { return (H - Math.max(22.0, 25.0 * (H / 150.0))) / 1000.0; },
      computeArchProps: function (p, wallThickMm, infillFrac) {
        const rLeg = 5.4 * Math.pow(p.L / 200.0, 0.62) * Math.pow(p.loadScale, 0.35);
        const areaArchFull = 1.75 * Math.PI * rLeg * rLeg;
        const perimLeg = 2.0 * Math.PI * rLeg;
        const etaArch = Math.min(0.95, (perimLeg * wallThickMm) / (Math.PI * rLeg * rLeg) + 0.55 * infillFrac * 0.5);
        return {
          areaArchFull: areaArchFull,
          etaArch: etaArch,
          hLeverMm: 0.72 * p.H,
          archLenMm: Math.hypot(0.86 * p.L, 0.88 * p.H),
          iMinArchMm4: 1.75 * (Math.PI * Math.pow(rLeg, 4) / 4.0) * etaArch
        };
      },
      computeHoleLayout: function (ctx) {
        const sy = ctx.H / 150.0, sx = ctx.L / 200.0;
        const yTop = ctx.H - Math.max(22.0, 25.0 * sy);
        const yBot = Math.max(18.0, 20.0 * sy);
        return {
          wallTopY: ctx.H,
          shelfStartX: 0.0,
          wallHoles: [
            { y: yTop, z: ctx.hwFlange, d: ctx.wallScrewD },
            { y: yBot, z: ctx.hwFlange, d: ctx.wallScrewD }
          ],
          shelfHoles: [
            { x: Math.max(24.0, 26.0 * sx), z: ctx.hwFlange, d: ctx.shelfScrewD },
            { x: Math.min(ctx.L - 18.0, 178.0 * sx), z: ctx.hwFlange, d: ctx.shelfScrewD }
          ],
          accessBores: []
        };
      }
    },
    compact: {
      id: 'compact',
      letter: 'D',
      asymmetric: false,
      supportFlat: 'tree_build_plate',
      stlPrefix: 'Compact Bracket v3.9 ',
      titlePrefix: 'Kompakt-Regalhalter v3.9 ',
      pairTitlePrefix: 'Kompakt-Regalhalter v3.9 Paar L+R (',
      objBase: 'Kompakt_Regalhalter',
      filePrefix: 'kompakt_topologie_regalhalter_',
      uiKeys: { wall: 'lblWallScrewCompact', shelf: 'lblShelfScrewCompact', holes: 'holesValCompact', overlay: 'screwOverlayCompact', tip: 'slicerTipCompact' },
      defaultH: function (L) { return L; },
      computeDims: function (L, B, loadScale, _sizeScale) {
        return {
          H: L,
          B: B,
          BFlange: Math.max(42, Math.round(40.0 * Math.pow(L / 125.0, 0.35) * Math.pow(loadScale, 0.25))),
          offsetZ: 0,
          TPlate: Math.round(Math.max(5.0, Math.min(10.5, 5.2 * Math.pow(L / 125.0, 0.42) * Math.pow(loadScale, 0.30))) * 10) / 10
        };
      },
      computeTopArmM: function (H) { return (93.0 * (H / 125.0)) / 1000.0; },
      computeArchProps: function (p, wallThickMm, infillFrac) {
        const rLeg = 5.0 * Math.pow(p.L / 125.0, 0.60) * Math.pow(p.loadScale, 0.32);
        const areaArchFull = 1.90 * Math.PI * rLeg * rLeg;
        const perimLeg = 2.0 * Math.PI * rLeg;
        const etaArch = Math.min(0.95, (perimLeg * wallThickMm) / (Math.PI * rLeg * rLeg) + 0.55 * infillFrac * 0.5);
        return {
          areaArchFull: areaArchFull,
          etaArch: etaArch,
          hLeverMm: 0.74 * p.H,
          archLenMm: Math.hypot(0.84 * p.L, 0.86 * p.H),
          iMinArchMm4: 1.90 * (Math.PI * Math.pow(rLeg, 4) / 4.0) * etaArch
        };
      },
      computeHoleLayout: function (ctx) {
        const sx = ctx.L / 125.0, sy = ctx.H / 125.0;
        const wallTopY = 102.0 * sy;
        const shelfStartX = 23.0 * sx;
        const zEdgeW = Math.max(7.2, ctx.rWallHead + 2.2);
        const yTopW = Math.min(wallTopY - Math.max(7.5, ctx.rWallHead + 2.2), 93.0 * sy);
        const yBotW = Math.max(8.5 * sy, ctx.rWallHead + 2.2);
        const zEdgeS = Math.max(7.2, ctx.rShelfHead + 2.2);
        const xRearS = shelfStartX + Math.max(8.5, ctx.rShelfHead + 2.2);
        const xFrontS = Math.min(ctx.L - (ctx.rShelfHead + 2.2), ctx.L - 8.5 * sx);
        return {
          wallTopY: wallTopY,
          shelfStartX: shelfStartX,
          wallHoles: [
            { y: yTopW, z: zEdgeW, d: ctx.wallScrewD },
            { y: yTopW, z: ctx.BFlange - zEdgeW, d: ctx.wallScrewD },
            { y: yBotW, z: ctx.hwFlange, d: ctx.wallScrewD }
          ],
          shelfHoles: [
            { x: xRearS, z: zEdgeS, d: ctx.shelfScrewD },
            { x: xRearS, z: ctx.BFlange - zEdgeS, d: ctx.shelfScrewD },
            { x: xFrontS, z: ctx.hwFlange, d: ctx.shelfScrewD }
          ],
          accessBores: []
        };
      }
    },
    genarch: {
      id: 'genarch',
      letter: 'E',
      asymmetric: false,
      supportFlat: 'tree_build_plate',
      stlPrefix: 'GenArch X-Bracket v3.9 ',
      titlePrefix: 'X-Bogen-Regalhalter v3.9 ',
      pairTitlePrefix: 'X-Bogen-Regalhalter v3.9 Paar L+R (',
      objBase: 'XBogen_Regalhalter',
      filePrefix: 'xbogen_regalhalter_',
      uiKeys: { wall: 'lblWallScrewGenArch', shelf: 'lblShelfScrewGenArch', holes: 'holesValGenArch', overlay: 'screwOverlayGenArch', tip: 'slicerTipGenArch' },
      defaultH: function (L) { return Math.round(L * (128.0 / 105.0)); },
      computeDims: function (L, B, loadScale, _sizeScale) {
        return {
          H: Math.round(L * (128.0 / 105.0)),
          B: B,
          BFlange: Math.max(44, Math.round(45.6 * Math.pow(L / 105.0, 0.35) * Math.pow(loadScale, 0.25))),
          offsetZ: 0,
          TPlate: Math.round(Math.max(5.0, Math.min(10.5, 5.5 * Math.pow(L / 105.0, 0.42) * Math.pow(loadScale, 0.30))) * 10) / 10
        };
      },
      computeTopArmM: function (H) { return (92.5 * (H / 128.0)) / 1000.0; },
      computeArchProps: function (p, wallThickMm, infillFrac) {
        const rLeg = 7.4 * Math.pow(p.L / 105.0, 0.60) * Math.pow(p.loadScale, 0.32);
        const areaArchFull = 2.05 * Math.PI * rLeg * rLeg;
        const perimLeg = 2.0 * Math.PI * rLeg;
        const etaArch = Math.min(0.95, (perimLeg * wallThickMm) / (Math.PI * rLeg * rLeg) + 0.55 * infillFrac * 0.5);
        return {
          areaArchFull: areaArchFull,
          etaArch: etaArch,
          hLeverMm: 0.72 * p.H,
          archLenMm: Math.hypot(0.82 * p.L, 0.88 * p.H),
          iMinArchMm4: 2.05 * (Math.PI * Math.pow(rLeg, 4) / 4.0) * etaArch
        };
      },
      computeHoleLayout: function (ctx) {
        const sx = ctx.L / 105.0, sy = ctx.H / 128.0;
        const wallTopY = 103.0 * sy;
        const shelfStartX = 22.6 * sx;
        const zEdgeW = Math.max(7.5, ctx.rWallHead + 2.4);
        const yTopW = Math.min(wallTopY - Math.max(7.5, ctx.rWallHead + 2.4), 92.5 * sy);
        const yBotW = Math.max(7.5 * sy, ctx.rWallHead + 2.2);
        const zEdgeS = Math.max(7.5, ctx.rShelfHead + 2.4);
        const xRearS = shelfStartX + Math.max(10.0 * sx, ctx.rShelfHead + 2.4);
        const xFrontS = Math.min(ctx.L - (ctx.rShelfHead + 2.2), 97.6 * sx);
        return {
          wallTopY: wallTopY,
          shelfStartX: shelfStartX,
          wallHoles: [
            { y: yTopW, z: zEdgeW, d: ctx.wallScrewD },
            { y: yTopW, z: ctx.BFlange - zEdgeW, d: ctx.wallScrewD },
            { y: yBotW, z: ctx.hwFlange, d: ctx.wallScrewD }
          ],
          shelfHoles: [
            { x: xRearS, z: zEdgeS, d: ctx.shelfScrewD },
            { x: xRearS, z: ctx.BFlange - zEdgeS, d: ctx.shelfScrewD },
            { x: xFrontS, z: ctx.hwFlange, d: ctx.shelfScrewD }
          ],
          accessBores: []
        };
      }
    },
    brace: {
      id: 'brace',
      letter: 'F',
      asymmetric: false,
      supportFlat: 'none',
      stlPrefix: 'Heavy Brace Bracket v3.9 ',
      titlePrefix: 'Streben-Regalhalter v3.9 ',
      pairTitlePrefix: 'Streben-Regalhalter v3.9 Paar L+R (',
      objBase: 'Streben_Regalhalter',
      filePrefix: 'streben_regalhalter_',
      uiKeys: { wall: 'lblWallScrewBrace', shelf: 'lblShelfScrewBrace', holes: 'holesValBrace', overlay: 'screwOverlayBrace', tip: 'slicerTipBrace' },
      defaultH: function (L) { return L; },
      computeDims: function (L, B, loadScale, _sizeScale) {
        return {
          H: L,
          B: B,
          BFlange: Math.max(28, Math.min(54, Math.round(40.0 * Math.pow(L / 240.0, 0.55) * Math.pow(loadScale, 0.25)))),
          offsetZ: 0,
          TPlate: Math.round(Math.max(12.0, Math.min(28.0, 24.0 * Math.pow(L / 240.0, 0.65) * Math.pow(loadScale, 0.22))) * 10) / 10
        };
      },
      computeTopArmM: function (H) { return (0.748 * H) / 1000.0; },
      computeArchProps: function (p, wallThickMm, infillFrac) {
        const hBeam = 0.15 * p.L * 0.7071 * Math.min(1.30, Math.max(0.85, Math.pow(p.loadScale, 0.22)));
        const wBeam = p.BFlange || p.B;
        const areaArchFull = hBeam * wBeam;
        const perimBeam = 2.0 * (hBeam + wBeam);
        const etaArch = Math.min(0.95, (perimBeam * wallThickMm) / Math.max(10.0, areaArchFull) + 0.55 * infillFrac * 0.6);
        return {
          areaArchFull: areaArchFull,
          etaArch: etaArch,
          hLeverMm: 0.58 * p.H,
          archLenMm: 0.55 * Math.hypot(p.L, p.H),
          iMinArchMm4: (Math.min(hBeam * Math.pow(wBeam, 3), wBeam * Math.pow(hBeam, 3)) / 12.0) * etaArch
        };
      },
      computeHoleLayout: function (ctx) {
        return {
          wallTopY: ctx.H,
          shelfStartX: 0.0,
          wallHoles: [
            { y: 0.748 * ctx.H, z: ctx.hwFlange, d: ctx.wallScrewD },
            { y: 0.165 * ctx.H, z: ctx.hwFlange, d: ctx.wallScrewD }
          ],
          shelfHoles: [
            { x: 0.334 * ctx.L, z: ctx.hwFlange, d: ctx.shelfScrewD },
            { x: 0.876 * ctx.L, z: ctx.hwFlange, d: ctx.shelfScrewD }
          ],
          accessBores: []
        };
      }
    },
    truss: {
      id: 'truss',
      letter: 'G',
      asymmetric: false,
      supportFlat: 'tree_build_plate',
      stlPrefix: 'Rib Truss Bracket v3.9 ',
      titlePrefix: 'Fachwerk-Regalhalter v3.9 ',
      pairTitlePrefix: 'Fachwerk-Regalhalter v3.9 Paar L+R (',
      objBase: 'Fachwerk_Regalhalter',
      filePrefix: 'fachwerk_regalhalter_',
      uiKeys: { wall: 'lblWallScrewTruss', shelf: 'lblShelfScrewTruss', holes: 'holesValTruss', overlay: 'screwOverlayTruss', tip: 'slicerTipTruss' },
      defaultH: function (L) { return Math.round(L * (175.5 / 170.0)); },
      computeDims: function (L, B, loadScale, _sizeScale) {
        return {
          H: Math.round(L * (175.5 / 170.0)),
          B: B,
          BFlange: Math.max(26, Math.min(44, Math.round(30.0 * Math.pow(L / 170.0, 0.45) * Math.pow(loadScale, 0.25)))),
          offsetZ: 0,
          TPlate: Math.round(Math.max(5.0, Math.min(9.5, 5.5 * Math.pow(L / 170.0, 0.42) * Math.pow(loadScale, 0.28))) * 10) / 10
        };
      },
      computeTopArmM: function (H) { return (H - Math.max(15.0, 18.8 * (H / 175.5))) / 1000.0; },
      computeArchProps: function (p, wallThickMm, infillFrac) {
        const ribW = 2.0 * Math.max(2.3, 2.75 * Math.pow(p.L / 170.0, 0.55) * Math.pow(p.loadScale, 0.30));
        const wSpan = p.BFlange || p.B;
        const areaArchFull = 2.2 * ribW * wSpan;
        const etaArch = Math.min(0.95, (2.0 * wallThickMm / ribW) + 0.55 * infillFrac * 0.45);
        return {
          areaArchFull: areaArchFull,
          etaArch: etaArch,
          hLeverMm: 0.64 * p.H,
          archLenMm: Math.hypot(0.75 * p.L, 0.75 * p.H),
          iMinArchMm4: (ribW * Math.pow(wSpan, 3) / 12.0) * 1.6 * etaArch
        };
      },
      computeHoleLayout: function (ctx) {
        const scF = ctx.L / 170.0;
        const yTopW = ctx.H - Math.max(15.0, 18.8 * (ctx.H / 175.5));
        const yBotW = Math.max(Math.max(6.5, ctx.rWallHead + 1.8), ctx.H - 165.5 * (ctx.H / 175.5));
        const xRearS = Math.max(16.0, 20.1 * scF);
        const xFrontS = Math.min(ctx.L - Math.max(6.5, ctx.rShelfHead + 1.8), 160.1 * scF);
        const dAccW = Math.max(5.0, ctx.rWallHead + 0.8) * 2.0;
        const dAccS = Math.max(5.0, ctx.rShelfHead + 0.8) * 2.0;
        return {
          wallTopY: ctx.H,
          shelfStartX: 0.0,
          wallHoles: [
            { y: yTopW, z: ctx.hwFlange, d: ctx.wallScrewD, accessD: dAccW },
            { y: yBotW, z: ctx.hwFlange, d: ctx.wallScrewD }
          ],
          shelfHoles: [
            { x: xRearS, z: ctx.hwFlange, d: ctx.shelfScrewD, accessD: dAccS },
            { x: xFrontS, z: ctx.hwFlange, d: ctx.shelfScrewD }
          ],
          accessBores: [
            { axis: 'x', y: yTopW, z: ctx.hwFlange, d: dAccW },
            { axis: 'y', x: xRearS, z: ctx.hwFlange, d: dAccS }
          ]
        };
      }
    },
    tough: {
      id: 'tough',
      letter: 'H',
      asymmetric: false,
      supportFlat: 'none',
      stlPrefix: 'Heavy Gusset Bracket v3.9 ',
      titlePrefix: 'Schwerlast-Winkel H v3.9 ',
      pairTitlePrefix: 'Schwerlast-Winkel H v3.9 Paar L+R (',
      objBase: 'Schwerlast_Winkel_H',
      filePrefix: 'schwerlast_gusset_',
      uiKeys: { wall: 'lblWallScrewTough', shelf: 'lblShelfScrewTough', holes: 'holesValTough', overlay: 'screwOverlayTough', tip: 'slicerTipTough' },
      defaultH: function (L) { return L; },
      computeDims: function (L, _B, loadScale, _sizeScale) {
        const BFlange = Math.max(26, Math.min(56, Math.round(40.0 * Math.pow(L / 200.0, 0.55) * Math.pow(loadScale, 0.22))));
        return {
          H: L,
          B: BFlange,
          BFlange: BFlange,
          offsetZ: 0,
          TPlate: Math.round(Math.max(9.0, Math.min(24.0, 16.0 * Math.pow(L / 200.0, 0.60) * Math.pow(loadScale, 0.22))) * 10) / 10
        };
      },
      computeTopArmM: function (H) { return (0.757 * H) / 1000.0; },
      computeArchProps: function (p, wallThickMm, infillFrac) {
        const tCh = Math.max(10.5, p.TPlate * 0.96);
        const wSpan = p.BFlange || p.B;
        const areaArchFull = 1.45 * tCh * wSpan;
        const perimCh = 2.0 * (tCh + wSpan);
        const etaArch = Math.min(0.96, (perimCh * wallThickMm) / Math.max(12.0, tCh * wSpan) + 0.55 * infillFrac * 0.55);
        return {
          areaArchFull: areaArchFull,
          etaArch: etaArch,
          hLeverMm: 0.68 * p.H,
          archLenMm: 0.72 * Math.hypot(p.L, p.H),
          iMinArchMm4: (Math.min(tCh * Math.pow(wSpan, 3), wSpan * Math.pow(tCh, 3)) / 12.0) * 1.35 * etaArch
        };
      },
      computeHoleLayout: function (ctx) {
        const sx = ctx.L / 200.0, sy = ctx.H / 200.0;
        const dAccW = Math.max(6.2, ctx.rWallOuter + 1.2) * 2.0;
        const dAccS = Math.max(6.2, ctx.rShelfOuter + 1.2) * 2.0;
        const yTopW = ctx.H - Math.max(12.0, 24.0 * sy);
        const yMidW = ctx.H - 92.6 * sy;
        const yBotW = Math.max(Math.max(10.0, ctx.rWallOuter + 2.5), ctx.H - 178.0 * sy);
        const xMidS = Math.max(ctx.TPlate + 12.0, 93.0 * sx);
        const xFrontS = Math.min(ctx.L - Math.max(10.0, ctx.rShelfOuter + 2.5), 175.0 * sx);
        return {
          wallTopY: ctx.H,
          shelfStartX: 0.0,
          wallHoles: [
            { y: yTopW, z: ctx.hwFlange, d: ctx.wallScrewD },
            { y: yMidW, z: ctx.hwFlange, d: ctx.wallScrewD },
            { y: yBotW, z: ctx.hwFlange, d: ctx.wallScrewD, accessD: dAccW }
          ],
          shelfHoles: [
            { x: xMidS, z: ctx.hwFlange, d: ctx.shelfScrewD },
            { x: xFrontS, z: ctx.hwFlange, d: ctx.shelfScrewD, accessD: dAccS }
          ],
          accessBores: [
            { axis: 'x', y: yBotW, z: ctx.hwFlange, d: dAccW },
            { axis: 'y', x: xFrontS, z: ctx.hwFlange, d: dAccS }
          ]
        };
      }
    },
    ttruss: {
      id: 'ttruss',
      letter: 'I',
      asymmetric: false,
      supportFlat: 'tree_build_plate',
      stlPrefix: 'T-Profile K-Truss v3.9 ',
      titlePrefix: 'T-Profil-Fachwerk I v3.9 ',
      pairTitlePrefix: 'T-Profil-Fachwerk I v3.9 Paar L+R (',
      objBase: 'TProfil_Fachwerk_I',
      filePrefix: 'tprofil_kfachwerk_',
      uiKeys: { wall: 'lblWallScrewTTruss', shelf: 'lblShelfScrewTTruss', holes: 'holesValTTruss', overlay: 'screwOverlayTTruss', tip: 'slicerTipTTruss' },
      defaultH: function (L) { return Math.round(L * (193.56 / 240.0)); },
      computeDims: function (L, _B, loadScale, _sizeScale) {
        return {
          H: Math.round(L * (193.56 / 240.0)),
          B: Math.round(Math.max(7.0, Math.min(16.0, 10.0 * Math.pow(L / 240.0, 0.45) * Math.pow(loadScale, 0.30)))),
          BFlange: Math.max(26, Math.min(52, Math.round(40.0 * Math.pow(L / 240.0, 0.70) * Math.pow(loadScale, 0.20)))),
          offsetZ: 0,
          TPlate: Math.round(Math.max(6.0, Math.min(14.0, 9.25 * Math.pow(L / 240.0, 0.55) * Math.pow(loadScale, 0.25))) * 10) / 10
        };
      },
      computeTopArmM: function (H) { return (0.757 * H) / 1000.0; },
      computeArchProps: function (p, wallThickMm, infillFrac) {
        const tCh = 17.5 * Math.sqrt((p.L / 240.0) * (p.H / 193.56));
        const wWeb = p.B;
        const areaArchFull = 1.65 * tCh * wWeb;
        const etaArch = Math.min(0.95, (2.0 * wallThickMm / Math.max(6.0, wWeb)) + 0.55 * infillFrac * 0.45);
        return {
          areaArchFull: areaArchFull,
          etaArch: etaArch,
          hLeverMm: 0.70 * p.H,
          archLenMm: 0.65 * Math.hypot(p.L, p.H),
          iMinArchMm4: (tCh * Math.pow(wWeb, 3) / 12.0) * 1.8 * etaArch
        };
      },
      computeHoleLayout: function (ctx) {
        const sx = ctx.L / 240.0, sy = ctx.H / 193.56;
        const bWebHalf = clamp(5.0 * Math.pow(sx, 0.45) * Math.pow(ctx.loadScale, 0.30), 3.4, Math.max(4.0, ctx.hwFlange - 6.0));
        const zOffW = Math.max(bWebHalf + ctx.rWallOuter + 1.2, Math.min(ctx.hwFlange - ctx.rWallOuter - 1.5, Math.max(ctx.hwFlange * 0.66, 13.5 * (ctx.BFlange / 40.0))));
        const zOffS = Math.max(bWebHalf + ctx.rShelfOuter + 1.2, Math.min(ctx.hwFlange - ctx.rShelfOuter - 1.5, Math.max(ctx.hwFlange * 0.66, 13.5 * (ctx.BFlange / 40.0))));
        const yTopW = ctx.H - Math.max(ctx.TPlate + 12.0, 49.4 * sy);
        const yBotW = Math.max(Math.max(18.0, ctx.rWallOuter + 3.0), ctx.H - 151.5 * sy);
        const xRearS = Math.max(ctx.TPlate + 12.0, 37.5 * sx);
        const xFrontS = Math.min(ctx.L - Math.max(18.0, ctx.rShelfOuter + 3.0), 178.5 * sx);
        return {
          wallTopY: ctx.H,
          shelfStartX: 0.0,
          wallHoles: [
            { y: yTopW, z: ctx.hwFlange - zOffW, d: ctx.wallScrewD },
            { y: yTopW, z: ctx.hwFlange + zOffW, d: ctx.wallScrewD },
            { y: yBotW, z: ctx.hwFlange - zOffW, d: ctx.wallScrewD },
            { y: yBotW, z: ctx.hwFlange + zOffW, d: ctx.wallScrewD }
          ],
          shelfHoles: [
            { x: xRearS, z: ctx.hwFlange - zOffS, d: ctx.shelfScrewD },
            { x: xRearS, z: ctx.hwFlange + zOffS, d: ctx.shelfScrewD },
            { x: xFrontS, z: ctx.hwFlange - zOffS, d: ctx.shelfScrewD },
            { x: xFrontS, z: ctx.hwFlange + zOffS, d: ctx.shelfScrewD }
          ],
          accessBores: []
        };
      }
    }
  };

  /**
   * @param {string | undefined | null} raw
   * @returns {DesignId}
   */
  function normalizeDesignType(raw) {
    return (typeof raw === 'string' && Object.prototype.hasOwnProperty.call(DESIGN_SPECS, raw)) ? raw : 'bionic';
  }

  function evalScrewHoleR(depth, tPlate, rShaft, rHead, isFlatWasher) {
    if (isFlatWasher) {
      const rWasher = Math.max(rHead * 1.18, rShaft * 2.55);
      const seatDepth = Math.max(2.2, Math.min(tPlate - 1.2, tPlate * 0.55));
      return depth < seatDepth ? rShaft : rWasher;
    }
    const coneStart = Math.max(1.5, tPlate - (rHead - rShaft));
    return depth < coneStart ? rShaft : (depth < tPlate + 0.1 ? rShaft + (depth - coneStart) : rHead + 0.4);
  }

  /**
   * Computes exact mounting hole positions and screwdriver access bores from DESIGN_SPECS.
   * @param {BracketParams} p
   * @returns {HoleLayout}
   */
  function getBracketHoleLayout(p) {
    const designType = normalizeDesignType(p.designType);
    const spec = DESIGN_SPECS[designType];
    const L = clamp(Number(p.L), 100, 600, 300);
    const defaultH = spec.defaultH(L);
    const H = clamp(Number(p.H), 80, 620, defaultH);
    const B = clamp(Number(p.B), 16, 60, 30);
    const BFlange = clamp(Number(p.BFlange) || Math.max(42, Math.round(Math.max(42, B + 12))), 24, 72, 42);
    const hwFlange = BFlange * 0.5;
    const TPlate = clamp(Number(p.TPlate), 4, 32, 7.2);
    const loadScale = clamp(Number(p.loadScale), 0.7, 1.8, 1.0);
    const wallScrewD = clamp(Number(p.wallScrewD), 2.5, 10.0, 4.0);
    const shelfScrewD = clamp(Number(p.shelfScrewD), 2.0, 8.0, 2.5);
    const isFlatWasher = p.screwHead === 'flat_washer';

    const rWallShaft = (wallScrewD + 0.4) * 0.5;
    const rWallHead = (wallScrewD * 2.0 + 0.8) * 0.5;
    const rShelfShaft = (shelfScrewD + 0.4) * 0.5;
    const rShelfHead = (shelfScrewD * 2.0 + 0.8) * 0.5;
    const rWallOuter = isFlatWasher ? Math.max(rWallHead * 1.18, rWallShaft * 2.55) : rWallHead;
    const rShelfOuter = isFlatWasher ? Math.max(rShelfHead * 1.18, rShelfShaft * 2.55) : rShelfHead;

    const layout = spec.computeHoleLayout({
      L: L, H: H, B: B, BFlange: BFlange, hwFlange: hwFlange, TPlate: TPlate,
      loadScale: loadScale, wallScrewD: wallScrewD, shelfScrewD: shelfScrewD,
      rWallHead: rWallHead, rShelfHead: rShelfHead, rWallOuter: rWallOuter, rShelfOuter: rShelfOuter
    });

    return {
      designType: designType, L: L, H: H, B: B, BFlange: BFlange, hwFlange: hwFlange, TPlate: TPlate, loadScale: loadScale,
      wallScrewD: wallScrewD, shelfScrewD: shelfScrewD, isFlatWasher: isFlatWasher,
      rWallShaft: rWallShaft, rWallHead: rWallHead, rShelfShaft: rShelfShaft, rShelfHead: rShelfHead,
      rWallOuter: rWallOuter, rShelfOuter: rShelfOuter,
      wallTopY: layout.wallTopY, shelfStartX: layout.shelfStartX,
      wallHoles: layout.wallHoles, shelfHoles: layout.shelfHoles, accessBores: layout.accessBores
    };
  }

  function buildBracketSdfGrid(p, rawStep3D) {
    const holeLayout = getBracketHoleLayout(p);
    const designType = holeLayout.designType;
    const isTopo = designType === 'topology';
    const isCompact = designType === 'compact';
    const isGenArch = designType === 'genarch';
    const isBrace = designType === 'brace';
    const isTruss = designType === 'truss';
    const isTough = designType === 'tough';
    const isTTruss = designType === 'ttruss';
    const L = holeLayout.L;
    const H = holeLayout.H;
    const B = holeLayout.B;
    const BFlange = holeLayout.BFlange;
    const mirrorZ = Boolean(p.mirrorZ);
    const TPlate = holeLayout.TPlate;
    const loadScale = holeLayout.loadScale;
    const wallScrewD = holeLayout.wallScrewD;
    const shelfScrewD = holeLayout.shelfScrewD;
    const isFlatWasher = holeLayout.isFlatWasher;
    const hwFlange = holeLayout.hwFlange;
    const rWallShaft = holeLayout.rWallShaft, rWallHead = holeLayout.rWallHead, rWallOuter = holeLayout.rWallOuter;
    const rShelfShaft = holeLayout.rShelfShaft, rShelfHead = holeLayout.rShelfHead, rShelfOuter = holeLayout.rShelfOuter;
    let step3D = clamp(Number(rawStep3D), 0.35, 7.5, 1.5);

    const minX = -2.2, maxX = L + 2.2;
    const minY = -2.2, maxY = H + 2.2;
    const minZ = -2.2, maxZ = BFlange + 2.2;

    let nx = Math.ceil((maxX - minX) / step3D) + 1;
    let ny = Math.ceil((maxY - minY) / step3D) + 1;
    let nz = Math.ceil((maxZ - minZ) / step3D) + 1;

    // Hard voxel budget guard against browser OOM / tab freeze
    const rawVoxels = nx * ny * nz;
    if (rawVoxels > MAX_VOXELS) {
      step3D = step3D * Math.cbrt(rawVoxels / MAX_VOXELS) * 1.02;
      nx = Math.ceil((maxX - minX) / step3D) + 1;
      ny = Math.ceil((maxY - minY) / step3D) + 1;
      nz = Math.ceil((maxZ - minZ) / step3D) + 1;
    }

    const n2D = nx * ny;
    const strideZ = n2D;
    const grid = new Float32Array(nx * ny * nz);

    if (isTopo) {
      // =========================================================================
      // DESIGN B: 3D DOUBLE-WISHBONE TOPOLOGY-OPTIMIZED BRACKET (Centered Flanges + ≥14mm Hole Corridors)
      // =========================================================================
      const sx = L / 200.0, sy = H / 150.0;
      const sz = hwFlange / 20.0;
      const rScale = Math.pow(sx, 0.62) * Math.pow(loadScale, 0.35);
      const rClearReq = Math.max(7.6, Math.max(wallScrewD, shelfScrewD) * 0.9 + 3.4);

      const kNode = 5.0 * sx;
      const kSym = 5.5 * rScale;
      const kRoot = 6.2 * sx;
      const kCornerXY = 5.0 * sx;
      const rEdge = Math.min(TPlate * 0.34, 1.8 * sx);
      const rTongueW = Math.min(hwFlange * 0.40, Math.max(4.5, 7.5 * sx));
      const rTongueS = Math.min(hwFlange * 0.42, Math.max(5.0, 8.5 * sx));

      const segs = TOPO_RAW_SEGS.map(function (s, idx) {
        const ra = s[3] * rScale;
        const rb = s[7] * rScale;
        const azRaw = s[2] * sz;
        const bzRaw = s[6] * sz;
        const az = s[2] >= 12.2 ? Math.min(hwFlange - ra - 0.25, Math.max(azRaw, rClearReq + ra * 0.95)) : azRaw;
        const bz = s[6] >= 12.2 ? Math.min(hwFlange - rb - 0.25, Math.max(bzRaw, rClearReq + rb * 0.95)) : bzRaw;
        const ax = s[0] * sx, ay = s[1] * sy;
        const bx = s[4] * sx, by = s[5] * sy;
        const pad = Math.max(ra, rb) + kNode + kRoot + 2.0;
        const grp = idx < 7 ? 0 : (idx < 10 ? 2 : 3 + (idx - 10));
        return {
          grp: grp,
          ax: ax, ay: ay, az: az, ra: ra,
          bx: bx, by: by, bz: bz, rb: rb,
          minX: Math.min(ax, bx) - pad, maxX: Math.max(ax, bx) + pad,
          minY: Math.min(ay, by) - pad, maxY: Math.max(ay, by) + pad
        };
      });

      // Solid sculpted twin upper corner gusset geometry
      const gAx = 4.5 * sx, gAy = 114.0 * sy, gBx = 44.0 * sx, gBy = 146.0 * sy;
      const gLen = Math.hypot(gBx - gAx, gBy - gAy) || 1.0;
      const gInvLen2 = 1.0 / (gLen * gLen);
      const gNx = (gBy - gAy) / gLen, gNy = -(gBx - gAx) / gLen;
      const hGussetMax = 3.0 * rScale;
      const zGusset = Math.min(hwFlange - hGussetMax - 0.3, Math.max(12.2 * sz, rClearReq + hGussetMax * 0.92));
      const gPad = kNode + kRoot + 4.0;

      const segMask = new Uint16Array(n2D);
      const flangeXY = new Float32Array(n2D);
      for (let iy = 0; iy < ny; iy++) {
        const y = minY + iy * step3D;
        const row = iy * nx;
        const inCornerY = y >= gAy - gPad;
        for (let ix = 0; ix < nx; ix++) {
          const x = minX + ix * step3D;
          const dWallLine = Math.max(x - TPlate, -y);
          const dShelfLine = Math.max((H - TPlate) - y, x - L);
          flangeXY[row + ix] = sminCubic(dWallLine, dShelfLine, kCornerXY);

          let mask = (inCornerY && x <= gBx + gPad) ? (1 << 13) : 0;
          for (let s = 0; s < segs.length; s++) {
            const g = segs[s];
            if (x >= g.minX && x <= g.maxX && y >= g.minY && y <= g.maxY) mask |= (1 << s);
          }
          segMask[row + ix] = mask;
        }
      }

      const wallY = [H - Math.max(22.0, 25.0 * sy), Math.max(18.0, 20.0 * sy)];
      const shelfX = [Math.max(22.0, 25.0 * sx), L - Math.max(18.0, 20.0 * sx)];

      for (let iz = 0; iz < nz; iz++) {
        const zShift = minZ + iz * step3D;
        const zLocal = mirrorZ ? (BFlange - zShift) : zShift;
        const absZFlange = Math.abs(zLocal - hwFlange);

        for (let iy = 0; iy < ny; iy++) {
          const y = minY + iy * step3D;
          const dWallYZ = sdRoundedBox2D(y - H * 0.5 - 4.0, absZFlange, H * 0.5 + 4.0, hwFlange, rTongueW);
          const row2 = iy * nx;
          const row3 = iz * strideZ + row2;

          for (let ix = 0; ix < nx; ix++) {
            const x = minX + ix * step3D;
            const i2 = row2 + ix;

            const dFlangeXY = flangeXY[i2];
            const dShelfXZ = sdRoundedBox2D(x - L * 0.5 + 4.0, absZFlange, L * 0.5 + 4.0, hwFlange, rTongueS);
            const dZProfile = (y < rTongueW * 1.5 && x < TPlate + 12.0) ? dWallYZ
                            : ((x > L - rTongueS * 1.5 && y > H - TPlate - 12.0) ? dShelfXZ : (absZFlange - hwFlange));

            const qf1 = dFlangeXY + rEdge, qf2 = dZProfile + rEdge;
            const dFlanges = Math.hypot(Math.max(qf1, 0), Math.max(qf2, 0)) + Math.min(Math.max(qf1, qf2), 0) - rEdge;

            const mask = segMask[i2];
            let dSolid = dFlanges;
            if (mask !== 0) {
              let g0p = 1e6, g0m = 1e6, g1 = 1e6, g2 = 1e6, g3 = 1e6, g4 = 1e6, g5 = 1e6;
              if ((mask & (1 << 13)) !== 0) {
                const tHypRaw = ((x - gAx) * (gBx - gAx) + (y - gAy) * (gBy - gAy)) * gInvLen2;
                const tHyp = tHypRaw < 0.0 ? 0.0 : (tHypRaw > 1.0 ? 1.0 : tHypRaw);
                const dHyp = (x - gAx) * gNx + (y - gAy) * gNy + 3.2 * sx * 4.0 * tHyp * (1.0 - tHyp);
                const dTri2D = Math.max(-x, Math.max(y - H, dHyp));
                const dIn = Math.max(0.0, -dHyp);
                const rimBump = 0.85 * Math.exp(-Math.pow((dIn - 2.5 * sx) / (4.5 * sx), 2.0));
                const hGusset = (2.15 + rimBump) * rScale;
                const rGusset = Math.min(hGusset * 0.82, 2.2 * rScale);
                const qg1 = dTri2D + rGusset;
                const qg2 = Math.abs(absZFlange - zGusset) - (hGusset - rGusset);
                g1 = Math.hypot(Math.max(qg1, 0), Math.max(qg2, 0)) + Math.min(Math.max(qg1, qg2), 0) - rGusset;
              }
              for (let s = 0; s < segs.length; s++) {
                if ((mask & (1 << s)) === 0) continue;
                const g = segs[s];
                const dPlus = sdTaperedCapsule3D(x, y, absZFlange, g.ax, g.ay, g.az, g.ra, g.bx, g.by, g.bz, g.rb);
                const dMinus = sdTaperedCapsule3D(x, y, -absZFlange, g.ax, g.ay, g.az, g.ra, g.bx, g.by, g.bz, g.rb);
                if (g.grp === 0) {
                  if (dPlus < g0p) g0p = dPlus;
                  if (dMinus < g0m) g0m = dMinus;
                } else {
                  const dSeg = dPlus < dMinus ? dPlus : dMinus;
                  if (g.grp === 2) { if (dSeg < g2) g2 = dSeg; }
                  else if (g.grp === 3) g3 = dSeg;
                  else if (g.grp === 4) g4 = dSeg;
                  else g5 = dSeg;
                }
              }
              let dTruss = g0p < 1e5 ? sminCubic(g0p, g0m, kSym) : 1e6;
              if (g1 < 1e5) dTruss = dTruss > 1e5 ? g1 : sminCubic(dTruss, g1, kNode);
              if (g2 < 1e5) dTruss = dTruss > 1e5 ? g2 : sminCubic(dTruss, g2, kNode);
              if (g3 < 1e5) dTruss = dTruss > 1e5 ? g3 : sminCubic(dTruss, g3, kNode);
              if (g4 < 1e5) dTruss = dTruss > 1e5 ? g4 : sminCubic(dTruss, g4, kNode);
              if (g5 < 1e5) dTruss = dTruss > 1e5 ? g5 : sminCubic(dTruss, g5, kNode);
              dSolid = sminCubic(dFlanges, dTruss, kRoot);
            }

            dSolid = Math.max(dSolid, Math.max(-x, Math.max(y - H, absZFlange - hwFlange)));

            // 2 Centered Wall Holes (z = hwFlange)
            if (x < TPlate + 20.0 && Math.abs(zLocal - hwFlange) <= rWallOuter + 1.5) {
              const dz = zLocal - hwFlange;
              for (let s = 0; s < 2; s++) {
                const dy = y - wallY[s];
                if (Math.abs(dy) > rWallOuter + 1.5) continue;
                const r = Math.hypot(dy, dz);
                const rProf = evalScrewHoleR(x, TPlate, rWallShaft, rWallHead, isFlatWasher);
                const dHole = Math.max(r - rProf, x - (TPlate + 18.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            // 2 Centered Shelf Holes (z = hwFlange)
            if (y > H - TPlate - 20.0 && Math.abs(zLocal - hwFlange) <= rShelfOuter + 1.5) {
              const depth = H - y;
              const dz = zLocal - hwFlange;
              for (let s = 0; s < 2; s++) {
                const dx = x - shelfX[s];
                if (Math.abs(dx) > rShelfOuter + 1.5) continue;
                const r = Math.hypot(dx, dz);
                const rProf = evalScrewHoleR(depth, TPlate, rShelfShaft, rShelfHead, isFlatWasher);
                const dHole = Math.max(r - rProf, depth - (TPlate + 18.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            grid[row3 + ix] = dSolid;
          }
        }
      }
    } else if (isCompact) {
      // =========================================================================
      // DESIGN C: COMPACT 125x125 OPEN-CORNER TOPOLOGY BRACKET (Organic Sail + 3 Front Fingers + 6 Holes)
      // =========================================================================
      const sx = L / 125.0, sy = H / 125.0;
      const sz = hwFlange / 20.0;
      const rScale = Math.pow(sx, 0.60) * Math.pow(loadScale, 0.32);
      const rClearCompact = Math.max(6.8, Math.max(wallScrewD, shelfScrewD) * 0.85 + 3.0);

      const kNode = 4.6 * sx;
      const kSym = 5.2 * rScale;
      const kRoot = Math.min(4.0, Math.max(2.4, 3.4 * sx));
      const rEdge = Math.min(TPlate * 0.30, 1.4 * sx);
      const rCorner = Math.min(hwFlange * 0.28, Math.max(3.5, 4.5 * sx));

      const polySail = polyBBox(sampleCatmullRomPolygon(COMPACT_SAIL_CTRL, true, 6, sx, sy));
      const sail2D = new Float32Array(n2D);
      for (let iy = 0; iy < ny; iy++) {
        const y = minY + iy * step3D;
        const row = iy * nx;
        for (let ix = 0; ix < nx; ix++) {
          sail2D[row + ix] = signedDistPolygon2D(minX + ix * step3D, y, polySail);
        }
      }

      const segs = COMPACT_RAW_SEGS.map(function (s, idx) {
        const ra = s[3] * rScale;
        const rb = s[7] * rScale;
        const azRaw = s[2] * sz;
        const bzRaw = s[6] * sz;
        const az = s[2] >= 10.4 ? Math.min(hwFlange - ra - 0.3, Math.max(azRaw, rClearCompact + ra * 0.88)) : azRaw;
        const bz = s[6] >= 10.4 ? Math.min(hwFlange - rb - 0.3, Math.max(bzRaw, rClearCompact + rb * 0.88)) : bzRaw;
        const ax = s[0] * sx, ay = s[1] * sy;
        const bx = s[4] * sx, by = s[5] * sy;
        const pad = Math.max(ra, rb) + kNode + kRoot + 2.0;
        const grp = idx < 5 ? 0 : (idx === 5 ? 1 : (idx < 8 ? 2 : 3));
        return {
          grp: grp,
          ax: ax, ay: ay, az: az, ra: ra,
          bx: bx, by: by, bz: bz, rb: rb,
          minX: Math.min(ax, bx) - pad, maxX: Math.max(ax, bx) + pad,
          minY: Math.min(ay, by) - pad, maxY: Math.max(ay, by) + pad
        };
      });

      const segMask = new Uint16Array(n2D);
      const sailMaskMargin = 2.6 * rScale + kNode + kRoot + 2.0;
      for (let iy = 0; iy < ny; iy++) {
        const y = minY + iy * step3D;
        const row = iy * nx;
        for (let ix = 0; ix < nx; ix++) {
          const x = minX + ix * step3D;
          let m = sail2D[row + ix] <= sailMaskMargin ? (1 << 12) : 0;
          for (let s = 0; s < segs.length; s++) {
            const g = segs[s];
            if (x >= g.minX && x <= g.maxX && y >= g.minY && y <= g.maxY) m |= (1 << s);
          }
          segMask[row + ix] = m;
        }
      }

      const shelfStartX = 23.0 * sx;
      const shelfMidX = (shelfStartX + L) * 0.5;
      const shelfHalfX = (L - shelfStartX) * 0.5;
      const wallTopY = 102.0 * sy;

      const zEdgeW = Math.max(7.2, rWallHead + 2.2);
      const yTopW = Math.min(wallTopY - Math.max(7.5, rWallHead + 2.2), 93.0 * sy);
      const yBotW = Math.max(8.5 * sy, rWallHead + 2.2);
      const wallHoles = [
        [yTopW, zEdgeW],
        [yTopW, BFlange - zEdgeW],
        [yBotW, hwFlange]
      ];

      const zEdgeS = Math.max(7.2, rShelfHead + 2.2);
      const xRearS = shelfStartX + Math.max(8.5, rShelfHead + 2.2);
      const xFrontS = Math.min(L - (rShelfHead + 2.2), L - 8.5 * sx);
      const shelfHoles = [
        [xRearS, zEdgeS],
        [xRearS, BFlange - zEdgeS],
        [xFrontS, hwFlange]
      ];

      const maxSafeSailZ = Math.max(
        4.5,
        hwFlange - Math.max(zEdgeW + rWallHead + 1.4, zEdgeS + rShelfHead + 1.4)
      );

      for (let iz = 0; iz < nz; iz++) {
        const zShift = minZ + iz * step3D;
        const zLocal = mirrorZ ? (BFlange - zShift) : zShift;
        const absZFlange = Math.abs(zLocal - hwFlange);

        for (let iy = 0; iy < ny; iy++) {
          const y = minY + iy * step3D;
          const dWallYZ = sdRoundedBox2D(y - 51.0 * sy, absZFlange, 51.0 * sy, hwFlange, rCorner);
          const dShelfY = Math.max((H - TPlate) - y, y - H);
          const row2 = iy * nx;
          const row3 = iz * strideZ + row2;

          for (let ix = 0; ix < nx; ix++) {
            const x = minX + ix * step3D;
            const i2 = row2 + ix;

            const dWallX = Math.max(-x, x - TPlate);
            const qw1 = dWallX + rEdge, qw2 = dWallYZ + rEdge;
            const dWallPlate = Math.hypot(Math.max(qw1, 0), Math.max(qw2, 0)) + Math.min(Math.max(qw1, qw2), 0) - rEdge;

            const dShelfXZ = sdRoundedBox2D(x - shelfMidX, absZFlange, shelfHalfX, hwFlange, rCorner);
            const qs1 = dShelfY + rEdge, qs2 = dShelfXZ + rEdge;
            const dShelfPlate = Math.hypot(Math.max(qs1, 0), Math.max(qs2, 0)) + Math.min(Math.max(qs1, qs2), 0) - rEdge;

            const dFlanges = dWallPlate < dShelfPlate ? dWallPlate : dShelfPlate;

            const mask = segMask[i2];
            let dSolid = dFlanges;
            if (mask !== 0) {
              let dSail = 1e6, g0p = 1e6, g0m = 1e6, g1 = 1e6, g2 = 1e6, g3 = 1e6;

              if ((mask & (1 << 12)) !== 0) {
                const ds2 = sail2D[i2];
                const dIn = ds2 < 0.0 ? -ds2 : 0.0;
                const rimRidge = 1.45 * Math.exp(-Math.pow((dIn - 3.2 * sx) / (6.0 * sx), 2.0));
                const uWallFlare = Math.exp(-Math.pow(Math.max(0.0, x - TPlate) / (15.0 * sx), 2.0))
                                 * Math.exp(-Math.pow((y - 90.0 * sy) / (14.0 * sy), 2.0));
                const uShelfFlare = Math.exp(-Math.pow(Math.max(0.0, (H - TPlate) - y) / (15.0 * sy), 2.0))
                                  * Math.exp(-Math.pow((x - 45.0 * sx) / (18.0 * sx), 2.0));
                const hSail = Math.min(maxSafeSailZ, (2.25 + rimRidge + 3.2 * uWallFlare + 2.8 * uShelfFlare) * rScale);
                const rSail = Math.min(hSail * 0.78, 2.1 * rScale);
                const qsa1 = ds2 + rSail, qsa2 = absZFlange - (hSail - rSail);
                dSail = Math.hypot(Math.max(qsa1, 0), Math.max(qsa2, 0)) + Math.min(Math.max(qsa1, qsa2), 0) - rSail;
              }

              for (let s = 0; s < segs.length; s++) {
                if ((mask & (1 << s)) === 0) continue;
                const g = segs[s];
                const dp = sdTaperedCapsule3D(x, y, absZFlange, g.ax, g.ay, g.az, g.ra, g.bx, g.by, g.bz, g.rb);
                const dm = sdTaperedCapsule3D(x, y, -absZFlange, g.ax, g.ay, g.az, g.ra, g.bx, g.by, g.bz, g.rb);
                if (g.grp === 0) {
                  if (dp < g0p) g0p = dp;
                  if (dm < g0m) g0m = dm;
                } else {
                  const ds = dp < dm ? dp : dm;
                  if (g.grp === 1) { if (ds < g1) g1 = ds; }
                  else if (g.grp === 2) { if (ds < g2) g2 = ds; }
                  else { if (ds < g3) g3 = ds; }
                }
              }

              let dTruss = g0p < 1e5 ? sminCubic(g0p, g0m, kSym) : 1e6;
              if (dSail < 1e5) dTruss = dTruss > 1e5 ? dSail : sminCubic(dTruss, dSail, kNode);
              if (g1 < 1e5) dTruss = dTruss > 1e5 ? g1 : sminCubic(dTruss, g1, kNode);
              if (g2 < 1e5) dTruss = dTruss > 1e5 ? g2 : sminCubic(dTruss, g2, kNode);
              if (g3 < 1e5) dTruss = dTruss > 1e5 ? g3 : sminCubic(dTruss, g3, kNode);
              dSolid = sminCubic(dFlanges, dTruss, kRoot);
            }

            dSolid = Math.max(dSolid, Math.max(-x, Math.max(y - H, absZFlange - hwFlange)));

            // 3 Wall Holes (2 upper corners + 1 lower center)
            if (x < TPlate + 16.0 && y <= wallTopY + 2.0) {
              for (let h = 0; h < 3; h++) {
                const dy = y - wallHoles[h][0];
                if (Math.abs(dy) > rWallOuter + 1.5) continue;
                const dz = zLocal - wallHoles[h][1];
                if (Math.abs(dz) > rWallOuter + 1.5) continue;
                const r = Math.hypot(dy, dz);
                const rProf = evalScrewHoleR(x, TPlate, rWallShaft, rWallHead, isFlatWasher);
                const dHole = Math.max(r - rProf, x - (TPlate + 14.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            // 3 Shelf Holes (2 rear corners + 1 front center)
            if (y > H - TPlate - 16.0 && x >= shelfStartX - 2.0) {
              const depth = H - y;
              for (let h = 0; h < 3; h++) {
                const dx = x - shelfHoles[h][0];
                if (Math.abs(dx) > rShelfOuter + 1.5) continue;
                const dz = zLocal - shelfHoles[h][1];
                if (Math.abs(dz) > rShelfOuter + 1.5) continue;
                const r = Math.hypot(dx, dz);
                const rProf = evalScrewHoleR(depth, TPlate, rShelfShaft, rShelfHead, isFlatWasher);
                const dHole = Math.max(r - rProf, depth - (TPlate + 14.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            grid[row3 + ix] = dSolid;
          }
        }
      }
    } else if (isGenArch) {
      // =========================================================================
      // DESIGN D: GENERATIVE X-ARCH BRACKET (Open-Corner Twin-Arch + Central Hub + 6 Holes)
      // =========================================================================
      const sx = L / 105.0, sy = H / 128.0;
      const sz = hwFlange / 22.8;
      const rScale = Math.pow(sx, 0.60) * Math.pow(loadScale, 0.32);
      const rClearGen = Math.max(6.8, Math.max(wallScrewD, shelfScrewD) * 0.85 + 3.0);

      const kNode = 7.8 * sx;
      const kSym = 7.2 * rScale;
      const kRoot = Math.min(4.4, Math.max(2.6, 3.8 * sx));
      const rEdge = Math.min(TPlate * 0.30, 1.4 * sx);
      const rCorner = Math.min(hwFlange * 0.26, Math.max(3.5, 4.5 * sx));

      const wallTopY = 103.0 * sy;
      const shelfStartX = 22.6 * sx;
      const shelfMidX = (shelfStartX + L) * 0.5;
      const shelfHalfX = (L - shelfStartX) * 0.5;

      const zEdgeW = Math.max(7.5, rWallHead + 2.4);
      const yTopW = Math.min(wallTopY - Math.max(7.5, rWallHead + 2.4), 92.5 * sy);
      const yBotW = Math.max(7.5 * sy, rWallHead + 2.2);
      const wallHoles = [
        [yTopW, zEdgeW],
        [yTopW, BFlange - zEdgeW],
        [yBotW, hwFlange]
      ];

      const zEdgeS = Math.max(7.5, rShelfHead + 2.4);
      const xRearS = shelfStartX + Math.max(10.0 * sx, rShelfHead + 2.4);
      const xFrontS = Math.min(L - (rShelfHead + 2.2), 97.6 * sx);
      const shelfHoles = [
        [xRearS, zEdgeS],
        [xRearS, BFlange - zEdgeS],
        [xFrontS, hwFlange]
      ];

      const segs = GENARCH_RAW_SEGS.map(function (s, idx) {
        const ra = s[3] * rScale;
        const rb = s[7] * rScale;
        const azRaw = s[2] * sz;
        const bzRaw = s[6] * sz;
        const az = s[2] >= 11.5 ? Math.min(hwFlange - ra - 0.3, Math.max(azRaw, rClearGen + ra * 0.85)) : azRaw;
        const bz = s[6] >= 11.5 ? Math.min(hwFlange - rb - 0.3, Math.max(bzRaw, rClearGen + rb * 0.85)) : bzRaw;
        const ax = s[0] * sx, ay = s[1] * sy;
        const bx = s[4] * sx, by = s[5] * sy;
        const pad = Math.max(ra, rb) + kNode + kRoot + 2.5;
        const grp = idx < 7 ? 0 : (idx < 11 ? 1 : 2);
        return {
          grp: grp,
          ax: ax, ay: ay, az: az, ra: ra,
          bx: bx, by: by, bz: bz, rb: rb,
          minX: Math.min(ax, bx) - pad, maxX: Math.max(ax, bx) + pad,
          minY: Math.min(ay, by) - pad, maxY: Math.max(ay, by) + pad
        };
      });

      const segMask = new Uint16Array(n2D);
      for (let iy = 0; iy < ny; iy++) {
        const y = minY + iy * step3D;
        const row = iy * nx;
        for (let ix = 0; ix < nx; ix++) {
          const x = minX + ix * step3D;
          let m = 0;
          for (let s = 0; s < segs.length; s++) {
            const g = segs[s];
            if (x >= g.minX && x <= g.maxX && y >= g.minY && y <= g.maxY) m |= (1 << s);
          }
          segMask[row + ix] = m;
        }
      }

      for (let iz = 0; iz < nz; iz++) {
        const zShift = minZ + iz * step3D;
        const zLocal = mirrorZ ? (BFlange - zShift) : zShift;
        const absZFlange = Math.abs(zLocal - hwFlange);

        for (let iy = 0; iy < ny; iy++) {
          const y = minY + iy * step3D;
          const dWallYZ = sdRoundedBox2D(y - wallTopY * 0.5, absZFlange, wallTopY * 0.5, hwFlange, rCorner);
          const dShelfY = Math.max((H - TPlate) - y, y - H);
          const row2 = iy * nx;
          const row3 = iz * strideZ + row2;

          for (let ix = 0; ix < nx; ix++) {
            const x = minX + ix * step3D;
            const dWallX = Math.max(-x, x - TPlate);
            const qw1 = dWallX + rEdge, qw2 = dWallYZ + rEdge;
            const dWallPlate = Math.hypot(Math.max(qw1, 0), Math.max(qw2, 0)) + Math.min(Math.max(qw1, qw2), 0) - rEdge;

            const dShelfXZ = sdRoundedBox2D(x - shelfMidX, absZFlange, shelfHalfX, hwFlange, rCorner);
            const qs1 = dShelfY + rEdge, qs2 = dShelfXZ + rEdge;
            const dShelfPlate = Math.hypot(Math.max(qs1, 0), Math.max(qs2, 0)) + Math.min(Math.max(qs1, qs2), 0) - rEdge;

            const dFlanges = dWallPlate < dShelfPlate ? dWallPlate : dShelfPlate;

            const mask = segMask[row2 + ix];
            let dSolid = dFlanges;
            if (mask !== 0) {
              let g0p = 1e6, g0m = 1e6, g1p = 1e6, g1m = 1e6, g2 = 1e6;
              for (let s = 0; s < segs.length; s++) {
                if ((mask & (1 << s)) === 0) continue;
                const g = segs[s];
                const dp = sdTaperedCapsule3D(x, y, absZFlange, g.ax, g.ay, g.az, g.ra, g.bx, g.by, g.bz, g.rb);
                const dm = sdTaperedCapsule3D(x, y, -absZFlange, g.ax, g.ay, g.az, g.ra, g.bx, g.by, g.bz, g.rb);
                if (g.grp === 0) {
                  if (dp < g0p) g0p = dp;
                  if (dm < g0m) g0m = dm;
                } else if (g.grp === 1) {
                  if (dp < g1p) g1p = dp;
                  if (dm < g1m) g1m = dm;
                } else {
                  const ds = dp < dm ? dp : dm;
                  if (ds < g2) g2 = ds;
                }
              }
              let dTruss = g0p < 1e5 ? sminCubic(g0p, g0m, kSym) : 1e6;
              if (g1p < 1e5) {
                const dG1 = sminCubic(g1p, g1m, kSym);
                dTruss = dTruss > 1e5 ? dG1 : sminCubic(dTruss, dG1, kNode);
              }
              if (g2 < 1e5) dTruss = dTruss > 1e5 ? g2 : sminCubic(dTruss, g2, kNode);
              if (dTruss < 1e5) dSolid = sminCubic(dFlanges, dTruss, kRoot);
            }

            dSolid = Math.max(dSolid, Math.max(-x, Math.max(y - H, absZFlange - hwFlange)));

            // 3 Wall Holes (2 upper corners + 1 lower center)
            if (x < TPlate + 16.0 && y <= wallTopY + 2.0) {
              for (let h = 0; h < 3; h++) {
                const dy = y - wallHoles[h][0];
                if (Math.abs(dy) > rWallOuter + 1.5) continue;
                const dz = zLocal - wallHoles[h][1];
                if (Math.abs(dz) > rWallOuter + 1.5) continue;
                const r = Math.hypot(dy, dz);
                const rProf = evalScrewHoleR(x, TPlate, rWallShaft, rWallHead, isFlatWasher);
                const dHole = Math.max(r - rProf, x - (TPlate + 14.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            // 3 Shelf Holes (2 rear corners + 1 front center)
            if (y > H - TPlate - 16.0 && x >= shelfStartX - 2.0) {
              const depth = H - y;
              for (let h = 0; h < 3; h++) {
                const dx = x - shelfHoles[h][0];
                if (Math.abs(dx) > rShelfOuter + 1.5) continue;
                const dz = zLocal - shelfHoles[h][1];
                if (Math.abs(dz) > rShelfOuter + 1.5) continue;
                const r = Math.hypot(dx, dz);
                const rProf = evalScrewHoleR(depth, TPlate, rShelfShaft, rShelfHead, isFlatWasher);
                const dHole = Math.max(r - rProf, depth - (TPlate + 14.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            grid[row3 + ix] = dSolid;
          }
        }
      }
    } else if (isBrace) {
      // =========================================================================
      // DESIGN E: HEAVY 45 DEG BRACE BRACKET (Thick Chamfered L-Flanges + 45 deg Diagonal)
      // =========================================================================
      const ch = Math.min(BFlange * 0.12, TPlate * 0.22, 4.5 * (L / 240.0));
      const invSqrt2 = 0.70710678;
      const braceScale = Math.min(1.30, Math.max(0.85, Math.pow(loadScale, 0.22)));
      const sMidDiag = 0.742 * L;
      const halfThickDiag = 0.075 * L * braceScale;
      const sIn = sMidDiag - halfThickDiag;
      const sOut = sMidDiag + halfThickDiag;

      const wallY = [0.748 * H, 0.165 * H];
      const shelfX = [0.334 * L, 0.876 * L];
      const rCbW = isFlatWasher ? rWallOuter : Math.max(rWallHead * 1.12, wallScrewD * 1.35);
      const rCbS = isFlatWasher ? rShelfOuter : Math.max(rShelfHead * 1.12, shelfScrewD * 1.35);
      const depthThroughW = Math.max(4.0, TPlate * 0.42);
      const depthThroughS = Math.max(4.0, TPlate * 0.42);

      for (let iz = 0; iz < nz; iz++) {
        const zShift = minZ + iz * step3D;
        const zLocal = mirrorZ ? (BFlange - zShift) : zShift;
        const absZ = Math.abs(zLocal - hwFlange);
        const dz = zLocal - hwFlange;

        for (let iy = 0; iy < ny; iy++) {
          const y = minY + iy * step3D;
          const d = H - y;
          const row3 = iz * strideZ + iy * nx;

          for (let ix = 0; ix < nx; ix++) {
            const x = minX + ix * step3D;

            // Wall flange + 45 deg chamfer along exposed (x = TPlate, absZ = hwFlange)
            let dW = Math.max(-x, x - TPlate, -y, y - H, absZ - hwFlange);
            const chW = ((x - (TPlate - ch)) + (absZ - (hwFlange - ch)) - ch) * invSqrt2;
            if (chW > dW) dW = chW;

            // Shelf flange + 45 deg chamfer along exposed (y = H - TPlate, absZ = hwFlange)
            let dS = Math.max(-x, x - L, (H - TPlate) - y, y - H, absZ - hwFlange);
            const chS = (((H - TPlate + ch) - y) + (absZ - (hwFlange - ch)) - ch) * invSqrt2;
            if (chS > dS) dS = chS;

            // 45 deg diagonal brace + chamfer along exposed outer edge (sDiag = sOut, absZ = hwFlange)
            const sDiag = x + d;
            let dB = Math.max((sIn - sDiag) * invSqrt2, (sDiag - sOut) * invSqrt2, -x, -d, x - L, d - H, absZ - hwFlange);
            const chB = (((sDiag - (sOut - ch * 1.41421356)) * invSqrt2) + (absZ - (hwFlange - ch)) - ch) * invSqrt2;
            if (chB > dB) dB = chB;

            let dSolid = sminCubic(sminCubic(dW, dS, 2.2), dB, 2.2);
            dSolid = Math.max(dSolid, -x, x - L, -y, y - H, absZ - hwFlange);

            // 2 Centered Wall Screw Holes with Deep Counterbore
            if (x < TPlate + 8.0 && Math.abs(dz) <= rCbW + 1.5) {
              for (let s = 0; s < 2; s++) {
                const dy = y - wallY[s];
                if (Math.abs(dy) > rCbW + 1.5) continue;
                const r = Math.hypot(dy, dz);
                const rProf = x < depthThroughW ? rWallShaft : rCbW;
                const dHole = Math.max(r - rProf, x - (TPlate + 8.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            // 2 Centered Shelf Screw Holes with Deep Counterbore
            if (y > H - TPlate - 8.0 && Math.abs(dz) <= rCbS + 1.5) {
              const depth = H - y;
              for (let s = 0; s < 2; s++) {
                const dx = x - shelfX[s];
                if (Math.abs(dx) > rCbS + 1.5) continue;
                const r = Math.hypot(dx, dz);
                const rProf = depth < depthThroughS ? rShelfShaft : rCbS;
                const dHole = Math.max(r - rProf, depth - (TPlate + 8.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            grid[row3 + ix] = dSolid;
          }
        }
      }
    } else if (isTruss) {
      // =========================================================================
      // DESIGN F: 1:1 RIB TRUSS BRACKET WITH FIXED 10mm SCREWDRIVER ACCESS BORES
      // =========================================================================
      const invSqrt2 = 0.70710678;
      const scF = L / 170.0;
      const ribHalf = Math.max(2.3, 2.75 * Math.pow(scF, 0.55) * Math.pow(loadScale, 0.30));
      const kFil = Math.max(2.4, 3.6 * scF);
      const rEdge = Math.min(0.65, hwFlange * 0.08);

      const yTopW = H - Math.max(15.0, 18.8 * (H / 175.5));
      const yBotW = Math.max(Math.max(6.5, rWallHead + 1.8), H - 165.5 * (H / 175.5));
      const wallY = [yTopW, yBotW];

      const xRearS = Math.max(16.0, 20.1 * scF);
      const xFrontS = Math.min(L - Math.max(6.5, rShelfHead + 1.8), 160.1 * scF);
      const shelfX = [xRearS, xFrontS];

      // Fixed >= 10 mm screwdriver access bores (independent of shelf scale!)
      const rAccessW = Math.max(5.0, rWallHead + 0.8);
      const rAccessS = Math.max(5.0, rShelfHead + 0.8);

      const rib2D = new Float32Array(n2D);
      for (let iy = 0; iy < ny; iy++) {
        const y = minY + iy * step3D;
        const d = H - y;
        const row = iy * nx;
        for (let ix = 0; ix < nx; ix++) {
          const u = minX + ix * step3D;
          const sPlusD = u + d;

          // Triangular outer silhouette with smooth foot/tip transitions
          const dWallTip = sdBox2D(u - TPlate * 0.5, d - H * 0.5, TPlate * 0.5, H * 0.5);
          const dShelfTip = sdBox2D(u - L * 0.5, d - TPlate * 0.5, L * 0.5, TPlate * 0.5);
          const dTriCore = Math.max(-u, -d, (sPlusD - 0.922 * L) * invSqrt2);
          const dTri2D = Math.max(sminCubic(sminCubic(dWallTip, dShelfTip, kFil), dTriCore, kFil * 1.2), -u, u - L, -d, d - H);

          // Rib network inside the triangle
          const dBarWall = Math.max(-u, u - TPlate, -d, d - H);
          const dBarShelf = Math.max(-d, d - TPlate, -u, u - L);
          const dDiagOuter = Math.max(Math.abs(sPlusD - 0.906 * L) * invSqrt2 - ribHalf, -u, -d);
          const dDiagMid = Math.max(Math.abs(sPlusD - 0.618 * L) * invSqrt2 - ribHalf, -u, -d);
          const dDiagIn = Math.max(Math.abs(sPlusD - 0.324 * L) * invSqrt2 - ribHalf, -u, -d);
          const dSpine = Math.max(Math.abs(u - d) * invSqrt2 - ribHalf * 1.08, (0.324 * L - sPlusD) * invSqrt2, (sPlusD - 0.906 * L) * invSqrt2);

          let dRib = sminCubic(dBarWall, dBarShelf, kFil);
          dRib = sminCubic(dRib, dDiagOuter, kFil);
          dRib = sminCubic(dRib, dDiagMid, kFil);
          dRib = sminCubic(dRib, dDiagIn, kFil);
          dRib = sminCubic(dRib, dSpine, kFil);

          rib2D[row + ix] = Math.max(dRib, dTri2D);
        }
      }

      for (let iz = 0; iz < nz; iz++) {
        const zShift = minZ + iz * step3D;
        const zLocal = mirrorZ ? (BFlange - zShift) : zShift;
        const absZ = Math.abs(zLocal - hwFlange);
        const dz = zLocal - hwFlange;
        const dZ = absZ - hwFlange;

        for (let iy = 0; iy < ny; iy++) {
          const y = minY + iy * step3D;
          const row2 = iy * nx;
          const row3 = iz * strideZ + row2;

          for (let ix = 0; ix < nx; ix++) {
            const x = minX + ix * step3D;
            const d2 = rib2D[row2 + ix];
            const q1 = d2 + rEdge, q2 = dZ + rEdge;
            let dSolid = Math.hypot(Math.max(q1, 0), Math.max(q2, 0)) + Math.min(Math.max(q1, q2), 0) - rEdge;

            // 2 Wall Screw Holes
            if (x < TPlate + 14.0 && Math.abs(dz) <= rWallOuter + 1.5) {
              for (let s = 0; s < 2; s++) {
                const dy = y - wallY[s];
                if (Math.abs(dy) > rWallOuter + 1.5) continue;
                const r = Math.hypot(dy, dz);
                const rProf = evalScrewHoleR(x, TPlate, rWallShaft, rWallHead, isFlatWasher);
                const dHole = Math.max(r - rProf, x - (TPlate + 12.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            // Horizontal 10mm Screwdriver Access Bore aligned with Upper Wall Hole (+X through ribs)
            if (x > TPlate - 0.3 && Math.abs(y - yTopW) <= rAccessW + 1.5 && Math.abs(dz) <= rAccessW + 1.5) {
              const rAcc = Math.hypot(y - yTopW, dz);
              const dAcc = Math.max(rAcc - rAccessW, (TPlate - 0.3) - x, x - (L + 4.0));
              if (-dAcc > dSolid) dSolid = -dAcc;
            }

            // 2 Shelf Screw Holes
            if (y > H - TPlate - 14.0 && Math.abs(dz) <= rShelfOuter + 1.5) {
              const depth = H - y;
              for (let s = 0; s < 2; s++) {
                const dx = x - shelfX[s];
                if (Math.abs(dx) > rShelfOuter + 1.5) continue;
                const r = Math.hypot(dx, dz);
                const rProf = evalScrewHoleR(depth, TPlate, rShelfShaft, rShelfHead, isFlatWasher);
                const dHole = Math.max(r - rProf, depth - (TPlate + 12.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            // Vertical 10mm Screwdriver Access Bore aligned with Rear Shelf Hole (-Y through ribs)
            if (y < H - TPlate + 0.3 && Math.abs(x - xRearS) <= rAccessS + 1.5 && Math.abs(dz) <= rAccessS + 1.5) {
              const rAccS = Math.hypot(x - xRearS, dz);
              const dAccS = Math.max(rAccS - rAccessS, y - (H - TPlate + 0.3), -4.0 - y);
              if (-dAccS > dSolid) dSolid = -dAccS;
            }

            grid[row3 + ix] = dSolid;
          }
        }
      }
    } else if (isTough) {
      // =========================================================================
      // DESIGN G: HEAVY-DUTY FULL-WIDTH GUSSET BRACKET (Ref 200x200x40, 2 Windows + Coaxial Access Bores)
      // =========================================================================
      const sx = L / 200.0, sy = H / 200.0;
      const scG = Math.sqrt(sx * sy);
      const invDiag = 1.0 / (Math.hypot(L, H) || 1.0);
      const tW = Math.min(TPlate, 0.22 * L);
      const tS = Math.min(TPlate, 0.22 * H);
      const tDiag = Math.max(10.5, TPlate * 0.96);
      const halfStrut = 9.0 * Math.pow(scG, 0.55) * Math.pow(loadScale, 0.30);
      const kWin = Math.min(12.0 * scG, Math.min(L, H) * 0.085);
      const rEdge = Math.min(1.25, hwFlange * 0.12);

      const wh = holeLayout.wallHoles;
      const sh = holeLayout.shelfHoles;
      const rAccW = Math.max(6.2, rWallOuter + 1.2);
      const rAccS = Math.max(6.2, rShelfOuter + 1.2);

      const tri2D = new Float32Array(n2D);
      for (let iy = 0; iy < ny; iy++) {
        const y = minY + iy * step3D;
        const d = H - y;
        const row = iy * nx;
        for (let ix = 0; ix < nx; ix++) {
          const x = minX + ix * step3D;
          const dHyp = (x * H + d * L - L * H) * invDiag;
          const dTriRaw = Math.max(-x, -d, dHyp);
          const dTri2D = Math.max(dTriRaw, x - (L - 3.0 * sx), d - (H - 3.0 * sy));

          const bChord = dHyp + tDiag;
          const perpMid = (x * H - d * L) * invDiag;
          const dWinWall = smaxCubic(smaxCubic(tW - x, bChord, kWin), perpMid + halfStrut, kWin);
          const dWinShelf = smaxCubic(smaxCubic(tS - d, bChord, kWin), -perpMid + halfStrut, kWin);

          tri2D[row + ix] = Math.max(dTri2D, -dWinWall, -dWinShelf);
        }
      }

      for (let iz = 0; iz < nz; iz++) {
        const zShift = minZ + iz * step3D;
        const zLocal = mirrorZ ? (BFlange - zShift) : zShift;
        const dz = zLocal - hwFlange;
        const dZ = Math.abs(dz) - hwFlange;

        for (let iy = 0; iy < ny; iy++) {
          const y = minY + iy * step3D;
          const row2 = iy * nx;
          const row3 = iz * strideZ + row2;

          for (let ix = 0; ix < nx; ix++) {
            const x = minX + ix * step3D;
            const d2 = tri2D[row2 + ix];
            const q1 = d2 + rEdge, q2 = dZ + rEdge;
            let dSolid = Math.hypot(Math.max(q1, 0), Math.max(q2, 0)) + Math.min(Math.max(q1, q2), 0) - rEdge;

            // 3 Wall Screw Holes
            if (x <= tW + 6.0 && Math.abs(dz) <= rWallOuter + 1.5) {
              for (let s = 0; s < wh.length; s++) {
                const dy = y - wh[s].y;
                if (Math.abs(dy) > rWallOuter + 1.5) continue;
                const r = Math.hypot(dy, dz);
                const rProf = evalScrewHoleR(x, tW, rWallShaft, rWallHead, isFlatWasher);
                const dHole = Math.max(r - rProf, x - (tW + 4.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }
            // Coaxial Screwdriver Access Bore for Lower Wall Nose Hole
            if (wh.length >= 3 && x > tW - 0.5 && Math.abs(y - wh[2].y) <= rAccW + 1.5 && Math.abs(dz) <= rAccW + 1.5) {
              const dAcc = Math.hypot(y - wh[2].y, dz) - rAccW;
              const dBox = Math.max(dAcc, (tW - 0.5) - x, x - (L + 4.0));
              if (-dBox > dSolid) dSolid = -dBox;
            }

            // 2 Shelf Screw Holes
            if (y >= H - tS - 6.0 && Math.abs(dz) <= rShelfOuter + 1.5) {
              const depth = H - y;
              for (let s = 0; s < sh.length; s++) {
                const dx = x - sh[s].x;
                if (Math.abs(dx) > rShelfOuter + 1.5) continue;
                const r = Math.hypot(dx, dz);
                const rProf = evalScrewHoleR(depth, tS, rShelfShaft, rShelfHead, isFlatWasher);
                const dHole = Math.max(r - rProf, depth - (tS + 4.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }
            // Coaxial Screwdriver Access Bore for Front Shelf Tip Hole
            if (sh.length >= 2 && y < H - tS + 0.5 && Math.abs(x - sh[1].x) <= rAccS + 1.5 && Math.abs(dz) <= rAccS + 1.5) {
              const dAccS = Math.hypot(x - sh[1].x, dz) - rAccS;
              const dBoxS = Math.max(dAccS, y - (H - tS + 0.5), -4.0 - y);
              if (-dBoxS > dSolid) dSolid = -dBoxS;
            }

            grid[row3 + ix] = dSolid;
          }
        }
      }
    } else if (isTTruss) {
      // =========================================================================
      // DESIGN H: T-PROFILE K-TRUSS BRACKET (Ref 240x194x40, Flanged 4+4 Holes)
      // =========================================================================
      const sx = L / 240.0, sy = H / 193.56;
      const scH = Math.sqrt(sx * sy);
      const invDiag = 1.0 / (Math.hypot(L, H) || 1.0);
      const bWebHalf = clamp(5.0 * Math.pow(sx, 0.45) * Math.pow(loadScale, 0.30), 3.4, Math.max(4.0, hwFlange - 6.0));
      const kFillet = Math.min(8.5 * scH, Math.max(2.0, (hwFlange - bWebHalf) * 0.65));
      const tFrameW = TPlate + 17.5 * sx;
      const tFrameS = TPlate + 17.5 * sy;
      const tChord = 17.5 * scH;
      const halfStrut = 4.8 * scH;
      const kWin = 7.5 * scH;
      const xSplit = 0.48 * L;
      const dSplit = 0.48 * H;
      const rEdge = 0.8;

      const wh = holeLayout.wallHoles;
      const sh = holeLayout.shelfHoles;

      const triOut2D = new Float32Array(n2D);
      const web2D = new Float32Array(n2D);
      for (let iy = 0; iy < ny; iy++) {
        const y = minY + iy * step3D;
        const d = H - y;
        const row = iy * nx;
        for (let ix = 0; ix < nx; ix++) {
          const x = minX + ix * step3D;
          const dHyp = (x * H + d * L - L * H) * invDiag;
          const dOut = Math.max(-x, x - L, -d, d - H, dHyp);
          triOut2D[row + ix] = dOut;

          const bChord = dHyp + tChord;
          const perpSpoke = (x * H - d * L) * invDiag;
          const w1 = smaxCubic(smaxCubic(tFrameW - x, (dSplit + halfStrut) - d, kWin), bChord, kWin);
          const w2 = smaxCubic(smaxCubic(tFrameW - x, d - (dSplit - halfStrut), kWin), perpSpoke + halfStrut, kWin);
          const w3 = smaxCubic(smaxCubic(tFrameS - d, x - (xSplit - halfStrut), kWin), -perpSpoke + halfStrut, kWin);
          const w4 = smaxCubic(smaxCubic(tFrameS - d, (xSplit + halfStrut) - x, kWin), bChord, kWin);

          web2D[row + ix] = Math.max(dOut, -w1, -w2, -w3, -w4);
        }
      }

      for (let iz = 0; iz < nz; iz++) {
        const zShift = minZ + iz * step3D;
        const zLocal = mirrorZ ? (BFlange - zShift) : zShift;
        const absZ = Math.abs(zLocal - hwFlange);
        const dZFlange = absZ - hwFlange;
        const dZWeb = absZ - bWebHalf;

        for (let iy = 0; iy < ny; iy++) {
          const y = minY + iy * step3D;
          const d = H - y;
          const row2 = iy * nx;
          const row3 = iz * strideZ + row2;

          for (let ix = 0; ix < nx; ix++) {
            const x = minX + ix * step3D;
            const dOut = triOut2D[row2 + ix];
            const dW2 = web2D[row2 + ix];

            const dWallPl = Math.max(-x, x - TPlate);
            const dShelfPl = Math.max(-d, d - TPlate);
            const dFlangeRaw = Math.max(Math.min(dWallPl, dShelfPl), dOut, dZFlange);
            const qw1 = dW2 + rEdge, qw2 = dZWeb + rEdge;
            const dWeb3D = Math.hypot(Math.max(qw1, 0), Math.max(qw2, 0)) + Math.min(Math.max(qw1, qw2), 0) - rEdge;

            let dSolid = Math.max(sminCubic(dFlangeRaw, dWeb3D, kFillet), dOut, dZFlange);

            // 4 Wall Flange Holes (2 pairs Left/Right of web)
            if (x <= TPlate + 10.0) {
              for (let s = 0; s < wh.length; s++) {
                const dy = y - wh[s].y;
                if (Math.abs(dy) > rWallOuter + 1.5) continue;
                const dz = zLocal - wh[s].z;
                if (Math.abs(dz) > rWallOuter + 1.5) continue;
                const r = Math.hypot(dy, dz);
                const rProf = evalScrewHoleR(x, TPlate, rWallShaft, rWallHead, isFlatWasher);
                const dHole = Math.max(r - rProf, x - (TPlate + 8.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            // 4 Shelf Flange Holes (2 pairs Left/Right of web)
            if (y >= H - TPlate - 10.0) {
              const depth = H - y;
              for (let s = 0; s < sh.length; s++) {
                const dx = x - sh[s].x;
                if (Math.abs(dx) > rShelfOuter + 1.5) continue;
                const dz = zLocal - sh[s].z;
                if (Math.abs(dz) > rShelfOuter + 1.5) continue;
                const r = Math.hypot(dx, dz);
                const rProf = evalScrewHoleR(depth, TPlate, rShelfShaft, rShelfHead, isFlatWasher);
                const dHole = Math.max(r - rProf, depth - (TPlate + 8.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            grid[row3 + ix] = dSolid;
          }
        }
      }
    } else {
      // =========================================================================
      // DESIGN A: ORGANIC ROUND-TUBE BIONIC BRACKET (Asymmetric 42 mm Offset Flange)
      // =========================================================================
      const sx = L / 300.0, sy = H / 205.0;
      const archCtrl = [
        [256, 203.2], [234, 194], [204, 181], [174, 167], [142, 151],
        [112, 132], [86, 111], [65, 89], [48, 67], [34, 46], [20, 28], [1.8, 18]
      ];
      const polyOuter = polyBBox([[1.8 * sx, 203.2 * sy]].concat(sampleCatmullRomPolygon(archCtrl, false, 4, sx, sy)));
      const polyW1 = polyBBox(sampleCatmullRomPolygon([
        [87, 153], [93, 168], [107, 183.5], [135, 188.5], [162, 188],
        [174, 182], [157, 172], [129, 159], [102, 149]
      ], true, 4, sx, sy));
      const polyW2 = polyBBox(sampleCatmullRomPolygon([
        [2, 153], [6.5, 167], [22, 178], [48, 184.5], [76, 186], [87, 178.5],
        [77, 162], [56, 145], [32, 131], [13, 127.5], [5.5, 139]
      ], true, 4, sx, sy));
      const polyW3 = polyBBox(sampleCatmullRomPolygon([
        [2, 72], [5.5, 88], [19, 102], [41, 116], [63, 128],
        [72, 125], [67, 114], [49, 94], [30, 72], [14, 56], [5, 59]
      ], true, 4, sx, sy));

      // 1) Fast 2D Planar Web + 3 Windows Signed Distance Field + 2-pass Gaussian blur
      const web2D = new Float32Array(n2D);
      const distInSmooth = new Float32Array(n2D);
      const invSx = 1.0 / Math.max(0.35, sx);
      for (let iy = 0; iy < ny; iy++) {
        const y = minY + iy * step3D;
        const row = iy * nx;
        for (let ix = 0; ix < nx; ix++) {
          const x = minX + ix * step3D;
          const dOut = signedDistPolygon2D(x, y, polyOuter);
          let d = dOut;
          if (dOut < 18.0 * sx) {
            const d1 = signedDistPolygon2D(x, y, polyW1);
            const d2 = signedDistPolygon2D(x, y, polyW2);
            const d3 = signedDistPolygon2D(x, y, polyW3);
            d = Math.max(dOut, -d1, -d2, -d3);
          }
          web2D[row + ix] = d;
          distInSmooth[row + ix] = d < 0.0 ? (-d * invSx) : 0.0;
        }
      }

      const distInTmp = new Float32Array(n2D);
      const blurR = Math.max(2, Math.round(2.6 * sx / step3D));
      const blurInv = 1.0 / (2 * blurR + 1);
      for (let pass = 0; pass < 2; pass++) {
        for (let iy = 0; iy < ny; iy++) {
          const row = iy * nx;
          for (let ix = 0; ix < nx; ix++) {
            let sum = 0.0;
            for (let k = -blurR; k <= blurR; k++) {
              const jx = ix + k < 0 ? 0 : (ix + k >= nx ? nx - 1 : ix + k);
              sum += distInSmooth[row + jx];
            }
            distInTmp[row + ix] = sum * blurInv;
          }
        }
        for (let ix = 0; ix < nx; ix++) {
          for (let iy = 0; iy < ny; iy++) {
            let sum = 0.0;
            for (let k = -blurR; k <= blurR; k++) {
              const jy = iy + k < 0 ? 0 : (iy + k >= ny ? ny - 1 : iy + k);
              sum += distInTmp[jy * nx + ix];
            }
            distInSmooth[iy * nx + ix] = sum * blurInv;
          }
        }
      }

      // 2) Evaluate Bionic Web (Asymmetric Offset 42mm or Symmetric Centered 50mm)
      const isBionicSym = designType === 'bionic_sym';
      const rEdge = 2.2 * sx;
      const rTongueW = Math.min(hwFlange * 0.35, Math.max(3.5, 6.0 * sx));
      const rTongueS = Math.min(hwFlange * 0.38, Math.max(4.0, 6.8 * sx));
      const kCornerXY = 4.2 * sx;
      const kRoot = Math.min(4.5, Math.max(2.8, 3.8 * sx));
      const hScale = Math.pow(sx, 0.55) * Math.pow(loadScale, 0.35);

      const zWeb = isBionicSym ? hwFlange : Math.min(hwFlange - 2.0, Math.max(9.2, 10.2 * hScale));
      const hFlareMax = Math.max(7.2, Math.min((isBionicSym ? (hwFlange - 9.0) : (zWeb - 0.8)), 9.4 * hScale));

      const wallPos = holeLayout.wallHoles.map(function (h) { return [h.y, h.z]; });
      const shelfPos = holeLayout.shelfHoles.map(function (h) { return [h.x, h.z]; });

      for (let iz = 0; iz < nz; iz++) {
        const zShift = minZ + iz * step3D;
        const zLocal = mirrorZ ? (BFlange - zShift) : zShift;
        const absZFlange = Math.abs(zLocal - hwFlange);
        const absZWeb = Math.abs(zLocal - zWeb);

        for (let iy = 0; iy < ny; iy++) {
          const y = minY + iy * step3D;
          const dWallYZ = sdRoundedBox2D(y - H * 0.5 - 4.0, absZFlange, H * 0.5 + 4.0, hwFlange, rTongueW);
          const uShelf = Math.exp(-Math.pow(Math.max(0.0, (H - TPlate) - y) / (12.0 * sy), 2.0));
          const wallHWeight = 0.55 + 0.45 * Math.max(0.0, Math.min(1.0, y / H));
          const row2 = iy * nx;
          const row3 = iz * strideZ + row2;

          for (let ix = 0; ix < nx; ix++) {
            const x = minX + ix * step3D;
            const i2 = row2 + ix;

            const dWallLine = Math.max(x - TPlate, -y);
            const dShelfLine = Math.max((H - TPlate) - y, x - L);
            const dFlangeXY = sminCubic(dWallLine, dShelfLine, kCornerXY);

            const dShelfXZ = sdRoundedBox2D(x - L * 0.5 + 4.0, absZFlange, L * 0.5 + 4.0, hwFlange, rTongueS);
            const dZProfile = (y < rTongueW * 1.5 && x < TPlate + 12.0) ? dWallYZ
                            : ((x > L - rTongueS * 1.5 && y > H - TPlate - 12.0) ? dShelfXZ : (absZFlange - hwFlange));

            const qf1 = dFlangeXY + rEdge, qf2 = dZProfile + rEdge;
            const dFlanges = Math.hypot(Math.max(qf1, 0), Math.max(qf2, 0)) + Math.min(Math.max(qf1, qf2), 0) - rEdge;

            const d2 = web2D[i2];
            const dSmooth = distInSmooth[i2];

            const dr = (dSmooth - 3.8) / 3.4;
            const ridge = 1.45 * Math.exp(-dr * dr);

            const tFlute = Math.max(0.0, Math.min(1.0, (dSmooth - 3.5) / 8.0));
            const flute = 1.35 * (tFlute * tFlute * (3.0 - 2.0 * tFlute));

            const uWall = Math.exp(-Math.pow(Math.max(0.0, x - TPlate) / (12.0 * sx), 2.0));
            const flare = Math.max(uWall * wallHWeight, uShelf);

            const hBase = Math.min(hFlareMax - 0.6, (6.8 + ridge - flute * (1.0 - 0.55 * flare)) * hScale);
            const hLocal = hBase + (hFlareMax - hBase) * flare;
            const rRim = Math.min(hLocal * 0.90, 6.8 * hScale);

            const qx = d2 + rRim;
            const qz = absZWeb - (hLocal - rRim);
            const dWeb3D = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - rRim;

            let dSolid = sminCubic(dFlanges, dWeb3D, kRoot);

            dSolid = Math.max(dSolid, Math.max(-x, Math.max(y - H, absZFlange - hwFlange)));

            if (x < TPlate + 22) {
              for (let s = 0; s < wallPos.length; s++) {
                const dy = y - wallPos[s][0];
                if (Math.abs(dy) > rWallOuter + 1.5) continue;
                const dz = zLocal - wallPos[s][1];
                if (Math.abs(dz) > rWallOuter + 1.5) continue;
                const r = Math.hypot(dy, dz);
                const rProf = evalScrewHoleR(x, TPlate, rWallShaft, rWallHead, isFlatWasher);
                const dHole = Math.max(r - rProf, x - (TPlate + 20));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            if (y > H - TPlate - 20) {
              const depth = H - y;
              for (let s = 0; s < shelfPos.length; s++) {
                const dx = x - shelfPos[s][0];
                if (Math.abs(dx) > rShelfOuter + 1.5) continue;
                const dz = zLocal - shelfPos[s][1];
                if (Math.abs(dz) > rShelfOuter + 1.5) continue;
                const r = Math.hypot(dx, dz);
                const rProf = evalScrewHoleR(depth, TPlate, rShelfShaft, rShelfHead, isFlatWasher);
                const dHole = Math.max(r - rProf, depth - (TPlate + 18));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            grid[row3 + ix] = dSolid;
          }
        }
      }
    }

    return {
      grid: grid, nx: nx, ny: ny, nz: nz, strideZ: strideZ,
      minX: minX, minY: minY, minZ: minZ, step3D: step3D,
      L: L, H: H, B: B, BFlange: BFlange, hwFlange: hwFlange,
      TPlate: TPlate, mirrorZ: mirrorZ, designType: designType,
      loadScale: loadScale, wallScrewD: wallScrewD, shelfScrewD: shelfScrewD,
      isFlatWasher: isFlatWasher,
      rWallShaft: rWallShaft, rWallHead: rWallHead, rWallOuter: rWallOuter,
      rShelfShaft: rShelfShaft, rShelfHead: rShelfHead, rShelfOuter: rShelfOuter,
      holeLayout: holeLayout
    };
  }

  function generateTrue3DMesh(p, rawStep3D, rawSmoothIters) {
    const smoothIters = Math.round(clamp(Number(rawSmoothIters), 0, 14, 7));
    const sdf = buildBracketSdfGrid(p, rawStep3D);
    const grid = sdf.grid, nx = sdf.nx, ny = sdf.ny, nz = sdf.nz, strideZ = sdf.strideZ;
    const minX = sdf.minX, minY = sdf.minY, minZ = sdf.minZ, step3D = sdf.step3D, H = sdf.H;

    // 3) Marching Cubes Extraction
    const edgeTable = new Int32Array(nx * ny * nz * 3);
    edgeTable.fill(-1);

    let vCap = 65536, verts = new Float32Array(vCap * 3), nv = 0;
    let tCap = 131072, tris = new Int32Array(tCap * 3), nt = 0;
    const val = new Float32Array(8), vList = new Int32Array(12);

    for (let iz = 0; iz < nz - 1; iz++) {
      for (let iy = 0; iy < ny - 1; iy++) {
        for (let ix = 0; ix < nx - 1; ix++) {
          let cIdx = 0;
          for (let c = 0; c < 8; c++) {
            const off = C_OFF[c];
            const v = grid[(iz + off[2]) * strideZ + (iy + off[1]) * nx + (ix + off[0])];
            val[c] = v;
            if (v < 0) cIdx |= (1 << c);
          }
          const em = EDGE_MASK[cIdx];
          if (em === 0) continue;

          for (let e = 0; e < 12; e++) {
            if ((em & (1 << e)) === 0) continue;
            const c0 = E_PAIR[e][0], c1 = E_PAIR[e][1];
            const x0 = ix + C_OFF[c0][0], y0 = iy + C_OFF[c0][1], z0 = iz + C_OFF[c0][2];
            const x1 = ix + C_OFF[c1][0], y1 = iy + C_OFF[c1][1], z1 = iz + C_OFF[c1][2];
            const axis = x0 !== x1 ? 0 : (y0 !== y1 ? 1 : 2);
            const key = ((Math.min(z0, z1) * ny + Math.min(y0, y1)) * nx + Math.min(x0, x1)) * 3 + axis;

            let vi = edgeTable[key];
            if (vi === -1) {
              const denom = val[c0] - val[c1];
              let mu = Math.abs(denom) > 1e-7 ? val[c0] / denom : 0.5;
              if (mu < 0) mu = 0; else if (mu > 1) mu = 1;
              if (nv >= vCap) {
                vCap *= 2;
                const nextV = new Float32Array(vCap * 3);
                nextV.set(verts); verts = nextV;
              }
              vi = nv++;
              verts[vi * 3]     = minX + (x0 + mu * (x1 - x0)) * step3D;
              verts[vi * 3 + 1] = minY + (y0 + mu * (y1 - y0)) * step3D;
              verts[vi * 3 + 2] = minZ + (z0 + mu * (z1 - z0)) * step3D;
              edgeTable[key] = vi;
            }
            vList[e] = vi;
          }

          const rowTris = TRI_TABLE[cIdx];
          for (let t = 0; t < rowTris.length; t += 3) {
            const i0 = vList[rowTris[t]], i1 = vList[rowTris[t + 2]], i2 = vList[rowTris[t + 1]];
            if (i0 !== i1 && i1 !== i2 && i2 !== i0) {
              if (nt >= tCap) {
                tCap *= 2;
                const nextT = new Int32Array(tCap * 3);
                nextT.set(tris); tris = nextT;
              }
              tris[nt * 3] = i0; tris[nt * 3 + 1] = i1; tris[nt * 3 + 2] = i2;
              nt++;
            }
          }
        }
      }
    }

    // Trim buffers cleanly so Transferables remain compact
    verts = verts.slice(0, nv * 3);
    tris = tris.slice(0, nt * 3);

    // 4) Feature-Preserving Taubin Smoothing (pins planar faces x=0 and y=H!)
    if (smoothIters > 0 && nv > 0) {
      const MAX_NB = 10;
      const adj = new Int32Array(nv * MAX_NB);
      const deg = new Uint8Array(nv);
      const addNb = function (a, b) {
        const da = deg[a];
        if (da >= MAX_NB) return;
        const base = a * MAX_NB;
        for (let k = 0; k < da; k++) if (adj[base + k] === b) return;
        adj[base + da] = b;
        deg[a] = da + 1;
      };
      for (let t = 0; t < nt * 3; t += 3) {
        const a = tris[t], b = tris[t + 1], c = tris[t + 2];
        addNb(a, b); addNb(b, a); addNb(b, c); addNb(c, b); addNb(c, a); addNb(a, c);
      }

      const pin = new Uint8Array(nv);
      const snapTol = step3D * 0.35;
      for (let i = 0; i < nv; i++) {
        let m = 0;
        if (Math.abs(verts[i * 3]) < snapTol) { m |= 1; verts[i * 3] = 0; }
        if (Math.abs(verts[i * 3 + 1] - H) < snapTol) { m |= 2; verts[i * 3 + 1] = H; }
        pin[i] = m;
      }

      const tmp = new Float32Array(nv * 3);
      const wts = [0.45, -0.47];
      for (let it = 0; it < smoothIters; it++) {
        for (let pass = 0; pass < 2; pass++) {
          const w = wts[pass];
          for (let i = 0; i < nv; i++) {
            const cntAll = deg[i], pm = pin[i], ix3 = i * 3, base = i * MAX_NB;
            let sxi = 0, syi = 0, szi = 0, cnt = 0;
            for (let k = 0; k < cntAll; k++) {
              const j = adj[base + k];
              if (pm !== 0 && (pin[j] & pm) !== pm) continue;
              sxi += verts[j * 3]; syi += verts[j * 3 + 1]; szi += verts[j * 3 + 2];
              cnt++;
            }
            if (cnt < 2) {
              tmp[ix3] = verts[ix3]; tmp[ix3 + 1] = verts[ix3 + 1]; tmp[ix3 + 2] = verts[ix3 + 2];
              continue;
            }
            const inv = 1 / cnt;
            tmp[ix3]     = (pm & 1) ? 0 : verts[ix3]     + (sxi * inv - verts[ix3]) * w;
            tmp[ix3 + 1] = (pm & 2) ? H : verts[ix3 + 1] + (syi * inv - verts[ix3 + 1]) * w;
            tmp[ix3 + 2] = verts[ix3 + 2] + (szi * inv - verts[ix3 + 2]) * w;
          }
          verts.set(tmp);
        }
      }
    }

    // 5) Compute Smooth Vertex Normals & Exact Volume
    const vnorm = new Float32Array(nv * 3);
    let volMm3 = 0, areaMm2 = 0;
    for (let t = 0; t < nt * 3; t += 3) {
      const i0 = tris[t] * 3, i1 = tris[t + 1] * 3, i2 = tris[t + 2] * 3;
      const ax = verts[i0], ay = verts[i0 + 1], az = verts[i0 + 2];
      const bx = verts[i1], by = verts[i1 + 1], bz = verts[i1 + 2];
      const cx = verts[i2], cy = verts[i2 + 1], cz = verts[i2 + 2];
      const ux = bx - ax, uy = by - ay, uz = bz - az;
      const vx = cx - ax, vy = cy - ay, vz = cz - az;
      const nxF = uy * vz - uz * vy, nyF = uz * vx - ux * vz, nzF = ux * vy - uy * vx;

      vnorm[i0] += nxF; vnorm[i0 + 1] += nyF; vnorm[i0 + 2] += nzF;
      vnorm[i1] += nxF; vnorm[i1 + 1] += nyF; vnorm[i1 + 2] += nzF;
      vnorm[i2] += nxF; vnorm[i2 + 1] += nyF; vnorm[i2 + 2] += nzF;

      areaMm2 += 0.5 * Math.hypot(nxF, nyF, nzF);
      volMm3 += (ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)) / 6.0;
    }
    for (let i = 0; i < nv * 3; i += 3) {
      const l = Math.hypot(vnorm[i], vnorm[i + 1], vnorm[i + 2]) || 1;
      vnorm[i] /= l; vnorm[i + 1] /= l; vnorm[i + 2] /= l;
    }

    return {
      verts: verts,
      vnorm: vnorm,
      tris: tris,
      nv: nv,
      nt: nt,
      stepUsed: step3D,
      volCm3: Math.abs(volMm3) / 1000.0,
      areaCm2: areaMm2 / 100.0
    };
  }

  function mirrorMeshZ(mesh, bFlange) {
    const bf = clamp(Number(bFlange), 10, 200, 42);
    const verts = new Float32Array(mesh.verts.length);
    const vnorm = new Float32Array(mesh.vnorm.length);
    const tris = new Uint32Array(mesh.tris.length);

    for (let i = 0; i < verts.length; i += 3) {
      verts[i] = mesh.verts[i];
      verts[i + 1] = mesh.verts[i + 1];
      verts[i + 2] = bf - mesh.verts[i + 2];
      vnorm[i] = mesh.vnorm[i];
      vnorm[i + 1] = mesh.vnorm[i + 1];
      vnorm[i + 2] = -mesh.vnorm[i + 2];
    }
    for (let t = 0; t < tris.length; t += 3) {
      tris[t] = mesh.tris[t];
      tris[t + 1] = mesh.tris[t + 2];
      tris[t + 2] = mesh.tris[t + 1];
    }

    return {
      verts: verts,
      vnorm: vnorm,
      tris: tris,
      nv: mesh.nv,
      nt: mesh.nt,
      stepUsed: mesh.stepUsed,
      volCm3: mesh.volCm3,
      areaCm2: mesh.areaCm2
    };
  }

  function orientMeshForExport(mesh, p) {
    const rawMode = p && p.exportOrient;
    const mode = (rawMode === 'flat' || rawMode === 'tilted45') ? rawMode : 'upright';
    const nv = mesh.nv;
    const srcV = mesh.verts;
    const dstV = new Float32Array(srcV.length);
    const bf = clamp(Number(p && p.BFlange), 10, 200, 42);
    if (mode === 'upright') {
      // Right-handed +90 deg rotation around Y: (x, y, z) -> (bf - z, y, x), wall side flat on z = 0
      for (let i = 0; i < nv; i++) {
        const ix3 = i * 3;
        dstV[ix3] = bf - srcV[ix3 + 2];
        dstV[ix3 + 1] = srcV[ix3 + 1];
        dstV[ix3 + 2] = srcV[ix3];
      }
    } else if (mode === 'tilted45') {
      // Right-handed +90 deg around Y then -45 deg around X: V-pose on outer L-corner, slices 45 deg across both flanges (~max(L,H)*0.707 height)
      const c = 0.70710678;
      for (let i = 0; i < nv; i++) {
        const ix3 = i * 3;
        const x = srcV[ix3], y = srcV[ix3 + 1], z = srcV[ix3 + 2];
        dstV[ix3] = bf - z;
        dstV[ix3 + 1] = (x + y) * c;
        dstV[ix3 + 2] = (x - y) * c;
      }
    } else {
      // Optional side-lying print orientation (X/Y tensile loops), seated flat on z = 0
      for (let i = 0; i < nv; i++) {
        const ix3 = i * 3;
        dstV[ix3] = srcV[ix3];
        dstV[ix3 + 1] = srcV[ix3 + 1];
        dstV[ix3 + 2] = srcV[ix3 + 2];
      }
    }
    // Always center X/Y footprint on (0, 0) for uniform heated-bed positioning, with z_min = 0
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZOut = 1e9;
    for (let i = 0; i < nv; i++) {
      const ix3 = i * 3;
      const vx = dstV[ix3], vy = dstV[ix3 + 1], vz = dstV[ix3 + 2];
      if (vx < minX) minX = vx;
      if (vx > maxX) maxX = vx;
      if (vy < minY) minY = vy;
      if (vy > maxY) maxY = vy;
      if (vz < minZOut) minZOut = vz;
    }
    const cx = (Number.isFinite(minX) && Number.isFinite(maxX)) ? (minX + maxX) * 0.5 : 0;
    const cy = (Number.isFinite(minY) && Number.isFinite(maxY)) ? (minY + maxY) * 0.5 : 0;
    if (!Number.isFinite(minZOut)) minZOut = 0;
    for (let i = 0; i < nv; i++) {
      const ix3 = i * 3;
      dstV[ix3] -= cx;
      dstV[ix3 + 1] -= cy;
      dstV[ix3 + 2] -= minZOut;
    }
    return {
      verts: dstV,
      vnorm: mesh.vnorm,
      tris: mesh.tris,
      nv: nv,
      nt: mesh.nt,
      stepUsed: mesh.stepUsed,
      volCm3: mesh.volCm3,
      areaCm2: mesh.areaCm2
    };
  }

  function buildBinaryStlBuffer(meshIn, p) {
    const mesh = orientMeshForExport(meshIn, p);
    const triCount = mesh.nt;
    const buf = new ArrayBuffer(84 + triCount * 50);
    const dv = new DataView(buf);
    const bf = Math.round(Number(p.BFlange) || Math.max(40, Math.round(Math.max(42, p.B + 12))));
    const side = p.mirrorZ ? 'R' : 'L';
    const prefix = DESIGN_SPECS[normalizeDesignType(p.designType)].stlPrefix;
    const hdr = prefix + Math.round(p.L) + 'x' + Math.round(p.H) + 'x' + bf + 'mm (' + side + ' Side)';
    for (let i = 0; i < Math.min(79, hdr.length); i++) dv.setUint8(i, hdr.charCodeAt(i));
    dv.setUint32(80, triCount, true);

    const verts = mesh.verts, tris = mesh.tris;
    let off = 84;
    for (let t = 0; t < triCount * 3; t += 3) {
      const i0 = tris[t] * 3, i1 = tris[t + 1] * 3, i2 = tris[t + 2] * 3;
      const ax = verts[i0], ay = verts[i0 + 1], az = verts[i0 + 2];
      const bx = verts[i1], by = verts[i1 + 1], bz = verts[i1 + 2];
      const cx = verts[i2], cy = verts[i2 + 1], cz = verts[i2 + 2];
      const nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay);
      const ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
      const nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      const l = Math.hypot(nx, ny, nz) || 1;
      dv.setFloat32(off, nx / l, true); dv.setFloat32(off + 4, ny / l, true); dv.setFloat32(off + 8, nz / l, true);
      dv.setFloat32(off + 12, ax, true); dv.setFloat32(off + 16, ay, true); dv.setFloat32(off + 20, az, true);
      dv.setFloat32(off + 24, bx, true); dv.setFloat32(off + 28, by, true); dv.setFloat32(off + 32, bz, true);
      dv.setFloat32(off + 36, cx, true); dv.setFloat32(off + 40, cy, true); dv.setFloat32(off + 44, cz, true);
      dv.setUint16(off + 48, 0, true);
      off += 50;
    }
    return buf;
  }

  // Zero-dependency ZIP (Store, method 0 + IEEE 802.3 CRC32) for native 3MF export
  let crcTable = null;
  function crc32Bytes(u8) {
    if (!crcTable) {
      crcTable = new Uint32Array(256);
      for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        crcTable[i] = c >>> 0;
      }
    }
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < u8.length; i++) crc = crcTable[(crc ^ u8[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function encodeUtf8(str) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
    const out = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) out[i] = str.charCodeAt(i) & 0x7F;
    return out;
  }

  /** @type {readonly SlicerProfileId[]} */
  const SLICER_PROFILE_IDS = ['universal', 'anycubic', 'prusa', 'cura', 'all_profiles'];

  const ORCA_INFILL_MAP = {
    gyroid: 'gyroid', cubic: 'cubic', adaptive_cubic: 'adaptivecubic',
    triangles: 'triangles', tri_hexagon: 'tri-hexagon', grid: 'grid',
    honeycomb: 'honeycomb', honeycomb3d: '3dhoneycomb', rectilinear: 'rectilinear',
    concentric: 'concentric', cross: 'crosshatch', lightning: 'lightning'
  };
  const PRUSA_INFILL_MAP = {
    gyroid: 'gyroid', cubic: 'cubic', adaptive_cubic: 'adaptivecubic',
    triangles: 'triangles', tri_hexagon: 'trihexagon', grid: 'grid',
    honeycomb: 'honeycomb', honeycomb3d: '3dhoneycomb', rectilinear: 'rectilinear',
    concentric: 'concentric', cross: 'gyroid', lightning: 'lightning'
  };

  function escapeXmlAttr(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * Resolves neutral, slicer-safe process parameters for 3MF export.
   * Never emits printer, bed-size, start-G-code, or temperature overrides.
   * @param {BracketParams} p
   * @returns {ResolvedSlicerExport}
   */
  function resolveSlicerExportParams(p) {
    const dt = normalizeDesignType(p && p.designType);
    const spec = DESIGN_SPECS[dt];
    const rawProf = (p && typeof p.slicerProfile === 'string') ? p.slicerProfile : 'universal';
    const profile = SLICER_PROFILE_IDS.indexOf(rawProf) >= 0 ? rawProf : 'universal';
    const orient = (p && (p.exportOrient === 'flat' || p.exportOrient === 'tilted45')) ? p.exportOrient : 'upright';
    const sp = (p && p.slicerParams && typeof p.slicerParams === 'object') ? p.slicerParams : {};
    const wallLoops = Math.round(clamp(Number(sp.wallCount !== undefined ? sp.wallCount : (p && p.recWalls !== undefined ? p.recWalls : 4)), 2, 10, 4));
    const infillPct = Math.round(clamp(Number(sp.infillPct !== undefined ? sp.infillPct : (p && p.recInfill !== undefined ? p.recInfill : 35)), 0, 100, 35));
    const rawPat = (typeof sp.infillPattern === 'string' && Object.prototype.hasOwnProperty.call(ORCA_INFILL_MAP, sp.infillPattern)) ? sp.infillPattern : 'gyroid';
    const layerHeight = Math.round(clamp(Number(sp.layerHeightMm !== undefined ? sp.layerHeightMm : 0.20), 0.08, 0.40, 0.20) * 100) / 100;
    const lineWidth = Math.round(clamp(Number(sp.lineWidthMm !== undefined ? sp.lineWidthMm : 0.42), 0.30, 1.20, 0.42) * 100) / 100;
    const topBotLayers = Math.round(clamp(Number(sp.topBotLayers !== undefined ? sp.topBotLayers : 5), 2, 12, 5));
    const needsSupport = (orient === 'tilted45') ? true : (orient === 'upright' ? true : spec.supportFlat !== 'none');
    const fiberAdvice = orient === 'tilted45'
      ? '45-deg tilted pose: layers cut diagonally across corner; zero 90-deg delamination plane; enable tree support build-plate only.'
      : (orient === 'upright'
        ? 'Upright Z-layer pose: planar wall back; use 5-6 walls, +5-10C nozzle temp, max 25-30% fan, +-45 deg Gyroid for Z-layer adhesion.'
        : (needsSupport
          ? 'Side-lying X/Y pose: optimal continuous tensile loops along struts and flanges; build-plate tree support recommended.'
          : 'Side-lying X/Y pose: optimal continuous tensile loops; prints virtually support-free.'));
    const materialNote = 'Verify filament temperatures, nozzle type (hardened for CF), and cooling in your slicer before printing. Recommended: PETG, PETG-CF, or ASA.';
    const rawSupportMode = (p && typeof p.supportInterfaceMode === 'string') ? p.supportInterfaceMode : 'standard';
    const supportInterfaceMode = (rawSupportMode === 'ironed_interface' || rawSupportMode === 'petg_interface') ? rawSupportMode : 'standard';
    const supportEffective = needsSupport || supportInterfaceMode !== 'standard';
    const supportTopZMm = supportInterfaceMode === 'petg_interface' ? 0 : (supportInterfaceMode === 'ironed_interface' ? 0.2 : 0.2);
    const supportInterfaceSpacingMm = supportInterfaceMode === 'standard' ? 0.5 : 0;
    const supportInterfaceTopLayers = supportInterfaceMode === 'standard' ? 2 : 2;
    const supportInterfacePattern = supportInterfaceMode === 'ironed_interface' ? 'rectilinear' : 'default';
    const supportInterfaceFilament = supportInterfaceMode === 'petg_interface' ? 2 : 0;
    const supportAdvice = supportInterfaceMode === 'petg_interface'
      ? 'Multi-material PETG interface for PLA bracket (AMS/MMU/Toolchanger required): 2 top layers, 0mm Z-distance, 0mm spacing. CRITICAL: increase PETG->PLA purge/flushing volume so PETG residue does not weaken load-bearing PLA layers!'
      : (supportInterfaceMode === 'ironed_interface'
        ? 'Single-material support-interface ironing (Bambu Studio >= 2.9.1: Preferences > Other > Develop mode > Enable ironing support interface): rectilinear, 0mm spacing, Top Z-distance MUST stay >= 0.2mm to prevent fusing. Adds ~4 min print time; test removal per filament.'
        : 'Standard single-material support (tree build-plate only).');
    return {
      profile: profile,
      orient: orient,
      wallLoops: wallLoops,
      infillPct: infillPct,
      infillPattern: rawPat,
      orcaInfillPattern: ORCA_INFILL_MAP[rawPat],
      prusaInfillPattern: PRUSA_INFILL_MAP[rawPat],
      layerHeight: layerHeight,
      lineWidth: lineWidth,
      topBotLayers: topBotLayers,
      enableSupport: supportEffective,
      supportBuildPlateOnly: true,
      supportInterfaceMode: supportInterfaceMode,
      supportTopZMm: supportTopZMm,
      supportInterfaceSpacingMm: supportInterfaceSpacingMm,
      supportInterfaceTopLayers: supportInterfaceTopLayers,
      supportInterfacePattern: supportInterfacePattern,
      supportInterfaceFilament: supportInterfaceFilament,
      supportAdvice: supportAdvice,
      fiberAdvice: fiberAdvice,
      materialNote: materialNote
    };
  }

  function buildOrcaProjectSettingsJson(sp) {
    const cfg = {
      from: 'project',
      wall_loops: String(sp.wallLoops),
      sparse_infill_density: String(sp.infillPct) + '%',
      sparse_infill_pattern: sp.orcaInfillPattern,
      layer_height: String(sp.layerHeight),
      initial_layer_print_height: String(sp.layerHeight),
      line_width: String(sp.lineWidth),
      top_shell_layers: String(sp.topBotLayers),
      bottom_shell_layers: String(sp.topBotLayers),
      enable_support: sp.enableSupport ? '1' : '0',
      support_type: 'tree(auto)',
      support_on_build_plate_only: sp.supportBuildPlateOnly ? '1' : '0'
    };
    if (sp.supportInterfaceMode === 'ironed_interface') {
      cfg.support_interface_pattern = 'rectilinear';
      cfg.support_interface_spacing = '0';
      cfg.support_interface_top_layers = String(sp.supportInterfaceTopLayers);
      cfg.support_top_z_distance = String(Math.max(0.2, sp.supportTopZMm));
    } else if (sp.supportInterfaceMode === 'petg_interface') {
      cfg.support_interface_filament = '2';
      cfg.support_interface_spacing = '0';
      cfg.support_interface_top_layers = String(sp.supportInterfaceTopLayers);
      cfg.support_top_z_distance = '0';
    }
    return JSON.stringify(cfg, null, 2) + '\n';
  }

  function buildOrcaModelSettingsXml(objects, sp) {
    const out = [
      '<?xml version="1.0" encoding="UTF-8"?>\n',
      '<config>\n'
    ];
    for (let i = 0; i < objects.length; i++) {
      const obj = objects[i];
      out.push(
        '  <object id="' + obj.id + '">\n',
        '    <metadata key="name" value="' + escapeXmlAttr(obj.name) + '"/>\n',
        '    <metadata key="extruder" value="1"/>\n',
        '    <metadata key="wall_loops" value="' + sp.wallLoops + '"/>\n',
        '    <metadata key="sparse_infill_density" value="' + sp.infillPct + '%"/>\n',
        '    <metadata key="sparse_infill_pattern" value="' + escapeXmlAttr(sp.orcaInfillPattern) + '"/>\n',
        '    <metadata key="layer_height" value="' + sp.layerHeight + '"/>\n',
        '    <metadata key="line_width" value="' + sp.lineWidth + '"/>\n',
        '    <metadata key="top_shell_layers" value="' + sp.topBotLayers + '"/>\n',
        '    <metadata key="bottom_shell_layers" value="' + sp.topBotLayers + '"/>\n',
        '    <metadata key="enable_support" value="' + (sp.enableSupport ? '1' : '0') + '"/>\n',
        '    <metadata key="support_type" value="tree(auto)"/>\n',
        '    <metadata key="support_on_build_plate_only" value="1"/>\n',
        '  </object>\n'
      );
    }
    out.push('</config>\n');
    return out.join('');
  }

  function buildPrusaConfigIni(sp) {
    const lines = [
      '; generated by Bionic Shelf Bracket Studio (neutral process recommendations only)',
      '; ' + sp.materialNote,
      '; ' + sp.supportAdvice,
      'perimeters = ' + sp.wallLoops,
      'fill_density = ' + sp.infillPct + '%',
      'fill_pattern = ' + sp.prusaInfillPattern,
      'layer_height = ' + sp.layerHeight,
      'first_layer_height = ' + sp.layerHeight,
      'extrusion_width = ' + sp.lineWidth,
      'top_solid_layers = ' + sp.topBotLayers,
      'bottom_solid_layers = ' + sp.topBotLayers,
      'support_material = ' + (sp.enableSupport ? '1' : '0'),
      'support_material_buildplate_only = ' + (sp.supportBuildPlateOnly ? '1' : '0'),
      'support_material_style = organic'
    ];
    if (sp.supportInterfaceMode === 'ironed_interface') {
      lines.push(
        'support_material_interface_pattern = rectilinear',
        'support_material_interface_spacing = 0',
        'support_material_interface_layers = ' + sp.supportInterfaceTopLayers,
        'support_material_contact_distance = ' + Math.max(0.2, sp.supportTopZMm)
      );
    } else if (sp.supportInterfaceMode === 'petg_interface') {
      lines.push(
        'support_material_interface_extruder = 2',
        'support_material_interface_spacing = 0',
        'support_material_interface_layers = ' + sp.supportInterfaceTopLayers,
        'support_material_contact_distance = 0'
      );
    }
    lines.push('');
    return lines.join('\n');
  }

  function buildPrusaModelConfigXml(objects, sp) {
    const out = [
      '<?xml version="1.0" encoding="UTF-8"?>\n',
      '<config>\n'
    ];
    for (let i = 0; i < objects.length; i++) {
      const obj = objects[i];
      out.push(
        '  <object id="' + obj.id + '" instances_count="1">\n',
        '    <metadata type="object" key="name" value="' + escapeXmlAttr(obj.name) + '"/>\n',
        '    <metadata type="object" key="perimeters" value="' + sp.wallLoops + '"/>\n',
        '    <metadata type="object" key="fill_density" value="' + sp.infillPct + '%"/>\n',
        '    <metadata type="object" key="fill_pattern" value="' + escapeXmlAttr(sp.prusaInfillPattern) + '"/>\n',
        '    <metadata type="object" key="layer_height" value="' + sp.layerHeight + '"/>\n',
        '    <metadata type="object" key="extrusion_width" value="' + sp.lineWidth + '"/>\n',
        '    <metadata type="object" key="top_solid_layers" value="' + sp.topBotLayers + '"/>\n',
        '    <metadata type="object" key="bottom_solid_layers" value="' + sp.topBotLayers + '"/>\n',
        '    <metadata type="object" key="support_material" value="' + (sp.enableSupport ? '1' : '0') + '"/>\n',
        '    <metadata type="object" key="support_material_buildplate_only" value="1"/>\n',
        '  </object>\n'
      );
    }
    out.push('</config>\n');
    return out.join('');
  }

  function buildZipBufferFromPrepared(prepared) {
    let totalSize = 22;
    for (let i = 0; i < prepared.length; i++) {
      totalSize += 30 + prepared[i].nameBytes.length + prepared[i].compBytes.length + 46 + prepared[i].nameBytes.length;
    }
    const out = new Uint8Array(totalSize);
    const dv = new DataView(out.buffer);
    let pos = 0;

    for (let i = 0; i < prepared.length; i++) {
      const e = prepared[i];
      e.offset = pos;
      dv.setUint32(pos, 0x04034B50, true);     // Local file header signature
      dv.setUint16(pos + 4, 20, true);         // Version needed (2.0)
      dv.setUint16(pos + 6, 0x0800, true);     // UTF-8 filename flag
      dv.setUint16(pos + 8, e.method, true);   // 0 = store, 8 = deflate
      dv.setUint16(pos + 10, 0, true);         // Mod time
      dv.setUint16(pos + 12, 0x5421, true);    // Mod date
      dv.setUint32(pos + 14, e.crc, true);
      dv.setUint32(pos + 18, e.compBytes.length, true);
      dv.setUint32(pos + 22, e.dataBytes.length, true);
      dv.setUint16(pos + 26, e.nameBytes.length, true);
      dv.setUint16(pos + 28, 0, true);
      pos += 30;
      out.set(e.nameBytes, pos); pos += e.nameBytes.length;
      out.set(e.compBytes, pos); pos += e.compBytes.length;
    }

    const cdStart = pos;
    for (let i = 0; i < prepared.length; i++) {
      const e = prepared[i];
      dv.setUint32(pos, 0x02014B50, true);     // Central directory file header
      dv.setUint16(pos + 4, 20, true);
      dv.setUint16(pos + 6, 20, true);
      dv.setUint16(pos + 8, 0x0800, true);
      dv.setUint16(pos + 10, e.method, true);
      dv.setUint16(pos + 12, 0, true);
      dv.setUint16(pos + 14, 0x5421, true);
      dv.setUint32(pos + 16, e.crc, true);
      dv.setUint32(pos + 20, e.compBytes.length, true);
      dv.setUint32(pos + 24, e.dataBytes.length, true);
      dv.setUint16(pos + 28, e.nameBytes.length, true);
      dv.setUint16(pos + 30, 0, true);
      dv.setUint16(pos + 32, 0, true);
      dv.setUint16(pos + 34, 0, true);
      dv.setUint16(pos + 36, 0, true);
      dv.setUint32(pos + 38, 0, true);
      dv.setUint32(pos + 42, e.offset, true);
      pos += 46;
      out.set(e.nameBytes, pos); pos += e.nameBytes.length;
    }

    const cdSize = pos - cdStart;
    dv.setUint32(pos, 0x06054B50, true);       // End of central directory
    dv.setUint16(pos + 4, 0, true);
    dv.setUint16(pos + 6, 0, true);
    dv.setUint16(pos + 8, prepared.length, true);
    dv.setUint16(pos + 10, prepared.length, true);
    dv.setUint32(pos + 12, cdSize, true);
    dv.setUint32(pos + 16, cdStart, true);
    dv.setUint16(pos + 20, 0, true);

    return out.buffer;
  }

  function buildZipStoreBuffer(entries) {
    const prepared = [];
    for (let i = 0; i < entries.length; i++) {
      const nameBytes = encodeUtf8(entries[i].name);
      const dataBytes = entries[i].data instanceof Uint8Array ? entries[i].data : encodeUtf8(entries[i].data);
      prepared.push({ nameBytes: nameBytes, dataBytes: dataBytes, compBytes: dataBytes, method: 0, crc: crc32Bytes(dataBytes), offset: 0 });
    }
    return buildZipBufferFromPrepared(prepared);
  }

  async function deflateRawBytes(u8) {
    if (typeof CompressionStream === 'undefined' || typeof Response === 'undefined') return null;
    try {
      const cs = new CompressionStream('deflate-raw');
      const abPromise = new Response(cs.readable).arrayBuffer();
      const writer = cs.writable.getWriter();
      await writer.write(u8);
      await writer.close();
      const ab = await abPromise;
      const comp = new Uint8Array(ab);
      return comp.length < u8.length ? comp : null;
    } catch (_e) {
      return null;
    }
  }

  async function buildZipBufferAsync(entries) {
    const prepared = [];
    for (let i = 0; i < entries.length; i++) {
      const nameBytes = encodeUtf8(entries[i].name);
      const dataBytes = entries[i].data instanceof Uint8Array ? entries[i].data : encodeUtf8(entries[i].data);
      const crc = crc32Bytes(dataBytes);
      const comp = dataBytes.length >= 256 ? await deflateRawBytes(dataBytes) : null;
      prepared.push({
        nameBytes: nameBytes,
        dataBytes: dataBytes,
        compBytes: comp || dataBytes,
        method: comp ? 8 : 0,
        crc: crc,
        offset: 0
      });
    }
    return buildZipBufferFromPrepared(prepared);
  }

  function append3mfObjectXml(parts, objId, objName, mesh) {
    parts.push('    <object id="' + objId + '" name="' + escapeXmlAttr(objName) + '" type="model">\n      <mesh>\n        <vertices>\n');
    const verts = mesh.verts, tris = mesh.tris, nv = mesh.nv, nt = mesh.nt;
    const vLines = new Array(nv);
    for (let i = 0; i < nv; i++) {
      const ix3 = i * 3;
      vLines[i] = '          <vertex x="' + verts[ix3].toFixed(4) + '" y="' + verts[ix3 + 1].toFixed(4) + '" z="' + verts[ix3 + 2].toFixed(4) + '"/>\n';
    }
    parts.push(vLines.join(''));
    parts.push('        </vertices>\n        <triangles>\n');
    const tLines = new Array(nt);
    for (let t = 0; t < nt; t++) {
      const tx3 = t * 3;
      tLines[t] = '          <triangle v1="' + tris[tx3] + '" v2="' + tris[tx3 + 1] + '" v3="' + tris[tx3 + 2] + '"/>\n';
    }
    parts.push(tLines.join(''));
    parts.push('        </triangles>\n      </mesh>\n    </object>\n');
  }

  /**
   * Builds OPC 3MF archive entries for single or L+R pair export with optional slicer profiles.
   * @param {MeshResult} meshAIn
   * @param {MeshResult | null} meshBIn
   * @param {BracketParams} p
   * @returns {Array<{name: string, data: string}>}
   */
  function build3mfEntries(meshAIn, meshBIn, p) {
    const isPair = Boolean(meshBIn);
    const meshA = orientMeshForExport(meshAIn, p);
    const meshB = isPair ? orientMeshForExport(meshBIn, p) : null;
    const dt = normalizeDesignType(p.designType);
    const spec = DESIGN_SPECS[dt];
    const bf = Math.round(Number(p.BFlange) || Math.max(40, Math.round(Math.max(42, p.B + 12))));
    const sp = resolveSlicerExportParams(p);

    const includeOrca = sp.profile === 'anycubic' || sp.profile === 'all_profiles';
    const includePrusa = sp.profile === 'prusa' || sp.profile === 'all_profiles';
    const hasConfig = includeOrca || includePrusa;

    const contentTypesXml =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
      '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
      '  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n' +
      (hasConfig ? '  <Default Extension="config" ContentType="application/octet-stream"/>\n' : '') +
      '</Types>\n';

    const relsXml =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
      '  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n' +
      '</Relationships>\n';

    const metaTitle = isPair
      ? (spec.pairTitlePrefix + Math.round(p.L) + 'x' + Math.round(p.H) + 'x' + bf + 'mm)')
      : (spec.titlePrefix + (p.mirrorZ ? 'R' : 'L') + ' (' + Math.round(p.L) + 'x' + Math.round(p.H) + 'x' + bf + 'mm)');

    const parts = [
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n' +
      '  <metadata name="Title">' + escapeXmlAttr(metaTitle) + '</metadata>\n' +
      '  <metadata name="Application">Bionic Shelf Bracket Studio v3.13</metadata>\n' +
      '  <metadata name="SlicerProfile">' + escapeXmlAttr(sp.profile) + '</metadata>\n' +
      '  <metadata name="PrintOrientation">' + escapeXmlAttr(sp.orient) + '</metadata>\n' +
      '  <metadata name="SupportInterfaceMode">' + escapeXmlAttr(sp.supportInterfaceMode) + '</metadata>\n' +
      '  <metadata name="SupportInterfaceAdvice">' + escapeXmlAttr(sp.supportAdvice) + '</metadata>\n' +
      '  <metadata name="FiberDirectionAdvice">' + escapeXmlAttr(sp.fiberAdvice) + '</metadata>\n' +
      '  <metadata name="RecommendedWalls">' + sp.wallLoops + '</metadata>\n' +
      '  <metadata name="RecommendedInfillPct">' + sp.infillPct + '%</metadata>\n' +
      '  <metadata name="RecommendedInfillPattern">' + escapeXmlAttr(sp.infillPattern) + '</metadata>\n' +
      '  <metadata name="RecommendedLayerHeight">' + sp.layerHeight + 'mm</metadata>\n' +
      '  <metadata name="RecommendedLineWidth">' + sp.lineWidth + 'mm</metadata>\n' +
      '  <metadata name="RecommendedTopBottomLayers">' + sp.topBotLayers + '</metadata>\n' +
      '  <metadata name="RecommendedSupport">' + (sp.enableSupport ? 'tree_build_plate_only' : 'none') + '</metadata>\n' +
      '  <metadata name="MaterialSafetyNote">' + escapeXmlAttr(sp.materialNote) + '</metadata>\n' +
      (sp.profile === 'cura'
        ? ('  <metadata name="Description">' + escapeXmlAttr(sp.wallLoops + ' walls, ' + sp.infillPct + '% ' + sp.infillPattern + ', ' + sp.layerHeight + 'mm layer height, ' + (sp.enableSupport ? 'Tree support (build plate only)' : 'Support-free') + '. ' + sp.materialNote) + '</metadata>\n')
        : '') +
      '  <resources>\n'
    ];

    const objectsMeta = [];
    if (isPair) {
      const nameL = spec.objBase + '_Links';
      const nameR = spec.objBase + '_Rechts';
      append3mfObjectXml(parts, 1, nameL, meshA);
      append3mfObjectXml(parts, 2, nameR, meshB);
      objectsMeta.push({ id: 1, name: nameL }, { id: 2, name: nameR });
      const isZBedRot = sp.orient === 'upright' || sp.orient === 'tilted45';
      const pairGap = 18;
      const pairHalf = isZBedRot
        ? Math.round((bf + pairGap) * 0.5)
        : Math.round(((Number(p.H) || 180) + pairGap) * 0.5);
      const tfL = isZBedRot
        ? ('1 0 0 0 1 0 0 0 1 ' + (-pairHalf) + ' 0 0')
        : ('1 0 0 0 1 0 0 0 1 0 ' + (-pairHalf) + ' 0');
      const tfR = isZBedRot
        ? ('1 0 0 0 1 0 0 0 1 ' + pairHalf + ' 0 0')
        : ('1 0 0 0 1 0 0 0 1 0 ' + pairHalf + ' 0');
      parts.push(
        '  </resources>\n' +
        '  <build>\n' +
        '    <item objectid="1" transform="' + tfL + '"/>\n' +
        '    <item objectid="2" transform="' + tfR + '"/>\n' +
        '  </build>\n' +
        '</model>\n'
      );
    } else {
      const nameSingle = spec.objBase + (p.mirrorZ ? '_Rechts' : '_Links');
      append3mfObjectXml(parts, 1, nameSingle, meshA);
      objectsMeta.push({ id: 1, name: nameSingle });
      parts.push(
        '  </resources>\n' +
        '  <build>\n' +
        '    <item objectid="1"/>\n' +
        '  </build>\n' +
        '</model>\n'
      );
    }

    const entries = [
      { name: '[Content_Types].xml', data: contentTypesXml },
      { name: '_rels/.rels', data: relsXml },
      { name: '3D/3dmodel.model', data: parts.join('') }
    ];
    if (includeOrca) {
      entries.push({ name: 'Metadata/project_settings.config', data: buildOrcaProjectSettingsJson(sp) });
      entries.push({ name: 'Metadata/model_settings.config', data: buildOrcaModelSettingsXml(objectsMeta, sp) });
    }
    if (includePrusa) {
      entries.push({ name: 'Metadata/Slic3r_PE.config', data: buildPrusaConfigIni(sp) });
      entries.push({ name: 'Metadata/Slic3r_PE_model.config', data: buildPrusaModelConfigXml(objectsMeta, sp) });
    }
    return entries;
  }

  /** @param {MeshResult} meshIn @param {BracketParams} p @returns {ArrayBuffer} */
  function build3mfBuffer(meshIn, p) {
    return buildZipStoreBuffer(build3mfEntries(meshIn, null, p));
  }

  /** @param {MeshResult} meshLIn @param {MeshResult} meshRIn @param {BracketParams} p @returns {ArrayBuffer} */
  function build3mfPairBuffer(meshLIn, meshRIn, p) {
    return buildZipStoreBuffer(build3mfEntries(meshLIn, meshRIn, p));
  }

  /** @param {MeshResult} meshIn @param {BracketParams} p @returns {Promise<ArrayBuffer>} */
  async function build3mfBufferAsync(meshIn, p) {
    return buildZipBufferAsync(build3mfEntries(meshIn, null, p));
  }

  /** @param {MeshResult} meshLIn @param {MeshResult} meshRIn @param {BracketParams} p @returns {Promise<ArrayBuffer>} */
  async function build3mfPairBufferAsync(meshLIn, meshRIn, p) {
    return buildZipBufferAsync(build3mfEntries(meshLIn, meshRIn, p));
  }

  function buildStlPairZipBuffer(meshL, meshR, p, baseName) {
    const cleanBase = String(baseName || 'bionischer_regalhalter').replace(/[^a-zA-Z0-9_.-]/g, '') || 'bionischer_regalhalter';
    const stlL = buildBinaryStlBuffer(meshL, Object.assign({}, p, { mirrorZ: false }));
    const stlR = buildBinaryStlBuffer(meshR, Object.assign({}, p, { mirrorZ: true }));
    return buildZipStoreBuffer([
      { name: cleanBase + '_L.stl', data: new Uint8Array(stlL) },
      { name: cleanBase + '_R.stl', data: new Uint8Array(stlR) }
    ]);
  }

  // =========================================================================
  // 8. LINEAR-ELASTIC 3D HEXAHEDRAL (C3D8) VOXEL-FEM SOLVER (Matrix-Free PCG)
  // =========================================================================
  let cachedKe0 = null;
  let cachedBCenter = null;

  function ensureFemTemplates() {
    if (cachedKe0 && cachedBCenter) return;
    const nu = 0.35;
    const c1 = 1.0 - nu;
    const c2 = nu;
    const c3 = (1.0 - 2.0 * nu) * 0.5;
    const dFac = 1.0 / ((1.0 + nu) * (1.0 - 2.0 * nu));
    // Unit-E constitutive matrix D0 (6x6)
    const D0 = [
      [c1 * dFac, c2 * dFac, c2 * dFac, 0, 0, 0],
      [c2 * dFac, c1 * dFac, c2 * dFac, 0, 0, 0],
      [c2 * dFac, c2 * dFac, c1 * dFac, 0, 0, 0],
      [0, 0, 0, c3 * dFac, 0, 0],
      [0, 0, 0, 0, c3 * dFac, 0],
      [0, 0, 0, 0, 0, c3 * dFac]
    ];
    const xiNodes = [-1, 1, 1, -1, -1, 1, 1, -1];
    const etNodes = [-1, -1, 1, 1, -1, -1, 1, 1];
    const zeNodes = [-1, -1, -1, -1, 1, 1, 1, 1];

    function buildBHat(xi, et, ze) {
      const B = new Float64Array(6 * 24);
      for (let a = 0; a < 8; a++) {
        const dNdXi = 0.125 * xiNodes[a] * (1 + et * etNodes[a]) * (1 + ze * zeNodes[a]);
        const dNdEt = 0.125 * etNodes[a] * (1 + xi * xiNodes[a]) * (1 + ze * zeNodes[a]);
        const dNdZe = 0.125 * zeNodes[a] * (1 + xi * xiNodes[a]) * (1 + et * etNodes[a]);
        const col = a * 3;
        B[0 * 24 + col] = dNdXi;
        B[1 * 24 + col + 1] = dNdEt;
        B[2 * 24 + col + 2] = dNdZe;
        B[3 * 24 + col] = dNdEt;     B[3 * 24 + col + 1] = dNdXi;
        B[4 * 24 + col + 1] = dNdZe; B[4 * 24 + col + 2] = dNdEt;
        B[5 * 24 + col] = dNdZe;     B[5 * 24 + col + 2] = dNdXi;
      }
      return B;
    }

    const gp = 1.0 / Math.sqrt(3.0);
    const gps = [-gp, gp];
    const Ke0 = new Float64Array(24 * 24);
    const DB = new Float64Array(6 * 24);

    for (let gi = 0; gi < 2; gi++) {
      for (let gj = 0; gj < 2; gj++) {
        for (let gk = 0; gk < 2; gk++) {
          const B = buildBHat(gps[gi], gps[gj], gps[gk]);
          // Factor (2/h)^2 * (h^3/8) = h/2 -> unit-h unit-E uses 0.5 factor
          for (let r = 0; r < 6; r++) {
            const dr = D0[r];
            for (let c = 0; c < 24; c++) {
              let s = 0;
              for (let k = 0; k < 6; k++) s += dr[k] * B[k * 24 + c];
              DB[r * 24 + c] = s;
            }
          }
          for (let i = 0; i < 24; i++) {
            for (let j = i; j < 24; j++) {
              let s = 0;
              for (let k = 0; k < 6; k++) s += B[k * 24 + i] * DB[k * 24 + j];
              const v = s * 0.5;
              Ke0[i * 24 + j] += v;
              if (i !== j) Ke0[j * 24 + i] += v;
            }
          }
        }
      }
    }

    cachedKe0 = Ke0;
    cachedBCenter = { B: buildBHat(0, 0, 0), D0: D0 };
  }

  // Exact analytical eigenvalues [e1 >= e2 >= e3] of a symmetric 3x3 matrix
  function sym3Eigenvalues(a00, a11, a22, a01, a12, a02) {
    const p1 = a01 * a01 + a02 * a02 + a12 * a12;
    if (p1 < 1e-18) {
      let x = a00, y = a11, z = a22, tmp;
      if (x < y) { tmp = x; x = y; y = tmp; }
      if (y < z) { tmp = y; y = z; z = tmp; }
      if (x < y) { tmp = x; x = y; y = tmp; }
      return [x, y, z];
    }
    const q = (a00 + a11 + a22) / 3.0;
    const b00 = a00 - q, b11 = a11 - q, b22 = a22 - q;
    const p2 = b00 * b00 + b11 * b11 + b22 * b22 + 2.0 * p1;
    const p = Math.sqrt(p2 / 6.0);
    const invP = 1.0 / p;
    const d00 = b00 * invP, d11 = b11 * invP, d22 = b22 * invP;
    const d01 = a01 * invP, d12 = a12 * invP, d02 = a02 * invP;
    const detB = d00 * (d11 * d22 - d12 * d12)
               - d01 * (d01 * d22 - d12 * d02)
               + d02 * (d01 * d12 - d11 * d02);
    const r = Math.max(-1.0, Math.min(1.0, detB * 0.5));
    const phi = Math.acos(r) / 3.0;
    const eig1 = q + 2.0 * p * Math.cos(phi);
    const eig3 = q + 2.0 * p * Math.cos(phi + (2.0 * Math.PI / 3.0));
    const eig2 = 3.0 * q - eig1 - eig3;
    return [eig1, eig2, eig3];
  }

  const INFILL_PATTERNS = {
    gyroid:         { kBase: 0.88, exp: 1.50, xy: 1.00, z: 1.00, shear: 0.92 },
    cubic:          { kBase: 0.95, exp: 1.42, xy: 1.02, z: 0.98, shear: 0.96 },
    adaptive_cubic: { kBase: 0.86, exp: 1.46, xy: 0.98, z: 0.94, shear: 0.90 },
    triangles:      { kBase: 1.00, exp: 1.32, xy: 1.06, z: 0.78, shear: 1.04 },
    tri_hexagon:    { kBase: 0.96, exp: 1.36, xy: 1.03, z: 0.80, shear: 0.96 },
    grid:           { kBase: 0.90, exp: 1.42, xy: 0.98, z: 0.82, shear: 0.80 },
    honeycomb:      { kBase: 0.86, exp: 1.48, xy: 0.95, z: 0.86, shear: 0.88 },
    honeycomb3d:    { kBase: 0.88, exp: 1.48, xy: 0.96, z: 0.94, shear: 0.92 },
    rectilinear:    { kBase: 0.74, exp: 1.55, xy: 0.86, z: 0.74, shear: 0.64 },
    concentric:     { kBase: 0.76, exp: 1.50, xy: 0.92, z: 0.70, shear: 0.48 },
    cross:          { kBase: 0.52, exp: 1.72, xy: 0.68, z: 0.76, shear: 0.54 },
    lightning:      { kBase: 0.24, exp: 1.88, xy: 0.35, z: 0.45, shear: 0.24 }
  };

  const PRINT_QUALITY_MAP = {
    std:      { qSig: 1.00, qZ: 1.00, qE: 1.00, hdtAdd: 0 },
    optimal:  { qSig: 1.08, qZ: 1.12, qE: 1.04, hdtAdd: 2 },
    poor:     { qSig: 0.78, qZ: 0.62, qE: 0.88, hdtAdd: -3 },
    annealed: { qSig: 1.12, qZ: 1.15, qE: 1.10, hdtAdd: 16 }
  };

  function resolveInfillSpec(opts) {
    const o = opts || {};
    const leg = o.infillLevel || 'std';
    const rawPat = String(o.infillPattern || 'gyroid');
    const patternId = Object.prototype.hasOwnProperty.call(INFILL_PATTERNS, rawPat) ? rawPat : 'gyroid';
    const pat = INFILL_PATTERNS[patternId];
    const defPct = leg === 'solid' ? 100 : (leg === 'strong' ? 50 : 35);
    const defWalls = leg === 'solid' ? 6 : (leg === 'strong' ? 6 : 4);
    const infillPct = clamp(Number(o.infillPct !== undefined ? o.infillPct : defPct), 0, 100, defPct);
    const walls = Math.round(clamp(Number(o.walls !== undefined ? o.walls : defWalls), 2, 10, defWalls));
    const lineWidthMm = clamp(Number(o.lineWidthMm !== undefined ? o.lineWidthMm : 0.42), 0.30, 1.20, 0.42);
    const layerHeightMm = clamp(Number(o.layerHeightMm !== undefined ? o.layerHeightMm : 0.20), 0.08, 0.40, 0.20);
    const topBotLayers = Math.round(clamp(Number(o.topBotLayers !== undefined ? o.topBotLayers : 5), 2, 12, 5));
    const rawQual = String(o.printQuality || 'std');
    const printQuality = Object.prototype.hasOwnProperty.call(PRINT_QUALITY_MAP, rawQual) ? rawQual : 'std';
    const qm = PRINT_QUALITY_MAP[printQuality];

    const wallThickMm = walls * lineWidthMm;
    const tbThickMm = topBotLayers * layerHeightMm;
    const aspect = layerHeightMm / lineWidthMm;
    const wBonus = clamp(1.0 + (lineWidthMm - 0.42) * 0.25, 0.94, 1.14, 1.0);
    const kVoid = clamp(0.96 + (lineWidthMm - 0.42) * 0.05, 0.93, 0.985, 0.96);
    const kLayerZ = aspect <= 0.48
      ? Math.min(1.04, 1.0 + (0.48 - aspect) * 0.14)
      : Math.max(0.76, 1.0 - (aspect - 0.48) * 0.65);
    const kNotchXY = aspect > 0.55 ? Math.max(0.88, 1.0 - (aspect - 0.55) * 0.35) : 1.0;

    const orientation = o.orientation || 'flat';
    const dirEff = orientation === 'upright' ? pat.z : pat.xy;
    let coreRelE = 1.0;
    if (infillPct < 99.5) {
      coreRelE = infillPct <= 0.5
        ? 0.03
        : clamp(pat.kBase * Math.pow(infillPct / 100.0, pat.exp) * (0.65 * dirEff + 0.35 * pat.shear), 0.03, 1.0, 0.20);
    }
    return {
      patternId: patternId,
      pat: pat,
      infillPct: infillPct,
      walls: walls,
      lineWidthMm: lineWidthMm,
      layerHeightMm: layerHeightMm,
      topBotLayers: topBotLayers,
      wallThickMm: wallThickMm,
      tbThickMm: tbThickMm,
      wBonus: wBonus,
      kVoid: kVoid,
      kLayerZ: kLayerZ,
      kNotchXY: kNotchXY,
      printQuality: printQuality,
      qSig: qm.qSig,
      qZ: qm.qZ,
      qE: qm.qE,
      qHdtAdd: qm.hdtAdd,
      coreRelE: coreRelE
    };
  }

  function computeThermalMaterialState(opts, tempC) {
    const infillSpec = resolveInfillSpec(opts);
    const matE = clamp(Number(opts.matE), 200, 200000, 2150);
    const matSigmaY = clamp(Number(opts.matSigmaY), 5, 500, 50);
    const baseHdt = clamp(Number(opts.hdt), 40, 220, 72);
    const hdt = clamp(baseHdt + infillSpec.qHdtAdd, 38, 235, 72);
    const ecFrac = clamp(Number(opts.ecFrac), 0.12, 1.0, 0.48);
    const sigLongFrac = clamp(Number(opts.sigLongFrac), 0.10, 0.90, 0.32);
    const epsBreak23 = clamp(Number(opts.epsBreak23), 0.5, 40.0, 6.0);
    const epsCreepLim = clamp(Number(opts.epsCreepLim), 0.2, 5.0, 0.9);
    const zFactor = clamp(Number(opts.zFactor), 0.25, 0.95, 0.55);
    const coldDrop = clamp(Number(opts.coldDrop), 0.02, 0.65, 0.20);
    const orientation = opts.orientation || 'flat';
    const loadDuration = opts.loadDuration || 'long';

    const kOrientE = orientation === 'upright' ? 0.80 : 1.0;

    let heatSig = 1.0, creepAcc = 1.0, uHeat = 0.0;
    let coldE = 1.0, coldSig = 1.0, kColdNotch = 1.0, coldDuct = 1.0, warmDuct = 1.0;

    if (tempC > 23.0) {
      uHeat = (tempC - 23.0) / Math.max(12.0, hdt - 23.0);
      const sigNorm = 1.0 / (1.0 + Math.exp(-5.2 * 0.72));
      const rawSig = (1.0 / (1.0 + Math.exp(5.2 * (uHeat - 0.72)))) / sigNorm;
      heatSig = clamp(rawSig, 0.06, 1.0, 1.0);
      creepAcc = loadDuration === 'long'
        ? (1.0 / (1.0 + 2.2 * Math.pow(uHeat, 2.2)))
        : (1.0 / (1.0 + 0.6 * Math.pow(uHeat, 2.0)));
      warmDuct = 1.0 + 0.45 * Math.min(1.0, uHeat);
    } else if (tempC < 23.0) {
      const dCold = 23.0 - tempC;
      coldE = 1.0 + Math.min(0.16, dCold * 0.0045);
      coldSig = 1.0 + Math.min(0.08, dCold * 0.0025);
      kColdNotch = tempC < 5.0 ? Math.max(0.76, 1.0 - (5.0 - tempC) * 0.012) : 1.0;
      coldDuct = tempC < 10.0 ? Math.max(0.28, 1.0 - coldDrop * ((10.0 - tempC) / 10.0)) : 1.0;
    }

    const durE = loadDuration === 'long' ? ecFrac : 0.95;
    const eMatT = matE * durE * (tempC > 23.0 ? (heatSig * (0.45 + 0.55 * creepAcc)) : coldE);
    const eShell = Math.max(25.0, eMatT * infillSpec.kVoid * infillSpec.qE * kOrientE);
    const eEff = eShell;

    const durSig = loadDuration === 'long' ? sigLongFrac : 0.85;
    const thermalSigFactor = tempC > 23.0 ? (heatSig * creepAcc) : (coldSig * kColdNotch);
    const xtAllow = Math.max(0.8, matSigmaY * durSig * thermalSigFactor * infillSpec.kNotchXY * infillSpec.qSig);
    const xcAllow = xtAllow * 1.25;
    const ztAllow = Math.max(0.4, xtAllow * zFactor * infillSpec.wBonus * infillSpec.kLayerZ * (infillSpec.qZ / Math.max(0.1, infillSpec.qSig)));
    const zcAllow = xtAllow * 1.15;
    const sAllow = xtAllow * 0.58;

    const epsBreakPct = Math.max(0.45, epsBreak23 * coldDuct * warmDuct);
    const epsAllowPct = loadDuration === 'long'
      ? Math.min(epsCreepLim * (tempC > 23.0 ? Math.max(0.45, heatSig) : 1.0), epsBreakPct * 0.65)
      : (epsBreakPct * 0.80);

    return {
      tempC: tempC,
      hdt: hdt,
      eShell: eShell,
      eEff: eEff,
      kOrientE: kOrientE,
      infillSpec: infillSpec,
      xtAllow: xtAllow,
      xcAllow: xcAllow,
      ztAllow: ztAllow,
      zcAllow: zcAllow,
      sAllow: sAllow,
      epsBreakPct: epsBreakPct,
      epsAllowPct: epsAllowPct,
      heatSig: heatSig,
      coldDuct: coldDuct
    };
  }

  function evalFailureState(peaks, st, tempC, hdt) {
    const sig1Pos = Math.max(0.0, peaks.sig1);
    const sigLayerPos = Math.max(0.0, peaks.sigLayer);
    const eps1Pos = Math.max(0.0, peaks.eps1Pct);
    const tw = Math.max(0.0, peaks.tw);

    let mode = 'none';
    if (eps1Pos > st.epsBreakPct) mode = 'strain_break';
    else if (sigLayerPos > st.ztAllow) mode = 'delamination';
    else if (sig1Pos > st.xtAllow) mode = 'tensile';
    else if (tw > 1.0) mode = tempC >= (hdt - 12.0) ? 'thermal_creep' : 'tsai_wu';
    else if (eps1Pos > st.epsAllowPct) mode = 'strain_creep';

    const sfTw = 1.0 / Math.max(0.001, tw);
    const sfSig1 = st.xtAllow / Math.max(0.01, sig1Pos);
    const sfLayer = st.ztAllow / Math.max(0.01, sigLayerPos);
    const sfStrain = st.epsAllowPct / Math.max(0.001, eps1Pos);
    const sf = Math.min(sfTw, sfSig1, sfLayer, sfStrain);
    const failed = (tw > 1.0) || (sig1Pos > st.xtAllow) || (sigLayerPos > st.ztAllow) || (eps1Pos > st.epsBreakPct) || (eps1Pos > st.epsAllowPct);

    return {
      failed: failed,
      mode: mode,
      sf: sf,
      sfTw: sfTw,
      sfSig1: sfSig1,
      sfLayer: sfLayer,
      sfStrain: sfStrain,
      overBreak: eps1Pos > st.epsBreakPct,
      overCreepStrain: eps1Pos > st.epsAllowPct,
      overTensile: sig1Pos > st.xtAllow,
      overDelam: sigLayerPos > st.ztAllow
    };
  }

  function solveBracketFEM(p, meshL, femOpts) {
    ensureFemTemplates();
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const opts = femOpts || {};
    const orientation = opts.orientation || 'flat';
    const loadPos = opts.loadPos || 'uniform';
    const tempC = clamp(Number(opts.tempC !== undefined ? opts.tempC : 23), -10, 60, 23);

    const stNow = computeThermalMaterialState(opts, tempC);
    const infillSpec = stNow.infillSpec;
    const eShell = stNow.eShell;
    const xtAllow = stNow.xtAllow, xcAllow = stNow.xcAllow;
    const ztAllow = stNow.ztAllow, zcAllow = stNow.zcAllow, sAllow = stNow.sAllow;
    const sigmaLimitMpa = xtAllow;

    const L0 = clamp(Number(p.L), 100, 600, 300);
    const dtFem = normalizeDesignType(p.designType);
    const isTopo = dtFem === 'topology';
    const isCompact = dtFem === 'compact';
    const isGenArch = dtFem === 'genarch';
    const isBrace = dtFem === 'brace';
    const isTruss = dtFem === 'truss';
    const isTough = dtFem === 'tough';
    const isTTruss = dtFem === 'ttruss';
    const defHFem = DESIGN_SPECS[dtFem].defaultH(L0);
    const H0 = clamp(Number(p.H), 80, 620, defHFem);
    const B0 = clamp(Number(p.B), 16, 60, 30);
    const BF0 = clamp(Number(p.BFlange) || Math.max(42, Math.round(Math.max(42, B0 + 12))), 24, 72, 42);
    const hFem = clamp(Math.cbrt((L0 * H0 * BF0) / 13500.0), 2.8, 6.4, 4.4);

    // Solve in left-handed canonical frame (mirrorZ=false); display mirrors Z trivially
    const sdf = buildBracketSdfGrid(Object.assign({}, p, { mirrorZ: false }), hFem);
    const grid = sdf.grid, nx = sdf.nx, ny = sdf.ny, nz = sdf.nz, strideZ = sdf.strideZ;
    const minX = sdf.minX, minY = sdf.minY, minZ = sdf.minZ, h = sdf.step3D;
    const L = sdf.L, H = sdf.H, BFlange = sdf.BFlange, hwFlange = sdf.hwFlange;

    const exN = nx - 1, eyN = ny - 1, ezN = nz - 1;
    const rawCells = exN * eyN * ezN;
    const isSolid = new Uint8Array(rawCells);

    for (let iz = 0; iz < ezN; iz++) {
      for (let iy = 0; iy < eyN; iy++) {
        for (let ix = 0; ix < exN; ix++) {
          let sum = 0.0;
          for (let c = 0; c < 8; c++) {
            const off = C_OFF[c];
            sum += grid[(iz + off[2]) * strideZ + (iy + off[1]) * nx + (ix + off[0])];
          }
          if (sum < 0.0) isSolid[(iz * eyN + iy) * exN + ix] = 1;
        }
      }
    }

    // BFS connected component seeded from wall contact zone to prevent singular floating voxels
    const keepCell = new Uint8Array(rawCells);
    const bfsQ = new Int32Array(rawCells);
    let qHead = 0, qTail = 0;
    const maxSeedIx = Math.min(exN - 1, Math.max(1, Math.ceil((2.2 + sdf.TPlate) / h)));
    for (let iz = 0; iz < ezN; iz++) {
      for (let iy = 0; iy < eyN; iy++) {
        for (let ix = 0; ix <= maxSeedIx; ix++) {
          const ci = (iz * eyN + iy) * exN + ix;
          if (isSolid[ci] && !keepCell[ci]) {
            keepCell[ci] = 1;
            bfsQ[qTail++] = ci;
          }
        }
      }
    }
    const strideCellZ = exN * eyN;
    while (qHead < qTail) {
      const ci = bfsQ[qHead++];
      const iz = Math.floor(ci / strideCellZ);
      const rem = ci - iz * strideCellZ;
      const iy = Math.floor(rem / exN);
      const ix = rem - iy * exN;
      if (ix > 0) { const ni = ci - 1; if (isSolid[ni] && !keepCell[ni]) { keepCell[ni] = 1; bfsQ[qTail++] = ni; } }
      if (ix + 1 < exN) { const ni = ci + 1; if (isSolid[ni] && !keepCell[ni]) { keepCell[ni] = 1; bfsQ[qTail++] = ni; } }
      if (iy > 0) { const ni = ci - exN; if (isSolid[ni] && !keepCell[ni]) { keepCell[ni] = 1; bfsQ[qTail++] = ni; } }
      if (iy + 1 < eyN) { const ni = ci + exN; if (isSolid[ni] && !keepCell[ni]) { keepCell[ni] = 1; bfsQ[qTail++] = ni; } }
      if (iz > 0) { const ni = ci - strideCellZ; if (isSolid[ni] && !keepCell[ni]) { keepCell[ni] = 1; bfsQ[qTail++] = ni; } }
      if (iz + 1 < ezN) { const ni = ci + strideCellZ; if (isSolid[ni] && !keepCell[ni]) { keepCell[ni] = 1; bfsQ[qTail++] = ni; } }
    }

    const totalNodes = nx * ny * nz;
    const nodeMap = new Int32Array(totalNodes);
    nodeMap.fill(-1);
    let nActive = 0;
    const elemList = new Int32Array(qTail * 8);
    const elemRelE = new Float32Array(qTail);
    const elemShellFrac = new Float32Array(qTail);
    let nElem = 0, relESum = 0.0;

    // Corner node offsets matching HEX_XI / HEX_ET / HEX_ZE (counter-clockwise bottom + top)
    const hexOff = [[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
    for (let ci = 0; ci < rawCells; ci++) {
      if (!keepCell[ci]) continue;
      const iz = Math.floor(ci / strideCellZ);
      const rem = ci - iz * strideCellZ;
      const iy = Math.floor(rem / exN);
      const ix = rem - iy * exN;
      const baseE = nElem * 8;
      let sdfSum = 0.0;
      const g8 = new Float32Array(8);
      for (let c = 0; c < 8; c++) {
        const gIdx = (iz + hexOff[c][2]) * strideZ + (iy + hexOff[c][1]) * nx + (ix + hexOff[c][0]);
        const gv = grid[gIdx];
        g8[c] = gv;
        sdfSum += gv;
        let aIdx = nodeMap[gIdx];
        if (aIdx === -1) { aIdx = nActive++; nodeMap[gIdx] = aIdx; }
        elemList[baseE + c] = aIdx;
      }
      const depthMm = Math.max(0.0, -sdfSum * 0.125);
      const gx = (g8[1] + g8[2] + g8[5] + g8[6]) - (g8[0] + g8[3] + g8[4] + g8[7]);
      const gy = (g8[2] + g8[3] + g8[6] + g8[7]) - (g8[0] + g8[1] + g8[4] + g8[5]);
      const gz = (g8[4] + g8[5] + g8[6] + g8[7]) - (g8[0] + g8[1] + g8[2] + g8[3]);
      const gLen = Math.hypot(gx, gy, gz) || 1.0;
      const nCap = Math.abs((orientation === 'upright' ? gy : gz) / gLen);
      const wCap = nCap * nCap;
      const effShellThickMm = infillSpec.wallThickMm * (1.0 - wCap) +
        Math.max(infillSpec.wallThickMm * 0.35, infillSpec.tbThickMm) * wCap;

      const lo = Math.max(0.0, depthMm - 0.5 * h);
      const hi = depthMm + 0.5 * h;
      const spanIn = Math.max(0.25 * h, hi - lo);
      const fShell = clamp((Math.min(effShellThickMm, hi) - lo) / spanIn, 0.0, 1.0, 0.5);

      const relE = Math.max(0.04, fShell + (1.0 - fShell) * infillSpec.coreRelE);
      elemShellFrac[nElem] = fShell;
      elemRelE[nElem] = relE;
      relESum += relE;
      nElem++;
    }
    const avgRelE = relESum / Math.max(1, nElem);
    const eEffAvg = eShell * avgRelE;

    const activeCoord = new Float32Array(nActive * 3);
    for (let g = 0; g < totalNodes; g++) {
      const a = nodeMap[g];
      if (a === -1) continue;
      const iz = Math.floor(g / strideZ);
      const rem = g - iz * strideZ;
      const iy = Math.floor(rem / nx);
      const ix = rem - iy * nx;
      activeCoord[a * 3]     = minX + ix * h;
      activeCoord[a * 3 + 1] = minY + iy * h;
      activeCoord[a * 3 + 2] = minZ + iz * h;
    }

    // 2) Boundary Conditions (Wall Screws + Compression Contact) & Shelf Loads
    const nDof = nActive * 3;
    const fixedDof = new Uint8Array(nDof);
    const force = new Float64Array(nDof);

    const wallHoles = sdf.holeLayout.wallHoles.map(function (wh) { return [wh.y, wh.z]; });

    let minAxActive = 1e9, maxAyActive = -1e9;
    for (let a = 0; a < nActive; a++) {
      const ax = activeCoord[a * 3], ay = activeCoord[a * 3 + 1];
      if (ax < minAxActive) minAxActive = ax;
      if (ay > maxAyActive) maxAyActive = ay;
    }

    const rFixWall = Math.max(sdf.rWallOuter + h * 1.15, h * 1.55);
    const xWallMax = minAxActive + h * 0.65;
    const compTopY = sdf.holeLayout.wallTopY * 0.55;
    let fixedPinCount = 0;

    for (let a = 0; a < nActive; a++) {
      const ax = activeCoord[a * 3], ay = activeCoord[a * 3 + 1], az = activeCoord[a * 3 + 2];
      if (ax <= xWallMax) {
        let nearScrew = false;
        for (let k = 0; k < wallHoles.length; k++) {
          if (Math.hypot(ay - wallHoles[k][0], az - wallHoles[k][1]) <= rFixWall) {
            nearScrew = true; break;
          }
        }
        if (nearScrew) {
          fixedDof[a * 3] = 1; fixedDof[a * 3 + 1] = 1; fixedDof[a * 3 + 2] = 1;
          fixedPinCount++;
        } else if (ay <= compTopY) {
          fixedDof[a * 3] = 1; // wall normal compression contact
          if (ay <= h * 1.5) fixedDof[a * 3 + 2] = 1; // lateral stability at foot
        }
      }
    }
    if (fixedPinCount < 4) {
      for (let a = 0; a < nActive; a++) {
        if (activeCoord[a * 3] <= xWallMax) {
          fixedDof[a * 3] = 1; fixedDof[a * 3 + 1] = 1; fixedDof[a * 3 + 2] = 1;
        }
      }
    }

    // Tag Dirichlet BC singularity exclusion zone (Saint-Venant 1-voxel ring)
    const isBcFixed = new Uint8Array(nActive);
    const isBcRing = new Uint8Array(nActive);
    for (let a = 0; a < nActive; a++) {
      if (fixedDof[a * 3] || fixedDof[a * 3 + 1] || fixedDof[a * 3 + 2]) {
        isBcFixed[a] = 1;
        isBcRing[a] = 1;
      } else if (activeCoord[a * 3] <= xWallMax + h * 1.05) {
        isBcRing[a] = 1;
      }
    }
    for (let e = 0; e < nElem; e++) {
      const eb = e * 8;
      let touchesBc = false;
      for (let c = 0; c < 8; c++) {
        if (isBcFixed[elemList[eb + c]]) { touchesBc = true; break; }
      }
      if (touchesBc) {
        for (let c = 0; c < 8; c++) isBcRing[elemList[eb + c]] = 1;
      }
    }

    // Shelf downward load distribution
    const shelfMinX = isCompact ? (23.0 * (L / 125.0)) : (isGenArch ? (22.6 * (L / 105.0)) : 0.0);
    const shelfSpanX = Math.max(10.0, L - shelfMinX);
    const yShelfMin = maxAyActive - h * 0.65;
    const loadNodes = [];
    let wSum = 0.0;
    for (let a = 0; a < nActive; a++) {
      const ax = activeCoord[a * 3], ay = activeCoord[a * 3 + 1];
      if (ay >= yShelfMin && ax >= shelfMinX - h * 0.25 && !fixedDof[a * 3 + 1]) {
        const t = clamp((ax - shelfMinX) / shelfSpanX, 0.0, 1.0, 0.5);
        let w = 1.0;
        if (loadPos === 'front') w = 0.15 + 2.5 * t * t;
        else if (loadPos === 'edge') w = t >= 0.78 ? 1.0 : 0.04;
        loadNodes.push(a, w);
        wSum += w;
      }
    }
    const targetKg = Math.max(0.5, Number(p.targetLoadKg) || 20);
    const boardKg = Math.max(0.0, Number(p.boardMassKg) || 0);
    const cnt = Math.max(1, Number(p.bracketCount) || 2);
    const distFac = Number(p.distFactor) || (cnt >= 3 ? 1.12 : 1.0);
    const totalLoadN = ((targetKg + boardKg) * 9.81 / cnt) * distFac;
    if (wSum > 0.0) {
      for (let i = 0; i < loadNodes.length; i += 2) {
        const a = loadNodes[i], w = loadNodes[i + 1];
        force[a * 3 + 1] = -totalLoadN * (w / wSum);
      }
    }

    // 3) Element-by-Element Jacobi-PCG Linear Elasticity Solver (2-Zone Shell + Anisotropic Infill Core)
    const kScale = eShell * h;
    const Ke = new Float64Array(576);
    for (let i = 0; i < 576; i++) Ke[i] = cachedKe0[i] * kScale;

    const diag = new Float64Array(nDof);
    for (let e = 0; e < nElem; e++) {
      const eb = e * 8;
      const re = elemRelE[e];
      for (let c = 0; c < 8; c++) {
        const dBase = elemList[eb + c] * 3;
        const kBase = c * 3;
        diag[dBase]     += Ke[(kBase) * 24 + kBase] * re;
        diag[dBase + 1] += Ke[(kBase + 1) * 24 + (kBase + 1)] * re;
        diag[dBase + 2] += Ke[(kBase + 2) * 24 + (kBase + 2)] * re;
      }
    }

    const invM = new Float64Array(nDof);
    const rhs = new Float64Array(nDof);
    for (let i = 0; i < nDof; i++) {
      if (fixedDof[i] || diag[i] <= 1e-12) {
        invM[i] = 0.0; rhs[i] = 0.0;
      } else {
        invM[i] = 1.0 / diag[i]; rhs[i] = force[i];
      }
    }

    const edof = new Int32Array(24);
    const ux = new Float64Array(24);
    const yx = new Float64Array(24);

    function applyA(xVec, yVec) {
      yVec.fill(0.0);
      for (let e = 0; e < nElem; e++) {
        const eb = e * 8;
        const re = elemRelE[e];
        for (let c = 0; c < 8; c++) {
          const a = elemList[eb + c] * 3;
          const k = c * 3;
          edof[k] = a; edof[k + 1] = a + 1; edof[k + 2] = a + 2;
          ux[k] = xVec[a]; ux[k + 1] = xVec[a + 1]; ux[k + 2] = xVec[a + 2];
        }
        for (let i = 0; i < 24; i++) {
          const row = i * 24;
          let sum = 0.0;
          for (let j = 0; j < 24; j++) sum += Ke[row + j] * ux[j];
          yx[i] = sum * re;
        }
        for (let i = 0; i < 24; i++) yVec[edof[i]] += yx[i];
      }
      for (let i = 0; i < nDof; i++) if (fixedDof[i]) yVec[i] = 0.0;
    }

    const u = new Float64Array(nDof);
    const r = new Float64Array(rhs);
    const z = new Float64Array(nDof);
    const d = new Float64Array(nDof);
    const q = new Float64Array(nDof);

    let r0Norm2 = 0.0, rz = 0.0;
    for (let i = 0; i < nDof; i++) {
      r0Norm2 += r[i] * r[i];
      const zi = r[i] * invM[i];
      z[i] = zi; d[i] = zi;
      rz += r[i] * zi;
    }

    const maxIter = 280;
    const stopTol2 = Math.max(1e-18, r0Norm2 * 1e-8);
    let iterUsed = 0, converged = r0Norm2 <= stopTol2;

    if (!converged && rz > 0.0) {
      for (let it = 0; it < maxIter; it++) {
        iterUsed = it + 1;
        applyA(d, q);
        let dq = 0.0;
        for (let i = 0; i < nDof; i++) dq += d[i] * q[i];
        if (dq <= 1e-24) break;
        const alpha = rz / dq;
        let rNorm2 = 0.0, rzNew = 0.0;
        for (let i = 0; i < nDof; i++) {
          u[i] += alpha * d[i];
          const ri = r[i] - alpha * q[i];
          r[i] = ri;
          rNorm2 += ri * ri;
          const zi = ri * invM[i];
          z[i] = zi;
          rzNew += ri * zi;
        }
        if (rNorm2 <= stopTol2) { converged = true; break; }
        const beta = rz > 1e-24 ? rzNew / rz : 0.0;
        for (let i = 0; i < nDof; i++) d[i] = z[i] + beta * d[i];
        rz = rzNew;
      }
      // Keep converged=false if PCG hits maxIter without meeting residual tolerance (CAD Audit F-02)
    }

    // 4) Evaluate Full 6-Component Stress/Strain Tensors, Principal Values, Layer Tension & Tsai-Wu
    const Bc = cachedBCenter.B, D0 = cachedBCenter.D0;
    const invH2 = 2.0 / h;
    const nodeVmSum = new Float64Array(nActive);
    const nodeSig1Sum = new Float64Array(nActive);
    const nodeLayerSum = new Float64Array(nActive);
    const nodeEps1Sum = new Float64Array(nActive);
    const nodeTwSum = new Float64Array(nActive);
    const nodeCnt = new Uint16Array(nActive);
    const eps = new Float64Array(6);
    const sig = new Float64Array(6);

    const F1 = (1.0 / xtAllow) - (1.0 / xcAllow);
    const F11 = 1.0 / (xtAllow * xcAllow);
    const F3 = (1.0 / ztAllow) - (1.0 / zcAllow);
    const F33 = 1.0 / (ztAllow * zcAllow);
    const F44 = 1.0 / (sAllow * sAllow);
    const F12 = -0.5 * F11;
    const F13 = -0.5 * Math.sqrt(F11 * F33);
    const solidFlag = infillSpec.infillPct >= 99.5;

    for (let e = 0; e < nElem; e++) {
      const eb = e * 8;
      const shearAmp = solidFlag ? 1.0 : (1.0 + (1.0 - elemShellFrac[e]) * (1.0 - infillSpec.pat.shear) * 0.25);
      for (let c = 0; c < 8; c++) {
        const a = elemList[eb + c] * 3;
        const k = c * 3;
        ux[k] = u[a]; ux[k + 1] = u[a + 1]; ux[k + 2] = u[a + 2];
      }
      for (let rIdx = 0; rIdx < 6; rIdx++) {
        const row = rIdx * 24;
        let s = 0.0;
        for (let c = 0; c < 24; c++) s += Bc[row + c] * ux[c];
        eps[rIdx] = s * invH2;
      }
      for (let rIdx = 0; rIdx < 6; rIdx++) {
        const dr = D0[rIdx];
        let s = 0.0;
        for (let k = 0; k < 6; k++) s += dr[k] * eps[k];
        sig[rIdx] = s * eShell * (rIdx >= 3 ? shearAmp : 1.0);
      }

      const s01 = sig[0] - sig[1], s12 = sig[1] - sig[2], s20 = sig[2] - sig[0];
      const vm = Math.sqrt(Math.max(0.0,
        0.5 * (s01 * s01 + s12 * s12 + s20 * s20) +
        3.0 * (sig[3] * sig[3] + sig[4] * sig[4] + sig[5] * sig[5])
      ));

      const pSig = sym3Eigenvalues(sig[0], sig[1], sig[2], sig[3], sig[4], sig[5]);
      const pEps = sym3Eigenvalues(eps[0], eps[1], eps[2], 0.5 * eps[3], 0.5 * eps[4], 0.5 * eps[5]);
      const sig1Pos = Math.max(0.0, pSig[0]);
      const eps1Pct = Math.max(0.0, pEps[0] * 100.0);

      const isUp = orientation === 'upright';
      const sa = sig[0], sb = isUp ? sig[2] : sig[1], sn = isUp ? sig[1] : sig[2];
      const sigLayerPos = Math.max(0.0, sn);

      const quad = Math.max(0.0,
        F11 * (sa * sa + sb * sb) +
        F33 * (sn * sn) +
        2.0 * F12 * sa * sb +
        2.0 * F13 * (sa + sb) * sn +
        F44 * (sig[3] * sig[3] + sig[4] * sig[4] + sig[5] * sig[5])
      );
      const lin = F1 * (sa + sb) + F3 * sn;
      const disc = Math.max(0.0, lin * lin + 4.0 * quad);
      const tw = Math.max(0.0, 0.5 * (lin + Math.sqrt(disc)));

      for (let c = 0; c < 8; c++) {
        const a = elemList[eb + c];
        nodeVmSum[a] += vm;
        nodeSig1Sum[a] += sig1Pos;
        nodeLayerSum[a] += sigLayerPos;
        nodeEps1Sum[a] += eps1Pct;
        nodeTwSum[a] += tw;
        nodeCnt[a]++;
      }
    }

    const rVm = new Float32Array(nActive);
    const rSig1 = new Float32Array(nActive);
    const rLayer = new Float32Array(nActive);
    const rEps1 = new Float32Array(nActive);
    const rTw = new Float32Array(nActive);
    for (let a = 0; a < nActive; a++) {
      const invC = nodeCnt[a] > 0 ? (1.0 / nodeCnt[a]) : 0.0;
      rVm[a] = nodeVmSum[a] * invC;
      rSig1[a] = nodeSig1Sum[a] * invC;
      rLayer[a] = nodeLayerSum[a] * invC;
      rEps1[a] = nodeEps1Sum[a] * invC;
      rTw[a] = nodeTwSum[a] * invC;
    }

    // 1-pass element-averaged smoothing removes staircase checkerboard artifacts
    const nodeVm = new Float32Array(nActive);
    const nodeSig1 = new Float32Array(nActive);
    const nodeLayer = new Float32Array(nActive);
    const nodeEps1 = new Float32Array(nActive);
    const nodeTw = new Float32Array(nActive);
    const sVm = new Float64Array(nActive);
    const sSig1 = new Float64Array(nActive);
    const sLayer = new Float64Array(nActive);
    const sEps1 = new Float64Array(nActive);
    const sTw = new Float64Array(nActive);
    const smCnt = new Uint16Array(nActive);

    for (let e = 0; e < nElem; e++) {
      const eb = e * 8;
      let aVm = 0.0, aS1 = 0.0, aLy = 0.0, aEp = 0.0, aTw = 0.0;
      for (let c = 0; c < 8; c++) {
        const na = elemList[eb + c];
        aVm += rVm[na]; aS1 += rSig1[na]; aLy += rLayer[na]; aEp += rEps1[na]; aTw += rTw[na];
      }
      aVm *= 0.125; aS1 *= 0.125; aLy *= 0.125; aEp *= 0.125; aTw *= 0.125;
      for (let c = 0; c < 8; c++) {
        const a = elemList[eb + c];
        sVm[a] += aVm; sSig1[a] += aS1; sLayer[a] += aLy; sEps1[a] += aEp; sTw[a] += aTw;
        smCnt[a]++;
      }
    }

    let rawMaxVm = 0.0, rawMaxSig1 = 0.0, rawMaxLayer = 0.0, rawMaxEps1 = 0.0, rawMaxTw = 0.0, hotRawNode = 0;
    let stMaxVm = 0.0, stMaxSig1 = 0.0, stMaxLayer = 0.0, stMaxEps1 = 0.0, stMaxTw = 0.0, hotStNode = 0, stFound = false;
    let maxDispMm = 0.0, tipDeflMm = 0.0;

    for (let a = 0; a < nActive; a++) {
      const invS = smCnt[a] > 0 ? (1.0 / smCnt[a]) : 1.0;
      const vVmA = smCnt[a] > 0 ? (sVm[a] * invS) : rVm[a];
      const vS1A = smCnt[a] > 0 ? (sSig1[a] * invS) : rSig1[a];
      const vLyA = smCnt[a] > 0 ? (sLayer[a] * invS) : rLayer[a];
      const vEpA = smCnt[a] > 0 ? (sEps1[a] * invS) : rEps1[a];
      const vTwA = smCnt[a] > 0 ? (sTw[a] * invS) : rTw[a];
      nodeVm[a] = vVmA; nodeSig1[a] = vS1A; nodeLayer[a] = vLyA; nodeEps1[a] = vEpA; nodeTw[a] = vTwA;

      const ax = activeCoord[a * 3], ay = activeCoord[a * 3 + 1];
      const dMag = Math.hypot(u[a * 3], u[a * 3 + 1], u[a * 3 + 2]);
      if (dMag > maxDispMm) maxDispMm = dMag;
      if (ax >= L * 0.90 && ay >= H - sdf.TPlate - h) {
        const down = -u[a * 3 + 1];
        if (down > tipDeflMm) tipDeflMm = down;
      }

      if (vVmA > rawMaxVm) rawMaxVm = vVmA;
      if (vS1A > rawMaxSig1) rawMaxSig1 = vS1A;
      if (vLyA > rawMaxLayer) rawMaxLayer = vLyA;
      if (vEpA > rawMaxEps1) rawMaxEps1 = vEpA;
      if (vTwA > rawMaxTw) { rawMaxTw = vTwA; hotRawNode = a; }

      if (!isBcRing[a]) {
        stFound = true;
        if (vVmA > stMaxVm) stMaxVm = vVmA;
        if (vS1A > stMaxSig1) stMaxSig1 = vS1A;
        if (vLyA > stMaxLayer) stMaxLayer = vLyA;
        if (vEpA > stMaxEps1) stMaxEps1 = vEpA;
        if (vTwA > stMaxTw) { stMaxTw = vTwA; hotStNode = a; }
      }
    }
    if (!stFound) {
      stMaxVm = rawMaxVm; stMaxSig1 = rawMaxSig1; stMaxLayer = rawMaxLayer; stMaxEps1 = rawMaxEps1; stMaxTw = rawMaxTw; hotStNode = hotRawNode;
    }
    if (tipDeflMm <= 0.0) tipDeflMm = maxDispMm;

    const peaksStruct = { vm: stMaxVm, sig1: stMaxSig1, sigLayer: stMaxLayer, eps1Pct: stMaxEps1, tw: stMaxTw };
    const peaksRaw = { vm: rawMaxVm, sig1: rawMaxSig1, sigLayer: rawMaxLayer, eps1Pct: rawMaxEps1, tw: rawMaxTw };
    const singularityRatio = rawMaxVm / Math.max(0.05, stMaxVm);
    const singularityDetected = singularityRatio > 1.32 && rawMaxVm > 1.0;

    const failStruct = evalFailureState(peaksStruct, stNow, tempC, stNow.hdt);
    const failRaw = evalFailureState(peaksRaw, stNow, tempC, stNow.hdt);

    // Analytical bolt-head bearing pressure under upper wall screw(s)
    const topArmMm = isCompact
      ? (93.0 * (H / 125.0))
      : (isGenArch
        ? (92.5 * (H / 128.0))
        : (isBrace
          ? (0.748 * H)
          : (isTruss
            ? (H - Math.max(15.0, 18.8 * (H / 175.5)))
            : (isTough
              ? (H - Math.max(12.0, 24.0 * (H / 200.0)))
              : (isTTruss
                ? (H - Math.max(sdf.TPlate + 12.0, 49.4 * (H / 193.56)))
                : (isTopo ? (H - Math.max(22.0, 25.0 * (H / 150.0))) : (dtFem === 'bionic_sym' ? (158.0 * (H / 205.0)) : (0.757 * H))))))));
    const loadArmFrac = loadPos === 'edge' ? 0.86 : (loadPos === 'front' ? 0.72 : 0.52);
    const anchorForceN = (totalLoadN * (L * loadArmFrac)) / Math.max(30.0, topArmMm);
    const nTopScrews = (isCompact || isGenArch || isTTruss || dtFem === 'bionic_sym') ? 2 : 1;
    const rBoltBear = sdf.isFlatWasher ? sdf.rWallOuter : sdf.rWallHead;
    const aWasherMm2 = Math.max(12.0, Math.PI * (rBoltBear * rBoltBear - sdf.rWallShaft * sdf.rWallShaft) * nTopScrews);
    const boltBearingMpa = anchorForceN / aWasherMm2;
    const boltBearingWarn = boltBearingMpa > xcAllow * 0.85;

    // Instantaneous Summer / Room / Winter season comparison (linear scaling, zero extra solves)
    const seasonTemps = [
      { key: 'winter', tempC: 0 },
      { key: 'room', tempC: 23 },
      { key: 'summer', tempC: 40 },
      { key: 'sun', tempC: 50 }
    ];
    const seasonSummary = {};
    for (let si = 0; si < seasonTemps.length; si++) {
      const sSpec = seasonTemps[si];
      const stS = computeThermalMaterialState(opts, sSpec.tempC);
      const eRatio = stNow.eShell / stS.eShell;
      const twRatio = stNow.xtAllow / stS.xtAllow;
      const peaksS = {
        vm: peaksStruct.vm,
        sig1: peaksStruct.sig1,
        sigLayer: peaksStruct.sigLayer,
        eps1Pct: peaksStruct.eps1Pct * eRatio,
        tw: peaksStruct.tw * twRatio
      };
      const fS = evalFailureState(peaksS, stS, sSpec.tempC, stS.hdt);
      seasonSummary[sSpec.key] = {
        tempC: sSpec.tempC,
        sf: fS.sf,
        failed: fS.failed,
        mode: fS.mode,
        tipDeflMm: tipDeflMm * eRatio,
        xtAllow: stS.xtAllow,
        epsBreakPct: stS.epsBreakPct,
        safePayloadKg: Math.max(0, Math.round((targetKg + boardKg) * fS.sf - boardKg))
      };
    }

    const hotspot = [activeCoord[hotStNode * 3], activeCoord[hotStNode * 3 + 1], activeCoord[hotStNode * 3 + 2]];
    const hotspotDisp = [u[hotStNode * 3], u[hotStNode * 3 + 1], u[hotStNode * 3 + 2]];
    const hotspotRaw = [activeCoord[hotRawNode * 3], activeCoord[hotRawNode * 3 + 1], activeCoord[hotRawNode * 3 + 2]];
    const hotspotRawDisp = [u[hotRawNode * 3], u[hotRawNode * 3 + 1], u[hotRawNode * 3 + 2]];

    // 5) Trilinearly interpolate tensor fields + displacements onto surface vertices of meshL
    const verts = meshL.verts, nv = meshL.nv;
    const vVm = new Float32Array(nv);
    const vSig1 = new Float32Array(nv);
    const vSigLayer = new Float32Array(nv);
    const vEps1Pct = new Float32Array(nv);
    const vTw = new Float32Array(nv);
    const vDisp = new Float32Array(nv * 3);
    const vBcRing = new Uint8Array(nv);
    const invH = 1.0 / h;
    const nb26 = [
      [-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1],
      [-1,-1,0],[1,-1,0],[-1,1,0],[1,1,0],[-1,0,-1],[1,0,-1],[0,-1,-1],[0,1,-1],
      [-1,0,1],[1,0,1],[0,-1,1],[0,1,1]
    ];

    for (let v = 0; v < nv; v++) {
      const vx = verts[v * 3], vy = verts[v * 3 + 1], vz = verts[v * 3 + 2];
      const fx = clamp((vx - minX) * invH, 0.0, nx - 1.0001, 0.0);
      const fy = clamp((vy - minY) * invH, 0.0, ny - 1.0001, 0.0);
      const fz = clamp((vz - minZ) * invH, 0.0, nz - 1.0001, 0.0);
      const ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz);
      const tx = fx - ix, ty = fy - iy, tz = fz - iz;

      let wSumV = 0.0, sVmV = 0.0, s1V = 0.0, sLyV = 0.0, sEpV = 0.0, sTwV = 0.0, wBcV = 0.0;
      let uxV = 0.0, uyV = 0.0, uzV = 0.0;
      for (let c = 0; c < 8; c++) {
        const off = hexOff[c];
        const a = nodeMap[(iz + off[2]) * strideZ + (iy + off[1]) * nx + (ix + off[0])];
        if (a === -1) continue;
        const wt = (off[0] ? tx : (1 - tx)) * (off[1] ? ty : (1 - ty)) * (off[2] ? tz : (1 - tz));
        if (wt <= 1e-6) continue;
        wSumV += wt;
        sVmV += wt * nodeVm[a];
        s1V  += wt * nodeSig1[a];
        sLyV += wt * nodeLayer[a];
        sEpV += wt * nodeEps1[a];
        sTwV += wt * nodeTw[a];
        if (isBcRing[a]) wBcV += wt;
        uxV += wt * u[a * 3];
        uyV += wt * u[a * 3 + 1];
        uzV += wt * u[a * 3 + 2];
      }

      if (wSumV > 1e-4) {
        const invW = 1.0 / wSumV;
        vVm[v] = sVmV * invW;
        vSig1[v] = s1V * invW;
        vSigLayer[v] = sLyV * invW;
        vEps1Pct[v] = sEpV * invW;
        vTw[v] = sTwV * invW;
        vBcRing[v] = (wBcV * invW) > 0.45 ? 1 : 0;
        vDisp[v * 3] = uxV * invW; vDisp[v * 3 + 1] = uyV * invW; vDisp[v * 3 + 2] = uzV * invW;
      } else {
        const jx = Math.min(nx - 1, Math.max(0, Math.round(fx)));
        const jy = Math.min(ny - 1, Math.max(0, Math.round(fy)));
        const jz = Math.min(nz - 1, Math.max(0, Math.round(fz)));
        let foundA = nodeMap[jz * strideZ + jy * nx + jx];
        if (foundA === -1) {
          for (let k = 0; k < nb26.length; k++) {
            const kx = jx + nb26[k][0], ky = jy + nb26[k][1], kz = jz + nb26[k][2];
            if (kx >= 0 && kx < nx && ky >= 0 && ky < ny && kz >= 0 && kz < nz) {
              foundA = nodeMap[kz * strideZ + ky * nx + kx];
              if (foundA !== -1) break;
            }
          }
        }
        if (foundA !== -1) {
          vVm[v] = nodeVm[foundA];
          vSig1[v] = nodeSig1[foundA];
          vSigLayer[v] = nodeLayer[foundA];
          vEps1Pct[v] = nodeEps1[foundA];
          vTw[v] = nodeTw[foundA];
          vBcRing[v] = isBcRing[foundA];
          vDisp[v * 3] = u[foundA * 3]; vDisp[v * 3 + 1] = u[foundA * 3 + 1]; vDisp[v * 3 + 2] = u[foundA * 3 + 2];
        }
      }
    }

    const elapsedMs = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0);

    return {
      vStress: vVm,
      vVm: vVm,
      vSig1: vSig1,
      vSigLayer: vSigLayer,
      vEps1Pct: vEps1Pct,
      vTw: vTw,
      vDisp: vDisp,
      vBcRing: vBcRing,
      limits: {
        xtAllow: xtAllow,
        xcAllow: xcAllow,
        ztAllow: ztAllow,
        zcAllow: zcAllow,
        sAllow: sAllow,
        epsBreakPct: stNow.epsBreakPct,
        epsAllowPct: stNow.epsAllowPct,
        eEff: eEffAvg,
        eShell: eShell,
        tempC: tempC,
        hdt: stNow.hdt,
        heatSig: stNow.heatSig,
        coldDuct: stNow.coldDuct
      },
      infill: {
        patternId: infillSpec.patternId,
        infillPct: infillSpec.infillPct,
        walls: infillSpec.walls,
        lineWidthMm: infillSpec.lineWidthMm,
        layerHeightMm: infillSpec.layerHeightMm,
        topBotLayers: infillSpec.topBotLayers,
        wallThickMm: infillSpec.wallThickMm,
        tbThickMm: infillSpec.tbThickMm,
        printQuality: infillSpec.printQuality,
        kLayerZ: infillSpec.kLayerZ,
        wBonus: infillSpec.wBonus,
        coreRelE: infillSpec.coreRelE,
        avgRelE: avgRelE
      },
      peaksStruct: peaksStruct,
      peaksRaw: peaksRaw,
      failStruct: failStruct,
      failRaw: failRaw,
      singularityRatio: singularityRatio,
      singularityDetected: singularityDetected,
      boltBearingMpa: boltBearingMpa,
      boltBearingWarn: boltBearingWarn,
      seasonSummary: seasonSummary,
      symbols: {
        wallHoles: wallHoles,
        compTopY: compTopY,
        shelfMinX: shelfMinX,
        L: L,
        H: H,
        BFlange: BFlange,
        TPlate: sdf.TPlate,
        loadPos: loadPos,
        orientation: orientation,
        totalLoadN: totalLoadN
      },
      sigmaMaxMpa: stMaxSig1,
      sigmaLimitMpa: sigmaLimitMpa,
      safetyFactor: failStruct.sf,
      tipDeflMm: tipDeflMm,
      maxDispMm: maxDispMm,
      hotspot: hotspot,
      hotspotDisp: hotspotDisp,
      hotspotRaw: hotspotRaw,
      hotspotRawDisp: hotspotRawDisp,
      totalLoadN: totalLoadN,
      eEff: eEffAvg,
      nElem: nElem,
      nActive: nActive,
      hFem: h,
      iterUsed: iterUsed,
      converged: converged,
      elapsedMs: elapsedMs
    };
  }

  return {
    MAX_VOXELS: MAX_VOXELS,
    DESIGN_IDS: DESIGN_IDS,
    DESIGN_SPECS: DESIGN_SPECS,
    SLICER_PROFILE_IDS: SLICER_PROFILE_IDS,
    INFILL_PATTERNS: INFILL_PATTERNS,
    normalizeDesignType: normalizeDesignType,
    resolveInfillSpec: resolveInfillSpec,
    resolveSlicerExportParams: resolveSlicerExportParams,
    computeThermalMaterialState: computeThermalMaterialState,
    getBracketHoleLayout: getBracketHoleLayout,
    orientMeshForExport: orientMeshForExport,
    generateTrue3DMesh: generateTrue3DMesh,
    mirrorMeshZ: mirrorMeshZ,
    solveBracketFEM: solveBracketFEM,
    buildBinaryStlBuffer: buildBinaryStlBuffer,
    build3mfEntries: build3mfEntries,
    build3mfBuffer: build3mfBuffer,
    build3mfPairBuffer: build3mfPairBuffer,
    build3mfBufferAsync: build3mfBufferAsync,
    build3mfPairBufferAsync: build3mfPairBufferAsync,
    buildStlPairZipBuffer: buildStlPairZipBuffer,
    buildZipStoreBuffer: buildZipStoreBuffer,
    buildZipBufferAsync: buildZipBufferAsync
  };
}

if (typeof window !== 'undefined') {
  window.createBionicMeshCore = createBionicMeshCore;
  window.BionicMeshCore = createBionicMeshCore();
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createBionicMeshCore: createBionicMeshCore };
}
