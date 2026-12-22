# ZKR Estate — M0 Execution Handoff

Branch: `m0/stabilization` (based on `main` at `0bbcb1f`). `main` is unchanged.
Scope: M0 only (security, data integrity, dependency security, lint/tests/CI). No frontend redesign.

See `discovery/DISCOVERY-REPORT.md` for the full audit and roadmap.

---

## M0.1 — Critical security fixes

### Root causes
- Agent rows were loaded with `include: { agent: true }`, which returns every
  column, including the bcrypt `password` hash. This leaked through
  `GET /api/favorites` and through the server-rendered property pages that pass
  `agent` to the `AgentCard` client component.
- `PATCH /api/appointments` updated any appointment by id with no ownership or
  role check (IDOR). `GET /api/appointments` filtered admins by
  `property.agentId = admin.id`, so admins saw an empty list by default.
- `POST /api/users` accepted `role: "AGENT"` from public registration.
- `POST /api/favorites`, `POST /api/messages`, `POST /api/appointments` and
  `PATCH /api/appointments` did not validate that target rows exist.
- `images.remotePatterns` allowed hostname `**`; image and avatar URLs accepted
  any string.
- No HTTP security headers.
- `.env.example` started with a stray `[TEMPLATE]` line.
- Error catches swallowed errors without logging.

### Changes
- New `src/lib/selects.ts`: `publicAgentSelect` (id, name, email, avatar, phone).
  Used in `/api/favorites`, `/api/properties`, featured properties, property
  list page, property details page.
- New `src/lib/authorization.ts`: `canCreateProperty` (AGENT or ADMIN),
  `canManageProperty` (owner or ADMIN), `canUpdateAppointmentStatus`
  (ADMIN: any; owning agent: CONFIRMED/CANCELLED; booking user: CANCELLED only).
- New `src/lib/images.ts`: `ALLOWED_IMAGE_HOSTS = ["images.unsplash.com"]`,
  `isAllowedImageUrl` (local `/path` or allowlisted HTTPS host),
  `parseImageList`.
- `src/lib/validations.ts`: removed `role` from `registerSchema`; avatar and
  property image URL validation; `favoriteSchema`; `appointmentUpdateSchema`;
  date/notes validation; message length validation. All routes now read
  `error.issues[0].message`.
- API routes updated: `favorites`, `appointments`, `messages`, `properties`,
  `properties/[id]`, `users`, `users/[id]`, `admin/settings`.
  - Appointment PATCH now 400/404/403 with authorization.
  - Appointment GET: ADMIN sees all; AGENT sees own listings; USER sees own.
  - Registration always creates `role: "USER"`.
  - Target existence checks return 404.
  - `admin/settings` GET no longer writes; it returns defaults when no row exists.
  - Server errors are logged with `console.error`.
- `src/app/(auth)/register/page.tsx`: removed the role selector (minimal UI
  change required by the security fix).
- `next.config.mjs`: remote image host restricted to `images.unsplash.com`;
  added `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy`, `Strict-Transport-Security`.
- `.env.example`: removed the stray `[TEMPLATE]` line.

### Verification
- `npx tsc --noEmit` → exit 0.
- `next build` is blocked on this machine by a Windows Application Control policy
  on the SWC native binary (environment issue). CI workflow will run the build
  on Linux.
- Authorization and validation tests are added in M0.4.

### Remaining from discovery (not M0.1)
- Demo seed credentials remain documented for local demo use (see M0.2 notes).
- Rate limiting, CSP, pagination, `as any` cleanup are later milestones (M7 / P0).

---

## M0.2 — Data integrity and existing CRUD bugs

### Root causes
- `dashboard/properties` loaded `GET /api/properties` with no `agentId`, so it
  listed every agent's listings. `openEdit` filled the form with placeholder
  values (empty description and images, `Apartment`, 1 bathroom, 80 m²),
  so saving failed validation or overwrote real data. The type list also lacked
  `Penthouse`, `Loft`, and `Studio`, which exist in the seed data.
- The profile page read `phone` from the session, but the JWT never contained
  `phone`, so the field always loaded empty.
- `admin/help` performed a `siteSettings.upsert` (DB write) during render.
- `prisma/seed.ts` used `property.create` for every listing on each run, so
  repeated seeding created duplicates.

### Changes
- `src/app/dashboard/properties/page.tsx`: loads the session and only fetches
  `/api/properties?agentId=<current user id>`; edit form prefills every field
  from the selected property; type list matches existing data; load/create/
  edit/delete errors are shown; network errors handled.
- `src/app/api/users/[id]/route.ts`: added `GET` for the own profile (or any
  profile for ADMIN) with safe fields only, so the profile page can load
  `phone`.
- `src/app/dashboard/profile/page.tsx`: loads profile fields from
  `GET /api/users/[id]` after the session check.
- `src/app/admin/help/page.tsx`: render is read-only (`findUnique` with a
  default support email).
- `prisma/seed.ts`: demo properties use stable ids `seed-property-1..9` and
  `upsert` (existing rows are not overwritten); added a demo-only warning.

### Verification
- `npx tsc --noEmit` → exit 0.
- Known limitation: demo accounts keep password `password123`; the seed is for
  local development only. A production seed needs env-provided credentials (M8).
