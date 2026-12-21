# ZKR Estate — Discovery & Audit Report

Date: 2026-12-21
Scope: read-only audit of `https://github.com/Zakariaa-Adli/ZKR-Estate.git`
Repository state: branch `main`, HEAD `0bbcb1f` ("Ig"), working tree clean, 11 commits, no tags, single branch, no CI.
Local copy: `C:\Users\admin\Documents\ZKR-Estate` (fresh clone). No application code, dependencies, schema, env files, or existing docs were changed. Nothing was committed or pushed.

---

## 1. Executive summary

ZKR Estate is a small Next.js 14 (App Router) full-stack real estate demo: TypeScript, Prisma + PostgreSQL, Auth.js v5 beta (credentials), Tailwind CSS, Zustand, React Hook Form + Zod. About 6,300 lines of TS/TSX across ~66 source files, 9 API route files, 12 page routes, 28 components.

What works: login/register/logout, JWT sessions, role-based page protection, property list with server-side filtering, property detail with contact/booking/save actions, a user dashboard (overview, favorites, messages, appointments, profile), an admin area (overview, properties, users, agents, messages, appointments, analytics, settings, help), dark mode on the public site.

What does not work or is broken:
- Editing a property in the dashboard silently resets description/type/bathrooms/area/images and fails or destroys data.
- "My Properties" lists every agent's listings, not the current agent's.
- Favorites heart on cards is not interactive; gallery shows only the first image; several buttons are dead (notifications bell, "View all" activity, footer links).
- Appointment status PATCH has no ownership check: any logged-in user can confirm/cancel any appointment (IDOR).
- Password hashes leak: `/api/favorites` returns `property.agent` with the full user row including `password`, and server pages pass the full agent object (with hash) into a client component.
- No ESLint config, no tests, no CI. `tsc --noEmit` passes. `next build` could not run on this machine because a Windows Application Control policy blocks the native Next SWC binary (environment issue, not proven code issue).
- `npm audit` reports 8 vulnerabilities (4 high, 4 critical), including Next.js 14.2.9 authorization bypass and `@auth/core` critical advisory.
- Product is generic English/USD ("New York" placeholder, `$` prices, fake 10K+/8K+/500+ stats, fake trend percentages). No Moroccan market localization, no Arabic/French, no MAD.

Visual direction today is the opposite of the requested premium direction: glassmorphism search bar, layered gradient hero with blur blobs and gradient text, dark-only dashboard/admin with indigo/pink gradient icons and permanent ambient glow. Two inconsistent visual systems coexist.

Verdict: good learning/demo scaffold, not production-grade. Stabilize security and data bugs first (M0), then rebuild the design system and frontend (M1–M2), then deepen discovery and dashboards (M3–M6).

---

## 2. Existing architecture and technology stack

| Layer | Implementation | Notes |
|---|---|---|
| Framework | Next.js 14.2.9 (App Router, RSC) | Pinned exact; RSC + route handlers; one server action (`src/actions/logout.ts`) |
| UI | React 18.3.1, Tailwind 3.4, lucide-react, own `components/ui/*` | No component library; custom primitives |
| State | Zustand 4.5 (`src/store/useFilterStore.ts`) | In-memory search filters, not synced with URL |
| Forms | react-hook-form 7.53 + Zod 3.23 (`src/lib/validations.ts`) | Validation shared client/server |
| Auth | next-auth 5.0.0-beta.20, @auth/prisma-adapter, bcryptjs | Credentials only, JWT strategy 24h, role claim in JWT |
| Data | Prisma 5.18 (resolved 5.22), PostgreSQL (`docker-compose.yml` postgres:16) | `prisma db push` + `tsx prisma/seed.ts`; no migrations folder |
| Styling | Tailwind + CSS variables in `globals.css` (HSL tokens) + brand/accent scales | Custom theme, Inter + Fraunces via next/font |
| Payments/maps/email/uploads | None | Images are remote URLs typed into a text field |

Folder layout: `src/app` (route groups `(auth)`, `(main)`, plus `dashboard`, `admin`, `api`), `src/components` (`ui`, `layout`, `home`, `property`, `search`, `dashboard`, `providers`), `src/lib` (auth, prisma, validations, utils), `src/store`, `src/types`, `prisma/`, `public/`.

