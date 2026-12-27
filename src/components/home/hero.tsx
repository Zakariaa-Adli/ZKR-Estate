import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { HeroSearch } from "@/components/search/hero-search";
import { ZelligeStar } from "@/components/ui/section-header";
import { cn } from "@/lib/utils";
import type { Translator } from "@/lib/i18n";
import type { SessionUser } from "@/types";

interface HeroProps {
  t: Translator;
  user: SessionUser | null;
}

const listPropertyHref = (user: SessionUser | null) =>
  user
    ? "/dashboard/properties"
    : `/login?callbackUrl=${encodeURIComponent("/dashboard/properties")}`;

export function Hero({ t, user }: HeroProps) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden bg-ink-atl"
    >
      <Image
        src="/images/hero/background.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="motion-hero-parallax -z-20 object-cover object-[64%_58%] sm:object-[60%_55%]"
      />
      <div
        aria-hidden="true"
        className="-z-10 absolute inset-0 bg-[linear-gradient(180deg,rgba(13,31,34,0.62)_0%,rgba(13,31,34,0.54)_45%,rgba(13,31,34,0.86)_100%)]"
      />

      <div className="container-app pb-10 pt-10 sm:pb-14 sm:pt-14 md:pb-16 md:pt-16 lg:pb-20 lg:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <p className="motion-enter flex items-center justify-center gap-2 text-[13px] font-semibold text-zellige-light sm:text-sm">
            <ZelligeStar className="text-zellige-light" />
            {t("Real estate in Morocco", "Immobilier au Maroc", "عقارات في المغرب", "Inmobiliaria en Marruecos")}
          </p>

          <h1
            id="hero-heading"
            className="motion-enter enter-delay-1 mt-4 text-balance font-display text-[2rem] font-semibold leading-[1.08] tracking-[-0.015em] text-on-ink xs:mt-5 xs:text-[2.25rem] sm:text-[3.25rem] sm:leading-[1.05] lg:text-[4rem] xl:text-[4.5rem]"
          >
            <span className="block">
              {t("Find a place you'll love to", "Trouvez un lieu que vous aimerez", "اعثر على مكان تحب", "Encuentra un lugar que te encante")}
            </span>
            <span className="mt-1 block font-normal italic text-[#F2B594] rtl:not-italic">
              {t("call home", "appeler maison", "أن تسميه وطنًا", "a la que llamarás hogar")}
            </span>
          </h1>

          <p className="motion-enter enter-delay-2 mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-on-ink/90 xs:mt-5 xs:text-base sm:mt-6 sm:text-[18px] lg:text-[19px]">
            {t("Discover thousands of properties for sale and rent. Connect directly with verified agents and book viewings in minutes.", "Découvrez des milliers de biens à vendre ou à louer. Contactez directement des agents vérifiés et réservez vos visites en quelques minutes.", "اكتشف آلاف العقارات للبيع والكراء. تواصل مباشرة مع وكلاء موثوقين واحجز زياراتك في دقائق.", "Descubre miles de inmuebles en venta y alquiler. Contacta directamente con agentes verificados y reserva visitas en minutos.")}
          </p>

          <div className="motion-enter enter-delay-3 mx-auto mt-5 flex w-full max-w-xs flex-col items-stretch gap-3 sm:mt-7 sm:max-w-none sm:flex-row sm:items-center sm:justify-center">
            <Link
              href="/properties"
              className={buttonStyles(
                "primary",
                "lg",
                "min-h-12 w-full px-6 sm:w-auto"
              )}
            >
              {t("Browse properties", "Voir les biens", "تصفح العقارات", "Ver inmuebles")}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
            <Link
              href={listPropertyHref(user)}
              className={cn(
                buttonStyles("secondary", "lg", "min-h-12 w-full px-6 sm:w-auto"),
                "border-on-ink/55 bg-transparent text-on-ink hover:border-on-ink hover:bg-white/10 active:bg-white/15"
              )}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t("List your property", "Publiez votre bien", "اعرض عقارك", "Publica tu inmueble")}
            </Link>
          </div>
        </div>

        <div className="motion-enter enter-delay-4 mx-auto mt-7 max-w-5xl text-start sm:mt-10 lg:mt-11">
          <p className="mb-2.5 flex items-center gap-2 text-[13px] font-semibold text-on-ink/90">
            <ZelligeStar className="text-zellige-light" />
            {t("Property search", "Recherche de biens", "البحث عن العقارات", "Búsqueda de inmuebles")}
          </p>
          <HeroSearch />
        </div>
      </div>
    </section>
  );
}
