import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FingeringPanel } from "@/components/FingeringPanel";
import { NOTE_PICKER_ID } from "@/components/NotePicker";

describe("F1 AC5 panel shows message for out-of-range note", () => {
  it("shows the chart and note heading for a valid note", () => {
    render(<FingeringPanel noteText="Bb4" />);
    expect(
      screen.getByRole("heading", { name: "A#4 / Bb4" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /^A#4 \/ Bb4 fingering/ }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows C5 when no note is given", () => {
    render(<FingeringPanel />);
    expect(
      screen.getByRole("img", { name: /^C5 fingering/ }),
    ).toBeInTheDocument();
  });

  it("explains an out-of-range note and draws nothing", () => {
    render(<FingeringPanel noteText="G6" />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "G6 is outside the Alto C range (A4 to F6).",
    );
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("explains text that isn't a note, without running it as markup", () => {
    render(<FingeringPanel noteText="<b>H2</b>" />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      /"<b>H2<\/b>" is not a note name/,
    );
    expect(document.querySelector("b")).toBeNull();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});

describe("F1 AC6 panel shows the target pitch in Hz", () => {
  it.each([
    ["A4", "440.0 Hz"],
    ["Bb4", "466.2 Hz"],
    ["C5", "523.3 Hz"],
  ])("shows %s as %s", (noteText, hzText) => {
    render(<FingeringPanel noteText={noteText} />);
    expect(screen.getByText(hzText)).toBeInTheDocument();
  });

  it.each(["G6", "H2"])("shows no pitch for %s, only the alert", (noteText) => {
    render(<FingeringPanel noteText={noteText} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText(/Hz/)).not.toBeInTheDocument();
  });
});

describe("F1 AC5 (#9) invalid-note message suggests a next step", () => {
  it.each([
    ["G4", "A4"],
    ["G#4", "A4"],
    ["C4", "A4"],
    ["F#6", "F6"],
    ["G6", "F6"],
    ["C7", "F6"],
  ])(
    "%s keeps its message and links to the nearest playable note, %s",
    (noteText, nearest) => {
      render(<FingeringPanel noteText={noteText} />);
      expect(screen.getByRole("alert").textContent).toBe(
        `${noteText} is outside the Alto C range (A4 to F6).`,
      );
      const links = screen.getAllByRole("link");
      expect(links).toHaveLength(1);
      expect(links[0]).toHaveAccessibleName(`Try ${nearest}`);
      expect(links[0]).toHaveAttribute("href", `/chart?note=${nearest}`);
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      expect(screen.queryByText(/Hz/)).not.toBeInTheDocument();
    },
  );

  it("keeps the not-a-note message and points to the note list", () => {
    render(<FingeringPanel noteText="banana" />);
    expect(screen.getByRole("alert").textContent).toBe(
      '"banana" is not a note name. Use a letter A to G, an optional # or b, and an octave, like C5 or Bb4.',
    );
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("Pick a note from the list");
    expect(links[0]).toHaveAttribute("href", `#${NOTE_PICKER_ID}`);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByText(/Hz/)).not.toBeInTheDocument();
  });

  it.each(["G4", "banana"])(
    "doesn't say where the picker is for %s (#7 may move it)",
    (noteText) => {
      render(<FingeringPanel noteText={noteText} />);
      expect(document.body).not.toHaveTextContent(/above|below/i);
    },
  );

  it("shows no suggestion for a valid note", () => {
    render(<FingeringPanel noteText="C5" />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