Data model (`prisma/schema.prisma`):
- `User` (id, name, email unique, password, avatar?, role VISITOR|USER|AGENT|ADMIN, phone?, createdAt, updatedAt) with relations to properties, favorites, messages, appointments, NextAuth Account/Session.
- `Property` (id, title, description, price Float, city String, type String, bedrooms, bathrooms, area Int, images String[], status FOR_SALE|FOR_RENT|SOLD|RENTED, featured Bool, agentId → User cascade, timestamps).
- `Favorite` (unique userId+propertyId), `Message` (content, senderId, receiverId, read Boolean default false, createdAt), `Appointment` (date, notes?, status PENDING|CONFIRMED|CANCELLED, userId, propertyId, createdAt).
- `SiteSettings` singleton (siteName, supportEmail, maintenanceMode, updatedAt) added for admin settings.
- NextAuth `Account`, `Session` models exist although session strategy is JWT (unused for sessions).

API surface (route handlers only, no server actions for CRUD):
- `GET/POST /api/users`, `PATCH /api/users/[id]`
- `GET/POST /api/properties`, `PATCH/DELETE /api/properties/[id]`
- `GET/POST /api/favorites`
- `GET/POST/PATCH /api/appointments`
- `GET/POST /api/messages`
- `GET/PATCH /api/admin/settings`
- `GET/POST /api/auth/[...nextauth]`

No API for single-property GET, no pagination, no message read updates, no role update, no user delete.

---

## 3. Existing feature inventory and status

### Public
| Feature | Where | Status |
|---|---|---|
| Home page: hero, search bar, stats cards, featured properties, CTA | `(main)/page.tsx`, `components/home/*`, `property/featured-properties.tsx` | Works, but stats are invented numbers in code; CTA only for logged-in users |
| Global search modal (Ctrl/Cmd+K) | `layout/navbar.tsx` | Works, routes to `/properties?q=` |
| Navbar with Buy/Rent links, theme toggle, auth menu, mobile drawer | `layout/navbar.tsx` | Works; notification bell is decorative (no action) |
| Footer | `layout/footer.tsx` | Links "About us/Agents/Contact" all point to `/`; address is fictional US placeholder |
| Property listing | `(main)/properties/page.tsx` | Server-side filter works for city, status, type, bedrooms≥, bathrooms≥, min/max price, q (title/city/type/description). No sort, no pagination, no result count cap |
| Search panel | `search/search-section.tsx` | City, status, bedrooms, bathrooms only. Price and type filters exist in backend and Zustand store but have no UI. Filters are not read back from URL on load |
| Property cards | `property/property-card.tsx` | Works visually; cards only show `images[0]`; heart button inside a `<Link>` has no handler (invalid interactive nesting) |
| Property details | `(main)/properties/[id]/page.tsx` | Works. Gallery shows only first image; shows all details, price, agent card |
| Contact agent (message) | `property/agent-card.tsx` | Works, requires login (redirects to /login, losing return path); no error feedback |
| Book viewing (appointment) | `property/agent-card.tsx` | Works; datetime has no minimum/validation; no error feedback |
| Save property (favorite toggle) | `property/agent-card.tsx` | Works on details page only |
| Dark mode toggle | `providers/theme-provider.tsx` | Works on public/auth pages; dashboard/admin are hard-coded dark |
| Login / Register | `(auth)/login`, `(auth)/register` | Works; register lets anyone pick the AGENT role |

### Dashboard (any logged-in user)
| Area | File | Status |
|---|---|---|
| Shell with sidebar, markdown "Pro Workspace" dark theme | `dashboard/layout.tsx`, `components/dashboard/sidebar.tsx` | Works; admin links appear in sidebar for admins |
| Overview | `dashboard/page.tsx` | Real counts (properties for agents, favorites, messages, appointments), 30-day SVG charts, activity feed, quick actions, account card. Trends (+12/+5/+24/+8%) and "Profile Completion 85%" and "Member since 2024" are hard-coded fake |
| Favorites | `dashboard/favorites/page.tsx` | Lists saved properties; heart not toggleable from card |
| Messages | `dashboard/messages/page.tsx` | Basic conversation list + thread + reply. No unread state (`read` column never updated), no polling, no new conversation, input has no label |
| Appointments | `dashboard/appointments/page.tsx` | List; agents/admins can Confirm/Decline pending. Users cannot cancel their own |
| Profile | `dashboard/profile/page.tsx` | Name/phone/avatar URL update works; phone is never returned by the session so it always loads empty; JWT name/avatar not refreshed until re-login |
| My Properties | `dashboard/properties/page.tsx` | Agent CRUD modal. Loads ALL properties instead of only the current agent's; edit form is not prefilled (description hard-coded ""), so saving fails validation or overwrites fields; uses `window.confirm`; errors unhandled |

