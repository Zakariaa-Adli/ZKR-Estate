"use client";

import { useLocale } from "@/components/providers/locale-provider";
import { cn } from "@/lib/utils";

export function LanguageSwitch({ onInk = false }: { onInk?: boolean }) {
  const { locale, setLocale } = useLocale();
  const base =
    "inline-flex h-11 items-center justify-center rounded-sm px-2 text-xs font-semibold transition-colors duration-fast";
  const active = onInk
    ? "bg-white/15 text-on-ink"
    : "bg-surface text-fg shadow-xs";
  const idle = onInk
    ? "text-on-ink-muted hover:text-on-ink"
    : "text-muted hover:text-fg";

  return (
    <div
      role="group"
      aria-label="Langue / اللغة"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-sm p-0.5",
        onInk ? "border border-white/15" : "border border-line bg-subtle"
      )}
    >
      <button
        type="button"
        lang="fr"
        onClick={() => setLocale("fr")}
        aria-pressed={locale === "fr"}
        className={cn(base, locale === "fr" ? active : idle)}
      >
        FR
      </button>
      <button
        type="button"
        lang="ar"
        onClick={() => setLocale("ar")}
        aria-pressed={locale === "ar"}
        className={cn(base, locale === "ar" ? active : idle)}
      >
        AR
      </button>
    </div>
  );
}
