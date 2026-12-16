import { getSituation, resolveSituation } from "@/lib/situations";
import type { Lang } from "@/lib/i18n/text";

type VariantText = { label: string; scenario: string; userGoal?: string };
type SituationText = {
  title: string;
  description: string;
  scenario: string;
  userGoal: string;
  variantQuestion?: string;
  variants?: Record<string, VariantText>;
};

export const swedishSituations: Record<string, SituationText> = {
  doctor: {
    title: "Hos läkaren",
    description: "Boka en tid och berätta hur du mår för vårdcentralen.",
    scenario: "Du känner dig sjuk och ringer till din vårdcentral. Du pratar med en sjuksköterska.",
    userGoal: "Berätta om dina symtom och boka en tid.",
  },
  "job-interview": {
    title: "Arbetsintervju",
    description: "Välj ett jobb och svara på frågor om dig själv och din erfarenhet.",
    scenario: "Du är på en arbetsintervju.",
    userGoal: "Presentera dig, berätta om din erfarenhet och säg när du kan börja.",
    variantQuestion: "Välj ett jobb",
    variants: {
      cafe: {
        label: "Kafébiträde",
        scenario: "Du är på arbetsintervju för ett jobb som kafébiträde på Café Solen i Stockholm. Du pratar med chefen Sara.",
      },
      warehouse: {
        label: "Lagerarbetare",
        scenario: "Du är på arbetsintervju för ett jobb som lagerarbetare på ett stort lager utanför Stockholm. Du pratar med teamledaren Ahmed.",
      },
      shop: {
        label: "Butiksbiträde",
        scenario: "Du är på arbetsintervju för ett jobb som butiksbiträde i en mataffär. Du pratar med butikschefen Johan.",
      },
      cleaner: {
        label: "Lokalvårdare",
        scenario: "Du är på arbetsintervju för ett jobb som lokalvårdare på ett städföretag. Du pratar med chefen Lena.",
      },
      "nurse-assistant": {
        label: "Undersköterska",
        scenario: "Du är på arbetsintervju för ett jobb som undersköterska på ett äldreboende. Du pratar med enhetschefen Maria.",
      },
      developer: {
        label: "Webbutvecklare",
        scenario: "Du är på arbetsintervju för ett jobb som junior webbutvecklare på ett it-företag i Stockholm. Du pratar med Erik, som är teknisk ledare.",
      },
    },
  },
  pharmacy: {
    title: "På apoteket",
    description: "Hämta ut din medicin, be om råd eller ställ frågor om din medicin.",
    scenario: "Du går till apoteket.",
    userGoal: "Få den hjälp du behöver och förstå hur du ska ta din medicin.",
    variantQuestion: "Varför är du på apoteket?",
    variants: {
      prescription: {
        label: "Hämta ut medicin",
        scenario: "Din läkare har skickat ett e-recept till dig. Du går till apoteket för att hämta ut din medicin. Du pratar med apotekaren.",
        userGoal: "Hämta ut din medicin, visa legitimation och förstå hur du ska ta den.",
      },
      advice: {
        label: "Be om råd",
        scenario: "Du har ett vanligt hälsoproblem (till exempel huvudvärk, allergi, halsont, hosta, magproblem eller torr hud). Du går till apoteket för att få råd och köpa något receptfritt.",
        userGoal: "Berätta om ditt problem, be om ett förslag och välj vad du ska köpa.",
      },
      questions: {
        label: "Frågor om min medicin",
        scenario: "Du har en medicin hemma och har frågor om den (till exempel: kan jag ta den med mat, vilka biverkningar finns det, kan jag dricka alkohol, vad gör jag om jag glömmer en dos). Du går till apoteket för att fråga.",
        userGoal: "Ställ dina frågor om medicinen och förstå svaren.",
      },
    },
  },
};

export type ShownSituation = Required<Pick<SituationText, "title" | "description" | "scenario" | "userGoal">> & {
  variantQuestion?: string;
  variantLabel?: string;
};

export function situationText(id: string, variantId: string | undefined, lang: Lang): ShownSituation | undefined {
  const base = getSituation(id);
  const resolved = resolveSituation(id, variantId);
  if (!base || !resolved) return undefined;

  const english: ShownSituation = {
    title: base.title,
    description: base.description,
    scenario: resolved.scenario,
    userGoal: resolved.userGoal,
    variantQuestion: base.variantQuestion,
    variantLabel: resolved.variantLabel,
  };
  const sv = swedishSituations[id];
  if (lang === "en" || !sv) return english;

  const variant = sv.variants?.[resolved.key.split(":")[1]];
  return {
    title: sv.title,
    description: sv.description,
    scenario: variant?.scenario ?? sv.scenario,
    userGoal: variant?.userGoal ?? sv.userGoal,
    variantQuestion: sv.variantQuestion,
    variantLabel: variant?.label,
  };
}
