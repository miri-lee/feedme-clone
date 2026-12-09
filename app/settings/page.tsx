import { redirect } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileForm } from "@/features/profile/profile-form";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/auth/login?next=/settings");

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, display_name")
    .eq("id", data.claims.sub)
    .single();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-8 break-keep sm:px-6">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">설정</h1>
      <Card>
        <CardHeader>
          <CardTitle>프로필</CardTitle>
          <CardDescription>이메일은 바꿀 수 없고, 표시 이름만 수정할 수 있습니다.</CardDescription>
        </CardHeader>
        <CardContent>
          {profile ? (
            <ProfileForm email={profile.email} displayName={profile.display_name} />
          ) : (
            <p role="alert" className="text-sm text-destructive">
              프로필을 불러오지 못했습니다.
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
