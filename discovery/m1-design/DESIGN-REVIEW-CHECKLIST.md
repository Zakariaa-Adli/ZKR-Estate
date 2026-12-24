# ZKR Estate — M1 Design Review & QA Checklist

Date: 2026-12-22
Purpose: page-by-page and cross-cutting review checklist for the M1 design deliverables and for the future Figma/M2 implementation. M1 is design-only; this checklist records what was reviewed in the documents and what must be verified again when Figma frames and code exist.

Status legend: `[E]` existing capability, `[U]` UI enhancement using existing API/data, `[P]` proposed future capability.

---

## 1. Cross-cutting design review

| Check | Result / note |
|---|---|
| Single visual system across public, auth, user, agent and admin | Defined: Atlantique Editorial; old glass/gradient/dark-SaaS split retired. |
| Direction grounded in Morocco/ZKR and distinct from AI defaults | Deep Atlantic ink + cool chalk + zellige teal + terracotta signal; existing logo/type/assets preserved. |
| Existing assets preserved | Logo, hero background, nine property photos, README screenshots not modified; optimization/curation deferred with approval. |
| Existing routes and capabilities mapped | All 20 existing pages and 10 API route groups mapped in `IMPLEMENTATION-ROADMAP.md` section 3. |
| Existing vs proposed clearly separated | `[E]`/`[U]`/`[P]` tags on screens, components, interactions and roadmap. |
| No fake data/trust claims | Fake `10K+/8K+/500+/98%`, `+12%/+24%`, `Verified Agent`, USD/New York copy removed from design; real counts only. |
| Token completeness | Colors/numerals/semantic aliases light+dark, typography FR/AR, spacing, grid, radii, borders, shadows, motion, icons, image ratios, breakpoints, z-index, data formatting. |
| Component completeness | Header, footer, button, input/textarea/select, search, filters, property card, badges, price, agent card, profile components, gallery, pagination [P], breadcrumbs, tabs, modal/confirm, toast, empty/loading/error, data table, appointment card, messages/composer, favorites, language/theme switches. |
| Figma honesty | M1.1 verified that the Figma connector is connected and authenticated but exposes no file-creation or canvas-write tools; no file/URL exists. Exact missing access is recorded in `M1.1-ACCESS-AND-COMPLETION-STATUS.md`; build spec, content deck and token source are ready; no fake URL or HTML substitute. |
| Scope compliance (M1) | Only `discovery/m1-design/` docs created on branch `m1/design-foundation`; no app/schema/API/dependency/asset changes; main untouched. |

---

## 2. Page-by-page review checklist

Use each row when reviewing the Figma frame/implementation. `☐` = to verify in Figma/M2; notes indicate design intent and known gaps. **M1.1 status:** mockup frames do not exist yet (the connected Figma integration has no canvas-write tool); these checks remain open until the Figma build.

### 2.1 Public experience

#### Homepage (`/`)
- ☐ Existing capability preserved: search entry, featured listings, theme toggle, auth links, header/footer; hero/search code real.
- ☐ No fake stats/counters or "verified agent" claims; only real counts if shown.
- ☐ Editorial split hero, photo-led, no glass/gradient/glow/pulsing pill; text on chalk, not over photo.
- ☐ Price in MAD, city examples Moroccan, copy French, no New York/USD.
- ☐ 1440/768/390/320 variants and mobile search sheet/loading/error states covered.
- ☐ RTL frame mirrors hero/search/header; Arabic typography rules applied; prices isolated LTR.
- ☐ Accessibility: skip link, h1, landmarks, search form labels, 44px targets, focus visible, no hover-only functionality.
- ☐ Component reuse: SiteHeader, Hero/SearchPanel, PropertyCard, SectionHeader, SiteFooter.

#### Property search/results (`/properties`)
- ☐ Existing filters preserved: city, status, bedrooms, bathrooms, price min/max, q; type added in UI; URL params read back into controls.
- ☐ Active chips/reset/result count/mobile filter sheet; validation min ≤ max; loading skeleton, empty, DB error retry.
- ☐ Sort/pagination and future filters clearly marked `[P]`; not presented as working if API lacks them.
- ☐ Cards: 4:3 image, real status badge, MAD price, facts, agent mini-row, accessible favorite button outside link.
- ☐ 1440/768/390/320 layouts; cards 3/2/1; table-free mobile; no horizontal scroll at 320px.
- ☐ RTL search frame/sidebar right placement, chips, sheet, prices.
- ☐ Accessibility: labels, fieldset/legends, live result count, focus after apply, chips buttons, sort label.
- ☐ Component reuse: SearchControls, FilterSidebar, FilterSheet, FilterChip, PropertyCard, Pagination [P], EmptyState, Skeleton, ErrorState.

