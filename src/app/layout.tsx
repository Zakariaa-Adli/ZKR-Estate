import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Inter,
  IBM_Plex_Sans_Arabic,
  Lalezar
} from "next/font/google";
import { ThemeProvider, ThemeScript } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { LocaleProvider } from "@/components/providers/locale-provider";
import { getLocale } from "@/lib/i18n-server";
import { dirFor, type Locale } from "@/lib/i18n";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "600"],
  style: ["normal", "italic"],
  display: "swap"
});

// Arabic families load from the stylesheet only; Latin pages do not preload them.
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-ar-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false
});

// Lalezar (SIL OFL) is a heavy Arabic/Persian display face for headlines.
// It has one real weight (400); font-synthesis-weight is disabled globally.
const lalezar = Lalezar({
  subsets: ["arabic"],
  variable: "--font-ar-display",
  weight: ["400"],
  display: "swap",
  preload: false
});

const META: Record<Locale, { title: string; description: string }> = {
  en: {
    title: "ZKR Estate — Real estate in Morocco",
    description:
      "Apartments, villas and commercial spaces for sale or rent in Morocco. Contact the agent directly and request a viewing."
  },
  fr: {
    title: "ZKR Estate — Immobilier au Maroc",
    description:
      "Appartements, villas et locaux à vendre ou à louer au Maroc. Contactez directement l'agent et demandez une visite."
  },
  ar: {
    title: "ZKR Estate — عقارات في المغرب",
    description:
      "شقق وفيلات ومحلات للبيع أو للكراء في المغرب. تواصل مباشرة مع الوكيل واطلب زيارة."
  },
  es: {
    title: "ZKR Estate — Inmobiliaria en Marruecos",
    description:
      "Apartamentos, villas y locales en venta o alquiler en Marruecos. Contacta directamente con el agente y solicita una visita."
  }
};

const OG_LOCALE: Record<Locale, string> = {
  en: "en_US",
  fr: "fr_FR",
  ar: "ar_MA",
  es: "es_ES"
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const meta = META[locale];
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return {
    metadataBase: new URL(baseUrl),
    applicationName: "ZKR Estate",
    title: meta.title,
    description: meta.description,
    openGraph: {
      type: "website",
      siteName: "ZKR Estate",
      url: "/",
      title: meta.title,
      description: meta.description,
      locale: OG_LOCALE[locale]
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description
    }
  };
}

export const viewport: Viewport = {
  themeColor: "#F7F7F3"
};

export default async function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const dir = dirFor(locale);

  return (
    <html
      lang={locale}
      dir={dir}
      suppressHydrationWarning
      className={`${inter.variable} ${fraunces.variable} ${plexArabic.variable} ${lalezar.variable}`}
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-dvh bg-page font-sans text-fg antialiased">
        <ThemeProvider>
          <LocaleProvider initialLocale={locale}>
            <ToastProvider>{children}</ToastProvider>
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
