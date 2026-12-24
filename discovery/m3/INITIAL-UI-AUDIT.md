# M3 — Initial UI Audit

Date: 2026-12-23
Branch at audit: `m3/creative-redesign`, started from `b6bee1f` (M2 tip).
Server: production build served at `http://127.0.0.1:3123`.

## 1. Git state before any change

- Current branch: `m2/frontend-design` at `b6bee1f` (clean relative to own work).
- Verified commits: `a3535fc` M2 implementation, `f540a71` M2 reports, `af6446a`
  hero refinement, `b6bee1f` hero report update. `main` was at `c589c1c`.
- Uncommitted user work, left untouched:
  `D public/logo/zkr.jpg`, `?? "public/logo/ZKR-Monochrome Black.jpg"`,
  `?? AGENTS.md`.
- Remote: `origin` → `Zakariaa-Adli/ZKR-Estate`.
- Read: all files in `discovery/m1-design/` and `discovery/m2/`.

## 2. Audit method and limits

- Captured live pages with the browser preview at 1440×900 and 390×844, light
  theme, French locale. Screenshots are in `discovery/m3/audit/`.
- No local PostgreSQL or `DATABASE_URL` exists, so `/properties` shows its
  database-error state. Authenticated dashboard/admin screens redirect to
  `/login` and were audited from source, not from screenshots. This is a
  standing M2 limitation, not a regression.
- The new hero (`af6446a`) is the visual reference. The audit asks a single
  question: why does everything around it look less designed than the hero?

## 3. Screenshots captured

| Screen | 1440 | 390 |
| --- | --- | --- |
| Login | ![Login 1440](audit/login-1440.png) | ![Login 390](audit/login-390.png) |
| Register | ![Register 1440](audit/register-1440.png) | ![Register 390](audit/register-390.png) |
| Properties | ![Properties 1440](audit/properties-1440.png) | ![Properties 390](audit/properties-390.png) |
| Home | (hero captured in M2) | ![Home 390](audit/home-390.png) |

## 4. Why the current UI feels AI-generated

### 4.1 One box style for everything

`surface-panel` (`rounded-md border border-line bg-surface`) plus `p-5` is the
default container for the desktop filters, the price block, the agent card, every
stat card, the charts, the activity feed, quick actions, the account card and the
home capability cards. When every object is the same rounded white box, nothing
carries more weight than anything else and the page reads as a component demo.

### 4.2 Authentication is a generic split template

- `src/app/(auth)/layout.tsx` is a 50/50 split: an ink panel with two rotated
  square outlines (`-end-24 ... rotate-45 border border-white/10`) and a centred
  form on chalk. This is the stock SaaS sign-in pattern; the hero photograph is
  not used at all.
