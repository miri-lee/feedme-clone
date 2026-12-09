// @vitest-environment node
import { afterEach, expect, test, vi } from "vitest";

import { POST } from "./route";

const post = (body: unknown) =>
  POST(new Request("http://localhost/api/convert", { method: "POST", body: JSON.stringify(body) }));

afterEach(() => vi.unstubAllGlobals());

test("잘못된 URL은 400과 오류 코드", async () => {
  const res = await post({ url: "ftp://x" });
  expect(res.status).toBe(400);
  expect((await res.json()).error).toBe("invalid-url");
});

test("성공하면 title, author, markdown을 돌려준다", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(
    `<html><head><title>T</title></head><body><article><h1>T</h1><p>${"글 ".repeat(300)}</p></article></body></html>`)));
  const res = await post({ url: "https://example.com/a" });
  expect(res.status).toBe(200);
  const json = await res.json();
  expect(json.title).toBe("T");
  expect(json.markdown).toContain("글");
});

test("가져오기 실패는 502", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response("no", { status: 500 })));
  const res = await post({ url: "https://example.com/a" });
  expect(res.status).toBe(502);
  expect((await res.json()).error).toBe("fetch-failed");
});
