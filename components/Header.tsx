import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/auth/actions";

export default async function Header() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const loggedIn = !!data?.claims;

  const link = "rounded-lg px-3 py-2 font-medium hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600";

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3">
        <Link href={loggedIn ? "/practice" : "/"} className="text-xl font-bold text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600">
          <span aria-hidden="true">🇸🇪</span> Svenska Buddy
        </Link>

        {loggedIn ? (
          <nav aria-label="Main" className="flex items-center gap-1">
            <Link href="/practice" className={link}>Practise</Link>
            <Link href="/words" className={link}>Word bank</Link>
            <Link href="/progress" className={link}>Progress</Link>
            <form action={logout}>
              <button className="ml-2 rounded-lg border border-gray-400 px-3 py-2 font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-600">
                Log out
              </button>
            </form>
          </nav>
        ) : (
          <nav aria-label="Main" className="flex gap-1">
            <Link href="/login" className={link}>Log in</Link>
            <Link href="/signup" className="rounded-lg bg-blue-700 px-3 py-2 font-medium text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2">
              Sign up
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}