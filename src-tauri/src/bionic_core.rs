use rayon::prelude::*;
use serde::Deserialize;

pub const MAX_VOXELS: usize = 65_000_000;

#[derive(Debug, Clone, Copy)]
pub struct Vec3f {
    pub x: f32,
    pub y: f32,
    pub z: f32,
}

impl Vec3f {
    #[inline]
    pub fn new(x: f32, y: f32, z: f32) -> Self {
        Self { x, y, z }
    }

    #[inline]
    pub fn add(self, o: Self) -> Self {
        Self::new(self.x + o.x, self.y + o.y, self.z + o.z)
    }

    #[inline]
    pub fn sub(self, o: Self) -> Self {
        Self::new(self.x - o.x, self.y - o.y, self.z - o.z)
    }

    #[inline]
    pub fn scale(self, s: f32) -> Self {
        Self::new(self.x * s, self.y * s, self.z * s)
    }

    #[inline]
    pub fn cross(a: Self, b: Self) -> Self {
        Self::new(
            a.y * b.z - a.z * b.y,
            a.z * b.x - a.x * b.z,
            a.x * b.y - a.y * b.x,
        )
    }

    #[inline]
    pub fn length(self) -> f32 {
        (self.x * self.x + self.y * self.y + self.z * self.z).sqrt()
    }

    #[inline]
    pub fn normalized(self) -> Self {
        let l = self.length();
        if l > 1e-8 {
            Self::new(self.x / l, self.y / l, self.z / l)
        } else {
            Self::new(0.0, 0.0, 1.0)
        }
    }
}

#[inline]
fn clamp_f64(v: f64, lo: f64, hi: f64, fallback: f64) -> f64 {
    if !v.is_finite() {
        fallback
    } else if v < lo {
        lo
    } else if v > hi {
        hi
    } else {
        v
    }
}

fn default_depth() -> f64 { 300.0 }
fn default_load() -> f64 { 50.0 }
fn default_count() -> u32 { 2 }
fn default_beef() -> f64 { 1.0 }
fn default_wall_screw() -> f64 { 4.0 }
fn default_shelf_screw() -> f64 { 2.5 }

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BracketParams {
    #[serde(default = "default_depth")]
    pub shelf_depth_mm: f64,
    #[serde(default = "default_load")]
    pub target_load_kg: f64,
    #[serde(default = "default_count")]
    pub bracket_count: u32,
    #[serde(default = "default_beef")]
    pub beef_scale: f64,
    #[serde(default = "default_wall_screw")]
    pub wall_screw_d: f64,
    #[serde(default = "default_shelf_screw")]
    pub shelf_screw_d: f64,

    #[serde(default)]
    pub l: f64,
    #[serde(default)]
    pub h: f64,
    #[serde(default)]
    pub b: f64,
    #[serde(default)]
    pub b_flange: f64,
    #[serde(default)]
    pub offset_z: f64,
    #[serde(default)]
    pub t_plate: f64,
    #[serde(default)]
    pub load_scale: f64,
    #[serde(default)]
    pub size_scale: f64,
}

impl Default for BracketParams {
    fn default() -> Self {
        let mut p = Self {
            shelf_depth_mm: 300.0,
            target_load_kg: 50.0,
            bracket_count: 2,
            beef_scale: 1.0,
            wall_screw_d: 4.0,
            shelf_screw_d: 2.5,
            l: 0.0,
            h: 0.0,
            b: 0.0,
            b_flange: 0.0,
            offset_z: 0.0,
            t_plate: 0.0,
            load_scale: 0.0,
            size_scale: 0.0,
        };
        p.compute_adaptive();
        p
    }
}

