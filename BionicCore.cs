using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace BionicShelfGenerator
{
    public struct Vec3f
    {
        public float X, Y, Z;
        public Vec3f(float x, float y, float z) { X = x; Y = y; Z = z; }
        public static Vec3f operator +(Vec3f a, Vec3f b) { return new Vec3f(a.X + b.X, a.Y + b.Y, a.Z + b.Z); }
        public static Vec3f operator -(Vec3f a, Vec3f b) { return new Vec3f(a.X - b.X, a.Y - b.Y, a.Z - b.Z); }
        public static Vec3f operator *(Vec3f a, float s) { return new Vec3f(a.X * s, a.Y * s, a.Z * s); }
        public static Vec3f Cross(Vec3f a, Vec3f b)
        {
            return new Vec3f(a.Y * b.Z - a.Z * b.Y, a.Z * b.X - a.X * b.Z, a.X * b.Y - a.Y * b.X);
        }
        public static float Dot(Vec3f a, Vec3f b) { return a.X * b.X + a.Y * b.Y + a.Z * b.Z; }
        public float Length { get { return (float)Math.Sqrt(X * X + Y * Y + Z * Z); } }
        public Vec3f Normalized()
        {
            float l = Length;
            return l > 1e-8f ? new Vec3f(X / l, Y / l, Z / l) : new Vec3f(0f, 0f, 1f);
        }
    }

    public class BracketParams
    {
        public double ShelfDepthMm = 300.0;
        public double TargetLoadKg = 50.0;
        public int BracketCount = 2;
        public bool MirrorZ = false;
        public string DesignType = "bionic";
        public double WallScrewD = 4.0;
        public double ShelfScrewD = 2.5;

        public double L;       // Shelf arm length (mm, X-axis)
        public double H;       // Wall leg height (mm, Y-axis)
        public double B;       // Web nominal thickness target (mm)
        public double BFlange; // Full widened flange width (mm, Z-axis)
        public double TPlate;  // Mounting flange base thickness (mm)
        public double LoadScale;
        public double SizeScale;

        public bool IsTopology()
        {
            return string.Equals(DesignType, "topology", StringComparison.OrdinalIgnoreCase);
        }

        public bool IsCompact()
        {
            return string.Equals(DesignType, "compact", StringComparison.OrdinalIgnoreCase);
        }

        private static double Clamp(double v, double lo, double hi, double fb)
        {
            if (double.IsNaN(v) || double.IsInfinity(v)) return fb;
            return v < lo ? lo : (v > hi ? hi : v);
        }

        public void ComputeAdaptive()
        {
            ShelfDepthMm = Clamp(ShelfDepthMm, 120.0, 600.0, 300.0);
            TargetLoadKg = Clamp(TargetLoadKg, 1.0, 500.0, 50.0);
            BracketCount = (int)Clamp(BracketCount, 2.0, 12.0, 2.0);
            WallScrewD = Clamp(WallScrewD, 2.5, 10.0, 4.0);
            ShelfScrewD = Clamp(ShelfScrewD, 2.0, 8.0, 2.5);

            L = Math.Round(ShelfDepthMm);
            SizeScale = L / 300.0;

            double momentNm = ((TargetLoadKg + 3.0) * 9.81 / BracketCount) * 1.12 * (ShelfDepthMm * 0.00055);
            LoadScale = Math.Max(0.85, Math.Min(1.45, Math.Pow(Math.Max(6.0, momentNm) / 48.0, 0.22)));

            if (IsCompact())
            {
                H = L;
                B = Math.Round(Math.Max(22.0, Math.Min(44.0, 30.0 * Math.Pow(SizeScale, 0.55) * Math.Pow(LoadScale, 0.45))));
                double bfRaw = 40.0 * Math.Pow(L / 125.0, 0.35) * Math.Pow(LoadScale, 0.25);
                BFlange = Math.Max(42.0, Math.Round(bfRaw));
                TPlate = Math.Round(Math.Max(5.0, Math.Min(10.5, 5.2 * Math.Pow(L / 125.0, 0.42) * Math.Pow(LoadScale, 0.30))), 1);
            }
            else if (IsTopology())
            {
                H = Math.Round(L * 0.75);
                B = Math.Round(Math.Max(22.0, Math.Min(44.0, 30.0 * Math.Pow(SizeScale, 0.55) * Math.Pow(LoadScale, 0.45))));
                double bfRaw = 40.0 * Math.Pow(L / 200.0, 0.45) * Math.Pow(LoadScale, 0.30);
                BFlange = Math.Max(42.0, Math.Round(bfRaw));
                TPlate = Math.Round(Math.Max(5.5, Math.Min(11.0, 5.4 * Math.Pow(L / 200.0, 0.48) * Math.Pow(LoadScale, 0.35))), 1);
            }
            else
            {
                H = Math.Round(L * (205.0 / 300.0));
                B = Math.Round(Math.Max(22.0, Math.Min(44.0, 30.0 * Math.Pow(SizeScale, 0.55) * Math.Pow(LoadScale, 0.45))));
                BFlange = Math.Max(40.0, Math.Round(Math.Max(42.0, B + 12.0)));
                TPlate = Math.Round(Math.Max(6.0, Math.Min(11.0, 7.2 * Math.Pow(SizeScale, 0.50) * Math.Pow(LoadScale, 0.35))), 1);
            }
        }
    }

    public class True3DBionicField
    {
        private readonly BracketParams p;
        private double[] outerX, outerY;
        private double[] win1X, win1Y;
        private double[] win2X, win2Y;
        private double[] win3X, win3Y;

        public True3DBionicField(BracketParams pars)
        {
            p = pars;
            p.ComputeAdaptive();
            InitPolygons();
        }

        private static void EvalCentripetalCR(
            double p0x, double p0y, double p1x, double p1y,
            double p2x, double p2y, double p3x, double p3y,
            double t, out double ox, out double oy)
        {
            double d01 = Math.Max(1e-4, Math.Sqrt(Math.Sqrt((p1x - p0x) * (p1x - p0x) + (p1y - p0y) * (p1y - p0y))));
            double d12 = Math.Max(1e-4, Math.Sqrt(Math.Sqrt((p2x - p1x) * (p2x - p1x) + (p2y - p1y) * (p2y - p1y))));
            double d23 = Math.Max(1e-4, Math.Sqrt(Math.Sqrt((p3x - p2x) * (p3x - p2x) + (p3y - p2y) * (p3y - p2y))));
            double t0 = 0.0, t1 = t0 + d01, t2 = t1 + d12, t3 = t2 + d23;
            double u = t1 + t * d12;

            double f01 = (u - t0) / (t1 - t0), f12 = (u - t1) / (t2 - t1), f23 = (u - t2) / (t3 - t2);
            double a1x = p0x + (p1x - p0x) * f01, a1y = p0y + (p1y - p0y) * f01;
            double a2x = p1x + (p2x - p1x) * f12, a2y = p1y + (p2y - p1y) * f12;
            double a3x = p2x + (p3x - p2x) * f23, a3y = p2y + (p3y - p2y) * f23;

            double g02 = (u - t0) / (t2 - t0), g13 = (u - t1) / (t3 - t1);
            double b1x = a1x + (a2x - a1x) * g02, b1y = a1y + (a2y - a1y) * g02;
            double b2x = a2x + (a3x - a2x) * g13, b2y = a2y + (a3y - a2y) * g13;

            ox = b1x + (b2x - b1x) * f12;
            oy = b1y + (b2y - b1y) * f12;
        }

        private static void SampleCatmullRomPolygon(double[,] pts, bool closed, int samplesPerSeg, double sx, double sy,
            out double[] outX, out double[] outY)
        {
            int n = pts.GetLength(0);
            double[] sX = new double[n];
            double[] sY = new double[n];
            for (int i = 0; i < n; i++) { sX[i] = pts[i, 0] * sx; sY[i] = pts[i, 1] * sy; }

            List<double> lx = new List<double>(n * samplesPerSeg + 2);
            List<double> ly = new List<double>(n * samplesPerSeg + 2);

            if (closed)
            {
                for (int i = 0; i < n; i++)
                {
                    int i0 = (i - 1 + n) % n, i1 = i, i2 = (i + 1) % n, i3 = (i + 2) % n;
                    for (int k = 0; k < samplesPerSeg; k++)
                    {
                        double ox, oy;
                        EvalCentripetalCR(sX[i0], sY[i0], sX[i1], sY[i1], sX[i2], sY[i2], sX[i3], sY[i3], (double)k / samplesPerSeg, out ox, out oy);
                        lx.Add(ox); ly.Add(oy);
                    }
                }
            }
            else
            {
                for (int i = 0; i < n - 1; i++)
                {
                    double p0x = (i == 0) ? (2.0 * sX[0] - sX[1]) : sX[i - 1];
                    double p0y = (i == 0) ? (2.0 * sY[0] - sY[1]) : sY[i - 1];
                    double p3x = (i + 2 < n) ? sX[i + 2] : (2.0 * sX[n - 1] - sX[n - 2]);
                    double p3y = (i + 2 < n) ? sY[i + 2] : (2.0 * sY[n - 1] - sY[n - 2]);
                    for (int k = 0; k < samplesPerSeg; k++)
                    {
                        double ox, oy;
                        EvalCentripetalCR(p0x, p0y, sX[i], sY[i], sX[i + 1], sY[i + 1], p3x, p3y, (double)k / samplesPerSeg, out ox, out oy);
                        lx.Add(ox); ly.Add(oy);
                    }
                }
                lx.Add(sX[n - 1]); ly.Add(sY[n - 1]);
            }

            outX = lx.ToArray();
            outY = ly.ToArray();
        }

        private void InitPolygons()
        {
            double sx = p.L / 300.0;
            double sy = p.H / 205.0;

            double[,] archCtrl = {
                {256.0, 203.2}, {234.0, 194.0}, {204.0, 181.0}, {174.0, 167.0}, {142.0, 151.0},
                {112.0, 132.0}, {86.0, 111.0}, {65.0, 89.0}, {48.0, 67.0}, {34.0, 46.0},
                {20.0, 28.0}, {1.8, 18.0}
            };
            double[] ax, ay;
            SampleCatmullRomPolygon(archCtrl, false, 6, sx, sy, out ax, out ay);
            outerX = new double[ax.Length + 1];
            outerY = new double[ay.Length + 1];
            outerX[0] = 1.8 * sx; outerY[0] = 203.2 * sy;
            Array.Copy(ax, 0, outerX, 1, ax.Length);
            Array.Copy(ay, 0, outerY, 1, ay.Length);

            double[,] w1Ctrl = {
                {87.0, 153.0}, {93.0, 168.0}, {107.0, 183.5}, {135.0, 188.5}, {162.0, 188.0},
                {174.0, 182.0}, {157.0, 172.0}, {129.0, 159.0}, {102.0, 149.0}
            };
            SampleCatmullRomPolygon(w1Ctrl, true, 6, sx, sy, out win1X, out win1Y);

            double[,] w2Ctrl = {
                {2.0, 153.0}, {6.5, 167.0}, {22.0, 178.0}, {48.0, 184.5}, {76.0, 186.0},
                {87.0, 178.5}, {77.0, 162.0}, {56.0, 145.0}, {32.0, 131.0}, {13.0, 127.5}, {5.5, 139.0}
            };
            SampleCatmullRomPolygon(w2Ctrl, true, 6, sx, sy, out win2X, out win2Y);

            double[,] w3Ctrl = {
                {2.0, 72.0}, {5.5, 88.0}, {19.0, 102.0}, {41.0, 116.0}, {63.0, 128.0},
                {72.0, 125.0}, {67.0, 114.0}, {49.0, 94.0}, {30.0, 72.0}, {14.0, 56.0}, {5.0, 59.0}
            };
            SampleCatmullRomPolygon(w3Ctrl, true, 6, sx, sy, out win3X, out win3Y);
        }

        private static double SignedDistPolygon2D(double px, double py, double[] vx, double[] vy)
        {
            int n = vx.Length;
            double d2 = 1e18;
            double s = 1.0;
            for (int i = 0, j = n - 1; i < n; j = i++)
            {
                double ax = vx[j], ay = vy[j];
                double bx = vx[i], by = vy[i];
                double ex = bx - ax, ey = by - ay;
                double wx = px - ax, wy = py - ay;
                double ee = ex * ex + ey * ey;
                double t = ee > 1e-12 ? (wx * ex + wy * ey) / ee : 0.0;
                if (t < 0.0) t = 0.0; else if (t > 1.0) t = 1.0;
                double dx = wx - ex * t, dy = wy - ey * t;
                double sq = dx * dx + dy * dy;
                if (sq < d2) d2 = sq;
                bool c1 = ay <= py, c2 = by > py, c3 = ex * wy > ey * wx;
                if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
            }
            return s * Math.Sqrt(d2);
        }

        public static double SMinCubic(double a, double b, double k)
        {
            if (k <= 1e-6) return Math.Min(a, b);
            double h = Math.Max(k - Math.Abs(a - b), 0.0) / k;
            return Math.Min(a, b) - h * h * h * k * (1.0 / 6.0);
        }

        private static double SdRoundedBox2D(double u, double v, double hu, double hv, double r)
        {
            double qu = Math.Abs(u) - (hu - r);
            double qv = Math.Abs(v) - (hv - r);
            double outD = Math.Sqrt(Math.Max(qu, 0.0) * Math.Max(qu, 0.0) + Math.Max(qv, 0.0) * Math.Max(qv, 0.0));
            double inD = Math.Min(Math.Max(qu, qv), 0.0);
            return outD + inD - r;
        }

        private static double SdTaperedCapsule3D(
            double px, double py, double pz,
            double ax, double ay, double az, double ra,
            double bx, double by, double bz, double rb)
        {
            double vx = bx - ax, vy = by - ay, vz = bz - az;
            double wx = px - ax, wy = py - ay, wz = pz - az;
            double vv = vx * vx + vy * vy + vz * vz;
            double t = vv > 1e-12 ? (wx * vx + wy * vy + wz * vz) / vv : 0.0;
            if (t < 0.0) t = 0.0; else if (t > 1.0) t = 1.0;
            double dx = wx - vx * t, dy = wy - vy * t, dz = wz - vz * t;
            double r = ra + (rb - ra) * t;
            return Math.Sqrt(dx * dx + dy * dy + dz * dz) - r;
        }

        private struct TopoSeg
        {
            public int Grp;
            public double Ax, Ay, Az, Ra, Bx, By, Bz, Rb;
            public double MinX, MaxX, MinY, MaxY;
        }

        private static readonly double[,] TopoRawSegs = {
            {  4.5,  17.5, 13.0, 4.80,   24.0,  31.0, 10.2, 4.80},
            { 24.0,  31.0, 10.2, 4.80,   46.0,  48.0,  4.8, 5.60},
            { 46.0,  48.0,  4.8, 5.60,   74.0,  70.0,  1.8, 6.60},
            { 74.0,  70.0,  1.8, 6.60,  102.0,  91.0,  2.2, 7.00},
            {102.0,  91.0,  2.2, 7.00,  128.0, 112.0,  9.6, 4.20},
            {128.0, 112.0,  9.6, 4.20,  153.0, 132.0, 10.6, 3.80},
            {153.0, 132.0, 10.6, 3.80,  175.0, 146.0, 12.2, 4.00},
            { 29.0, 130.0, 11.6, 3.40,   69.0, 104.0, 10.8, 3.30},
            { 69.0, 104.0, 10.8, 3.30,   96.0,  97.0,  9.8, 3.70},
            { 96.0,  97.0,  9.8, 3.70,  102.0,  91.0,  3.2, 5.20},
            { 69.0, 104.0, 10.8, 2.35,   75.0, 146.0, 11.4, 2.65},
            { 96.0,  97.0,  9.8, 2.55,  108.0, 146.0, 11.0, 2.85},
            {121.0, 106.0,  9.6, 2.45,  136.0, 146.0, 10.8, 2.75}
        };

        private float[] BuildTopologyGrid(double step, out int nx, out int ny, out int nz,
            out double minX, out double minY, out double minZ)
        {
            double L = p.L, H = p.H, BFlange = p.BFlange;
            bool mirrorZ = p.MirrorZ;
            double hwFlange = BFlange * 0.5;
            double sx = L / 200.0, sy = H / 150.0;
            double sz = hwFlange / 20.0;
            double rScale = Math.Pow(sx, 0.62) * Math.Pow(p.LoadScale, 0.35);
            double rClearReq = Math.Max(7.6, Math.Max(p.WallScrewD, p.ShelfScrewD) * 0.9 + 3.4);

            minX = -2.2; double maxX = L + 2.2;
            minY = -2.2; double maxY = H + 2.2;
            minZ = -2.2; double maxZ = BFlange + 2.2;

            nx = (int)Math.Ceiling((maxX - minX) / step) + 1;
            ny = (int)Math.Ceiling((maxY - minY) / step) + 1;
            nz = (int)Math.Ceiling((maxZ - minZ) / step) + 1;

            long totalVoxels = (long)nx * ny * nz;
            if (totalVoxels <= 0L || totalVoxels > MaxVoxels)
                throw new ArgumentOutOfRangeException("step",
                    string.Format("Voxel grid ({0}) exceeds safe memory budget of {1} voxels.", totalVoxels, MaxVoxels));

            double kNode = 5.0 * sx, kSym = 5.5 * rScale, kRoot = 6.2 * sx, kCornerXY = 5.0 * sx;
            double rEdge = Math.Min(p.TPlate * 0.34, 1.8 * sx);
            double rTongueW = Math.Min(hwFlange * 0.40, Math.Max(4.5, 7.5 * sx));
            double rTongueS = Math.Min(hwFlange * 0.42, Math.Max(5.0, 8.5 * sx));

            int nSeg = TopoRawSegs.GetLength(0);
            TopoSeg[] segs = new TopoSeg[nSeg];
            for (int s = 0; s < nSeg; s++)
            {
                double ra = TopoRawSegs[s, 3] * rScale;
                double rb = TopoRawSegs[s, 7] * rScale;
                double azRaw = TopoRawSegs[s, 2] * sz;
                double bzRaw = TopoRawSegs[s, 6] * sz;
                double az = TopoRawSegs[s, 2] >= 12.2 ? Math.Min(hwFlange - ra - 0.25, Math.Max(azRaw, rClearReq + ra * 0.95)) : azRaw;
                double bz = TopoRawSegs[s, 6] >= 12.2 ? Math.Min(hwFlange - rb - 0.25, Math.Max(bzRaw, rClearReq + rb * 0.95)) : bzRaw;
                double ax = TopoRawSegs[s, 0] * sx, ay = TopoRawSegs[s, 1] * sy;
                double bx = TopoRawSegs[s, 4] * sx, by = TopoRawSegs[s, 5] * sy;
                double pad = Math.Max(ra, rb) + kNode + kRoot + 2.0;
                int grp = s < 7 ? 0 : (s < 10 ? 2 : 3 + (s - 10));
                segs[s] = new TopoSeg
                {
                    Grp = grp,
                    Ax = ax, Ay = ay, Az = az, Ra = ra,
                    Bx = bx, By = by, Bz = bz, Rb = rb,
                    MinX = Math.Min(ax, bx) - pad, MaxX = Math.Max(ax, bx) + pad,
                    MinY = Math.Min(ay, by) - pad, MaxY = Math.Max(ay, by) + pad
                };
            }

            double gAx = 4.5 * sx, gAy = 114.0 * sy, gBx = 44.0 * sx, gBy = 146.0 * sy;
            double gLen = Math.Sqrt((gBx - gAx) * (gBx - gAx) + (gBy - gAy) * (gBy - gAy));
            if (gLen < 1e-6) gLen = 1.0;
            double gInvLen2 = 1.0 / (gLen * gLen);
            double gNx = (gBy - gAy) / gLen, gNy = -(gBx - gAx) / gLen;
            double hGussetMax = 3.0 * rScale;
            double zGusset = Math.Min(hwFlange - hGussetMax - 0.3, Math.Max(12.2 * sz, rClearReq + hGussetMax * 0.92));
            double gPad = kNode + kRoot + 4.0;

            int nxL = nx, nyL = ny, nzL = nz;
            double minXL = minX, minYL = minY, minZL = minZ;
            int n2D = nx * ny;
            ushort[] segMask = new ushort[n2D];
            float[] flangeXY = new float[n2D];
            Parallel.For(0, nyL, iy =>
            {
                double y = minYL + iy * step;
                int row = iy * nxL;
                bool inCornerY = y >= gAy - gPad;
                for (int ix = 0; ix < nxL; ix++)
                {
                    double x = minXL + ix * step;
                    double dWallLine = Math.Max(x - p.TPlate, -y);
                    double dShelfLine = Math.Max((H - p.TPlate) - y, x - L);
                    flangeXY[row + ix] = (float)SMinCubic(dWallLine, dShelfLine, kCornerXY);

                    ushort m = (inCornerY && x <= gBx + gPad) ? (ushort)(1 << 13) : (ushort)0;
                    for (int s = 0; s < nSeg; s++)
                    {
                        if (x >= segs[s].MinX && x <= segs[s].MaxX && y >= segs[s].MinY && y <= segs[s].MaxY)
                            m |= (ushort)(1 << s);
                    }
                    segMask[row + ix] = m;
                }
            });

            double[] wallY = { H - Math.Max(22.0, 25.0 * sy), Math.Max(18.0, 20.0 * sy) };
            double[] shelfX = { Math.Max(22.0, 25.0 * sx), L - Math.Max(18.0, 20.0 * sx) };
            double rWallShaft = (p.WallScrewD + 0.4) * 0.5, rWallHead = (p.WallScrewD * 2.0 + 0.8) * 0.5;
            double rShelfShaft = (p.ShelfScrewD + 0.4) * 0.5, rShelfHead = (p.ShelfScrewD * 2.0 + 0.8) * 0.5;

            float[] grid = new float[nx * ny * nz];
            int strideZ = nx * ny;

            Parallel.For(0, nzL, iz =>
            {
                double zShift = minZL + iz * step;
                double zLocal = mirrorZ ? (BFlange - zShift) : zShift;
                double absZFlange = Math.Abs(zLocal - hwFlange);

                for (int iy = 0; iy < nyL; iy++)
                {
                    double y = minYL + iy * step;
                    double dWallYZ = SdRoundedBox2D(y - H * 0.5 - 4.0, absZFlange, H * 0.5 + 4.0, hwFlange, rTongueW);
                    int row2 = iy * nxL;
                    int row3 = iz * strideZ + row2;

                    for (int ix = 0; ix < nxL; ix++)
                    {
                        double x = minXL + ix * step;
                        int i2 = row2 + ix;
                        double dFlangeXY = flangeXY[i2];
                        double dShelfXZ = SdRoundedBox2D(x - L * 0.5 + 4.0, absZFlange, L * 0.5 + 4.0, hwFlange, rTongueS);
                        double dZProfile = (y < rTongueW * 1.5 && x < p.TPlate + 12.0) ? dWallYZ
                                         : ((x > L - rTongueS * 1.5 && y > H - p.TPlate - 12.0) ? dShelfXZ : (absZFlange - hwFlange));

                        double qf1 = dFlangeXY + rEdge, qf2 = dZProfile + rEdge;
                        double dFlanges = Math.Sqrt(Math.Max(qf1, 0.0) * Math.Max(qf1, 0.0) + Math.Max(qf2, 0.0) * Math.Max(qf2, 0.0))
                                        + Math.Min(Math.Max(qf1, qf2), 0.0) - rEdge;

                        ushort mask = segMask[i2];
                        double dSolid = dFlanges;
                        if (mask != 0)
                        {
                            double g0p = 1e6, g0m = 1e6, g1 = 1e6, g2 = 1e6, g3 = 1e6, g4 = 1e6, g5 = 1e6;
                            if ((mask & (1 << 13)) != 0)
                            {
                                double tHypRaw = ((x - gAx) * (gBx - gAx) + (y - gAy) * (gBy - gAy)) * gInvLen2;
                                double tHyp = tHypRaw < 0.0 ? 0.0 : (tHypRaw > 1.0 ? 1.0 : tHypRaw);
                                double dHyp = (x - gAx) * gNx + (y - gAy) * gNy + 3.2 * sx * 4.0 * tHyp * (1.0 - tHyp);
                                double dTri2D = Math.Max(-x, Math.Max(y - H, dHyp));
                                double dIn = Math.Max(0.0, -dHyp);
                                double rimBump = 0.85 * Math.Exp(-Math.Pow((dIn - 2.5 * sx) / (4.5 * sx), 2.0));
                                double hGusset = (2.15 + rimBump) * rScale;
                                double rGusset = Math.Min(hGusset * 0.82, 2.2 * rScale);
                                double qg1 = dTri2D + rGusset;
                                double qg2 = Math.Abs(absZFlange - zGusset) - (hGusset - rGusset);
                                g1 = Math.Sqrt(Math.Max(qg1, 0.0) * Math.Max(qg1, 0.0) + Math.Max(qg2, 0.0) * Math.Max(qg2, 0.0))
                                   + Math.Min(Math.Max(qg1, qg2), 0.0) - rGusset;
                            }
                            for (int s = 0; s < nSeg; s++)
                            {
                                if ((mask & (1 << s)) == 0) continue;
                                double dPlus = SdTaperedCapsule3D(x, y, absZFlange, segs[s].Ax, segs[s].Ay, segs[s].Az, segs[s].Ra, segs[s].Bx, segs[s].By, segs[s].Bz, segs[s].Rb);
                                double dMinus = SdTaperedCapsule3D(x, y, -absZFlange, segs[s].Ax, segs[s].Ay, segs[s].Az, segs[s].Ra, segs[s].Bx, segs[s].By, segs[s].Bz, segs[s].Rb);
                                if (segs[s].Grp == 0)
                                {
                                    if (dPlus < g0p) g0p = dPlus;
                                    if (dMinus < g0m) g0m = dMinus;
                                }
                                else
                                {
                                    double dSeg = dPlus < dMinus ? dPlus : dMinus;
                                    if (segs[s].Grp == 2) { if (dSeg < g2) g2 = dSeg; }
                                    else if (segs[s].Grp == 3) g3 = dSeg;
                                    else if (segs[s].Grp == 4) g4 = dSeg;
                                    else g5 = dSeg;
                                }
                            }
                            double dTruss = g0p < 1e5 ? SMinCubic(g0p, g0m, kSym) : 1e6;
                            if (g1 < 1e5) dTruss = dTruss > 1e5 ? g1 : SMinCubic(dTruss, g1, kNode);
                            if (g2 < 1e5) dTruss = dTruss > 1e5 ? g2 : SMinCubic(dTruss, g2, kNode);
                            if (g3 < 1e5) dTruss = dTruss > 1e5 ? g3 : SMinCubic(dTruss, g3, kNode);
                            if (g4 < 1e5) dTruss = dTruss > 1e5 ? g4 : SMinCubic(dTruss, g4, kNode);
                            if (g5 < 1e5) dTruss = dTruss > 1e5 ? g5 : SMinCubic(dTruss, g5, kNode);
                            dSolid = SMinCubic(dFlanges, dTruss, kRoot);
                        }

                        dSolid = Math.Max(dSolid, Math.Max(-x, Math.Max(y - H, absZFlange - hwFlange)));

                        if (x < p.TPlate + 20.0 && Math.Abs(zLocal - hwFlange) <= rWallHead + 1.5)
                        {
                            double dz = zLocal - hwFlange;
                            double coneStart = Math.Max(1.6, p.TPlate - (rWallHead - rWallShaft));
                            for (int s = 0; s < 2; s++)
                            {
                                double dy = y - wallY[s];
                                if (Math.Abs(dy) > rWallHead + 1.5) continue;
                                double r = Math.Sqrt(dy * dy + dz * dz);
                                double rProf = (x < coneStart) ? rWallShaft
                                    : ((x < p.TPlate + 0.1) ? (rWallShaft + (x - coneStart)) : (rWallHead + 0.4));
                                double dHole = Math.Max(r - rProf, x - (p.TPlate + 18.0));
                                dSolid = Math.Max(dSolid, -dHole);
                            }
                        }

                        if (y > H - p.TPlate - 20.0 && Math.Abs(zLocal - hwFlange) <= rShelfHead + 1.5)
                        {
                            double depth = H - y;
                            double dz = zLocal - hwFlange;
                            double coneStart = Math.Max(1.6, p.TPlate - (rShelfHead - rShelfShaft));
                            for (int s = 0; s < 2; s++)
                            {
                                double dx = x - shelfX[s];
                                if (Math.Abs(dx) > rShelfHead + 1.5) continue;
                                double r = Math.Sqrt(dx * dx + dz * dz);
                                double rProf = (depth < coneStart) ? rShelfShaft
                                    : ((depth < p.TPlate + 0.1) ? (rShelfShaft + (depth - coneStart)) : (rShelfHead + 0.4));
                                double dHole = Math.Max(r - rProf, depth - (p.TPlate + 18.0));
                                dSolid = Math.Max(dSolid, -dHole);
                            }
                        }

                        grid[row3 + ix] = (float)dSolid;
                    }
                }
            });

            return grid;
        }

        private static readonly double[,] CompactRawSegs = {
            {  4.0,   8.0, 10.8, 3.6,   16.5,  19.5,  6.8, 4.5},
            { 16.5,  19.5,  6.8, 4.5,   39.0,  41.0,  1.2, 6.2},
            { 39.0,  41.0,  1.2, 6.2,   66.0,  72.0,  1.4, 6.5},
            { 66.0,  72.0,  1.4, 6.5,   89.0,  97.0,  7.8, 4.0},
            { 89.0,  97.0,  7.8, 4.0,  110.0, 121.0, 10.8, 3.8},
            { 66.0,  81.0,  6.2, 2.7,   77.0, 121.0,  9.2, 2.9},
            { 68.0,  78.0,  4.8, 3.0,   84.0, 100.0,  8.6, 2.8},
            { 84.0, 100.0,  8.6, 2.8,   97.0, 121.0,  9.6, 3.0},
            {  4.0,  90.5,  4.5, 3.3,   20.0,  92.0,  2.0, 2.9}
        };

        private float[] BuildCompactGrid(double step, out int nx, out int ny, out int nz,
            out double minX, out double minY, out double minZ)
        {
            double L = p.L, H = p.H, BFlange = p.BFlange;
            bool mirrorZ = p.MirrorZ;
            double hwFlange = BFlange * 0.5;
            double sx = L / 125.0, sy = H / 125.0;
            double sz = hwFlange / 20.0;
            double rScale = Math.Pow(sx, 0.60) * Math.Pow(p.LoadScale, 0.32);
            double rClearCompact = Math.Max(6.8, Math.Max(p.WallScrewD, p.ShelfScrewD) * 0.85 + 3.0);

            minX = -2.2; double maxX = L + 2.2;
            minY = -2.2; double maxY = H + 2.2;
            minZ = -2.2; double maxZ = BFlange + 2.2;

            nx = (int)Math.Ceiling((maxX - minX) / step) + 1;
            ny = (int)Math.Ceiling((maxY - minY) / step) + 1;
            nz = (int)Math.Ceiling((maxZ - minZ) / step) + 1;

            long totalVoxels = (long)nx * ny * nz;
            if (totalVoxels <= 0L || totalVoxels > MaxVoxels)
                throw new ArgumentOutOfRangeException("step",
                    string.Format("Voxel grid ({0}) exceeds safe memory budget of {1} voxels.", totalVoxels, MaxVoxels));

            double kNode = 4.6 * sx, kSym = 5.2 * rScale, kRoot = 5.4 * sx;
            double rEdge = Math.Min(p.TPlate * 0.30, 1.4 * sx);
            double rCorner = Math.Min(hwFlange * 0.28, Math.Max(3.5, 4.5 * sx));

            double[,] sailCtrl = {
                { 2.5,  96.0}, {14.0,  99.0}, {26.5, 107.0}, {33.0, 122.0}, {58.0, 122.0},
                {67.0, 104.0}, {72.0,  82.0}, {52.0,  51.0}, {32.0,  58.0}, {16.0,  70.0}, {2.5, 78.5}
            };
            double[] sailPolyX, sailPolyY;
            SampleCatmullRomPolygon(sailCtrl, true, 6, sx, sy, out sailPolyX, out sailPolyY);

            int nSeg = CompactRawSegs.GetLength(0);
            TopoSeg[] segs = new TopoSeg[nSeg];
            for (int s = 0; s < nSeg; s++)
            {
                double ra = CompactRawSegs[s, 3] * rScale;
                double rb = CompactRawSegs[s, 7] * rScale;
                double azRaw = CompactRawSegs[s, 2] * sz;
                double bzRaw = CompactRawSegs[s, 6] * sz;
                double az = CompactRawSegs[s, 2] >= 10.4 ? Math.Min(hwFlange - ra - 0.3, Math.Max(azRaw, rClearCompact + ra * 0.88)) : azRaw;
                double bz = CompactRawSegs[s, 6] >= 10.4 ? Math.Min(hwFlange - rb - 0.3, Math.Max(bzRaw, rClearCompact + rb * 0.88)) : bzRaw;
                double ax = CompactRawSegs[s, 0] * sx, ay = CompactRawSegs[s, 1] * sy;
                double bx = CompactRawSegs[s, 4] * sx, by = CompactRawSegs[s, 5] * sy;
                double pad = Math.Max(ra, rb) + kNode + kRoot + 2.0;
                int grp = s < 5 ? 0 : (s == 5 ? 1 : (s < 8 ? 2 : 3));
                segs[s] = new TopoSeg
                {
                    Grp = grp,
                    Ax = ax, Ay = ay, Az = az, Ra = ra,
                    Bx = bx, By = by, Bz = bz, Rb = rb,
                    MinX = Math.Min(ax, bx) - pad, MaxX = Math.Max(ax, bx) + pad,
                    MinY = Math.Min(ay, by) - pad, MaxY = Math.Max(ay, by) + pad
                };
            }

            int nxL = nx, nyL = ny, nzL = nz;
            double minXL = minX, minYL = minY, minZL = minZ;
            int n2D = nx * ny;
            float[] sail2D = new float[n2D];
            ushort[] segMask = new ushort[n2D];
            double sailMaskMargin = 2.6 * rScale + kNode + kRoot + 2.0;

            Parallel.For(0, nyL, iy =>
            {
                double y = minYL + iy * step;
                int row = iy * nxL;
                for (int ix = 0; ix < nxL; ix++)
                {
                    double x = minXL + ix * step;
                    double ds2 = SignedDistPolygon2D(x, y, sailPolyX, sailPolyY);
                    sail2D[row + ix] = (float)ds2;
                    ushort m = ds2 <= sailMaskMargin ? (ushort)(1 << 12) : (ushort)0;
                    for (int s = 0; s < nSeg; s++)
                    {
                        if (x >= segs[s].MinX && x <= segs[s].MaxX && y >= segs[s].MinY && y <= segs[s].MaxY)
                            m |= (ushort)(1 << s);
                    }
                    segMask[row + ix] = m;
                }
            });

            double rWallShaft = (p.WallScrewD + 0.4) * 0.5, rWallHead = (p.WallScrewD * 2.0 + 0.8) * 0.5;
            double rShelfShaft = (p.ShelfScrewD + 0.4) * 0.5, rShelfHead = (p.ShelfScrewD * 2.0 + 0.8) * 0.5;

            double shelfStartX = 23.0 * sx;
            double shelfMidX = (shelfStartX + L) * 0.5;
            double shelfHalfX = (L - shelfStartX) * 0.5;
            double wallTopY = 102.0 * sy;

            double zEdgeW = Math.Max(7.2, rWallHead + 2.2);
            double yTopW = Math.Min(wallTopY - Math.Max(7.5, rWallHead + 2.2), 93.0 * sy);
            double yBotW = Math.Max(8.5 * sy, rWallHead + 2.2);
            double[] wallHolesY = { yTopW, yTopW, yBotW };
            double[] wallHolesZ = { zEdgeW, BFlange - zEdgeW, hwFlange };

            double zEdgeS = Math.Max(7.2, rShelfHead + 2.2);
            double xRearS = shelfStartX + Math.Max(8.5, rShelfHead + 2.2);
            double xFrontS = Math.Min(L - (rShelfHead + 2.2), L - 8.5 * sx);
            double[] shelfHolesX = { xRearS, xRearS, xFrontS };
            double[] shelfHolesZ = { zEdgeS, BFlange - zEdgeS, hwFlange };

            double maxSafeSailZ = Math.Max(
                4.5,
                hwFlange - Math.Max(zEdgeW + rWallHead + 1.4, zEdgeS + rShelfHead + 1.4)
            );

            float[] grid = new float[nx * ny * nz];
            int strideZ = nx * ny;

            Parallel.For(0, nzL, iz =>
            {
                double zShift = minZL + iz * step;
                double zLocal = mirrorZ ? (BFlange - zShift) : zShift;
                double absZFlange = Math.Abs(zLocal - hwFlange);

                for (int iy = 0; iy < nyL; iy++)
                {
                    double y = minYL + iy * step;
                    double dWallYZ = SdRoundedBox2D(y - 51.0 * sy, absZFlange, 51.0 * sy, hwFlange, rCorner);
                    double dShelfY = Math.Max((H - p.TPlate) - y, y - H);
                    int row2 = iy * nxL;
                    int row3 = iz * strideZ + row2;

                    for (int ix = 0; ix < nxL; ix++)
                    {
                        double x = minXL + ix * step;
                        int i2 = row2 + ix;

                        double dWallX = Math.Max(-x, x - p.TPlate);
                        double qw1 = dWallX + rEdge, qw2 = dWallYZ + rEdge;
                        double dWallPlate = Math.Sqrt(Math.Max(qw1, 0.0) * Math.Max(qw1, 0.0) + Math.Max(qw2, 0.0) * Math.Max(qw2, 0.0))
                                          + Math.Min(Math.Max(qw1, qw2), 0.0) - rEdge;

                        double dShelfXZ = SdRoundedBox2D(x - shelfMidX, absZFlange, shelfHalfX, hwFlange, rCorner);
                        double qs1 = dShelfY + rEdge, qs2 = dShelfXZ + rEdge;
                        double dShelfPlate = Math.Sqrt(Math.Max(qs1, 0.0) * Math.Max(qs1, 0.0) + Math.Max(qs2, 0.0) * Math.Max(qs2, 0.0))
                                           + Math.Min(Math.Max(qs1, qs2), 0.0) - rEdge;

                        double dFlanges = dWallPlate < dShelfPlate ? dWallPlate : dShelfPlate;

                        ushort mask = segMask[i2];
                        double dSolid = dFlanges;
                        if (mask != 0)
                        {
                            double dSail = 1e6, g0p = 1e6, g0m = 1e6, g1 = 1e6, g2 = 1e6, g3 = 1e6;

                            if ((mask & (1 << 12)) != 0)
                            {
                                double ds2 = sail2D[i2];
                                double dIn = ds2 < 0.0 ? -ds2 : 0.0;
                                double rimRidge = 1.45 * Math.Exp(-Math.Pow((dIn - 3.2 * sx) / (6.0 * sx), 2.0));
                                double uWallFlare = Math.Exp(-Math.Pow(Math.Max(0.0, x - p.TPlate) / (15.0 * sx), 2.0))
                                                  * Math.Exp(-Math.Pow((y - 90.0 * sy) / (14.0 * sy), 2.0));
                                double uShelfFlare = Math.Exp(-Math.Pow(Math.Max(0.0, (H - p.TPlate) - y) / (15.0 * sy), 2.0))
                                                   * Math.Exp(-Math.Pow((x - 45.0 * sx) / (18.0 * sx), 2.0));
                                double hSail = Math.Min(maxSafeSailZ, (2.25 + rimRidge + 3.2 * uWallFlare + 2.8 * uShelfFlare) * rScale);
                                double rSail = Math.Min(hSail * 0.78, 2.1 * rScale);
                                double qsa1 = ds2 + rSail, qsa2 = absZFlange - (hSail - rSail);
                                dSail = Math.Sqrt(Math.Max(qsa1, 0.0) * Math.Max(qsa1, 0.0) + Math.Max(qsa2, 0.0) * Math.Max(qsa2, 0.0))
                                      + Math.Min(Math.Max(qsa1, qsa2), 0.0) - rSail;
                            }

                            for (int s = 0; s < nSeg; s++)
                            {
                                if ((mask & (1 << s)) == 0) continue;
                                double dp = SdTaperedCapsule3D(x, y, absZFlange, segs[s].Ax, segs[s].Ay, segs[s].Az, segs[s].Ra, segs[s].Bx, segs[s].By, segs[s].Bz, segs[s].Rb);
                                double dm = SdTaperedCapsule3D(x, y, -absZFlange, segs[s].Ax, segs[s].Ay, segs[s].Az, segs[s].Ra, segs[s].Bx, segs[s].By, segs[s].Bz, segs[s].Rb);
                                if (segs[s].Grp == 0)
                                {
                                    if (dp < g0p) g0p = dp;
                                    if (dm < g0m) g0m = dm;
                                }
                                else
                                {
                                    double ds = dp < dm ? dp : dm;
                                    if (segs[s].Grp == 1) { if (ds < g1) g1 = ds; }
                                    else if (segs[s].Grp == 2) { if (ds < g2) g2 = ds; }
                                    else { if (ds < g3) g3 = ds; }
                                }
                            }

                            double dTruss = g0p < 1e5 ? SMinCubic(g0p, g0m, kSym) : 1e6;
                            if (dSail < 1e5) dTruss = dTruss > 1e5 ? dSail : SMinCubic(dTruss, dSail, kNode);
                            if (g1 < 1e5) dTruss = dTruss > 1e5 ? g1 : SMinCubic(dTruss, g1, kNode);
                            if (g2 < 1e5) dTruss = dTruss > 1e5 ? g2 : SMinCubic(dTruss, g2, kNode);
                            if (g3 < 1e5) dTruss = dTruss > 1e5 ? g3 : SMinCubic(dTruss, g3, kNode);
                            dSolid = SMinCubic(dFlanges, dTruss, kRoot);
                        }

                        dSolid = Math.Max(dSolid, Math.Max(-x, Math.Max(y - H, absZFlange - hwFlange)));

                        if (x < p.TPlate + 16.0 && y <= wallTopY + 2.0)
                        {
                            double coneStartW = Math.Max(1.6, p.TPlate - (rWallHead - rWallShaft));
                            for (int h = 0; h < 3; h++)
                            {
                                double dy = y - wallHolesY[h];
                                if (Math.Abs(dy) > rWallHead + 1.5) continue;
                                double dz = zLocal - wallHolesZ[h];
                                if (Math.Abs(dz) > rWallHead + 1.5) continue;
                                double r = Math.Sqrt(dy * dy + dz * dz);
                                double rProf = (x < coneStartW) ? rWallShaft
                                    : ((x < p.TPlate + 0.1) ? (rWallShaft + (x - coneStartW)) : (rWallHead + 0.4));
                                double dHole = Math.Max(r - rProf, x - (p.TPlate + 14.0));
                                dSolid = Math.Max(dSolid, -dHole);
                            }
                        }

                        if (y > H - p.TPlate - 16.0 && x >= shelfStartX - 2.0)
                        {
                            double depth = H - y;
                            double coneStartS = Math.Max(1.6, p.TPlate - (rShelfHead - rShelfShaft));
                            for (int h = 0; h < 3; h++)
                            {
                                double dx = x - shelfHolesX[h];
                                if (Math.Abs(dx) > rShelfHead + 1.5) continue;
                                double dz = zLocal - shelfHolesZ[h];
                                if (Math.Abs(dz) > rShelfHead + 1.5) continue;
                                double r = Math.Sqrt(dx * dx + dz * dz);
                                double rProf = (depth < coneStartS) ? rShelfShaft
                                    : ((depth < p.TPlate + 0.1) ? (rShelfShaft + (depth - coneStartS)) : (rShelfHead + 0.4));
                                double dHole = Math.Max(r - rProf, depth - (p.TPlate + 14.0));
                                dSolid = Math.Max(dSolid, -dHole);
                            }
                        }

                        grid[row3 + ix] = (float)dSolid;
                    }
                }
            });

            return grid;
        }

        public const long MaxVoxels = 65000000L;

        public float[] BuildSymmetric3DGrid(double step, out int nx, out int ny, out int nz,
            out double minX, out double minY, out double minZ)
        {
            if (p.IsCompact())
                return BuildCompactGrid(step, out nx, out ny, out nz, out minX, out minY, out minZ);
            if (p.IsTopology())
                return BuildTopologyGrid(step, out nx, out ny, out nz, out minX, out minY, out minZ);
            if (double.IsNaN(step) || double.IsInfinity(step) || step < 0.20 || step > 5.0)
                throw new ArgumentOutOfRangeException("step", "Voxel step size must be between 0.20 and 5.0 mm.");

            double L = p.L, H = p.H, BFlange = p.BFlange;
            bool mirrorZ = p.MirrorZ;
            double hwFlange = BFlange * 0.5;
            double sx = L / 300.0, sy = H / 205.0;

            minX = -2.2; double maxX = L + 2.2;
            minY = -2.2; double maxY = H + 2.2;
            minZ = -2.2; double maxZ = BFlange + 2.2;

            nx = (int)Math.Ceiling((maxX - minX) / step) + 1;
            ny = (int)Math.Ceiling((maxY - minY) / step) + 1;
            nz = (int)Math.Ceiling((maxZ - minZ) / step) + 1;

            long totalVoxels = (long)nx * ny * nz;
            if (totalVoxels <= 0L || totalVoxels > MaxVoxels)
                throw new ArgumentOutOfRangeException("step",
                    string.Format("Voxel grid ({0}) exceeds safe memory budget of {1} voxels.", totalVoxels, MaxVoxels));

            int nxL = nx, nyL = ny, nzL = nz;
            double minXL = minX, minYL = minY, minZL = minZ;
            int n2D = nx * ny;

            // 1. Precompute 2D signed distance field of planar web + 3 windows
            float[] web2D = new float[n2D];
            float[] distInRaw = new float[n2D];
            double invSx = 1.0 / Math.Max(0.35, sx);
            Parallel.For(0, nyL, iy =>
            {
                double y = minYL + iy * step;
                int row = iy * nxL;
                for (int ix = 0; ix < nxL; ix++)
                {
                    double x = minXL + ix * step;
                    double dOut = SignedDistPolygon2D(x, y, outerX, outerY);
                    double d = dOut;
                    if (dOut < 18.0 * sx)
                    {
                        double d1 = SignedDistPolygon2D(x, y, win1X, win1Y);
                        double d2 = SignedDistPolygon2D(x, y, win2X, win2Y);
                        double d3 = SignedDistPolygon2D(x, y, win3X, win3Y);
                        d = Math.Max(dOut, Math.Max(-d1, Math.Max(-d2, -d3)));
                    }
                    web2D[row + ix] = (float)d;
                    distInRaw[row + ix] = d < 0.0 ? (float)(-d * invSx) : 0.0f;
                }
            });

            // 1b. Two-pass separable 2D box blur (Gaussian approximation) eliminates medial Voronoi creases
            float[] distInTmp = new float[n2D];
            float[] distInSmooth = new float[n2D];
            Array.Copy(distInRaw, distInSmooth, n2D);
            int blurR = Math.Max(2, (int)Math.Round(2.6 * sx / step));
            float blurInv = 1.0f / (2 * blurR + 1);
            for (int pass = 0; pass < 2; pass++)
            {
                Parallel.For(0, nyL, iy =>
                {
                    int row = iy * nxL;
                    for (int ix = 0; ix < nxL; ix++)
                    {
                        float sum = 0.0f;
                        for (int k = -blurR; k <= blurR; k++)
                        {
                            int jx = ix + k;
                            if (jx < 0) jx = 0; else if (jx >= nxL) jx = nxL - 1;
                            sum += distInSmooth[row + jx];
                        }
                        distInTmp[row + ix] = sum * blurInv;
                    }
                });
                Parallel.For(0, nxL, ix =>
                {
                    for (int iy = 0; iy < nyL; iy++)
                    {
                        float sum = 0.0f;
                        for (int k = -blurR; k <= blurR; k++)
                        {
                            int jy = iy + k;
                            if (jy < 0) jy = 0; else if (jy >= nyL) jy = nyL - 1;
                            sum += distInTmp[jy * nxL + ix];
                        }
                        distInSmooth[iy * nxL + ix] = sum * blurInv;
                    }
                });
            }

            // 2. Asymmetric Offset 3D Bionic Web on Full 42mm Flange (v2.5: 3 wall holes in straight side line)
            double rEdge = 2.2 * sx;
            double rTongueW = Math.Min(hwFlange * 0.35, Math.Max(3.5, 6.0 * sx));
            double rTongueS = Math.Min(hwFlange * 0.38, Math.Max(4.0, 6.8 * sx));
            double kCornerXY = 7.0 * sx;
            double kRoot   = 11.0 * sx;
            double hScale  = Math.Pow(sx, 0.55) * Math.Pow(p.LoadScale, 0.35);

            double zWeb = Math.Min(hwFlange - 2.0, Math.Max(9.2, 10.2 * hScale));
            double hFlareMax = Math.Max(7.2, Math.Min(zWeb - 0.8, 9.4 * hScale));
            double zHole = Math.Max(zWeb + hFlareMax + 10.5, BFlange - 10.5);

            double[] wallY = { 166.0 * sy, 108.0 * sy, 18.0 * sy };
            double[] wallZ = { zHole, zHole, zHole };
            double[] shelfX = { 52.0 * sx, 274.0 * sx };
            double[] shelfZ = { zHole, hwFlange };

            double rWallShaft = (p.WallScrewD + 0.4) * 0.5;
            double rWallHead  = (p.WallScrewD * 2.0 + 0.8) * 0.5;
            double rShelfShaft = (p.ShelfScrewD + 0.4) * 0.5;
            double rShelfHead  = (p.ShelfScrewD * 2.0 + 0.8) * 0.5;

            float[] grid = new float[nx * ny * nz];
            int strideZ = nx * ny;

            Parallel.For(0, nzL, iz =>
            {
                double zShift = minZL + iz * step;
                double zLocal = mirrorZ ? (BFlange - zShift) : zShift;
                double absZFlange = Math.Abs(zLocal - hwFlange);
                double absZWeb = Math.Abs(zLocal - zWeb);

                for (int iy = 0; iy < nyL; iy++)
                {
                    double y = minYL + iy * step;
                    double dWallYZ = SdRoundedBox2D(y - H * 0.5 - 4.0, absZFlange, H * 0.5 + 4.0, hwFlange, rTongueW);

                    double uShelf = Math.Exp(-Math.Pow(Math.Max(0.0, (H - p.TPlate) - y) / (26.0 * sy), 2.0));
                    double wallHWeight = 0.55 + 0.45 * Math.Max(0.0, Math.Min(1.0, y / H));

                    int row2 = iy * nxL;
                    int row3 = iz * strideZ + row2;

                    for (int ix = 0; ix < nxL; ix++)
                    {
                        double x = minXL + ix * step;
                        int i2 = row2 + ix;

                        // A. Full-width rounded L-Flanges
                        double dWallLine = Math.Max(x - p.TPlate, -y);
                        double dShelfLine = Math.Max((H - p.TPlate) - y, x - L);
                        double dFlangeXY = SMinCubic(dWallLine, dShelfLine, kCornerXY);

                        double dShelfXZ = SdRoundedBox2D(x - L * 0.5 + 4.0, absZFlange, L * 0.5 + 4.0, hwFlange, rTongueS);
                        double dZProfile = (y < rTongueW * 1.5 && x < p.TPlate + 12.0) ? dWallYZ
                                         : ((x > L - rTongueS * 1.5 && y > H - p.TPlate - 12.0) ? dShelfXZ : (absZFlange - hwFlange));

                        double qf1 = dFlangeXY + rEdge, qf2 = dZProfile + rEdge;
                        double dFlanges = Math.Sqrt(Math.Max(qf1, 0.0) * Math.Max(qf1, 0.0) + Math.Max(qf2, 0.0) * Math.Max(qf2, 0.0))
                                        + Math.Min(Math.Max(qf1, qf2), 0.0) - rEdge;

                        // B. Offset Bionic Web centered at zWeb
                        double d2 = web2D[i2];
                        double dSmooth = distInSmooth[i2];

                        double dr = (dSmooth - 3.8) / 3.4;
                        double ridge = 1.45 * Math.Exp(-dr * dr);

                        double tFlute = Math.Max(0.0, Math.Min(1.0, (dSmooth - 3.5) / 8.0));
                        double flute = 1.35 * (tFlute * tFlute * (3.0 - 2.0 * tFlute));

                        double uWall = Math.Exp(-Math.Pow(Math.Max(0.0, x - p.TPlate) / (26.0 * sx), 2.0));
                        double flare = Math.Max(uWall * wallHWeight, uShelf);

                        double hBase = Math.Min(hFlareMax - 0.6, (6.8 + ridge - flute * (1.0 - 0.55 * flare)) * hScale);
                        double hLocal = hBase + (hFlareMax - hBase) * flare;
                        double rRim = Math.Min(hLocal * 0.90, 6.8 * hScale);

                        double qx = d2 + rRim;
                        double qz = absZWeb - (hLocal - rRim);
                        double dWeb3D = Math.Sqrt(Math.Max(qx, 0.0) * Math.Max(qx, 0.0) + Math.Max(qz, 0.0) * Math.Max(qz, 0.0))
                                      + Math.Min(Math.Max(qx, qz), 0.0) - rRim;

                        // C. Seamless G2-smooth root transition between flanges & sculpted web
                        double dSolid = SMinCubic(dFlanges, dWeb3D, kRoot);

                        // D. Guarantee 100% planar wall (X = 0), shelf (Y = H) contact faces & strict Z in [0, BFlange]
                        dSolid = Math.Max(dSolid, Math.Max(-x, Math.Max(y - H, absZFlange - hwFlange)));

                        // E. Subtract 3 unobstructed Wall Countersunk Holes on the free side strip (Y = 166, 108, 18)
                        if (x < p.TPlate + 22.0)
                        {
                            double coneStart = Math.Max(1.8, p.TPlate - (rWallHead - rWallShaft));
                            for (int s = 0; s < 3; s++)
                            {
                                double dy = y - wallY[s];
                                if (Math.Abs(dy) > rWallHead + 1.5) continue;
                                double dz = zLocal - wallZ[s];
                                if (Math.Abs(dz) > rWallHead + 1.5) continue;
                                double r = Math.Sqrt(dy * dy + dz * dz);
                                double rProf = (x < coneStart) ? rWallShaft
                                    : ((x < p.TPlate + 0.1) ? (rWallShaft + (x - coneStart)) : (rWallHead + 0.4));
                                double dHole = Math.Max(r - rProf, x - (p.TPlate + 20.0));
                                dSolid = Math.Max(dSolid, -dHole);
                            }
                        }

                        // F. Subtract 2 unobstructed Shelf Countersunk Holes
                        if (y > H - p.TPlate - 20.0)
                        {
                            double depth = H - y;
                            double coneStart = Math.Max(1.8, p.TPlate - (rShelfHead - rShelfShaft));
                            for (int s = 0; s < 2; s++)
                            {
                                double dx = x - shelfX[s];
                                if (Math.Abs(dx) > rShelfHead + 1.5) continue;
                                double dz = zLocal - shelfZ[s];
                                if (Math.Abs(dz) > rShelfHead + 1.5) continue;
                                double r = Math.Sqrt(dx * dx + dz * dz);
                                double rProf = (depth < coneStart) ? rShelfShaft
                                    : ((depth < p.TPlate + 0.1) ? (rShelfShaft + (depth - coneStart)) : (rShelfHead + 0.4));
                                double dHole = Math.Max(r - rProf, depth - (p.TPlate + 18.0));
                                dSolid = Math.Max(dSolid, -dHole);
                            }
                        }

                        grid[row3 + ix] = (float)dSolid;
                    }
                }
            });

            return grid;
        }
    }
}
