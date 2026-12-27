import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Bath,
  BedDouble,
  Building2,
  CalendarDays,
  MapPin,
  Ruler,
  ShieldCheck
} from "lucide-react";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { publicAgentSelect } from "@/lib/selects";
import { getTranslator } from "@/lib/i18n-server";
import { PropertyGallery } from "@/components/property/property-gallery";
import { AgentCard } from "@/components/property/agent-card";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatSurface } from "@/lib/utils";
import { propertyStatusMeta, propertyTypeLabel } from "@/lib/labels";
import { ZelligeStar } from "@/components/ui/section-header";
import type { PropertyWithAgent, SessionUser } from "@/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getProperty(id: string): Promise<PropertyWithAgent | null> {
  try {
    return await prisma.property.findUnique({
      where: { id },
      include: { agent: { select: publicAgentSelect } }
    });
  } catch (error) {
    console.error("Failed to load property details:", error);
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const property = await getProperty(id);
  if (!property) {
    const { t } = await getTranslator();
    return {
      title: t(
        "Property not found | ZKR Estate",
        "Bien introuvable | ZKR Estate",
        "العقار غير موجود | ZKR Estate",
        "Inmueble no encontrado | ZKR Estate"
      )
    };
  }
  const description = property.description.slice(0, 155);
  const cover = property.images.find(Boolean);
  return {
    title: `${property.title} — ${property.city} | ZKR Estate`,
    description,
    openGraph: {
      title: `${property.title} — ${property.city}`,
      description,
      images: cover ? [{ url: cover, alt: property.title }] : undefined
    }
  };
}

export default async function PropertyDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const { locale, t } = await getTranslator();
  const session = await auth();
  const user = session?.user as SessionUser | undefined;
  const property = await getProperty(id);

  if (!property) notFound();

  const status = propertyStatusMeta(property.status);

  let isFavorite = false;
  if (user) {
    try {
      isFavorite = !!(await prisma.favorite.findUnique({
        where: { userId_propertyId: { userId: user.id, propertyId: property.id } }
      }));
    } catch (error) {
      console.error("Failed to check favorite status:", error);
    }
  }

  const facts = [
    {
      icon: BedDouble,
      label: t("Bedrooms", "Chambres", "الغرف", "Dormitorios"),
      value: <span className="tabular">{property.bedrooms}</span>
    },
    {
      icon: Bath,
      label: t("Bathrooms", "Salles de bain", "الحمامات", "Baños"),
      value: <span className="tabular">{property.bathrooms}</span>
    },
    {
      icon: Ruler,
      label: t("Surface area", "Surface", "المساحة", "Superficie"),
      value: <bdi dir="ltr">{formatSurface(property.area)}</bdi>
    },
    {
      icon: Building2,
      label: t("Type", "Type", "النوع", "Tipo"),
      value: propertyTypeLabel(property.type, t)
    }
  ];

  return (
    <div className="min-h-screen bg-page pb-[calc(9rem_+_env(safe-area-inset-bottom))] sm:pb-[calc(5.5rem_+_env(safe-area-inset-bottom))] lg:pb-16">
      <div className="container-app py-6 md:py-10">
        <nav aria-label={t("Breadcrumb", "Fil d'Ariane", "مسار التنقل", "Migas de pan")} className="mb-4">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-fg hover:underline"
              >
                {t("Home", "Accueil", "الرئيسية", "Inicio")}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/properties"
                className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-fg hover:underline"
              >
                {t("Properties", "Biens", "العقارات", "Inmuebles")}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/properties?city=${encodeURIComponent(property.city)}`}
                className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-fg hover:underline"
              >
                {property.city}
              </Link>
            </li>
            <li aria-hidden="true" className="hidden sm:inline">
              /
            </li>
            <li aria-current="page" className="hidden max-w-64 truncate text-fg sm:inline">
              {property.title}
            </li>
          </ol>
        </nav>

        <header className="mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={status.tone}>{t(status.en, status.fr, status.ar, status.es)}</Badge>
            {property.featured ? (
              <Badge tone="feature">{t("Featured", "Coup de cœur", "مختار", "Destacado")}</Badge>
            ) : null}
            <span className="inline-flex items-center gap-1.5 text-xs text-muted">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {t("Published on", "Publié le", "نُشر في", "Publicado el")}{" "}
              {formatDate(property.createdAt, locale, false)}
            </span>
          </div>
          <h1 className="mt-3 font-display text-[2rem] font-semibold leading-[1.05] tracking-[-0.015em] text-fg xs:text-[2.25rem] md:text-[3rem]">
            {property.title}
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-base text-muted">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {property.city} · {propertyTypeLabel(property.type, t)}
            </span>
          </p>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <PropertyGallery images={property.images} title={property.title} />

            <dl className="mt-7 grid grid-cols-2 gap-px border-y border-line bg-line md:grid-cols-4">
              {facts.map((fact) => (
                <div key={fact.label} className="bg-page p-4 sm:p-5">
                  <dt className="flex items-center gap-2 text-xs font-semibold text-muted">
                    <fact.icon className="h-4 w-4" aria-hidden="true" />
                    {fact.label}
                  </dt>
                  <dd className="mt-2 font-display text-[1.625rem] font-semibold leading-none tracking-[-0.01em] text-fg sm:text-[1.875rem]">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>

            <section className="reveal mt-9" aria-labelledby="description-heading">
              <div className="mb-3 flex items-center gap-2">
                <ZelligeStar />
                <span className="h-px w-6 bg-line" aria-hidden="true" />
              </div>
              <h2
                id="description-heading"
                className="font-display text-[1.75rem] font-semibold leading-tight tracking-[-0.01em] text-fg md:text-[2rem]"
              >
                {t("Description", "Description", "الوصف", "Descripción")}
              </h2>
              <p className="prose-copy mt-3">{property.description}</p>
            </section>

            <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {t("Tip: never send money before viewing the property and checking its documents.", "Conseil : ne versez jamais d'argent avant d'avoir visité le bien et vérifié ses documents.", "نصيحة: لا تدفع أي مبلغ قبل زيارة العقار والتحقق من وثائقه.", "Consejo: no envíes dinero antes de visitar el inmueble y comprobar sus documentos.")}
            </p>
          </div>

          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <AgentCard
                agent={property.agent}
                propertyId={property.id}
                propertyTitle={property.title}
                price={property.price}
                status={property.status}
                isFavorite={isFavorite}
                user={user ?? null}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
