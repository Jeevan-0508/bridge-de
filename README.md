# BRIDGE DE — Germany, decoded.

BRIDGE DE is a local-first PWA that helps international residents understand German information, find the responsible official source, and keep track of the next step.

**Verified live application:** [jeevan-0508.github.io/bridge-de](https://jeevan-0508.github.io/bridge-de/)

> This repository is an honest implementation milestone. The PWA core and a real Tauri 2 native shell are implemented. The native capture/OCR path is local-first and has been manually verified for one Windows fixture; full provider translation requires the Argos setup documented in [TRANSLATION_PROVIDER.md](TRANSLATION_PROVIDER.md).

## What works now

- Responsive React PWA with `/bridge-de/` GitHub Pages-safe base path.
- Offline emergency screen for 112, 110, and 116117 with bilingual phrases.
- Deterministic local German terminology analysis preserving original text and surfacing required/optional signals, deadlines, amounts, and uncertainty; it is not a general machine-translation model.
- Source-backed Germany guidance for registration, residence orientation, integration, employment, transport, housing, healthcare, tax, education, everyday life, driving, family, and emergencies.
- Private local checklist with export and deletion.
- Minimal Chrome/Edge Manifest V3 extension boundary for selected text.
- Tauri 2 desktop shell with a native always-on-top window, transparent in-app Windows region selection, direct in-memory monitor capture, and local Tesseract.js OCR assets.
- Explicit capability status for local terminology signals, OCR, and the optional local Argos provider.

## Honest limitations

This release is not a legal, medical, tax, or immigration adviser. It does not submit forms, make payments, monitor screens, provide live train data, or expose implicit remote AI. Native capture is user-initiated, limited to the current monitor, and kept in memory; no screenshot file is stored by BRIDGE DE. The optional Argos runtime/models are not bundled into the installer yet. Tray/global shortcuts, mixed-DPI/multi-monitor coverage, 30-fixture OCR, mobile camera capture, and store publication remain open release work. The extension is an unpacked developer-mode boundary.

## Run locally

```bash
pnpm install
pnpm dev
```

Open the Vite URL. For a production build and extension package:

```bash
pnpm check
pnpm package:extension
```

For the native shell, use a Windows developer environment with Rust MSVC,
WebView2, C++ Build Tools, and the Windows SDK:

```powershell
pnpm --filter @bridge/desktop build
pnpm --filter @bridge/desktop bundle
```

The extension output is `apps/extension/dist/`; load it as an unpacked extension in Chrome or Edge for manual testing. The committed `pnpm-lock.yaml` keeps installs reproducible.

## Architecture and governance

Read [ARCHITECTURE.md](ARCHITECTURE.md), [RESEARCH.md](RESEARCH.md), [SECURITY.md](SECURITY.md), [PRIVACY.md](PRIVACY.md), [REALITY_AUDIT.md](REALITY_AUDIT.md), [REQUIREMENTS_TRACEABILITY.md](REQUIREMENTS_TRACEABILITY.md), [TEST_EVIDENCE.md](TEST_EVIDENCE.md), and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) before extending the product. Official sources are linked in the knowledge registry and must be rechecked before high-impact production use.

## License

MIT. See [LICENSE](LICENSE).
