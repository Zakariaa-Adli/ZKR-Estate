# ZKR Estate — M1 Design Implementation Roadmap

Date: 2026-12-22
Status: M1 design-only phase. No frontend implementation, dependency change, schema change, API change or asset replacement has been made.
Approval gate: M2 must not start until the owner reviews the **actual Figma mockups** (M1.1) and explicitly approves the design direction, design system, mockups and this roadmap. M1.1 is currently blocked because the connected Figma integration exposes no file-creation or canvas-write tools; no Figma file exists yet.

---

## 1. Current state and objective

M0 security/data/CI baseline is merged and verified (`main` at `c589c1c`). M1 establishes a single token-based design system, a Moroccan/French-first and Arabic RTL-ready direction, full screen/interaction/responsive/accessibility specifications, and a Figma creation plan. M1.1 adds the 1440/768/390/320 frame build spec, RTL coverage matrix, canonical Moroccan mock content and token source; the Figma connector is connected but cannot create a file or write canvas nodes, so no Figma mockups exist yet.

The implementation goal (after approval) is a coherent, accessible, fast, Moroccan real-estate product that preserves all existing M0 capabilities while replacing the split public/dark-SaaS UI and adding missing market table stakes (MAD, French, filters UI, gallery, accessible feedback, central workspace).

Guiding constraints for all future phases:

- Preserve M0 security rules (safe selects, role checks, CSRF, rate limits, safe image hosts, health endpoint, migrations).
- Preserve existing brand assets until explicitly approved to change; optimize image delivery before replacing assets.
- No new backend capability presented as live; `[P]` features require schema/API/migration/tests before UI claims them.
- Every phase keeps typecheck, ESLint, unit tests, production build, audit (0 prod vulnerabilities), PostgreSQL E2E green, and adds tests for new behavior.
- Keep server components where possible; avoid new dependencies unless justified and reviewed.

---

## 2. Phase plan

### M2 — Foundation implementation (design system, shell, auth, i18n groundwork)

**Objective:** turn tokens/components into shared code and replace the visual foundation without changing business behavior.

**Scope / files (proposed):**
- `src/app/globals.css`, `tailwind.config.ts`: new semantic tokens (light/dark), typography families incl. Arabic, spacing/radius/shadow/motion tokens, focus styles, reduced-motion rules, logical properties groundwork.
- `src/app/layout.tsx`: Inter + Fraunces + IBM Plex Sans Arabic + Noto Naskh Arabic via `next/font/google` with weights/subsets limited; `lang`/`dir` from locale provider; metadata; ToastProvider retained.
- `src/components/ui/*`: rewrite/add Button, Input, Select, Textarea, Badge, Modal/Dialog, ConfirmDialog, Toast, EmptyState, Skeleton, Banner, Tabs, Pagination [P-only exported later], Breadcrumbs, Avatar, Dropdown/UserMenu, Table primitives. Wire `id`/`htmlFor`, `aria-invalid`, `aria-describedby`, error summary, dialog role/focus trap/Escape/return focus.
- `src/lib/format.ts` or `utils.ts`: `formatPriceMAD`, `formatSurface`, `formatDate`/`formatDateTime` (`fr-MA` / `ar-MA`, `Africa/Casablanca`, Latin digits), plural helpers.
- `src/lib/i18n/*`: FR dictionary (default) + AR dictionary scaffold, direction helper, locale switch [P-ready], messages for shared components; no full translation of every existing page yet (M3/M4 migrate pages).
- Public shell: `src/components/layout/navbar.tsx`, `footer.tsx`, `(main)/layout.tsx`, auth layouts/login/register pages restyled with the new direction, removing fake copy/placeholders, using real links only; keep theme toggle, search palette, safe callbackUrl.
- Workspace shell: `src/app/dashboard/layout.tsx`, `src/app/admin/layout.tsx`, `src/components/dashboard/sidebar.tsx` (replace gradient/dark/glass/FAB with ink sidebar/rail/mobile drawer + account card + logout; dashboard pages still using old content can be migrated M4; avoid broken half-states).
- Asset optimization: convert hero/property delivery to `next/image` with proper `sizes`/priority/compression; do not replace images.
- Tests: unit tests for formatters, validation behaviors, locale direction helpers; update E2E selectors/labels if needed (keep 25 E2E passing + add auth/RTL smoke if feasible).

