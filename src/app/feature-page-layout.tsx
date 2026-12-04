"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import AccountMenu from "@/app/account-menu";
import ThemeToggle from "@/app/theme-toggle";
import { useLanguage } from "@/app/language-provider";

type ActivePage = "mentor" | "kamus" | "road" | "settings";

type FeaturePageLayoutProps = {
  activePage: ActivePage;
  eyebrow: string;
  eyebrowEn: string;
  title: string;
  titleEn: string;
  children: ReactNode;
};

const navigation = [
  { id: "home", label: "Beranda", href: "/", icon: "home" },
  { id: "mentor", label: "Mentor", href: "/mentor", icon: "mentor" },
  { id: "kamus", label: "Kamus", href: "/kamus", icon: "book" },
  {
    id: "road",
    label: "Peta Jalan",
    href: "/beasiswa/kip-kuliah#peta-kip-kuliah",
    icon: "road",
  },
  { id: "dashboard", label: "Dasbor", href: "/dasbor", icon: "grid" },
  { id: "settings", label: "Pengaturan", href: "/pengaturan", icon: "settings" },
] as const;

const iconPaths = {
  home: (
    <>
      <path d="M3 11 12 3l9 8" />
      <path d="M5 10v10h14V10" />
      <path d="M9 20v-6h6v6" />
    </>
  ),
  mentor: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1-5 5-7 8-7s7 2 8 7" />
    </>
  ),
  book: (
    <>
      <path d="M4 19a3 3 0 0 1 3-3h13V4H7a3 3 0 0 0-3 3z" />
      <path d="M4 7v12" />
    </>
  ),
  road: (
    <>
      <path d="M8 3 5 21M16 3l3 18M12 6v3M12 14v4" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="m19.4 15 .1.1 1.4 2.4-2.4 1.4-1.2-1.2a8 8 0 0 1-2 .8L15 21h-3l-.3-2.5a8 8 0 0 1-2-.8l-1.9 1.3-2.1-1.5 1-2.2a8 8 0 0 1-.7-2L3.5 13v-2l2.5-.3a8 8 0 0 1 .8-2L5.5 6.8 7 4.7l2.2 1a8 8 0 0 1 2-.7L11.5 2h2l.3 2.5a8 8 0 0 1 2 .8l2.1-1.3 2 1.5-1 2.2a8 8 0 0 1 .7 2l2.5.3v2l-2.5.3a8 8 0 0 1-.8 2Z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
} as const;

type IconName = keyof typeof iconPaths;

function Icon({ name }: { name: IconName }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  );
}

export default function FeaturePageLayout({
  activePage,
  eyebrow,
  eyebrowEn,
  title,
  titleEn,
  children,
}: FeaturePageLayoutProps) {
  const { language } = useLanguage();
  const english = language === "en";
  const labelFor = (id: string, label: string) => {
    if (!english) return label;
    if (id === "home") return "Home";
    if (id === "mentor") return "Mentor";
    if (id === "kamus") return "Glossary";
    if (id === "road") return "Roadmap";
    if (id === "dashboard") return "Dashboard";
    return "Settings";
  };

  return (
    <main className="dashboard-shell feature-shell">
      <aside className="rail" aria-label={english ? "Main navigation" : "Navigasi utama"}>
        <Link className="rail-logo" href="/" aria-label="Ruang Asa, beranda">
          {"//"}
        </Link>
        <nav className="rail-nav">
          {navigation.map((item) => {
            const active = item.id === activePage;
            const icon = item.icon as IconName;
            return (
              <Link
                className={`rail-button${active ? " active" : ""}`}
                href={item.href}
                aria-label={labelFor(item.id, item.label)}
                aria-current={active ? "page" : undefined}
                title={labelFor(item.id, item.label)}
                key={item.id}
              >
                <Icon name={icon} />
              </Link>
            );
          })}
        </nav>
        <Link
          className="rail-add"
          href="/"
          aria-label={english ? "Find scholarships" : "Cari peluang"}
          title={english ? "Find scholarships" : "Cari peluang"}
        >
          <Icon name="search" />
        </Link>
      </aside>

      <section className="dashboard-content feature-content">
        <header className="dashboard-topline feature-topline">
          <div className="greeting feature-page-title">
            <span>{english ? eyebrowEn : eyebrow}</span>
            <strong>{english ? titleEn : title}</strong>
          </div>
          <div className="dashboard-tools">
            <ThemeToggle />
            <AccountMenu />
          </div>
        </header>
        <div className="feature-main">{children}</div>
      </section>

      <nav
        className="bottom-nav"
        aria-label={english ? "Mobile navigation" : "Navigasi utama ponsel"}
      >
        {navigation
          .filter((item) => item.id !== "road")
          .map((item) => {
            const active = item.id === activePage;
            const label = labelFor(item.id, item.label);
            return (
              <Link
                className={active ? "active" : undefined}
                href={item.href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                key={item.id}
              >
                <Icon name={item.icon} />
                <span>{label}</span>
              </Link>
            );
          })}
      </nav>
    </main>
  );
}
