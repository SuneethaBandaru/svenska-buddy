"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getText } from "@/lib/i18n/server";

export async function saveWord(word: string, meaning: string, situation: string) {
  const t = await getText();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { ok: false, message: t.common.pleaseLogIn };

  const { error } = await supabase.from("saved_words").upsert(
    { user_id: userId, word: word.slice(0, 80), meaning: meaning.slice(0, 120), situation },
    { onConflict: "user_id,word", ignoreDuplicates: true }
  );
  if (error) return { ok: false, message: t.words.saveFailed };
  revalidatePath("/words");
  return { ok: true, message: "Saved" };
}

export async function deleteWord(word: string) {
  const t = await getText();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { ok: false, message: t.common.pleaseLogIn };

  const { error } = await supabase.from("saved_words").delete().eq("user_id", userId).eq("word", word);
  if (error) return { ok: false, message: t.words.removeFailed };
  revalidatePath("/words");
  return { ok: true, message: "Removed" };
}
