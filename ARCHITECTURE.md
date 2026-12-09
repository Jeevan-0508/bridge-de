# Architecture

## Shape

`apps/web` is the current shipping PWA. `packages/core` owns platform-neutral data types, source-backed knowledge, offline terminology, extraction rules, and freshness logic. `apps/extension` is an isolated Manifest V3 boundary. `apps/desktop` documents the future Tauri 2 native boundary.

```text
PWA / extension / future Tauri UI
              |
         @bridge/core
              |
  schemas · knowledge · privacy rules · local storage contracts
```

The web build uses Vite with a `/bridge-de/` base path and a service worker shell. PWA routing is hash-based so refreshes work on GitHub Pages. Personal data is stored in browser localStorage for this first slice; a future version can move to IndexedDB without changing product semantics.

## Provider boundary

There is no remote AI provider in the first release. Any future provider must sit behind a typed adapter, receive only user-approved/redacted content, use environment/OS secret storage, and expose its mode and failure state in the UI.

## Native boundary

The Tauri boundary must own only OS capabilities: window state, tray, global shortcuts, capture, clipboard, speech, and secure secret storage. Product rules remain in shared TypeScript. Build success is not a native behavior test.
