# ZKR Estate — Mobile Responsiveness Audit

Date: 2026-12-26
Branch: `fix/mobile-responsive-experience` (based on `main` @ `f4bd542`)
Scope: audit only — no application code was changed before this report.

## 1. Method

- Read `AGENTS.md`, the existing design and QA reports (`discovery/evolution/VISUAL-QA.md`, `discovery/m7/FINAL-AUDIT.md`, `discovery/release/PERFORMANCE-ACCESSIBILITY.md`, `discovery/release/FINAL-RELEASE-REPORT.md`, `LOCALIZATION.md`), and the full frontend source under `src/app`, `src/components`, `src/lib`.
- Read the project design skills: `.agents/skills/frontend-ui-engineering/SKILL.md`, `.agents/skills/better-accessibility/SKILL.md`, `hit-areas.md`, `motion-and-zoom.md`.
- Ran a read-only viewport audit against production `https://zkr-estate.vercel.app` (commit `f4bd542`) with headless system Chrome: 68 page/viewport/locale/theme entries covering 7 sizes × public pages × EN/FR/AR/ES × light/dark.
- Ran the same audits against a local production build (`npm run start`) and a disposable local seeded PostgreSQL database for authenticated pages (user, agent, admin) and interactions (drawers, menus, dialogs, filter sheet, property action bar, modals).
- Viewports: 320×568, 360×800, 375×812, 390×844, 414×896, 430×932, 768×1024. Desktop 1024×768 and 1440×900 remain the regression reference.
- Evidence: `discovery/mobile/production-audit.json`, `discovery/mobile/before-local-audit.json`, `discovery/mobile/captures/*-before-*` (JPEG).
- One earlier audit run crashed before saving its JSON (a hidden desktop button was clicked at 320 px); the run was repeated and the saved JSON is the evidence used here.

## 2. Baseline: what already works

- Zero document-level horizontal scrolling on all public pages at all 7 viewports and 4 languages (production, 68/68 entries `overflow = 0`).
- Arabic sets `lang="ar" dir="rtl"`; header, hero, cards, footer and admin mirror correctly. Arabic language menu in the mobile drawer stays inside the viewport at 320 and 390.
- Dark theme applies without a flash; hero search panel is solid in dark mode.
- Mobile drawer opens from the start edge, traps focus, locks body scroll, closes on Escape and returns focus to the trigger button at all tested widths.
- Property search modal fits the viewport and focuses the input; Escape closes it.
- Property card image is 4:3 with `next/image`; lazy loading works.
- `prefers-reduced-motion` and `prefers-reduced-transparency` CSS guards already exist.
- No JavaScript console errors on any tested page.

## 3. Prioritized findings

Severity reflects user impact on a phone or tablet. "P1" fixes are required for a production-quality mobile experience; "P2" are polish/usability; "P3" are follow-ups.

### P1 — Broken or clipped layouts

| # | Finding | Evidence | Affected |
| --- | --- | --- | --- |
| 1 | **Auth header overflows at 320 px.** Brand link, back arrow, language trigger and theme toggle exceed the 320 px header; the theme button is cut off at the right edge. `overflow-hidden` on the auth wrapper hides the overflow (`scrollWidth` 336 at 320, ~15–22 px over at every phone width). The visible cut is clear in the 320 login/register capture. | `production-before-login-320-en.jpg`, `before-register-320-en.jpg`; local audit at 320/360/390 | `/login`, `/register` |
| 2 | **Tablet workspace sidebar clips the brand wordmark.** At 768–1023 px the icon-rail sidebar is 76 px wide but renders the full "ZKR Estate" wordmark (~130 px). It runs off the left edge (`left = -27`), visible on every dashboard and admin page at 768. | `before-admin-320` vs audit offenders at 768; all `/dashboard`, `/admin` pages | Workspace shell (`WorkspaceShell`) |
| 3 | **Dashboard and admin tables are clipped at 768 px.** `DataTable` switches to a real table at `md` (768) while the sidebar is visible. The agent properties table measures 637 px inside a 628 px `overflow-hidden` container; the Actions column loses pixels. | Local audit `TABLE_OVERFLOW` at 768 (`/dashboard/properties`); table markup in `data-table.tsx` | `/dashboard/properties`, `/admin/*` data pages |
| 4 | **Property detail mobile action bar overlaps page content and the footer.** The fixed bar is ~120 px tall at <480 px (two rows) but the page reserves only 112 px (`pb-28`); with safe-area insets it is worse. At the end of the page the fixed bar also covers the last footer lines. | Local interaction check (`detail page reserves sticky bar height`, `footer not covered`), 320 capture | `/properties/[id]` |
| 5 | **Filter sheet actions are below the fold at 320×568.** In the mobile filter modal the Reset/Apply buttons are inside the scrolling form at the bottom; on the smallest phone the user must scroll the whole filter list to reach Apply (at 390×844 and 768×1024 the sheet was tall enough to show them). | Local interaction check (`filter Apply visible without scroll` failed at 320 only), filter markup | `/properties` filter sheet |

### P2 — Layout, usability and interaction quality

