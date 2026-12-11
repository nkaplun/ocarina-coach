import { requirePageAccess } from "@/auth";

// Block on the server until the session check finishes, so redirects and the
// 403 are real HTTP responses instead of being streamed after a 200.
export const instant = false;

// Checked on the server before anything renders (S1-2 AC3).
export default async function ProgressPage() {
  const user = await requirePageAccess("/progress");

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Your progress</h1>
      <p className="mt-2 text-sm">
        Signed in as {user.name ?? "you"}. Practice history will show here.
      </p>
    </main>
  );
}
