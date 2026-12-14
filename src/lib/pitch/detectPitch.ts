/** A pitch reading from one audio buffer. */
export type PitchReading = {
  /** NaN when no pitch was found. */
  frequencyHz: number;
  /** Detector confidence, 0..1. */
  clarity: number;
};

/** Finds the pitch of one buffer of audio samples. */
export function detectPitch(
  buffer: Float32Array,
  sampleRateHz: number,
): PitchReading {
  void buffer;
  void sampleRateHz;
  throw new Error("not implemented");
}
