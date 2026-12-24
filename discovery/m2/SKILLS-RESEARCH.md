# M2 — Skills Research

Date: 2026-12-23

This phase was done before frontend implementation. Skills were **read directly from
their official GitHub repositories** (README, `SKILL.md` and source markdown). No skill
was installed through a CLI, and no third-party script was executed. The table below
says what was researched and how it was applied.

## Repositories and skills reviewed

| Repository | File / skill read | Main principles kept | How it shaped M2 |
| --- | --- | --- | --- |
| https://github.com/anthropics/skills | `frontend-design/SKILL.md` | Strong art direction, editorial typography, restrained colour, avoid generic AI template look | Atlantique Editorial direction: Fraunces display + Inter UI, chalk page, ink chrome, terracotta accent, hairline borders, small radii, no gradients/glass/glow |
| https://github.com/vercel-labs/agent-skills | `README.md`, `skills/web-design-guidelines/SKILL.md` | Accessible semantics, keyboard support, focus visibility, form labels, reduced motion, contrast | Dialog/alertdialog patterns, focus trap + focus return, 44px touch targets, visible focus outline, `aria-invalid`/`aria-describedby`, `prefers-reduced-motion`, tabular figures |
| https://github.com/vercel-labs/agent-skills | `skills/react-best-practices/SKILL.md` | Server components by default, small client islands, stable keys, avoid unnecessary client state | Public pages are Server Components (home, search results, property details, admin overview/analytics/agents/help). Client components only for forms, filters, modals, charts and workspace navigation |
| https://github.com/vercel-labs/web-interface-guidelines | `command.md` | Interface review checklist: hierarchy, spacing, states, copy, interaction feedback | Empty/loading/error states on every data view; truthful copy; no fake metrics; consistent headers and toolbars |
| https://github.com/GoogleChrome/modern-web-guidance | `responsive-design.md` | Mobile-first, fluid layout, logical properties, container constraints, touch target size | Logical utilities (`ms-*`, `me-*`, `start-*`, `end-*`, `text-start`, `border-s`), `min-h-11` controls, container `max-w-content`, breakpoints 360/480/768/1024/1280/1440 |
| https://github.com/southleft/skills-for-figma | Repository README / accessibility guidance | Accessibility principles, contrast, semantics, focus order | Combined with WCAG 2.2 references from M1 (`discovery/m1-design/ACCESSIBILITY-RTL.md`): landmarks, skip link, one H1 per page, ARIA tabs/dialog, screen-reader summaries for charts |
| https://github.com/orgs/community/discussions (search) and https://github.com/vercel/next.js docs | Next.js App Router guidance (search excerpts) | Async `searchParams`/`params`, metadata exports, `next/font`, `next/image` | Used in this Next.js 16.5.3 app: `await params`, `await searchParams`, `next/font/google`, `next/image` with `sizes`, `priority` only on hero/featured |

## Existing project references used

- `discovery/m1-design/DESIGN-DIRECTION.md`, `DESIGN-SYSTEM.md`,
  `RESPONSIVE-SPECIFICATIONS.md`, `ACCESSIBILITY-RTL.md`,
  `INTERACTION-SPECIFICATIONS.md`, `IMPLEMENTATION-ROADMAP.md`,
  `DESIGN-REVIEW-CHECKLIST.md`.
- `discovery/M0-HANDOFF.md` for security constraints (safe selects, role checks,
  rate limits, image allowlist, secure redirects).
- WCAG 2.2: target size (2.5.8), focus appearance (2.4.11/2.4.13), contrast 4.5:1
  text, reflow at 320 CSS px (1.4.10).

## How this influenced concrete decisions

1. **No new dependencies.** The existing stack (Next.js 16, React 18, Tailwind,
   react-hook-form + zod, lucide-react, next-auth) already covers the needs.
   Internationalisation uses a small typed helper (`t(fr, ar)`) plus a cookie-backed
   `LocaleProvider`; no i18n library was added.
2. **Server-first rendering.** Home, search results, property details, admin
   overview, analytics, agents and help read Prisma on the server. Client islands
   exist only where interaction is required (navbar, filters, favorite button,
   contact/appointment modals, workspace CRUD, messages, settings).
3. **Tokenised design system.** `tailwind.config.ts` and `globals.css` define CSS
   variable surfaces (`page`, `surface`, `subtle`, `line`, `control`, `fg`, `muted`,
   `focus`) so light and dark themes share one class vocabulary.
4. **RTL with logical properties.** All spacing and borders use logical utilities.
   Numeric controls (price, surface, phone) use `dir="ltr"`; prices and surfaces are
   wrapped in `<bdi dir="ltr">`; dates use `Africa/Casablanca` with Latin digits in
   Arabic (`ar-MA-u-nu-latn-ca-gregory`).
5. **Honest UI.** Fake trend badges, fake profile completion, fake "verified agent"
   labels and decorative gradients were removed. Admin help and settings copy state
   which features do not exist yet (role editing in UI, maintenance enforcement).
6. **State completeness.** Every fetch-driven view has loading skeletons, error
   alert with retry, and an empty state with a useful next action.

## Limits

- Skills were not installed into an agent runtime; this file records reading and
  application, not installation.
- `skills-for-figma` was consulted for its accessibility principles only; Figma was
  out of scope by instruction.
