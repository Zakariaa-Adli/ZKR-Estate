/**
 * Lightweight locale helpers. French is the default locale; Arabic is the
 * first-class RTL locale. No external i18n dependency is added: components pass
 * French and Arabic copy through the translator, which keeps both strings
 * next to the UI that uses them.
 */
export type Locale = "fr" | "ar";

export type Translator = (fr: string, ar: string) => string;

export const LOCALE_COOKIE = "zkr-locale";
export const LOCALE_STORAGE_KEY = "zkr-locale";

export function normalizeLocale(value?: string | null): Locale {
  return value === "ar" ? "ar" : "fr";
}

export function dirFor(locale: Locale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr";
}

export function translator(locale: Locale): Translator {
  return (fr, ar) => (locale === "ar" ? ar : fr);
}

export const BRAND_NAME = "ZKR Estate";
export const LOGO_SRC = "/logo/ZKR-Monochrome%20Black.jpg";
export const CONTACT_PHONE_DISPLAY = "+212 657-516301";
export const CONTACT_PHONE_HREF = "tel:+212657516301";
export const CONTACT_EMAIL = "zr7791474@gmail.com";
export const CONTACT_WHATSAPP = "https://wa.me/212657516301";
