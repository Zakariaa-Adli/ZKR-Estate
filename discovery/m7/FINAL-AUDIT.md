# M7 — Final Independent Audit

Date: 2026-12-24
Repository: `Zakariaa-Adli/ZKR-Estate` (public)
Audit branch: `m7/final-audit` (created from `origin/main` @ `3627cdd`)
M6 branch / PR #3 head: `m6/final-polish` @ `d245553`
M6 fix commit on this branch: `0eb81ffd5e98f5307176f1779c3c37c425cad149`
Main merge commit (owner, during M7): `3627cdd0d85dc0c9ac697a8e4b81ce5c9da5b0b8`

All checks were run on the owner's machine against the local clone, local disposable PostgreSQL 16, local production build and the public GitHub/Vercel endpoints in read-only mode. Nothing was read from or written to production data, Vercel settings or repository settings.

## 1. Repository state and Git safety

### Verified state at audit start

| Item | Observed |
| --- | --- |
| Local branch | `m6/final-polish` @ `d245553b37e692b0e4e0f13403aa9fd2772447bf` |
| `origin/m6/final-polish` | `d245553b37e692b0e4e0f13403aa9fd2772447bf` |
| `origin/m5/typography-multilingual` | `da050607a7ea2394f5d2b401e245fb844d3e8527` |
| `origin/main` before fetch | `2ceb05c1959a78fba7149e2217808e2b86a3a2d1` (owner merge of PR #2, M5) |
| Local `main` | `c589c1c` (stale, 18 behind; not modified by M7) |
| Working tree | `D public/logo/zkr.jpg`, `?? AGENTS.md` — user-owned, preserved unchanged |

### Owner actions observed during the audit

- `gh pr list` and a safe `git fetch origin` showed that the owner merged **PR #3 "M6/final polish"** at `2026-12-24T16:43:30Z`. Merge commit `3627cdd0d85dc0c9ac697a8e4b81ce5c9da5b0b8` has parents `2ceb05c` (main) and `d245553` (M6 head).
- `git ls-remote` and `gh api` confirm `origin/main` = `3627cdd`, and `git merge-base --is-ancestor origin/m6/final-polish origin/main` returns true. `git diff origin/main origin/m6/final-polish` is empty, so the M6 commit is fully contained in `main`.
- M6 was therefore **already merged into `main` by the owner** with a clean merge; no M7 merge action into `main` was needed or taken. M7 did not modify, reset or force-push `main`.

### M7 branch

- Created `m7/final-audit` from `origin/main` @ `3627cdd`.
- `git merge-tree --write-tree origin/main m7/final-audit` after commit `0eb81ff` returned exit 0 with tree `4c477340c67fd3e70803b235d4fec32533a2cebc`; no conflicts.
- User-owned changes remain untouched and unstaged: `D public/logo/zkr.jpg`, untracked `AGENTS.md`. `public/logo/ZKR-Monochrome Black.jpg` was committed unchanged in M6 and is clean.
- No `.env`, secret, database file or scratch tooling was staged. Scratch capture tooling lives in the system temp folder.

### M0–M6 history reviewed

First-parent history of `origin/main`:

```text
3627cdd Merge pull request #3 from Zakariaa-Adli/m6/final-polish
2ceb05c Merge pull request #2 from Zakariaa-Adli/m5/typography-multilingual
9821830 Merge pull request #1 from Zakariaa-Adli/m4/full-product-qa
c589c1c docs(m0): record completed merge into main
4d1107f Merge branch 'm0/stabilization' into main
... initial project commits ...
```

Reports reviewed: `discovery/m2/REMAINING-ISSUES.md`, `discovery/m3/REMAINING-ISSUES.md`, `discovery/m4/REMAINING-ISSUES.md`, `discovery/m5/ISSUE-REVIEW.md`, `discovery/m5/VERIFICATION.md`, `discovery/m6/README.md`. Earlier open environment gaps (no database/auth secret in M2/M3) were resolved in M4; remaining items are tracked in section 7.

## 2. Main-to-M6 diff summary and code review

M6's changes relative to the pre-M6 main (`2ceb05c..origin/main`): **38 files changed, 493 insertions(+), 293 deletions(-)**. Content is identical to `m6/final-polish` @ `d245553`.

| Area | Finding | Verdict |
| --- | --- | --- |
| Public email | `src/lib/i18n.ts` `CONTACT_EMAIL = "zakariaaadli@gmail.com"` drives the public footer in all languages. Production footer DOM shows the new email; SSR contains it and no old address. | Correct |
| Admin fallbacks | `src/app/admin/help/page.tsx` and `GET /api/admin/settings` use `CONTACT_EMAIL`. `prisma/schema.prisma` default matches. | Correct |
| Migration | `20261224120000_contact_email_default/migration.sql` is an additive `ALTER COLUMN ... SET DEFAULT`; existing rows are untouched. Timestamp sorts after the two earlier migrations. Applied locally; `prisma migrate status` clean; `migrate diff --exit-code` reports no difference. The older init migration still contains the historical default, which is normal and overridden by the new migration. | Safe |
| Retained old emails | Demo accounts (`admin/agent/user@zkrestate.com`) in `prisma/seed.ts`, E2E and README demo table; placeholders (`example.com`, `example.test`) in tests/skills; historical docs/captures. No old public contact email remains in app code or README. | Correct, documented |
| Footer social link | GitHub link changed to `https://github.com/Zakariaa-Adli`; X, Instagram, WhatsApp and phone unchanged. Production footer DOM confirmed. | Correct |
| Logo assets | `public/logo/ZKR-Monochrome Black.jpg` committed unchanged; `LOGO_SRC` points to it URL-encoded. `src/app/icon.png` (256), `src/app/apple-icon.png` (180) and `src/app/opengraph-image.png` (1200×630) are derived from the same logo without redrawing. Production serves all three with HTTP 200. | Correct |
| Metadata | `generateMetadata()` in root layout sets `metadataBase`, `applicationName`, localized title/description, `openGraph` (siteName, type, url, locale `en_US`/`fr_FR`/`ar_MA`/`es_ES`, image) and `twitter` summary card. Production HTML shows `og:url=https://zkr-estate.vercel.app`, `og:image` and 1200×630 dimensions. `NEXT_PUBLIC_APP_URL` is used for `metadataBase`; an invalid URL would throw at runtime (env-controlled, works in production). | Correct |
| Localized property metadata | `/properties` uses `generateMetadata()` with `t(en, fr, ar, es)`; property-not-found title localized. Production `/properties` returns English title when locale is EN. | Correct |
| Price wrapping | `formatPriceParts()` added; `formatPrice()` output unchanged (unit + E2E tests pass). Agent card and mobile sticky bar render amount and rent suffix as separate LTR-isolated units. Production/local show `850,000 MAD` + `/month` without mid-word breaks. M7 fixed `ml-1` → `ms-1` on the suffix so the RTL spacing is correct (`0eb81ff`). | Correct after M7 fix |
| `.env.example` | Invalid `[TEMPLATE]` line removed; optional commented `E2E_BASE_URL` documented. Matches setup steps. | Correct |
| API changes | Only `GET /api/admin/settings` fallback email changed. No route added/removed, no response shape change, no auth/permission change in M6. | No regression |
| Security controls | M6 diff does not touch CSP, rate limiting, auth, middleware/proxy, validation rules or dependencies. | No regression |
| Imports / types | Typecheck and production build pass; CI `verify` and `e2e` pass on `d245553` and `3627cdd`. | Pass |
| Accessibility | Layout/metadata/price changes only; no interactive markup removed; text labels preserved and localized. No automated accessibility scan was added. | No detected regression |

No broken imports, duplicated business logic, incorrect defaults, broken routes or unintended API changes were found in the M6 diff. The only code-level issue found was the physical `ml-1` margin in the RTL-aware price bar, fixed in M7.

## 3. GitHub README — real rendering review

The actual GitHub pages were opened in headless Chrome (desktop 1440×1000, mobile 390×844) and the rendered README was inspected via DOM and screenshots. Evidence: `discovery/m7/captures/github-readme-desktop.jpg`, `github-readme-mobile.jpg`.

Verified on the GitHub-rendered page (`main` = M6 README):

- **Header/logo**: official monochrome logo renders from `docs/screenshots/zkr-estate-logo.jpg` (`naturalWidth` 512), centered; title, tagline, badges and jump links render; mobile layout fits (body width 324 px, document width 390 px, no overflow).
- **Badges**: eight version badges were verified against `package.json`; M7 also added a real GitHub Actions CI badge for `main`.
- **Images**: all 28 M6 images (logo, badges and 20 screenshots, including mobile/Arabic variants) loaded (`complete && naturalWidth > 0`). Raw branch URLs for all 20 `docs/screenshots/*` files returned HTTP 200 on `main`. Tables (13) render cleanly.
- **Architecture diagram**: the Mermaid code block **did not render as a diagram on GitHub**; the page showed a raw code block starting `flowchart LR` (`code.language-mermaid` count 0, no Mermaid SVG). This is a genuine README presentation defect. M7 replaced Mermaid with a committed static SVG diagram (`docs/architecture.svg`), rendered and visually checked locally; no `mermaid` block remains in the README.
- **Outdated claims (fixed in M7)**: the M6 README said "There is no hosted public demo", "Deployment: Not deployed", and "there is no production deployment or remote CI run". Those statements are false: the live Vercel site and GitHub Actions runs exist and were verified (section 8). M7 adds a verified live demo link, updates the deployment row, reports the successful CI runs, and rewrites the "not verified" paragraph to the real limits (read-only production checks only, no production security audit, etc.).
- **Architecture wording (fixed in M7)**: the M6 diagram said Server Actions cover "auth logout, profile". Only `logoutAction` exists in `src/actions`; profile updates use `/api/users/[id]`. M7 corrects the diagram and module description.
- **Contact email**: rendered README shows `zakariaaadli@gmail.com`; no old email, `<LINK>` placeholders or Mermaid references remain in the M7 README.
- **License**: GitHub reports `licenseInfo: null`; README correctly states no license file exists and does not claim MIT.
- **Limitation**: M7 changes are on `m7/final-audit` and not yet merged/rendered on GitHub `main`. The SVG diagram was verified by rendering the file and by README asset checks; after the M7 branch is merged, `docs/architecture.svg` becomes available at the same relative path as the other screenshots.

Local validation after M7 edits: 30 image references, all present (logo, CI badge, 20 screenshots, 8 version badges, architecture SVG); no missing local links or anchors; no `<LINK>` or Mermaid leftovers.

## 4. Before/after screenshots audit

`docs/screenshots/` has 20 screenshots plus the logo. SHA-256 prefixes were checked: **no duplicates**. All images are readable JPEGs between 10 KB and 87 KB (0.84 MB total before the M7 dark replacement; the replacement dark image is 100 KB).

| Pair | Before source | After source | Verdict |
| --- | --- | --- | --- |
| Home | original `public/screens/screen1.JPG` → `before-home.jpg` (1200×595) | M6 capture `after-home.jpg` (1200×833) | Genuine; shows real redesign |
| Property search | `screen2.JPG` → `before-properties.jpg` (1200×597) | M6 `after-properties.jpg` (1200×750) | Genuine, equivalent page |
| Sign in | `screen3.JPG` cropped above old footer → `before-login.jpg` (1200×403) | M6 `after-login.jpg` (1200×750) + `after-register.jpg` | Genuine; old footer email not shown |
| Dashboard | `screen4.JPG` → `before-dashboard.jpg` (1200×594) | M6 `after-dashboard-user.jpg` (1200×750) | Genuine; old gradient mock data removed |
| Arabic typography | M5 `home-ar-1440-naskh.png` → `before-arabic.jpg` (660×866) | M6 `after-home-arabic.jpg` (1200×750) | Genuine Noto Naskh → Lalezar comparison; viewport sizes differ, documented |
| Arabic admin | M5 `admin-ar-dark-1440-naskh.png` → `before-admin-arabic.jpg` (720×500) | M6 `after-admin-arabic-dark.jpg` (1200×750) | Genuine; M6 capture is Arabic + dark |
| Arabic mobile | — | `after-home-arabic-mobile.jpg` (390×844) | Genuine 390 px capture |
| Home dark | — | M6 `after-home-dark.jpg` was the same hero viewport as light mode and did not visibly show dark surfaces | **Visually unsuitable; replaced in M7** with a fresh dark-theme capture of the "Current selection" cards (1200×750, dark background `rgb(13,31,34)` confirmed) |
| More views | — | `after-home-mobile.jpg` (390×844), `after-property-detail.jpg`, `after-dashboard-agent.jpg`, `after-admin.jpg`, `after-admin-arabic-dark.jpg`, `after-properties.jpg`, `after-register.jpg`, `after-login.jpg` | Genuine M6 captures; 1440×900 viewports except noted mobile |

Privacy/content check via contact sheet: no passwords, tokens, secrets, debug bars or real customer data. Visible names are seed/demo data (`Normal User`, `Zakariaa Estate Agent`, `ZKR Admin`) and the public demo admin/agent/user summaries. `before-login.jpg` excludes the old footer email. No fabricated before images: all six "before" files come from files already in the repository history, and the "after" files come from the M6/M7 application runs.

Minor observation (not changed): `before-arabic.jpg` has a taller 660×866 viewport than the 1200×750 "after"; the comparison is still an equivalent page (Arabic homepage). `before-admin-arabic.jpg` is a cropped M5 viewport. Both are truthful historical evidence.

## 5. Branding and product consistency

Verified against the live production site (`https://zkr-estate.vercel.app`, read-only) and local build.

- **Logo**: header logo `/logo/ZKR-Monochrome%20Black.jpg` loaded in production (`naturalWidth` 1024) on desktop and mobile, English and Arabic; white tile on dark ink keeps contrast in light and dark themes. App usages: navbar (desktop + drawer), footer, auth layout, workspace shell and 404.
- **Favicon / Apple icon / Open Graph**: production `/icon.png`, `/apple-icon.png`, `/opengraph-image.png` return HTTP 200; HTML includes `rel="icon"` (256), `rel="apple-touch-icon"` (180), `og:image`, `twitter:image` (1200×630) and `og:site_name=ZKR Estate`. The OG image was generated from the official monochrome logo and visually checked in M6.
- **Titles/descriptions**: production EN title `ZKR Estate — Real estate in Morocco`; Arabic title `ZKR Estate — عقارات في المغرب` with `lang="ar" dir="rtl"`; `/properties` title `Properties in Morocco | ZKR Estate`. Property detail title uses the listing title and city (`… — Casablanca | ZKR Estate` on the live listing `cmr2euesn0004qfnn5ke9f3ur`).
- **Contact**: production footer DOM `mailto:` is `zakariaaadli@gmail.com`; GitHub social link `https://github.com/Zakariaa-Adli`. Production HTML contains no old email.
- **Identity**: Fraunces 600 on the English H1, Lalezar 400 on the Arabic H1, IBM Plex Sans Arabic in the generated Arabic font class list; dark ink, chalk and terracotta tokens preserved (Atlantique Editorial / Le Folio). No temporary/generic branding found.
- **Repository metadata**: GitHub description and homepage (`https://zkr-estate.vercel.app`) are set; `topics` are empty (owner optional action), license is null. M7 did not change repository settings.

Evidence captures: `discovery/m7/captures/production-home-en.jpg`, `production-home-ar.jpg`, `production-home-ar-mobile.jpg`.

## 6. Multilingual final review

An automated rendered-page check ran against the local production build for all four locales (13 checks per locale = **52 checks**: desktop 1440×900, mobile 390×844 where noted). Every check had `overflow: 0`; all 52 had the correct `lang`, and every directional page had `dir="rtl"` only for Arabic.

| Surface | EN | FR | AR | ES |
| --- | --- | --- | --- | --- |
| Homepage title / H1 | `Real estate in Morocco` / “Find a place you'll love to call home” | `Immobilier au Maroc` / “Trouvez un lieu que vous aimerez appeler maison” | `عقارات في المغرب` / “اعثر على مكان تحب أن تسميه وطنًا” | `Inmobiliaria en Marruecos` / “Encuentra un lugar que te encante …” |
| CTA buttons | Browse properties / List your property | Voir les biens / Publiez votre bien | تصفح العقارات / اعرض عقارك | Ver inmuebles / Publica tu inmueble |
| Properties H1 + title | Properties in Morocco | Biens au Maroc / Biens immobiliers au Maroc | عقارات في المغرب / عقارات للبيع والكراء في المغرب | Inmuebles en Marruecos |
| Filters | City, Property type, Budget … | Ville, Type de bien, Budget … | المدينة، نوع العقار، الميزانية … | Ciudad, Tipo de inmueble, Presupuesto … |
| Detail facts | Bedrooms / Bathrooms / Surface area / Type | Chambres / Salles de bain / Surface / Type | الغرف / الحمامات / المساحة / النوع | Dormitorios / Baños / Superficie / Tipo |
| Rent price | `850,000 MAD` + `/month` | `850.000 MAD` + `/mois` | `850.000 MAD` + `/شهر` | `850.000 MAD` + `/mes` |
| Login validation | Enter a valid email address. / Password is required. | Saisissez une adresse e-mail valide. / Le mot de passe est requis. | أدخل بريدًا إلكترونيًا صحيحًا. / كلمة المرور مطلوبة. | Introduce un correo electrónico válido. / La contraseña es obligatoria. |
| Empty search (`?q=…`) | No property matches your search. / Reset filters | Aucun bien ne correspond à votre recherche. / Réinitialiser les filtres | لا يوجد عقار يطابق بحثك. / إعادة تعيين عوامل التصفية | Ningún inmueble coincide con tu búsqueda. / Restablecer filtros |
| 404 | Page not found | Page introuvable | الصفحة غير موجودة (property 404 also العقار غير موجود) | Página no encontrada |
| User workspace | Hello, Normal / Overview, Favorites, Appointments, Messages, Profile | Bonjour, Normal / Vue d'ensemble, Favoris, Rendez-vous, Messages, Profil | مرحبًا، Normal / المفضلة، المواعيد، الرسائل | Hola, Normal / Vista general, Favoritos, Citas, Mensajes, Perfil |
| Agent properties | My properties / Agent area | Mes biens / Espace agent | عقاراتي / مساحة الوكيل | Mis inmuebles / Área de agente |
| Admin overview | Overview / Administration | Vue d'ensemble / Administration | نظرة عامة / الإدارة | Vista general / Administración |

- **Typography**: Latin H1 computed Fraunces 600 in EN/FR/ES; Arabic H1 computed **Lalezar**, weight **400**, in all reviewed pages at 1440 and 390 (public pages, agent and admin dashboards); Arabic body uses IBM Plex Sans Arabic.
- **Formatting**: dates localize (`December 24, 2026`, `24 décembre 2026`, `24 دجنبر 2026`, `24 de diciembre de 2026`); numbers/prices use `Intl` per locale; Arabic uses Western digits as documented in `LOCALIZATION.md`. Note `fr-MA`/`es-ES` output in the local ICU (`850.000`) matches the unit tests and existing behavior; not changed in M7.
- **Stored data**: listing titles (`Modern Urban Studio Plus`) and seed user names (`Normal`, `Zakariaa Estate Agent`) remain as data, not UI text; they are not missing translations.
- **Mobile**: home, properties and property detail at 390 px had zero horizontal overflow and the right font (Lalezar for AR, Fraunces otherwise). Admin Arabic dark at 390 px was verified in M6.
- No mixed-language interface text, clipped labels or missing translations were found in the reviewed surfaces. The unit test `tests/i18n.test.ts` still enforces four non-empty arguments for every `t()` call.

## 7. Security and quality review

Classification of known and observed items. Severity reflects the current code and the public Vercel deployment.

| Item | Severity | Evidence / status |
| --- | --- | --- |
| **Default seeded demo accounts may exist on the live deployment** | **High (operational, unverified)** | Production `/api/properties` returns the same 9 sample listings created by `prisma/seed.ts`, and that seed creates `admin@zkrestate.com`, `agent@zkrestate.com`, `user@zkrestate.com` with shared password `password123`. I did **not** attempt any login on production. If those accounts were seeded there, an admin login with a publicly listed password is possible. **Owner action required before promoting the demo:** verify production users, delete/disable demo accounts or change passwords and `AUTH_SECRET` sessions as needed. README now warns that the seed is local-only. |
| CSP is report-only, allows `'unsafe-inline'` scripts/styles | Medium (accepted, known) | `next.config.mjs`; production response header confirmed `Content-Security-Policy-Report-Only` plus `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS. Needs nonce/hash work before enforcement. Not weakened or changed. |
| Rate limiter fails open on database errors | Medium (accepted trade-off) | `checkRateLimit` logs safe context and allows request if PostgreSQL fails. Policies cover login IP (30/15 min), login account (10/15 min), registration (5/h), messages (30/5 min), appointments create (10/h) and update (30/5 min), favorites (60/5 min). Read endpoints are unlimited by design. |
| IP-based limits depend on trusted proxy headers | Medium (deployment-dependent) | `getClientIp` trusts the first `X-Forwarded-For` entry, then `X-Real-IP`, else `unknown`. Correct behind Vercel/a proxy that overwrites the header; could be spoofed if the app is exposed directly. Keep `AUTH_TRUST_HOST=true` only behind a trusted proxy. |
| JWT claims refresh every 30 s; missing user keeps old claims | Low–Medium (accepted, documented) | `src/lib/auth.ts` reloads role/name/avatar/email at most every 30 s. A deleted user keeps old claims until the 24 h JWT expires; admin help states role changes need a new sign-in. Role changes reach active sessions within 30 s. |
| Shared demo password in seed | Medium (ops) | Local-only by design; overlaps with the first row above. |
| Maintenance mode saved but not enforced | Low (product gap) | Stated in Admin → Settings and Help. |
| No email verification, password reset, role-management UI, uploads, read receipts, URL-prefixed locales/hreflang | Accepted product limitations | Documented in README and earlier reports; no false claims added. |
| Prisma migrations | Safe | Three migrations; new one only changes a column default. Local `migrate deploy`, `status` and `diff` clean. Production DB migration history was not inspected; live app works and shows the new compiled email. |
| Dependency vulnerabilities | None found | `npm audit` and `npm audit --omit=dev`: 0 vulnerabilities. No dependency changes in M6/M7. |
| Sensitive data exposure | No new finding | Read-only production probes returned only public HTML/JSON; no secrets, env values, tokens or private user data are displayed in README/screenshots. Demo credentials are explicitly labeled local-only. |
| Authentication / authorization | No regression found | Credentials + bcrypt; JWT 24 h; middleware/proxy guards `/dashboard` and `/admin`; pages and API handlers re-check role; Zod validation. No production penetration test was performed. |

No security control was weakened. Production was not tested for authenticated behavior or write actions, so this is **not** a production security audit.

## 8. Automated, CI and production verification

### Local checks (M7 tree, fix `0eb81ff`)

| Check | Result |
| --- | --- |
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0 — 0 errors, 9 pre-existing warnings |
| `npm test` | 4 files, 30/30 passed |
| `npm run test:e2e` | 2 files, 36/36 passed against local PostgreSQL 16 + production build on 127.0.0.1:3000 |
| `npm run build` | exit 0 (Next.js 16.5.3) |
| `npx prisma validate` | schema valid |
| `npx prisma migrate deploy` / `status` / `diff --exit-code` | no pending migrations; schema up to date; no difference |
| `npm audit` / `npm audit --omit=dev` | 0 / 0 vulnerabilities |
| README checks | 30 image references all present; local links and anchors valid after this report; no `<LINK>`, no Mermaid, no old email/support address |
| Rendered locale checks | 52 checks across EN/FR/AR/ES; 0 overflow; correct lang/dir; validation, empty and 404 states localized |
| GitHub README render | all 28 M6 images loaded; mobile 390 no overflow; Mermaid defect found and replaced |
| Production read-only smoke | see below |

### Remote CI (verified via `gh`, not assumed from local tests)

| Run | Event / branch | Head SHA | Result |
| --- | --- | --- | --- |
| [51627333811](https://github.com/Zakariaa-Adli/ZKR-Estate/actions/runs/51627333811) | `pull_request` `m6/final-polish` (PR #3) | `d245553` | **success** — `verify`, `e2e` |
| [51627360336](https://github.com/Zakariaa-Adli/ZKR-Estate/actions/runs/51627360336) | `push` `main` (merge of PR #3) | `3627cdd` | **success** — `verify`, `e2e` |
| 51619358910 / 51619390784 | M5 PR / main merge | `da05060` / `2ceb05c` | success |

PR #3 checks also show Vercel deployment and Vercel Preview Comments passing. M7's own branch commit `0eb81ff` has not yet been pushed/run in CI at report-writing time; the owner should let CI run on the M7 pull request before merging it.

### Production read-only smoke checks (`https://zkr-estate.vercel.app`)

- `GET /` HTTP 200 (Vercel, CDG/IAD edge; startup DNS resolution failed once and succeeded on retry). Headers include CSP report-only and other security headers listed above.
- `GET /api/health` → `{"status":"ok"}`. `GET /api/properties` → 200, 9 public listings (IDs are CUIDs from the production seed data, e.g. `cmr2euesn0004qfnn5ke9f3ur`). `/properties/seed-property-9` returns 404 because that local seed ID does not exist in production; the real production listing URL returns 200 with localized title and MAD price — not a bug.
- `GET /properties`, `/login`, `/register`, a real property detail page → HTTP 200; `/properties/does-not-exist-xyz` → 404 page.
- English default: `lang="en" dir="ltr"`, title/meta/OG/Twitter tags, Fraunces 600 H1. Arabic via `zkr-locale=ar`: `lang="ar" dir="rtl"`, Arabic title, Lalezar 400 H1, `overflow: 0` desktop and 390 mobile.
- `/icon.png`, `/apple-icon.png`, `/opengraph-image.png` → 200 with correct image content types. `/robots.txt` and `/sitemap.xml` → 404 (not implemented).
- No write requests, no login attempts, no admin pages accessed, no data changed.

## 9. Issues fixed in M7 (`0eb81ff`)

1. README now reflects the verified live deployment, demo link, CI results and real limits; added a real CI badge.
2. Replaced the non-rendering Mermaid block with `docs/architecture.svg` and corrected the "Server Actions" description (sign out only).
3. Replaced `docs/screenshots/after-home-dark.jpg` with a dark-theme capture that visibly shows dark mode (Current selection cards).
4. Changed `ml-1` to `ms-1` on the mobile property price suffix for correct RTL spacing.
5. Added audit evidence captures under `discovery/m7/captures/` and these three reports.

No other code was changed, no redesign, no new dependencies, no repository settings changed.

## 10. Remaining limitations

- High operational risk around possible default demo accounts on the live deployment (section 7) — owner must confirm before promoting the demo.
- M7 README/diagram/dark screenshot and `ms-1` fix are on `m7/final-audit`, not yet on `main`; they need owner approval and a normal PR/merge. CI has not yet run on `0eb81ff`.
- No production security audit, authenticated production testing, write-path test or Vercel configuration review.
- CSP report-only; rate limiter fail-open; IP rate limits rely on a trusted proxy; JWT deactivation up to token expiry.
- No email verification, password reset, transactional email, uploads, payments, maps, public agent profiles, or per-URL locales/hreflang; no `robots.txt`/`sitemap.xml`.
- Automated E2E is HTTP-level; visual checks are Chromium-only; no Safari/Firefox/Edge, screen-reader, Lighthouse/Core Web Vitals or real-device testing.
- Arabic uses Western digits; dates use the Gregorian calendar; seed content titles/names remain English data.
- `public/logo/zkr.jpg` stays deleted in the working tree exactly as the user left it; `AGENTS.md` stays untracked.
- GitHub repository topics are empty and no license file exists (owner decision).

## 11. Commits and branch state

- M6 head (already merged into `main` via PR #3): `d245553b37e692b0e4e0f13403aa9fd2772447bf`.
- `origin/main` = `3627cdd0d85dc0c9ac697a8e4b81ce5c9da5b0b8` (parents `2ceb05c` + `d245553`).
- Audit branch `m7/final-audit` base = `3627cdd0d85dc0c9ac697a8e4b81ce5c9da5b0b8`.
- M7 fix commit: `0eb81ffd5e98f5307176f1779c3c37c425cad149`.
- M7 reports commit: the commit containing these three files; its hash and the final pushed branch head are recorded in the handoff message and the final hash-record commit.

Recommendation: see `MERGE-READINESS.md`. M6 is already merged cleanly into `main`; the M7 follow-up is small, verified and safe to merge after the owner reviews the open operational risk and CI passes.

---

## 12. Final handoff — owner presentation direction (README product preview)

### 12.1 Exact state inherited from the previous agent

- Branch `m7/final-audit` at `0eb81ffd5e98f5307176f1779c3c37c425cad149`, created from `origin/main` @ `3627cdd0d85dc0c9ac697a8e4b81ce5c9da5b0b8` (M6 already merged by the owner via PR #3).
- Commit `0eb81ff` contained: README live-demo/CI/deployment corrections and CI badge, `docs/architecture.svg` replacing the non-rendering Mermaid block, `ms-1` RTL fix in `src/components/property/agent-card.tsx`, replacement `docs/screenshots/after-home-dark.jpg`, and five captures under `discovery/m7/captures/`.
- Untracked/unstaged at handoff: `discovery/m7/FINAL-AUDIT.md`, `discovery/m7/MERGE-READINESS.md`, `discovery/m7/RELEASE-CHECKLIST.md`, `discovery/m7/_inspect/` (scratch inspection images, intentionally not committed), plus owner-owned `D public/logo/zkr.jpg` and `?? AGENTS.md`.
- Previous agent's final local verification on `0eb81ff` was already complete (section 8); its results are reused because no source code was changed afterwards.

### 12.2 Work preserved

Every change from `0eb81ff` was preserved verbatim: the live demo link, CI badge, deployment/CI/test accuracy, `docs/architecture.svg` and architecture wording, dark-mode screenshot replacement, `ms-1` RTL fix, and `discovery/m7/captures/` evidence. Owner-owned `public/logo/zkr.jpg` deletion, `public/logo/ZKR-Monochrome Black.jpg` and `AGENTS.md` were left untouched and unstaged.

### 12.3 README presentation update and Before image removal

Per the owner's explicit direction, the README now presents only the current product:

- Removed the entire "Screenshots & visual evolution" Before/After section, all Before columns/captions, all references to `public/screens/` and Noto Naskh historical visual comparisons.
- Replaced it with a clean **Application Screenshots** section using only genuine current captures, grouped into **Discover & explore**, **Mobile & Arabic RTL**, and **Accounts & workspaces**; each image has descriptive alt text and consistent sizing. Removed the duplicate `after-admin-arabic-dark.jpg` usage.
- Updated jump link to `#application-screenshots`, project-structure descriptions (`docs/screenshots/`, `public/screens/`, `discovery/`) and simplified the ownership/license sentence.
- Removed six historical Before files from the public screenshot collection `docs/screenshots/`:
  `before-home.jpg`, `before-properties.jpg`, `before-login.jpg`, `before-dashboard.jpg`, `before-arabic.jpg`, `before-admin-arabic.jpg`.
- No historical QA evidence was deleted: `discovery/` (M0–M6 reports and captures, including `discovery/m5/captures/home-ar-1440-naskh.png` and `admin-ar-dark-1440-naskh.png`) and `public/screens/screen1–4.JPG` remain intact. Section 4 above remains as the historical M7 audit record of those files.
- **Current screenshots retained in README (13):** `after-home.jpg`, `after-properties.jpg`, `after-property-detail.jpg`, `after-home-dark.jpg`, `after-home-arabic.jpg`, `after-home-mobile.jpg`, `after-home-arabic-mobile.jpg`, `after-admin-arabic-dark.jpg`, `after-login.jpg`, `after-register.jpg`, `after-dashboard-user.jpg`, `after-dashboard-agent.jpg`, `after-admin.jpg`; plus `docs/screenshots/zkr-estate-logo.jpg` and `docs/architecture.svg`. All 14 files in `docs/screenshots/` are referenced by the README; no duplicates, 21–100 KB each.

### 12.4 Independent verification performed for the final handoff

- **Git ancestry:** `origin/main` = `3627cdd`, `m7/final-audit` based directly on it; `git merge-tree --write-tree origin/main m7/final-audit` exits 0 (no conflicts).
- **README assets/links:** 24 `<img>` references (logo + 13 screenshots + 8 version badges + CI badge + architecture SVG) all resolve; 13 Markdown links, 5 local paths and all `#anchors` resolve; zero `before-`, `Before / After`, `visual evolution`, `Noto Naskh`, `mermaid`, `<LINK>` or `support@zkrestate.com` occurrences; zero unused files in `docs/screenshots/`.
- **SVG diagram:** `docs/architecture.svg` is a standalone, valid SVG (`width=1200 height=752`, `<title>`, `<desc>`, no external assets or scripts), rendered and visually checked by the previous agent; displayed in the README via relative path `docs/architecture.svg`.
- **RTL fix:** `src/components/property/agent-card.tsx` uses logical `ms-1` for the rent suffix; diff against `origin/main` is that single one-line code change, covered by the same typecheck/lint/unit/E2E/build results recorded in section 8.
- **Production read-only checks (independent repeat, no writes/logins):** `/properties`, `/login`, `/register`, `/api/health` (`{"status":"ok"}`), `/api/properties` (9 listings), a real property detail page (200 with listing title and MAD), `/icon.png`, `/apple-icon.png`, `/opengraph-image.png` all HTTP 200; CSP report-only header present. Cookie `zkr-locale=ar` yields `lang="ar" dir="rtl"` and Arabic title on `/` and `/properties`; `fr` and `es` yield correct `lang`/titles; EN default `lang="en" dir="ltr"`; shared CSS serves Fraunces, Lalezar and IBM Plex Sans Arabic; footer email `zakariaaadli@gmail.com`, no old email, GitHub owner link present; `og:url` and `og:image` present. Home `/` failed once on transient DNS/connect and succeeded on retry. Language switching was verified via the documented `zkr-locale` cookie (query-string override is not implemented).
- **Remote CI / GitHub:** confirmed via `gh api` that CI runs `51627333811` (`d245553`, PR #3) and `51627360336` (`3627cdd`, main push) both concluded `success`; repo homepage `https://zkr-estate.vercel.app`, description set, `license: null`, owner `Zakariaa-Adli`.
- **Local checks:** reused from section 8 for the unchanged code tree (`0eb81ff`), plus fresh typecheck, lint, unit tests, Prisma validation and dependency audit on the final tree; see `RELEASE-CHECKLIST.md`.

### 12.5 GitHub rendering, CI and final commit hashes

- **GitHub README rendering verified** on the pushed `m7/final-audit` branch (and identically on `main` after the owner's merge): headless Chromium desktop 1440 px and mobile 390 px showed **24/24 images loaded (0 broken)**, `docs/architecture.svg` rendered at 1200×752, **0** `before-*.jpg` images, **0** Mermaid code blocks, and **0** horizontal overflow (`docWidth == innerWidth` on desktop and 390 px mobile). All 15 local asset URLs (logo, 13 screenshots, SVG) returned HTTP 200 from `raw.githubusercontent.com` on both `m7/final-audit` and `main`; GitHub's README API returned content identical to the committed `README.md`.
- **Remote CI on M7:** run `51646066611` (`pull_request` for PR #4, head `fe05e7a`) — **success**, both `verify` and `e2e` jobs passed. Owner's merge push `d0f409c` run `51646093131` — **success**.
- **Owner merge observed:** the owner opened and merged PR #4 "M7/final audit" at `2026-12-24T18:42:34Z`, creating `d0f409c23918fddd17619f55c897f99fd8d48c91` on `main`. `git diff origin/main m7/final-audit` was empty immediately after the merge. M7 did **not** modify `main` directly or merge automatically.
- **Exact hashes:**
  - M6 head / pre-M7 main: `3627cdd0d85dc0c9ac697a8e4b81ce5c9da5b0b8` (`origin/main` at M7 start)
  - M7 audit fixes commit (inherited): `0eb81ffd5e98f5307176f1779c3c37c425cad149`
  - M7 README presentation, Before removal and reports: `fe05e7a5510025e2071de7d38900d1c4d083662a` (pushed `m7/final-audit` HEAD, PR #4 head)
  - Owner's PR #4 merge into `main`: `d0f409c23918fddd17619f55c897f99fd8d48c91`
  - Final hash-record commit on `m7/final-audit`: recorded in the handoff.
