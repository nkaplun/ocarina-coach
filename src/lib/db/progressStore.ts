import "server-only";
import { db } from "@/lib/db/client";
import type { ResultRow } from "@/lib/progress/summarize";

/**
 * Results for one user, oldest first (#30). The user ID must come from the
 * server session, never from the request (OWASP A01).
 */
export async function listResultsForUser(userId: string): Promise<ResultRow[]> {
  return db.practiceResult.findMany({
    where: { userId },
    select: { targetNote: true, hit: true, cents: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
}
