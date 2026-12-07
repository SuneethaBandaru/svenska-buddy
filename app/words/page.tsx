import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { groupWordsBySituation, type SavedWord } from "@/lib/words";
import WordList from "@/components/WordList";

export const metadata = { title: "Word bank – Svenska Buddy" };

export default async function WordsPage() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub ?? "";

  const { data, error } = await supabase.from("saved_words").select("*").eq("user_id", userId);
  const words = (data ?? []) as SavedWord[];

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-4xl font-bold">Word bank</h1>
      <p className="mt-2 text-lg text-gray-700">The words you saved after your conversations.</p>

      <div className="mt-8">
        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">
            Could not load your words. Please refresh the page.
          </p>
        ) : words.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <p aria-hidden="true" className="text-5xl">📚</p>
            <p className="mt-4 text-lg">You have not saved any words yet.</p>
            <p className="mt-1 text-gray-700">Finish a conversation and click “Save” next to a new word.</p>
            <Link href="/practice"
              className="mt-6 inline-block rounded-xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2">
              Start practising
            </Link>
          </div>
        ) : (
          <WordList groups={groupWordsBySituation(words)} />
        )}
      </div>
    </main>
  );
}