#### Property details (`/properties/[id]`)
- ☐ Existing fields preserved: title, badges, city, images, description, price, agent details, favorite, message, appointment booking.
- ☐ Gallery grid/carousel/lightbox behavior specified: thumbnails, counter, keyboard, swipe + buttons, single/error/fallback states; images[] used.
- ☐ Key facts surface/chambres/sdb/type shown; quartier/amenities/condition/similar/map marked `[P]`, no fake data.
- ☐ Agent card shows real role/email/phone when present; no hard-coded "Verified Agent"; no fake stats.
- ☐ Sticky rail desktop, inline card + sticky bottom bar mobile; price/surface in MAD/m²; success/error/validation states for contact/appointment.
- ☐ 1440/768/390/320 covered; sticky bar does not obscure focused elements; safe-area padding.
- ☐ RTL details frame: mirrored grid/rail, gallery arrows, isolated price/phone, Arabic labels.
- ☐ Accessibility: h1, alt text, gallery labels/live region, lightbox focus trap/return, favorite `aria-pressed`, dialog semantics.
- ☐ Component reuse: Breadcrumbs, Badge, PropertyGallery, PriceDisplay, AgentCard, Modal/MobileSheet, FavoriteButton, SaveBar.

#### Agent / agency profile [P]
- ☐ Clearly tagged `PROPOSED — no route/model yet (M5)`; not linked as a live feature in V1 frames/nav.
- ☐ Uses only existing User fields + listings; no invented reviews/ratings/response rates/agency fields.
- ☐ 1440/768/390/320 planned; RTL rule noted; contact actions reuse existing message/email/phone capabilities where possible.
- ☐ No "Verified" badge until moderation exists.

#### Login (`/login`)
- ☐ Existing auth flow, safe relative callbackUrl, rate-limit message, generic invalid credentials, loading state preserved.
- ☐ No role selector, no demo credentials shown, no dead "forgot password" link.
- ☐ Split editorial panel desktop, single column tablet/mobile; labels/autocomplete/password toggle specified.
- ☐ Error/rate-limit/network states; error summary + field errors; keep email.
- ☐ 1440/768/390/320 and RTL frames; accessibility checks (labels, focus order, target size, alert role).
- ☐ Component reuse: SiteHeader/logo, AuthLayout, Input, Button, InlineBanner.

#### Registration (`/register`)
- ☐ Fields only name/email/password; registration remains USER-only; duplicate email 409; rate limit 429 shown.
- ☐ Post-creation sign-in failure fallback copy; loading/error states.
- ☐ No role selector; no forgotten-password link; no fake social login.
- ☐ 1440/768/390/320 and RTL; labels/autocomplete/errors; accessibility checks.
- ☐ Component reuse: AuthLayout, Input, Button, InlineBanner.

#### Contact & appointment flow
- ☐ Guest redirect to login with callback; logged-in message modal/sheet with counter/limit; appointment modal/sheet with date/time/notes/min date.
- ☐ Existing `POST /api/messages` and `POST /api/appointments` behavior/limits preserved; success confirmation screen with summary; error/rate-limit/404/network states keep values.
- ☐ User cancel UI noted `[U]` (API allows CANCELLED); agent confirm/cancel; admin any; no reschedule/payment/notifications.
- ☐ 1440/768/390/320 frames + RTL; dialog/sheet focus trap, Escape, focus return, live error/success.
- ☐ Component reuse: Modal, MobileSheet, Input, Textarea, Button, Badge, InlineBanner, Toast, AppointmentCard.

### 2.2 User dashboard

#### Overview (`/dashboard`)
- ☐ Real counts only; fake `+12%`, `+24%`, "Profile Completion 85%", "Member since 2024" removed.
- ☐ User nav has no agent/admin links; quick actions link to real routes; account card real name/role.
- ☐ Workspace shell light content + ink sidebar/rail/drawer; no floating FAB; 1440/768/390/320 + drawer/open states.
- ☐ Loading/empty/error states; charts only with real data and accessible summary.
- ☐ RTL workspace frame; accessibility nav/list/headings/skip link/focus.
- ☐ Component reuse: WorkspaceShell, StatCard, SectionHeader, AccountCard, EmptyState, Skeleton.

#### Favorites
- ☐ Grid of saved properties, real toggle/remove, optimistic rollback/error behavior, toast; empty state + CTA; no broken heart inside link.
- ☐ 1440/768/390/320; loading skeleton, error retry; accessibility heart `aria-pressed`/label/target.
- ☐ RTL card grid rule; MAD prices; component reuse PropertyCard, EmptyState, ErrorState, Skeleton.

#### My appointments
- ☐ Tabs Upcoming/Past/All semantics documented and consistent; real appointment fields; role action rules per API.
- ☐ User cancel UI `[U]` with confirm dialog; pending/error/toast; no reschedule/payment.
- ☐ Empty states per tab; loading/error; 1440/768/390/320; accessibility tabs pattern/dialog.
- ☐ RTL tab direction/date localization; component reuse Tabs, AppointmentCard, ConfirmDialog, EmptyState, Toast.

