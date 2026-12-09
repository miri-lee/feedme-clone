import Link from "next/link";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

import { LogoutButton } from "./logout-button";

/** Header auth state, decided from the server-verified session. */
export async function AuthNav() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    return (
      <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/auth/login" />}>
        로그인
      </Button>
    );
  }

  return (
    <>
      <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/saved" />}>
        저장한 글
      </Button>
      <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/settings" />}>
        설정
      </Button>
      <LogoutButton />
    </>
  );
}
