use flate2::write::DeflateEncoder;
use flate2::Compression;
use std::collections::HashMap;
use std::fs::File;
use std::io::{BufWriter, Write};
use std::path::Path;

use crate::bionic_core::{BracketParams, True3DBionicField, Vec3f};

// Pure-Rust IEEE 802.3 CRC-32 + PKZIP DEFLATE writer (replaces `zip` crate with zero CVE surface)
fn crc32_ieee(data: &[u8]) -> u32 {
    let mut crc = 0xFFFF_FFFF_u32;
    for &b in data {
        crc ^= u32::from(b);
        for _ in 0..8 {
            let mask = (crc & 1).wrapping_neg();
            crc = (crc >> 1) ^ (0xEDB8_8320_u32 & mask);
        }
    }
    !crc
}

fn write_zip_deflate(path: &Path, entries: &[(&str, &[u8])]) -> Result<u64, String> {
    struct PreparedEntry {
        name: Vec<u8>,
        crc: u32,
        uncomp_size: u32,
        comp: Vec<u8>,
        local_offset: u32,
    }

    let mut prepared = Vec::with_capacity(entries.len());
    for (name, data) in entries {
        let name_bytes = name.as_bytes().to_vec();
        let uncomp_size = u32::try_from(data.len()).map_err(|_| "ZIP entry exceeds 4 GiB limit")?;
        let crc = crc32_ieee(data);
        let mut enc = DeflateEncoder::new(Vec::new(), Compression::default());
        enc.write_all(data).map_err(|e| format!("DEFLATE encode failed: {e}"))?;
        let comp = enc.finish().map_err(|e| format!("DEFLATE finish failed: {e}"))?;
        prepared.push(PreparedEntry {
            name: name_bytes,
            crc,
            uncomp_size,
            comp,
            local_offset: 0,
        });
    }

    let file = File::create(path).map_err(|e| format!("Failed to create 3MF file: {e}"))?;
    let mut bw = BufWriter::with_capacity(65_536, file);
    let mut pos: u32 = 0;

    for e in &mut prepared {
        e.local_offset = pos;
        let comp_size = u32::try_from(e.comp.len()).map_err(|_| "Compressed ZIP entry exceeds 4 GiB")?;
        let name_len = u16::try_from(e.name.len()).map_err(|_| "ZIP entry filename too long")?;

        bw.write_all(&0x0403_4B50_u32.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&20_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&0x0800_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&8_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&0_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&0x5421_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&e.crc.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&comp_size.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&e.uncomp_size.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&name_len.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&0_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&e.name).map_err(|err| err.to_string())?;
        bw.write_all(&e.comp).map_err(|err| err.to_string())?;
        pos = pos
            .checked_add(30 + u32::from(name_len) + comp_size)
            .ok_or_else(|| "ZIP archive exceeds 4 GiB limit".to_string())?;
    }

    let cd_start = pos;
    for e in &prepared {
        let comp_size = u32::try_from(e.comp.len()).map_err(|_| "Compressed ZIP entry exceeds 4 GiB")?;
        let name_len = u16::try_from(e.name.len()).map_err(|_| "ZIP entry filename too long")?;

        bw.write_all(&0x0201_4B50_u32.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&20_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&20_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&0x0800_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&8_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&0_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&0x5421_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&e.crc.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&comp_size.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&e.uncomp_size.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&name_len.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&0_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&0_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&0_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&0_u16.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&0_u32.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&e.local_offset.to_le_bytes()).map_err(|err| err.to_string())?;
        bw.write_all(&e.name).map_err(|err| err.to_string())?;
        pos = pos
            .checked_add(46 + u32::from(name_len))
            .ok_or_else(|| "ZIP central directory exceeds 4 GiB limit".to_string())?;
    }

    let cd_size = pos - cd_start;
    let count = u16::try_from(prepared.len()).map_err(|_| "Too many ZIP entries")?;
    bw.write_all(&0x0605_4B50_u32.to_le_bytes()).map_err(|err| err.to_string())?;
    bw.write_all(&0_u16.to_le_bytes()).map_err(|err| err.to_string())?;
    bw.write_all(&0_u16.to_le_bytes()).map_err(|err| err.to_string())?;
    bw.write_all(&count.to_le_bytes()).map_err(|err| err.to_string())?;
    bw.write_all(&count.to_le_bytes()).map_err(|err| err.to_string())?;
    bw.write_all(&cd_size.to_le_bytes()).map_err(|err| err.to_string())?;
    bw.write_all(&cd_start.to_le_bytes()).map_err(|err| err.to_string())?;
    bw.write_all(&0_u16.to_le_bytes()).map_err(|err| err.to_string())?;

    bw.flush().map_err(|err| err.to_string())?;
    let total_written = u64::from(pos) + 22;
    Ok(total_written)
}

const MC_HEX: &str = "|083|019|183981|12a|08312a|92a029|2832a8a98|3b2|0b28b0|19023b|1b219b98b|3a1ba3|0a108a8ba|3903b9ba9|98aa8b|478|430734|019847|419471731|12a847|34730412a|92a902847|2a9297273794|8473b2|b47b24204|90184723b|47b94b9b2921|3a13ba784|1ba14b1047b4|47890b9bab03|47b4b99ba|954|954083|054150|854835315|12a954|30812a495|52a542402|2a5325354348|95423b|0b208b495|05401523b|21525828b485|a3ba13954|4950818a18ba|54050b5bab03|54858aa8b|978579|930953573|078017157|153357|978957a12|a12950530573|802825857a52|2a5253357|7957893b2|95797292027b|23b018178157|b21b17715|958857a13a3b|5705097b010aba0|ba0b03a50807570|ba57b5|a65|0835a6|9015a6|1831985a6|165261|165126308|965906026|598582526328|23ba65|b08b20a65|01923b5a6|5a61929b298b|63b653513|08b0b50515b6|3b6036065059|65969bb98|5a6478|43047365a|1905a6847|a65197173794|612651478|125526304347|847905065026|739794329596269|3b2784a65|5a647242027b|01947823b5a6|9219b294b7b45a6|8473b53515b6|51b5b610b7b404b|059065036b63847|65969b4797b9|a4964a|4a649a083|a01a60640|83181686461a|149124264|308129249264|024426|832824426|a49a64b23|08228b49a4a6|3b201606461a|64161a48121b8b1|964936913b63|8b1810b61914641|3b6360064|648b68|7a678a89a|0730a709a67a|a671a7178180|a67a71173|126168189867|269291679093739|780706602|732672|23ba68a89867|20727b09767a9a7|1801781a767a23b|b21b17a61671|896867916b63136|091b67|7807063b0b60|7b6|76b|308b76|019b76|819831b76|a126b7|12a3086b7|2902a96b7|6b72a3a83a98|723627|708760620|276237019|162186198876|a76a17137|a7617a187108|03707a0a96a7|76a7a88a9|684b86|36b306046|86b846901|946963931b36|6846b82a1|12a30b06b046|4b846b0292a9|a93a32943b36463|823842462|042462|190234246438|194142246|8138618466a1|a10a06604|4634386a3039a93|a946a4|49576b|083495b76|50154076b|b76834354315|954a1276b|6b712a083495|76b54a42a402|348354325a52b76|723762549|954086062687|362376150540|628687218485158|954a16176137|16a176107870954|40a4a503a6a737a|76a7a854a48a|6956b9b89|36b063056095|0b805b01556b|6b3635531|12a95b9b8b56|0b306b09656912a|b85b56805a52025|6b36352a3a53|589528562382|956960062|158180568382628|156216|13616a386569896|a10a06950560|03856a|a56|b5a75b|b5ab75830|5b75ab190|a75ab7981831|b12b71751|08312717572b|9759279022b7|75272b592328982|25a235375|820852875a25|9015a35373a2|982921872a25752|135375|087071175|903935537|987597|5845a8ab8|5045b05abb30|01984a8aba45|ab4a45b34941314|2512852b8458|04b0b345b2b151b|0250592b5458b85|9452b3|25a352345384|5a2524420|3a235a385458019|5a2524192942|845853351|045105|845853905035|945|4b749b9ab|0834979b79ab|1ab1b414074b|3143481a474bab4|4b79b492b912|9749b791b2b1083|b74b42240|b74b42834324|29a279237749|9a7974a27870207|37a3a274a1a040a|1a2874|491417713|491417081871|403743|487|9a8ab8|30939bb9a|01a0a88ab|31ab3a|12b1b99b8|30939b1292b9|02b80b|32b|23828aa89|9a2092|23828a0181a8|1a2|138918|091|038|";

