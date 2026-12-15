import Link from "next/link";
import type { CSSProperties } from "react";
import { createClient } from "@/lib/supabase/server";
import { situations } from "@/lib/situations";
import HeroBurst from "@/components/HeroBurst";
import Fireworks from "@/components/Fireworks";

const features = [
  { emoji: "🎭", title: "Real role-play", text: "Talk to a nurse, a manager or a pharmacist who stays in their role." },
  { emoji: "📝", title: "Friendly feedback", text: "See what you did well and 2–3 simple tips. No grades, no stress." },
  { emoji: "🔊", title: "Listen and speak", text: "Hear every answer in Swedish and reply with your voice or by typing." },
  { emoji: "📚", title: "Your word bank", text: "Save new words from each conversation and review them later." },
];

const steps = [
  { title: "Choose a situation", text: "Pick an everyday situation and your level: beginner or intermediate." },
  { title: "Chat in Swedish", text: "Your AI partner uses simple Swedish and follows the steps of a real conversation." },
  { title: "Get feedback", text: "Finish the chat, read your tips and save the new words you learned." },
];

const primary =
  "inline-block rounded-xl bg-sweden-yellow px-6 py-3 text-lg font-bold text-sweden-navy shadow-md transition hover:-translate-y-0.5 hover:bg-yellow-300 focus:outline-none focus:ring-4 focus:ring-white/70";
const secondary =
  "inline-block rounded-xl border-2 border-white/80 px-6 py-3 text-lg font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-4 focus:ring-white/70";

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const loggedIn = !!data?.claims;

  let name: string | null = null;
  if (loggedIn) {
    const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", data.claims.sub).single();
    name = profile?.display_name ?? null;
  }

  return (
    <main>
      <section aria-labelledby="hero-title"
        className="relative overflow-hidden bg-gradient-to-br from-sweden-navy via-sweden-blue to-blue-500 text-white">
        <Fireworks />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
          <div data-fireworks-avoid className="fade-up relative z-10">
            {loggedIn && (
              <p className="mb-5 text-2xl font-bold md:text-3xl">
                <span lang="sv">Hej {name ?? "där"}</span>, welcome to{" "}
                <span className="text-sweden-yellow">Svenska Buddy</span>! <span aria-hidden="true">👋</span>
              </p>
            )}
            <p lang="sv" className="inline-block rounded-full bg-white/15 px-4 py-1 font-semibold text-sweden-yellow">
              Våga prata svenska!
            </p>
            <h1 id="hero-title" className="mt-4 text-4xl font-extrabold leading-tight md:text-6xl">
              Practise everyday Swedish in a <span className="text-sweden-yellow">safe place</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-blue-50">
              Svenska Buddy helps people who are new in Sweden practise real conversations before they
              meet them in real life. Chat with an AI partner, get friendly tips and grow your word bank.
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

          <div className="relative flex min-h-80 items-center justify-center">
            <HeroBurst />
            <div aria-hidden="true" data-fireworks-avoid
              className="fade-up relative z-10 w-full max-w-md rounded-3xl bg-white p-6 text-gray-900 shadow-2xl"
              style={{ "--delay": "0.3s" } as CSSProperties}>
              <div className="flex items-start gap-2">
                <span className="text-2xl">🧑‍⚕️</span>
                <p lang="sv" className="rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-3">
                  Hej, du har kommit till vårdcentralen. Hur kan jag hjälpa dig?
                </p>
              </div>
              <div className="mt-4 flex justify-end">
                <p lang="sv" className="rounded-2xl rounded-br-sm bg-blue-700 px-4 py-3 text-white">
                  Hej! Jag har ont i halsen och feber.
                </p>
              </div>
              <div className="mt-4 flex items-start gap-2">
                <span className="text-2xl">🧑‍⚕️</span>
                <p lang="sv" className="rounded-2xl rounded-bl-sm bg-gray-100 px-4 py-3">
                  Oj, vad tråkigt. Hur länge har du haft feber?
                </p>
              </div>
            </div>
          </div>
        </div>
        <svg aria-hidden="true" viewBox="0 0 1440 80" preserveAspectRatio="none" className="relative block h-12 w-full md:h-20">
          <path d="M0 40 C 240 90 480 0 720 30 C 960 60 1200 10 1440 40 L1440 80 L0 80 Z" fill="var(--background)" />
        </svg>
      </section>
      <section id="about" aria-labelledby="features-title" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-12">
        <h2 id="features-title" className="text-center text-3xl font-bold md:text-4xl">Why Svenska Buddy?</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-lg text-gray-700">
          In Swedish class you learn grammar and words. Here you practise using them in real conversations.
        </p>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <li key={f.title}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">{f.emoji}</span>
              <h3 className="mt-4 text-xl font-semibold">{f.title}</h3>
              <p className="mt-2 text-gray-700">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <section id="how-it-works" aria-labelledby="how-title" className="scroll-mt-24 bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <h2 id="how-title" className="text-center text-3xl font-bold md:text-4xl">How it works</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="text-center">
                <span aria-hidden="true"
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sweden-blue text-2xl font-extrabold text-sweden-yellow">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-xl font-semibold"><span className="sr-only">Step {i + 1}: </span>{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-gray-700">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section id="situations" aria-labelledby="situations-title" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
        <h2 id="situations-title" className="text-center text-3xl font-bold md:text-4xl">Situations you can practise</h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {situations.map((s) => (
            <li key={s.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div aria-hidden="true" className="flex h-28 items-center justify-center bg-gradient-to-br from-blue-50 to-yellow-50 text-6xl">
                {s.emoji}
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 text-gray-700">{s.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="cta-title" className="px-6 pb-16">
        <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-r from-sweden-blue to-sweden-navy px-8 py-12 text-center text-white shadow-lg">
          <h2 id="cta-title" className="text-3xl font-bold">
            Ready to say <span lang="sv" className="text-sweden-yellow">“Hej”</span>?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-lg text-blue-50">
            Start with one short conversation, and practise as many times as you want.
          </p>
          <div className="mt-6">
            <Link href={loggedIn ? "/practice" : "/signup"} className={primary}>
              {loggedIn ? "Go to practice" : "Start for free"}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
