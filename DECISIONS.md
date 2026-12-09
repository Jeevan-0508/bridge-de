# Architecture decision records

## ADR-001 — Local-first PWA before native capture

Date: 2026-12-09

Decision: ship the first usable slice as an installable local-first PWA with deterministic text analysis, verified knowledge, offline emergency content, and local personal actions. Keep native Windows capture and remote services behind separate boundaries.

Reason: the supplied brief combines several products and high-consequence domains. A web overlay cannot satisfy native Windows requirements, and a remote provider would introduce privacy, cost, and terms dependencies before the core value is verifiable.

## ADR-002 — Official links before live API integration

Decision: use official source links and freshness metadata now; add live integrations only after authorization, terms, rate limits, privacy, and outage behavior are verified.

Reason: local API catalog entries are leads, not proof of operational or commercial suitability.

## ADR-003 — Hash-safe GitHub Pages routing

Decision: use hash navigation in the PWA.

Reason: it avoids server rewrite assumptions under `/bridge-de/` and keeps the static deployment refresh-safe.
