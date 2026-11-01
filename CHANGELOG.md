# Changelog

Notable changes to HARMONY are recorded here. Version numbers follow semantic versioning.

## Unreleased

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