**Dependencies:** M1 approval; Figma file for reference (or this specification if Figma access remains unavailable).
**Acceptance:**
- All existing routes render with new tokens/fonts and no dark-hard-coded dashboard leftovers from old palette.
- Keyboard/focus/labels pass manual checklist; contrast table verified in implementation (axe + spot checks).
- FR default + AR layout direction and lang/dir switch scaffold working without full-page translation commitments.
- Build/lint/typecheck/unit/E2E/audit green; no API/schema changes.
**Risks:** font payload (limit weights; Arabic subset), broad CSS churn affecting existing pages, i18n scope creep. Mitigate with tokens first, component-by-component migration, visual/keyboard checks.

### M3 — Discovery experience (home, search, property details)

**Objective:** implement the public browse/search/contact experience using real APIs, with missing table-stakes UI wired and backend-dependent controls clearly staged.

**Scope:**
- Home: editorial split hero, search panel, real featured/cities/trust band, remove fake stats/CTA distortion; mobile search sheet.
- Search/results: URL-driven controls initialized from `searchParams`; expose existing `type`, `minPrice`, `maxPrice`, bedrooms, bathrooms, city, status, q; active chips, reset, empty/error/loading; mobile filter sheet; sort/pagination controls only if M3 API work is included (see below).
- API extension for sort/pagination (small, same Prisma model): optional `sort` (`newest|price_asc|price_desc`) and `page`/`pageSize`, with total count; validation + unit/E2E tests; maintain backwards compatibility. If deferred, hide/annotate controls [P].
- Property details: gallery grid/carousel/lightbox, facts strip, description, sticky agent rail, favorite button wired on cards/details with optimistic UI + toasts, mobile sticky CTA, contact/appointment modals with validation/success/error states. Keep existing endpoints; user cancel appointment UI can be included here or M4.
- Accessibility/RTL pass per page, including bidi price/phone examples; localized FR/AR copy for these pages.
- Tests: E2E for gallery controls (DOM/ARIA), favorite toggle on card, contact/appointment UI feedback, filter URL behavior; existing 25 E2E remain green.

**Dependencies:** M2; M3 API sort/pagination only for those controls; no schema change for V1 filters.
**Acceptance:** all public flows with real data and states, no fake listings/copy, accessible keyboard/touch flows, French default + Arabic RTL frames matched, CI green.
**Risks:** image weight/LCP (optimize), large page rewrite regressions, API pagination compatibility. Mitigate with focused tests and server-side defaults.

### M4 — Workspaces (User, Agent, Admin)

**Objective:** migrate all dashboard/admin pages to the unified light workspace, component system and real data.

**Scope:**
- Overview pages (user/agent/admin): real stat cards, real activity, real 30-day charts with accessible summaries; remove fake trends/profile completion; role-aware quick actions.
- Favorites: card grid, remove/undo behavior, empty/loading/error.
- Appointments: tabs (upcoming/past/all), role-aware actions (user cancel UI wired to existing API; agent confirm/cancel; admin any), confirm dialogs, toasts.
- Messages: 2-pane desktop/list-thread mobile, accessible composer (label, counter, send/error states), admin read-only oversight; retain API.
- Profile: prefilled form (name, phone, avatar URL with preview/validation, read-only email), toast feedback; note JWT refresh limitation until M4 follow-up or implement session update if straightforward? Keep scope to UI unless approved; session refresh currently only next login — document in UI helper/roadmap.
- Agent My Properties: table/cards, status filter/search, create/edit modal (prefilled, validated, existing schema), delete ConfirmDialog; no uploads/featured changes.
- Agent/Admin appointments & messages reused; Admin Users (read-only search/filter), Admin Properties (search/filter/sort/delete), Admin Help (read-only FAQ + support), Admin Settings (existing fields; truthful maintenance helper), Agents, Analytics, Admin Messages.
- Tests: E2E for workspace navigation/role views, property CRUD UI, appointment status actions, confirm dialog, profile save; unit tests for helpers.

**Dependencies:** M2 components; M3 public pages optional (parallelizable after M2).
**Acceptance:** every existing route has a matching redesigned screen, no existing capability omitted, 0 ESLint errors (work down warnings where touched), a11y/RTL checks per page, CI green.
**Risks:** large surface area, role/permission regressions, old API shape mismatches (e.g., status transitions), test brittleness. Mitigate with route-by-route migration and role-based E2E.

### M5 — Proposed capability work (only after explicit product approval)

**Objective:** implement high-value `[P]` features that the design marks as future-ready. None are part of the current request; each needs scope approval, schema migration, API, moderation and tests.

