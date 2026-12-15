import "server-only";
import { db } from "@/lib/db/client";
import type { LearnerResults } from "@/lib/progress/learners";
import type { ResultRow } from "@/lib/progress/summarize";

const RESULT_FIELDS = {
  targetNote: true,
  hit: true,
  cents: true,
  createdAt: true,
} as const;

/**
 * Results for one user, oldest first (#30). The user ID must come from the
 * server session, never from the request (OWASP A01).
 */
export async function listResultsForUser(userId: string): Promise<ResultRow[]> {
  return db.practiceResult.findMany({
    where: { userId },
    select: RESULT_FIELDS,
    orderBy: { createdAt: "asc" },
  });
}

/**
 * Every learner with their results, for the teacher page (#31). Selects the
 * name only: no email or other account fields leave the database (AC2).
 * Teachers and users without a role are not learners (AC3).
 */
export async function listLearnerResults(): Promise<LearnerResults[]> {
  const users = await db.user.findMany({
    where: { role: "LEARNER" },
    select: {
      id: true,
      name: true,
      practiceResults: { select: RESULT_FIELDS, orderBy: { createdAt: "asc" } },
    },
  });
  return users.map((u) => ({
    id: u.id,
    name: u.name,
    results: u.practiceResults,
  }));
}
