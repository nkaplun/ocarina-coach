import type { Note } from "@/lib/notes";
import { HIT_HOLD_MS, SOUND_GAP_MS } from "@/lib/pitch/constants";
import { checkNote } from "@/lib/pitch/checkNote";
import {
  INITIAL_HOLD,
  updateHold,
  type HoldState,
} from "@/lib/practice/holdToHit";
import { passesVolumeGate, type AudioSample } from "@/lib/practice/volumeGate";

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
  // After a hit nothing more counts until the page starts over.
  if (state.hold.hit) return { state, outcome: null };
  if (!Number.isFinite(timestampMs)) {
    return { state: INITIAL_ATTEMPT, outcome: null };
  }

  const hold = updateHold(state.hold, target, sample, timestampMs);
  const reading = readingOf(target, sample);

  // The sample that completes the hold is the one saved with the hit.
  if (hold.hit && reading) {
    return {
      state: { hold, sound: null },
      outcome: { hit: true, target, ...reading },
    };
  }

  // A sound ends on a quiet sample more than SOUND_GAP_MS after it was last
  // heard. A sample that is heard again sooner carries the sound on.
  const previous = state.sound;
  const ended =
    previous !== null &&
    reading === null &&
    timestampMs - previous.lastHeardMs > SOUND_GAP_MS;
  const outcome = ended ? missOf(previous, target) : null;

  let sound = ended ? null : previous;
  // The clock went back, so the sound can't be timed: drop it.
  if (sound !== null && timestampMs < sound.lastHeardMs) sound = null;
  if (reading) {
    sound =
      sound === null
        ? {
            startedMs: timestampMs,
            lastHeardMs: timestampMs,
            readings: [reading],
          }
        : {
            ...sound,
            lastHeardMs: timestampMs,
            readings: [...sound.readings, reading],
          };
  }

  return { state: { hold, sound }, outcome };
}

/** A loud, readable sample as a reading against the target, else null. */
function readingOf(target: Note, sample: AudioSample): AttemptReading | null {
  if (!passesVolumeGate(sample)) return null;
  const check = checkNote(target, sample.frequencyHz);
  if (!check.ok) return null;
  return { played: check.value.played.note, cents: check.value.cents };
}

/**
 * A finished sound without a hit: a miss if it lasted at least HIT_HOLD_MS.
 * Saved with its middle reading by cents, so the attack and the flat tail as
 * the breath runs out don't decide it.
 */
function missOf(sound: Sound, target: Note): AttemptOutcome | null {
  if (sound.lastHeardMs - sound.startedMs < HIT_HOLD_MS) return null;
  const byCents = [...sound.readings].sort((a, b) => a.cents - b.cents);
  const middle = byCents[Math.floor((byCents.length - 1) / 2)];
  return { hit: false, target, ...middle };
}