| # | Finding | Evidence | Affected |
| --- | --- | --- | --- |
| 6 | **Inconsistent card grid on phones.** `/properties` switches to two columns at 420 px while home featured cards and favorites wait until 480 px. At 430 px the same listing is a cramped two-column card on one page and a full-width card on another; narrow two-column cards risk badge/favorite overlap. | `/properties` grid classes; 430 captures | Property grids |
| 7 | **Hero composition on small screens.** At 390 px the Spanish H1 reaches ~235 px tall (5 lines); at 320×568 the search panel starts below the first screen. The budget field's `MAD` padding clips the placeholder at 360–375 px (66–73 px text area for ~78 px placeholder). | Production audit h1 heights; 360/375 calculations and screenshots | Homepage hero + hero search |
| 8 | **Property create/edit form is cramped at 320 px.** Bedrooms, bathrooms and surface area sit in a fixed 3-column grid inside the modal; labels wrap heavily and numeric inputs are narrow. | `before-dashboard-agent` modal markup; `dashboard/properties` form | Agent property modal |
| 9 | **Admin property filters are cramped at 320 px.** Status and sort selects sit in two columns at 320–359 px; longer French/Arabic option text is clipped by the native select. | `before-admin-properties-320-en.jpg` | Admin → Properties |
| 10 | **Touch targets below ~44 px.** Footer links (40), brand link (32–36), breadcrumb links (36), active filter chips and Clear all (40), Show data toggle (40), FAQ summaries (32), maintenance switch (44×24), property title links (28), search dialog Search button (36), auth back link (36 wide), workspace header home link (36 wide), hero/filter segmented controls (40). | Audit small-target aggregation (`production-audit.json` + local) | Global |
| 11 | **11 px text on small elements.** Property-card avatar initials and message timestamps use 11 px text. | Audit `tinyText` | Cards, messages |
| 12 | **Accessibility labels (pre-existing Lighthouse 97).** Language trigger's accessible name does not start with the visible locale code (`label-content-name-mismatch`); header Search button's accessible name omits the visible "Search"; toast container has `aria-label` without a role (`aria-prohibited-attr`). | `discovery/release/PERFORMANCE-ACCESSIBILITY.md` | Language switch, navbar, toasts |
| 13 | **Mobile rendering cost.** Light hero panel uses a 20 px backdrop blur on phones; the homepage marks three below-the-fold featured images `priority`; property card `sizes` over-fetches on 2-column phone/tablet grids. | `hero-search-panel` CSS, `featured-properties.tsx`, `property-card.tsx` | Homepage, listings |

### P3 — Follow-ups and validation notes

- No horizontal page overflow was observed on public pages in production; fixes must keep it at zero.
- Missing photos in some full-page before captures are lazy-loading artifacts of the screenshot method (images below the fold are not fetched before a full-page capture), not an application defect.
- Firefox, WebKit/Safari, Edge, real iOS/Android devices and screen readers remain untested on this host (same limitation as the release report).
- The prior release action about production demo accounts is out of scope for this branch. No production account, record, credential, `AUTH_SECRET` or deployment setting was touched.

## 4. Design research and responsive rules

References reviewed:

- MDN, *Responsive web design* — mobile-first base styles, then breakpoints when content needs them.
- Chrome, *Adapt to the form factor* (Modern Web Guidance) — 24×24 CSS px minimum targets (WCAG 2.5.8), 44×44 on touch screens; container-aware components; pointer/coarse hints.
- W3C WCAG 2.2 — 1.4.10 Reflow (320 px, no horizontal scroll), 2.5.8 Target Size (Minimum), 2.5.5 Target Size (Enhanced, 44 px).
- Google, *Real Estate UX Playbook* — clear value proposition and CTA above the fold, legible type, price above the fold on listings, easy filtering, consolidated navigation.
- Mobile real-estate patterns (Pillar, AgentFire, Floow) — price-first listing cards, one clear search entry with Buy/Rent segmented control, thumb-reachable actions, 48 px controls, at most 5 primary nav items.
- Existing product contract: ZKR Estate *Atlantique Editorial / Le Folio* identity (`discovery/m1-design/DESIGN-SYSTEM.md`, `discovery/evolution/DESIGN-RESEARCH.md`).

Rules applied to ZKR Estate (full version in `discovery/mobile/RESPONSIVE-RULES.md`):

1. Keep the existing design tokens, typography and photography. No new design system, gradients, glass or decoration.
2. Mobile-first: single column with generous photography; two columns only where card text/price remains comfortable (≥480 px); 3 columns from 1280 px.
3. No document-level horizontal scroll at any width from 320 px. Tables become stacked cards below `lg` (1024 px); any remaining table gets a contained scroll container.
4. Touch targets: at least 44×44 CSS px for every standalone control on touch; inline sentence links exempt. Extend hit areas with padding/negative margin where the visual size must stay small.
5. Bottom-fixed bars must reserve their real height (including safe-area) in page padding and must not cover the footer; hide them when the footer is visible.
6. Mobile dialogs are bottom sheets with a fixed header and footer; primary actions stay visible without scrolling.
7. Drawers and sheets respect safe-area insets and scroll inside themselves.
8. Arabic: logical properties (`start`/`end`, `ms`/`me`, `ps`/`pe`), `dir="rtl"` mirroring, LTR isolation for prices/phones, RTL-safe edge placement for popovers.
9. Typography: no body text below 12 px; inputs stay 16 px on mobile to avoid iOS zoom; hero H1 tuned for line count in all four languages.
10. Motion and performance: keep `prefers-reduced-motion` guards; reduce blur radius on small screens; preload only the LCP image; accurate `sizes` per grid.

## 5. Fix plan (phases)

1. Global rules and UI primitives: touch targets, avatar text size, toast role, modal safe-area, DataTable tablet behavior, brand link size.
2. Navigation, drawers, search dialog, language switch accessible name, auth header at 320.
3. Homepage hero composition, hero search fields, property grids/cards, image loading.
4. Property detail: sticky bar spacing/footer behavior, gallery and modal checks, filter sheet footer.
5. Dashboards and admin: workspace sidebar, forms, filters, switch, FAQ target, table breakpoint.
6. RTL/multilingual and dark-mode verification, full QA matrix, before/after captures, reports.
