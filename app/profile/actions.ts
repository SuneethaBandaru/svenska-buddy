"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isLevel } from "@/lib/levels";
import { getText } from "@/lib/i18n/server";

export async function setLevel(level: string) {
  const t = await getText();
  if (!isLevel(level)) return { ok: false, message: t.level.unknown };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { ok: false, message: t.common.pleaseLogIn };

  const { error } = await supabase.from("profiles").update({ level }).eq("id", userId);
  if (error) return { ok: false, message: t.level.notSaved };

  revalidatePath("/practice");
  revalidatePath("/progress");
  return { ok: true, message: "Saved" };
}
