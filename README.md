<p align="center">
  <img src="docs/screenshots/zkr-estate-logo.jpg" alt="ZKR Estate logo" width="132" />
</p>

<h1 align="center">ZKR Estate</h1>

<p align="center">
  A full-stack real-estate platform for Morocco — discover apartments, villas and commercial spaces, contact agents directly, and manage listings from three role-based workspaces.
</p>

<p align="center">
  <a href="https://zkr-estate.vercel.app"><strong>Live demo: zkr-estate.vercel.app</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.5-000000?logo=next.js&logoColor=white" alt="Next.js 16.5" />
  <img src="https://img.shields.io/badge/React-18.3-149ECA?logo=react&logoColor=white" alt="React 18.3" />
  <img src="https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white" alt="TypeScript 5.5" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 3.4" />
  <img src="https://img.shields.io/badge/Prisma-5.18-2D3748?logo=prisma&logoColor=white" alt="Prisma 5.18" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL 16" />
  <img src="https://img.shields.io/badge/Auth.js-v5-000000" alt="Auth.js v5" />
  <img src="https://img.shields.io/badge/Vitest-5.1-6E9F18?logo=vitest&logoColor=white" alt="Vitest 5.1" />
  <a href="https://github.com/Zakariaa-Adli/ZKR-Estate/actions/workflows/ci.yml"><img src="https://github.com/Zakariaa-Adli/ZKR-Estate/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status on main" /></a>
</p>

<p align="center">
  <a href="#application-screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#tech-stack">Tech stack</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#quality--testing">Quality</a> ·
  <a href="#evolution-reports">Evolution</a> ·
  <a href="#contact">Contact</a>
</p>

---

## Overview

**ZKR Estate** is a four-language real-estate product built around the *Atlantique Editorial* visual identity: editorial serif headings, a deep Atlantic-ink palette, Moroccan zellige and terracotta accents, and a fully right-to-left Arabic experience. The 2026 evolution adds a compact multilingual language switcher and a two-tier editorial hero search with a subtle light-mode backdrop blur over the hero photograph.

It ships as one Next.js application with:

- a public property discovery experience with search, filters, a gallery-rich detail page, favorites and appointment requests;
- role-based workspaces for **Users**, **Agents** and **Admins**;
- a Prisma/PostgreSQL data layer with migrations, seeding, validation and rate limiting;
- four languages — **English (default)**, **French**, **Arabic (RTL)** and **Spanish** — with localized formatting for prices, dates and numbers.

