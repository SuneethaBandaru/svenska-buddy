"use client";

import { useEffect, useRef, useState } from "react";
import Feedback from "@/components/Feedback";
import type { Feedback as FeedbackType } from "@/lib/ai/feedback";

type Message = { role: "user" | "assistant"; content: string };

type Props = { situationId: string; variantId?: string; starter: string; aiEmoji: string };

export default function Chat({ situationId, variantId, starter, aiEmoji }: Props) {
  const first: Message[] = [{ role: "assistant", content: starter }];
  const [messages, setMessages] = useState<Message[]>(first);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackType | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const hasUserMessage = messages.some((m) => m.role === "user");

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (feedback) document.getElementById("feedback-title")?.focus();
  }, [feedback]);

  async function post(url: string, body: object) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
    return data;
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading || feedback) return;

    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setError(null);
    setLoading(true);
    try {
      const data = await post("/api/chat", { situationId, variantId, messages: next });
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  async function finish() {
    setError(null);
    setLoading(true);
    try {
      const data = await post("/api/feedback", { situationId, variantId, messages });
      setFeedback(data.feedback);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function restart() {
    setMessages(first);
    setFeedback(null);
    setError(null);
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  return (
    <section aria-label="Conversation" className="min-w-0">
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <ol ref={listRef} aria-live="polite" className="h-[55vh] min-h-80 space-y-4 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <li key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <span className="sr-only">{m.role === "user" ? "You said:" : "Buddy said:"}</span>
              {m.role === "assistant" && <span aria-hidden="true" className="mr-2 mt-1 text-2xl">{aiEmoji}</span>}
              <p lang="sv"
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-lg leading-relaxed ${
                  m.role === "user" ? "rounded-br-sm bg-blue-700 text-white" : "rounded-bl-sm bg-gray-100 text-gray-900"
                }`}>
                {m.content}
              </p>
            </li>
          ))}
          {loading && !feedback && hasUserMessage && <li className="text-gray-600">Buddy is thinking…</li>}
        </ol>

        {!feedback && (
          <form onSubmit={send} className="flex gap-3 border-t border-gray-200 p-4">
            <label htmlFor="message" className="sr-only">Write your answer in Swedish</label>
            <textarea id="message" ref={inputRef} rows={2} value={input} lang="sv"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) send(e); }}
              placeholder="Skriv på svenska…" maxLength={500}
              className="flex-1 resize-none rounded-xl border border-gray-400 px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-600" />
            <button type="submit" disabled={loading || !input.trim()}
              className="rounded-xl bg-blue-700 px-6 text-lg font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:opacity-60">
              Send
            </button>
          </form>
        )}
      </div>

      {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}

      {!feedback ? (
        <button onClick={finish} disabled={loading || !hasUserMessage}
          className="mt-4 w-full rounded-xl border-2 border-green-700 bg-white py-3 text-lg font-semibold text-green-800 hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-600 disabled:border-gray-300 disabled:text-gray-500">
          {loading && hasUserMessage ? "Please wait…" : "Finish and get feedback"}
        </button>
      ) : (
        <>
          <Feedback feedback={feedback} situationId={situationId} />
          <button onClick={restart}
            className="mt-4 rounded-xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2">
            Practise again
          </button>
        </>
      )}
    </section>
  );
}