# M3 — Creative Direction

Date: 2026-12-23
Name: **Atlantique Editorial — Le Folio**
Reference anchor: the refined hero (`af6446a`): full-bleed dusk architecture,
deep ink overlay, centred Fraunces headline with italic "call home", terracotta
primary action, one outlined secondary action, the real search panel below.

## 1. Brand personality

A quietly confident Moroccan real-estate atelier. Part architectural monograph,
part trusted agency ledger. Warm in its words, exact in its facts, never
theatrical. The product should feel edited by a person: bold photograph, clear
type, honest data, generous but purposeful space.

## 2. Visual principles

1. **Photography leads; chrome recedes.** Property and city images carry the
   emotional weight. Cards, filters and tables stay flat and quiet.
2. **Paper, ink, terracotta.** Chalk and white are the page; ink is the frame
   (masthead, footer, workspace rail, auth backdrop); terracotta is a signal
   reserved for price, primary action, active markers and one thin accent line.
3. **Rules over boxes.** Use hairlines, top rules and dividers to group content.
   A bordered rounded box must earn its place (inputs, floating panels, tables,
   modal, auth card).
4. **Editorial asymmetry.** Pair a large serif title with a narrower working
   column; use 12-column splits and offsets instead of equal cards everywhere.
5. **One memorable gesture per screen.** Home: hero photo + search. Auth: sharp
   paper card floating over the blurred hero building. Search: photo plates and
   a ruled filter rail. Workspace: ledger of large serif figures.
6. **Quiet craft.** Flat surfaces, 1px hairlines, 2/4/6/8px radii, shadow only
   for overlays and the auth card, transitions only on feedback.

## 3. Typography rules

- **Display (Fraunces):** hero headline, page titles, section titles, property
  card titles, prices in cards/detail, large stat values, auth headings. Weight
  500–600; tight tracking on Latin display; italic only in the hero as the
  brand's signature gesture (not sprinkled into other headings).
- **Working voice (Inter / IBM Plex Sans Arabic):** body copy, labels, buttons,
  tables, metadata, badges.
- **Arabic:** Noto Naskh Arabic for display, IBM Plex Sans Arabic for UI; no
  italics, no uppercase, no letter-spacing; line-height 1.45+ headings, 1.7 body.
- **Hierarchy:** each screen has a stated focal order, for example the auth card:
  heading → card title → field labels/inputs → primary button → cross-link; the
  property card: photo → price → title → location/specs → agent.
- No tiny teal "eyebrow" above every title. Context lines sit below the title or
  become a working meta row.
- No all-caps tracked labels; sentence case throughout.

## 4. Colour usage

Only existing tokens (`tailwind.config.ts` / `globals.css`).

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| Page | chalk `#F7F7F3` | `#0D1F22` | Public pages, workspace canvas |
| Surface | white `#FFFFFF` | `#13292D` | Inputs, cards with real need, auth card, menus |
| Subtle | mist `#EEF0EB` | `#1A3438` | Input fills on focus? table hover, tag backgrounds |
| Ink | `#102A2E` | same | Masthead, footer, workspace rail, auth backdrop base |
| Terracotta | `#B54E24` | `#B54E24` / text `#E08A5C` where needed | Price, primary action, active marker, auth card top rule |
| Zellige | `#0E766E` | focus `#7FD7CF` | Links, active nav accents, focus ring |
| Semantic | existing success/warning/danger/info | same | Status only, always with text/icon |

Rules:
- No gradients except the photographic ink overlay on hero/auth; no gradient
  text, no glass blur panels, no coloured shadows.
- On ink, text is `on-ink` / `on-ink-muted`; on chalk/white, body is `fg` and
  secondary is `muted`.
- Terracotta never decorates empty space; if it appears, it means action, price
  or current state.

## 5. Layout principles

- Container `max-w-content` (1240px), gutters 16/20/24/32px.
- Breakpoints 320 / 390 / 480 / 768 / 1024 / 1280 / 1440. Every page must pass
  scrollWidth ≤ innerWidth at 320, 390, 768, 1440.
