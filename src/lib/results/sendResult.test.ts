import { describe, expect, it, vi } from "vitest";
import type { Note } from "@/lib/notes";
import {
  SAVE_RESULTS_ENABLED,
  sendResult,
  toResultRequest,
  type ResultRequest,
} from "@/lib/results/sendResult";

const A_SHARP_4: Note = 70;
const C5: Note = 72;
const D5: Note = 74;

const REQUEST: ResultRequest = {
  targetNote: "C5",
  detectedNote: "C5",
  cents: 2.5,
  hit: true,
};

/** A response with only a status, which is all sendResult reads. */
function reply(status: number): Response {
  return { status, ok: status >= 200 && status < 300 } as Response;
}

describe("S1-8 AC5 sending an attempt to POST /api/results", () => {
  it("is switched off until #16 is merged and the note format is decided", () => {
    expect(SAVE_RESULTS_ENABLED).toBe(false);
  });

  it("builds the request for a hit with sharp note names and cents to 0.1", () => {
    expect(
      toResultRequest({
        hit: true,
        target: A_SHARP_4,
        played: A_SHARP_4,
        cents: 3.456,
      }),
    ).toEqual({
      targetNote: "A#4",
      detectedNote: "A#4",
      cents: 3.5,
      hit: true,
    });
  });

  it("sends a miss as hit: false, with the note played and cents from the target", () => {
    expect(
      toResultRequest({ hit: false, target: C5, played: D5, cents: 50 }),
    ).toEqual({
      targetNote: "C5",
      detectedNote: "D5",
      cents: 50,
      hit: false,
    });
  });

  it("keeps cents inside -50..+50, as the API requires", () => {
    const hitC5 = { hit: true, target: C5, played: C5 };
    expect(toResultRequest({ ...hitC5, cents: 73 }).cents).toBe(50);
    expect(toResultRequest({ ...hitC5, cents: -80 }).cents).toBe(-50);
  });

  it("POSTs the request as JSON to /api/results", async () => {
    const fetchFn = vi.fn<typeof fetch>(async () => reply(201));
    await sendResult(REQUEST, fetchFn);

    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe("/api/results");
    expect(init?.method).toBe("POST");
    expect(new Headers(init?.headers).get("Content-Type")).toBe(
      "application/json",
    );
    expect(JSON.parse(String(init?.body))).toEqual(REQUEST);
  });

  it.each([
    [201, { ok: true }],
    [401, { ok: false, reason: "signed-out" }],
    [400, { ok: false, reason: "rejected" }],
    [404, { ok: false, reason: "unavailable" }],
    [500, { ok: false, reason: "unavailable" }],
  ])("reports a %s response as %o", async (status, outcome) => {
    const fetchFn = vi.fn<typeof fetch>(async () => reply(status));
    expect(await sendResult(REQUEST, fetchFn)).toEqual(outcome);
  });

  it("reports a network failure instead of throwing", async () => {
    const fetchFn = vi.fn<typeof fetch>(async () => {
      throw new TypeError("Failed to fetch");
    });
    expect(await sendResult(REQUEST, fetchFn)).toEqual({
      ok: false,
      reason: "network",
    });
  });
});
