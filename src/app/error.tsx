"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/providers/locale-provider";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLocale();

  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-page px-4 py-16 text-center">
      <span
        className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger"
        aria-hidden="true"
      >
        <CircleAlert className="h-6 w-6" />
      </span>
      <h1 className="font-display text-[2.25rem] font-semibold leading-[1.08] tracking-[-0.02em] text-fg">
        {t(
          "Something went wrong",
          "Une erreur est survenue",
          "حدث خطأ ما",
          "Se ha producido un error"
        )}
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        {t(
          "The page could not be displayed. You can try again or go back to the home page.",
          "La page n'a pas pu être affichée. Vous pouvez réessayer ou revenir à l'accueil.",
          "تعذّر عرض الصفحة. يمكنك إعادة المحاولة أو العودة إلى الصفحة الرئيسية.",
          "No se pudo mostrar la página. Puedes intentarlo de nuevo o volver al inicio."
        )}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>
          {t("Try again", "Réessayer", "إعادة المحاولة", "Reintentar")}
        </Button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-sm border border-control bg-surface px-4 text-sm font-semibold text-fg hover:bg-subtle"
        >
          {t("Home", "Accueil", "الرئيسية", "Inicio")}
        </Link>
      </div>
    </div>
  );
}
