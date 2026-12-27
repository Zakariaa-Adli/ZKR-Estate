import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { getTranslator } from "@/lib/i18n-server";
import { BrandLogo } from "@/components/brand/logo";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const metadata: Metadata = {
  robots: { index: false, follow: false }
};

export default async function AuthLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (session) redirect("/dashboard");

  const { t } = await getTranslator();
  const year = new Date().getFullYear();

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-ink-deep text-on-ink">
      <a href="#main" className="skip-link">
        {t("Skip to content", "Aller au contenu", "تخطَّ إلى المحتوى", "Saltar al contenido")}
      </a>

      <Image
        src="/images/hero/background.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 scale-110 object-cover object-[66%_58%] blur-[9px] saturate-[0.82]"
      />
      <div
        aria-hidden="true"
        className="-z-10 absolute inset-0 bg-[linear-gradient(180deg,rgba(8,20,23,0.74)_0%,rgba(8,20,23,0.56)_45%,rgba(8,20,23,0.88)_100%)]"
      />

      <header className="relative z-10">
        <div className="mx-auto flex h-14 w-full max-w-content items-center justify-between gap-1 px-2.5 xs:gap-2 sm:h-16 sm:gap-3 sm:px-6 md:h-[72px] lg:px-8">
          <BrandLogo
            href="/"
            label={t("ZKR Estate — Home", "ZKR Estate — Accueil", "ZKR Estate — الرئيسية", "ZKR Estate — Inicio")}
            size={34}
            textClassName="hidden xs:inline"
          />
          <div className="flex shrink-0 items-center gap-0 sm:gap-1.5">
            <Link
              href="/"
              aria-label={t("Back to site", "Retour au site", "العودة إلى الموقع", "Volver al sitio")}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-sm px-2 text-sm font-medium text-on-ink-muted transition-colors duration-fast hover:text-on-ink sm:px-3"
            >
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              <span className="hidden sm:inline">
                {t("Back to site", "Retour au site", "العودة إلى الموقع", "Volver al sitio")}
              </span>
            </Link>
            <LanguageSwitch onInk />
            <ThemeToggle onInk />
          </div>
        </div>
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-2 sm:px-6 sm:py-8"
      >
        <div className="w-full max-w-[452px]">
          <div className="overflow-hidden rounded-lg border border-white/20 bg-surface text-fg shadow-[0_28px_70px_rgba(4,14,16,0.5)]">
            <div className="h-1 bg-terra" aria-hidden="true" />
            <div className="p-3.5 xs:p-5 sm:p-8">{children}</div>
          </div>
        </div>
        <p className="mt-2 text-center text-xs text-on-ink-muted sm:mt-5">
          © {year} ZKR Estate.{" "}
          {t("All rights reserved.", "Tous droits réservés.", "جميع الحقوق محفوظة.", "Todos los derechos reservados.")}
        </p>
      </main>
    </div>
  );
}
