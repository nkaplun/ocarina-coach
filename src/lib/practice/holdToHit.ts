import type { Note } from "@/lib/notes";
import { HIT_HOLD_MS } from "@/lib/pitch/constants";
import { checkNote } from "@/lib/pitch/checkNote";
import { passesVolumeGate, type AudioSample } from "@/lib/practice/volumeGate";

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
  if (state.hit) return state;
  if (!Number.isFinite(timestampMs) || !isHeldSample(target, sample)) {
    return INITIAL_HOLD;
  }

  // Continue the current run, or start a new one (also when the clock went back).
  const since = state.inTuneSinceMs;
  const inTuneSinceMs =
    since !== null && timestampMs >= since ? since : timestampMs;
  const heldMs = timestampMs - inTuneSinceMs;
  return { inTuneSinceMs, heldMs, hit: heldMs >= HIT_HOLD_MS };
}

/** Loud enough, the right note, and within ±15 cents of it. */
function isHeldSample(target: Note, sample: AudioSample): boolean {
  if (!passesVolumeGate(sample)) return false;
  const check = checkNote(target, sample.frequencyHz);
  return (
    check.ok && check.value.isRightNote && check.value.status === "in tune"
  );
}
