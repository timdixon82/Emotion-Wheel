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

- Latest release: 1.11.4 (pull request 48), tagged v1.11.4 and released on GitHub. Fixes: Undo and Undo delete keep the entry and show one message if saving fails; focus goes to the values panel before the Note box; preview server serves pages and no longer serves docs. Schema unchanged (5). All work folders are done and main is clean.
- 1.11.3 (pull request 44): Record this emotion is last in Review and record again; the Add detail section after Record is gone. Tick, thicker border and aria-disabled Record kept. Template sync 1.15.2 merged (pull request 45). Carol checked Tab order (Note, Record, Reset selection) and step button styling in a browser. Steps 1 and 2 were not Tabbed through from the page top.
- CI: npm test now runs all 19 test files; ci.yml untouched. The new undo and focus test reads source text, so behaviour was checked by hand in a browser. Gitleaks ignores one public Drive picker browser key (.gitleaksignore). Tim checked its Google Cloud limits.
- Open follow-ups: long "Use X to prepare" table row button labels; Drive tag test order; steps 2 and 3 always show and the Selected summary is not at the top (R4, R5). The Save detail items (stale-entry guard, timer) went with the removed Add detail section and are likely obsolete.
- Lint shows 5 errors in untracked scratch files under outputs/; not in the repository.
- Tim can clear merged local branches with scripts/tidy-branches.sh.
