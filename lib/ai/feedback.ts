import type { Situation } from "@/lib/situations";
import { buildFeedbackPrompt } from "@/lib/ai/prompts";
import { text as appText, type Lang } from "@/lib/i18n/text";
import { callGroq, type ChatMessage } from "@/lib/ai/groq";

export type Feedback = {
  summary: string;
  goalReached: boolean;
  goodThings: string[];
  corrections: { original: string; better: string; explanation: string }[];
  newWords: { word: string; meaning: string }[];
  lang?: Lang; 
};

const text = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const normalize = (s: string) => s.toLowerCase().replace(/[\s.,!?]/g, "");

export function cleanFeedback(raw: unknown, userText: string, lang: Lang = "en"): Feedback {
  const r = (raw ?? {}) as Record<string, unknown>;
  const list = (v: unknown) => (Array.isArray(v) ? v : []);
  const lowerUser = userText.toLowerCase();

  return {
    summary: text(r.summary) || appText[lang].feedback.defaultSummary,
    goalReached: r.goalReached === true,
    goodThings: list(r.goodThings).map((g) => text(g, 150)).filter(Boolean).slice(0, 3),
    corrections: list(r.corrections)
      .map((c) => ({ original: text(c?.original), better: text(c?.better), explanation: text(c?.explanation) }))
      .filter((c) => {
        if (!c.original || !c.better) return false;
        if (normalize(c.original) === normalize(c.better)) return false;
        return lowerUser.includes(c.original.toLowerCase());
      })
      .slice(0, 5),
    newWords: list(r.newWords)
      .map((w) => ({ word: text(w?.word, 80), meaning: text(w?.meaning, 120) }))
      .filter((w) => w.word && w.meaning)
      .slice(0, 5),
  };
}

function parseJson(reply: string): unknown {
  const start = reply.indexOf("{");
  const end = reply.lastIndexOf("}");
  if (start === -1 || end === -1) return null;
  try {
    return JSON.parse(reply.slice(start, end + 1));
  } catch {
    return null;
  }
}

export async function getFeedback(situation: Situation, level: string, messages: ChatMessage[], lang: Lang = "en") {
  const chat = messages.map((m) => `${m.role === "user" ? "USER" : "ASSISTANT"}: ${m.content}`).join("\n");
  const userText = messages.filter((m) => m.role === "user").map((m) => m.content).join("\n");

  const reply = await callGroq(
    [
      { role: "system", content: buildFeedbackPrompt(situation, level, lang) },
      { role: "user", content: `Here is the chat:\n\n${chat}` },
    ],
    { temperature: 0.2 }
  );

  return { ...cleanFeedback(parseJson(reply), userText, lang), lang };
}