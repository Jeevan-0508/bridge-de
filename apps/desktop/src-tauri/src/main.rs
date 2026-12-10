#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::{Deserialize, Serialize};
use std::io::Write;

#[derive(Debug, Serialize)]
struct CapturedImage {
    width: u32,
    height: u32,
    rgba: Vec<u8>,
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
fn translate_text_windows(request: TranslationRequest) -> Result<String, String> {
    const ARGOS_SCRIPT: &str = include_str!("translation/argos_translate.py");
    let python = std::env::var_os("BRIDGE_DE_ARGOS_PYTHON").unwrap_or_else(|| "python".into());
    let mut child = std::process::Command::new(python)
        .args([
            "-c",
            ARGOS_SCRIPT,
            request.source_language.as_str(),
            request.target_language.as_str(),
        ])
        .stdin(std::process::Stdio::piped())
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::piped())
        .spawn()
        .map_err(|error| format!("Local Argos provider is not configured: {error}"))?;

    child
        .stdin
        .take()
        .ok_or_else(|| "Could not open the local translation input.".to_string())?
        .write_all(request.text.as_bytes())
        .map_err(|error| format!("Could not send text to the local translator: {error}"))?;

    let output = child
        .wait_with_output()
        .map_err(|error| format!("The local translator did not finish: {error}"))?;
    if !output.status.success() {
        let detail = String::from_utf8_lossy(&output.stderr).trim().to_string();
        return Err(if detail.is_empty() {
            "The local Argos provider returned an error.".to_string()
        } else {
            format!("The local Argos provider returned an error: {detail}")
        });
    }

    let translated = String::from_utf8_lossy(&output.stdout).trim().to_string();
    if translated.is_empty() {
        Err("The local Argos provider returned no translation.".to_string())
    } else {
        Ok(translated)
    }
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![capture_region, translate_text])
        .run(tauri::generate_context!())
        .expect("error while running BRIDGE DE desktop shell");
}
