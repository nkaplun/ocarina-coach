import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TeacherView } from "@/components/TeacherView";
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

const learners = summarizeLearners([
  {
    id: "u1",
    name: "Ada",
    results: [row("D6", false, -25), row("D6", false, -30), row("C5", true)],
  },
  { id: "u2", name: "Bo", results: [row("A4", true), row("B4", true)] },
]);

describe("#31 AC1 teacher sees each learner's results by note", () => {
  it("has one row per learner with attempts, hit rate and most-missed notes", () => {
    render(<TeacherView learners={learners} />);
    const table = screen.getByRole("table", { name: "Learners" });
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveTextContent("Ada");
    expect(rows[0]).toHaveTextContent("3");
    expect(rows[0]).toHaveTextContent("33%");
    expect(rows[0]).toHaveTextContent("D6 (2 misses, usually flat)");
    expect(rows[1]).toHaveTextContent("Bo");
    expect(rows[1]).toHaveTextContent("No misses yet");
  });

  it("explains when no learner has practiced yet", () => {
    render(<TeacherView learners={[]} />);
    expect(
      screen.getByText(/No learner has saved practice yet/),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
