"use server";

import { cookies } from "next/headers";
import { LANG_COOKIE } from "@/lib/i18n/server";
import { isLang } from "@/lib/i18n/text";

export async function setLanguage(formData: FormData) {
  const lang = formData.get("lang");
  if (!isLang(lang)) return;

  // Next.js shows the page again in the new language when a cookie changes
  (await cookies()).set(LANG_COOKIE, lang, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
}
