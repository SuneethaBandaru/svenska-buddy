export type Variant = {
  id: string;
  label: string;
  emoji: string;
  aiEmoji: string;
  scenario: string;
  aiRole: string;
  starter: string;
  usefulWords: { sv: string; en: string }[];
  userGoal?: string;
  steps?: string[];
};

export type ListenLink = {
  title: string;
  url: string;
  kind: "video" | "podcast";
  source: string;
};

export type Situation = {
  id: string;
  title: string;
  emoji: string;
  aiEmoji: string;
  description: string;
  scenario: string;
  aiRole: string;
  userGoal: string;
  steps: string[];
  starter: string;
  usefulWords: { sv: string; en: string }[];
  variantQuestion?: string;
  variants?: Variant[];
  /** Videos and podcasts to listen to before practising. They open on the other site. */
  listen?: ListenLink[];
};

export type ResolvedSituation = Situation & { key: string; variantLabel?: string };

export const situations: Situation[] = [
  {
    id: "doctor",
    title: "At the doctor",
    emoji: "🩺",
    aiEmoji: "🧑‍⚕️",
    description: "Book a time and explain how you feel at the vårdcentral.",
    scenario: "You feel sick and call your vårdcentral (health centre). You talk to a nurse.",
    aiRole: "a friendly nurse who answers the phone at a Swedish vårdcentral",
    userGoal: "Explain your symptoms and book an appointment.",
    steps: [
      "Ask what the problem is",
      "Ask how long the user has felt like this",
      "Ask for the user's personnummer",
      "Offer a time for an appointment",
      "Confirm the time and say goodbye",
    ],
    starter: "Hej, du har kommit till vårdcentralen. Jag heter Anna och är sjuksköterska. Hur kan jag hjälpa dig?",
    usefulWords: [
      { sv: "Jag har ont i …", en: "I have pain in …" },
      { sv: "feber", en: "fever" },
      { sv: "boka en tid", en: "book an appointment" },
      { sv: "personnummer", en: "personal ID number" },
    ],
    listen: [
      { title: "Boka tid på vårdcentralen", url: "https://www.youtube.com/watch?v=Qu0ptI3O-5s", kind: "video", source: "YouTube" },
      { title: "Dialoger hos läkaren och på vårdcentralen", url: "https://www.youtube.com/watch?v=jeBOxi1DyFI", kind: "video", source: "YouTube" },
    ],
  },
  {
    id: "job-interview",
    title: "Job interview",
    emoji: "💼",
    aiEmoji: "👩‍💼",
    description: "Choose a job and answer questions about yourself and your experience.",
    scenario: "You have a job interview.",
    aiRole: "a kind manager interviewing the user for a job",
    userGoal: "Introduce yourself, talk about your experience and say when you can start.",
    steps: [
      "Ask the user to introduce themselves",
      "Ask about earlier work experience",
      "Ask why they want this job",
      "Ask one simple question about a typical task in this job",
      "Ask if they want to work full-time or part-time",
      "Ask when they can start, then thank them and end the interview",
    ],
    starter: "Hej och välkommen! Kan du berätta lite om dig själv?",
    usefulWords: [
      { sv: "Jag heter …", en: "My name is …" },
      { sv: "erfarenhet", en: "experience" },
      { sv: "Jag har jobbat som …", en: "I have worked as …" },
      { sv: "heltid / deltid", en: "full-time / part-time" },
      { sv: "Jag kan börja …", en: "I can start …" },
    ],
    listen: [
      { title: "David går på arbetsintervju", url: "https://www.youtube.com/watch?v=3eCHpQEwPik", kind: "video", source: "YouTube" },
      { title: "7 tips på en arbetsintervju (med undertexter)", url: "https://www.youtube.com/watch?v=Oj6kH4fxmRk", kind: "video", source: "YouTube" },
      { title: "Förbered dig för anställningsintervjun – på lätt svenska", url: "https://arbetsformedlingen.se/play/podcast/ny-i-sverige-podden/forbered-dig-for-anstallningsintervjun-pa-latt-svenska", kind: "podcast", source: "Arbetsförmedlingen" },
    ],
    variantQuestion: "Choose a job",
    variants: [
      {
        id: "cafe",
        label: "Café worker",
        emoji: "☕",
        aiEmoji: "👩‍💼",
        scenario: "You have a job interview for a job as a café worker (kafébiträde) at Café Solen in Stockholm. You talk to the manager, Sara.",
        aiRole: "Sara, a kind manager at Café Solen in Stockholm, interviewing the user for a job as kafébiträde (café worker)",
        starter: "Hej och välkommen till Café Solen! Jag heter Sara och är chef här. Kan du berätta lite om dig själv?",
        usefulWords: [
          { sv: "kassa", en: "cash register" },
          { sv: "kund", en: "customer" },
        ],
      },
      {
        id: "warehouse",
        label: "Warehouse worker",
        emoji: "📦",
        aiEmoji: "👷",
        scenario: "You have a job interview for a job as a warehouse worker (lagerarbetare) at a large warehouse outside Stockholm. You talk to the team leader, Ahmed.",
        aiRole: "Ahmed, a friendly team leader at a large warehouse, interviewing the user for a job as lagerarbetare (warehouse worker)",
        starter: "Hej och välkommen! Jag heter Ahmed och är teamledare på lagret. Kan du berätta lite om dig själv?",
        usefulWords: [
          { sv: "skift", en: "shift" },
          { sv: "truckkort", en: "forklift licence" },
        ],
      },
      {
        id: "shop",
        label: "Shop assistant",
        emoji: "🛒",
        aiEmoji: "🧑‍💼",
        scenario: "You have a job interview for a job as a shop assistant (butiksbiträde) at a grocery store. You talk to the store manager, Johan.",
        aiRole: "Johan, a friendly store manager at a Swedish grocery store, interviewing the user for a job as butiksbiträde (shop assistant)",
        starter: "Hej och välkommen! Jag heter Johan och är butikschef. Kan du berätta lite om dig själv?",
        usefulWords: [
          { sv: "fylla på varor", en: "restock goods" },
          { sv: "hjälpa kunder", en: "help customers" },
        ],
      },
      {
        id: "cleaner",
        label: "Cleaner",
        emoji: "🧹",
        aiEmoji: "👩‍💼",
        scenario: "You have a job interview for a job as a cleaner (lokalvårdare) at a cleaning company. You talk to the manager, Lena.",
        aiRole: "Lena, a kind manager at a Swedish cleaning company, interviewing the user for a job as lokalvårdare (cleaner)",
        starter: "Hej och välkommen! Jag heter Lena och är chef på städföretaget. Kan du berätta lite om dig själv?",
        usefulWords: [
          { sv: "städa", en: "to clean" },
          { sv: "schema", en: "schedule" },
        ],
      },
      {
        id: "nurse-assistant",
        label: "Assistant nurse",
        emoji: "👵",
        aiEmoji: "👩‍⚕️",
        scenario: "You have a job interview for a job as an assistant nurse (undersköterska) at an elderly home (äldreboende). You talk to the unit manager, Maria.",
        aiRole: "Maria, a warm unit manager at a Swedish äldreboende (elderly home), interviewing the user for a job as undersköterska (assistant nurse)",
        starter: "Hej och välkommen! Jag heter Maria och är enhetschef här på äldreboendet. Kan du berätta lite om dig själv?",
        usefulWords: [
          { sv: "äldreboende", en: "elderly home" },
          { sv: "ta hand om", en: "take care of" },
        ],
      },
      {
        id: "developer",
        label: "Web developer",
        emoji: "💻",
        aiEmoji: "👨‍💻",
        scenario: "You have a job interview for a job as a junior web developer (webbutvecklare) at an IT company in Stockholm. You talk to the tech lead, Erik.",
        aiRole: "Erik, a friendly tech lead at an IT company in Stockholm, interviewing the user for a job as junior webbutvecklare (web developer)",
        starter: "Hej och välkommen! Jag heter Erik och är teknisk ledare här. Kan du berätta lite om dig själv?",
        usefulWords: [
          { sv: "Jag kan programmera i …", en: "I can program in …" },
          { sv: "jobba i team", en: "work in a team" },
        ],
      },
    ],
  },
  {
    id: "pharmacy",
    title: "At the pharmacy",
    emoji: "💊",
    aiEmoji: "🧑‍🔬",
    description: "Pick up your prescription, ask for advice or ask questions about your medicine.",
    scenario: "You go to the pharmacy (apoteket).",
    aiRole: "a helpful pharmacist at a Swedish apotek",
    userGoal: "Get the help you need and understand how to take your medicine.",
    steps: [
      "Ask what the user needs help with",
      "Help the user",
      "Ask if they need anything else and say goodbye",
    ],
    starter: "Hej! Välkommen till apoteket. Vad kan jag hjälpa dig med?",
    usefulWords: [
      { sv: "Hur ofta ska jag ta den?", en: "How often should I take it?" },
      { sv: "biverkningar", en: "side effects" },
      { sv: "Kan du rekommendera något?", en: "Can you recommend something?" },
    ],
    listen: [
      { title: "På apoteket – läsa och förstå (SFI A/B)", url: "https://www.youtube.com/watch?v=EnURx4zC728", kind: "video", source: "YouTube" },
      { title: "På apoteket: Jag behöver hjälp!", url: "https://small-talk-cafe-learn-swedish-in-minutes.castos.com/episodes/s1e4-pa-apoteket-jag-behover-hjalp", kind: "podcast", source: "Small Talk Café" },
    ],
    variantQuestion: "Why are you at the pharmacy?",
    variants: [
      {
        id: "prescription",
        label: "Pick up prescription",
        emoji: "📄",
        aiEmoji: "🧑‍🔬",
        scenario: "Your doctor has sent an e-prescription (e-recept) for you. You go to the pharmacy (apoteket) to pick up your medicine. You talk to the pharmacist.",
        aiRole: "a helpful pharmacist at a Swedish apotek, helping the user pick up medicine that a doctor has prescribed (e-recept)",
        userGoal: "Pick up your prescribed medicine, show ID, and understand how to take it.",
        steps: [
          "Ask how you can help",
          "Ask for the user's ID card (legitimation) or personnummer to find the e-prescription",
          "Say you found the prescription, name the medicine type in general terms (for example 'antibiotika'), and ask if this is the first time they take it",
          "Explain in general that they should take it exactly as the doctor wrote on the label, and ask if they have questions",
          "Tell the price in general terms, ask how they want to pay (kort eller Swish), then say goodbye",
        ],
        starter: "Hej! Välkommen till apoteket. Vad kan jag hjälpa dig med idag?",
        usefulWords: [
          { sv: "Jag ska hämta ut medicin", en: "I'm going to pick up medicine" },
          { sv: "recept / e-recept", en: "prescription / e-prescription" },
          { sv: "legitimation", en: "ID card" },
          { sv: "Min läkare har skrivit ut …", en: "My doctor has prescribed …" },
        ],
      },
      {
        id: "advice",
        label: "Ask for advice",
        emoji: "🤒",
        aiEmoji: "🧑‍🔬",
        scenario: "You have a common health problem (for example headache, allergy, sore throat, cough, stomach problems or dry skin). You go to the pharmacy (apoteket) to ask for advice and buy something without a prescription.",
        aiRole: "a helpful pharmacist at a Swedish apotek, giving advice about common, minor health problems and non-prescription products",
        userGoal: "Explain your problem, ask for a suggestion and choose what to buy.",
        steps: [
          "Ask what the problem is",
          "Ask one or two simple follow-up questions (for example how long they have had it, and if they take other medicines)",
          "Suggest one or two common types of non-prescription products in general terms (for example 'allergitabletter', 'nässpray', 'smärtstillande', 'halstabletter', 'mjukgörande kräm')",
          "Answer if the user is unsure which one to choose, and tell them to read the package for how to take it",
          "Say when to contact 1177 or a doctor (for example if it does not get better in a few days), then ask if they need anything else and say goodbye",
        ],
        starter: "Hej! Välkommen till apoteket. Vad kan jag hjälpa dig med?",
        usefulWords: [
          { sv: "Jag har ont i halsen / huvudet / magen", en: "I have a sore throat / headache / stomach ache" },
          { sv: "Jag är allergisk mot …", en: "I'm allergic to …" },
          { sv: "receptfritt", en: "without prescription" },
          { sv: "Vilken är bäst för mig?", en: "Which one is best for me?" },
        ],
      },
      {
        id: "questions",
        label: "Questions about my medicine",
        emoji: "❓",
        aiEmoji: "🧑‍🔬",
        scenario: "You have a medicine at home and you have questions about it (for example: can I take it with food, what are the side effects, can I drink alcohol, what if I forget a dose). You go to the pharmacy (apoteket) to ask.",
        aiRole: "a helpful pharmacist at a Swedish apotek, answering the user's general questions about a medicine they already have",
        userGoal: "Ask your questions about your medicine and understand the answers.",
        steps: [
          "Ask what medicine or what kind of medicine it is, in general",
          "Ask what the user wonders about",
          "Give a short, general answer and tell them the package leaflet (bipacksedeln) has the exact information",
          "Ask if they have more questions and answer them in the same general way",
          "Say that for personal medical questions they should talk to their doctor or call 1177, then say goodbye",
        ],
        starter: "Hej! Välkommen till apoteket. Vad kan jag hjälpa dig med?",
        usefulWords: [
          { sv: "Kan jag ta den med mat?", en: "Can I take it with food?" },
          { sv: "Jag glömde att ta en dos", en: "I forgot to take a dose" },
          { sv: "bipacksedel", en: "package leaflet" },
          { sv: "Kan jag dricka alkohol?", en: "Can I drink alcohol?" },
        ],
      },
    ],
  },
];

export function getSituation(id: string) {
  return situations.find((s) => s.id === id);
}

export function resolveSituation(id: string, variantId?: string): ResolvedSituation | undefined {
  const base = getSituation(id);
  if (!base) return undefined;

  const variant = base.variants?.find((v) => v.id === variantId) ?? base.variants?.[0];
  if (!variant) return { ...base, key: base.id };

  return {
    ...base,
    scenario: variant.scenario,
    aiRole: variant.aiRole,
    starter: variant.starter,
    aiEmoji: variant.aiEmoji,
    userGoal: variant.userGoal ?? base.userGoal,
    steps: variant.steps ?? base.steps,
    usefulWords: [...variant.usefulWords, ...base.usefulWords],
    key: `${base.id}:${variant.id}`,
    variantLabel: variant.label,
  };
}