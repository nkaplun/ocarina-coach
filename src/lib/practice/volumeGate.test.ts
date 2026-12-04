import { describe, expect, it } from "vitest";
import { MIN_VOLUME_RMS } from "@/lib/pitch/constants";
import {
  passesVolumeGate,
  rmsVolume,
  type AudioSample,
} from "@/lib/practice/volumeGate";

const SAMPLE_RATE_HZ = 44100;

/** One 2048-sample buffer of a sine wave at the given peak amplitude. */
function sine(amplitude: number, frequencyHz = 523.25): Float32Array {
  const buffer = new Float32Array(2048);
  for (let i = 0; i < buffer.length; i++) {
    buffer[i] =
      amplitude * Math.sin((2 * Math.PI * frequencyHz * i) / SAMPLE_RATE_HZ);
  }
  return buffer;
}

function sample(volume: number): AudioSample {
  return { frequencyHz: 523.25, clarity: 0.98, volume };
}

describe("F3 AC2 volume gate", () => {
  it("measures a sine wave's RMS as peak / sqrt(2)", () => {
    expect(rmsVolume(sine(0.5))).toBeCloseTo(0.5 / Math.SQRT2, 2);
  });

  it("measures silence as 0", () => {
    expect(rmsVolume(new Float32Array(2048))).toBe(0);
    expect(rmsVolume(new Float32Array(0))).toBe(0);
  });

  it("ignores a quiet sine at room-noise level", () => {
    expect(passesVolumeGate(sample(rmsVolume(sine(0.005))))).toBe(false);
  });

  it("passes a played note", () => {
    expect(passesVolumeGate(sample(rmsVolume(sine(0.3))))).toBe(true);
  });

  it("passes exactly at the threshold and ignores just below it", () => {
    expect(passesVolumeGate(sample(MIN_VOLUME_RMS))).toBe(true);
    expect(passesVolumeGate(sample(MIN_VOLUME_RMS - 0.0001))).toBe(false);
  });

  it.each([NaN, -0.5, Infinity])("ignores invalid volume %s", (volume) => {
    expect(passesVolumeGate(sample(volume))).toBe(false);
  });
});
