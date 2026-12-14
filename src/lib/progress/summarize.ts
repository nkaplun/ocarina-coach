/** One saved practice result, as read from the database. */
export type ResultRow = {
  targetNote: string;
  hit: boolean;
  cents: number;
  createdAt: Date;
};

export type NoteStats = {
  note: string;
  attempts: number;
  hits: number;
  misses: number;
  /** 0..1 */
  hitRate: number;
  /** Signed average, one decimal: negative means usually flat. */
  avgCents: number;
};

export type DayStats = { date: string; attempts: number; hits: number };

export type ProgressSummary = {
  attempts: number;
  hits: number;
  /** 0..1 */
  hitRate: number;
  /** Average distance from in tune, one decimal. */
  avgAbsCents: number;
  /** Oldest day first. Dates are UTC, YYYY-MM-DD. */
  byDay: DayStats[];
  /** Lowest note first. */
  byNote: NoteStats[];
  /** Up to 3 notes with misses: most misses first, then lower hit rate. */
  mostMissed: NoteStats[];
};

export const MOST_MISSED_LIMIT = 3;

/** Summary for the progress page (#30, PRD F5 AC3). Pure. */
export function summarizeResults(_rows: readonly ResultRow[]): ProgressSummary {
  throw new Error("not implemented");
}