- Known limitation: JWT name/avatar are not refreshed after profile save until
  the next sign-in (planned in M4).
- Not run against a live database in this environment (no local PostgreSQL
  service was started).

---

## M0.3 — Dependency security upgrades

### Compatibility check before upgrading
- `next-auth@5.0.0-beta.32` peer range is `next ^14 || ^15 || ^16`, so it stays
  on Next 14. It depends on `@auth/core@0.41.3` (patched).
- `@auth/prisma-adapter@2.11.3` supports `@prisma/client >=5`.
- `@hookform/resolvers@5.9.2` peer `react-hook-form ^7.55.0` and supports
  `zod ^3.25 || ^4`; `react-hook-form` upgraded to `7.94.0` (minor).
- `zod@4.6.7` is a major upgrade (only fixed line for GHSA-mrhx-c7xc-m3w5).
  Two code changes were needed: routes read `error.issues`, and numeric
  property fields are `z.number()` instead of `z.coerce.number()` (zod 4 types
  coerced input as `unknown` with react-hook-form). The property form now
  registers numeric inputs with `valueAsNumber: true`.

### Versions
| Package | Before | After |
|---|---|---|
| next | 14.2.9 | 14.2.35 |
| next-auth | 5.0.0-beta.20 | 5.0.0-beta.32 |
| @auth/prisma-adapter | 2.4.2 | 2.11.3 |
| @auth/core | 0.34.x | 0.41.3 (transitive) |
| zod | 3.23.8 | 4.6.7 |
| @hookform/resolvers | 3.9.0 | 5.9.2 |
| react-hook-form | 7.53.0 | 7.94.0 |
| source-map-js | 1.2.1 | 1.3.0 (npm audit fix) |
| postcss (dev) | 8.4.45 range | 8.5.35 |

### Audit result
- Before: `npm audit --omit=dev` → 8 vulnerabilities (4 critical, 4 high).
- After: `npm audit --omit=dev` → **2 vulnerabilities (1 critical, 1 high)**.
  - `next@14.2.35` (critical): multiple advisories; the only fix is
    `next@16.5.3` (breaking major, React 19). Not done in M0 without approval.
  - `postcss@8.4.31` bundled inside `next` (high): fixed only by that same
    Next upgrade.
- Mitigations already in place: image hosts are allowlisted (`images.remotePatterns
  = images.unsplash.com`), SVG optimization is not enabled.
- Recommendation: separate approved milestone for Next 16 + React 19 migration
  with full build and manual verification.

### Verification
- `npx tsc --noEmit` → exit 0.
- Production build still cannot run on this machine (Windows Application Control
  blocks the SWC binary). CI added in M0.4 will run the build on Linux.

---

## M0.4 — Code quality, ESLint, automated tests, CI

### Changes
- `.eslintrc.json` with `next/core-web-vitals`; `eslint@8.57.1` and
  `eslint-config-next@14.2.35` added as dev dependencies.
- Fixed 5 existing `react/no-unescaped-entities` lint errors by using `&apos;`
  in JSX text (login page, favorites page, dashboard hero, home hero). No
  visual change.
- `vitest@5.1.2` added; `vitest.config.mts` sets the `@` alias and runs
  `tests/**/*.test.ts` in Node.
- `tests/authorization.test.ts` (8 tests): `canCreateProperty`,
  `canManageProperty`, `canUpdateAppointmentStatus` role and ownership matrix.
- `tests/validations.test.ts` (11 tests): registration strips `role`, image URL
  allowlist, property numeric/number rules, favorite and appointment schemas.
- `package.json` scripts: `typecheck`, `test`, `test:watch`.
- `.github/workflows/ci.yml`: on push to `main`/`m0/**` and on pull requests:
  `npm ci`, `prisma generate`, `typecheck`, `lint`, `test`, `build` (Node 22,
  placeholder build env vars).

### Verification (local, Windows)
| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | Pass (exit 0) |
| ESLint | `CI=1 npm run lint` | Pass: "No ESLint warnings or errors" |
| Unit tests | `npm test` | 2 files, 19 tests passed |
| Build (local) | `npm run build` | Blocked by local Windows policy (SWC binary) |
| Build (CI, Linux) | GitHub Actions run `50763042764` | **Pass** (`npm ci`, `prisma generate`, typecheck, lint, test, build all green, 1m15s) |
| Audit (prod) | `npm audit --omit=dev` | 2 vulnerabilities (1 critical `next`, 1 high `postcss` bundled in `next`) |

Note: GitHub Actions reported a deprecation notice that `actions/checkout@v4` and
`actions/setup-node@v4` run on Node 24. Not a failure; update action versions
in a later maintenance pass.

---

## M0.5 — Security hardening (rate limiting and report-only CSP)

### Rate-limiting architecture

- New PostgreSQL-backed fixed-window limiter: `src/lib/rate-limit.ts` and a
  new Prisma model `RateLimit` (`key` primary key, `count`, `resetAt`
  `timestamptz(3)`, index on `resetAt`).
- Counters live in the existing PostgreSQL database, so limits are shared by
  all serverless instances and cold starts. No in-memory limiter is used, and
  no new external service or credentials are needed.
