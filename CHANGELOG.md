# Changelog

Notable changes to HARMONY are recorded here. Version numbers follow semantic versioning.

## Unreleased

- Renewed the reviewed OpenAI price list (checked 2026-12-04, valid until 2027-01-04; estimates still fail closed after that).
- Local brain engine updated to llama.cpp b12977 (v1.1.1). It installs to its own folder, so the old engine stays for rollback. HARMONY now clears any `LLAMA_ARG_*` environment variables before starting it, so stray settings can't switch on the engine's built-in shell and file tools.
- God's Eye View pinned to `88c2f26` (December). HARMONY's overlay shrinks to 10 files: the October freeze patches and Spatial Memory were retired because upstream rewrote that code; Lite mode was re-done against the new renderer.
- Fixed a crash in the brain check: `core/web.ts` used TypeScript syntax Node's built-in type stripping rejects. A new test imports the brain's files the same way the check does.
- Action history lists the newer of two actions recorded in the same instant first (it was random, which also made a missions test flaky on CI).
- The brain check accepts a 90-second timer however it is given (1.5 minutes, 90 seconds, or 1 minute 30).
- `HARMONY_BRAIN_GGUF` lets the brain check try a different model file without changing settings.
- Removed the hardcoded home-town default. Weather asks for a place when no home is saved.
- Added a private home-town setting with optional coordinates; weather uses it when no place is specified.
- Added Windows checks for installation, type checking, and tests on pushes and pull requests to `main`.
- Added an **Interrupt and listen** button; "wait" now cuts in too, but not when it is part of a sentence ("I can't wait").
- "Play X on YouTube" opens the matching video (no covers or karaoke unless asked), falling back to YouTube search.
- Added a **Guide** button with things to try, and `docs/USER-GUIDE.md`.
- Added a weekly read-only PC review (Windows Security status, startup programs, installed apps) in Settings.
- Page reads connect only to a checked public address and follow up to three redirects, checking each one.
- Older open project tasks are no longer hidden by many newer notes.
- Wording no longer claims nothing leaves the PC: searches, weather and other lookups go online when you ask for them.

## 0.1.0 — 2026-10-27

- Published HARMONY as an open-source Windows desktop assistant under the MIT licence.
