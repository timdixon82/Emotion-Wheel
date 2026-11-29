# Search result focus: reproduction findings

Version 1.11.4, main, Chrome DevTools on file:// index.html. Desktop 1200 by 715; mobile 390 by 844, scale 3, touch.

## Verdict

Not reproduced in Chromium. Focus moves and the page scrolls to the target on desktop and on emulated mobile, for all three levels, with Enter, real click and scripted click. The reported symptom may be specific to Safari or VoiceOver, which I could not test here.

## Results (activeElement, scroll, visibility)

Desktop, scripted click, immediate and after 500 ms were identical:
- Main (Happy): H2 middle-heading. Scroll 478 to 1433. Heading top 343, in view.
- More specific (Happy, Joyful): H2 outer-heading. Scroll 478 to 1241. In view.
- Most specific (Liberated): INPUT (first control of the Emotion is appropriate panel). In view.

Mobile, scripted click, all in view after 500 ms:
- Main: H2 middle-heading, scroll 482 to 1864, top 393.
- More specific: H2 outer-heading, scroll 482 to 1947, top 393.
- Most specific: INPUT, scroll 494 to 2401, top 411.

Mobile, real keys and real click (focus log):
- ArrowDown then Enter on Happy: focusout from result button, focusin on H2 middle-heading at the same millisecond, scroll 304 to 1871. Still there at 500 ms, top 393.
- Real click on Liberated: focus went to the result, then to INPUT, scroll 300 to 3162. In view.
- The search box never regained focus. No second focus change after the first.

## Comparison with step buttons (mobile)

- Step 1 button (Sad): focus goes to the first Step 2 button, not the heading. Scroll 300 to 1607. Target bottom is 844, at the very edge of the viewport.
- Step 2 button: focus goes to the first Step 3 button (Remorseful). Scroll to 2597, in view.
- So the routes differ: step buttons focus the first option of the next step; search focuses the Step heading (index.html lines 5299 to 5307). A screen reader user hears a heading rather than a choice.

## Why focus does not appear to move (analysis)

I found no code path that loses focus. renderAll (line 3900) runs before the focus call, so nothing re-renders after it. The results list is not rebuilt by choose; only aria-pressed is updated by the MutationObserver (line 5311), which does not touch focus. The pending typing timer is cleared on list focusin (line 5358).

Likely causes for Tim's experience, unverified:
1. The jump is 1400 to 3100 pixels down the page. The Search results list stays open and long, so on a phone the user sees a sudden long scroll, or with VoiceOver the cursor may stay in the results while only keyboard focus moves.
2. Safari may not scroll or move the VoiceOver cursor to a tabindex minus one heading as Chromium does.
3. The Skip results link targets inner-heading, a different route.

Suggested check: test on real iOS Safari with VoiceOver; consider focusing the first option button like the step buttons, calling scrollIntoView, and collapsing results after a choice.

## Result height and wrapping (mobile 390 wide)

- Row is flex with wrap. Description button is 126 px wide, sits beside the result button, and does not wrap below it at this width.
- Descriptions off: item height 52 px for one-line paths (main, middle); 76 px for three-line level paths (path wraps to two lines). Result button width falls to 174 to 206 px because of indentation.
- Descriptions on: 142 px (main, middle), 160 to 184 px (most specific). Description text adds 80 to 104 px.
- Description button label reads "+Description" or "-Description". Ten results fill about 1000 px (off) or 1500 px (on).

Screenshots:
- /Users/timdixon/Code/Github/Emotion-Wheel/.claude/work/search-mobile-ux/mobile-results-desc-default.png
- /Users/timdixon/Code/Github/Emotion-Wheel/.claude/work/search-mobile-ux/mobile-results-desc-on.png
