"use client";

import { useState, useTransition } from "react";
import { deleteWord } from "@/app/words/actions";
import { useLanguage } from "@/components/LanguageProvider";
import type { WordGroup } from "@/lib/words";

export default function WordList({ groups }: { groups: WordGroup[] }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [removed, setRemoved] = useState<string[]>([]);
  const [announce, setAnnounce] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const q = query.trim().toLowerCase();
  const visible = groups
    .map((g) => ({
      ...g,
      words: g.words.filter(
        (w) =>
          !removed.includes(w.word) &&
          (!q || w.word.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q))
      ),
    }))
    .filter((g) => g.words.length > 0);
  const count = visible.reduce((n, g) => n + g.words.length, 0);

  function handleDelete(word: string) {
    setError(null);
    startTransition(async () => {
      const res = await deleteWord(word);
      if (res.ok) {
        setRemoved((r) => [...r, word]);
        setAnnounce(t.words.removed(word));
      } else {
        setError(res.message);
      }
    });
  }

  return (
    <div>
      <div className="max-w-md">
        <label htmlFor="word-search" className="mb-1 block font-medium">{t.words.search}</label>
        <input id="word-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder={t.words.placeholder}
          className="w-full rounded-lg border border-gray-400 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600" />
      </div>

      <p aria-live="polite" className="mt-3 text-gray-700">
        {t.words.count(count)}{q ? t.words.matching(query.trim()) : ""}
      </p>
      {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}

      {visible.map((g) => (
        <section key={g.situationId} aria-labelledby={`group-${g.situationId}`} className="mt-8">
          <h2 id={`group-${g.situationId}`} className="text-2xl font-semibold">
            <span aria-hidden="true">{g.emoji}</span> {g.title}
          </h2>
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {g.words.map((w) => (
              <li key={w.word}
                className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <span>
                  <span lang="sv" className="block text-lg font-semibold">{w.word}</span>
                  <span lang="en" className="text-gray-700">{w.meaning}</span>
                </span>
                <button type="button" onClick={() => handleDelete(w.word)} disabled={pending}
                  aria-label={t.words.removeWord(w.word)}
                  className="shrink-0 rounded-lg border border-gray-400 px-3 py-1.5 font-medium text-gray-800 hover:border-red-700 hover:text-red-800 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-60">
                  {t.words.remove}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p aria-live="polite" className="sr-only">{announce}</p>
    </div>
  );
}
