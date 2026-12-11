import { currentUser } from "@/auth";
import { prismaResultStore } from "@/lib/db/resultStore";
import { postResult } from "@/lib/results/result";

/**
 * Saves one practice result for the signed-in user (S1-5, issue #16).
 * The user ID comes from the server session only (OWASP A01); the body is
 * validated before any DB call (OWASP A05). Failures are logged by user ID,
 * never by email (OWASP A09).
 */
export async function POST(request: Request): Promise<Response> {
  const user = await currentUser();
  // A body that isn't JSON becomes null, which the schema rejects with 400.
  const body: unknown = await request.json().catch(() => null);

  const response = await postResult({
    userId: user?.id ?? null,
    body,
    store: prismaResultStore,
  });

  if (response.status === 401) {
    console.warn("[results] POST without a session");
  } else if (response.status === 400) {
    console.warn(`[results] invalid body from user ${user?.id}`);
  }
  return Response.json(response.body, { status: response.status });
}
