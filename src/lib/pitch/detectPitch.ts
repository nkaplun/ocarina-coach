import { PitchDetector } from "pitchy";

/** A pitch reading from one audio buffer. */
export type PitchReading = {
  /** NaN when no pitch was found. */
  frequencyHz: number;
  /** Detector confidence, 0..1. */
  clarity: number;
};

/** pitchy detectors are sized to one buffer length, so keep one per length. */
const detectors = new Map<number, PitchDetector<Float32Array>>();

/**
 * Finds the pitch of one buffer of audio samples with pitchy (McLeod pitch
 * method). Pure: runs in the browser and in tests on generated sine waves.
 */
export function detectPitch(
  buffer: Float32Array,
  sampleRateHz: number,
): PitchReading {
  if (buffer.length === 0 || !(sampleRateHz > 0)) return noPitch();

  let detector = detectors.get(buffer.length);
  if (!detector) {
    detector = PitchDetector.forFloat32Array(buffer.length);
    detectors.set(buffer.length, detector);
  }
  // pitchy returns [0, 0] for silence or input it can't analyze.
  const [frequencyHz, clarity] = detector.findPitch(buffer, sampleRateHz);
  if (!Number.isFinite(frequencyHz) || frequencyHz <= 0) return noPitch();
  return { frequencyHz, clarity };
}

function noPitch(): PitchReading {
  return { frequencyHz: NaN, clarity: 0 };
}
