export const ROLES = ["LEARNER", "TEACHER"] as const;
export type Role = (typeof ROLES)[number];

export type RoleResult =
  { ok: true; value: Role } | { ok: false; error: string };

export type RoleStore = {
  setRoleIfUnset(userId: string, role: Role): Promise<number>;
};

export function parseRole(_input: unknown): RoleResult {
  throw new Error("not implemented");
}

export async function saveRole(
  _store: RoleStore,
  _userId: string,
  _role: Role,
): Promise<RoleResult> {
  throw new Error("not implemented");
}
