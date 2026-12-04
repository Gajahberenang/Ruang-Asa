"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Profile } from "@/app/auth-provider";
import { useAuth } from "@/app/auth-provider";
import { isSupabaseNetworkError } from "@/lib/supabase/network-error";
import { useLanguage } from "@/app/language-provider";

function ProfileFields({ initial }: { initial: Profile }) {
  const { text } = useLanguage();
  const { supabase, user, showToast, updateProfile, signOut } = useAuth();
  const [nama, setNama] = useState(initial.nama);
  const [jurusan, setJurusan] = useState(initial.jurusan);
  const [semester, setSemester] = useState(
    initial.semester === null ? "" : String(initial.semester),
  );
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const deleteToken = text("HAPUS", "DELETE");

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const semesterValue = semester ? Number(semester) : null;
    if (
      semesterValue !== null &&
      (!Number.isInteger(semesterValue) || semesterValue < 1 || semesterValue > 20)
    ) {
      setMessage(text("Isi semester dengan angka 1 sampai 20, atau biarkan kosong.", "Enter a semester from 1 to 20, or leave it blank."));
      return;
    }

    setBusy(true);
    try {
      await updateProfile({
        nama: nama.trim(),
        jurusan: jurusan.trim(),
        semester: semesterValue,
      });
      setMessage(text("Profil tersimpan.", "Profile saved."));
    } catch (error) {
      if (isSupabaseNetworkError(error)) showToast(text("Tidak bisa terhubung. Datamu aman di HP ini.", "Unable to connect. Your data is safe on this device."));
      setMessage(text("Profil belum tersimpan. Periksa koneksi lalu coba lagi.", "Profile was not saved. Check your connection and try again."));
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (password.length < 8) {
      setMessage(text("Kata sandi minimal 8 karakter.", "Password must be at least 8 characters."));
      return;
    }
    if (!supabase) {
      showToast(text("Tidak bisa terhubung. Datamu aman di HP ini.", "Unable to connect. Your data is safe on this device."));
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      if (isSupabaseNetworkError(error)) showToast(text("Tidak bisa terhubung. Datamu aman di HP ini.", "Unable to connect. Your data is safe on this device."));
      setMessage(text("Kata sandi belum diubah. Coba lagi saat terhubung.", "Password was not changed. Try again when connected."));
    } else {
      setPassword("");
      setMessage(text("Kata sandi berhasil diubah.", "Password changed successfully."));
    }
  }

  async function deleteAccountData(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (confirmation !== deleteToken) {
      setMessage(text("Ketik HAPUS untuk melanjutkan.", "Type DELETE to continue."));
      return;
    }
    if (!supabase || !user) {
      showToast(text("Tidak bisa terhubung. Datamu aman di HP ini.", "Unable to connect. Your data is safe on this device."));
      return;
    }
    setBusy(true);
    const deletes = [
      supabase.from("bookings").delete().neq("mentor_id", ""),
      supabase.from("user_state").delete().eq("user_id", user.id),
      supabase.from("profiles").delete().eq("user_id", user.id),
    ];
    for (const deletion of deletes) {
      const { error } = await deletion;
      if (error) {
        setBusy(false);
        setMessage(text("Data belum terhapus. Coba lagi saat terhubung.", "Data was not deleted. Try again when connected."));
        return;
      }
    }
    try {
      await signOut();
    } catch {
      setBusy(false);
      setMessage(text("Data sudah dihapus, tetapi akun belum keluar. Coba keluar lagi.", "Data was deleted, but you are still signed in. Try signing out again."));
    }
  }

  return (
    <div className="profile-sections">
      <section className="profile-panel">
        <h2>{text("Data profil", "Profile details")}</h2>
        <p>{text("Email", "Email")}: {user?.email ?? text("Tidak tersedia", "Not available")}</p>
        <form className="account-form" onSubmit={saveProfile}>
          <label htmlFor="profile-nickname">{text("Nama panggilan (opsional)", "Display name (optional)")}</label>
          <input
            id="profile-nickname"
            autoComplete="nickname"
            maxLength={60}
            value={nama}
            onChange={(event) => setNama(event.target.value)}
          />
          <label htmlFor="profile-major">{text("Jurusan (opsional)", "Field of study (optional)")}</label>
          <input
            id="profile-major"
            autoComplete="organization-title"
            maxLength={100}
            value={jurusan}
            onChange={(event) => setJurusan(event.target.value)}
          />
          <label htmlFor="profile-semester">{text("Semester (opsional)", "Semester (optional)")}</label>
          <input
            id="profile-semester"
            type="number"
            min={1}
            max={20}
            value={semester}
            onChange={(event) => setSemester(event.target.value)}
          />
          <button className="auth-button" type="submit" disabled={busy}>
            {busy ? text("Menyimpan...", "Saving...") : text("Simpan profil", "Save profile")}
          </button>
        </form>
      </section>

      <section className="profile-panel">
        <h2>{text("Atur kata sandi", "Change password")}</h2>
        <p className="auth-copy">
          {text("Jika kamu membuka tautan pemulihan email, buat kata sandi baru di sini.", "If you opened a password recovery link, set your new password here.")}
        </p>
        <form className="account-form" onSubmit={changePassword}>
          <label htmlFor="new-password">{text("Kata sandi baru", "New password")}</label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button className="auth-button" type="submit" disabled={busy}>
            {text("Simpan kata sandi", "Save password")}
          </button>
        </form>
      </section>

      <section className="profile-panel danger-panel">
        <h2>{text("Keluar atau hapus data", "Sign out or delete data")}</h2>
        <button className="auth-secondary-button" type="button" onClick={() => void signOut()}>
          {text("Keluar", "Sign out")}
        </button>
        <form className="account-form" onSubmit={deleteAccountData}>
          <label htmlFor="delete-confirmation">
            {text(
              "Hapus data akun saya — ketik HAPUS untuk mengonfirmasi",
              "Delete my account data — type DELETE to confirm",
            )}
          </label>
          <input
            id="delete-confirmation"
            autoComplete="off"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
          <button
            className="danger-button"
            type="submit"
            disabled={busy || confirmation !== deleteToken}
          >
            {text("Hapus data akun saya", "Delete my account data")}
          </button>
        </form>
        <p className="account-note">
          {text(
            "Tindakan ini menghapus profil, progres cloud, dan booking, lalu mengeluarkan akun. Akun login Supabase tetap ada; penghapusannya memerlukan Edge Function tepercaya atau penghapusan melalui Dashboard Supabase. Data lokal di perangkat ini tidak ikut dihapus.",
            "This deletes your profile, cloud progress, and bookings, then signs you out. Your Supabase login account remains; removing it requires a trusted Edge Function or deletion in the Supabase Dashboard. Local data on this device is not deleted.",
          )}
        </p>
        {message && <p className="auth-live" role="status" aria-live="polite">{message}</p>}
      </section>
      <Link className="auth-back" href="/dasbor">
        {text("Kembali ke dasbor", "Back to Dashboard")}
      </Link>
    </div>
  );
}

export default function ProfileForm() {
  const { text } = useLanguage();
  const { user, profile } = useAuth();
  if (!user) {
    return (
      <p className="auth-copy">
        {text("Masuk untuk mengubah profil.", "Sign in to edit your profile.")} <Link href="/masuk#masuk">{text("Masuk ke akun", "Sign in")}</Link>
      </p>
    );
  }
  if (!profile) return <p role="status">{text("Memuat profil...", "Loading profile...")}</p>;
  return <ProfileFields key={profile.user_id} initial={profile} />;
}
