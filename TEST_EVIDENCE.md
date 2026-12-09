# Test evidence

Evidence date: 2026-12-09. This file records only checks that actually ran or observations made directly against the deployed page.

## Repository checks

| Check | Result | Recorded output / limitation |
|---|---|---|
| `pnpm check` | **Passed** | `pnpm typecheck`, recursive tests, and production build completed with exit code 0. Core: 1 file / 7 tests passed. Web capability tests: 2 passed. Extension: 1 test passed. Web and extension production builds completed. |
| `pnpm audit --audit-level high` | **Passed** | Output: `No known vulnerabilities found`. |
| Hosted CI quality workflow | **Not directly verified** | `.github/workflows/quality.yml` is present, but no hosted quality run was observed in this audit. |
| GitHub Pages deployment | **Verified** | Pages run `48396080599` passed for commit `02b846d`; direct request returned HTTP 200 and the public bundle included the capability boundary and `bridge-de-v2` service-worker cache. |
| Tauri shell build | **Blocked after source validation** | `tauri build --no-bundle` validated config, built the web frontend, and reached Rust linking; the final failure was `LNK1181: cannot open input file 'dbghelp.lib'` from the Windows SDK environment. |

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
- Successful Tauri/native Windows build, installer, capture, OCR, tray, global shortcut, DPI, and multi-monitor tests. The shell source/config exists, but the Windows SDK linker prerequisite `dbghelp.lib` is still missing.
- OCR fixtures, remote provider behavior, live transport/weather/jobs behavior, and outage handling.

These are evidence gaps or explicit scope blockers, not passing tests.
