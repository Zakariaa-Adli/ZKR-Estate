# M7 — Release Checklist

Date: 2026-12-24
Repository: `Zakariaa-Adli/ZKR-Estate`
Production URL: https://zkr-estate.vercel.app
M6 head (merged): `d245553b37e692b0e4e0f13403aa9fd2772447bf`
Main after PR #3: `3627cdd0d85dc0c9ac697a8e4b81ce5c9da5b0b8`
M7 branch base: `3627cdd` · M7 fix commit: `0eb81ffd5e98f5307176f1779c3c37c425cad149` · M7 presentation & reports: `fe05e7a5510025e2071de7d38900d1c4d083662a` · Owner PR #4 merge into main: `d0f409c23918fddd17619f55c897f99fd8d48c91`

## Code, build and migrations

- [x] Typecheck passes (M7 tree: 0)
- [x] Lint passes (0 errors, 9 pre-existing warnings)
- [x] Unit tests pass (30/30, 4 files)
- [x] E2E tests pass locally (36/36, 2 files, local PostgreSQL 16 + production build)
- [x] Production build passes (Next.js 16.5.3)
- [x] Prisma schema valid; 3 migrations applied locally; `migrate status` clean; `migrate diff --exit-code` = 0
- [x] Dependency audit clean (`npm audit` 0, `npm audit --omit=dev` 0)
- [x] Remote CI green for M6 head `d245553` (run 51627333811) and `main` merge `3627cdd` (run 51627360336)
- [x] Remote CI green for M7 branch head `fe05e7a` — PR #4 run `51646066611` (`verify` + `e2e` success); owner merge `d0f409c` run `51646093131` success

## Git and ownership

- [x] `origin/main` verified = `3627cdd`; M6 already merged through PR #3 by the owner
- [x] M7 branch starts from `origin/main`; no merge conflicts (`git merge-tree` exit 0)
- [x] No force-push, no direct modification of `main`, no PR closed, no branch deleted, no repository settings changed
- [x] Git author/committer identity unchanged; no AI/agent contributors added
- [x] User-owned `D public/logo/zkr.jpg` and `AGENTS.md` preserved and unstaged
- [x] Only authorized files committed; no `.env`, secrets, database files or temporary tooling

## Branding and content

- [x] Official monochrome ZKR logo committed unchanged and used in app header, footer, auth, workspace and 404
- [x] Favicon (256), Apple icon (180) and Open Graph image (1200×630) present and served HTTP 200 in production
- [x] Open Graph/Twitter metadata and localized titles verified on production
- [x] Footer contact email `zakariaaadli@gmail.com`; no old email in app code, README or production HTML
- [x] README shows the official logo, accurate badges, live demo link and contact email; no `<LINK>` placeholders
- [x] README no longer claims “not deployed / no demo / no CI”; statements match verified production and CI evidence
- [x] No fake metrics, testimonials or unsupported license claims; license file absence stated
- [x] Architecture diagram renders as `docs/architecture.svg` (Mermaid block did not render on GitHub and was removed)
- [x] README image/link/anchor validation passes (24 image references, all present; 0 missing local links or anchors)
- [x] README no longer contains Before screenshots, Before/After sections, or historical Noto Naskh comparisons (owner presentation direction)

## Screenshots

- [x] 13 current application screenshots + official logo in `docs/screenshots/`, no duplicates, 21–100 KB each (~0.73 MB total)
- [x] All six historical `before-*.jpg` files removed from `docs/screenshots/` (`before-home`, `before-properties`, `before-login`, `before-dashboard`, `before-arabic`, `before-admin-arabic`); all historical QA evidence under `discovery/`, M3–M5 and `public/screens/` preserved
- [x] Screenshots cover desktop, mobile (390 px), English, Arabic RTL, dark mode, property search/detail, authentication and user/agent/admin workspaces
- [x] `after-home-dark.jpg` replaced in M7 with a capture that visibly shows dark surfaces
- [x] No secrets, passwords, tokens, debug information or private customer data visible
- [x] GitHub-rendered M6 README verified: all 28 M6 images loaded, mobile 390 px layout fits; final M7 branch README rendering verified after push

## Multilingual

- [x] English default verified (`lang="en" dir="ltr"`, English title, Fraunces 600)
- [x] French verified (title, nav, filters, validation, empty, 404, dashboards)
- [x] Arabic RTL verified (`lang="ar" dir="rtl"`, Lalezar 400, IBM Plex Sans Arabic, 0 overflow desktop/mobile, admin dark)
- [x] Spanish verified (title, nav, filters, validation, empty, 404, dashboards)
- [x] Prices, dates and numbers formatted per locale; MAD currency; Arabic rent suffix `/شهر`
- [x] 52 rendered page/locale/viewport checks: correct lang/dir, 0 horizontal overflow
- [x] Empty, validation and 404 states localized in all four languages

## Security and operations

- [x] No critical or high **code** vulnerability found in M6/M7 diff; no security control weakened
- [x] CSP report-only, rate-limiter fail-open, trusted-proxy header behaviour and 30 s JWT refresh documented
- [x] Production read-only smoke checks: HTTP 200 on `/`, `/properties`, `/login`, `/register`, real property detail; `/api/health` ok; 9 public listings; localized AR RTL; icons/OG 200
- [x] No production writes, login attempts, admin access, data or configuration changes made during audit
- [x] No production security/penetration audit claimed
- [ ] **High operational risk — owner:** verify production database users. Production exposes the 9 seed listings, and the seed script defines `admin@zkrestate.com`, `agent@zkrestate.com`, `user@zkrestate.com` with `password123`. Remove/rotate any default demo accounts and rotate `AUTH_SECRET` if needed before promoting the demo
- [ ] **Owner:** confirm Vercel env values (`DATABASE_URL`, strong `AUTH_SECRET`, `AUTH_TRUST_HOST=true` only behind trusted proxy, `NEXT_PUBLIC_APP_URL=https://zkr-estate.vercel.app`)
- [x] **Owner:** merged `m7/final-audit` through PR #4 after CI passed (`d0f409c`); M7 did not auto-merge
- [ ] Optional: repository topics; license file decision; enforce CSP after nonce work; `robots.txt`/`sitemap.xml`

## Sign-off

- Audit result: **release-ready code and presentation; no unresolved critical defects**.
- Open High item is operational and requires the owner to confirm production accounts before wider promotion.
- Merge recommendation: **M6 is already merged**; `m7/final-audit` is **safe to merge after owner approval and green PR CI**. No merge performed by M7.
- Full evidence: `discovery/m7/FINAL-AUDIT.md`, `discovery/m7/MERGE-READINESS.md`, `discovery/m7/captures/`.
