"use client";

import { useRef, useSyncExternalStore } from "react";
import { useLanguage } from "@/app/language-provider";

type Theme = "light" | "dark";

// Semua toggle membaca tema dari <html data-theme>, jadi selalu sinkron.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getSnapshot(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function getServerSnapshot(): Theme {
  return "dark";
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

export default function ThemeToggle() {
  const { language } = useLanguage();
  const english = language === "en";
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const startX = useRef<number | null>(null);

  function apply(next: Theme) {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={theme === "dark"}
      aria-label={english ? "Dark mode" : "Mode gelap"}
      title={english ? "Switch color theme" : "Ganti tema warna"}
      className="theme-switch"
      onPointerDown={(e) => {
        startX.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerCancel={() => {
        startX.current = null;
      }}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (dx > 12) apply("dark"); // swipe kanan
        else if (dx < -12) apply("light"); // swipe kiri
        else apply(theme === "dark" ? "light" : "dark"); // klik / tap
      }}
      onClick={(e) => {
        // Enter/Space dari keyboard (detail === 0); klik mouse sudah ditangani pointer
        if (e.detail === 0) apply(theme === "dark" ? "light" : "dark");
      }}
    >
      <span className="theme-thumb" aria-hidden="true">
        {theme === "dark" ? <MoonIcon /> : <SunIcon />}
      </span>
    </button>
  );
}