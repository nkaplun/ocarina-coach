import type { Role } from "@/lib/auth/role";

export type ProtectedPath = "/progress" | "/teacher";

export type AccessDecision =
  { kind: "allow" } | { kind: "redirect"; to: string } | { kind: "forbidden" };

export const CHOOSE_ROLE_PATH = "/choose-role";

/** Auth.js's built-in sign-in page, returning to `returnTo` afterwards. */
export function signInPath(returnTo: ProtectedPath): string {
  return `/api/auth/signin?callbackUrl=${encodeURIComponent(returnTo)}`;
}

/**
 * Who may open a protected page. `user` must come from the server session.
 * - signed out: go sign in (AC3)
 * - signed in, no role yet: go pick one (AC2)
 * - a learner on /teacher: forbidden, 403 (AC4)
 */
export function decideAccess(
  user: { role: Role | null } | null,
  path: ProtectedPath,
): AccessDecision {
  if (!user) return { kind: "redirect", to: signInPath(path) };
  if (!user.role) return { kind: "redirect", to: CHOOSE_ROLE_PATH };
  if (path === "/teacher" && user.role !== "TEACHER") {
    return { kind: "forbidden" };
  }
  return { kind: "allow" };
}
