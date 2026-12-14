import { useCallback, useState } from "react";
import { describeMicError, type MicError } from "@/lib/practice/micError";

/**
 * The only code that touches the microphone (CLAUDE.md decision 3).
 * Everything it reports is processed on this device; no audio leaves it.
 */

export type MicStatus =
  | { kind: "idle" }
  | { kind: "requesting" }
  | { kind: "listening" }
  | { kind: "failed"; error: MicError };

/** Audio only, with the processing that would bend a pitch reading turned off. */
const MIC_CONSTRAINTS: MediaStreamConstraints = {
  audio: {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false,
  },
  video: false,
};

export function useMicPitch() {
  const [status, setStatus] = useState<MicStatus>({ kind: "idle" });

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
      await navigator.mediaDevices.getUserMedia(MIC_CONSTRAINTS);
      setStatus({ kind: "listening" });
    } catch (error) {
      setStatus({ kind: "failed", error: describeMicError(error) });
    }
  }, []);

  const stop = useCallback(() => {
    setStatus({ kind: "idle" });
  }, []);

  return { status, start, stop };
}
