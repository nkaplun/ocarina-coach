import { requirePageAccess } from "@/auth";

// Block on the server until the session check finishes, so redirects and the
// 403 are real HTTP responses instead of being streamed after a 200.
export const instant = false;

// Role checked on the server, not only hidden in the UI (S1-2 AC3, AC4).
export default async function TeacherPage() {
  const user = await requirePageAccess("/teacher");

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Teacher dashboard</h1>
      <p className="mt-2 text-sm">
        Signed in as {user.name ?? "you"}. Assigned songs and learner results
        will show here.
      </p>
    </main>
  );
}
