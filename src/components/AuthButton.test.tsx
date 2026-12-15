import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthButton } from "@/components/AuthButton";

const noop = async () => {};

describe("S1-2 AC1 signed-out user sees a Sign in button", () => {
  it("shows a Sign in button when signed out", () => {
    render(<AuthButton user={null} signInAction={noop} signOutAction={noop} />);
    expect(
      screen.getByRole("button", { name: "Sign in with GitHub" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Sign out" }),
    ).not.toBeInTheDocument();
  });

  it("shows the user's name and a Sign out button when signed in", () => {
    render(
      <AuthButton
        user={{ name: "Ada" }}
        signInAction={noop}
        signOutAction={noop}
      />,
    );
    expect(screen.getByText("Ada")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign out" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Sign in/ }),
    ).not.toBeInTheDocument();
  });

  it("falls back to a generic label when the user has no name", () => {
    render(
      <AuthButton
        user={{ name: null }}
        signInAction={noop}
        signOutAction={noop}
      />,
    );
    expect(screen.getByText("Signed in")).toBeInTheDocument();
  });
});
