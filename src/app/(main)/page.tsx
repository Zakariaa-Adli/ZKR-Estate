import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Heart,
  MessageSquare,
  MapPin
} from "lucide-react";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { getTranslator } from "@/lib/i18n-server";
import { Hero } from "@/components/home/hero";
import { FeaturedProperties } from "@/components/property/featured-properties";
import { ZelligeStar } from "@/components/ui/section-header";
import { MOROCCAN_CITIES } from "@/lib/labels";
import type { SessionUser } from "@/types";

export default async function HomePage() {
  const session = await auth();
  const user = session?.user as SessionUser | undefined;
  const { t } = await getTranslator();

  let cities: { city: string; count: number }[] = [];

  try {
    const grouped = await prisma.property.groupBy({
      by: ["city"],
      _count: { _all: true },
      orderBy: { _count: { city: "desc" } },
      take: 8
    });
    cities = grouped.map((row) => ({ city: row.city, count: row._count._all }));
  } catch (error) {
    console.error("Failed to load homepage counts:", error);
  }

  const cityLinks =
    cities.length > 0
      ? cities
      : MOROCCAN_CITIES.slice(0, 6).map((city) => ({ city, count: null as number | null }));

  const capabilities = [
    {
      icon: MessageSquare,
      title: t("Messagerie directe", "مراسلة مباشرة"),
      body: t(
        "Écrivez à l'agent depuis la page du bien et suivez la conversation dans votre espace.",
        "راسل الوكيل من صفحة العقار وتابع المحادثة من مساحتك."
      )
    },
    {
      icon: CalendarCheck,
      title: t("Demande de visite", "طلب زيارة"),
      body: t(
        "Proposez une date et une heure de visite. L'agent confirme ou décline la demande.",
        "اقترح تاريخًا ووقتًا للزيارة. يؤكد الوكيل الطلب أو يرفضه."
      )
    },
    {
      icon: Heart,
      title: t("Favoris", "المفضلة"),
      body: t(
        "Enregistrez les biens qui vous intéressent et retrouvez-les dans votre tableau de bord.",
        "احفظ العقارات التي تهمك واعثر عليها في لوحة التحكم."
      )
    }
  ];

  return (
    <>
      <Hero t={t} user={user ?? null} />

      <FeaturedProperties />

      <section
        className="section border-y border-line bg-surface"
        aria-labelledby="cities-heading"
      >
        <div className="container-app">
          <div className="mb-2 grid gap-4 border-t border-fg/80 pt-5 md:mb-4 md:grid-cols-12 md:items-end md:gap-6">
            <div className="md:col-span-7">
              <div className="mb-3 flex items-center gap-2">
                <ZelligeStar />
                <span className="h-px w-6 bg-line" aria-hidden="true" />
              </div>
              <h2
                id="cities-heading"
                className="font-display text-[2rem] font-medium leading-[1.05] tracking-[-0.015em] text-fg md:text-[2.5rem]"
              >
                {t("Explorer par ville", "استكشاف حسب المدينة")}
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted md:col-span-5 md:justify-self-end md:text-[15px]">
              {t(
                "Les villes où des biens sont publiés sur ZKR Estate.",
                "المدن التي نُشرت فيها عقارات على ZKR Estate."
              )}
            </p>
          </div>

          <ul className="mt-4 grid gap-x-12 md:grid-cols-2">
            {cityLinks.map((item) => (
              <li key={item.city}>
                <Link
                  href={`/properties?city=${encodeURIComponent(item.city)}`}
                  className="group flex min-h-[64px] items-center justify-between gap-4 border-b border-line py-3.5 sm:py-4"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <MapPin
                      className="h-[18px] w-[18px] shrink-0 text-muted transition-colors duration-fast group-hover:text-terra"
                      aria-hidden="true"
                    />
                    <span className="truncate font-display text-[1.5rem] font-medium leading-tight tracking-[-0.01em] text-fg transition-colors duration-fast group-hover:text-terra-deep dark:group-hover:text-terra sm:text-[1.75rem]">
                      {item.city}
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-2.5 text-xs font-medium text-muted">
                    {item.count !== null ? (
                      <span className="tabular">
                        <bdi dir="ltr">{item.count}</bdi>{" "}
                        {item.count === 1 ? t("bien", "عقار") : t("biens", "عقارات")}
                      </span>
                    ) : null}
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-fast group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-page" aria-labelledby="capabilities-heading">
        <div className="container-app">
          <div className="grid gap-7 border-t border-fg/80 pt-5 md:grid-cols-12 md:gap-8 lg:gap-12">
            <div className="md:col-span-5">
              <div className="mb-3 flex items-center gap-2">
                <ZelligeStar />
                <span className="h-px w-6 bg-line" aria-hidden="true" />
              </div>
              <h2
                id="capabilities-heading"
                className="max-w-md font-display text-[2rem] font-medium leading-[1.08] tracking-[-0.015em] text-fg md:text-[2.5rem]"
              >
                {t(
                  "Ce que ZKR Estate met à votre disposition",
                  "ما يوفره لك ZKR Estate"
                )}
              </h2>
            </div>

            <ul className="md:col-span-7">
              {capabilities.map((item) => (
                <li
                  key={item.title}
                  className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 border-b border-line py-5 last:border-b-0 sm:gap-x-5 sm:py-6 md:border-b md:first:pt-1"
                >
                  <span
                    className="row-span-2 inline-flex h-10 w-10 items-center justify-center rounded-sm bg-zellige-subtle text-zellige-dark sm:h-11 sm:w-11"
                    aria-hidden="true"
                  >
                    <item.icon className="h-5 w-5" />
                  </span>
                  <h3 className="font-display text-[1.375rem] font-medium leading-snug text-fg sm:text-[1.5rem]">
                    {item.title}
                  </h3>
                  <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-[15px]">
                    {item.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
