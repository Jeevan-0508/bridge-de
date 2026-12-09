# BRIDGE DE Windows desktop boundary

The native Windows floating assistant is intentionally separated from the PWA. This directory is reserved for a Tauri 2 application and does not claim that a web overlay is a native implementation.

Planned verified capabilities:

- always-on-top, movable, resizable window;
- tray and global shortcut integration;
- user-initiated region/window capture;
- local OCR adapter, clipboard actions, and optional speech;
- Windows credential storage and explicit redaction preview.

Required verification environment: Windows with WebView2, Microsoft C++ Build Tools, Rust, and a real multi-monitor/DPI test setup. Until that environment is exercised, this capability remains `planned` in the release matrix.
