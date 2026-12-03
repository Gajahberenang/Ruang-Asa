import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/app/auth-provider";
import { getSupabaseConfig, isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Ruang Asa — Temukan Beasiswa, Raih Asa",
  description:
    "Temukan informasi beasiswa dari penyelenggara resmi melalui Ruang Asa.",
  icons: {
    icon: "/ruang-asa-icon.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const config = isSupabaseConfigured() ? getSupabaseConfig() : null;
  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body>
        <AuthProvider
          config={
            config
              ? { url: config.url, anonKey: config.publishableKey }
              : null
          }
        >
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
