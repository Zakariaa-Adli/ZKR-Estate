import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroSearch } from "@/components/search/hero-search";
import { ZelligeStar } from "@/components/ui/section-header";
import { ButtonLink } from "@/components/ui/button";
import type { Translator } from "@/lib/i18n";

interface HeroProps {
  t: Translator;
  isAuthenticated: boolean;
  propertyCount: number | null;
  cityCount: number | null;
}

export function Hero({ t, isAuthenticated, propertyCount, cityCount }: HeroProps) {
  return (
    <section className="border-b border-line bg-page">
      <div className="container-app grid items-center gap-8 py-10 md:py-14 lg:grid-cols-12 lg:gap-10 lg:py-16">
        <div className="lg:col-span-6">
          <p className="flex items-center gap-2 text-sm font-semibold text-zellige-dark">
            <ZelligeStar />
            {t("Immobilier au Maroc", "عقارات في المغرب")}
          </p>
          <h1 className="mt-4 font-display text-[2.25rem] font-medium leading-[1.12] tracking-[-0.015em] text-fg sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06] lg:tracking-[-0.02em]">
            {t(
              "Trouvez le bien qui vous ressemble, au Maroc.",
              "اعثر على العقار الذي يشبهك، في المغرب."
            )}
          </h1>
          <p className="mt-4 max-w-prose text-base leading-relaxed text-muted md:text-[17px]">
            {t(
              "Appartements, villas et locaux à vendre ou à louer à Casablanca, Rabat, Marrakech, Tanger et Agadir. Contactez directement l'agent et demandez une visite.",
              "شقق وفيلات ومحلات للبيع أو الكراء في الدار البيضاء والرباط ومراكش وطنجة وأكادير. تواصل مباشرة مع الوكيل واطلب زيارة."
            )}
          </p>

          {propertyCount !== null ? (
            <p className="tabular mt-3 text-sm text-muted">
              <bdi dir="ltr">{propertyCount}</bdi>{" "}
              {propertyCount === 1
                ? t("bien publié", "عقار منشور")
                : t("biens publiés", "عقار منشور")}
              {cityCount !== null && cityCount > 0 ? (
                <>
                  {" · "}
                  <bdi dir="ltr">{cityCount}</bdi>{" "}
                  {cityCount === 1 ? t("ville", "مدينة") : t("villes", "مدن")}
                </>
              ) : null}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/properties" size="lg">
              {t("Explorer les biens", "استكشاف العقارات")}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </ButtonLink>
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="inline-flex min-h-12 items-center rounded-sm border border-control bg-surface px-6 text-[15px] font-semibold text-fg hover:bg-subtle"
              >
                {t("Mon tableau de bord", "لوحة التحكم")}
              </Link>
            ) : (
              <Link
                href="/register"
                className="inline-flex min-h-12 items-center rounded-sm border border-control bg-surface px-6 text-[15px] font-semibold text-fg hover:bg-subtle"
              >
                {t("Créer un compte", "إنشاء حساب")}
              </Link>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-line bg-subtle">
            <Image
              src="/images/hero/background.jpg"
              alt={t(
                "Architecture résidentielle contemporaine au Maroc",
                "عمارة سكنية معاصرة في المغرب"
              )}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-12">
          <HeroSearch />
        </div>
      </div>
    </section>
  );
}
