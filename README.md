# BRIDGE DE — Germany, decoded.

BRIDGE DE is a local-first PWA that helps international residents understand German information, find the responsible official source, and keep track of the next step.

**Verified live application:** [jeevan-0508.github.io/bridge-de](https://jeevan-0508.github.io/bridge-de/)

> This repository is an honest implementation milestone. The PWA core is implemented and deployed. Native Windows capture, OCR, live service integrations, and store publication are not claimed until verified.

## What works now

- Responsive React PWA with `/bridge-de/` GitHub Pages-safe base path.
- Offline emergency screen for 112, 110, and 116117 with bilingual phrases.
- Deterministic local German terminology analysis preserving original text and surfacing required/optional signals, deadlines, amounts, and uncertainty; it is not a general machine-translation model.
- Source-backed Germany guidance for registration, residence orientation, integration, employment, transport, housing, healthcare, tax, education, everyday life, driving, family, and emergencies.
- Private local checklist with export and deletion.
- Minimal Chrome/Edge Manifest V3 extension boundary for selected text.

## Honest limitations

This release is not a legal, medical, tax, or immigration adviser. It does not submit forms, make payments, monitor screens, provide live train data, process image OCR, expose remote AI, or provide a native Windows overlay. The extension is an unpacked developer-mode boundary; Chrome Web Store and Edge Store publication are not claimed.

## Run locally

```bash
pnpm install
pnpm dev
```

Open the Vite URL. For a production build and extension package:

```bash
pnpm check
pnpm package:extension
```

The extension output is `apps/extension/dist/`; load it as an unpacked extension in Chrome or Edge for manual testing. The committed `pnpm-lock.yaml` keeps installs reproducible.

## Architecture and governance

Read [ARCHITECTURE.md](ARCHITECTURE.md), [RESEARCH.md](RESEARCH.md), [SECURITY.md](SECURITY.md), [PRIVACY.md](PRIVACY.md), and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) before extending the product. Official sources are linked in the knowledge registry and must be rechecked before high-impact production use.

## License

MIT. See [LICENSE](LICENSE).
