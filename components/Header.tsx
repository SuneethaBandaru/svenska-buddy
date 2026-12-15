import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/auth/actions";
import Logo from "@/components/Logo";
import NavLinks from "@/components/NavLinks";

export default async function Header() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const loggedIn = !!data?.claims;

  const link =
    "rounded-lg px-3 py-2 font-medium text-gray-800 hover:bg-blue-50 hover:text-sweden-blue focus:outline-none focus:ring-2 focus:ring-blue-600";

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-5">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg text-xl font-extrabold text-sweden-navy focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <Logo />
          Svenska Buddy
        </Link>

        {loggedIn ? (
          <nav aria-label="Main" className="flex flex-wrap items-center gap-1">
            <NavLinks />
            <form action={logout}>
              <button className="ml-2 rounded-lg border border-gray-400 px-3 py-2 font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-600">
                Log out
              </button>
            </form>
          </nav>
        ) : (
          <nav aria-label="Main" className="flex items-center gap-1">
            <Link href="/login" className={link}>
              Log in
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-sweden-blue px-4 py-2 font-semibold text-white hover:bg-sweden-navy focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
            >
              Sign up
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
