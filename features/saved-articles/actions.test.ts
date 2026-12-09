import { beforeEach, expect, test, vi } from "vitest";

const state = vi.hoisted(() => ({
  sub: "user-1" as string | null,
  existing: null as { id: string } | null,
  upsertError: null as unknown,
  upserted: [] as unknown[],
}));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getClaims: async () => ({ data: state.sub ? { claims: { sub: state.sub } } : null }) },
    from: () => ({
      select: () => ({
        eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: state.existing }) }) }),
      }),
      upsert: (row: unknown) => {
        state.upserted.push(row);
        return { select: () => ({ single: async () => ({ data: { id: "a1" }, error: state.upsertError }) }) };
      },
    }),
  }),
}));

import { saveArticle } from "./actions";

const input = { url: " https://example.com/a ", title: "제목", author: "", markdown: "본문" };

beforeEach(() => {
  state.sub = "user-1";
  state.existing = null;
  state.upsertError = null;
  state.upserted = [];
});

test("로그아웃 상태면 저장하지 않고 unauthenticated를 돌려준다", async () => {
  state.sub = null;
  expect(await saveArticle(input)).toEqual({ status: "unauthenticated" });
  expect(state.upserted).toHaveLength(0);
});

test("처음 저장하면 created, 공백을 뺀 URL로 사용자 소유 행을 만든다", async () => {
  expect(await saveArticle(input)).toEqual({ status: "created", id: "a1" });
  expect(state.upserted[0]).toMatchObject({ user_id: "user-1", url: "https://example.com/a", title: "제목" });
});

test("같은 URL이 이미 있으면 updated를 돌려준다", async () => {
  state.existing = { id: "a1" };
  expect(await saveArticle(input)).toEqual({ status: "updated", id: "a1" });
});

test("DB 오류면 error를 돌려준다", async () => {
  state.upsertError = { message: "boom" };
  expect(await saveArticle(input)).toEqual({ status: "error" });
});
