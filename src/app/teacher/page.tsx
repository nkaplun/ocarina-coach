import { requirePageAccess } from "@/auth";
import { TeacherView } from "@/components/TeacherView";
import { listLearnerResults } from "@/lib/db/progressStore";
import { summarizeLearners } from "@/lib/progress/learners";

// Block on the server until the session check finishes, so redirects and the
// forbidden page are decided before anything renders.
export const instant = false;

// Role checked on the server, not only hidden in the UI (S1-2 AC3, AC4; #31 AC4).
export default async function TeacherPage() {
  const user = await requirePageAccess("/teacher");
  const learners = summarizeLearners(await listLearnerResults());

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-semibold">Teacher dashboard</h1>
      <p className="mt-2 text-sm">
        Signed in as {user.name ?? "you"}. Each learner&apos;s practice, with
        the notes they miss most.
      </p>
      <TeacherView learners={learners} />
    </main>
  );
}
