import Link from "next/link";

import { AuthNav } from "@/features/auth/auth-nav";
import { ThemeToggle } from "@/features/url-to-markdown/theme-toggle";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 pt-8 sm:px-6">
      <Link href="/" className="font-semibold tracking-tight">
        FeedMe
      </Link>
      <nav className="flex items-center gap-1">
        <AuthNav />
        <ThemeToggle />
      </nav>
    </header>
  );
}
