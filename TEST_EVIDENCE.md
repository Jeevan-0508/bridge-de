# Test evidence

Evidence date: 2026-12-10. This file records only checks that actually ran or observations made directly against the deployed page or native executable.

## Repository checks

| Check | Result | Recorded output / limitation |
|---|---|---|
| `pnpm check` | **Passed** | `pnpm typecheck`, recursive tests, and production build completed with exit code 0. Core: 1 file / 7 tests passed. Web capability tests: 4 passed. Extension: 1 test passed. Web and extension production builds completed. |
| `pnpm audit --audit-level high` | **Passed** | Output: `No known vulnerabilities found`. |
| Hosted CI quality workflow | **Not directly verified** | `.github/workflows/quality.yml` is present, but no hosted quality run was observed in this audit. |
| GitHub Pages deployment | **Verified** | Pages run `48396080599` passed for commit `02b846d`; direct request returned HTTP 200 and the public bundle included the capability boundary and `bridge-de-v2` service-worker cache. |
| Tauri shell build | **Passed** | `.\apps\desktop\build-windows.ps1` discovered MSVC and Windows SDK 10.0.26100.0, then built `bridge-de-desktop.exe` with exit code 0. |
| Native capture/OCR compile gate | **Passed** | Native `capture_region` command compiled with `arboard`, asynchronous worker handoff, and the web build prepared local Tesseract.js worker/core plus `deu`/`eng` assets. A transient Snipping Tool overlay was reached; automated drag selection was not reliable, so no OCR fixture pass is claimed. |
| Local Argos translation smoke | **Passed separately** | Explicit Argos runtime and `de→en`/`en→de` models were installed in an ignored local environment. A multi-paragraph German sample returned genuine English output with the 2-week deadline and fee preserved semantically. The installer does not bundle this runtime yet. |
| Tauri NSIS bundle | **Passed** | `.\apps\desktop\build-windows.ps1 -Bundle` produced `BRIDGE DE_0.1.0_x64-setup.exe` (1.95 MiB). |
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
- Successful capture selection, OCR fixtures, tray, global shortcut, DPI, and multi-monitor tests.
- OCR fixtures, remote provider behavior, live transport/weather/jobs behavior, and outage handling.

These are evidence gaps or explicit scope blockers, not passing tests.

## Native artifact hashes

```text
bridge-de-desktop.exe (latest no-bundle build)
SHA-256 410D2F0DE2BCDB6B5F3C1C03BB0AFB5A514466E8C4217B666D66C29FEDBBA447

BRIDGE DE_0.1.0_x64-setup.exe
SHA-256 9788E18D12AE83ACD21EEB8828DE44B52513BB0CD721533195186FA5BCD31D10
```
