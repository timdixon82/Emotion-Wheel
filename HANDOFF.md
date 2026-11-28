# Handoff: 2026-11-28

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

- On main: 1.11.3 (pull request 44). Record this emotion is the last control in Review and record again; the Add detail section after Record is removed. Tick, thicker border and aria-disabled Record kept. Schema unchanged (5). Template sync 1.15.2 merged (pull request 45). Not yet tagged or released on GitHub: tag v1.11.3 and create the release when Tim asks.
- Carol passed the combined review in a browser. A follow-up check passed: Tab order is Note, Record, Reset selection (Shift+Tab reverses it), and selected step buttons show a tick and a 4px double border against 2px solid unselected. Steps 1 and 2 were not Tabbed through from the page top.
- CI: npm test now runs all 17 test files; ci.yml untouched. Gitleaks ignores one public Drive picker browser key (.gitleaksignore). Tim checked its Google Cloud limits.
- Open follow-ups: long "Use X to prepare" table row button labels; Drive tag test order; steps 2 and 3 always show and the Selected summary is not at the top (R4, R5). The Save detail items (stale-entry guard, timer) went with the removed Add detail section and are likely obsolete.
- Lint shows 5 errors in untracked scratch files under outputs/; not in the repository.
- Tim can clear merged local branches with scripts/tidy-branches.sh.