Items:
1. Neighborhood (`quartier`) field + city/quartier filters; expand Moroccan seed data (cities/quartiers/types incl. Riad/Bureau/Terrain); validation/API/search.
2. Property condition & amenities model and filters; detail sections.
3. Public agent/agency profiles + Agency/owner model + verification/moderation workflow; real `Vérifié` badge only when backed by admin approval; admin moderation queue.
4. User management improvements (role change, suspend) with audit trail and session implications; admin property edit/feature/verification actions.
5. Messages unread/read state (`Message.read`), conversation improvements; admin editable help/ticketing; maintenance-mode enforcement; siteName/supportEmail consumers.
6. WhatsApp contact (per-agent consent/format), property photo uploads (object storage), saved searches/alerts, map discovery (MapLibre/OSM), password reset/email verification, notifications.

**Dependencies:** M3/M4; schema migrations (baseline + new migrations, never reset production); seed updates; moderation rules.
**Acceptance:** per-feature spec, migrations with backup/rollback notes, tests, no fake trust badges. **Risks:** scope explosion; pick top 1–2 per milestone with owner approval.

### M6 — Content, media and discoverability

**Objective:** polish the Moroccan content experience and performance without altering the design system.

**Scope:**
- Curated Moroccan photography (only with explicit asset-replacement approval) and updated Moroccan seed listings matching MAD/DH, cities, neighborhoods, types; consistent photo art direction; preserve logo.
- Image compression/modern formats/responsive sizes; LCP/CLS/INP budgets; font subsetting/self-hosting if beneficial.
- SEO: per-page metadata (`generateMetadata` for property pages), canonical URLs, hreflang for FR/AR, Open Graph images, JSON-LD (`RealEstateListing`, `Organization`, `BreadcrumbList`), sitemap/robots.
- Copy pass in French and Arabic by native reviewer; legal/trust copy; consistent error/empty messages.

**Dependencies:** M3/M4; M5 if data fields (neighborhood/amenities/verification) are shown.
**Acceptance:** real content, truthful labels, optimized images, structured data, Lighthouse/performance targets, no branding changes without approval.

### M7 — QA, accessibility audit, testing and release readiness

**Objective:** verify the redesigned product end to end and prepare a clean release.

**Scope:**
- Automated: axe/Lighthouse runs, E2E expansion (auth/RTL smoke, search/filter, favorites, contact/appointment, CRUD, role views, focus/escape dialogs), unit tests for formatters/i18n, visual regression snapshots optional.
- Manual: keyboard-only pass, screen reader (VoiceOver/NVDA + Arabic voice), 200% zoom, 320px reflow, reduced-motion, contrast/focus audit in browser; RTL native review; mobile device checks.
- Performance/SEO check, CSP/headers unchanged/strengthened if safe, final `npm audit --omit=dev`, full CI, updated handoff/docs and screenshots.
**Dependencies:** M2–M6. **Acceptance:** all gates green and evidence recorded; no known blocking accessibility issues.

---

## 3. Existing feature → new screen migration map (nothing omitted)

| Existing route | M1 design coverage | Implementation phase | Notes |
|---|---|---|---|
| `/` | Home | M2 shell + M3 content | Remove fake stats; keep featured/search/CTA concept. |
| `/properties` | Search/results | M2 shell + M3 | Existing server filters preserved; UI fills missing type/price; sort/pagination [P] M3 API. |
| `/properties/[id]` | Details + gallery + contact/appointment | M3 | Keep favorite, message, appointment APIs; add gallery/lightbox, sticky rail, states. |
| `/login`, `/register` | Auth | M2 | Keep safe callbackUrl, rate-limit handling, USER-only registration. |
| `/dashboard` | User/Agent/Admin Overview | M4 | Real metrics/activity; role-aware; remove fake trends and 85% profile completion. |
| `/dashboard/favorites` | Favorites | M4 | Real toggle/remove/undo; empty state. |
| `/dashboard/appointments` | Appointments (user/agent) | M3/M4 | User cancel UI wiring; agent actions retained; tabs/confirm dialog. |
| `/dashboard/messages` | Messages | M4 | 2-pane desktop, single-pane mobile, accessible composer; admin read-only. |
| `/dashboard/profile` | Profile settings | M4 | Name/phone/avatar URL; email read-only; JWT refresh limitation documented. |
| `/dashboard/properties` | Agent My Properties + Create/Edit | M4 | Existing scoped list/create/edit/delete; modal/sheet, validation, ConfirmDialog. |
| `/admin` | Admin Overview | M4 | Real counts/charts; link to analytics/properties. |
| `/admin/users` | Admin Users | M4 | Read-only search/role filter; role management [P] M5. |
| `/admin/properties` | Admin Properties | M4 | Search/filter/sort/delete; edit/feature [P] M5. |
| `/admin/agents` | Admin Agents (retained) | M4 | Card/list; no verification action in V1. |
| `/admin/messages` | Admin Messages (read-only) | M4 | Supervision banner, no composer. |
| `/admin/appointments` | Admin Appointments | M4 | All appointments, confirm/cancel. |
| `/admin/analytics` | Admin Analytics (retained) | M4 | Real 30-day charts/status/cities with accessible summaries. |
| `/admin/settings` | Admin Settings (retained) | M4 | Existing fields; truthful maintenance-mode copy. |
| `/admin/help` | Admin Help & Support | M4 | Read-only FAQ + support card; editable help/tickets [P] M5. |
| Proposed `/agents/[id]`, `/agencies/[slug]` | Agent/Agency profile [P] | M5 | Clearly marked proposed; needs schema/routes. |

