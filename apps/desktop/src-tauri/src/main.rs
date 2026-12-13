#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::io::{BufRead, BufReader, Write};
use std::process::{Child, ChildStdin, ChildStdout, Command, Stdio};
use std::sync::{Mutex, OnceLock};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, Position, Size, WebviewWindow,
    WindowEvent,
};

#[cfg(windows)]
use tauri_plugin_global_shortcut::ShortcutState;

#[derive(Debug, Serialize)]
struct CapturedImage {
    width: u32,
    height: u32,
    rgba: Vec<u8>,
}

#[derive(Debug, Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct CaptureBounds {
    x: i32,
    y: i32,
    width: u32,
    height: u32,
    scale_factor: f64,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CaptureSelection {
    x: i32,
    y: i32,
    width: u32,
    height: u32,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct TranslationRequest {
    text: String,
    source_language: String,
    target_language: String,
}

#[tauri::command]
async fn capture_region(app: tauri::AppHandle) -> Result<CapturedImage, String> {
    #[cfg(windows)]
    {
        return tauri::async_runtime::spawn_blocking(move || capture_region_windows(app))
            .await
            .map_err(|error| format!("Native capture worker stopped unexpectedly: {error}"))?;
    }

    #[cfg(not(windows))]
    {
        let _ = app;
        Err("Native screen capture is only available in the Windows desktop shell.".to_string())
    }
}

#[tauri::command]
fn begin_capture(app: AppHandle) -> Result<CaptureBounds, String> {
    let main = app
        .get_webview_window("main")
        .ok_or_else(|| "The BRIDGE DE window is unavailable.".to_string())?;
    let overlay = app
        .get_webview_window("capture-overlay")
        .ok_or_else(|| "The capture overlay is unavailable.".to_string())?;
    let bounds = monitor_bounds(&main)?;

    let result = (|| {
        main.hide()
            .map_err(|error| format!("Could not temporarily hide BRIDGE DE: {error}"))?;
        overlay
            .set_position(Position::Physical(PhysicalPosition { x: bounds.x, y: bounds.y }))
            .map_err(|error| format!("Could not position the capture overlay: {error}"))?;
        overlay
            .set_size(Size::Physical(PhysicalSize { width: bounds.width, height: bounds.height }))
            .map_err(|error| format!("Could not size the capture overlay: {error}"))?;
        overlay
            .show()
            .map_err(|error| format!("Could not show the capture overlay: {error}"))?;
        overlay
            .set_focus()
            .map_err(|error| format!("Could not focus the capture overlay: {error}"))?;
        let _ = app.emit_to("capture-overlay", "capture-reset", ());
        Ok(bounds)
    })();
    if result.is_err() {
        let _ = overlay.hide();
        let _ = main.show();
        let _ = main.set_focus();
    }
    result
}

#[tauri::command]
fn capture_bounds(app: AppHandle) -> Result<CaptureBounds, String> {
    let overlay = app
        .get_webview_window("capture-overlay")
        .ok_or_else(|| "The capture overlay is unavailable.".to_string())?;
    monitor_bounds(&overlay)
}

#[tauri::command]
async fn complete_capture(app: AppHandle, selection: CaptureSelection) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || complete_capture_windows(app, selection))
        .await
        .map_err(|error| format!("Capture worker stopped unexpectedly: {error}"))?
}

#[tauri::command]
fn cancel_capture(app: AppHandle) -> Result<(), String> {
    restore_assistant(&app)
}

#[tauri::command]
async fn translate_text(request: TranslationRequest) -> Result<String, String> {
    if request.text.trim().is_empty() {
        return Err("There is no text to translate.".to_string());
    }
    let supported_pair = matches!(
        (request.source_language.as_str(), request.target_language.as_str()),
        ("de", "en") | ("en", "de")
    );
    if !supported_pair {
        return Err("The local provider currently supports German ↔ English.".to_string());
    }

    #[cfg(windows)]
    {
        return tauri::async_runtime::spawn_blocking(move || translate_text_windows(request))
            .await
            .map_err(|error| format!("Translation worker stopped unexpectedly: {error}"))?;
    }

    #[cfg(not(windows))]
    {
        let _ = request;
        Err(
            "The local Argos provider is currently available in the Windows desktop shell."
                .to_string(),
        )
    }
}

