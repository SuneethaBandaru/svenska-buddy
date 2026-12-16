import Link from "next/link";
import type { CSSProperties } from "react";
import { createClient } from "@/lib/supabase/server";
import { situations } from "@/lib/situations";
import HeroBurst from "@/components/HeroBurst";
import Fireworks from "@/components/Fireworks";
import { getLang } from "@/lib/i18n/server";
import { situationText } from "@/lib/i18n/situations";
import { text } from "@/lib/i18n/text";

const primary =
  "inline-block rounded-xl bg-sweden-yellow px-6 py-3 text-lg font-bold text-sweden-navy shadow-md transition hover:-translate-y-0.5 hover:bg-yellow-300 focus:outline-none focus:ring-4 focus:ring-white/70";
const secondary =
  "inline-block rounded-xl border-2 border-white/80 px-6 py-3 text-lg font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-4 focus:ring-white/70";

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const loggedIn = !!data?.claims;
  const lang = await getLang();
  const t = text[lang];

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
                <span lang="sv">Hej {name ?? "där"}</span>, {t.home.welcome}{" "}
                <span className="text-sweden-yellow">Svenska Buddy</span>! <span aria-hidden="true">👋</span>
              </p>
            )}
            <p lang="sv" className="inline-block rounded-full bg-white/15 px-4 py-1 font-semibold text-sweden-yellow">
              Våga prata svenska!
            </p>
            <h1 id="hero-title" className="mt-4 text-4xl font-extrabold leading-tight md:text-6xl">
              {t.home.title} <span className="text-sweden-yellow">{t.home.titleEnd}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-blue-50">
              {t.home.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {loggedIn ? (
                <Link href="/practice" className={primary}>{t.common.startPractising}</Link>
              ) : (
                <>
                  <Link href="/signup" className={primary}>{t.home.createAccount}</Link>
                  <Link href="/login" className={secondary}>{t.nav.logIn}</Link>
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
        <h2 id="features-title" className="text-center text-3xl font-bold md:text-4xl">{t.home.whyTitle}</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-lg text-gray-700">
          {t.home.whyText}
        </p>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.home.features.map((f) => (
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
          <h2 id="how-title" className="text-center text-3xl font-bold md:text-4xl">{t.home.howTitle}</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {t.home.steps.map((s, i) => (
              <li key={s.title} className="text-center">
                <span aria-hidden="true"
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sweden-blue text-2xl font-extrabold text-sweden-yellow">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-xl font-semibold"><span className="sr-only">{t.home.step} {i + 1}: </span>{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-gray-700">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section id="situations" aria-labelledby="situations-title" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
        <h2 id="situations-title" className="text-center text-3xl font-bold md:text-4xl">{t.home.situationsTitle}</h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {situations.map((s) => (
            <li key={s.id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <div aria-hidden="true" className="flex h-28 items-center justify-center bg-gradient-to-br from-blue-50 to-yellow-50 text-6xl">
                {s.emoji}
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold">{situationText(s.id, undefined, lang)!.title}</h3>
                <p className="mt-2 text-gray-700">{situationText(s.id, undefined, lang)!.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="cta-title" className="px-6 pb-16">
        <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-r from-sweden-blue to-sweden-navy px-8 py-12 text-center text-white shadow-lg">
          <h2 id="cta-title" className="text-3xl font-bold">
            {t.home.readyToSay} <span lang="sv" className="text-sweden-yellow">“Hej”</span>?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-lg text-blue-50">
            {t.home.readyText}
          </p>
          <div className="mt-6">
            <Link href={loggedIn ? "/practice" : "/signup"} className={primary}>
              {loggedIn ? t.home.goToPractice : t.home.startFree}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
