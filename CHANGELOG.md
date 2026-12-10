# Changelog

## Unreleased — 2026-12-10

### Documentation

- Added `REALITY_AUDIT.md` with deployed findings labelled verified, partial, blocked, or not started.
- Added `REQUIREMENTS_TRACEABILITY.md` mapping the current release requirements and acceptance scenarios A–L to observed evidence and exact blockers.
- Added `TEST_EVIDENCE.md` recording the commands that ran, live deployment observations, and checks that remain unproven.
- Added this changelog entry.

### Native P0 boundary

- Added a real Tauri 2 desktop shell with an always-on-top native window and NSIS bundle configuration.
- Added a shared capability boundary that labels local glossary signals as non-full translation and keeps OCR/provider states explicitly unconfigured.
- Added a reproducible Windows build script that discovers the installed MSVC and Windows SDK developer environment.
- Verified the native executable and generated a real NSIS installer locally.
- Verified the native window renders the BRIDGE DE WebView and can be resized and closed.
- Added a manual, web-only assistant activation panel with explicit capture/OCR/translation availability states.
- Prevented the web service worker from registering inside the Tauri origin, avoiding stale cached assets in the native shell.
- Capture, OCR, tray, global shortcut, and remote provider functionality remain unimplemented and are not claimed.

### Evidence boundary

- Recorded the responsive PWA as the verified implementation target.
- Kept native Windows capture, OCR, live integrations, full bilingual content, extension store publication, and hosted-CI claims bounded to their actual evidence.
- No source code, package manifest, CI workflow, credentials, deployment, commit, or push was changed for this documentation update.