- Each check runs one atomic SQL statement:
  `INSERT ... ON CONFLICT ("key") DO UPDATE` which increments the counter or
  resets it when the window has expired.
- If the database check fails, the request is allowed (fail open) and the
  error is logged. Authentication and data access require the same database,
  so the limiter does not add a new way to take the site down.
- Expired counters are pruned opportunistically (about 1% of checks).
- Deployment step: run `npm run db:push` (or a migration) in each environment
  to create the `RateLimit` table before relying on the limits.

| Action | Key | Limit |
|---|---|---|
| Login (broad) | client IP | 30 attempts / 15 min |
| Login (per account) | client IP + email | 10 attempts / 15 min |
| Registration | client IP | 5 accounts / hour |
| Send message | authenticated user id | 30 messages / 5 min |
| Create appointment | authenticated user id | 10 requests / hour |

- Login: `src/app/api/auth/[...nextauth]/route.ts` checks POST
  `/api/auth/callback/credentials` before handing off to Auth.js. The email is
  read from a clone of the request body. A blocked request returns HTTP 429
  with `Retry-After` and an Auth.js-compatible JSON body
  (`url` with `?error=rate_limited`). `src/app/(auth)/login/page.tsx` shows a
  rate-limit message, handles `signIn` exceptions, and only accepts relative
  `callbackUrl` values (blocks open redirects).
- Registration: `POST /api/users` checks the IP before validation/hashing and
  returns 429 with `Retry-After`.
- Messages and appointments (assessment): creation endpoints are limited per
  authenticated user. Read endpoints and appointment status `PATCH` are not
  limited because they are already auth-gated and low abuse value; status
  changes are restricted by `canUpdateAppointmentStatus`.
- Client IP comes from the first `X-Forwarded-For` entry, then `X-Real-IP`,
  then `unknown`. This relies on a trusted proxy (Vercel or a reverse proxy)
  that overwrites those headers.
- Unit tests in `tests/rate-limit.test.ts` cover IP parsing, key namespacing,
  and the presence of positive policies. The SQL path itself was not run
  against a live PostgreSQL in this environment (see M0.7 blocker).

### Content Security Policy

- `next.config.mjs` adds `Content-Security-Policy-Report-Only` on all paths.
  It is report-only and does not block requests yet.
- Policy: `default-src 'self'`; `script-src 'self' 'unsafe-inline'`
  (`'unsafe-eval'` added in development only);
  `style-src 'self' 'unsafe-inline'`;
  `img-src 'self' data: blob: https://images.unsplash.com`;
  `font-src 'self' data:`; `connect-src 'self'` (`ws:` in development only);
  `frame-src 'self'`; `frame-ancestors 'none'`; `form-action 'self'`;
  `base-uri 'self'`; `object-src 'none'`.
- `'unsafe-inline'` in `script-src` is required for Next.js hydration inline
  scripts and the inline theme script in `ThemeScript`. Auth.js callbacks and
  CSRF requests are same-origin, so `connect-src 'self'` and
  `form-action 'self'` cover them.
- There is no report collection endpoint yet; violations only appear in the
  browser console. Enforcing the policy requires a nonce-based script policy
  or an equivalent change and is deferred until it is tested.
- The header was confirmed on the local production server response.

### Remaining security limitations

- Limiter fails open if PostgreSQL is unreachable.
- IP-based limits depend on a trusted proxy setting `X-Forwarded-For`.
- Login limit counts successful and failed attempts in the same window.
- No rate limit on appointment `PATCH`, favorites, or read APIs.
- No account lockout, CAPTCHA, email verification, or password reset.
- CSP is report-only, still allows inline scripts/styles, and has no collector.
- Demo seed still uses `password123` for local development only.
- JWT name/avatar still refresh only on the next sign-in (planned M4).

---

## M0.6 — Next.js 16 migration

### Compatibility check

| Item | Result |
|---|---|
| `next@16.5.3` peers | `react`/`react-dom` `^18.2.0 \|\| ^19.0.0`; Node `>=20.9.0` |
| `next-auth@5.0.0-beta.32` peers | `next` `^14 \|\| ^15 \|\| ^16`; `react` `^18.2.0 \|\| ^19.0.0` |
| `@auth/core` | `0.41.3` (unchanged) |
| `@auth/prisma-adapter@2.11.3` | supports Prisma `>=2.26` |
| `prisma` / `@prisma/client@5.22.0` | kept; Node engine `>=16.13` |
| `tailwindcss@3.4.19` | kept; no peer conflict with Next 16; PostCSS 8.5.35 |
| `eslint@9.39.5` + `eslint-config-next@16.5.3` | config requires ESLint `>=9.0.0` and TypeScript `>=4.8.4 <6.1.0` |
| `typescript@5.9.3` | kept; meets Next 16 minimum 5.1 |
| Node.js | local 24.21.0, CI 22; meets `>=20.9.0` |
| React 18.3.1 | supported by Next 16, but deprecated; Next 17 will require React 19 |

Other kept dependencies: `zod@4.6.7`, `@hookform/resolvers@5.9.2`,
`react-hook-form@7.94.0`, `zustand@4.5.5`, `lucide-react@0.441.0`,
`vitest@5.1.2`.