impl BracketParams {
    pub fn compute_adaptive(&mut self) {
        self.shelf_depth_mm = clamp_f64(self.shelf_depth_mm, 120.0, 600.0, 300.0);
        self.target_load_kg = clamp_f64(self.target_load_kg, 1.0, 500.0, 50.0);
        self.bracket_count = self.bracket_count.clamp(2, 12);
        self.beef_scale = if self.beef_scale <= 0.0 {
            1.0
        } else {
            clamp_f64(self.beef_scale, 0.80, 1.35, 1.0)
        };
        self.wall_screw_d = clamp_f64(self.wall_screw_d, 2.5, 10.0, 4.0);
        self.shelf_screw_d = clamp_f64(self.shelf_screw_d, 2.0, 8.0, 2.5);

        self.l = self.shelf_depth_mm.round();
        self.h = (self.l * (205.0 / 300.0)).round();
        self.size_scale = self.l / 300.0;

        let moment_nm = ((self.target_load_kg + 3.0) * 9.81 / (self.bracket_count as f64))
            * 1.12
            * (self.shelf_depth_mm * 0.00055);
        self.load_scale =
            (moment_nm.max(6.0) / 48.0).powf(0.22).clamp(0.85, 1.45) * self.beef_scale;

        self.b = (30.0 * self.size_scale.powf(0.55) * self.load_scale.powf(0.45))
            .clamp(22.0, 44.0)
            .round();
        self.b_flange = (self.b + 20.0).max(50.0).round().max(48.0);
        self.offset_z = (self.b_flange * 0.5 - 10.0).max(14.0);
        self.t_plate = ((7.2 * self.size_scale.powf(0.50) * self.load_scale.powf(0.35))
            .clamp(6.0, 11.0)
            * 10.0)
            .round()
            / 10.0;
    }
}

pub struct Grid3D {
    pub data: Vec<f32>,
    pub nx: usize,
    pub ny: usize,
    pub nz: usize,
    pub min_x: f64,
    pub min_y: f64,
    pub min_z: f64,
    pub step: f64,
}

pub struct True3DBionicField {
    pub params: BracketParams,
    outer_poly: Vec<(f64, f64)>,
    win1_poly: Vec<(f64, f64)>,
    win2_poly: Vec<(f64, f64)>,
    win3_poly: Vec<(f64, f64)>,
}

impl True3DBionicField {
    pub fn new(mut pars: BracketParams) -> Self {
        pars.compute_adaptive();
        let sx = pars.l / 300.0;
        let sy = pars.h / 205.0;

        let arch_ctrl = [
            (256.0, 203.2),
            (234.0, 194.0),
            (204.0, 181.0),
            (174.0, 167.0),
            (142.0, 151.0),
            (112.0, 132.0),
            (86.0, 111.0),
            (65.0, 89.0),
            (48.0, 67.0),
            (36.0, 49.0),
            (24.0, 36.0),
            (1.8, 26.0),
        ];
        let mut outer_poly = vec![(1.8 * sx, 203.2 * sy)];
        outer_poly.extend(sample_catmull_rom(&arch_ctrl, false, 6, sx, sy));

        let win1_poly = sample_catmull_rom(
            &[
                (87.0, 153.0),
                (93.0, 168.0),
                (107.0, 183.5),
                (135.0, 188.5),
                (162.0, 188.0),
                (174.0, 182.0),
                (157.0, 172.0),
                (129.0, 159.0),
                (102.0, 149.0),
            ],
            true,
            6,
            sx,
            sy,
        );

        let win2_poly = sample_catmull_rom(
            &[
                (2.0, 153.0),
                (6.5, 167.0),
                (22.0, 178.0),
                (48.0, 184.5),
                (76.0, 186.0),
                (87.0, 178.5),
                (77.0, 162.0),
                (56.0, 145.0),
                (32.0, 131.0),
                (13.0, 127.5),
                (5.5, 139.0),
            ],
            true,
            6,
            sx,
            sy,
        );

        let win3_poly = sample_catmull_rom(
            &[
                (2.0, 72.0),
                (5.5, 88.0),
                (19.0, 102.0),
                (41.0, 116.0),
                (63.0, 128.0),
                (72.0, 125.0),
                (67.0, 114.0),
                (49.0, 94.0),
                (30.0, 72.0),
                (14.0, 56.0),
                (5.0, 59.0),
            ],
            true,
            6,
            sx,
            sy,
        );

        Self {
            params: pars,
            outer_poly,
            win1_poly,
            win2_poly,
            win3_poly,
        }
    }