#[cfg(windows)]
fn capture_region_windows(app: tauri::AppHandle) -> Result<CapturedImage, String> {
    use arboard::Clipboard;
    use std::{
        collections::hash_map::DefaultHasher,
        hash::{Hash, Hasher},
        process::Command,
        thread,
        time::{Duration, Instant},
    };
    use tauri::Manager;

    fn clipboard_image() -> Option<CapturedImage> {
        let mut clipboard = Clipboard::new().ok()?;
        let image = clipboard.get_image().ok()?;
        Some(CapturedImage {
            width: image.width as u32,
            height: image.height as u32,
            rgba: image.bytes.into_owned(),
        })
    }

    fn image_hash(image: &CapturedImage) -> u64 {
        let mut hasher = DefaultHasher::new();
        image.width.hash(&mut hasher);
        image.height.hash(&mut hasher);
        image.rgba.hash(&mut hasher);
        hasher.finish()
    }

    let window = app
        .get_webview_window("main")
        .ok_or_else(|| "The BRIDGE DE window is unavailable.".to_string())?;
    let previous_hash = clipboard_image().map(|image| image_hash(&image));

    window
        .hide()
        .map_err(|error| format!("Could not temporarily hide BRIDGE DE: {error}"))?;

    let launch_result = Command::new("SnippingTool.exe").args(["/clip"]).spawn();
    if let Err(error) = launch_result {
        let _ = window.show();
        let _ = window.set_focus();
        return Err(format!(
            "Could not start the Windows screen selection overlay: {error}"
        ));
    }

    let deadline = Instant::now() + Duration::from_secs(120);
    let result = loop {
        if Instant::now() >= deadline {
            break Err("Screen capture was cancelled or timed out.".to_string());
        }
        thread::sleep(Duration::from_millis(250));
        if let Some(image) = clipboard_image() {
            let hash = image_hash(&image);
            if previous_hash != Some(hash) {
                break Ok(image);
            }
        }
    };

    let _ = window.show();
    let _ = window.set_focus();
    result
}

#[cfg(windows)]
fn monitor_bounds(window: &WebviewWindow) -> Result<CaptureBounds, String> {
    let monitor = window
        .current_monitor()
        .map_err(|error| format!("Could not identify the active monitor: {error}"))?
        .or_else(|| window.primary_monitor().ok().flatten())
        .ok_or_else(|| "No display monitor is available for capture.".to_string())?;
    let position = monitor.position();
    let size = monitor.size();
    Ok(CaptureBounds {
        x: position.x,
        y: position.y,
        width: size.width,
        height: size.height,
        scale_factor: monitor.scale_factor(),
    })
}

#[cfg(not(windows))]
fn monitor_bounds(_: &WebviewWindow) -> Result<CaptureBounds, String> {
    Err("Native screen capture is only available in the Windows desktop shell.".to_string())
}

#[cfg(windows)]
fn complete_capture_windows(app: AppHandle, selection: CaptureSelection) -> Result<(), String> {
    let overlay = app
        .get_webview_window("capture-overlay")
        .ok_or_else(|| "The capture overlay is unavailable.".to_string())?;
    let main = app
        .get_webview_window("main")
        .ok_or_else(|| "The BRIDGE DE window is unavailable.".to_string())?;

    let result = (|| {
        if selection.width == 0 || selection.height == 0 {
            return Err("Select a region with a visible width and height.".to_string());
        }
        let center_x = selection.x.saturating_add((selection.width / 2) as i32);
        let center_y = selection.y.saturating_add((selection.height / 2) as i32);
        let monitor = xcap::Monitor::from_point(center_x, center_y)
            .map_err(|error| format!("Could not identify the selected monitor: {error}"))?;
        let monitor_x = monitor.x().map_err(|error| format!("Could not read monitor position: {error}"))?;
        let monitor_y = monitor.y().map_err(|error| format!("Could not read monitor position: {error}"))?;
        let monitor_width = monitor.width().map_err(|error| format!("Could not read monitor width: {error}"))?;
        let monitor_height = monitor.height().map_err(|error| format!("Could not read monitor height: {error}"))?;
        let relative_x = selection.x.saturating_sub(monitor_x).max(0) as u32;
        let relative_y = selection.y.saturating_sub(monitor_y).max(0) as u32;
        let width = selection.width.min(monitor_width.saturating_sub(relative_x));
        let height = selection.height.min(monitor_height.saturating_sub(relative_y));
        if width == 0 || height == 0 {
            return Err("The selected region is outside the active monitor.".to_string());
        }
        let image = monitor
            .capture_region(relative_x, relative_y, width, height)
            .map_err(|error| format!("Could not capture the selected region: {error}"))?;
        let captured = CapturedImage { width, height, rgba: image.as_raw().clone() };
        app.emit_to("main", "capture-complete", &captured)
            .map_err(|error| format!("Could not return the captured region: {error}"))?;
        Ok(())
    })();

    let _ = overlay.hide();
    let _ = main.show();
    let _ = main.set_focus();
    if let Err(message) = &result {
        let _ = app.emit_to("main", "capture-error", message);
    }
    result
}

