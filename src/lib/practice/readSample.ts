import type { Note } from "@/lib/notes";
import { centsFromNote } from "@/lib/pitch/cents";
import { checkNote } from "@/lib/pitch/checkNote";
import type { NoteReading } from "@/lib/pitch/frequencyToNote";
import { tuningStatus, type TuningStatus } from "@/lib/pitch/tuning";
import { passesVolumeGate, type AudioSample } from "@/lib/practice/volumeGate";

/** What the practice page shows for one sample. */
export type SampleReading =
  | { kind: "none" }
  | {
      kind: "note";
      played: NoteReading;
      /** Cents from the played note, -50..+50. */
      cents: number;
      status: TuningStatus;
      isRightNote: boolean;
    };

/**
 * Reads one mic sample against the target note (F3 AC3). Sound below the
 * volume gate shows no note, so room noise doesn't register (F3 AC2).
 */
export function readSample(target: Note, sample: AudioSample): SampleReading {
  if (!passesVolumeGate(sample)) return { kind: "none" };
  const check = checkNote(target, sample.frequencyHz);
  if (!check.ok) return { kind: "none" };

  const { played, isRightNote } = check.value;
  // The meter shows the tuning of the note actually played, like a tuner.
  // For the right note this equals check.value.cents.
  const cents = centsFromNote(sample.frequencyHz, played.note);
  return {
    kind: "note",
    played,
    cents,
    status: tuningStatus(cents),
    isRightNote,
  };
}
