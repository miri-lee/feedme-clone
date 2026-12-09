"use client";

import { useState, type ReactNode } from "react";
import { CircleAlertIcon, XIcon } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import { ResultView } from "./result-view";
import { parseHttpUrl, type ConvertErrorCode, type ConvertResult } from "./shared";

const ERRORS: Record<ConvertErrorCode, [string, string]> = {
  "invalid-url": [
    "올바른 URL이 아니에요",
    "http:// 또는 https://로 시작하는 웹 주소를 입력해 주세요.",
  ],
  "fetch-failed": [
    "페이지를 가져오지 못했어요",
    "사이트가 접근을 막았거나 응답하지 않아요. 잠시 후 다시 시도하거나 다른 주소를 넣어 보세요.",
  ],
  "empty-content": [
    "본문을 찾지 못했어요",
    "이 페이지에서 추출할 수 있는 글이 없어요. 기사나 문서처럼 본문이 있는 페이지인지 확인해 주세요.",
  ],
};

type Status = "idle" | "loading" | "result" | "error";

/** A conversion result together with the URL it was converted from. */
export type ConvertedPage = ConvertResult & { url: string };

export function Converter({
  renderExportActions,
}: {
  /** Extra buttons for the result's 내보내기 row, composed by the page. */
  renderExportActions?: (page: ConvertedPage) => ReactNode;
} = {}) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<ConvertErrorCode | null>(null);
  const [result, setResult] = useState<ConvertedPage | null>(null);

  function reset() {
    setUrl("");
    setStatus("idle");
    setError(null);
    setResult(null);
  }

  async function convert(e: React.FormEvent) {
    e.preventDefault();
    if (status === "loading" || !url.trim()) return;
    if (!parseHttpUrl(url)) {
      setError("invalid-url");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setError(null);
    const submitted = url.trim();
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: submitted }),
      });
      const data = await res.json();
      if (!res.ok) throw data.error;
      setResult({ ...data, url: submitted });
      setStatus("result");
    } catch (err) {
      setError(typeof err === "string" && err in ERRORS ? (err as ConvertErrorCode) : "fetch-failed");
      setStatus("error");
    }
  }

  const loading = status === "loading";

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={convert} className="flex flex-col gap-3 sm:flex-row" noValidate>
        <div className="relative min-w-0 flex-1">
          <Input
            type="text"
            inputMode="url"
            autoComplete="off"
            placeholder="https://example.com/article"
            aria-label="웹 페이지 URL"
            aria-invalid={status === "error" && error === "invalid-url"}
            className="h-10 pr-10"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (status === "error") {
                setStatus("idle");
                setError(null);
              }
            }}
          />
          {url && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="지우기"
              className="absolute top-1 right-1"
              onClick={reset}
            >
              <XIcon />
            </Button>
          )}
        </div>
        <Button type="submit" size="lg" className="h-10" disabled={!url.trim() || loading}>
          {loading ? "변환 중…" : "변환"}
        </Button>
      </form>

      {status === "error" && error && (
        <Alert variant="destructive" role="alert">
          <CircleAlertIcon />
          <AlertTitle>{ERRORS[error][0]}</AlertTitle>
          <AlertDescription>{ERRORS[error][1]}</AlertDescription>
        </Alert>
      )}

      {loading && (
        <Card aria-busy="true" data-testid="loading">
          <CardContent className="flex flex-col gap-3">
            <Skeleton className="h-6 w-3/5" />
            <Skeleton className="h-3.5 w-1/4" />
            <Skeleton className="mt-3 h-3.5 w-full" />
            <Skeleton className="h-3.5 w-[94%]" />
            <Skeleton className="h-3.5 w-[98%]" />
            <Skeleton className="h-3.5 w-[70%]" />
          </CardContent>
        </Card>
      )}

      {status === "result" && result && (
        <ResultView
          key={result.url}
          result={result}
          exportActions={renderExportActions?.(result)}
        />
      )}
    </div>
  );
}
