"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Loader2 } from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";
import { useToast } from "@/components/providers/toast-provider";
import { cn } from "@/lib/utils";

interface UseFavoriteOptions {
  propertyId: string;
  propertyTitle?: string;
  initialFavorite?: boolean;
  isAuthenticated?: boolean;
  onFavoriteChange?: (propertyId: string, favorited: boolean) => void;
}

/** Shared optimistic favorite toggle backed by POST /api/favorites. */
export function useFavorite({
  propertyId,
  propertyTitle = "",
  initialFavorite = false,
  isAuthenticated = false,
  onFavoriteChange
}: UseFavoriteOptions) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [favorited, setFavorited] = useState(initialFavorite);
  const [pending, setPending] = useState(false);

  const goToLogin = () => {
    const callback = pathname || "/";
    router.push(`/login?callbackUrl=${encodeURIComponent(callback)}`);
  };

  const toggle = async () => {
    if (!isAuthenticated) {
      goToLogin();
      return;
    }
    if (pending) return;
    const next = !favorited;
    setFavorited(next);
    setPending(true);
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId })
      });
      if (res.status === 401) {
        setFavorited(!next);
        goToLogin();
        return;
      }
      if (!res.ok) throw new Error("favorite failed");
      const data = (await res.json()) as { favorited?: boolean };
      const value = Boolean(data.favorited);
      setFavorited(value);
      showToast(
        value
          ? t(
              propertyTitle ? `Ajouté aux favoris : ${propertyTitle}` : "Ajouté aux favoris",
              propertyTitle ? `أُضيف إلى المفضلة: ${propertyTitle}` : "أُضيف إلى المفضلة"
            )
          : t(
              propertyTitle ? `Retiré des favoris : ${propertyTitle}` : "Retiré des favoris",
              propertyTitle ? `أُزيل من المفضلة: ${propertyTitle}` : "أُزيل من المفضلة"
            ),
        "success"
      );
      onFavoriteChange?.(propertyId, value);
    } catch {
      setFavorited(!next);
      showToast(
        t(
          "Impossible de mettre à jour les favoris. Réessayez.",
          "تعذّر تحديث المفضلة. حاول مرة أخرى."
        ),
        "error"
      );
    } finally {
      setPending(false);
    }
  };

  return { favorited, pending, toggle };
}

interface FavoriteButtonProps extends UseFavoriteOptions {
  variant?: "overlay" | "inline";
}

export function FavoriteButton({
  variant = "overlay",
  propertyId,
  propertyTitle = "",
  initialFavorite = false,
  isAuthenticated = false,
  onFavoriteChange
}: FavoriteButtonProps) {
  const { t } = useLocale();
  const { favorited, pending, toggle } = useFavorite({
    propertyId,
    propertyTitle,
    initialFavorite,
    isAuthenticated,
    onFavoriteChange
  });

  const label = favorited
    ? t(
        `Retirer des favoris : ${propertyTitle}`,
        `إزالة من المفضلة: ${propertyTitle}`
      )
    : t(
        `Ajouter aux favoris : ${propertyTitle}`,
        `إضافة إلى المفضلة: ${propertyTitle}`
      );

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={favorited}
        aria-label={label}
        className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-sm border border-control bg-surface px-4 text-sm font-semibold text-fg transition-colors duration-fast hover:bg-subtle disabled:opacity-60"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Heart
            className={cn("h-4 w-4", favorited && "text-terra")}
            fill={favorited ? "currentColor" : "none"}
            aria-hidden="true"
          />
        )}
        {favorited
          ? t("Retirer des favoris", "إزالة من المفضلة")
          : t("Ajouter aux favoris", "إضافة إلى المفضلة")}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={favorited}
      aria-label={label}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-fg shadow-xs transition-colors duration-fast hover:bg-subtle disabled:opacity-70"
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Heart
          className={cn("h-[18px] w-[18px]", favorited && "text-terra")}
          fill={favorited ? "currentColor" : "none"}
          aria-hidden="true"
        />
      )}
    </button>
  );
}
