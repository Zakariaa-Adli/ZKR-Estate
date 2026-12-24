"use client";

import { useLocale } from "@/components/providers/locale-provider";
import { LOCALES, LOCALE_META } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LanguageSwitch({ onInk = false }: { onInk?: boolean }) {
  const { locale, setLocale } = useLocale();
  const base =
    "inline-flex h-11 min-w-[34px] items-center justify-center rounded-sm px-1.5 text-xs font-semibold transition-colors duration-fast";
  const active = onInk
    ? "bg-white/15 text-on-ink"
    : "bg-surface text-fg shadow-xs";
  const idle = onInk
    ? "text-on-ink-muted hover:text-on-ink"
    : "text-muted hover:text-fg";

  return (
    <div
      role="group"
      aria-label="Language · Langue · اللغة · Idioma"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-sm p-0.5",
        onInk ? "border border-white/15" : "border border-line bg-subtle"
      )}
    >
      {LOCALES.map((code) => {
        const meta = LOCALE_META[code];
        return (
          <button
            key={code}
            type="button"
            lang={code}
            onClick={() => setLocale(code)}
            aria-pressed={locale === code}
            aria-label={meta.label}
            title={meta.label}
            className={cn(base, locale === code ? active : idle)}
          >
            <span aria-hidden="true">{meta.short}</span>
          </button>
        );
      })}
    </div>
  );
}
