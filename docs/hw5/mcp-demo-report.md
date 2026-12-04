# F1 browser acceptance check (Playwright MCP)

Date: 2026-12-04. Dev server: `http://localhost:3000`. Tool: Playwright MCP browser tools only
(navigate, click, accessibility snapshot, evaluate, screenshot, resize). No code in `src/` was changed.

Screenshots are in `docs/hw5/screenshots/`. The MCP server also saved one accessibility
snapshot (`page-*.yml`) and one console log (`console-*.log`) per navigation, moved to `screenshots/browser-records/`.

## Results

| AC | Result | Evidence seen in the browser |
|---|---|---|
| **F1 AC1** All 21 notes A4–F6 in order | **PASS** | `/chart` snapshot: `navigation "Pick a note"` holds a list of 21 links, in order: A4, A#4 / Bb4, B4, C5, C#5 / Db5, D5, D#5 / Eb5, E5, F5, F#5 / Gb5, G5, G#5 / Ab5, A5, A#5 / Bb5, B5, C6, C#6 / Db6, D6, D#6 / Eb6, E6, F6. |
| **F1 AC2** 12 holes, covered filled, open empty | **PASS** | After clicking the C5 link (URL became `/chart?note=C5`), the SVG has 12 `circle` elements. C5: 10 filled `#1f2937`, both sub-holes (`L-sub`, `R-sub`) white. A4: all 12 filled. F6: all 12 white. Matches `f1-c5.png`, `f1-a4.png`, `f1-f6.png`. |
| **F1 AC3** Accessible name names note and covered holes | **PASS** | Snapshot shows `img "C5 fingering. Covered: left thumb, left index, left middle, left ring, left pinky, right thumb, right index, right middle, right ring, right pinky."` A4 label lists all 12 including both sub-holes. F6 label: `"F6 fingering. All holes open."` |
| **F1 AC4** Fingerings stored as data, not images | **PASS (indirect)** | Not fully checkable from a browser. What the browser shows is consistent with it: the drawing is an inline SVG with per-hole IDs (`L-thumb` … `R-sub`), no `<img>` fingering files. |
| **F1 AC5** Out-of-range / invalid notes rejected with clear message | **PASS** | `/chart?note=G4` → `alert`: "G4 is outside the Alto C range (A4 to F6)." `/chart?note=banana` → `alert`: "\"banana\" is not a note name. Use a letter A to G, an optional # or b, and an octave, like C5 or Bb4." No drawing shown in either case. See `f1-invalid-g4.png`. |
| **F1 AC6** Target pitch in Hz, one decimal; none for invalid | **PASS** | C5 → "523.3 Hz", A4 → "440.0 Hz", F6 → "1396.9 Hz". For G4 and banana: no `h2`, no SVG, and no "Hz" text anywhere in `<main>`. |

**Responsive check (390×844, `f1-c5-mobile.png`): no blocking problems.** Page width = viewport width
(no sideways scroll). Note buttons wrap to 5 rows. The drawing scales to 358 px wide and fits on
screen without scrolling.

No console errors or warnings on any page (only the React DevTools info line and `[HMR] connected`).

## Bugs and UX issues

No bugs found against the F1 ACs. Minor UX notes:

1. **Note buttons are small for touch on mobile.** They are 34 px tall (smallest is ~42 px wide).
   This is above the WCAG 2.2 AA minimum (24 px) but under the common 44 px touch-target guideline.
2. **On mobile the drawing sits below the fold of the note grid.** The 5-row note picker pushes the
   drawing down to ~500 px from the top. It still fits on a 844 px screen, but on shorter phones the
   learner would have to scroll after every tap to see the result.
3. **`/chart` with no note silently shows C5.** It is marked as current (`aria-current="page"`) and
   highlighted, so this is fine, but the URL stays `/chart`, so the default is not obvious from a
   shared link.
4. **Error page offers no next step.** The G4 message is clear, but it could point to the nearest
   playable note (A4) or say "pick a note above".
5. **Sub-holes are drawn smaller** than the main holes. Good for realism; when open they are small
   white circles that are easy to miss next to filled holes (see C5). Not a defect.
6. The Next.js dev-tools button overlaps the bottom-left corner on mobile. Dev-only, won't ship.
