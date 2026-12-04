"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/app/auth-provider";
import { useLanguage } from "@/app/language-provider";

export default function AccountMenu() {
  const { language, text } = useLanguage();
  const english = language === "en";
  const { user, profile, syncStatus, signOut, showToast } = useAuth();
  const [busy, setBusy] = useState(false);

  if (!user) {
    return (
      <Link className="top-link login-link" href="/masuk#masuk">
        {english ? "Sign in" : "Masuk"}
      </Link>
    );
  }

  async function handleSignOut() {
    setBusy(true);
    try {
      await signOut();
    } catch {
      showToast(text("Tidak bisa keluar sekarang. Coba lagi saat terhubung.", "Could not sign out. Try again when connected."));
      setBusy(false);
    }
  }

  const label = profile?.nama?.trim() || user.email || (english ? "Account" : "Akun");
  const syncLabel = english
    ? {
        Lokal: "Local",
        Tersimpan: "Saved",
        "Belum tersinkron": "Not synced",
        Menyinkronkan: "Syncing",
      }[syncStatus]
    : syncStatus;

  return (
    <details className="account-menu">
      <summary aria-label={english ? `Account menu: ${label}` : `Menu akun: ${label}`}>
        <span>{label}</span>
        <small aria-live="polite">{syncLabel}</small>
      </summary>
      <div className="account-menu-panel">
        <Link href="/dasbor">{english ? "Dashboard" : "Dasbor"}</Link>
        <Link href="/profil">{english ? "Profile" : "Profil"}</Link>
        <button type="button" onClick={() => void handleSignOut()} disabled={busy}>
          {busy ? (english ? "Signing out..." : "Keluar...") : english ? "Sign out" : "Keluar"}
        </button>
      </div>
    </details>
  );
}
