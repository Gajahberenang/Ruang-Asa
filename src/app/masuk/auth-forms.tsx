"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/auth-provider";
import { isSupabaseNetworkError } from "@/lib/supabase/network-error";
import { useLanguage } from "@/app/language-provider";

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
  const { text } = useLanguage();
  const { supabase, showToast } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("masuk");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      setEmailError(text("Masukkan email yang valid.", "Enter a valid email address."));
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
      if (!password) setPasswordError(text("Masukkan kata sandi.", "Enter your password."));
      return;
    }
    if (!supabase) {
      showToast(text("Tidak bisa terhubung. Datamu aman di HP ini.", "Unable to connect. Your data is safe on this device."));
      return;
    }

    const block = readLoginBlock();
    if (block.until > Date.now()) {
      const seconds = Math.ceil((block.until - Date.now()) / 1000);
      showToast(text(`Terlalu banyak percobaan. Coba lagi dalam ${seconds} detik.`, `Too many attempts. Try again in ${seconds} seconds.`));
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
        showToast(text("Tidak bisa terhubung. Datamu aman di HP ini.", "Unable to connect. Your data is safe on this device."));
        return;
      }
      const failures = block.failures + 1;
      const until = failures >= 5 ? Date.now() + 60_000 : 0;
      saveLoginBlock(failures >= 5 ? 0 : failures, until);
      setPasswordError(text("Email atau kata sandi salah", "Incorrect email or password."));
      if (until) showToast(text("Tunggu satu menit sebelum mencoba masuk lagi.", "Wait one minute before trying again."));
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
      setPasswordError(text("Kata sandi minimal 8 karakter.", "Password must be at least 8 characters."));
      return;
    }
    if (!supabase) {
      showToast(text("Tidak bisa terhubung. Datamu aman di HP ini.", "Unable to connect. Your data is safe on this device."));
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
      },
    });
    setBusy(false);

    if (error) {
      if (isSupabaseNetworkError(error)) {
        showToast(text("Tidak bisa terhubung. Datamu aman di HP ini.", "Unable to connect. Your data is safe on this device."));
      } else if (error.code === "user_already_exists" || /already registered/i.test(error.message)) {
        setEmailError(text("Email ini sudah terdaftar. Coba masuk.", "This email is already registered. Try signing in."));
      } else if (/password/i.test(error.message)) {
        setPasswordError(text("Kata sandi tidak memenuhi aturan Supabase.", "Password does not meet Supabase requirements."));
      } else {
        setMessage(text("Pendaftaran belum berhasil. Periksa koneksi lalu coba lagi.", "Sign-up failed. Check your connection and try again."));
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
      showToast(text("Tidak bisa terhubung. Datamu aman di HP ini.", "Unable to connect. Your data is safe on this device."));
    }
    setResendMessage(error
      ? text("Email belum terkirim. Coba lagi beberapa saat.", "Email was not sent. Try again shortly.")
      : text("Email verifikasi dikirim ulang. Periksa kotak masuk atau spam.", "Verification email resent. Check your inbox or spam folder."));
  }

  async function requestPasswordReset() {
    setMessage("");
    if (!validateEmail()) return;
    if (!supabase) {
      showToast(text("Tidak bisa terhubung. Datamu aman di HP ini.", "Unable to connect. Your data is safe on this device."));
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
        showToast(text("Tidak bisa terhubung. Datamu aman di HP ini.", "Unable to connect. Your data is safe on this device."));
        return;
      }
      showToast(text("Email pemulihan belum terkirim. Coba lagi saat terhubung.", "Recovery email could not be sent. Try again when connected."));
    } else {
      setMessage(text("Tautan untuk mengatur ulang kata sandi sudah dikirim ke emailmu.", "A password reset link has been sent to your email."));
    }
  }

  if (registeredEmail) {
    return (
      <section className="verification-card" aria-labelledby="verification-title">
        <h2 id="verification-title">{text("Cek emailmu", "Check your email")}</h2>
        <p>
          {text("Jika alamat email valid, tautan verifikasi akan dikirim ke", "If the email address is valid, a verification link will be sent to")}{" "}
          <strong>{registeredEmail}</strong>. Buka tautan tersebut untuk
          {text(" mengaktifkan akun.", " activate your account.")}
        </p>
        <p className="privacy-copy">
          {text(
            "Email belum masuk? Periksa folder spam. Jika belum ada, pastikan konfirmasi email dan SMTP diatur pada pengaturan Auth proyek Supabase.",
            "Didn't receive the email? Check your spam folder. If it is not there, confirm email verification and SMTP settings in your Supabase Auth project.",
          )}
        </p>
        <button
          className="auth-button"
          type="button"
          onClick={() => void resendVerification()}
          disabled={busy}
        >
          {busy ? text("Mengirim...", "Sending...") : text("Kirim ulang email", "Resend email")}
        </button>
        <p className="auth-live" aria-live="polite">{resendMessage}</p>
      </section>
    );
  }

  return (
    <div className="auth-tabs">
      <div className="auth-tab-list" role="tablist" aria-label={text("Masuk atau daftar", "Sign in or sign up")}>
        <button
          id="tab-masuk"
          className={tab === "masuk" ? "selected" : ""}
          type="button"
          role="tab"
          aria-selected={tab === "masuk"}
          aria-controls="panel-masuk"
          onClick={() => chooseTab("masuk")}
        >
          {text("Masuk", "Sign in")}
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
          {text("Daftar", "Sign up")}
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
            <label htmlFor="login-password">{text("Kata sandi", "Password")}</label>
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
                aria-label={passwordVisible ? text("Sembunyikan kata sandi", "Hide password") : text("Tampilkan kata sandi", "Show password")}
              >
                {passwordVisible ? text("Sembunyikan", "Hide") : text("Tampilkan", "Show")}
              </button>
            </div>
            <p id="login-password-error" className="auth-field-error" aria-live="polite">
              {passwordError}
            </p>
            <button className="auth-text-button" type="button" onClick={() => void requestPasswordReset()}>
              {text("Lupa kata sandi?", "Forgot password?")}
            </button>
            {message && <p className="auth-live" aria-live="polite">{message}</p>}
            <button className="auth-button" type="submit" disabled={busy}>
              {busy ? text("Memeriksa...", "Signing in...") : text("Masuk", "Sign in")}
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
            <label htmlFor="register-password">{text("Kata sandi (minimal 8 karakter)", "Password (at least 8 characters)")}</label>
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
                aria-label={passwordVisible ? text("Sembunyikan kata sandi", "Hide password") : text("Tampilkan kata sandi", "Show password")}
              >
                {passwordVisible ? text("Sembunyikan", "Hide") : text("Tampilkan", "Show")}
              </button>
            </div>
            <p id="register-password-error" className="auth-field-error" aria-live="polite">
              {passwordError}
            </p>
            {message && <p className="auth-live" aria-live="polite">{message}</p>}
            <button className="auth-button" type="submit" disabled={busy}>
              {busy ? text("Membuat akun...", "Creating account...") : text("Buat akun", "Create account")}
            </button>
          </form>
          <p className="privacy-copy">
            {text(
              "Email, progres, dan booking disimpan di Supabase; kata sandi dikelola oleh Supabase. Profil dapat dilengkapi setelah masuk dari halaman Profil. Data dipakai untuk sinkron progres dan mengelola sesi mentor. Kamu bisa menghapus data akun dari halaman Profil.",
              "Email, progress, and bookings are stored in Supabase; Supabase manages your password. Complete your profile after signing in. Your data is used to sync progress and manage mentor sessions. You can delete account data from your profile.",
            )}
          </p>
        </section>
      )}
      {!supabase && (
        <p className="auth-live" role="status">
          {text("Akun belum tersambung. Fitur lokal tetap bisa digunakan.", "Account is not connected. Local features are still available.")}
        </p>
      )}
    </div>
  );
}
