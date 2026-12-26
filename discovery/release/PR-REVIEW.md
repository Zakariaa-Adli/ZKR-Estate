# ZKR Estate — Independent PR Review (Release Phase 1)

Date: 2026-12-25
Reviewer: release automation, on behalf of the repository owner (`zkr <zr7791474@gmail.com>`)
Original `main`: `d0f409c23918fddd17619f55c897f99fd8d48c91`
Reviewed stack head: `evolution/phase-5-documentation` @ `1afa7c3b75a97465833d23cdffc654b826c7a194`

## 1. Method

- Verified live GitHub and local Git state with `git ls-remote`, `git log`, `gh pr view`, `gh pr checks`, `gh api`.
- Inspected the full file list and code diff of every PR (`git diff origin/<base>...origin/<head>`), commit parents and authors, PR descriptions, and linked reports.
- Scanned every PR diff for secrets, `.env` files, credentials and reserved user-owned paths.
- Read the changed source files directly (`language-switch.tsx`, `hero-search.tsx`, `theme-provider.tsx`, `next-auth.d.ts`, `auth.ts`, `proxy.ts`, `globals.css`, `layout.tsx`, `next.config.mjs`, `prisma/seed.ts`, `types/index.ts`, `ci.yml`).
- Checked CI and Vercel deployment statuses for all six head commits.
- Attempted to open the final Vercel preview URL; it returns HTTP 302 to Vercel Authentication (deployment protection), so the preview cannot be opened without the owner's Vercel credentials. Production and local builds are inspected instead (see final release report).

## 2. Stack topology

The six branches form one linear chain with no duplicated commits and no merge commits inside the stack:

| PR | Branch | Base | Commits | Head | Author |
| --- | --- | --- | --- | --- | --- |
| #5 | `evolution/phase-0-verification` | `main` | 1 | `4e7670c...` | zkr `<zr7791474@gmail.com>` |
| #6 | `evolution/phase-1-language-switcher` | phase-0 | 1 | `3500862...` | zkr |
| #7 | `evolution/phase-2-hero-search-redesign` | phase-1 | 1 | `0b1dc91...` | zkr |
| #8 | `evolution/phase-3-visual-qa` | phase-2 | 1 | `97dd8f5...` | zkr |
| #9 | `evolution/phase-4-typescript-migration` | phase-3 | 1 | `0d2c257...` | zkr |
| #10 | `evolution/phase-5-documentation` | phase-4 | 2 | `1afa7c3...` | zkr |

All commits use the preserved owner identity and contain no AI co-author trailers. `main` has no branch protection rules and no rulesets. There is no `vercel.json`; the canonical production domain is `https://zkr-estate.vercel.app` (README and GitHub status link).

## 3. Per-PR review

### PR #5 — Baseline verification (`4e7670c`)

- **Files:** `discovery/final-evolution/PHASE-0-VERIFICATION.md` + 6 baseline JPEGs. Docs only, no code.
- **Check:** baseline hashes and facts match the actual `main` (`d0f409c`). No secrets. CI `verify` pass, `e2e` pass, Vercel preview pass.
- **Verdict:** clean.

### PR #6 — Compact multilingual language switcher (`3500862`)

- **Files:** `src/components/ui/language-switch.tsx` (rewritten), `src/components/layout/navbar.tsx` (drawer placement), `src/lib/i18n.ts` (`glyph` per locale), phase-1 captures + `language-switcher-checks.json`.
- **Implementation check:**
  - One trigger (globe + current code + chevron); popover lists all four languages together in native names (`English`, `Français`, `العربية`, `Español`), each with a script glyph tile; active row check-marked and highlighted.
  - No country flags. Locale order unchanged. Locale cookie key `zkr-locale` and `LocaleProvider`/routing untouched. Arabic RTL preserved via existing locale metadata.
  - WAI-ARIA menu-button pattern: trigger has `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`, descriptive `aria-label`; menu has `role="menu"` and visible labelled heading; items use `role="menuitemradio"` + `aria-checked`; Arrow keys/Home/End move focus, Escape closes and returns focus to trigger, outside pointer-down closes, Tab closes, focus returns to trigger after selection.
  - Mobile drawer uses `placement="top" align="start"` so the popover opens inside the viewport. Header trigger is hidden below 480 px by existing design; drawer holds the selector (documented limitation, verified in Phase 1 checks).
  - **Low note:** on Tab close the focus is not explicitly returned to the trigger; the menu unmounts and focus falls to the document order. Non-blocking, outside requested criteria.
