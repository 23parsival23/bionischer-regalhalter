pub mod bionic_core;
pub mod mesh_gen;

use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::Instant;

static EXPORT_IN_PROGRESS: AtomicBool = AtomicBool::new(false);
static UPDATE_IN_PROGRESS: AtomicBool = AtomicBool::new(false);

const UPDATER_ENDPOINT: &str =
    "https://github.com/23parsival23/bionischer-regalhalter/releases/latest/download/latest.json";
const RELEASES_LATEST_URL: &str =
    "https://github.com/23parsival23/bionischer-regalhalter/releases/latest";

struct ExportBusyGuard;

impl Drop for ExportBusyGuard {
    fn drop(&mut self) {
        EXPORT_IN_PROGRESS.store(false, Ordering::SeqCst);
    }
}

struct UpdateBusyGuard;

impl Drop for UpdateBusyGuard {
    fn drop(&mut self) {
        UPDATE_IN_PROGRESS.store(false, Ordering::SeqCst);
    }
}

use serde::{Deserialize, Serialize};
use tauri::{Emitter, Manager};
use tauri_plugin_dialog::DialogExt;
use tauri_plugin_updater::UpdaterExt;

use crate::bionic_core::BracketParams;
use crate::mesh_gen::{generate_mesh, mirror_mesh_z, write_3mf, write_3mf_pair, write_binary_stl};

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppInfo {
    pub version: &'static str,
    pub os: &'static str,
    pub arch: &'static str,
    pub threads: usize,
    pub signed_updater_ready: bool,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateCheckResult {
    pub signed_updater_ready: bool,
    pub update_available: bool,
    pub current_version: String,
    pub latest_version: Option<String>,
    pub release_notes: Option<String>,
    pub release_url: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct UpdateProgressPayload {
    downloaded: u64,
    total: Option<u64>,
}

fn compiled_updater_pubkey() -> Option<&'static str> {
    option_env!("TAURI_UPDATER_PUBKEY")
        .map(str::trim)
        .filter(|s| !s.is_empty())
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ExportRequest {
    pub format: String,
    #[serde(default)]
    pub export_pair: bool,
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
        signed_updater_ready: compiled_updater_pubkey().is_some(),
    }
}

#[tauri::command]
async fn check_desktop_update(app: tauri::AppHandle) -> Result<UpdateCheckResult, String> {
    let current = env!("CARGO_PKG_VERSION").to_string();
    let Some(pubkey) = compiled_updater_pubkey() else {
        return Ok(UpdateCheckResult {
            signed_updater_ready: false,
            update_available: false,
            current_version: current,
            latest_version: None,
            release_notes: None,
            release_url: RELEASES_LATEST_URL.to_string(),
        });
    };

    let endpoint = UPDATER_ENDPOINT
        .parse()
        .map_err(|e| format!("Invalid updater endpoint URL: {e}"))?;
    let updater = app
        .updater_builder()
        .pubkey(pubkey)
        .endpoints(vec![endpoint])
        .map_err(|e| format!("Updater endpoint error: {e}"))?
        .build()
        .map_err(|e| format!("Updater initialization failed: {e}"))?;

    match updater
        .check()
        .await
        .map_err(|e| format!("Update check failed: {e}"))?
    {
        Some(update) => Ok(UpdateCheckResult {
            signed_updater_ready: true,
            update_available: true,
            current_version: current,
            latest_version: Some(update.version.clone()),
            release_notes: update.body.clone(),
            release_url: RELEASES_LATEST_URL.to_string(),
        }),
        None => Ok(UpdateCheckResult {
            signed_updater_ready: true,
            update_available: false,
            current_version: current,
            latest_version: None,
            release_notes: None,
            release_url: RELEASES_LATEST_URL.to_string(),
        }),
    }
}

#[tauri::command]
async fn install_desktop_update(app: tauri::AppHandle) -> Result<(), String> {
    if UPDATE_IN_PROGRESS
        .compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst)
        .is_err()
    {
        return Err("Another update installation is already in progress.".to_string());
    }
    let _busy_guard = UpdateBusyGuard;

    let Some(pubkey) = compiled_updater_pubkey() else {
        return Err("Signed Ed25519 updater key is not configured in this build.".to_string());
    };

    let endpoint = UPDATER_ENDPOINT
        .parse()
        .map_err(|e| format!("Invalid updater endpoint URL: {e}"))?;
    let updater = app
        .updater_builder()
        .pubkey(pubkey)
        .endpoints(vec![endpoint])
        .map_err(|e| format!("Updater endpoint error: {e}"))?
        .build()
        .map_err(|e| format!("Updater initialization failed: {e}"))?;

    let update = updater
        .check()
        .await
        .map_err(|e| format!("Update check failed: {e}"))?
        .ok_or_else(|| "No newer signed update is currently available.".to_string())?;

    let mut downloaded: u64 = 0;
    let app_emit = app.clone();
    update
        .download_and_install(
            move |chunk_len, content_len| {
                downloaded = downloaded.saturating_add(chunk_len as u64);
                let _ = app_emit.emit(
                    "updater-progress",
                    UpdateProgressPayload {
                        downloaded,
                        total: content_len,
                    },
                );
            },
            || {},
        )
        .await
        .map_err(|e| format!("Update download or signature verification failed: {e}"))?;

    app.restart()
}

