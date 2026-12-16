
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

const DRAFT_LINE = /\s*(?:-{2,}|—{2,}|\*{3,}|_{3,}|={3,})\s*/;

const LAUGH = /^(?:ha[\s,-]*){2,}[.!?…]*$/i;

function splitSentences(text: string) {
  const sentences = text.match(/(?:[^.!?…]|[.!?…](?=\d))+[.!?…]*/g) ?? [];
  return sentences.map((s) => s.trim()).filter(Boolean);
}

function cleanPart(text: string) {
  return splitSentences(text)
    .filter((s) => !LAUGH.test(s) && !looksEnglish(s))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

export function cleanReply(text: string) {
  const withoutNotes = text
    .replace(/<\|[^|]*\|>/g, "")
    .replace(/\((?:you can )?click[^)]*\)/gi, "")
    .trim();

 
  return withoutNotes.split(DRAFT_LINE).map(cleanPart).filter(Boolean).at(-1) ?? "";
}

export function limitToOneTurn(text: string) {
  const kept: string[] = [];
  for (const sentence of splitSentences(text)) {
    kept.push(sentence);
    if (sentence.endsWith("?") || kept.length === 4) break;
  }
  return kept.join(" ");
}
