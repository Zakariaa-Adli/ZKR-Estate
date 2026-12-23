import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { publicAgentSelect } from "@/lib/selects";
import { getTranslator } from "@/lib/i18n-server";
import { PropertyCard } from "@/components/property/property-card";
import { SectionHeader } from "@/components/ui/section-header";
import type { PropertyWithAgent, SessionUser } from "@/types";

export async function FeaturedProperties() {
  const { t } = await getTranslator();
  const session = await auth();
  const user = session?.user as SessionUser | undefined;

  let properties: PropertyWithAgent[] = [];
  let failed = false;
  let favoriteIds = new Set<string>();

  try {
    properties = (await prisma.property.findMany({
      where: { featured: true },
      include: { agent: { select: publicAgentSelect } },
      orderBy: { createdAt: "desc" },
      take: 6
    })) as unknown as PropertyWithAgent[];

    if (user) {
      const favorites = await prisma.favorite.findMany({
        where: {
          userId: user.id,
          propertyId: { in: properties.map((p) => p.id) }
        },
        select: { propertyId: true }
      });
      favoriteIds = new Set(favorites.map((f) => f.propertyId));
    }
  } catch (error) {
    failed = true;
    console.error("Failed to load featured properties:", error);
  }

  return (
    <section className="section bg-page" aria-labelledby="featured-heading">
      <div className="container-app">
        <SectionHeader
          id="featured-heading"
          title={t("Sélection du moment", "مختاراتنا الحالية")}
          description={t(
            "Une sélection de biens mis en avant par leurs agents.",
            "مجموعة من العقارات التي أبرزها وكلاؤها."
          )}
          action={
            <Link
              href="/properties"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-zellige-dark underline-offset-4 hover:underline"
            >
              {t("Voir tous les biens", "عرض كل العقارات")}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          }
        />

        {failed ? (
          <div className="surface-panel flex flex-col items-start gap-3 p-6 text-sm text-muted">
            <p>
              {t(
                "Impossible de charger les biens pour le moment. Vérifiez votre connexion puis réessayez.",
                "تعذّر تحميل العقارات حاليًا. تحقق من اتصالك ثم حاول مرة أخرى."
              )}
            </p>
            <Link
              href="/properties"
              className="inline-flex min-h-11 items-center rounded-sm border border-control bg-surface px-4 text-sm font-semibold text-fg hover:bg-subtle"
            >
              {t("Voir les biens", "عرض العقارات")}
            </Link>
          </div>
        ) : properties.length === 0 ? (
          <div className="surface-panel flex flex-col items-start gap-2 p-6">
            <Building2 className="h-6 w-6 text-muted" aria-hidden="true" />
            <p className="text-sm text-muted">
              {t(
                "Aucun bien mis en avant pour le moment. Consultez tous les biens disponibles.",
                "لا توجد عقارات مميزة حاليًا. تصفح جميع العقارات المتاحة."
              )}
            </p>
            <Link
              href="/properties"
              className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-zellige-dark underline underline-offset-4"
            >
              {t("Explorer les biens", "استكشاف العقارات")}
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-6">
            {properties.map((property, index) => (
              <PropertyCard
                key={property.id}
                property={property}
                isAuthenticated={Boolean(user)}
                isFavorite={favoriteIds.has(property.id)}
                priority={index < 3}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
