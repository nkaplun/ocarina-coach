import type { Note } from "@/lib/notes";
import { INITIAL_HOLD, type HoldState } from "@/lib/practice/holdToHit";
import type { AudioSample } from "@/lib/practice/volumeGate";

/** One mic sample of a sound, measured against the target note. */
export type AttemptReading = {
  /** The note heard. */
  played: Note;
  /** Cents from the target note, -50..+50. A wrong note clamps to ±50. */
  cents: number;
};

/** A finished attempt, ready to save (S1-8 AC5). */
export type AttemptOutcome = AttemptReading & { hit: boolean; target: Note };

/** The sound being played right now. */
export type Sound = {
  startedMs: number;
  lastHeardMs: number;
  readings: readonly AttemptReading[];
};

export type AttemptState = {
  /** Progress toward a hit (F3 AC4). The practice page shows it. */
  hold: HoldState;
  /** The current sound, or null between sounds. */
  sound: Sound | null;
};

export const INITIAL_ATTEMPT: AttemptState = {
  hold: INITIAL_HOLD,
  sound: null,
};

export type AttemptUpdate = {
  state: AttemptState;
  /** Set on the sample that finishes an attempt, otherwise null. */
  outcome: AttemptOutcome | null;
};

/**
 * Feeds one mic sample into the current attempt (S1-8 AC5). One sustained
 * sound is one attempt: a hit when the hold rule fires during it, or a miss
 * when a sound of at least HIT_HOLD_MS ends without one.
 */
export function updateAttempt(
  state: AttemptState,
  target: Note,
  sample: AudioSample,
  timestampMs: number,
): AttemptUpdate {
  void state;
  void target;
  void sample;
  void timestampMs;
  throw new Error("not implemented");
}