### Admin (role ADMIN only)
| Area | File | Status |
|---|---|---|
| Overview | `admin/page.tsx` | Real counts + 30-day charts + activity. Works |
| Properties | `admin/properties/page.tsx` | Client-side search, status filter, sort, delete with ConfirmDialog + toast. Works; no edit/feature toggle; loads whole list |
| Users | `admin/users/page.tsx` | List, search, role filter. No role change or delete, although `admin/help` FAQ claims admins can adjust roles |
| Agents | `admin/agents/page.tsx` | Server-rendered agent cards with listing counts. Works |
| Messages | `admin/messages/page.tsx` | Read-only oversight of all messages (`scope=all`). Works |
| Appointments | `admin/appointments/page.tsx` | All appointments, confirm/decline with toast. Works |
| Analytics | `admin/analytics/page.tsx` | Signups/listings 30d, properties by status, top cities. Works |
| Settings | `admin/settings/page.tsx` | Saves siteName/supportEmail/maintenanceMode. "Maintenance mode" is never enforced anywhere; siteName/supportEmail only used on the admin help page |
| Help | `admin/help/page.tsx` | FAQ + support email. Performs a DB write (settings upsert) on render |

### Missing / duplicated
- Missing: public agent/agency pages, about/contact pages, property submission for non-agents, pagination/sorting, maps, comparison, notifications, password reset/email verification, role management, property verification, multi-language, MAD currency, image uploads, proper SEO metadata per page, 404/error/loading boundaries.
- Duplicated: agent ownership/permission logic repeated inline in every route; chart-data helper duplicated in `dashboard/page.tsx`, `admin/page.tsx`, `admin/analytics/page.tsx`; badge/status maps duplicated in property card, details page, admin pages; logout exists both as `actions/logout.ts` (unused) and `signOut` calls in navbar/sidebar.

---

## 4. Current UI/UX assessment

Strengths: clean spacing on public pages, good use of Next/Image on cards, sensible typographic pairing (Inter + Fraunces), responsive grids, icons are consistent (lucide), dark mode on public site, keyboard search palette.

Weaknesses:
- Two conflicting visual systems: public pages are light with brand orange; dashboard/admin are permanently dark (`bg-[#09090B]`) with indigo/pink/emerald gradient icons, `backdrop-blur` cards and ambient blur blobs. The aesthetic is exactly the "AI-generated" look to avoid.
- Hero: four stacked overlays (radial gradients, blur blobs, sheen), gradient headline, pill badge with pulsing dot, glassmorphic search bar. Text claims "Over 10,000+ properties" when the seed has 9.
- Copy and data are not localized: `formatPrice` uses `en-US` + USD; search placeholder says "New York"; footer says "123 Real Estate Blvd"; phone formatting US; no Arabic/French.
- Search: missing price range and property type controls that the backend supports; filters vanish from controls on reload and do not map to URL params; no sort or pagination.
- Cards: heart button not functional, "Featured" always shown on all seed rows, only one image, no agent/agency cue, no location beyond city.
- Forms: labels are not associated with inputs (`id`/`htmlFor` never wired when used with `register`), errors have no `aria-invalid`/`aria-describedby`, modal has no `role="dialog"`, `aria-modal`, Escape handling or focus trap, icons-only buttons in modals/tables lack labels, animations do not respect `prefers-reduced-motion`.
- States: only `Empty` component; no skeletons on public pages, no error boundaries, no toast on dashboard property CRUD or favorite failure, several swallowed errors.
- Mobile: workable, but the dashboard uses a floating FAB and both a navbar and a drawer; property gallery is a single aspect-video image with no swipe/fullscreen.
- Images: `public/properties` is 19 MB for 9 JPEGs, hero background 3.7 MB served via CSS (not `next/image`), so no optimization on LCP element.

---

## 5. Technical and security audit

