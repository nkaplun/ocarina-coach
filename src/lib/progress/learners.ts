import type { NoteStats, ResultRow } from "@/lib/progress/summarize";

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
  _learners: readonly LearnerResults[],
): LearnerSummary[] {
  throw new Error("not implemented");
}
