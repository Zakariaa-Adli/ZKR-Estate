import { cookies } from "next/headers";
import {
  LOCALE_COOKIE,
  normalizeLocale,
  translator,
  type Locale,
  type Translator
} from "@/lib/i18n";

export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  return normalizeLocale(store.get(LOCALE_COOKIE)?.value);
}

export async function getTranslator(): Promise<{
  locale: Locale;
  t: Translator;
}> {
  const locale = await getLocale();
  return { locale, t: translator(locale) };
}
