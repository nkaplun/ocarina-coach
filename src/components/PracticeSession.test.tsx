import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PracticeSession } from "@/components/PracticeSession";
import { installFakeMic, uninstallFakeMic } from "@/test/fakeMic";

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
