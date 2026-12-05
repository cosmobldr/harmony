# Handoff log

Newest entry at the top. Every agent writes one before stopping (see `AGENTS.md`). Copy the template.

```markdown
## YYYY-MM-DD · <Agent name> → <next agent>

**Done:** what was finished, with file names and commit hashes.
**Verified:** what was tested and how (commands run, what passed). Say plainly what was NOT verified.
**Half-done:** anything started but not finished, and where it stands.
**Broken / risky:** anything failing, fragile, or that the next agent could trip over.
**Decisions:** choices made and why (also recorded in ROADMAP.md).
**Questions for Alec:** anything needing his call.
**Next step:** the single most useful next thing, specific enough to start immediately.
```

---

## 2026-12-05 · Claude → next agent (brain check timer case, journal order)

**Done:** `core/action-journal.ts` `recent()` breaks `updated_at` ties by `rowid DESC` (insertion order) instead of the random
UUID `id`; that tie made `tests/missions.test.ts` fail about 1 run in 6 (it failed CI on `acb4ce0`; the earlier
`e45c88d` failure was a different, timing test fixed in `8dbc1c0`). New test in `tests/action-journal.test.ts` fails without the fix. Also: `evals/brain-cases.ts` gained an optional `check` per case; the 90-second timer case now checks the total
(minutes × 60 + seconds = 90) instead of requiring `seconds`. `scripts/brain-check.ts` runs it.
**Verified:** Alec's own run of `Update HARMONY.cmd` on the PC (Dec 4, 7:52 pm) passed every step: npm, build, brain
setup, God's Eye setup and its 6/6 check. Qwen scored 50/52 there; one "miss" was `set_timer {minutes:"1.5"}`, which
HARMONY turns into exactly 90 s (now passes). The other: "Email Jordan that the boiler is fixed" opened gmail.com via
`control_computer` instead of answering or checking mail — harmless (nothing is sent) and it passed on the run before,
so it is run-to-run variance; the case was left strict. `check` tested on 1.5 min, 90 s, 1 min 30 s and 90 min.
`tests/missions.test.ts` 15/15 runs after the journal fix; full `npm test` 707 passed, 7 skipped; typecheck passed.
**Half-done / Broken:** None.
**Decisions:** Don't loosen the email case: opening a site unasked is a side effect worth keeping visible.
**Questions for Alec:** None.
**Next step:** Same as the entry below — launch HARMONY and test God's Eye, Lite mode and voice.

---

## 2026-12-04 · Claude → next agent (December catch-up)

**Done:** Price list re-reviewed against developers.openai.com (all three models unchanged; valid to 2027-01-04,
`packages/reasoning/catalogue.ts`). Local engine moved to llama.cpp b12977 / v1.1.1 (`scripts/provision-local-model.py`,
new sizes and SHA-256s; each build installs to `engine-<build>-<variant>`). `core/local-model.ts` strips `LLAMA_ARG_*`
from the engine's environment (`engineEnv`, tested). God's Eye View pinned to `88c2f26` (`docs/GODS-EYE-VIEW.json`); the
overlay was rebuilt to 10 files — retired the October freeze patches, Spatial Memory, flight/cable/annotation patches and
the Iceland camera pack (upstream has its own); Lite mode re-done in `src/render/cesium/applicationViewer.js` and
`mapEngine.js`. `core/web.ts` no longer uses a constructor parameter property (Node strip-types crashed the brain check);
`tests/strip-types.test.ts` guards it. `scripts/brain-check.ts` takes `HARMONY_BRAIN_GGUF` to try another model.
`scripts/make-public-copy.mjs` now excludes `ROADMAP-PRIVATE` instead of the public roadmap.
**Verified:** Linux: `npm run typecheck`, `npm test` (706 passed, 7 skipped, 113 files), `npm run build`. On Alec's PC
(GTX 1650): brain check with the new engine 52/52, warm median 1455 ms (was 1569 on b11715), load 2.6 s; God's Eye
`88c2f26` installs and starts in ~7 s with 30 tools, 13/15 feeds (aurora and river need a place). MiniCPM5-2B Q4_K_M
scored 10/52 — it never called a tool with HARMONY's Qwen-format prompt (results in `.runtime` on the PC).
**NOT verified:** HARMONY's desktop app has not been launched since the rebuild; Lite mode and the God's Eye panel inside
HARMONY were not looked at; voice was not exercised. The upstream God's Eye test suite had environmental failures
(no `origin/main`, Node 22 vs 24, no network) unrelated to the overlay.
**Half-done:** Nothing in code.
**Broken / risky:** The first start of a new engine build compiles GPU code and can exceed the 180 s warm-up once; the
second start is normal. If God's Eye lags again on the PC, measure before re-adding any freeze patch.
**Decisions:** See the December item in ROADMAP Phase 0. New TTS voices and two-way MCP deferred during Alec's testing week.
**Questions for Alec:** Keep the old `engine-b11715-cuda-12.4` and `gods-eye-view` folders for rollback, or delete them
after a week of testing?
**Next step:** Launch HARMONY on the PC, open God's Eye from it, and confirm Lite mode and the voice loop; set the home
town in Settings.

