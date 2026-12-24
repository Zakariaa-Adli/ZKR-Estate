# M3 — Implementation Report

Date: 2026-12-23
Branch: `m3/creative-redesign`
Implementation commit: `12134fd` — `feat(m3): redesign auth around blurred hero and refine the editorial visual language`.
QA evidence and this report commit: `bbe3a75` — `docs(m3): add implementation, visual QA and remaining-issues reports with QA captures` (the hash-record note is the final docs commit on the same branch).

## 1. Initial Git state

Verified locally and against `origin` before any edit:

- `main` and `origin/main`: `c589c1c` (`c589c1c294b5681bc686c62930c4fc43dbe1e5de`).
- `m2/frontend-design`: `b6bee1f` (local and `origin`).
- Reference commits present: `a3535fc` (M2 implementation), `f540a71` (M2 reports),
  `af6446a` (hero refinement), `b6bee1f` (hero report update).
- Dedicated branch created from `m2/frontend-design`: `m3/creative-redesign`.
- User changes identified and left untouched/unstaged:
  - ` D public/logo/zkr.jpg`
  - `?? public/logo/ZKR-Monochrome Black.jpg`
  - `?? AGENTS.md`
- No merge into `main`, no force push, no reset of user changes.
- No backend contracts, API routes, Prisma schema, authentication rules or
  dependencies were changed.

## 2. Project-local skills acquired

14 skills were installed from GitHub into the repository with the official
`skills` CLI (`DISABLE_TELEMETRY=1 npx -y skills add <repo> --skill <name> -a universal --copy -y`):

- Location: `.agents/skills/<name>/SKILL.md` (+ reference files), 14 folders.
- Lock file: `skills-lock.json` (14 entries with source, pinned commit and hash).
- Attribution and license notes: `.agents/skills/ATTRIBUTION.md`.
- Verification: `npx skills list` shows 14 skills; `npx skills check` reports
  "All project skills are up to date".

| Skill | Source repository | Install path | License |
| --- | --- | --- | --- |
| `frontend-design` | `anthropics/skills` | `.agents/skills/frontend-design/` | Apache-2.0 |
| `web-design-guidelines` | `vercel-labs/agent-skills` | `.agents/skills/web-design-guidelines/` | No repo license file (noted) |
| `vercel-react-best-practices` | `vercel-labs/agent-skills` | `.agents/skills/vercel-react-best-practices/` | MIT |
| `anti-slop-audit` | `taylorwinfield/ux-ui-skills` | `.agents/skills/anti-slop-audit/` | MIT |
| `grounding-before-designing` | `taylorwinfield/ux-ui-skills` | `.agents/skills/grounding-before-designing/` | MIT |
| `visual-hierarchy-and-type` | `taylorwinfield/ux-ui-skills` | `.agents/skills/visual-hierarchy-and-type/` | MIT |
| `designing-states-not-screens` | `taylorwinfield/ux-ui-skills` | `.agents/skills/designing-states-not-screens/` | MIT |
| `ui-anti-slop-codex` | `victorbenazzi/ui-anti-slop-codex` | `.agents/skills/ui-anti-slop-codex/` | MIT |
| `hallmark` | `Nutlope/hallmark` | `.agents/skills/hallmark/` | MIT |
| `impeccable` | `pbakaus/impeccable` | `.agents/skills/impeccable/` (68 files) | Apache-2.0 |
| `better-accessibility` | `jakubkrehel/skills` | `.agents/skills/better-accessibility/` | MIT |
| `frontend-ui-engineering` | `addyosmani/agent-skills` | `.agents/skills/frontend-ui-engineering/` | MIT |
| `modern-web-guidance` | `GoogleChrome/modern-web-guidance` | `.agents/skills/modern-web-guidance/` (218 files) | Apache-2.0 |
| `emil-design-eng` | `emilkowalski/skills` | `.agents/skills/emil-design-eng/` | MIT |

