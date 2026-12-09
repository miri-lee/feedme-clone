import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import { SavedList } from "./saved-list";

test("저장한 글이 없으면 빈 상태와 변환 화면 링크를 보여준다", () => {
  render(<SavedList articles={[]} />);
  expect(screen.getByText("아직 저장한 글이 없어요")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "글 변환하러 가기" })).toHaveAttribute("href", "/");
});

test("받은 순서대로 제목, 도메인, 저장 날짜를 보여주고 상세로 링크한다", () => {
  render(
    <SavedList
      articles={[
        { id: "b", title: "최근 글", url: "https://www.example.com/x", saved_at: "2026-12-09T03:00:00Z" },
        { id: "a", title: "예전 글", url: "https://news.naver.com/y", saved_at: "2026-12-01T03:00:00Z" },
      ]}
    />,
  );
  const links = screen.getAllByRole("link");
  expect(links.map((l) => l.getAttribute("href"))).toEqual(["/saved/b", "/saved/a"]);
  expect(links[0]).toHaveTextContent("최근 글");
  expect(links[0]).toHaveTextContent("example.com");
  expect(links[0]).toHaveTextContent("2026. 12. 9.");
});
