"use client";

import Link from "next/link";
import ProfileForm from "./profile-form";
import { useLanguage } from "@/app/language-provider";

export default function ProfilePageContent({ configured }: { configured: boolean }) {
  const { text } = useLanguage();

  if (!configured) {
    return (
      <section className="auth-card">
        <h1>{text("Akun belum tersambung", "Account is not connected")}</h1>
        <p className="auth-copy">
          {text(
            "Profil cloud tersedia setelah Supabase dikonfigurasi. Data lokal tetap bisa digunakan.",
            "Cloud profiles are available after Supabase is configured. Local data can still be used.",
          )}
        </p>
        <Link className="auth-back" href="/">
          {text("Kembali ke beranda", "Back to Home")}
        </Link>
      </section>
    );
  }

  return (
    <section className="auth-card profile-card">
      <Link className="brand" href="/" aria-label={text("Ruang Asa, beranda", "Ruang Asa, home")}>
        <span>{"//"}</span>
        <span>Ruang Asa</span>
      </Link>
      <p className="eyebrow">{text("Akun / Profil", "Account / Profile")}</p>
      <h1>{text("Profil kamu", "Your profile")}</h1>
      <ProfileForm />
    </section>
  );
}

export function ProfileLoading() {
  const { text } = useLanguage();
  return <p role="status">{text("Memuat profil...", "Loading profile...")}</p>;
}