const C_OFF: [[usize; 3]; 8] = [
    [0, 0, 0],
    [1, 0, 0],
    [1, 1, 0],
    [0, 1, 0],
    [0, 0, 1],
    [1, 0, 1],
    [1, 1, 1],
    [0, 1, 1],
];

const E_PAIR: [[usize; 2]; 12] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
];

fn build_mc_tables() -> ([[i8; 16]; 256], [u16; 256]) {
    let mut tri_table = [[-1_i8; 16]; 256];
    let mut edge_mask = [0_u16; 256];

    for (c, seg) in MC_HEX.split('|').take(256).enumerate() {
        let mut mask = 0_u16;
        for (i, ch) in seg.chars().enumerate().take(16) {
            if let Some(d) = ch.to_digit(16) {
                let edge_idx = d as usize;
                tri_table[c][i] = edge_idx as i8;
                mask |= 1_u16 << edge_idx;
            }
        }
        edge_mask[c] = mask;
    }

    (tri_table, edge_mask)
}

pub struct Mesh3D {
    pub verts: Vec<Vec3f>,
    pub tris: Vec<[u32; 3]>,
    pub vol_cm3: f64,
    pub watertight: bool,
    pub boundary_edges: usize,
    pub non_manifold_edges: usize,
}

pub fn generate_mesh(params: BracketParams, step_3d: f64, smooth_iters: usize) -> Result<Mesh3D, String> {
    let smooth_iters = smooth_iters.min(14);
    let field = True3DBionicField::new(params);
    let grid = field.build_symmetric_3d_grid(step_3d)?;
    let (tri_table, edge_mask) = build_mc_tables();

    let nx = grid.nx;
    let ny = grid.ny;
    let nz = grid.nz;
    let stride_z = nx * ny;

    let mut verts: Vec<Vec3f> = Vec::with_capacity(220_000);
    let mut tris: Vec<[u32; 3]> = Vec::with_capacity(440_000);
    let mut edge_map: HashMap<u64, u32> = HashMap::with_capacity(350_000);
    let mut v_list = [0_u32; 12];
    let mut val = [0.0_f32; 8];

    for iz in 0..nz.saturating_sub(1) {
        for iy in 0..ny.saturating_sub(1) {
            for ix in 0..nx.saturating_sub(1) {
                let mut c_idx = 0_usize;
                for c in 0..8 {
                    let v = grid.data
                        [(iz + C_OFF[c][2]) * stride_z + (iy + C_OFF[c][1]) * nx + (ix + C_OFF[c][0])];
                    val[c] = v;
                    if v < 0.0 {
                        c_idx |= 1 << c;
                    }
                }
                let em = edge_mask[c_idx];
                if em == 0 {
                    continue;
                }

                for e in 0..12 {
                    if (em & (1 << e)) == 0 {
                        continue;
                    }
                    let c0 = E_PAIR[e][0];
                    let c1 = E_PAIR[e][1];
                    let x0 = ix + C_OFF[c0][0];
                    let y0 = iy + C_OFF[c0][1];
                    let z0 = iz + C_OFF[c0][2];
                    let x1 = ix + C_OFF[c1][0];
                    let y1 = iy + C_OFF[c1][1];
                    let z1 = iz + C_OFF[c1][2];
                    let axis: u64 = if x0 != x1 {
                        0
                    } else if y0 != y1 {
                        1
                    } else {
                        2
                    };
                    let key = (((z0.min(z1) as u64) * (ny as u64) + (y0.min(y1) as u64))
                        * (nx as u64)
                        + (x0.min(x1) as u64))
                        * 3
                        + axis;

                    let vi = match edge_map.get(&key) {
                        Some(&existing) => existing,
                        None => {
                            let denom = val[c0] - val[c1];
                            let mu = if denom.abs() > 1e-7 {
                                (val[c0] / denom).clamp(0.0, 1.0)
                            } else {
                                0.5
                            };
                            let idx = verts.len() as u32;
                            verts.push(Vec3f::new(
                                (grid.min_x + ((x0 as f64) + (mu as f64) * ((x1 as f64) - (x0 as f64))) * step_3d) as f32,
                                (grid.min_y + ((y0 as f64) + (mu as f64) * ((y1 as f64) - (y0 as f64))) * step_3d) as f32,
                                (grid.min_z + ((z0 as f64) + (mu as f64) * ((z1 as f64) - (z0 as f64))) * step_3d) as f32,
                            ));
                            edge_map.insert(key, idx);
                            idx
                        }
                    };
                    v_list[e] = vi;
                }

                let row = &tri_table[c_idx];
                let mut t = 0;
                while t + 2 < 16 && row[t] != -1 {
                    let i0 = v_list[row[t] as usize];
                    let i1 = v_list[row[t + 2] as usize];
                    let i2 = v_list[row[t + 1] as usize];
                    if i0 != i1 && i1 != i2 && i2 != i0 {
                        tris.push([i0, i1, i2]);
                    }
                    t += 3;
                }
            }
        }
    }

    // Feature-preserving Taubin smoothing (pins planar faces X=0 and Y=H)
    let nv = verts.len();
    if smooth_iters > 0 && nv > 0 {
        let mut adj: Vec<Vec<u32>> = vec![Vec::with_capacity(6); nv];
        for &[a, b, c] in &tris {
            let push_unique = |list: &mut Vec<u32>, v: u32| {
                if !list.contains(&v) {
                    list.push(v);
                }
            };
            push_unique(&mut adj[a as usize], b);
            push_unique(&mut adj[b as usize], a);
            push_unique(&mut adj[b as usize], c);
            push_unique(&mut adj[c as usize], b);
            push_unique(&mut adj[c as usize], a);
            push_unique(&mut adj[a as usize], c);
        }

        let snap_tol = (step_3d * 0.35) as f32;
        let h_top = field.params.h as f32;
        let mut pin = vec![0_u8; nv];
        for (i, v) in verts.iter_mut().enumerate() {
            let mut m = 0_u8;
            if v.x.abs() < snap_tol {
                m |= 1;
                v.x = 0.0;
            }
            if (v.y - h_top).abs() < snap_tol {
                m |= 2;
                v.y = h_top;
            }
            pin[i] = m;
        }

        let mut tmp = vec![Vec3f::new(0.0, 0.0, 0.0); nv];
        let weights = [0.45_f32, -0.47_f32];
        for _it in 0..smooth_iters {
            for &w in &weights {
                for i in 0..nv {
                    let pm = pin[i];
                    let nbs = &adj[i];
                    let mut sum = Vec3f::new(0.0, 0.0, 0.0);
                    let mut cnt = 0_u32;
                    for &j in nbs {
                        let ju = j as usize;
                        if pm != 0 && (pin[ju] & pm) != pm {
                            continue;
                        }
                        sum = sum.add(verts[ju]);
                        cnt += 1;
                    }
                    if cnt < 2 {
                        tmp[i] = verts[i];
                        continue;
                    }
                    let avg = sum.scale(1.0 / (cnt as f32));
                    let v_cur = verts[i];
                    let mut p_new = v_cur.add(avg.sub(v_cur).scale(w));
                    if (pm & 1) != 0 {
                        p_new.x = 0.0;
                    }
                    if (pm & 2) != 0 {
                        p_new.y = h_top;
                    }
                    tmp[i] = p_new;
                }
                verts.copy_from_slice(&tmp);
            }
        }
    }

    // Watertightness & volume check
    let mut edge_cnt: HashMap<u64, u32> = HashMap::with_capacity(tris.len() * 2);
    let mut vol_mm3 = 0.0_f64;

    for &[i0, i1, i2] in &tris {
        let a = verts[i0 as usize];
        let b = verts[i1 as usize];
        let c = verts[i2 as usize];
        vol_mm3 += (a.x as f64) * ((b.y as f64) * (c.z as f64) - (b.z as f64) * (c.y as f64))
            + (a.y as f64) * ((b.z as f64) * (c.x as f64) - (b.x as f64) * (c.z as f64))
            + (a.z as f64) * ((b.x as f64) * (c.y as f64) - (b.y as f64) * (c.x as f64));

        for (u, v) in [(i0, i1), (i1, i2), (i2, i0)] {
            let lo = u.min(v) as u64;
            let hi = u.max(v) as u64;
            let k = (lo << 32) | hi;
            *edge_cnt.entry(k).or_insert(0) += 1;
        }
    }

    let mut boundary_edges = 0_usize;
    let mut non_manifold_edges = 0_usize;
    for &cnt in edge_cnt.values() {
        if cnt == 1 {
            boundary_edges += 1;
        } else if cnt != 2 {
            non_manifold_edges += 1;
        }
    }

    Ok(Mesh3D {
        verts,
        tris,
        vol_cm3: (vol_mm3 / 6.0).abs() / 1000.0,
        watertight: boundary_edges == 0 && non_manifold_edges == 0,
        boundary_edges,
        non_manifold_edges,
    })
}

