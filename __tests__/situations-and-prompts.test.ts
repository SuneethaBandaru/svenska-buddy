import { situations, getSituation, resolveSituation } from "@/lib/situations";
import { buildRolePrompt, buildFeedbackPrompt } from "@/lib/ai/prompts";
import { isLevel, levelLabel } from "@/lib/levels";

describe("situations", () => {
  it("has the 3 practice situations from the plan", () => {
    expect(situations.map((s) => s.id)).toEqual(["doctor", "job-interview", "pharmacy"]);
  });

  it("returns undefined for an unknown situation", () => {
    expect(getSituation("bank")).toBeUndefined();
    expect(resolveSituation("bank")).toBeUndefined();
  });

  it("uses the chosen job variant in a job interview", () => {
    const s = resolveSituation("job-interview", "developer")!;
    expect(s.key).toBe("job-interview:developer");
    expect(s.aiRole).toContain("Erik");
    
    expect(s.usefulWords[0].sv).toBe("Jag kan programmera i …");
    expect(s.usefulWords.some((w) => w.sv === "erfarenhet")).toBe(true);
  });

  it("falls back to the first variant when the variant id is unknown", () => {
    expect(resolveSituation("pharmacy", "nope")!.key).toBe("pharmacy:prescription");
  });

  it("uses the base situation when there are no variants", () => {
    expect(resolveSituation("doctor")!.key).toBe("doctor");
  });
});

describe("prompts", () => {
  const doctor = resolveSituation("doctor")!;

  it("asks for simple A2 Swedish for beginners", () => {
    const prompt = buildRolePrompt(doctor, "beginner");
    expect(prompt).toContain("A2");
    expect(prompt).toContain("Always reply in Swedish only.");
  });

  it("asks for B1 Swedish for intermediate users", () => {
    expect(buildRolePrompt(doctor, "intermediate")).toContain("B1");
  });

  it("includes the health safety rules and every step", () => {
    const prompt = buildRolePrompt(doctor, "beginner");
    expect(prompt).toContain("1177");
    expect(prompt).toContain("Never give exact doses");
    doctor.steps.forEach((step) => expect(prompt).toContain(step));
  });

  it("tells the AI to play only its own role, one step at a time", () => {
    const prompt = buildRolePrompt(doctor, "beginner");
    expect(prompt).toContain("Do only ONE step per reply");
    expect(prompt).toContain("Never write what the user says");
  });

  it("asks the feedback AI for JSON only", () => {
    expect(buildFeedbackPrompt(doctor, "beginner")).toContain("Reply with ONLY valid JSON");
  });
});

describe("levels", () => {
  it("only accepts known levels", () => {
    expect(isLevel("beginner")).toBe(true);
    expect(isLevel("expert")).toBe(false);
    expect(levelLabel("intermediate")).toBe("Intermediate");
    expect(levelLabel(undefined)).toBe("Beginner");
  });
});
