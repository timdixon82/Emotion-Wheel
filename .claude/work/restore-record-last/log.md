# Log: restore Record as the last step

- 2026-11-28: Tim reported Record no longer comes last. Cause traced to 5f3d382. Tim answered Q-EW1 a, Q-EW2 a, Q-EW3 b. Brief written, Tier 1. Dispatching Sean.
- 2026-11-28 (Sean): Reverse-applied the Add detail parts of 5f3d382, 9fc73b3 and edf27c8 to index.html, then restored the Capture settings position, the tick and border, aria-disabled Record, and focus staying on Record with one status message. Replaced record-before-detail.cjs with record-last.cjs; reverted capture-options, clear-entry-form and data-round-trip to their pre-5f3d382 shape plus the small stubs the kept behaviour needs. Version 1.11.3, changelog, README line updated. npm run test: 17 of 17 pass. npm run lint: only pre-existing errors in untracked outputs/ prototypes, none in tracked files. pa11y WCAG2AAA and axe on index.html: no issues.
- [2026-11-28 23:02:35] subagent completed
- [2026-11-28 23:04:13] subagent completed
- [2026-11-28 23:13:26] subagent completed