#### Messages
- ☐ Two-pane desktop, list→thread mobile; real message fields; admin read-only separate; no fake unread counts/property tags.
- ☐ Composer label/counter/2000 max/send loading/error keeps draft; Enter/Shift+Enter/IME note; empty/no-thread states.
- ☐ 1440/768/390/320; RTL bubbles alignment and date/name order; accessibility live/status/labels/focus.
- ☐ Component reuse ConversationList, MessageThread, MessageComposer, EmptyState, ErrorState, Skeleton.

#### Profile settings
- ☐ Existing fields only: name, phone, avatar URL, read-only email; avatar URL allowed-host validation/preview; no upload/password change.
- ☐ Loading/saved/save error states; JWT refresh limitation communicated; existing API reuse `GET/PATCH /api/users/[id]`.
- ☐ 1440/768/390/320; RTL form alignment; accessibility labels/errors/read-only state.
- ☐ Component reuse ProfileForm, Input, Avatar, Button, Toast, Skeleton.

### 2.3 Agent dashboard

#### Overview
- ☐ Real agent metrics (My Properties, pending appointments, messages, favorites); no fake trends/charts mislabeled.
- ☐ Role-specific quick actions/links; real 30-day chart accessible summary if shown; states.
- ☐ 1440/768/390/320; RTL shell; component reuse WorkspaceShell/StatCard/charts.

#### My Properties
- ☐ Scoped to current agent (`agentId` filter); status filter/local search [U]; columns/fields preserve all existing property data.
- ☐ Create/edit/delete flows; edit prefilled; validation per schema; image URL allowlist helper; no uploads/featured changes.
- ☐ Confirm delete dialog with irreversible cascade warning; pending/error/toast; empty/loading/error states.
- ☐ 1440/768/390/320 + cards on mobile; RTL table/card order/actions; accessibility table/card labels, dialog, focus.
- ☐ Component reuse DataTable/PropertyCard compact, Modal/MobileSheet, ConfirmDialog, Input, Select, Textarea, Badge, Toast.

#### Create/Edit property
- ☐ Exact existing schema fields and validation messages; `featured`/`quartier`/amenities/uploads marked `[P]` or omitted.
- ☐ Type selector displays existing values/common Moroccan labels mapped to stored values; helper explains allowed image URLs.
- ☐ Validation error summary/field errors, saving disabled state, server error keeps form; prefill correct after M0 fix.
- ☐ 1440 modal / mobile full-screen sheet; RTL form; accessibility labels/counter/error linkage/focus trap.

#### Appointments management
- ☐ Agent sees only own properties' appointments; confirm/cancel obey server rules; action states/toasts/errors.
- ☐ Tabs/empty/loading/error; 1440/768/390/320; RTL; component reuse AppointmentCard/Tabs/ConfirmDialog/Toast.

#### Messages & Profile settings
- ☐ Same components/behaviors as user section with agent role context; no fake unread/agency fields; states/responsive/RTL/a11y checked.

### 2.4 Admin dashboard

#### Overview
- ☐ Real admin counts/charts/activity; no fake trend numbers; quick links to management/analytics; loading/error states.
- ☐ 1440/768/390/320 + drawer; RTL shell; accessibility charts summary/headings; component reuse shell/StatCard/charts.

#### User management
- ☐ Existing list/search/role filter preserved; read-only (no role edit/delete UI); proposed role management clearly annotated `[P]` M5.
- ☐ Table desktop/card rows below 900px; empty/loading/error; 1440/768/390/320; RTL order; labels/actions accessible.
- ☐ Component reuse DataTable, Search Input, Select, Badge, EmptyState, Skeleton, ErrorState.

#### Property management
- ☐ Existing search/status filter/sort/delete preserved; delete ConfirmDialog + toast + error handling; no featured/edit claimed (annotated `[P]`).
- ☐ Data columns complete (title/agent/status/price MAD/city/actions); mobile cards; empty/loading/error; 1440/768/390/320; RTL; a11y labels.
- ☐ Component reuse DataTable, ConfirmDialog, Badge, PriceDisplay, Toast.

#### Appointment management
- ☐ All appointments; confirm/cancel per API; tabs/actions/toasts; empty/loading/error; responsive/RTL/a11y; reuses AppointmentCard.

#### Help & Support management
- ☐ Read-only FAQ + support email from settings + quick links; no fake tickets/editor; proposed editable help/ticketing annotated `[P]` M5.
- ☐ Accordion keyboard/aria; states; 1440/768/390/320; RTL; component reuse FAQRow, Card, Button/Link.

