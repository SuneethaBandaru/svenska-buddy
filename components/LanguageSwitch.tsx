import { setLanguage } from "@/app/language/actions";
import type { Lang } from "@/lib/i18n/text";

export default function LanguageSwitch({ lang }: { lang: Lang }) {
  const next: Lang = lang === "en" ? "sv" : "en";

  return (
    <form action={setLanguage}>
      <input type="hidden" name="lang" value={next} />
      <button type="submit" lang={next} translate="no"
        className="ml-2 rounded-lg border border-gray-400 px-3 py-2 font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-600">
        {next.toUpperCase()}
        <span className="sr-only"> {next === "sv" ? "Svenska" : "English"}</span>
      </button>
    </form>
  );
}
