import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/app/auth-provider";
import ScrollWatcher from "@/app/scroll-watcher";
import { ThemeScript } from "./theme-script";
import { getSupabaseConfig, isSupabaseConfigured } from "@/lib/supabase/config";
import { LanguageProvider } from "@/app/language-provider";

export const metadata: Metadata = {
  title: "Ruang Asa — Temukan Beasiswa, Raih Asa",
  description:
    "Temukan informasi beasiswa dari penyelenggara resmi melalui Ruang Asa.",
  icons: {
    icon: "/ruang-asa-icon.svg",
  },
};

// Jalan sebelum halaman tampil, supaya tidak kedip terang/gelap. Default: dark.
const themeScript = `try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=(t==="light"||t==="dark")?t:"dark"}catch(e){document.documentElement.dataset.theme="dark"}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  const config = isSupabaseConfigured() ? getSupabaseConfig() : null;
  return (
    <html lang="id" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
  <ThemeScript code={themeScript} />
</head>
      <body>
        <ScrollWatcher />
        <AuthProvider
          config={
            config
              ? { url: config.url, anonKey: config.publishableKey }
              : null
          }
        >
          <LanguageProvider>{children}</LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}