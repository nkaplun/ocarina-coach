import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressView } from "@/components/ProgressView";
import { summarizeResults, type ResultRow } from "@/lib/progress/summarize";

function row(
  targetNote: string,
  hit: boolean,
  cents: number,
  iso: string,
): ResultRow {
  return { targetNote, hit, cents, createdAt: new Date(iso) };
}

const summary = summarizeResults([
  row("D6", false, 30, "2026-12-12T10:00:00Z"),
  row("D6", false, 34, "2026-12-13T10:00:00Z"),
  row("A4", false, -20, "2026-12-13T11:00:00Z"),
  row("A4", true, -4, "2026-12-13T12:00:00Z"),
]);

describe("#30 AC1 totals", () => {
  it("shows attempts, hits, hit rate and average cents off", () => {
    render(<ProgressView summary={summary} />);
    const totals = screen.getByRole("region", { name: "Totals" });
    expect(within(totals).getByText("4")).toBeInTheDocument();
    expect(within(totals).getByText("1")).toBeInTheDocument();
    expect(within(totals).getByText("25%")).toBeInTheDocument();
    expect(within(totals).getByText("22 cents")).toBeInTheDocument();
  });
});

describe("#30 AC2 practice over time", () => {
  it("has one row per day, oldest first", () => {
    render(<ProgressView summary={summary} />);
    const table = screen.getByRole("table", { name: "Practice by day" });
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows.map((r) => r.textContent)).toEqual([
      "2026-12-1210",
      "2026-12-1331",
    ]);
  });
});

describe("#30 AC3 notes most often missed", () => {
  it("lists the most-missed notes in order, with their tendency", () => {
    render(<ProgressView summary={summary} />);
    const list = screen.getByRole("list", { name: "Notes you miss most" });
    const items = within(list).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("D6");
    expect(items[0]).toHaveTextContent("2 misses");
    expect(items[0]).toHaveTextContent("usually sharp");
    expect(items[1]).toHaveTextContent("A4");
    expect(items[1]).toHaveTextContent("1 miss");
    expect(items[1]).toHaveTextContent("usually flat");
  });

  it("says when the misses lean neither sharp nor flat (#32 review R1)", () => {
    render(
      <ProgressView
        summary={summarizeResults([
          row("C5", false, 1, "2026-12-13T10:00:00Z"),
          row("C5", true, -0.8, "2026-12-13T10:01:00Z"),
        ])}
      />,
    );
    const list = screen.getByRole("list", { name: "Notes you miss most" });
    const item = within(list).getByRole("listitem");
    expect(item).toHaveTextContent("no clear sharp or flat pattern");
    expect(item).not.toHaveTextContent("usually");
  });

  it("has a per-note table", () => {
    render(<ProgressView summary={summary} />);
    const table = screen.getByRole("table", { name: "Results by note" });
    expect(within(table).getAllByRole("row")).toHaveLength(3);
  });
});

describe("#30 AC4 empty state", () => {
  it("links to practice when there are no results yet", () => {
    render(<ProgressView summary={summarizeResults([])} />);
    expect(screen.getByText(/No practice saved yet/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /practice/i })).toHaveAttribute(
      "href",
      "/practice",
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