- Home rhythm: photo hero (ink) → featured plates (chalk) → city index (surface)
  → capability spread (chalk) → ink footer.
- Auth: full-page photo backdrop (blurred + ink wash), slim top bar with logo,
  language/theme and "Retour au site", centred opaque card (max 452px), optional
  one-line copyright below the card on the backdrop.
- Property search: ruled masthead → 3/9 split (unboxed filter rail sticky on
  desktop; filter sheet trigger on mobile) → photo-plate grid.
- Property detail: 8/4 split; header with title/location; gallery; a hairline
  specification ledger; description; sticky price + agent panel that starts with
  an ink band for the price.
- Workspace: ink rail with terracotta active marker; content masthead with title
  first, context line under it; ledger-style stat band; ruled figures and lists.
- RTL: use logical properties (`ms/me/ps/pe/start/end`, `text-start`, `rtl:rotate-180`);
  verify Arabic at 390 and 1440.

## 6. Image treatment

- Preserve `public/images/hero/background.jpg` and every property photo. No new
  stock assets.
- Hero: full-bleed, dark ink gradient for contrast, focal crop keeping the
  building on the right.
- Auth backdrop: same photo, `filter blur` (~10px) + slight scale to hide blur
  edges + deeper ink wash; the architecture stays legible as atmosphere.
- Property plates: 4:3, `object-cover`, subtle zoom (1.03) on hover with
  `motion-safe`, no borders around the photo except corner radius 6px; status
  stamps stay solid light badges for legibility.
- Gallery: 16:10 main, 5-up thumbnails; badges use ink/white stamps, not glass.

## 7. Interaction principles

- Feedback only: 120–240ms colour/border/opacity transitions; no entrance
  animations, parallax, auto-carousels or scroll effects.
- Every interactive element has a visible `:focus-visible` ring (global zellige /
  zellige-light) and at least a 44px touch target where it is a control.
- Hover never reveals essential content. Password visibility toggle exists on
  login and register; no fake remember-me or forgot-password.
- Loading: button spinner + label; inputs keep values on error; errors are linked
  with `aria-describedby`, announced, and explain recovery.
- `prefers-reduced-motion` removes transforms/animations; `overflow-x: clip` on
  html/body to guard RTL long words.

## 8. Anti-patterns to eliminate

- Equal rounded boxes for every content type.
- Teal eyebrow labels above every heading.
- Three identical feature cards with icon squares.
- Form on a plain split panel with rotated-square decoration.
- Boxed dashed empty states with round grey icon bubbles.
- Full-pill buttons/badges (avatars only), gradient text/blobs, glass panels.
- Decorative numbered markers or step numbers where there is no sequence.
- Fake data, fake verification, fake statistics, dead links.
- All-caps tracked labels, tiny 11px text, italic Arabic.
- `transition: all`, animated width/height, hover-lift cards, coloured shadows.

## 9. Page-specific direction

| Screen | Composition | Focal order |
| --- | --- | --- |
| Sign in | Blurred hero backdrop, centred paper card with 4px terracotta top rule, logo top bar, single column form | Heading → card title → email → password → submit → register link |
| Sign up | Same backdrop/card, single-column form; password and confirm stacked so every field is full width (placeholder stays legible at 320–1440px) | Heading → name → email → password pair → submit → sign-in link |
| Home | Hero (unchanged) → featured photo plates → city typographic index → asymmetric capability list | Hero headline → search → featured photos → cities → capabilities |
| Properties | Ruled editorial masthead → unboxed filter rail → photo-plate grid / ruled empty state | Title/count → filters → photos/prices |
| Property detail | Breadcrumb → title → gallery → spec ledger → description with ink price/agent panel | Photo → title/location → specs → price/agent → description |
| Workspace (user/agent/admin) | Ink rail with terracotta marker → title-first masthead → ledger figures → ruled charts/lists/tables | Page title → primary action → key figures → lists |
| Auth errors/empty | Same calm typography on paper; error alerts keep semantic colour with icon + text; no drama. | Message → recovery action |
