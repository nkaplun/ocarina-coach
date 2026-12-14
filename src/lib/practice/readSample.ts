import type { Note } from "@/lib/notes";
import type { NoteReading } from "@/lib/pitch/frequencyToNote";
import type { TuningStatus } from "@/lib/pitch/tuning";
import type { AudioSample } from "@/lib/practice/volumeGate";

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

/** Reads one mic sample against the target note (F3 AC3). */
export function readSample(target: Note, sample: AudioSample): SampleReading {
  void target;
  void sample;
  throw new Error("not implemented");
}
