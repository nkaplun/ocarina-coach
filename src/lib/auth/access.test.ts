import { describe, expect, it } from "vitest";
import { decideAccess, signInPath } from "@/lib/auth/access";

describe("S1-2 AC3 protected pages redirect signed-out users to sign-in", () => {
  it.each(["/progress", "/teacher"] as const)(
    "sends a signed-out user on %s to sign-in, then back",
    (path) => {
      expect(decideAccess(null, path)).toEqual({
        kind: "redirect",
        to: signInPath(path),
      });
    },
  );

  it("builds the sign-in link with the page to return to", () => {
    expect(signInPath("/progress")).toBe(
      "/api/auth/signin?callbackUrl=%2Fprogress",
    );
  });

  it.each(["/progress", "/teacher"] as const)(
    "sends a signed-in user with no role on %s to the role picker",
    (path) => {
      expect(decideAccess({ role: null }, path)).toEqual({
        kind: "redirect",
        to: "/choose-role",
      });
    },
  );

  it.each(["LEARNER", "TEACHER"] as const)(
    "lets a %s see /progress",
    (role) => {
      expect(decideAccess({ role }, "/progress")).toEqual({ kind: "allow" });
    },
  );
});

describe("S1-2 AC4 /teacher is forbidden for a learner", () => {
  it("forbids a learner on /teacher", () => {
    expect(decideAccess({ role: "LEARNER" }, "/teacher")).toEqual({
      kind: "forbidden",
    });
  });

  it("lets a teacher see /teacher", () => {
    expect(decideAccess({ role: "TEACHER" }, "/teacher")).toEqual({
      kind: "allow",
    });
  });
});
