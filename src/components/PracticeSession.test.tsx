import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PracticeSession } from "@/components/PracticeSession";
import { SAMPLE_INTERVAL_MS } from "@/components/useMicPitch";
import { HIT_HOLD_MS } from "@/lib/pitch/constants";
import { installFakeMic, uninstallFakeMic, type FakeMic } from "@/test/fakeMic";

afterEach(() => {
  uninstallFakeMic();
});

/** Lets pending promises (such as getUserMedia) settle inside act(). */
async function settle() {
  await act(async () => {});
}

async function pressStart() {
  fireEvent.click(screen.getByRole("button", { name: "Start listening" }));
  await settle();
}

describe("F3 AC1 explains the mic before asking, handles denial (S1-8 AC1)", () => {
  it("explains why it needs the mic and doesn't ask until Start is pressed", () => {
    const mic = installFakeMic();
    render(<PracticeSession />);

    expect(
      screen.getByText(/listen through your microphone/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/never recorded or uploaded/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Start listening" }),
    ).toBeEnabled();
    expect(mic.getUserMedia).not.toHaveBeenCalled();
  });

  it("asks for audio only, once, when Start is pressed", async () => {
    const mic = installFakeMic();
    render(<PracticeSession />);
    await pressStart();

    expect(mic.getUserMedia).toHaveBeenCalledTimes(1);
    const [constraints] = mic.getUserMedia.mock.calls[0];
    expect(constraints.audio).toBeTruthy();
    expect(constraints.video).toBeFalsy();
    expect(
      screen.getByRole("button", { name: "Stop listening" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows that it is waiting while the browser asks", async () => {
    installFakeMic({ waitForPermission: true });
    render(<PracticeSession />);
    await pressStart();

    expect(screen.getByRole("status")).toHaveTextContent(
      /waiting for microphone permission/i,
    );
    expect(
      screen.queryByRole("button", { name: "Start listening" }),
    ).not.toBeInTheDocument();
  });

  it("shows a clear message and lets the learner retry when access is denied", async () => {
    const mic = installFakeMic({
      fail: new DOMException("Permission denied", "NotAllowedError"),
    });
    render(<PracticeSession />);
    await pressStart();

    expect(screen.getByRole("alert")).toHaveTextContent(
      /microphone access was blocked/i,
    );
    await pressStart();
    expect(mic.getUserMedia).toHaveBeenCalledTimes(2);
  });

  it("explains when no microphone is found", async () => {
    installFakeMic({ fail: new DOMException("none", "NotFoundError") });
    render(<PracticeSession />);
    await pressStart();

    expect(screen.getByRole("alert")).toHaveTextContent(
      /no microphone was found/i,
    );
  });

  it("explains when the page can't use the mic at all (no mediaDevices)", async () => {
    installFakeMic({ unsupported: true });
    render(<PracticeSession />);
    await pressStart();

    expect(screen.getByRole("alert")).toHaveTextContent(
      /can't use the microphone/i,
    );
  });
});

/** Starts listening if needed, then lets the mic hear a steady tone. */
async function hear(mic: FakeMic, frequencyHz: number) {
  mic.play({ frequencyHz, amplitude: 0.3 });
  if (screen.queryByRole("button", { name: "Start listening" })) {
    await pressStart();
  }
  await act(async () => {
    vi.advanceTimersByTime(200);
  });
}

describe("F3 AC3 live feedback against the target note (S1-8 AC2)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the target note's fingering, C5 by default, and follows the picker", () => {
    installFakeMic();
    render(<PracticeSession />);

    expect(screen.getByLabelText("Target note")).toHaveValue("C5");
    expect(
      screen.getByRole("img", { name: /^C5 fingering/ }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Target note"), {
      target: { value: "A#4" },
    });
    expect(
      screen.getByRole("img", { name: /^A#4 \/ Bb4 fingering/ }),
    ).toBeInTheDocument();
  });

  it("shows no note and a neutral match before anything is heard", () => {
    installFakeMic();
    render(<PracticeSession />);

    expect(screen.getByLabelText("Detected note")).toHaveTextContent("—");
    const match = screen.getByLabelText("Match");
    expect(match).toHaveTextContent("Play C5");
    expect(match).toHaveAttribute("data-match", "none");
    expect(screen.getByRole("meter", { name: "Tuning" })).toHaveAttribute(
      "aria-valuetext",
      "No note",
    );
  });

  it("shows the note it hears, in tune, as a green match", async () => {
    const mic = installFakeMic();
    render(<PracticeSession />);
    await hear(mic, 523.25);

    expect(screen.getByLabelText("Detected note")).toHaveTextContent("C5");
    expect(screen.getByRole("meter", { name: "Tuning" })).toHaveAttribute(
      "aria-valuetext",
      expect.stringMatching(/^In tune/),
    );
    const match = screen.getByLabelText("Match");
    expect(match).toHaveTextContent("Right note");
    expect(match).toHaveAttribute("data-match", "right");
  });

  it("moves the meter to sharp and to flat", async () => {
    const mic = installFakeMic();
    render(<PracticeSession />);

    await hear(mic, 532.4); // C5 +30 cents
    expect(screen.getByRole("meter", { name: "Tuning" })).toHaveAttribute(
      "aria-valuetext",
      expect.stringMatching(/^Sharp/),
    );

    await hear(mic, 514.24); // C5 -30 cents
    expect(screen.getByRole("meter", { name: "Tuning" })).toHaveAttribute(
      "aria-valuetext",
      expect.stringMatching(/^Flat/),
    );
    expect(screen.getByLabelText("Match")).toHaveTextContent("Right note");
  });

  it("shows a wrong note as a red match", async () => {
    const mic = installFakeMic();
    render(<PracticeSession />);
    await hear(mic, 587.33); // D5

    expect(screen.getByLabelText("Detected note")).toHaveTextContent("D5");
    const match = screen.getByLabelText("Match");
    expect(match).toHaveTextContent("Wrong note");
    expect(match).toHaveAttribute("data-match", "wrong");
  });
});

/** Lets the fake clock run, firing mic samples on the way. */
async function advance(durationMs: number) {
  await act(async () => {
    vi.advanceTimersByTime(durationMs);
  });
}

/**
 * Samples until a hit: the first in-tune sample starts the hold, and the hit
 * comes HIT_HOLD_MS after it.
 */
const SAMPLES_TO_HIT = HIT_HOLD_MS / SAMPLE_INTERVAL_MS + 1;

describe("F3 AC2 AC4 volume gate and 0.5 s hold on the practice page (S1-8 AC3)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("ignores room noise below the volume gate", async () => {
    const mic = installFakeMic();
    render(<PracticeSession />);
    mic.play({ frequencyHz: 523.25, amplitude: 0.005 }); // RMS ~0.0035
    await pressStart();
    await advance(1000);

    expect(screen.getByLabelText("Detected note")).toHaveTextContent("—");
    expect(screen.getByLabelText("Match")).toHaveTextContent("Play C5");
    expect(screen.queryByText(/^Hit!/)).not.toBeInTheDocument();
  });

  it("counts a hit only after the target is held in tune for 0.5 s", async () => {
    const mic = installFakeMic();
    render(<PracticeSession />);
    mic.play({ frequencyHz: 523.25, amplitude: 0.3 });
    await pressStart();

    await advance(SAMPLE_INTERVAL_MS * (SAMPLES_TO_HIT - 1));
    expect(screen.queryByText(/^Hit!/)).not.toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Hold" })).toHaveAttribute(
      "aria-valuenow",
      String(HIT_HOLD_MS - SAMPLE_INTERVAL_MS),
    );

    await advance(SAMPLE_INTERVAL_MS);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Hit! You held C5 in tune for half a second.",
    );
    expect(screen.getByRole("progressbar", { name: "Hold" })).toHaveAttribute(
      "aria-valuenow",
      String(HIT_HOLD_MS),
    );
  });

  it("never counts a sharp note or a wrong note", async () => {
    const mic = installFakeMic();
    render(<PracticeSession />);
    await hear(mic, 532.4); // C5 +30 cents
    await advance(1000);
    expect(screen.queryByText(/^Hit!/)).not.toBeInTheDocument();

    await hear(mic, 587.33); // D5
    await advance(1000);
    expect(screen.queryByText(/^Hit!/)).not.toBeInTheDocument();
  });

  it("starts the hold over on Try again and when the target changes", async () => {
    const mic = installFakeMic();
    render(<PracticeSession />);
    await hear(mic, 523.25);
    await advance(1000);
    expect(screen.getByText(/^Hit!/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.queryByText(/^Hit!/)).not.toBeInTheDocument();
    await advance(1000);
    expect(screen.getByText(/^Hit!/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Target note"), {
      target: { value: "D5" },
    });
    expect(screen.queryByText(/^Hit!/)).not.toBeInTheDocument();
    await advance(1000); // still playing C5
    expect(screen.queryByText(/^Hit!/)).not.toBeInTheDocument();
  });
});