pub fn mirror_mesh_z(mesh: &Mesh3D, b_flange: f64) -> Mesh3D {
    let bf = b_flange as f32;
    let verts = mesh
        .verts
        .iter()
        .map(|v| Vec3f::new(v.x, v.y, bf - v.z))
        .collect();
    let tris = mesh
        .tris
        .iter()
        .map(|&[i0, i1, i2]| [i0, i2, i1])
        .collect();

    Mesh3D {
        verts,
        tris,
        vol_cm3: mesh.vol_cm3,
        watertight: mesh.watertight,
        boundary_edges: mesh.boundary_edges,
        non_manifold_edges: mesh.non_manifold_edges,
    }
}

fn design_labels(p: &BracketParams) -> (&'static str, &'static str) {
    if p.is_bionic_sym() {
        ("Bionischer Regalhalter Sym.", "Bionik_Sym_Regalhalter")
    } else if p.is_compact() {
        ("Kompakt-Regalhalter", "Kompakt_Regalhalter")
    } else if p.is_topology() {
        ("Topologie-Regalhalter", "Topologie_Regalhalter")
    } else if p.is_genarch() {
        ("X-Bogen-Regalhalter", "XBogen_Regalhalter")
    } else if p.is_brace() {
        ("Streben-Regalhalter", "Streben_Regalhalter")
    } else if p.is_truss() {
        ("Fachwerk-Regalhalter", "Fachwerk_Regalhalter")
    } else if p.is_tough() {
        ("Schwerlast-Winkel H", "Schwerlast_Winkel_H")
    } else if p.is_ttruss() {
        ("T-Profil-Fachwerk I", "TProfil_Fachwerk_I")
    } else {
        ("Bionischer Regalhalter", "Bionik_Regalhalter")
    }
}

fn escape_xml(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for ch in s.chars() {
        match ch {
            '&' => out.push_str("&amp;"),
            '<' => out.push_str("&lt;"),
            '>' => out.push_str("&gt;"),
            '"' => out.push_str("&quot;"),
            '\'' => out.push_str("&apos;"),
            _ => out.push(ch),
        }
    }
    out
}

pub fn orient_mesh_for_export(mesh: &Mesh3D, p: &BracketParams) -> Mesh3D {
    let bf = p.b_flange as f32;
    let is_flat = p.export_orient.trim().eq_ignore_ascii_case("flat");
    let mut verts: Vec<Vec3f> = if p.is_export_tilted45() {
        let c = 0.70710678_f32;
        mesh.verts
            .iter()
            .map(|v| Vec3f::new(bf - v.z, (v.x + v.y) * c, (v.x - v.y) * c))
            .collect()
    } else if !is_flat {
        // Default: upright — wall side flat on z = 0
        mesh.verts
            .iter()
            .map(|v| Vec3f::new(bf - v.z, v.y, v.x))
            .collect()
    } else {
        mesh.verts.clone()
    };
    // Center X/Y footprint on (0, 0) for uniform heated-bed positioning, with z_min = 0
    let (mut min_x, mut max_x) = (f32::INFINITY, f32::NEG_INFINITY);
    let (mut min_y, mut max_y) = (f32::INFINITY, f32::NEG_INFINITY);
    let mut min_z = f32::INFINITY;
    for v in &verts {
        if v.x < min_x { min_x = v.x; }
        if v.x > max_x { max_x = v.x; }
        if v.y < min_y { min_y = v.y; }
        if v.y > max_y { max_y = v.y; }
        if v.z < min_z { min_z = v.z; }
    }
    let cx = if min_x.is_finite() && max_x.is_finite() { (min_x + max_x) * 0.5 } else { 0.0 };
    let cy = if min_y.is_finite() && max_y.is_finite() { (min_y + max_y) * 0.5 } else { 0.0 };
    let shift_z = if min_z.is_finite() { min_z } else { 0.0 };
    for v in &mut verts {
        v.x -= cx;
        v.y -= cy;
        v.z -= shift_z;
    }
    Mesh3D {
        verts,
        tris: mesh.tris.clone(),
        vol_cm3: mesh.vol_cm3,
        watertight: mesh.watertight,
        boundary_edges: mesh.boundary_edges,
        non_manifold_edges: mesh.non_manifold_edges,
    }
}

