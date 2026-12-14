import { describe, expect, it } from "vitest";
import { describeMicError } from "@/lib/practice/micError";

describe("F3 AC1 microphone errors get a clear message (S1-8 AC1)", () => {
  it.each([
    ["NotAllowedError", "denied"],
    ["SecurityError", "denied"],
    ["NotFoundError", "no-microphone"],
    ["OverconstrainedError", "no-microphone"],
    ["NotReadableError", "in-use"],
    ["AbortError", "in-use"],
    ["NotSupportedError", "unsupported"],
  ])("maps a %s to %s", (name, reason) => {
    expect(describeMicError(new DOMException("failed", name)).reason).toBe(
      reason,
    );
  });

  it("maps a TypeError (insecure page or no mic API) to unsupported", () => {
    expect(describeMicError(new TypeError("failed")).reason).toBe(
      "unsupported",
    );
  });

  it.each([new Error("boom"), "boom", null, undefined, 42])(
    "treats %s as unknown",
    (error) => {
      expect(describeMicError(error).reason).toBe("unknown");
    },
  );

  it("tells a learner who blocked the mic how to allow it", () => {
    const { message } = describeMicError(
      new DOMException("denied", "NotAllowedError"),
    );
    expect(message).toMatch(/microphone access was blocked/i);
    expect(message).toMatch(/allow the microphone/i);
  });

  it("says what to do next for every reason", () => {
    const messages = [
      "NotAllowedError",
      "NotFoundError",
      "NotReadableError",
      "NotSupportedError",
      "SomethingElse",
    ].map((name) => describeMicError(new DOMException("x", name)).message);
    expect(new Set(messages).size).toBe(messages.length);
    for (const message of messages) expect(message).toMatch(/\.$/);
  });
});
