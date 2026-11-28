# Brief: patch 1.11.4, undo failure, values focus, preview server

Status: active
Tier: 1 (user-facing fix touching record storage handling; run scripts/tier-suggest.sh once the branch has commits and raise the tier if it says so)
Mockup mode: not applicable

## Problem

Three defects found by an outside check and confirmed by Sonja reading the code on main (1.11.3):

1. Undo failure: the Undo record handler in index.html (about line 4652) removes the entry from logEntries then calls saveLog(), which can throw. On failure the entry stays in storage, nothing is announced, and a reload brings it back. The Undo delete handler (about line 4672) has the same gap. The record handler (about line 4838) shows the correct pattern: keep the original list, try saveLog, on failure restore the list and set a liveStatus message.
2. Values focus: focusNextRecordingControl (about line 2361) checks the optional panels but never valuesPanel, so with Custom capture set to values only, choosing the most specific emotion moves focus straight to the Note box and skips the values checkboxes.
3. Preview server: scripts/preview-server.py line 37 allows the first path part `docs` but not `pages`, so Help and the other information pages return 404, and the internal docs folder is served.

## Task

1. Branch `fix/undo-values-focus-preview` from main.
2. Fix 1: in both Undo handlers, restore the previous list and the pending undo state if saveLog throws, show a plain-language failure message in liveStatus (one announcement), keep the Undo control available so the user can retry, and do not render as if it succeeded.
3. Fix 2: add valuesPanel to focusNextRecordingControl in the correct visual order (check the DOM order of the panels in index.html and match it, so focus follows page order).
4. Fix 3: allow `pages` and stop serving `docs`. Keep every other rule (no dotfiles, no .local. files, no path escape).
5. Add a test for each fix in tests/ (match the style of existing .cjs tests; wire into the npm test runner the same way the others are).
6. Bump to 1.11.4 with cache queries as in the 1.11.3 release, and add a CHANGELOG.md entry plus any README or Help line the release-readiness test requires.

## Out of scope

Anything else in the app, schema changes, the Google Drive sync, the open follow-ups in HANDOFF.md, untracked files under outputs/.

## Risk and rollback

Low to moderate. No new data collection or storage format change. Rollback is reverting the single pull request.

## Definition of done

- Failed storage on Undo leaves the entry in the list, shows one clear message, and a reload matches what the screen shows.
- With values enabled, focus moves to the values panel before the Note box.
- Preview server returns 200 for /pages/help.html and 404 for /docs/ paths.
- `npm run lint` (tracked files) and `npm run test` pass, plus Pa11y and axe.
- One pull request, not merged by Sean. Handoff envelope under 300 words with commands run and results.
- No em dashes, plain language in any user-facing text.

## Decisions recorded

Tim, 2026-11-28: Q-EW10 a (fix all three in one patch).
