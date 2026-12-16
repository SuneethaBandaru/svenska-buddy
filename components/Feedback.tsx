"use client";

import { useState } from "react";
import type { Feedback as FeedbackType } from "@/lib/ai/feedback";
import { saveWord } from "@/app/words/actions";
import { useLanguage } from "@/components/LanguageProvider";

export default function Feedback({ feedback, situationId }: { feedback: FeedbackType; situationId: string }) {
  const { t } = useLanguage();
  const [saved, setSaved] = useState<Record<string, string>>({});
  const [announce, setAnnounce] = useState("");

  async function handleSave(word: string, meaning: string) {
    const res = await saveWord(word, meaning, situationId);
    const msg = res.ok ? t.feedback.saved : res.message;
    setSaved((s) => ({ ...s, [word]: msg }));
    setAnnounce(res.ok ? t.feedback.savedToBank(word) : msg);
  }

  return (
    <section aria-labelledby="feedback-title" className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 text-gray-900 shadow-sm">
      <h2 id="feedback-title" tabIndex={-1} className="text-2xl font-bold focus:outline-none">{t.feedback.title}</h2>
      <p lang={feedback.lang} className="mt-2 text-lg">{feedback.summary}</p>
      <p className={`mt-3 inline-block rounded-full px-4 py-1 font-semibold ${feedback.goalReached ? "bg-green-100 text-green-900" : "bg-amber-100 text-amber-900"}`}>
        <span aria-hidden="true">🎯 </span>{feedback.goalReached ? t.feedback.goalReached : t.feedback.goalNotReached}
      </p>

      {feedback.goodThings.length > 0 && (
        <div className="mt-5">
          <h3 className="text-lg font-semibold">{t.feedback.goodThings}</h3>
          <ul lang={feedback.lang} className="mt-1 ml-6 list-disc space-y-1">{feedback.goodThings.map((g) => <li key={g}>{g}</li>)}</ul>
        </div>
      )}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="text-lg font-semibold">{t.feedback.corrections}</h3>
          {feedback.corrections.length === 0 ? (
            <p className="mt-2 rounded-xl bg-green-50 p-4">{t.feedback.noMistakes} <span lang="sv">Bra jobbat!</span> <span aria-hidden="true">🎉</span></p>
          ) : (
            <ul className="mt-2 space-y-3">
              {feedback.corrections.map((c) => (
                <li key={c.original} className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <p><span className="sr-only">{t.feedback.youWrote} </span><del lang="sv" className="text-red-700">{c.original}</del></p>
                  <p className="mt-1"><span className="sr-only">{t.feedback.better} </span><ins lang="sv" className="text-lg font-semibold text-green-800 no-underline">{c.better}</ins></p>
                  <p lang={feedback.lang} className="mt-1 text-gray-700">{c.explanation}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-lg font-semibold">{t.feedback.newWords}</h3>
          {feedback.newWords.length === 0 ? (
            <p className="mt-2 text-gray-700">{t.feedback.noNewWords}</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {feedback.newWords.map((w) => (
                <li key={w.word} className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
                  <span>
                    <span lang="sv" className="block font-semibold text-gray-900">{w.word}</span>
                    <span lang="en" className="text-gray-700">{w.meaning}</span>
                  </span>
                  <button onClick={() => handleSave(w.word, w.meaning)} disabled={!!saved[w.word]}
                    aria-label={saved[w.word] ? t.feedback.wordSaved(w.word) : t.feedback.saveWord(w.word)}
                    className="shrink-0 rounded-lg border-2 border-blue-700 bg-white px-4 py-1.5 font-semibold text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:border-green-700 disabled:text-green-800">
                    {saved[w.word] ?? t.feedback.save}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <p aria-live="polite" className="sr-only">{announce}</p>
    </section>
  );
}