pub fn write_binary_stl(path: &Path, mesh_in: &Mesh3D, p: &BracketParams) -> Result<u64, String> {
    let mesh = orient_mesh_for_export(mesh_in, p);
    let file = File::create(path).map_err(|e| format!("Failed to create STL file: {e}"))?;
    let mut bw = BufWriter::with_capacity(65_536, file);

    let mut hdr = [0_u8; 80];
    let side = if p.mirror_z { "R" } else { "L" };
    let (prefix, _) = design_labels(p);
    let title = format!(
        "{} v3.8 {:.0}x{:.0}x{:.0}mm ({} Side)",
        prefix, p.l, p.h, p.b_flange, side
    );
    let title_bytes = title.as_bytes();
    let copy_len = title_bytes.len().min(80);
    hdr[..copy_len].copy_from_slice(&title_bytes[..copy_len]);
    bw.write_all(&hdr).map_err(|e| e.to_string())?;

    let tri_count = mesh.tris.len() as u32;
    bw.write_all(&tri_count.to_le_bytes())
        .map_err(|e| e.to_string())?;

    for &[i0, i1, i2] in &mesh.tris {
        let a = mesh.verts[i0 as usize];
        let b = mesh.verts[i1 as usize];
        let c = mesh.verts[i2 as usize];
        let n = Vec3f::cross(b.sub(a), c.sub(a)).normalized();

        for val in [n.x, n.y, n.z, a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z] {
            bw.write_all(&val.to_le_bytes()).map_err(|e| e.to_string())?;
        }
        bw.write_all(&0_u16.to_le_bytes())
            .map_err(|e| e.to_string())?;
    }

    bw.flush().map_err(|e| e.to_string())?;
    Ok(84 + (mesh.tris.len() as u64) * 50)
}

fn write_3mf_object<W: Write>(
    bw: &mut W,
    id: u32,
    name: &str,
    mesh: &Mesh3D,
) -> Result<(), String> {
    writeln!(
        bw,
        "    <object id=\"{}\" name=\"{}\" type=\"model\">\n      <mesh>\n        <vertices>",
        id, escape_xml(name)
    )
    .map_err(|e| e.to_string())?;

    for v in &mesh.verts {
        writeln!(
            bw,
            "          <vertex x=\"{:.4}\" y=\"{:.4}\" z=\"{:.4}\"/>",
            v.x, v.y, v.z
        )
        .map_err(|e| e.to_string())?;
    }

    writeln!(bw, "        </vertices>\n        <triangles>").map_err(|e| e.to_string())?;
    for &[i0, i1, i2] in &mesh.tris {
        writeln!(
            bw,
            "          <triangle v1=\"{}\" v2=\"{}\" v3=\"{}\"/>",
            i0, i1, i2
        )
        .map_err(|e| e.to_string())?;
    }
    writeln!(
        bw,
        "        </triangles>\n      </mesh>\n    </object>"
    )
    .map_err(|e| e.to_string())?;
    Ok(())
}

struct ResolvedSlicerExport {
    profile: &'static str,
    orient: &'static str,
    wall_loops: u32,
    infill_pct: u32,
    infill_pattern: &'static str,
    orca_infill_pattern: &'static str,
    prusa_infill_pattern: &'static str,
    layer_height: f64,
    line_width: f64,
    top_bot_layers: u32,
    enable_support: bool,
    support_interface_mode: &'static str,
    support_top_z_mm: f64,
    support_advice: &'static str,
    fiber_advice: &'static str,
    material_note: &'static str,
}

fn map_infill_patterns(raw: Option<&str>) -> (&'static str, &'static str, &'static str) {
    match raw.map(|s| s.trim().to_ascii_lowercase()).as_deref() {
        Some("cubic") => ("cubic", "cubic", "cubic"),
        Some("adaptive_cubic") => ("adaptive_cubic", "adaptivecubic", "adaptivecubic"),
        Some("triangles") => ("triangles", "triangles", "triangles"),
        Some("tri_hexagon") => ("tri_hexagon", "tri-hexagon", "trihexagon"),
        Some("grid") => ("grid", "grid", "grid"),
        Some("honeycomb") => ("honeycomb", "honeycomb", "honeycomb"),
        Some("honeycomb3d") => ("honeycomb3d", "3dhoneycomb", "3dhoneycomb"),
        Some("rectilinear") => ("rectilinear", "rectilinear", "rectilinear"),
        Some("concentric") => ("concentric", "concentric", "concentric"),
        Some("cross") => ("cross", "crosshatch", "gyroid"),
        Some("lightning") => ("lightning", "lightning", "lightning"),
        _ => ("gyroid", "gyroid", "gyroid"),
    }
}

