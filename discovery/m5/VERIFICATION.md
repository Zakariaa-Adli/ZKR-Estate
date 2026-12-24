# M5 — Verification and known limitations

Date: 2026-12-24
Branch: `m5/typography-multilingual` (not merged into `main`)
Base: `m4/full-product-qa` @ `7a936f9`
Implementation commit: `e5f2d16f787321f34755195433e9dbafcccb30dc`
Docs commit: `33f2d8f54216e7c6d9f261ee3cf7c4513a07cc7c` (`docs(m5): add typography, localization and issue-review reports`). Final branch HEAD is the follow-up commit that records these hashes (reported in the handoff).

## Checks run on the final implementation

| Check | Result |
| --- | --- |
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0 — 0 errors, 9 pre-existing warnings |
| `npm test` | 4 files, **30/30 passed** (added `tests/i18n.test.ts`, 5 tests incl. all `t()` calls have 4 languages) |
| `npm run test:e2e` (live server + PostgreSQL 16.16) | 2 files, **36/36 passed** (M0 25 + M4 11 incl. locale test) |
| `npm run build` | exit 0, Next.js 16.5.3 production build |
| `npm audit` / `npm audit --omit=dev` | 0 vulnerabilities (no new npm dependency) |
| `/api/health` | 200 `{"status":"ok"}` |
| Prisma | unchanged schema/migrations; database up to date |
| Browser DOM checks | 1440×1000, 768×900, 390×844, 320×700; light/dark; EN/FR/AR/ES |
| Captures | 15 files in `discovery/m5/captures/` (incl. Arabic Noto Naskh before shots) |

No new npm packages were installed; fonts are served by `next/font/google`
(self-hosted at build time).

## Browser evidence (observed in local Chromium)

- English default: `lang="en" dir="ltr"`, title `ZKR Estate — Real estate in Morocco`, hero “Find a place you'll love to / call home”, CTA “Browse properties”, Fraunces 600 at 72 px on 1440.
- French: `lang="fr"`, title `ZKR Estate — Immobilier au Maroc`, hero “Trouvez un lieu que vous aimerez / appeler maison”, CTA “Voir les biens”, “Publiez votre bien”; language switch updates content without reload.
- Spanish: `lang="es"`, title `ZKR Estate — Inmobiliaria en Marruecos`, hero “Encuentra un lugar que te encante / a la que llamarás hogar”, CTA “Ver inmuebles”.
- Arabic: `lang="ar" dir="rtl"`, title Arabic, computed display font **Lalezar**, weight 400, hero 72/42/36 px, `letter-spacing: normal`, body font IBM Plex Sans Arabic, body line-height 1.75; no horizontal overflow and no clipped text/controls at 1440, 390, 320.
- Admin overview Arabic dark: Lalezar heading, RTL sidebar on the right, no overflow; captured at 1440 and 390.
- French dashboard: `lang="fr"`, Fraunces 600 38 px heading; 768 icon rail exposes `aria-label` text for each item and has no overflow.

## Localization completeness

- 434 unique static strings × 4 languages; 36 template/conditional calls × 4
  languages; test enforces four non-empty arguments.
- Metadata: `generateMetadata` reads the locale cookie and localizes title,
  description and Open Graph title/description; client switch also updates
  `document.title` and the meta description.
- Language switch: EN / FR / AR / ES buttons with native-language labels and
  `aria-pressed`.
- No mixed-language UI strings found after fixes (brand/proper names and
  stored listing content stay as data).

## Known limitations / not verified

- **SHEKANJ** itself is not embedded because it is a paid commercial font; Lalezar (OFL) is the selected free display face.
- No real-device, Safari, Firefox or Edge testing; Chromium only.
- No screen-reader run or full keyboard traversal; no Lighthouse/Core Web Vitals or bundle-size measurement.
- CSP remains report-only; rate limiter remains fail-open; see `ISSUE-REVIEW.md`.
- Home still logs 4 image preload warnings (pre-existing); one unused font-preload warning was reduced by trimming Fraunces weights, but italic preload may still warn on pages without italic text.
- Arabic uses Western digits deliberately (Moroccan convention); no Hijri calendar.
- No URL-prefixed locale routes (`/fr`, `/ar`) were introduced; locale is cookie/storage based, so one page URL serves all languages. Hreflang is not implemented.
- E2E tests are HTTP-level; visual/DOM checks were manual in the browser.
- Local disposable PostgreSQL and preview server were used; no remote CI run or deployment.
- `.env` remains local and ignored; user-owned `D public/logo/zkr.jpg`, untracked `AGENTS.md` and `public/logo/ZKR-Monochrome Black.jpg` were preserved and not staged.
