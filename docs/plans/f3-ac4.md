# Plan: F3 AC4 hold-to-hit

## AC

> F3 AC4: Counts a note as "hit" only after it is held in tune for 0.5 seconds.

## Files

- `src/lib/pitch/constants.ts`: add `HIT_HOLD_MS = 500`.
- `src/lib/practice/holdToHit.ts` (new): `INITIAL_HOLD` state and pure `updateHold(state, target, sample, timestampMs)`.
- `src/lib/practice/holdToHit.test.ts` (new): tests below.

## Tests

`describe("F3 AC4 hold to hit")`:

- `it("is not hit before any sample")`
- `it("is not hit after holding the right note in tune for 499 ms")`
- `it("is hit after holding the right note in tune for exactly 500 ms")`
- `it("restarts the timer when the pitch drifts out of tune")`
- `it("restarts the timer when the wrong note is played")`
- `it("restarts the timer when the sound drops below the volume gate")`
- `it("restarts the timer on an invalid frequency")`
- `it("restarts the timer on an invalid timestamp or one that goes backwards")`
- `it("stays hit once hit, even if the learner stops")`
- `it("reports how long the current note has been held")`

## Decisions

| Question                              | Choice                                                                                      | Why                                                                                                                 |
| ------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| What counts as "in tune" for a sample | Passes the F3 AC2 volume gate, is the right note (F2 AC5), and is within ±15 cents (F2 AC3) | Reuses the existing rules, so there is one definition of "in tune"                                                  |
| What breaks a hold                    | Any single sample that fails the check above restarts the timer                             | "Held" should mean unbroken; a forgiveness window can be added later if real playing proves too strict              |
| Boundary                              | Hit at **≥ 500 ms** after the first in-tune sample                                          | "after 0.5 seconds" read inclusively; 499 ms is not a hit                                                           |
| Once hit                              | Stays hit until the caller starts over with `INITIAL_HOLD`                                  | Song lessons (F4 AC2) advance on the hit; a later wobble shouldn't undo it                                          |
| Clarity (detector confidence)         | Not checked                                                                                 | The AC doesn't mention it; a clarity floor belongs with the mic adapter                                             |
| Bad timestamps (NaN, going backwards) | Restart the timer at the new timestamp (or not at all if NaN)                               | Never count a hit from a broken clock                                                                               |
| Gaps between samples                  | Not limited                                                                                 | The mic adapter sends samples continuously (~60/s); silence arrives as quiet samples, which the volume gate rejects |
| Where the 500 ms lives                | `HIT_HOLD_MS` in `src/lib/pitch/constants.ts`                                               | CLAUDE.md rule 2: tuning numbers in one module                                                                      |
