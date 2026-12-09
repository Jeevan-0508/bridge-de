# Test matrix

| Area | Test | Status |
|---|---|---|
| Core | Preserve source text, dates, amounts, and modality | Automated |
| Core | Warn on immigration/high-consequence terminology | Automated |
| Knowledge | Freshness calculation | Automated |
| PWA | Production build and `/bridge-de/` asset base | Run locally/CI |
| PWA | Manifest and service worker presence | Run locally/CI |
| PWA | Offline emergency screen | Manual browser + E2E recommended |
| PWA | Responsive mobile layout | Manual viewport review recommended |
| Privacy | No remote provider in bundle | Static review |
| Privacy | Export/deletion | Manual browser + E2E recommended |
| Extension | MV3 manifest with no host permissions | Automated |
| Extension | Selected-text path in Chrome/Edge | Requires browser smoke environment |
| Desktop | Native window, capture, tray, shortcuts, DPI | Not run; Windows/Tauri workstream |
| Security | Dependency audit | Passed locally: no known vulnerabilities |
| Security | CSP and secret scan | CI/static review still required before public deployment |
