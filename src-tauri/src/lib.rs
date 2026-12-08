pub mod bionic_core;
pub mod mesh_gen;

use std::path::PathBuf;
use std::time::Instant;

use serde::{Deserialize, Serialize};
use tauri_plugin_dialog::DialogExt;

use crate::bionic_core::BracketParams;
use crate::mesh_gen::{generate_mesh, write_3mf, write_binary_stl};

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppInfo {
    pub version: &'static str,
    pub os: &'static str,
    pub arch: &'static str,
    pub threads: usize,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ExportRequest {
    pub format: String,
    pub params: BracketParams,
}

#[derive(Debug, Default, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ExportResult {
    pub saved: bool,
    pub cancelled: bool,
    pub path: Option<String>,
    pub triangles: usize,
    pub volume_cm3: f64,
    pub watertight: bool,
    pub bytes: u64,
    pub elapsed_ms: u128,
}

#[tauri::command]
fn get_app_info() -> AppInfo {
    AppInfo {
        version: env!("CARGO_PKG_VERSION"),
        os: std::env::consts::OS,
        arch: std::env::consts::ARCH,
        threads: rayon::current_num_threads(),
    }
}

#[tauri::command]
async fn export_bracket_file(
    app: tauri::AppHandle,
    request: ExportRequest,
) -> Result<ExportResult, String> {
    let is_3mf = match request.format.trim().to_ascii_lowercase().as_str() {
        "stl" => false,
        "3mf" => true,
        other => return Err(format!("Unsupported export format: {other}")),
    };

    let mut params = request.params;
    params.compute_adaptive();

    let ext = if is_3mf { "3mf" } else { "stl" };
    let filter_label = if is_3mf {
        "3D Manufacturing Format (*.3mf)"
    } else {
        "STL 3D Mesh (*.stl)"
    };
    let side = if params.mirror_z { "R" } else { "L" };
    let default_name = format!(
        "bionischer_regalhalter_{:.0}x{:.0}x{:.0}mm_{}_{:.0}kg.{}",
        params.l, params.h, params.b_flange, side, params.target_load_kg, ext
    );

    let (tx, rx) = std::sync::mpsc::channel();
    app.dialog()
        .file()
        .set_file_name(&default_name)
        .add_filter(filter_label, &[ext])
        .save_file(move |file_path| {
            let _ = tx.send(file_path);
        });

    let picked = tauri::async_runtime::spawn_blocking(move || rx.recv())
        .await
        .map_err(|e| format!("Save dialog task failed: {e}"))?
        .map_err(|e| format!("Save dialog channel failed: {e}"))?;

    let Some(fp) = picked else {
        return Ok(ExportResult {
            saved: false,
            cancelled: true,
            ..Default::default()
        });
    };

    let mut out_path: PathBuf = fp
        .into_path()
        .map_err(|e| format!("Invalid target path: {e}"))?;
    let has_ext = out_path
        .extension()
        .and_then(|s| s.to_str())
        .map(|s| s.eq_ignore_ascii_case(ext))
        .unwrap_or(false);
    if !has_ext {
        out_path.set_extension(ext);
    }

    let step_3d = 0.50_f64.max(params.l / 650.0);

    tauri::async_runtime::spawn_blocking(move || -> Result<ExportResult, String> {
        let t0 = Instant::now();
        let mesh = generate_mesh(params.clone(), step_3d, 10)?;
        let bytes = if is_3mf {
            write_3mf(&out_path, &mesh, &params)?
        } else {
            write_binary_stl(&out_path, &mesh, &params)?
        };
        let elapsed_ms = t0.elapsed().as_millis();

        Ok(ExportResult {
            saved: true,
            cancelled: false,
            path: Some(out_path.display().to_string()),
            triangles: mesh.tris.len(),
            volume_cm3: (mesh.vol_cm3 * 10.0).round() / 10.0,
            watertight: mesh.watertight,
            bytes,
            elapsed_ms,
        })
    })
    .await
    .map_err(|e| format!("Export worker failed: {e}"))?
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![get_app_info, export_bracket_file])
        .run(tauri::generate_context!())
        .expect("error while running Bionik-Regalhalter Studio");
}
