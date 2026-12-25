# ZKR Estate — Visual QA (Phase 4)

Date: 2026-12-25
Branch: `evolution/phase-3-visual-qa` (stacked on Phase 2 and Phase 1)
Environment: Windows, Node `v24.21.0`, production build (`npm run build` + `npx next start -H 127.0.0.1 -p 3000`), disposable embedded PostgreSQL 16 in the OS temp folder, seeded with `prisma/seed.ts`. Browser: system Google Chrome via puppeteer-core (headless).

All checks below were executed; raw machine-readable results are committed:

- `discovery/final-evolution/phase-1/language-switcher-checks.json` — 44/44 pass
- `discovery/final-evolution/phase-2/hero-search-checks.json` — 45/45 pass
- `discovery/final-evolution/phase-3/qa-checks.json` — 21/21 pass

## 1. Coverage matrix

### Viewports (DOM checks, light theme)

Pages: `/`, `/properties`, `/properties?status=FOR_RENT&type=Studio&bedrooms=1&maxPrice=1000000`, `/properties/seed-property-9`, `/login`, `/register`.
Locales: EN, FR, AR (RTL), ES.
Viewports: 1440×900, 1024×768, 768×1024, 390×844, 320×720.
Checks per combination: `scrollWidth - innerWidth <= 0`, header overflow `<= 0`, correct `lang`/`dir`, `<h1>` present.

Result: **120/120 combinations passed.**

### Dark theme matrix

Same 6 pages × 4 locales at 1440×900 and 390×844 = **48/48 passed** (dark class applied, no overflow, correct `lang`).

### Language selector (44 checks)

- Trigger: aria-label mentions English (EN), starts collapsed, width ≤ 110 px.
- Menu: 4 items, native names (English, Français, العربية, Español), exactly one checked, focus on active item, inside viewport, no overflow.
- Selection: Español → `lang=es`, `dir=ltr`, title and trigger label update, menu closes, cookie `zkr-locale=es`; persists after reload and navigation; Arabic → `lang=ar`, `dir=rtl`, no overflow, RTL menu inside viewport.
- Keyboard: Escape closes and returns focus; ArrowDown opens and focuses first; ArrowDown moves to next; Enter selects and returns focus; Tab closes.
- Surfaces: 1440 light/dark, 1024 and 768 headers, 390 drawer (menu opens upward inside drawer, French selection works), 320 Arabic drawer, login page 1440/390/320.
- Viewports 1440, 1024, 768, 480, 390, 320: `overflow: 0`, `headerOverflow: 0`, header heights 65–73 px (unchanged range).
- Console errors: none.

### Hero search (45 checks)

- Light panel: `backdrop-filter: blur(...)` present, background `rgba(249, 250, 251, 0.78)`, label colour ink, no overflow.
- Dark panel: `backdrop-filter: none`, solid `rgb(19, 41, 45)`, no overflow.
- Interaction: City "Casablanca" + Type "Villa" + Bedrooms "3" + Budget "5000000" + Rent → `/properties?status=FOR_RENT&city=Casablanca&type=Villa&bedrooms=3&maxPrice=5000000`; Buy/Rent `aria-pressed` toggles; results page shows active filters.
- Default submit → `/properties?status=FOR_SALE`; empty search state renders; no console errors.
- 13 viewport/locale/theme combinations: 1440 EN/AR light and dark; 1024 FR; 768 light/dark; 390 EN/AR/ES light and AR dark; 320 EN/AR light and AR dark — all `overflow: 0`, panel inside viewport, 4 fields ≥ 44 px tall, correct `lang`/`dir`/theme.

### End-to-end QA flows (21 checks)

