"use client";

import { useId, useRef, useState } from "react";
import { DEFAULT_NOTE_TEXT, FingeringPanel } from "@/components/FingeringPanel";
import { TuningMeter } from "@/components/TuningMeter";
import { useMicPitch } from "@/components/useMicPitch";
import {
  ALTO_C_NOTES,
  LOWEST_NOTE,
  noteLabel,
  noteName,
  parseNote,
  type Note,
} from "@/lib/notes";
import { HIT_HOLD_MS } from "@/lib/pitch/constants";
import { tuningStatus } from "@/lib/pitch/tuning";
import {
  INITIAL_ATTEMPT,
  updateAttempt,
  type AttemptOutcome,
  type AttemptState,
} from "@/lib/practice/attempt";
import { INITIAL_HOLD, type HoldState } from "@/lib/practice/holdToHit";
import { readSample, type SampleReading } from "@/lib/practice/readSample";
import { sendResult, toResultRequest } from "@/lib/results/sendResult";

const parsedDefault = parseNote(DEFAULT_NOTE_TEXT);
/** C5, the same default note as the fingering chart. */
const DEFAULT_TARGET: Note = parsedDefault.ok
  ? parsedDefault.value
  : LOWEST_NOTE;

const NO_READING: SampleReading = { kind: "none" };

type Match = "none" | "right" | "wrong";

const MATCH_CLASS: Record<Match, string> = {
  none: "border-zinc-300 bg-zinc-50 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300",
  right:
    "border-green-400 bg-green-100 text-green-900 dark:border-green-700 dark:bg-green-950 dark:text-green-200",
  wrong:
    "border-red-400 bg-red-100 text-red-900 dark:border-red-700 dark:bg-red-950 dark:text-red-200",
};

const BUTTON_CLASS =
  "self-start rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";

/** What happened to the last attempt's result (S1-8 AC5). */
type SaveState =
  | { kind: "none" }
  | { kind: "saved"; outcome: AttemptOutcome }
  | { kind: "signed-out" }
  | { kind: "failed" };

const NO_SAVE: SaveState = { kind: "none" };

function saveMessage(save: SaveState): string {
  switch (save.kind) {
    case "none":
      return "";
    case "saved":
      return save.outcome.hit
        ? "Saved to your progress."
        : `Saved as a miss: ${missReason(save.outcome)}.`;
    case "signed-out":
      return "Sign in to save your progress.";
    case "failed":
      return "Couldn't save this result. Your practice still counts here.";
  }
}

/** Why a saved miss didn't count, in the learner's terms. */
function missReason({ target, played, cents }: AttemptOutcome): string {
  if (played !== target) {
    return `you played ${noteLabel(played)}, not ${noteLabel(target)}`;
  }
  const status = tuningStatus(cents);
  return status === "in tune"
    ? `${noteLabel(target)} wasn't held in tune for half a second`
    : `${noteLabel(target)} was ${status}`;
}

type PracticeSessionProps = {
  /** Send each attempt to POST /api/results (S1-8 AC5). Off by default. */
  saveResults?: boolean;
};

