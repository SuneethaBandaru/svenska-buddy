"use client";

import { createContext, useContext } from "react";
import { text, type Lang } from "@/lib/i18n/text";

const LanguageContext = createContext<Lang>("en");

export default function LanguageProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LanguageContext.Provider value={lang}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const lang = useContext(LanguageContext);
  return { lang, t: text[lang] };
}
