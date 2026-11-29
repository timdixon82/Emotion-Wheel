# Search on narrow screens: UX review

Version reviewed: 1.11.4. Read-only review. No app code changed. Standard: WCAG 2.2 AAA.

## Cause

Source: `index.html`, CSS lines 217 to 229, `buildResult` lines 5154 to 5232.

1. `.result-row` is a wrapping flex row (line 221). `.result-select` has `flex: 1 1 10rem; min-width: 10rem` (line 222). The Description toggle is `flex: none`.
2. On a 320 to 430 pixel screen the row is about 240 to 350 pixels wide after page padding, step padding and border (line 209). Nested results lose up to 2rem more to `margin-left` (lines 219, 220).
3. The select button's 10rem minimum plus the toggle ("+ Description", about 8rem with the global `.75rem 1rem` padding at line 253) is more than 240 pixels. The toggle wraps onto its own line, at its natural width, left-aligned. Rows are then uneven, with some results one line and others two, which is the clutter Tim reports.
4. The indent is redundant. The button text already shows the full path ("Anger > Mad > Furious", `buildPath`) and the accessible name is the comma path (`ES.pathLabel`).

## Options considered

A. Inline compact toggle, one row per result, with a stacked fallback only at the very narrowest widths. Keeps the existing per-result control, Tab order and ARIA.

B. Stack always: select button full width, then a full-width Description button. Reliable, but doubles the height of every result. Rejected: that is the clutter complaint.

C. Reuse the global "Show and read descriptions" setting (`showDescriptionsBox`, line 625). Rejected: it means "show a panel and have screen readers read it with each step button" in the capture steps. It would change meaning inside search, hide the per-result control Tim relies on, and alters stored settings behaviour.

D. Always show the description text under each name. Rejected: results become very long on a phone and a screen reader reads every description. It removes user control (WCAG 3.2 predictability is fine, but brevity is the stated need).

## Recommendation: Option A

Brand and design citations: `docs/brand.md` was not opened for this review because no new colour, type or icon is proposed. All changes reuse existing tokens (`--border`, `--text`, `--focus`) and existing component styles, so the existing brand choices stand. Sonja: if Carol needs a citation, it is "reuse existing tokens only".

### Markup changes

None. Keep the DOM order exactly as built now: `li > div.result-row > [button.result-select, button.desc-toggle]`, then `div.result-desc`, then `div.result-tip`. Tab order is select, then Description, then the next result. The Skip results link stays before the list. The arrow-key code and the tests that query `.result-select` and `.desc-toggle` are unaffected.

### CSS changes (replace lines 218 to 229 behaviour, add one media block)

Base, all widths:

1. `.result-row`: change to `display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: .5rem; align-items: stretch;`. Remove `flex-wrap`.
2. `.result-select`: remove `flex` and `min-width: 10rem`; add `min-width: 0;` and keep `overflow-wrap: anywhere`. The name now wraps inside the button instead of pushing the toggle off.
3. `.desc-toggle`: drop `flex: none`; add `padding: .5rem .75rem; white-space: nowrap; min-height: 2.75rem;`. Width is about 6.5rem. Visible label stays "Description" with the existing "+" or "-" prefix, so the visible label is contained in the accessible name (2.5.3).
4. When a result has no description there is no toggle. Add `.result-row:not(:has(.desc-toggle)) { grid-template-columns: minmax(0, 1fr); }`, or set `grid-column: 1 / -1` on `.result-select:only-child`.

Narrow, `@media (max-width: 40rem)`:

5. Reduce indents: `li.level-middle { margin-left: .5rem }`, `li.level-outer { margin-left: 1rem }`. This gains about 16 pixels and the path text already carries hierarchy.
6. `.result-desc, .result-tip`: `margin-left: 0; padding: .25rem .5rem;`. Keep the 6 pixel left border.
7. Keep select button padding `.75rem` instead of `1rem` to widen the text column.

Very narrow, `@media (max-width: 22.5rem)` (covers 320 pixel phones and 400 percent zoom on a 1280 pixel window, which is 320 CSS pixels):

8. `.result-row { grid-template-columns: minmax(0, 1fr); }` so the toggle sits directly under its result button, full width, `justify-content: flex-start`, `min-height: 2.75rem`, gap `.25rem`. This is a deliberate, uniform two-line pattern, not an accidental wrap.

### Targets, contrast, reflow

- Targets: select min-height 3rem (48 pixels), toggle 2.75rem (44 pixels). Gap .5rem. Meets 2.5.5 AAA (44 by 44). Width of toggle exceeds 44 pixels.
- Contrast: no colour changes. Existing 5 pixel double border for expanded or pressed states is retained (non-colour state cue).
- Reflow: grid column uses `minmax(0, 1fr)` and `overflow-wrap: anywhere`, so no horizontal scroll at 320 pixels or 400 percent zoom. Text spacing override (1.5 line height, .12em letter spacing) grows heights only, since no fixed heights are set.
- Focus: the existing 4 pixel focus outline with 2 pixel offset (line 259) needs the 2 pixel gap; the .5rem grid gap leaves room. In the stacked fallback keep a .25rem gap minimum and check outlines do not clip against `.search-results` (no `overflow: hidden` exists).

### Optional extra (separate decision)

Collapse the description by default on narrow screens even for description matches. Currently `ES.autoOpen(r.descMatch, total)` opens matching descriptions when few results exist. That is useful, so leave it.

## Risks

1. Very long names (for example "Disappointed > Dismayed > ...") in a roughly 125 pixel column can wrap to four or five lines in the select button. Mitigated by the 22.5rem stack fallback and by indent reduction. If it still feels tall, shorten the displayed path on narrow screens only visually (not the accessible name), a larger change not recommended now.
2. `:has()` support: all current evergreen browsers, VoiceOver iOS Safari 15.4 and later. Fallback with `:only-child` avoids this risk; prefer `:only-child`.
3. Tests that assert on the CSS strings or on `flex` values in `tests/` may fail. Sean should grep `tests/` for `result-row`, `result-select` and `desc-toggle`.
4. Forced-colors mode: the grid change does not affect borders; keep the existing `ButtonText` rule at lines 236 to 239.
5. Breakpoint values in rem scale with user font size, which is intended for 1.4.4 and 1.4.10.
6. Real-device checks cannot be done here (read-only, no browser). Needed: iPhone VoiceOver swipe order (result, Description, description text), Android TalkBack, and 320 pixel plus 400 percent zoom screenshots.

## Suggested acceptance checks

1. At 320, 375 and 430 pixel widths: a one-word result such as "Joy" shows select and Description on one row.
2. At 320 pixel width or 400 percent zoom: toggle sits under its result, full width, no horizontal scroll.
3. Tab order: Skip results, result 1, Description 1, result 2, Description 2.
4. Axe-core and Pa11y regression pass; target size check at least 44 by 44.

Mockup: not produced. This is a small CSS fix, so no mockup mode applies. Recommendation for contrast or screen-reader specialists: not needed, no colour or semantics change.

<!-- TASK -->
- [ ] Implement search result grid layout per simon-review.md and check tests for CSS or class assertions `priority:medium` `owner:sean` `from:simon-search-mobile-ux`
<!-- /TASK -->
