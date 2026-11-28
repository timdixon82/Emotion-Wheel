# Brief: restore Record as the last step

Status: active
Tier: 1 (rated by Sonja; user-facing layout change on an app holding personal emotional records. Run scripts/tier-suggest.sh once the branch has commits and raise the tier if it says so)
Mockup mode: not applicable

## Problem

Release 1.11.0 (commit 5f3d382, "record before detail") moved the optional questions out of "Review and record" into a new "Add detail (optional)" section that follows the Record button and the confirmation. Tim wants the old order back: optional questions first, "Record this emotion" last.

## Task

1. Branch from main, not from the sync branch. Name it `fix/restore-record-last`.
2. Restore the pre-5f3d382 order: the optional questions sit inside "Review and record", and the Record button is the last control in that section. Use `git show 5f3d382^:index.html` as the reference for the old markup and order (old "Review and record" runs from about line 778 to the Record button at about line 870).
3. Remove the "Add detail after Record" behaviour: the separate Add detail section, the Skip to Add detail link, the "same entry updated after Record" logic, and the announcements and tests that exist only for it (commits 9fc73b3, edf27c8 and the Add detail parts of 5f3d382).
4. Keep, as Tim decided: the tick and thicker border on selected step buttons, and Record using `aria-disabled` so focus can stay on it. Keep the step heading wording from 1.11.1 and later ("Main feeling", "More specific feeling", "Most specific feeling").
5. Keep Capture settings at the top, as it is now.
6. Keep every later fix that is not about record order, including the values clearing on save. Do not simply revert; a blunt revert will conflict.
7. Update or remove tests in `tests/` that assert the new order (including `record-before-detail.cjs`, `capture-options.cjs`, `clear-entry-form.cjs`, `data-round-trip.cjs`). Add a test that Record is the last control in Review and record and that the optional questions come before it in the DOM.
8. Edit mode must still load and save an existing entry's detail.
9. Bump the version and cache queries as earlier releases did (see commit 5c80c36), and add a changelog line.

## Out of scope

The template sync (separate branch `chore/sync-template-1.15.2`, already committed, do not touch), Google Drive sync, charts, the values frameworks, and any new feature.

## Risk and rollback

Moderate: a large front-end change that touches announcements, focus handling and entry saving for personal data. No new data collection or storage. Rollback is reverting the single pull request. Keep it as a small number of commits.

## Definition of done

- Optional questions come before Record in the page order and in keyboard Tab order; Record is last in the section.
- Focus, live-region announcements and the confirmation message still work after Record, with one announcement only.
- `npm run lint` and `npm run test` pass, plus the accessibility regression suite.
- Branch `fix/restore-record-last`, one pull request opened, never merged by Sean.
- Handoff envelope under 300 words, with commands run and results.
- No em dashes, plain language in any user-facing text.

## Decisions recorded

Tim, 2026-11-28: Q-EW1 a (restore old order only), Q-EW2 a (keep tick, border and focusable Record), Q-EW3 b (hold the sync pull request until the layout fix is ready, then open both).
