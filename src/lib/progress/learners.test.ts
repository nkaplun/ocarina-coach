import { describe, expect, it } from "vitest";
import { summarizeLearners } from "@/lib/progress/learners";
import type { ResultRow } from "@/lib/progress/summarize";

function row(targetNote: string, hit: boolean, cents = 0): ResultRow {
  return {
    targetNote,
    hit,
    cents,
    createdAt: new Date("2026-12-13T10:00:00Z"),
  };
}

describe("#31 AC1 each learner's results by note", () => {
  it("summarizes attempts, hit rate and most-missed notes per learner", () => {
    const [ada] = summarizeLearners([
      {
        id: "u1",
        name: "Ada",
        results: [row("D6", false, 30), row("D6", false, 20), row("C5", true)],
      },
    ]);
    expect(ada.id).toBe("u1");
    expect(ada.name).toBe("Ada");
    expect(ada.attempts).toBe(3);
    expect(ada.hitRate).toBeCloseTo(1 / 3);
    expect(ada.mostMissed.map((n) => n.note)).toEqual(["D6"]);
    expect(ada.mostMissed[0].avgCents).toBe(25);
  });

  it("sorts learners by name and labels a missing name", () => {
    const names = summarizeLearners([
      { id: "u2", name: "Zoe", results: [row("C5", true)] },
      { id: "u3", name: null, results: [row("C5", true)] },
      { id: "u1", name: "ada", results: [row("C5", true)] },
    ]).map((l) => l.name);
    expect(names).toEqual(["ada", "Unnamed learner", "Zoe"]);
  });
});

describe("#31 AC3 only learners who have practiced", () => {
  it("leaves out learners with no results", () => {
    const out = summarizeLearners([
      { id: "u1", name: "Ada", results: [] },
      { id: "u2", name: "Bo", results: [row("A4", false)] },
    ]);
    expect(out.map((l) => l.id)).toEqual(["u2"]);
  });
});
