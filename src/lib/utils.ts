import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Locale } from "@/lib/i18n";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const priceNumberFormatter = new Intl.NumberFormat("fr-MA", {
  maximumFractionDigits: 0
});

/**
 * Price display: "1 250 000 MAD" and "12 500 MAD/mois" for rentals.
 * Western digits are kept in both locales; callers isolate the result in
 * <bdi dir="ltr"> when it sits inside Arabic RTL text.
 */
export function formatPrice(
  price: number,
  status?: string,
  locale: Locale = "fr"
): string {
  if (!Number.isFinite(price)) return "—";
  const amount = `${priceNumberFormatter.format(price)}\u00A0MAD`;
  if (status === "FOR_RENT") {
    return `${amount}${locale === "ar" ? "/شهر" : "/mois"}`;
  }
  return amount;
}

export function formatSurface(area: number): string {
  if (!Number.isFinite(area)) return "—";
  return `${priceNumberFormatter.format(area)}\u00A0m²`;
}

export function formatDate(
  date: Date | string,
  locale: Locale = "fr",
  withTime = true
): string {
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return "—";
  return new Intl.DateTimeFormat(
    locale === "ar" ? "ar-MA-u-nu-latn-ca-gregory" : "fr-MA",
    {
      year: "numeric",
      month: "long",
      day: "numeric",
      ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
      timeZone: "Africa/Casablanca"
    }
  ).format(value);
}

export function formatDateShort(
  date: Date | string,
  locale: Locale = "fr"
): string {
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return "—";
  return new Intl.DateTimeFormat(
    locale === "ar" ? "ar-MA-u-nu-latn-ca-gregory" : "fr-MA",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "Africa/Casablanca"
    }
  ).format(value);
}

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
