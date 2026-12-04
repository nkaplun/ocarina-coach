import { MIN_VOLUME_RMS } from "@/lib/pitch/constants";

/** One reading from the mic adapter. */
export type AudioSample = {
  frequencyHz: number;
  /** Pitch detector confidence, 0..1. */
  clarity: number;
  /** RMS amplitude, 0..1. */
  volume: number;
};

/** Loudness of one audio buffer as RMS amplitude (0..1). */
export function rmsVolume(buffer: Float32Array): number {
  if (buffer.length === 0) return 0;
  let sumOfSquares = 0;
  for (const value of buffer) sumOfSquares += value * value;
  return Math.sqrt(sumOfSquares / buffer.length);
}

/**
 * True when the sample is loud enough to count as playing (F3 AC2).
 * NaN, negative, or infinite volume never passes.
 */
export function passesVolumeGate(sample: AudioSample): boolean {
  const { volume } = sample;
  return Number.isFinite(volume) && volume >= MIN_VOLUME_RMS;
}
