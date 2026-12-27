"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface LanguageSwitchProps {
  /** Use light-on-ink colours when the trigger sits on the dark masthead. */
  onInk?: boolean;
  /** Open the menu below (default) or above the trigger (mobile drawer). */
  placement?: "bottom" | "top";
  /** Align the menu to the trigger's inline end (default) or start. */
  align?: "end" | "start";
  className?: string;
}

/**
 * Compact language selector: one trigger (globe, current code, chevron) and a
 * popover listing all four languages by their native names with a script
 * glyph. No country flags: a flag names a country, not a language.
 * Implements the WAI-ARIA menu-button pattern with a radio group.
 */
export function LanguageSwitch({
  onInk = false,
  placement = "bottom",
  align = "end",
  className
}: LanguageSwitchProps) {
  const { locale, setLocale, t, dir } = useLocale();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();
  const labelId = useId();
  const current = LOCALE_META[locale];
  const triggerLabel = `${current.short} — ${t("Language", "Langue", "اللغة", "Idioma")}: ${current.label}`;
  const originBlock = placement === "top" ? "bottom" : "top";
  const originInline =
    align === "start"
      ? dir === "rtl" ? "right" : "left"
      : dir === "rtl" ? "left" : "right";

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const focusItem = (mode: "current" | "first" | "last") => {
    const activeIndex = LOCALES.indexOf(locale);
    const index =
      mode === "last" ? LOCALES.length - 1 : mode === "first" ? 0 : activeIndex;
    itemRefs.current[index]?.focus();
  };

  const openMenu = (mode: "current" | "first" | "last") => {
    setOpen(true);
    window.setTimeout(() => focusItem(mode), 0);
  };

  const selectLocale = (code: Locale) => {
    if (code !== locale) setLocale(code);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu("first");
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu("last");
    }
  };

  const onItemKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    const last = LOCALES.length - 1;
    let next: number | null = null;
    if (event.key === "ArrowDown") next = index === last ? 0 : index + 1;
    else if (event.key === "ArrowUp") next = index === 0 ? last : index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else if (event.key === "Tab") {
      setOpen(false);
      return;
    }
    if (next !== null) {
      event.preventDefault();
      itemRefs.current[next]?.focus();
    }
  };

  return (
    <div ref={wrapperRef} className={cn("relative inline-block", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={triggerLabel}
        onClick={() => (open ? setOpen(false) : openMenu("current"))}
        onKeyDown={onTriggerKeyDown}
        className={cn(
          "inline-flex h-11 items-center gap-1.5 rounded-sm border px-2.5 text-xs font-semibold transition-colors duration-fast",
          onInk
            ? "border-white/20 text-on-ink hover:border-white/40 hover:bg-white/10 active:bg-white/15"
            : "border-control bg-surface text-fg hover:bg-subtle"
        )}
      >
        <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span
          aria-hidden="true"
          lang={locale}
          className="tabular min-w-[1.5em] text-center leading-none"
        >
          {current.short}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 transition-transform duration-fast",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-labelledby={labelId}
          style={{ transformOrigin: `${originBlock} ${originInline}` }}
          className={cn(
            "motion-popover absolute z-50 w-60 rounded-md border border-line bg-surface p-1.5 text-fg shadow-md",
            placement === "top" ? "bottom-full mb-2" : "top-full mt-2",
            align === "start" ? "start-0" : "end-0"
          )}
        >
          <p
            id={labelId}
            className="px-2.5 pb-1 pt-1.5 text-[13px] font-semibold leading-5 text-muted"
          >
            {t("Language", "Langue", "اللغة", "Idioma")}
          </p>
          {LOCALES.map((code, index) => {
            const meta = LOCALE_META[code];
            const active = locale === code;
            return (
              <button
                key={code}
                ref={(element) => {
                  itemRefs.current[index] = element;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                tabIndex={-1}
                onClick={() => selectLocale(code)}
                onKeyDown={(event) => onItemKeyDown(event, index)}
                className={cn(
                  "flex min-h-11 w-full items-center gap-3 rounded-sm px-2.5 py-1.5 text-start transition-colors duration-fast",
                  active ? "bg-subtle" : "hover:bg-subtle/70 focus-visible:bg-subtle"
                )}
              >
                <span
                  aria-hidden="true"
                  lang={code}
                  className={cn(
                    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border text-[15px] font-semibold leading-none",
                    active
                      ? "border-zellige/50 bg-zellige-subtle text-zellige-dark"
                      : "border-line bg-page text-fg"
                  )}
                >
                  {meta.glyph}
                </span>
                <span
                  lang={code}
                  className={cn(
                    "min-w-0 flex-1 truncate text-start text-sm leading-5 text-fg",
                    active ? "font-semibold" : "font-medium"
                  )}
                >
                  {meta.label}
                </span>
                {active ? (
                  <Check
                    className="h-4 w-4 shrink-0 text-zellige dark:text-zellige-light"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
