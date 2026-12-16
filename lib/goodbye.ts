import type { Message } from "@/lib/saved-chat";

const GOODBYE = /hej då|ha det (?:så )?bra|ha en (?:riktigt )?(?:bra|fin|trevlig|skön) (?:dag|kväll|helg)|välkommen åter|vi hörs/i;

export function isGoodbye(text: string) {
  return GOODBYE.test(text) && !text.includes("?");
}

export function chatStatus(messages: Message[]): "open" | "goodbye" | "ended" {
  if (messages.at(-1)?.role !== "assistant") return "open";
  const [before, last] = messages.filter((m) => m.role === "assistant").slice(-2);
  if (!last || !isGoodbye(last.content)) return "open";
  return isGoodbye(before.content) ? "ended" : "goodbye";
}
