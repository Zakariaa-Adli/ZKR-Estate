"use client";

import Link from "next/link";
import { Mail, MessageCircle, Phone, Instagram, Github } from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";
import { useLocale } from "@/components/providers/locale-provider";
import {
  BRAND_NAME,
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_HREF,
  CONTACT_WHATSAPP
} from "@/lib/i18n";

const socialLinks = [
  { href: "https://x.com/zkr_ad", label: "X (Twitter)", mark: "X" },
  { href: "https://instagram.com/zkr_ad", label: "Instagram", icon: Instagram },
  { href: CONTACT_WHATSAPP, label: "WhatsApp", icon: MessageCircle },
  { href: "https://github.com/Zakariaa-Adli", label: "GitHub", icon: Github }
];

export function Footer() {
  const { t } = useLocale();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink-atl text-on-ink">
      <div className="container-app grid gap-10 py-12 md:grid-cols-2 md:py-16 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <BrandLogo href="/" label={t("ZKR Estate — Home", "ZKR Estate — Accueil", "ZKR Estate — الرئيسية", "ZKR Estate — Inicio")} />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-on-ink-muted">
            {t("Moroccan real estate platform: apartments, villas and commercial spaces for sale or rent, with direct contact with the agent.", "Plateforme immobilière marocaine : appartements, villas et locaux à vendre ou à louer, avec contact direct de l'agent.", "منصة عقارية مغربية: شقق وفيلات ومحلات للبيع أو الكراء، مع تواصل مباشر مع الوكيل.", "Plataforma inmobiliaria marroquí: apartamentos, villas y locales en venta o alquiler, con contacto directo con el agente.")}
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-on-ink">
            {t("Explore", "Explorer", "استكشاف", "Explorar")}
          </h2>
          <ul className="mt-3 space-y-1 text-sm text-on-ink-muted">
            <li>
              <Link href="/" className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-on-ink hover:underline">
                {t("Home", "Accueil", "الرئيسية", "Inicio")}
              </Link>
            </li>
            <li>
              <Link href="/properties" className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-on-ink hover:underline">
                {t("All properties", "Tous les biens", "كل العقارات", "Todos los inmuebles")}
              </Link>
            </li>
            <li>
              <Link href="/properties?status=FOR_SALE" className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-on-ink hover:underline">
                {t("Buy", "Acheter", "شراء", "Comprar")}
              </Link>
            </li>
            <li>
              <Link href="/properties?status=FOR_RENT" className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-on-ink hover:underline">
                {t("Rent", "Louer", "كراء", "Alquilar")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-on-ink">
            {t("Account", "Compte", "الحساب", "Cuenta")}
          </h2>
          <ul className="mt-3 space-y-1 text-sm text-on-ink-muted">
            <li>
              <Link href="/login" className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-on-ink hover:underline">
                {t("Sign in", "Connexion", "تسجيل الدخول", "Iniciar sesión")}
              </Link>
            </li>
            <li>
              <Link href="/register" className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-on-ink hover:underline">
                {t("Create an account", "Créer un compte", "إنشاء حساب", "Crear una cuenta")}
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-on-ink hover:underline">
                {t("Dashboard", "Tableau de bord", "لوحة التحكم", "Panel")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-on-ink">
            {t("Contact", "Contact", "اتصال", "Contacto")}
          </h2>
          <ul className="mt-3 space-y-1 text-sm text-on-ink-muted">
            <li>
              <a
                href={CONTACT_PHONE_HREF}
                className="inline-flex min-h-11 min-w-11 items-center gap-2 underline-offset-4 hover:text-on-ink hover:underline"
              >
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <bdi dir="ltr">{CONTACT_PHONE_DISPLAY}</bdi>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex min-h-11 min-w-11 items-center gap-2 break-all underline-offset-4 hover:text-on-ink hover:underline"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                {CONTACT_EMAIL}
              </a>
            </li>
          </ul>
          <ul className="mt-3 flex flex-wrap gap-2">
            {socialLinks.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/20 text-on-ink-muted hover:border-white/40 hover:text-on-ink"
                >
                  {item.icon ? (
                    <item.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  ) : (
                    <span aria-hidden="true" className="text-sm font-semibold">
                      {item.mark}
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-app flex flex-col gap-1 py-5 text-xs text-on-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {BRAND_NAME}. {t("All rights reserved.", "Tous droits réservés.", "جميع الحقوق محفوظة.", "Todos los derechos reservados.")}
          </p>
          <p>
            {t("Real estate in Morocco — Casablanca · Rabat · Marrakech · Tangier · Agadir", "Immobilier au Maroc — Casablanca · Rabat · Marrakech · Tanger · Agadir", "عقارات في المغرب — الدار البيضاء · الرباط · مراكش · طنجة · أكادير", "Inmobiliaria en Marruecos — Casablanca · Rabat · Marrakech · Tánger · Agadir")}
          </p>
        </div>
      </div>
    </footer>
  );
}
