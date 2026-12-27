import Link from "next/link";
import type { Metadata } from "next";
import { SearchX, X } from "lucide-react";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { publicAgentSelect } from "@/lib/selects";
import { getTranslator } from "@/lib/i18n-server";
import { PropertyCard } from "@/components/property/property-card";
import {
  PropertyFilters,
  type FilterValues
} from "@/components/search/property-filters";
import { Empty } from "@/components/ui/empty";
import { ButtonLink } from "@/components/ui/button";
import { propertyStatusLabel, propertyTypeLabel } from "@/lib/labels";
import type { PropertyWithAgent, SessionUser } from "@/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getTranslator();
  return {
    title: t(
      "Properties in Morocco | ZKR Estate",
      "Biens immobiliers au Maroc | ZKR Estate",
      "عقارات للبيع والكراء في المغرب | ZKR Estate",
      "Inmuebles en Marruecos | ZKR Estate"
    ),
    description: t(
      "Search apartments, villas and commercial spaces for sale or rent in Morocco.",
      "Recherchez un appartement, une villa ou un local à vendre ou à louer au Maroc.",
      "ابحث عن شقق وفيلات ومحلات للبيع أو للكراء في المغرب.",
      "Busca apartamentos, villas y locales en venta o alquiler en Marruecos."
    )
  };
}

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function pickParam(
  value: string | string[] | undefined
): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0] ?? "";
  return "";
}

const VALID_STATUSES = ["FOR_SALE", "FOR_RENT", "SOLD", "RENTED"];

