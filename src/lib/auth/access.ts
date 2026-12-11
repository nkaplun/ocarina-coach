import type { Role } from "@/lib/auth/role";

export type ProtectedPath = "/progress" | "/teacher";

export type AccessDecision =
  { kind: "allow" } | { kind: "redirect"; to: string } | { kind: "forbidden" };

export function signInPath(_returnTo: ProtectedPath): string {
  throw new Error("not implemented");
}

export function decideAccess(
  _user: { role: Role | null } | null,
  _path: ProtectedPath,
): AccessDecision {
  throw new Error("not implemented");
}
