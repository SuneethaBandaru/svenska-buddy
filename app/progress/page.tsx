import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { summarizeProgress, formatDate, type ConversationRow } from "@/lib/progress";
import { levelLabel } from "@/lib/levels";
import { getLang, getText } from "@/lib/i18n/server";
import { text } from "@/lib/i18n/text";

export async function generateMetadata() {
  return { title: (await getText()).meta.progress };
}

export default async function ProgressPage() {
  const lang = await getLang();
  const t = text[lang].progress;
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub ?? "";

  const [conversations, words, profile] = await Promise.all([
    supabase.from("conversations").select("*").eq("user_id", userId),
    supabase.from("saved_words").select("word", { count: "exact", head: true }).eq("user_id", userId),
    supabase.from("profiles").select("level").eq("id", userId).single(),
  ]);

  const summary = summarizeProgress((conversations.data ?? []) as ConversationRow[], lang);
  const wordCount = words.count ?? 0;

  const stats = [
    { label: t.conversations, value: summary.total, emoji: "💬" },
    { label: t.goalsReached, value: summary.goalsReached, emoji: "🎯" },
    { label: t.wordsSaved, value: wordCount, emoji: "📚" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-4xl font-bold">{t.title}</h1>
      <p className="mt-2 text-lg text-gray-700">
        {t.yourLevel} <strong>{levelLabel(profile.data?.level, lang)}</strong>.{" "}
        <Link href="/practice" className="font-semibold text-blue-700 underline">{t.changeLevel}</Link>
      </p>

      {conversations.error && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-red-800">
          {t.loadError}
        </p>
      )}

      <section aria-labelledby="totals-title" className="mt-8">
        <h2 id="totals-title" className="sr-only">{t.totals}</h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <li key={s.label} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <span aria-hidden="true" className="text-3xl">{s.emoji}</span>
              <p className="mt-2 text-4xl font-bold">{s.value}</p>
              <p className="text-gray-700">{s.label}</p>
            </li>
          ))}
        </ul>
      </section>

      {summary.total === 0 ? (
        <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-lg">{t.empty}</p>
          <p className="mt-1 text-gray-700">{t.emptyHelp}</p>
          <Link href="/practice"
            className="mt-6 inline-block rounded-xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2">
            {text[lang].common.startPractising}
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <section aria-labelledby="per-situation-title">
            <h2 id="per-situation-title" className="text-2xl font-semibold">{t.bySituation}</h2>
            <ul className="mt-4 space-y-3">
              {summary.perSituation.map((s) => {
                const pct = s.sessions ? Math.round((s.goals / s.sessions) * 100) : 0;
                return (
                  <li key={s.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-semibold"><span aria-hidden="true">{s.emoji}</span> {s.title}</span>
                      <span className="text-gray-700">
                        {t.times(s.sessions)} · {t.goals(s.goals)}
                      </span>
                    </div>
                    <div role="img" aria-label={t.bar(pct, s.title)}
                      className="mt-3 h-3 overflow-hidden rounded-full bg-gray-200">
                      <div className="h-full rounded-full bg-green-700" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="recent-title">
            <h2 id="recent-title" className="text-2xl font-semibold">{t.latest}</h2>
            <ul className="mt-4 space-y-3">
              {summary.recent.map((r, i) => (
                <li key={i} className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                  <span>
                    <span className="block font-semibold">
                      <span aria-hidden="true">{r.emoji}</span> {r.title}{r.variant ? ` – ${r.variant}` : ""}
                    </span>
                    {formatDate(r.date, lang) && <span className="text-sm text-gray-700">{formatDate(r.date, lang)}</span>}
                  </span>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${
                    r.goalReached ? "bg-green-100 text-green-900" : "bg-amber-100 text-amber-900"
                  }`}>
                    {r.goalReached ? t.goalReached : t.keepPractising}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </main>
  );
}
