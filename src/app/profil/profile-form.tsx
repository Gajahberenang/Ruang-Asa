"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Profile } from "@/app/auth-provider";
import { useAuth } from "@/app/auth-provider";
import { isSupabaseNetworkError } from "@/lib/supabase/network-error";

function ProfileFields({ initial }: { initial: Profile }) {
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

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const semesterValue = semester ? Number(semester) : null;
    if (
      semesterValue !== null &&
      (!Number.isInteger(semesterValue) || semesterValue < 1 || semesterValue > 20)
    ) {
      setMessage("Isi semester dengan angka 1 sampai 20, atau biarkan kosong.");
      return;
    }

    setBusy(true);
    try {
      await updateProfile({
        nama: nama.trim(),
        jurusan: jurusan.trim(),
        semester: semesterValue,
      });
      setMessage("Profil tersimpan.");
    } catch (error) {
      if (isSupabaseNetworkError(error)) showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      setMessage("Profil belum tersimpan. Periksa koneksi lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (password.length < 8) {
      setMessage("Kata sandi minimal 8 karakter.");
      return;
    }
    if (!supabase) {
      showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      if (isSupabaseNetworkError(error)) showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      setMessage("Kata sandi belum diubah. Coba lagi saat terhubung.");
    } else {
      setPassword("");
      setMessage("Kata sandi berhasil diubah.");
    }
  }

  async function deleteAccountData(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (confirmation !== "HAPUS") {
      setMessage("Ketik HAPUS untuk melanjutkan.");
      return;
    }
    if (!supabase || !user) {
      showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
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
        setMessage("Data belum terhapus. Coba lagi saat terhubung.");
        return;
      }
    }
    try {
      await signOut();
    } catch {
      setBusy(false);
      setMessage("Data sudah dihapus, tetapi akun belum keluar. Coba keluar lagi.");
    }
  }

  return (
    <div className="profile-sections">
      <section className="profile-panel">
        <h2>Data profil</h2>
        <p>Email: {user?.email ?? "Tidak tersedia"}</p>
        <form className="account-form" onSubmit={saveProfile}>
          <label htmlFor="profile-nickname">Nama panggilan (opsional)</label>
          <input
            id="profile-nickname"
            autoComplete="nickname"
            maxLength={60}
            value={nama}
            onChange={(event) => setNama(event.target.value)}
          />
          <label htmlFor="profile-major">Jurusan (opsional)</label>
          <input
            id="profile-major"
            autoComplete="organization-title"
            maxLength={100}
            value={jurusan}
            onChange={(event) => setJurusan(event.target.value)}
          />
          <label htmlFor="profile-semester">Semester (opsional)</label>
          <input
            id="profile-semester"
            type="number"
            min={1}
            max={20}
            value={semester}
            onChange={(event) => setSemester(event.target.value)}
          />
          <button className="auth-button" type="submit" disabled={busy}>
            {busy ? "Menyimpan..." : "Simpan profil"}
          </button>
        </form>
      </section>

      <section className="profile-panel">
        <h2>Atur kata sandi</h2>
        <p className="auth-copy">
          Jika kamu membuka tautan pemulihan email, buat kata sandi baru di sini.
        </p>
        <form className="account-form" onSubmit={changePassword}>
          <label htmlFor="new-password">Kata sandi baru</label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button className="auth-button" type="submit" disabled={busy}>
            Simpan kata sandi
          </button>
        </form>
      </section>

      <section className="profile-panel danger-panel">
        <h2>Keluar atau hapus data</h2>
        <button className="auth-secondary-button" type="button" onClick={() => void signOut()}>
          Keluar
        </button>
        <form className="account-form" onSubmit={deleteAccountData}>
          <label htmlFor="delete-confirmation">
            Hapus data akun saya — ketik HAPUS untuk mengonfirmasi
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
            disabled={busy || confirmation !== "HAPUS"}
          >
            Hapus data akun saya
          </button>
        </form>
        <p className="account-note">
          Tindakan ini menghapus profil, progres cloud, dan booking, lalu
          mengeluarkan akun. Akun login Supabase tetap ada; penghapusannya
          memerlukan Edge Function tepercaya atau penghapusan melalui Dashboard
          Supabase. Data lokal di perangkat ini tidak ikut dihapus.
        </p>
        {message && <p className="auth-live" role="status" aria-live="polite">{message}</p>}
      </section>
      <Link className="auth-back" href="/dasbor">
        Kembali ke dasbor
      </Link>
    </div>
  );
}

export default function ProfileForm() {
  const { user, profile } = useAuth();
  if (!user) {
    return (
      <p className="auth-copy">
        Masuk untuk mengubah profil. <Link href="/masuk#masuk">Masuk ke akun</Link>
      </p>
    );
  }
  if (!profile) return <p role="status">Memuat profil...</p>;
  return <ProfileFields key={profile.user_id} initial={profile} />;
}
