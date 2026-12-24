# M4 — Merge Readiness

Date: 2026-12-24
Branch: `m4/full-product-qa`
Base: `m3/creative-redesign` @ `62cb39c` (`docs(m3): record report commit hash`)
`main` / `origin/main`: `c589c1c` — unchanged, not merged.
Implementation commit: `ae32960`
Reports/captures commit: `3ab3646`
Final branch HEAD: the follow-up commit `docs(m4): record QA commit hashes`
parented on `3ab3646` (hash reported in the handoff).

## 1. Verification matrix (final state on this branch)

| Check | Result |
| --- | --- |
| `npm run typecheck` | exit 0 |
| `npm run lint` | exit 0 — 0 errors, 9 pre-existing warnings |
| `npm test` | 3 files, 25/25 passed |
| `npm run test:e2e` (live server + PG) | 2 files, **35/35 passed** (`m0` 25 in 8748 ms, `m4` 10 in 2215 ms) |
| `npm run build` | exit 0, Next.js 16.5.3 compiled successfully (4.2 s) |
| `npm audit --omit=dev` | found 0 vulnerabilities |
| `npm audit` (full tree) | found 0 vulnerabilities |
| Prisma validate/generate/migrate status/diff | valid, generated, up to date, no schema drift |
| `/api/health` | 200 `{"status":"ok"}` on final build |
| Local DB final state | seed-only: 3 users, 9 properties, 0 favorites/messages/appointments/rate-limits |
| Browser visual QA | public, user, agent and admin screens at 1440/768/390/320, light/dark, FR/AR RTL |

No schema, migration, dependency or environment-file changes are part of this
branch.

## 2. Commits and changed files

Implementation commit (`ae32960`):

| File | Change |
| --- | --- |
| `src/components/dashboard/workspace-shell.tsx` | Drawer shows labels/headings/user info/logout; collapsed rail has accessible names; mobile header fits 320px |
| `src/components/brand/logo.tsx` | `whitespace-nowrap` brand text; optional `textClassName` |
| `src/components/property/agent-card.tsx` | Mobile sticky visit bar wraps cleanly; price no longer breaks mid-number |
| `src/components/dashboard/charts-grid.tsx` | Theme-aware dark chart colours |
| `src/app/admin/analytics/page.tsx` | Theme-aware status/city bar classes |
| `src/app/admin/help/page.tsx` | Dark-mode colour for decorative icons |
| `src/app/admin/agents/page.tsx` | Dark-mode colour for decorative icon |
| `src/components/ui/data-table.tsx` | Mobile card field labels via `data-label` content |
| `e2e/m0.e2e.test.ts` | Cleanup of rows created by each run (assertions unchanged) |
| `e2e/m4.e2e.test.ts` | New 10-test M4 coverage |

Reports/captures commit (`3ab3646`):

- `discovery/m4/ENVIRONMENT-SETUP.md`
- `discovery/m4/FUNCTIONAL-AUDIT.md`
- `discovery/m4/E2E-TEST-REPORT.md`
- `discovery/m4/VISUAL-QA-REPORT.md`
- `discovery/m4/ACCESSIBILITY-PERFORMANCE.md`
- `discovery/m4/SECURITY-REVIEW.md`
- `discovery/m4/REMAINING-ISSUES.md`
- `discovery/m4/MERGE-READINESS.md`
- `discovery/m4/captures/` (36 selected screenshots)

Not committed on purpose:

- `.env` (ignored local secrets)
- `.m4-local/` (temporary PG launcher, fixture/resize scripts, logs — removed)
- User-owned `D public/logo/zkr.jpg`, untracked
  `public/logo/ZKR-Monochrome Black.jpg`, untracked `AGENTS.md`
- Embedded PostgreSQL install/data in the OS temp folder

## 3. What was verified vs. not verified

**Verified live:** real PostgreSQL migrations + seed; all public/role journeys
listed in `FUNCTIONAL-AUDIT.md`; 35 E2E checks; UI send-message round trip
(Prisma-confirmed); agent confirm action round trip (restored); registration/
login/logout/callback through real forms; mobile drawer, header, filter sheet,
modals, validation and alertdialog; dark and Arabic RTL dashboards/public
home/admin mobile cards; final typecheck/lint/unit/build/audit.

**Not verified:** real devices, Safari/Firefox/Edge, screen-reader and complete
keyboard traversal, Lighthouse/CWV/load tests, production HTTPS deploy, e-mail
flows (not implemented), PostgreSQL other than 16.16, CI run on GitHub.

## 4. Open risks carried into merge review

- CSP report-only with `'unsafe-inline'`; rate limiter fail-open and missing on
  some endpoints; stale JWT role/name until re-sign-in; local-only demo seed
  credentials; maintenance mode not enforced; register 320 has a 7px document
  scroll; native `datetime-local` placeholder is browser-locale dependent.
  Details and suggested follow-ups are in `SECURITY-REVIEW.md` and
  `REMAINING-ISSUES.md`.

## 5. Recommendation

- The branch is **ready for review and merge** as a QA/fix increment on top of
  `62cb39c`: no DB schema change, no new dependency, no redesign, and all local
  checks are green.
- **No merge to `main` was performed.** The branch was pushed without force
  (push status recorded in the follow-up commit/final handoff), leaving
  `main`/`origin/main` at `c589c1c` for the owner to review and merge.
