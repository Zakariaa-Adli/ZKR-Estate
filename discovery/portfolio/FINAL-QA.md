# ZKR Estate — Portfolio Polish, Motion, QA and PR Delivery

Date: 2026-12-27
Repository: https://github.com/Zakariaa-Adli/ZKR-Estate
Production: https://zkr-estate.vercel.app (unchanged; deployed at `dd73417`)

## 1. Phase 0 audit findings

- Working branch at start: `security/production-remediation` (PR #14 open), based on `main` `dd73417`.
- Open PRs at start: #11 (`release/final-readiness`, docs), #13 (`security/production-demo-account-remediation`), #14 (`security/production-remediation`). All mergeable, none merged.
- Existing security code already on the integration branch: Argon2id hashing (`src/lib/password.ts`, `@node-rs/argon2`), legacy bcrypt verify + rehash-on-success in `src/lib/auth.ts`, registration using `hashPassword`, seed using `hashPassword`, production seed guard (`prisma/seed-guard.ts`), 42 unit tests, 39 E2E tests.
- Demo accounts seeded locally: `admin@zkrestate.com`, `agent@zkrestate.com`, `user@zkrestate.com` (shared demo password `password123`). Passwords verified as `$argon2id$v=19$m=19456,t=2,p=1$...`.
- User-owned working tree items preserved and never staged: `D public/logo/zkr.jpg`, `?? AGENTS.md`, `?? discovery/m7/_inspect/`.
- Missing / weak areas found:
  - README had stale test counts (30/36), stale live-site/evolution notes, and wrong Argon2id parallelism (documented 2, actual 1); `password.ts` comments also said 192 MiB / p=2.
  - No `robots.txt`, no `sitemap.xml`, no Open Graph images on property pages; dashboard/admin/auth pages not marked `noindex`.
  - No loading skeletons for the property list or dashboard.
  - Navbar account menu had `role="menu"` but no arrow-key/Home/End/Escape handling; global search input removed focus outline without a replacement.
  - Almost no motion: no hero entrance, scroll reveal, stagger, dialog/drawer/menu transitions; `ease-standard` class was not defined in Tailwind.
  - Security remediation report still described production account removal as the required path, which conflicted with the portfolio decision to keep demo accounts.
  - Existing screenshots, branding, logos and assets were present under `docs/screenshots` and `public/`; no new visual identity work was needed.

## 2. Already complete — not repeated

- Mobile responsiveness work (merged in #12), four-language i18n + RTL, auth/RBAC rules, rate limiting, CSRF/cookie/header configuration, CSP report-only decision and probe.
- Argon2id hashing, bcrypt fallback/migration, seed guard, password/seed unit tests, seed-safety and session-invalidation E2E tests.
- Security evidence under `discovery/security/`.
- No redesign, no new dependencies, no production DB/account/secret changes.

## 3. Implemented batches (stacked PRs)

Because Argon2id lives in PR #14 and is not yet merged into `main`, the portfolio PRs are stacked on `security/production-remediation`. Each PR shows only its own diff; retarget to `main` after the earlier branches merge.

| Batch | Branch | PR | Scope |
| --- | --- | --- | --- |
| 1 | `portfolio/01-security-demo-readme` | #15 | Demo account docs + README/hash accuracy + portfolio note in security report |
| 2 | `portfolio/02-ux-seo-a11y` | #16 | robots/sitemap, noindex metadata, property OG image, loading skeletons, account-menu keyboard, search focus ring |
| 3 | `portfolio/03-motion-system` | #17 | CSS-first motion system + motion audit/library evaluation + browser QA evidence |
| 4 | `portfolio/04-final-qa` | this PR | Final QA evidence and handoff report (this document + `discovery/portfolio/qa-results.json`) |

### Batch 1 — security/demo verification and README accuracy
- README now has a “Try the live demo” table with Admin/Agent/User credentials and role descriptions, matching `prisma/seed.ts` and verified logins.
- Corrected Argon2id params in README and `src/lib/password.ts` comments to memory 19456 KiB (19 MiB), time 2, parallelism 1, algorithm 2; fixed hash-format notation; fixed undefined `ease` reference later in batch 3.
- Updated README test counts (42 unit / 39 E2E), live-site and evolution-report wording.
- README security notes state demo accounts are intentionally kept; seed guard remains; security report carries a portfolio update note and keeps historical evidence.

### Batch 2 — UX, SEO, accessibility
- `src/app/robots.ts`: allow public, disallow `/dashboard/`, `/admin/`, `/api/`, sitemap URL from `NEXT_PUBLIC_APP_URL` (fallback production URL).
- `src/app/sitemap.ts`: home, properties list, and all property detail URLs; DB failure falls back to static entries; `force-dynamic`.
- `noindex, nofollow` metadata for auth, dashboard and admin route groups.
- Open Graph title/description/image for property detail pages.
- Skeleton loading states for property list (moved into `(list)` route group so 404 status for `/properties/[id]` is preserved) and dashboard.
- Navbar account menu: ArrowUp/ArrowDown, Home/End, Escape (returns focus to trigger), Tab close.
- Search input: visible focus ring.

### Batch 3 — motion system
- Selected approach: CSS-first, zero new dependencies. See `discovery/motion/MOTION-AUDIT.md` for the full library evaluation.
- Evaluated but not installed: Rellax (last update 2024; CSS `view()` parallax covers it), ScrollReveal (last release 2021/2022, GPL/commercial; CSS reveal covers it), Bounce.js, Dynamics.js, Mo.js (legacy/unnecessary), Anime.js (maintained but 24 KB+ and overkill), Wait! Animate (superseded), Wick/Spirit (authoring tools), Barba.js (PJAX HTML swapping conflicts with Next.js App Router — its own FAQ recommends framework routing).
- No page-transition library or View Transitions override was added: not justified for this stack (React 18.3 / Next 16), and it would risk history/scroll/hydration behavior. PR 4 advanced page transitions were therefore intentionally skipped.
- Added: motion tokens, hero staggered entrance, subtle CSS scroll-driven hero parallax, scroll reveals, staggered property cards, hover-gated image zoom, origin-aware menus (RTL mirrored), dialog/drawer/toast transitions, active press feedback, `.motion-safe-transform` and full reduced-motion guards.
- All new animations use transform/opacity only and run only under `prefers-reduced-motion: no-preference`; scroll-driven features are behind `@supports (animation-timeline: view())` with static fallback.

## 4. Security and demo verification

- Seeded demo passwords use Argon2id (`$argon2id$v=19$m=19456,t=2,p=1$`).
- Legacy bcrypt verification + rehash-on-success preserved in `src/lib/password.ts` and `src/lib/auth.ts`; covered by unit tests and E2E (legacy test users still authenticate).
- Demo accounts remain functional: ADMIN, AGENT and USER log in with the README credentials (browser QA + E2E).
- README demo credentials match the actual seeded accounts and roles.
- No password/hash appears in API responses, dashboard HTML or client data (E2E no-leak tests + browser hash-pattern check on all three dashboards; production `/api/properties` has no `password` field).
- Production seed guard preserved and tested (5 unit tests + E2E seed-safety test).
- No demo account was removed, no production DB operation or secret rotation was performed.
- Production read-only smoke (2026-12-27): `/` 200, `/properties` 200, `/login` 200, `/api/health` 200 `{"status":"ok"}`, `/api/properties` 200 with 9 listings and no `password` field. `/robots.txt` and `/sitemap.xml` return 404 on production because the new routes are not deployed yet.

## 5. Skills consulted

Project skills in `.agents/skills/` were read/used: `frontend-design`, `emil-design-eng`, `better-accessibility`, `vercel-react-best-practices`, `rtl-ready` (layout/RTL rules), `anti-slop-audit`, `designing-states-not-screens`. The anti-slop checklist was applied to the changed surfaces (no generic/template tells found in the existing design system; motion kept restrained per `emil-design-eng` and `frontend-design`).

## 6. Verification results

All local checks ran on 2026-12-27 against the final branch code and a disposable local PostgreSQL 16 database (reset + seeded; never production).

| Check | Result |
| --- | --- |
| `npm run typecheck` | Pass — 0 errors |
| `npm run lint` | Pass — 0 errors, 9 pre-existing warnings |
| `npm test` | 42/42 pass across 6 files |
| `npm run test:e2e` | 39/39 pass across 3 files |
| `npm run build` | Pass |
| `npx prisma validate` | Valid |
| `npx prisma migrate status` | Up to date (3 migrations) |
| Motion browser QA (headless Chromium) | 27/27 pass — `discovery/motion/qa-results.json` |
| Functional/responsive/i18n/a11y/role browser QA (headless Chromium) | 50/50 pass — `discovery/portfolio/qa-results.json` |
| Demo login verification | ADMIN, AGENT, USER all sign in with README credentials |
| `npm audit --omit=dev` | Not verified — registry audit endpoint returned an error during this run |

Browser QA coverage: 1440×900, 768×1024, 390×844 and 360×740 viewports on home, properties, property detail, login and register; no horizontal overflow; all four locales (lang/dir/heading); hero search journey (Buy + Casablanca → 3 results); sidebar filter journey (Rabat → 2 results); empty state; gallery lightbox open/close; 404 for missing property and unknown route; role boundaries for ADMIN/AGENT/USER; account-menu keyboard; reduced-motion context; dialog/menu/drawer animations; page metadata and hash-leak checks. Public pages were checked for accessible names on buttons/links, labelled form fields and image `alt` attributes (0 unnamed visible controls; `aria-hidden` duplicate card image links excluded as intended).

## 7. Remaining limitations

- Browser QA used headless Chromium only. Safari, Firefox, real devices and screen readers were not tested.
- Lighthouse / Core Web Vitals were not run.
- Scroll-driven `view()` timelines are progressive enhancement; browsers without support show static content.
- `npm audit` could not reach the registry in this run.
- Production is still on `dd73417`; the new robots/sitemap/metadata and motion are not live until `main` is updated and deployed.
- PR #14 (security integration) and the stacked portfolio PRs are open and unmerged. Merging order: #14 → #15 → #16 → #17 → #18 (or merge #14 first, then retarget the rest to `main`).
- No production database, account, secret or deployment was modified.

## 8. Owner approval / actions

1. Review and merge PRs in order (after explicit approval).
2. Let Vercel deploy `main`; verify `/robots.txt`, `/sitemap.xml`, property OG metadata and the demo logins on production.
3. No production data or secret changes are required.

## 9. Demo accounts confirmation

The demo accounts and README credentials remain functional and unchanged:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@zkrestate.com` | `password123` |
| Agent | `agent@zkrestate.com` | `password123` |
| User | `user@zkrestate.com` | `password123` |

Passwords remain stored as Argon2id hashes; legacy bcrypt verification remains available for older hashes.
