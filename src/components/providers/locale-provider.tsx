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
  LOCALES,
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

const TITLES: Record<Locale, { title: string; description: string }> = {
  en: {
    title: "ZKR Estate — Real estate in Morocco",
    description:
      "Apartments, villas and commercial spaces for sale or rent in Morocco. Contact the agent directly and request a viewing."
  },
  fr: {
    title: "ZKR Estate — Immobilier au Maroc",
    description:
      "Appartements, villas et locaux à vendre ou à louer au Maroc. Contactez directement l'agent et demandez une visite."
  },
  ar: {
    title: "ZKR Estate — عقارات في المغرب",
    description:
      "شقق وفيلات ومحلات للبيع أو للكراء في المغرب. تواصل مباشرة مع الوكيل واطلب زيارة."
  },
  es: {
    title: "ZKR Estate — Inmobiliaria en Marruecos",
    description:
      "Apartamentos, villas y locales en venta o alquiler en Marruecos. Contacta directamente con el agente y solicita una visita."
  }
};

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
    const meta = TITLES[locale];
    document.title = meta.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", meta.description);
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
      toggleLocale: () => {
        const index = LOCALES.indexOf(locale);
        const next = LOCALES[(index + 1) % LOCALES.length] ?? "en";
        setLocale(next);
      }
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
