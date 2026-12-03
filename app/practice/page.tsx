import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { situations } from "@/lib/situations";

export default async function PracticePage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const { data: profile } = await supabase
    .from("profiles").select("display_name").eq("id", data?.claims?.sub ?? "").single();

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-4xl font-bold">Hej {profile?.display_name ?? "there"}! 👋</h1>
      <p className="mt-2 text-lg text-gray-700">Choose a situation to practise.</p>

      <ul className="mt-8 grid gap-6 md:grid-cols-3">
        {situations.map((s) => (
          <li key={s.id}>
            <Link href={`/practice/${s.id}`}
              className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-600">
              <span aria-hidden="true" className="text-5xl">{s.emoji}</span>
              <h2 className="mt-4 text-xl font-semibold">{s.title}</h2>
              <p className="mt-2 text-gray-700">{s.description}</p>
              <span className="mt-auto pt-4 font-semibold text-blue-700">Start →</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}