# BRIDGE DE Windows desktop shell

This directory contains the first real Tauri 2 Windows shell. It packages the
same local-first web UI in a native, movable, always-on-top window. The shell is
deliberately narrow: no screen capture, OCR, tray, global shortcut, or remote
provider is claimed until each native boundary has its own consent and smoke
test.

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
cause and the exact environment used for the successful build. The current
release still marks native capture/OCR and global shortcuts as unavailable;
this shell is not evidence that those capabilities are implemented.
