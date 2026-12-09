import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn(), info: vi.fn() }));
const save = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({ toast }));
vi.mock("./actions", () => ({ saveArticle: save }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

import { SaveButton } from "./save-button";

const article = { url: "https://example.com", title: "t", author: "", markdown: "m" };

beforeEach(() => vi.clearAllMocks());

test("로그아웃 상태에서는 저장을 호출하지 않고 로그인 안내를 띄운다", async () => {
  render(<SaveButton signedIn={false} article={article} />);
  await userEvent.click(screen.getByRole("button", { name: "저장" }));
  expect(save).not.toHaveBeenCalled();
  expect(toast.info).toHaveBeenCalledWith("로그인하면 저장할 수 있어요", expect.anything());
});

test("새로 저장하면 성공 토스트, 기존 글이면 최신 내용으로 바꿨다는 토스트", async () => {
  save.mockResolvedValueOnce({ status: "created", id: "a" }).mockResolvedValueOnce({ status: "updated", id: "a" });
  render(<SaveButton signedIn article={article} />);
  await userEvent.click(screen.getByRole("button", { name: "저장" }));
  expect(toast.success).toHaveBeenLastCalledWith("저장했어요", expect.anything());
  await userEvent.click(screen.getByRole("button", { name: "저장" }));
  expect(toast.success).toHaveBeenLastCalledWith("저장한 글을 최신 내용으로 바꿨어요", expect.anything());
});

test("저장이 실패하면 오류 토스트를 띄운다", async () => {
  save.mockResolvedValueOnce({ status: "error" });
  render(<SaveButton signedIn article={article} />);
  await userEvent.click(screen.getByRole("button", { name: "저장" }));
  expect(toast.error).toHaveBeenCalled();
});
