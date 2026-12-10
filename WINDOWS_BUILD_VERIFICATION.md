# Windows build verification

This document defines the release/verification boundary for the Windows
desktop shell. It is scaffolding only; it does not claim that a GUI check ran
in CI.

## Automated CI gate

The `Windows native desktop` workflow runs on `windows-latest` and:

1. installs the repository's pinned pnpm version and the MSVC Rust toolchain;
2. installs dependencies from `pnpm-lock.yaml`;
3. invokes the committed `apps/desktop/build-windows.ps1` environment script;
4. runs the Tauri `--no-bundle` build through `@bridge/desktop`; and
5. verifies and uploads `bridge-de-desktop.exe` as a short-lived CI artifact.

The build is a compile/output gate only. A green build does not mean that the
native window rendered correctly.

## Manual blank-screen regression gate

GUI automation is not available in the workflow. A reviewer must perform this
check against the CI artifact before release verification is complete:

- [ ] Download the `bridge-de-windows-native` artifact from the exact CI run.
- [ ] Launch `bridge-de-desktop.exe` on a Windows machine with WebView2.
- [ ] Confirm the window title is `BRIDGE DE — Germany, decoded`.
- [ ] Confirm the first rendered view is non-empty and is not a blank screen.
- [ ] Resize the window and confirm the content remains visible.
- [ ] Close the window through its normal system close control.
- [ ] Record the CI run, date, tester, Windows/WebView2 environment, and result.

If any check fails, record the failure and keep the release gate open. Do not
describe the workflow as GUI-tested or the Windows shell as release-verified.
