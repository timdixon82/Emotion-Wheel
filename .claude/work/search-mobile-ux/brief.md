# Brief: patch 1.11.5, search layout, search focus, focus after Record, What's new notice

Status: active
Tier: 1 (user-facing change, no personal data handling change; run scripts/tier-suggest.sh once the branch has commits and raise the tier if it says so)
Mockup mode: not applicable

## Problem

Tim uses an iPhone with VoiceOver. Findings are in this folder: simon-review.md (layout) and carol-repro.md (focus; not reproducible in Chromium, likely Safari or VoiceOver does not follow focus onto a tabindex -1 heading).

1. On narrow screens the Description button in each search result wraps onto its own line.
2. After choosing a search result, focus does not reliably move to the next area.
3. Tim wants focus to jump back to the search box after Record.
4. No What's new is shown after an app update; it only appears in the data upgrade dialog.

## Task

1. Branch `fix/search-focus-whats-new` from main.
2. Search layout: implement option A in simon-review.md exactly (two-column grid for `.result-row`, toggle beside the result, stacked at 22.5rem and narrower, smaller indents at 40rem and narrower). No colour changes. Keep Tab order: result button, then Description, then next result.
3. Search focus: in `choose` (index.html near line 5299), after a selection focus the first option button of the next step, as the step buttons do (use the same helper, for example focusFirstButton), for most specific level keep focusNextRecordingControl. Call scrollIntoView with block nearest on the target, and close or clear the results list after a choice, keeping the chosen path announced once by the existing status line.
4. After Record: move focus to the search input after a successful save, replacing the earlier behaviour that focus stays on Record (Tim's new decision overrides Q-EW2 a). Exactly one live announcement. Also check Undo, Record again and edit mode do not break. If the search input is hidden by a Capture setting or review dataset mode, fall back to the previous behaviour.
5. What's new notice: after an app update, show a dismissible notice once per version near the top of the page. Store the last-seen version in localStorage under a new key (no personal data). Do not show it on a first ever visit (no saved key and no entries). It lists the current version's changelog bullets in plain language (keep a short text constant in version.js or a small asset, updated each release; the release-readiness test should require an entry for the current version). Dismiss with a button, then focus moves to a sensible place and one announcement is made. It must not interfere with the data upgrade dialog; if that dialog shows, show it first. Keyboard and screen reader friendly, AAA contrast, existing tokens only.
6. Tests: add or update tests in tests/ for each of the four items and wire them into npm test. Update tests that assert the old focus on Record after saving.
7. Bump to 1.11.5 with cache queries as in 1.11.4, and add a CHANGELOG.md entry and any Help line the release-readiness test requires.

## Out of scope

Schema changes, Google Drive sync, anything not listed, untracked files under outputs/.

## Risk and rollback

Moderate: focus and announcement handling in the record flow, plus a new localStorage key. No personal data stored. Rollback is reverting the single pull request.

## Definition of done

- Search rows no longer wrap awkwardly at 320 to 430 pixels and at 400 percent zoom.
- Choosing a search result moves focus to the first option button of the next step or the next recording control, scrolled into view, with one announcement.
- After Record, focus is on the search box with one announcement and the confirmation still shows.
- The What's new notice shows once per version after an update, not on first visit, and can be dismissed by keyboard.
- `npm run lint` (tracked files) and `npm run test` pass, plus Pa11y and axe.
- One pull request, not merged by Sean. Handoff envelope under 300 words with commands run and results.
- No em dashes, plain language in any user-facing text.

## Decisions recorded

Tim, 2026-11-28: Q-EW14 a, Q-EW15 a (iPhone with VoiceOver), Q-EW16 a.