### Critical / high
1. **Password hash exposure** — `GET /api/favorites` does `property: { include: { agent: true } }`, returning the agent row including `password` (bcrypt hash). Public server pages also do `include: { agent: true }` and pass the full agent object into client component `AgentCard` (`property-card`, details page, `featured-properties`), serializing the hash into the RSC payload. Fix: always `select` safe fields (id, name, email, avatar, phone).
2. **Broken access control on appointments** — `PATCH /api/appointments` updates status by id with no check that the caller is the owning agent, the booking user, or an admin. Any authenticated user can confirm/cancel any appointment.
3. **Appointment scope leak for admins** — `GET /api/appointments` for ADMIN without `scope=all` filters by `property.agentId = admin.id`, which is usually empty. Minor logic bug.
4. **Dependency vulnerabilities** — `npm audit --omit=dev`: 8 issues (4 high, 4 critical). Next 14.2.9 advisory `GHSA-7gfc-8cq8-jh5f` (authorization bypass), `@auth/core <=0.41.2` critical, postcss/source-map-js high, zod <4.6.6 high, nanoid high. Next.js 14 is end-of-life for security support; requires major upgrade path.
5. **Privilege self-assignment** — `POST /api/users` accepts `role: "AGENT"` from public registration. Anyone can become an agent and create listings. Also Admin cannot create listings (POST requires role === "AGENT" exactly).
6. **Unrestricted remote images** — `next.config.mjs` sets `images.remotePatterns` hostname `"**"` and property `images` accepts any string; the image optimizer can be pointed at arbitrary hosts (abuse/SSRF surface). No image URL validation beyond min length.
7. **Seed credentials** — README documents default accounts with `password123`, and the seed re-inserts properties on every run (duplicates).

### Medium
- `Float` used for currency (`price`) — precision risk; should be `Decimal` or integer centimes. No currency field.
- Missing database indexes on filter columns (`city`, `status`, `type`, `price`, `bedrooms`, `bathrooms`, `createdAt`) and on `Message(createdAt)`; searches use case-insensitive `contains` (ILIKE '%…%') over title/description/city/type, which will not scale. No pagination on any list endpoint (`/api/properties`, `/api/favorites`, messages, users) — unbounded reads.
- No body validation on `/api/favorites` POST (`propertyId` only truthiness; nonexistent id → 500), `/api/messages` POST (receiver existence unchecked → 500), `PATCH /api/appointments` (id existence unchecked → 500). Catch blocks swallow errors and return generic 500 without logging.
- Property edit PATCH requires the full schema, and the dashboard edit form sends placeholder values (description `""`, type "Apartment", bathrooms 1, area 80, images `""`) → validation error "Description must be at least 20 characters" or silent data loss if schema loosened. `featured` cannot be set through the API.
- No rate limiting on login/register/messages/appointments; password minimum is 6 chars; no email verification, password reset, or account lockout.
- Session JWT holds name/avatar/role at sign-in; profile edits do not refresh the token. Role changes would not take effect until re-login (documented in help, acceptable, but worth noting).
- No security headers (CSP, HSTS, X-Frame-Options, Referrer-Policy) in `next.config.mjs`.
- `SiteSettings` upsert executes on render of `/admin/help` (write during GET).
- `AUTH_SECRET`/`DATABASE_URL` only in `.env.example` (good: `.env` gitignored, no secrets committed). `.env.example` starts with a stray `[TEMPLATE]` line that would break dotenv parsing if copied verbatim.
- `as any` used 29 times; `(session.user as any)` 22 times — session type not augmented, weakening type safety.
- No middleware protection for API routes (page protection only in `middleware.ts`; admin layout double-checks role, good).
- `next-auth` is a beta release; `@auth/prisma-adapter` with JWT strategy makes Account/Session tables unused.

### Low / code quality
- Duplicate chart helper and status maps; `actions/logout.ts` unused.
- Client pages fetch session via `/api/auth/session` and refetch full lists after every mutation instead of optimistic updates.
- `dashboard/properties` uses native `confirm()` while admin uses ConfirmDialog; inconsistent feedback.
- `useFilterStore` is global module state shared across hero and page search forms; not synced with query string.
- `seed.ts` creates duplicate properties on repeated runs.
- README has placeholder live links (`<LINK>`), claims features that are not implemented (e.g., "Advanced search and filtering", "Role-based access control" partially, "Accessibility: ARIA-ready components").

---

## 6. Performance, SEO, quality, tests (baseline results)

Checks executed in the clone with `npm ci` (lockfile install only):

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | **Pass** (exit 0, no errors) |
| Lint | `CI=1 npx next lint` | **Could not run**: no ESLint config or `eslint` dependency exists; Next prompts to create one (exit 1) |
| Production build | `DATABASE_URL=… AUTH_SECRET=… npm run build` | **Failed in environment**: `prisma generate` succeeded; `next build` aborted because `@next/swc-win32-x64-msvc` native binary was blocked by a Windows Application Control policy ("Failed to load SWC binary"). Not a proven code failure; build was not verified |
| Unit/integration/e2e tests | — | **None exist** (no test runner, no test files, no scripts) |
| CI workflows | `.github` | **None** |
| Deployment config | `vercel.json`, `Dockerfile` | **None** (README suggests Vercel/Railway/Supabase and mentions a Vercel Prisma fix commit) |
| Dependency audit | `npm audit --omit=dev` | **8 vulnerabilities: 4 high, 4 critical** |

