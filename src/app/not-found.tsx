import Link from "next/link";
import { getTranslator } from "@/lib/i18n-server";
import { BrandLogo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { ZelligeStar } from "@/components/ui/section-header";

export default async function NotFound() {
  const { t } = await getTranslator();

  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <header className="border-b border-line">
        <div className="container-app flex h-16 items-center">
          <BrandLogo
            href="/"
            tone="light"
            label={t("ZKR Estate — Home", "ZKR Estate — Accueil", "ZKR Estate — الرئيسية", "ZKR Estate — Inicio")}
          />
        </div>
      </header>
      <main id="main" className="container-app flex flex-1 flex-col items-start justify-center py-16">
        <p className="flex items-center gap-2 text-sm font-semibold text-zellige dark:text-zellige-light">
          <ZelligeStar />
          {t("Error 404", "Erreur 404", "خطأ 404", "Error 404")}
        </p>
        <h1 className="mt-4 font-display text-[2.5rem] font-semibold leading-tight tracking-[-0.015em] text-fg md:text-6xl">
          {t("Page not found", "Page introuvable", "الصفحة غير موجودة", "Página no encontrada")}
        </h1>
        <p className="mt-3 max-w-prose text-base leading-relaxed text-muted">
          {t("The page or property you are looking for does not exist or is no longer available.", "La page ou le bien que vous cherchez n'existe pas, ou n'est plus disponible.", "الصفحة أو العقار الذي تبحث عنه غير موجود، أو لم يعد متاحًا.", "La página o el inmueble que buscas no existe o ya no está disponible.")}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/">{t("Back to home", "Retour à l'accueil", "العودة إلى الرئيسية", "Volver al inicio")}</ButtonLink>
          <Link
            href="/properties"
            className="inline-flex min-h-11 items-center rounded-sm border border-control bg-surface px-4 text-sm font-semibold text-fg hover:bg-subtle"
          >
            {t("View properties", "Voir les biens", "عرض العقارات", "Ver inmuebles")}
          </Link>
        </div>
      </main>
    </div>
  );
}