#[cfg(not(windows))]
fn complete_capture_windows(_: AppHandle, _: CaptureSelection) -> Result<(), String> {
    Err("Native screen capture is only available in the Windows desktop shell.".to_string())
}

fn restore_assistant(app: &AppHandle) -> Result<(), String> {
    if let Some(overlay) = app.get_webview_window("capture-overlay") {
        let _ = overlay.hide();
    }
    let main = app
        .get_webview_window("main")
        .ok_or_else(|| "The BRIDGE DE window is unavailable.".to_string())?;
    main.show()
        .map_err(|error| format!("Could not restore BRIDGE DE: {error}"))?;
    let _ = main.set_focus();
    let _ = app.emit_to("main", "capture-cancelled", ());
    Ok(())
}

fn show_assistant(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn request_capture(app: &AppHandle) {
    show_assistant(app);
    let _ = app.emit_to("main", "global-capture-request", ());
}

fn request_settings(app: &AppHandle) {
    show_assistant(app);
    let _ = app.emit_to("main", "navigate-settings", ());
}

#[cfg(windows)]
struct ArgosWorker {
    _child: Child,
    stdin: ChildStdin,
    stdout: BufReader<ChildStdout>,
}

#[cfg(windows)]
static ARGOS_WORKER: OnceLock<Mutex<Option<ArgosWorker>>> = OnceLock::new();

#[cfg(windows)]
fn translate_text_windows(request: TranslationRequest) -> Result<String, String> {
    const ARGOS_SCRIPT: &str = include_str!("translation/argos_translate.py");
    let worker_lock = ARGOS_WORKER.get_or_init(|| Mutex::new(None));
    let mut worker = worker_lock
        .lock()
        .map_err(|_| "The local translator lock is unavailable.".to_string())?;

    if worker.is_none() {
        let python = resolve_argos_python();
        let mut child = Command::new(python)
            .args(["-u", "-c", ARGOS_SCRIPT])
            .stdin(Stdio::piped())
            .stdout(Stdio::piped())
            .stderr(Stdio::null())
            .spawn()
            .map_err(|error| format!("Local Argos provider is not configured: {error}"))?;
        let stdin = child
            .stdin
            .take()
            .ok_or_else(|| "Could not open the local translation input.".to_string())?;
        let stdout = child
            .stdout
            .take()
            .ok_or_else(|| "Could not open the local translation output.".to_string())?;
        *worker = Some(ArgosWorker {
            _child: child,
            stdin,
            stdout: BufReader::new(stdout),
        });
    }

    let translator = worker.as_mut().expect("Argos worker initialized");
    let request_json = serde_json::json!({
        "text": request.text,
        "source_language": request.source_language,
        "target_language": request.target_language,
    });
    writeln!(translator.stdin, "{request_json}")
        .map_err(|error| format!("Could not send text to the local translator: {error}"))?;
    translator
        .stdin
        .flush()
        .map_err(|error| format!("Could not flush the local translator input: {error}"))?;

    let mut response_line = String::new();
    translator
        .stdout
        .read_line(&mut response_line)
        .map_err(|error| format!("The local translator did not respond: {error}"))?;
    let response: serde_json::Value = serde_json::from_str(&response_line)
        .map_err(|error| format!("The local translator returned invalid data: {error}"))?;
    if response.get("ok").and_then(serde_json::Value::as_bool) != Some(true) {
        let detail = response
            .get("error")
            .and_then(serde_json::Value::as_str)
            .unwrap_or("The local Argos provider returned an error.");
        return Err(format!("The local Argos provider returned an error: {detail}"));
    }

    let translated = response
        .get("text")
        .and_then(serde_json::Value::as_str)
        .unwrap_or_default()
        .trim();
    if translated.is_empty() {
        Err("The local Argos provider returned no translation.".to_string())
    } else {
        Ok(translated.to_string())
    }
}

#[cfg(windows)]
fn resolve_argos_python() -> std::ffi::OsString {
    if let Some(configured) = std::env::var_os("BRIDGE_DE_ARGOS_PYTHON") {
        return configured;
    }

    if let Ok(executable) = std::env::current_exe() {
        let mut repo_root = executable.as_path();
        for _ in 0..6 {
            let Some(parent) = repo_root.parent() else { break };
            repo_root = parent;
        }
        {
            let candidate = repo_root.join(".bridge-de-venv").join("Scripts").join("python.exe");
            if candidate.is_file() {
                return candidate.into_os_string();
            }
        }
    }

    if let Some(local_app_data) = std::env::var_os("LOCALAPPDATA") {
        let candidate = std::path::PathBuf::from(local_app_data)
            .join("BRIDGE DE")
            .join("argos-venv")
            .join("Scripts")
            .join("python.exe");
        if candidate.is_file() {
            return candidate.into_os_string();
        }
    }

    if let Ok(current_dir) = std::env::current_dir() {
        let candidate = current_dir.join(".bridge-de-venv").join("Scripts").join("python.exe");
        if candidate.is_file() {
            return candidate.into_os_string();
        }
    }

    "python".into()
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let show = MenuItem::with_id(app, "show", "Show BRIDGE DE", true, None::<&str>)?;
            let capture = MenuItem::with_id(app, "capture", "Capture region", true, None::<&str>)?;
            let settings = MenuItem::with_id(app, "settings", "Settings", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit BRIDGE DE", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &capture, &settings, &quit])?;
            let icon = tauri::image::Image::from_bytes(include_bytes!("../icons/32x32.png"))?;

            TrayIconBuilder::with_id("main-tray")
                .icon(icon)
                .menu(&menu)
                .tooltip("BRIDGE DE — Germany, decoded")
                .on_menu_event(|app, event| match event.id().as_ref() {
                    "show" => show_assistant(app),
                    "capture" => request_capture(app),
                    "settings" => request_settings(app),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        show_assistant(tray.app_handle());
                    }
                })
                .build(app)?;

            #[cfg(windows)]
            {
                match tauri_plugin_global_shortcut::Builder::new()
                    .with_shortcuts(["Ctrl+Alt+B"])
                {
                    Ok(builder) => {
                        let shortcut_plugin = builder
                            .with_handler(|app, _shortcut, event| {
                                if event.state == ShortcutState::Pressed {
                                    request_capture(app);
                                }
                            })
                            .build();
                        if let Err(error) = app.handle().plugin(shortcut_plugin) {
                            eprintln!(
                                "Global shortcut unavailable; BRIDGE DE will continue without Ctrl+Alt+B: {error}"
                            );
                        }
                    }
                    Err(error) => eprintln!(
                        "Global shortcut unavailable; BRIDGE DE will continue without Ctrl+Alt+B: {error}"
                    ),
                }
            }

            Ok(())
        })
        .on_window_event(|window, event| {
            if window.label() == "main" {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = window.hide();
                }
            }
        })
        .invoke_handler(tauri::generate_handler![
            capture_region,
            begin_capture,
            capture_bounds,
            complete_capture,
            cancel_capture,
            translate_text
        ])
        .run(tauri::generate_context!())
        .expect("error while running BRIDGE DE desktop shell");
}
