"use client";

import Image from "next/image";
import Link from "next/link";
import AuthForms from "./auth-forms";
import { useLanguage } from "@/app/language-provider";

export default function LoginPage() {
  const { text } = useLanguage();
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="account-title">
        <Link className="brand" href="/" aria-label={text("Ruang Asa, beranda", "Ruang Asa, home")}>
          <Image
            className="brand-mark"
            src="/ruang-asa-icon.svg"
            alt=""
            width={40}
            height={40}
          />
          <span>Ruang Asa</span>
        </Link>
        <h1 id="account-title">{text("Akun Ruang Asa", "Ruang Asa account")}</h1>
        <p className="auth-copy">
          {text(
            "Akun itu pilihan. Gunakan untuk membuka progres dari perangkat lain atau memesan sesi mentor. Beasiswa, kamus, dan checklist tetap bisa dipakai tanpa masuk.",
            "An account is optional. Use it to access your progress on another device or book a mentor session. Scholarships, the glossary, and checklists work without signing in.",
          )}
        </p>
        <AuthForms />
        <Link className="auth-back" href="/">
          {text("Kembali ke beranda", "Back to Home")}
        </Link>
      </section>
    </main>
  );
}
