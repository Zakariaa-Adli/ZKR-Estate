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
  <a href="#screenshots--visual-evolution">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#tech-stack">Tech stack</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#quality--testing">Quality</a> ·
  <a href="#contact">Contact</a>
</p>

---

## Overview

**ZKR Estate** is a bilingual-ready, four-language real-estate product built around the *Atlantique Editorial* visual identity: editorial serif headings, a deep Atlantic-ink palette, Moroccan zellige and terracotta accents, and a fully right-to-left Arabic experience.

It ships as one Next.js application with:

- a public property discovery experience with search, filters, a gallery-rich detail page, favorites and appointment requests;
- role-based workspaces for **Users**, **Agents** and **Admins**;
- a Prisma/PostgreSQL data layer with migrations, seeding, validation and rate limiting;
- four languages — **English (default)**, **French**, **Arabic (RTL)** and **Spanish** — with localized formatting for prices, dates and numbers.

A **live demo** runs on Vercel at [zkr-estate.vercel.app](https://zkr-estate.vercel.app). It serves the English default with French, Arabic (RTL) and Spanish available from the language switch. Run the project locally with the steps below for a fresh seeded database.

---

## Screenshots & visual evolution

The images below are real captures from the repository's own history: the **Before** column comes from the original dark generic interface (`public/screens/`); the **After** column comes from the redesigned application (final M5/M6 build, English default, Lalezar Arabic display type).

### Homepage — Before / After (Desktop)

| Before | After |
| --- | --- |
| ![Old dark homepage with generic purple-blue gradient hero](docs/screenshots/before-home.jpg) | ![ZKR Estate homepage in the Atlantique Editorial style](docs/screenshots/after-home.jpg) |
| Before — generic dark hero with placeholder stats | After — editorial hero, real search, Fraunces headings |

### Property search — Before / After

| Before | After |
| --- | --- |
| ![Old properties grid in dark mode](docs/screenshots/before-properties.jpg) | ![Property search and filters in English](docs/screenshots/after-properties.jpg) |
| Before — dark cards, dollar prices, no working filters | After — filters, MAD pricing, property cards with specs |

### Authentication — Before / After

| Before | After — Sign in | After — Create account |
| --- | --- | --- |
| ![Old dark login screen](docs/screenshots/before-login.jpg) | ![New sign-in page with branded background](docs/screenshots/after-login.jpg) | ![New registration page](docs/screenshots/after-register.jpg) |
| Before | After — Sign in | After — Register |

### Dashboard — Before / After

| Before | After — User workspace |
| --- | --- |
| ![Old dark dashboard with gradient cards and placeholder charts](docs/screenshots/before-dashboard.jpg) | ![User dashboard with overview, stats and activity](docs/screenshots/after-dashboard-user.jpg) |
| Before — generic dark dashboard | After — role-aware workspace |

### Arabic typography — Before / After

| Before — Noto Naskh Arabic | After — Lalezar display headlines |
| --- | --- |
| ![Arabic homepage with Noto Naskh Arabic headings](docs/screenshots/before-arabic.jpg) | ![Arabic RTL homepage with Lalezar headlines](docs/screenshots/after-home-arabic.jpg) |
| Before — lighter Naskh headings | After — bold Lalezar display face, IBM Plex Sans Arabic body |

| Arabic RTL — Mobile (390 px) | Admin — Arabic RTL, Dark mode |
| --- | --- |
| <img src="docs/screenshots/after-home-arabic-mobile.jpg" alt="Arabic RTL homepage on mobile" width="320" /> | <img src="docs/screenshots/after-admin-arabic-dark.jpg" alt="Arabic admin overview in dark mode" width="560" /> |

### More of the product

| Property details | Agent workspace |
| --- | --- |
| ![Property detail page with gallery, facts and agent card](docs/screenshots/after-property-detail.jpg) | ![Agent dashboard listing management](docs/screenshots/after-dashboard-agent.jpg) |
| **Admin overview** | **Admin — RTL & Dark** |
| ![Admin overview with real metrics](docs/screenshots/after-admin.jpg) | ![Admin overview in Arabic, dark mode](docs/screenshots/after-admin-arabic-dark.jpg) |

| Homepage — Dark mode (Desktop) | Homepage — Mobile (390 px) |
| --- | --- |
| ![Homepage in dark mode](docs/screenshots/after-home-dark.jpg) | <img src="docs/screenshots/after-home-mobile.jpg" alt="Homepage on a 390 px mobile viewport" width="300" /> |

More QA evidence (M2–M5 captures, reports and visual reviews) is kept under [`discovery/`](discovery/).

---

## Features

### Public experience

- **Home** — editorial hero with quick search, featured selection, city links, platform capabilities and contact footer.
- **Property search** — filter by city, sale/rent status, property type, minimum bedrooms and bathrooms, price range and keyword; active filters appear as removable chips; results are server-rendered.
- **Property details** — image gallery, key facts (bedrooms, bathrooms, surface, type), description, published date, agent card with contact details, favorite toggle and viewing request.
- **Global search** — navbar search dialog with `Ctrl`/`Cmd + K`.
- **Authentication pages** — branded sign-in and registration.
- **Four languages** — English (default), Français, العربية and Español. Language choice persists and updates `<html lang dir>`, title, meta description, navigation and content.

### Accounts & roles

| Role | Workspace |
| --- | --- |
| **User** | Overview, profile, favorites, messages, appointments. |
| **Agent** | Everything above plus property management (create, edit, delete) and listing performance on the overview. |
| **Admin** | Platform overview, users, agents, all properties, messages, appointments, analytics, help and site settings. |

- Credentials authentication with Auth.js (NextAuth v5 beta), Prisma adapter and bcrypt password hashing.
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
| **Framework** | Next.js **16.5** (App Router, Server Components, Route Handlers, middleware), React **18.3**, TypeScript **5.5** (strict) |
| **Styling** | Tailwind CSS **3.4** with CSS custom-property design tokens, dark mode via `.dark` class, `next/font` self-hosted Google fonts |
| **Typography** | Fraunces (Latin display), Inter (Latin UI), Lalezar (Arabic display), IBM Plex Sans Arabic (Arabic UI) — all SIL OFL |
| **Backend** | Next.js Route Handlers under `src/app/api`, server actions for logout, Zod **4** validation, custom database-backed rate limiter |
| **Database** | PostgreSQL **16** with Prisma ORM **5.18** (migrations, seed script) |
| **Authentication** | Auth.js (NextAuth) **v5 beta** credentials provider, JWT sessions, bcryptjs |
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
- **Auth.js v5** runs credentials authentication with bcrypt and JWT sessions; role checks also run inside each page and route handler. **Zod** validates input and PostgreSQL-backed **rate limits** protect login, registration, messages, favorites and appointments.

**Key modules**

- `src/app/(main)/` — public pages: home, properties, property details.
- `src/app/(auth)/` — login and register with the split editorial branding layout.
- `src/app/dashboard/` — shared workspace for users, agents and admins.
- `src/app/admin/` — admin-only pages (overview, users, agents, properties, messages, appointments, analytics, help, settings).
- `src/app/api/` — REST route handlers for properties, favorites, appointments, messages, users, admin settings and health.
- `src/components/` — brand logo, layout (navbar/footer), search & filters, property cards/gallery/agent card, dashboard shell and UI primitives.
- `src/lib/` — i18n (`t(en, fr, ar, es)` translator, locale constants), formatting, labels, validation, auth, authorization, rate limits, Prisma client.
- `prisma/` — schema, SQL migrations and deterministic seed data (demo users, 9 properties).
- `tests/` & `e2e/` — Vitest unit tests and HTTP E2E tests.
- `discovery/` — milestone QA reports, before/after captures and design decisions.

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
npm run db:seed         # demo accounts + 9 sample properties
```

For a quick throwaway database, `npm run db:push` syncs the schema directly instead of running migrations.

**Local demo accounts** (created only by the seed script — never run this seed in production):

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

Verified on 2026-12-24 by the M7 independent audit of `main` at merge commit `3627cdd` (same tree as M6 head `d245553`); full evidence is in [`discovery/m7/FINAL-AUDIT.md`](discovery/m7/FINAL-AUDIT.md).

| Check | Result |
| --- | --- |
| `npm run typecheck` | Pass |
| `npm run lint` | 0 errors (9 pre-existing warnings) |
| `npm test` | 30/30 unit tests pass across 4 files (auth helpers, validations, rate limiting, four-language i18n coverage and formatting) |
| `npm run test:e2e` | 36/36 HTTP E2E tests pass across 2 files (M0 platform/auth + M4 product QA and locale checks) against local PostgreSQL 16 |
| `npm run build` | Pass (Next.js 16.5 production build) |
| `prisma validate`, `migrate status`, `migrate diff` | Schema valid; 3 migrations applied; no drift between migrations and schema |
| `npm audit` / `npm audit --omit=dev` | 0 vulnerabilities |
| GitHub Actions CI | **Success** for M6 PR #3 head `d245553` (run `51627333811`) and `main` push `3627cdd` (run `51627360336`): `verify` and `e2e` jobs both pass |
| Live production read-only smoke checks | `https://zkr-estate.vercel.app`: HTTP 200 on `/`, `/properties`, `/login`, `/register`; `/api/health` returns `{"status":"ok"}`; `/api/properties` lists 9 public listings; English default and Arabic `dir="rtl"` with Lalezar 400; favicon, Apple icon and Open Graph image return 200; footer shows `zakariaaadli@gmail.com` |
| Browser QA | Chromium at 1440, 768, 390 and 320 px; light/dark; EN/FR/AR/ES; public pages, auth, user/agent/admin workspaces, navigation, footer, empty, 404 and validation states; no horizontal overflow on the 52 checked page/locale/viewport combinations; Arabic RTL with Lalezar + IBM Plex Sans Arabic |

**What is not verified:** production was checked with read-only requests only; no authenticated production session, production write path, production database contents, admin settings or Vercel configuration was inspected or changed, and no production security or penetration audit was performed. Automated E2E tests are HTTP-level; visual and DOM checks were done in headless Chromium only. Safari, Firefox, Edge, screen readers, Lighthouse/Core Web Vitals and real-device testing were not run.

### Security notes

- Passwords are hashed with bcrypt; Zod validates inputs; role checks run on server pages and API handlers.
- Login, registration, favorites and appointment endpoints are rate-limited in PostgreSQL (fails open on database errors by design).
- Security headers are set in `next.config.mjs`; the Content-Security-Policy is currently **report-only** (`Content-Security-Policy-Report-Only`) with `'unsafe-inline'` scripts/styles, so it observes but does not block. Enforcing it requires nonce/hash work in a staging deployment.
- The seed script creates demo accounts with a shared password (`password123`) for **local development only**. Never run it against a public database. The live demo currently shows sample listings; the owner should confirm that no default demo accounts remain active on the deployment.
- Known limitations and follow-ups are tracked in [`discovery/m7/FINAL-AUDIT.md`](discovery/m7/FINAL-AUDIT.md), [`discovery/m6/README.md`](discovery/m6/README.md) and [`discovery/m5/ISSUE-REVIEW.md`](discovery/m5/ISSUE-REVIEW.md).

---

## Project structure

```text
ZKR-Estate/
├── .github/workflows/ci.yml     # typecheck, lint, unit, build, migration check, E2E
├── docs/
│   ├── architecture.svg         # architecture diagram used in this README
│   └── screenshots/             # optimized README before/after images
├── discovery/                   # milestone QA reports, captures and design decisions
├── e2e/                         # HTTP E2E suites (M0, M4)
├── prisma/
│   ├── migrations/              # committed SQL migrations
│   ├── schema.prisma
│   └── seed.ts
├── public/
│   ├── images/hero/             # hero background
│   ├── logo/                    # official ZKR monochrome logo
│   ├── properties/              # seed listing photos
│   └── screens/                 # original pre-redesign screenshots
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

© Zakariaa-Adli. All rights reserved. No open-source license file is included in this repository; the "MIT License" mention in earlier revisions of this README had no accompanying license file and is not granted here.

Brand assets (`public/logo/`) belong to ZKR Estate and must not be replaced or altered without the owner's approval. Typography uses Google Fonts under the SIL Open Font License (Fraunces, Inter, Lalezar, IBM Plex Sans Arabic). Third-party skill references under `.agents/skills/` keep their own licenses (see `.agents/skills/ATTRIBUTION.md`).
