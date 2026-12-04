"use client";

import { useEffect, useState } from "react";

type Settings = { contrast: boolean; largeText: boolean };
const STORAGE_KEY = "ruang-asa-accessibility";

function applySettings(settings: Settings) {
  document.documentElement.dataset.highContrast = String(settings.contrast);
  document.documentElement.dataset.largeText = String(settings.largeText);
}

export default function AccessibilityControls({
  showControl = true,
}: {
  showControl?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>({ contrast: false, largeText: false });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (!saved) return;
        const parsed = JSON.parse(saved) as Partial<Settings>;
        const next = {
          contrast: parsed.contrast === true,
          largeText: parsed.largeText === true,
        };
        setSettings(next);
        applySettings(next);
      } catch {
        return;
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function update(key: keyof Settings) {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    applySettings(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      return;
    }
  }

  function reset() {
    const defaults = { contrast: false, largeText: false };
    setSettings(defaults);
    applySettings(defaults);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      return;
    }
  }

  return (
    <div className="accessibility-controls">
      {showControl && (
        <button
          className="accessibility-trigger"
          type="button"
          aria-label="Aksesibilitas: ukuran huruf dan kontras"
          aria-expanded={open}
          aria-controls="accessibility-options"
          onClick={() => setOpen((value) => !value)}
        >
          A+
        </button>
      )}
      {showControl && open && (
        <div className="accessibility-options" id="accessibility-options">
          <button
            type="button"
            aria-pressed={settings.contrast}
            onClick={() => update("contrast")}
          >
            Kontras tinggi
          </button>
          <button
            type="button"
            aria-pressed={settings.largeText}
            onClick={() => update("largeText")}
          >
            Huruf besar (118%)
          </button>
          <button type="button" onClick={reset}>
            Atur ulang
          </button>
        </div>
      )}
    </div>
  );
}
