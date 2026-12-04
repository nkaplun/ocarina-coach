/** One reading from the mic adapter. */
export type AudioSample = {
  frequencyHz: number;
  /** Pitch detector confidence, 0..1. */
  clarity: number;
  /** RMS amplitude, 0..1. */
  volume: number;
};

/** Loudness of one audio buffer as RMS amplitude (0..1). */
export function rmsVolume(_buffer: Float32Array): number {
  throw new Error("not implemented");
}

/** True when the sample is loud enough to count as playing (F3 AC2). */
export function passesVolumeGate(_sample: AudioSample): boolean {
  throw new Error("not implemented");
}
