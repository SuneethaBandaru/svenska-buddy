"use client";

import { useState, useTransition } from "react";
import { setLevel } from "@/app/profile/actions";
import { useLanguage } from "@/components/LanguageProvider";
import { levels, type Level } from "@/lib/levels";

export default function LevelPicker({ initial }: { initial: Level }) {
  const { t } = useLanguage();
  const [level, setLocal] = useState<Level>(initial);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function choose(next: Level) {
    if (next === level) return;
    const previous = level;
    setLocal(next);
    setError(null);
    setMessage("");
    startTransition(async () => {
      const res = await setLevel(next);
      if (res.ok) {
        setMessage(t.level.saved(t.level[next].label));
      } else {
        setLocal(previous);
        setError(res.message);
      }
    });
  }

  return (
    <fieldset className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <legend className="sr-only">{t.level.title}</legend>
      <p aria-hidden="true" className="font-semibold">{t.level.title}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {levels.map((l) => (
          <label key={l}
            className={`flex cursor-pointer flex-col rounded-xl border-2 p-3 focus-within:ring-2 focus-within:ring-blue-600 ${
              level === l ? "border-blue-700 bg-blue-50 text-blue-900" : "border-gray-200 hover:border-gray-400"
            }`}>
            <span className="flex items-center gap-2 font-semibold">
              <input type="radio" name="level" value={l} checked={level === l} disabled={pending}
                onChange={() => choose(l)} className="h-4 w-4 accent-blue-700" />
              {t.level[l].label}
            </span>
            <span className="mt-1 text-sm text-gray-700">{t.level[l].hint}</span>
          </label>
        ))}
      </div>
      <p aria-live="polite" className="mt-2 text-sm text-green-800">{message}</p>
      {error && <p role="alert" className="mt-2 rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}
    </fieldset>
  );
}
