# M2 — Design Review

Date: 2026-12-23
Direction: Atlantique Editorial (from `discovery/m1-design/`).

## What was reviewed

- Source review of every rewritten component and page against `DESIGN-SYSTEM.md`,
  `DESIGN-DIRECTION.md`, `RESPONSIVE-SPECIFICATIONS.md`,
  `ACCESSIBILITY-RTL.md`, `INTERACTION-SPECIFICATIONS.md`,
  `DESIGN-REVIEW-CHECKLIST.md`.
- Live review with the local browser preview (Chromium, dev server on
  `127.0.0.1:3123`) at 1440×900 and 390×844 for: homepage (FR), `/properties`
  (AR/RTL), `/login` (FR and AR/RTL).
- DOM/overflow measurements via the browser.

## What was checked and observed

| Check | Result |
| --- | --- |
| Homepage 1440 FR | Rendered: ink navbar with white-tile monochrome logo, chalk hero, Fraunces headline, 16:10 hero photo, hero search panel, cities section, capabilities, ink footer. `scrollWidth` 1432 ≤ 1440 (no horizontal overflow). |
| Homepage 390 FR | Single column, full-width CTAs, stacked search fields, 2-column city links at 390, stacked capability cards, 2-column footer links. `scrollWidth` 382 ≤ 390. No layout clipping. |
| `/properties` 1440 AR/RTL | `lang="ar" dir="rtl"`; breadcrumb, heading and filter sidebar mirrored correctly; sticky filter panel; DB-error empty state visible with retry; no horizontal overflow (1432). |
| `/login` 1440 FR | Split layout: ink editorial panel (brand, headline, 3 feature bullets, copyright) + chalk form panel (eyebrow, display heading, panel with email/password, terracotta submit, register link). `scrollWidth` 1440. |
| `/login` 1440 AR/RTL | Mirrored correctly: panel on the right, form on the left, labels right-aligned, password eye at the inline end, Arabic display/body fonts active. Brand name kept on one line after the wrap fix. |
| Theme | Light default with CSS variables; dark class tokens defined. Dark mode was not visually reviewed in the browser. |
| Contrast | Tokens chosen from DESIGN-SYSTEM: `fg #14201F` on `#F7F7F3`/`#FFFFFF`, `muted #56615E` on white (≈6.6:1), terracotta `#B54E24` text on white (~4.6:1) used mostly on large/semibold text; white on terra button (`#B54E24`) ≈4.6:1. Ink panels use `#F5F4EF` and `#B8C4C1` on `#102A2E`. |
| No generic AI styling | No gradients, glass blur, glow, 3D or oversized radii. Hairline borders, 2–8px radii, flat panels. No fake stats/trends/"Verified Agent". |
| Images | Existing hero and property images untouched; cards use `next/image` with `sizes` and an icon fallback block; heroes/featured first cards use `priority`. |

## Issues found during review and fixed

1. **Navbar active state.** `/properties`, `Acheter`, `Louer` were all underlined on
   `/properties` because only the pathname was compared. Fixed with `useSearchParams`
   so query links only activate on matching `status` and `Biens` is inactive when a
   transaction filter is active.
2. **Numeric fields in RTL.** Budget placeholders rendered with reversed space groups
   (`000 000 5`). Numeric inputs (filters, hero search, property form, phone) now use
   `dir="ltr"`; displayed prices/surfaces remain isolated with `<bdi dir="ltr">`.
3. **Brand wrapping in Arabic headings.** `ZKR Estate` split across lines in the
   auth aside. Brand span is now `dir="ltr" whitespace-nowrap` in auth panel, login
   and register headings.

## Remaining visual observations

- With no database configured, homepage "Sélection du moment" and `/properties`
  show the error states; real property cards, featured layout and detail gallery
  could not be visually reviewed with live data (DB unavailable locally).
- Workspace shell (dashboard/admin) visual review could not be done in the browser
  because authenticated pages require PostgreSQL + `AUTH_SECRET`; layout was
  verified by build, typecheck and server-side auth redirect checks only.
- `Modal` close button has a fixed French `aria-label="Fermer"`. Arabic screen
  readers hear "Fermer"; low impact, listed in `REMAINING-ISSUES.md`.
- Small brand tile `LogoMark` renders the black-on-white JPG at 30–40px; legibility
  is acceptable in the reviewed screenshots.
