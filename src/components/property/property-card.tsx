"use client";

import Image from "next/image";
import Link from "next/link";
import { Bath, BedDouble, Building2, MapPin, Ruler } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { FavoriteButton } from "@/components/property/favorite-button";
import { useLocale } from "@/components/providers/locale-provider";
import { formatPrice, formatSurface } from "@/lib/utils";
import { propertyStatusMeta, propertyTypeLabel } from "@/lib/labels";
import type { PropertyWithAgent } from "@/types";

interface PropertyCardProps {
  property: PropertyWithAgent;
  isFavorite?: boolean;
  isAuthenticated?: boolean;
  priority?: boolean;
  index?: number;
  onFavoriteChange?: (propertyId: string, favorited: boolean) => void;
}

export function PropertyCard({
  property,
  isFavorite = false,
  isAuthenticated = false,
  priority = false,
  index = 0,
  onFavoriteChange
}: PropertyCardProps) {
  const { locale, t } = useLocale();
  const status = propertyStatusMeta(property.status);
  const statusLabel = t(status.en, status.fr, status.ar, status.es);
  const cover = property.images?.find(Boolean);
  const title = property.title;

  return (
    <article
      className="motion-card group flex h-full flex-col"
      style={{ "--card-delay": `${Math.min(index, 8) * 55}ms` } as React.CSSProperties}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-subtle">
        {cover ? (
          <Link
            href={`/properties/${property.id}`}
            tabIndex={-1}
            aria-hidden="true"
            className="absolute inset-0 block"
          >
            <Image
              src={cover}
              alt=""
              fill
              priority={priority}
              sizes="(max-width: 479px) 100vw, (max-width: 1279px) 50vw, 420px"
              className="media-zoom motion-safe-transform object-cover"
            />
          </Link>
        ) : (
          <Link
            href={`/properties/${property.id}`}
            tabIndex={-1}
            aria-hidden="true"
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted"
          >
            <Building2 className="h-8 w-8" aria-hidden="true" />
            <span className="text-xs">{t("Photos unavailable", "Photos indisponibles", "الصور غير متوفرة", "Fotos no disponibles")}</span>
          </Link>
        )}

        <div className="pointer-events-none absolute start-3 top-3 z-10 flex max-w-[calc(100%-4.5rem)] flex-wrap gap-1.5">
          <Badge tone={status.tone} className="shadow-xs">
            {statusLabel}
          </Badge>
          {property.featured ? (
            <Badge tone="feature" className="shadow-xs">
              {t("Featured", "Coup de cœur", "مختار", "Destacado")}
            </Badge>
          ) : null}
        </div>

        <div className="absolute end-3 top-3 z-10">
          <FavoriteButton
            propertyId={property.id}
            propertyTitle={title}
            initialFavorite={isFavorite}
            isAuthenticated={isAuthenticated}
            onFavoriteChange={onFavoriteChange}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {property.city} · {propertyTypeLabel(property.type, t)}
          </span>
        </p>

        <h3 className="mt-1.5 font-display text-[1.25rem] font-semibold leading-snug tracking-[-0.005em] text-fg sm:text-[1.3125rem]">
          <Link
            href={`/properties/${property.id}`}
            className="line-clamp-2 rounded-xs py-2.5 -my-2.5 decoration-1 underline-offset-4 group-hover:underline"
          >
            {title}
          </Link>
        </h3>

        <p className="tabular mt-2 font-display text-[1.5rem] font-semibold leading-tight text-terra-deep dark:text-terra">
          <bdi dir="ltr">{formatPrice(property.price, property.status, locale)}</bdi>
        </p>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3 text-[13px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-4 w-4" aria-hidden="true" />
              <span>
                {property.bedrooms} {t("bd.", "ch.", "غرف", "dorm.")}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Bath className="h-4 w-4" aria-hidden="true" />
              <span>
                {property.bathrooms} {t("ba.", "sdb", "حمام", "baño")}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Ruler className="h-4 w-4" aria-hidden="true" />
              <bdi dir="ltr">{formatSurface(property.area)}</bdi>
            </span>
          </div>

          {property.agent?.name ? (
            <div className="mt-3 flex items-center gap-2">
              <Avatar
                name={property.agent.name}
                src={property.agent.avatar}
                size={24}
              />
              <span className="min-w-0 truncate text-xs text-muted">
                {property.agent.name}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