---

## 2026-11-01 · Claude → next agent (history rewritten — re-clone)

**Done:** At Alec's request, rewrote `main`'s history so every commit's author and committer is
`cosmobldr <104474589+cosmobldr@users.noreply.github.com>` (GitHub's private address for his account), replacing his
personal Gmail and the other identity ChatGPT had been committing under, and force-pushed. This is the one deliberate exception to "never
force-push", made by Alec. Commit hashes changed; references in `docs/HANDOFF.md` and `docs/ROADMAP.md` were updated
to the new hashes. `scripts/make-public-copy.mjs` now commits as cosmobldr with that address.
**Verified:** No commit, message or tracked file contains the Gmail address or the old identity
(`git log --format=%an%ae%cn%ce%B` and `git grep`). Typecheck and tests pass; Windows CI for the new head.
**Half-done:** Nothing. The GitHub account is renamed from `AlecPenn` to `cosmobldr`; the README clone line and
`docs/pack.schema.json` use `github.com/cosmobldr/harmony` (GitHub redirects the old address).
**Broken / risky:** **Any existing clone is now on old history. Do not pull or push from it: delete it and clone
again.** Old commits can stay reachable on GitHub by their old hashes until GitHub cleans them up.
**Decisions:** Commits use the no-reply address so no personal email is published. Set it in any clone with
`git config user.name cosmobldr` and `git config user.email 104474589+cosmobldr@users.noreply.github.com`.
**Questions for Alec:** None.
**Next step:** Re-clone, then continue from the entry below.

---

## 2026-11-01 · Claude → next agent

**Done:** Merged the PC copy's separate work into `main` (merge commit on top of `580f332`; the imported work is one
commit based on `b66d6f6`, so no `main` history was rewritten). It brings: Interrupt and listen button and "wait"
cut-in (`core/conversation.ts`, `workers/speech/wake.py`, `worker.py`); YouTube matching (`core/youtube.ts`); Guide
panel and `docs/USER-GUIDE.md`; weekly read-only PC review (`core/weekly-pc-review.ts`,
`core/windows-security-evidence.ts`, `workers/security/pc-review.ps1`); pinned public page reads
(`core/public-page.ts`) now following up to 3 redirects with every hop re-checked; project open-note fixes
(`core/projects.ts`); `scripts/make-public-copy.mjs --update`. One conflict, in `apps/desktop/src/main.tsx` (Settings
panel list): kept both `HomePanel` and `PcReviewPanel`. Updated `CHANGELOG.md` and the Phase 0 list in `ROADMAP.md`.
**Verified:** On Linux after `npm ci`: `npm run typecheck` passed, `npm test` 707 passed / 4 skipped (112 files),
`npm run build` passed; `workers/speech` pytest 32 passed, 1 failed (`test_real_silero_silence`, needs a model file
that is not in the repo). New redirect tests cover http→https, relative moves, private/localhost/file/login targets,
https→http refusal and the 4th-redirect limit. NOT verified: Windows CI for this merge (check the Actions run), the
weekly PC review on real Windows, YouTube opening the right video in a browser, "wait" with a real mic and speakers.
**Half-done:** Nothing new. Pack work from the previous entry is untouched.
**Broken / risky:** Two copies of HARMONY exist: this repo and a private folder on Alec's PC that ChatGPT also edited
without these rules. Until Alec picks one place to work, changes can diverge again. "wait" accuracy in a real room is unmeasured.
**Decisions:** See the 2026-11-01 Phase 0 item in `ROADMAP.md` (redirect limit, "wait" rule, private notes).
**Questions for Alec:** (1) Should agents work only in this repo from now on, with private notes kept in the
git-ignored `data/` folder? 
**Next step:** Confirm the Windows CI run for this merge is green, then continue the pack-intake work in the previous
entry.

---