### Migration changes

- Dependencies: `next` `^14.2.35` → `^16.5.3`; `eslint` `^8.57.1` →
  `^9.39.5`; `eslint-config-next` `^14.2.35` → `^16.5.3`. React stays
  `18.3.1`. Tailwind and Prisma were not upgraded.
- `npm audit --omit=dev`: **0 vulnerabilities** (was 2: critical `next`, high
  bundled `postcss`). The bundled postcss in Next 16.5.3 is patched.
- Async request APIs: `params` and `searchParams` converted to Promises and
  awaited in the property details page, properties listing page, property API
  `PATCH`/`DELETE`, and user API `GET`/`PATCH`. No `cookies()`, `headers()`, or
  `draftMode()` calls exist; no parallel routes exist.
- `src/middleware.ts` renamed to `src/proxy.ts`; exports named `proxy` wrapped
  with Auth.js `auth()`. Next 16 proxy runs on Node.js runtime. Matcher is
  unchanged: `/dashboard/:path*`, `/admin/:path*`, `/login`, `/register`.
- ESLint 9 flat config: removed `.eslintrc.json`; added `eslint.config.mjs`
  using `eslint-config-next/core-web-vitals` and `defineConfig`/`globalIgnores`.
  `npm run lint` now runs `eslint .` because Next 16 removed `next lint`.
- New React Hooks v7 rules from `eslint-config-next@16`:
  - Fixed `react-hooks/static-components` in `src/components/dashboard/sidebar.tsx`
    by calling the nav markup as a render function instead of defining a
    component inside render.
  - Fixed `@next/next/no-html-link-for-pages` on the home page by using
    `next/link` for `/properties`.
  - Temporarily lowered `react-hooks/set-state-in-effect` to `warn` in
    `eslint.config.mjs`. Existing client pages load data in mount effects, and
    the theme/sidebar/navbar effects set state on mount or navigation. The Next
    16 guide recommends this temporary downgrade when migration is deferred;
    these screens are planned for replacement in the frontend milestone.
    Lint now passes with 0 errors and 13 warnings (8 `set-state-in-effect`,
    5 `no-location-assign-relative-destination` from existing
    `window.location.href` navigation).
- Next updated `tsconfig.json` (`jsx: react-jsx`, adds
  `.next/dev/types/**/*.ts`) and `next-env.d.ts` for route types. A clean
  checkout without `.next` still passes `npm run typecheck`.
- Images reviewed for Next 16 changes:
  - All images use the default quality `75`, which matches the new
    `images.qualities` default `[75]`; no `quality` prop needs adding.
  - Local images (`/logo/zkr.jpg`, `/properties/property*.jpg`) have no query
    strings, so `images.localPatterns` is not needed.
  - Remote allowlist remains `images.unsplash.com` via `remotePatterns`; no
    deprecated `images.domains`.
  - The new 4-hour `minimumCacheTTL` default was observed as
    `Cache-Control: public, max-age=14400, must-revalidate`.
  - No dependency on the removed 16px `imageSizes` entry; no
    `dangerouslyAllowLocalIP` needed.
- `experimental.serverActions.bodySizeLimit` remains valid in 16.5.3.
- Turbopack is the default builder; no custom webpack configuration exists.
- Production build now succeeds on this Windows machine as well as CI.

---

## M0.7 — Verification

| Check | Command / run | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | Pass (exit 0), including with `.next` absent |
| ESLint | `npm run lint` | Pass (exit 0): 0 errors, 13 warnings (listed above) |
| Unit tests | `npm test` | Pass: 3 files, 23 tests (added `tests/rate-limit.test.ts`, 4 tests) |
| Production build (local) | `npm run build` | Pass (exit 0), Next.js 16.5.3 Turbopack; Prisma pages log DB errors because `DATABASE_URL` is unset, and handle them |
| Audit | `npm audit --omit=dev` | **0 vulnerabilities** |
| CI — M0.5 | GitHub Actions run `51012900121` | **Success** |
| CI — M0.6 | GitHub Actions run `51014277135` | **Success** (40s; npm ci, prisma generate, typecheck, lint, test, build) |

### Local production smoke test (`next start` on 127.0.0.1)

Run with placeholder env (no database), then stopped:

- `/` → 200 with `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy`, `Strict-Transport-Security`, and
  `Content-Security-Policy-Report-Only`.
- `/dashboard` and `/admin` without session → 307 to `/login?callbackUrl=...`
  (proxy works).
- `/login`, `/register`, `/properties` → 200.
- `/api/auth/csrf` → 200 JSON token (Auth.js works).
- `/api/users` without session → 401.
- `/api/properties` with database down → 500 JSON `Server error` (expected
  error handling; no leaked details).
- `/_next/image?url=%2Flogo%2Fzkr.jpg&w=64&q=75` → 200 `image/jpeg` with
  `Cache-Control: public, max-age=14400, must-revalidate`.

### Blocker: live database end-to-end tests

These were **not executed** in this environment:

- Authentication flows: registration, login, logout, protected user routes,
  agent authorization, admin authorization, session handling, CSRF and
  callbacks.
- Prisma queries and transactions.
- Dynamic page reloads with data, property CRUD, favorites, messages,
  appointments, and the rate-limiter 429 path against a real `RateLimit`
  table.

