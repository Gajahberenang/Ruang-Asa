import Image from "next/image";
import Link from "next/link";
import AuthForms from "./auth-forms";
import AccessibilityControls from "@/app/accessibility-controls";

export default function LoginPage() {
  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="account-title">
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
        <h1 id="account-title">Akun Ruang Asa</h1>
        <p className="auth-copy">
          Akun itu pilihan. Gunakan untuk membuka progres dari perangkat lain
          atau memesan sesi mentor. Beasiswa, kamus, dan checklist tetap bisa
          dipakai tanpa masuk.
        </p>
        <AuthForms />
        <Link className="auth-back" href="/">
          Kembali ke beranda
        </Link>
      </section>
    </main>
  );
}
