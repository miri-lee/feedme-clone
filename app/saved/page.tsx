import { redirect } from "next/navigation";

import { SavedList } from "@/features/saved-articles/saved-list";
import { createClient } from "@/lib/supabase/server";

export default async function SavedPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/auth/login?next=/saved");

  // RLS returns only the caller's rows.
  const { data: articles, error } = await supabase
    .from("saved_articles")
    .select("id, title, url, saved_at")
    .order("saved_at", { ascending: false });

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 break-keep sm:px-6">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">저장한 글</h1>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          저장한 글을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      ) : (
        <SavedList articles={articles ?? []} />
      )}
    </main>
  );
}
