export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

const MODEL = "openai/gpt-oss-120b";
const BACKUP_MODEL = "openai/gpt-oss-20b";
const BACKUP_TRIES = 4;

export async function callGroq(
  messages: ChatMessage[],
  options: { temperature?: number } = {}
): Promise<string> {
  const send = (model: string) =>
    fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        reasoning_effort: "low",
        include_reasoning: false, 
        temperature: options.temperature ?? 0.5,
        max_tokens: 1500,
        messages,
      }),
    });

  let res = await send(MODEL);
  // 429 = the limit is reached. 400 = the model answered in a wrong format, and a new try often works
  for (let tries = 0; tries < BACKUP_TRIES && (res.status === 400 || (res.status === 429 && tries === 0)); tries++) {
    res = await send(BACKUP_MODEL);
  }

  if (!res.ok) {
    console.error("Groq error", res.status, await res.text());
    throw new Error(res.status === 429 ? "busy" : "ai-failed");
  }

  const data = await res.json();
  return (data.choices?.[0]?.message?.content ?? "").trim();
}