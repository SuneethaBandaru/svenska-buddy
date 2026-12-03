import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/auth/actions";
import { situations } from "@/lib/situations";

export default async function PracticePage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const { data: profile } = await supabase
    .from("profiles").select("display_name").eq("id", data?.claims?.sub ?? "").single();

  return (
    <main className="mx-auto max-w-3xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Hej {profile?.display_name ?? "there"}! 👋</h1>
        <form action={logout}>
          <button className="rounded-lg border border-gray-400 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600">
            Log out
          </button>
        </form>
      </div>
      <p className="mt-2 text-gray-700">Choose a situation to practise.</p>

      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {situations.map((s) => (
          <li key={s.id}>
            <Link href={`/practice/${s.id}`}
              className="block h-full rounded-xl border border-gray-300 p-5 hover:border-blue-700 hover:shadow focus:outline-none focus:ring-2 focus:ring-blue-600">
              <span aria-hidden="true" className="text-3xl">{s.emoji}</span>
              <h2 className="mt-2 text-lg font-semibold">{s.title}</h2>
              <p className="mt-1 text-sm text-gray-700">{s.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}