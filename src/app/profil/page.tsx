import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import ProfilePageContent, { ProfileLoading } from "./profile-page-content";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default function ProfilePage() {
  return (
    <main className="auth-page profile-page">
      <Suspense fallback={<ProfileLoading />}>
        <ProfileContent />
      </Suspense>
    </main>
  );
}

async function ProfileContent() {
  await connection();
  if (!isSupabaseConfigured()) {
    return <ProfilePageContent configured={false} />;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims.sub) redirect("/masuk#masuk");

  return <ProfilePageContent configured />;
}
