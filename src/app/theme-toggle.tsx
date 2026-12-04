"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/app/language-provider";

type Theme = "light" | "dark";

export default function ThemeToggle() {
  const { language } = useLanguage();
  const english = language === "en";
  const [theme, setTheme] = useState<Theme>("dark");
  const startX = useRef<number | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);

  function apply(next: Theme) {
    setTheme(next);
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
        {theme === "dark" ? "🌙" : "☀️"}
      </span>
    </button>
  );
}
