# M2 — Hero Refinement Report

Date: 2026-12-23
Branch: `m2/frontend-design`
Hero refinement commit: `af6446a6cb179b2a1b17afb540cb2e6cf9b46aa8`

## 1. What existed before

- Two-column chalk hero: left text block, right framed 16:10 photo, full-width
  search panel below; French copy only; ink top navbar.
- Background asset: `public/images/hero/background.jpg` (5574×3716, 3.7 MB). It
  shows a contemporary glass-and-steel rooftop against a dusk sky with the building
  in the lower-right and open sky upper-left.
- Branding: Fraunces display + Inter UI, chalk `#F7F7F3`, ink `#102A2E`,
  terracotta `#B54E24`, zellige `#0E766E`; user monochrome logo in a white tile.
- Hero search panel (`HeroSearch`) already functional with real filters.

## 2. What changed in the hero

Only `src/components/home/hero.tsx`, its props in `src/app/(main)/page.tsx`, and
the Fraunces italic style in `src/app/layout.tsx`:

- **Full-bleed image background** using the existing `background.jpg` with
  `next/image` `fill`, `priority`, `sizes="100vw"`, `object-cover` and a focal
  position (`64% 58%` mobile, `60% 55%` from `sm`) so the architecture stays visible
  on the right behind the centred copy.
- **Dark ink overlay** for legibility: `linear-gradient` in the ZKR ink colour
  (`rgba(13,31,34,0.62) → 0.54 → 0.86`). No glass, blur, glow or coloured gradient.
- **Centred editorial composition** within `max-w-4xl`: zellige eyebrow with the
  ZelligeStar, two-line Fraunces headline, supporting paragraph (`max-w-2xl`),
  CTA row, then the existing `HeroSearch` panel in `max-w-5xl`.
- **Headline:** exact copy in the default locale:
  `Find a place you'll love to` / `call home`. The second line is Fraunces italic
  in a light terracotta tint `#F2B594` (from the brand terracotta family) for
  contrast on the dark overlay. Line break is fixed with two block spans.
- **Supporting text:** exact copy preserved:
  `Discover thousands of properties for sale and rent. Connect directly with verified agents and book viewings in minutes.`
- **CTA buttons:** `Browse properties` (terracotta primary, arrow) → `/properties`.
  `List your property` (transparent outline on ink, plus icon) → `/dashboard/properties`
  for signed-in users, or `/login?callbackUrl=%2Fdashboard%2Fproperties` for guests.
  The existing `/dashboard/properties` page gates by role and shows the honest
  "Espace réservé aux agents" notice for non-agent accounts.
- **Size and spacing scale:** headline 36px at 320, 42px at 390, 52px at 768,
  64px at 1024+, 72px at 1440; supporting paragraph 16–19px; both CTAs 48px tall,
  stacked full-width on mobile, side by side from `sm`.
- **Removed** the old real-count line inside the hero to match the clean reference
  composition; the city section below still shows real counts.
- **Kept** the search panel inside the hero so the hero still starts a real search.

## 3. Assets and identity preserved

| Asset / token | State |
| --- | --- |
| `public/images/hero/background.jpg` | Unchanged. Still suitable: warm dusk architectural photo with space for centred type. No replacement made. |
| `public/logo/ZKR-Monochrome Black.jpg` | Unchanged; still shown in a white tile via `LogoMark`. |
| Property images `public/properties/*` | Unchanged. |
| Fonts / colours / radius / borders | Existing tokens reused. Fraunces now loads its italic cut (needed for "call home"); no new font or colour system. |
| Navbar and footer | Unchanged. |
| Homepage sections below hero | Unchanged. |
| APIs, Prisma schema, dashboard/admin pages | Unchanged. |

## 4. How the reference image influenced the design

- Adopted: full-bleed architectural photo, dark overlay, centred stack, large serif
  headline, italic highlighted second line, restrained supporting paragraph,
  compact CTA row with one solid and one outlined button.