- **Evidence:** 44/44 checks, 9 captures. CI `verify` pass, `e2e` pass, Vercel preview pass.
- **Verdict:** clean.

### PR #7 — Premium hero and property search (`0b1dc91`)

- **Files:** `src/components/search/hero-search.tsx`, `src/app/globals.css` (`.hero-search-panel`), `src/components/home/hero.tsx` (spacing/eyebrow), `src/components/ui/input.tsx` (optional `leading` slot), phase-2 captures + `hero-search-checks.json`.
- **Implementation check:**
  - Two-tier editorial layout: row 1 Buy/Rent segmented control (`aria-pressed`), city field with pin icon and `datalist` of Moroccan cities, terracotta Search button; row 2 property type, bedrooms and MAD budget (prefix label + physical-right `MAD`, `dir="ltr"` on the numeric input).
  - All eight stored property types are generated from `PROPERTY_TYPES_STORED` (`Apartment`, `House`, `Condo`, `Villa`, `Penthouse`, `Loft`, `Studio`, `Land`), labels localized.
  - Submits to `/properties?status=...&city=...&type=...&bedrooms=...&maxPrice=...` — same parameter names and semantics as the existing results page and API. Empty/loading states are handled by the existing results page, unchanged.
  - Light-mode panel uses `rgba(249,250,251,0.78)` with `backdrop-filter: blur(20px) saturate(1.15)`, subtle border and soft shadow; fallback for browsers without backdrop-filter (0.95 alpha) and `prefers-reduced-transparency` (0.97, no blur). Dark mode overrides to solid `var(--color-surface)` with `backdrop-filter: none`. Inputs stay high-contrast (`bg-white/90` light, `bg-surface` dark).
  - No new dependencies. Existing translations and RTL untouched; layout mirrors in Arabic.
- **Evidence:** 45/45 checks, 16 captures. CI `verify` pass, `e2e` pass, Vercel preview pass.
- **Verdict:** clean.

### PR #8 — Design research, visual QA, theme fix (`97dd8f5`)

- **Files:** `src/components/providers/theme-provider.tsx` (+ docs `discovery/evolution/{DESIGN-RESEARCH,DESIGN-REVIEW,VISUAL-QA}.md`, phase-3 captures + `qa-checks.json`).
- **Theme fix check:** `ThemeScript` inline script sets `dark`/`light` on `<html>` before first paint from `localStorage.theme`; `ThemeProvider` reads the stored value in a mount effect and gates its class write on `hydrated`, so the default `light` state never overwrites the pre-paint class. Initial client render matches the server (`light`, root has `suppressHydrationWarning`), so no hydration mismatch is introduced; the context updates after mount, and refresh/navigation keep the stored preference. The dark-mode home background and `.dark` override were confirmed in earlier phase QA and are re-checked on production in this release.
- **Low note:** the theme-toggle icon/badge text uses the context value, so on a stored-dark first load the toggle icon can update one frame after hydration. The page background and all CSS never flash light. Cosmetic only, non-blocking.
- **Evidence:** 21/21 checks (120 light + 48 dark combinations), 19 captures. CI `verify` pass, `e2e` pass, Vercel preview pass.
- **Verdict:** clean.

### PR #9 — TypeScript hardening (`0d2c257`)

- **Files:** new `src/types/next-auth.d.ts`; `tsconfig.json`; `src/lib/auth.ts`; `src/proxy.ts`; 8 API routes; 3 Prisma-reading pages/components; `charts-grid.tsx`; `property-gallery.tsx`; `locale-provider.tsx`; `tabs.tsx`; `use-dialog.ts`; 2 E2E cookie parsers; 2 reports.
- **TypeScript check:**
  - `tsconfig.json`: `strict: true`, `noUncheckedIndexedAccess: true`, `allowJs: false`, `forceConsistentCasingInFileNames: true`, `skipLibCheck: true`, `isolatedModules: true`, `noEmit: true`, `@/*` alias intact. No app `.js`/`.jsx` files; only `.mjs` tooling configs and third-party `.agents/skills` scripts remain JS.
  - `any` search across `src`, `tests`, `e2e`, `prisma`: 0 hits except the explanatory comment in `next-auth.d.ts`.
  - Auth.js augmentation adds `id`, `role: Role`, `avatar` to `Session.user` and `User`, plus optional `JWT` fields. Callbacks now use `token.id ?? ""`, `token.role ?? "USER"`, `token.avatar ?? null`; behaviour matches the credentials provider and stays least-privileged for malformed tokens.
  - API routes no longer cast sessions; Prisma `where` objects use `Prisma.*WhereInput`; `/api/users` role query validated against a typed role list (invalid role still 400).
  - `noUncheckedIndexedAccess` fixes only add safe guards/fallbacks (`?? 0`, `?.message ?? "Invalid request data"`, guarded gallery image and chart points); no API, schema, auth, authorization, search or i18n behaviour changed.
  - **SessionUser casts (12):** verified each. Prisma `User.name` and `User.email` are non-null strings, the credentials provider always returns both, and the JWT refresh reads both from the database; therefore `session.user` always carries non-null `name`/`email` at runtime, and the casts are safe. They are also necessary with Auth.js's `DefaultSession["user"]` (`name?`, `email?`): making `SessionUser` fields optional would ripple into every consumer, and a helper would add an abstraction and potentially change behaviour for malformed sessions. Decision: keep the 12 boundary casts; no follow-up PR.