/** Live practice: listens through the mic and gives feedback on a target note (F3). */
export function PracticeSession({ saveResults = false }: PracticeSessionProps) {
  const [target, setTarget] = useState<Note>(DEFAULT_TARGET);
  const [reading, setReading] = useState<SampleReading>(NO_READING);
  const [hold, setHold] = useState<HoldState>(INITIAL_HOLD);
  const [saveState, setSaveState] = useState<SaveState>(NO_SAVE);
  /** The attempt in progress (S1-8 AC5); the page shows its hold. */
  const attemptRef = useRef<AttemptState>(INITIAL_ATTEMPT);
  /** Set after a 401: signed-out learners keep practicing, nothing is sent. */
  const savingStoppedRef = useRef(false);
  const { status, start, stop } = useMicPitch((sample, timestampMs) => {
    setReading(readSample(target, sample));
    // Advanced here, once per sample and in order, and not in a state
    // updater: React may run an updater twice, which would send twice. The
    // outcome carries the sample that finished the attempt.
    const update = updateAttempt(
      attemptRef.current,
      target,
      sample,
      timestampMs,
    );
    attemptRef.current = update.state;
    setHold(update.state.hold);
    if (update.outcome) saveAttempt(update.outcome);
  });

  // S1-8 AC5: one result per attempt, only when saving is on.
  function saveAttempt(outcome: AttemptOutcome) {
    if (!saveResults || savingStoppedRef.current) return;
    void sendResult(toResultRequest(outcome)).then((result) => {
      if (result.ok) {
        setSaveState({ kind: "saved", outcome });
      } else if (result.reason === "signed-out") {
        savingStoppedRef.current = true;
        setSaveState({ kind: "signed-out" });
      } else {
        setSaveState({ kind: "failed" });
      }
    });
  }

  const targetId = useId();
  const detectedId = useId();
  const matchId = useId();
  const holdId = useId();

  const heldMs = Math.min(hold.heldMs, HIT_HOLD_MS);

  const match: Match =
    reading.kind === "none" ? "none" : reading.isRightNote ? "right" : "wrong";
  const matchText = {
    none: `Play ${noteLabel(target)}`,
    right: "Right note",
    wrong: "Wrong note",
  }[match];

  function changeTarget(text: string) {
    const parsed = parseNote(text);
    if (!parsed.ok) return;
    setTarget(parsed.value);
    setReading(NO_READING);
    startOver();
  }

  function startOver() {
    attemptRef.current = INITIAL_ATTEMPT;
    setHold(INITIAL_HOLD);
    setSaveState(NO_SAVE);
  }

  function stopListening() {
    stop();
    setReading(NO_READING);
    startOver();
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <label htmlFor={targetId} className="font-medium">
          Target note
        </label>
        <select
          id={targetId}
          value={noteName(target)}
          onChange={(event) => changeTarget(event.target.value)}
          className="self-start rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
        >
          {ALTO_C_NOTES.map((note) => (
            <option key={note} value={noteName(note)}>
              {noteLabel(note)}
            </option>
          ))}
        </select>
      </div>

      <FingeringPanel noteText={noteName(target)} />

      {/* F3 AC1: say why before the browser asks. */}
      <p className="text-zinc-700 dark:text-zinc-300">
        To check your playing, Ocarina Coach needs to listen through your
        microphone. The sound is analyzed on this device and is never recorded
        or uploaded.
      </p>

      {status.kind === "requesting" ? (
        <p role="status" className="text-zinc-700 dark:text-zinc-300">
          Waiting for microphone permission. Answer the prompt in your browser.
        </p>
      ) : status.kind === "listening" ? (
        <button type="button" onClick={stopListening} className={BUTTON_CLASS}>
          Stop listening
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void start()}
          className={BUTTON_CLASS}
        >
          Start listening
        </button>
      )}

      {status.kind === "failed" && (
        <p
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
        >
          {status.error.message}
        </p>
      )}

      {/* F3 AC3: detected note, green/red match, and the tuning meter. */}
      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <dt
            id={detectedId}
            className="text-sm text-zinc-600 dark:text-zinc-400"
          >
            Detected note
          </dt>
          <dd aria-labelledby={detectedId} className="text-4xl font-semibold">
            {reading.kind === "note" ? noteLabel(reading.played.note) : "—"}
          </dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt id={matchId} className="text-sm text-zinc-600 dark:text-zinc-400">
            Match
          </dt>
          <dd
            aria-labelledby={matchId}
            data-match={match}
            className={`rounded-md border px-4 py-3 text-xl font-semibold ${MATCH_CLASS[match]}`}
          >
            {matchText}
          </dd>
        </div>
      </dl>
      <TuningMeter
        cents={reading.kind === "note" ? reading.cents : null}
        status={reading.kind === "note" ? reading.status : null}
      />

      {/* F3 AC4: a hit needs the target held in tune for HIT_HOLD_MS. */}
      {status.kind === "listening" && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <span
              id={holdId}
              className="text-sm text-zinc-600 dark:text-zinc-400"
            >
              Hold
            </span>
            <div
              role="progressbar"
              aria-labelledby={holdId}
              aria-valuemin={0}
              aria-valuemax={HIT_HOLD_MS}
              aria-valuenow={heldMs}
              aria-valuetext={`Held ${(heldMs / 1000).toFixed(2)} of ${HIT_HOLD_MS / 1000} seconds`}
              className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
            >
              <div
                className="h-full bg-green-500"
                style={{ width: `${(heldMs / HIT_HOLD_MS) * 100}%` }}
              />
            </div>
          </div>
          {/* Present while listening, so the hit is announced when it appears. */}
          <p
            role="status"
            className="text-lg font-semibold text-green-800 dark:text-green-300"
          >
            {hold.hit
              ? `Hit! You held ${noteLabel(target)} in tune for half a second.`
              : ""}
          </p>
          <p
            aria-live="polite"
            className="text-sm text-zinc-700 dark:text-zinc-300"
          >
            {saveMessage(saveState)}
          </p>
          {hold.hit && (
            <button type="button" onClick={startOver} className={BUTTON_CLASS}>
              Try again
            </button>
          )}
        </div>
      )}
    </section>
  );
}
