"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { useRouter } from "next/navigation";
import {
  dirFor,
  LOCALE_COOKIE,
  LOCALE_STORAGE_KEY,
  translator,
  type Locale,
  type Translator
} from "@/lib/i18n";

interface LocaleContextType {
  locale: Locale;
  dir: "ltr" | "rtl";
  t: Translator;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

export function LocaleProvider({
  initialLocale,
  children
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const dir = dirFor(locale);

  useEffect(() => {
    setLocaleState(initialLocale);
  }, [initialLocale]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      try {
        localStorage.setItem(LOCALE_STORAGE_KEY, next);
      } catch {
        // Storage can be blocked; the cookie still carries the choice.
      }
      router.refresh();
    },
    [router]
  );

  const value = useMemo<LocaleContextType>(
    () => ({
      locale,
      dir,
      t: translator(locale),
      setLocale,
      toggleLocale: () => setLocale(locale === "ar" ? "fr" : "ar")
    }),
    [locale, dir, setLocale]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return context;
}
