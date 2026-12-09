// 서버(convert.ts)와 클라이언트(converter.tsx)가 함께 쓰는 가벼운 정의.
// jsdom 같은 서버 전용 의존성을 끌어오지 않도록 분리했다.
export type ConvertErrorCode = "invalid-url" | "fetch-failed" | "empty-content";

export type ConvertResult = { title: string; author: string; markdown: string };

export function parseHttpUrl(input: string): URL | null {
  try {
    const url = new URL(input.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}
