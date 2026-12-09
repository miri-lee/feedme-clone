// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";

import { ConvertError, convertUrl, parseHttpUrl } from "./convert";

const article = (extra = "") =>
  `<html><head><title>예제 글</title>${extra}</head><body><nav>메뉴메뉴</nav><article><h1>예제 글</h1><p>${"본문 문장입니다. ".repeat(60)}</p></article></body></html>`;

function mockFetch(body: string, init: ResponseInit = { status: 200 }) {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(body, init)));
}

afterEach(() => vi.unstubAllGlobals());

test("http·https 주소만 받는다", () => {
  expect(parseHttpUrl("https://example.com/a")?.hostname).toBe("example.com");
  expect(parseHttpUrl("ftp://example.com")).toBeNull();
  expect(parseHttpUrl("javascript:alert(1)")).toBeNull();
  expect(parseHttpUrl("not a url")).toBeNull();
});

test("잘못된 URL은 invalid-url 오류", async () => {
  await expect(convertUrl("abc")).rejects.toMatchObject({ code: "invalid-url" });
});

test("본문을 Markdown으로 바꾸고 제목을 돌려준다, 저자가 없으면 빈 값", async () => {
  mockFetch(article());
  const r = await convertUrl("https://example.com/post");
  expect(r.title).toBe("예제 글");
  expect(r.author).toBe("");
  expect(r.markdown).toContain("본문 문장입니다.");
  expect(r.markdown).not.toContain("메뉴메뉴");
});

test("메타 태그의 저자를 돌려준다", async () => {
  mockFetch(article('<meta name="author" content="김서연">'));
  expect((await convertUrl("https://example.com/post")).author).toBe("김서연");
});

test("가져오기 실패는 fetch-failed 오류", async () => {
  mockFetch("blocked", { status: 403 });
  await expect(convertUrl("https://example.com/x")).rejects.toMatchObject({ code: "fetch-failed" });
  vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("network"); }));
  await expect(convertUrl("https://example.com/x")).rejects.toBeInstanceOf(ConvertError);
});

test("본문이 비면 empty-content 오류", async () => {
  mockFetch("<html><head><title>x</title></head><body></body></html>");
  await expect(convertUrl("https://example.com/x")).rejects.toMatchObject({ code: "empty-content" });
});
