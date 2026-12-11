import { describe, expect, it } from "vitest";
import { readDatabaseUrl } from "@/lib/db/databaseUrl";

describe("S1-1 AC2 DATABASE_URL is read from env only", () => {
  it("returns the URL when DATABASE_URL is a postgres URL", () => {
    const url = "postgresql://user:pass@host.example/db?sslmode=require";
    expect(readDatabaseUrl({ DATABASE_URL: url })).toEqual({
      ok: true,
      value: url,
    });
  });

  it("accepts the postgres:// scheme too", () => {
    const url = "postgres://user:pass@host.example/db";
    expect(readDatabaseUrl({ DATABASE_URL: url })).toEqual({
      ok: true,
      value: url,
    });
  });

  it("fails with a clear message when DATABASE_URL is missing", () => {
    const result = readDatabaseUrl({});
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/DATABASE_URL is not set/);
      expect(result.error).toMatch(/\.env\.example/);
    }
  });

  it("treats a blank DATABASE_URL as missing", () => {
    const result = readDatabaseUrl({ DATABASE_URL: "   " });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(/DATABASE_URL is not set/);
  });

  it("rejects a non-postgres URL without echoing the value", () => {
    const secret = "mysql://admin:hunter2@db.example/app";
    const result = readDatabaseUrl({ DATABASE_URL: secret });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/must start with postgres/);
      expect(result.error).not.toContain("hunter2");
      expect(result.error).not.toContain(secret);
    }
  });
});