Rejected sources and reasons are recorded in `discovery/m3/SKILLS-RESEARCH.md`
(includes `forms` installed then removed because of a non-standard license, and
other overlapping or out-of-scope candidates).

### How the skills were actively used

- **Direction and audit:** `frontend-design`, `grounding-before-designing`,
  `visual-hierarchy-and-type`, `anti-slop-audit`, `hallmark` — named the
  "Atlantique Editorial — Le Folio" direction, ranked focal order per screen,
  used only existing design tokens, and ran the eleven-item anti-slop checklist
  before and after implementation.
- **Engineering and accessibility:** `frontend-ui-engineering`,
  `better-accessibility`, `web-design-guidelines`, `modern-web-guidance`,
  `vercel-react-best-practices`, `emil-design-eng` — kept pages server-first,
  used existing `next/image`, logical RTL properties, 44px controls, labelled
  fields, `aria-describedby`/`role="alert"`, visible focus rings and feedback-only
  transitions. No new dependencies or client boundaries were added.
- **Iteration:** `ui-anti-slop-codex`, `impeccable`,
  `designing-states-not-screens` — drove the screenshot review loop and the
  cuts described in `VISUAL-QA-REPORT.md`.

## 3. Initial design problems identified

Full evidence is in `discovery/m3/INITIAL-UI-AUDIT.md` (initial screenshots in
`discovery/m3/audit/`). The main generic patterns were:

1. Auth used a split marketing/form panel without the brand's hero photograph,
   which made Sign In and Sign Up feel like a different product.
2. The teal star eyebrow, title and bordered card were repeated on almost every
   section, flattening hierarchy.
3. Home repeated equal feature cards and boxed panels instead of an editorial
   rhythm.
4. Property cards, filters and stats were all the same rounded bordered box,
   so photography, price, filters and metrics competed equally.
5. Empty/error states used dashed rounded boxes with a circular grey icon,
   reading as placeholder UI.
6. Property detail facts and the agent/price panel lacked a clear ledger-like
   hierarchy.
7. Workspace pages led with context before the page title, and stats/quick
   actions/charts/activity all used the same card material.
8. Inputs suppressed `:focus-visible`, leaving only a faint border change.
9. Shared links used `text-zellige-dark` on dark surfaces, with weak contrast.

## 4. Creative direction

`discovery/m3/CREATIVE-DIRECTION.md` defines **Atlantique Editorial — Le Folio**:
paper, ink and terracotta rhythm; rules over boxes; Fraunces for display, prices
and stat figures; Inter and Arabic fonts unchanged; photography first; one
memorable gesture per screen; no glass, gradients (except the photographic ink
wash), blobs, fake data or decorative numbering. Each page has its own
composition inside one language (auth card over blurred hero, home city index +
capability spread, search photo plate grid + unboxed rail, detail ledger,
workspace figures and lists).

## 5. Sign In and Sign Up improvements

Files: `src/app/(auth)/layout.tsx`, `src/app/(auth)/login/page.tsx`,
`src/app/(auth)/register/page.tsx`.

- **Backdrop:** existing `/images/hero/background.jpg` used full-bleed with
  `next/image` (`fill`, `priority`, `sizes="100vw"`), scaled `110%`, `blur(9px)
  saturate(0.82)`, focal position `66% 58%`, plus an ink overlay gradient
  (`rgba(8,20,23,0.74)` → `0.56` → `0.88`). The architecture stays visible as
  atmosphere, especially on the right at 768/1440, and remains on mobile.
- **Card:** centred, opaque `bg-surface` card (`max-w-[452px]`, `rounded-lg`,
  1px `border-white/20`, deep shadow, 4px terracotta top rule, inner padding
  14/20/32px). No glass, backdrop-filter, gradients or oversized radius on the
  card. Dark theme uses the existing dark surface `#13292D`.
- **Top bar:** existing logo, "Retour au site" link, language switch and theme
  toggle in an on-ink treatment; a small copyright line sits under the card.
