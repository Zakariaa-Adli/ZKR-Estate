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
import { SectionHeader, ZelligeStar } from "@/components/ui/section-header";
import { MOROCCAN_CITIES } from "@/lib/labels";
import type { SessionUser } from "@/types";

export default async function HomePage() {
  const session = await auth();
  const user = session?.user as SessionUser | undefined;
  const { t } = await getTranslator();

  let propertyCount: number | null = null;
  let cities: { city: string; count: number }[] = [];

  try {
    const [count, grouped] = await Promise.all([
      prisma.property.count(),
      prisma.property.groupBy({
        by: ["city"],
        _count: { _all: true },
        orderBy: { _count: { city: "desc" } },
        take: 8
      })
    ]);
    propertyCount = count;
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
      <Hero
        t={t}
        isAuthenticated={Boolean(user)}
        propertyCount={propertyCount}
        cityCount={cities.length > 0 ? cities.length : null}
      />

      <FeaturedProperties />

      <section className="section border-y border-line bg-surface" aria-labelledby="cities-heading">
        <div className="container-app">
          <SectionHeader
            id="cities-heading"
            title={t("Explorer par ville", "استكشاف حسب المدينة")}
            description={t(
              "Les villes où des biens sont publiés sur ZKR Estate.",
              "المدن التي نُشرت فيها عقارات على ZKR Estate."
            )}
          />
          <ul className="grid grid-cols-1 gap-x-6 gap-y-1 xs:grid-cols-2 lg:grid-cols-3">
            {cityLinks.map((item) => (
              <li key={item.city}>
                <Link
                  href={`/properties?city=${encodeURIComponent(item.city)}`}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-sm border-b border-line px-1 text-[15px] font-medium text-fg transition-colors duration-fast hover:text-zellige-dark"
                >
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted" aria-hidden="true" />
                    {item.city}
                  </span>
                  <span className="inline-flex items-center gap-2 text-xs text-muted">
                    {item.count !== null ? (
                      <span className="tabular">
                        <bdi dir="ltr">{item.count}</bdi>{" "}
                        {item.count === 1 ? t("bien", "عقار") : t("biens", "عقارات")}
                      </span>
                    ) : null}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-page" aria-labelledby="capabilities-heading">
        <div className="container-app">
          <div className="mb-8 border-t border-line pt-4">
            <div className="mb-2 flex items-center gap-2">
              <ZelligeStar />
              <span className="h-px w-6 bg-line" aria-hidden="true" />
            </div>
            <h2
              id="capabilities-heading"
              className="font-display text-[1.75rem] font-medium leading-tight tracking-[-0.01em] text-fg md:text-[2.125rem]"
            >
              {t("Ce que ZKR Estate met à votre disposition", "ما يوفره لك ZKR Estate")}
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3 md:gap-6">
            {capabilities.map((item) => (
              <div key={item.title} className="surface-panel p-5">
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-sm bg-subtle text-zellige-dark"
                  aria-hidden="true"
                >
                  <item.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-semibold leading-6 text-fg">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
