"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookmarkIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { saveArticle } from "./actions";
import type { ArticleSnapshot } from "./types";

export function SaveButton({ signedIn, article }: { signedIn: boolean; article: ArticleSnapshot }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const toListAction = { label: "목록 보기", onClick: () => router.push("/saved") };

  function save() {
    if (!signedIn) {
      toast.info("로그인하면 저장할 수 있어요", {
        description: <Link href="/auth/login?next=/" className="underline">로그인하러 가기</Link>,
      });
      return;
    }
    startTransition(async () => {
      const result = await saveArticle(article);
      if (result.status === "created") toast.success("저장했어요", { action: toListAction });
      else if (result.status === "updated")
        toast.success("저장한 글을 최신 내용으로 바꿨어요", { action: toListAction });
      else if (result.status === "unauthenticated")
        toast.error("다시 로그인해 주세요", { description: "로그인이 만료됐어요." });
      else toast.error("저장하지 못했어요", { description: "잠시 후 다시 시도해 주세요." });
    });
  }

  return (
    <Button variant="outline" onClick={save} disabled={pending}>
      <BookmarkIcon data-icon="inline-start" />
      저장
    </Button>
  );
}
