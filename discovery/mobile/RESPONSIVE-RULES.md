# ZKR Estate — Responsive Design Rules

These rules extend the existing *Atlantique Editorial / Le Folio* design system; they do not replace it.

## 1. Breakpoints (existing Tailwind scale)

| Token | Width | Use |
| --- | --- | --- |
| base | 320–359 | Smallest phone. Single column, compact spacing. |
| `xs` | 360 | Standard small phone. Hero H1 can step up; stacked controls may become 2 columns where text fits. |
| `sm` | 480 | Large phone. Property grids become 2 columns; hero CTAs can sit side by side. |
| `md` | 768 | Tablet. Workspace icon-rail has no wordmark; tables stay stacked cards. |
| `lg` | 1024 | Desktop. Full navigation, workspace sidebar with labels, semantic data tables. |
| `xl` | 1280 | Wide desktop. 3-column property grids. |

## 2. Layout

- Design mobile-first; add complexity only when the wider viewport has room.
- Never allow document-level horizontal scrolling at 320 px (WCAG 1.4.10).
- Fixed horizontal padding: `container-app` (`px-4` → 16 px on phones).
- Property grids: 1 column below 480 px, 2 columns from 480 px, 3 columns from 1280 px. The same rules apply on home, listings and favorites.
- Data tables become stacked cards below `lg` (1024 px). Any remaining table is wrapped in a contained `overflow-x-auto` so it can never clip the page.
- Fixed bottom bars reserve their real height in page padding (plus `env(safe-area-inset-bottom)`) and disappear while the footer is in view.
- Sheets and modals keep their primary actions in a footer that stays visible; only the middle content scrolls.

## 3. Touch and input

- Touch target: at least 44×44 CSS px for standalone controls (WCAG 2.5.5 heuristic; WCAG 2.5.8 AA minimum is 24×24).
- Expand hit areas with padding and compensating negative margins when the visible element must stay small.
- Inputs and selects are at least 48 px tall and use 16 px text on mobile (prevents iOS zoom).
- Segmented controls keep a 44 px inner button inside a 48 px track.
- Never place interactive elements under a decorative overlay; decorative layers keep `pointer-events-none`.

## 4. Typography

- No user-facing text below 12 px (decorative avatar initials included, at 12 px minimum).
- Hero H1: 32 px at 320 px, 36 px from 360 px, 52 px from 480 px, 64 px from 1024 px; balanced wrapping (`text-wrap: balance`).
- Arabic display type uses Lalezar at 1.4 line-height; body uses IBM Plex Sans Arabic at 1.75.
- Prices and phone numbers stay LTR-isolated (`<bdi dir="ltr">`) inside Arabic text.

## 5. Navigation and overlays

- Mobile navigation lives in a start-edge drawer: logo, primary links, account links, sign in/create account, language switch and theme toggle. It scrolls inside, respects safe-area, traps focus, closes on Escape/backdrop/link and returns focus to the trigger.
- Language popover: 240 px wide, opens below in the header or above in the drawer, stays inside the viewport in LTR and RTL. Trigger accessible name starts with the visible locale code (`EN — Language: English`).
- Global search dialog fits the viewport at 320 px, focuses the input, closes on Escape and returns focus to the trigger.
- Auth header: below 360 px the wordmark is hidden so the back link, language trigger and theme toggle fit without clipping.

## 6. Direction and themes

- Use logical utilities everywhere (`start`/`end`, `ms`/`me`, `ps`/`pe`, `text-start`/`text-end`).
- Keep existing light/dark tokens. Hero search panel stays translucent + blurred in light and solid in dark; blur radius is reduced on small screens.
- `prefers-reduced-motion` and `prefers-reduced-transparency` stay respected.

## 7. Performance

- Only the hero/LCP image is preloaded; featured images below the fold are lazy.
- `sizes` matches the real grid column count at each breakpoint.
- No new runtime dependency or client-side state library for layout.
