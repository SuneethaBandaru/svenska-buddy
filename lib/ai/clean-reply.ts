// The AI model sometimes leaks its own planning notes (in English) into the answer,
// for example: "We need to follow steps... The assistant should apologize."
// This removes those notes so the user only sees what the role-play character says.

const ENGLISH_WORDS = new Set([
  "the", "we", "need", "needs", "should", "must", "assistant", "user", "step", "steps",
  "and", "to", "is", "are", "of", "it", "that", "this", "with", "after", "before",
  "follow", "note", "correct", "respond", "reply", "say", "ask", "proper", "they", "their",
  "you", "your", "can", "click", "finish", "feedback", "weird", "apologize", "give",
]);

const SWEDISH_CHARS = /[åäöÅÄÖ]/;

/** True when a sentence looks like English meta text rather than Swedish. */
export function looksEnglish(sentence: string) {
  const words = sentence.toLowerCase().match(/[a-zåäö']+/g) ?? [];
  if (words.length < 3) return false; // short things like "Ha ha!" or "OK" are fine
  const english = words.filter((w) => ENGLISH_WORDS.has(w)).length;
  const ratio = english / words.length;
  if (SWEDISH_CHARS.test(sentence)) return ratio > 0.5;
  return ratio >= 0.3;
}

export function cleanReply(text: string) {
  const withoutNotes = text
    .replace(/<\|[^|]*\|>/g, "") // control tokens like <|return|>
    .replace(/\((?:you can )?click[^)]*\)/gi, "") // "(You can click "Finish and get feedback")"
    .trim();

  // Split into sentences, also when there is no space after the dot ("goodbye.Utmärkt")
  const sentences = withoutNotes.match(/[^.!?]+[.!?]*/g) ?? [];
  return sentences
    .map((s) => s.trim())
    .filter((s) => s && !looksEnglish(s))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
