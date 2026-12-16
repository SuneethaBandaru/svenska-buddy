"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLang, getText } from "@/lib/i18n/server";

export type AuthState = { error: string | null };

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const t = (await getText()).auth;
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: t.enterEmailPassword };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: t.wrongLogin };

  redirect("/");
}

export async function signup(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const t = (await getText()).auth;
  const displayName = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!displayName || !email) return { error: t.enterNameEmail };
  if (password.length < 8) return { error: t.shortPassword };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } }, // saved to profiles by the trigger
  });
 
  if (error) return { error: (await getLang()) === "en" ? error.message : t.signupFailed };

  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}