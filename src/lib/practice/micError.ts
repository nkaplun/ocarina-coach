/** Why the microphone couldn't start. */
export type MicErrorReason =
  "denied" | "no-microphone" | "in-use" | "unsupported" | "unknown";

export type MicError = { reason: MicErrorReason; message: string };

/** Turns a getUserMedia failure into a reason and a plain message (F3 AC1). */
export function describeMicError(error: unknown): MicError {
  void error;
  throw new Error("not implemented");
}
