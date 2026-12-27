# ZKR Estate — Motion Audit and Motion System

Date: 2026-12-27
Branch: `portfolio/03-motion-system`

## 1. Audit before the change

The application had a strong static visual identity (Atlantique Editorial tokens, Fraunces/Inter/Lalezer/Plex Arabic, zellige star markers) but almost no motion:

- Transitions existed only on color changes and one property-card image scale.
- There was no hero entrance, no scroll reveal, no staggered card entrance, no dialog/drawer/menu enter animation.
- `ease-standard` was used on the property image but was not defined in `tailwind.config.ts`, so it fell back to the default easing.
- `prefers-reduced-motion` reset animation durations, but did not reset animation delays and had no motion tokens.
- The hero image and section entrances appeared instantly at full opacity.

## 2. Library evaluation

The repositories listed in the brief were studied as references. None was installed. Decision: keep the existing stack and implement a small CSS-first motion system (zero new dependencies, zero hydration risk, compositor-friendly transform/opacity).

| Reference | What it offers | Maintenance / licensing (checked Dec 2026) | Decision |
| --- | --- | --- | --- |
| Rellax | ~5 KB vanilla scroll parallax via scroll listeners | Last update Aug 2024; no recent release; MIT | Not installed. A single subtle hero parallax is done with CSS `animation-timeline: view()` and a graceful static fallback. No scroll listener or `requestAnimationFrame` loop is needed. |
| Dynamics.js | Physics-based motion for DOM/SVG | Unmaintained for years; physics not needed for restrained UI | Not installed. CSS transitions with custom easing curves cover the needed press/dialog motion. |
| Barba.js | PJAX page transitions by swapping HTML | Framework-agnostic HTML swapping; its own FAQ recommends framework routing for React/Next instead of Barba | Not installed. It would fight the Next.js App Router and risk history, scroll restoration and hydration problems. |
| Wick | Authoring tool for interactive animation | Not a runtime library | Not applicable. |
| Bounce.js | CSS keyframe generator | Legacy, unmaintained; generates keyframes only | Not installed. Keyframes are written directly in `globals.css`. |
| Anime.js | Timeline/WAAPI animation engine, SVG/DOM/timeline | Actively maintained (v4/v5 in 2026), modular; ~24 KB+ depending on imports | Not installed. It is a good general engine, but the brief asks for subtle, restrained motion; anything more would be an unnecessary dependency and JavaScript payload. |
| Wait! Animate | Controlled looping/timing helper | Small helper; mostly superseded by CSS animations | Not installed. Not needed. |
| Mo.js | Motion graphics toolbelt (bursts, shapes, micro-interactions) | Niche; visual-graphics oriented | Not installed. Playful particles would clash with the architectural real-estate identity. |
| Spirit | Visual timeline authoring tool | Authoring tool, not a runtime dependency | Not applicable. |
| ScrollReveal | Scroll-triggered reveal helper | Last npm release 2021 (`4.0.9`); GPL-3.0/commercial; ~5.7 KB gzip | Not installed. Scroll reveals use CSS `animation-timeline: view()` (Baseline in Oct 2026) with a visible-by-default fallback for browsers without support. No JS observer to clean up. |

Result: **no new npm dependencies**. The motion layer is CSS in `src/app/globals.css` plus Tailwind timing tokens.

## 3. Motion system

Tokens (in `:root` in `globals.css` and `tailwind.config.ts`):

- `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` — strong ease-out for entrances and UI feedback.
- `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` — on-screen movement.
- `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` — drawer enter.
- Durations: fast 120 ms, base 180 ms, media 240 ms (existing Tailwind tokens).
- Tailwind timing utilities added: `ease-standard` (fixes the previously undefined class), `ease-drawer`.

Implemented motion:

| Area | Motion | Where |
| --- | --- | --- |
| Hero | Restrained staggered entrance (eyebrow → title → copy → CTAs → search, 70–300 ms delays) | `src/components/home/hero.tsx`, `motion-enter` / `enter-delay-*` |
| Hero image | Subtle CSS scroll-driven parallax (translate up to 7% at scale 1.06) | `motion-hero-parallax` within `@supports (animation-timeline: view())` |
| Homepage sections | Scroll reveal on cities and capabilities sections | `.reveal` on `src/app/(main)/page.tsx` |
| Property cards | Staggered load-in (55 ms steps, capped at 8) and scroll-friendly card entrance | `PropertyCard` `index` prop, `.motion-card`; used by featured and list pages |
| Card hover | Image zoom gated behind `@media (hover: hover) and (pointer: fine)` | `.media-zoom` in `property-card.tsx` |
| Dialogs | Overlay fade + panel rise/scale (0.98 → 1), 180–220 ms | `Modal`, `ConfirmDialog`, gallery lightbox |
| Menus | Origin-aware popover scale (0.96 → 1) from the trigger, mirroring in RTL | `LanguageSwitch`, navbar account menu |
| Drawers | Inline-start slide-in (mirrored for RTL), 260 ms | Navbar mobile drawer, workspace shell drawer |
| Search | Overlay fade + dialog rise | Navbar global search |
| Press feedback | `scale(0.98)` on active buttons/links, only when motion is allowed | `buttonStyles` (`motion-safe:active:scale-[0.98]`) |
| Toasts | Small rise-in | `ToastProvider` `.motion-card` |
| Loading | Existing pulse skeleton utility; new skeleton states for property list and dashboard | `globals.css`, loading route files |

## 4. Quality and accessibility guards

- Only `transform` and `opacity` are animated; no layout properties.
- All new animations are declared inside `@media (prefers-reduced-motion: no-preference)`, so reduced-motion users see the final state immediately. The global reduced-motion rule also resets `animation-delay` and `transition-delay` and keeps the existing `.motion-safe-transform` reset.
- Hover-only zoom is gated behind `(hover: hover) and (pointer: fine)` so touch taps do not stick hover states.
- Scroll-driven parallax/reveals are wrapped in `@supports (animation-timeline: view())`; unsupported browsers show content normally with no hidden state.
- No scroll hijacking, no timers, no JS observers or event listeners to clean up, no client-side animation state, no hydration mismatch risk.
- RTL is handled with logical `start-0` drawers and mirrored drawer keyframes; menu transform origins account for `dir`.
- Declarative CSS animations do not conflict with Next.js routing, history or scroll restoration.

## 5. Verification

- `npm run typecheck`: 0 errors.
- `npm run lint`: 0 errors, 9 pre-existing warnings.
- `npm test`: 42/42 pass.
- `npm run build`: pass.
- E2E: 39/39 pass.
- Browser QA (headless Chromium, 2026-12-27): 27/27 checks pass in `discovery/motion/qa-results.json` — desktop 1440×900 and mobile 390×844, no horizontal overflow, hero entrance/parallax animations, card stagger and hover zoom, section reveal, menu/dialog/drawer animations, RTL language menu origin, keyboard account menu, reduced-motion context, four locales, property detail metadata and 404 status.
- Not verified: Safari, Firefox, real devices, screen readers. CSS scroll-driven `view()` timelines degrade to static content where unsupported.
