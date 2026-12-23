import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarCheck, Heart, MessageSquare } from "lucide-react";
import { auth } from "@/lib/auth";
import { getTranslator } from "@/lib/i18n-server";
import { BrandLogo } from "@/components/brand/logo";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ZelligeStar } from "@/components/ui/section-header";

export default async function AuthLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (session) redirect("/dashboard");

  const { t } = await getTranslator();
  const year = new Date().getFullYear();

  const highlights = [
    {
      icon: Heart,
      text: t(
        "Enregistrez vos biens favoris et retrouvez-les à tout moment.",
        "احفظ عقاراتك المفضلة واعثر عليها في أي وقت."
      )
    },
    {
      icon: CalendarCheck,
      text: t(
        "Demandez une visite et suivez la réponse de l'agent.",
        "اطلب زيارة وتابع رد الوكيل."
      )
    },
    {
      icon: MessageSquare,
      text: t(
        "Échangez directement avec les agents depuis votre messagerie.",
        "تواصل مباشرة مع الوكلاء من صندوق رسائلك."
      )
    }
  ];

  return (
    <div className="grid min-h-dvh bg-page lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink-atl p-10 text-on-ink lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-24 top-1/3 h-72 w-72 rotate-45 border border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-10 top-[calc(33%+120px)] h-40 w-40 rotate-45 border border-white/10"
        />

        <BrandLogo
          href="/"
          label={t("ZKR Estate — Accueil", "ZKR Estate — الرئيسية")}
          size={40}
        />

        <div className="relative max-w-md">
          <p className="flex items-center gap-2 text-sm font-semibold text-on-ink-muted">
            <ZelligeStar />
            {t("Immobilier au Maroc", "عقارات في المغرب")}
          </p>
          <p className="mt-4 font-display text-[2.5rem] font-medium leading-[1.12] tracking-[-0.015em] xl:text-[3rem]">
            {t("Votre espace", "مساحتك على")}{" "}
            <span dir="ltr" className="inline-block whitespace-nowrap">
              ZKR Estate
            </span>
            .
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-on-ink-muted">
            {t(
              "Un compte pour suivre vos favoris, vos visites et vos échanges avec les agents.",
              "حساب واحد لمتابعة مفضلتك وزياراتك ومراسلاتك مع الوكلاء."
            )}
          </p>
          <ul className="mt-8 space-y-4">
            {highlights.map((item) => (
              <li key={item.text} className="flex items-start gap-3 text-sm leading-relaxed text-on-ink">
                <span
                  className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-white/15 text-on-ink-muted"
                  aria-hidden="true"
                >
                  <item.icon className="h-4 w-4" />
                </span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-on-ink-muted">
          © {year} ZKR Estate. {t("Tous droits réservés.", "جميع الحقوق محفوظة.")}
        </p>
      </aside>

      <main className="flex min-h-dvh flex-col">
        <div className="flex items-center justify-between gap-3 px-4 py-5 sm:px-6 lg:hidden">
          <BrandLogo
            href="/"
            tone="light"
            label={t("ZKR Estate — Accueil", "ZKR Estate — الرئيسية")}
          />
          <div className="flex items-center gap-1">
            <LanguageSwitch />
            <ThemeToggle />
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
          <div className="w-full max-w-[420px]">{children}</div>
        </div>

        <div className="hidden items-center justify-between gap-3 px-8 pb-6 lg:flex">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center text-sm font-medium text-muted underline-offset-4 hover:text-fg hover:underline"
          >
            {t("Retour au site", "العودة إلى الموقع")}
          </Link>
          <div className="flex items-center gap-1">
            <LanguageSwitch />
            <ThemeToggle />
          </div>
        </div>

        <div className="px-4 pb-5 text-center lg:hidden">
          <Link
            href="/"
            className="inline-flex min-h-10 items-center text-sm font-medium text-muted underline-offset-4 hover:text-fg hover:underline"
          >
            {t("Retour au site", "العودة إلى الموقع")}
          </Link>
        </div>
      </main>
    </div>
  );
}
