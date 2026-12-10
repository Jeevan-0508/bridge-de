# Test evidence

Evidence date: 2026-12-10. This file records only checks that actually ran or observations made directly against the deployed page or native executable.

## Repository checks

| Check | Result | Recorded output / limitation |
|---|---|---|
| `pnpm check` | **Passed** | Typecheck, recursive tests, and web/extension production builds completed with exit code 0. Core: 7 tests passed. Web: 8 tests passed across 3 files. Extension: 1 test passed. |
| `pnpm audit --audit-level high` | **Passed** | Output: `No known vulnerabilities found`. |
| Hosted CI quality workflow | **Passed** | Quality run [48586316158](https://github.com/Jeevan-0508/bridge-de/actions/runs/48586316158) passed for commit `6d685f9`; typecheck, tests, build, and audit all passed. |
| Hosted Pages deployment | **Passed** | Pages run [48586316166](https://github.com/Jeevan-0508/bridge-de/actions/runs/48586316166) passed and deployed the PWA for commit `6d685f9`. |
| Hosted Windows native workflow | **Passed** | Windows run [48586317546](https://github.com/Jeevan-0508/bridge-de/actions/runs/48586317546) passed the no-bundle build, executable existence check, artifact upload, and configured blank-screen gate. |
| GitHub Pages deployment | **Verified** | Pages run `48396080599` passed for commit `02b846d`; direct request returned HTTP 200 and the public bundle included the capability boundary and `bridge-de-v2` service-worker cache. |
| Tauri shell build | **Passed** | `.\apps\desktop\build-windows.ps1` discovered MSVC and Windows SDK 10.0.26100.0, then built `bridge-de-desktop.exe` with exit code 0. |
| Native capture/OCR runtime chain | **Passed manually for one fixture** | In the built native Windows app, BRIDGE DE opened its transparent in-app selection overlay, captured a user-dragged Notepad region directly, returned an in-memory preview, and completed local OCR at 92% confidence. The original German remained editable/preserved. This is one synthetic fixture, not a 30-fixture or multi-monitor/DPI pass. |
| Native four-tab handoff | **Passed manually** | The captured text reached Analyse and displayed TRANSLATE, EXPLAIN, ACTION, and SOURCES while preserving the original German. |
| Native Argos translation | **Passed manually after warm-up** | The latest native build auto-discovered `.bridge-de-venv` without an environment variable and returned: `You must register within 2 weeks. The number is 12.50. Please bring your ID with you.` Model warm-up took roughly 30 seconds. The runtime/models are not bundled in the installer. |
| Tauri NSIS bundle | **Passed** | `.\apps\desktop\build-windows.ps1 -Bundle` produced `BRIDGE DE_0.1.0_x64-setup.exe` (27.37 MiB). It is a local candidate only: Argos runtime/models are not bundled and clean-install verification is still open. |
| Native smoke test | **Passed** | Launched the built executable from a clean service-worker cache, observed the real `BRIDGE DE — Germany, decoded` window, rendered WebView content, manual assistant activation, successful native resize, and system close. |

## Public deployment observations

The browser loaded `https://jeevan-0508.github.io/bridge-de/` with title `BRIDGE DE — Germany, decoded`. Direct requests returned HTTP 200 for:

- `/bridge-de/`
- `/bridge-de/manifest.webmanifest`
- `/bridge-de/sw.js`
- `/bridge-de/icon.svg`

Observed interactions:

1. Home navigation rendered the six tested hash routes.
2. The text page’s safe sample produced original German, required action, optional action, deadline, amount, uncertainty, and `offline-rules` output.
3. The knowledge page displayed 14 curated cards. The Anmeldung card exposed authority, jurisdiction, verification date, official source, and uncertainty.
4. The knowledge search filtered `transport` to two transport cards.
5. The checklist accepted a local item, toggled it to done, and downloaded JSON. The downloaded JSON contained the checklist and an `exportedAt` timestamp.
6. The language switch changed the primary navigation to `Wissen`, `Meine Liste`, and `Notfall`; most body content remained English.
7. The emergency page displayed 112, 110, 116117, useful German/English phrases, and `tel:` links.
8. Settings displayed local storage, Remote AI disabled, no provider keys, and explicit limitations.

## Checks not run or not fully proven

- Browser offline mode, cache-first navigation, and service-worker recovery after network loss.
- Live validation of every official source link and freshness window.
- Destructive delete control outcome; only its presence was observed.
- Fresh-browser persistence after closing/reopening a browser context.
- Mobile/tablet/desktop viewport matrix, keyboard-only navigation, screen-reader pass, and automated accessibility scan.
- Chrome/Edge selected-text extension smoke test and store publication.
- 30-fixture OCR suite, tray/global shortcut, mixed-DPI, and multi-monitor tests.
- Remote provider behavior, live transport/weather/jobs behavior, and outage handling.

These are evidence gaps or explicit scope blockers, not passing tests.

## Native artifact hashes

```text
bridge-de-desktop.exe (V5 latest no-bundle build)
SHA-256 923AD55CFEE13BE38A717C10C181FF3E2095D867F6EDC31D1821CE3D6D1620C0

BRIDGE DE_0.1.0_x64-setup.exe (V5 local candidate; not publicly released)
SHA-256 CE0592B0116A24AEE8992D459D51EA5A990E69FCE5C235F0FA467C1F21941540

bridge-de-extension-0.1.0.zip (V5 local package; unpacked MV3 boundary, not store-published)
SHA-256 6EC7D504C8BEB14F080723F6D074FC76F23785FA7C090186230A362662AC9918
```
