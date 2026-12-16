import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { groupWordsBySituation, type SavedWord } from "@/lib/words";
import WordList from "@/components/WordList";
import { getLang, getText } from "@/lib/i18n/server";
import { text } from "@/lib/i18n/text";

export async function generateMetadata() {
  return { title: (await getText()).meta.words };
}

export default async function WordsPage() {
  const lang = await getLang();
  const t = text[lang];
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub ?? "";

  const { data, error } = await supabase.from("saved_words").select("*").eq("user_id", userId);
  const words = (data ?? []) as SavedWord[];

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-4xl font-bold">{t.words.title}</h1>
      <p className="mt-2 text-lg text-gray-700">{t.words.intro}</p>

      <div className="mt-8">
        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">
            {t.words.loadError}
          </p>
        ) : words.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <p aria-hidden="true" className="text-5xl">📚</p>
            <p className="mt-4 text-lg">{t.words.empty}</p>
            <p className="mt-1 text-gray-700">{t.words.emptyHelp}</p>
            <Link href="/practice"
              className="mt-6 inline-block rounded-xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2">
              {t.common.startPractising}
            </Link>
          </div>
        ) : (
          <WordList groups={groupWordsBySituation(words, lang)} />
        )}
      </div>
    </main>
  );
}