Performance concerns: 19 MB of property JPEGs and 3.7 MB hero CSS background; no pagination; unbounded `findMany` with relations; ILIKE scans; client-side filtering after loading all rows in admin pages; session refetch after mutations; no caching/revalidation (`revalidate`) or Suspense streaming boundaries; dashboard overview issues 8 parallel queries but only fetches 50 recent rows each (acceptable for small data).

SEO: only root `metadata` (title/description). No per-page titles/descriptions, no Open Graph/Twitter images, no canonical URLs, no `sitemap.ts`/`robots.ts`, no JSON-LD (`RealEstateListing`, `Organization`, `BreadcrumbList`), property pages are dynamic server components without `generateMetadata`; no `lang` switching (`<html lang="en">` hard-coded), no `hreflang`.

Accessibility: see section 4 (labels, dialog semantics, focus management, reduced motion, icon-button names, nested interactive elements, low-contrast zinc-500-on-near-black dashboard text). No skip link.

Maintainability: small enough to work with; no shared API response types (`src/types/index.ts` only covers Property/User); status maps and chart helpers duplicated; no error/loading/not-found files in `app/`; no architecture docs beyond README.

---

## 7. Competitive patterns worth adopting (Moroccan market)

From Zillow / Airbnb / Rightmove / Property Finder — patterns, not visuals:
- **Search-first discovery**: one prominent location + price + type search, URL-driven filters, result count, sort control, saved searches; map toggle on results (optional).
- **Photo-led cards**: large cover image, swipeable gallery on mobile, price in local currency, beds/baths/area/type, verification badge, save heart wired to state.
- **Trust**: verified agent/agency badges, "listed by", response rate, member since, report listing, clear fee/rent period labels, publication date and update date.
- **Detail page**: gallery with thumbnails/fullscreen, key facts grid, description, location section (map/neighborhood), amenities, agent/agency card with WhatsApp/call/email, similar properties, booking flow with confirmation.
- **Airbnb-style booking**: date/time picker with clear confirmation state and appointment timeline.
- **Dashboards**: clear listing status workflow (draft → pending review → live → sold/rented), performance per listing (views, saves, inquiries), message inbox with unread counts.

Moroccan market specifics:
- Currency **MAD** (`Intl.NumberFormat("fr-MA", { currency: "MAD" })`), rent shown as `DH/mois`; area in `m²`.
- Cities: Casablanca, Rabat, Marrakech, Tanger, Agadir, Fès, Meknès, Oujda, Kénitra, Tétouan. Neighborhoods: Anfa, Maarif, Gauthier, Bourgogne, Hay Riad, Agdal, Souissi, Gueliz, Hivernage, Marina, Malabata, Founty.
- Property types: Appartement, Villa, Riad, Maison, Studio, Bureau, Commercial, Terrain; add `RIAD` and neighborhood field.
- Languages: **French and Arabic (RTL)** first, English optional. Locale switcher, translated routes/messages.
- Contact: WhatsApp is the primary channel in Morocco — add a WhatsApp CTA with prefilled message.
- Agencies: many listings come from agencies; model `Agency` (name, logo, city, verified, description) and link agents to an agency.
- Local listing requirements: title, type, transaction (vente/location), city + neighborhood, price + currency, surface, rooms, photos, description, contact; seller/buyer roles; optional "mandat" / exclusivity and verification documents (kept simple: verification status only).

Essential features vs optional:
- Essential: MAD + locale formatting, FR/AR (RTL) UI, URL-driven search with filters + sort + pagination, functional favorites, complete gallery, agent/agency profiles, property submission for agents with status/moderation, role + listing management, verified badges, appointment & message inbox with unread state, per-page SEO, auth hardening.
- Optional later: map search (MapLibre/Leaflet + OpenStreetMap), saved searches with alerts, property comparison, price history, mortgage/rental yield calculator, analytics dashboards, email/WhatsApp notifications, reviews, multi-image uploads (object storage).

---

## 8. Recommended new UI/UX direction

Goal: premium, editorial, calm, trustworthy — the opposite of the current glass/gradient/glow look.

**Identity**: "Modern Moroccan estate atelier". Keep the existing brand orange as a refined terracotta accent but drop the neon/indigo gradients and glass. Core palette: warm paper `#FAF8F4` (page), pure white (cards), ink `#161616` (text), stone neutrals for secondary text/borders, deep forest/olive or the existing navy `#0F4C81` as the secondary trust color, terracotta `#C65A1E` as the single accent (CTA, price highlights), success/amber/red reserved for statuses. Dark mode is a true token-based theme, not a different product.

