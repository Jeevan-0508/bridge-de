# Release checklist

## Current local release

- [x] Source-backed knowledge cards exist.
- [x] Offline emergency content is bundled.
- [x] Deterministic analysis preserves original text and extracts signals.
- [x] Local checklist, export, and deletion controls exist.
- [x] PWA manifest, base path, and service worker are present.
- [x] Extension has a minimal MV3 boundary.
- [x] Limitations are visible in the product and documentation.
- [x] Clean-install verification from a lockfile.
- [ ] Production browser E2E and offline test.
- [x] Public GitHub repository and Pages deployment: https://github.com/Jeevan-0508/bridge-de and https://jeevan-0508.github.io/bridge-de/.
- [ ] Windows native build, installer, and physical smoke test. Tauri shell source exists; current build blocker is missing `dbghelp.lib` from the Windows SDK.
- [ ] OCR implementation and fixture suite.
- [ ] Chrome/Edge extension smoke test and downloadable ZIP.
- [ ] Independent legal/privacy review for production claims.

## Release decision

The current state is a local implementation milestone, not a public release. Do not publish capability claims for unchecked items.
