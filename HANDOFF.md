# Handoff: 2026-11-29

## Tim-facing tasks

None.

## Active work folders

None.

## Blocked work folders

(not available in this repository)

## Open questions

None.

## Open pull requests

None.

## Overdue tasks

None.

## Notes

- Latest release: 1.11.5 (pull request 50), tagged v1.11.5 and released on GitHub. Search results use a two-column row on narrow screens; choosing a search result closes the results and focuses the first button of the next step; after Record, focus goes to the search box (replaces focus staying on Record); a dismissible What's new notice shows once per version after an update (key emotionWheelWhatsNewSeenV1, saved on dismiss, not shown on a first visit). Schema unchanged (5). All work folders are done and main is clean.
- Tim to check on iPhone with VoiceOver: focus after choosing a search result (Chromium could not reproduce the original report, so the fix is a best guess), one announcement after Record, the notice found by swiping, and the stacked search layout at 320 pixels. If wrong, patch 1.11.6.
- Each release: add a WHATS_NEW entry in assets/version.js; the release test requires it.
- 1.11.4: Undo keeps the entry if saving fails; values panel gets focus before Note; preview server serves pages not docs. 1.11.3: Record last again, template 1.15.2 synced.
- CI: npm test runs all 20 test files; ci.yml untouched. Some tests read source text, so behaviour was checked by hand in a browser. Gitleaks ignores one public Drive picker browser key (.gitleaksignore). Tim checked its Google Cloud limits.
- Open follow-ups: long "Use X to prepare" table row button labels; Drive tag test order; steps 2 and 3 always show and the Selected summary is not at the top (R4, R5). The Save detail items (stale-entry guard, timer) went with the removed Add detail section and are likely obsolete.
- Lint shows 5 errors in untracked scratch files under outputs/; not in the repository.
- Tim can clear merged local branches with scripts/tidy-branches.sh.
