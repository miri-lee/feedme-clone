export type LlmTarget = "chatgpt" | "claude";

// 인코딩된 쿼리가 이 길이를 넘으면 URL로 보내지 않고 클립보드로 넘긴다.
export const MAX_ENCODED_LENGTH = 6000;

export function buildHandoffText(prompt: string, markdown: string): string {
  const p = prompt.trim();
  return p ? `${p}\n\n${markdown}` : markdown;
}

export function buildLlmUrl(target: LlmTarget, text: string): string {
  const base = target === "chatgpt" ? "https://chatgpt.com/" : "https://claude.ai/new";
  return `${base}?q=${encodeURIComponent(text)}`;
}

export function decideHandoff(text: string): "url" | "clipboard" {
  return encodeURIComponent(text).length < MAX_ENCODED_LENGTH ? "url" : "clipboard";
}

export function markdownFileName(title: string): string {
  const base = title
    .replace(/[\/:*?"<>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return `${base || "page"}.md`;
}
