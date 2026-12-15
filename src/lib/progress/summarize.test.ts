import { describe, expect, it } from "vitest";
import {
  missTendency,
  summarizeResults,
  type ResultRow,
} from "@/lib/progress/summarize";

function row(
  targetNote: string,
  hit: boolean,
  cents: number,
  iso = "2026-12-12T10:00:00Z",
): ResultRow {
  return { targetNote, hit, cents, createdAt: new Date(iso) };
}

describe("#30 AC1 totals", () => {
  it("counts attempts, hits, hit rate and average distance from in tune", () => {
    const s = summarizeResults([
      row("C5", true, 4),
      row("C5", false, -30),
      row("D5", true, -2),
      row("D5", true, 10),
    ]);
    expect(s.attempts).toBe(4);
    expect(s.hits).toBe(3);
    expect(s.hitRate).toBe(0.75);
    expect(s.avgAbsCents).toBe(11.5);
  });

  it("is all zeros with no results", () => {
    const s = summarizeResults([]);
    expect(s).toEqual({
      attempts: 0,
      hits: 0,
      hitRate: 0,
      avgAbsCents: 0,
      byDay: [],
      byNote: [],
      mostMissed: [],
    });
  });
});

describe("#30 AC2 practice over time", () => {
  it("groups by UTC day, oldest first", () => {
    const s = summarizeResults([
      row("C5", true, 0, "2026-12-13T09:00:00Z"),
      row("C5", false, 20, "2026-12-11T23:30:00Z"),
      row("D5", true, 0, "2026-12-13T20:00:00Z"),
      row("E5", false, 0, "2026-12-11T01:00:00Z"),
    ]);
    expect(s.byDay).toEqual([
      { date: "2026-12-11", attempts: 2, hits: 0 },
      { date: "2026-12-13", attempts: 2, hits: 2 },
    ]);
  });
});

describe("#30 AC3 notes most often missed", () => {
  it("lists per-note stats in pitch order, with a signed average", () => {
    const s = summarizeResults([
      row("C6", false, 20),
      row("A4", true, -10),
      row("A4", false, -21),
      row("C#5", true, 3),
    ]);
    expect(s.byNote.map((n) => n.note)).toEqual(["A4", "C#5", "C6"]);
    expect(s.byNote[0]).toEqual({
      note: "A4",
      attempts: 2,
      hits: 1,
      misses: 1,
      hitRate: 0.5,
      avgCents: -15.5,
      missTendency: { direction: "flat", avgCents: -21 },
    });
  });

  it("ranks by misses, then by lower hit rate, and keeps at most 3", () => {
    const s = summarizeResults([
      // D6: 3 misses
      row("D6", false, 30),
      row("D6", false, 25),
      row("D6", false, 40),
      // A4: 2 misses, 1 hit
      row("A4", false, 0),
      row("A4", false, 0),
      row("A4", true, 0),
      // B4: 2 misses, 3 hits (better hit rate than A4)
      row("B4", false, 0),
      row("B4", false, 0),
      row("B4", true, 0),
      row("B4", true, 0),
      row("B4", true, 0),
      // C5: 1 miss
      row("C5", false, 0),
      // E5: never missed
      row("E5", true, 0),
    ]);
    expect(s.mostMissed.map((n) => n.note)).toEqual(["D6", "A4", "B4"]);
  });

  it("leaves out notes that were never missed", () => {
    const s = summarizeResults([row("E5", true, 0), row("F5", true, 1)]);
    expect(s.mostMissed).toEqual([]);
  });
});

describe("#30 AC3 sharp or flat lean of the misses (#32 review R1)", () => {
  it("uses misses only, so in-tune hits can't flip it", () => {
    const s = summarizeResults([
      row("A4", true, -12),
      row("A4", true, -12),
      row("A4", true, -12),
      row("A4", false, 30),
    ]);
    expect(s.mostMissed[0].missTendency).toEqual({
      direction: "sharp",
      avgCents: 30,
    });
  });

  it("reports flat when the misses average below the in-tune band", () => {
    expect(missTendency([-20, -31])).toEqual({
      direction: "flat",
      avgCents: -25.5,
    });
  });

  it("reports no lean when the misses average inside the in-tune band", () => {
    const s = summarizeResults([row("C5", false, 1), row("C5", true, -0.8)]);
    expect(s.mostMissed[0].missTendency).toBeNull();
    expect(missTendency([15])).toBeNull();
    expect(missTendency([-15])).toBeNull();
    expect(missTendency([30, -30])).toBeNull();
  });

  it("starts just outside the band", () => {
    expect(missTendency([15.1])).toEqual({
      direction: "sharp",
      avgCents: 15.1,
    });
    expect(missTendency([-15.1])).toEqual({
      direction: "flat",
      avgCents: -15.1,
    });
  });

  it("is null with no misses", () => {
    expect(missTendency([])).toBeNull();
  });
});
