import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RolePicker } from "@/components/RolePicker";

const noop = async () => {};

describe("S1-2 AC2 first sign-in asks the user to pick learner or teacher", () => {
  it("offers a learner and a teacher choice", () => {
    render(<RolePicker chooseAction={noop} />);
    expect(
      screen.getByRole("heading", { name: "How will you use Ocarina Coach?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /I'm a learner/ }),
    ).toHaveAttribute("value", "LEARNER");
    expect(
      screen.getByRole("button", { name: /I'm a teacher/ }),
    ).toHaveAttribute("value", "TEACHER");
  });

  it("submits the choice as a field named role", () => {
    render(<RolePicker chooseAction={noop} />);
    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveAttribute("name", "role");
      expect(button).toHaveAttribute("type", "submit");
    }
  });
});