**Typography**: Fraunces (display, restrained weights) for headlines and prices; Inter for UI/body; consistent type scale and tighter tracking on display; no gradient text.

**Layout**: generous whitespace, 12-column grid, max-width containers, 8-point spacing rhythm, clear section separation without background-color banding everywhere. Radius scale: 8px controls, 12–16px cards, 24px hero media. Borders hairline `#E9E4DA`, shadows subtle and single-layer.

**Hero**: full-bleed real photography (optimized via `next/image`) with a solid dark scrim on the left, editorial headline left-aligned, single primary CTA ("Explorer les biens" / "Browse homes"), and a plain white search card overlapping the hero edge — no blur blobs, no gradient sheen, no pulsing pill, no fake counters. Trust row with real values (e.g., "9 listings · 1 verified agent") or omitted.

**Property cards**: 4:3 cover, one image, status pill in solid colors, save button wired to favorites, price in MAD first, city + neighborhood, beds/baths/m² as a compact spec row, agent mini-row. Hover: slight image zoom only.

**Search**: white elevated panel; location, transaction (Buy/Rent), type, bedrooms, price min/max; "More filters" sheet on mobile; results as URL state (`searchParams`) so back/forward and sharing work; sticky compact filter bar on results page with sort and result count; desktop: split list/map later.

**Property details**: gallery grid (1 large + thumbs), facts strip, description, amenities, neighborhood note, sticky sidebar with price, agent/agency card, WhatsApp + message + booking, mobile sticky bottom bar with price and primary CTA, similar listings.

**Dashboards**: switch to a light workspace (optional dark), sidebar with clear grouping, page header with title + primary action, real data tables/cards, status badges, empty/loading/error states, consistent ConfirmDialog and toasts. No floating gradient FAB/glow.

**Interactions**: 150–200ms ease transitions, respect `prefers-reduced-motion`, skeletons for loading, optimistic favorites, focus-visible rings, full keyboard support in modals/menus, semantic landmarks and skip link.

**Design system**: tokens in CSS variables + Tailwind theme; primitives (Button, Input, Select, Textarea, Badge, Card, Modal, Drawer, Tabs, Toast, EmptyState, Skeleton, Pagination, Table); story-like usage through real pages; one shared `StatusBadge`; no ad-hoc hex colors.

Why it improves the current experience: it unifies two clashing themes, replaces decorative effects with hierarchy and photography, localizes to the Moroccan market, and fixes concrete usability failures (search state, favorites, gallery, edit forms, mobile flows) instead of only restyling.

---

## 9. Proposed features and priority

P0 (correctness + trust, do with redesign):
1. Security and data fixes (hash leak, appointment authorization, safe selects, validation, error logs).
2. Dashboard "My Properties" + working create/edit/delete with prefilled forms and image URLs; agent-only ownership.
3. Functional favorites everywhere; complete gallery.
4. URL-driven search with city/neighborhood, transaction, type, price min/max, bedrooms, sort, pagination.
5. MAD formatting + FR/AR locales with RTL groundwork; Moroccan cities/neighborhoods/types (Riad, Terrain, Bureau); remove fake stats/copy.
6. Per-page metadata, `generateMetadata` on property pages, OG images, sitemap/robots, JSON-LD.
7. Appointments: both user cancel and agent confirm/decline, with authorization; message unread counts and read marking; profile phone/session refresh.

P1 (differentiators, high value):
1. Agent and agency public profiles (`/agents`, `/agents/[id]`, `/agencies/[slug]`) with listings and contact.
2. Property verification workflow: `PENDING_REVIEW | VERIFIED | REJECTED` (or `verificationStatus`) with verified badge and admin moderation queue.
3. Admin user management (role change, suspend) and listing featured toggle; wire `maintenanceMode` and `siteName` into the app.
4. Property submission flow with photo URLs, validation, empty/error states; optional image upload to object storage later.
5. Saved-search alerts / notifications (in-app first; email optional).
6. Agent performance per listing (views, saves, inquiries) — needs view/inquiry counters.
7. Property comparison (2–4) and map-based discovery (MapLibre + OSM, no API key).

P2 (optional, evaluate later):
- Mortgage/rental-yield calculator for investment, price history, reviews/ratings, email digests, multi-image uploads with storage, advanced analytics, PWA/offline, Arabic-first content editing.

---

## 10. Prioritized roadmap

