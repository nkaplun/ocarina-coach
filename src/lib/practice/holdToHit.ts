import type { Note } from "@/lib/notes";
import type { AudioSample } from "@/lib/practice/volumeGate";

/** Progress toward holding the target note in tune long enough to count. */
export type HoldState = {
  /** Timestamp of the first sample in the current unbroken in-tune run. */
  inTuneSinceMs: number | null;
  /** How long the current run has lasted. */
  heldMs: number;
  /** True once the note has been held for HIT_HOLD_MS. Stays true. */
  hit: boolean;
};

export const INITIAL_HOLD: HoldState = {
  inTuneSinceMs: null,
  heldMs: 0,
  hit: false,
};

/** Feeds one sample into the hold timer (F3 AC4). */
export function updateHold(
  state: HoldState,
  target: Note,
  sample: AudioSample,
  timestampMs: number,
): HoldState {
  void state;
  void target;
  void sample;
  void timestampMs;
  throw new Error("not implemented");
}