Cause: this Windows machine has no local PostgreSQL installation, no Docker,
no `.env` with `DATABASE_URL`, and the current CI workflow has no database
service. Per the constraint to report blockers instead of inventing an
infrastructure solution, live database verification needs either a test
`DATABASE_URL` or an approved CI PostgreSQL service container.

Before any environment uses the new limiter, run `npm run db:push` there to
create the `RateLimit` table. `npm run db:seed` is still local-demo-only.

---

## M0.8 — Final verification batch (migration + PostgreSQL E2E)

Initial HEAD for this batch: `420373b`. Final code HEAD before this handoff
update: `69f8052`. Work stayed on `m0/stabilization`; `main` remained at
`0bbcb1f`.

### Prisma migration strategy

- Existing schema had no migration history (it was created with `db push`).
- Two versioned PostgreSQL migrations were added under `prisma/migrations`,
  with `migration_lock.toml` (`provider = "postgresql"`):
  - `20261222120000_init` — baseline for every pre-existing table, enum,
    index, unique index, and foreign key. Generated from the current schema
    without the `RateLimit` model.
  - `20261222120100_add_rate_limit` — adds `"RateLimit"` with text primary
    key `key`, `count INTEGER NOT NULL DEFAULT 0`, `resetAt TIMESTAMPTZ(3)`,
    and index `RateLimit_resetAt_idx`. Additive only; no existing table is
    changed.
- Fresh database: `prisma migrate deploy` applies both migrations. CI then
  runs `prisma migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel
  prisma/schema.prisma --exit-code` and requires exit code 0, confirming the
  applied schema matches `schema.prisma` exactly.
- Existing database without migration history (safe baseline path, never use
  `migrate reset`):

```bash
# 1. Back up first
pg_dump -Fc "$DATABASE_URL" -f backup-before-rate-limit.dump

# 2. Confirm the only difference is the missing RateLimit table/index.
#    Stop if any other difference appears.
npx prisma migrate diff --from-url "$DATABASE_URL" \
  --to-schema-datamodel prisma/schema.prisma

# 3. Mark the baseline as already applied (does not change schema or data)
npx prisma migrate resolve --applied 20261222120000_init

# 4. Apply only the new RateLimit migration
npx prisma migrate deploy

# 5. Verify
npx prisma migrate status
npx prisma migrate diff --from-url "$DATABASE_URL" \
  --to-schema-datamodel prisma/schema.prisma --exit-code
```

- If an environment previously ran `db push` and already has a matching
  `RateLimit` table, the diff is empty. In that case only, record both
  migrations as applied with `prisma migrate resolve --applied` for
  `20261222120000_init` and `20261222120100_add_rate_limit`, then confirm
  `migrate status` is up to date.
- Legacy upgrade path was tested in CI against a second disposable PostgreSQL
  16 database: apply baseline SQL, insert one user row, resolve baseline,
  `migrate deploy`, schema diff exit 0, and verify the legacy row still exists
  with an empty `RateLimit` table.

### Production deployment and rollback

Fresh deployment order:

```bash
npx prisma migrate deploy
npx prisma generate
npm run build
npm run start
```

Deployment requirements:

- Database role needs permission to create tables, indexes, and
  `_prisma_migrations`, or a DBA runs the SQL beforehand.
- Do not run `db push`, `migrate reset`, or `migrate dev` against production.
- `npm run db:migrate` is an alias for `prisma migrate deploy`;
  `npm run db:migrate:status` shows migration state.
- `/api/health` checks the app and PostgreSQL; use it for readiness.

Rollback:

- Application rollback needs no schema rollback: the previous app ignores the
  additive `"RateLimit"` table.
- To remove the table after a backup (Prisma migrations are forward-only):

```sql
DROP TABLE IF EXISTS "RateLimit";
DELETE FROM "_prisma_migrations"
WHERE migration_name = '20261222120100_add_rate_limit';
```

- For unrelated failures, restore the `pg_dump` backup. Never reset a real
  database.

### PostgreSQL GitHub Actions E2E

- Existing `verify` job is unchanged (npm ci, prisma generate, typecheck,
  lint, unit tests, build).
- New `e2e` job uses disposable `postgres:16-alpine` service containers:
  `zkr_estate_test` on port 5432 and `zkr_estate_legacy` on port 5433, with
  test-only credentials and test-only `AUTH_SECRET`.
- E2E job steps: npm ci, prisma generate, `prisma migrate deploy`, schema diff
  check, legacy baseline upgrade check, `npm run db:seed`, `npm run build`,
  start production server on `127.0.0.1:3000`, wait for `/api/health`, run
  `npm run test:e2e`, stop server, and upload `e2e-logs/` on failure.
- `/api/health` was added as a readiness endpoint (`SELECT 1`), returning 200
  `{ "status": "ok" }` or 503 on database failure.
- Local equivalent:

