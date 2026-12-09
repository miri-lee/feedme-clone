"use client";

import { useState, type ReactNode } from "react";
import { CopyIcon, DownloadIcon, ExternalLinkIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import {
  buildHandoffText,
  buildLlmUrl,
  decideHandoff,
  markdownFileName,
  type LlmTarget,
} from "./llm-handoff";
import type { ConvertResult } from "./shared";

const PRESETS = ["없음", "요약해줘", "한국어로 번역해줘", "쉽게 설명해줘", "직접 입력"];
const NONE = PRESETS[0];
const CUSTOM = "직접 입력";
const TARGETS: { id: LlmTarget; label: string }[] = [
  { id: "chatgpt", label: "ChatGPT" },
  { id: "claude", label: "Claude" },
];

/**
 * A conversion result with its export and LLM hand-off actions.
 * `exportActions` adds buttons to the 내보내기 row; `sourceUrl` links to the original page.
 */
export function ResultView({
  result,
  sourceUrl,
  exportActions,
}: {
  result: ConvertResult;
  sourceUrl?: string;
  exportActions?: ReactNode;
}) {
  const [preset, setPreset] = useState(NONE);
  const [custom, setCustom] = useState("");

  const promptText = preset === NONE ? "" : preset === CUSTOM ? custom : preset;

  async function copyMarkdown() {
    await navigator.clipboard.writeText(result.markdown);
    toast.success("Markdown을 복사했어요");
  }

  function download() {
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

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl leading-snug font-semibold tracking-tight text-balance break-keep">
          {result.title}
        </h2>
        {result.author && <p className="text-sm text-muted-foreground">{result.author}</p>}
        {sourceUrl && (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm break-all text-muted-foreground underline-offset-4 hover:underline"
          >
            {sourceUrl}
            <ExternalLinkIcon className="size-3.5 shrink-0" />
          </a>
        )}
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
              {exportActions}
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
  );
}
