
const ENGLISH_WORDS = new Set([
  "the", "we", "need", "needs", "should", "must", "assistant", "user", "step", "steps",
  "and", "to", "is", "are", "of", "it", "that", "this", "with", "after", "before",
  "follow", "note", "correct", "respond", "reply", "say", "ask", "proper", "they", "their",
  "you", "your", "can", "click", "finish", "feedback", "weird", "apologize", "give",
]);

const SWEDISH_CHARS = /[åäöÅÄÖ]/;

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
    .replace(/<\|[^|]*\|>/g, "") 
    .replace(/\((?:you can )?click[^)]*\)/gi, "")
    .trim();

  const sentences = withoutNotes.match(/[^.!?]+[.!?]*/g) ?? [];
  return sentences
    .map((s) => s.trim())
    .filter((s) => s && !looksEnglish(s))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function limitToOneTurn(text: string) {
  const sentences = text.match(/[^.!?]+[.!?]*/g)?.map((s) => s.trim()).filter(Boolean) ?? [];
  const kept: string[] = [];
  for (const sentence of sentences) {
    kept.push(sentence);
    if (sentence.endsWith("?") || kept.length === 4) break;
  }
  return kept.join(" ");
}
