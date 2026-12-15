import { describe, expect, it } from "vitest";
import { detectPitch } from "@/lib/pitch/detectPitch";

/** One buffer of a sine wave, like an analyser would hand over. */
function sine(
  frequencyHz: number,
  sampleRateHz: number,
  length = 2048,
): Float32Array {
  const buffer = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    buffer[i] = 0.5 * Math.sin((2 * Math.PI * frequencyHz * i) / sampleRateHz);
  }
  return buffer;
}

/** How far apart two frequencies are, in cents. */
function centsApart(aHz: number, bHz: number): number {
  return Math.abs(1200 * Math.log2(aHz / bHz));
}

describe("F3 AC3 pitch detector reads generated sine waves (S1-8 AC2)", () => {
  it.each([
    [415.3, 44100], // G#4, one semitone below the range
    [440, 44100], // A4, lowest note
    [523.25, 44100], // C5
    [1396.91, 44100], // F6, highest note
    [440, 48000],
    [1396.91, 48000],
  ])("finds %s Hz at a %s Hz sample rate within 5 cents", (toneHz, rateHz) => {
    const { frequencyHz, clarity } = detectPitch(sine(toneHz, rateHz), rateHz);
    expect(centsApart(frequencyHz, toneHz)).toBeLessThan(5);
    expect(clarity).toBeGreaterThan(0.9);
  });

  it.each([1024, 4096])("works with a %s-sample buffer", (length) => {
    const { frequencyHz } = detectPitch(sine(880, 44100, length), 44100);
    expect(centsApart(frequencyHz, 880)).toBeLessThan(5);
  });

  it("reports no pitch for silence", () => {
    const { frequencyHz, clarity } = detectPitch(new Float32Array(2048), 44100);
    expect(frequencyHz).toBeNaN();
    expect(clarity).toBe(0);
  });

  it("reports no pitch for an empty buffer", () => {
    const { frequencyHz, clarity } = detectPitch(new Float32Array(0), 44100);
    expect(frequencyHz).toBeNaN();
    expect(clarity).toBe(0);
  });
});
