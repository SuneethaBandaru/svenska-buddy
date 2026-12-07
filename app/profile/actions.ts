"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isLevel } from "@/lib/levels";

export async function setLevel(level: string) {
  if (!isLevel(level)) return { ok: false, message: "Unknown level." };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { ok: false, message: "Please log in." };

  const { error } = await supabase.from("profiles").update({ level }).eq("id", userId);
  if (error) return { ok: false, message: "Could not save your level. Please try again." };

  revalidatePath("/practice");
  revalidatePath("/progress");
  return { ok: true, message: "Saved" };
}
