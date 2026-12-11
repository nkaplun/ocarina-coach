export const ROLES = ["LEARNER", "TEACHER"] as const;
export type Role = (typeof ROLES)[number];

export type RoleResult =
  { ok: true; value: Role } | { ok: false; error: string };

/** Writes a role only if the user has none yet. Returns rows updated (0 or 1). */
export type RoleStore = {
  setRoleIfUnset(userId: string, role: Role): Promise<number>;
};

function isRole(value: unknown): value is Role {
  return (
    typeof value === "string" && (ROLES as readonly string[]).includes(value)
  );
}

/** Validates the role a user submits from the role picker (OWASP A05). */
export function parseRole(input: unknown): RoleResult {
  if (!isRole(input)) return { ok: false, error: "Pick learner or teacher." };
  return { ok: true, value: input };
}

/**
 * Saves the first-sign-in role choice. The user ID must come from the server
 * session, never from the form (OWASP A01). A role can't be changed here once
 * set, so a learner can't promote themselves to teacher by resubmitting.
 */
export async function saveRole(
  store: RoleStore,
  userId: string,
  role: Role,
): Promise<RoleResult> {
  const updated = await store.setRoleIfUnset(userId, role);
  if (updated === 0) return { ok: false, error: "Role is already set." };
  return { ok: true, value: role };
}
