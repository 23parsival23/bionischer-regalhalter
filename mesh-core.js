/* Bionik-Regalhalter Studio v2.8 - Hardened 3D SDF & Marching Cubes Mesh Core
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

  function sdRoundedBox2D(u, v, hu, hv, r) {
    const qu = Math.abs(u) - (hu - r);
    const qv = Math.abs(v) - (hv - r);
    const outD = Math.hypot(Math.max(qu, 0), Math.max(qv, 0));
    const inD = Math.min(Math.max(qu, qv), 0);
    return outD + inD - r;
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
    [ 29.0, 130.0, 11.6, 3.40,   69.0, 104.0, 10.8, 3.30],
    [ 69.0, 104.0, 10.8, 3.30,   96.0,  97.0,  9.8, 3.70],
    [ 96.0,  97.0,  9.8, 3.70,  102.0,  91.0,  3.2, 5.20],
    // Group 3..5: 3 Slender Inclined Twin-Rib Columns under Shelf (indices 10..12)
    [ 69.0, 104.0, 10.8, 2.35,   75.0, 146.0, 11.4, 2.65],
    [ 96.0,  97.0,  9.8, 2.55,  108.0, 146.0, 11.0, 2.85],
    [121.0, 106.0,  9.6, 2.45,  136.0, 146.0, 10.8, 2.75]
  ];

  function generateTrue3DMesh(p, rawStep3D, rawSmoothIters) {
    const isTopo = p.designType === 'topology';
    const L = clamp(Number(p.L), 120, 600, 300);
    const H = clamp(Number(p.H), 80, 460, isTopo ? Math.round(L * 0.75) : 205);
    const B = clamp(Number(p.B), 16, 60, 30);
    const BFlange = clamp(Number(p.BFlange) || Math.max(42, Math.round(Math.max(42, B + 12))), 36, 72, 42);
    const mirrorZ = Boolean(p.mirrorZ);
    const TPlate = clamp(Number(p.TPlate), 4, 16, 7.2);
    const loadScale = clamp(Number(p.loadScale), 0.7, 1.8, 1.0);
    const wallScrewD = clamp(Number(p.wallScrewD), 2.5, 10.0, 4.0);
    const shelfScrewD = clamp(Number(p.shelfScrewD), 2.0, 8.0, 2.5);

    const hwFlange = BFlange * 0.5;
    let step3D = clamp(Number(rawStep3D), 0.35, 4.0, 1.5);
    const smoothIters = Math.round(clamp(Number(rawSmoothIters), 0, 14, 7));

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

    const rWallShaft = (wallScrewD + 0.4) * 0.5, rWallHead = (wallScrewD * 2.0 + 0.8) * 0.5;
    const rShelfShaft = (shelfScrewD + 0.4) * 0.5, rShelfHead = (shelfScrewD * 2.0 + 0.8) * 0.5;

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

            // 2 Centered Wall Countersunk Holes (z = hwFlange)
            if (x < TPlate + 20.0 && Math.abs(zLocal - hwFlange) <= rWallHead + 1.5) {
              const dz = zLocal - hwFlange;
              const coneStart = Math.max(1.6, TPlate - (rWallHead - rWallShaft));
              for (let s = 0; s < 2; s++) {
                const dy = y - wallY[s];
                if (Math.abs(dy) > rWallHead + 1.5) continue;
                const r = Math.hypot(dy, dz);
                const rProf = x < coneStart ? rWallShaft : (x < TPlate + 0.1 ? rWallShaft + (x - coneStart) : rWallHead + 0.4);
                const dHole = Math.max(r - rProf, x - (TPlate + 18.0));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            // 2 Centered Shelf Countersunk Holes (z = hwFlange)
            if (y > H - TPlate - 20.0 && Math.abs(zLocal - hwFlange) <= rShelfHead + 1.5) {
              const depth = H - y;
              const dz = zLocal - hwFlange;
              const coneStart = Math.max(1.6, TPlate - (rShelfHead - rShelfShaft));
              for (let s = 0; s < 2; s++) {
                const dx = x - shelfX[s];
                if (Math.abs(dx) > rShelfHead + 1.5) continue;
                const r = Math.hypot(dx, dz);
                const rProf = depth < coneStart ? rShelfShaft : (depth < TPlate + 0.1 ? rShelfShaft + (depth - coneStart) : rShelfHead + 0.4);
                const dHole = Math.max(r - rProf, depth - (TPlate + 18.0));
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

      // 2) Evaluate Asymmetric Offset 3D Bionic Web on Full 42mm Flange
      const rEdge = 2.2 * sx;
      const rTongueW = Math.min(hwFlange * 0.35, Math.max(3.5, 6.0 * sx));
      const rTongueS = Math.min(hwFlange * 0.38, Math.max(4.0, 6.8 * sx));
      const kCornerXY = 7.0 * sx;
      const kRoot = 11.0 * sx;
      const hScale = Math.pow(sx, 0.55) * Math.pow(loadScale, 0.35);

      const zWeb = Math.min(hwFlange - 2.0, Math.max(9.2, 10.2 * hScale));
      const hFlareMax = Math.max(7.2, Math.min(zWeb - 0.8, 9.4 * hScale));
      const zHole = Math.max(zWeb + hFlareMax + 10.5, BFlange - 10.5);

      const wallPos = [
        [166.0 * sy, zHole],
        [108.0 * sy, zHole],
        [18.0 * sy, zHole]
      ];
      const shelfPos = [
        [52.0 * sx, zHole],
        [274.0 * sx, hwFlange]
      ];

      for (let iz = 0; iz < nz; iz++) {
        const zShift = minZ + iz * step3D;
        const zLocal = mirrorZ ? (BFlange - zShift) : zShift;
        const absZFlange = Math.abs(zLocal - hwFlange);
        const absZWeb = Math.abs(zLocal - zWeb);

        for (let iy = 0; iy < ny; iy++) {
          const y = minY + iy * step3D;
          const dWallYZ = sdRoundedBox2D(y - H * 0.5 - 4.0, absZFlange, H * 0.5 + 4.0, hwFlange, rTongueW);
          const uShelf = Math.exp(-Math.pow(Math.max(0.0, (H - TPlate) - y) / (26.0 * sy), 2.0));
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

            const uWall = Math.exp(-Math.pow(Math.max(0.0, x - TPlate) / (26.0 * sx), 2.0));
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
              const coneStart = Math.max(1.8, TPlate - (rWallHead - rWallShaft));
              for (let s = 0; s < 3; s++) {
                const dy = y - wallPos[s][0];
                if (Math.abs(dy) > rWallHead + 1.5) continue;
                const dz = zLocal - wallPos[s][1];
                if (Math.abs(dz) > rWallHead + 1.5) continue;
                const r = Math.hypot(dy, dz);
                const rProf = x < coneStart ? rWallShaft : (x < TPlate + 0.1 ? rWallShaft + (x - coneStart) : rWallHead + 0.4);
                const dHole = Math.max(r - rProf, x - (TPlate + 20));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            if (y > H - TPlate - 20) {
              const depth = H - y;
              const coneStart = Math.max(1.8, TPlate - (rShelfHead - rShelfShaft));
              for (let s = 0; s < 2; s++) {
                const dx = x - shelfPos[s][0];
                if (Math.abs(dx) > rShelfHead + 1.5) continue;
                const dz = zLocal - shelfPos[s][1];
                if (Math.abs(dz) > rShelfHead + 1.5) continue;
                const r = Math.hypot(dx, dz);
                const rProf = depth < coneStart ? rShelfShaft : (depth < TPlate + 0.1 ? rShelfShaft + (depth - coneStart) : rShelfHead + 0.4);
                const dHole = Math.max(r - rProf, depth - (TPlate + 18));
                if (-dHole > dSolid) dSolid = -dHole;
              }
            }

            grid[row3 + ix] = dSolid;
          }
        }
      }
    }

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

  function buildBinaryStlBuffer(mesh, p) {
    const triCount = mesh.nt;
    const buf = new ArrayBuffer(84 + triCount * 50);
    const dv = new DataView(buf);
    const bf = Math.round(Number(p.BFlange) || Math.max(40, Math.round(Math.max(42, p.B + 12))));
    const side = p.mirrorZ ? 'R' : 'L';
    const prefix = p.designType === 'topology' ? 'Topology Bracket v2.7 ' : 'Bionic Shelf Bracket v2.7 ';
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

  function buildZipStoreBuffer(entries) {
    const prepared = [];
    let totalSize = 22; // End of central directory
    for (let i = 0; i < entries.length; i++) {
      const nameBytes = encodeUtf8(entries[i].name);
      const dataBytes = entries[i].data instanceof Uint8Array ? entries[i].data : encodeUtf8(entries[i].data);
      const crc = crc32Bytes(dataBytes);
      prepared.push({ nameBytes: nameBytes, dataBytes: dataBytes, crc: crc, offset: 0 });
      totalSize += 30 + nameBytes.length + dataBytes.length + 46 + nameBytes.length;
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
      dv.setUint16(pos + 8, 0, true);          // Compression: store
      dv.setUint16(pos + 10, 0, true);         // Mod time
      dv.setUint16(pos + 12, 0x5421, true);    // Mod date
      dv.setUint32(pos + 14, e.crc, true);
      dv.setUint32(pos + 18, e.dataBytes.length, true);
      dv.setUint32(pos + 22, e.dataBytes.length, true);
      dv.setUint16(pos + 26, e.nameBytes.length, true);
      dv.setUint16(pos + 28, 0, true);
      pos += 30;
      out.set(e.nameBytes, pos); pos += e.nameBytes.length;
      out.set(e.dataBytes, pos); pos += e.dataBytes.length;
    }

    const cdStart = pos;
    for (let i = 0; i < prepared.length; i++) {
      const e = prepared[i];
      dv.setUint32(pos, 0x02014B50, true);     // Central directory file header
      dv.setUint16(pos + 4, 20, true);
      dv.setUint16(pos + 6, 20, true);
      dv.setUint16(pos + 8, 0x0800, true);
      dv.setUint16(pos + 10, 0, true);
      dv.setUint16(pos + 12, 0, true);
      dv.setUint16(pos + 14, 0x5421, true);
      dv.setUint32(pos + 16, e.crc, true);
      dv.setUint32(pos + 20, e.dataBytes.length, true);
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

  function build3mfBuffer(mesh, p) {
    const contentTypesXml =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
      '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
      '  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n' +
      '</Types>\n';

    const relsXml =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
      '  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n' +
      '</Relationships>\n';

    const titlePrefix = p.designType === 'topology' ? 'Topologie-Regalhalter v2.7 ' : 'Bionischer Regalhalter v2.7 ';
    const parts = [];
    parts.push(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n' +
      '  <metadata name="Title">' + titlePrefix + (p.mirrorZ ? 'R' : 'L') + ' (' + Math.round(p.L) + 'x' + Math.round(p.H) + 'x' + Math.round(Number(p.BFlange) || Math.max(40, Math.round(Math.max(42, p.B + 12)))) + 'mm)</metadata>\n' +
      '  <resources>\n' +
      '    <object id="1" type="model">\n' +
      '      <mesh>\n' +
      '        <vertices>\n'
    );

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
    parts.push(
      '        </triangles>\n' +
      '      </mesh>\n' +
      '    </object>\n' +
      '  </resources>\n' +
      '  <build>\n' +
      '    <item objectid="1"/>\n' +
      '  </build>\n' +
      '</model>\n'
    );

    return buildZipStoreBuffer([
      { name: '[Content_Types].xml', data: contentTypesXml },
      { name: '_rels/.rels', data: relsXml },
      { name: '3D/3dmodel.model', data: parts.join('') }
    ]);
  }

  function append3mfObjectXml(parts, objId, objName, mesh) {
    parts.push('    <object id="' + objId + '" name="' + objName + '" type="model">\n      <mesh>\n        <vertices>\n');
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

  function build3mfPairBuffer(meshL, meshR, p) {
    const contentTypesXml =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n' +
      '  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n' +
      '  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/>\n' +
      '</Types>\n';

    const relsXml =
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n' +
      '  <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>\n' +
      '</Relationships>\n';

    const bf = Math.round(Number(p.BFlange) || Math.max(40, Math.round(Math.max(42, p.B + 12))));
    const gapZ = Math.round(bf + 20);
    const isTopo = p.designType === 'topology';
    const metaTitle = (isTopo ? 'Topologie-Regalhalter v2.7 Paar L+R (' : 'Bionischer Regalhalter v2.7 Paar L+R (') + Math.round(p.L) + 'x' + Math.round(p.H) + 'x' + bf + 'mm)';
    const objBase = isTopo ? 'Topologie_Regalhalter' : 'Bionik_Regalhalter';
    const parts = [];
    parts.push(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n' +
      '  <metadata name="Title">' + metaTitle + '</metadata>\n' +
      '  <resources>\n'
    );

    append3mfObjectXml(parts, 1, objBase + '_Links', meshL);
    append3mfObjectXml(parts, 2, objBase + '_Rechts', meshR);

    parts.push(
      '  </resources>\n' +
      '  <build>\n' +
      '    <item objectid="1"/>\n' +
      '    <item objectid="2" transform="1 0 0 0 1 0 0 0 1 0 0 ' + gapZ + '"/>\n' +
      '  </build>\n' +
      '</model>\n'
    );

    return buildZipStoreBuffer([
      { name: '[Content_Types].xml', data: contentTypesXml },
      { name: '_rels/.rels', data: relsXml },
      { name: '3D/3dmodel.model', data: parts.join('') }
    ]);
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

  return {
    MAX_VOXELS: MAX_VOXELS,
    generateTrue3DMesh: generateTrue3DMesh,
    mirrorMeshZ: mirrorMeshZ,
    buildBinaryStlBuffer: buildBinaryStlBuffer,
    build3mfBuffer: build3mfBuffer,
    build3mfPairBuffer: build3mfPairBuffer,
    buildStlPairZipBuffer: buildStlPairZipBuffer,
    buildZipStoreBuffer: buildZipStoreBuffer
  };
}

if (typeof window !== 'undefined') {
  window.createBionicMeshCore = createBionicMeshCore;
  window.BionicMeshCore = createBionicMeshCore();
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createBionicMeshCore: createBionicMeshCore };
}
