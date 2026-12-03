"use client";

import { useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };

export default function Chat({ situationId, starter }: { situationId: string; starter: string }) {
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", content: starter }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ situationId, messages: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  return (
    <section aria-label="Conversation" className="mt-6">
      <ol aria-live="polite" className="space-y-3 rounded-xl border border-gray-300 p-4">
        {messages.map((m, i) => (
          <li key={i} className={m.role === "user" ? "text-right" : "text-left"}>
            <span className="sr-only">{m.role === "user" ? "You said:" : "Buddy said:"}</span>
            <p lang="sv"
              className={`inline-block max-w-[85%] rounded-2xl px-4 py-2 ${
                m.role === "user" ? "bg-blue-700 text-white" : "bg-gray-100 text-gray-900"
              }`}>
              {m.content}
            </p>
          </li>
        ))}
        {loading && <li className="text-gray-600">Buddy is writing…</li>}
      </ol>

      {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}

      <form onSubmit={send} className="mt-4 flex gap-2">
        <label htmlFor="message" className="sr-only">Write your answer in Swedish</label>
        <textarea id="message" ref={inputRef} rows={2} value={input} lang="sv"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) send(e); }}
          placeholder="Skriv på svenska…" maxLength={500}
          className="flex-1 rounded-lg border border-gray-400 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600" />
        <button type="submit" disabled={loading || !input.trim()}
          className="rounded-lg bg-blue-700 px-5 font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:opacity-60">
          Send
        </button>
      </form>
    </section>
  );
}