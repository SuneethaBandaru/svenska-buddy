import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import Chat from "@/components/Chat";
import ListenFirst from "@/components/ListenFirst";
import { situations } from "@/lib/situations";
import { pickSwedishVoice, voiceErrorMessage } from "@/lib/speech";

jest.mock("@/app/words/actions", () => ({ saveWord: jest.fn() }));


const speak = jest.fn();
const cancel = jest.fn();
let voices: { lang: string; name: string }[] = [];

class FakeUtterance {
  text: string;
  lang = "";
  rate = 1;
  voice: unknown = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(text: string) {
    this.text = text;
  }
}

type FakeRec = {
  lang: string;
  onresult: ((e: unknown) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: unknown) => void) | null;
};
let lastRecognition: FakeRec | null = null;
class FakeRecognition {
  lang = "";
  interimResults = false;
  continuous = false;
  onresult: ((e: unknown) => void) | null = null;
  onerror: ((e: unknown) => void) | null = null;
  onend: (() => void) | null = null;
  constructor() {
    lastRecognition = this as FakeRec;
  }
  start = jest.fn();
  stop = jest.fn(() => this.onend?.());
  abort = jest.fn();
}

beforeEach(() => {
  jest.clearAllMocks();
  lastRecognition = null;
  voices = [{ lang: "sv-SE", name: "Microsoft Sofie Online (Natural) - Swedish (Sweden)" }];
  Object.assign(window, {
    speechSynthesis: { speak, cancel, getVoices: () => voices, addEventListener: jest.fn(), removeEventListener: jest.fn() },
    SpeechSynthesisUtterance: FakeUtterance,
    webkitSpeechRecognition: FakeRecognition,
  });
  window.HTMLElement.prototype.scrollTo = jest.fn();
});

describe("speech helpers", () => {
  it("prefers a Swedish (Sweden) voice", () => {
    const voices = [
      { lang: "en-US", name: "English" },
      { lang: "sv-FI", name: "Finland Swedish" },
      { lang: "sv-SE", name: "Alva" },
    ] as SpeechSynthesisVoice[];
    expect(pickSwedishVoice(voices)?.name).toBe("Alva");
    expect(pickSwedishVoice([{ lang: "en-GB" } as SpeechSynthesisVoice])).toBeNull();
  });

  it("prefers natural / online voices because they sound better", () => {
    const list = [
      { lang: "sv-SE", name: "Microsoft Bengt - Swedish" },
      { lang: "sv-SE", name: "Microsoft Mattias Online (Natural) - Swedish (Sweden)" },
      { lang: "sv-SE", name: "Google svenska" },
    ] as SpeechSynthesisVoice[];
    expect(pickSwedishVoice(list)?.name).toMatch(/Natural/);
  });

  it("gives clear messages when the microphone does not work", () => {
    expect(voiceErrorMessage("not-allowed")).toMatch(/not allowed to use the microphone/);
    expect(voiceErrorMessage("no-speech")).toMatch(/did not hear anything/);
  });
});

describe("Chat with speech", () => {
  const props = { situationId: "doctor", starter: "Hej, hur kan jag hjälpa dig?", aiEmoji: "🧑‍⚕️" };

  it("reads Buddy's message out loud in Swedish", async () => {
    render(<Chat {...props} />);
    await userEvent.click(await screen.findByRole("button", { name: "Listen to this message" }));

    expect(speak).toHaveBeenCalledTimes(1);
    const utterance = speak.mock.calls[0][0] as FakeUtterance;
    expect(utterance.text).toBe(props.starter);
    expect(utterance.lang).toBe("sv-SE");
    expect((utterance.voice as { name: string }).name).toMatch(/Sofie/);
    expect(screen.getByRole("button", { name: "Stop reading" })).toBeInTheDocument();
    expect(screen.queryByText(/No Swedish voice was found/)).not.toBeInTheDocument();
  });

  it("still plays audio and suggests Edge when there is no Swedish voice", async () => {
    voices = [{ lang: "en-US", name: "Microsoft David" }];
    render(<Chat {...props} />);
    await userEvent.click(await screen.findByRole("button", { name: "Listen to this message" }));
    const utterance = speak.mock.calls[0][0] as FakeUtterance;
    expect(utterance.lang).toBe("sv-SE");
    expect(utterance.voice).toBeNull(); // the browser picks a voice for sv-SE
    expect(screen.getByText(/No Swedish voice was found/)).toHaveTextContent("Microsoft Edge");
  });

  it("puts what the user says into the text box so they can check it", async () => {
    render(<Chat {...props} />);
    await userEvent.click(screen.getByRole("button", { name: "Answer with your voice" }));
    expect(lastRecognition?.lang).toBe("sv-SE");
    expect(screen.getByRole("button", { name: "Answer with your voice" })).toHaveAttribute("aria-pressed", "true");

    act(() => {
      lastRecognition?.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: "Jag har feber" } }] });
    });
    expect(screen.getByLabelText("Write your answer in Swedish")).toHaveValue("Jag har feber");
  });

  it("shows a message if the microphone is blocked", async () => {
    render(<Chat {...props} />);
    await userEvent.click(screen.getByRole("button", { name: "Answer with your voice" }));
    act(() => lastRecognition?.onerror?.({ error: "not-allowed" }));
    expect(screen.getByRole("alert")).toHaveTextContent("not allowed to use the microphone");
  });

  it("has no accessibility problems", async () => {
    const { container } = render(<Chat {...props} />);
    await screen.findByRole("button", { name: "Listen to this message" });
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("Listen first links", () => {
  it("every situation has listening links to https pages", () => {
    for (const s of situations) {
      expect(s.listen?.length).toBeGreaterThan(0);
      s.listen!.forEach((l) => expect(l.url).toMatch(/^https:\/\//));
    }
  });

  it("opens links safely in a new tab and tells screen reader users", async () => {
    const links = situations[0].listen!;
    const { container } = render(<ListenFirst links={links} />);
    const link = screen.getByRole("link", { name: /Boka tid på vårdcentralen/ });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAccessibleName(/opens in a new tab/);
    expect(await axe(container)).toHaveNoViolations();
  });
});