#### Retained existing admin screens
- ☐ Agents (list/counts, no fake verification), Messages (read-only oversight, no composer), Analytics (real charts + accessible summaries), Settings (siteName/supportEmail/maintenanceMode with truthful helper, save/error states).
- ☐ Each has responsive/RTL/a11y/state rules and does not reintroduce old dark/gradient styles or fake data.

---

## 3. Documentation completeness review

| Deliverable | Status |
|---|---|
| `DESIGN-RESEARCH.md` | Complete: pre-flight, existing audit, Moroccan/international research, capability mapping, sources. |
| `SKILLS-RESEARCH.md` | Complete: selected skills with URLs/why/install/principles/limits, official fallbacks, Arabic fonts, rejected skills. |
| `DESIGN-DIRECTION.md` | Complete: Atlantique Editorial concept, palette/type/layout rationale, keep/retire, assets, voice, existing vs proposed, do/don't. |
| `DESIGN-SYSTEM.md` | Complete: foundations + every required component with variants/sizes/states/responsive/a11y; contrast computed; dark tokens. |
| `FIGMA-MOCKUPS.md` | Complete as spec: honest Figma limitation, file/pages/variables/components/frame inventory/public/user/agent/admin/RTL/flows/QA/creation plan. Actual Figma file blocked by unconnected connector. |
| `RESPONSIVE-SPECIFICATIONS.md` | Complete: breakpoints, 1440/768/390/320 + 320/200% rules, shell, page-by-page layouts/wireframes, matrix, QA checklist. |
| `ACCESSIBILITY-RTL.md` | Complete: WCAG 2.2 AA checklist, contrast table, keyboard/focus/SR, Arabic RTL/bidi/typography, RTL frame list, current issues to fix. |
| `INTERACTION-SPECIFICATIONS.md` | Complete: navigation, search/filter, gallery, favorites, validation, auth, contact/appointment, CRUD, messages, admin flows, feedback catalog, dependency matrix, FR/AR copy. |
| `IMPLEMENTATION-ROADMAP.md` | Complete: M2–M7 phases, migration map for all existing routes, handoff process, risks, approval gate. |
| `M1.1-ACCESS-AND-COMPLETION-STATUS.md` | Complete: M1.1 pre-flight, Figma access verification, exact missing access, unblock steps, deliverable status. |
| `M1.1-MOCKUP-BUILD-SPEC.md` | Complete: build order, full 1440/768/390/320 frame inventory, RTL coverage matrix, 320px rules, component sets, annotation rules, visual QA gate, approval decisions. |
| `MOCKUP-CONTENT-DECK.md` | Complete: canonical Moroccan mock listings (MAD), users, appointments, messages, favorites, chart values, FR/AR copy, content corrections. Mock content only; no seed/code change. |
| `tokens/zkr-estate.tokens.json` | Complete: DTCG-style design token source (217 tokens) for Figma variables/styles. Not app code. |
| `DESIGN-REVIEW-CHECKLIST.md` | Complete (this file), updated for M1.1 widths, RTL and Figma status. |

---

## 4. Open items / limitations to track after M1

1. **Figma file not created (M1.1 blocked)** — the Figma connector is connected, but the available tools cannot create a Design file or write frames/components to the canvas. Connect a canvas-write Figma MCP/integration (or an approved alternative path), verify create/edit, then build from `M1.1-MOCKUP-BUILD-SPEC.md`, `MOCKUP-CONTENT-DECK.md` and `tokens/zkr-estate.tokens.json`. Do not invent a URL or create a substitute.
2. **No frontend implementation or visual browser verification** — M1 is design-only; no screenshots of a rebuilt UI exist yet.
3. **Arabic copy requires native review** — frames use illustrative MSA copy; final translation/review in M3/M6.
4. **Proposed features require separate approval and schema work** — neighborhood, amenities/condition, agency/owner, verification, sort/pagination API, unread state, uploads, WhatsApp, map, role management, editable help, notifications, password reset/email verification.
5. **Asset optimization/curation deferred** — existing hero/property images kept; compression in M2, Moroccan photo/seed curation in M6 with approval.
6. **Maintenance mode copy** — settings UI must not claim enforcement until implemented (M5).
7. **Existing warnings** — 13 ESLint warnings and GitHub Actions Node 20 deprecation notice remain from M0; not hidden or removed; address in maintenance/M7.
8. **JWT profile refresh** — name/avatar update appears on next sign-in (M4/M5 improvement).
9. **M1.1 visual QA not run** — no Figma frames exist, so contrast/focus/target-size/RTL visual checks and the 320px frame review remain unexecuted until the Figma build. Current mock content uses 5 demo users, 9 listings, 3 appointments, 5 messages and 5 favorites; all counts must stay consistent. The existing admin FAQ's role-change instruction is false and must be replaced with the truthful copy in `MOCKUP-CONTENT-DECK.md` section 5.1 during M4.