## 2026-10-27 · ChatGPT → next agent

**Done:** `9abea42` records the first-run weather scope; `b6f5be2` starts `CHANGELOG.md`. `b763daf` drafts the pack manifest schema and `docs/PACKS.md`. `c6491ae`, `7005e4c`, `92c9cde`, `0191b47`, `95367d0`, and `bf5a841` add standalone manifest parsing, shape/reference/name checks, supplied-byte digest checking, and tests. `58ce5ad` records the Windows file-intake investigation. None of these checks activates or loads packs.
**Verified:** After `npm ci`, `npm run typecheck` and `npm test` passed (665 passed, 7 skipped); `npm run build` passed. The focused pack tests passed (7 tests). GitHub Actions run 40572387626 passed on `a128e18`. The installed local model was used with fictional test inputs, an in-memory database, and a separate log: with both a limited and a broader tool set, it requested weather with an empty place, returned the no-home prompt, and requested weather for the fictional follow-up. No weather network request, microphone, or speech playback was tested; the existing installation and its private profile were not changed.
**Half-done:** Phase 1 manifest and payload checks are preliminary only. No directory loader, safe snapshot, content-specific parser, compatibility checks, default fallback, selection, or hot reload exists. Checksum helpers validate supplied bytes only and do not prove those bytes are the ones later consumed. Filename allowlists do not validate file content. The pack roadmap items remain unchecked.
**Broken / risky:** A former personal default remains in an earlier public commit. Alec explicitly chose to leave published history unchanged; the Phase 0 history condition remains unmet. `npm audit` reported two high-severity dependency findings (Electron and undici). Windows Node does not expose `O_NOFOLLOW`. A temporary `@openclaw/fs-safe` native-mode experiment rejected a junction, but Windows containment is documented as best-effort and direct CommonJS bundling failed. See `docs/PACKS.md`; the library was not added to the project.
**Decisions:** Alec delegated the scope decision; weather completes the first-run item and God's Eye remains out of scope. Weather offers the Settings path to save home, never silently saves a spoken answer. Use JSON Schema 2020-12 for the draft and a validator that does not generate or evaluate code at runtime. Preserve published history as Alec requested; do not claim the original Phase 0 history condition is met.
**Questions for Alec:** None for the current work. The roadmap's remaining open questions still apply.
**Next step:** Design and test Windows pack intake with a trusted-root boundary and protected verified snapshots, including concurrent changes, links and hardlinks, packaging, and fail-closed behavior. Define type-specific payload formats and resource limits before connecting anything to the app; retain the built-in fallback. Continue only when the security boundary and manual launcher work are verified.

---
## 2026-10-27 · ChatGPT → next agent

**Done:** `b0293b6` adds Windows CI; `f800500` records its successful GitHub run. `37c9847` adds private home-town Settings and the weather fallback. `961bce0` isolates the desktop test profile and adds a Settings UI test. `b93b49b` gives three previously timed-out disk-heavy tests a bounded 20-second allowance. The earlier authentication blocker was resolved; the previous handoff commits were pushed.
**Verified:** `npm ci`, `npm run typecheck`, `npm run build`, and `npm test` passed locally (658 passed, 7 skipped). `npx vitest run tests/web.test.ts tests/profile.test.ts` passed (12 tests). `npx playwright test apps/desktop/tests/home.spec.ts` passed with an isolated test profile. GitHub Actions run 40564500138 passed all Windows checks for `b0293b6`; run 40565769429 failed on a five-second timeout in the existing budget migration test. The full local suite passed after the timeout adjustment; GitHub Actions run 40566489826 passed on `adc60cb`. A baseline test run had two timeouts; both passed in isolation and subsequent full runs passed.
**Half-done:** The first-run weather action asks for a town and offers Settings when home is unset, and a blank weather place uses saved home. A real spoken first-run/follow-up has not been verified; the checkout has no local model installed. Other local-info flows have not been checked. Leave the first-run roadmap item open.
**Broken / risky:** `npm audit` reports two high-severity dependency findings (Electron and undici). Do not assume model behavior or automatic conversational saving of a town: saving currently requires Settings. Live voice and real-model behavior were not tested.
**Decisions:** Home is saved in `data/profile.json`, preserving other fields and refusing to overwrite malformed JSON. Optional coordinates must be supplied together. The no-home weather prompt offers Settings rather than silently saving a spoken answer. Desktop test profiles use their own profile file to avoid changing a real one.
**Questions for Alec:** Can you test the first-run weather conversation in an installed HARMONY with its local model, or point the next agent to an appropriate test installation? Do not share your town or private profile in the repo.
**Next step:** Verify a no-home weather request and follow-up on an installed local model, including whether it asks and offers to remember without guessing; address any gaps, and check applicable local-info paths before ticking the first-run item.

