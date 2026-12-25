# ZKR Estate — Design Review

Date: 2026-12-25
Branches reviewed: `evolution/phase-1-language-switcher`, `evolution/phase-2-hero-search-redesign`, `evolution/phase-3-visual-qa`.

## 1. Before / after

Baseline captures: `discovery/final-evolution/before/`
Phase 1 captures: `discovery/final-evolution/phase-1/`
Phase 2 captures: `discovery/final-evolution/phase-2/`
Phase 3 QA captures: `discovery/final-evolution/phase-3/`

| Area | Before | After | Why it is better |
| --- | --- | --- | --- |
| Language switch | Four boxed buttons `EN FR AR ES` in a bordered strip; hidden below 640 px; no labels or symbols. | One compact trigger (globe + current code + chevron ≤ 110 px) and a popover with all four languages, native names, script glyph tiles, active check mark and full keyboard support. | Less header space, discoverable on every screen (including the mobile drawer), clearly identifies the active language, and avoids flags by design. |
| Light-mode search surface | Opaque pure white `#FFFFFF` card on the dark hero photograph. | Soft translucent cool surface `rgba(249, 250, 251, 0.78)` with a 20 px backdrop blur, subtle border, inset highlight and soft shadow. | The photograph now reads behind the panel while text contrast stays high; removes the harsh white rectangle and eye strain in light mode. |
| Dark-mode search surface | Solid dark card. | Solid dark card with the same dark palette, no blur, refined border/shadow. | Dark identity preserved; no glass regression. |
| Search hierarchy | Buy/Rent control alone above one crowded 5-column row (city, type, bedrooms, budget, button). | Two-tier editorial panel: primary row (Buy/Rent, wide City field with pin, terracotta Search) + hairline + refinements (Type, Bedrooms, Budget with `MAD` unit). | Clear reading order; city and action are prominent; secondary filters no longer squeeze the primary fields. |
| Hero rhythm | Centered stack with large gaps and an unlabelled panel. | Tighter vertical rhythm, "Property search" folio label with zellige star above the panel. | Connects the editorial hero copy to the search experience using the existing Atlantique Editorial language. |
| RTL details | Budget unit was planned as a trailing addon that mirrored to the left and overlapped LTR digits in Arabic. | Budget unit is pinned to the physical right with physical padding; Arabic name in the LTR popover is start-aligned. | Clean Arabic layout at 1440, 390 and 320 px; numbers remain LTR and readable. |
| Theme persistence | Could flash light before the stored dark class re-applied during hydration. | Stored theme is read before the class is applied. | No dark→light→dark flash on reload; dark stays dark through hydration. |

## 2. Ranked focal order (after)

**Homepage hero**
1. Headline — Fraunces display, 64–72 px, chalk on photo.
2. Primary CTA row — terracotta "Browse properties", outlined "List your property".
3. "Property search" label — 13 px semibold, zellige star, chalk on photo.
4. Search panel primary row — City field (48 px, widest control) and terracotta Search; active Buy/Rent in ink pill.
5. Search refinements — Type, Bedrooms, Budget under hairline.

**Search panel controls**
- Labels: 13 px semibold `text-fg` (ink).
- Inputs: 48 px, `bg-white/90` (dark: surface), control border (`#8A9794`, ≥ 3:1).
- Segmented control: 48 px rail (`bg-white/55`, dark: subtle), active pill in `bg-fg text-page` (ink on chalk; chalk on ink in dark).
- Primary action: terracotta `#B54E24` with white text (5.15:1).
- Focus: 2 px zellige/zellige-light ring with 2 px offset (existing global token).

**Language popover**
- Trigger: 44 px tall, globe + code + chevron; border white/20 on ink or control on light surfaces.
- Menu: 240 px wide, surface + hairline + overlay shadow, 44 px rows, active row `bg-subtle`, glyph tile 32 px, check icon in zellige (dark: zellige-light).

## 3. Accessibility considerations

- Language selector uses native `<button>` elements, `role="menu"` with `role="menuitemradio"`, `aria-checked`, `aria-expanded`, `aria-controls`, `aria-labelledby`, `aria-label` that includes the visible code (WCAG 2.5.3), and per-option `lang`.
- Keyboard: Enter/Space/ArrowDown/ArrowUp open; Arrow keys/Home/End move; Enter/Space select; Escape closes and returns focus to the trigger; Tab and outside click close.
- Each language name is marked with its own `lang`; the document `<html lang dir>` continues to update through `LocaleProvider`.
- Every search field keeps a visible `<label>` linked by `id`/`htmlFor`; the budget field links its `MAD` unit through `aria-describedby`.
- Buy/Rent segmented buttons keep `aria-pressed` and a labelled `role="group"`.
- All interactive controls are at least 44 px tall; focus rings are never removed.
- `prefers-reduced-motion` continues to disable animations; the search panel adds a `prefers-reduced-transparency` fallback.
- Decorative glyphs/icons are `aria-hidden="true"`.

## 4. Responsive considerations

- Verified widths: 1440, 1024, 768, 390 and 320 px in EN, FR, AR and ES, light and dark.
- `overflow: 0` on every checked page/viewport combination; `headerOverflow: 0` on all.
- Language popover stays inside the viewport at 1440 (LTR and RTL), and inside the mobile drawer at 390 and 320 px.
- Search panel fields remain ≥ 44 px tall and contain no clipped text at 320 px (single column).
- Header language trigger is shown from 480 px up; on phones the selector lives in the drawer (existing design decision), verified at 390 and 320.

## 5. Limitations

- Visual checks ran in headless Chromium only (no Safari, Firefox, Edge, screen-reader or real-device pass).
- Contrast is checked against the design tokens and composited light surface by calculation; no automated axe/Lighthouse audit was added.
- The backdrop blur is a progressive enhancement with a near-solid fallback for unsupported browsers.
- The hero photograph and logo were not changed.
