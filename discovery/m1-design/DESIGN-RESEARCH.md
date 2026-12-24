# ZKR Estate — M1 Design Research

Date: 2026-12-22
Phase: M1 — Design Foundation & Figma (design-only; no frontend implementation)
Branch: `m1/design-foundation` (created from `main` at `c589c1c`)
Initial HEAD: `c589c1c294b5681bc686c62930c4fc43dbe1e5de`
M0 status at start: MERGED — VERIFIED; `m0/stabilization` intact at `afa29ac`; main clean and synced with `origin/main`.

---

## 1. Pre-flight repository inspection

### 1.1 Repository state

- Working tree clean before branch creation; `main` = `origin/main` = `c589c1c`.
- M0 merge commit `4d1107f` plus handoff commit `c589c1c` are on `main`.
- No M0 regression was found that affects design work. M0 work was not reopened.

### 1.2 Architecture and routes inspected

Next.js 16.5.3 App Router, React 18.3.1, TypeScript, Prisma 5.22 + PostgreSQL, Auth.js v5 beta (credentials, JWT), Tailwind CSS 3.4, lucide-react, Zustand, React Hook Form + Zod 4, Vitest.

Page routes (20 `page.tsx` files):

| Area | Routes |
|---|---|
| Public / auth | `/` (home), `/properties`, `/properties/[id]`, `/login`, `/register` |
| User / agent workspace | `/dashboard`, `/dashboard/favorites`, `/dashboard/messages`, `/dashboard/appointments`, `/dashboard/profile`, `/dashboard/properties` (AGENT/ADMIN) |
| Admin | `/admin`, `/admin/users`, `/admin/properties`, `/admin/agents`, `/admin/messages`, `/admin/appointments`, `/admin/analytics`, `/admin/settings`, `/admin/help` |

API routes: `/api/auth/[...nextauth]`, `/api/users`, `/api/users/[id]`, `/api/properties`, `/api/properties/[id]`, `/api/favorites`, `/api/messages`, `/api/appointments`, `/api/admin/settings`, `/api/health`.

UI components (28 files): `ui/` (button, input, select, textarea, badge, modal, confirm-dialog, data-table, empty), `layout/` (navbar, footer), `home/` (hero, stat-card), `property/` (property-card, property-gallery, agent-card, featured-properties), `search/search-section`, `dashboard/` (sidebar, hero-section, stats-card, stats-grid, charts-grid, activity-feed, quick-actions, account-card), `providers/` (theme, toast).

### 1.3 Styles, assets and typography inspected

- Fonts: Inter (`--font-sans`) and Fraunces (`--font-display`) via `next/font/google`; Latin subset only. `globals.css` has HSL tokens and `.dark`; public pages are light with terracotta `#C65A1E` and navy `#0F4C81`; dashboard and admin are hard-coded dark (`bg-[#09090B]`) with indigo/pink gradient icons, glass blur and glow.
- Existing brand assets (must be preserved, not replaced casually):
  - `public/logo/zkr.jpg` — 40 KB, dark charcoal square tile with a white angular ZKR monogram and cyan/green edge light.
  - `public/images/hero/background.jpg` — 3.7 MB modern real-estate background used by the home hero.
  - `public/properties/property1.jpg` … `property9.jpg` — nine property images (about 19 MB total; several are 2–5 MB, property1 is 103 KB, property2 75 KB).
  - `public/screens/screen1.JPG` … `screen4.JPG` — existing app screenshots (README).
- Existing seed data: 9 properties in Casablanca, Rabat, Tangier, Agadir, Marrakech; types `Penthouse`, `Villa`, `Apartment`, `Loft`, `House`, `Condo`, `Studio`; prices are plain numbers formatted in USD via `formatPrice`; no neighborhoods, condition, amenities, agency or owner fields.
- Existing root layout is `<html lang="en">` and all UI copy is English; no locale routing or RTL styles.