- **Evidence:** local `tsc --noEmit` 0 errors; lint 0 errors; unit 30/30; E2E 36/36; build pass. CI `verify` pass, `e2e` pass, Vercel preview pass.
- **Verdict:** clean.

### PR #10 — README and screenshots (`9096cb7`, `1afa7c3`)

- **Files:** `README.md`, 15 new `docs/screenshots/*.jpg`, `discovery/evolution/FINAL-DOCUMENTATION-REPORT.md`. No code, no deleted screenshots.
- **Check:** all 16 README image references exist on the branch; GitHub-rendered README (API `application/vnd.github.html+json`) contains all 16 images and no `TBD`; badges/stack/scripts/setup/env tables match the repository; official logo kept; contact email matches `CONTACT_EMAIL`; production claims are labelled historical and do not claim the evolution UI is live. `docs/screenshots/zkr-estate-logo.jpg` and all `after-*.jpg` files are untouched.
- **Observation:** README currently says the live site tracks `main` and the redesign is "proposed in the stacked evolution pull requests". After merge/deploy this sentence becomes stale. A follow-up docs PR (not part of this stack) will update the production statement and verification table once the production deployment is verified.
- **Verdict:** clean.

## 4. Cross-cutting checks

- **Reserved user-owned state:** no PR writes `public/logo/`, `AGENTS.md`, `.env`, or `discovery/m7/_inspect/`. Local working tree still has the user's unstaged `public/logo/zkr.jpg` deletion and untracked files; none were staged or reverted.
- **Secrets:** diff scan found no `AUTH_SECRET`, `DATABASE_URL`, tokens, private keys or credentials added. `.env` stays gitignored; only `.env.example` is tracked.
- **Dependencies:** no changes to `package.json` or lockfile in any PR. No new dependencies.
- **Schema/API:** no changes to `prisma/schema.prisma`, migrations, route paths or response shapes in any PR.
- **CI:** every head commit has `verify` and `e2e` jobs green on GitHub Actions and a successful Vercel preview build (`Vercel` check pass). PR #10's head `1afa7c3` run `51732588306` is the latest green run on the stack.
- **Preview inspection:** Vercel preview deployments are protected (HTTP 302 → Vercel Authentication) and cannot be opened with available credentials. This is not a product defect; visual inspection is performed against the public production deployment after merge and against local production builds.

## 5. Findings classification

| Severity | Finding | Status |
| --- | --- | --- |
| Critical | None | — |
| High | None | — |
| Medium | None | — |
| Low | Tab close in language menu does not force focus back to trigger | Accepted; menu closes, no keyboard trap; evidence shows Tab closes the menu. |
| Low | Theme-toggle icon may update one frame after hydration on stored dark theme; page background never flashes light | Accepted; cosmetic. |
| Low | 12 `as SessionUser` boundary casts remain | Reviewed as safe and necessary; documented in `MIGRATION-REPORT.md`. |
| Low | README production-status sentence becomes stale after deploy | Follow-up docs PR planned after production verification. |
| Info | Vercel preview URLs require authentication; not inspected directly | Production deployment inspected instead (public). |
| Info | CSP is report-only; seeded demo accounts exist in local seed only | Pre-existing operational items; tracked in final release report. |

## 6. Merge decision

**Gate passed.** No critical, high or medium issues are open. Merge order: **#5 → #6 → #7 → #8 → #9 → #10**, each child PR retargeted to `main` after its parent merges, using merge commits (no force-push, original commits preserved). Verify the new `main` SHA and its push CI after every merge.
