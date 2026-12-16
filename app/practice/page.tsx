import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { situations } from "@/lib/situations";
import { isLevel } from "@/lib/levels";
import LevelPicker from "@/components/LevelPicker";
import { getLang } from "@/lib/i18n/server";
import { situationText } from "@/lib/i18n/situations";
import { text } from "@/lib/i18n/text";

export default async function PracticePage() {
  const lang = await getLang();
  const t = text[lang].practice;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const { data: profile } = await supabase
    .from("profiles").select("display_name, level").eq("id", data?.claims?.sub ?? "").single();
  const level = isLevel(profile?.level) ? profile.level : "beginner";

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-4xl font-bold"><span lang="sv">Hej</span> {profile?.display_name ?? t.there}! <span aria-hidden="true">👋</span></h1>
      <p className="mt-2 text-lg text-gray-700">{t.intro}</p>

      <div className="mt-6 max-w-2xl">
        <LevelPicker initial={level} />
      </div>

      <h2 className="mt-10 text-2xl font-semibold">{t.situations}</h2>
      <ul className="mt-4 grid gap-6 md:grid-cols-3">
        {situations.map((s) => (
          <li key={s.id}>
            <Link href={`/practice/${s.id}`}
              className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-600">
              <span aria-hidden="true" className="text-5xl">{s.emoji}</span>
              <h3 className="mt-4 text-xl font-semibold">{situationText(s.id, undefined, lang)!.title}</h3>
              <p className="mt-2 text-gray-700">{situationText(s.id, undefined, lang)!.description}</p>
              <span aria-hidden="true" className="mt-auto pt-4 font-semibold text-blue-700">{t.start} →</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
