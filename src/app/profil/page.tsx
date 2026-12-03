import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import ProfileForm from "./profile-form";
import AccessibilityControls from "@/app/accessibility-controls";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default function ProfilePage() {
  return (
    <main className="auth-page profile-page">
      <Suspense fallback={<p role="status">Memuat profil...</p>}>
        <ProfileContent />
      </Suspense>
    </main>
  );
}

async function ProfileContent() {
  await connection();
  if (!isSupabaseConfigured()) {
    return (
      <section className="auth-card">
        <h1>Akun belum tersambung</h1>
        <p className="auth-copy">
          Profil cloud tersedia setelah Supabase dikonfigurasi. Data lokal tetap
          bisa digunakan.
        </p>
        <Link className="auth-back" href="/">
          Kembali ke beranda
        </Link>
      </section>
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims.sub) redirect("/masuk#masuk");

  return (
    <section className="auth-card profile-card">
      <div className="account-page-tools">
        <AccessibilityControls />
      </div>
      <Link className="brand" href="/" aria-label="Ruang Asa, beranda">
        <Image
          className="brand-mark"
          src="/ruang-asa-icon.svg"
          alt=""
          width={40}
          height={40}
        />
        <span>Ruang Asa</span>
      </Link>
      <p className="eyebrow">Akun / Profil</p>
      <h1>Profil kamu</h1>
      <ProfileForm />
    </section>
  );
}
