import { describe, expect, it } from "vitest";
import type { Note } from "@/lib/notes";
import { MIN_VOLUME_RMS } from "@/lib/pitch/constants";
import type { AudioSample } from "@/lib/practice/volumeGate";
import { readSample } from "@/lib/practice/readSample";

const C5: Note = 72;
const D5: Note = 74;

function sample(frequencyHz: number): AudioSample {
  return { frequencyHz, clarity: 0.98, volume: 0.2 };
}

describe("F3 AC3 reading a sample for the practice display (S1-8 AC2)", () => {
  it("reads an in-tune C5 as the right note, in tune", () => {
    const reading = readSample(C5, sample(523.25));
    expect(reading).toMatchObject({
      kind: "note",
      played: { note: C5, name: "C5" },
      status: "in tune",
      isRightNote: true,
    });
    if (reading.kind === "note")
      expect(Math.abs(reading.cents)).toBeLessThan(1);
  });

  it("reads +30 cents as sharp and -30 cents as flat", () => {
    expect(readSample(C5, sample(532.4))).toMatchObject({
      status: "sharp",
      isRightNote: true,
    });
    expect(readSample(C5, sample(514.24))).toMatchObject({
      status: "flat",
      isRightNote: true,
    });
  });

  it("reads a wrong note with its own tuning, not against the target", () => {
    const reading = readSample(C5, sample(587.33));
    expect(reading).toMatchObject({
      kind: "note",
      played: { note: D5, name: "D5" },
      status: "in tune",
      isRightNote: false,
    });
  });

  it.each([NaN, 0, -440, 2000])("shows no note for %s Hz", (frequencyHz) => {
    expect(readSample(C5, sample(frequencyHz))).toEqual({ kind: "none" });
  });
});

describe("F3 AC2 room noise doesn't register as a note (S1-8 AC3)", () => {
  it("shows no note for a clear pitch below the volume gate", () => {
    expect(
      readSample(C5, {
        frequencyHz: 523.25,
        clarity: 0.98,
        volume: MIN_VOLUME_RMS / 2,
      }),
    ).toEqual({ kind: "none" });
  });

  it("reads a sample exactly at the volume gate", () => {
    expect(
      readSample(C5, {
        frequencyHz: 523.25,
        clarity: 0.98,
        volume: MIN_VOLUME_RMS,
      }),
    ).toMatchObject({ kind: "note", isRightNote: true });
  });
});
