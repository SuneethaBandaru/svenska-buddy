import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import Footer from "@/components/Footer";
import Feedback from "@/components/Feedback";
import LanguageProvider from "@/components/LanguageProvider";
import LanguageSwitch from "@/components/LanguageSwitch";
import SituationPractice from "@/components/SituationPractice";
import { buildFeedbackPrompt, buildRolePrompt } from "@/lib/ai/prompts";
import { cleanFeedback } from "@/lib/ai/feedback";
import { situationText, swedishSituations } from "@/lib/i18n/situations";
import { isLang, text } from "@/lib/i18n/text";
import { formatDate, summarizeProgress } from "@/lib/progress";
import { resolveSituation, situations } from "@/lib/situations";

jest.mock("@/app/words/actions", () => ({ saveWord: jest.fn() }));
jest.mock("@/app/language/actions", () => ({ setLanguage: jest.fn() }));

beforeEach(() => {
  sessionStorage.clear();
  window.HTMLElement.prototype.scrollTo = jest.fn();
});

describe("Swedish text", () => {
  it("only accepts English and Swedish", () => {
    expect(isLang("sv")).toBe(true);
    expect(isLang("de")).toBe(false);
  });

  it("has Swedish text for every situation, job and reason", () => {
    for (const s of situations) {
      const sv = swedishSituations[s.id];
      expect(sv.title).toBeTruthy();
      expect(Object.keys(sv.variants ?? {})).toEqual((s.variants ?? []).map((v) => v.id));
      for (const v of s.variants ?? []) {
       
        expect(!!sv.variants![v.id].userGoal).toBe(!!v.userGoal);
      }
    }
    expect(situationText("job-interview", "cafe", "sv")?.variantLabel).toBe("Kafébiträde");
    expect(situationText("job-interview", "cafe", "en")?.variantLabel).toBe("Café worker");
  });

  it("shows progress and dates in Swedish", () => {
    const summary = summarizeProgress([{ situation: "doctor", created_at: "2026-12-07T12:00:00Z" }], "sv");
    expect(summary.recent[0].title).toBe("Hos läkaren");
    expect(formatDate("2026-12-07T12:00:00Z", "sv")).toMatch(/7 dec/);
  });
});

describe("AI feedback language", () => {
  const doctor = resolveSituation("doctor")!;

  it("asks for feedback in the language of the app, but keeps word meanings in English", () => {
    expect(buildFeedbackPrompt(doctor, "beginner", "sv")).toContain("easy Swedish");
    expect(buildFeedbackPrompt(doctor, "beginner", "sv")).toContain('"meaning": "English meaning"');
    expect(buildFeedbackPrompt(doctor, "beginner", "en")).toContain("simple English");
  });

  it("uses a Swedish default message when the AI answer is broken", () => {
    expect(cleanFeedback(null, "", "sv").summary).toBe(text.sv.feedback.defaultSummary);
  });

  it("always chats in Swedish", () => {
    expect(buildRolePrompt(doctor, "beginner")).toContain("Always reply in Swedish only.");
  });
});

describe("Pages in Swedish", () => {
  it("shows the practice page in Swedish without accessibility problems", async () => {
    const { container } = render(
      <LanguageProvider lang="sv"><SituationPractice situationId="pharmacy" /></LanguageProvider>
    );
    expect(screen.getByRole("heading", { name: /På apoteket/ })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Varför är du på apoteket?" })).toBeInTheDocument();
    expect(screen.getByLabelText("Skriv ditt svar på svenska")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Avsluta och få feedback" })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("keeps the chat when the user changes language", async () => {
    global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ reply: "Hur länge?" }) })) as unknown as typeof fetch;
    const page = (lang: "en" | "sv") => (
      <LanguageProvider lang={lang}><SituationPractice situationId="doctor" /></LanguageProvider>
    );
    const { rerender } = render(page("en"));
    await userEvent.type(screen.getByLabelText("Write your answer in Swedish"), "Jag har feber");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    await screen.findByText("Hur länge?");

    rerender(page("sv"));
    expect(screen.getByText("Jag har feber")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Skicka" })).toBeInTheDocument();
  });

  it("marks which language the feedback is written in", () => {
    const feedback = { summary: "Well done", goalReached: false, goodThings: [], corrections: [], newWords: [], lang: "en" as const };
    render(<LanguageProvider lang="sv"><Feedback feedback={feedback} situationId="doctor" /></LanguageProvider>);
    expect(screen.getByRole("heading", { name: "Din feedback" })).toBeInTheDocument();
    expect(screen.getByText("Well done")).toHaveAttribute("lang", "en");
  });

  it("shows the footer in Swedish", () => {
    render(<Footer lang="sv" />);
    expect(screen.getByRole("link", { name: "Hos läkaren" })).toHaveAttribute("href", "/practice/doctor");
  });
});

describe("LanguageSwitch", () => {
  it("offers the other language, written in that language", async () => {
    const { container, rerender } = render(<LanguageSwitch lang="en" />);
    expect(screen.getByRole("button", { name: "SV Svenska" })).toHaveAttribute("lang", "sv");
    expect(screen.getByRole("button")).toHaveAttribute("translate", "no");
    rerender(<LanguageSwitch lang="sv" />);
    expect(screen.getByRole("button", { name: "EN English" })).toHaveAttribute("lang", "en");
    expect(await axe(container)).toHaveNoViolations();
  });
});
