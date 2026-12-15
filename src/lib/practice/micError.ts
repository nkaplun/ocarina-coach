/** Why the microphone couldn't start. */
export type MicErrorReason =
  "denied" | "no-microphone" | "in-use" | "unsupported" | "unknown";

export type MicError = { reason: MicErrorReason; message: string };

/** getUserMedia rejects with DOMExceptions (and TypeError); keyed by name. */
const REASON_BY_ERROR_NAME = new Map<string, MicErrorReason>([
  ["NotAllowedError", "denied"],
  ["SecurityError", "denied"],
  ["NotFoundError", "no-microphone"],
  ["OverconstrainedError", "no-microphone"],
  ["NotReadableError", "in-use"],
  ["AbortError", "in-use"],
  ["NotSupportedError", "unsupported"],
  ["TypeError", "unsupported"],
]);

const MESSAGES: Record<MicErrorReason, string> = {
  denied:
    "Microphone access was blocked. To practice, allow the microphone for this site in your browser's address bar or settings, then press Start listening again.",
  "no-microphone":
    "No microphone was found. Connect one or check your computer's sound settings, then press Start listening again.",
  "in-use":
    "The microphone is busy or couldn't start. Close other apps that use it, then press Start listening again.",
  unsupported:
    "This browser can't use the microphone on this page. Open the page over HTTPS in a current version of Chrome, Edge, Firefox or Safari.",
  unknown: "The microphone couldn't start. Press Start listening to try again.",
};

/** Turns a getUserMedia failure into a reason and a plain message (F3 AC1). */
export function describeMicError(error: unknown): MicError {
  const name =
    typeof error === "object" && error !== null && "name" in error
      ? error.name
      : undefined;
  const reason =
    (typeof name === "string" && REASON_BY_ERROR_NAME.get(name)) || "unknown";
  return { reason, message: MESSAGES[reason] };
}