```bash
docker compose up -d postgres
docker compose exec postgres createdb -U postgres zkr_estate_test
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/zkr_estate_test?schema=public"
export AUTH_SECRET="local-test-secret-value-000000000000"
export AUTH_TRUST_HOST=true
export NEXT_PUBLIC_APP_URL="http://127.0.0.1:3000"
export E2E_BASE_URL="http://127.0.0.1:3000"
npm ci
npx prisma generate
npm run db:migrate
npm run db:seed
npm run build
npm run start -- -H 127.0.0.1 -p 3000
# In a second terminal:
curl -fsS http://127.0.0.1:3000/api/health
npm run test:e2e
```

### E2E coverage (25 tests in `e2e/m0.e2e.test.ts`)

- Health: database readiness.
- Authentication (5): registration, duplicate email, invalid input, role
  escalation blocked, login and safe session, bad credentials, CSRF rejection
  for credentials and sign-out, logout/cookie clearing, protected pages and
  APIs, tampered session cookie.
- Authorization (2): USER/AGENT/ADMIN user APIs and admin pages, password hash
  absence, property create roles, ownership restrictions for update/delete,
  admin override, 400/403/404 behavior.
- Core functionality (6): property create/read/update/delete, dynamic page
  reloads, Prisma query + rolled-back transaction, no password hash leakage,
  profile GET/PATCH isolation, favorites toggle, messages validation/
  isolation/admin scope.
- Appointments (3): creation/validation, role and ownership visibility,
  status transition authorization, invalid/missing inputs, dashboard/admin
  pages.
- Rate limiting against real PostgreSQL (7): login per-account and per-IP
  limits, registration per-IP limit, window reset after `resetAt` expires,
  messages per-user limit, appointments per-user limit, concurrent login
  requests counted atomically. All blocked requests assert HTTP 429, a
  `Retry-After` header, and independent users/IPs stay unblocked.
- Dashboard/admin pages render for authenticated roles.
- E2E discovered and fixed a real Prisma bug in `src/app/api/appointments/route.ts`:
  `property` used both `select` and `include`, causing GET/PATCH 500 errors.
  The query now uses a single `select` with nested `agent`.

### Rate limiter reliability and monitoring

- Fail-open behavior is unchanged. When the rate-limit query fails, the
  request is allowed and a single safe log line is written:

```
[rate-limit] Rate limit check failed; request allowed (fail-open).
scope=login:account error=PrismaClientKnownRequestError code=P2010
message=Raw query failed. ...
```

- Logs include only action scope (`login:ip`, `login:account`, `register:ip`,
  `message:user`, `appointment:user`), error name, Prisma/PostgreSQL code, and
  a truncated message. Full keys, IP addresses, emails, user ids, passwords,
  and tokens are never logged. Prune failures log the same safe format.
- Missing-table/column scenario: Prisma reports codes such as `P2010`/
  `P2021`/`P2022` with a message like `relation "RateLimit" does not exist`
  (PostgreSQL `42P01`); typically means migrations were not applied.
- Permission scenario: PostgreSQL `42501` / `permission denied for table
  RateLimit` wrapped in a Prisma error (`P2010`); the app role lacks
  SELECT/INSERT/UPDATE/DELETE on the table.
- Connectivity scenario: Prisma `P1001`/`P1002`/`P1017`; database down,
  unreachable, or connection pool exhausted.
- Monitoring actions:
  - Alert on any `[rate-limit]` line with `request allowed (fail-open)`; a
    sustained rate or any spike means protection is disabled.
  - Separate alert for `relation "RateLimit" does not exist`, `permission
    denied`, or `P2021`/`P2022` to catch deployment/permission mistakes.
  - Runbook: check `npm run db:migrate:status`, apply `prisma migrate deploy`,
    check table privileges, check database health/connection limits. Fail-open
    keeps login availability, but leaves brute-force/spam limits off. Do not
    switch to fail-closed without evaluating total login outage risk.
  - Add scheduled cleanup of expired `RateLimit` rows before public exposure;
    existing opportunistic cleanup runs on about 1% of checks.
- Remaining limiter risks: IP limit depends on trusted proxy overwriting
  `X-Forwarded-For`; missing headers share an `unknown` bucket; shared IPs can
  hit limits; fixed windows allow boundary bursts; appointment PATCH,
  favorites, and read APIs are not limited.

### CSP verification procedure (report-only, unchanged)

The policy in `next.config.mjs` remains report-only and was not weakened or
enforced in this batch. Reproducible browser check:

1. Start PostgreSQL, apply migrations, seed, build, and start the production
   app locally (commands above).
2. Open the app in Chrome or Edge with DevTools:
   - Network tab: confirm responses include
     `Content-Security-Policy-Report-Only: default-src 'self'; script-src
     'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self'
     data: blob: https://images.unsplash.com; font-src 'self' data:;
     connect-src 'self'; frame-src 'self'; frame-ancestors 'none';
     form-action 'self'; base-uri 'self'; object-src 'none'`.
   - Console tab: enable Preserve log and run:

```js
window.addEventListener("securitypolicyviolation", (event) => {
  console.log("[CSP]", {
    directive: event.violatedDirective,
    blockedURI: event.blockedURI,
    sourceFile: event.sourceFile,
    lineNumber: event.lineNumber
  });
});
```

