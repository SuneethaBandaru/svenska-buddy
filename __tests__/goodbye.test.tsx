import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import Chat from "@/components/Chat";
import { chatStatus, isGoodbye } from "@/lib/goodbye";

jest.mock("@/app/words/actions", () => ({ saveWord: jest.fn() }));

describe("goodbye", () => {
  it("finds goodbyes from real chats", () => {
    for (const text of [
      "Tack, vi bokar dig på måndag kl 10:00. Vi ses då. Ha det bra!",
      "Bra, då bokar vi tisdag klockan 10.00. Ha en fin dag, hej!",
      "Tack för intervjun, Anna. Vi hörs snart. Ha en bra dag!",
      "Hej då!",
    ]) expect(isGoodbye(text)).toBe(true);
  });

  it("does not stop the chat in the middle", () => {
    expect(isGoodbye("Hej, du har kommit till vårdcentralen.")).toBe(false);
    expect(isGoodbye("Vi har en ledig tid på tisdag klockan 10.00. Passar det?")).toBe(false);
    expect(isGoodbye("Ha en bra dag! Behöver du något mer?")).toBe(false);
  });

  it("is open until Buddy says goodbye", () => {
    expect(chatStatus([{ role: "assistant", content: "Hej! Hur kan jag hjälpa dig?" }])).toBe("open");
  });
});

describe("Chat after goodbye (real example from testing)", () => {
  it("lets the user say goodbye once and then ends the chat", async () => {
    sessionStorage.clear();
    window.HTMLElement.prototype.scrollTo = jest.fn();
    const replies = ["Vi ses på måndag kl 10:00. Ha det bra!", "Ha det bra!"];
    global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ reply: replies.shift() }) })) as unknown as typeof fetch;
    const { container } = render(<Chat situationId="doctor" starter="Hej, hur kan jag hjälpa dig?" aiEmoji="🧑‍⚕️" />);

    await userEvent.type(screen.getByLabelText("Write your answer in Swedish"), "ja");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByText(/You can say goodbye too/)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText("Write your answer in Swedish"), "hej då");
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(await screen.findByText(/The conversation is finished/)).toBeInTheDocument();
    expect(screen.queryByLabelText("Write your answer in Swedish")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Finish and get feedback" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Start over" })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
