import type { LearnerSummary } from "@/lib/progress/learners";
import type { NoteStats } from "@/lib/progress/summarize";

/** Same misses-only lean as the progress page, so the two can't disagree. */
function missLabel(n: NoteStats): string {
  const misses = `${n.misses} ${n.misses === 1 ? "miss" : "misses"}`;
  const lean = n.missTendency;
  return lean === null
    ? `${n.note} (${misses})`
    : `${n.note} (${misses}, usually ${lean.direction})`;
}

/** Every learner's results by note (#31). Names only, no emails (AC2). */
export function TeacherView({
  learners,
}: {
  learners: readonly LearnerSummary[];
}) {
  if (learners.length === 0) {
    return (
      <p className="mt-6">
        No learner has saved practice yet. Results appear here as soon as a
        signed-in learner saves a practice result.
      </p>
    );
  }

  return (
    <table className="mt-6 w-full text-left text-sm">
      <caption className="text-left text-lg font-semibold">Learners</caption>
      <thead>
        <tr>
          <th scope="col">Learner</th>
          <th scope="col">Attempts</th>
          <th scope="col">Hit rate</th>
          <th scope="col">Most-missed notes</th>
        </tr>
      </thead>
      <tbody>
        {learners.map((l) => (
          <tr key={l.id}>
            <td>{l.name}</td>
            <td>{l.attempts}</td>
            <td>{Math.round(l.hitRate * 100)}%</td>
            <td>
              {l.mostMissed.length === 0
                ? "No misses yet"
                : l.mostMissed.map(missLabel).join(", ")}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
