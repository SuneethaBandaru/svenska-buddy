"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { getSituation, resolveSituation } from "@/lib/situations";
import Chat from "@/components/Chat";
import ListenFirst from "@/components/ListenFirst";
import { clearChat, loadChat } from "@/lib/saved-chat";

const noSubscribe = () => () => {};

export default function SituationPractice({ situationId }: { situationId: string }) {
  const inBrowser = useSyncExternalStore(noSubscribe, () => true, () => false);
  return <Practice key={`${situationId}-${inBrowser}`} situationId={situationId} inBrowser={inBrowser} />;
}

function Practice({ situationId, inBrowser }: { situationId: string; inBrowser: boolean }) {
  const base = getSituation(situationId)!;
  const [saved, setSaved] = useState(() => (inBrowser ? loadChat(situationId) : null));
  const [variantId, setVariantId] = useState<string | undefined>(saved?.variantId ?? base.variants?.[0]?.id);
  const situation = resolveSituation(situationId, variantId)!;

  function changeVariant(id: string) {
    clearChat(situationId);
    setSaved(null);
    setVariantId(id);
  }

  return (
    <>
      <Link href="/practice" className="font-medium text-blue-700 underline">← All situations</Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h1 className="text-2xl font-bold">
              <span aria-hidden="true">{base.emoji}</span> {base.title}
            </h1>

            {base.variants && (
              <fieldset className="mt-4">
                <legend className="font-semibold">Choose a job</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {base.variants.map((v) => (
                    <label key={v.id}
                      className={`flex cursor-pointer items-center gap-2 rounded-xl border-2 p-2 text-sm font-medium focus-within:ring-2 focus-within:ring-blue-600 ${
                        variantId === v.id ? "border-blue-700 bg-blue-50 text-blue-900" : "border-gray-200 hover:border-gray-400"
                      }`}>
                      <input type="radio" name="job" value={v.id} checked={variantId === v.id}
                        onChange={() => changeVariant(v.id)} className="sr-only" />
                      <span aria-hidden="true">{v.emoji}</span> {v.label}
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-sm text-gray-600">Changing the job starts a new conversation.</p>
              </fieldset>
            )}

            <h2 className="mt-4 font-semibold">The situation</h2>
            <p className="text-gray-700">{situation.scenario}</p>
            <h2 className="mt-4 font-semibold">Your goal</h2>
            <p className="text-gray-700">{situation.userGoal}</p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Useful words</h2>
            <ul className="mt-2 space-y-2">
              {situation.usefulWords.map((w) => (
                <li key={w.sv}>
                  <span lang="sv" className="font-semibold">{w.sv}</span>
                  <span className="block text-sm text-gray-700">{w.en}</span>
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