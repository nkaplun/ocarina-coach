import type { Role } from "@/lib/auth/role";

export type PublicSessionUser = {
  id: string;
  name: string | null;
  image: string | null;
  role: Role | null;
};

/**
 * The only session fields the app exposes (PR #23 review B1). With database
 * sessions, Auth.js hands the session callback the whole DB row, including
 * the session token, so the callback must build its return value field by field.
 */
export function toPublicSession<E>(
  session: { expires: E },
  user: {
    id: string;
    name?: string | null;
    image?: string | null;
    role?: Role | null;
  },
): { expires: E; user: PublicSessionUser } {
  return {
    expires: session.expires,
    user: {
      id: user.id,
      name: user.name ?? null,
      image: user.image ?? null,
      role: user.role ?? null,
    },
  };
}