### 1.4 Existing strengths to keep

- Clear route and role separation (USER, AGENT, ADMIN) and a working auth/authorization baseline from M0.
- Good editorial intent in the current font pairing (Fraunces + Inter) and in several modern property photos.
- Consistent icon family (lucide-react), existing UI primitives (`Button` variants/sizes, `Input`, `Select`, `Modal`, `Badge`, `Empty`, `ConfirmDialog`, toast provider) and an existing keyboard search palette (`Ctrl/Cmd+K`).
- Existing public dark mode toggle and existing security headers/CSP; these are not to be removed.

### 1.5 Existing design weaknesses to fix

| Area | Observed weakness | Design response |
|---|---|---|
| Visual system | Public light/terracotta vs permanently dark dashboard/admin; indigo/pink gradients, glass cards, blur blobs, glow icons | One "Atlantique Editorial" system for public and workspace; light default; token-based dark mode later |
| Hero | Large dark gradient hero with pulsing pill, gradient text, glassmorphism search bar, fake "10,000+ properties" | Photo-led editorial split hero; solid search card; real counts or no stats |
| Identity | Existing logo has cyan/teal + dark tile, but UI uses terracotta/navy separately | Reconcile via deep Atlantique ink + Zellige teal echo + terracotta signal accent |
| Cards | 1.6rem radius, floating glass badges, hover lift, heavy shadow, heart inside link, only first image | 4–6px radius, hairline border, flat cards, accessible heart button outside link, complete gallery |
| Market fit | USD `$`, "New York" placeholder, fake US phone/address; no MAD, no French/Arabic, no neighborhoods | French-first copy, MAD/DH display, Moroccan cities/quartiers, Arabic RTL-ready layout |
| Search | Backend supports `type` and price range but UI omits them; filters not read back into controls; no sort/pagination | Full filter panel, URL state, chips, sort/pagination designed (backend work marked proposed) |
| Dashboard | Fake +12%/+24% trends, fake profile completion, tiny 11px low-contrast labels, floating FAB + drawer | Real metrics only, readable type scale, one navigation pattern, light workspace, mobile drawer |
| Accessibility | Labels not wired (`id`/`htmlFor`), errors lack `aria-invalid`/`aria-describedby`, modal has no dialog role/focus trap, icon-only buttons lack names, no skip link, no reduced motion | WCAG 2.2 AA component specs, keyboard maps, contrast table, focus and error rules |
| Assets | 3.7 MB hero background; 2–5 MB property photos; mixed photo quality (some generic suburban US homes, some modern apartments) | Keep assets; optimize delivery in M2; propose curated Moroccan photography only with approval |
| States | No skeletons on public pages, no error boundaries/not-found, native `confirm()` in agent page | Loading/empty/error states and consistent confirm dialog specs |

### 1.6 Existing capabilities (must not be omitted)

- Public: browse properties, server-side filters (city, status, bedrooms, bathrooms, price, text query), search palette, featured properties, property details, favorites toggle on details, message agent (logged in), book appointment (logged in), theme toggle, login, registration (always USER), logout, admin/user pages protected by proxy/layout.
- User dashboard: overview with real counts and 30-day charts, favorites, appointments, messages, profile edit (name, phone, avatar URL; email read-only in practice), logout.
- Agent dashboard: everything above plus "My Properties" list + create/edit/delete property, confirm/cancel appointments on owned listings.
- Admin: overview, properties management (search, status filter, sort, delete), users (list, search, role filter), agents list, messages oversight (read-only), appointments (confirm/cancel), analytics (signups/listings 30 days, status mix, top cities), settings (site name, support email, maintenance mode feature flag), help page (FAQ + support email, read-only after M0.2).
- Not present today (must be clearly marked proposed): sort & pagination API, neighborhood field, condition/amenities, agency/owner model, public agent/agency profile, verified badge, role management/user suspension, editable help/ticketing, unread-message state in UI, WhatsApp deep link, notifications, image uploads, password reset/email verification, map search, multilingual routing (FR/AR), i18n strings.

