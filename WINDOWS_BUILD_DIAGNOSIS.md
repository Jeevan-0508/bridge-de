# Windows build diagnosis

## Root cause

The first native build attempts were run from a plain PowerShell session. That
session did not expose the MSVC linker or the Windows SDK library paths:

- `where link` and `where cl` returned no command;
- Rust's MSVC linker then failed with `link.exe not found`;
- after locating MSVC manually, the linker still failed to resolve SDK imports
  such as `kernel32.lib` and `dbghelp.lib` because `LIB`, `LIBPATH`, and
  `INCLUDE` were not set.

The SDK artifact was not absent. The installed SDK contains:

```text
C:\Program Files (x86)\Windows Kits\10\Lib\10.0.26100.0\um\x64\DbgHelp.Lib
```

The machine has the MSVC Build Tools and Rust MSVC toolchain installed, but
Visual Studio is not registered in `vswhere` output. The reliable fix is to
discover the installed MSVC/SDK directories and set the developer environment
explicitly for the build.

## Reproducible command

From the repository root, use:

```powershell
.\apps\desktop\build-windows.ps1
```

This script discovers `link.exe`, the newest x64 SDK containing `DbgHelp.Lib`,
and the Rust MSVC toolchain, then sets `PATH`, `INCLUDE`, `LIB`, `LIBPATH`,
`WindowsSdkDir`, `WindowsSDKVersion`, and `VCToolsInstallDir` before invoking
the existing Tauri build.

For the NSIS installer target:

```powershell
.\apps\desktop\build-windows.ps1 -Bundle
```

The installer step is a separate gate because NSIS must be available locally.

## Verified result

The corrected environment produced a native executable at:

```text
apps\desktop\src-tauri\target\release\bridge-de-desktop.exe
```

That executable was launched and inspected as a real native window titled
`BRIDGE DE — Germany, decoded`. The WebView rendered the BRIDGE DE home screen
with no blank-screen failure. Native resize succeeded, and the window closed
through its system close control.

The native smoke test also exposed and fixed a profile-specific cache hazard:
the existing Tauri WebView2 profile had a stale V2 service-worker cache with
old hashed assets. The web app now skips service-worker registration on
`tauri.localhost`, and the final smoke test used a clean generated worker-cache
profile while preserving the app's local storage.

## Remaining native gates

The current shell does not yet claim global shortcuts, tray behavior, capture,
OCR, or remote translation. Those capabilities require their own consent,
runtime checks, and evidence before being described as available.
