import { requirePageAccess } from "@/auth";
import { ProgressView } from "@/components/ProgressView";
import { listResultsForUser } from "@/lib/db/progressStore";
import { summarizeResults } from "@/lib/progress/summarize";

// Block on the server until the session check finishes, so redirects are
// decided before anything renders.
export const instant = false;

// Checked on the server before anything renders (S1-2 AC3). Reads only the
// signed-in user's own results; the ID comes from the session (#30 AC5).
export default async function ProgressPage() {
  const user = await requirePageAccess("/progress");
  const summary = summarizeResults(await listResultsForUser(user.id));

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Your progress</h1>
      <p className="mt-2 text-sm">Signed in as {user.name ?? "you"}.</p>
      <ProgressView summary={summary} />
    </main>
  );
}