API compatibility: M2–M4 use existing endpoints; planned API changes are additive (M3 sort/pagination) or M5 schema-backed. Existing M0 E2E tests must keep passing; update only assertions for intentional UI changes (e.g., labels/copy) with equivalent coverage.

---

## 4. Design → code handoff process

1. **Approval of M1 direction/specs:** reviewer signs off `DESIGN-DIRECTION.md`, `DESIGN-SYSTEM.md`, `RESPONSIVE-SPECIFICATIONS.md`, `ACCESSIBILITY-RTL.md`, `INTERACTION-SPECIFICATIONS.md`, `FIGMA-MOCKUPS.md`, `M1.1-MOCKUP-BUILD-SPEC.md`, `MOCKUP-CONTENT-DECK.md`, this roadmap and the token source.
2. **Figma access and M1.1 build:** connect and authorize the Figma connector; verify create/edit; build the real file using `M1.1-MOCKUP-BUILD-SPEC.md` (or official Figma MCP with `figma-generate-design` + `figma-use`); run component/accessibility checks; record the real URL and frame links; get owner visual sign-off on the actual Figma mockups.
3. **M2 kick-off:** implement tokens/primitives/shell/auth first; no business-logic changes; add tests; update docs/handoff each batch.
4. **Figma MCP / Code Connect (optional, for M3+):** connect components to code via Code Connect to improve design-code fidelity, following official Figma guidance. Do not use MCP output blindly; adapt to project tokens/components/architecture.
5. **Definition of Done per screen:** all states (default/loading/empty/error/validation/success), FR + AR RTL, 1440/768/390/320 frames, 200% zoom, keyboard/focus/contrast/touch checks, no fake data, component reuse, tests/CI green.

---

## 5. Risk register

| Risk | Impact | Mitigation |
|---|---|---|
| Figma connection not authorized | No native Figma mockups yet; M1.1 cannot complete | Specs, 320/RTL matrix, content deck and tokens are ready; authorize the Figma connector and verify file create/edit; do not fake links or build substitutes. |
| Scope creep into proposed features | Delays, half-built schema/UI | Strict `[E]`/`[U]`/`[P]` boundary; M5 requires separate approval; V1 frames contain only real capabilities. |
| Arabic RTL layout bugs | Broken navigation/forms/tables | Logical properties, RTL frames per screen, native review, E2E RTL smoke, bidi isolation for numbers. |
| Font/image performance | Slow LCP/CLS regression | Limited font weights/subsets, `next/font`, `next/image`, responsive sizes, optimized hero/cards in M2/M6. |
| Image assets mismatch Moroccan positioning | Generic look | Keep assets now; propose curated photo set + seed refresh with explicit approval in M6. |
| Backend assumptions in UI | Broken controls | Dependency matrix in `INTERACTION-SPECIFICATIONS.md`; mark sort/pagination/neighborhood/etc. [P]; implement API first where needed. |
| Accessibility regressions | WCAG 2.2 AA non-conformance | Component-level specs + tests + manual keyboard/SR/zoom audits + Figma contrast lint when available. |
| Existing features omitted during redesign | Functional regression | Migration map in section 3 and page-by-page checklist in `DESIGN-REVIEW-CHECKLIST.md`; E2E coverage retained/expanded. |
| Maintenance mode/site settings copy overpromises | User confusion | Use truthful helper text until enforcement is implemented in M5. |

---

## 6. Immediate next step

**M1.1 is blocked at the Figma access gate.** Connect and authorize the Figma connector, then create and verify the real design file from `M1.1-MOCKUP-BUILD-SPEC.md`. No M2 code, dependency, route, schema, API or asset changes are allowed until the owner reviews and explicitly approves the actual Figma mockups, the design direction/system and this roadmap.
