import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HomeView } from "@/components/HomeView";

describe("#24 AC1 home page says what the app does", () => {
  it("has the app name and a short description", () => {
    render(<HomeView user={null} />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Ocarina Coach" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/which holes to cover/)).toBeInTheDocument();
    expect(screen.getByText(/in tune/)).toBeInTheDocument();
  });

  it("has no starter-template text", () => {
    const { container } = render(<HomeView user={null} />);
    expect(container.textContent).not.toMatch(
      /page\.tsx|Templates|Next\.js|Vercel/,
    );
  });
});

describe("#24 AC2 links for each kind of visitor", () => {
  it("links everyone to the fingering chart", () => {
    render(<HomeView user={null} />);
    expect(
      screen.getByRole("link", { name: /fingering chart/i }),
    ).toHaveAttribute("href", "/chart");
  });

  it("links everyone to live practice (#24 AC2, after #41)", () => {
    render(<HomeView user={null} />);
    expect(
      screen.getByRole("link", { name: /practice with your microphone/i }),
    ).toHaveAttribute("href", "/practice");
  });

  it("asks signed-out visitors to sign in to save progress", () => {
    render(<HomeView user={null} />);
    expect(screen.getByText(/Sign in with GitHub/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /progress/i })).toBeNull();
  });

  it("links a learner to their progress", () => {
    render(<HomeView user={{ name: "Ada", role: "LEARNER" }} />);
    expect(
      screen.getByRole("link", { name: /your progress/i }),
    ).toHaveAttribute("href", "/progress");
    expect(screen.queryByRole("link", { name: /teacher/i })).toBeNull();
  });

  it("links a teacher to the teacher dashboard", () => {
    render(<HomeView user={{ name: "Bo", role: "TEACHER" }} />);
    expect(
      screen.getByRole("link", { name: /teacher dashboard/i }),
    ).toHaveAttribute("href", "/teacher");
  });

  it("sends a signed-in user without a role to pick one", () => {
    render(<HomeView user={{ name: "Cy", role: null }} />);
    expect(screen.getByRole("link", { name: /choose/i })).toHaveAttribute(
      "href",
      "/choose-role",
    );
  });
});