---
## 2026-10-27 · ChatGPT → next agent

**Done:** Verified `3280a8f`; no fix was needed. Updated the Phase 0 verification checkbox in `docs/ROADMAP.md`.
**Verified:** `npm install` and `npm run typecheck` passed. Initial `npm test` failed: 653 passed, 7 skipped, and two unrelated tests timed out at 5 seconds (`tests/offsite-backup.test.ts` and `tests/reasoning-budget.test.ts`). Both timed-out files passed in isolation (15 tests); a second full run passed 655 tests with 7 skipped. The restricted process environment prevented the first test startup; full runs used elevated process permissions.
**Half-done:** CI has not been started; pushing this handoff is blocked by GitHub authentication.
**Broken / risky:** `npm audit` reported high-severity findings for Electron and undici. `git push origin main` failed with invalid username or token; no remote changes from this session were published.
**Decisions:** None yet.
**Questions for Alec:** Please restore GitHub push access or apply the local commits to the shared repository.
**Next step:** Push the local verification and handoff commits after restoring GitHub authentication; then add the Windows CI workflow and confirm it is green on GitHub.

---
## 2026-10-27 · Claude → ChatGPT

**Done:**
- Secrets scan of the public repo: all 537 tracked files checked for API keys, tokens, private keys, JWTs, email
  addresses, Windows user paths and family names. Clean. `.gitignore` already covers the sensitive folders.
- `3280a8f` — moved the owner's home town out of the source. `core/profile.ts` gains `home: {place, lat?, lon?}`
  read from `data/profile.json`; the `get_weather` tool in `core/assistant-actions.ts` no longer tells the model to
  assume Madison and now says to ask; `scripts/check-web.ts` and `scripts/check-gods-eye.ts` take the place from the
  argument → profile → a neutral default; `docs/PROFILE.md` documents `home`.
- Added `AGENTS.md` (rules for agents), `docs/ROADMAP.md` (the plan, moved here from a Claude-only doc so every agent
  can read it), and this log.

**Verified:** the four edited `.ts` files parse (`node --experimental-strip-types --check`). Nothing else.

**NOT verified:** `npm run typecheck` and `npm test` were **not run** — dependencies weren't installed in that
session. `3280a8f` is on `main` untested. Treat that as the first job.

**Half-done:** Phase 0 still needs a Settings UI for the home town, a first-run "which town?" prompt, CI, and a
changelog. Nothing is mid-edit.

**Broken / risky:**
- Tests in `tests/web.test.ts`, `tests/gods-eye.test.ts` pass `'Madison, Wisconsin'` explicitly as an argument. That
  is fine and should still pass — they don't rely on a default. If any test asserts the old `get_weather` description
  text, update the assertion, not the description.
- `readProfile()` now returns `{home}` even when there is no `job` section. Check callers that assumed `{}` meant "no
  profile at all" (search for `readProfile(`).

**Decisions:** home town lives in the git-ignored profile; no default town anywhere in code. Docs/UI copy that uses
Madison as an *example* and the Madison Metro integration were deliberately left alone.

**Questions for Alec:** the six open questions at the bottom of `docs/ROADMAP.md`.

**Next step:** run `npm install && npm run typecheck && npm test`; fix whatever `3280a8f` broke; then work Phase 0 in
order.

### Suggested plan for this week (ChatGPT)

Roughly one item per session. Stop and hand off whenever Alec ends a session — finishing fewer items cleanly beats
leaving several half-done.

1. Verify and fix `3280a8f` (above).
2. CI workflow on `windows-latest` (`npm ci`, typecheck, test). Confirm it goes green on GitHub.
3. Home town in Settings, saved to the profile, plus the first-run "which town?" behaviour.
4. `CHANGELOG.md` with an entry for the public release and the home-town change. Phase 0 is then done — tick it.
5. Phase 1 start: `docs/pack.schema.json` and `docs/PACKS.md` draft. Design the format on paper before writing the
   loader; it decides the next three phases.
6. Phase 1 loader: checksum verification, declarative-only enforcement, fail-soft fallback. With tests.
7. Repackage the current orb as pack #1.

If all of that is done and verified, carry on down Phase 1. Do not start Phase 3+ this week.
