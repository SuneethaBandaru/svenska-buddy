import Link from "next/link";
import { notFound } from "next/navigation";
import { getSituation } from "@/lib/situations";
import Chat from "@/components/Chat";

export default async function SituationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const situation = getSituation(id);
  if (!situation) notFound();

  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link href="/practice" className="text-blue-700 underline">← All situations</Link>
      <h1 className="mt-4 text-2xl font-bold">
        <span aria-hidden="true">{situation.emoji}</span> {situation.title}
      </h1>
      <p className="mt-1 text-gray-700"><strong>Your goal:</strong> {situation.userGoal}</p>

      <details className="mt-4 rounded-lg bg-gray-50 p-4">
        <summary className="cursor-pointer font-medium">Useful words</summary>
        <ul className="mt-2 space-y-1">
          {situation.usefulWords.map((w) => (
            <li key={w.sv}><span lang="sv" className="font-semibold">{w.sv}</span> – {w.en}</li>
          ))}
        </ul>
      </details>

      <Chat situationId={situation.id} starter={situation.starter} />
    </main>
  );
}