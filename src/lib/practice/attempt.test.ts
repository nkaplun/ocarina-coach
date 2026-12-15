import { describe, expect, it } from "vitest";
import type { Note } from "@/lib/notes";
import { HIT_HOLD_MS, SOUND_GAP_MS } from "@/lib/pitch/constants";
import { frequencyHzAt } from "@/lib/pitch/scale";
import {
  INITIAL_ATTEMPT,
  updateAttempt,
  type AttemptOutcome,
  type AttemptState,
} from "@/lib/practice/attempt";
import type { AudioSample } from "@/lib/practice/volumeGate";

const B4: Note = 71;
const C5: Note = 72;
const D5: Note = 74;

/** The mic adapter reads one sample every 50 ms. */
const STEP_MS = 50;

/** A loud, clear tone this many cents from a note. */
function tone(note: Note, cents = 0): AudioSample {
  return {
    frequencyHz: frequencyHzAt(note, cents),
    clarity: 0.98,
    volume: 0.2,
  };
}

/** Below the volume gate, with no pitch. */
const QUIET: AudioSample = { frequencyHz: Number.NaN, clarity: 0, volume: 0 };

type Step = [timestampMs: number, sample: AudioSample];

/** One sample every 50 ms from fromMs to toMs inclusive. */
function every50ms(
  fromMs: number,
  toMs: number,
  sampleAt: AudioSample | ((timestampMs: number) => AudioSample),
): Step[] {
  const steps: Step[] = [];
  for (let t = fromMs; t <= toMs; t += STEP_MS) {
    steps.push([t, typeof sampleAt === "function" ? sampleAt(t) : sampleAt]);
  }
  return steps;
}

/** Feeds the steps in order, aiming at C5. Returns each outcome and when it came. */
function play(steps: Step[], start: AttemptState = INITIAL_ATTEMPT) {
  let state = start;
  const outcomes: Array<{ atMs: number; outcome: AttemptOutcome }> = [];
  for (const [timestampMs, sample] of steps) {
    const update = updateAttempt(state, C5, sample, timestampMs);
    state = update.state;
    if (update.outcome)
      outcomes.push({ atMs: timestampMs, outcome: update.outcome });
  }
  return { state, outcomes };
}