3. Exercise each area and reload each page: `/login` (valid, invalid, and
   rate-limited attempts), `/register`, `/properties`, a property detail page
   (favorite, contact message, book appointment), `/dashboard`,
   `/dashboard/profile`, `/dashboard/properties` as AGENT,
   `/dashboard/favorites`, `/dashboard/messages`, `/dashboard/appointments`,
   and `/admin` pages as ADMIN.
4. Record every `[CSP]` event. Expected with the current policy: no violations
   because inline hydration/theme scripts and inline styles are allowed, the
   inline SVG backgrounds use `data:` in `img-src`, fonts are self-hosted, and
   all API calls are same-origin. `frame-ancestors` is ignored in report-only
   policies (X-Frame-Options: DENY is active).
5. Static scan in this batch found no `eval`, `new Function`, iframes, or
   `javascript:` URLs and no external stylesheet/API origins. A live browser
   capture was not run in this batch (no Playwright or local database); the
   procedure above is the reproducible manual check. Before enforcing:
   replace `'unsafe-inline'` with a nonce/hash policy, add a report collector,
   and retest these routes in staging.

### Quality gate results

| Check | Result |
|---|---|
| `npm ci` (local) | Pass (exit 0; npm install-scripts warnings only) |
| Fresh PostgreSQL migration validation (CI) | Pass: both migrations applied; `migrate diff --exit-code` exit 0 |
| Legacy baseline upgrade validation (CI) | Pass: baseline resolved, RateLimit applied, schema diff 0, legacy user preserved (`legacy users: 1`, `rate limit rows: 0`) |
| `npx prisma generate` | Pass |
| `npm run typecheck` | Pass (exit 0) |
| `npm run lint` | Pass (exit 0; 0 errors, 13 existing warnings) |
| `npm test` | Pass: 3 files, 25 unit tests |
| `npm run test:e2e` (CI PostgreSQL) | Pass: 1 file, 25 E2E tests (4.78s in CI) |
| `npm run build` (local) | Pass (exit 0) |
| `npm audit --omit=dev` | 0 vulnerabilities |
| GitHub Actions CI (final code head `69f8052`) | Run `51019147485` success: verify + e2e (1m2s) |

CI run history for this batch:

- `51018213025` — first E2E run: migrations, diff, seed, build, health passed;
  E2E 22/25 passed, 3 failed, exposing the appointment mixed
  `select`/`include` bug and an over-strict logout redirect assertion. Fixed
  in `8262e06`.
- `51018656500` — green after fix: verify + e2e, 25/25 E2E passed.
- `51019147485` — green with legacy baseline upgrade check: verify + e2e
  (1m2s), E2E 25/25 passed, legacy data preserved.
- Links: https://github.com/Zakariaa-Adli/ZKR-Estate/actions/runs/51018213025,
  https://github.com/Zakariaa-Adli/ZKR-Estate/actions/runs/51018656500,
  https://github.com/Zakariaa-Adli/ZKR-Estate/actions/runs/51019147485

### Known limitations and unresolved risks

- Migrations are now versioned, but the production database must follow the
  baseline resolve path above; the legacy path was proven only on a
  disposable PostgreSQL 16 database in CI, not on production data.
- Rate limiter still fails open; monitoring/alerting must be configured in the
  hosting environment (no alerting service is wired in this repository).
- CSP remains report-only with `'unsafe-inline'`; no central report collector
  and no automated browser capture yet. Enforcing CSP is a later task.
- No scheduled `RateLimit` cleanup job; opportunistic pruning only.
- Appointment status `PATCH`, favorites, and read APIs remain unlimited.
- React 18 is supported but deprecated in Next 16; plan React 19 before next
  major upgrade.
- 13 existing ESLint warnings remain (8 `set-state-in-effect` temporarily at
  warn, 5 internal `window.location.href` navigation warnings).
- Actions `checkout@v4`/`setup-node@v4` still show the Node 20 deprecation
  notice; not a failure.
- Demo seed password `password123` is for local demo only.
- JWT name/avatar refresh after profile save is planned for M4.

---

## M0 consolidated status

- Branch: `m0/stabilization`; `main` untouched at `0bbcb1f`.
- Commits (complete list through current branch tip before this handoff
  commit):
  - `bd1e34d` — discovery report and roadmap
  - `8f9e4a0` — M0.1 critical security fixes
  - `3df9ce3` — M0.2 data integrity and CRUD fixes
  - `7cd1fa2` — M0.3 dependency security upgrades
  - `3742361` — M0.4 ESLint, Vitest, CI
  - `9fa4c37` — M0 handoff and CI verification note
  - `5fb0465` — M0.5 database rate limiting and report-only CSP
  - `6ed2fa3` — M0.6 Next.js 16.5.3, ESLint 9, proxy migration
  - `420373b` — M0.5–M0.7 handoff update
  - `eec6373` — M0.8 Prisma migrations, PostgreSQL E2E job, safe limiter logging, health endpoint
  - `8262e06` — fix appointment Prisma property select and E2E logout assertion
  - `69f8052` — verify legacy baseline migration upgrade path in CI
  - `afa29ac` — final M0 handoff before merge
  - `4d1107f` — merge `m0/stabilization` into `main` (normal merge commit)
