import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { situations } from "@/lib/situations";

const steps = [
  { emoji: "🗺️", title: "Choose a situation", text: "Pick an everyday situation, like calling the vårdcentral or a job interview." },
  { emoji: "💬", title: "Chat in Swedish", text: "Talk with an AI partner who stays in its role and uses simple Swedish." },
  { emoji: "📝", title: "Get feedback", text: "See what you did well, get 2–3 tips and save new words to your word bank." },
];

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const loggedIn = !!data?.claims;

  const primary =
    "inline-block rounded-xl bg-blue-700 px-6 py-3 text-lg font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2";
  const secondary =
    "inline-block rounded-xl border-2 border-blue-700 bg-white px-6 py-3 text-lg font-semibold text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2";

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <section aria-labelledby="hero-title" className="grid items-center gap-10 md:grid-cols-2">
        <div>
          <p lang="sv" className="font-semibold text-blue-800">Våga prata svenska!</p>
          <h1 id="hero-title" className="mt-2 text-4xl font-bold leading-tight md:text-5xl">
            Practise everyday Swedish in a safe place
          </h1>
          <p className="mt-4 text-lg text-gray-700">
            Svenska Buddy helps people who are new in Sweden practise real conversations before they
            meet them in real life. No grades, no stress – just practice and friendly tips.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {loggedIn ? (
              <Link href="/practice" className={primary}>Start practising</Link>
            ) : (
              <>
                <Link href="/signup" className={primary}>Create a free account</Link>
                <Link href="/login" className={secondary}>Log in</Link>
              </>
            )}
          </div>
        </div>

        <div aria-hidden="true" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-start gap-2">
            <span className="text-2xl">🧑‍⚕️</span>
            <p lang="sv" className="rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-3 text-lg">
              Hej, du har kommit till vårdcentralen. Hur kan jag hjälpa dig?
            </p>
          </div>
          <div className="mt-4 flex justify-end">
            <p lang="sv" className="rounded-2xl rounded-br-sm bg-blue-700 px-4 py-3 text-lg text-white">
              Hej! Jag har ont i halsen och feber.
            </p>
          </div>
          <div className="mt-4 flex items-start gap-2">
            <span className="text-2xl">🧑‍⚕️</span>
            <p lang="sv" className="rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-3 text-lg">
              Oj, vad tråkigt. Hur länge har du haft feber?
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="how-title" className="mt-16">
        <h2 id="how-title" className="text-3xl font-bold">How it works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <span aria-hidden="true" className="text-4xl">{s.emoji}</span>
              <h3 className="mt-3 text-xl font-semibold">
                <span className="sr-only">Step {i + 1}: </span>{s.title}
              </h3>
              <p className="mt-2 text-gray-700">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="situations-title" className="mt-16">
        <h2 id="situations-title" className="text-3xl font-bold">Situations you can practise</h2>
        <ul className="mt-6 grid gap-6 md:grid-cols-3">
          {situations.map((s) => (
            <li key={s.id} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <span aria-hidden="true" className="text-4xl">{s.emoji}</span>
              <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-gray-700">{s.description}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
