# ZKR Estate — Localization

## Languages

| Code | Language | Direction | Role |
| --- | --- | --- | --- |
| `en` | English | LTR | Default for new visitors |
| `fr` | Français | LTR | Full support |
| `ar` | العربية (Moroccan Standard Arabic) | RTL | Full support, equal design attention |
| `es` | Español | LTR | Full support |

- All UI copy goes through `t(en, fr, ar, es)` in `src/lib/i18n.ts`; every
  call carries all four languages. A unit test in `tests/i18n.test.ts` fails if
  any `t()` call does not have four non-empty strings.
- The active locale is stored in the `zkr-locale` cookie (one year) and mirrored
  to `localStorage`. The server reads the cookie; no locale cookie means
  English. Changing the language updates `<html lang dir>`, page title and meta
  description without losing the current route or session.
- Dates, numbers and prices use `Intl` with the active locale
  (`en-MA`, `fr-MA`, `ar-MA-u-nu-latn-ca-gregory`, `es-ES`). Prices are shown
  with Latin digits in all languages and wrapped in `<bdi dir="ltr">` where
  they sit inside Arabic text.

## Never translated

- Brand and proper names: `ZKR Estate`, Moroccan city names in stored data,
  `MAD`, `m²`, `AGENT`/`ADMIN` roles in operational help text, `Ctrl K`.
- User-generated content and stored property titles/descriptions.
- API error codes and server logs (English, not shown directly as UI copy).

## Glossary

| Concept | en | fr | ar | es |
| --- | --- | --- | --- | --- |
| Property | property | bien | عقار | inmueble |
| Listing | listing | annonce | إعلان | anuncio |
| Viewing request | viewing request | demande de visite | طلب زيارة | solicitud de visita |
| Appointment | appointment | rendez-vous | موعد | cita |
| Favorites | favorites | favoris | المفضلة | favoritos |
| Agent | agent | agent | وكيل | agente |
| For sale | for sale | à vendre | للبيع | en venta |
| For rent | for rent | à louer | للكراء | en alquiler |
| Budget | budget | budget | الميزانية | presupuesto |
| Dashboard | dashboard | tableau de bord | لوحة التحكم | panel |

## Tone

- English: direct, neutral British-leaning real-estate English.
- French: natural professional French real-estate vocabulary.
- Arabic: Modern Standard Arabic used in Moroccan real-estate portals, Western
  digits, no italics, no letter-spacing.
- Spanish: neutral international Spanish ("inmueble", "alquiler", "panel").