---

## 2. Moroccan real-estate market research

Method: public pages and search-result extracts for Moroccan platforms were reviewed on 2026-12-22. These were not logged-in, app-store executable, or paid flows, and competitors change often. Findings are used as UX patterns to learn from, not visuals to copy.

### 2.1 Moroccan platforms reviewed

| Platform | Source | Observed experience | Lessons for ZKR Estate |
|---|---|---|---|
| Mubawab Maroc | https://www.mubawab.ma/ ; https://www.mubawab.ma/about | French-first portal with Arabic, English, Spanish, Italian and Dutch language options; sale/rent/new/vacation entry points; property type shortcuts including appartements, terrains, villas, locaux commerciaux, maisons, riads, bureaux; popular cities Casablanca, Marrakech, Tanger, Agadir; app store listing mentions price/date/surface/region/category filters, saving preferences and new-listing/price alerts, and contacting advertisers by phone or email. | Prominent sale/rent switch; city and type shortcuts; alert/saved-search expectations; contact options; FR/AR language switch visible at top level; riad is a first-class Moroccan type. |
| Avito Maroc Immobilier | https://www.avito.ma/fr/maroc/immobilier | Large general classifieds marketplace with an Arabic switch on the homepage; immobilier filters include price in DH, city/sector, bedrooms, total surface in m², bathrooms, condition, apartment type, standing, floor, building age, seller type; sorting includes relevance, price ascending/descending; breadcrumb (Accueil > Avito Immobilier). | Filters must speak local units (DH, m², chambres, secteur/quartier); condition and seller type are expected by Moroccan users; sort options are baseline; a clean category breadcrumb helps orientation. |
| WassitPro | https://wassitpro.com/fr/ | Search form with Acheter/Louer, city, property type, min/max price; positions itself on a verification/validation workflow, structured requests and transparent follow-up; multilingual French, Arabic, English; Android app; demo listings carry a "Vérifié" badge. | Trust is the differentiator: verification must be real and visible; structured visit/contact requests are valued; multilingual FR/AR/EN is the local standard. |
| Immofind | https://immofind.ma/faq | Moroccan platform since 2023; says each listing is checked before going live; buyers/renters can save favorites and searches, receive alerts, contact advertisers by call, WhatsApp, message or visit request; mobile app with map and around-me search. | WhatsApp is a primary contact expectation in Morocco; visit requests and saved searches are expected; "verified" only works if moderation exists. |
| Logeland | https://logeland.com/fr | Positioned around verified listings in 22 Moroccan cities with direct owner/agency contact; search by Acheter/Louer/Vacances, location and property type; median asking price per city; support contact. | Local trust signals and clear direct contact; distinguish owner vs agency; price context per city is valued. |
| Immohajir | https://immohajir.com/ | Search by property type, transaction (sale, long rent, seasonal rent) and city; interactive map; filter panel; sort by recent, lowest/highest price, largest m², bedrooms, bathrooms, featured; save/compare. | Filters and sorting are table stakes; map/compare are later differentiators; seasonal rent is a distinct Moroccan journey (not in ZKR scope now). |
| Hespress Immobilier | https://immo.hespress.com/fr/aide | French/Arabic/English help; search by city, neighbourhood, type, price range, surface and bedrooms; moderation before publication; contact form + phone on each listing. | Neighborhood-level search and moderation are anticipated; forms ask for name, email and message; moderation status should be explained. |
| HabitatMaroc | https://habitatmaroc.com/fr | Search, draw-on-map area, verified listings, buyer alerts, agency directory, price per m² by city/neighbourhood. | Neighborhood and map discovery are common; agency directory is useful for credibility. |
| DARWEB | https://darweb.ma/ | Verified listings and charte qualité, professional dashboard, agency/promoter plans, multilingual FR/AR/EN/NL/ES/Darija, AI search, estimation. | Clear professional workspace and certification are desirable; avoid over-claiming features ZKR does not have. |
| BabDar / market comparisons | https://babdar.com/blog/sites-immobiliers-maroc-avito-mubawab-babdar ; https://www.stoniz.co/blog/avito-mubawab-immobilier | Comparisons note Avito's volume but lighter structure/uneven listing quality and WhatsApp/call handoffs; Mubawab's richer property filters (surface, neighborhood, elevator, floor, terrace, security, pool) and professional focus. | ZKR can differentiate with a calm, structured, trustworthy listing format rather than volume or clutter. |

