# Log: search on mobile, focus after search select, focus after Record

- 2026-11-28: Tim raised four points. (1) No What's New seen after the update. (2) Search on mobile: description buttons wrap to a new line. (3) After choosing a search result, focus stays at the top; it should jump to the next area as the step buttons do. (4) After Record, focus should jump back to the search box.
- Point 4 replaces the earlier decision that focus stays on Record after saving (Q-EW2 a, restore-record-last). Tim's new instruction overrides it. Keep one announcement only.
- Simon reviews the mobile search UX. Carol reproduces point 3 in a real browser. Sean builds after both report.
- [2026-11-28 23:45:06] subagent completed
- [2026-11-28 23:46:44] subagent completed

## Sean, 2026-11-28, patch 1.11.5

- Branch fix/search-focus-whats-new. Implemented: search grid layout (option A), choose() focuses first step button, scrolls nearest, closes results; focus to search box after successful Record (fallback Record); What's new notice (assets/whats-new.js, WHATS_NEW in assets/version.js, key emotionWheelWhatsNewSeenV1); version 1.11.5, changelog.
- Tests: npm run test 20 of 20 pass; html-validate on tracked pages passes; pa11y and axe (file URL) no issues. npm run lint fails only on untracked outputs/ files.
- Not verified in a real browser: iPhone VoiceOver focus, 320 pixel and 400 percent zoom layout, notice appearance.
- [2026-11-28 23:54:32] subagent completed
- [2026-11-28 23:57:35] subagent completed
- 2026-11-28 Sean: Carol's two What's new gaps fixed. One polite announcement on show (no focus move). Last-seen key now saved only on dismiss (first-visit remember unchanged). tests/whats-new.cjs updated; npm run test 20/20 pass. Pa11y and axe are CI-only (not installed locally).
- [2026-11-28 23:58:35] subagent completed
- [2026-11-28 23:59:47] subagent completed
