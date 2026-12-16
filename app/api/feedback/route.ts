import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { resolveSituation } from "@/lib/situations";
import { getLang } from "@/lib/i18n/server";
import { text } from "@/lib/i18n/text";
import { getFeedback } from "@/lib/ai/feedback";
import type { ChatMessage } from "@/lib/ai/groq";

export async function POST(request: Request) {
  const lang = await getLang();
  const t = text[lang];
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return NextResponse.json({ error: t.common.pleaseLogIn }, { status: 401 });

  const body = await request.json().catch(() => null);
  const situation = resolveSituation(String(body?.situationId ?? ""), String(body?.variantId ?? ""));
  if (!situation) return NextResponse.json({ error: t.chat.unknownSituation }, { status: 400 });

  const messages: ChatMessage[] = (Array.isArray(body?.messages) ? body.messages : [])
    .filter((m: ChatMessage) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .slice(-30)
    .map((m: ChatMessage) => ({ role: m.role, content: m.content.slice(0, 500) }));

  if (!messages.some((m) => m.role === "user")) {
    return NextResponse.json({ error: t.chat.writeBeforeFinish }, { status: 400 });
  }

  const { data: profile } = await supabase.from("profiles").select("level").eq("id", userId).single();
  const level = profile?.level ?? "beginner";

  try {
    const feedback = await getFeedback(situation, level, messages, lang);

    const { error } = await supabase.from("conversations").insert({
      user_id: userId,
      situation: situation.key,
      level,
      messages,
      feedback,
    });
    if (error) console.error("Save conversation failed:", error.message);

    return NextResponse.json({ feedback });
  } catch (e) {
    const busy = e instanceof Error && e.message === "busy";
    return NextResponse.json({ error: busy ? t.chat.busy : t.chat.feedbackFailed }, { status: busy ? 429 : 500 });
  }
}