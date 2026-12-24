# M6 — Final Professional Polish, Branding & README

Date: 2026-12-24
Branch: `m6/final-polish` (from `m5/typography-multilingual` @ `da05060`, not merged into `main`)
Implementation commit: `a0cf7cf7e87bb93cdd7d2f21ebc8c167cd85a9bb` (`feat(m6): finalize branding, contact details and README`)
Docs commit: `19dfd57826dfcbba9cbbdec6fe9cc4ab3cccd070` (`docs(m6): add final polish, branding and README handoff report`). Follow-up commit `8776ca32f39d9fa6cdfc72d9f8db22c3a32c9014` records the hashes; the final branch HEAD is the small status-correction commit after it (reported in the handoff).
`main` / `origin/main`: moved independently by the owner during M6 from `c589c1c` to `2ceb05c` (PR #2 merged `m5/typography-multilingual` into `main`). M6 is not merged into `main` and M6 did not modify `main`.

## 1. Repository safety

Starting state verified before edits: branch `m5/typography-multilingual`, HEAD `da050607a7ea2394f5d2b401e245fb844d3e8527`, matching `origin/m5/typography-multilingual`; `origin/main` was `c589c1c` at the start. During M6 the owner merged M5 into `main` through PR #2 (`2ceb05c`, merge commit by Zakariaa Adli); `origin/main` now contains M5 but not M6. This was an external owner action, not part of M6.

User-owned uncommitted work (preserved, never reset or discarded):

- `D public/logo/zkr.jpg` — remains deleted in the working tree and **not staged**; the old file is still reachable in Git history. M6 did not restore, modify or commit this deletion.
- `public/logo/ZKR-Monochrome Black.jpg` — untracked user asset. It is the logo the app already referenced (`LOGO_SRC`), but it was missing from Git, so a fresh clone/GitHub checkout had no logo file. M6 **committed this existing asset unchanged** (byte-identical, not edited) so branding works on GitHub and in fresh clones. It is still present in the working tree.
- `AGENTS.md` — untracked, not modified, not staged.

No `.env`, secret, database file or temporary tooling was staged. Temporary screenshot tooling stayed in the system temp folder.

## 2. Email change

New public contact email: **zakariaaadli@gmail.com**.

### Updated

| Location | Change |
| --- | --- |
| `src/lib/i18n.ts` | `CONTACT_EMAIL` changed from `zr7791474@gmail.com` to `zakariaaadli@gmail.com`. This single constant drives the public footer `mailto:` link and visible footer address in all four languages. |
| `src/app/admin/help/page.tsx` | Support fallback email now uses `CONTACT_EMAIL` instead of `support@zkrestate.com`. |
| `src/app/api/admin/settings/route.ts` | Default settings response now uses `CONTACT_EMAIL` instead of `support@zkrestate.com`. |
| `prisma/schema.prisma` | `SiteSettings.supportEmail` default changed to `zakariaaadli@gmail.com`. |
| `prisma/migrations/20261224120000_contact_email_default/migration.sql` | New additive migration: `ALTER TABLE "SiteSettings" ALTER COLUMN "supportEmail" SET DEFAULT 'zakariaaadli@gmail.com'`. Existing rows are not modified. Applied locally; `prisma migrate diff` reports no drift. |
| `README.md` | Contact section email, `mailto:` link and inquiry text updated to `zakariaaadli@gmail.com`. The old broken `mailto:` URL and old GitHub handle `zr7791474-blip` were replaced with valid links. |
| `src/components/layout/footer.tsx` | Footer GitHub social link updated from `github.com/zr7791474-blip` to `github.com/Zakariaa-Adli` (same owner; matches repository identity). X, Instagram, WhatsApp and phone links are unchanged. |
| Browser verification | English home footer DOM `mailto:` reads `zakariaaadli@gmail.com`; SSR HTML contains the new address and no old address. |

### Intentionally retained old/other email references

- **Demo/auth accounts** (`admin@zkrestate.com`, `agent@zkrestate.com`, `user@zkrestate.com`): `prisma/seed.ts`, `e2e/m0.e2e.test.ts`, `e2e/m4.e2e.test.ts`, README demo accounts table and login hints. These are local demo credentials, not public contact details. Changing them would break login, the seed and E2E tests.
- **Placeholders and fixtures**: `you@example.com` / `vous@exemple.ma` / `tu@ejemplo.com` input placeholders in login/register; `test@example.com`, `user@example.com`, `legacy@example.test`, `m4-support@example.test`, `not-allowed@example.test` in unit/E2E tests, CI and admin validation tests; `example.com` references inside `.agents/skills/` documentation. None is a public contact address.
- **Historical evidence**: `discovery/M0-HANDOFF.md` records the Git commit identity `zkr <zr7791474@gmail.com>` (author identity, unchanged); historical capture folders under `discovery/m2`–`m5` and the original `public/screens/` images are untouched evidence. The README "Before" sign-in image was cropped to exclude the old footer email so the README does not display it.
- **Existing database rows**: the new migration changes only the column default. If a deployment already has a `SiteSettings` row with the old support address, an admin must update it in Admin → Settings (no production database exists for this project).
- `.env` secrets and provider configuration were not read or modified.

## 3. Branding and logo audit

| Area | Finding | Action |
| --- | --- | --- |
| Official logo assets | `public/logo/ZKR-Monochrome Black.jpg` (1024×1024, official monochrome ZKR mark, black on white) is the app logo via `LOGO_SRC = "/logo/ZKR-Monochrome%20Black.jpg"`. It was untracked. `public/logo/zkr.jpg` is deleted in the working tree. | Committed the existing monochrome logo unchanged. Did not touch the deleted `zkr.jpg`. Did not recreate, recolor or distort the mark. |
| Logo usage in app | `BrandLogo`/`LogoMark` used in navbar (desktop + mobile drawer), footer, auth layout, workspace shell (desktop sidebar, mobile top bar, drawer) and 404 page. Logo renders in a white square with border on dark ink, so the black monochrome mark keeps full contrast in light and dark modes. Dark-mode capture confirms visibility. | No component change needed; verified in captures at 1440 and 390, EN and AR, light and dark. |
| Favicon / app icon | Missing; browser showed default icon. | Added `src/app/icon.png` (256×256) and `src/app/apple-icon.png` (180×180), generated only by cropping/resizing the official monochrome logo on its white background (no redraw or recolor). Next.js emits `<link rel="icon">` and `<link rel="apple-touch-icon">`; verified in SSR HTML. |
| Open Graph / social preview | Missing `og:image`, `og:site_name`, `og:type`, Twitter card and `metadataBase`. | Added `src/app/opengraph-image.png` (1200×630): dark Atlantic-ink canvas, actual monochrome logo in a rounded white tile, “ZKR Estate” wordmark and “Real estate in Morocco — find a place to call home”. Extended `generateMetadata` with `metadataBase`, `applicationName`, `openGraph` (siteName, type, url, locale `en_US`/`fr_FR`/`ar_MA`/`es_ES`, image) and `twitter` (`summary_large_image`). Verified OG/Twitter tags and image route in HTML. |
| Browser title & metadata | Locale-aware titles/descriptions existed for home. `/properties` and property-not-found titles were hard-coded in French even when the UI language was English. | `/properties` now has localized `generateMetadata` for EN/FR/AR/ES; property-not-found title is localized too. |
| Login / registration branding | Uses split editorial auth layout with blurred hero, brand logo, language switch and theme toggle. First quick screenshot showed an empty logo box; DOM check confirmed the image was complete and a second capture showed the logo correctly. Not a code defect. | Verified in final captures `after-login.jpg` and `after-register.jpg`. |
| Footer | Brand logo, description, navigation, contact and social icons; uses new email and updated GitHub link. | Verified via DOM and capture. |
| Dashboard/admin branding | Workspace shell uses `BrandLogo` with role-aware navigation; Arabic dark admin capture shows the logo in the top bar. | Verified. |
| README branding | README referenced the deleted `public/logo/zkr.jpg` and used `<LINK>` placeholders and outdated tech (Next.js 14, Zustand, fake metrics). | Rewritten with the official logo image (`docs/screenshots/zkr-estate-logo.jpg`, resized from the monochrome asset without alteration), real badges, real screenshots and accurate stack. |

Brand assets added in M6: `src/app/icon.png` (20 KB), `src/app/apple-icon.png` (13 KB), `src/app/opengraph-image.png` (77 KB), `docs/screenshots/zkr-estate-logo.jpg` (21 KB).

## 4. README improvements

`README.md` was rewritten from the old placeholder version into a portfolio-ready GitHub page:

- **Header** — centered official logo, product name, one-line product statement, accurate version badges (verified from `package.json`: Next.js 16.5.3, React 18.3.1, TypeScript 5.5, Tailwind 3.4, Prisma 5.18, PostgreSQL 16, Auth.js v5 beta, Vitest 5.1) and jump links. No fake demo link: the README states there is no hosted public demo.
- **Screenshots & visual evolution** — 22 optimized images in `docs/screenshots/` (20 screenshots + logo, 0.84 MB total) arranged as labeled Before / After pairs and a product showcase:
  - Homepage: `before-home.jpg` (original dark generic hero from `public/screens/screen1.JPG`) → `after-home.jpg` (fresh English 1440 capture).
  - Property search: `before-properties.jpg` (`screen2.JPG`) → `after-properties.jpg`.
  - Authentication: `before-login.jpg` (`screen3.JPG`, cropped above the old footer) → `after-login.jpg`, `after-register.jpg`.
  - Dashboard: `before-dashboard.jpg` (`screen4.JPG`) → `after-dashboard-user.jpg`.
  - Arabic typography: `before-arabic.jpg` (`discovery/m5/captures/home-ar-1440-naskh.png`, Noto Naskh) → `after-home-arabic.jpg` (fresh Lalezar capture).
  - Arabic admin dark: `before-admin-arabic.jpg` (`admin-ar-dark-1440-naskh.png`) → `after-admin-arabic-dark.jpg`.
  - Mobile: `after-home-mobile.jpg` (390 px), `after-home-arabic-mobile.jpg` (390 px Arabic RTL).
  - More: `after-property-detail.jpg`, `after-dashboard-agent.jpg`, `after-admin.jpg`, `after-home-dark.jpg`.
  - All images are genuine captures; no mockups or fabricated designs. Before images come from the repository's original `public/screens/` assets or M5 "naskh" captures; after images were newly captured from the final M6 build with headless Chrome at native viewport sizes (1440×900 / 1440×1000 / 390×844), then resized/JPEG-compressed with sharp. Old M2–M5 evidence stays under `discovery/` unchanged.
- **Product overview** — documented only verified capabilities: discovery, search and filters, property details, credentials auth and roles, user/agent/admin workspaces, favorites, appointments, messaging, profile, admin settings, four languages. Added an explicit "not included yet" list (no email delivery/verification/password reset, no uploads, no payments, no maps, no per-URL locale routes).
- **Tech stack** — checked against `package.json`, `prisma/schema.prisma`, `next.config.mjs`, `tailwind.config.ts`, `docker-compose.yml` and CI. Corrected the old Next.js 14 claim to Next.js 16.5; added real testing, CI, typography and state/form libraries; did not add unused state libraries beyond Zustand (present in dependencies).
- **Architecture** — short Mermaid flow diagram plus module map and accurate project tree.
- **Getting started** — verified commands: `npm install`, `cp .env.example .env`, `docker compose up -d` (PostgreSQL 16, `zkr_estate`), `npx prisma generate`, `npm run db:migrate`, `npm run db:seed`, `npm run dev`, plus typecheck/lint/test/build and the E2E flow (migrate, seed, build, start, `npm run test:e2e` against a disposable DB). Removed the invalid `[TEMPLATE]` first line from `.env.example` and documented `E2E_BASE_URL` there as a commented optional variable. No secrets included.
- **Quality & testing** — M6 verified results table, explicit list of what is not verified (no production deployment, no recorded remote CI run, HTTP-level E2E, Chromium-only manual visual QA), and a security note that CSP is report-only.
- **Contact & ownership** — new email, owner GitHub, repository link, existing X and WhatsApp links. No contributor or AI-agent section was added.

Link/image check: 28 image references all exist; all local links and anchors resolve; no `<LINK>` placeholders remain.

## 5. Visual QA and defects fixed

Reviewed with fresh captures and DOM checks in headless Chrome (1440×1000, 1440×900, 390×844) and the local preview at 320 px:

- English default home, property list, property detail, sign-in, registration, user dashboard, agent properties, admin overview.
- French/Spanish/English/Arabic locale metadata; default `<html lang="en" dir="ltr">`.
- Arabic: `lang="ar" dir="rtl"`, computed `h1` font **Lalezar**, weight 400, no horizontal overflow at 1440 and 390; Arabic mobile home and Arabic dark admin at 1440/390 look consistent (Lalezar headings, IBM Plex Sans Arabic body, RTL layout, logo visible).
- Dark mode: home 1440 and admin 1440/390.
- Light/dark contrast and logo proportions on all captures.

Genuine defects fixed in M6:

1. **Rent price broke mid-word on property detail** (`850,000 MAD/mont` + `h` at 1440) because the amount, `MAD` and `/month` form one unbreakable string wider than the agent card. Added `formatPriceParts()` in `src/lib/utils.ts` (`formatPrice()` output is unchanged, so existing tests still pass) and rendered the amount as its own nowrap unit plus the suffix as a separate small unit in the agent card and mobile sticky bar. Now shows `850,000 MAD` + `/month` cleanly, wrapping the suffix to its own line when space is tight.
2. **Property pages had hard-coded French metadata** even in English/Spanish/Arabic (`Biens immobiliers au Maroc | ZKR Estate`). Replaced with localized `generateMetadata()` for `/properties` and localized property-not-found title in `/properties/[id]`.
3. **`.env.example` started with an invalid `[TEMPLATE]` line** that could break env parsing on setup. Removed it and documented `E2E_BASE_URL` as optional.

No redesign was done. Atlantique Editorial / Le Folio identity, fonts, copy and layout are preserved.

## 6. Tests performed (M6)

Run on the final code (implementation commit `a0cf7cf`), against the disposable local PostgreSQL 16 on port 55432 and a production build on 127.0.0.1:3000:

| Check | Result |
| --- | --- |
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0 — 0 errors, 9 pre-existing warnings |
| `npm test` | 4 files, 30/30 passed |
| `npm run test:e2e` | 2 files, 36/36 passed (M0 platform/auth + M4 QA + locale test) |
| `npm run build` | exit 0 (Next.js 16.5.3; generated `/icon.png`, `/apple-icon.png`, `/opengraph-image.png` routes) |
| `npx prisma migrate deploy` | 3 migrations applied |
| `npx prisma migrate status` / `migrate diff --exit-code` | up to date; no difference detected |
| `/api/health` | 200 `{"status":"ok"}` |
| SSR metadata check | icon, apple-touch-icon, og:image (1200×630), twitter card, og:locale/title/description present; new email present, old email absent from home HTML |
| README assets/links | 28 image references valid; local links and anchors valid after this report was added |
| `npm audit` | not re-run in M6 (no dependency or lockfile change since M5: 0 vulnerabilities) |

No full production redeploy, remote CI run or multi-browser test was performed.

## 7. Remaining limitations

- No hosted public demo, no production deployment and no remote CI result available in this environment; all evidence is local. CI workflow exists for GitHub Actions.
- CSP remains `Content-Security-Policy-Report-Only` with `'unsafe-inline'`; rate limiter fails open on database errors; maintenance-mode toggle is stored but not enforced. See `discovery/m5/ISSUE-REVIEW.md`.
- E2E suite is HTTP-level; visual QA is manual in Chromium (no Safari/Firefox/Edge, screen-reader, Lighthouse or real-device runs).
- No email verification, password reset, transactional email, image uploads, payments, maps, public agent profile, read receipts or URL-prefixed locale routes/hreflang.
- Arabic uses Western digits by design; dates use the Gregorian calendar.
- `public/logo/zkr.jpg` remains deleted in the working tree as the user left it; `public/screens/screen1–4.JPG` still exist in the repo as historical images (screen3 includes the old contact email in the pre-redesign footer; the README's Before sign-in image is cropped to exclude it).
- README license section states ownership and notes no license file is present (the earlier README claimed MIT without a LICENSE file; no license file was added in M6).
- Existing DB rows of `SiteSettings` keep their stored support email; only the default changed.
- GitHub repository description/topics/social preview are server-side GitHub settings and were not changed from this environment; the Open Graph image will appear once the app is deployed with a public URL.

## 8. Commits and remote status

- Base: `m5/typography-multilingual` @ `da050607a7ea2394f5d2b401e245fb844d3e8527` (`origin/m5/typography-multilingual` same).
- `a0cf7cf7e87bb93cdd7d2f21ebc8c167cd85a9bb` — `feat(m6): finalize branding, contact details and README` (implementation, screenshots, README, migration).
- `19dfd57826dfcbba9cbbdec6fe9cc4ab3cccd070` — `docs(m6): add final polish, branding and README handoff report`.
- `main` / `origin/main`: at M6 start `c589c1c294b5681bc686c62930c4fc43dbe1e5de`; now `2ceb05c1959a78fba7149e2217808e2b86a3a2d1` (`Merge pull request #2 from Zakariaa-Adli/m5/typography-multilingual`) after the owner merged M5 during M6. M6 is not merged into `main`; `main` was not pushed to or modified by M6.
- Branch `m6/final-polish` is pushed to `origin` without force: `8776ca3` (hash record), plus the final status-correction commit. Final HEAD hash and remote verification are in the handoff message.
- Remaining working-tree changes after M6: only the user-owned `D public/logo/zkr.jpg` (unstaged) and untracked `AGENTS.md`. The official monochrome logo `public/logo/ZKR-Monochrome Black.jpg` was committed unchanged and is clean in Git.
