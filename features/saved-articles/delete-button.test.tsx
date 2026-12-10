import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";

const del = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));
vi.mock("./actions", () => ({ deleteArticle: del }));

import { DeleteArticleButton } from "./delete-button";

beforeEach(() => vi.clearAllMocks());

test("삭제는 확인 대화상자를 거치고, 취소하면 삭제하지 않는다", async () => {
  render(<DeleteArticleButton id="a1" />);
  await userEvent.click(screen.getByRole("button", { name: "삭제" }));
  expect(await screen.findByRole("alertdialog")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "취소" }));
  expect(del).not.toHaveBeenCalled();
});

test("확인하면 그 글을 삭제한다", async () => {
  render(<DeleteArticleButton id="a1" />);
  await userEvent.click(screen.getByRole("button", { name: "삭제" }));
  await userEvent.click(await screen.findByRole("button", { name: "삭제하기" }));
  expect(del).toHaveBeenCalledWith("a1");
});
