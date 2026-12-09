import { expect, test } from "vitest";

import {
  buildHandoffText,
  buildLlmUrl,
  decideHandoff,
  markdownFileName,
  MAX_ENCODED_LENGTH,
} from "./llm-handoff";

test("프롬프트가 있으면 본문 앞에 붙이고, 없음이면 본문만 쓴다", () => {
  expect(buildHandoffText("요약해줘", "본문")).toBe("요약해줘\n\n본문");
  expect(buildHandoffText("", "본문")).toBe("본문");
  expect(buildHandoffText("   ", "본문")).toBe("본문");
});

test("ChatGPT와 Claude 주소는 q 쿼리에 텍스트를 담는다", () => {
  const gpt = new URL(buildLlmUrl("chatgpt", "a b&c"));
  expect(gpt.origin + gpt.pathname).toBe("https://chatgpt.com/");
  expect(gpt.searchParams.get("q")).toBe("a b&c");
  const claude = new URL(buildLlmUrl("claude", "안녕"));
  expect(claude.origin + claude.pathname).toBe("https://claude.ai/new");
  expect(claude.searchParams.get("q")).toBe("안녕");
});

test("짧은 글은 URL로, 인코딩 길이가 한도를 넘으면 클립보드로 보낸다", () => {
  expect(decideHandoff("짧은 글")).toBe("url");
  expect(decideHandoff("a".repeat(MAX_ENCODED_LENGTH))).toBe("clipboard");
  // 한글은 인코딩하면 길어지므로 글자 수보다 먼저 한도에 닿는다.
  expect(decideHandoff("가".repeat(MAX_ENCODED_LENGTH / 9 + 1))).toBe("clipboard");
});

test("파일명은 제목에서 만들고 금지 문자를 뺀다", () => {
  expect(markdownFileName("Next.js 16: 캐싱/변화?")).toBe("Next.js 16 캐싱 변화.md");
  expect(markdownFileName("   ")).toBe("page.md");
});
