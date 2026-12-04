import { describe, expect, it } from "vitest";
import type { Note } from "@/lib/notes";
import { HIT_HOLD_MS, MIN_VOLUME_RMS } from "@/lib/pitch/constants";
import {
  INITIAL_HOLD,
  updateHold,
  type HoldState,
} from "@/lib/practice/holdToHit";
import type { AudioSample } from "@/lib/practice/volumeGate";

const C5: Note = 72;
const C5_HZ = 523.25;
/** About +30 cents above C5: right note, but sharp. */
const C5_SHARP_HZ = 532.4;
/** D5: wrong note. */
const D5_HZ = 587.33;

function sample(frequencyHz: number, volume = 0.2): AudioSample {
  return { frequencyHz, clarity: 0.98, volume };
}

/** Feeds [timestampMs, sample] pairs in order and returns the final state. */
function play(
  steps: Array<[number, AudioSample]>,
  start: HoldState = INITIAL_HOLD,
): HoldState {
  return steps.reduce(
    (state, [timestampMs, s]) => updateHold(state, C5, s, timestampMs),
    start,
  );
}

/** In-tune C5 samples every 20 ms from fromMs to toMs inclusive. */
function holdC5(fromMs: number, toMs: number): Array<[number, AudioSample]> {
  const steps: Array<[number, AudioSample]> = [];
  for (let t = fromMs; t <= toMs; t += 20) steps.push([t, sample(C5_HZ)]);
  if (steps[steps.length - 1][0] !== toMs) steps.push([toMs, sample(C5_HZ)]);
  return steps;
}

describe("F3 AC4 hold to hit", () => {
  it("uses a 0.5 second hold", () => {
    expect(HIT_HOLD_MS).toBe(500);
  });

  it("is not hit before any sample", () => {
    expect(INITIAL_HOLD.hit).toBe(false);
  });

  it("is not hit after holding the right note in tune for 499 ms", () => {
    expect(play(holdC5(1000, 1499)).hit).toBe(false);
  });

  it("is hit after holding the right note in tune for exactly 500 ms", () => {
    expect(play(holdC5(1000, 1500)).hit).toBe(true);
  });

  it("restarts the timer when the pitch drifts out of tune", () => {
    const state = play([
      ...holdC5(0, 400),
      [420, sample(C5_SHARP_HZ)],
      ...holdC5(440, 800),
    ]);
    expect(state.hit).toBe(false);
    expect(state.heldMs).toBe(360);
  });

  it("restarts the timer when the wrong note is played", () => {
    const state = play([
      ...holdC5(0, 400),
      [420, sample(D5_HZ)],
      ...holdC5(440, 800),
    ]);
    expect(state.hit).toBe(false);
  });

  it("restarts the timer when the sound drops below the volume gate", () => {
    const state = play([
      ...holdC5(0, 400),
      [420, sample(C5_HZ, MIN_VOLUME_RMS / 2)],
      ...holdC5(440, 800),
    ]);
    expect(state.hit).toBe(false);
  });

  it("restarts the timer on an invalid frequency", () => {
    const state = play([
      ...holdC5(0, 400),
      [420, sample(NaN)],
      ...holdC5(440, 800),
    ]);
    expect(state.hit).toBe(false);
  });

  it("restarts the timer on an invalid timestamp or one that goes backwards", () => {
    const afterNaN = play([...holdC5(0, 400), [NaN, sample(C5_HZ)]]);
    expect(afterNaN.inTuneSinceMs).toBeNull();
    expect(afterNaN.hit).toBe(false);

    const afterBackwards = play([
      ...holdC5(1000, 1400),
      [100, sample(C5_HZ)],
      [500, sample(C5_HZ)],
    ]);
    expect(afterBackwards.hit).toBe(false);
    expect(afterBackwards.heldMs).toBe(400);
  });

  it("stays hit once hit, even if the learner stops", () => {
    const state = play([
      ...holdC5(0, 500),
      [520, sample(D5_HZ)],
      [540, sample(C5_HZ, 0)],
    ]);
    expect(state.hit).toBe(true);
  });

  it("reports how long the current note has been held", () => {
    expect(play(holdC5(2000, 2300)).heldMs).toBe(300);
    expect(play([[0, sample(D5_HZ)]]).heldMs).toBe(0);
  });
});