### M0 — Stabilization and preparation
- Objectives: make the baseline safe and reproducible; fix data-destroying bugs before UI work.
- Files: `src/app/api/**` (favorites, appointments, messages, properties, users), `src/lib/auth.ts`, `src/lib/validations.ts`, `prisma/schema.prisma` (indexes only), `prisma/seed.ts`, `package.json`, `next.config.mjs`, `src/app/dashboard/properties/page.tsx`, `src/components/property/property-card.tsx`, `.env.example`, README.
- Work: strip password from all agent selects; fix appointment PATCH/GET authorization; validate favorite/message/appointment targets; block self-registration as AGENT (or explicit approval step); replace `Float` price with `Decimal`; add indexes; make seed idempotent (upsert or fixed IDs); fix edit form prefill and "My Properties" scoping; remove `"**"` image host; add security headers; upgrade Next.js to a patched 14.2.x or 15/maintained major and Auth.js to stable (test incrementally); add ESLint config + `lint` script; add Vitest + a couple of API unit tests; add GitHub Actions (tsc, lint, test, build).
- Dependencies: none.
- Outcome: secured baseline, clean checks, no silent data loss.
- Testing: tsc, lint, unit tests for authorization paths, build in CI, manual verification of appointment/favorite flows.
- Risks: Next.js/Auth.js major upgrade churn; Decimal migration touches formatting and forms.
- Complexity: Medium.

### M1 — Design system and frontend foundation
- Objectives: single token-based design system and primitives; remove AI-look effects.
- Files: `src/app/globals.css`, `tailwind.config.ts`, `src/app/layout.tsx`, `src/components/ui/*`, `src/components/providers/*`, `src/lib/utils.ts` (MAD formatter), new `src/components/ui/card.tsx`, `skeleton.tsx`, `pagination.tsx`, `drawer.tsx`, `src/lib/i18n/*`.
- Work: new palette/typography tokens; accessible Button/Input/Select/Textarea/Modal (dialog role, focus trap, Escape, labels with ids), Toast, Empty/Skeleton; shared `StatusBadge`, `formatPrice` (MAD), `formatDate` (locale); reduced-motion CSS; light default for all areas; FR/AR dictionary + locale switch + RTL-ready layout (fonts for Arabic).
- Dependencies: M0 tokens/format decisions.
- Outcome: consistent foundation for all screens.
- Testing: tsc, lint, keyboard/a11y manual pass, visual check of form states.
- Risks: RTL regressions; scope creep in primitives.
- Complexity: Medium.

### M2 — Main frontend redesign
- Objectives: rebuild public shell and core pages with the new direction.
- Files: `src/app/(main)/layout.tsx`, `page.tsx`, `properties/page.tsx`, `properties/[id]/page.tsx`, `src/app/(auth)/**`, `src/components/layout/navbar.tsx`, `footer.tsx`, `home/*`, `property/*`, `search/search-section.tsx`.
- Work: new hero, real stats (from DB or removed), editorial cards, wired favorites, gallery grid with thumbnails, mobile sticky CTA, refined auth pages, footer with real links, 404/error/loading files, real images optimized.
- Dependencies: M1.
- Outcome: premium home, listing, details, auth flows.
- Testing: tsc, lint, responsive manual review, Lighthouse/a11y spot check, link checks.
- Risks: large visual churn; image quality and LCP.
- Complexity: High.

### M3 — Discovery and advanced search
- Objectives: URL-driven search users can trust.
- Files: `properties/page.tsx` (searchParams, pagination, sort), `search/search-section.tsx`, `src/lib/validations.ts` (search schema), `src/store/useFilterStore.ts` (remove or derive from URL), new `src/components/search/filter-sheet.tsx`, `src/app/api/properties/route.ts` (query params, pagination), `prisma/schema.prisma` (neighborhood, amenities, propertyType enum).
- Work: filters for transaction, type, city/neighborhood, price MAD min/max, bedrooms, bathrooms, area, sort, pagination; URL sync; result count; optional map view; saved searches groundwork.
- Dependencies: M1, M2, M0 indexes.
- Outcome: fast, shareable, understandable search.
- Testing: unit tests for query builder; manual filter/URL/back-button checks; query timing with seed data.
- Risks: Prisma full-text/trigram tuning; map provider choice.
- Complexity: Medium–High.

