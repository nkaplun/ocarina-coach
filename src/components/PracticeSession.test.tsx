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

describe("S1-8 AC4 the mic is released on Stop and when leaving the page", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  async function pressStop() {
    fireEvent.click(screen.getByRole("button", { name: "Stop listening" }));
    await settle();
  }

  it("Stop stops every mic track and closes the AudioContext", async () => {
    const mic = installFakeMic();
    render(<PracticeSession />);
    await pressStart();
    expect(mic.contexts).toHaveLength(1);

    await pressStop();
    expect(mic.tracks[0].stop).toHaveBeenCalled();
    expect(mic.contexts[0].close).toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: "Start listening" }),
    ).toBeInTheDocument();
  });

  it("leaving the page stops every mic track and closes the AudioContext", async () => {
    const mic = installFakeMic();
    const { unmount } = render(<PracticeSession />);
    await pressStart();

    unmount();
    expect(mic.tracks[0].stop).toHaveBeenCalled();
    expect(mic.contexts[0].close).toHaveBeenCalled();
  });

  it("stops reading the mic after Stop and clears the display", async () => {
    const mic = installFakeMic();
    render(<PracticeSession />);
    await hear(mic, 523.25);
    expect(screen.getByLabelText("Detected note")).toHaveTextContent("C5");

    await pressStop();
    mic.play({ frequencyHz: 587.33, amplitude: 0.3 });
    await advance(500);
    expect(screen.getByLabelText("Detected note")).toHaveTextContent("—");
    expect(
      screen.queryByRole("progressbar", { name: "Hold" }),
    ).not.toBeInTheDocument();
  });

  it("can start again after Stop, with a fresh stream and AudioContext", async () => {
    const mic = installFakeMic();
    render(<PracticeSession />);
    await pressStart();
    await pressStop();
    await pressStart();

    expect(mic.getUserMedia).toHaveBeenCalledTimes(2);
    expect(mic.contexts).toHaveLength(2);
    expect(mic.contexts[0].close).toHaveBeenCalled();
    expect(mic.contexts[1].close).not.toHaveBeenCalled();
  });

  it("stops a stream granted after the page was left, without starting audio", async () => {
    const mic = installFakeMic({ waitForPermission: true });
    const { unmount } = render(<PracticeSession />);
    await pressStart();

    unmount();
    mic.grant();
    await settle();
    expect(mic.tracks).toHaveLength(1);
    expect(mic.tracks[0].stop).toHaveBeenCalled();
    expect(mic.contexts).toHaveLength(0);
  });
});

describe("S1-8 AC5 a hit is saved only when saving is on (off until #16)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  /** Replaces fetch for one test; uninstallFakeMic() restores it. */
  function stubFetch(status: number | "network") {
    const fetchMock = vi.fn<typeof fetch>(async () => {
      if (status === "network") throw new TypeError("Failed to fetch");
      return { status, ok: status >= 200 && status < 300 } as Response;
    });
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  }

  /** Holds C5 in tune well past the hit, then lets the save settle. */
  async function hitC5(mic: FakeMic) {
    await hear(mic, 523.25);
    await advance(1000);
    await settle();
  }

  it("sends nothing by default, while saving is switched off", async () => {
    const fetchMock = stubFetch(201);
    const mic = installFakeMic();
    render(<PracticeSession />);
    await hitC5(mic);

    expect(screen.getByText(/^Hit!/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByText(/saved/i)).not.toBeInTheDocument();
  });

  it("with saving on, sends one result per hit and says it was saved", async () => {
    const fetchMock = stubFetch(201);
    const mic = installFakeMic();
    render(<PracticeSession saveResults />);
    await hitC5(mic);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/results");
    expect(JSON.parse(String(init?.body))).toEqual({
      targetNote: "C5",
      detectedNote: "C5",
      cents: expect.any(Number),
      hit: true,
    });
    expect(screen.getByText("Saved to your progress.")).toBeInTheDocument();

    await advance(1000); // still holding the same hit
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("when signed out, practice goes on, nothing is saved, and it stops sending", async () => {
    const fetchMock = stubFetch(401);
    const mic = installFakeMic();
    render(<PracticeSession saveResults />);
    await hitC5(mic);

    expect(
      screen.getByText("Sign in to save your progress."),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await advance(1000);
    await settle();
    expect(screen.getByText(/^Hit!/)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("keeps practice working when saving fails", async () => {
    stubFetch("network");
    const mic = installFakeMic();
    render(<PracticeSession saveResults />);
    await hitC5(mic);

    expect(screen.getByText(/^Hit!/)).toBeInTheDocument();
    expect(screen.getByText(/couldn't save this result/i)).toBeInTheDocument();
  });
});
