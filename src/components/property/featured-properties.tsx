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
          title={t("Current selection", "Sélection du moment", "مختاراتنا الحالية", "Selección del momento")}
          description={t("A selection of properties featured by their agents.", "Une sélection de biens mis en avant par leurs agents.", "مجموعة من العقارات التي أبرزها وكلاؤها.", "Una selección de inmuebles destacados por sus agentes.")}
          action={
            <Link
              href="/properties"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-zellige underline-offset-4 hover:underline dark:text-zellige-light"
            >
              {t("View all properties", "Voir tous les biens", "عرض كل العقارات", "Ver todos los inmuebles")}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          }
        />

        {failed ? (
          <div className="flex flex-col items-start gap-3 border-t border-line py-8 text-sm text-muted">
            <p className="max-w-prose leading-relaxed">
              {t("Could not load properties right now. Check your connection and try again.", "Impossible de charger les biens pour le moment. Vérifiez votre connexion puis réessayez.", "تعذّر تحميل العقارات حاليًا. تحقق من اتصالك ثم حاول مرة أخرى.", "No se pudieron cargar los inmuebles en este momento. Comprueba tu conexión e inténtalo de nuevo.")}
            </p>
            <Link
              href="/properties"
              className="inline-flex min-h-11 items-center text-sm font-semibold text-zellige underline underline-offset-4 dark:text-zellige-light"
            >
              {t("View properties", "Voir les biens", "عرض العقارات", "Ver inmuebles")}
            </Link>
          </div>
        ) : properties.length === 0 ? (
          <div className="flex flex-col items-start gap-2 border-t border-line py-8">
            <Building2 className="h-6 w-6 text-muted" aria-hidden="true" />
            <p className="max-w-prose text-sm leading-relaxed text-muted">
              {t("No featured properties yet. Browse all available properties.", "Aucun bien mis en avant pour le moment. Consultez tous les biens disponibles.", "لا توجد عقارات مميزة حاليًا. تصفح جميع العقارات المتاحة.", "Aún no hay inmuebles destacados. Consulta todos los inmuebles disponibles.")}
            </p>
            <Link
              href="/properties"
              className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-zellige underline underline-offset-4 dark:text-zellige-light"
            >
              {t("Explore properties", "Explorer les biens", "استكشاف العقارات", "Explorar inmuebles")}
            </Link>
          </div>
        ) : (
          <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 xl:grid-cols-3 xl:gap-x-6 xl:gap-y-10">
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