A **live demo** runs on Vercel at [zkr-estate.vercel.app](https://zkr-estate.vercel.app). It serves the English default with French, Arabic (RTL) and Spanish available from the language switch. The live site tracks `main`; the 2026 evolution (compact language switcher, hero search redesign, visual QA, TypeScript hardening) was merged through pull requests #5–#10 and deployed from `main` (`f4bd542`, 2026-12-25). Release verification, known limitations and one open production security action (seeded demo accounts) are recorded in [`discovery/release/FINAL-RELEASE-REPORT.md`](discovery/release/FINAL-RELEASE-REPORT.md). Run the project locally with the steps below for a fresh seeded database.

---

## Application Screenshots

Real captures of the current ZKR Estate application (captured 2026-12-25 from the production build) — desktop and mobile, English and Arabic RTL, light and dark themes, and the role-based workspaces.

### Discover & explore

| Homepage — light | Hero search — two-tier panel |
| --- | --- |
| <img src="docs/screenshots/home-light.jpg" alt="ZKR Estate homepage with editorial hero and the redesigned two-tier property search panel" /> | <img src="docs/screenshots/hero-search.jpg" alt="Close-up of the two-tier hero search: Buy/Rent segmented control, city field with search action, property type, bedrooms and MAD budget" /> |

| Compact language selector | Homepage — dark mode |
| --- | --- |
| <img src="docs/screenshots/language-menu.jpg" alt="The language popover showing English, Français, العربية and Español with glyph tiles and the active language marked" /> | <img src="docs/screenshots/home-dark.jpg" alt="ZKR Estate homepage in dark mode with a solid search panel" /> |

| Property search | Property detail |
| --- | --- |
| <img src="docs/screenshots/properties.jpg" alt="Property search with city, type, budget and bedroom filters" /> | <img src="docs/screenshots/property-detail.jpg" alt="Property detail page with gallery, key facts and agent contact card" /> |

### Mobile & Arabic RTL

| Desktop — Arabic RTL | Mobile — English (390 px) |
| --- | --- |
| <img src="docs/screenshots/home-arabic.jpg" alt="Arabic RTL homepage with Lalezar display typography and mirrored search panel" /> | <img src="docs/screenshots/home-mobile.jpg" alt="English homepage on a 390 px mobile viewport" width="320" /> |

| Mobile — Arabic RTL (390 px) | Admin — Arabic RTL, dark mode |
| --- | --- |
| <img src="docs/screenshots/home-arabic-mobile.jpg" alt="Arabic RTL homepage on a 390 px mobile viewport" width="320" /> | <img src="docs/screenshots/admin-arabic-dark.jpg" alt="Admin overview in Arabic RTL and dark mode" /> |

### Accounts & workspaces

| Sign in | Create account |
| --- | --- |
| <img src="docs/screenshots/login.jpg" alt="Branded sign-in page" /> | <img src="docs/screenshots/register.jpg" alt="Branded registration page" /> |

| User workspace | Agent workspace |
| --- | --- |
| <img src="docs/screenshots/dashboard-user.jpg" alt="User workspace with overview, favorites, appointments and messages" /> | <img src="docs/screenshots/dashboard-agent.jpg" alt="Agent workspace with listing management" /> |

<p align="center">
  <img src="docs/screenshots/admin.jpg" alt="Admin overview with platform metrics and activity" width="880" />
</p>

---

## Features

### Public experience

- **Home** — editorial hero with the two-tier property search (Buy/Rent segmented control and city on the first row; property type, bedrooms and MAD budget on the second), featured selection, city links, platform capabilities and contact footer. In light mode the search panel uses a soft translucent surface with a subtle `backdrop-filter` blur over the hero photograph; in dark mode the panel stays solid to preserve contrast.
- **Property search** — filter by city, sale/rent status, property type, minimum bedrooms and bathrooms, price range and keyword; active filters appear as removable chips; results are server-rendered.
- **Property details** — image gallery, key facts (bedrooms, bathrooms, surface, type), description, published date, agent card with contact details, favorite toggle and viewing request.
- **Global search** — navbar search dialog with `Ctrl`/`Cmd + K`.
- **Authentication pages** — branded sign-in and registration.
- **Language selector** — one compact header trigger (globe, current code, chevron) opens a polished popover with all four languages in native names, each with a typographic glyph tile (A / É / ع / Ñ), the active language check-marked and a polite live announcement. Full keyboard support (arrow keys, Home/End, Escape, focus return), `aria-haspopup="menu"`/`role="menuitemradio"` semantics, WAI-ARIA menu-button pattern, and a top-placed placement inside the mobile drawer.
- **Four languages** — English (default), Français, العربية and Español. Language choice persists (cookie) and updates `<html lang dir>`, title, meta description, navigation and content.

### Accounts & roles

| Role | Workspace |
| --- | --- |
| **User** | Overview, profile, favorites, messages, appointments. |
| **Agent** | Everything above plus property management (create, edit, delete) and listing performance on the overview. |
| **Admin** | Platform overview, users, agents, all properties, messages, appointments, analytics, help and site settings. |

- Credentials authentication with Auth.js (NextAuth v5 beta), Prisma adapter and Argon2id password hashing (with transparent bcrypt-to-Argon2id rehash-on-success for legacy hashes).
- Route protection by middleware for `/dashboard` and `/admin`, with role checks in pages and API routes.
- Session claims (role, name, avatar, email) refresh from the database at most every 30 seconds.

### Workspace, favorites, appointments and messaging

- **Favorites** — authenticated users can save/remove listings; the state is reflected on cards, detail pages and the favorites page.
- **Appointments** — visitors with an account request a viewing date and message from the property card; agents/admins confirm or cancel pending requests, and users track their requests.
- **Messaging** — direct conversations between users and agents/admins, with unread counts and polling for new messages.
- **Profile** — name, phone, avatar URL and password update.
- **Admin settings** — site name, support email and a maintenance-mode flag. The maintenance flag is saved but no visitor-facing maintenance screen is applied yet (stated in the UI).

### Deliberately not included (yet)

No email verification or password-reset flow, no transactional email delivery, no image upload (listings use image URLs), no payments, no map search, no public agent profile pages, and no per-URL localized routes/hreflang. See [`discovery/m6/README.md`](discovery/m6/README.md) for the full limitations list.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| **Framework** | Next.js **16.5** (App Router, Server Components, Route Handlers, middleware), React **18.3**, TypeScript **5.5** (strict, `noUncheckedIndexedAccess`, `allowJs: false`, zero `any` in application code) |
| **Styling** | Tailwind CSS **3.4** with CSS custom-property design tokens, dark mode via `.dark` class, `next/font` self-hosted Google fonts |
| **Typography** | Fraunces (Latin display), Inter (Latin UI), Lalezar (Arabic display), IBM Plex Sans Arabic (Arabic UI) — all SIL OFL |
| **Backend** | Next.js Route Handlers under `src/app/api`, server actions for logout, Zod **4** validation, custom database-backed rate limiter |
| **Database** | PostgreSQL **16** with Prisma ORM **5.18** (migrations, seed script) |
| **Authentication** | Auth.js (NextAuth) **v5 beta** credentials provider, JWT sessions, Argon2id password hashing (bcryptjs retained only to verify legacy hashes during migration) |
| **State & forms** | Zustand **4.5**, React Hook Form **7.9** with `@hookform/resolvers`, custom toast provider |
| **UI** | Lucide React icons, custom component library (`Button`, `Input`, `Modal`, `Badge`, `Alert`, …) |
| **Testing** | Vitest **5.1** unit tests (30) and HTTP-level E2E suite (36) against a real PostgreSQL database |
| **CI** | GitHub Actions workflow `.github/workflows/ci.yml` — typecheck, lint, unit, build, migrations check, seed, E2E |
| **Deployment** | Deployed on **Vercel** at [zkr-estate.vercel.app](https://zkr-estate.vercel.app) with a PostgreSQL database; no deployment configuration file is committed to the repository. Any Node 22 host with PostgreSQL 16 can run `npm run build && npm run start`. |
| **Tooling** | ESLint 9 (`eslint-config-next`), `tsx`, Prisma Studio, Docker Compose for local Postgres |

---

## Architecture

<p align="center">
  <img src="docs/architecture.svg" alt="Architecture diagram: Browser to Next.js middleware to App Router, then API Route Handlers and Server Actions; API handlers use Auth.js v5, Zod and rate limits, and Prisma Client; Prisma connects to PostgreSQL 16" width="880" />
</p>

- **Browser** sends every request through **Next.js middleware** (`src/proxy.ts`), which redirects unauthenticated users away from `/dashboard` and `/admin`, blocks non-admin access to `/admin`, and sends signed-in users away from `/login` and `/register`.
- **App Router** server components read data directly through **Prisma**; interactive views call the **API Route Handlers** (`/api/auth`, `/api/properties`, `/api/properties/[id]`, `/api/users`, `/api/users/[id]`, `/api/favorites`, `/api/appointments`, `/api/messages`, `/api/admin/settings`, `/api/health`).
- **Server Actions** are used only for signing out (`src/actions/logout.ts`).
- **Auth.js v5** runs credentials authentication with Argon2id password hashing and JWT sessions; role checks also run inside each page and route handler. **Zod** validates input and PostgreSQL-backed **rate limits** protect login, registration, messages, favorites and appointments.

**Key modules**

- `src/app/(main)/` — public pages: home, properties, property details.
- `src/app/(auth)/` — login and register with the split editorial branding layout.
- `src/app/dashboard/` — shared workspace for users, agents and admins.
- `src/app/admin/` — admin-only pages (overview, users, agents, properties, messages, appointments, analytics, help, settings).
- `src/app/api/` — REST route handlers for properties, favorites, appointments, messages, users, admin settings and health.
- `src/components/` — brand logo, layout (navbar/footer), search & filters, property cards/gallery/agent card, dashboard shell and UI primitives.
- `src/lib/` — i18n (`t(en, fr, ar, es)` translator, locale constants), formatting, labels, validation, auth, authorization, rate limits, Prisma client.
- `src/types/` — shared domain contracts (`Role`, `PropertyWithAgent`, `SessionUser`, …) and `next-auth.d.ts`, which augments Auth.js `Session`, `User` and `JWT` with `id`, `role` and `avatar` so route handlers and the proxy need no casts.
- `prisma/` — schema, SQL migrations and deterministic seed data (demo users, 9 properties).
- `tests/` & `e2e/` — Vitest unit tests and HTTP E2E tests.
- `discovery/` — milestone QA reports, captures and design decisions, including `discovery/evolution/` (design research, design review, visual QA), `discovery/typescript/` (migration inventory and report), `discovery/final-evolution/` (phase 0 baseline and per-phase evidence) and `discovery/release/` (PR review, production QA captures, Lighthouse and final release report).

---

## Getting started

### Prerequisites

- **Node.js 22** (used in CI) and npm
- **PostgreSQL 16** — local install or Docker
- Git

### 1. Clone and install

```bash
git clone https://github.com/Zakariaa-Adli/ZKR-Estate.git
cd ZKR-Estate
npm install
```

### 2. Environment variables

```bash
cp .env.example .env
```

Fill in `.env`:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string, e.g. `postgresql://postgres:postgres@localhost:5432/zkr_estate?schema=public` |
| `AUTH_SECRET` | Random secret for Auth.js. Generate with `openssl rand -base64 32` or `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`. |
| `AUTH_TRUST_HOST` | `true` for local development or a trusted host |
| `NEXT_PUBLIC_APP_URL` | Public base URL, e.g. `http://localhost:3000` |
| `E2E_BASE_URL` | Only for E2E tests; base URL of the running test server |

Never commit `.env` or real credentials.

### 3. Start PostgreSQL

Using the included Compose file (PostgreSQL 16 on port 5432, database `zkr_estate`):

```bash
docker compose up -d
```

Or point `DATABASE_URL` at your own PostgreSQL instance.

### 4. Run migrations and seed

```bash
npx prisma generate
npm run db:migrate      # applies the SQL migrations in prisma/migrations
npm run db:seed         # demo accounts + 9 sample properties (local/test only)
```

`npm run db:seed` refuses to run when `NODE_ENV=production` or any Vercel environment (`VERCEL_ENV` / `VERCEL`) is detected. It is only for local development and disposable test databases. Never point it at production.

For a quick throwaway database, `npm run db:push` syncs the schema directly instead of running migrations.

**Local demo accounts** (created only by the seed script for local development and disposable test databases):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@zkrestate.com` | `password123` |
| Agent | `agent@zkrestate.com` | `password123` |
| User | `user@zkrestate.com` | `password123` |

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Tests

```bash
npm run typecheck       # TypeScript, no emit
npm run lint            # ESLint
npm test                # Vitest unit tests
npm run build           # Prisma generate + production build
```

End-to-end tests run against a **production build** and a real, disposable, seeded database:

```bash
# In .env: DATABASE_URL points to a disposable test DB, E2E_BASE_URL=http://127.0.0.1:3000
npm run db:migrate
npm run db:seed
npm run build
npm run start -- -H 127.0.0.1 -p 3000   # keep running in another terminal
set -a && source .env && set +a
npm run test:e2e
```

Do not run E2E tests against a database with data you want to keep. The CI workflow runs the same flow with PostgreSQL services.

### Production build

```bash
npm run build
npm run start
```

The app expects `DATABASE_URL`, `AUTH_SECRET`, `AUTH_TRUST_HOST` and `NEXT_PUBLIC_APP_URL` to be set for the runtime environment, and a reachable PostgreSQL database with all migrations applied.

---

## Quality & testing

Verified on merged `main` (`f4bd542`) on 2026-12-25 (baseline `d0f409c`); the earlier M7 independent audit of `main` at `3627cdd` is in [`discovery/m7/FINAL-AUDIT.md`](discovery/m7/FINAL-AUDIT.md) and the phase baseline in [`discovery/final-evolution/PHASE-0-VERIFICATION.md`](discovery/final-evolution/PHASE-0-VERIFICATION.md). Release-phase results are in [`discovery/release/FINAL-RELEASE-REPORT.md`](discovery/release/FINAL-RELEASE-REPORT.md).

| Check | Result |
| --- | --- |
| `npm run typecheck` | Pass — 0 errors with `strict`, `noUncheckedIndexedAccess` and `allowJs: false` |
| `npm run lint` | 0 errors (9 pre-existing warnings) |
| `npm test` | 30/30 unit tests pass across 4 files (auth helpers, validations, rate limiting, four-language i18n coverage and formatting) |
| `npm run test:e2e` | 36/36 HTTP E2E tests pass across 2 files (M0 platform/auth + M4 product QA and locale checks) against local PostgreSQL 16 and a production build |
| `npm run build` | Pass (Next.js 16.5 production build) |
| `prisma validate`, `migrate status`, `migrate diff` | Schema valid; 3 migrations applied; no drift between migrations and schema |
| `npm audit` / `npm audit --omit=dev` | 0 vulnerabilities |
| Language switcher browser QA | 44/44 checks pass (`discovery/final-evolution/phase-1/`) — 4 languages, keyboard navigation, ARIA state, RTL persistence, desktop/mobile placement |
| Hero search browser QA | 45/45 checks pass (`discovery/final-evolution/phase-2/`) — Buy/Rent, city, 8 property types, bedrooms, MAD budget, query params, API integration, light blur vs dark solid |
| Visual QA matrix | 21/21 checks pass (`discovery/final-evolution/phase-3/qa-checks.json`): 120 light and 48 dark page/locale/viewport combinations, plus dashboard, admin, login, register, results and detail flows; no horizontal overflow |
| GitHub Actions CI | Workflow `.github/workflows/ci.yml` runs on every pull request and push to `main` (`verify` + `e2e` jobs). All six PR runs and all six post-merge `main` runs (ending with `51735123559`) passed. |
| Production verification (2026-12-25) | `https://zkr-estate.vercel.app` on merged `main` `f4bd542`: HTTP 200 on `/`, `/properties`, `/login`, `/register`, `/api/health`, `/api/properties`, a real property detail route, `/icon.png`, `/apple-icon.png`, `/opengraph-image.png`; `/api/properties` returns 9 public listings with no password fields; protected APIs return 401 and `/dashboard`, `/admin` redirect to `/login`; English/French/Arabic/Spanish metadata and RTL correct; footer contact `zakariaaadli@gmail.com`; Chromium production QA 53/53 (`discovery/release/captures/production-qa-results.json`, 18 captures). Vercel preview URLs are auth-protected and were not opened directly. A **critical** open finding (seeded demo accounts still active in production) is documented in the release report. |

**What is not verified:** production was checked read-only on 2026-12-25; no production content was edited and no admin settings or Vercel configuration were changed. The production database was not inspected directly: demo-account presence was tested through one sign-in attempt per seeded account and is documented in the release report. Automated E2E tests are HTTP-level; visual and DOM checks were done in headless Chromium only. Firefox, Safari/WebKit, Edge, screen readers, paid/field Core Web Vitals and real-device testing were not run; Lighthouse lab results and Lighthouse accessibility findings are in `discovery/release/PERFORMANCE-ACCESSIBILITY.md`.

### Security notes

- Passwords are hashed with Argon2id (see [Password hashing](#password-hashing) below); legacy bcrypt hashes are verified and transparently rehashed to Argon2id on the next successful login. Zod validates inputs; role checks run on server pages and API handlers.
- Login, registration, favorites and appointment endpoints are rate-limited in PostgreSQL (fails open on database errors by design).
- Security headers are set in `next.config.mjs`; the Content-Security-Policy is currently **report-only** (`Content-Security-Policy-Report-Only`) with `'unsafe-inline'` scripts/styles, so it observes but does not block. Enforcing it requires nonce/hash work in a staging deployment.
- The seed script creates local demo accounts with a shared password for **local development and disposable test databases only**; never run it against a public database. It now blocks `NODE_ENV=production` and every Vercel environment before any database access. The release check on 2026-12-25 confirmed that these demo accounts were still active on the production deployment, which is a **critical open owner action**. Deleting the seeded agent would cascade-delete its listings, so production account replacement must transfer property ownership first. Production demo-account removal and `AUTH_SECRET` rotation are tracked in [`discovery/security/SECURITY-REMEDIATION.md`](discovery/security/SECURITY-REMEDIATION.md), and the original finding is in [`discovery/release/FINAL-RELEASE-REPORT.md`](discovery/release/FINAL-RELEASE-REPORT.md).
- Known limitations and follow-ups are tracked in [`discovery/m7/FINAL-AUDIT.md`](discovery/m7/FINAL-AUDIT.md), [`discovery/m6/README.md`](discovery/m6/README.md) and [`discovery/m5/ISSUE-REVIEW.md`](discovery/m5/ISSUE-REVIEW.md).

#### Password hashing

This project uses **Argon2id** as the password hashing algorithm.

- **Algorithm**: Argon2id is the recommended modern password hashing algorithm. It defeats GPU cracking attacks through memory-hardening, ensures side-channel resistance, and provides configurable parameters for time cost, memory cost, and parallelism.
- **Parameters**: memory cost 19456 KiB, time cost 2 passes, parallelism 2. These values balance security with acceptable latency for login and registration flows. Parameters are defined in `src/lib/password.ts` and can be adjusted if latency requirements change.
- **Hash format**: `$argon2id$v=19$m=19456,t=2,p=1$<base64>salt<base64>` . Newly created hashes use this format.

- **Migration from legacy bcrypt**: Existing users who created accounts before this change have bcrypt hashes (starting with `$2a$`, `$2b$`, or `$2y$`). On their **next successful login**, the project automatically rehashes their password to Argon2id (via the `verifyPassword` function in `src/lib/password.ts`). This migration happens transparently — the user does not need to reset their password, and existing sessions remain valid.

- **Verification**: `verifyPassword(password, storedHash)` returns `{ valid, needsRehash }`. If `needsRehash` is true, the caller updates the stored hash with a freshly generated Argon2id hash.

- **Plaintext never stored**: Passwords are hashed before any database write. The project never stores, logs, or exposes plaintext passwords. Hashes are excluded from all API responses (see `select` clauses in API route handlers, e.g. `select: { id: true, name: true, email: true, avatar: true, phone: true, role: true }` to avoid leaking hashes).

- **Security configuration**: Argon2id parameters in `src/lib/password.ts`; migration strategy in `src/lib/auth.ts` (`authorize` callback). See `src/lib/password.ts` for the complete implementation details.
---

## Evolution reports

This 2026 product evolution was delivered as a stacked series of pull requests and merged into `main` in order (#5 → #6 → #7 → #8 → #9 → #10) with merge commits on 2026-12-25. Branch names are preserved. Release verification evidence is in [`discovery/release/`](discovery/release/).

| Phase | Branch | Pull request | Reports and evidence |
| --- | --- | --- | --- |
| 0 — Final verification | `evolution/phase-0-verification` | [#5](https://github.com/Zakariaa-Adli/ZKR-Estate/pull/5) | [`PHASE-0-VERIFICATION.md`](discovery/final-evolution/PHASE-0-VERIFICATION.md), `discovery/final-evolution/before/` |
| 1 — Language switcher | `evolution/phase-1-language-switcher` | [#6](https://github.com/Zakariaa-Adli/ZKR-Estate/pull/6) | `discovery/final-evolution/phase-1/` (captures + `language-switcher-checks.json`) |
| 2 — Hero & search redesign | `evolution/phase-2-hero-search-redesign` | [#7](https://github.com/Zakariaa-Adli/ZKR-Estate/pull/7) | `discovery/final-evolution/phase-2/` (captures + `hero-search-checks.json`) |
| 3 — Design research & visual QA | `evolution/phase-3-visual-qa` | [#8](https://github.com/Zakariaa-Adli/ZKR-Estate/pull/8) | [`DESIGN-RESEARCH.md`](discovery/evolution/DESIGN-RESEARCH.md), [`DESIGN-REVIEW.md`](discovery/evolution/DESIGN-REVIEW.md), [`VISUAL-QA.md`](discovery/evolution/VISUAL-QA.md), `discovery/final-evolution/phase-3/` |
| 4 — TypeScript migration & hardening | `evolution/phase-4-typescript-migration` | [#9](https://github.com/Zakariaa-Adli/ZKR-Estate/pull/9) | [`MIGRATION-INVENTORY.md`](discovery/typescript/MIGRATION-INVENTORY.md), [`MIGRATION-REPORT.md`](discovery/typescript/MIGRATION-REPORT.md) |
| 5 — Documentation | `evolution/phase-5-documentation` | [#10](https://github.com/Zakariaa-Adli/ZKR-Estate/pull/10) | [`FINAL-DOCUMENTATION-REPORT.md`](discovery/evolution/FINAL-DOCUMENTATION-REPORT.md) |

---

## Project structure

```text
ZKR-Estate/
├── .github/workflows/ci.yml     # typecheck, lint, unit, build, migration check, E2E
├── docs/
│   ├── architecture.svg         # architecture diagram used in this README
│   └── screenshots/             # optimized README product screenshots
├── discovery/                   # milestone QA reports, captures and design decisions
│   ├── evolution/               # design research, design review, visual QA, final documentation report
│   ├── final-evolution/         # phase 0 baseline and per-phase evidence (before/, phase-1..3/)
│   ├── typescript/              # TypeScript migration inventory and report
│   └── m0..m7/                  # historical milestone reports
├── e2e/                         # HTTP E2E suites (M0, M4)
├── prisma/
│   ├── migrations/              # committed SQL migrations
│   ├── schema.prisma
│   └── seed.ts
├── public/
│   ├── images/hero/             # hero background
│   ├── logo/                    # official ZKR monochrome logo
│   ├── properties/              # seed listing photos
│   └── screens/                 # legacy screen assets
├── src/
│   ├── app/                     # App Router: (main), (auth), dashboard, admin, api
│   ├── components/              # brand, home, layout, property, providers, search, ui, dashboard
│   ├── lib/                     # i18n, auth, authorization, validation, rate-limit, utils, prisma
│   └── types/
├── tests/                       # Vitest unit suites
├── LOCALIZATION.md              # locale rules and glossary
├── docker-compose.yml           # local PostgreSQL 16
└── package.json
```

---

## Contact

**Zakariaa Adli** — ZKR Estate

- Email: [zakariaaadli@gmail.com](mailto:zakariaaadli@gmail.com)
- GitHub: [github.com/Zakariaa-Adli](https://github.com/Zakariaa-Adli)
- Repository: [github.com/Zakariaa-Adli/ZKR-Estate](https://github.com/Zakariaa-Adli/ZKR-Estate)
- X (Twitter): [@zkr_ad](https://x.com/zkr_ad)
- WhatsApp: [+212 657-516301](https://wa.me/212657516301)

For project inquiries, use the email above. The public contact details shown in the app footer come from `CONTACT_EMAIL` in `src/lib/i18n.ts`.

## Ownership & license

© Zakariaa-Adli. All rights reserved. No open-source license is granted; this repository includes no license file.

Brand assets (`public/logo/`) belong to ZKR Estate and must not be replaced or altered without the owner's approval. Typography uses Google Fonts under the SIL Open Font License (Fraunces, Inter, Lalezar, IBM Plex Sans Arabic). Third-party skill references under `.agents/skills/` keep their own licenses (see `.agents/skills/ATTRIBUTION.md`).
