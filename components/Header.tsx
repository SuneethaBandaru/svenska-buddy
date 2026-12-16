import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import LanguageSwitch from "@/components/LanguageSwitch";
import Logo from "@/components/Logo";
import LogoutButton from "@/components/LogoutButton";
import NavLinks from "@/components/NavLinks";
import { getLang } from "@/lib/i18n/server";
import { text } from "@/lib/i18n/text";

export default async function Header() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const loggedIn = !!data?.claims;
  const lang = await getLang();
  const t = text[lang].nav;

  const link =
    "rounded-lg px-3 py-2 font-medium text-gray-800 hover:bg-blue-50 hover:text-sweden-blue focus:outline-none focus:ring-2 focus:ring-blue-600";

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-5">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg text-xl font-extrabold text-sweden-navy focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <Logo />
          <span translate="no">Svenska Buddy</span>
        </Link>

        {loggedIn ? (
          <nav
            aria-label={t.main}
            className="flex w-full flex-wrap items-center gap-1 md:w-auto"
          >
            <NavLinks />
            <LanguageSwitch lang={lang} />
            <LogoutButton />
          </nav>
        ) : (
          <nav
            aria-label={t.main}
            className="flex w-full items-center gap-1 md:w-auto"
          >
            <LanguageSwitch lang={lang} />
            <Link href="/login" className={link}>
              {t.logIn}
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-sweden-blue px-4 py-2 font-semibold text-white hover:bg-sweden-navy focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
            >
              {t.signUp}
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
