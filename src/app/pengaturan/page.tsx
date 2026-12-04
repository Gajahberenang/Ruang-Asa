"use client";

import Link from "next/link";
import FeaturePageLayout from "@/app/feature-page-layout";
import ThemeToggle from "@/app/theme-toggle";
import { useLanguage } from "@/app/language-provider";

export default function SettingsPage() {
  const { language, setLanguage, storageError } = useLanguage();
  const english = language === "en";

  return (
    <FeaturePageLayout
      activePage="settings"
      eyebrow="Ruang Asa / Preferensi"
      eyebrowEn="Ruang Asa / Preferences"
      title="Pengaturan"
      titleEn="Settings"
    >
      <section className="feature-hero glass-card" aria-labelledby="settings-title">
        <p className="eyebrow">{english ? "Make Ruang Asa yours" : "Sesuaikan Ruang Asa"}</p>
        <h1 id="settings-title">
          {english ? "Your settings, your way." : "Atur pengalamanmu."}
        </h1>
        <p>
          {english
            ? "Choose your language, appearance, and profile preferences."
            : "Pilih bahasa, tampilan, dan preferensi profilmu."}
        </p>
      </section>

      <section className="settings-grid" aria-label={english ? "App settings" : "Pengaturan aplikasi"}>
        <article className="glass-card settings-card">
          <div>
            <p className="eyebrow">{english ? "Display" : "Tampilan"}</p>
            <h2>{english ? "Language" : "Bahasa"}</h2>
            <p>
              {english
                ? "Choose the language used across the website."
                : "Pilih bahasa yang digunakan di seluruh website."}
            </p>
          </div>
          <div className="settings-choice" role="group" aria-label={english ? "Language" : "Bahasa"}>
            <button
              type="button"
              aria-pressed={language === "id"}
              className={language === "id" ? "selected" : ""}
              onClick={() => setLanguage("id")}
            >
              Bahasa Indonesia
            </button>
            <button
              type="button"
              aria-pressed={language === "en"}
              className={language === "en" ? "selected" : ""}
              onClick={() => setLanguage("en")}
            >
              English
            </button>
          </div>
        </article>

        <article className="glass-card settings-card">
          <div>
            <p className="eyebrow">{english ? "Appearance" : "Tampilan"}</p>
            <h2>{english ? "Color theme" : "Tema warna"}</h2>
            <p>
              {english
                ? "Switch between the dark and light color themes."
                : "Ganti antara tema warna gelap dan terang."}
            </p>
          </div>
          <div className="settings-theme">
            <span>{english ? "Dark / Light" : "Gelap / Terang"}</span>
            <ThemeToggle />
          </div>
        </article>

        <article className="glass-card settings-card settings-profile">
          <div>
            <p className="eyebrow">{english ? "Account" : "Akun"}</p>
            <h2>{english ? "Profile preferences" : "Preferensi profil"}</h2>
            <p>
              {english
                ? "Update your display name, field of study, or password."
                : "Perbarui nama panggilan, jurusan, atau kata sandi."}
            </p>
          </div>
          <Link className="settings-link" href="/profil">
            {english ? "Manage profile" : "Kelola profil"}
            <span aria-hidden="true">→</span>
          </Link>
        </article>
      </section>

      {storageError && (
        <p className="settings-error" role="status" aria-live="polite">
          {english
            ? "Your language choice could not be saved in this browser."
            : "Pilihan bahasa belum bisa disimpan di browser ini."}
        </p>
      )}
    </FeaturePageLayout>
  );
}