### M4 — Property details and user experience
- Objectives: complete detail page and personal flows.
- Files: `properties/[id]/page.tsx` (+`generateMetadata`), `property/agent-card.tsx`, new `property/contact-panel`, `similar-properties`, `dashboard/favorites`, `dashboard/appointments`, `dashboard/messages`, `dashboard/profile`, `src/app/api/appointments`, `api/messages`, `api/favorites`.
- Work: gallery/fullscreen, amenities, map/neighborhood block, WhatsApp + message + booking with success/error states, similar listings, cancel appointment, unread messages + read marking, profile session refresh, comparison foundation (optional).
- Dependencies: M1, M2, M3 data model.
- Outcome: trustworthy detail page and working inbox.
- Testing: focused API tests (ownership, read state), manual E2E of book → confirm → show, a11y checks.
- Risks: realtime messaging scope; overbuilding comparison.
- Complexity: Medium–High.

### M5 — User, agent, and agency dashboards
- Objectives: cohesive workspace and public agent/agency presence.
- Files: `src/app/dashboard/**`, `src/app/admin/**`, `src/components/dashboard/*`, new `src/app/(main)/agents/page.tsx`, `agents/[id]/page.tsx`, `agencies/[slug]/page.tsx`, `src/app/api/users/[id]`, `api/admin/**`.
- Work: light/dark token workspace, listing CRUD with prefilled forms + status workflow (draft/pending/live/sold/rented), listing performance (views/saves/inquiries), agency model + profiles, agent profile + contact, admin moderation queue, role management, maintenance mode enforcement, settings wired.
- Dependencies: M0 security, M1, M2.
- Outcome: professional agent/admin tools and public trust pages.
- Testing: role matrix tests (USER/AGENT/ADMIN), manual moderation flow, tsc/lint.
- Risks: schema changes for Agency/status/counters; permission regressions.
- Complexity: High.

### M6 — Backend and advanced features
- Objectives: add the high-value differentiators from P1.
- Files: `prisma/schema.prisma` + migrations, new API routes (notifications, searches, views), `src/app/api/properties`, storage integration if uploads chosen, `src/lib/notifications.ts`.
- Work: verification workflow + badges, in-app notifications + saved-search alerts, property comparison, optional map discovery, view/inquiry tracking, image uploads (object storage) only if justified, maintenance mode/site settings consumers.
- Dependencies: M3, M4, M5.
- Outcome: platform features that differentiate the portfolio project.
- Testing: API tests, migration dry-run, manual end-to-end; email/notification sandbox if added.
- Risks: scope creep; external service setup; migration data loss (use Prisma migrations).
- Complexity: High.

### M7 — Security, performance, optimization
- Objectives: harden and measure.
- Files: `next.config.mjs`, `middleware.ts`, all API routes (rate limiting, consistent errors/logging), `src/lib/*`, image assets, data fetching in server components.
- Work: final dependency audit clean, CSP/security headers, rate limiting, consistent Zod validation and typed responses, pagination everywhere, DB query tuning, image compression + `next/image`, caching/revalidation, bundle check, SEO JSON-LD/sitemap/robots, Core Web Vitals review.
- Dependencies: M6 (or parallel after M0 for headers/audit).
- Outcome: production-grade security and measured performance.
- Testing: npm audit, tsc, lint, tests, build, Lighthouse, manual authz matrix.
- Risks: CSP breaking third-party images/maps; cache invalidation bugs.
- Complexity: Medium.

### M8 — Testing, documentation, screenshots, deployment
- Objectives: portfolio-ready delivery.
- Files: `tests/**`, `.github/workflows/**`, `README.md` (new docs, do not overwrite prior content without user approval), `discovery/**`, `docs/**`, deployment config.
- Work: unit/API tests for authz and validators, a few Playwright happy paths, CI pipeline, updated documentation with architecture and setup, real screenshots, production deployment config and environment guide, demo seed with Moroccan data.
- Dependencies: M2–M7.
- Outcome: reproducible, documented, deployable project.
- Testing: full CI green, deployed smoke test (when deploy is approved), screenshot review.
- Risks: e2e flakiness; deployment secrets handling.
- Complexity: Medium.

---

## 11. Recommended first implementation batch

After approval, start with **M0 + the first slice of M1**, in this order:
1. Security and data integrity fixes in API routes and agent selects (hash leak, appointment authorization, AGENT self-registration, target validation, image host allowlist).
2. Fix the dashboard edit bug and "My Properties" scoping.
3. Dependency security upgrade plan (patched Next.js + Auth.js stable) with build verification on a machine where SWC is allowed.
4. Add ESLint config, Vitest with authorization tests, and a GitHub Actions CI workflow.
5. Introduce the new design tokens, MAD/locale formatters, and accessible UI primitives (M1 foundation).

Do not start large UI redesigns until M0 fixes are verified and the build passes, so the redesign sits on a safe base.
