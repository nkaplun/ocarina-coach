import Link from "next/link";
import { NOTE_PICKER_ID } from "@/components/NotePicker";
import { OcarinaChart } from "@/components/OcarinaChart";
import {
  nearestPlayableNote,
  noteLabel,
  noteName,
  parseNote,
  type Note,
} from "@/lib/notes";
import { formatFrequencyHz } from "@/lib/pitch/format";
import { frequencyHzAt } from "@/lib/pitch/scale";

/** Shown when the URL has no note, since it's the "all main holes" home position. */
export const DEFAULT_NOTE_TEXT = "C5";

type FingeringPanelProps = { noteText?: string };

/** Shows the fingering for a note typed in the URL, or why it can't. */
export function FingeringPanel({
  noteText = DEFAULT_NOTE_TEXT,
}: FingeringPanelProps) {
  const result = parseNote(noteText);

  if (!result.ok) {
    return (
      <div className="flex flex-col gap-2">
        <p
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
        >
          {result.error}
        </p>
        <p className="px-4 text-zinc-700 dark:text-zinc-300">
          {result.reason === "out-of-range" ? (
            <NearestNoteLink note={result.note} />
          ) : (
            <>
              <a href={`#${NOTE_PICKER_ID}`} className={LINK_CLASS}>
                Pick a note from the list
              </a>
              .
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <section className="flex flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-1">
        <h2 className="text-2xl font-semibold">{noteLabel(result.value)}</h2>
        <p className="text-zinc-600 dark:text-zinc-400">
          {formatFrequencyHz(frequencyHzAt(result.value))}
        </p>
      </div>
      <OcarinaChart note={result.value} />
    </section>
  );
}

const LINK_CLASS =
  "font-medium underline underline-offset-2 hover:text-zinc-950 dark:hover:text-white";

/** "Try A4, the nearest playable note." for a note outside the range. */
function NearestNoteLink({ note }: { note: Note }) {
  const nearest = noteName(nearestPlayableNote(note));
  return (
    <>
      <Link
        href={`/chart?note=${encodeURIComponent(nearest)}`}
        className={LINK_CLASS}
      >
        Try {nearest}
      </Link>
      , the nearest playable note.
    </>
  );
}
