import { cleanFeedback } from "@/lib/ai/feedback";

describe("cleanFeedback", () => {
  const userText = "Jag har ont i huvud\nJag kan komma imorgon";

  it("gives safe defaults when the AI answer is broken", () => {
    const fb = cleanFeedback(null, userText);
    expect(fb.summary).toBe("Good job practising! Keep going.");
    expect(fb.goalReached).toBe(false);
    expect(fb.goodThings).toEqual([]);
    expect(fb.corrections).toEqual([]);
    expect(fb.newWords).toEqual([]);
  });

  it("keeps corrections only for words the user really wrote", () => {
    const fb = cleanFeedback(
      {
        corrections: [
          { original: "ont i huvud", better: "ont i huvudet", explanation: "Use the definite form." },
          { original: "Jag är sjuk", better: "Jag är sjuk.", explanation: "Not written by the user." },
        ],
      },
      userText
    );
    expect(fb.corrections).toHaveLength(1);
    expect(fb.corrections[0].better).toBe("ont i huvudet");
  });

  it("removes 'corrections' that only change punctuation or spaces", () => {
    const fb = cleanFeedback(
      { corrections: [{ original: "Jag kan komma imorgon", better: "Jag kan komma imorgon.", explanation: "" }] },
      userText
    );
    expect(fb.corrections).toEqual([]);
  });

  it("limits lists and only trusts goalReached when it is true", () => {
    const words = Array.from({ length: 8 }, (_, i) => ({ word: `ord${i}`, meaning: `word ${i}` }));
    const fb = cleanFeedback({ goalReached: "yes", goodThings: ["a", "b", "c", "d"], newWords: words }, userText);
    expect(fb.goalReached).toBe(false);
    expect(fb.goodThings).toHaveLength(3);
    expect(fb.newWords).toHaveLength(5);
  });
});
