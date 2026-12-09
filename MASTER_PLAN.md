# BRIDGE DE — master plan

## Product north star

Help an international resident understand German information and take the next appropriate action without pretending to replace an authority or professional adviser.

## Delivery graph

1. Research and scope — complete: competitor/source review, API catalog review, risk register, and first-release boundary.
2. Foundation — complete: TypeScript workspace, shared core types, deterministic analysis, source-backed data, PWA shell, offline service worker.
3. PWA core — complete for the current local release: text understanding, knowledge cards, emergency screen, checklist, export/deletion, responsive UI, English/German labels.
4. Extension boundary — implemented as a minimal unpacked MV3 package; browser smoke testing and store publication remain outstanding.
5. Windows desktop — boundary documented; Tauri/native capture, OCR, installer, and physical Windows verification remain outstanding.
6. Verification and handoff — in progress: run quality checks, record evidence, and update release matrix.

## Release principle

Ship only what is verifiable. The current build is useful without accounts, API keys, or network access for its offline/local features. It does not claim live transport data, remote AI, native Windows capture, OCR, or store publication.
