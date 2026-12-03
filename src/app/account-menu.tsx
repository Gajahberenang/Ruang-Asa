"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/app/auth-provider";

export default function AccountMenu() {
  const { user, profile, syncStatus, signOut, showToast } = useAuth();
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <Link className="top-link login-link" href="/masuk#masuk">
        Masuk
      </Link>
    );
  }

  async function handleSignOut() {
    setBusy(true);
    try {
      await signOut();
    } catch {
      showToast("Tidak bisa keluar sekarang. Coba lagi saat terhubung.");
      setBusy(false);
    }
  }

  const label = profile?.nama?.trim() || user.email || "Akun";

  return (
    <details className="account-menu">
      <summary aria-label={`Menu akun: ${label}`}>
        <span>{label}</span>
        <small aria-live="polite">{syncStatus}</small>
      </summary>
      <div className="account-menu-panel">
        <Link href="/dasbor">Dasbor</Link>
        <Link href="/profil">Profil</Link>
        <button type="button" onClick={() => void handleSignOut()} disabled={busy}>
          {busy ? "Keluar..." : "Keluar"}
        </button>
      </div>
    </details>
  );
}
