import { cookies } from "next/headers";
import { isLang, text, type Lang } from "@/lib/i18n/text";

export const LANG_COOKIE = "lang";

export async function getLang(): Promise<Lang> {
  const value = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(value) ? value : "en";
}

export async function getText() {
  return text[await getLang()];
}
