"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";

export type Language = "id" | "en";

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  text: (indonesian: string, english: string) => string;
  storageError: boolean;
};

const STORAGE_KEY = "ruang-asa-language";
const LANGUAGE_EVENT = "ruang-asa-language-change";
const LanguageContext = createContext<LanguageContextValue | null>(null);
let inMemoryLanguage: Language = "id";

function isLanguage(value: string | null): value is Language {
  return value === "id" || value === "en";
}

function getLanguageSnapshot(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isLanguage(saved)) {
      inMemoryLanguage = saved;
      return saved;
    }
  } catch {
    return inMemoryLanguage;
  }
  return inMemoryLanguage;
}

function subscribeToLanguage(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    inMemoryLanguage = isLanguage(event.newValue) ? event.newValue : "id";
    onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(LANGUAGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LANGUAGE_EVENT, onChange);
  };
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore<Language>(
    subscribeToLanguage,
    getLanguageSnapshot,
    () => "id",
  );
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    inMemoryLanguage = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
    window.dispatchEvent(new Event(LANGUAGE_EVENT));
  }, []);
  const text = useCallback(
    (indonesian: string, english: string) => language === "en" ? english : indonesian,
    [language],
  );

  const value = useMemo(
    () => ({ language, setLanguage, storageError, text }),
    [language, setLanguage, storageError, text],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("useLanguage must be used within LanguageProvider");
  return value;
}