    pub fn build_symmetric_3d_grid(&self, step: f64) -> Result<Grid3D, String> {
        if !step.is_finite() || step < 0.20 || step > 5.0 {
            return Err(format!(
                "Voxel step size ({step}) must be between 0.20 and 5.0 mm."
            ));
        }

        let p = &self.params;
        let l = p.l;
        let h = p.h;
        let b = p.b;
        let b_flange = p.b_flange;
        let hw_tip = b * 0.5;
        let hw_flange = b_flange * 0.5;
        let offset_z = p.offset_z;
        let sx = l / 300.0;
        let sy = h / 205.0;

        let min_x = -2.2_f64;
        let max_x = l + 2.2;
        let min_y = -2.2_f64;
        let max_y = h + 2.2;
        let min_z = -2.2_f64;
        let max_z = b_flange + 2.2;

        let nx = ((max_x - min_x) / step).ceil() as usize + 1;
        let ny = ((max_y - min_y) / step).ceil() as usize + 1;
        let nz = ((max_z - min_z) / step).ceil() as usize + 1;

        let n2d = nx
            .checked_mul(ny)
            .ok_or_else(|| "2D grid size overflow".to_string())?;
        let total_voxels = n2d
            .checked_mul(nz)
            .ok_or_else(|| "3D voxel grid size overflow".to_string())?;
        if total_voxels == 0 || total_voxels > MAX_VOXELS {
            return Err(format!(
                "Voxel grid ({total_voxels}) exceeds safe memory budget of {MAX_VOXELS} voxels."
            ));
        }

        // 1. Precompute 2D signed distance field of planar web + 3 windows
        let mut web2d = vec![0.0_f32; n2d];
        let mut dist_in_raw = vec![0.0_f32; n2d];
        let inv_sx = 1.0 / sx.max(0.35);

        web2d
            .par_chunks_mut(nx)
            .zip(dist_in_raw.par_chunks_mut(nx))
            .enumerate()
            .for_each(|(iy, (w_row, d_row))| {
                let y = min_y + (iy as f64) * step;
                for ix in 0..nx {
                    let x = min_x + (ix as f64) * step;
                    let d_out = signed_dist_polygon_2d(x, y, &self.outer_poly);
                    let mut d = d_out;
                    if d_out < 18.0 * sx {
                        let d1 = signed_dist_polygon_2d(x, y, &self.win1_poly);
                        let d2 = signed_dist_polygon_2d(x, y, &self.win2_poly);
                        let d3 = signed_dist_polygon_2d(x, y, &self.win3_poly);
                        d = d_out.max((-d1).max((-d2).max(-d3)));
                    }
                    w_row[ix] = d as f32;
                    d_row[ix] = if d < 0.0 { (-d * inv_sx) as f32 } else { 0.0 };
                }
            });

        // 1b. Two-pass separable 2D box blur (Gaussian approximation) eliminates medial Voronoi creases
        let mut dist_in_tmp = vec![0.0_f32; n2d];
        let mut dist_in_smooth = dist_in_raw;
        let blur_r = ((2.6 * sx / step).round() as isize).max(2);
        let blur_inv = 1.0_f32 / ((2 * blur_r + 1) as f32);

        for _pass in 0..2 {
            dist_in_tmp
                .par_chunks_mut(nx)
                .enumerate()
                .for_each(|(iy, out_row)| {
                    let in_row = &dist_in_smooth[iy * nx..(iy + 1) * nx];
                    for ix in 0..nx {
                        let mut sum = 0.0_f32;
                        for k in -blur_r..=blur_r {
                            let jx = (ix as isize + k).clamp(0, nx as isize - 1) as usize;
                            sum += in_row[jx];
                        }
                        out_row[ix] = sum * blur_inv;
                    }
                });

            dist_in_smooth
                .par_chunks_mut(nx)
                .enumerate()
                .for_each(|(iy, out_row)| {
                    for ix in 0..nx {
                        let mut sum = 0.0_f32;
                        for k in -blur_r..=blur_r {
                            let jy = (iy as isize + k).clamp(0, ny as isize - 1) as usize;
                            sum += dist_in_tmp[jy * nx + ix];
                        }
                        out_row[ix] = sum * blur_inv;
                    }
                });
        }

        // 2. Sculpted 3D fluted & tapered 50mm flange field parameters (v2.4 offset 3+3 holes, fixed absolute mm)
        let wall_pos = [
            (158.0 * sy, hw_flange - offset_z),
            (158.0 * sy, hw_flange + offset_z),
            (13.5 * sy, hw_flange),
        ];
        let shelf_pos = [
            (48.0 * sx, hw_flange - offset_z),
            (48.0 * sx, hw_flange + offset_z),
            (274.0 * sx, hw_flange),
        ];
        let r_wall_shaft = (p.wall_screw_d + 0.4) * 0.5;
        let r_wall_head = (p.wall_screw_d * 2.0 + 0.8) * 0.5;
        let r_shelf_shaft = (p.shelf_screw_d + 0.4) * 0.5;
        let r_shelf_head = (p.shelf_screw_d * 2.0 + 0.8) * 0.5;

        let r_edge = 2.2 * sx;
        let r_tongue_w = (hw_tip * 0.45).min((5.2 * sx).max(3.0));
        let r_tongue_s = (hw_tip * 0.50).min((6.2 * sx).max(3.5));
        let k_corner_xy = 7.0 * sx;
        let k_root = 11.5 * sx;
        let h_scale = sx.powf(0.55) * p.load_scale.powf(0.35);
        let h_flare_max = (offset_z - 5.6).min(hw_tip * 0.72).max(7.5);

        let mut data = vec![0.0_f32; total_voxels];
        let stride_z = n2d;

        data.par_chunks_mut(stride_z)
            .enumerate()
            .for_each(|(iz, slice)| {
                let z_shift = min_z + (iz as f64) * step;
                let abs_z = (z_shift - hw_flange).abs();

                for iy in 0..ny {
                    let y = min_y + (iy as f64) * step;
                    let hw_w = hw_tip + (hw_flange - hw_tip) * smoothstep01((y - 28.0 * sy) / (68.0 * sy));
                    let d_wall_yz =
                        sd_rounded_box_2d(y - h * 0.5 - 4.0, abs_z, h * 0.5 + 4.0, hw_tip, r_tongue_w);

                    let u_shelf = (-(((h - p.t_plate) - y).max(0.0) / (28.0 * sy)).powi(2)).exp();
                    let wall_h_weight = 0.50 + 0.50 * (y / h).clamp(0.0, 1.0);
                    let row2 = iy * nx;

                    for ix in 0..nx {
                        let x = min_x + (ix as f64) * step;
                        let i2 = row2 + ix;

                        // A. Tapered L-Flanges (50mm mounting zones smoothly tapering to 30mm tips)
                        let hw_s = hw_flange - (hw_flange - hw_tip) * smoothstep01((x - 76.0 * sx) / (155.0 * sx));
                        let d_wall_line = (x - p.t_plate).max(-y);
                        let d_shelf_line = ((h - p.t_plate) - y).max(x - l);

                        let d_wall_z = if y < r_tongue_w * 1.5 && x < p.t_plate + 12.0 {
                            d_wall_yz
                        } else {
                            abs_z - hw_w
                        };
                        let d_shelf_xz = sd_rounded_box_2d(
                            x - l * 0.5 + 4.0,
                            abs_z,
                            l * 0.5 + 4.0,
                            hw_tip,
                            r_tongue_s,
                        );
                        let d_shelf_z = if x > l - r_tongue_s * 1.5 && y > h - p.t_plate - 12.0 {
                            d_shelf_xz
                        } else {
                            abs_z - hw_s
                        };

                        let qw1 = d_wall_line + r_edge;
                        let qw2 = d_wall_z + r_edge;
                        let d_wall_3d = (qw1.max(0.0) * qw1.max(0.0)
                            + qw2.max(0.0) * qw2.max(0.0))
                        .sqrt()
                            + qw1.max(qw2).min(0.0)
                            - r_edge;

                        let qs1 = d_shelf_line + r_edge;
                        let qs2 = d_shelf_z + r_edge;
                        let d_shelf_3d = (qs1.max(0.0) * qs1.max(0.0)
                            + qs2.max(0.0) * qs2.max(0.0))
                        .sqrt()
                            + qs1.max(qs2).min(0.0)
                            - r_edge;

                        let d_flanges = smin_cubic(d_wall_3d, d_shelf_3d, k_corner_xy);

                        // B. Bionic Web: silky Gaussian-blurred longitudinal flutes + slim root blend
                        let d2 = web2d[i2] as f64;
                        let d_smooth = dist_in_smooth[i2] as f64;

                        let dr = (d_smooth - 3.8) / 3.4;
                        let ridge = 1.45 * (-dr * dr).exp();

                        let t_flute = ((d_smooth - 3.5) / 8.0).clamp(0.0, 1.0);
                        let flute = 1.35 * (t_flute * t_flute * (3.0 - 2.0 * t_flute));

                        let u_wall = (-((x - p.t_plate).max(0.0) / (26.0 * sx)).powi(2)).exp();
                        let flare = (u_wall * wall_h_weight).max(u_shelf);

                        let h_base = ((6.8 + ridge - flute * (1.0 - 0.55 * flare)) * h_scale)
                            .min(h_flare_max - 0.8);
                        let h_local = h_base + (h_flare_max - h_base) * flare;
                        let r_rim = (h_local * 0.90).min(6.8 * h_scale);

                        let qx = d2 + r_rim;
                        let qz = abs_z - (h_local - r_rim);
                        let d_web_3d = (qx.max(0.0) * qx.max(0.0) + qz.max(0.0) * qz.max(0.0))
                            .sqrt()
                            + qx.max(qz).min(0.0)
                            - r_rim;

                        // C. Seamless G2-smooth root transition
                        let mut d_solid = smin_cubic(d_flanges, d_web_3d, k_root);

                        // D. Guarantee 100% planar X=0, Y=H & strict Z in [0, BFlange]
                        d_solid = d_solid.max((-x).max((y - h).max(abs_z - hw_flange)));

                        // E. Subtract 3 unobstructed Wall Countersunk Holes (2 upper offset +-offsetZ + 1 lower centered)
                        if x < p.t_plate + 22.0 {
                            let cone_start = (p.t_plate - (r_wall_head - r_wall_shaft)).max(1.8);
                            for &(wy, wz) in &wall_pos {
                                let dy = y - wy;
                                if dy.abs() > r_wall_head + 1.5 {
                                    continue;
                                }
                                let dz = z_shift - wz;
                                if dz.abs() > r_wall_head + 1.5 {
                                    continue;
                                }
                                let r = (dy * dy + dz * dz).sqrt();
                                let r_prof = if x < cone_start {
                                    r_wall_shaft
                                } else if x < p.t_plate + 0.1 {
                                    r_wall_shaft + (x - cone_start)
                                } else {
                                    r_wall_head + 0.4
                                };
                                let d_hole = (r - r_prof).max(x - (p.t_plate + 20.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }

                        // F. Subtract 3 unobstructed Shelf Countersunk Holes (2 rear offset +-offsetZ + 1 front tip centered)
                        if y > h - p.t_plate - 20.0 {
                            let depth = h - y;
                            let cone_start = (p.t_plate - (r_shelf_head - r_shelf_shaft)).max(1.8);
                            for &(sx_hole, sz_hole) in &shelf_pos {
                                let dx = x - sx_hole;
                                if dx.abs() > r_shelf_head + 1.5 {
                                    continue;
                                }
                                let dz = z_shift - sz_hole;
                                if dz.abs() > r_shelf_head + 1.5 {
                                    continue;
                                }
                                let r = (dx * dx + dz * dz).sqrt();
                                let r_prof = if depth < cone_start {
                                    r_shelf_shaft
                                } else if depth < p.t_plate + 0.1 {
                                    r_shelf_shaft + (depth - cone_start)
                                } else {
                                    r_shelf_head + 0.4
                                };
                                let d_hole = (r - r_prof).max(depth - (p.t_plate + 18.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }

                        slice[i2] = d_solid as f32;
                    }
                }
            });

        Ok(Grid3D {
            data,
            nx,
            ny,
            nz,
            min_x,
            min_y,
            min_z,
            step,
        })
    }
}

fn eval_centripetal_cr(
    p0: (f64, f64),
    p1: (f64, f64),
    p2: (f64, f64),
    p3: (f64, f64),
    t: f64,
) -> (f64, f64) {
    let dist_sqrt = |a: (f64, f64), b: (f64, f64)| -> f64 {
        ((b.0 - a.0).powi(2) + (b.1 - a.1).powi(2))
            .sqrt()
            .sqrt()
            .max(1e-4)
    };
    let d01 = dist_sqrt(p0, p1);
    let d12 = dist_sqrt(p1, p2);
    let d23 = dist_sqrt(p2, p3);
    let t0 = 0.0;
    let t1 = t0 + d01;
    let t2 = t1 + d12;
    let t3 = t2 + d23;
    let u = t1 + t * d12;

    let lerp = |a: (f64, f64), b: (f64, f64), ta: f64, tb: f64| -> (f64, f64) {
        let f = (u - ta) / (tb - ta);
        (a.0 + (b.0 - a.0) * f, a.1 + (b.1 - a.1) * f)
    };
    let a1 = lerp(p0, p1, t0, t1);
    let a2 = lerp(p1, p2, t1, t2);
    let a3 = lerp(p2, p3, t2, t3);
    let b1 = lerp(a1, a2, t0, t2);
    let b2 = lerp(a2, a3, t1, t3);
    lerp(b1, b2, t1, t2)
}

fn sample_catmull_rom(
    pts: &[(f64, f64)],
    closed: bool,
    samples_per_seg: usize,
    sx: f64,
    sy: f64,
) -> Vec<(f64, f64)> {
    let n = pts.len();
    let spts: Vec<(f64, f64)> = pts.iter().map(|&(x, y)| (x * sx, y * sy)).collect();
    let mut out = Vec::with_capacity(n * samples_per_seg + 2);

    if closed {
        for i in 0..n {
            let p0 = spts[(i + n - 1) % n];
            let p1 = spts[i];
            let p2 = spts[(i + 1) % n];
            let p3 = spts[(i + 2) % n];
            for k in 0..samples_per_seg {
                out.push(eval_centripetal_cr(
                    p0,
                    p1,
                    p2,
                    p3,
                    (k as f64) / (samples_per_seg as f64),
                ));
            }
        }
    } else {
        for i in 0..n - 1 {
            let p0 = if i == 0 {
                (2.0 * spts[0].0 - spts[1].0, 2.0 * spts[0].1 - spts[1].1)
            } else {
                spts[i - 1]
            };
            let p1 = spts[i];
            let p2 = spts[i + 1];
            let p3 = if i + 2 < n {
                spts[i + 2]
            } else {
                (
                    2.0 * spts[n - 1].0 - spts[n - 2].0,
                    2.0 * spts[n - 1].1 - spts[n - 2].1,
                )
            };
            for k in 0..samples_per_seg {
                out.push(eval_centripetal_cr(
                    p0,
                    p1,
                    p2,
                    p3,
                    (k as f64) / (samples_per_seg as f64),
                ));
            }
        }
        out.push(spts[n - 1]);
    }
    out
}

fn signed_dist_polygon_2d(px: f64, py: f64, poly: &[(f64, f64)]) -> f64 {
    let n = poly.len();
    let mut d2 = 1e18_f64;
    let mut s = 1.0_f64;
    let mut j = n - 1;
    for i in 0..n {
        let (ax, ay) = poly[j];
        let (bx, by) = poly[i];
        let ex = bx - ax;
        let ey = by - ay;
        let wx = px - ax;
        let wy = py - ay;
        let ee = ex * ex + ey * ey;
        let t = if ee > 1e-12 {
            ((wx * ex + wy * ey) / ee).clamp(0.0, 1.0)
        } else {
            0.0
        };
        let dx = wx - ex * t;
        let dy = wy - ey * t;
        let sq = dx * dx + dy * dy;
        if sq < d2 {
            d2 = sq;
        }
        let c1 = ay <= py;
        let c2 = by > py;
        let c3 = ex * wy > ey * wx;
        if (c1 && c2 && c3) || (!c1 && !c2 && !c3) {
            s = -s;
        }
        j = i;
    }
    s * d2.sqrt()
}

#[inline]
fn smoothstep01(t: f64) -> f64 {
    let u = t.clamp(0.0, 1.0);
    u * u * (3.0 - 2.0 * u)
}

#[inline]
fn smin_cubic(a: f64, b: f64, k: f64) -> f64 {
    if k <= 1e-6 {
        return a.min(b);
    }
    let h = (k - (a - b).abs()).max(0.0) / k;
    a.min(b) - h * h * h * k * (1.0 / 6.0)
}

#[inline]
fn sd_rounded_box_2d(u: f64, v: f64, hu: f64, hv: f64, r: f64) -> f64 {
    let qu = u.abs() - (hu - r);
    let qv = v.abs() - (hv - r);
    let out_d = (qu.max(0.0) * qu.max(0.0) + qv.max(0.0) * qv.max(0.0)).sqrt();
    let in_d = qu.max(qv).min(0.0);
    out_d + in_d - r
}
