import "server-only";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { forbidden, redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db/client";
import {
  CHOOSE_ROLE_PATH,
  decideAccess,
  type ProtectedPath,
} from "@/lib/auth/access";
import type { Role } from "@/lib/auth/role";
import { toPublicSession } from "@/lib/auth/publicSession";

// GitHub sign-in (S1-2 AC1). AUTH_SECRET, AUTH_GITHUB_ID and
// AUTH_GITHUB_SECRET are read from the environment by Auth.js.
// Sessions are stored in Postgres (the adapter's default "database" strategy),
// so User.role is read fresh from the database on every request.
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  providers: [GitHub],
  pages: { newUser: CHOOSE_ROLE_PATH },
  callbacks: {
    // Build the session field by field: the object Auth.js passes in includes
    // the DB session row (with the session token) and the full user row.
    session({ session, user }) {
      return toPublicSession(session, user);
    },
  },
});

export type SessionUser = {
  id: string;
  name: string | null;
  role: Role | null;
};

/** The signed-in user from the server session, or null. */
export async function currentUser(): Promise<SessionUser | null> {
  // Auth.js calls crypto.getRandomValues() before it reads cookies. Marking
  // the request as dynamic first keeps Cache Components from flagging that.
  await connection();
  const session = await auth();
  if (!session?.user?.id) return null;
  return {
    id: session.user.id,
    name: session.user.name ?? null,
    role: session.user.role ?? null,
  };
}

/**
 * Server-side gate for protected pages (S1-2 AC3, AC4). Redirects or renders
 * the 403 page instead of returning. Call it at the top of the page, before
 * any <Suspense>, so the 403 status is sent before streaming starts.
 */
export async function requirePageAccess(
  path: ProtectedPath,
): Promise<SessionUser & { role: Role }> {
  const user = await currentUser();
  const decision = decideAccess(user, path);
  if (decision.kind === "redirect") redirect(decision.to);
  if (decision.kind === "forbidden") forbidden();
  if (!user?.role) redirect(CHOOSE_ROLE_PATH); // unreachable; narrows the type
  return { ...user, role: user.role };
}