fn resolve_slicer_export(p: &BracketParams) -> ResolvedSlicerExport {
    let profile = match p.slicer_profile.trim().to_ascii_lowercase().as_str() {
        "anycubic" => "anycubic",
        "prusa" => "prusa",
        "cura" => "cura",
        "all_profiles" => "all_profiles",
        _ => "universal",
    };
    let orient = if p.is_export_tilted45() {
        "tilted45"
    } else if p.export_orient.trim().eq_ignore_ascii_case("flat") {
        "flat"
    } else {
        "upright"
    };
    let wall_loops = p.slicer_walls.unwrap_or(4).clamp(2, 10);
    let infill_pct = p.slicer_infill_pct.unwrap_or(35).min(100);
    let (infill_pattern, orca_infill_pattern, prusa_infill_pattern) =
        map_infill_patterns(p.slicer_infill_pattern.as_deref());
    let layer_height = p
        .slicer_layer_height_mm
        .filter(|v| v.is_finite())
        .map(|v| (v.clamp(0.08, 0.40) * 100.0).round() / 100.0)
        .unwrap_or(0.20);
    let line_width = p
        .slicer_line_width_mm
        .filter(|v| v.is_finite())
        .map(|v| (v.clamp(0.30, 1.20) * 100.0).round() / 100.0)
        .unwrap_or(0.42);
    let top_bot_layers = p.slicer_top_bot_layers.unwrap_or(5).clamp(2, 12);
    let support_interface_mode = match p.support_interface_mode.trim().to_ascii_lowercase().as_str() {
        "ironed_interface" => "ironed_interface",
        "petg_interface" => "petg_interface",
        _ => "standard",
    };
    let enable_support = if orient == "tilted45" || orient == "upright" || support_interface_mode != "standard" {
        true
    } else {
        !p.is_support_free_flat()
    };
    let support_top_z_mm = match support_interface_mode {
        "petg_interface" => 0.0,
        _ => 0.2, // Strictly >= 0.2 mm for single-material ironed_interface & standard
    };
    let support_advice = match support_interface_mode {
        "petg_interface" => "Multi-material PETG interface for PLA bracket (AMS/MMU/Toolchanger): 2 top layers, 0mm Z-distance, 0mm spacing. CRITICAL: increase PETG->PLA purge/flushing volume!",
        "ironed_interface" => "Single-material support-interface ironing (Bambu Studio >= 2.9.1 Develop mode): rectilinear, 0mm spacing, Top Z-distance MUST stay >= 0.2mm.",
        _ => "Standard single-material support (tree build-plate only).",
    };
    let fiber_advice = match orient {
        "tilted45" => "45-deg tilted pose: layers cut diagonally across corner; zero 90-deg delamination plane; enable tree support build-plate only.",
        "upright" => "Upright Z-layer pose: planar wall back; use 5-6 walls, +5-10C nozzle temp, max 25-30% fan, +-45 deg Gyroid for Z-layer adhesion.",
        _ if enable_support => "Side-lying X/Y pose: optimal continuous tensile loops along struts and flanges; build-plate tree support recommended.",
        _ => "Side-lying X/Y pose: optimal continuous tensile loops; prints virtually support-free.",
    };
    ResolvedSlicerExport {
        profile,
        orient,
        wall_loops,
        infill_pct,
        infill_pattern,
        orca_infill_pattern,
        prusa_infill_pattern,
        layer_height,
        line_width,
        top_bot_layers,
        enable_support,
        support_interface_mode,
        support_top_z_mm,
        support_advice,
        fiber_advice,
        material_note: "Verify filament temperatures, nozzle type (hardened for CF), and cooling in your slicer before printing. Recommended: PETG, PETG-CF, or ASA.",
    }
}

fn build_orca_project_settings_json(sp: &ResolvedSlicerExport) -> Vec<u8> {
    let mut map = serde_json::Map::new();
    map.insert("from".into(), serde_json::json!("project"));
    map.insert("wall_loops".into(), serde_json::json!(sp.wall_loops.to_string()));
    map.insert("sparse_infill_density".into(), serde_json::json!(format!("{}%", sp.infill_pct)));
    map.insert("sparse_infill_pattern".into(), serde_json::json!(sp.orca_infill_pattern));
    map.insert("layer_height".into(), serde_json::json!(format!("{}", sp.layer_height)));
    map.insert("initial_layer_print_height".into(), serde_json::json!(format!("{}", sp.layer_height)));
    map.insert("line_width".into(), serde_json::json!(format!("{}", sp.line_width)));
    map.insert("top_shell_layers".into(), serde_json::json!(sp.top_bot_layers.to_string()));
    map.insert("bottom_shell_layers".into(), serde_json::json!(sp.top_bot_layers.to_string()));
    map.insert("enable_support".into(), serde_json::json!(if sp.enable_support { "1" } else { "0" }));
    map.insert("support_type".into(), serde_json::json!("tree(auto)"));
    map.insert("support_on_build_plate_only".into(), serde_json::json!("1"));
    match sp.support_interface_mode {
        "ironed_interface" => {
            map.insert("support_interface_pattern".into(), serde_json::json!("rectilinear"));
            map.insert("support_interface_spacing".into(), serde_json::json!("0"));
            map.insert("support_interface_top_layers".into(), serde_json::json!("2"));
            map.insert("support_top_z_distance".into(), serde_json::json!(format!("{}", sp.support_top_z_mm.max(0.2))));
        }
        "petg_interface" => {
            map.insert("support_interface_filament".into(), serde_json::json!("2"));
            map.insert("support_interface_spacing".into(), serde_json::json!("0"));
            map.insert("support_interface_top_layers".into(), serde_json::json!("2"));
            map.insert("support_top_z_distance".into(), serde_json::json!("0"));
        }
        _ => {}
    }
    let val = serde_json::Value::Object(map);
    let mut s = serde_json::to_string_pretty(&val).unwrap_or_else(|_| "{}".to_string());
    s.push('\n');
    s.into_bytes()
}

fn build_orca_model_settings_xml(
    objects: &[(u32, &str, &Mesh3D, Option<String>)],
    sp: &ResolvedSlicerExport,
) -> Vec<u8> {
    let mut s = String::from("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<config>\n");
    for (id, name, _, _) in objects {
        s.push_str(&format!(
            "  <object id=\"{id}\">\n\
             \x20   <metadata key=\"name\" value=\"{name_esc}\"/>\n\
             \x20   <metadata key=\"extruder\" value=\"1\"/>\n\
             \x20   <metadata key=\"wall_loops\" value=\"{walls}\"/>\n\
             \x20   <metadata key=\"sparse_infill_density\" value=\"{infill}%\"/>\n\
             \x20   <metadata key=\"sparse_infill_pattern\" value=\"{pat}\"/>\n\
             \x20   <metadata key=\"layer_height\" value=\"{lh}\"/>\n\
             \x20   <metadata key=\"line_width\" value=\"{lw}\"/>\n\
             \x20   <metadata key=\"top_shell_layers\" value=\"{tb}\"/>\n\
             \x20   <metadata key=\"bottom_shell_layers\" value=\"{tb}\"/>\n\
             \x20   <metadata key=\"enable_support\" value=\"{sup}\"/>\n\
             \x20   <metadata key=\"support_type\" value=\"tree(auto)\"/>\n\
             \x20   <metadata key=\"support_on_build_plate_only\" value=\"1\"/>\n\
             \x20 </object>\n",
            id = id,
            name_esc = escape_xml(name),
            walls = sp.wall_loops,
            infill = sp.infill_pct,
            pat = escape_xml(sp.orca_infill_pattern),
            lh = sp.layer_height,
            lw = sp.line_width,
            tb = sp.top_bot_layers,
            sup = if sp.enable_support { "1" } else { "0" },
        ));
    }
    s.push_str("</config>\n");
    s.into_bytes()
}

