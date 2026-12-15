import { render, screen, within } from "@testing-library/react";
import { axe } from "jest-axe";
import Footer from "@/components/Footer";
import HeroBurst from "@/components/HeroBurst";
import Feedback from "@/components/Feedback";
import Fireworks from "@/components/Fireworks";

jest.mock("@/app/words/actions", () => ({ saveWord: jest.fn() }));

describe("Footer", () => {
  it("has link groups for practice, learning, about and help", () => {
    render(<Footer />);
    for (const name of ["Practise", "Your learning", "About", "Helpful in Sweden"]) {
      expect(screen.getByRole("navigation", { name })).toBeInTheDocument();
    }
    const practise = screen.getByRole("navigation", { name: "Practise" });
    expect(within(practise).getByRole("link", { name: "At the doctor" })).toHaveAttribute("href", "/practice/doctor");
  });

  it("opens outside links safely in a new tab", () => {
    render(<Footer />);
    const github = screen.getByRole("link", { name: /GitHub/ });
    expect(github).toHaveAttribute("target", "_blank");
    expect(github).toHaveAttribute("rel", "noopener noreferrer");
    expect(github).toHaveAccessibleName(/opens in a new tab/);
  });

  it("shows the Swedish goodbye line and copyright, without accessibility problems", async () => {
    const { container } = render(<Footer />);
    expect(screen.getByText(/Lycka till med din svenska!/)).toHaveAttribute("lang", "sv");
    expect(screen.getByText(/Graduation project by Suneetha Siddabathuni/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("Hero animation", () => {
  it("hides the floating words from screen readers", () => {
    render(<HeroBurst />);
    expect(screen.getByTestId("hero-burst")).toHaveAttribute("aria-hidden", "true");
  });

  it("draws fireworks on a canvas that screen readers skip", () => {
    const getContext = jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(<Fireworks />);
    expect(screen.getByTestId("fireworks")).toHaveAttribute("aria-hidden", "true");
    getContext.mockRestore();
  });
});

describe("Celebration", () => {
  const base = { summary: "Bra!", goodThings: [], corrections: [], newWords: [] };

  it("shows confetti when the goal is reached", () => {
    render(<Feedback feedback={{ ...base, goalReached: true }} situationId="doctor" />);
    expect(screen.getByTestId("celebration")).toHaveAttribute("aria-hidden", "true");
  });

  it("shows no confetti when the goal is not reached", () => {
    render(<Feedback feedback={{ ...base, goalReached: false }} situationId="doctor" />);
    expect(screen.queryByTestId("celebration")).not.toBeInTheDocument();
  });
});
