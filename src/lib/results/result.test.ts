import { describe, expect, it } from "vitest";
import { parseResultBody, type ResultRequest } from "@/lib/results/result";

const valid: ResultRequest = {
  targetNote: "C5",
  detectedNote: "C5",
  cents: 3.5,
  hit: true,
};

describe("S1-5 AC2 result body is validated with a schema", () => {
  it("accepts a valid body", () => {
    expect(parseResultBody(valid)).toEqual({ ok: true, value: valid });
  });

  it("stores sharps and flats in one spelling", () => {
    const result = parseResultBody({
      ...valid,
      targetNote: "Bb4",
      detectedNote: "eb6",
    });
    expect(result).toEqual({
      ok: true,
      value: { ...valid, targetNote: "A#4", detectedNote: "D#6" },
    });
  });

  it.each([-50, 50, 0])("accepts cents at %d", (cents) => {
    expect(parseResultBody({ ...valid, cents }).ok).toBe(true);
  });

  it.each(["G#4", "F#6"])(
    "accepts detected note %s, one semitone past the range, as the detector can report it",
    (detectedNote) => {
      expect(parseResultBody({ ...valid, detectedNote, hit: false }).ok).toBe(
        true,
      );
    },
  );

  it.each([
    ["target not a note", { targetNote: "H2" }],
    ["target script tag", { targetNote: "<script>" }],
    ["target below range", { targetNote: "G#4" }],
    ["target above range", { targetNote: "F#6" }],
    ["target not a string", { targetNote: 72 }],
    ["detected not a note", { detectedNote: "C" }],
    ["detected far out of range", { detectedNote: "C4" }],
    ["cents below -50", { cents: -50.1 }],
    ["cents above 50", { cents: 50.1 }],
    ["cents as a string", { cents: "3" }],
    ["cents NaN", { cents: Number.NaN }],
    ["cents Infinity", { cents: Number.POSITIVE_INFINITY }],
    ["hit as a string", { hit: "true" }],
    ["an extra field", { comment: "hi" }],
  ])("rejects %s", (_label, change) => {
    const result = parseResultBody({ ...valid, ...change });
    expect(result.ok).toBe(false);
  });

  it.each(["targetNote", "detectedNote", "cents", "hit"] as const)(
    "rejects a body missing %s",
    (field) => {
      const body: Partial<ResultRequest> = { ...valid };
      delete body[field];
      expect(parseResultBody(body).ok).toBe(false);
    },
  );

  it.each([
    ["null", null],
    ["an array", [valid]],
    ["a string", JSON.stringify(valid)],
  ])("rejects %s", (_label, input) => {
    expect(parseResultBody(input).ok).toBe(false);
  });
});
