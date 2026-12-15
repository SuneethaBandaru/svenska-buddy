import { cleanReply, looksEnglish, limitToOneTurn } from "@/lib/ai/clean-reply";

describe("cleanReply", () => {
  it("removes the AI's English planning notes (real example from testing)", () => {
    const leaked =
      'Bra bra! Vi ses på tisdag klockan 10:00. Ha ha ha! We need to follow steps, after confirming appointment we should say goodbye and the English note. The assistant gave weird "Ha ha ha!". Need to correct. Should apologize and give proper goodbye.Utmärkt, vi ses på tisdag klockan 10:00. Ha en bra dag! (You can click "Finish and get feedback")';

    const clean = cleanReply(leaked);
    expect(clean).toContain("Utmärkt, vi ses på tisdag klockan 10:00.");
    expect(clean).toContain("Ha en bra dag!");
    expect(clean).not.toMatch(/We need|assistant|apologize|Finish and get feedback/);
  });

  it("keeps normal Swedish answers exactly", () => {
    const swedish = "Tack. Kan du säga ditt personnummer, Suneetha?";
    expect(cleanReply(swedish)).toBe(swedish);
    expect(cleanReply("Vi har en tid på tisdag klockan 10:00. Passar det?")).toBe(
      "Vi har en tid på tisdag klockan 10:00. Passar det?"
    );
  });

  it("removes the old English click hint", () => {
    expect(cleanReply('Hej då! (You can click "Finish and get feedback")')).toBe("Hej då!");
  });

  it("returns an empty string when everything was English notes", () => {
    expect(cleanReply("The user should answer the question. We need to follow the steps.")).toBe("");
  });

  it("does not treat short Swedish or names as English", () => {
    expect(looksEnglish("Ha ha!")).toBe(false);
    expect(looksEnglish("Jag heter Anna och är sjuksköterska.")).toBe(false);
  });
});

describe("limitToOneTurn", () => {
  it("stops the AI from answering its own questions (real example from testing)", () => {
    const reply =
      "Hur länge har du haft feber och magsmärtor? Jag har haft det i två dagar. Kan du säga ditt personnummer, tack? 123456-7890Vi har en ledig tid på tisdag klockan 10. 00. Passar det? Perfekt, vi ses på tisdag klockan 10. 00. Hej då!";
    expect(limitToOneTurn(reply)).toBe("Hur länge har du haft feber och magsmärtor?");
  });

  it("keeps a short comment before the question", () => {
    expect(limitToOneTurn("Oj, vad tråkigt. Hur länge har du haft feber?")).toBe(
      "Oj, vad tråkigt. Hur länge har du haft feber?"
    );
  });

  it("keeps a goodbye without a question, but at most 4 sentences", () => {
    expect(limitToOneTurn("Tack. Vi ses på tisdag. Hej då!")).toBe("Tack. Vi ses på tisdag. Hej då!");
    expect(limitToOneTurn("A. B. C. D. E.")).toBe("A. B. C. D.");
  });
});
