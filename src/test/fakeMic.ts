import { vi, type Mock } from "vitest";

/**
 * A fake microphone for component tests (CLAUDE.md: never require a real
 * mic). Stubs navigator.mediaDevices.getUserMedia and AudioContext. The
 * analyser "hears" whatever tone the test plays, as a generated sine wave.
 */

/** A steady tone for the fake microphone to hear. Amplitude 0 is silence. */
export type FakeTone = { frequencyHz: number; amplitude: number };

export const FAKE_SAMPLE_RATE_HZ = 44100;

const SILENCE: FakeTone = { frequencyHz: 0, amplitude: 0 };

let currentTone: FakeTone = SILENCE;
let contexts: FakeAudioContext[] = [];

class FakeNode {
  readonly connect = vi.fn();
  readonly disconnect = vi.fn();
}

class FakeAnalyser extends FakeNode {
  fftSize = 2048;

  getFloatTimeDomainData(buffer: Float32Array): void {
    const { frequencyHz, amplitude } = currentTone;
    for (let i = 0; i < buffer.length; i++) {
      buffer[i] =
        amplitude *
        Math.sin((2 * Math.PI * frequencyHz * i) / FAKE_SAMPLE_RATE_HZ);
    }
  }
}

export class FakeAudioContext {
  readonly sampleRate = FAKE_SAMPLE_RATE_HZ;
  state: AudioContextState = "running";
  readonly close = vi.fn(async () => {
    this.state = "closed";
  });
  readonly createMediaStreamSource = vi.fn(() => new FakeNode());
  readonly createAnalyser = vi.fn(() => new FakeAnalyser());

  constructor() {
    contexts.push(this);
  }
}

type FakeTrack = { kind: "audio"; stop: Mock<() => void> };

export type FakeMic = {
  getUserMedia: Mock<
    (constraints: MediaStreamConstraints) => Promise<MediaStream>
  >;
  /** Tracks of every stream handed out so far. */
  tracks: FakeTrack[];
  /** Every AudioContext the code under test has created. */
  readonly contexts: FakeAudioContext[];
  /** Answers the permission prompt when installed with waitForPermission. */
  grant(): void;
  play(tone: FakeTone): void;
  silence(): void;
};

type FakeMicOptions = {
  /** getUserMedia rejects with this, like a denied prompt. */
  fail?: unknown;
  /** navigator.mediaDevices is missing, as on an insecure (http) page. */
  unsupported?: boolean;
  /** getUserMedia stays pending until grant(), like an open prompt. */
  waitForPermission?: boolean;
};

export function installFakeMic(options: FakeMicOptions = {}): FakeMic {
  currentTone = SILENCE;
  contexts = [];
  const tracks: FakeTrack[] = [];
  let answerPrompt: (() => void) | null = null;

  const getUserMedia = vi.fn(async (constraints: MediaStreamConstraints) => {
    void constraints;
    if (options.fail !== undefined) throw options.fail;
    if (options.waitForPermission) {
      await new Promise<void>((resolve) => {
        answerPrompt = resolve;
      });
    }
    const track: FakeTrack = { kind: "audio", stop: vi.fn() };
    tracks.push(track);
    return { getTracks: () => [track] } as unknown as MediaStream;
  });

  if (!options.unsupported) {
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia },
    });
  }
  vi.stubGlobal("AudioContext", FakeAudioContext);

  return {
    getUserMedia,
    tracks,
    get contexts() {
      return contexts;
    },
    grant() {
      answerPrompt?.();
    },
    play(tone) {
      currentTone = tone;
    },
    silence() {
      currentTone = SILENCE;
    },
  };
}

export function uninstallFakeMic(): void {
  Reflect.deleteProperty(navigator, "mediaDevices");
  vi.unstubAllGlobals();
  currentTone = SILENCE;
  contexts = [];
}
