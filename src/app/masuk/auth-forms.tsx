"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/auth-provider";
import { isSupabaseNetworkError } from "@/lib/supabase/network-error";

type Tab = "masuk" | "daftar";

function readLoginBlock(): { failures: number; until: number } {
  try {
    return {
      failures: Number(window.sessionStorage.getItem("ruang-asa-login-failures")) || 0,
      until: Number(window.sessionStorage.getItem("ruang-asa-login-until")) || 0,
    };
  } catch {
    return { failures: 0, until: 0 };
  }
}

function saveLoginBlock(failures: number, until: number) {
  try {
    window.sessionStorage.setItem("ruang-asa-login-failures", String(failures));
    window.sessionStorage.setItem("ruang-asa-login-until", String(until));
  } catch {
    return;
  }
}

export default function AuthForms() {
  const { supabase, showToast } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("masuk");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [major, setMajor] = useState("");
  const [semester, setSemester] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [message, setMessage] = useState("");
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [resendMessage, setResendMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (window.location.hash === "#daftar") setTab("daftar");
      if (window.location.hash === "#masuk") setTab("masuk");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function chooseTab(next: Tab) {
    setTab(next);
    setEmailError("");
    setPasswordError("");
    setMessage("");
    window.history.replaceState(null, "", `/masuk#${next}`);
  }

  function validateEmail(): boolean {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError("Masukkan email yang valid.");
      return false;
    }
    setEmailError("");
    return true;
  }

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setPasswordError("");
    if (!validateEmail() || !password) {
      if (!password) setPasswordError("Masukkan kata sandi.");
      return;
    }
    if (!supabase) {
      showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      return;
    }

    const block = readLoginBlock();
    if (block.until > Date.now()) {
      const seconds = Math.ceil((block.until - Date.now()) / 1000);
      showToast(`Terlalu banyak percobaan. Coba lagi dalam ${seconds} detik.`);
      return;
    }

    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);

    if (error) {
      if (isSupabaseNetworkError(error)) {
        showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
        return;
      }
      const failures = block.failures + 1;
      const until = failures >= 5 ? Date.now() + 60_000 : 0;
      saveLoginBlock(failures >= 5 ? 0 : failures, until);
      setPasswordError("Email atau kata sandi salah");
      if (until) showToast("Tunggu satu menit sebelum mencoba masuk lagi.");
      return;
    }

    saveLoginBlock(0, 0);
    const requested = new URLSearchParams(window.location.search).get("next");
    const destination =
      requested && requested.startsWith("/") && !requested.startsWith("//")
        ? requested
        : "/dasbor";
    router.push(destination);
    router.refresh();
  }

  async function submitRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setEmailError("");
    setPasswordError("");
    if (!validateEmail()) return;
    if (password.length < 8) {
      setPasswordError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (semester && (!Number.isInteger(Number(semester)) || Number(semester) < 1 || Number(semester) > 20)) {
      setMessage("Semester opsional harus berupa angka 1 sampai 20.");
      return;
    }
    if (!supabase) {
      showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      return;
    }

    setBusy(true);
    const callback = new URL("/auth/callback", window.location.origin);
    const requested = new URLSearchParams(window.location.search).get("next");
    callback.searchParams.set(
      "next",
      requested && requested.startsWith("/") && !requested.startsWith("//")
        ? requested
        : "/dasbor",
    );
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: callback.toString(),
        data: {
          ...(nickname.trim() ? { nama: nickname.trim() } : {}),
          ...(major.trim() ? { jurusan: major.trim() } : {}),
          ...(semester ? { semester: Number(semester) } : {}),
        },
      },
    });
    setBusy(false);

    if (error) {
      if (isSupabaseNetworkError(error)) {
        showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      } else if (error.code === "user_already_exists" || /already registered/i.test(error.message)) {
        setEmailError("Email ini sudah terdaftar. Coba masuk.");
      } else if (/password/i.test(error.message)) {
        setPasswordError("Kata sandi tidak memenuhi aturan Supabase.");
      } else {
        setMessage("Pendaftaran belum berhasil. Periksa koneksi lalu coba lagi.");
      }
      return;
    }
    setRegisteredEmail(email.trim());
  }

  async function resendVerification() {
    if (!supabase || !registeredEmail) return;
    setBusy(true);
    const requested = new URLSearchParams(window.location.search).get("next");
    const next =
      requested && requested.startsWith("/") && !requested.startsWith("//")
        ? requested
        : "/dasbor";
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: registeredEmail,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    setBusy(false);
    if (error && isSupabaseNetworkError(error)) {
      showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
    }
    setResendMessage(error ? "Email belum terkirim. Coba lagi beberapa saat." : "Email verifikasi dikirim ulang. Periksa kotak masuk atau spam.");
  }

  async function requestPasswordReset() {
    setMessage("");
    if (!validateEmail()) return;
    if (!supabase) {
      showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
      return;
    }
    setBusy(true);
    const callback = new URL("/auth/callback", window.location.origin);
    callback.searchParams.set("next", "/profil?mode=reset");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: callback.toString(),
    });
    setBusy(false);
    if (error) {
      if (isSupabaseNetworkError(error)) {
        showToast("Tidak bisa terhubung. Datamu aman di HP ini.");
        return;
      }
      showToast("Email pemulihan belum terkirim. Coba lagi saat terhubung.");
    } else {
      setMessage("Tautan untuk mengatur ulang kata sandi sudah dikirim ke emailmu.");
    }
  }

  if (registeredEmail) {
    return (
      <section className="verification-card" aria-labelledby="verification-title">
        <h2 id="verification-title">Cek emailmu</h2>
        <p>
          Tautan verifikasi sudah dikirim ke <strong>{registeredEmail}</strong>.
          Buka email tersebut untuk mengaktifkan akun.
        </p>
        <button
          className="auth-button"
          type="button"
          onClick={() => void resendVerification()}
          disabled={busy}
        >
          {busy ? "Mengirim..." : "Kirim ulang email"}
        </button>
        <p className="auth-live" aria-live="polite">{resendMessage}</p>
      </section>
    );
  }

  return (
    <div className="auth-tabs">
      <div className="auth-tab-list" role="tablist" aria-label="Masuk atau daftar">
        <button
          id="tab-masuk"
          className={tab === "masuk" ? "selected" : ""}
          type="button"
          role="tab"
          aria-selected={tab === "masuk"}
          aria-controls="panel-masuk"
          onClick={() => chooseTab("masuk")}
        >
          Masuk
        </button>
        <button
          id="tab-daftar"
          className={tab === "daftar" ? "selected" : ""}
          type="button"
          role="tab"
          aria-selected={tab === "daftar"}
          aria-controls="panel-daftar"
          onClick={() => chooseTab("daftar")}
        >
          Daftar
        </button>
      </div>

      {tab === "masuk" ? (
        <section id="panel-masuk" role="tabpanel" aria-labelledby="tab-masuk">
          <form className="account-form" onSubmit={submitLogin} noValidate>
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-describedby="login-email-error"
              required
            />
            <p id="login-email-error" className="auth-field-error" aria-live="polite">
              {emailError}
            </p>
            <label htmlFor="login-password">Kata sandi</label>
            <div className="password-input">
              <input
                id="login-password"
                type={passwordVisible ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-describedby="login-password-error"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setPasswordVisible((visible) => !visible)}
                aria-label={passwordVisible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              >
                {passwordVisible ? "Sembunyikan" : "Tampilkan"}
              </button>
            </div>
            <p id="login-password-error" className="auth-field-error" aria-live="polite">
              {passwordError}
            </p>
            <button className="auth-text-button" type="button" onClick={() => void requestPasswordReset()}>
              Lupa kata sandi?
            </button>
            {message && <p className="auth-live" aria-live="polite">{message}</p>}
            <button className="auth-button" type="submit" disabled={busy}>
              {busy ? "Memeriksa..." : "Masuk"}
            </button>
          </form>
        </section>
      ) : (
        <section id="panel-daftar" role="tabpanel" aria-labelledby="tab-daftar">
          <form className="account-form" onSubmit={submitRegister} noValidate>
            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-describedby="register-email-error"
              required
            />
            <p id="register-email-error" className="auth-field-error" aria-live="polite">
              {emailError}
            </p>
            <label htmlFor="register-password">Kata sandi (minimal 8 karakter)</label>
            <div className="password-input">
              <input
                id="register-password"
                type={passwordVisible ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-describedby="register-password-error"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setPasswordVisible((visible) => !visible)}
                aria-label={passwordVisible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              >
                {passwordVisible ? "Sembunyikan" : "Tampilkan"}
              </button>
            </div>
            <p id="register-password-error" className="auth-field-error" aria-live="polite">
              {passwordError}
            </p>
            <label htmlFor="register-nickname">Nama panggilan (opsional)</label>
            <input
              id="register-nickname"
              type="text"
              autoComplete="nickname"
              maxLength={60}
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
            />
            <label htmlFor="register-major">Jurusan (opsional)</label>
            <input
              id="register-major"
              type="text"
              autoComplete="organization-title"
              maxLength={100}
              value={major}
              onChange={(event) => setMajor(event.target.value)}
            />
            <label htmlFor="register-semester">Semester (opsional)</label>
            <input
              id="register-semester"
              type="number"
              min={1}
              max={20}
              value={semester}
              onChange={(event) => setSemester(event.target.value)}
            />
            {message && <p className="auth-live" aria-live="polite">{message}</p>}
            <button className="auth-button" type="submit" disabled={busy}>
              {busy ? "Membuat akun..." : "Buat akun"}
            </button>
          </form>
          <p className="privacy-copy">
            Email, profil opsional, progres, dan booking disimpan di Supabase;
            kata sandi dikelola oleh Supabase. Data dipakai untuk sinkron
            progres dan mengelola sesi mentor. Profil dan progres hanya dapat
            dibuka akunmu; slot terisi hanya menampilkan mentor dan waktu, bukan
            identitas pemesan. Kamu bisa menghapus data akun dari halaman Profil.
          </p>
        </section>
      )}
      {!supabase && (
        <p className="auth-live" role="status">
          Akun belum tersambung. Fitur lokal tetap bisa digunakan.
        </p>
      )}
    </div>
  );
}
