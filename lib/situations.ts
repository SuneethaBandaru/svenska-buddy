export type Situation = {
  id: string;
  title: string;
  emoji: string;
  description: string;
  aiRole: string;      // who the AI pretends to be
  userGoal: string;    // what the user should try to do
  starter: string;     // the AI's first message
  usefulWords: { sv: string; en: string }[];
};

export const situations: Situation[] = [
  {
    id: "doctor",
    title: "At the doctor",
    emoji: "🩺",
    description: "Book a time and explain how you feel at the vårdcentral.",
    aiRole: "a friendly receptionist and nurse at a Swedish vårdcentral (health centre)",
    userGoal: "Explain your symptoms and book an appointment.",
    starter: "Hej och välkommen till vårdcentralen! Hur kan jag hjälpa dig idag?",
    usefulWords: [
      { sv: "Jag har ont i …", en: "I have pain in …" },
      { sv: "feber", en: "fever" },
      { sv: "boka en tid", en: "book an appointment" },
      { sv: "personnummer", en: "personal ID number" },
    ],
  },
  {
    id: "job-interview",
    title: "Job interview",
    emoji: "💼",
    description: "Answer simple questions about yourself and your experience.",
    aiRole: "a kind manager interviewing the user for a job at a café in Stockholm",
    userGoal: "Introduce yourself and talk about your experience.",
    starter: "Hej! Välkommen. Kan du berätta lite om dig själv?",
    usefulWords: [
      { sv: "Jag heter …", en: "My name is …" },
      { sv: "erfarenhet", en: "experience" },
      { sv: "Jag har jobbat som …", en: "I have worked as …" },
      { sv: "heltid / deltid", en: "full-time / part-time" },
    ],
  },
  {
    id: "pharmacy",
    title: "At the pharmacy",
    emoji: "💊",
    description: "Ask for medicine and understand how to take it.",
    aiRole: "a helpful pharmacist at Apoteket",
    userGoal: "Ask for medicine for a cold and understand the dose.",
    starter: "Hej! Vad kan jag hjälpa dig med?",
    usefulWords: [
      { sv: "Jag är förkyld", en: "I have a cold" },
      { sv: "receptfritt", en: "without prescription" },
      { sv: "Hur ofta ska jag ta den?", en: "How often should I take it?" },
      { sv: "biverkningar", en: "side effects" },
    ],
  },
];

export function getSituation(id: string) {
  return situations.find((s) => s.id === id);
}