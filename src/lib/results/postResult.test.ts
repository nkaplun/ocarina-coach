import { describe, expect, it, vi } from "vitest";
import {
  postResult,
  type ResultRequest,
  type ResultStore,
} from "@/lib/results/result";

const valid: ResultRequest = {
  targetNote: "C5",
  detectedNote: "C5",
  cents: 3.5,
  hit: true,
};

function fakeStore(): ResultStore & { create: ReturnType<typeof vi.fn> } {
  return { create: vi.fn(async () => {}) };
}

describe("S1-5 AC3 signed-out requests return 401", () => {
  it("returns 401 and saves nothing without a session", async () => {
    const store = fakeStore();
    const response = await postResult({ userId: null, body: valid, store });
    expect(response.status).toBe(401);
    expect(store.create).not.toHaveBeenCalled();
  });

  it("returns 401 even when the body names a user", async () => {
    const store = fakeStore();
    const response = await postResult({
      userId: null,
      body: { ...valid, userId: "someone-else" },
      store,
    });
    expect(response.status).toBe(401);
    expect(store.create).not.toHaveBeenCalled();
  });
});

describe("S1-5 AC3 the user ID comes from the session, never the body", () => {
  it("rejects a userId in the body with 400 and saves nothing", async () => {
    const store = fakeStore();
    const response = await postResult({
      userId: "session-user",
      body: { ...valid, userId: "someone-else" },
      store,
    });
    expect(response.status).toBe(400);
    expect(store.create).not.toHaveBeenCalled();
  });
});

describe("S1-5 AC2 a bad body returns 400 and nothing is saved", () => {
  it.each([
    ["bad note name", { ...valid, targetNote: "H2" }],
    ["cents out of range", { ...valid, cents: 75 }],
    ["extra field", { ...valid, extra: 1 }],
    ["not JSON (route passes null)", null],
  ])("%s", async (_label, body) => {
    const store = fakeStore();
    const response = await postResult({ userId: "session-user", body, store });
    expect(response.status).toBe(400);
    expect(store.create).not.toHaveBeenCalled();
  });
});

describe("S1-5 AC1 a valid result is saved for the signed-in user", () => {
  it("saves the result under the session's user ID and returns 201", async () => {
    const store = fakeStore();
    const response = await postResult({
      userId: "session-user",
      body: { ...valid, targetNote: "Bb4", detectedNote: "A4", hit: false },
      store,
    });
    expect(response).toEqual({ status: 201, body: { ok: true } });
    expect(store.create).toHaveBeenCalledTimes(1);
    expect(store.create).toHaveBeenCalledWith("session-user", {
      targetNote: "A#4",
      detectedNote: "A4",
      cents: 3.5,
      hit: false,
    });
  });
});
