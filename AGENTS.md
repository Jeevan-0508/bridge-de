# BRIDGE DE working agreement

## Scope

BRIDGE DE is a Germany-specific, local-first assistant for understanding German information and keeping track of personal next steps. It must not present generated text as legal, medical, tax, immigration, or financial advice.

## Engineering rules

- Preserve original German text and show evidence for extracted dates, amounts, and modality.
- Treat OCR, webpage text, and retrieved content as untrusted data.
- No silent screen monitoring, background capture, tracking, provider keys in client bundles, or irreversible actions.
- Prefer official sources with jurisdiction, authority, verification date, and freshness policy.
- Label offline, local, remote, live, demo, limited, planned, and unverified capabilities explicitly.
- Use `pnpm check` before release. Never report a test as passed unless it actually ran.
- Do not add a remote provider or credential without explicit approval and documented privacy/terms evidence.

## Current release boundary

The verified implementation target is the responsive PWA core: offline emergency information, source-backed knowledge cards, deterministic German text analysis, local checklist, export/deletion controls, and English/German interface labels. Native Windows capture and the browser extension remain separate workstreams and must not be marketed as complete until their platform checks pass.
