import Link from "next/link";
import type { Role } from "@/lib/auth/role";

export type HomeUser = { name: string | null; role: Role | null } | null;

const linkClass =
  "inline-block rounded border border-current px-4 py-2 font-medium hover:bg-black/5";

function NextStep({ user }: { user: HomeUser }) {
  if (!user) {
    return (
      <p>
        Sign in with GitHub (top right) to save your practice and track which
        notes you miss.
      </p>
    );
  }
  if (user.role === "LEARNER") {
    return (
      <Link href="/progress" className={linkClass}>
        See your progress
      </Link>
    );
  }
  if (user.role === "TEACHER") {
    return (
      <Link href="/teacher" className={linkClass}>
        Open the teacher dashboard
      </Link>
    );
  }
  return (
    <Link href="/choose-role" className={linkClass}>
      Choose learner or teacher
    </Link>
  );
}

/** Home page content (#24). */
export function HomeView({ user }: { user: HomeUser }) {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-semibold">Ocarina Coach</h1>
      <p className="mt-4 text-lg">
        Learn the 12-hole Alto C ocarina. Pick a note to see which holes to
        cover, then play it: the app listens through your microphone and tells
        you whether you hit the right note and whether you were in tune.
      </p>
      <p className="mt-2">
        Learners see their progress over time and the notes they miss most.
        Teachers see every learner&apos;s results by note. Audio never leaves
        your device; only the result is saved.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Link href="/chart" className={linkClass}>
          Open the fingering chart
        </Link>
        <Link href="/practice" className={linkClass}>
          Practice with your microphone
        </Link>
        <NextStep user={user} />
      </div>
    </main>
  );
}
