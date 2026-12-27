"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X
} from "lucide-react";
import { useLocale } from "@/components/providers/locale-provider";
import { useDialogBehavior } from "@/components/ui/use-dialog";
import { cn } from "@/lib/utils";

interface PropertyGalleryProps {
  images: string[];
  title: string;
}

export function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const { t } = useLocale();
  const validImages = images.filter(Boolean);
  const total = validImages.length;
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const closeLightbox = useCallback(() => setLightboxOpen(false), []);
  useDialogBehavior(lightboxOpen, closeLightbox, panelRef, '[data-lightbox-close="true"]');

  const goPrev = useCallback(
    () => setIndex((i) => Math.max(0, i - 1)),
    []
  );
  const goNext = useCallback(
    () => setIndex((i) => Math.min(total - 1, i + 1)),
    [total]
  );

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") goNext();
      if (event.key === "ArrowLeft") goPrev();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, goNext, goPrev]);

  const fallbackImage = validImages[0];
  if (total === 0 || !fallbackImage) {
    return (
      <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-md border border-line bg-subtle text-muted sm:aspect-[16/10]">
        <Building2 className="h-8 w-8" aria-hidden="true" />
        <p className="text-sm">{t("Photos unavailable", "Photos indisponibles", "الصور غير متوفرة", "Fotos no disponibles")}</p>
      </div>
    );
  }

  const current = Math.min(index, total - 1);
  const activeImage = validImages[current] ?? fallbackImage;
  const altBase = `${title} — ${t("photo", "photo", "صورة", "foto")} ${current + 1} ${t("of", "sur", "من", "de")} ${total}`;

  const onTouchStart = (event: React.TouchEvent) => {
    setTouchStart(event.touches[0]?.clientX ?? null);
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchStart === null) return;
    const end = event.changedTouches[0]?.clientX ?? touchStart;
    const delta = end - touchStart;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
    setTouchStart(null);
  };

  return (
    <div>
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-md border border-line bg-subtle sm:aspect-[16/10]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={t(
            `View photo ${current + 1} of ${total} larger`,
            `Afficher la photo ${current + 1} sur ${total} en grand`,
            `عرض الصورة ${current + 1} من ${total} بحجم أكبر`,
            `Ver la foto ${current + 1} de ${total} en grande`
          )}
          className="absolute inset-0 block h-full w-full cursor-zoom-in"
        >
          <Image
            src={activeImage}
            alt={altBase}
            fill
            priority={current === 0}
            sizes="(max-width: 1024px) 100vw, 800px"
            className="object-cover"
          />
        </button>

        {total > 1 ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              disabled={current === 0}
              aria-label={t("Previous photo", "Photo précédente", "الصورة السابقة", "Foto anterior")}
              className="absolute start-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface text-fg shadow-sm transition-colors duration-fast hover:bg-subtle disabled:opacity-40"
            >
              <ChevronLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={current === total - 1}
              aria-label={t("Next photo", "Photo suivante", "الصورة التالية", "Foto siguiente")}
              className="absolute end-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface text-fg shadow-sm transition-colors duration-fast hover:bg-subtle disabled:opacity-40"
            >
              <ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
            </button>
            <span className="tabular pointer-events-none absolute bottom-3 end-3 rounded-xs bg-ink-atl px-2 py-1 text-xs font-semibold text-on-ink">
              <bdi dir="ltr">
                {current + 1} / {total}
              </bdi>
            </span>
          </>
        ) : null}

        <span className="pointer-events-none absolute bottom-3 start-3 inline-flex items-center gap-1.5 rounded-xs bg-ink-atl px-2 py-1 text-xs font-semibold text-on-ink">
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          {t("Enlarge", "Agrandir", "تكبير", "Ampliar")}
        </span>
      </div>

      {total > 1 ? (
        <div className="mt-2 hidden grid-cols-5 gap-2 sm:grid">
          {validImages.slice(0, 5).map((image, i) => {
            const isLast = i === 4 && total > 5;
            return (
              <button
                key={`${image}-${i}`}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t(
                  `View photo ${i + 1} of ${total}`,
                  `Afficher la photo ${i + 1} sur ${total}`,
                  `عرض الصورة ${i + 1} من ${total}`,
                  `Ver la foto ${i + 1} de ${total}`
                )}
                aria-current={i === current ? "true" : undefined}
                className={cn(
                  "relative aspect-square overflow-hidden rounded-sm border-2 bg-subtle transition-colors duration-fast",
                  i === current ? "border-terra" : "border-transparent hover:border-control"
                )}
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="120px"
                  className="object-cover"
                />
                {isLast ? (
                  <span className="absolute inset-0 flex items-center justify-center bg-ink-atl/80 text-xs font-semibold text-on-ink">
                    +{total - 5}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {t("Photo", "Photo", "صورة", "Foto")} {current + 1} {t("of", "sur", "من", "de")} {total}
      </p>

      {lightboxOpen ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={t("Photo gallery", "Galerie photos", "معرض الصور", "Galería de fotos")}
          tabIndex={-1}
          className="motion-overlay fixed inset-0 z-50 flex flex-col bg-[rgba(11,20,24,0.95)] text-on-ink"
        >
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <p className="tabular text-sm font-semibold">
              <bdi dir="ltr">
                {current + 1} / {total}
              </bdi>
            </p>
            <button
              type="button"
              data-lightbox-close="true"
              onClick={closeLightbox}
              aria-label={t("Close gallery", "Fermer la galerie", "إغلاق المعرض", "Cerrar galería")}
              className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-on-ink hover:bg-white/10"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 sm:px-16">
            <Image
              src={activeImage}
              alt={altBase}
              width={1600}
              height={1000}
              sizes="90vw"
              className="max-h-[72dvh] w-auto max-w-full rounded-sm object-contain"
            />
            {total > 1 ? (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={current === 0}
                  aria-label={t("Previous photo", "Photo précédente", "الصورة السابقة", "Foto anterior")}
                  className="absolute start-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/40 text-on-ink hover:bg-black/60 disabled:opacity-30 sm:start-5"
                >
                  <ChevronLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={current === total - 1}
                  aria-label={t("Next photo", "Photo suivante", "الصورة التالية", "Foto siguiente")}
                  className="absolute end-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-black/40 text-on-ink hover:bg-black/60 disabled:opacity-30 sm:end-5"
                >
                  <ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>

          <p className="border-t border-white/10 px-4 py-3 text-center text-sm text-on-ink-muted sm:px-6">
            {title}
          </p>
        </div>
      ) : null}
    </div>
  );
}
