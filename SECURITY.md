# Security posture

## Implemented controls

- No provider credentials or remote calls in the PWA.
- User-triggered text analysis only; no background capture.
- Original text is preserved locally for the displayed result.
- Webpage text in the extension is treated as untrusted content and is read only after an explicit action using `activeTab` + `scripting`.
- Extension has no host permissions and does not read password fields or hidden inputs.
- Local export and deletion controls are available.
- The UI labels informational content and warns for legal, medical, tax, and immigration topics.
- No telemetry or analytics dependency is included.

## Threat model summary

| Asset / threat | Control | Evidence |
|---|---|---|
| Sensitive official documents | No remote provider in current release; explicit local-only message | `apps/web/src/main.tsx` |
| Prompt injection in webpages | Extension content is bounded to selected text and labelled untrusted | `apps/extension/src/content.js` |
| False certainty | Modality/deadline/amount extraction is structured; uncertainty is always shown | `packages/core/src/index.ts` |
| Stale official information | Per-entry verification date and freshness window | `isStale()` and knowledge cards |
| Data retention | Export and deletion actions | Checklist/settings UI |

## Open high-severity work

Native capture, OCR, remote providers, secure IPC, redaction, SSRF protections for any future backend, dependency scanning, and a real Windows smoke suite must be completed before those capabilities are advertised.
