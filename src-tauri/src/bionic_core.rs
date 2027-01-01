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
fn default_design_type() -> String { "bionic".to_string() }
fn default_screw_head() -> String { "countersink".to_string() }
fn default_export_orient() -> String { "upright".to_string() }
fn default_slicer_profile() -> String { "universal".to_string() }
fn default_support_interface_mode() -> String { "standard".to_string() }

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BracketParams {
    #[serde(default = "default_depth")]
    pub shelf_depth_mm: f64,
    #[serde(default = "default_load")]
    pub target_load_kg: f64,
    #[serde(default = "default_count")]
    pub bracket_count: u32,
    #[serde(default)]
    pub beef_scale: f64,
    #[serde(default)]
    pub mirror_z: bool,
    #[serde(default = "default_design_type")]
    pub design_type: String,
    #[serde(default = "default_wall_screw")]
    pub wall_screw_d: f64,
    #[serde(default = "default_shelf_screw")]
    pub shelf_screw_d: f64,
    #[serde(default = "default_screw_head")]
    pub screw_head: String,
    #[serde(default = "default_export_orient")]
    pub export_orient: String,
    #[serde(default = "default_slicer_profile")]
    pub slicer_profile: String,
    #[serde(default = "default_support_interface_mode")]
    pub support_interface_mode: String,
    #[serde(default)]
    pub slicer_walls: Option<u32>,
    #[serde(default)]
    pub slicer_infill_pct: Option<u32>,
    #[serde(default)]
    pub slicer_infill_pattern: Option<String>,
    #[serde(default)]
    pub slicer_layer_height_mm: Option<f64>,
    #[serde(default)]
    pub slicer_line_width_mm: Option<f64>,
    #[serde(default)]
    pub slicer_top_bot_layers: Option<u32>,

    #[serde(default)]
    pub l: f64,
    #[serde(default)]
    pub h: f64,
    #[serde(default)]
    pub b: f64,
    #[serde(default)]
    pub b_flange: f64,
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
            mirror_z: false,
            design_type: default_design_type(),
            wall_screw_d: 4.0,
            shelf_screw_d: 2.5,
            screw_head: default_screw_head(),
            export_orient: default_export_orient(),
            slicer_profile: default_slicer_profile(),
            support_interface_mode: default_support_interface_mode(),
            slicer_walls: None,
            slicer_infill_pct: None,
            slicer_infill_pattern: None,
            slicer_layer_height_mm: None,
            slicer_line_width_mm: None,
            slicer_top_bot_layers: None,
            l: 0.0,
            h: 0.0,
            b: 0.0,
            b_flange: 0.0,
            t_plate: 0.0,
            load_scale: 0.0,
            size_scale: 0.0,
        };
        p.compute_adaptive();
        p
    }
}

impl BracketParams {
    pub fn is_bionic_sym(&self) -> bool {
        self.design_type.trim().eq_ignore_ascii_case("bionic_sym")
    }

    pub fn is_topology(&self) -> bool {
        self.design_type.trim().eq_ignore_ascii_case("topology")
    }

    pub fn is_compact(&self) -> bool {
        self.design_type.trim().eq_ignore_ascii_case("compact")
    }

    pub fn is_genarch(&self) -> bool {
        self.design_type.trim().eq_ignore_ascii_case("genarch")
    }

    pub fn is_brace(&self) -> bool {
        self.design_type.trim().eq_ignore_ascii_case("brace")
    }

    pub fn is_truss(&self) -> bool {
        self.design_type.trim().eq_ignore_ascii_case("truss")
    }

    pub fn is_tough(&self) -> bool {
        self.design_type.trim().eq_ignore_ascii_case("tough")
    }

    pub fn is_ttruss(&self) -> bool {
        self.design_type.trim().eq_ignore_ascii_case("ttruss")
    }

    pub fn is_flat_washer(&self) -> bool {
        self.screw_head.trim().eq_ignore_ascii_case("flat_washer")
    }

    pub fn is_export_upright(&self) -> bool {
        self.export_orient.trim().eq_ignore_ascii_case("upright")
    }

    pub fn is_export_tilted45(&self) -> bool {
        self.export_orient.trim().eq_ignore_ascii_case("tilted45")
    }

    pub fn is_support_free_flat(&self) -> bool {
        self.is_brace() || self.is_tough()
    }