- **Sign In:** heading "Bon retour." / "مرحبًا بعودتك.", star + "Connexion",
  supporting copy, ruled divider, email and password with visibility toggle
  (44×44, `aria-pressed`, label switches Afficher/Masquer), terracotta submit,
  cross-link to register. No remember-me, forgot-password or social buttons
  (no backend flow exists).
- **Sign Up:** heading "Créez votre compte." / "أنشئ حسابك.", name, email,
  password, confirm password, submit, cross-link to sign in. Only fields the
  backend supports; no phone, role, terms or marketing opt-in.
- **Validation and errors:** existing react-hook-form + server rules preserved;
  inputs keep values on error; errors are `role="alert"` and linked with
  `aria-describedby`; password mismatch focuses `#confirm-password`.
- **Responsive decisions from QA:** register uses a single-column form at every
  width (two columns clipped the "6 caractères minimum" placeholder at 768/1440);
  base spacing, heading scale, top bar height and copyright margin were
  compressed so the card fits 320×700 (`sh = 707`, 7px overflow for the
  copyright line only) and 390/768/1440 without form scrolling.
- **Dark/RTL fixes:** inline links and eyebrow use `text-zellige
  dark:text-zellige-light`; layout uses logical properties and Arabic display
  font (Noto Naskh Arabic), verified in RTL at 390 with no overflow.

## 6. Public site improvements

- **Home** (`src/app/(main)/page.tsx`): hero, copy and search unchanged. Below
  it, featured properties use photo-plate cards; new city index on white surface
  is a two-column typographic list with serif city names, pin icons, real counts
  when DB is available and arrow feedback; capabilities become an asymmetric
  5/7 spread with a ruled list and small zellige-subtle icon squares, not three
  equal cards.
- **Shared headers/empty states** (`section-header.tsx`, `empty.tsx`): star +
  top rule with larger Fraunces titles; empty/error state is a left-aligned
  ruled block with a plain muted icon, no dashed box or round grey bubble.
- **Property search** (`properties/page.tsx`, `property-filters.tsx`): ruled
  masthead with large title and count line; desktop filters are an unboxed
  sticky rail (`272px`) with a strong top rule; mobile filters remain the
  existing modal sheet; active filter chips are ruled; photo grid uses wider
  editorial gaps.
- **Property cards** (`property-card.tsx`): lost the boxed border; 4:3 image
  plate with quiet hover zoom, Fraunces title, terracotta price, hairline spec
  row and agent line. Status badges and links unchanged.
- **Property detail** (`properties/[id]/page.tsx`, `agent-card.tsx`,
  `featured-properties.tsx`): facts become a hairline ledger with Fraunces
  values; description gets star/rule + Fraunces heading; price and agent merge
  into one panel whose top band is ink with a large Fraunces price; mobile
  sticky bar uses Fraunces price; all modals/actions untouched. Featured section
  fallbacks use ruled text blocks.
- **404** (`not-found.tsx`): dark-mode-safe teal eyebrow; verified light and dark
  at 390.
- **Globals** (`globals.css`): `overflow-x: clip` on `html`/`body`; removed the
  `focus-visible:outline-none` override from `.field-control` so the global 2px
  focus ring is visible on inputs in both themes.
- **Dark-mode links** (`button.tsx`, `navbar.tsx`, `not-found.tsx`,
  `property-filters.tsx`, `properties/page.tsx`) use `dark:text-zellige-light`.

## 7. Dashboard, agent and admin improvements (source-audited)

These screens cannot be opened live without a database/session, so changes were
validated by typecheck, lint, build and source review only:

- `ui/page-header.tsx`: title first, context (star, eyebrow, description) below,
  bottom hairline, action right.
- `dashboard/stat-card.tsx`: ruled ledger figure with plain muted icon, Fraunces
  2.5–2.75rem value, hint under a hairline; no card box.
