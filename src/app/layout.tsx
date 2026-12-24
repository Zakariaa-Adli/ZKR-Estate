import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Inter,
  IBM_Plex_Sans_Arabic,
  Noto_Naskh_Arabic
} from "next/font/google";
import { ThemeProvider, ThemeScript } from "@/components/providers/theme-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { LocaleProvider } from "@/components/providers/locale-provider";
import { getLocale } from "@/lib/i18n-server";
import { dirFor } from "@/lib/i18n";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap"
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-ar-sans",
  weight: ["400", "500", "600"],
  display: "swap"
});

const naskhArabic = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  variable: "--font-ar-display",
  weight: ["500", "600"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "ZKR Estate — Immobilier au Maroc",
  description:
    "Appartements, villas et locaux à vendre ou à louer au Maroc. Contactez directement l'agent et demandez une visite."
};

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
      className={`${inter.variable} ${fraunces.variable} ${plexArabic.variable} ${naskhArabic.variable}`}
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
