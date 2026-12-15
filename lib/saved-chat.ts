import type { Feedback } from "@/lib/ai/feedback";

export type Message = { role: "user" | "assistant"; content: string };
export type SavedChat = { variantId?: string; messages: Message[]; feedback: Feedback | null };

const PREFIX = "svenska-buddy-chat:";

export function saveChat(situationId: string, chat: SavedChat) {
  try {
    sessionStorage.setItem(PREFIX + situationId, JSON.stringify(chat));
  } catch {
   
  }
}

export function loadChat(situationId: string): SavedChat | null {
  try {
    const chat = JSON.parse(sessionStorage.getItem(PREFIX + situationId) ?? "null");
    return Array.isArray(chat?.messages) && chat.messages.length > 0 ? chat : null;
  } catch {
    return null;
  }
}

export function clearChat(situationId: string) {
  try {
    sessionStorage.removeItem(PREFIX + situationId);
  } catch {}
}

export function clearAllChats() {
  try {
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => sessionStorage.removeItem(key));
  } catch {}
}
