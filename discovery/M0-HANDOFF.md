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
