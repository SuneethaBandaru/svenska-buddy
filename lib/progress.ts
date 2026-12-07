import { situations } from "@/lib/situations";
import { sortNewestFirst } from "@/lib/words";

export type ConversationRow = {
  situation: string | null;
  level?: string | null;
  feedback?: { goalReached?: boolean; summary?: string } | null;
  created_at?: string | null;
};

export type SituationStat = { id: string; title: string; emoji: string; sessions: number; goals: number };

export type ProgressSummary = {
  total: number;
  goalsReached: number;
  perSituation: SituationStat[];
  recent: { title: string; emoji: string; variant?: string; goalReached: boolean; date: string | null }[];
};

export function summarizeProgress(rows: ConversationRow[]): ProgressSummary {
  const perSituation: SituationStat[] = situations.map((s) => ({
    id: s.id, title: s.title, emoji: s.emoji, sessions: 0, goals: 0,
  }));

  let goalsReached = 0;
  for (const row of rows) {
    const reached = row.feedback?.goalReached === true;
    if (reached) goalsReached++;
    const stat = perSituation.find((s) => s.id === (row.situation ?? "").split(":")[0]);
    if (stat) {
      stat.sessions++;
      if (reached) stat.goals++;
    }
  }

  const recent = sortNewestFirst(rows).slice(0, 5).map((row) => {
    const [id, variantId] = (row.situation ?? "").split(":");
    const s = situations.find((x) => x.id === id);
    const variant = s?.variants?.find((v) => v.id === variantId)?.label;
    return {
      title: s?.title ?? "Practice",
      emoji: s?.emoji ?? "💬",
      variant,
      goalReached: row.feedback?.goalReached === true,
      date: row.created_at ?? null,
    };
  });

  return { total: rows.length, goalsReached, perSituation, recent };
}

export function formatDate(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Stockholm" });
}
