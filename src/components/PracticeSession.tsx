"use client";

import { useMicPitch } from "@/components/useMicPitch";

const BUTTON_CLASS =
  "self-start rounded-md bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300";

/** Live practice: listens through the mic and gives feedback on a target note (F3). */
export function PracticeSession() {
  const { status, start, stop } = useMicPitch();

  return (
    <section className="flex flex-col gap-4">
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
        <button type="button" onClick={stop} className={BUTTON_CLASS}>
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
    </section>
  );
}
