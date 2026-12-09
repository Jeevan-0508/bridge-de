# Requirements traceability

Traceability date: 2026-12-09. Statuses use the audit terms **verified**, **partial**, **blocked**, and **not started**. The A–L scenarios below are the audit set derived from `AGENTS.md`, `PRODUCT_REQUIREMENTS.md`, `RELEASE_CHECKLIST.md`, and the current release boundary; no separate V2 scenario file was found.

## Acceptance scenarios A–L

| ID | Acceptance scenario | Evidence | Status | Exact blocker or boundary |
|---|---|---|---|---|
| A | Open the deployed PWA at `/bridge-de/`, refresh hash routes, and load the production shell. | Public HTTP 200, correct title/base path, live home/understand/knowledge/checklist/emergency/settings routes. | **verified** | None observed for the tested routes. |
| B | From the emergency route, see 112, 110, 116117 and useful bilingual phrases without login. | Live emergency screen and deployed manifest/service-worker assets returned successfully. | **partial** | Browser offline/cache smoke was not run. |
| C | Paste German text and preserve original text while exposing modality, deadlines, amounts, optional actions, and uncertainty. | Live safe sample plus five passing core tests. | **verified** | Output is deterministic terminology/rules assistance, not full translation or advice. |
| D | Browse Germany guidance with source, authority, jurisdiction, verification date, freshness, and uncertainty. | Live 14-card view and opened Anmeldung detail. | **partial** | All external official links were not live-validated. |
| E | Mark knowledge freshness according to verification date and freshness window. | `isStale()` tests passed; live cards showed `Checked`. | **partial** | No deployed stale fixture was exercised. |
| F | Add/checklist items locally, export JSON, and delete local data. | Live add, completion, and JSON download verified; export contained checklist and timestamp. | **partial** | Delete was not activated because it is destructive; persistence across a fresh browser session was not tested. |
| G | Switch the interface between English and German labels. | Live toggle changed primary navigation labels. | **partial** | Most page content remains English; full bilingual coverage is not evidenced. |
| H | Keep the PWA local-first with no provider keys, silent capture, or remote AI by default. | Live settings showed Remote AI disabled; repository/static review found no PWA provider credentials or background capture. | **verified** | CSP/secret scan was not run; future providers remain out of scope. |
| I | Provide a responsive, navigable, labelled shell. | Responsive CSS and accessibility affordances are present; live DOM exposed landmarks, skip link, and labelled controls. | **partial** | No recorded viewport, keyboard-only, screen-reader, or automated accessibility run. |
| J | Keep the browser extension as a minimal, user-triggered MV3 boundary. | Extension typecheck, manifest test, and build passed in `pnpm check`. | **verified** | Browser smoke, ZIP artifact review, and store publication are not evidenced. |
| K | Provide a native Windows assistant with capture/OCR/tray/shortcuts/DPI behavior. | Tauri 2 shell source exists with always-on-top window configuration; native build reached Rust compilation. | **partial** | Windows SDK linker input is missing (`dbghelp.lib`); capture/OCR/tray/shortcuts/DPI/installer/physical smoke remain unverified. |
| L | Provide approved live integrations, OCR, or store publication. | Repository explicitly labels these as not implemented/separate workstreams. | **not started** | No approved provider, credentials, terms/privacy review, outage policy, OCR fixtures, or store evidence. |

## P0 requirement mapping

| Requirement | Source | Status | Evidence / note |
|---|---|---|---|
| Responsive PWA with `/bridge-de/` base path, install manifest, and offline shell | `PRODUCT_REQUIREMENTS.md` P0 | **partial** | Deployed shell, manifest, and service worker observed; offline browser behavior not directly tested. |
| Offline emergency screen with 112, 110, 116117 and bilingual phrases | P0 | **partial** | Live content verified; offline execution blocked by missing controlled offline run. |
| Deterministic local German analysis preserving original text, dates, amounts, and modality | P0 | **verified** | Live safe sample and passing core tests. |
| Curated source-backed Germany guidance with authority, jurisdiction, verification date, freshness, and uncertainty | P0 | **partial** | Live detail verified for Anmeldung; complete source revalidation is outstanding. |
| Local checklist, export, and deletion without an account | P0 | **partial** | Add/check/export verified live; deletion and fresh-session persistence not verified. |
| No provider keys, tracking, silent uploads, or background screen monitoring | P0 / working agreement | **verified** | Live privacy settings and repository review support the current PWA boundary. |
| English and German interface labels for the main shell | P0 | **partial** | Main navigation labels switch; page content is not fully translated. |

## P1 and non-goal mapping

| Requirement | Status | Evidence / boundary |
|---|---|---|
| Tauri 2 Windows assistant and native capture | **not started** | Boundary README only; no native project or tests. |
| Extension smoke tests and hardened page-context extraction | **partial** | Minimal MV3 boundary is built/tested; browser smoke remains outstanding. |
| Permission-based image OCR | **not started** | UI explicitly labels OCR unsupported; no provider/fixture evidence. |
| Broader Bavaria/municipal coverage | **partial** | 14 curated entries exist; documentation explicitly says coverage is not comprehensive. |
| Verified live DB/VGN/DWD integrations | **not started** | Official links only; no live integration, terms, auth, freshness, or outage evidence. |
| Legal, medical, tax, immigration, financial advice or eligibility decisions | **out of scope** | The product and docs explicitly disclaim these claims; they are not acceptance targets. |
