import { text, type Lang } from "@/lib/i18n/text";

export const levels = ["beginner", "intermediate"] as const;

export type Level = (typeof levels)[number];

export function isLevel(value: unknown): value is Level {
  return levels.some((l) => l === value);
}

export function levelLabel(value: unknown, lang: Lang = "en") {
  return text[lang].level[isLevel(value) ? value : "beginner"].label;
}
