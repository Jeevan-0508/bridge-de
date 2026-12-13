# BRIDGE DE Windows desktop shell

This directory contains the Tauri 2 Windows shell. It packages the same
local-first web UI in a native, movable, always-on-top window, with a system
tray menu and the `Ctrl+Alt+B` global capture shortcut. Closing the main window
hides it to the tray; use the tray menu's Quit action to exit the process.

## Local verification

Prerequisites on Windows:

- Rust MSVC toolchain;
- Microsoft C++ Build Tools;
- WebView2 runtime;
- Node.js and pnpm.

Commands from the repository root:

```powershell
.\apps\desktop\build-windows.ps1
.\apps\desktop\build-windows.ps1 -Bundle
```

`build` creates an unbundled native executable for smoke testing. `bundle`
creates the installer target when the local NSIS prerequisites are present.
See the repository-level `WINDOWS_BUILD_DIAGNOSIS.md` for the SDK/MSVC root
cause and the exact environment used for the successful build. Native
capture/OCR and the local Argos boundary are verified in the repository-level
evidence; installer clean-install and multi-monitor coverage remain separate
release gates.