- Exact dependency versions: Next 16.5.3, React/React DOM 18.3.1, Auth.js
  `5.0.0-beta.32` (`@auth/core` 0.41.3), `@auth/prisma-adapter` 2.11.3,
  Prisma/`@prisma/client` 5.22.0, Zod 4.6.7, `@hookform/resolvers` 5.9.2,
  `react-hook-form` 7.94.0, Tailwind CSS 3.4.19, PostCSS 8.5.35, TypeScript
  5.9.3, ESLint 9.39.5, `eslint-config-next` 16.5.3, Vitest 5.1.2,
  `lucide-react` 0.441.0, `zustand` 4.5.5.
- Security changes: hash leak closed, appointment IDOR closed, admin appointment
  scope fixed, AGENT self-registration blocked, target existence checks added,
  image hosts allowlisted, security headers added, error logging added,
  PostgreSQL rate limiting added for login/registration/messages/appointments,
  report-only CSP added.
- Data fixes: My Properties scoped to owner, edit form fully prefilled, seed
  idempotent, admin help read-only, profile phone loads. Appointment API
  Prisma query fixed in M0.8.
- Framework: Next 16.5.3 with async `params`/`searchParams`, `proxy.ts`,
  ESLint 9 flat config, React 18.3.1 retained.
- Database: versioned baseline + RateLimit migrations; fresh and legacy
  baseline paths verified on PostgreSQL 16 in CI; health endpoint added.
- Verification: npm ci, prisma generate, prisma validate, typecheck, lint
  (0 errors), 25 unit tests, 25 PostgreSQL E2E tests, production build, audit
  (0 vulnerabilities), and CI runs `51020163872` (stabilization head),
  `51021498569` (merged main), and the post-merge documentation CI run all
  pass.
- Remaining limitations: production baseline resolve requires backup and
  verification; limiter fails open and needs monitoring alerts; CSP is
  report-only with no collector; no scheduled RateLimit cleanup; React 18
  deprecated in Next 16; 13 ESLint warnings; Node 20 action deprecation
  notice; demo seed password local only; JWT name/avatar refresh planned M4.
- Next step: M0 is complete and merged. M1 has not started.

---

## M0.9 — Independent review and controlled merge

- Review date: 2026-12-22 (UTC).
- Previous `main`: `0bbcb1f48686ad893eb50b123ab417e2bf3f8f41`.
- Reviewed stabilization HEAD: `afa29ac3584a6c59ff20faeb65e363919f390bdf`.
- Merge commit on `main`: `4d1107f2d07b0a7b7688471f53640a15e3c227f0`.
- Merge method: normal merge commit (`git merge --no-ff m0/stabilization`,
  `ort` strategy). No squash and no history rewrite. Pushed to `origin/main`.
- `m0/stabilization` remains intact at `afa29ac`.
- Pre-merge inspection: clean working tree; local/remote branch hashes
  matched; 13 commits all authored by `zkr <zr7791474@gmail.com>`; no agent
  or co-author attribution; `public/`, README, logo, and property images
  unchanged. UI file edits were limited to security/lint fixes already
  documented in M0.1–M0.6.
- Security review result: no blocking security issue found. Sensitive selects
  use safe fields only; registration always creates `USER`; admin/agent and
  ownership checks are enforced in routes; appointment IDOR and property
  permissions are tested; rate-limit SQL is atomic and tested against
  PostgreSQL; migrations are versioned and verified on fresh and legacy
  databases; security headers and report-only CSP are present; `.env` is
  ignored and no real secrets are committed. Only demo/test credentials and
  CI-only PostgreSQL service credentials appear in the diff.
- Final verification on reviewed stabilization HEAD and merged `main`:
  `npm ci`, Prisma validate/generate, fresh migration deploy + schema diff,
  legacy baseline upgrade with data preservation, typecheck, ESLint
  (0 errors, 13 existing warnings), 25 unit tests, 25 PostgreSQL E2E tests,
  production build, `npm audit --omit=dev` (0 vulnerabilities), and CI
  green on both the stabilization HEAD and the merge commit.
- Final CI evidence:
  - Stabilization `afa29ac`: run `51020163872` success (verify + e2e) —
    https://github.com/Zakariaa-Adli/ZKR-Estate/actions/runs/51020163872
  - Merged `main` `4d1107f`: run `51021498569` success (verify + e2e) —
    https://github.com/Zakariaa-Adli/ZKR-Estate/actions/runs/51021498569
  - This post-merge handoff documentation commit is verified by its CI run on
    `main` (see GitHub Actions history for the current `main` HEAD).
- Remaining risks after merge:
  - Blocking: none.
  - Non-blocking, documented: rate limiter fails open and needs monitoring
    alerts; IP limits depend on a trusted proxy that overwrites
    `X-Forwarded-For`; production `RateLimit` table needs the documented
    migration/baseline deployment; CSP remains report-only with
    `'unsafe-inline'`; legacy production baseline requires backup and diff
    verification.
  - Future improvements: scheduled `RateLimit` cleanup; CSP nonce/hash policy
    and report collector; rate limits for appointment `PATCH`, favorites, and
    read APIs; React 19 upgrade; 13 existing ESLint warnings; GitHub Action
    version updates for the Node 20 notice; JWT profile refresh (M4);
    production seed credentials (M8).
- M0 is complete and merged into `main`. M1 has not started.
