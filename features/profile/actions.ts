"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

export type UpdateDisplayNameState = { status: "idle" | "success" | "error"; message?: string };

const MAX_DISPLAY_NAME_LENGTH = 50;

export async function updateDisplayName(
  _prev: UpdateDisplayNameState,
  formData: FormData,
): Promise<UpdateDisplayNameState> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { status: "error", message: "다시 로그인해 주세요." };

  const raw = String(formData.get("display_name") ?? "").trim();
  if (raw.length > MAX_DISPLAY_NAME_LENGTH) {
    return { status: "error", message: `표시 이름은 ${MAX_DISPLAY_NAME_LENGTH}자까지 쓸 수 있습니다.` };
  }

  // RLS limits this to the caller's own row; the filter just targets it.
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: raw || null })
    .eq("id", userId);
  if (error) return { status: "error", message: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." };

  revalidatePath("/settings");
  return { status: "success", message: "저장했습니다." };
}