- `dashboard/quick-actions.tsx`, `account-card.tsx`, `activity-feed.tsx`:
  ruled sections with divided rows, plain zellige icons, arrow hover shift,
  left-aligned empty state, hairline role row.
- `dashboard/charts-grid.tsx`: figures use ruled headers and Fraunces titles;
  SVG chart internals unchanged.
- `dashboard/workspace-shell.tsx`: active nav links use a terracotta left/start
  marker in both main and admin shells.
- `dashboard/appointments-view.tsx`: appointments as a ruled list.
- `ui/data-table.tsx`: transparent header with hairline, softer desktop hover.
- `dashboard/page.tsx`: next-appointment callout is an ink panel with terracotta
  start border and on-ink typography.
- `dashboard/favorites/page.tsx`: editorial grid gaps.
- `dashboard/messages/page.tsx`: dark-mode-safe link.
- `admin/agents/page.tsx`: ruled agent columns.
- `admin/analytics/page.tsx`: ruled distribution sections, Fraunces titles.
- `admin/help/page.tsx`: FAQ rows under a strong rule, ruled sidebar, safer
  link colour.

## 8. Branding and assets preserved

- ZKR logo component and both user logo files untouched; `BrandLogo` reused in
  auth and header.
- `/images/hero/background.jpg`, all property photos and icon library unchanged.
- Hero component (`components/home/hero.tsx`), copy, italic "call home",
  search panel, Fraunces + Inter + Arabic fonts, palette tokens and radius/spacing
  tokens unchanged.
- Public navbar/footer visual identity unchanged (only one role-label colour in
  the account dropdown menu made dark-mode safe).
- No stock images, no new fonts, no new dependencies, no schema changes.

## 9. Verification

Final runs on the committed source before the docs commit:

| Check | Command | Result |
| --- | --- | --- |
| Typecheck | `npm run typecheck` | exit 0 |
| Lint | `npm run lint` | exit 0, 0 errors, 9 pre-existing warnings |
| Unit tests | `npm test` | exit 0, 3 files / 25 tests passed |
| Production build | `npm run build` (`prisma generate && next build`) | exit 0, compiled in 2.5s |

Functional checks are listed in `VISUAL-QA-REPORT.md`, together with the exact
viewports and states inspected. No database, `DATABASE_URL` or `AUTH_SECRET` is
available locally, so data-backed flows could not be exercised end-to-end; see
`REMAINING-ISSUES.md`.

## 10. Files changed

31 source files modified (27 in the first batch plus 4 dark-mode-safe shared
files: `not-found.tsx`, `navbar.tsx`, `dashboard/messages/page.tsx`,
`ui/button.tsx`), split as:

- Auth: `src/app/(auth)/{layout,login/page,register/page}.tsx`
- Global: `src/app/globals.css`
- Public: `src/app/(main)/page.tsx`, `src/app/(main)/properties/page.tsx`,
  `src/app/(main)/properties/[id]/page.tsx`, `src/app/not-found.tsx`,
  `src/components/property/{property-card,agent-card,featured-properties}.tsx`,
  `src/components/search/property-filters.tsx`,
  `src/components/layout/navbar.tsx`
- Workspace/admin: `src/components/ui/{empty,page-header,section-header,data-table,button}.tsx`,
  `src/components/dashboard/{stat-card,quick-actions,account-card,charts-grid,activity-feed,workspace-shell,appointments-view}.tsx`,
  `src/app/dashboard/{page,favorites/page,messages/page}.tsx`,
  `src/app/admin/{agents,analytics,help}/page.tsx`
- Skills: `.agents/skills/**`, `skills-lock.json`
- Documentation: `discovery/m3/**`

## 11. Commits and delivery

- Implementation, skills and audit/direction docs: `12134fd`.
- QA screenshots (`discovery/m3/qa/`) and final reports: `bbe3a75`.
- All commits are on `m3/creative-redesign` and pushed to `origin` without force.
  `main` and `origin/main` remain at `c589c1c`.
