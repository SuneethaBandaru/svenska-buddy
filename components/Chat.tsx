"use client";

import { useEffect, useRef, useState } from "react";
import Feedback from "@/components/Feedback";
import type { Feedback as FeedbackType } from "@/lib/ai/feedback";
import { useLanguage } from "@/components/LanguageProvider";
import { chatStatus } from "@/lib/goodbye";
import { clearChat, saveChat, type Message, type SavedChat } from "@/lib/saved-chat";
import { useSpeak, useVoiceInput } from "@/lib/speech";

type Props = { situationId: string; variantId?: string; starter: string; aiEmoji: string; saved?: SavedChat | null };

export default function Chat({ situationId, variantId, starter, aiEmoji, saved }: Props) {
  const { lang, t } = useLanguage();
  const first: Message[] = [{ role: "assistant", content: starter }];
  
  const last = saved?.messages.at(-1);
  const unanswered = last?.role === "user" && !saved?.feedback ? last.content : "";
  const [messages, setMessages] = useState<Message[]>(
    saved ? (unanswered ? saved.messages.slice(0, -1) : saved.messages) : first
  );
  const [input, setInput] = useState(unanswered);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackType | null>(saved?.feedback ?? null);
  const [autoRead, setAutoRead] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const finishRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const newFeedback = useRef(false);
  const hasUserMessage = messages.some((m) => m.role === "user");

  const status = chatStatus(messages);
  const ended = status === "ended";

  const voiceOut = useSpeak();
  const voiceIn = useVoiceInput((text) => setInput(text), lang);
  const canListen = voiceOut.supported;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (feedback && newFeedback.current) document.getElementById("feedback-title")?.focus();
  }, [feedback]);

 
  useEffect(() => {
    if (ended && !loading && !feedback) finishRef.current?.focus();
  }, [ended, loading, feedback]);

  async function post(url: string, body: object) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? t.common.somethingWrong);
    return data;
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading || feedback || ended) return;
    if (voiceIn.listening) voiceIn.stop();
    voiceOut.stop();

    const next: Message[] = [...messages, { role: "user", content: text }];
    setMessages(next);
    saveChat(situationId, { variantId, messages: next, feedback: null });
    setInput("");
    setError(null);
    setLoading(true);
    try {
      const data = await post("/api/chat", { situationId, variantId, messages: next });
      const answered: Message[] = [...next, { role: "assistant", content: data.reply }];
      setMessages(answered);
      saveChat(situationId, { variantId, messages: answered, feedback: null });
      if (autoRead) voiceOut.speak(data.reply, next.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.somethingWrong);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  async function finish() {
    voiceOut.stop();
    setError(null);
    setLoading(true);
    try {
      const data = await post("/api/feedback", { situationId, variantId, messages });
      newFeedback.current = true;
      setFeedback(data.feedback);
      saveChat(situationId, { variantId, messages, feedback: data.feedback });
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.somethingWrong);
    } finally {
      setLoading(false);
    }
  }

  function restart() {
    voiceOut.stop();
    clearChat(situationId);
    setMessages(first);
    setInput("");
    setFeedback(null);
    setError(null);
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  return (
    <section aria-label={t.chat.conversation} className="min-w-0">
      {canListen && (
        <label className="mb-3 inline-flex cursor-pointer items-center gap-2 font-medium">
          <input type="checkbox" checked={autoRead} onChange={(e) => setAutoRead(e.target.checked)}
            className="h-4 w-4 accent-blue-700" />
          {t.chat.readAloud}
        </label>
      )}
      {voiceOut.noSwedishVoice && (
        <p className="mb-3 rounded-xl bg-amber-50 p-3 text-amber-900">
          {t.chat.noSwedishVoice}
        </p>
      )}

      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <ol ref={listRef} aria-live="polite" className="h-[55vh] min-h-80 space-y-4 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <li key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <span className="sr-only">{m.role === "user" ? t.chat.youSaid : t.chat.buddySaid}</span>
              {m.role === "assistant" && <span aria-hidden="true" className="mr-2 mt-1 text-2xl">{aiEmoji}</span>}
              <div className="flex max-w-[80%] flex-col items-start gap-1">
                <p lang="sv"
                  className={`rounded-2xl px-4 py-3 text-lg leading-relaxed ${
                    m.role === "user" ? "self-end rounded-br-sm bg-blue-700 text-white" : "rounded-bl-sm bg-gray-100 text-gray-900"
                  }`}>
                  {m.content}
                </p>
                {m.role === "assistant" && canListen && (
                  <button type="button"
                    onClick={() => (voiceOut.speakingId === i ? voiceOut.stop() : voiceOut.speak(m.content, i))}
                    aria-label={voiceOut.speakingId === i ? t.chat.stopLabel : t.chat.listenLabel}
                    className="rounded-lg px-2 py-1 text-sm font-medium text-blue-800 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600">
                    <span aria-hidden="true">{voiceOut.speakingId === i ? `⏹ ${t.chat.stop}` : `🔊 ${t.chat.listen}`}</span>
                  </button>
                )}
              </div>
            </li>
          ))}
          {loading && !feedback && hasUserMessage && <li className="text-gray-600">{t.chat.thinking}</li>}
        </ol>

        {!feedback && !ended && (
          <form onSubmit={send} className="flex flex-wrap gap-3 border-t border-gray-200 p-4 sm:flex-nowrap">
            <label htmlFor="message" className="sr-only">{t.chat.inputLabel}</label>
            <textarea id="message" ref={inputRef} rows={2} value={input} lang="sv"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) send(e); }}
              placeholder={voiceIn.listening ? "Lyssnar… prata nu" : "Skriv på svenska…"} maxLength={500}
              className="min-w-0 flex-1 basis-full resize-none rounded-xl border border-gray-400 px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-blue-600 sm:basis-auto" />
            {voiceIn.supported && (
              <button type="button" onClick={voiceIn.listening ? voiceIn.stop : voiceIn.start}
                disabled={loading} aria-pressed={voiceIn.listening}
                aria-label={t.chat.voiceLabel}
                className={`rounded-xl border-2 px-4 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:opacity-60 ${
                  voiceIn.listening ? "border-red-700 bg-red-50 text-red-800" : "border-blue-700 bg-white text-blue-700 hover:bg-blue-50"
                }`}>
                <span aria-hidden="true">{voiceIn.listening ? "⏹" : "🎤"}</span>
              </button>
            )}
            <button type="submit" disabled={loading || !input.trim()}
              className="rounded-xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:opacity-60">
              {t.chat.send}
            </button>
          </form>
        )}
      </div>

      <p aria-live="polite" className="sr-only">{voiceIn.listening ? t.chat.listeningStatus : ""}</p>
      {voiceIn.listening && (
        <p className="mt-3 text-gray-700">{t.chat.listeningHelp}</p>
      )}
      {voiceIn.error && <p role="alert" className="mt-3 rounded-xl bg-amber-50 p-4 text-amber-900">{voiceIn.error}</p>}
      {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}

      {!feedback ? (
        <>
          {hasUserMessage && (
            <p role="status"
              className={status === "open" ? "mt-3 text-gray-700" : "mt-3 rounded-xl bg-green-50 p-4 font-medium text-green-900"}>
              {ended ? t.chat.ended : status === "goodbye" ? t.chat.goodbyeHint : t.chat.finishHint}
            </p>
          )}
          <button ref={finishRef} onClick={finish} disabled={loading || !hasUserMessage}
            className="mt-4 w-full rounded-xl border-2 border-green-700 bg-white py-3 text-lg font-semibold text-green-800 hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-green-600 disabled:border-gray-300 disabled:text-gray-500">
            {loading && hasUserMessage ? t.chat.wait : t.chat.finish}
          </button>
          {hasUserMessage && (
            <button type="button" onClick={restart} disabled={loading}
              className="mt-3 rounded-lg px-2 py-1 font-medium text-blue-700 underline focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:text-gray-500">
              {t.chat.startOver}
            </button>
          )}
        </>
      ) : (
        <>
          <Feedback feedback={feedback} situationId={situationId} />
          <button onClick={restart}
            className="mt-4 rounded-xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2">
            {t.chat.again}
          </button>
        </>
      )}
    </section>
  );
}
