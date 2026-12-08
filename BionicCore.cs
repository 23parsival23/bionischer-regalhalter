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
        public double WallScrewD = 4.0;
        public double ShelfScrewD = 2.5;

        public double L;       // Shelf arm length (mm, X-axis)
        public double H;       // Wall leg height (mm, Y-axis)
        public double B;       // Tip / web nominal width (mm, Z-axis)
        public double BFlange; // Widened mounting flange width (mm, Z-axis)
        public double OffsetZ; // Lateral screw offset from center (mm)
        public double TPlate;  // Mounting flange base thickness (mm)
        public double LoadScale;
        public double SizeScale;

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
            H = Math.Round(L * (205.0 / 300.0));
            SizeScale = L / 300.0;

            double momentNm = ((TargetLoadKg + 3.0) * 9.81 / BracketCount) * 1.12 * (ShelfDepthMm * 0.00055);
            LoadScale = Math.Max(0.85, Math.Min(1.45, Math.Pow(Math.Max(6.0, momentNm) / 48.0, 0.22)));

            B = Math.Round(Math.Max(22.0, Math.Min(44.0, 30.0 * Math.Pow(SizeScale, 0.55) * Math.Pow(LoadScale, 0.45))));
            BFlange = Math.Max(48.0, Math.Round(Math.Max(50.0, B + 20.0)));
            OffsetZ = Math.Max(14.0, BFlange * 0.5 - 10.0);
            TPlate = Math.Round(Math.Max(6.0, Math.Min(11.0, 7.2 * Math.Pow(SizeScale, 0.50) * Math.Pow(LoadScale, 0.35))), 1);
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
                {112.0, 132.0}, {86.0, 111.0}, {65.0, 89.0}, {48.0, 67.0}, {36.0, 49.0},
                {24.0, 36.0}, {1.8, 26.0}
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

        private static double Smoothstep01(double t)
        {
            double u = t < 0.0 ? 0.0 : (t > 1.0 ? 1.0 : t);
            return u * u * (3.0 - 2.0 * u);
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

        public const long MaxVoxels = 65000000L;

        public float[] BuildSymmetric3DGrid(double step, out int nx, out int ny, out int nz,
            out double minX, out double minY, out double minZ)
        {
            if (double.IsNaN(step) || double.IsInfinity(step) || step < 0.20 || step > 5.0)
                throw new ArgumentOutOfRangeException("step", "Voxel step size must be between 0.20 and 5.0 mm.");

            double L = p.L, H = p.H, B = p.B, BFlange = p.BFlange;
            double hwTip = B * 0.5, hwFlange = BFlange * 0.5, offsetZ = p.OffsetZ;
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

            // 2. Sculpted 3D fluted & tapered 50mm flange field parameters (v2.4 offset 3+3 holes, fixed absolute mm)
            double[] wallY = { 158.0 * sy, 158.0 * sy, 13.5 * sy };
            double[] wallZ = { hwFlange - offsetZ, hwFlange + offsetZ, hwFlange };
            double[] shelfX = { 48.0 * sx, 48.0 * sx, 274.0 * sx };
            double[] shelfZ = { hwFlange - offsetZ, hwFlange + offsetZ, hwFlange };

            double rWallShaft = (p.WallScrewD + 0.4) * 0.5;
            double rWallHead  = (p.WallScrewD * 2.0 + 0.8) * 0.5;
            double rShelfShaft = (p.ShelfScrewD + 0.4) * 0.5;
            double rShelfHead  = (p.ShelfScrewD * 2.0 + 0.8) * 0.5;

            double rEdge = 2.2 * sx;
            double rTongueW = Math.Min(hwTip * 0.45, Math.Max(3.0, 5.2 * sx));
            double rTongueS = Math.Min(hwTip * 0.50, Math.Max(3.5, 6.2 * sx));
            double kCornerXY = 7.0 * sx;
            double kRoot   = 11.5 * sx;
            double hScale  = Math.Pow(sx, 0.55) * Math.Pow(p.LoadScale, 0.35);
            double hFlareMax = Math.Max(7.5, Math.Min(offsetZ - 5.6, hwTip * 0.72));

            float[] grid = new float[nx * ny * nz];
            int strideZ = nx * ny;

            Parallel.For(0, nzL, iz =>
            {
                double zShift = minZL + iz * step;
                double absZ = Math.Abs(zShift - hwFlange);

                for (int iy = 0; iy < nyL; iy++)
                {
                    double y = minYL + iy * step;
                    double hwW = hwTip + (hwFlange - hwTip) * Smoothstep01((y - 28.0 * sy) / (68.0 * sy));
                    double dWallYZ = SdRoundedBox2D(y - H * 0.5 - 4.0, absZ, H * 0.5 + 4.0, hwTip, rTongueW);

                    double uShelf = Math.Exp(-Math.Pow(Math.Max(0.0, (H - p.TPlate) - y) / (28.0 * sy), 2.0));
                    double wallHWeight = 0.50 + 0.50 * Math.Max(0.0, Math.Min(1.0, y / H));

                    int row2 = iy * nxL;
                    int row3 = iz * strideZ + row2;

                    for (int ix = 0; ix < nxL; ix++)
                    {
                        double x = minXL + ix * step;
                        int i2 = row2 + ix;

                        // A. Tapered L-Flanges (50mm mounting zones smoothly tapering to 30mm tips)
                        double hwS = hwFlange - (hwFlange - hwTip) * Smoothstep01((x - 76.0 * sx) / (155.0 * sx));
                        double dWallLine = Math.Max(x - p.TPlate, -y);
                        double dShelfLine = Math.Max((H - p.TPlate) - y, x - L);

                        double dWallZ = (y < rTongueW * 1.5 && x < p.TPlate + 12.0) ? dWallYZ : (absZ - hwW);
                        double dShelfXZ = SdRoundedBox2D(x - L * 0.5 + 4.0, absZ, L * 0.5 + 4.0, hwTip, rTongueS);
                        double dShelfZ = (x > L - rTongueS * 1.5 && y > H - p.TPlate - 12.0) ? dShelfXZ : (absZ - hwS);

                        double qw1 = dWallLine + rEdge, qw2 = dWallZ + rEdge;
                        double dWall3D = Math.Sqrt(Math.Max(qw1, 0.0) * Math.Max(qw1, 0.0) + Math.Max(qw2, 0.0) * Math.Max(qw2, 0.0))
                                       + Math.Min(Math.Max(qw1, qw2), 0.0) - rEdge;

                        double qs1 = dShelfLine + rEdge, qs2 = dShelfZ + rEdge;
                        double dShelf3D = Math.Sqrt(Math.Max(qs1, 0.0) * Math.Max(qs1, 0.0) + Math.Max(qs2, 0.0) * Math.Max(qs2, 0.0))
                                        + Math.Min(Math.Max(qs1, qs2), 0.0) - rEdge;

                        double dFlanges = SMinCubic(dWall3D, dShelf3D, kCornerXY);

                        // B. Bionic Web: silky Gaussian-blurred longitudinal flutes + slim root blend
                        double d2 = web2D[i2];
                        double dSmooth = distInSmooth[i2];

                        double dr = (dSmooth - 3.8) / 3.4;
                        double ridge = 1.45 * Math.Exp(-dr * dr);

                        double tFlute = Math.Max(0.0, Math.Min(1.0, (dSmooth - 3.5) / 8.0));
                        double flute = 1.35 * (tFlute * tFlute * (3.0 - 2.0 * tFlute));

                        double uWall = Math.Exp(-Math.Pow(Math.Max(0.0, x - p.TPlate) / (26.0 * sx), 2.0));
                        double flare = Math.Max(uWall * wallHWeight, uShelf);

                        double hBase = Math.Min(hFlareMax - 0.8, (6.8 + ridge - flute * (1.0 - 0.55 * flare)) * hScale);
                        double hLocal = hBase + (hFlareMax - hBase) * flare;
                        double rRim = Math.Min(hLocal * 0.90, 6.8 * hScale);

                        double qx = d2 + rRim;
                        double qz = absZ - (hLocal - rRim);
                        double dWeb3D = Math.Sqrt(Math.Max(qx, 0.0) * Math.Max(qx, 0.0) + Math.Max(qz, 0.0) * Math.Max(qz, 0.0))
                                      + Math.Min(Math.Max(qx, qz), 0.0) - rRim;

                        // C. Seamless G2-smooth root transition between flanges & sculpted web
                        double dSolid = SMinCubic(dFlanges, dWeb3D, kRoot);

                        // D. Guarantee 100% planar wall (X = 0), shelf (Y = H) contact faces & strict Z in [0, BFlange]
                        dSolid = Math.Max(dSolid, Math.Max(-x, Math.Max(y - H, absZ - hwFlange)));

                        // E. Subtract 3 unobstructed Wall Countersunk Holes (2 upper offset +-offsetZ + 1 lower centered)
                        if (x < p.TPlate + 22.0)
                        {
                            double coneStart = Math.Max(1.8, p.TPlate - (rWallHead - rWallShaft));
                            for (int s = 0; s < 3; s++)
                            {
                                double dy = y - wallY[s];
                                if (Math.Abs(dy) > rWallHead + 1.5) continue;
                                double dz = zShift - wallZ[s];
                                if (Math.Abs(dz) > rWallHead + 1.5) continue;
                                double r = Math.Sqrt(dy * dy + dz * dz);
                                double rProf = (x < coneStart) ? rWallShaft
                                    : ((x < p.TPlate + 0.1) ? (rWallShaft + (x - coneStart)) : (rWallHead + 0.4));
                                double dHole = Math.Max(r - rProf, x - (p.TPlate + 20.0));
                                dSolid = Math.Max(dSolid, -dHole);
                            }
                        }

                        // F. Subtract 3 unobstructed Shelf Countersunk Holes (2 rear offset +-offsetZ + 1 front tip centered)
                        if (y > H - p.TPlate - 20.0)
                        {
                            double depth = H - y;
                            double coneStart = Math.Max(1.8, p.TPlate - (rShelfHead - rShelfShaft));
                            for (int s = 0; s < 3; s++)
                            {
                                double dx = x - shelfX[s];
                                if (Math.Abs(dx) > rShelfHead + 1.5) continue;
                                double dz = zShift - shelfZ[s];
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