export default async function PropertiesPage({ searchParams }: PageProps) {
  const resolved = await searchParams;
  const { t } = await getTranslator();
  const session = await auth();
  const user = session?.user as SessionUser | undefined;

  const city = pickParam(resolved.city).trim().slice(0, 80);
  const rawStatus = pickParam(resolved.status);
  const status = VALID_STATUSES.includes(rawStatus) ? rawStatus : "";
  const type = pickParam(resolved.type).trim().slice(0, 60);
  const rawBedrooms = pickParam(resolved.bedrooms);
  const rawBathrooms = pickParam(resolved.bathrooms);
  const rawMinPrice = pickParam(resolved.minPrice);
  const rawMaxPrice = pickParam(resolved.maxPrice);
  const q = pickParam(resolved.q).trim().slice(0, 120);

  const parseNonNegativeInt = (value: string): number | null => {
    if (!value) return null;
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
  };
  const parsePositiveNumber = (value: string): number | null => {
    if (!value) return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  };

  const bedrooms = parseNonNegativeInt(rawBedrooms);
  const bathrooms = parseNonNegativeInt(rawBathrooms);
  let minPrice = parsePositiveNumber(rawMinPrice);
  let maxPrice = parsePositiveNumber(rawMaxPrice);
  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const where: Record<string, unknown> = {};
  if (city) where.city = { contains: city, mode: "insensitive" };
  if (status) where.status = status;
  if (type) where.type = type;
  if (bedrooms !== null) where.bedrooms = { gte: bedrooms };
  if (bathrooms !== null) where.bathrooms = { gte: bathrooms };
  if (minPrice !== null || maxPrice !== null) {
    where.price = {
      ...(minPrice !== null ? { gte: minPrice } : {}),
      ...(maxPrice !== null ? { lte: maxPrice } : {})
    };
  }
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { city: { contains: q, mode: "insensitive" } },
      { type: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } }
    ];
  }

  let properties: PropertyWithAgent[] = [];
  let dbError = false;
  const favoriteIds = new Set<string>();

  try {
    properties = await prisma.property.findMany({
      where,
      include: { agent: { select: publicAgentSelect } },
      orderBy: { createdAt: "desc" }
    });

    if (user && properties.length > 0) {
      const favorites = await prisma.favorite.findMany({
        where: {
          userId: user.id,
          propertyId: { in: properties.map((p) => p.id) }
        },
        select: { propertyId: true }
      });
      favorites.forEach((f) => favoriteIds.add(f.propertyId));
    }
  } catch (error) {
    dbError = true;
    console.error("Failed to load properties:", error);
  }

  const initialFilters: FilterValues = {
    city,
    status,
    type,
    bedrooms: bedrooms !== null ? String(bedrooms) : "",
    bathrooms: bathrooms !== null ? String(bathrooms) : "",
    minPrice: minPrice !== null ? String(minPrice) : "",
    maxPrice: maxPrice !== null ? String(maxPrice) : "",
    q
  };

  const currentParams = new URLSearchParams();
  if (city) currentParams.set("city", city);
  if (status) currentParams.set("status", status);
  if (type) currentParams.set("type", type);
  if (bedrooms !== null) currentParams.set("bedrooms", String(bedrooms));
  if (bathrooms !== null) currentParams.set("bathrooms", String(bathrooms));
  if (minPrice !== null) currentParams.set("minPrice", String(minPrice));
  if (maxPrice !== null) currentParams.set("maxPrice", String(maxPrice));
  if (q) currentParams.set("q", q);
  const currentQuery = currentParams.toString();
  const retryHref = currentQuery ? `/properties?${currentQuery}` : "/properties";

  const removeHref = (keys: string[]) => {
    const next = new URLSearchParams(currentParams);
    keys.forEach((key) => next.delete(key));
    const query = next.toString();
    return query ? `/properties?${query}` : "/properties";
  };

  const chips: { key: string; label: string; href: string }[] = [];
  if (city) {
    chips.push({
      key: "city",
      label: city,
      href: removeHref(["city"])
    });
  }
  if (status) {
    chips.push({
      key: "status",
      label: propertyStatusLabel(status, t),
      href: removeHref(["status"])
    });
  }
  if (type) {
    chips.push({
      key: "type",
      label: propertyTypeLabel(type, t),
      href: removeHref(["type"])
    });
  }
  if (bedrooms !== null) {
    chips.push({
      key: "bedrooms",
      label: `${bedrooms}+ ${t("bedrooms", "chambres", "غرف", "dormitorios")}`,
      href: removeHref(["bedrooms"])
    });
  }
  if (bathrooms !== null) {
    chips.push({
      key: "bathrooms",
      label: `${bathrooms}+ ${t("bathrooms", "salles de bain", "حمامات", "baños")}`,
      href: removeHref(["bathrooms"])
    });
  }
  if (minPrice !== null || maxPrice !== null) {
    const label =
      minPrice !== null && maxPrice !== null
        ? `${t("Budget", "Budget", "الميزانية", "Presupuesto")} : ${minPrice.toLocaleString("fr-MA")} – ${maxPrice.toLocaleString("fr-MA")} MAD`
        : maxPrice !== null
          ? `${t("Up to", "Jusqu'à", "حتى", "Hasta")} ${maxPrice.toLocaleString("fr-MA")} MAD`
          : `${t("From", "À partir de", "ابتداءً من", "Desde")} ${minPrice!.toLocaleString("fr-MA")} MAD`;
    chips.push({
      key: "price",
      label,
      href: removeHref(["minPrice", "maxPrice"])
    });
  }
  if (q) {
    chips.push({
      key: "q",
      label: `${t("Search", "Recherche", "بحث", "Búsqueda")} : « ${q} »`,
      href: removeHref(["q"])
    });
  }

  return (
    <div className="section min-h-screen bg-page">
      <div className="container-app">
        <nav aria-label={t("Breadcrumb", "Fil d'Ariane", "مسار التنقل", "Migas de pan")} className="mb-5">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-fg hover:underline"
              >
                {t("Home", "Accueil", "الرئيسية", "Inicio")}
              </Link>
            </li>
            <li aria-hidden="true">
              <span className="rtl:rotate-180">/</span>
            </li>
            <li aria-current="page" className="text-fg">
              {t("Properties", "Biens", "العقارات", "Inmuebles")}
            </li>
          </ol>
        </nav>

        <div className="mb-7 border-b border-line pb-6 md:mb-9 md:pb-7">
          <h1 className="font-display text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.015em] text-fg md:text-[3rem]">
            {t("Properties in Morocco", "Biens au Maroc", "عقارات في المغرب", "Inmuebles en Marruecos")}
          </h1>
          <p
            role="status"
            aria-live="polite"
            className="mt-2.5 text-sm leading-relaxed text-muted md:text-base"
          >
            {dbError
              ? t("Could not load properties right now.", "Impossible de charger les biens pour le moment.", "تعذّر تحميل العقارات حاليًا.", "No se pudieron cargar los inmuebles en este momento.")
              : (
                <>
                  <span className="tabular font-semibold text-fg">
                    <bdi dir="ltr">{properties.length}</bdi>{" "}
                    {properties.length === 1
                      ? t("property found", "bien trouvé", "عقار موجود", "inmueble encontrado")
                      : t("properties found", "biens trouvés", "عقارات موجودة", "inmuebles encontrados")}
                  </span>
                  {q ? (
                    <>
                      {" "}
                      {t("about", "pour", "عن", "sobre")} « {q} »
                    </>
                  ) : null}
                </>
              )}
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[272px_minmax(0,1fr)] lg:gap-10 xl:gap-12">
          <div>
            <PropertyFilters key={JSON.stringify(initialFilters)} initial={initialFilters} />
          </div>

          <section aria-labelledby="results-heading" className="min-w-0">
            <h2 id="results-heading" className="sr-only">
              {t("Results", "Résultats", "النتائج", "Resultados")}
            </h2>

            {chips.length > 0 ? (
              <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line pb-4">
                <span className="text-xs font-semibold text-muted">
                  {t("Active filters", "Filtres actifs", "عوامل التصفية النشطة", "Filtros activos")}
                </span>
                {chips.map((chip) => (
                  <Link
                    key={chip.key}
                    href={chip.href}
                    aria-label={`${t("Remove filter", "Retirer le filtre", "إزالة عامل التصفية", "Quitar filtro")} ${chip.label}`}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-line bg-surface px-2.5 text-xs font-medium text-fg transition-colors duration-fast hover:border-control hover:bg-subtle"
                  >
                    {chip.label}
                    <X className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                  </Link>
                ))}
                <Link
                  href="/properties"
                  className="inline-flex min-h-11 items-center px-2 text-xs font-semibold text-zellige underline underline-offset-4 dark:text-zellige-light"
                >
                  {t("Clear all", "Tout effacer", "مسح الكل", "Borrar todo")}
                </Link>
              </div>
            ) : null}

            {dbError ? (
              <Empty
                icon={<SearchX className="h-6 w-6" />}
                title={t("Could not load properties.", "Impossible de charger les biens.", "تعذّر تحميل العقارات.", "No se pudieron cargar los inmuebles.")}
                description={t("The database is not available right now. Your filters are kept.", "La base de données n'est pas disponible pour le moment. Vos filtres sont conservés.", "قاعدة البيانات غير متاحة حاليًا. تم الاحتفاظ بعوامل التصفية.", "La base de datos no está disponible en este momento. Se han conservado tus filtros.")}
                action={
                  <ButtonLink href={retryHref} variant="secondary">
                    {t("Try again", "Réessayer", "إعادة المحاولة", "Reintentar")}
                  </ButtonLink>
                }
              />
            ) : properties.length === 0 ? (
              <Empty
                icon={<SearchX className="h-6 w-6" />}
                title={t("No property matches your search.", "Aucun bien ne correspond à votre recherche.", "لا يوجد عقار يطابق بحثك.", "Ningún inmueble coincide con tu búsqueda.")}
                description={t("Adjust or remove some filters to widen the results.", "Modifiez ou retirez quelques filtres pour élargir les résultats.", "عدّل بعض عوامل التصفية أو أزلها لتوسيع النتائج.", "Ajusta o elimina algunos filtros para ampliar los resultados.")}
                action={
                  chips.length > 0 ? (
                    <ButtonLink href="/properties">
                      {t("Reset filters", "Réinitialiser les filtres", "إعادة تعيين عوامل التصفية", "Restablecer filtros")}
                    </ButtonLink>
                  ) : (
                    <ButtonLink href="/" variant="secondary">
                      {t("Back to home", "Retour à l'accueil", "العودة إلى الرئيسية", "Volver al inicio")}
                    </ButtonLink>
                  )
                }
              />
            ) : (
              <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 xl:grid-cols-3 xl:gap-x-6 xl:gap-y-10">
                {properties.map((property, index) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    isAuthenticated={Boolean(user)}
                    isFavorite={favoriteIds.has(property.id)}
                    priority={index === 0}
                    index={index}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
