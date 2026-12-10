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
- [x] Windows native build and direct in-app capture/OCR smoke test. One synthetic fixture was manually captured, OCR’d locally, and handed to the four-tab assistant flow.
- [ ] 30-fixture OCR suite, mixed-DPI, and multi-monitor coverage.
- [ ] Rebuild and clean-install verification of the V5 NSIS installer with Argos onboarding.
- [ ] Chrome/Edge extension smoke test and public/download handoff. A local ZIP candidate is generated and hashed in `TEST_EVIDENCE.md`.
- [ ] Independent legal/privacy review for production claims.

## Release decision

The current state is a local implementation milestone, not a public release. Do not publish capability claims for unchecked items. The V5 native chain is evidenced locally, but no public installer, store extension package, or mobile/browser advanced capture release is claimed.
