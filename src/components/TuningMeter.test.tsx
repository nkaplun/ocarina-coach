import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TuningMeter } from "@/components/TuningMeter";

describe("F3 AC3 flat / in tune / sharp meter (S1-8 AC2)", () => {
  it("is a meter from -50 to +50 cents showing the rounded reading", () => {
    render(<TuningMeter cents={23.4} status="sharp" />);
    const meter = screen.getByRole("meter", { name: "Tuning" });
    expect(meter).toHaveAttribute("aria-valuemin", "-50");
    expect(meter).toHaveAttribute("aria-valuemax", "50");
    expect(meter).toHaveAttribute("aria-valuenow", "23");
    expect(meter).toHaveAttribute("aria-valuetext", "Sharp (+23 cents)");
    expect(screen.getByText("Sharp (+23 cents)")).toBeInTheDocument();
  });

  it("says flat and in tune in words, not only by position", () => {
    const { rerender } = render(<TuningMeter cents={-31} status="flat" />);
    expect(screen.getByText("Flat (-31 cents)")).toBeInTheDocument();
    rerender(<TuningMeter cents={-4.2} status="in tune" />);
    expect(screen.getByText("In tune (-4 cents)")).toBeInTheDocument();
    rerender(<TuningMeter cents={0} status="in tune" />);
    expect(screen.getByText("In tune (0 cents)")).toBeInTheDocument();
  });

  it.each([
    [-50, "0%"],
    [0, "50%"],
    [25, "75%"],
    [50, "100%"],
  ])("puts the needle for %s cents at %s", (cents, left) => {
    const { container } = render(<TuningMeter cents={cents} status="sharp" />);
    const needle = container.querySelector<HTMLElement>("[data-needle]");
    expect(needle?.style.left).toBe(left);
  });

  it("shows no reading before a note is heard", () => {
    const { container } = render(<TuningMeter cents={null} status={null} />);
    expect(screen.getByRole("meter", { name: "Tuning" })).toHaveAttribute(
      "aria-valuetext",
      "No note",
    );
    expect(container.querySelector("[data-needle]")).toBeNull();
  });
});
