export const levels = [
  { id: "beginner", label: "Beginner", hint: "Very simple Swedish, short sentences (about SFI B–C)" },
  { id: "intermediate", label: "Intermediate", hint: "Normal everyday Swedish (about SFI C–D)" },
] as const;

export type Level = (typeof levels)[number]["id"];

export function isLevel(value: unknown): value is Level {
  return levels.some((l) => l.id === value);
}

export function levelLabel(value: unknown) {
  return levels.find((l) => l.id === value)?.label ?? "Beginner";
}
