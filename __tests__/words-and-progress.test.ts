import { groupWordsBySituation, sortNewestFirst } from "@/lib/words";
import { summarizeProgress, formatDate } from "@/lib/progress";

describe("word bank helpers", () => {
  it("sorts newest first and keeps rows without a date last", () => {
    const rows = [
      { id: "a", created_at: "2026-12-01T10:00:00Z" },
      { id: "b", created_at: null },
      { id: "c", created_at: "2026-12-05T10:00:00Z" },
    ];
    expect(sortNewestFirst(rows).map((r) => r.id)).toEqual(["c", "a", "b"]);
  });

  it("groups words by situation in the same order as the situations list", () => {
    const groups = groupWordsBySituation([
      { word: "recept", meaning: "prescription", situation: "pharmacy" },
      { word: "feber", meaning: "fever", situation: "doctor" },
      { word: "skift", meaning: "shift", situation: "job-interview:warehouse" },
      { word: "hej", meaning: "hello", situation: null },
    ]);
    expect(groups.map((g) => g.situationId)).toEqual(["doctor", "job-interview", "pharmacy", "other"]);
    expect(groups[3].title).toBe("Other words");
  });
});

describe("progress summary", () => {
  it("counts conversations and goals per situation", () => {
    const summary = summarizeProgress([
      { situation: "doctor", feedback: { goalReached: true }, created_at: "2026-12-01T10:00:00Z" },
      { situation: "doctor", feedback: { goalReached: false }, created_at: "2026-12-02T10:00:00Z" },
      { situation: "job-interview:cafe", feedback: { goalReached: true }, created_at: "2026-12-03T10:00:00Z" },
    ]);

    expect(summary.total).toBe(3);
    expect(summary.goalsReached).toBe(2);
    expect(summary.perSituation.find((s) => s.id === "doctor")).toMatchObject({ sessions: 2, goals: 1 });
    expect(summary.perSituation.find((s) => s.id === "pharmacy")).toMatchObject({ sessions: 0, goals: 0 });
    expect(summary.recent[0]).toMatchObject({ title: "Job interview", variant: "Café worker", goalReached: true });
  });

  it("works with no conversations", () => {
    const summary = summarizeProgress([]);
    expect(summary.total).toBe(0);
    expect(summary.recent).toEqual([]);
  });

  it("formats dates and ignores bad values", () => {
    expect(formatDate("2026-12-07T12:00:00Z")).toBe("7 Dec 2026");
    expect(formatDate(null)).toBeNull();
    expect(formatDate("not a date")).toBeNull();
  });
});
