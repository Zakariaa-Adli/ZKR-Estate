"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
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
      <h1 className="font-display text-[2rem] font-medium leading-tight tracking-[-0.015em] text-fg">
        Une erreur est survenue
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted" lang="fr">
        La page n&apos;a pas pu être affichée. Vous pouvez réessayer ou revenir à
        l&apos;accueil.
      </p>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted" lang="ar" dir="rtl">
        تعذّر عرض الصفحة. يمكنك إعادة المحاولة أو العودة إلى الصفحة الرئيسية.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Réessayer · إعادة المحاولة</Button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-sm border border-control bg-surface px-4 text-sm font-semibold text-fg hover:bg-subtle"
        >
          Accueil · الرئيسية
        </Link>
      </div>
    </div>
  );
}