describe("S1-8 AC5 a sustained sound is one attempt, hit or miss", () => {
  it("ends a sound after 150 ms without one", () => {
    expect(SOUND_GAP_MS).toBe(150);
  });

  it("is a hit once the target is held in tune for 0.5 s, saved with the sample that completed the hold", () => {
    const { outcomes } = play([
      ...every50ms(0, HIT_HOLD_MS - STEP_MS, tone(C5)),
      [HIT_HOLD_MS, tone(C5, 10)],
    ]);

    expect(outcomes).toEqual([
      {
        atMs: HIT_HOLD_MS,
        outcome: {
          hit: true,
          target: C5,
          played: C5,
          cents: expect.closeTo(10, 5),
        },
      },
    ]);
  });

  it("keeps the hold up to date, so the page can show it", () => {
    const { state, outcomes } = play(every50ms(0, 250, tone(C5)));

    expect(outcomes).toEqual([]);
    expect(state.hold).toEqual({ inTuneSinceMs: 0, heldMs: 250, hit: false });
  });

  it("saves nothing more after a hit, whatever is played next", () => {
    const { outcomes } = play([
      ...every50ms(0, 1500, tone(C5)),
      ...every50ms(1550, 1800, QUIET),
      ...every50ms(1850, 2500, tone(D5)),
      ...every50ms(2550, 2800, QUIET),
    ]);

    expect(outcomes.map((o) => o.outcome.hit)).toEqual([true]);
  });

  it("counts a note that starts flat and is then held in tune as one hit, not a miss", () => {
    const { outcomes } = play([
      ...every50ms(0, 300, tone(C5, -30)),
      ...every50ms(350, 850, tone(C5)),
      ...every50ms(900, 1200, QUIET),
    ]);

    expect(outcomes).toEqual([
      { atMs: 850, outcome: expect.objectContaining({ hit: true }) },
    ]);
  });

  it("is a miss when a flat note ends without a hit, with cents from the target", () => {
    const { outcomes } = play([
      ...every50ms(0, 600, tone(C5, -30)),
      ...every50ms(650, 900, QUIET),
    ]);

    // The sound ends on the first sample after more than SOUND_GAP_MS of quiet.
    expect(outcomes).toEqual([
      {
        atMs: 600 + SOUND_GAP_MS + STEP_MS,
        outcome: {
          hit: false,
          target: C5,
          played: C5,
          cents: expect.closeTo(-30, 5),
        },
      },
    ]);
  });

  it.each([
    ["D5, above", D5, 50],
    ["B4, below", B4, -50],
  ])(
    "is a miss for a wrong note (%s), at the cents limit from the target",
    (_label, note, cents) => {
      const { outcomes } = play([
        ...every50ms(0, 600, tone(note)),
        ...every50ms(650, 900, QUIET),
      ]);

      expect(outcomes.map((o) => o.outcome)).toEqual([
        { hit: false, target: C5, played: note, cents },
      ]);
    },
  );

  it("ignores a sound shorter than 0.5 s", () => {
    const { outcomes } = play([
      ...every50ms(0, HIT_HOLD_MS - STEP_MS, tone(D5)),
      ...every50ms(HIT_HOLD_MS, 800, QUIET),
    ]);

    expect(outcomes).toEqual([]);
  });

  it("counts a sound of exactly 0.5 s", () => {
    const { outcomes } = play([
      ...every50ms(0, HIT_HOLD_MS, tone(D5)),
      ...every50ms(HIT_HOLD_MS + STEP_MS, 900, QUIET),
    ]);

    expect(outcomes.map((o) => o.outcome.hit)).toEqual([false]);
  });

  it("keeps one sound through a short dropout instead of splitting it in two", () => {
    const { outcomes } = play([
      ...every50ms(0, 600, tone(C5, -30)),
      ...every50ms(650, 600 + SOUND_GAP_MS, QUIET),
      ...every50ms(800, 1400, tone(C5, -30)),
      ...every50ms(1450, 1700, QUIET),
    ]);

    expect(outcomes).toHaveLength(1);
  });

  it("starts a new attempt after a longer silence", () => {
    const { outcomes } = play([
      ...every50ms(0, 600, tone(C5, -30)),
      ...every50ms(650, 800, QUIET),
      ...every50ms(850, 1450, tone(C5, 30)),
      ...every50ms(1500, 1700, QUIET),
    ]);

    expect(
      outcomes.map((o) => [o.atMs, o.outcome.hit, Math.sign(o.outcome.cents)]),
    ).toEqual([
      [800, false, -1],
      [1650, false, 1],
    ]);
  });

  it("treats a note that flickers between neighbours as one attempt", () => {
    // About 50 cents flat of C5, so the detector reads C5 and B4 in turn.
    const flicker = (t: number) => tone(C5, t % 100 === 0 ? -49 : -51);
    const { outcomes } = play([
      ...every50ms(0, 1000, flicker),
      ...every50ms(1050, 1300, QUIET),
    ]);

    expect(outcomes.map((o) => o.outcome.hit)).toEqual([false]);
  });

  it("saves a miss with the middle reading of the sound, not the flat tail as the breath runs out", () => {
    const { outcomes } = play([
      ...every50ms(0, 800, tone(C5, 30)),
      ...every50ms(850, 950, tone(C5, -45)),
      ...every50ms(1000, 1250, QUIET),
    ]);

    expect(outcomes.map((o) => o.outcome)).toEqual([
      { hit: false, target: C5, played: C5, cents: expect.closeTo(30, 5) },
    ]);
  });

  it("drops the sound on an invalid timestamp", () => {
    const { state, outcomes } = play([
      ...every50ms(0, 600, tone(C5, -30)),
      [Number.NaN, tone(C5, -30)],
      ...every50ms(650, 900, QUIET),
    ]);

    expect(outcomes).toEqual([]);
    expect(state).toEqual(INITIAL_ATTEMPT);
  });

  it("starts a new sound when the clock goes backwards", () => {
    const { outcomes } = play([
      ...every50ms(0, 600, tone(C5, -30)),
      ...every50ms(100, 300, tone(C5, -30)),
      ...every50ms(350, 600, QUIET),
    ]);

    expect(outcomes).toEqual([]);
  });
});
