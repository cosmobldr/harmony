# HARMONY's additions to God's Eye View

God's Eye View ([bilawalsidhu/gods-eye-view](https://github.com/bilawalsidhu/gods-eye-view), MIT, Copyright (c) 2026
Bilawal Sidhu) is installed unchanged from its pinned archive (`docs/GODS-EYE-VIEW.json`). The files under `files/`
are laid on top by `core/gods-eye-overlay.ts`, each checked against the exact original it replaces (`manifest.json`).
If God's Eye View is updated, the overlay is skipped until it is remade for the new version
(`node scripts/make-gods-eye-overlay.ts <checkout of the pinned commit>`).

Several of these come from community forks of God's Eye View. All of them are MIT licensed, like the original, and
their changes are used here under that licence with thanks:

| What | Files | From |
|---|---|---|
| Lite mode: 0.75 resolution, no MSAA, 30 fps unless the Display panel's Frame rate is set, no atmosphere, coarser imagery, no Google 3D tiles, no blur (`?lite=1`) | `src/harmonyLite.js`, `src/render/cesium/applicationViewer.js`, `src/render/cesium/mapEngine.js`, `src/ui/styles/harmony-lite.css` | Ideas from [kuxala/gods-eye-view](https://github.com/kuxala/gods-eye-view)'s "potato-grade Low tier", "Google 3D tiles are opt-in" and "drop backdrop blur" (September 2026); rewritten for the December 2026 God's Eye View |
| More traffic cameras: Illinois (Chicago), Spain, Stockholm, Gothenburg, Lyon (open licences, credited in the data-attribution panel) | `server/providers/cctv/harmonyPacks.js` (+ test), `server/providers/cctv/catalog.js`, `src/data/dataCredits.js` | Catalog list from [uhrichsam4/gods-eye-view](https://github.com/uhrichsam4/gods-eye-view)'s world camera catalogs (MIT, August 31, 2026), written as a God's Eye View camera pack. Iceland was dropped in December: God's Eye View now has it |
| One stylesheet entry for the above | `style.css`, `src/ui/styles/harmony.css` | HARMONY |

December 4, 2026 (God's Eye View 88c2f26): the pin no longer shows through the globe upstream, the panels, cable and
data-center code that froze on Alec's PC was rewritten upstream, and the lighter-flights tweaks are covered by its own
altitude-adaptive thinning, so those patches were retired. Spatial Memory (JEROME-PRAKASH-L's, from the October
overlay) was retired too: its panel lived in a page God's Eye View replaced, and God's Eye View now imports GeoJSON and
tracks itself (Data ▸ Import, Data ▸ Library). If a freeze comes back on the PC, measure it before patching again.

HARMONY-side features that use God's Eye View's own actions and endpoints (no overlay needed): spoken GPS-interference answers from its GNSS-integrity endpoint, ambient "living globe" mode (its
`rotate_globe` camera motion), replay tours (inspired by kuxala's event date scrubber), and severity and time filters
for world-feed pins (after anhaoXie's hazard panel filters). See `docs/GODS-EYE.md`.
