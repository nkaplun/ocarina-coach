import Link from "next/link";
import type { NoteStats, ProgressSummary } from "@/lib/progress/summarize";

function percent(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}

/** Lean of the misses only (#32 review R1); hits can't flip it. */
function tendency(n: NoteStats): string {
  const lean = n.missTendency;
  if (lean === null) return "no clear sharp or flat pattern";
  return lean.direction === "sharp"
    ? `usually sharp (+${lean.avgCents} cents)`
    : `usually flat (${lean.avgCents} cents)`;
}

/** The learner's progress (#30, PRD F5 AC3). Presentational only. */
export function ProgressView({ summary }: { summary: ProgressSummary }) {
  if (summary.attempts === 0) {
    return (
      <p className="mt-6">
        No practice saved yet.{" "}
        <Link href="/practice" className="underline">
          Pick a note to practice
        </Link>{" "}
        and your results will show up here.
      </p>
    );
  }

  return (
    <div className="mt-6 space-y-8">
      <section aria-label="Totals">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <dt className="text-sm">Attempts</dt>
            <dd className="text-2xl font-semibold">{summary.attempts}</dd>
          </div>
          <div>
            <dt className="text-sm">Hits</dt>
            <dd className="text-2xl font-semibold">{summary.hits}</dd>
          </div>
          <div>
            <dt className="text-sm">Hit rate</dt>
            <dd className="text-2xl font-semibold">
              {percent(summary.hitRate)}
            </dd>
          </div>
          <div>
            <dt className="text-sm">Average distance from in tune</dt>
            <dd className="text-2xl font-semibold">
              {summary.avgAbsCents} cents
            </dd>
          </div>
        </dl>
      </section>

      {summary.mostMissed.length > 0 && (
        <section>
          <h2 id="most-missed" className="text-lg font-semibold">
            Notes you miss most
          </h2>
          <ol aria-labelledby="most-missed" className="mt-2 list-decimal pl-6">
            {summary.mostMissed.map((n) => (
              <li key={n.note}>
                <strong>{n.note}</strong>: {n.misses}{" "}
                {n.misses === 1 ? "miss" : "misses"} in {n.attempts}{" "}
                {n.attempts === 1 ? "try" : "tries"}, {tendency(n)}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section>
        <table className="w-full text-left text-sm">
          <caption className="text-left text-lg font-semibold">
            Practice by day
          </caption>
          <thead>
            <tr>
              <th scope="col">Day (UTC)</th>
              <th scope="col">Attempts</th>
              <th scope="col">Hits</th>
            </tr>
          </thead>
          <tbody>
            {summary.byDay.map((d) => (
              <tr key={d.date}>
                <td>{d.date}</td>
                <td>{d.attempts}</td>
                <td>{d.hits}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <table className="w-full text-left text-sm">
          <caption className="text-left text-lg font-semibold">
            Results by note
          </caption>
          <thead>
            <tr>
              <th scope="col">Note</th>
              <th scope="col">Attempts</th>
              <th scope="col">Hit rate</th>
              <th scope="col">Average cents</th>
            </tr>
          </thead>
          <tbody>
            {summary.byNote.map((n) => (
              <tr key={n.note}>
                <td>{n.note}</td>
                <td>{n.attempts}</td>
                <td>{percent(n.hitRate)}</td>
                <td>{n.avgCents}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
