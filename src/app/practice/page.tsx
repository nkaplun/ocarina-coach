import type { Metadata } from "next";
import { PracticeSession } from "@/components/PracticeSession";
import { SAVE_RESULTS_ENABLED } from "@/lib/results/sendResult";

export const metadata: Metadata = {
  title: "Practice · Ocarina Coach",
  description:
    "Play a note on a 12-hole Alto C ocarina and see right away whether it is the right note and in tune.",
};

export default function PracticePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold">Practice a note</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          12-hole Alto C ocarina. Play a note and see whether it is the right
          note and in tune.
        </p>
      </header>
      {/* Off until #16 is merged and the note format is decided (S1-8 AC5). */}
      <PracticeSession saveResults={SAVE_RESULTS_ENABLED} />
    </main>
  );
}
