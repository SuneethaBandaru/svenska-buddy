export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export async function callGroq(
  messages: ChatMessage[],
  options: { temperature?: number } = {}
): Promise<string> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      reasoning_effort: "low",
      include_reasoning: false, // keep the model's thinking out of the answer
      temperature: options.temperature ?? 0.5,
      max_tokens: 1500,
      messages,
    }),
  });

  if (!res.ok) {
    console.error("Groq error", res.status, await res.text());
    throw new Error(res.status === 429 ? "busy" : "ai-failed");
  }

  const data = await res.json();
  return (data.choices?.[0]?.message?.content ?? "").trim();
}