- The card is a plain white `.surface-panel` with no brand moment: the teal
  eyebrow "Connexion", a serif title that repeats the logo name ("Bon retour sur
  ZKR Estate", "Rejoignez ZKR Estate"), two or four bare inputs and a terracotta
  button.
- At 1440 the right column has a tall empty area above and below; the card sits
  visually stranded. At 390 the brand panel disappears, leaving a black-and-white
  form on chalk with a large empty band between the header and the title, and the
  register form already crosses the fold.
- The account creation path has no visual relationship to the hero's dusk
  architecture or its paper-over-photo contrast.

### 4.3 Homepage drops the editorial language after the hero

- `Explorer par ville` is a plain list of six identical `border-b` rows with a
  generic `MapPin` icon and a small count. The city names are the same 15px as
  everything else, so the section has no focal point.
- `Ce que ZKR Estate met à votre disposition` renders three identical
  `surface-panel` cards with a 40px icon square, a bold Inter title and grey
  body. It is the canonical "three feature cards" block.
- `Sélection du moment` uses `SectionHeader` (small star, rule, serif title),
  which is better, but the cards below it still use the boxed card kit.

### 4.4 Property cards are interchangeable units

`PropertyCard` is `rounded-md border border-line bg-surface`; inside, a small
18px Fraunces title, 13px meta, a 22px price and a 12px spec strip. The
photograph is not allowed to lead because a heavy border and a white box wrap it.
Price, title and location receive near-equal visual weight; the price is the
business signal but is not the strongest element after the photo.

### 4.5 Search page is a raw form beside a raw result

- Masthead is a 32px title with a 14px "0 biens trouvés" line; nothing frames the
  search intent.
- Filters live in another boxed panel; active filters are small boxed chips;
  the error/empty state is a dashed rounded card with a circular grey icon
  (`Empty`). Three different container styles compete in one viewport.
- On mobile the same boxes stack without a clear reading path.

### 4.6 Property detail relies on tiles and stacked panels

- Four facts sit in a single boxed `dl` of equal `bg-surface` tiles; they read
  like dashboard widgets, not architectural specifications.
- Price and agent are two separate boxed panels in the sticky rail; the price is
  hidden until the rail on desktop and only appears in the bottom bar on mobile.
- The gallery and description are fine; the surrounding chrome is generic.

### 4.7 Workspaces are standard SaaS dashboards (source audit)

- `WorkspaceShell`: ink sidebar, top utility bar, content on chalk. Solid
  foundation, but active nav is only `bg-white/10`; no brand accent or current
  context.
- `PageHeader`: a small teal eyebrow label sits above every H1. This repeated
  eyebrow is one of the strongest generated-page tells and it pushes the real
  title down.
- `StatCard`, `ChartsGrid`, `ActivityFeed`, `QuickActions`, `AccountCard` are all
  the same boxed panel. Numbers are Inter at 28–30px; icons sit in identical
  rounded squares.
- `DataTable` is a boxed table with a tinted header; functional, but it reads as
  admin boilerplate rather than an agency ledger.

### 4.8 Typography and palette under-use

- Fraunces appears only in headings and property titles; the editorial voice
  stops at the hero. Cards, stats, prices and auth headings do not carry the
  serif personality.
- Terracotta is limited to buttons and prices. Zellige appears in small icon
  squares. Neither is used to structure the page (rules, markers, active state).
- Several `rounded-full` icon circles (Empty, error 404/500) and `rounded-md`
  boxes repeat without a radius hierarchy tied to content.

## 5. Anti-slop checklist (taylorwinfield/ux-ui-skills)

Run item by item against the captured screens and audited source.

| # | Item | Verdict | Evidence |
| --- | --- | --- | --- |
| 1 | Framework-default look | Flag | Unstyled Tailwind defaults around the hero: `.surface-panel` on every block, default input borders, default card grid. |
| 2 | No visual hierarchy | Flag | Properties masthead: H1 32px + count 14px, then equal boxed filter panel and results; home city rows all 15px. |
| 3 | Centred-everything | Flag (auth mobile/desktop) | Auth card centred in a nearly empty right column; Empty state centred in a dashed box. Hero centring is intentional; the rest is not. |
| 4 | Filler data | Pass | Copy and counts are real or omitted; no lorem ipsum. |
| 5 | Missing empty/error states | Pass | Empty, error and loading states exist across pages. |
| 6 | Hover-only interaction | Pass | Focus-visible ring is global; icon buttons have labels. |
| 7 | Off-scale spacing | Pass | Uses the 4/8px Tailwind scale. |
| 8 | Invented tokens | Pass | Tokens exist in `tailwind.config.ts`; new M3 tokens will be scoped. |
| 9 | Marketing-speak copy | Mostly pass | Auth headings repeat brand name awkwardly; no fake cheer. |
| 10 | Missing loading affordance | Pass | Buttons use `loading`, skeletons exist. |
| 11 | Inconsistent interaction | Flag (minor) | Auth submit patterns differ: login uses `Button loading`, register manages loading copy; both work, so copy consistency is enough. |

Owning skills for fixes: `frontend-design` (direction), `visual-hierarchy-and-type`
(hierarchy), `designing-states-not-screens` (state form), `grounding-before-designing`
(real tokens), `emil-design-eng` (focus/motion), `better-accessibility` (labels,
targets, errors), `impeccable`/`hallmark` (critique pass).

## 6. Opportunities

1. Make the hero photograph the brand's threshold: use it, blurred and overlaid,
   for the authentication pages with a centred, opaque paper card.
2. Introduce a clear paper / ink / terracotta rhythm: hero photo → chalk
   catalogue → white index → chalk editorial list → ink footer. Reserve terracotta
   for price, primary action and active markers.
3. Let Fraunces carry section titles, card titles, prices and stat values; keep
   Inter for UI and body. One display voice, one working voice.
4. Replace feature cards with an asymmetric editorial spread (heading column +
   hairline-divided list).
5. Turn the city list into a typographic index with large serif city names and
   honest counts.
6. Let property cards be photo plates, not bordered boxes: image first, title in
   Fraunces, price as the loudest text, quiet metadata.
7. Give facts, filters and workspace stats a ledger structure (top rules,
   dividers, no repeated boxes) and remove the eyebrow above every page title.
