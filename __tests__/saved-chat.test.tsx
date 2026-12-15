import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import SituationPractice from "@/components/SituationPractice";
import { clearAllChats, loadChat } from "@/lib/saved-chat";

jest.mock("@/app/words/actions", () => ({ saveWord: jest.fn() }));

const feedback = { summary: "Bra jobbat med samtalet", goalReached: false, goodThings: [], corrections: [], newWords: [] };

beforeEach(() => {
  sessionStorage.clear();
  window.HTMLElement.prototype.scrollTo = jest.fn();
  global.fetch = jest.fn(async (url: string) => ({
    ok: true,
    json: async () => (url === "/api/chat" ? { reply: "Hur länge har du varit sjuk?" } : { feedback }),
  })) as unknown as typeof fetch;
});

async function sendMessage(text: string) {
  await userEvent.type(screen.getByLabelText("Write your answer in Swedish"), text);
  await userEvent.click(screen.getByRole("button", { name: "Send" }));
  await screen.findByText("Hur länge har du varit sjuk?");
}

describe("Saved chat", () => {
  it("keeps the chat and the feedback when the user leaves and comes back", async () => {
    const page = render(<SituationPractice situationId="doctor" />);
    await sendMessage("Jag har feber");
    page.unmount();

    const back = render(<SituationPractice situationId="doctor" />);
    expect(screen.getByText("Jag har feber")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Finish and get feedback" }));
    await screen.findByText(feedback.summary);
    expect(screen.getByRole("heading", { name: "Your feedback" })).toHaveFocus();
    back.unmount();

    const { container } = render(<SituationPractice situationId="doctor" />);
    expect(screen.getByText("Jag har feber")).toBeInTheDocument();
    expect(screen.getByText(feedback.summary)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it("starts a new chat after Practise again", async () => {
    const page = render(<SituationPractice situationId="doctor" />);
    await sendMessage("Jag har feber");
    await userEvent.click(screen.getByRole("button", { name: "Finish and get feedback" }));
    await userEvent.click(await screen.findByRole("button", { name: "Practise again" }));
    expect(screen.queryByText("Jag har feber")).not.toBeInTheDocument();
    page.unmount();

    render(<SituationPractice situationId="doctor" />);
    expect(screen.queryByText("Jag har feber")).not.toBeInTheDocument();
  });

  it("can start over before the feedback", async () => {
    render(<SituationPractice situationId="doctor" />);
    await sendMessage("Jag har feber");
    await userEvent.click(screen.getByRole("button", { name: "Start over" }));
    expect(screen.queryByText("Jag har feber")).not.toBeInTheDocument();
    expect(loadChat("doctor")).toBeNull();
  });

  it("remembers the chosen job, and a new job starts a new chat", async () => {
    const page = render(<SituationPractice situationId="job-interview" />);
    const jobs = screen.getAllByRole("radio");
    await userEvent.click(jobs[2]);
    await sendMessage("Hej, jag heter Anna");
    page.unmount();

    render(<SituationPractice situationId="job-interview" />);
    expect(screen.getAllByRole("radio")[2]).toBeChecked();
    expect(screen.getByText("Hej, jag heter Anna")).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole("radio")[0]);
    expect(screen.queryByText("Hej, jag heter Anna")).not.toBeInTheDocument();
    expect(loadChat("job-interview")).toBeNull();
  });

  it("puts an unanswered message back in the text box", async () => {
    global.fetch = jest.fn(() => new Promise(() => {})) as unknown as typeof fetch;
    const page = render(<SituationPractice situationId="doctor" />);
    await userEvent.type(screen.getByLabelText("Write your answer in Swedish"), "Jag har feber");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    page.unmount();

    render(<SituationPractice situationId="doctor" />);
    expect(screen.getByLabelText("Write your answer in Swedish")).toHaveValue("Jag har feber");
  });

  it("removes all chats, as at log out, and ignores broken data", async () => {
    render(<SituationPractice situationId="doctor" />);
    await sendMessage("Jag har feber");
    await waitFor(() => expect(loadChat("doctor")).not.toBeNull());
    clearAllChats();
    expect(loadChat("doctor")).toBeNull();
    sessionStorage.setItem("svenska-buddy-chat:doctor", "{broken");
    expect(loadChat("doctor")).toBeNull();
  });
});