### 2.2 International references (patterns, not visuals)

Studied via the M0 discovery report and publicly known patterns from Zillow (US), Rightmove (UK), Property Finder (UAE) and Airbnb/Booking-style booking flows:

- Search-first homepage with one dominant location/transaction/budget task, not a brochure.
- URL-driven search with visible result count, active filter chips, sort, pagination/load-more, and back/forward preserving state.
- Photo-led listing cards with a clear local price, location, beds/baths/area, status and save control that works.
- Property detail: gallery grid + thumbnails/fullscreen on desktop, swipe + counter on mobile; key facts strip; clear description; agent/agency identity; sticky price/contact block on desktop; sticky price/CTA bar on mobile.
- Contact and visit flows with explicit confirmation states and a record in the dashboard; response expectations and trust cues are visible.
- Workspace dashboards organized by task, with one primary page action, consistent tables/cards, clear status badges, and real data only.

### 2.3 Moroccan market requirements mapped to ZKR capability

| Requirement | Current ZKR status | Design treatment |
|---|---|---|
| Moroccan cities and neighbourhoods | Cities exist in seed/data; neighbourhood field does not exist in schema or UI | City is V1; Quartier shown as a "proposed" slot in cards/details/filters and roadmap M3/M6 (schema + validation + seed). Suggested neighbourhood examples: Anfa, Maarif, Gauthier, Bourgogne, Hay Riad, Agdal, Souissi, Gueliz, Hivernage, Marina, Malabata, Founty. |
| MAD / DH pricing | `formatPrice` uses `en-US` + USD; no currency field | Display `1 250 000 MAD` / `12 500 MAD/mois` in French; `MAD` code plus `DH` in explanatory copy; tabular numbers; proposed formatter locale `fr-MA` / `ar-MA` with Latin digits. Data is numeric in DB; schema currency refinement is a future task. |
| Sale and rental journeys | Status enum `FOR_SALE`, `FOR_RENT`, `SOLD`, `RENTED`; UI has Buy/Rent links and status filter | Clear transaction switch "Acheter / Louer"; rental suffix `/mois`; status badges; seasonal rental is out of scope (not in data model). |
| Property types | Free-text `type` string in DB; seed has Apartment, Villa, Penthouse, Loft, House, Condo, Studio | Keep current values in V1; design type selector with common Moroccan types (Appartement, Villa, Maison, Riad, Studio, Penthouse, Loft, Bureau, Terrain, Commercial); enum + "Riad" additions are proposed M3/M6. |
| Surface (m²), bedrooms, bathrooms | Existing fields `area` (Int), `bedrooms`, `bathrooms` | Key facts row on cards/details; filter inputs for bedrooms, bathrooms and (proposed) min surface; use `m²` with non-breaking space. |
| Property condition and amenities | Not in schema | Clearly marked proposed: condition chips (Neuf, Très bon état, Bon état, À rénover) and amenities (ascenseur, parking, piscine, terrasse, sécurité, climatisation). Design slots/filters in future-ready documentation only; no fake data in V1 frames. |
| Agent and owner distinctions | All properties belong to a `User` with role AGENT/ADMIN; no owner role/field; "Verified Agent" label is currently hard-coded | Show real role ("Agent", "Administrateur"); remove unverified claims from V1 copy. Agent/agency/owner profiles and verification are proposed M5/M6 with schema/routes/moderation. |
| French-first with Arabic RTL readiness | All UI English, `<html lang="en">`; fonts Latin only | French is the default mockup language; Arabic RTL frames and rules are provided; add Arabic font fallbacks and logical layout rules. English can remain an optional later locale. |
| Clear location and contact | City, agent email/phone available; footer has owner contact; no WhatsApp per agent, no map | Show city, agent name/role, email/phone when present; copy contact details must be real; WhatsApp/map are proposed future features. |
| Trust and credibility | Real moderation/verification does not exist; hard-coded stats and "Verified Agent" undermine trust | Replace fake counters and badges with factual product capabilities (direct messaging, online viewing requests, favorites); verification/moderation is a future workflow, not a visual claim. |