fn build_prusa_config_ini(sp: &ResolvedSlicerExport) -> Vec<u8> {
    let mut s = format!(
        "; generated by Bionic Shelf Bracket Studio (neutral process recommendations only)\n\
         ; {note}\n\
         ; {sup_advice}\n\
         perimeters = {walls}\n\
         fill_density = {infill}%\n\
         fill_pattern = {pat}\n\
         layer_height = {lh}\n\
         first_layer_height = {lh}\n\
         extrusion_width = {lw}\n\
         top_solid_layers = {tb}\n\
         bottom_solid_layers = {tb}\n\
         support_material = {sup}\n\
         support_material_buildplate_only = 1\n\
         support_material_style = organic\n",
        note = sp.material_note,
        sup_advice = sp.support_advice,
        walls = sp.wall_loops,
        infill = sp.infill_pct,
        pat = sp.prusa_infill_pattern,
        lh = sp.layer_height,
        lw = sp.line_width,
        tb = sp.top_bot_layers,
        sup = if sp.enable_support { "1" } else { "0" },
    );
    match sp.support_interface_mode {
        "ironed_interface" => {
            s.push_str(&format!(
                "support_material_interface_pattern = rectilinear\n\
                 support_material_interface_spacing = 0\n\
                 support_material_interface_layers = 2\n\
                 support_material_contact_distance = {}\n",
                sp.support_top_z_mm.max(0.2)
            ));
        }
        "petg_interface" => {
            s.push_str(
                "support_material_interface_extruder = 2\n\
                 support_material_interface_spacing = 0\n\
                 support_material_interface_layers = 2\n\
                 support_material_contact_distance = 0\n",
            );
        }
        _ => {}
    }
    s.into_bytes()
}

fn build_prusa_model_config_xml(
    objects: &[(u32, &str, &Mesh3D, Option<String>)],
    sp: &ResolvedSlicerExport,
) -> Vec<u8> {
    let mut s = String::from("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<config>\n");
    for (id, name, _, _) in objects {
        s.push_str(&format!(
            "  <object id=\"{id}\" instances_count=\"1\">\n\
             \x20   <metadata type=\"object\" key=\"name\" value=\"{name_esc}\"/>\n\
             \x20   <metadata type=\"object\" key=\"perimeters\" value=\"{walls}\"/>\n\
             \x20   <metadata type=\"object\" key=\"fill_density\" value=\"{infill}%\"/>\n\
             \x20   <metadata type=\"object\" key=\"fill_pattern\" value=\"{pat}\"/>\n\
             \x20   <metadata type=\"object\" key=\"layer_height\" value=\"{lh}\"/>\n\
             \x20   <metadata type=\"object\" key=\"extrusion_width\" value=\"{lw}\"/>\n\
             \x20   <metadata type=\"object\" key=\"top_solid_layers\" value=\"{tb}\"/>\n\
             \x20   <metadata type=\"object\" key=\"bottom_solid_layers\" value=\"{tb}\"/>\n\
             \x20   <metadata type=\"object\" key=\"support_material\" value=\"{sup}\"/>\n\
             \x20   <metadata type=\"object\" key=\"support_material_buildplate_only\" value=\"1\"/>\n\
             \x20 </object>\n",
            id = id,
            name_esc = escape_xml(name),
            walls = sp.wall_loops,
            infill = sp.infill_pct,
            pat = escape_xml(sp.prusa_infill_pattern),
            lh = sp.layer_height,
            lw = sp.line_width,
            tb = sp.top_bot_layers,
            sup = if sp.enable_support { "1" } else { "0" },
        ));
    }
    s.push_str("</config>\n");
    s.into_bytes()
}

fn write_3mf_with_objects(
    path: &Path,
    title: &str,
    sp: &ResolvedSlicerExport,
    objects: &[(u32, &str, &Mesh3D, Option<String>)],
) -> Result<u64, String> {
    let include_orca = sp.profile == "anycubic" || sp.profile == "all_profiles";
    let include_prusa = sp.profile == "prusa" || sp.profile == "all_profiles";
    let has_config = include_orca || include_prusa;

    let content_types = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n\
         <Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\">\n\
         \x20 <Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/>\n\
         \x20 <Default Extension=\"model\" ContentType=\"application/vnd.ms-package.3dmanufacturing-3dmodel+xml\"/>\n\
         {}</Types>\n",
        if has_config {
            "  <Default Extension=\"config\" ContentType=\"application/octet-stream\"/>\n"
        } else {
            ""
        }
    );

    let rels = b"<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n\
<Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\">\n\
  <Relationship Target=\"/3D/3dmodel.model\" Id=\"rel0\" Type=\"http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel\"/>\n\
</Relationships>\n";

    let cura_desc = if sp.profile == "cura" {
        let desc = format!(
            "{} walls, {}% {}, {}mm layer height, {}. {}",
            sp.wall_loops,
            sp.infill_pct,
            sp.infill_pattern,
            sp.layer_height,
            if sp.enable_support {
                "Tree support (build plate only)"
            } else {
                "Support-free"
            },
            sp.material_note
        );
        format!("  <metadata name=\"Description\">{}</metadata>\n", escape_xml(&desc))
    } else {
        String::new()
    };

    let mut model_buf: Vec<u8> = Vec::with_capacity(262_144);
    writeln!(
        model_buf,
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n\
         <model unit=\"millimeter\" xml:lang=\"en-US\" xmlns=\"http://schemas.microsoft.com/3dmanufacturing/core/2015/02\">\n\
         \x20 <metadata name=\"Title\">{}</metadata>\n\
         \x20 <metadata name=\"Application\">Bionic Shelf Bracket Studio v3.10</metadata>\n\
         \x20 <metadata name=\"SlicerProfile\">{}</metadata>\n\
         \x20 <metadata name=\"PrintOrientation\">{}</metadata>\n\
         \x20 <metadata name=\"FiberDirectionAdvice\">{}</metadata>\n\
         \x20 <metadata name=\"RecommendedWalls\">{}</metadata>\n\
         \x20 <metadata name=\"RecommendedInfillPct\">{}%</metadata>\n\
         \x20 <metadata name=\"RecommendedInfillPattern\">{}</metadata>\n\
         \x20 <metadata name=\"RecommendedLayerHeight\">{}mm</metadata>\n\
         \x20 <metadata name=\"RecommendedLineWidth\">{}mm</metadata>\n\
         \x20 <metadata name=\"RecommendedTopBottomLayers\">{}</metadata>\n\
         \x20 <metadata name=\"RecommendedSupport\">{}</metadata>\n\
         \x20 <metadata name=\"MaterialSafetyNote\">{}</metadata>\n\
         {}\x20 <resources>",
        escape_xml(title),
        escape_xml(sp.profile),
        escape_xml(sp.orient),
        escape_xml(sp.fiber_advice),
        sp.wall_loops,
        sp.infill_pct,
        escape_xml(sp.infill_pattern),
        sp.layer_height,
        sp.line_width,
        sp.top_bot_layers,
        if sp.enable_support {
            "tree_build_plate_only"
        } else {
            "none"
        },
        escape_xml(sp.material_note),
        cura_desc
    )
    .map_err(|e| e.to_string())?;

    for (id, name, mesh, _) in objects {
        write_3mf_object(&mut model_buf, *id, name, mesh)?;
    }

    writeln!(model_buf, "  </resources>\n  <build>").map_err(|e| e.to_string())?;
    for (id, _, _, transform) in objects {
        if let Some(tf) = transform {
            writeln!(model_buf, "    <item objectid=\"{}\" transform=\"{}\"/>", id, tf)
                .map_err(|e| e.to_string())?;
        } else {
            writeln!(model_buf, "    <item objectid=\"{}\"/>", id).map_err(|e| e.to_string())?;
        }
    }
    writeln!(model_buf, "  </build>\n</model>").map_err(|e| e.to_string())?;

    let mut entries: Vec<(&str, &[u8])> = vec![
        ("[Content_Types].xml", content_types.as_bytes()),
        ("_rels/.rels", rels),
        ("3D/3dmodel.model", &model_buf),
    ];
    let orca_proj = if include_orca {
        Some(build_orca_project_settings_json(sp))
    } else {
        None
    };
    let orca_model = if include_orca {
        Some(build_orca_model_settings_xml(objects, sp))
    } else {
        None
    };
    let prusa_ini = if include_prusa {
        Some(build_prusa_config_ini(sp))
    } else {
        None
    };
    let prusa_model = if include_prusa {
        Some(build_prusa_model_config_xml(objects, sp))
    } else {
        None
    };
    if let (Some(pj), Some(pm)) = (orca_proj.as_deref(), orca_model.as_deref()) {
        entries.push(("Metadata/project_settings.config", pj));
        entries.push(("Metadata/model_settings.config", pm));
    }
    if let (Some(pi), Some(pm)) = (prusa_ini.as_deref(), prusa_model.as_deref()) {
        entries.push(("Metadata/Slic3r_PE.config", pi));
        entries.push(("Metadata/Slic3r_PE_model.config", pm));
    }

    write_zip_deflate(path, &entries)
}

