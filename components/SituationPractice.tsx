"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { getSituation, resolveSituation } from "@/lib/situations";
import Chat from "@/components/Chat";
import ListenFirst from "@/components/ListenFirst";
import { useLanguage } from "@/components/LanguageProvider";
import { situationText } from "@/lib/i18n/situations";
import { clearChat, loadChat } from "@/lib/saved-chat";

const noSubscribe = () => () => {};

export default function SituationPractice({ situationId }: { situationId: string }) {
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  return <Practice key={`${situationId}-${inBrowser}`} situationId={situationId} inBrowser={inBrowser} />;
}

function Practice({ situationId, inBrowser }: { situationId: string; inBrowser: boolean }) {
  const { lang, t } = useLanguage();
  const base = getSituation(situationId)!;
  const [saved, setSaved] = useState(() => (inBrowser ? loadChat(situationId) : null));
  const [variantId, setVariantId] = useState<string | undefined>(saved?.variantId ?? base.variants?.[0]?.id);
  const situation = resolveSituation(situationId, variantId)!;

  const shown = situationText(situationId, variantId, lang)!;

  function changeVariant(id: string) {
    clearChat(situationId);
    setSaved(null);
    setVariantId(id);
  }

  return (
    <>
      <Link href="/practice" className="font-medium text-blue-700 underline">← {t.practice.back}</Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h1 className="text-2xl font-bold">
              <span aria-hidden="true">{base.emoji}</span> {shown.title}
            </h1>

            {base.variants && (
              <fieldset className="mt-4">
                <legend className="font-semibold">{shown.variantQuestion}</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {base.variants.map((v) => (
                    <label key={v.id}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 p-2 text-sm font-medium focus-within:ring-2 focus-within:ring-blue-600 ${
                        variantId === v.id ? "border-blue-700 bg-blue-50 text-blue-900" : "border-gray-200 hover:border-gray-400"
                      }`}>
                      <input type="radio" name="variant" value={v.id} checked={variantId === v.id}
                        onChange={() => changeVariant(v.id)} className="sr-only" />
                      <span aria-hidden="true">{v.emoji}</span> {situationText(situationId, v.id, lang)!.variantLabel}
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-sm text-gray-600">{t.practice.changeStartsNew}</p>
              </fieldset>
            )}

            <h2 className="mt-4 font-semibold">{t.practice.theSituation}</h2>
            <p className="text-gray-700">{shown.scenario}</p>
            <h2 className="mt-4 font-semibold">{t.practice.yourGoal}</h2>
            <p className="text-gray-700">{shown.userGoal}</p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">{t.practice.usefulWords}</h2>
            <ul className="mt-2 space-y-2">
              {situation.usefulWords.map((w) => (
                <li key={w.sv}>
                  <span lang="sv" className="font-semibold">{w.sv}</span>
                  <span lang="en" className="block text-sm text-gray-700">{w.en}</span>
                </li>
              ))}
            </ul>
          </div>

          <ListenFirst links={base.listen ?? []} />
        </aside>

        <Chat key={situation.key} situationId={situationId} variantId={variantId}
          starter={situation.starter} aiEmoji={situation.aiEmoji} saved={saved} />
      </div>
    </>
  );
}