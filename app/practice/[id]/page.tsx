import { notFound } from "next/navigation";
import { getSituation } from "@/lib/situations";
import SituationPractice from "@/components/SituationPractice";

export default async function SituationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getSituation(id)) notFound();

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <SituationPractice situationId={id} />
    </main>
  );
}