pub fn write_3mf(path: &Path, mesh_in: &Mesh3D, p: &BracketParams) -> Result<u64, String> {
    let mesh = orient_mesh_for_export(mesh_in, p);
    let side = if p.mirror_z { "R" } else { "L" };
    let (prefix, obj_base) = design_labels(p);
    let sp = resolve_slicer_export(p);
    let title = format!(
        "{} v3.10 {} ({:.0}x{:.0}x{:.0}mm)",
        prefix, side, p.l, p.h, p.b_flange
    );
    let obj_name = format!(
        "{}_{}",
        obj_base,
        if p.mirror_z { "Rechts" } else { "Links" }
    );
    write_3mf_with_objects(path, &title, &sp, &[(1, &obj_name, &mesh, None)])
}

pub fn write_3mf_pair(
    path: &Path,
    mesh_l_in: &Mesh3D,
    mesh_r_in: &Mesh3D,
    p: &BracketParams,
) -> Result<u64, String> {
    let mesh_l = orient_mesh_for_export(mesh_l_in, p);
    let mesh_r = orient_mesh_for_export(mesh_r_in, p);
    let (prefix, obj_base) = design_labels(p);
    let sp = resolve_slicer_export(p);
    let title = format!(
        "{} v3.10 Paar L+R ({:.0}x{:.0}x{:.0}mm)",
        prefix, p.l, p.h, p.b_flange
    );
    let name_l = format!("{obj_base}_Links");
    let name_r = format!("{obj_base}_Rechts");
    let is_flat = p.export_orient.trim().eq_ignore_ascii_case("flat");
    let (tf_l, tf_r) = if !is_flat {
        let half = (p.b_flange + 18.0) * 0.5;
        (
            format!("1 0 0 0 1 0 0 0 1 {:.2} 0 0", -half),
            format!("1 0 0 0 1 0 0 0 1 {:.2} 0 0", half),
        )
    } else {
        let half = (p.h + 18.0) * 0.5;
        (
            format!("1 0 0 0 1 0 0 0 1 0 {:.2} 0", -half),
            format!("1 0 0 0 1 0 0 0 1 0 {:.2} 0", half),
        )
    };
    write_3mf_with_objects(
        path,
        &title,
        &sp,
        &[
            (1, &name_l, &mesh_l, Some(tf_l)),
            (2, &name_r, &mesh_r, Some(tf_r)),
        ],
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Read;

    #[test]
    fn test_mesh_watertight_and_exports() {
        let mut p = BracketParams::default();
        p.shelf_depth_mm = 250.0;
        p.target_load_kg = 35.0;
        p.compute_adaptive();

        let mesh = generate_mesh(p.clone(), 2.0, 6).expect("mesh generation should succeed");
        assert!(mesh.watertight, "mesh must be watertight (bnd={}, nm={})", mesh.boundary_edges, mesh.non_manifold_edges);
        assert!(mesh.tris.len() > 5000, "unexpectedly small triangle count: {}", mesh.tris.len());
        assert!(mesh.vol_cm3 > 120.0 && mesh.vol_cm3 < 360.0);

        let dir = std::env::temp_dir();
        let stl_path = dir.join("bionic_rust_test.stl");
        let mf_path = dir.join("bionic_rust_test.3mf");
        let mf_pair_path = dir.join("bionic_rust_pair_test.3mf");

        let stl_bytes = write_binary_stl(&stl_path, &mesh, &p).expect("stl write");
        assert_eq!(stl_bytes, 84 + (mesh.tris.len() as u64) * 50);

        let mf_bytes = write_3mf(&mf_path, &mesh, &p).expect("3mf write");
        assert!(mf_bytes > 1000);

        let mesh_r = mirror_mesh_z(&mesh, p.b_flange);
        assert!(mesh_r.watertight, "mirrored mesh must stay watertight");
        let mf_pair_bytes = write_3mf_pair(&mf_pair_path, &mesh, &mesh_r, &p).expect("3mf pair write");
        assert!(mf_pair_bytes > mf_bytes);

        let mut hdr = [0_u8; 4];
        File::open(&mf_path)
            .unwrap()
            .read_exact(&mut hdr)
            .unwrap();
        assert_eq!(&hdr, b"PK\x03\x04");

        let mut hdr_pair = [0_u8; 4];
        File::open(&mf_pair_path)
            .unwrap()
            .read_exact(&mut hdr_pair)
            .unwrap();
        assert_eq!(&hdr_pair, b"PK\x03\x04");

        let _ = std::fs::remove_file(stl_path);
        let _ = std::fs::remove_file(mf_path);
        let _ = std::fs::remove_file(mf_pair_path);
    }

    #[test]
    fn test_topology_design_watertight() {
        let mut p = BracketParams::default();
        p.design_type = "topology".to_string();
        p.shelf_depth_mm = 200.0;
        p.target_load_kg = 35.0;
        p.compute_adaptive();
        assert_eq!(p.h, 150.0);

        let mesh = generate_mesh(p.clone(), 2.0, 5).expect("topology mesh should succeed");
        assert!(
            mesh.watertight,
            "topology mesh must be watertight (bnd={}, nm={})",
            mesh.boundary_edges,
            mesh.non_manifold_edges
        );
        assert!(mesh.tris.len() > 3000, "unexpectedly small triangle count: {}", mesh.tris.len());
        assert!(mesh.vol_cm3 > 80.0 && mesh.vol_cm3 < 260.0);
    }

    #[test]
    fn test_compact_design_watertight() {
        let mut p = BracketParams::default();
        p.design_type = "compact".to_string();
        p.shelf_depth_mm = 125.0;
        p.target_load_kg = 20.0;
        p.compute_adaptive();
        assert_eq!(p.h, 125.0);

        let mesh = generate_mesh(p, 1.5, 5).expect("compact mesh should succeed");
        assert!(
            mesh.watertight,
            "compact mesh must be watertight (bnd={}, nm={})",
            mesh.boundary_edges,
            mesh.non_manifold_edges
        );
        assert!(mesh.tris.len() > 2500, "unexpectedly small triangle count: {}", mesh.tris.len());
    }

    #[test]
    fn test_designs_d_e_f_and_options_watertight() {
        for (design, depth, head, orient) in [
            ("bionic_sym", 300.0, "countersink", "tilted45"),
            ("genarch", 105.0, "flat_washer", "flat"),
            ("brace", 180.0, "countersink", "upright"),
            ("truss", 170.0, "flat_washer", "flat"),
            ("tough", 200.0, "flat_washer", "flat"),
            ("ttruss", 240.0, "countersink", "upright"),
        ] {
            let mut p = BracketParams::default();
            p.design_type = design.to_string();
            p.shelf_depth_mm = depth;
            p.screw_head = head.to_string();
            p.export_orient = orient.to_string();
            p.target_load_kg = 45.0;
            p.compute_adaptive();

            let mesh = generate_mesh(p.clone(), 1.8, 4).expect("design D-H mesh should succeed");
            assert!(
                mesh.watertight,
                "design {design} must be watertight (bnd={}, nm={})",
                mesh.boundary_edges,
                mesh.non_manifold_edges
            );
            let oriented = orient_mesh_for_export(&mesh, &p);
            let min_z = oriented.verts.iter().map(|v| v.z).fold(f32::INFINITY, f32::min);
            let min_x = oriented.verts.iter().map(|v| v.x).fold(f32::INFINITY, f32::min);
            let max_x = oriented.verts.iter().map(|v| v.x).fold(f32::NEG_INFINITY, f32::max);
            let min_y = oriented.verts.iter().map(|v| v.y).fold(f32::INFINITY, f32::min);
            let max_y = oriented.verts.iter().map(|v| v.y).fold(f32::NEG_INFINITY, f32::max);
            assert!(min_z.abs() < 1e-3, "oriented mesh must sit on z=0 bed (min_z={min_z})");
            assert!(((min_x + max_x) * 0.5).abs() < 1e-2, "oriented mesh must be X-centered");
            assert!(((min_y + max_y) * 0.5).abs() < 1e-2, "oriented mesh must be Y-centered");
        }
    }

    #[test]
    fn test_voxel_budget_guard() {
        let p = BracketParams::default();
        let res = generate_mesh(p, 0.05, 1);
        assert!(res.is_err(), "step 0.05 must be rejected by guard");
    }

    #[test]
    fn test_3mf_slicer_profiles() {
        let mut p = BracketParams::default();
        assert_eq!(p.export_orient, "upright", "default export orientation must be upright");
        p.export_orient = "flat".to_string();
        p.shelf_depth_mm = 150.0;
        p.target_load_kg = 25.0;
        p.design_type = "brace".to_string();
        p.slicer_walls = Some(6);
        p.slicer_infill_pct = Some(45);
        p.slicer_infill_pattern = Some("cross".to_string());
        p.slicer_layer_height_mm = Some(0.20);
        p.slicer_line_width_mm = Some(0.42);
        p.slicer_top_bot_layers = Some(5);
        p.compute_adaptive();

        let sp_flat = resolve_slicer_export(&p);
        assert!(!sp_flat.enable_support, "brace flat should default to support-free");
        assert_eq!(sp_flat.orca_infill_pattern, "crosshatch");
        assert_eq!(sp_flat.prusa_infill_pattern, "gyroid");

        let orca_json = String::from_utf8(build_orca_project_settings_json(&sp_flat)).unwrap();
        assert!(serde_json::from_str::<serde_json::Value>(&orca_json).is_ok());
        for forbidden in ["bed_temperature", "nozzle_temperature", "gcode", "machine_", "printable_area"] {
            assert!(!orca_json.contains(forbidden), "forbidden override key {forbidden}");
        }
        let prusa_ini = String::from_utf8(build_prusa_config_ini(&sp_flat)).unwrap();
        assert!(prusa_ini.contains("perimeters = 6"));
        assert!(prusa_ini.contains("fill_density = 45%"));

        let mesh = generate_mesh(p.clone(), 2.5, 2).expect("mesh generation should succeed");
        let dir = std::env::temp_dir();
        for prof in ["universal", "anycubic", "prusa", "cura", "all_profiles"] {
            p.slicer_profile = prof.to_string();
            let out = dir.join(format!("bionic_rust_prof_{prof}.3mf"));
            let bytes = write_3mf(&out, &mesh, &p).expect("3mf profile write");
            assert!(bytes > 1000, "3mf profile {prof} too small: {bytes}");
            let mut hdr = [0_u8; 4];
            File::open(&out).unwrap().read_exact(&mut hdr).unwrap();
            assert_eq!(&hdr, b"PK\x03\x04");
            let _ = std::fs::remove_file(&out);
        }
    }

    #[test]
    fn test_support_interface_modes() {
        let mut p = BracketParams::default();
        p.support_interface_mode = "ironed_interface".to_string();
        let sp_iron = resolve_slicer_export(&p);
        assert!(sp_iron.enable_support);
        assert!(sp_iron.support_top_z_mm >= 0.2, "ironed single-material must NEVER use 0mm Z distance");
        let orca_iron = String::from_utf8(build_orca_project_settings_json(&sp_iron)).unwrap();
        assert!(orca_iron.contains("\"support_interface_pattern\": \"rectilinear\""));
        assert!(orca_iron.contains("\"support_interface_spacing\": \"0\""));
        assert!(orca_iron.contains("\"support_top_z_distance\": \"0.2\""));
        let prusa_iron = String::from_utf8(build_prusa_config_ini(&sp_iron)).unwrap();
        assert!(prusa_iron.contains("support_material_contact_distance = 0.2"));

        p.support_interface_mode = "petg_interface".to_string();
        let sp_petg = resolve_slicer_export(&p);
        assert!(sp_petg.enable_support);
        assert_eq!(sp_petg.support_top_z_mm, 0.0);
        let orca_petg = String::from_utf8(build_orca_project_settings_json(&sp_petg)).unwrap();
        assert!(orca_petg.contains("\"support_interface_filament\": \"2\""));
        assert!(orca_petg.contains("\"support_top_z_distance\": \"0\""));
        let prusa_petg = String::from_utf8(build_prusa_config_ini(&sp_petg)).unwrap();
        assert!(prusa_petg.contains("support_material_interface_extruder = 2"));
        assert!(prusa_petg.contains("support_material_contact_distance = 0"));
    }
}
