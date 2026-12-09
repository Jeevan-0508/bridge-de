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
pnpm --filter @bridge/desktop build
pnpm --filter @bridge/desktop bundle
```

`build` creates an unbundled native executable for smoke testing. `bundle`
creates the installer target when the local NSIS prerequisites are present.
The current release still marks native capture/OCR as unavailable; this shell
is not evidence that those capabilities are implemented.
