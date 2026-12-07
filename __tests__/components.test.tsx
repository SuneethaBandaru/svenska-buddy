import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import Feedback from "@/components/Feedback";
import WordList from "@/components/WordList";
import LevelPicker from "@/components/LevelPicker";
import { groupWordsBySituation } from "@/lib/words";
import { saveWord, deleteWord } from "@/app/words/actions";
import { setLevel } from "@/app/profile/actions";

// Server actions talk to Supabase, so we replace them with fakes in tests
jest.mock("@/app/words/actions", () => ({
  saveWord: jest.fn(async () => ({ ok: true, message: "Saved" })),
  deleteWord: jest.fn(async () => ({ ok: true, message: "Removed" })),
}));
jest.mock("@/app/profile/actions", () => ({
  setLevel: jest.fn(async () => ({ ok: true, message: "Saved" })),
}));

const feedback = {
  summary: "Bra jobbat! You explained your problem clearly.",
  goalReached: true,
  goodThings: ["You greeted the nurse"],
  corrections: [{ original: "ont i huvud", better: "ont i huvudet", explanation: "Use the definite form." }],
  newWords: [{ word: "feber", meaning: "fever" }],
};

beforeEach(() => jest.clearAllMocks());

describe("Feedback", () => {
  it("shows the feedback and has no accessibility problems", async () => {
    const { container } = render(<Feedback feedback={feedback} situationId="doctor" />);
    expect(screen.getByRole("heading", { name: "Your feedback" })).toBeInTheDocument();
    expect(screen.getByText("You reached the goal!")).toBeInTheDocument();
    expect(screen.getByText("ont i huvudet")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("saves a new word and tells screen reader users", async () => {
    render(<Feedback feedback={feedback} situationId="doctor" />);
    await userEvent.click(screen.getByRole("button", { name: "Save feber to word bank" }));

    expect(saveWord).toHaveBeenCalledWith("feber", "fever", "doctor");
    expect(await screen.findByRole("button", { name: "feber saved" })).toBeDisabled();
    expect(screen.getByText("feber saved to your word bank")).toBeInTheDocument();
  });

  it("shows a friendly message when there are no mistakes", () => {
    render(<Feedback feedback={{ ...feedback, corrections: [] }} situationId="doctor" />);
    expect(screen.getByText(/No mistakes found/)).toBeInTheDocument();
  });
});

describe("WordList", () => {
  const groups = groupWordsBySituation([
    { word: "feber", meaning: "fever", situation: "doctor" },
    { word: "recept", meaning: "prescription", situation: "pharmacy" },
  ]);

  it("lists words by situation without accessibility problems", async () => {
    const { container } = render(<WordList groups={groups} />);
    expect(screen.getByRole("heading", { name: /At the doctor/ })).toBeInTheDocument();
    expect(screen.getByText("2 words")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("filters words when the user searches", async () => {
    render(<WordList groups={groups} />);
    await userEvent.type(screen.getByLabelText("Search your words"), "prescr");
    expect(screen.queryByText("feber")).not.toBeInTheDocument();
    expect(screen.getByText("recept")).toBeInTheDocument();
  });

  it("removes a word", async () => {
    render(<WordList groups={groups} />);
    await userEvent.click(screen.getByRole("button", { name: "Remove feber from word bank" }));
    expect(deleteWord).toHaveBeenCalledWith("feber");
    await waitFor(() => expect(screen.queryByText("feber")).not.toBeInTheDocument());
  });
});

describe("LevelPicker", () => {
  it("can be used with the keyboard and saves the level", async () => {
    const { container } = render(<LevelPicker initial="beginner" />);
    expect(screen.getByRole("radio", { name: /Beginner/ })).toBeChecked();

    await userEvent.click(screen.getByRole("radio", { name: /Intermediate/ }));
    expect(setLevel).toHaveBeenCalledWith("intermediate");
    expect(await screen.findByText("Level saved: Intermediate")).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("goes back to the old level if saving fails", async () => {
    (setLevel as jest.Mock).mockResolvedValueOnce({ ok: false, message: "Could not save your level. Please try again." });
    render(<LevelPicker initial="beginner" />);
    await userEvent.click(screen.getByRole("radio", { name: /Intermediate/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save your level");
    expect(screen.getByRole("radio", { name: /Beginner/ })).toBeChecked();
  });
});
