import { Converter } from "@/features/url-to-markdown/converter";
import { ThemeToggle } from "@/features/url-to-markdown/theme-toggle";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 break-keep sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <span className="font-semibold tracking-tight">FeedMe</span>
        <ThemeToggle />
      </div>
      <div className="flex flex-col gap-1.5">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          웹 페이지를 Markdown으로, LLM에 바로
        </h1>
        <p className="text-muted-foreground">URL을 붙여넣으면 본문만 뽑아 Markdown으로 바꿔 드려요.</p>
      </div>
      <Converter />
    </main>
  );
}
