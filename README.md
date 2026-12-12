<p align="center"><img src="apps/web/public/icon.svg" alt="BRIDGE DE icon" width="120"></p>

<div align="center">

# BRIDGE DE

### GERMANY, DECODED.

*Local-first help for understanding German information and keeping the next step close.*

[![Quality](https://github.com/Jeevan-0508/bridge-de/actions/workflows/quality.yml/badge.svg)](https://github.com/Jeevan-0508/bridge-de/actions/workflows/quality.yml) [![Pages](https://github.com/Jeevan-0508/bridge-de/actions/workflows/pages.yml/badge.svg)](https://github.com/Jeevan-0508/bridge-de/actions/workflows/pages.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

| 🌐 | 📦 | 🧪 | 📖 |
|:---:|:---:|:---:|:---:|
| [**OPEN APP**](https://jeevan-0508.github.io/bridge-de/) | [**SOURCE**](https://github.com/Jeevan-0508/bridge-de) | [**CHECKS**](https://github.com/Jeevan-0508/bridge-de/actions/workflows/quality.yml) | [**DOCS**](TEST_EVIDENCE.md) |
| Browser PWA | GitHub | CI history | Evidence |

</div>

---

> **Release boundary:** the responsive PWA core is the verified implementation target. The Windows shell, OCR, local translation setup, and browser extension are separate, explicitly limited workstreams. This project must not be presented as legal, medical, tax, immigration, or financial advice.

## What it does

| Capability | Status | Evidence / boundary |
| --- | --- | --- |
| Responsive PWA | **Verified** | Vite React app with GitHub Pages-safe `/bridge-de/` base path. |
| Emergency information | **Local / partial** | Bundled 112, 110, and 116117 guidance with bilingual phrases; controlled browser-offline smoke testing remains open. |
| German text analysis | **Local / verified** | Deterministic terminology, obligation, deadline, amount, and uncertainty signals; not a general translation model. |
| Germany guidance | **Initial / partial** | 14 curated entries with authority, jurisdiction, verification date, freshness window, and official links. |
| Checklist and data controls | **Local / partial** | Browser-local checklist, export, and deletion controls; full browser E2E coverage remains open. |
| English/German shell labels | **Partial** | Main navigation and home labels switch; full content translation is not claimed. |
| Browser extension | **Limited** | Minimal Manifest V3 developer boundary; Chrome/Edge runtime smoke testing and store publication are not claimed. |
| Windows assistant | **Separate workstream** | Native shell and local experiments are documented, but the PWA release boundary does not claim a production Windows assistant. |
| OCR and live services | **Not started for release** | No live transport, weather, jobs, remote AI, or bundled OCR provider is advertised. |

## User flow

```mermaid
flowchart LR
    A[German letter, notice, or term] --> B{Choose a local path}
    B --> C[Paste text]
    B --> D[Open Germany guidance]
    B --> E[Open emergency screen]
    C --> F[Deterministic offline signals]
    F --> G[Original text + evidence]
    F --> H[Next-step checklist]
    D --> I[Authority + jurisdiction + source]
    E --> J[112 / 110 / 116117 + phrases]
    G --> K[Verify with the responsible authority]
    I --> K
```

## Privacy and capability boundary

```mermaid
flowchart TD
    U[User-triggered input] --> L{Local capability}
    L -->|PWA text| R[Offline rules and known-term glossary]
    L -->|Checklist| S[Browser localStorage]
    L -->|Emergency| E[Bundled content]
    L -->|Image or native capture| N[Separate limited workstream]
    N --> Q{Explicitly configured and verified?}
    Q -->|No| X[Show not configured; do not upload]
    Q -->|Yes| Y[Use only an approved, documented adapter]
    R --> V[Show original text, evidence, uncertainty]
    S --> V
    E --> V
```

BRIDGE DE does not silently monitor screens, capture in the background, upload documents by default, ship provider keys, or perform irreversible actions. OCR, webpages, and retrieved content are treated as untrusted data.

## Quick start

Requirements: Node.js 20+ and pnpm 11.25.0.

```bash
pnpm install
pnpm dev
```

Open the Vite URL shown in the terminal. The production verification command is:

```bash
pnpm check
```

This runs workspace typechecks, tests, the web production build, and the extension build. It does not replace browser offline, Windows hardware, extension, accessibility, or legal/privacy review.

## Build and download artifacts

### PWA

```bash
pnpm --filter @bridge/web build
```

The deployable site is written to `apps/web/dist/` and is published by the [Pages workflow](https://github.com/Jeevan-0508/bridge-de/actions/workflows/pages.yml).

### Browser extension

```bash
pnpm package:extension
```

The unpacked build is written to `apps/extension/dist/`. The repository also contains a local candidate ZIP, [`bridge-de-extension-0.1.0.zip`](bridge-de-extension-0.1.0.zip), but it is **not a public store release** and may not be present in a fresh clone. The [extension workflow](https://github.com/Jeevan-0508/bridge-de/actions/workflows/extension.yml) produces CI artifacts when run.

### Windows shell

The native build requires Windows, Rust MSVC, WebView2, C++ Build Tools, and the Windows SDK. Use the documented build script only after reviewing the separate boundary:

```powershell
.\apps\desktop\build-windows.ps1
```

The [Windows workflow](https://github.com/Jeevan-0508/bridge-de/actions/workflows/desktop-windows.yml) is the authoritative place to inspect CI artifacts. Local `.exe` and installer files are candidates for testing, not public downloads; they are intentionally ignored by Git.

If the native build has already been produced in the current checkout, these local candidate files may also be available:

- [Native executable](apps/desktop/src-tauri/target/release/bridge-de-desktop.exe)
- [NSIS installer](<apps/desktop/src-tauri/target/release/bundle/nsis/BRIDGE DE_0.1.0_x64-setup.exe>)

Those links are intentionally marked local: they are ignored build outputs, not release assets.

### Source ZIP and installable PWA

- **[Download the source ZIP](https://github.com/Jeevan-0508/bridge-de/archive/refs/heads/main.zip)** for a reproducible checkout.
- **[Open the live PWA](https://jeevan-0508.github.io/bridge-de/)** and use the browser’s install action when supported.
- **Run from source:** extract the ZIP, install Node.js 20+ and pnpm 11.25.0, then run `pnpm install` followed by `pnpm dev`.

The PWA includes a service-worker boundary and bundled emergency content, but a controlled browser-offline release test is still an explicit verification gate.

## Architecture

```mermaid
flowchart TB
    W[Responsive PWA] --> C[@bridge/core]
    X[Browser extension boundary] --> C
    D[Future or limited desktop boundary] --> C
    C --> S[Types and capability status]
    C --> K[Source-backed knowledge]
    C --> A[Deterministic analysis]
    C --> P[Privacy and local-storage contracts]
    S --> O[Explicit local / limited / not-configured states]
```

The shared core owns platform-neutral types, knowledge entries, deterministic German analysis, freshness logic, and capability status. Platform code owns only its platform boundary. See [ARCHITECTURE.md](ARCHITECTURE.md).

## Technologies and boundaries

| Layer | Technology | Role |
| --- | --- | --- |
| Web shell | **React + Vite + TypeScript** | Responsive PWA and hash-based GitHub Pages routing. |
| Shared logic | **`@bridge/core`** | German terminology rules, evidence types, knowledge entries, and freshness checks. |
| Persistence | **Browser `localStorage`** | Checklist and language preference; no account or sync required. |
| Offline shell | **Service worker + manifest** | Bundled emergency content and installable PWA boundary. |
| Extension | **Manifest V3** | User-triggered selected-text boundary with minimal permissions. |
| Native boundary | **Tauri 2 / Rust** | Separate Windows shell workstream; not the verified PWA release target. |
| Sources | **Official links with metadata** | Authority, jurisdiction, verification date, freshness, and uncertainty. |

## Project structure

```text
bridge-de/
├── apps/
│   ├── web/                 # Responsive PWA, manifest, service worker
│   ├── extension/           # Minimal Chrome/Edge MV3 boundary
│   └── desktop/             # Separate Tauri/Windows workstream
├── packages/core/           # Shared types, rules, knowledge, freshness
├── scripts/                 # Build and local capability setup helpers
├── .github/workflows/       # Quality, Pages, extension, Windows workflows
├── README.md                # This overview and evidence boundary
├── TEST_EVIDENCE.md         # Commands and observations actually recorded
├── REALITY_AUDIT.md         # Verified / partial / blocked / not-started audit
└── RELEASE_CHECKLIST.md     # Release gates and open work
```

## Verification matrix

| Area | Command or evidence | Current boundary |
| --- | --- | --- |
| Typecheck, unit tests, production build | `pnpm check` | Required local gate; report the actual result. |
| Dependency audit | `pnpm audit --audit-level high` | Network-dependent; do not claim passed unless output was observed. |
| Public PWA | [Pages history](https://github.com/Jeevan-0508/bridge-de/actions/workflows/pages.yml) | Deployment evidence is separate from local build evidence. |
| Browser offline | Manual cache/offline run | Still required before calling offline navigation verified. |
| Extension | [Extension workflow](https://github.com/Jeevan-0508/bridge-de/actions/workflows/extension.yml) | Build/package evidence is not Chrome/Edge runtime evidence. |
| Windows | [Windows workflow](https://github.com/Jeevan-0508/bridge-de/actions/workflows/desktop-windows.yml) | Installer, DPI, multi-monitor, tray, shortcut, and physical smoke coverage remain separate. |

For dated evidence and exact blockers, read [TEST_EVIDENCE.md](TEST_EVIDENCE.md), [REALITY_AUDIT.md](REALITY_AUDIT.md), and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md).

## Documentation map

- [Product requirements](PRODUCT_REQUIREMENTS.md)
- [Architecture](ARCHITECTURE.md)
- [Research and official-source policy](RESEARCH.md)
- [Security posture](SECURITY.md)
- [Privacy](PRIVACY.md)
- [Translation provider boundary](TRANSLATION_PROVIDER.md)
- [Implementation status](IMPLEMENTATION_STATUS.md)
- [Requirements traceability](REQUIREMENTS_TRACEABILITY.md)
- [Test evidence](TEST_EVIDENCE.md)
- [Reality audit](REALITY_AUDIT.md)
- [Release checklist](RELEASE_CHECKLIST.md)
- [Changelog](CHANGELOG.md)

## Honest limitations

BRIDGE DE does not decide eligibility, diagnose illness, provide legal/tax/financial/immigration advice, submit forms, make payments, book appointments, accept contracts, monitor screens, or claim comprehensive municipal coverage. Official information can change; confirm high-impact details with the responsible authority.

## License

MIT. See [LICENSE](LICENSE).
