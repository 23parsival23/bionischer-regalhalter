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
            return l > 1e-8f ? new Vec3f(X / l, Y / l, Z / l) : new Vec3f(0, 0, 1);
        }
    }

    public class BracketParams
    {
        public double ShelfDepthMm = 300.0;
        public double TargetLoadKg = 50.0;
        public int BracketCount = 2;
        public double WallScrewD = 6.0;
        public double ShelfScrewD = 4.5;

        // Derived dimensions matching the reference 300 x 205 x 30 mm bionic aesthetic
        public double L;      // Shelf arm length (mm)
        public double H;      // Wall leg height (mm)
        public double B;      // Strap width (mm)
        public double TPlate; // Flat mounting strap thickness (mm)
        public double LoadScale;
        public double SizeScale;

        public void ComputeAdaptive()
        {
            // Match exact 300 x 205 x 30 proportions at 300mm depth, scaling smoothly for other depths
            L = Math.Round(Math.Max(120.0, ShelfDepthMm));
            H = Math.Round(L * (205.0 / 300.0));
            SizeScale = L / 300.0;

            double momentNm = ((TargetLoadKg + 3.0) * 9.81 / Math.Max(2, BracketCount)) * 1.12 * (ShelfDepthMm * 0.00055);
            LoadScale = Math.Max(0.85, Math.Min(1.45, Math.Pow(Math.Max(6.0, momentNm) / 38.0, 0.22)));

            B = Math.Round(Math.Max(22.0, Math.Min(42.0, 30.0 * Math.Pow(SizeScale, 0.55) * Math.Pow(LoadScale, 0.5))));
            TPlate = Math.Round(Math.Max(6.5, Math.Min(11.5, 7.6 * Math.Pow(SizeScale, 0.45) * LoadScale)), 1);
        }
    }

    public class True3DBionicField
    {
        private readonly BracketParams p;
        private double[] archX, archY, archRxy, archRz;
        private double[] midX, midY, midRxy, midRz;
        private double[] forkX, forkY, forkRxy, forkRz;

        public True3DBionicField(BracketParams pars)
        {
            p = pars;
            p.ComputeAdaptive();
            InitCurves();
        }

        private static void Bez(double t, double x0, double y0, double x1, double y1, double x2, double y2, out double x, out double y)
        {
            double u = 1.0 - t;
            x = u * u * x0 + 2.0 * u * t * x1 + t * t * x2;
            y = u * u * y0 + 2.0 * u * t * y1 + t * t * y2;
        }

        private static void SampleCurve(int n, double x0, double y0, double x1, double y1, double x2, double y2,
            double rxy0, double rxy1, double rz0, double rzMid, double rz1,
            out double[] sx, out double[] sy, out double[] srxy, out double[] srz)
        {
            sx = new double[n + 1]; sy = new double[n + 1];
            srxy = new double[n + 1]; srz = new double[n + 1];
            for (int i = 0; i <= n; i++)
            {
                double t = (double)i / n;
                Bez(t, x0, y0, x1, y1, x2, y2, out sx[i], out sy[i]);
                srxy[i] = rxy0 + (rxy1 - rxy0) * t;
                double u = 2.0 * t - 1.0;
                double endBlend = u * u * u * u;
                double rzEnd = (t < 0.5) ? rz0 : rz1;
                srz[i] = rzMid + (rzEnd - rzMid) * endBlend;
            }
        }

        private void InitCurves()
        {
            double L = p.L, H = p.H, hw = p.B * 0.5;
            double sc = Math.Pow(p.SizeScale, 0.75) * p.LoadScale;

            // 1. Muscular Main Outer Compression Arch (graceful inward curve tangent to shelf strap)
            double a0x = p.TPlate * 0.80, a0y = 0.145 * H;
            double a1x = 0.268 * L,       a1y = 0.680 * H;
            double a2x = 0.822 * L,       a2y = H - p.TPlate * 0.78;
            SampleCurve(34, a0x, a0y, a1x, a1y, a2x, a2y,
                8.6 * sc, 6.2 * sc,
                hw * 0.68, hw * 0.50, hw * 0.82,
                out archX, out archY, out archRxy, out archRz);

            // 2. Primary Inner Bionic Strut (leaves wall above middle screw, lands as unified stem on shelf)
            double m0x = p.TPlate * 0.80, m0y = 0.468 * H;
            double m1x = 0.215 * L,       m1y = 0.725 * H;
            double m2x = 0.385 * L,       m2y = H - p.TPlate * 0.78;
            SampleCurve(24, m0x, m0y, m1x, m1y, m2x, m2y,
                5.9 * sc, 5.4 * sc,
                hw * 0.48, hw * 0.40, hw * 0.54,
                out midX, out midY, out midRxy, out midRz);

            // 3. Y-Fork Bridge: joins Arch(t=0.34) into Mid(t=0.64) below shelf -> sleek teardrop Windows 2 & 3!
            double fx0, fy0, fx2, fy2;
            Bez(0.34, a0x, a0y, a1x, a1y, a2x, a2y, out fx0, out fy0);
            Bez(0.64, m0x, m0y, m1x, m1y, m2x, m2y, out fx2, out fy2);
            double fx1 = 0.5 * (fx0 + fx2) + 0.008 * L;
            double fy1 = 0.5 * (fy0 + fy2);
            SampleCurve(14, fx0, fy0, fx1, fy1, fx2, fy2,
                5.3 * sc, 4.9 * sc,
                hw * 0.42, hw * 0.37, hw * 0.40,
                out forkX, out forkY, out forkRxy, out forkRz);
        }

        public static double SMinCubic(double a, double b, double k)
        {
            if (k <= 1e-6) return Math.Min(a, b);
            double h = Math.Max(k - Math.Abs(a - b), 0.0) / k;
            return Math.Min(a, b) - h * h * h * k * (1.0 / 6.0);
        }

        private static void ClosestOnCurve2D(double x, double y, double[] cx, double[] cy, double[] rxy, double[] rz,
            out double dxySqOut, out double radXYOut, out double radZOut)
        {
            double bestMetric = 1e18;
            dxySqOut = 1e18; radXYOut = 5.0; radZOut = 5.0;
            int n = cx.Length - 1;
            for (int i = 0; i < n; i++)
            {
                double ax = cx[i], ay = cy[i];
                double bx = cx[i + 1] - ax, by = cy[i + 1] - ay;
                double lsq = bx * bx + by * by;
                double h = lsq > 1e-9 ? Math.Max(0.0, Math.Min(1.0, ((x - ax) * bx + (y - ay) * by) / lsq)) : 0.0;
                double dx = x - (ax + bx * h), dy = y - (ay + by * h);
                double dsq = dx * dx + dy * dy;
                double r = rxy[i] + (rxy[i + 1] - rxy[i]) * h;
                double m = Math.Sqrt(dsq) - r;
                if (m < bestMetric)
                {
                    bestMetric = m;
                    dxySqOut = dsq;
                    radXYOut = r;
                    radZOut = rz[i] + (rz[i + 1] - rz[i]) * h;
                }
            }
        }

        private static double TubeDistFrom2D(double dxySq, double absZ, double radXY, double radZ)
        {
            double scaleZ = radXY / Math.Max(1.0, radZ);
            double dzScaled = absZ * scaleZ;
            double dist = Math.Sqrt(dxySq + dzScaled * dzScaled) - radXY;
            return (scaleZ < 1.0) ? dist / (scaleZ * 0.5 + 0.5) : dist;
        }

        private static double SdRoundedBox2D(double u, double v, double hu, double hv, double r)
        {
            double qu = Math.Abs(u) - (hu - r);
            double qv = Math.Abs(v) - (hv - r);
            double outD = Math.Sqrt(Math.Max(qu, 0.0) * Math.Max(qu, 0.0) + Math.Max(qv, 0.0) * Math.Max(qv, 0.0));
            double inD = Math.Min(Math.Max(qu, qv), 0.0);
            return outD + inD - r;
        }

        // Fast Z-symmetric 3D grid evaluation (evaluates z >= 0 once using 2D curve cache, mirrors to z < 0!)
        // Shifts output Z into [0 .. B] so exported STL sits cleanly on Z >= 0!
        public float[] BuildSymmetric3DGrid(double step, out int nx, out int ny, out int nz,
            out double minX, out double minY, out double minZ)
        {
            double L = p.L, H = p.H, B = p.B, hw = B * 0.5;
            minX = -2.2; double maxX = L + 2.2;
            minY = -2.2; double maxY = H + 2.2;
            minZ = -2.0; double maxZ = B + 2.0; // Centered at zMid = B/2!

            nx = (int)Math.Ceiling((maxX - minX) / step) + 1;
            ny = (int)Math.Ceiling((maxY - minY) / step) + 1;
            nz = (int)Math.Ceiling((maxZ - minZ) / step) + 1;

            int nxL = nx, nyL = ny, nzL = nz;
            double minXL = minX, minYL = minY, minZL = minZ;
            int n2D = nx * ny;

            // Precompute 2D curve projection once per (ix, iy)!
            float[] cArchDsq = new float[n2D], cArchRxy = new float[n2D], cArchRz = new float[n2D];
            float[] cMidDsq  = new float[n2D], cMidRxy  = new float[n2D], cMidRz  = new float[n2D];
            float[] cForkDsq = new float[n2D], cForkRxy = new float[n2D], cForkRz = new float[n2D];

            Parallel.For(0, nyL, iy =>
            {
                double y = minYL + iy * step;
                int row = iy * nxL;
                for (int ix = 0; ix < nxL; ix++)
                {
                    double x = minXL + ix * step;
                    int idx = row + ix;
                    double dsq, rxy, rz;
                    ClosestOnCurve2D(x, y, archX, archY, archRxy, archRz, out dsq, out rxy, out rz);
                    cArchDsq[idx] = (float)dsq; cArchRxy[idx] = (float)rxy; cArchRz[idx] = (float)rz;
                    ClosestOnCurve2D(x, y, midX, midY, midRxy, midRz, out dsq, out rxy, out rz);
                    cMidDsq[idx] = (float)dsq; cMidRxy[idx] = (float)rxy; cMidRz[idx] = (float)rz;
                    ClosestOnCurve2D(x, y, forkX, forkY, forkRxy, forkRz, out dsq, out rxy, out rz);
                    cForkDsq[idx] = (float)dsq; cForkRxy[idx] = (float)rxy; cForkRz[idx] = (float)rz;
                }
            });

            // 3 Wall Screws + 2 Shelf Screws (exact count & positions matching reference photo!)
            double[] wallY = { 0.835 * H, 0.330 * H, 0.078 * H };
            double[] shelfX = { 0.195 * L, L - Math.Max(20.0, 0.075 * L) };
            double rWallShaft = (p.WallScrewD + 0.3) * 0.5;
            double rWallHead  = p.WallScrewD + 0.2;
            double rShelfShaft = (p.ShelfScrewD + 0.3) * 0.5;
            double rShelfHead  = p.ShelfScrewD + 0.2;

            double rEdge = 1.2;
            double rTongueW = Math.Min(5.5, hw * 0.36);
            double rTongueS = Math.Min(6.0, hw * 0.40);
            double kFork = 8.5 * p.SizeScale;
            double kArch = 9.5 * p.SizeScale;
            double kRoot = 12.0 * p.SizeScale;

            float[] grid = new float[nx * ny * nz];
            int strideZ = nx * ny;

            Parallel.For(0, nzL, iz =>
            {
                double zShift = minZL + iz * step;
                double absZ = Math.Abs(zShift - hw);

                for (int iy = 0; iy < nyL; iy++)
                {
                    double y = minYL + iy * step;
                    double dWallYZ = SdRoundedBox2D(y - H * 0.5 - 4.0, absZ, H * 0.5 + 4.0, hw, rTongueW);
                    double wz = dWallYZ + rEdge;

                    int row2 = iy * nxL;
                    int row3 = iz * strideZ + row2;

                    for (int ix = 0; ix < nxL; ix++)
                    {
                        double x = minXL + ix * step;
                        int i2 = row2 + ix;

                        // 1. Sleek Wall Strap
                        double wx = x - (p.TPlate - rEdge);
                        double dWall3D = Math.Sqrt(Math.Max(wx, 0.0) * Math.Max(wx, 0.0) + Math.Max(wz, 0.0) * Math.Max(wz, 0.0))
                                       + Math.Min(Math.Max(wx, wz), 0.0) - rEdge;

                        // 2. Sleek Shelf Strap
                        double uX = Math.Max(0.0, Math.Min(1.0, x / L));
                        double tShelf = p.TPlate * (1.06 - 0.20 * uX);
                        double dShelfXZ = SdRoundedBox2D(x - L * 0.5 + 4.0, absZ, L * 0.5 + 4.0, hw, rTongueS);
                        double sy = (H - tShelf + rEdge) - y;
                        double sz = dShelfXZ + rEdge;
                        double dShelf3D = Math.Sqrt(Math.Max(sy, 0.0) * Math.Max(sy, 0.0) + Math.Max(sz, 0.0) * Math.Max(sz, 0.0))
                                        + Math.Min(Math.Max(sy, sz), 0.0) - rEdge;

                        double dFlanges = SMinCubic(dWall3D, dShelf3D, 7.5 * p.SizeScale);

                        // 3. 3D Tubular Bionic Ribs
                        double dArch = TubeDistFrom2D(cArchDsq[i2], absZ, cArchRxy[i2], cArchRz[i2]);
                        double dMid  = TubeDistFrom2D(cMidDsq[i2],  absZ, cMidRxy[i2],  cMidRz[i2]);
                        double dFork = TubeDistFrom2D(cForkDsq[i2], absZ, cForkRxy[i2], cForkRz[i2]);

                        double dBranches = SMinCubic(dArch, SMinCubic(dMid, dFork, kFork), kArch);
                        double dSolid = SMinCubic(dFlanges, dBranches, kRoot);

                        // Exact planar wall & shelf contact faces
                        dSolid = Math.Max(dSolid, Math.Max(-x, y - H));

                        // 4. Subtract 3 Wall Countersunk Screw Holes
                        if (x < p.TPlate + 14.0 && absZ < rWallHead + 1.5)
                        {
                            double coneStart = Math.Max(3.2, p.TPlate - (rWallHead - rWallShaft));
                            for (int s = 0; s < 3; s++)
                            {
                                double dy = y - wallY[s];
                                if (Math.Abs(dy) > rWallHead + 1.5) continue;
                                double r = Math.Sqrt(dy * dy + absZ * absZ);
                                double rProf = (x < coneStart) ? rWallShaft
                                    : ((x < p.TPlate + 0.1) ? (rWallShaft + (x - coneStart)) : (rWallHead + 0.4));
                                double dHole = Math.Max(r - rProf, x - (p.TPlate + 12.0));
                                dSolid = Math.Max(dSolid, -dHole);
                            }
                        }

                        // 5. Subtract 2 Shelf Countersunk Screw Holes
                        if (y > H - p.TPlate * 1.2 - 12.0 && absZ < rShelfHead + 1.5)
                        {
                            double depth = H - y;
                            for (int s = 0; s < 2; s++)
                            {
                                double dx = x - shelfX[s];
                                if (Math.Abs(dx) > rShelfHead + 1.5) continue;
                                double r = Math.Sqrt(dx * dx + absZ * absZ);
                                double uXs = Math.Max(0.0, Math.Min(1.0, shelfX[s] / L));
                                double tShHere = p.TPlate * (1.06 - 0.20 * uXs);
                                double coneStart = Math.Max(3.0, tShHere - (rShelfHead - rShelfShaft));
                                double rProf = (depth < coneStart) ? rShelfShaft
                                    : ((depth < tShHere + 0.1) ? (rShelfShaft + (depth - coneStart)) : (rShelfHead + 0.4));
                                double dHole = Math.Max(r - rProf, depth - (tShHere + 10.0));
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
