import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DeleteArticleButton } from "@/features/saved-articles/delete-button";
import { ResultView } from "@/features/url-to-markdown/result-view";
import { createClient } from "@/lib/supabase/server";

export default async function SavedArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect(`/auth/login?next=/saved/${encodeURIComponent(id)}`);

  // RLS hides other users' rows, so theirs look the same as a missing one.
  const { data: article } = await supabase
    .from("saved_articles")
    .select("id, url, title, author, markdown")
    .eq("id", id)
    .maybeSingle();
  if (!article) notFound();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 break-keep sm:px-6">
      <div>
        <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/saved" />}>
          <ArrowLeftIcon data-icon="inline-start" />
          저장한 글
        </Button>
      </div>
      <ResultView
        result={article}
        sourceUrl={article.url}
        exportActions={<DeleteArticleButton id={article.id} />}
      />
    </main>
  );
}
