import { describe, expect, it, vi } from "vitest";
import { parseRole, saveRole, type RoleStore } from "@/lib/auth/role";

describe("S1-2 AC2 role choice is validated before saving", () => {
  it.each(["LEARNER", "TEACHER"] as const)("accepts %s", (role) => {
    expect(parseRole(role)).toEqual({ ok: true, value: role });
  });

  it.each([
    ["missing", null],
    ["empty", ""],
    ["lowercase", "learner"],
    ["unknown role", "ADMIN"],
    ["padded", " TEACHER "],
    ["a number", 1],
    ["an object", { role: "TEACHER" }],
  ])("rejects %s input", (_label, input) => {
    const result = parseRole(input);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toBe("Pick learner or teacher.");
    }
  });
});

describe("S1-2 AC2 first sign-in role is saved to User.role", () => {
  function fakeStore(updatedCount: number): RoleStore {
    return { setRoleIfUnset: vi.fn(async () => updatedCount) };
  }

  it("saves the role for the given user", async () => {
    const store = fakeStore(1);
    const result = await saveRole(store, "user-1", "TEACHER");
    expect(result).toEqual({ ok: true, value: "TEACHER" });
    expect(store.setRoleIfUnset).toHaveBeenCalledWith("user-1", "TEACHER");
  });

  it("refuses to change a role that is already set", async () => {
    const result = await saveRole(fakeStore(0), "user-1", "TEACHER");
    expect(result).toEqual({ ok: false, error: "Role is already set." });
  });
});
