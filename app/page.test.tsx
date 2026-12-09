import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";

import { Converter } from "@/features/url-to-markdown/converter";

afterEach(() => vi.unstubAllGlobals());

test("URL을 넣기 전에는 변환 버튼이 비활성이고, 잘못된 주소는 오류 문구를 보여준다", async () => {
  render(<Converter />);
  const go = screen.getByRole("button", { name: "변환" });
  expect(go).toBeDisabled();
  await userEvent.type(screen.getByLabelText("웹 페이지 URL"), "ftp://x");
  await userEvent.click(go);
  expect(await screen.findByText("올바른 URL이 아니에요")).toBeInTheDocument();
  expect(screen.getByLabelText("웹 페이지 URL")).toHaveValue("ftp://x");
});

test("변환 결과를 보여주고, 저자가 없으면 저자 줄을 생략하며, 지우기가 초기화한다", async () => {
  vi.stubGlobal("fetch", vi.fn(async () =>
    Response.json({ title: "예제 글", author: "", markdown: "본문 **강조**" })));
  render(<Converter />);
  await userEvent.type(screen.getByLabelText("웹 페이지 URL"), "https://example.com");
  await userEvent.click(screen.getByRole("button", { name: "변환" }));
  expect(await screen.findByRole("heading", { name: "예제 글" })).toBeInTheDocument();
  expect(screen.getByText("강조").tagName).toBe("STRONG");
  await userEvent.click(screen.getByRole("button", { name: "직접 입력" }));
  expect(screen.getByLabelText("직접 입력 프롬프트")).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "지우기" }));
  expect(screen.getByLabelText("웹 페이지 URL")).toHaveValue("");
  expect(screen.queryByRole("heading", { name: "예제 글" })).toBeNull();
});
