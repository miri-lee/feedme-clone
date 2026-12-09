"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

import type { ArticleSnapshot } from "./types";

export type SaveArticleResult =
  | { status: "created" | "updated"; id: string }
  | { status: "unauthenticated" | "error" };

/** Save a conversion result; one row per (owner, URL), re-saving replaces it. */
export async function saveArticle(input: ArticleSnapshot): Promise<SaveArticleResult> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { status: "unauthenticated" };

  const url = input.url.trim();
  const { data: existing } = await supabase
    .from("saved_articles")
    .select("id")
    .eq("user_id", userId)
    .eq("url", url)
    .maybeSingle();

  const { data: row, error } = await supabase
    .from("saved_articles")
    .upsert(
      {
        user_id: userId,
        url,
        title: input.title,
        author: input.author,
        markdown: input.markdown,
        saved_at: new Date().toISOString(),
      },
      { onConflict: "user_id,url" },
    )
    .select("id")
    .single();
  if (error || !row) return { status: "error" };

  revalidatePath("/saved");
  return { status: existing ? "updated" : "created", id: row.id };
}

/** Delete one saved article (RLS limits it to the owner) and return to the list. */
export async function deleteArticle(id: string): Promise<{ status: "error" }> {
  const supabase = await createClient();
  const { error } = await supabase.from("saved_articles").delete().eq("id", id);
  if (error) return { status: "error" };
  revalidatePath("/saved");
  redirect("/saved");
}
