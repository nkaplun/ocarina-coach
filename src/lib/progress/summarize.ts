import { IN_TUNE_CENTS } from "@/lib/pitch/constants";
import { parseNote } from "@/lib/notes";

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
  /** Signed average over every attempt, one decimal. */
  avgCents: number;
  /** Which way the misses lean; null when there are none or no clear lean. */
  missTendency: MissTendency | null;
};

export type MissTendency = {
  direction: "sharp" | "flat";
  /** Signed average over misses only, one decimal. */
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

/**
 * Sharp or flat lean of a note's misses (#32 review R1). Uses misses only,
 * so in-tune hits can't flip the answer, and an average inside the in-tune
 * band (±IN_TUNE_CENTS) is no lean at all. Pure.
 */
export function missTendency(
  missCents: readonly number[],
): MissTendency | null {
  if (missCents.length === 0) return null;
  const avgCents = oneDecimal(average(missCents));
  if (avgCents > IN_TUNE_CENTS) return { direction: "sharp", avgCents };
  if (avgCents < -IN_TUNE_CENTS) return { direction: "flat", avgCents };
  return null;
}

/** Summary for the progress page (#30, PRD F5 AC3). Pure. */
export function summarizeResults(rows: readonly ResultRow[]): ProgressSummary {
  const attempts = rows.length;
  const hits = rows.filter((r) => r.hit).length;

  const days = new Map<string, DayStats>();
  const notes = new Map<
    string,
    { hits: number; misses: number; cents: number[]; missCents: number[] }
  >();
  for (const r of rows) {
    const date = r.createdAt.toISOString().slice(0, 10);
    const day = days.get(date) ?? { date, attempts: 0, hits: 0 };
    day.attempts += 1;
    if (r.hit) day.hits += 1;
    days.set(date, day);

    const note = notes.get(r.targetNote) ?? {
      hits: 0,
      misses: 0,
      cents: [],
      missCents: [],
    };
    if (r.hit) note.hits += 1;
    else {
      note.misses += 1;
      note.missCents.push(r.cents);
    }
    note.cents.push(r.cents);
    notes.set(r.targetNote, note);
  }

  const byNote: NoteStats[] = [...notes.entries()]
    .map(([note, n]) => ({
      note,
      attempts: n.hits + n.misses,
      hits: n.hits,
      misses: n.misses,
      hitRate: rate(n.hits, n.hits + n.misses),
      avgCents: oneDecimal(average(n.cents)),
      missTendency: missTendency(n.missCents),
    }))
    .sort((a, b) => pitchOf(a.note) - pitchOf(b.note));

  const mostMissed = byNote
    .filter((n) => n.misses > 0)
    .sort(
      (a, b) =>
        b.misses - a.misses ||
        a.hitRate - b.hitRate ||
        pitchOf(a.note) - pitchOf(b.note),
    )
    .slice(0, MOST_MISSED_LIMIT);

  return {
    attempts,
    hits,
    hitRate: rate(hits, attempts),
    avgAbsCents: oneDecimal(average(rows.map((r) => Math.abs(r.cents)))),
    byDay: [...days.values()].sort((a, b) => a.date.localeCompare(b.date)),
    byNote,
    mostMissed,
  };
}

function rate(part: number, whole: number): number {
  return whole === 0 ? 0 : part / whole;
}

function average(values: readonly number[]): number {
  return values.length === 0
    ? 0
    : values.reduce((sum, v) => sum + v, 0) / values.length;
}

function oneDecimal(value: number): number {
  return Math.round(value * 10) / 10 + 0; // + 0 turns -0 into 0
}

/** Pitch order for sorting; unknown names (never saved, see #16) sort last. */
function pitchOf(note: string): number {
  const parsed = parseNote(note);
  return parsed.ok ? parsed.value : Number.MAX_SAFE_INTEGER;
}
