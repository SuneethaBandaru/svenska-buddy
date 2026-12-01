import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/auth/actions";

export default async function PracticePage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, level")
    .eq("id", data?.claims?.sub ?? "")
    .single();

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-3xl font-bold">Hej {profile?.display_name ?? "there"}! 👋</h1>
      <p className="mt-2 text-gray-700">Your level: {profile?.level ?? "beginner"}</p>
      <p className="mt-6">The practice situations will come here.</p>

      <form action={logout} className="mt-8">
        <button type="submit"
          className="rounded-lg border border-gray-400 px-4 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600">
          Log out
        </button>
      </form>
    </main>
  );
}