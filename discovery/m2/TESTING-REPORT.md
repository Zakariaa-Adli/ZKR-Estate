# M2 — Testing Report

Date: 2026-12-23
Environment: Windows, Git Bash, Node/npm local toolchain, project root `ZKR-Estate`.
Database: **not configured** (`DATABASE_URL` missing; no local PostgreSQL per M0
handoff). `AUTH_SECRET` also missing locally.

## Commands and actual results

| Command | Exit | Actual result |
| --- | --- | --- |
| `npm run typecheck` | 0 | `tsc --noEmit` completes with no errors (run after every batch; final run after last edits). |
| `npm run lint` | 0 | `eslint .` — **9 problems, 0 errors, 9 warnings**. All warnings are `react-hooks/set-state-in-effect` (providers `locale-provider.tsx`, `theme-provider.tsx`; data-loading components such as favorites/appointments/messages/profile/properties/admin pages, `favorite-button.tsx`). No `no-img-element`, no unused vars, no missing keys. |
| `npm test` | 0 | Vitest: 3 files passed, **25/25 tests passed** (`tests/authorization.test.ts` 8, `tests/rate-limit.test.ts` 6, `tests/validations.test.ts` 11). |
| `npm run build` | 0 | `prisma generate && next build` — compiled successfully, TypeScript passed, 28 static/dynamic entries generated, 31 routes listed (all dynamic `ƒ`). |
| `npm run test:e2e` | not run | Requires PostgreSQL with seed data and a running server on `127.0.0.1:3000`. Not possible locally without `DATABASE_URL`. |

### Build note

A first `next build` passed. A later run failed at `prisma generate` with:

```
EPERM: operation not permitted, rename '...node_modules\.prisma\client\query_engine-windows.dll.node.tmpNNNNN' -> '...query_engine-windows.dll.node'
```

Cause: the background `next dev` server still held the Prisma query engine DLL on
Windows. After stopping that dev server, `npm run build` exited 0. This is a local
file-lock issue, not a code failure.

## Dev server smoke checks (FR and AR)

Started `npm run dev -- --hostname 127.0.0.1 --port 3123` against the app without a
database.

| Request | Result |
| --- | --- |
| `GET /` | 200; `<html lang="fr" dir="ltr">`; headline "Trouvez le bien qui vous ressemble, au Maroc."; logo `/logo/ZKR-Monochrome%20Black.jpg`; DB count error caught, page renders. |
| `GET /properties` | 200; DB error caught; error empty state "Impossible de charger les biens." with retry. |
| `GET /properties?city=Casablanca&status=FOR_SALE` | 200. |
| `GET /register` | 200; French copy and password toggle present. |
| `GET /properties/nonexistent-id` | 404 (property missing / DB unavailable). |
| `GET /dashboard` | 307 → `/login?callbackUrl=%2Fdashboard`. |
| `GET /admin` | 307 → `/login?callbackUrl=%2Fadmin`. |
| `GET /api/health` | 503 (expected: no database). |
| `GET /` with `Cookie: zkr-locale=ar` | `<html lang="ar" dir="rtl">`; Arabic headline; Arabic hero search labels. |
| `GET /properties` with `Cookie: zkr-locale=ar` | 200. |
| `GET /login` | 200 with "Bon retour sur ZKR Estate", "Afficher le mot de passe", "Se connecter", "Créer un compte". |

Expected server log noise without env: `[auth][error] MissingSecret` and
`PrismaClientInitializationError: DATABASE_URL`; no client-side runtime errors and
no React hydration warnings were observed in the browser console.

## Browser preview checks (Chromium via local preview)

- Homepage at 1440×900 and 390×844: rendered, screenshots inspected, no horizontal
  overflow (`documentElement.scrollWidth` 1432 at 1440; 382 at 390).
- `/login` at 1440×900: rendered, `scrollWidth` 1440, split layout, form and
  password-visibility button present.
- Language switch clicked in browser: `documentElement.lang` → `ar`, `dir` → `rtl`,
  cookie `zkr-locale=ar`, heading switches to Arabic; screenshot inspected.
- `/properties` in AR at 1440: RTL layout, filter sidebar, error state, no overflow.

## Not verified (and why)

- Live authentication, registration, favorites, messages, appointments, property
  CRUD, admin pages with real data, and the 25 existing E2E tests: need a seeded
  PostgreSQL database and `AUTH_SECRET`.
- Workspace shell and dashboard/admin screens in the browser: same reason
  (redirect to `/login`).
- Dark theme appearance, keyboard walkthrough of every dialog, screen-reader run,
  and 320px/768px browser screenshots: not performed; 320px relies on the same
  fluid layout and `min-w-0` patterns verified at 390px.
- CI on this branch: the existing workflow is not triggered by `m2/frontend-design`
  unless a PR is opened; no CI evidence available.

## E2E coverage to run once DB is available

```
# with .env DATABASE_URL + AUTH_SECRET and seeded DB
npm run db:push && npm run db:seed
npm run build
npm run start -- --port 3000   # or npm run dev
npm run test:e2e
```

The existing suite (`e2e/m0.e2e.test.ts`) asserts page status codes (200/307/404),
API permissions, rate limits, no password-hash leakage, and dynamic property titles
on `/properties` and `/properties/[id]`. The rewritten pages keep the same routes
and render property titles in server HTML, so these expectations remain valid on
inspection; they were not executed here.
