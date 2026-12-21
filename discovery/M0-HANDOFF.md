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

## M0 consolidated status

- Branch: `m0/stabilization`; `main` untouched at `0bbcb1f`.
- Commits: `bd1e34d` (discovery docs), `8f9e4a0` (M0.1), `3df9ce3` (M0.2),
  `7cd1fa2` (M0.3), plus the M0.4 commit.
- Security fixes: hash leak closed, appointment IDOR closed, admin appointment
  scope fixed, AGENT self-registration blocked, target existence checks added,
  image hosts allowlisted, security headers added, error logging added.
- Data fixes: My Properties scoped to owner, edit form fully prefilled, seed
  idempotent, admin help read-only, profile phone loads.
- Dependencies: Next 14.2.35, Auth.js v5 beta.32 (`@auth/core` 0.41.3),
  Prisma adapter 2.11.3, Zod 4.6.7, resolvers 5.9.2, react-hook-form 7.94.0.
- Known limitations / not done in M0:
  - Next 14.2.35 and its bundled postcss still have advisories fixed only in
    Next 16.5.3 (major upgrade, React 19). Needs an approved migration.
  - No CSP yet (needs testing with Next inline scripts).
  - No rate limiting on login/register/messages/appointments.
  - JWT name/avatar not refreshed after profile save until next sign-in.
  - Demo seed still uses `password123` for local demo only.
  - Production build is verified in CI (Linux) but not on the local Windows
    machine (SWC blocked by policy).
  - No live database test run (no PostgreSQL started locally).
- Recommended next step: merge `m0/stabilization` after CI passes, then start
  the frontend process required by the user: GitHub skill discovery, Figma
  mockups, approval, then M1 design-system foundation (no redesign before
  approval).
