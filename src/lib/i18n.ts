/**
 * Lightweight locale helpers. English is the default locale; French, Arabic
 * (first-class RTL) and Spanish are fully supported. The translator takes the
 * four strings in a fixed order so every call site carries all languages.
 */
export type Locale = "en" | "fr" | "ar" | "es";

export type Translator = (
  en: string,
  fr: string,
  ar: string,
  es: string
) => string;

export const LOCALES: Locale[] = ["en", "fr", "ar", "es"];
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_COOKIE = "zkr-locale";
export const LOCALE_STORAGE_KEY = "zkr-locale";

export const LOCALE_META: Record<
  Locale,
  {
    label: string;
    short: string;
    /** A letter from the language's own script, used as its visual identifier. */
    glyph: string;
    intl: string;
    dir: "ltr" | "rtl";
  }
> = {
  en: { label: "English", short: "EN", glyph: "A", intl: "en-MA", dir: "ltr" },
  fr: { label: "Français", short: "FR", glyph: "É", intl: "fr-MA", dir: "ltr" },
  ar: {
    label: "العربية",
    short: "AR",
    glyph: "ع",
    intl: "ar-MA-u-nu-latn-ca-gregory",
    dir: "rtl"
  },
  es: { label: "Español", short: "ES", glyph: "Ñ", intl: "es-ES", dir: "ltr" }
};

export function normalizeLocale(value?: string | null): Locale {
  return value === "fr" || value === "ar" || value === "es" ? value : "en";
}

export function dirFor(locale: Locale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr";
}

export function translator(locale: Locale): Translator {
  return (en, fr, ar, es) => {
    if (locale === "fr") return fr;
    if (locale === "ar") return ar;
    if (locale === "es") return es;
    return en;
  };
}

export function intlLocale(locale: Locale): string {
  return LOCALE_META[locale].intl;
}

export const BRAND_NAME = "ZKR Estate";
export const LOGO_SRC = "/logo/ZKR-Monochrome%20Black.jpg";
export const CONTACT_PHONE_DISPLAY = "+212 657-516301";
export const CONTACT_PHONE_HREF = "tel:+212657516301";
export const CONTACT_EMAIL = "zakariaaadli@gmail.com";
export const CONTACT_WHATSAPP = "https://wa.me/212657516301";
