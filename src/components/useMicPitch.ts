import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { detectPitch } from "@/lib/pitch/detectPitch";
import { describeMicError, type MicError } from "@/lib/practice/micError";
import { rmsVolume, type AudioSample } from "@/lib/practice/volumeGate";

/**
 * The only code that touches the microphone (CLAUDE.md decision 3). It
 * reports { frequencyHz, clarity, volume } samples; everything downstream is
 * pure. Audio is processed on this device and never leaves it.
 */

export type MicStatus =
  | { kind: "idle" }
  | { kind: "requesting" }
  | { kind: "listening" }
  | { kind: "failed"; error: MicError };

/** How often the mic is read: 20 readings a second. */
export const SAMPLE_INTERVAL_MS = 50;

/** Samples per reading: about 46 ms at 44.1 kHz, 20 periods of A4. */
const BUFFER_SIZE = 2048;

/** Audio only, with the processing that would bend a pitch reading turned off. */
const MIC_CONSTRAINTS: MediaStreamConstraints = {
  audio: {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
  },
  video: false,
};

export function useMicPitch(
  onSample: (sample: AudioSample, timestampMs: number) => void,
) {
  const [status, setStatus] = useState<MicStatus>({ kind: "idle" });
  const [stream, setStream] = useState<MediaStream | null>(null);
  const emitSample = useEffectEvent(onSample);

  const start = useCallback(async () => {
    // Missing on insecure (http) pages and in very old browsers.
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus({
        kind: "failed",
        error: describeMicError(
          new DOMException("No microphone API", "NotSupportedError"),
        ),
      });
      return;
    }
    setStatus({ kind: "requesting" });
    try {
      setStream(await navigator.mediaDevices.getUserMedia(MIC_CONSTRAINTS));
      setStatus({ kind: "listening" });
    } catch (error) {
      setStatus({ kind: "failed", error: describeMicError(error) });
    }
  }, []);

  const stop = useCallback(() => {
    setStream(null);
    setStatus({ kind: "idle" });
  }, []);

  // While there is a stream, read one buffer every SAMPLE_INTERVAL_MS.
  useEffect(() => {
    if (!stream) return;
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = BUFFER_SIZE;
    context.createMediaStreamSource(stream).connect(analyser);
    const buffer = new Float32Array(analyser.fftSize);

    const timer = setInterval(() => {
      analyser.getFloatTimeDomainData(buffer);
      const { frequencyHz, clarity } = detectPitch(buffer, context.sampleRate);
      emitSample(
        { frequencyHz, clarity, volume: rmsVolume(buffer) },
        performance.now(),
      );
    }, SAMPLE_INTERVAL_MS);

    return () => {
      clearInterval(timer);
    };
  }, [stream]);

  return { status, start, stop };
}
