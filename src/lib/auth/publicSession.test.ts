import { describe, expect, it } from "vitest";
import { toPublicSession } from "@/lib/auth/publicSession";

// What Auth.js passes to the session callback with the database strategy:
// the stored session row plus the full user row.
const dbSession = {
  sessionToken: "secret-cookie-value",
  userId: "user_1",
  expires: "2026-12-31T00:00:00.000Z",
};
const dbUser = {
  id: "user_1",
  name: "Ada",
  email: "ada@example.com",
  emailVerified: null,
  image: "https://avatars.example/ada.png",
  role: "LEARNER" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("S1-2 session exposes only public fields (PR #23 review B1)", () => {
  it("keeps expiry and the user's id, name, image and role", () => {
    expect(toPublicSession(dbSession, dbUser)).toEqual({
      expires: "2026-12-31T00:00:00.000Z",
      user: {
        id: "user_1",
        name: "Ada",
        image: "https://avatars.example/ada.png",
        role: "LEARNER",
      },
    });
  });

  it("never includes the session token, the userId field or the email", () => {
    const json = JSON.stringify(toPublicSession(dbSession, dbUser));
    expect(json).not.toContain("secret-cookie-value");
    expect(json).not.toContain("sessionToken");
    expect(json).not.toContain("userId");
    expect(json).not.toContain("ada@example.com");
    expect(json).not.toContain("email");
  });

  it("uses null when the user has no name, image or role yet", () => {
    expect(toPublicSession(dbSession, { id: "user_2" }).user).toEqual({
      id: "user_2",
      name: null,
      image: null,
      role: null,
    });
  });
});