### 2.4 Design implications

1. **Local-first is not cosmetic.** Prices, units, cities, neighborhoods and French/Arabic order change layout lengths and data models. Arabic labels are often shorter in width, French are longer; every component must be tested with both and with realistic MAD amounts (`1 250 000 MAD`).
2. **Photography is the product.** Filters and badges support the photo and facts; avoid decoration that competes with listing imagery. Keep existing assets; improve loading/compression before replacing imagery.
3. **Trust must be earned by evidence.** No invented counters, reviews, response rates or verification marks. Use real counts, clear status, moderation later.
4. **Mobile is the default for browsing.** Sticky CTA, bottom sheets and one-column cards must make contact/booking effortless in one hand. Desktop remains an editorial browse experience.
5. **Differentiation is calm clarity.** Moroccan competitors are dense with filters and upsells; ZKR can win with an editorial, calm, high-contrast listing experience that is still complete on filters, gallery, contact and dashboard workflows.
6. **WhatsApp and map expectations are real but not in current scope.** Document as proposed roadmap items; do not draw fake WhatsApp buttons or maps in V1 frames without the capability.

---

## 3. Accessibility and RTL research inputs

- WCAG 2.2 AA is the target. Key references: W3C "What's New in WCAG 2.2" (https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/), Understanding 1.4.3 Contrast (https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), 1.4.11 Non-text Contrast (https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html), 2.4.7 Focus Visible (https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), 2.4.11 Focus Not Obscured (https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), 2.5.8 Target Size Minimum (https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), 2.3.3 Animation from Interactions (https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html, AAA technique C39 referenced for reduced-motion practice), and Technique C39 (https://www.w3.org/WAI/WCAG22/Techniques/css/C39).
- Arabic/RTL: W3C bidi tutorial (https://www.w3.org/International/tutorials/bidi-xhtml/), W3C "Structural markup and right-to-left text in HTML" (https://www.w3.org/International/questions/qa-html-dir), W3C "Inline markup and bidirectional text in HTML" (https://www.w3.org/International/articles/inline-bidi-markup), W3C "Strings and bidi" (https://www.w3.org/International/articles/strings-and-bidi), MDN CSS logical properties (https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values), MDN `dir` (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/dir).
- Product requirement: WCAG 2.2 AA, 24×24px minimum target with 44×44px project target for mobile, visible focus, no keyboard traps, no color-only status, labeled inputs, semantic landmarks, reduced motion.

---

## 4. Research conclusion

The current application has a solid functional base and some good raw ingredients (Fraunces/Inter, photography, logo mark with an Atlantic cyan-green light), but its visual language is split and its copy/data do not reflect the Moroccan market. The selected direction — **Atlantique Editorial** — keeps the existing typography and assets, replaces the glass/gradient/dark-SaaS look with an editorial real-estate catalogue, and makes French-first + Arabic RTL, MAD pricing, accessible components and real trust signals first-class.

No frontend code, assets, schema, dependencies, routes or API behavior were changed in this research phase.