- Rejected: the reference's pink→cyan gradient text and orange pill buttons. The
  highlight uses a flat light terracotta tint, and buttons keep ZKR's small radius
  and terracotta primary colour, so the result stays ZKR Estate.

## 5. Copy and language

- Default locale now shows the exact English hero copy supplied in the brief.
- Arabic locale shows the matching translation and keeps RTL direction:
  `اعثر على مكان تحب` / `أن تسميه وطنًا`; supporting text and buttons are
  translated; the italic style is disabled for Arabic (`rtl:not-italic`) because
  Naskh Arabic has no italic, and the highlight colour remains.
- The rest of the homepage stays French (or Arabic) as before.

## 6. Screenshots (browser preview, production build)

| Width | Screenshot |
| --- | --- |
| 1440 × 900, FR, light | ![Hero 1440](hero/hero-1440.png) |
| 1440 × 900, FR, dark | ![Hero 1440 dark](hero/hero-1440-dark.png) |
| 768 × 1024, FR, light | ![Hero 768](hero/hero-768.png) |
| 390 × 844, FR, light | ![Hero 390](hero/hero-390.png) |
| 320 × 700, FR, light | ![Hero 320](hero/hero-320.png) |
| 390 × 844, AR, RTL, light | ![Hero AR 390](hero/hero-ar-390.png) |

Observed measurements:

| Width | `scrollWidth` | Headline size / lines | CTA size | Hero height |
| --- | --- | --- | --- | --- |
| 1440 | 1432 (no overflow) | 72px, 2 lines | 48px tall | ~824px |
| 768 | 760 (no overflow) | 52px, 2 lines | 205×48 and 203×48 | ~810px |
| 390 | 382 (no overflow) | 42px; line 1 wraps, "call home" on its own line | 320×48 stacked | ~1031px |
| 320 | 312 (no overflow) | 36px; line 1 wraps to 2 lines + "call home" | 280×48 stacked | ~1037px |
| 390 AR | 382 (no overflow) | `lang="ar" dir="rtl"`, Noto Naskh Arabic, no italic | 320×48 stacked | ~similar |

CTA targets confirmed in the DOM: `Browse properties → /properties`,
`List your property → /login?callbackUrl=%2Fdashboard%2Fproperties` for guests.
The signed-in destination `/dashboard/properties` was not exercised in the
browser because there is no local database or `AUTH_SECRET`.

## 7. QA results

| Command | Exit | Result |
| --- | --- | --- |
| `npm run typecheck` | 0 | No errors. |
| `npm run lint` | 0 | 0 errors, 9 warnings (same pre-existing `set-state-in-effect` warnings as M2). |
| `npm test` | 0 | 3 files, 25/25 tests passed. |
| `npm run build` | 0 | `prisma generate && next build` compiled successfully. |
| Dev/prod smoke | 0 | `next start` on `127.0.0.1:3123`: `/` 200 with exact English copy, Arabic cookie returns Arabic hero. |

Not run: E2E suite (needs PostgreSQL and `AUTH_SECRET`), authenticated CTA click
through, and hero with live property data. Screenshots below the hero show the
database error state because no database is configured locally.

## 8. Exact changed files

- `src/components/home/hero.tsx` — rewritten hero.
- `src/app/(main)/page.tsx` — passes `user` to `Hero`; removed unused count query.
- `src/app/layout.tsx` — Fraunces `style: ["normal", "italic"]`.
- `discovery/m2/HERO-REFINEMENT.md` — this report.
- `discovery/m2/hero/*.png` — six screenshots listed above.

No other source, asset, API, schema or dashboard file was modified.

## 9. Commit

- Hero refinement: `af6446a6cb179b2a1b17afb540cb2e6cf9b46aa8`
- Pushed to `origin/m2/frontend-design`; `main` untouched at `c589c1c`.
