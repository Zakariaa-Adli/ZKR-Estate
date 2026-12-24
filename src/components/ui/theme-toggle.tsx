"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { useLocale } from "@/components/providers/locale-provider";

export function ThemeToggle({ onInk = false }: { onInk?: boolean }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const { t } = useLocale();
  const label =
    resolvedTheme === "dark"
      ? t("Switch to light theme", "Passer au thème clair", "التبديل إلى الوضع الفاتح", "Cambiar al tema claro")
      : t("Switch to dark theme", "Passer au thème sombre", "التبديل إلى الوضع الداكن", "Cambiar al tema oscuro");

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={
        onInk
          ? "inline-flex h-11 w-11 items-center justify-center rounded-sm text-on-ink-muted transition-colors duration-fast hover:bg-white/10 hover:text-on-ink"
          : "inline-flex h-11 w-11 items-center justify-center rounded-sm text-muted transition-colors duration-fast hover:bg-subtle hover:text-fg"
      }
    >
      {resolvedTheme === "dark" ? (
        <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
      ) : (
        <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}