| Flow | Result |
| --- | --- |
| Theme toggle to dark, reload persistence, return to light | Pass |
| Desktop filters: City Casablanca + Type Villa → 1 result, 2 chips; remove city chip → 2 villas | Pass |
| Mobile 390 filter sheet: opens, selects Villa, apply → `type=Villa`, 2 results, sheet closes, no overflow | Pass |
| Results page: switch to French keeps `type=Villa`, translates H1 and chip aria-label, no overflow | Pass |
| Property detail (seed-property-9): title, price in MAD, agent info, image, no overflow | Pass |
| Login as demo user → `/dashboard`; workspace language menu opens; switch to Arabic RTL with no overflow; dark capture; no console errors | Pass |
| Admin login → `/admin` overview renders, no overflow | Pass |
| Curated screenshots captured (16) with no page errors | Pass |

## 2. Screenshots captured (visual inspection)

Visual inspection was done on the committed JPEGs in `discovery/final-evolution/phase-3/` (and phases 1–2), read back as images.

| File | Content |
| --- | --- |
| `01-home-1440-light-en.jpg`, `02-home-1440-dark-en.jpg` | Hero, search panel light glass / dark solid |
| `03-home-1440-light-ar.jpg`, `04-home-1440-dark-ar.jpg` | Arabic RTL hero and panel |
| `05-home-1024-light-fr.jpg`, `06-home-768-light-es.jpg` | Tablet/desktop layouts, FR and ES |
| `07-home-390-light-en.jpg`, `08-home-390-light-ar.jpg`, `09-home-320-dark-ar.jpg` | Mobile and small mobile |
| `10-properties-1440-light-en.jpg`, `11-properties-1440-dark-en.jpg` | Results page light and dark with active filters |
| `12-properties-390-light-ar.jpg` | Arabic results on mobile |
| `13-detail-1440-light-en.jpg`, `14-detail-390-light-ar.jpg` | Property detail desktop and mobile Arabic |
| `15-dashboard-user-1440-light-en.jpg`, `16-dashboard-user-1440-dark-ar.jpg` | User workspace light and dark Arabic |
| `17-admin-overview-1440-light-en.jpg` | Admin overview |
| `18-login-1440-light-en.jpg`, `19-register-390-light-ar.jpg` | Auth pages |

What was checked in the images: no horizontal overflow, no clipped labels, controls aligned, correct fonts (Fraunces Latin, Lalezar Arabic display, IBM Plex Sans Arabic body), no harsh pure-white search panel in light mode, dark mode unchanged in character, language popover styled consistently in light/dark/RTL, budget `MAD` unit not overlapping digits in Arabic, no overlapping controls in the 320 px header/drawer.

## 3. Issues found and fixed during QA

1. **Theme hydration flash** — `ThemeProvider` applied the default `light` class before reading `localStorage`, which could override the pre-paint `dark` class during hydration (caught by 2 of 48 dark matrix checks). Fixed by gating class application on a `hydrated` flag set in the same effect that reads the stored theme.
2. **Budget `MAD` unit overlapped digits in RTL** — the logical trailing addon moved to the physical left in Arabic over LTR input text. Fixed with physical right placement and physical padding on the budget field; verified in `11-home-1440-ar-light.jpg` (Phase 2) and 390/320 Arabic captures.
3. **Arabic language name alignment in LTR popover** — `dir="rtl"` on the label pushed "العربية" to the far right; removed so all native names align at the start while bidi still renders the Arabic word correctly.
4. **Tablet segmented control width** — the Buy/Rent control stretched full width at 768 px; now auto width from 480 px and full width only on small phones.

## 4. Not verified

- Browsers other than Chrome/Chromium; real iOS/Android devices.
- Automated axe/Lighthouse/Core Web Vitals or screen-reader testing.
- Contrast ratios measured in-browser (tokens were contrast-checked in the design system and the composited light surface was reasoned from `rgba(249,250,251,0.78)` over the dark hero overlay).
- Production deployment (this QA ran against the local production build).

## 5. Gate decision

Design work is verified locally and ready for the TypeScript hardening phase. No regression was found in search behaviour, locale handling, RTL, themes or navigation in the tested flows.
