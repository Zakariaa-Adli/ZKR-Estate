import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { intlLocale, type Locale } from "@/lib/i18n";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const numberFormatters = new Map<string, Intl.NumberFormat>();

function numberFormatter(locale: Locale): Intl.NumberFormat {
  // Arabic UI uses Western digits with Arabic grouping, matching Moroccan usage.
  const key = locale === "ar" ? "ar-MA-u-nu-latn" : intlLocale(locale);
  let formatter = numberFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(key, { maximumFractionDigits: 0 });
    numberFormatters.set(key, formatter);
  }
  return formatter;
}

const RENT_SUFFIX: Record<Locale, string> = {
  en: "/month",
  fr: "/mois",
  ar: "/شهر",
  es: "/mes"
};

/**
 * Price display, e.g. "1,250,000 MAD" (en), "1 250 000 MAD" (fr),
 * "1.250.000 MAD" (es). Callers isolate the result in <bdi dir="ltr">
 * when it sits inside Arabic RTL text.
 */
export function formatPrice(
  price: number,
  status?: string,
  locale: Locale = "en"
): string {
  if (!Number.isFinite(price)) return "—";
  const amount = `${numberFormatter(locale).format(price)}\u00A0MAD`;
  if (status === "FOR_RENT") {
    return `${amount}${RENT_SUFFIX[locale]}`;
  }
  return amount;
}

export function formatSurface(area: number, locale: Locale = "en"): string {
  if (!Number.isFinite(area)) return "—";
  return `${numberFormatter(locale).format(area)}\u00A0m²`;
}

const dateFormatters = new Map<string, Intl.DateTimeFormat>();

function dateFormatter(
  locale: Locale,
  withTime: boolean,
  short: boolean
): Intl.DateTimeFormat {
  const key = `${locale}:${withTime}:${short}`;
  let formatter = dateFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(intlLocale(locale), {
      year: "numeric",
      month: short ? "short" : "long",
      day: "numeric",
      ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
      timeZone: "Africa/Casablanca"
    });
    dateFormatters.set(key, formatter);
  }
  return formatter;
}

export function formatDate(
  date: Date | string,
  locale: Locale = "en",
  withTime = true
): string {
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return "—";
  return dateFormatter(locale, withTime, false).format(value);
}

export function formatDateShort(
  date: Date | string,
  locale: Locale = "en"
): string {
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return "—";
  return dateFormatter(locale, false, true).format(value);
}

/** BCP-47 tag for the document language, used by providers and tests. */

export function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

/** Local datetime string for <input type="datetime-local"> min attribute. */
export function toLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
