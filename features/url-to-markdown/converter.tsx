"use client";

import { useState } from "react";
import {
  CircleAlertIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  XIcon,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import {
  buildHandoffText,
  buildLlmUrl,
  decideHandoff,
  markdownFileName,
  type LlmTarget,
} from "./llm-handoff";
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

const PRESETS = ["없음", "요약해줘", "한국어로 번역해줘", "쉽게 설명해줘", "직접 입력"];
const NONE = PRESETS[0];
const CUSTOM = "직접 입력";
const TARGETS: { id: LlmTarget; label: string }[] = [
  { id: "chatgpt", label: "ChatGPT" },
  { id: "claude", label: "Claude" },
];

type Status = "idle" | "loading" | "result" | "error";

export function Converter() {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<ConvertErrorCode | null>(null);
  const [result, setResult] = useState<ConvertResult | null>(null);
  const [preset, setPreset] = useState(NONE);
  const [custom, setCustom] = useState("");

  function reset() {
    setUrl("");
    setStatus("idle");
    setError(null);
    setResult(null);
    setPreset(NONE);
    setCustom("");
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
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw data.error;
      setResult(data);
      setStatus("result");
    } catch (err) {
      setError(typeof err === "string" && err in ERRORS ? (err as ConvertErrorCode) : "fetch-failed");
      setStatus("error");
    }
  }

  const promptText = preset === NONE ? "" : preset === CUSTOM ? custom : preset;

  async function copyMarkdown() {
    if (!result) return;
    await navigator.clipboard.writeText(result.markdown);
    toast.success("Markdown을 복사했어요");
  }

  function download() {
    if (!result) return;
    const name = markdownFileName(result.title);
    const href = URL.createObjectURL(
      new Blob([result.markdown], { type: "text/markdown;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = href;
    a.download = name;
    a.click();
    URL.revokeObjectURL(href);
    toast.success("다운로드를 시작했어요", { description: name });
  }

  async function openIn(target: LlmTarget, label: string) {
    if (!result) return;
    const text = buildHandoffText(promptText, result.markdown);
    if (decideHandoff(text) === "url") {
      window.open(buildLlmUrl(target, text), "_blank", "noopener");
      toast.success(`${label} 새 대화를 열었어요`, {
        description: promptText.trim()
          ? `“${promptText.trim()}” + 본문이 함께 전달돼요.`
          : "본문이 함께 전달돼요.",
      });
      return;
    }
    await navigator.clipboard.writeText(text);
    window.open(buildLlmUrl(target, ""), "_blank", "noopener");
    toast.success("프롬프트와 본문 전체를 복사했어요", {
      description: `${label} 새 대화에 붙여넣기(Ctrl+V) 하세요.`,
      duration: 6000,
    });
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
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl leading-snug font-semibold tracking-tight text-balance break-keep">
              {result.title}
            </h2>
            {result.author && <p className="text-sm text-muted-foreground">{result.author}</p>}
          </div>

          <Card>
            <CardContent className="flex flex-col gap-4">
              <section className="flex flex-col gap-2">
                <h3 className="text-xs font-medium text-muted-foreground">내보내기</h3>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={copyMarkdown}>
                    <CopyIcon data-icon="inline-start" />
                    복사하기
                  </Button>
                  <Button variant="outline" onClick={download}>
                    <DownloadIcon data-icon="inline-start" />
                    .md 다운로드
                  </Button>
                </div>
              </section>
              <hr className="border-border" />
              <section className="flex flex-col gap-2">
                <h3 className="text-xs font-medium text-muted-foreground">
                  LLM으로 열기 · 프롬프트 (선택)
                </h3>
                <ToggleGroup
                  aria-label="프롬프트"
                  variant="outline"
                  spacing={1.5}
                  className="flex-wrap"
                  value={[preset]}
                  onValueChange={(v) => v[0] && setPreset(v[0])}
                >
                  {PRESETS.map((p) => (
                    <ToggleGroupItem
                      key={p}
                      value={p}
                      className="rounded-full px-3 data-[pressed]:border-primary data-[pressed]:bg-primary data-[pressed]:text-primary-foreground"
                    >
                      {p}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                {preset === CUSTOM && (
                  <div className="flex flex-col gap-1.5">
                    <Input
                      autoFocus
                      aria-label="직접 입력 프롬프트"
                      placeholder="예: 핵심만 세 줄로 정리해줘"
                      value={custom}
                      onChange={(e) => setCustom(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">한 번만 쓰이고 저장되지 않아요.</p>
                  </div>
                )}
                <div className="mt-1 flex flex-wrap gap-2">
                  {TARGETS.map((t) => (
                    <Button key={t.id} onClick={() => openIn(t.id, t.label)}>
                      {t.label}로 열기
                      <ExternalLinkIcon data-icon="inline-end" />
                    </Button>
                  ))}
                </div>
              </section>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <article className="markdown-body text-[15px]">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.markdown}</ReactMarkdown>
              </article>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