    pub fn compute_adaptive(&mut self) {
        self.shelf_depth_mm = clamp_f64(self.shelf_depth_mm, 100.0, 600.0, 300.0);
        self.target_load_kg = clamp_f64(self.target_load_kg, 0.5, 30000.0, 50.0);
        self.bracket_count = self.bracket_count.clamp(2, 12);
        self.beef_scale = if self.beef_scale <= 0.0 {
            1.0
        } else {
            clamp_f64(self.beef_scale, 0.80, 1.35, 1.0)
        };
        self.wall_screw_d = clamp_f64(self.wall_screw_d, 2.5, 10.0, 4.0);
        self.shelf_screw_d = clamp_f64(self.shelf_screw_d, 2.0, 8.0, 2.5);

        self.l = self.shelf_depth_mm.round();
        self.size_scale = self.l / 300.0;

        let moment_nm = ((self.target_load_kg + 3.0) * 9.81 / (self.bracket_count as f64))
            * 1.12
            * (self.shelf_depth_mm * 0.00055);
        self.load_scale =
            (moment_nm.max(6.0) / 48.0).powf(0.22).clamp(0.85, 1.45) * self.beef_scale;

        if self.is_compact() {
            self.h = self.l;
            self.b = (30.0 * self.size_scale.powf(0.55) * self.load_scale.powf(0.45))
                .clamp(22.0, 44.0)
                .round();
            let bf_raw = 40.0 * (self.l / 125.0).powf(0.35) * self.load_scale.powf(0.25);
            self.b_flange = bf_raw.round().max(42.0);
            self.t_plate = ((5.2 * (self.l / 125.0).powf(0.42) * self.load_scale.powf(0.30))
                .clamp(5.0, 10.5)
                * 10.0)
                .round()
                / 10.0;
        } else if self.is_genarch() {
            self.h = (self.l * (128.0 / 105.0)).round();
            self.b = (30.0 * self.size_scale.powf(0.55) * self.load_scale.powf(0.45))
                .clamp(22.0, 44.0)
                .round();
            let bf_raw = 45.6 * (self.l / 105.0).powf(0.35) * self.load_scale.powf(0.25);
            self.b_flange = bf_raw.round().max(44.0);
            self.t_plate = ((5.5 * (self.l / 105.0).powf(0.42) * self.load_scale.powf(0.30))
                .clamp(5.0, 10.5)
                * 10.0)
                .round()
                / 10.0;
        } else if self.is_brace() {
            self.h = self.l;
            self.b = (30.0 * self.size_scale.powf(0.55) * self.load_scale.powf(0.45))
                .clamp(22.0, 44.0)
                .round();
            let bf_raw = 40.0 * (self.l / 240.0).powf(0.55) * self.load_scale.powf(0.25);
            self.b_flange = bf_raw.round().clamp(28.0, 54.0);
            self.t_plate = ((24.0 * (self.l / 240.0).powf(0.65) * self.load_scale.powf(0.22))
                .clamp(12.0, 28.0)
                * 10.0)
                .round()
                / 10.0;
        } else if self.is_truss() {
            self.h = (self.l * (175.5 / 170.0)).round();
            self.b = (28.0 * self.size_scale.powf(0.50) * self.load_scale.powf(0.40))
                .clamp(22.0, 44.0)
                .round();
            let bf_raw = 30.0 * (self.l / 170.0).powf(0.45) * self.load_scale.powf(0.25);
            self.b_flange = bf_raw.round().clamp(26.0, 44.0);
            self.t_plate = ((5.5 * (self.l / 170.0).powf(0.42) * self.load_scale.powf(0.28))
                .clamp(5.0, 9.5)
                * 10.0)
                .round()
                / 10.0;
        } else if self.is_tough() {
            self.h = self.l;
            let bf_raw = 40.0 * (self.l / 200.0).powf(0.55) * self.load_scale.powf(0.22);
            self.b_flange = bf_raw.round().clamp(26.0, 56.0);
            self.b = self.b_flange;
            self.t_plate = ((16.0 * (self.l / 200.0).powf(0.60) * self.load_scale.powf(0.22))
                .clamp(9.0, 24.0)
                * 10.0)
                .round()
                / 10.0;
        } else if self.is_ttruss() {
            self.h = (self.l * (193.56 / 240.0)).round();
            let bf_raw = 40.0 * (self.l / 240.0).powf(0.70) * self.load_scale.powf(0.20);
            self.b_flange = bf_raw.round().clamp(26.0, 52.0);
            self.b = (10.0 * (self.l / 240.0).powf(0.45) * self.load_scale.powf(0.30))
                .clamp(7.0, 16.0)
                .round();
            self.t_plate = ((9.25 * (self.l / 240.0).powf(0.55) * self.load_scale.powf(0.25))
                .clamp(6.0, 14.0)
                * 10.0)
                .round()
                / 10.0;
        } else if self.is_topology() {
            self.h = (self.l * 0.75).round();
            self.b = (30.0 * self.size_scale.powf(0.55) * self.load_scale.powf(0.45))
                .clamp(22.0, 44.0)
                .round();
            let bf_raw = 40.0 * (self.l / 200.0).powf(0.45) * self.load_scale.powf(0.30);
            self.b_flange = bf_raw.round().max(42.0);
            self.t_plate = ((5.4 * (self.l / 200.0).powf(0.48) * self.load_scale.powf(0.35))
                .clamp(5.5, 11.0)
                * 10.0)
                .round()
                / 10.0;
        } else if self.is_bionic_sym() {
            self.h = (self.l * (205.0 / 300.0)).round();
            self.b = (30.0 * self.size_scale.powf(0.55) * self.load_scale.powf(0.45))
                .clamp(22.0, 44.0)
                .round();
            self.b_flange = (self.b + 20.0).max(48.0).round().max(48.0);
            self.t_plate = ((7.2 * self.size_scale.powf(0.50) * self.load_scale.powf(0.35))
                .clamp(6.0, 11.0)
                * 10.0)
                .round()
                / 10.0;
        } else {
            self.h = (self.l * (205.0 / 300.0)).round();
            self.b = (30.0 * self.size_scale.powf(0.55) * self.load_scale.powf(0.45))
                .clamp(22.0, 44.0)
                .round();
            self.b_flange = (self.b + 12.0).max(42.0).round().max(40.0);
            self.t_plate = ((7.2 * self.size_scale.powf(0.50) * self.load_scale.powf(0.35))
                .clamp(6.0, 11.0)
                * 10.0)
                .round()
                / 10.0;
        }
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
            (34.0, 46.0),
            (20.0, 28.0),
            (1.8, 18.0),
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

        if self.params.is_compact() {
            return self.build_compact_grid(step);
        }
        if self.params.is_genarch() {
            return self.build_genarch_grid(step);
        }
        if self.params.is_brace() {
            return self.build_brace_grid(step);
        }
        if self.params.is_truss() {
            return self.build_truss_grid(step);
        }
        if self.params.is_tough() {
            return self.build_tough_grid(step);
        }
        if self.params.is_ttruss() {
            return self.build_ttruss_grid(step);
        }
        if self.params.is_topology() {
            return self.build_topology_grid(step);
        }

        let p = &self.params;
        let l = p.l;
        let h = p.h;
        let b_flange = p.b_flange;
        let mirror_z = p.mirror_z;
        let hw_flange = b_flange * 0.5;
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

        // 2. Asymmetric Offset (A) or Symmetrical Centered (B) 3D Bionic Web + Planar Inner Flanges
        let is_bionic_sym = p.is_bionic_sym();
        let r_edge = 2.2 * sx;
        let r_tongue_w = (hw_flange * 0.35).min((6.0 * sx).max(3.5));
        let r_tongue_s = (hw_flange * 0.38).min((6.8 * sx).max(4.0));
        let k_corner_xy = 4.2 * sx;
        let k_root = (3.8 * sx).clamp(2.8, 4.5);
        let h_scale = sx.powf(0.55) * p.load_scale.powf(0.35);

        let z_web = if is_bionic_sym {
            hw_flange
        } else {
            (hw_flange - 2.0).min((10.2 * h_scale).max(9.2))
        };
        let h_flare_max = if is_bionic_sym {
            (hw_flange - 9.0).min(9.4 * h_scale).max(7.2)
        } else {
            (z_web - 0.8).min(9.4 * h_scale).max(7.2)
        };
        let z_hole = (z_web + h_flare_max + 10.5).max(b_flange - 10.5);

        let r_wall_shaft = (p.wall_screw_d + 0.4) * 0.5;
        let r_wall_head = (p.wall_screw_d * 2.0 + 0.8) * 0.5;
        let r_shelf_shaft = (p.shelf_screw_d + 0.4) * 0.5;
        let r_shelf_head = (p.shelf_screw_d * 2.0 + 0.8) * 0.5;
        let is_flat_washer = p.is_flat_washer();
        let r_wall_outer = if is_flat_washer { (r_wall_head * 1.18).max(r_wall_shaft * 2.55) } else { r_wall_head };
        let r_shelf_outer = if is_flat_washer { (r_shelf_head * 1.18).max(r_shelf_shaft * 2.55) } else { r_shelf_head };

        let z_off_w = (15.0 * (b_flange / 50.0)).max(12.5).min(hw_flange - r_wall_outer - 2.0);
        let z_off_s = (15.0 * (b_flange / 50.0)).max(12.5).min(hw_flange - r_shelf_outer - 2.0);
        let wall_pos: [(f64, f64); 3] = if is_bionic_sym {
            [
                (158.0 * sy, hw_flange - z_off_w),
                (158.0 * sy, hw_flange + z_off_w),
                (13.5 * sy, hw_flange),
            ]
        } else {
            [
                (166.0 * sy, z_hole),
                (108.0 * sy, z_hole),
                (18.0 * sy, z_hole),
            ]
        };
        let shelf_pos: Vec<(f64, f64)> = if is_bionic_sym {
            vec![
                (48.0 * sx, hw_flange - z_off_s),
                (48.0 * sx, hw_flange + z_off_s),
                (274.0 * sx, hw_flange),
            ]
        } else {
            vec![(52.0 * sx, z_hole), (274.0 * sx, hw_flange)]
        };

        let mut data = vec![0.0_f32; total_voxels];
        let stride_z = n2d;

        data.par_chunks_mut(stride_z)
            .enumerate()
            .for_each(|(iz, slice)| {
                let z_shift = min_z + (iz as f64) * step;
                let z_local = if mirror_z { b_flange - z_shift } else { z_shift };
                let abs_z_flange = (z_local - hw_flange).abs();
                let abs_z_web = (z_local - z_web).abs();

                for iy in 0..ny {
                    let y = min_y + (iy as f64) * step;
                    let d_wall_yz = sd_rounded_box_2d(
                        y - h * 0.5 - 4.0,
                        abs_z_flange,
                        h * 0.5 + 4.0,
                        hw_flange,
                        r_tongue_w,
                    );

                    let u_shelf = (-(((h - p.t_plate) - y).max(0.0) / (12.0 * sy)).powi(2)).exp();
                    let wall_h_weight = 0.55 + 0.45 * (y / h).clamp(0.0, 1.0);
                    let row2 = iy * nx;

                    for ix in 0..nx {
                        let x = min_x + (ix as f64) * step;
                        let i2 = row2 + ix;

                        // A. Full-width rounded L-Flanges
                        let d_wall_line = (x - p.t_plate).max(-y);
                        let d_shelf_line = ((h - p.t_plate) - y).max(x - l);
                        let d_flange_xy = smin_cubic(d_wall_line, d_shelf_line, k_corner_xy);

                        let d_shelf_xz = sd_rounded_box_2d(
                            x - l * 0.5 + 4.0,
                            abs_z_flange,
                            l * 0.5 + 4.0,
                            hw_flange,
                            r_tongue_s,
                        );
                        let d_z_profile = if y < r_tongue_w * 1.5 && x < p.t_plate + 12.0 {
                            d_wall_yz
                        } else if x > l - r_tongue_s * 1.5 && y > h - p.t_plate - 12.0 {
                            d_shelf_xz
                        } else {
                            abs_z_flange - hw_flange
                        };

                        let qf1 = d_flange_xy + r_edge;
                        let qf2 = d_z_profile + r_edge;
                        let d_flanges = (qf1.max(0.0) * qf1.max(0.0) + qf2.max(0.0) * qf2.max(0.0))
                            .sqrt()
                            + qf1.max(qf2).min(0.0)
                            - r_edge;

                        // B. Offset Bionic Web centered at z_web
                        let d2 = web2d[i2] as f64;
                        let d_smooth = dist_in_smooth[i2] as f64;

                        let dr = (d_smooth - 3.8) / 3.4;
                        let ridge = 1.45 * (-dr * dr).exp();

                        let t_flute = ((d_smooth - 3.5) / 8.0).clamp(0.0, 1.0);
                        let flute = 1.35 * (t_flute * t_flute * (3.0 - 2.0 * t_flute));

                        let u_wall = (-((x - p.t_plate).max(0.0) / (12.0 * sx)).powi(2)).exp();
                        let flare = (u_wall * wall_h_weight).max(u_shelf);

                        let h_base = ((6.8 + ridge - flute * (1.0 - 0.55 * flare)) * h_scale)
                            .min(h_flare_max - 0.6);
                        let h_local = h_base + (h_flare_max - h_base) * flare;
                        let r_rim = (h_local * 0.90).min(6.8 * h_scale);

                        let qx = d2 + r_rim;
                        let qz = abs_z_web - (h_local - r_rim);
                        let d_web_3d = (qx.max(0.0) * qx.max(0.0) + qz.max(0.0) * qz.max(0.0))
                            .sqrt()
                            + qx.max(qz).min(0.0)
                            - r_rim;

                        // C. Seamless G2-smooth root transition
                        let mut d_solid = smin_cubic(d_flanges, d_web_3d, k_root);

                        // D. Guarantee 100% planar X=0, Y=H & strict Z in [0, BFlange]
                        d_solid = d_solid.max((-x).max((y - h).max(abs_z_flange - hw_flange)));

                        // E. Subtract 3 unobstructed Wall Holes on the free side strip (Y = 166, 108, 18)
                        if x < p.t_plate + 22.0 {
                            for &(wy, wz) in &wall_pos {
                                let dy = y - wy;
                                if dy.abs() > r_wall_outer + 1.5 {
                                    continue;
                                }
                                let dz = z_local - wz;
                                if dz.abs() > r_wall_outer + 1.5 {
                                    continue;
                                }
                                let r = (dy * dy + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(x, p.t_plate, r_wall_shaft, r_wall_head, is_flat_washer);
                                let d_hole = (r - r_prof).max(x - (p.t_plate + 20.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }

                        // F. Subtract 2 unobstructed Shelf Holes
                        if y > h - p.t_plate - 20.0 {
                            let depth = h - y;
                            for &(sx_hole, sz_hole) in &shelf_pos {
                                let dx = x - sx_hole;
                                if dx.abs() > r_shelf_outer + 1.5 {
                                    continue;
                                }
                                let dz = z_local - sz_hole;
                                if dz.abs() > r_shelf_outer + 1.5 {
                                    continue;
                                }
                                let r = (dx * dx + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(depth, p.t_plate, r_shelf_shaft, r_shelf_head, is_flat_washer);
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

    fn build_topology_grid(&self, step: f64) -> Result<Grid3D, String> {
        let p = &self.params;
        let l = p.l;
        let h = p.h;
        let b_flange = p.b_flange;
        let mirror_z = p.mirror_z;
        let hw_flange = b_flange * 0.5;
        let sx = l / 200.0;
        let sy = h / 150.0;
        let sz = hw_flange / 20.0;
        let r_scale = sx.powf(0.62) * p.load_scale.powf(0.35);
        let r_clear_req = (p.wall_screw_d.max(p.shelf_screw_d) * 0.9 + 3.4).max(7.6);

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

        let k_node = 5.0 * sx;
        let k_sym = 5.5 * r_scale;
        let k_root = 6.2 * sx;
        let k_corner_xy = 5.0 * sx;
        let r_edge = (p.t_plate * 0.34).min(1.8 * sx);
        let r_tongue_w = (hw_flange * 0.40).min((7.5 * sx).max(4.5));
        let r_tongue_s = (hw_flange * 0.42).min((8.5 * sx).max(5.0));

        let segs: Vec<TopoSeg> = TOPO_RAW_SEGS
            .iter()
            .enumerate()
            .map(|(idx, s)| {
                let ra = s[3] * r_scale;
                let rb = s[7] * r_scale;
                let az_raw = s[2] * sz;
                let bz_raw = s[6] * sz;
                let az = if s[2] >= 12.2 {
                    az_raw.max(r_clear_req + ra * 0.95).min(hw_flange - ra - 0.25)
                } else {
                    az_raw
                };
                let bz = if s[6] >= 12.2 {
                    bz_raw.max(r_clear_req + rb * 0.95).min(hw_flange - rb - 0.25)
                } else {
                    bz_raw
                };
                let ax = s[0] * sx;
                let ay = s[1] * sy;
                let bx = s[4] * sx;
                let by = s[5] * sy;
                let pad = ra.max(rb) + k_node + k_root + 2.0;
                let grp = if idx < 7 {
                    0
                } else if idx < 10 {
                    2
                } else {
                    3 + (idx - 10)
                };
                TopoSeg {
                    grp,
                    ax,
                    ay,
                    az,
                    ra,
                    bx,
                    by,
                    bz,
                    rb,
                    min_x: ax.min(bx) - pad,
                    max_x: ax.max(bx) + pad,
                    min_y: ay.min(by) - pad,
                    max_y: ay.max(by) + pad,
                }
            })
            .collect();

        let g_ax = 4.5 * sx;
        let g_ay = 114.0 * sy;
        let g_bx = 44.0 * sx;
        let g_by = 146.0 * sy;
        let g_len = ((g_bx - g_ax).powi(2) + (g_by - g_ay).powi(2))
            .sqrt()
            .max(1.0);
        let g_inv_len2 = 1.0 / (g_len * g_len);
        let g_nx = (g_by - g_ay) / g_len;
        let g_ny = -(g_bx - g_ax) / g_len;
        let h_gusset_max = 3.0 * r_scale;
        let z_gusset = (12.2 * sz)
            .max(r_clear_req + h_gusset_max * 0.92)
            .min(hw_flange - h_gusset_max - 0.3);
        let g_pad = k_node + k_root + 4.0;

        let mut flange_xy = vec![0.0_f32; n2d];
        let mut seg_mask = vec![0_u16; n2d];
        flange_xy
            .par_chunks_mut(nx)
            .zip(seg_mask.par_chunks_mut(nx))
            .enumerate()
            .for_each(|(iy, (f_row, m_row))| {
                let y = min_y + (iy as f64) * step;
                let in_corner_y = y >= g_ay - g_pad;
                for ix in 0..nx {
                    let x = min_x + (ix as f64) * step;
                    let d_wall_line = (x - p.t_plate).max(-y);
                    let d_shelf_line = ((h - p.t_plate) - y).max(x - l);
                    f_row[ix] = smin_cubic(d_wall_line, d_shelf_line, k_corner_xy) as f32;

                    let mut mask = if in_corner_y && x <= g_bx + g_pad {
                        1_u16 << 13
                    } else {
                        0_u16
                    };
                    for (s_idx, g) in segs.iter().enumerate() {
                        if x >= g.min_x && x <= g.max_x && y >= g.min_y && y <= g.max_y {
                            mask |= 1_u16 << s_idx;
                        }
                    }
                    m_row[ix] = mask;
                }
            });

        let wall_y = [h - (25.0 * sy).max(22.0), (20.0 * sy).max(18.0)];
        let shelf_x = [(25.0 * sx).max(22.0), l - (20.0 * sx).max(18.0)];
        let r_wall_shaft = (p.wall_screw_d + 0.4) * 0.5;
        let r_wall_head = (p.wall_screw_d * 2.0 + 0.8) * 0.5;
        let r_shelf_shaft = (p.shelf_screw_d + 0.4) * 0.5;
        let r_shelf_head = (p.shelf_screw_d * 2.0 + 0.8) * 0.5;
        let is_flat_washer = p.is_flat_washer();
        let r_wall_outer = if is_flat_washer { (r_wall_head * 1.18).max(r_wall_shaft * 2.55) } else { r_wall_head };
        let r_shelf_outer = if is_flat_washer { (r_shelf_head * 1.18).max(r_shelf_shaft * 2.55) } else { r_shelf_head };

        let mut data = vec![0.0_f32; total_voxels];
        data.par_chunks_mut(n2d)
            .enumerate()
            .for_each(|(iz, slice)| {
                let z_shift = min_z + (iz as f64) * step;
                let z_local = if mirror_z { b_flange - z_shift } else { z_shift };
                let abs_z_flange = (z_local - hw_flange).abs();

                for iy in 0..ny {
                    let y = min_y + (iy as f64) * step;
                    let d_wall_yz = sd_rounded_box_2d(
                        y - h * 0.5 - 4.0,
                        abs_z_flange,
                        h * 0.5 + 4.0,
                        hw_flange,
                        r_tongue_w,
                    );
                    let row2 = iy * nx;

                    for ix in 0..nx {
                        let x = min_x + (ix as f64) * step;
                        let i2 = row2 + ix;

                        let d_flange_xy = flange_xy[i2] as f64;
                        let d_shelf_xz = sd_rounded_box_2d(
                            x - l * 0.5 + 4.0,
                            abs_z_flange,
                            l * 0.5 + 4.0,
                            hw_flange,
                            r_tongue_s,
                        );
                        let d_z_profile = if y < r_tongue_w * 1.5 && x < p.t_plate + 12.0 {
                            d_wall_yz
                        } else if x > l - r_tongue_s * 1.5 && y > h - p.t_plate - 12.0 {
                            d_shelf_xz
                        } else {
                            abs_z_flange - hw_flange
                        };

                        let qf1 = d_flange_xy + r_edge;
                        let qf2 = d_z_profile + r_edge;
                        let d_flanges = (qf1.max(0.0) * qf1.max(0.0)
                            + qf2.max(0.0) * qf2.max(0.0))
                        .sqrt()
                            + qf1.max(qf2).min(0.0)
                            - r_edge;

                        let mask = seg_mask[i2];
                        let mut d_solid = d_flanges;
                        if mask != 0 {
                            let mut g0p = 1e6_f64;
                            let mut g0m = 1e6_f64;
                            let mut g1 = 1e6_f64;
                            let mut g2 = 1e6_f64;
                            let mut g3 = 1e6_f64;
                            let mut g4 = 1e6_f64;
                            let mut g5 = 1e6_f64;

                            if (mask & (1_u16 << 13)) != 0 {
                                let t_hyp = (((x - g_ax) * (g_bx - g_ax)
                                    + (y - g_ay) * (g_by - g_ay))
                                    * g_inv_len2)
                                    .clamp(0.0, 1.0);
                                let d_hyp = (x - g_ax) * g_nx
                                    + (y - g_ay) * g_ny
                                    + 3.2 * sx * 4.0 * t_hyp * (1.0 - t_hyp);
                                let d_tri_2d = (-x).max((y - h).max(d_hyp));
                                let d_in = (-d_hyp).max(0.0);
                                let rim_bump =
                                    0.85 * (-((d_in - 2.5 * sx) / (4.5 * sx)).powi(2)).exp();
                                let h_gusset = (2.15 + rim_bump) * r_scale;
                                let r_gusset = (h_gusset * 0.82).min(2.2 * r_scale);
                                let qg1 = d_tri_2d + r_gusset;
                                let qg2 = (abs_z_flange - z_gusset).abs() - (h_gusset - r_gusset);
                                g1 = (qg1.max(0.0) * qg1.max(0.0) + qg2.max(0.0) * qg2.max(0.0))
                                    .sqrt()
                                    + qg1.max(qg2).min(0.0)
                                    - r_gusset;
                            }

                            for (s_idx, g) in segs.iter().enumerate() {
                                if (mask & (1_u16 << s_idx)) == 0 {
                                    continue;
                                }
                                let dp = sd_tapered_capsule_3d(
                                    x, y, abs_z_flange, g.ax, g.ay, g.az, g.ra, g.bx, g.by, g.bz,
                                    g.rb,
                                );
                                let dm = sd_tapered_capsule_3d(
                                    x, y, -abs_z_flange, g.ax, g.ay, g.az, g.ra, g.bx, g.by, g.bz,
                                    g.rb,
                                );
                                if g.grp == 0 {
                                    if dp < g0p {
                                        g0p = dp;
                                    }
                                    if dm < g0m {
                                        g0m = dm;
                                    }
                                } else {
                                    let d_seg = dp.min(dm);
                                    match g.grp {
                                        2 => {
                                            if d_seg < g2 {
                                                g2 = d_seg;
                                            }
                                        }
                                        3 => g3 = d_seg,
                                        4 => g4 = d_seg,
                                        _ => g5 = d_seg,
                                    }
                                }
                            }

                            let mut d_truss = if g0p < 1e5 {
                                smin_cubic(g0p, g0m, k_sym)
                            } else {
                                1e6
                            };
                            for &g_val in &[g1, g2, g3, g4, g5] {
                                if g_val < 1e5 {
                                    d_truss = if d_truss > 1e5 {
                                        g_val
                                    } else {
                                        smin_cubic(d_truss, g_val, k_node)
                                    };
                                }
                            }
                            d_solid = smin_cubic(d_flanges, d_truss, k_root);
                        }

                        d_solid = d_solid.max((-x).max((y - h).max(abs_z_flange - hw_flange)));

                        if x < p.t_plate + 20.0 && (z_local - hw_flange).abs() <= r_wall_outer + 1.5
                        {
                            let dz = z_local - hw_flange;
                            for &wy in &wall_y {
                                let dy = y - wy;
                                if dy.abs() > r_wall_outer + 1.5 {
                                    continue;
                                }
                                let r = (dy * dy + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(x, p.t_plate, r_wall_shaft, r_wall_head, is_flat_washer);
                                let d_hole = (r - r_prof).max(x - (p.t_plate + 18.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }

                        if y > h - p.t_plate - 20.0
                            && (z_local - hw_flange).abs() <= r_shelf_outer + 1.5
                        {
                            let depth = h - y;
                            let dz = z_local - hw_flange;
                            for &sx_hole in &shelf_x {
                                let dx = x - sx_hole;
                                if dx.abs() > r_shelf_outer + 1.5 {
                                    continue;
                                }
                                let r = (dx * dx + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(depth, p.t_plate, r_shelf_shaft, r_shelf_head, is_flat_washer);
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

    fn build_compact_grid(&self, step: f64) -> Result<Grid3D, String> {
        let p = &self.params;
        let l = p.l;
        let h = p.h;
        let b_flange = p.b_flange;
        let mirror_z = p.mirror_z;
        let hw_flange = b_flange * 0.5;
        let sx = l / 125.0;
        let sy = h / 125.0;
        let sz = hw_flange / 20.0;
        let r_scale = sx.powf(0.60) * p.load_scale.powf(0.32);
        let r_clear_compact = (p.wall_screw_d.max(p.shelf_screw_d) * 0.85 + 3.0).max(6.8);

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

        let k_node = 4.6 * sx;
        let k_sym = 5.2 * r_scale;
        let k_root = (3.4 * sx).clamp(2.4, 4.0);
        let r_edge = (p.t_plate * 0.30).min(1.4 * sx);
        let r_corner = (hw_flange * 0.28).min((4.5 * sx).max(3.5));

        let sail_poly = sample_catmull_rom(
            &[
                (2.5, 96.0),
                (14.0, 99.0),
                (26.5, 107.0),
                (33.0, 122.0),
                (58.0, 122.0),
                (67.0, 104.0),
                (72.0, 82.0),
                (52.0, 51.0),
                (32.0, 58.0),
                (16.0, 70.0),
                (2.5, 78.5),
            ],
            true,
            6,
            sx,
            sy,
        );

        let segs: Vec<TopoSeg> = COMPACT_RAW_SEGS
            .iter()
            .enumerate()
            .map(|(idx, s)| {
                let ra = s[3] * r_scale;
                let rb = s[7] * r_scale;
                let az_raw = s[2] * sz;
                let bz_raw = s[6] * sz;
                let az = if s[2] >= 10.4 {
                    az_raw.max(r_clear_compact + ra * 0.88).min(hw_flange - ra - 0.3)
                } else {
                    az_raw
                };
                let bz = if s[6] >= 10.4 {
                    bz_raw.max(r_clear_compact + rb * 0.88).min(hw_flange - rb - 0.3)
                } else {
                    bz_raw
                };
                let ax = s[0] * sx;
                let ay = s[1] * sy;
                let bx = s[4] * sx;
                let by = s[5] * sy;
                let pad = ra.max(rb) + k_node + k_root + 2.0;
                let grp = if idx < 5 {
                    0
                } else if idx == 5 {
                    1
                } else if idx < 8 {
                    2
                } else {
                    3
                };
                TopoSeg {
                    grp,
                    ax,
                    ay,
                    az,
                    ra,
                    bx,
                    by,
                    bz,
                    rb,
                    min_x: ax.min(bx) - pad,
                    max_x: ax.max(bx) + pad,
                    min_y: ay.min(by) - pad,
                    max_y: ay.max(by) + pad,
                }
            })
            .collect();

        let mut sail_2d = vec![0.0_f32; n2d];
        let mut seg_mask = vec![0_u16; n2d];
        let sail_mask_margin = 2.6 * r_scale + k_node + k_root + 2.0;
        sail_2d
            .par_chunks_mut(nx)
            .zip(seg_mask.par_chunks_mut(nx))
            .enumerate()
            .for_each(|(iy, (s_row, m_row))| {
                let y = min_y + (iy as f64) * step;
                for ix in 0..nx {
                    let x = min_x + (ix as f64) * step;
                    let ds2 = signed_dist_polygon_2d(x, y, &sail_poly);
                    s_row[ix] = ds2 as f32;
                    let mut mask = if ds2 <= sail_mask_margin { 1_u16 << 12 } else { 0_u16 };
                    for (s_idx, g) in segs.iter().enumerate() {
                        if x >= g.min_x && x <= g.max_x && y >= g.min_y && y <= g.max_y {
                            mask |= 1_u16 << s_idx;
                        }
                    }
                    m_row[ix] = mask;
                }
            });

        let r_wall_shaft = (p.wall_screw_d + 0.4) * 0.5;
        let r_wall_head = (p.wall_screw_d * 2.0 + 0.8) * 0.5;
        let r_shelf_shaft = (p.shelf_screw_d + 0.4) * 0.5;
        let r_shelf_head = (p.shelf_screw_d * 2.0 + 0.8) * 0.5;
        let is_flat_washer = p.is_flat_washer();
        let r_wall_outer = if is_flat_washer { (r_wall_head * 1.18).max(r_wall_shaft * 2.55) } else { r_wall_head };
        let r_shelf_outer = if is_flat_washer { (r_shelf_head * 1.18).max(r_shelf_shaft * 2.55) } else { r_shelf_head };

        let shelf_start_x = 23.0 * sx;
        let shelf_mid_x = (shelf_start_x + l) * 0.5;
        let shelf_half_x = (l - shelf_start_x) * 0.5;
        let wall_top_y = 102.0 * sy;

        let z_edge_w = (r_wall_head + 2.2).max(7.2);
        let y_top_w = (wall_top_y - (r_wall_head + 2.2).max(7.5)).min(93.0 * sy);
        let y_bot_w = (8.5 * sy).max(r_wall_head + 2.2);
        let wall_holes = [
            (y_top_w, z_edge_w),
            (y_top_w, b_flange - z_edge_w),
            (y_bot_w, hw_flange),
        ];

        let z_edge_s = (r_shelf_head + 2.2).max(7.2);
        let x_rear_s = shelf_start_x + (r_shelf_head + 2.2).max(8.5);
        let x_front_s = (l - (r_shelf_head + 2.2)).min(l - 8.5 * sx);
        let shelf_holes = [
            (x_rear_s, z_edge_s),
            (x_rear_s, b_flange - z_edge_s),
            (x_front_s, hw_flange),
        ];

        let max_safe_sail_z = (hw_flange
            - (z_edge_w + r_wall_head + 1.4).max(z_edge_s + r_shelf_head + 1.4))
        .max(4.5);

        let mut data = vec![0.0_f32; total_voxels];
        data.par_chunks_mut(n2d)
            .enumerate()
            .for_each(|(iz, slice)| {
                let z_shift = min_z + (iz as f64) * step;
                let z_local = if mirror_z { b_flange - z_shift } else { z_shift };
                let abs_z_flange = (z_local - hw_flange).abs();

                for iy in 0..ny {
                    let y = min_y + (iy as f64) * step;
                    let d_wall_yz = sd_rounded_box_2d(
                        y - 51.0 * sy,
                        abs_z_flange,
                        51.0 * sy,
                        hw_flange,
                        r_corner,
                    );
                    let d_shelf_y = ((h - p.t_plate) - y).max(y - h);
                    let row2 = iy * nx;

                    for ix in 0..nx {
                        let x = min_x + (ix as f64) * step;
                        let i2 = row2 + ix;

                        let d_wall_x = (-x).max(x - p.t_plate);
                        let qw1 = d_wall_x + r_edge;
                        let qw2 = d_wall_yz + r_edge;
                        let d_wall_plate = (qw1.max(0.0) * qw1.max(0.0)
                            + qw2.max(0.0) * qw2.max(0.0))
                        .sqrt()
                            + qw1.max(qw2).min(0.0)
                            - r_edge;

                        let d_shelf_xz = sd_rounded_box_2d(
                            x - shelf_mid_x,
                            abs_z_flange,
                            shelf_half_x,
                            hw_flange,
                            r_corner,
                        );
                        let qs1 = d_shelf_y + r_edge;
                        let qs2 = d_shelf_xz + r_edge;
                        let d_shelf_plate = (qs1.max(0.0) * qs1.max(0.0)
                            + qs2.max(0.0) * qs2.max(0.0))
                        .sqrt()
                            + qs1.max(qs2).min(0.0)
                            - r_edge;

                        let d_flanges = d_wall_plate.min(d_shelf_plate);
                        let mask = seg_mask[i2];
                        let mut d_solid = d_flanges;

                        if mask != 0 {
                            let mut d_sail = 1e6_f64;
                            let mut g0p = 1e6_f64;
                            let mut g0m = 1e6_f64;
                            let mut g1 = 1e6_f64;
                            let mut g2 = 1e6_f64;
                            let mut g3 = 1e6_f64;

                            if (mask & (1_u16 << 12)) != 0 {
                                let ds2 = sail_2d[i2] as f64;
                                let d_in = if ds2 < 0.0 { -ds2 } else { 0.0 };
                                let rim_ridge =
                                    1.45 * (-((d_in - 3.2 * sx) / (6.0 * sx)).powi(2)).exp();
                                let u_wall_flare = (-((x - p.t_plate).max(0.0) / (15.0 * sx))
                                    .powi(2))
                                .exp()
                                    * (-((y - 90.0 * sy) / (14.0 * sy)).powi(2)).exp();
                                let u_shelf_flare = (-(((h - p.t_plate) - y).max(0.0)
                                    / (15.0 * sy))
                                    .powi(2))
                                .exp()
                                    * (-((x - 45.0 * sx) / (18.0 * sx)).powi(2)).exp();
                                let h_sail = ((2.25
                                    + rim_ridge
                                    + 3.2 * u_wall_flare
                                    + 2.8 * u_shelf_flare)
                                    * r_scale)
                                    .min(max_safe_sail_z);
                                let r_sail = (h_sail * 0.78).min(2.1 * r_scale);
                                let qsa1 = ds2 + r_sail;
                                let qsa2 = abs_z_flange - (h_sail - r_sail);
                                d_sail = (qsa1.max(0.0) * qsa1.max(0.0)
                                    + qsa2.max(0.0) * qsa2.max(0.0))
                                .sqrt()
                                    + qsa1.max(qsa2).min(0.0)
                                    - r_sail;
                            }

                            for (s_idx, g) in segs.iter().enumerate() {
                                if (mask & (1_u16 << s_idx)) == 0 {
                                    continue;
                                }
                                let dp = sd_tapered_capsule_3d(
                                    x, y, abs_z_flange, g.ax, g.ay, g.az, g.ra, g.bx, g.by, g.bz,
                                    g.rb,
                                );
                                let dm = sd_tapered_capsule_3d(
                                    x, y, -abs_z_flange, g.ax, g.ay, g.az, g.ra, g.bx, g.by, g.bz,
                                    g.rb,
                                );
                                if g.grp == 0 {
                                    if dp < g0p {
                                        g0p = dp;
                                    }
                                    if dm < g0m {
                                        g0m = dm;
                                    }
                                } else {
                                    let ds = dp.min(dm);
                                    if g.grp == 1 {
                                        if ds < g1 {
                                            g1 = ds;
                                        }
                                    } else if g.grp == 2 {
                                        if ds < g2 {
                                            g2 = ds;
                                        }
                                    } else if ds < g3 {
                                        g3 = ds;
                                    }
                                }
                            }

                            let mut d_truss = if g0p < 1e5 {
                                smin_cubic(g0p, g0m, k_sym)
                            } else {
                                1e6
                            };
                            for &g_val in &[d_sail, g1, g2, g3] {
                                if g_val < 1e5 {
                                    d_truss = if d_truss > 1e5 {
                                        g_val
                                    } else {
                                        smin_cubic(d_truss, g_val, k_node)
                                    };
                                }
                            }
                            d_solid = smin_cubic(d_flanges, d_truss, k_root);
                        }

                        d_solid = d_solid.max((-x).max((y - h).max(abs_z_flange - hw_flange)));

                        if x < p.t_plate + 16.0 && y <= wall_top_y + 2.0 {
                            for &(hy, hz) in &wall_holes {
                                let dy = y - hy;
                                if dy.abs() > r_wall_outer + 1.5 {
                                    continue;
                                }
                                let dz = z_local - hz;
                                if dz.abs() > r_wall_outer + 1.5 {
                                    continue;
                                }
                                let r = (dy * dy + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(x, p.t_plate, r_wall_shaft, r_wall_head, is_flat_washer);
                                let d_hole = (r - r_prof).max(x - (p.t_plate + 14.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }

                        if y > h - p.t_plate - 16.0 && x >= shelf_start_x - 2.0 {
                            let depth = h - y;
                            for &(hx, hz) in &shelf_holes {
                                let dx = x - hx;
                                if dx.abs() > r_shelf_outer + 1.5 {
                                    continue;
                                }
                                let dz = z_local - hz;
                                if dz.abs() > r_shelf_outer + 1.5 {
                                    continue;
                                }
                                let r = (dx * dx + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(depth, p.t_plate, r_shelf_shaft, r_shelf_head, is_flat_washer);
                                let d_hole = (r - r_prof).max(depth - (p.t_plate + 14.0));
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

    fn build_genarch_grid(&self, step: f64) -> Result<Grid3D, String> {
        let p = &self.params;
        let l = p.l;
        let h = p.h;
        let b_flange = p.b_flange;
        let mirror_z = p.mirror_z;
        let hw_flange = b_flange * 0.5;
        let sx = l / 105.0;
        let sy = h / 128.0;
        let sz = hw_flange / 22.8;
        let r_scale = sx.powf(0.60) * p.load_scale.powf(0.32);
        let r_clear_gen = (p.wall_screw_d.max(p.shelf_screw_d) * 0.85 + 3.0).max(6.8);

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

        let k_node = 7.8 * sx;
        let k_sym = 7.2 * r_scale;
        let k_root = (3.8 * sx).clamp(2.6, 4.4);
        let r_edge = (p.t_plate * 0.30).min(1.4 * sx);
        let r_corner = (hw_flange * 0.26).min((4.5 * sx).max(3.5));

        let wall_top_y = 103.0 * sy;
        let shelf_start_x = 22.6 * sx;
        let shelf_mid_x = (shelf_start_x + l) * 0.5;
        let shelf_half_x = (l - shelf_start_x) * 0.5;

        let r_wall_shaft = (p.wall_screw_d + 0.4) * 0.5;
        let r_wall_head = (p.wall_screw_d * 2.0 + 0.8) * 0.5;
        let r_shelf_shaft = (p.shelf_screw_d + 0.4) * 0.5;
        let r_shelf_head = (p.shelf_screw_d * 2.0 + 0.8) * 0.5;
        let is_flat_washer = p.is_flat_washer();
        let r_wall_outer = if is_flat_washer { (r_wall_head * 1.18).max(r_wall_shaft * 2.55) } else { r_wall_head };
        let r_shelf_outer = if is_flat_washer { (r_shelf_head * 1.18).max(r_shelf_shaft * 2.55) } else { r_shelf_head };

        let z_edge_w = (r_wall_head + 2.4).max(7.5);
        let y_top_w = (wall_top_y - (r_wall_head + 2.4).max(7.5)).min(92.5 * sy);
        let y_bot_w = (7.5 * sy).max(r_wall_head + 2.2);
        let wall_holes = [
            (y_top_w, z_edge_w),
            (y_top_w, b_flange - z_edge_w),
            (y_bot_w, hw_flange),
        ];

        let z_edge_s = (r_shelf_head + 2.4).max(7.5);
        let x_rear_s = shelf_start_x + (10.0 * sx).max(r_shelf_head + 2.4);
        let x_front_s = (l - (r_shelf_head + 2.2)).min(97.6 * sx);
        let shelf_holes = [
            (x_rear_s, z_edge_s),
            (x_rear_s, b_flange - z_edge_s),
            (x_front_s, hw_flange),
        ];

        let segs: Vec<TopoSeg> = GENARCH_RAW_SEGS
            .iter()
            .enumerate()
            .map(|(idx, s)| {
                let ra = s[3] * r_scale;
                let rb = s[7] * r_scale;
                let az_raw = s[2] * sz;
                let bz_raw = s[6] * sz;
                let az = if s[2] >= 11.5 {
                    az_raw.max(r_clear_gen + ra * 0.85).min(hw_flange - ra - 0.3)
                } else {
                    az_raw
                };
                let bz = if s[6] >= 11.5 {
                    bz_raw.max(r_clear_gen + rb * 0.85).min(hw_flange - rb - 0.3)
                } else {
                    bz_raw
                };
                let ax = s[0] * sx;
                let ay = s[1] * sy;
                let bx = s[4] * sx;
                let by = s[5] * sy;
                let pad = ra.max(rb) + k_node + k_root + 2.5;
                let grp = if idx < 7 { 0 } else if idx < 11 { 1 } else { 2 };
                TopoSeg {
                    grp,
                    ax,
                    ay,
                    az,
                    ra,
                    bx,
                    by,
                    bz,
                    rb,
                    min_x: ax.min(bx) - pad,
                    max_x: ax.max(bx) + pad,
                    min_y: ay.min(by) - pad,
                    max_y: ay.max(by) + pad,
                }
            })
            .collect();

        let mut seg_mask = vec![0_u16; n2d];
        seg_mask
            .par_chunks_mut(nx)
            .enumerate()
            .for_each(|(iy, m_row)| {
                let y = min_y + (iy as f64) * step;
                for ix in 0..nx {
                    let x = min_x + (ix as f64) * step;
                    let mut mask = 0_u16;
                    for (s_idx, g) in segs.iter().enumerate() {
                        if x >= g.min_x && x <= g.max_x && y >= g.min_y && y <= g.max_y {
                            mask |= 1_u16 << s_idx;
                        }
                    }
                    m_row[ix] = mask;
                }
            });

        let mut data = vec![0.0_f32; total_voxels];
        data.par_chunks_mut(n2d)
            .enumerate()
            .for_each(|(iz, slice)| {
                let z_shift = min_z + (iz as f64) * step;
                let z_local = if mirror_z { b_flange - z_shift } else { z_shift };
                let abs_z_flange = (z_local - hw_flange).abs();

                for iy in 0..ny {
                    let y = min_y + (iy as f64) * step;
                    let d_wall_yz = sd_rounded_box_2d(
                        y - wall_top_y * 0.5,
                        abs_z_flange,
                        wall_top_y * 0.5,
                        hw_flange,
                        r_corner,
                    );
                    let d_shelf_y = ((h - p.t_plate) - y).max(y - h);
                    let row2 = iy * nx;

                    for ix in 0..nx {
                        let x = min_x + (ix as f64) * step;
                        let i2 = row2 + ix;

                        let d_wall_x = (-x).max(x - p.t_plate);
                        let qw1 = d_wall_x + r_edge;
                        let qw2 = d_wall_yz + r_edge;
                        let d_wall_plate = (qw1.max(0.0) * qw1.max(0.0)
                            + qw2.max(0.0) * qw2.max(0.0))
                        .sqrt()
                            + qw1.max(qw2).min(0.0)
                            - r_edge;

                        let d_shelf_xz = sd_rounded_box_2d(
                            x - shelf_mid_x,
                            abs_z_flange,
                            shelf_half_x,
                            hw_flange,
                            r_corner,
                        );
                        let qs1 = d_shelf_y + r_edge;
                        let qs2 = d_shelf_xz + r_edge;
                        let d_shelf_plate = (qs1.max(0.0) * qs1.max(0.0)
                            + qs2.max(0.0) * qs2.max(0.0))
                        .sqrt()
                            + qs1.max(qs2).min(0.0)
                            - r_edge;

                        let d_flanges = d_wall_plate.min(d_shelf_plate);
                        let mask = seg_mask[i2];
                        let mut d_solid = d_flanges;
                        if mask != 0 {
                            let mut g0p = 1e6_f64;
                            let mut g0m = 1e6_f64;
                            let mut g1p = 1e6_f64;
                            let mut g1m = 1e6_f64;
                            let mut g2 = 1e6_f64;
                            for (s_idx, g) in segs.iter().enumerate() {
                                if (mask & (1_u16 << s_idx)) == 0 {
                                    continue;
                                }
                                let dp = sd_tapered_capsule_3d(
                                    x, y, abs_z_flange, g.ax, g.ay, g.az, g.ra, g.bx, g.by, g.bz, g.rb,
                                );
                                let dm = sd_tapered_capsule_3d(
                                    x, y, -abs_z_flange, g.ax, g.ay, g.az, g.ra, g.bx, g.by, g.bz, g.rb,
                                );
                                if g.grp == 0 {
                                    g0p = g0p.min(dp);
                                    g0m = g0m.min(dm);
                                } else if g.grp == 1 {
                                    g1p = g1p.min(dp);
                                    g1m = g1m.min(dm);
                                } else {
                                    g2 = g2.min(dp.min(dm));
                                }
                            }
                            let mut d_truss = if g0p < 1e5 {
                                smin_cubic(g0p, g0m, k_sym)
                            } else {
                                1e6
                            };
                            if g1p < 1e5 {
                                let d_g1 = smin_cubic(g1p, g1m, k_sym);
                                d_truss = if d_truss > 1e5 {
                                    d_g1
                                } else {
                                    smin_cubic(d_truss, d_g1, k_node)
                                };
                            }
                            if g2 < 1e5 {
                                d_truss = if d_truss > 1e5 {
                                    g2
                                } else {
                                    smin_cubic(d_truss, g2, k_node)
                                };
                            }
                            if d_truss < 1e5 {
                                d_solid = smin_cubic(d_flanges, d_truss, k_root);
                            }
                        }

                        d_solid = d_solid.max((-x).max((y - h).max(abs_z_flange - hw_flange)));

                        if x < p.t_plate + 16.0 && y <= wall_top_y + 2.0 {
                            for &(hy, hz) in &wall_holes {
                                let dy = y - hy;
                                if dy.abs() > r_wall_outer + 1.5 {
                                    continue;
                                }
                                let dz = z_local - hz;
                                if dz.abs() > r_wall_outer + 1.5 {
                                    continue;
                                }
                                let r = (dy * dy + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(x, p.t_plate, r_wall_shaft, r_wall_head, is_flat_washer);
                                let d_hole = (r - r_prof).max(x - (p.t_plate + 14.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }

                        if y > h - p.t_plate - 16.0 && x >= shelf_start_x - 2.0 {
                            let depth = h - y;
                            for &(hx, hz) in &shelf_holes {
                                let dx = x - hx;
                                if dx.abs() > r_shelf_outer + 1.5 {
                                    continue;
                                }
                                let dz = z_local - hz;
                                if dz.abs() > r_shelf_outer + 1.5 {
                                    continue;
                                }
                                let r = (dx * dx + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(depth, p.t_plate, r_shelf_shaft, r_shelf_head, is_flat_washer);
                                let d_hole = (r - r_prof).max(depth - (p.t_plate + 14.0));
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

    fn build_brace_grid(&self, step: f64) -> Result<Grid3D, String> {
        let p = &self.params;
        let l = p.l;
        let h = p.h;
        let b_flange = p.b_flange;
        let mirror_z = p.mirror_z;
        let hw_flange = b_flange * 0.5;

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

        let inv_sqrt2 = 0.70710678_f64;
        let ch = (b_flange * 0.12).min(p.t_plate * 0.22).min(4.5 * (l / 240.0));
        let brace_scale = p.load_scale.powf(0.22).clamp(0.85, 1.30);
        let s_mid = 0.742 * l;
        let half_diag = 0.075 * l * brace_scale;
        let s_in = s_mid - half_diag;
        let s_out = s_mid + half_diag;

        let r_wall_shaft = (p.wall_screw_d + 0.4) * 0.5;
        let r_wall_head = (p.wall_screw_d * 2.0 + 0.8) * 0.5;
        let r_shelf_shaft = (p.shelf_screw_d + 0.4) * 0.5;
        let r_shelf_head = (p.shelf_screw_d * 2.0 + 0.8) * 0.5;
        let is_flat_washer = p.is_flat_washer();
        let r_wall_outer = if is_flat_washer { (r_wall_head * 1.18).max(r_wall_shaft * 2.55) } else { r_wall_head };
        let r_shelf_outer = if is_flat_washer { (r_shelf_head * 1.18).max(r_shelf_shaft * 2.55) } else { r_shelf_head };
        let r_cb_w = if is_flat_washer { r_wall_outer } else { (r_wall_head * 1.12).max(p.wall_screw_d * 1.35) };
        let r_cb_s = if is_flat_washer { r_shelf_outer } else { (r_shelf_head * 1.12).max(p.shelf_screw_d * 1.35) };
        let depth_through_w = (p.t_plate * 0.42).max(4.0);
        let depth_through_s = (p.t_plate * 0.42).max(4.0);
        let wall_y = [0.748 * h, 0.165 * h];
        let shelf_x = [0.334 * l, 0.876 * l];

        let mut data = vec![0.0_f32; total_voxels];
        data.par_chunks_mut(n2d)
            .enumerate()
            .for_each(|(iz, slice)| {
                let z_shift = min_z + (iz as f64) * step;
                let z_local = if mirror_z { b_flange - z_shift } else { z_shift };
                let abs_z = (z_local - hw_flange).abs();
                let dz = z_local - hw_flange;

                for iy in 0..ny {
                    let y = min_y + (iy as f64) * step;
                    let d = h - y;
                    let row2 = iy * nx;

                    for ix in 0..nx {
                        let x = min_x + (ix as f64) * step;

                        let mut d_w = (-x).max(x - p.t_plate).max(-y).max(y - h).max(abs_z - hw_flange);
                        let ch_w = ((x - (p.t_plate - ch)) + (abs_z - (hw_flange - ch)) - ch) * inv_sqrt2;
                        if ch_w > d_w {
                            d_w = ch_w;
                        }

                        let mut d_s = (-x).max(x - l).max((h - p.t_plate) - y).max(y - h).max(abs_z - hw_flange);
                        let ch_s = (((h - p.t_plate + ch) - y) + (abs_z - (hw_flange - ch)) - ch) * inv_sqrt2;
                        if ch_s > d_s {
                            d_s = ch_s;
                        }

                        let s_diag = x + d;
                        let mut d_b = ((s_in - s_diag) * inv_sqrt2)
                            .max((s_diag - s_out) * inv_sqrt2)
                            .max(-x)
                            .max(-d)
                            .max(x - l)
                            .max(d - h)
                            .max(abs_z - hw_flange);
                        let ch_b = (((s_diag - (s_out - ch * 1.41421356)) * inv_sqrt2) + (abs_z - (hw_flange - ch)) - ch) * inv_sqrt2;
                        if ch_b > d_b {
                            d_b = ch_b;
                        }

                        let mut d_solid = smin_cubic(smin_cubic(d_w, d_s, 2.2), d_b, 2.2);
                        d_solid = d_solid.max(-x).max(x - l).max(-y).max(y - h).max(abs_z - hw_flange);

                        if x < p.t_plate + 8.0 && dz.abs() <= r_cb_w + 1.5 {
                            for &hy in &wall_y {
                                let dy = y - hy;
                                if dy.abs() > r_cb_w + 1.5 {
                                    continue;
                                }
                                let r = (dy * dy + dz * dz).sqrt();
                                let r_prof = if x < depth_through_w { r_wall_shaft } else { r_cb_w };
                                let d_hole = (r - r_prof).max(x - (p.t_plate + 8.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }

                        if y > h - p.t_plate - 8.0 && dz.abs() <= r_cb_s + 1.5 {
                            let depth = h - y;
                            for &hx in &shelf_x {
                                let dx = x - hx;
                                if dx.abs() > r_cb_s + 1.5 {
                                    continue;
                                }
                                let r = (dx * dx + dz * dz).sqrt();
                                let r_prof = if depth < depth_through_s { r_shelf_shaft } else { r_cb_s };
                                let d_hole = (r - r_prof).max(depth - (p.t_plate + 8.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }

                        slice[row2 + ix] = d_solid as f32;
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

    fn build_truss_grid(&self, step: f64) -> Result<Grid3D, String> {
        let p = &self.params;
        let l = p.l;
        let h = p.h;
        let b_flange = p.b_flange;
        let mirror_z = p.mirror_z;
        let hw_flange = b_flange * 0.5;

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

        let inv_sqrt2 = 0.70710678_f64;
        let sc_f = l / 170.0;
        let rib_half = (2.75 * sc_f.powf(0.55) * p.load_scale.powf(0.30)).max(2.3);
        let k_fil = (3.6 * sc_f).max(2.4);
        let r_edge = (hw_flange * 0.08).min(0.65);

        let r_wall_shaft = (p.wall_screw_d + 0.4) * 0.5;
        let r_wall_head = (p.wall_screw_d * 2.0 + 0.8) * 0.5;
        let r_shelf_shaft = (p.shelf_screw_d + 0.4) * 0.5;
        let r_shelf_head = (p.shelf_screw_d * 2.0 + 0.8) * 0.5;
        let is_flat_washer = p.is_flat_washer();
        let r_wall_outer = if is_flat_washer { (r_wall_head * 1.18).max(r_wall_shaft * 2.55) } else { r_wall_head };
        let r_shelf_outer = if is_flat_washer { (r_shelf_head * 1.18).max(r_shelf_shaft * 2.55) } else { r_shelf_head };

        let y_top_w = h - (18.8 * (h / 175.5)).max(15.0);
        let y_bot_w = (h - 165.5 * (h / 175.5)).max((r_wall_head + 1.8).max(6.5));
        let wall_y = [y_top_w, y_bot_w];

        let x_rear_s = (20.1 * sc_f).max(16.0);
        let x_front_s = (160.1 * sc_f).min(l - (r_shelf_head + 1.8).max(6.5));
        let shelf_x = [x_rear_s, x_front_s];

        let r_access_w = (r_wall_head + 0.8).max(5.0);
        let r_access_s = (r_shelf_head + 0.8).max(5.0);

        let mut rib_2d = vec![0.0_f32; n2d];
        rib_2d.par_chunks_mut(nx).enumerate().for_each(|(iy, row)| {
            let y = min_y + (iy as f64) * step;
            let d = h - y;
            for ix in 0..nx {
                let u = min_x + (ix as f64) * step;
                let s_plus_d = u + d;

                let d_wall_tip = sd_box_2d(u - p.t_plate * 0.5, d - h * 0.5, p.t_plate * 0.5, h * 0.5);
                let d_shelf_tip = sd_box_2d(u - l * 0.5, d - p.t_plate * 0.5, l * 0.5, p.t_plate * 0.5);
                let d_tri_core = (-u).max(-d).max((s_plus_d - 0.922 * l) * inv_sqrt2);
                let d_tri_2d = smin_cubic(smin_cubic(d_wall_tip, d_shelf_tip, k_fil), d_tri_core, k_fil * 1.2)
                    .max(-u)
                    .max(u - l)
                    .max(-d)
                    .max(d - h);

                let d_bar_wall = (-u).max(u - p.t_plate).max(-d).max(d - h);
                let d_bar_shelf = (-d).max(d - p.t_plate).max(-u).max(u - l);
                let d_diag_outer = ((s_plus_d - 0.906 * l).abs() * inv_sqrt2 - rib_half).max(-u).max(-d);
                let d_diag_mid = ((s_plus_d - 0.618 * l).abs() * inv_sqrt2 - rib_half).max(-u).max(-d);
                let d_diag_in = ((s_plus_d - 0.324 * l).abs() * inv_sqrt2 - rib_half).max(-u).max(-d);
                let d_spine = ((u - d).abs() * inv_sqrt2 - rib_half * 1.08)
                    .max((0.324 * l - s_plus_d) * inv_sqrt2)
                    .max((s_plus_d - 0.906 * l) * inv_sqrt2);

                let mut d_rib = smin_cubic(d_bar_wall, d_bar_shelf, k_fil);
                d_rib = smin_cubic(d_rib, d_diag_outer, k_fil);
                d_rib = smin_cubic(d_rib, d_diag_mid, k_fil);
                d_rib = smin_cubic(d_rib, d_diag_in, k_fil);
                d_rib = smin_cubic(d_rib, d_spine, k_fil);
                row[ix] = d_rib.max(d_tri_2d) as f32;
            }
        });

        let mut data = vec![0.0_f32; total_voxels];
        data.par_chunks_mut(n2d)
            .enumerate()
            .for_each(|(iz, slice)| {
                let z_shift = min_z + (iz as f64) * step;
                let z_local = if mirror_z { b_flange - z_shift } else { z_shift };
                let abs_z = (z_local - hw_flange).abs();
                let dz = z_local - hw_flange;
                let d_z = abs_z - hw_flange;

                for iy in 0..ny {
                    let y = min_y + (iy as f64) * step;
                    let row2 = iy * nx;

                    for ix in 0..nx {
                        let x = min_x + (ix as f64) * step;
                        let d2 = rib_2d[row2 + ix] as f64;
                        let q1 = d2 + r_edge;
                        let q2 = d_z + r_edge;
                        let mut d_solid = (q1.max(0.0) * q1.max(0.0) + q2.max(0.0) * q2.max(0.0)).sqrt()
                            + q1.max(q2).min(0.0)
                            - r_edge;

                        if x < p.t_plate + 14.0 && dz.abs() <= r_wall_outer + 1.5 {
                            for &hy in &wall_y {
                                let dy = y - hy;
                                if dy.abs() > r_wall_outer + 1.5 {
                                    continue;
                                }
                                let r = (dy * dy + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(x, p.t_plate, r_wall_shaft, r_wall_head, is_flat_washer);
                                let d_hole = (r - r_prof).max(x - (p.t_plate + 12.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }

                        if x > p.t_plate - 0.3 && (y - y_top_w).abs() <= r_access_w + 1.5 && dz.abs() <= r_access_w + 1.5 {
                            let r_acc = ((y - y_top_w) * (y - y_top_w) + dz * dz).sqrt();
                            let d_acc = (r_acc - r_access_w).max((p.t_plate - 0.3) - x).max(x - (l + 4.0));
                            d_solid = d_solid.max(-d_acc);
                        }

                        if y > h - p.t_plate - 14.0 && dz.abs() <= r_shelf_outer + 1.5 {
                            let depth = h - y;
                            for &hx in &shelf_x {
                                let dx = x - hx;
                                if dx.abs() > r_shelf_outer + 1.5 {
                                    continue;
                                }
                                let r = (dx * dx + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(depth, p.t_plate, r_shelf_shaft, r_shelf_head, is_flat_washer);
                                let d_hole = (r - r_prof).max(depth - (p.t_plate + 12.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }

                        if y < h - p.t_plate + 0.3 && (x - x_rear_s).abs() <= r_access_s + 1.5 && dz.abs() <= r_access_s + 1.5 {
                            let r_acc_s = ((x - x_rear_s) * (x - x_rear_s) + dz * dz).sqrt();
                            let d_acc_s = (r_acc_s - r_access_s).max(y - (h - p.t_plate + 0.3)).max(-4.0 - y);
                            d_solid = d_solid.max(-d_acc_s);
                        }

                        slice[row2 + ix] = d_solid as f32;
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

    fn build_tough_grid(&self, step: f64) -> Result<Grid3D, String> {
        let p = &self.params;
        let l = p.l;
        let h = p.h;
        let b_flange = p.b_flange;
        let mirror_z = p.mirror_z;
        let hw_flange = b_flange * 0.5;
        let is_flat_washer = p.is_flat_washer();
        let r_wall_shaft = (p.wall_screw_d + 0.4) * 0.5;
        let r_wall_head = (p.wall_screw_d * 2.0 + 0.8) * 0.5;
        let r_shelf_shaft = (p.shelf_screw_d + 0.4) * 0.5;
        let r_shelf_head = (p.shelf_screw_d * 2.0 + 0.8) * 0.5;
        let r_wall_outer = if is_flat_washer {
            (r_wall_head * 1.18).max(r_wall_shaft * 2.55)
        } else {
            r_wall_head
        };
        let r_shelf_outer = if is_flat_washer {
            (r_shelf_head * 1.18).max(r_shelf_shaft * 2.55)
        } else {
            r_shelf_head
        };

        let sx = l / 200.0;
        let sy = h / 200.0;
        let sc_g = (sx * sy).sqrt();
        let inv_diag = 1.0 / l.hypot(h).max(1.0);
        let t_w = p.t_plate.min(0.22 * l);
        let t_s = p.t_plate.min(0.22 * h);
        let t_diag = (p.t_plate * 0.96).max(10.5);
        let half_strut = 9.0 * sc_g.powf(0.55) * p.load_scale.powf(0.30);
        let k_win = (12.0 * sc_g).min(l.min(h) * 0.085);
        let r_edge = (hw_flange * 0.12).min(1.25);

        let y_top_w = h - (24.0 * sy).max(12.0);
        let y_mid_w = h - 92.6 * sy;
        let y_bot_w = (h - 178.0 * sy).max((r_wall_outer + 2.5).max(10.0));
        let wall_y = [y_top_w, y_mid_w, y_bot_w];

        let x_mid_s = (93.0 * sx).max(p.t_plate + 12.0);
        let x_front_s = (175.0 * sx).min(l - (r_shelf_outer + 2.5).max(10.0));
        let shelf_x = [x_mid_s, x_front_s];

        let r_acc_w = (r_wall_outer + 1.2).max(6.2);
        let r_acc_s = (r_shelf_outer + 1.2).max(6.2);

        let min_x = -2.2_f64;
        let max_x = l + 2.2;
        let min_y = -2.2_f64;
        let max_y = h + 2.2;
        let min_z = -2.2_f64;
        let max_z = b_flange + 2.2;

        let nx = ((max_x - min_x) / step).ceil() as usize + 1;
        let ny = ((max_y - min_y) / step).ceil() as usize + 1;
        let nz = ((max_z - min_z) / step).ceil() as usize + 1;
        let stride_z = nx * ny;
        if stride_z * nz > MAX_VOXELS {
            return Err("Requested voxel resolution exceeds 65M safety budget.".to_string());
        }

        let mut tri_2d = vec![0.0_f64; stride_z];
        for iy in 0..ny {
            let y = min_y + (iy as f64) * step;
            let d = h - y;
            let row = iy * nx;
            for ix in 0..nx {
                let x = min_x + (ix as f64) * step;
                let d_hyp = (x * h + d * l - l * h) * inv_diag;
                let d_tri_raw = (-x).max(-d).max(d_hyp);
                let d_tri_2d = d_tri_raw.max(x - (l - 3.0 * sx)).max(d - (h - 3.0 * sy));

                let b_chord = d_hyp + t_diag;
                let perp_mid = (x * h - d * l) * inv_diag;
                let d_win_wall = smax_cubic(smax_cubic(t_w - x, b_chord, k_win), perp_mid + half_strut, k_win);
                let d_win_shelf = smax_cubic(smax_cubic(t_s - d, b_chord, k_win), -perp_mid + half_strut, k_win);

                tri_2d[row + ix] = d_tri_2d.max(-d_win_wall).max(-d_win_shelf);
            }
        }

        let mut data = vec![0.0_f32; stride_z * nz];
        data.par_chunks_mut(stride_z)
            .enumerate()
            .for_each(|(iz, slice)| {
                let z_shift = min_z + (iz as f64) * step;
                let z_local = if mirror_z { b_flange - z_shift } else { z_shift };
                let dz = z_local - hw_flange;
                let d_z = dz.abs() - hw_flange;

                for iy in 0..ny {
                    let y = min_y + (iy as f64) * step;
                    let row2 = iy * nx;
                    for ix in 0..nx {
                        let x = min_x + (ix as f64) * step;
                        let d2 = tri_2d[row2 + ix];
                        let q1 = d2 + r_edge;
                        let q2 = d_z + r_edge;
                        let mut d_solid = (q1.max(0.0) * q1.max(0.0) + q2.max(0.0) * q2.max(0.0)).sqrt()
                            + q1.max(q2).min(0.0)
                            - r_edge;

                        if x <= t_w + 6.0 && dz.abs() <= r_wall_outer + 1.5 {
                            for &hy in &wall_y {
                                let dy = y - hy;
                                if dy.abs() > r_wall_outer + 1.5 {
                                    continue;
                                }
                                let r = (dy * dy + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(x, t_w, r_wall_shaft, r_wall_head, is_flat_washer);
                                let d_hole = (r - r_prof).max(x - (t_w + 4.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }
                        if x > t_w - 0.5 && (y - y_bot_w).abs() <= r_acc_w + 1.5 && dz.abs() <= r_acc_w + 1.5 {
                            let d_acc = ((y - y_bot_w).hypot(dz) - r_acc_w)
                                .max((t_w - 0.5) - x)
                                .max(x - (l + 4.0));
                            d_solid = d_solid.max(-d_acc);
                        }

                        if y >= h - t_s - 6.0 && dz.abs() <= r_shelf_outer + 1.5 {
                            let depth = h - y;
                            for &hx in &shelf_x {
                                let dx = x - hx;
                                if dx.abs() > r_shelf_outer + 1.5 {
                                    continue;
                                }
                                let r = (dx * dx + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(depth, t_s, r_shelf_shaft, r_shelf_head, is_flat_washer);
                                let d_hole = (r - r_prof).max(depth - (t_s + 4.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }
                        if y < h - t_s + 0.5 && (x - x_front_s).abs() <= r_acc_s + 1.5 && dz.abs() <= r_acc_s + 1.5 {
                            let d_acc_s = ((x - x_front_s).hypot(dz) - r_acc_s)
                                .max(y - (h - t_s + 0.5))
                                .max(-4.0 - y);
                            d_solid = d_solid.max(-d_acc_s);
                        }

                        slice[row2 + ix] = d_solid as f32;
                    }
                }
            });

        Ok(Grid3D { data, nx, ny, nz, min_x, min_y, min_z, step })
    }

    fn build_ttruss_grid(&self, step: f64) -> Result<Grid3D, String> {
        let p = &self.params;
        let l = p.l;
        let h = p.h;
        let b_flange = p.b_flange;
        let mirror_z = p.mirror_z;
        let hw_flange = b_flange * 0.5;
        let is_flat_washer = p.is_flat_washer();
        let r_wall_shaft = (p.wall_screw_d + 0.4) * 0.5;
        let r_wall_head = (p.wall_screw_d * 2.0 + 0.8) * 0.5;
        let r_shelf_shaft = (p.shelf_screw_d + 0.4) * 0.5;
        let r_shelf_head = (p.shelf_screw_d * 2.0 + 0.8) * 0.5;
        let r_wall_outer = if is_flat_washer {
            (r_wall_head * 1.18).max(r_wall_shaft * 2.55)
        } else {
            r_wall_head
        };
        let r_shelf_outer = if is_flat_washer {
            (r_shelf_head * 1.18).max(r_shelf_shaft * 2.55)
        } else {
            r_shelf_head
        };

        let sx = l / 240.0;
        let sy = h / 193.56;
        let sc_h = (sx * sy).sqrt();
        let inv_diag = 1.0 / l.hypot(h).max(1.0);
        let b_web_half = clamp_f64(
            5.0 * sx.powf(0.45) * p.load_scale.powf(0.30),
            3.4,
            (hw_flange - 6.0).max(4.0),
            5.0,
        );
        let k_fillet = (8.5 * sc_h).min((hw_flange - b_web_half) * 0.65).max(2.0);
        let t_frame_w = p.t_plate + 17.5 * sx;
        let t_frame_s = p.t_plate + 17.5 * sy;
        let t_chord = 17.5 * sc_h;
        let half_strut = 4.8 * sc_h;
        let k_win = 7.5 * sc_h;
        let x_split = 0.48 * l;
        let d_split = 0.48 * h;
        let r_edge = 0.8_f64;

        let z_off_w = (hw_flange * 0.66)
            .max(13.5 * (b_flange / 40.0))
            .min(hw_flange - r_wall_outer - 1.5)
            .max(b_web_half + r_wall_outer + 1.2);
        let z_off_s = (hw_flange * 0.66)
            .max(13.5 * (b_flange / 40.0))
            .min(hw_flange - r_shelf_outer - 1.5)
            .max(b_web_half + r_shelf_outer + 1.2);

        let y_top_w = h - (49.4 * sy).max(p.t_plate + 12.0);
        let y_bot_w = (h - 151.5 * sy).max((r_wall_outer + 3.0).max(18.0));
        let wall_holes = [
            (y_top_w, hw_flange - z_off_w),
            (y_top_w, hw_flange + z_off_w),
            (y_bot_w, hw_flange - z_off_w),
            (y_bot_w, hw_flange + z_off_w),
        ];

        let x_rear_s = (37.5 * sx).max(p.t_plate + 12.0);
        let x_front_s = (178.5 * sx).min(l - (r_shelf_outer + 3.0).max(18.0));
        let shelf_holes = [
            (x_rear_s, hw_flange - z_off_s),
            (x_rear_s, hw_flange + z_off_s),
            (x_front_s, hw_flange - z_off_s),
            (x_front_s, hw_flange + z_off_s),
        ];

        let min_x = -2.2_f64;
        let max_x = l + 2.2;
        let min_y = -2.2_f64;
        let max_y = h + 2.2;
        let min_z = -2.2_f64;
        let max_z = b_flange + 2.2;

        let nx = ((max_x - min_x) / step).ceil() as usize + 1;
        let ny = ((max_y - min_y) / step).ceil() as usize + 1;
        let nz = ((max_z - min_z) / step).ceil() as usize + 1;
        let stride_z = nx * ny;
        if stride_z * nz > MAX_VOXELS {
            return Err("Requested voxel resolution exceeds 65M safety budget.".to_string());
        }

        let mut tri_out_2d = vec![0.0_f64; stride_z];
        let mut web_2d = vec![0.0_f64; stride_z];
        for iy in 0..ny {
            let y = min_y + (iy as f64) * step;
            let d = h - y;
            let row = iy * nx;
            for ix in 0..nx {
                let x = min_x + (ix as f64) * step;
                let d_hyp = (x * h + d * l - l * h) * inv_diag;
                let d_out = (-x).max(x - l).max(-d).max(d - h).max(d_hyp);
                tri_out_2d[row + ix] = d_out;

                let b_chord = d_hyp + t_chord;
                let perp_spoke = (x * h - d * l) * inv_diag;
                let w1 = smax_cubic(smax_cubic(t_frame_w - x, (d_split + half_strut) - d, k_win), b_chord, k_win);
                let w2 = smax_cubic(smax_cubic(t_frame_w - x, d - (d_split - half_strut), k_win), perp_spoke + half_strut, k_win);
                let w3 = smax_cubic(smax_cubic(t_frame_s - d, x - (x_split - half_strut), k_win), -perp_spoke + half_strut, k_win);
                let w4 = smax_cubic(smax_cubic(t_frame_s - d, (x_split + half_strut) - x, k_win), b_chord, k_win);
                web_2d[row + ix] = d_out.max(-w1).max(-w2).max(-w3).max(-w4);
            }
        }

        let mut data = vec![0.0_f32; stride_z * nz];
        data.par_chunks_mut(stride_z)
            .enumerate()
            .for_each(|(iz, slice)| {
                let z_shift = min_z + (iz as f64) * step;
                let z_local = if mirror_z { b_flange - z_shift } else { z_shift };
                let abs_z = (z_local - hw_flange).abs();
                let d_z_flange = abs_z - hw_flange;
                let d_z_web = abs_z - b_web_half;

                for iy in 0..ny {
                    let y = min_y + (iy as f64) * step;
                    let d = h - y;
                    let row2 = iy * nx;
                    for ix in 0..nx {
                        let x = min_x + (ix as f64) * step;
                        let d_out = tri_out_2d[row2 + ix];
                        let d_w2 = web_2d[row2 + ix];
                        let d_wall_pl = (-x).max(x - p.t_plate);
                        let d_shelf_pl = (-d).max(d - p.t_plate);
                        let d_flange_raw = d_wall_pl.min(d_shelf_pl).max(d_out).max(d_z_flange);
                        let qw1 = d_w2 + r_edge;
                        let qw2 = d_z_web + r_edge;
                        let d_web_3d = (qw1.max(0.0) * qw1.max(0.0) + qw2.max(0.0) * qw2.max(0.0)).sqrt()
                            + qw1.max(qw2).min(0.0)
                            - r_edge;

                        let mut d_solid = smin_cubic(d_flange_raw, d_web_3d, k_fillet)
                            .max(d_out)
                            .max(d_z_flange);

                        if x <= p.t_plate + 10.0 {
                            for &(hy, hz) in &wall_holes {
                                let dy = y - hy;
                                if dy.abs() > r_wall_outer + 1.5 { continue; }
                                let dz = z_local - hz;
                                if dz.abs() > r_wall_outer + 1.5 { continue; }
                                let r = (dy * dy + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(x, p.t_plate, r_wall_shaft, r_wall_head, is_flat_washer);
                                let d_hole = (r - r_prof).max(x - (p.t_plate + 8.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }

                        if y >= h - p.t_plate - 10.0 {
                            let depth = h - y;
                            for &(hx, hz) in &shelf_holes {
                                let dx = x - hx;
                                if dx.abs() > r_shelf_outer + 1.5 { continue; }
                                let dz = z_local - hz;
                                if dz.abs() > r_shelf_outer + 1.5 { continue; }
                                let r = (dx * dx + dz * dz).sqrt();
                                let r_prof = eval_screw_hole_r(depth, p.t_plate, r_shelf_shaft, r_shelf_head, is_flat_washer);
                                let d_hole = (r - r_prof).max(depth - (p.t_plate + 8.0));
                                d_solid = d_solid.max(-d_hole);
                            }
                        }

                        slice[row2 + ix] = d_solid as f32;
                    }
                }
            });

        Ok(Grid3D { data, nx, ny, nz, min_x, min_y, min_z, step })
    }
}

struct TopoSeg {
    grp: usize,
    ax: f64,
    ay: f64,
    az: f64,
    ra: f64,
    bx: f64,
    by: f64,
    bz: f64,
    rb: f64,
    min_x: f64,
    max_x: f64,
    min_y: f64,
    max_y: f64,
}

const COMPACT_RAW_SEGS: [[f64; 8]; 9] = [
    [  4.0,   8.0, 10.8, 3.6,   16.5,  19.5,  6.8, 4.5],
    [ 16.5,  19.5,  6.8, 4.5,   39.0,  41.0,  1.2, 6.2],
    [ 39.0,  41.0,  1.2, 6.2,   66.0,  72.0,  1.4, 6.5],
    [ 66.0,  72.0,  1.4, 6.5,   89.0,  97.0,  7.8, 4.0],
    [ 89.0,  97.0,  7.8, 4.0,  110.0, 121.0, 10.8, 3.8],
    [ 66.0,  81.0,  6.2, 2.7,   77.0, 121.0,  9.2, 2.9],
    [ 68.0,  78.0,  4.8, 3.0,   84.0, 100.0,  8.6, 2.8],
    [ 84.0, 100.0,  8.6, 2.8,   97.0, 121.0,  9.6, 3.0],
    [  4.0,  90.5,  4.5, 3.3,   20.0,  92.0,  2.0, 2.9],
];

const GENARCH_RAW_SEGS: [[f64; 8]; 13] = [
    [  4.5,  13.0, 15.0, 5.8,   21.0,  26.0,  8.5, 6.8],
    [ 21.0,  26.0,  8.5, 6.8,   35.0,  38.0,  2.5, 8.2],
    [ 35.0,  38.0,  2.5, 8.2,   48.0,  58.0, 10.5, 8.2],
    [ 48.0,  58.0, 10.5, 8.2,   60.0,  84.0, 14.0, 8.4],
    [ 60.0,  84.0, 14.0, 8.4,   73.0, 110.0, 13.8, 8.6],
    [ 73.0, 110.0, 13.8, 8.6,   82.0, 124.0, 10.5, 7.6],
    [ 60.0,  84.0, 14.0, 8.4,   64.0, 124.0, 16.5, 7.2],
    [  4.5,  99.0, 10.2, 5.6,   17.0, 114.0, 10.8, 6.4],
    [ 17.0, 114.0, 10.8, 6.4,   33.0, 124.0,  8.2, 6.8],
    [ 29.0, 118.0,  6.5, 6.8,   43.0,  94.0,  3.2, 7.6],
    [ 43.0,  94.0,  3.2, 7.6,   52.0,  72.0,  9.2, 6.8],
    [  4.0,  74.0,  9.2, 4.2,   45.0,  72.0, 10.2, 4.6],
    [  4.0,  43.0,  9.2, 4.0,   32.0,  41.0,  7.5, 4.4],
];

#[inline]
fn eval_screw_hole_r(depth: f64, t_plate: f64, r_shaft: f64, r_head: f64, is_flat_washer: bool) -> f64 {
    if is_flat_washer {
        let r_washer = (r_head * 1.18).max(r_shaft * 2.55);
        let seat_depth = (t_plate * 0.55).min(t_plate - 1.2).max(2.2);
        if depth < seat_depth { r_shaft } else { r_washer }
    } else {
        let cone_start = (t_plate - (r_head - r_shaft)).max(1.5);
        if depth < cone_start {
            r_shaft
        } else if depth < t_plate + 0.1 {
            r_shaft + (depth - cone_start)
        } else {
            r_head + 0.4
        }
    }
}

#[inline]
fn sd_box_2d(px: f64, py: f64, hx: f64, hy: f64) -> f64 {
    let qx = px.abs() - hx;
    let qy = py.abs() - hy;
    (qx.max(0.0) * qx.max(0.0) + qy.max(0.0) * qy.max(0.0)).sqrt() + qx.max(qy).min(0.0)
}

const TOPO_RAW_SEGS: [[f64; 8]; 13] = [
    [  4.5,  17.5, 13.0, 4.80,   24.0,  31.0, 10.2, 4.80],
    [ 24.0,  31.0, 10.2, 4.80,   46.0,  48.0,  4.8, 5.60],
    [ 46.0,  48.0,  4.8, 5.60,   74.0,  70.0,  1.8, 6.60],
    [ 74.0,  70.0,  1.8, 6.60,  102.0,  91.0,  2.2, 7.00],
    [102.0,  91.0,  2.2, 7.00,  128.0, 112.0,  9.6, 4.20],
    [128.0, 112.0,  9.6, 4.20,  153.0, 132.0, 10.6, 3.80],
    [153.0, 132.0, 10.6, 3.80,  175.0, 146.0, 12.2, 4.00],
    [ 17.5, 137.5, 12.4, 4.20,   69.0, 104.0, 10.8, 3.30],
    [ 69.0, 104.0, 10.8, 3.30,   96.0,  97.0,  9.8, 3.70],
    [ 96.0,  97.0,  9.8, 3.70,  102.0,  91.0,  3.2, 5.20],
    [ 69.0, 104.0, 10.8, 2.35,   75.0, 146.0, 11.4, 2.65],
    [ 96.0,  97.0,  9.8, 2.55,  108.0, 146.0, 11.0, 2.85],
    [121.0, 106.0,  9.6, 2.45,  136.0, 146.0, 10.8, 2.75],
];

#[inline]
#[allow(clippy::too_many_arguments)]
fn sd_tapered_capsule_3d(
    px: f64,
    py: f64,
    pz: f64,
    ax: f64,
    ay: f64,
    az: f64,
    ra: f64,
    bx: f64,
    by: f64,
    bz: f64,
    rb: f64,
) -> f64 {
    let vx = bx - ax;
    let vy = by - ay;
    let vz = bz - az;
    let wx = px - ax;
    let wy = py - ay;
    let wz = pz - az;
    let vv = vx * vx + vy * vy + vz * vz;
    let t = if vv > 1e-12 {
        ((wx * vx + wy * vy + wz * vz) / vv).clamp(0.0, 1.0)
    } else {
        0.0
    };
    let dx = wx - vx * t;
    let dy = wy - vy * t;
    let dz = wz - vz * t;
    let r = ra + (rb - ra) * t;
    (dx * dx + dy * dy + dz * dz).sqrt() - r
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
fn smin_cubic(a: f64, b: f64, k: f64) -> f64 {
    if k <= 1e-6 {
        return a.min(b);
    }
    let h = (k - (a - b).abs()).max(0.0) / k;
    a.min(b) - h * h * h * k * (1.0 / 6.0)
}

#[inline]
fn smax_cubic(a: f64, b: f64, k: f64) -> f64 {
    -smin_cubic(-a, -b, k)
}

#[inline]
fn sd_rounded_box_2d(u: f64, v: f64, hu: f64, hv: f64, r: f64) -> f64 {
    let qu = u.abs() - (hu - r);
    let qv = v.abs() - (hv - r);
    let out_d = (qu.max(0.0) * qu.max(0.0) + qv.max(0.0) * qv.max(0.0)).sqrt();
    let in_d = qu.max(qv).min(0.0);
    out_d + in_d - r
}