#[tauri::command]
async fn export_bracket_file(
    app: tauri::AppHandle,
    request: ExportRequest,
) -> Result<ExportResult, String> {
    if EXPORT_IN_PROGRESS
        .compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst)
        .is_err()
    {
        return Err("Another 3D export is already running.".to_string());
    }
    let _busy_guard = ExportBusyGuard;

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
    let side = if request.export_pair {
        "LR_Paar"
    } else if params.mirror_z {
        "R"
    } else {
        "L"
    };
    let design_prefix = if params.is_compact() {
        "kompakt_topologie_regalhalter"
    } else if params.is_bionic_sym() {
        "bionik_sym_regalhalter"
    } else if params.is_topology() {
        "topologie_regalhalter"
    } else if params.is_genarch() {
        "xbogen_regalhalter"
    } else if params.is_brace() {
        "streben_regalhalter"
    } else if params.is_truss() {
        "fachwerk_regalhalter"
    } else if params.is_tough() {
        "schwerlast_gusset"
    } else if params.is_ttruss() {
        "tprofil_kfachwerk"
    } else {
        "bionischer_regalhalter"
    };
    let default_name = format!(
        "{}_{:.0}x{:.0}x{:.0}mm_{}_{:.0}kg.{}",
        design_prefix, params.l, params.h, params.b_flange, side, params.target_load_kg, ext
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

    let export_pair = request.export_pair;
    let step_3d = 0.50_f64.max(params.l / 650.0);

    tauri::async_runtime::spawn_blocking(move || -> Result<ExportResult, String> {
        let t0 = Instant::now();
        if export_pair {
            let mut params_l = params.clone();
            params_l.mirror_z = false;
            let mut params_r = params;
            params_r.mirror_z = true;

            let mesh_l = generate_mesh(params_l.clone(), step_3d, 10)?;
            let mesh_r = mirror_mesh_z(&mesh_l, params_l.b_flange);

            let bytes = if is_3mf {
                write_3mf_pair(&out_path, &mesh_l, &mesh_r, &params_l)?
            } else {
                let stem = out_path
                    .file_stem()
                    .and_then(|s| s.to_str())
                    .unwrap_or("bionischer_regalhalter");
                let stripped = stem
                    .strip_suffix("_L")
                    .or_else(|| stem.strip_suffix("_R"))
                    .unwrap_or(stem);
                let safe_stem: String = stripped
                    .chars()
                    .filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-')
                    .collect();
                let clean_stem = if safe_stem.is_empty() {
                    "bionischer_regalhalter"
                } else {
                    safe_stem.as_str()
                };
                let parent = out_path.parent().unwrap_or_else(|| Path::new("."));
                let path_l = parent.join(format!("{clean_stem}_L.stl"));
                let path_r = parent.join(format!("{clean_stem}_R.stl"));
                let b_l = write_binary_stl(&path_l, &mesh_l, &params_l)?;
                let b_r = write_binary_stl(&path_r, &mesh_r, &params_r)?;
                b_l + b_r
            };
            let elapsed_ms = t0.elapsed().as_millis();

            return Ok(ExportResult {
                saved: true,
                cancelled: false,
                path: Some(out_path.display().to_string()),
                triangles: mesh_l.tris.len() + mesh_r.tris.len(),
                volume_cm3: (mesh_l.vol_cm3 * 10.0).round() / 10.0,
                watertight: mesh_l.watertight && mesh_r.watertight,
                bytes,
                elapsed_ms,
            });
        }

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

#[tauri::command]
async fn open_in_slicer(
    params: BracketParams,
    step_3d: f64,
    base_name: String,
) -> Result<String, String> {
    let _busy = EXPORT_IN_PROGRESS
        .compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst)
        .map_err(|_| "An export is already running.".to_string())
        .map(|_| ExportBusyGuard)?;

    let raw_stem: String = base_name
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-')
        .take(80)
        .collect();
    let stem = if raw_stem.is_empty() {
        "bionischer_regalhalter"
    } else {
        raw_stem.as_str()
    };
    let out_dir = std::env::temp_dir().join("bionik-regalhalter-slicer");
    let _ = std::fs::create_dir_all(&out_dir);
    let out_path = out_dir.join(format!("{stem}.3mf"));

    let out_path_clone = out_path.clone();
    tauri::async_runtime::spawn_blocking(move || -> Result<(), String> {
        let mut p = params;
        p.compute_adaptive();
        let mesh = generate_mesh(p.clone(), step_3d.clamp(0.45, 2.2), 10)?;
        if p.side_mode == "pair" {
            let mesh_r = mirror_mesh_z(&mesh, p.b_flange);
            write_3mf_pair(&out_path_clone, &mesh, &mesh_r, &p)?;
        } else {
            write_3mf(&out_path_clone, &mesh, &p)?;
        }
        Ok(())
    })
    .await
    .map_err(|e| format!("Slicer export worker failed: {e}"))??;

    // Try known safe slicer executables (fixed allowlist, no shell interpolation)
    #[cfg(target_os = "windows")]
    let candidates: &[&str] = &[
        r"C:\Program Files\AnycubicSlicerNext\AnycubicSlicerNext.exe",
        r"C:\Program Files\AnycubicSlicer\AnycubicSlicer.exe",
        r"C:\Program Files\OrcaSlicer\orca-slicer.exe",
        r"C:\Program Files\Bambu Studio\bambu-studio.exe",
        r"C:\Program Files\Prusa3D\PrusaSlicer\prusa-slicer.exe",
    ];
    #[cfg(target_os = "macos")]
    let candidates: &[&str] = &[
        "/Applications/AnycubicSlicerNext.app/Contents/MacOS/AnycubicSlicerNext",
        "/Applications/OrcaSlicer.app/Contents/MacOS/OrcaSlicer",
        "/Applications/BambuStudio.app/Contents/MacOS/BambuStudio",
        "/Applications/PrusaSlicer.app/Contents/MacOS/PrusaSlicer",
    ];
    #[cfg(target_os = "linux")]
    let candidates: &[&str] = &[
        "/usr/bin/orca-slicer",
        "/usr/bin/prusa-slicer",
        "/usr/bin/bambu-studio",
    ];

    for exe in candidates {
        if Path::new(exe).exists() {
            let mut cmd = std::process::Command::new(exe);
            cmd.arg(&out_path);
            if cmd.spawn().is_ok() {
                return Ok(format!("Opened in {}: {}", Path::new(exe).file_name().and_then(|s| s.to_str()).unwrap_or("Slicer"), out_path.display()));
            }
        }
    }

    // Fallback: OS file association
    #[cfg(target_os = "windows")]
    let opened = std::process::Command::new("cmd")
        .args(["/C", "start", "", &out_path.display().to_string()])
        .spawn()
        .is_ok();
    #[cfg(target_os = "macos")]
    let opened = std::process::Command::new("open").arg(&out_path).spawn().is_ok();
    #[cfg(target_os = "linux")]
    let opened = std::process::Command::new("xdg-open").arg(&out_path).spawn().is_ok();

    if opened {
        Ok(format!("Opened via system default handler: {}", out_path.display()))
    } else {
        Ok(format!("Exported to {} (open manually in your slicer).", out_path.display()))
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut builder = tauri::Builder::default().plugin(tauri_plugin_dialog::init());
    if let Some(pk) = compiled_updater_pubkey() {
        builder = builder.plugin(tauri_plugin_updater::Builder::new().pubkey(pk).build());
    }
    builder
        .setup(|app| {
            // One-time WebView cache reset on version bump to prevent stale SW/cache white screens
            let cur_ver = app.package_info().version.to_string();
            if let Ok(data_dir) = app.path().app_data_dir() {
                let _ = std::fs::create_dir_all(&data_dir);
                let marker = data_dir.join(".webview_cache_version");
                let prev = std::fs::read_to_string(&marker).unwrap_or_default();
                if prev.trim() != cur_ver {
                    if let Some(win) = app.get_webview_window("main") {
                        let _ = win.clear_all_browsing_data();
                    }
                    let _ = std::fs::write(&marker, cur_ver);
                }
            }
            Ok(())
        })
        .on_window_event(|_window, event| {
            // Ensure WebView2 child processes terminate cleanly so WiX .msi upgrades never hit file locks
            if matches!(event, tauri::WindowEvent::Destroyed) {
                std::process::exit(0);
            }
        })
        .invoke_handler(tauri::generate_handler![
            get_app_info,
            export_bracket_file,
            open_in_slicer,
            check_desktop_update,
            install_desktop_update
        ])
        .run(tauri::generate_context!())
        .expect("error while running Bionik-Regalhalter Studio");
}
