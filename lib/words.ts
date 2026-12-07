import { getSituation, situations } from "@/lib/situations";

export type SavedWord = {
  word: string;
  meaning: string;
  situation: string | null;
  created_at?: string | null;
};

export type WordGroup = { situationId: string; title: string; emoji: string; words: SavedWord[] };

/** Newest first. Rows without a date keep their order at the end. */
export function sortNewestFirst<T extends { created_at?: string | null }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => {
    const ta = a.created_at ? Date.parse(a.created_at) : 0;
    const tb = b.created_at ? Date.parse(b.created_at) : 0;
    return tb - ta;
  });
}

/** Groups saved words by the situation they came from, in the same order as the situations list. */
export function groupWordsBySituation(words: SavedWord[]): WordGroup[] {
  const groups = new Map<string, WordGroup>();

  for (const w of sortNewestFirst(words)) {
    const id = (w.situation ?? "").split(":")[0] || "other";
    if (!groups.has(id)) {
      const s = getSituation(id);
      groups.set(id, { situationId: id, title: s?.title ?? "Other words", emoji: s?.emoji ?? "📚", words: [] });
    }
    groups.get(id)!.words.push(w);
  }

  const order = (id: string) => {
    const i = situations.findIndex((s) => s.id === id);
    return i === -1 ? 99 : i;
  };
  return [...groups.values()].sort((a, b) => order(a.situationId) - order(b.situationId));
}
