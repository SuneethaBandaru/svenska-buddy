import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { resolveSituation } from "@/lib/situations";
import { buildRolePrompt } from "@/lib/ai/prompts";
import { callGroq, type ChatMessage } from "@/lib/ai/groq";
import { cleanReply, limitToOneTurn } from "@/lib/ai/clean-reply";

const MAX_MESSAGES = 20;
const MAX_LENGTH = 500;

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId)
    return NextResponse.json({ error: "Please log in." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const situation = resolveSituation(
    String(body?.situationId ?? ""),
    String(body?.variantId ?? ""),
  );
  if (!situation)
    return NextResponse.json({ error: "Unknown situation." }, { status: 400 });

  const history: ChatMessage[] = (
    Array.isArray(body?.messages) ? body.messages : []
  )
    .filter(
      (m: ChatMessage) =>
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string",
    )
    .slice(-MAX_MESSAGES)
    .map((m: ChatMessage) => ({
      role: m.role,
      content: m.content.slice(0, MAX_LENGTH),
    }));

  if (history.length === 0 || history[history.length - 1].role !== "user") {
    return NextResponse.json(
      { error: "Please write a message." },
      { status: 400 },
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("level")
    .eq("id", userId)
    .single();
  const level = profile?.level ?? "beginner";

  try {
    const prompt: ChatMessage[] = [
      { role: "system", content: buildRolePrompt(situation, level) },
      ...history,
    ];
    let reply = limitToOneTurn(cleanReply(await callGroq(prompt)));
    if (!reply)
      reply = limitToOneTurn(
        cleanReply(await callGroq(prompt, { temperature: 0.3 })),
      );
    return NextResponse.json({
      reply: reply || "Förlåt, kan du säga det igen?",
    });
  } catch (e) {
    const busy = e instanceof Error && e.message === "busy";
    return NextResponse.json(
      {
        error: busy
          ? "The AI is busy. Please wait a moment and try again."
          : "Something went wrong. Please try again.",
      },
      { status: busy ? 429 : 500 },
    );
  }
}
