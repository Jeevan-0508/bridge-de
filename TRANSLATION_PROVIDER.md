# Local translation provider

The PWA intentionally has no implicit remote translator. The Windows shell
supports a real local Argos Translate provider for German ↔ English when the
user installs it explicitly.

## Setup on Windows

From the repository root, run:

```powershell
.\scripts\setup-argos.ps1
```

The script creates the ignored `.bridge-de-venv` environment, installs Argos,
and downloads the official `de→en` and `en→de` model packages. It does not
write credentials or send application text to a remote service.

The native shell automatically checks the repository-local environment in a
development checkout. An explicit override is still supported for an installed
runtime or a custom location:

```powershell
$env:BRIDGE_DE_ARGOS_PYTHON = (Resolve-Path .\.bridge-de-venv\Scripts\python.exe)
.\apps\desktop\src-tauri\target\release\bridge-de-desktop.exe
```

If the provider is not configured, the assistant keeps the original German,
shows the deterministic local-term signal, and reports translation as
unavailable. It never substitutes a hardcoded example for a provider result.

The native command currently calls Argos in a worker process so capture and
translation do not block the Tauri UI thread. The provider output is shown in
the TRANSLATE tab and retains dates and amounts as returned by the model; the
original text remains visible beside it for verification.
