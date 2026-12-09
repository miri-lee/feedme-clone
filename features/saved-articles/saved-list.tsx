import Link from "next/link";
import { BookmarkIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import type { SavedArticleSummary } from "./types";

function domainOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const dateFormat = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "Asia/Seoul" });

export function SavedList({ articles }: { articles: SavedArticleSummary[] }) {
  if (articles.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BookmarkIcon />
          </EmptyMedia>
          <EmptyTitle>아직 저장한 글이 없어요</EmptyTitle>
          <EmptyDescription>변환 결과 화면에서 저장을 누르면 여기에 모여요.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button nativeButton={false} render={<Link href="/" />}>
            글 변환하러 가기
          </Button>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <Card className="py-0">
      <CardContent className="px-0">
        <ul className="divide-y">
          {articles.map((a) => (
            <li key={a.id}>
              <Link
                href={`/saved/${a.id}`}
                className="flex flex-col gap-1 px-4 py-3 transition-colors hover:bg-muted/50 sm:px-6"
              >
                <span className="font-medium text-balance">{a.title}</span>
                <span className="text-sm text-muted-foreground">
                  {domainOf(a.url)} · {dateFormat.format(new Date(a.saved_at))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
