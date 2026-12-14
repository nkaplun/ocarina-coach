import {
  summarizeResults,
  type NoteStats,
  type ResultRow,
} from "@/lib/progress/summarize";

export const UNNAMED_LEARNER = "Unnamed learner";

/** What the teacher page reads per learner: a name, never an email (#31 AC2). */
export type LearnerResults = {
  id: string;
  name: string | null;
  results: readonly ResultRow[];
};

export type LearnerSummary = {
  id: string;
  name: string;
  attempts: number;
  /** 0..1 */
  hitRate: number;
  mostMissed: NoteStats[];
};

/** One row per learner who has practiced, by name (#31). Pure. */
export function summarizeLearners(
  learners: readonly LearnerResults[],
): LearnerSummary[] {
  return learners
    .filter((l) => l.results.length > 0)
    .map((l) => {
      const s = summarizeResults(l.results);
      return {
        id: l.id,
        name: l.name ?? UNNAMED_LEARNER,
        attempts: s.attempts,
        hitRate: s.hitRate,
        mostMissed: s.mostMissed,
      };
    })
    .sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );
}
