# ZKR Estate — Final Release Report

Date: 2026-12-25
Release manager: release automation, on behalf of the repository owner (`zkr <zr7791474@gmail.com>`)
Original `main`: `d0f409c23918fddd17619f55c897f99fd8d48c91`
Final merged `main`: `f4bd5423d4c42c247cad0050e1607465f1ca0488`

## 1. Git integration

### Stacked PRs and merges

Each PR was reviewed first (`discovery/release/PR-REVIEW.md`), then merged into `main` in order with a merge commit (`gh pr merge --merge --match-head-commit <head>`). After each merge the next child PR was retargeted to `main` because its base was the previous phase branch. No merge conflicts occurred, no commit was rewritten and no force-push was used. All six phase branches still exist on `origin`.

| PR | URL | Head commit | Merge commit on `main` | Merge method | Push CI run on `main` |
| --- | --- | --- | --- | --- | --- |
| #5 | https://github.com/Zakariaa-Adli/ZKR-Estate/pull/5 | `4e7670c16c25482894d3297ee6c77fb0226517b6` | `4f2f8a2360427e3d530c1e298dc911bc3a5319b1` | Merge commit | `51734079426` success |
| #6 | https://github.com/Zakariaa-Adli/ZKR-Estate/pull/6 | `3500862552dccd29f4e164531fd8f52827c85954` | `53c991ee150d33e06f0773bd2f7b23cda2e5b943` | Merge commit | `51734307235` success |
| #7 | https://github.com/Zakariaa-Adli/ZKR-Estate/pull/7 | `0b1dc91c251a8f0e3122e3577556132a5ee2051e` | `2a3a0407aed9f3d031e9b6b2275306466f5eb500` | Merge commit | `51734499915` success |
| #8 | https://github.com/Zakariaa-Adli/ZKR-Estate/pull/8 | `97dd8f56d87486b8984b1c92ca9721a4dc0ce42d` | `68ab8ba07a4df717a523b4a4105555d5a8dadc8e` | Merge commit | `51734688840` success |
| #9 | https://github.com/Zakariaa-Adli/ZKR-Estate/pull/9 | `0d2c2572c3347ca34949d8e712fbcde0ef13061c` | `eb4f5d9cffaef7c32cae4c14dc54f876bb027ecf` | Merge commit | `51734924066` success |
| #10 | https://github.com/Zakariaa-Adli/ZKR-Estate/pull/10 | `1afa7c3b75a97465833d23cdffc654b826c7a194` | `f4bd5423d4c42c247cad0050e1607465f1ca0488` | Merge commit | `51735123559` success |

For every merge the second parent of the new `main` commit was verified to equal the PR head, and the new `main` tree was checked to contain the expected phase files. The final `main` tree is identical to `evolution/phase-5-documentation` (empty `git diff`). PR head CI runs were green for all six PRs (`verify` + `e2e` + Vercel preview on each).

### Git identity and preserved user work

- Commits and merge commits were created with the existing local identity `zkr <zr7791474@gmail.com>`. No AI co-author trailer was added.
- The repository was on `main` with no branch protection. No required check was bypassed and no branch was protected/unprotected.
- User-owned working tree state was preserved throughout: unstaged deletion `D public/logo/zkr.jpg`, untracked `AGENTS.md`, untracked `discovery/m7/_inspect/`, ignored `.env`. No user file was staged, reverted or committed.

### Release files branch

The release reports and captures live on follow-up branch `release/final-readiness` (opened as a separate documentation PR; not part of the six authorized merges): `discovery/release/PR-REVIEW.md`, `PERFORMANCE-ACCESSIBILITY.md`, `FINAL-RELEASE-REPORT.md`, `captures/` (18 production screenshots, production QA JSON, Lighthouse JSON). README production-status wording is updated in the same follow-up PR.

## 2. Product verification

| Area | Result | Evidence |
| --- | --- | --- |
| Language switcher | Compact trigger + popover with four native languages (English, Français, العربية, Español), script glyphs, check-marked active row, no flags; cookie persistence; Arabic `lang="ar" dir="rtl"`; keyboard Escape/ArrowDown/focus return; mobile drawer placement inside viewport. | Production QA 53/53; phase-1 checks 44/44. |
| Search / hero | Two-tier hero search: Buy/Rent, city, all 8 property types, bedrooms 1+–5+, max budget in MAD; submits existing query parameters; real search `FOR_RENT / Tangier / Studio / 1+ / 1000000` returned the matching listing; impossible budget showed the empty state. | Production QA; phase-2 checks 45/45. |
| Hero redesign | Editorial layout, light translucent blurred panel (`blur(20px) saturate(1.15)`), dark solid panel (`backdrop-filter: none`), responsive at 1440/1024/390/320. | Production QA + screenshots. |
| Theme behavior | Stored dark theme applies before paint; MutationObserver showed no `light` class added during load; no hydration console errors; toggle persists both themes across reload. | Production QA + Lighthouse BP 100. |
| RTL | Arabic home, search panel and admin dashboard mirror correctly; zero horizontal overflow at all tested widths; Lalezar display font loaded. | Production QA; phase-3 matrix 21/21 (120 light + 48 dark). |
| Responsive layouts | Zero horizontal overflow at 1440, 1024, 390, 320 on home, results, detail, auth, dashboards and admin. | Production QA. |
| Authentication | Demo user/agent/admin accounts sign in and redirect to `/dashboard`; admin overview and `/admin` accessible; anonymous `/dashboard` and `/admin` return 307 to `/login?callbackUrl=...`; protected APIs return 401. **Critical:** seeded demo accounts with the default seed password are active in production (section 5). | Production smoke + QA. |
| Dashboards | User, agent and admin overview render in English light; admin renders in Arabic RTL + dark; no console errors. Only read-only views were opened; no write forms were submitted. | Captures 15–18. |

## 3. Engineering verification (merged `main` @ `f4bd542`)

| Check | Result | Baseline comparison |
| --- | --- | --- |
| `npm run typecheck` | 0 errors (`tsc --noEmit`, strict, `noUncheckedIndexedAccess`, `allowJs:false`) | Matches 0 errors |
| `npm run lint` | 0 errors, 9 warnings (all pre-existing) | Matches 0 errors / 9 warnings |
| `npm test` | 30/30 passed, 4 files | Matches 30/30 |
| `npm run test:e2e` | 36/36 passed, 2 files, against disposable local PostgreSQL 16 + production build | Matches 36/36 |
| `npm run build` | Pass (Next.js 16.5 production build) | Matches pass |
| `npm audit --omit=dev` | 0 vulnerabilities (full `npm audit` also 0) | Matches 0 |
| Prisma validate | Schema valid | — |
| Migration status | Up to date (3 migrations: init, rate-limit, contact email default) | — |
| Schema drift | `prisma migrate diff --from-url --to-schema-datamodel --exit-code` → 0 (no drift) | — |
| Disposable DB reset + migrate + seed | Reset applied all 3 migrations; seed completed twice (idempotent): 3 users, 9 properties | — |
| JS application files | 0 `.js`/`.jsx` under `src`, `tests`, `e2e`, `prisma` (only `.mjs` tooling configs and `.agents/skills` scripts outside the app) | Matches |
| `any` usage | 0 code occurrences; only two comments mentioning "any" (`src/lib/authorization.ts`, `src/types/next-auth.d.ts`) | Matches 0 |
| Imports / screenshot assets | Typecheck/build pass; all 16 README image paths exist and are present on GitHub `main`; no missing assets found | — |
| Secrets committed | None; `.env` ignored, only `.env.example` tracked; no secret patterns in PR diffs | Matches |
| Browser QA (local, Chromium) | Language 44/44, search 45/45, visual QA 21/21 | Matches |
| Console errors | None in final local browser QA and production QA runs | — |

The 12 remaining `as SessionUser` assertions were reviewed in PR #9: Prisma `User.name` and `User.email` are non-null, the credentials provider and JWT refresh always populate them, and Auth.js types them as optional in `DefaultSession`. The casts are safe and necessary; no follow-up code change was made.

## 4. Deployment verification

- **Canonical production URL:** `https://zkr-estate.vercel.app` (from README and Vercel/GitHub deployment status links; no `vercel.json` is committed). Nothing in the repository defines another domain.
- **Deployed commit:** `f4bd5423d4c42c247cad0050e1607465f1ca0488`. GitHub Deployments API shows environment `Production`, ref `f4bd542`, created `2026-12-25T05:53:23Z`. Production HTML contains the evolved UI markers (`hero-search-panel`, language menu trigger) and localized titles, confirming the merged build is live.
- **Vercel preview deployments:** each PR had a successful Vercel build. Preview URLs require Vercel Authentication (final preview returned HTTP 302 to the Vercel login), so previews could not be inspected directly without the owner's Vercel credentials. The public production deployment of the same commit was inspected instead. Vercel project settings were not changed.
- **Inspection environment:** headless system Google Chrome (Chromium) via Puppeteer; screenshots in `discovery/release/captures/01-…18-*.jpg`; machine-readable results in `discovery/release/captures/production-qa-results.json` (53/53 passed, 0 failed).

### A. Read-only production smoke

| Path | Result |
| --- | --- |
| `/` | 200 `text/html`; English default title; evolved hero + search panel; footer contact `zakariaaadli@gmail.com` |
| `/properties` | 200 HTML |
| `/login` | 200 HTML; email/password form renders |
| `/register` | 200 HTML; Arabic RTL at 390 px with no overflow |
| `/api/health` | 200 `{"status":"ok"}` |
| `/api/properties` | 200 JSON array of 9 public listings; no `password` field in listing or agent object |
| `/properties/<real id>` | 200 HTML; title `Modern Urban Studio Plus — Tangier | ZKR Estate`; price, agent, gallery render |
| `/icon.png`, `/apple-icon.png`, `/opengraph-image.png` | 200 `image/png` |
| Protected pages `/dashboard`, `/admin`, `/dashboard/favorites` | 307 redirect to `/login?callbackUrl=…` without a session |
| Protected APIs `/api/users`, `/api/admin/settings`, `/api/favorites`, `/api/appointments`, `/api/messages` | 401 without a session |
| Security headers | `Content-Security-Policy-Report-Only`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` present |
| Locale cookies | `zkr-locale=ar` → `<html lang="ar" dir="rtl">` + Arabic title; `zkr-locale=fr` → `<html lang="fr" dir="ltr">` + French title |

`/properties/seed-property-1` returned 404 because production listings were created by the seed at a different time with cuid ids; the real id from `/api/properties` returns 200 and is the route verified above. This is not a defect.

### B. Language, theme, and interaction verification (production, Chromium)

- Language menu: opens with 4 native languages, active state checked, inside viewport, Escape closes and returns focus to trigger, ArrowDown focuses an item; switching to Français, العربية, Español and back to English updates `lang`, `dir`, title and copy; Arabic persists across reload via cookie; Arabic panel direction is RTL and the display font is the Arabic family.
- Mobile: 390 px drawer opens and the language menu fits inside the viewport; 320 px Arabic home has no horizontal overflow.
- Theme: stored dark gives `html.dark` with no `light` class added during load; dark panel has `backdrop-filter: none` and a solid background; toggle works both ways and persists across reload.
- Search: all fields, parameter encoding, matching result, and empty state verified.
- Authentication: demo accounts signed in; user, agent and admin dashboards rendered; admin Arabic + dark rendered. No write action was performed (no registration, profile edit, favorite, message, appointment, property or settings change).

### C. Production security review (scope: configuration inspection + read-only checks, not a full security audit)

#### CRITICAL — production demo accounts are active

- `prisma/seed.ts` creates three demo users (`admin@zkrestate.com` ADMIN, `agent@zkrestate.com` AGENT, `user@zkrestate.com` USER) with one shared bcrypt hash of a default password. The source comment says: "Demo accounts for local development only. Never run this seed in production."
- One credentials sign-in attempt per seeded account against `https://zkr-estate.vercel.app` succeeded for **all three** accounts; `/api/auth/session` returned roles `ADMIN`, `AGENT`, `USER`. The production admin overview (opened read-only with the demo admin) reports 3 users, 9 properties, 1 agent and 1 admin — consistent with a seeded demo database.
- This means anyone who reads the public repository can sign in to production as an administrator. This is a critical blocker for production use. No passwords, hashes or tokens are recorded here; the default password is the one already present in `prisma/seed.ts`.
- Our probes were read-only: no production record was created, edited or deleted. Sign-in attempts incremented the application's PostgreSQL rate-limit counters; session cookies from the probes were discarded.

**Exact owner remediation required:**

1. Create real owner/admin and agent accounts with unique strong passwords (for example register, then set the role in the database through a reviewed one-off script; do not reuse seed passwords).
2. **Reassign the 9 properties before deleting the demo agent.** `Property.agentId` is declared with `onDelete: Cascade`, so deleting `agent@zkrestate.com` would delete every listing owned by it. Update their `agentId` to the real agent/admin account first.
3. Delete or disable `admin@zkrestate.com`, `agent@zkrestate.com` and `user@zkrestate.com`, and remove any demo favorites/messages/appointments they own.
4. Rotate the Vercel `AUTH_SECRET` environment variable. Sessions are 24-hour JWTs; the JWT callback keeps the existing role claim when a user lookup returns nothing, so deleting the admin account alone does not revoke a stolen admin token. Rotating the secret invalidates all existing sessions.
5. Make the seed refuse to run when `NODE_ENV=production` (or require an explicit opt-in flag) to prevent recurrence; never run `npm run db:seed` against production.
6. Re-verify that sign-in with all three demo credentials fails, that `/admin` is reachable only by the new admin, then re-run the production smoke checks.

#### Other security observations

- **CSP is report-only.** `Content-Security-Policy-Report-Only` with `'unsafe-inline'` scripts/styles is sent; it does not block. Enforcing it needs nonce/hash work in staging. This is pre-existing and documented.
- **Rate limiting.** PostgreSQL-backed fixed-window limits: login 30 per IP / 15 min and 10 per IP+email / 15 min, registration 5 per IP/hour, messages/favorites/appointments per user. The limiter fails open on database errors by design. Login IP detection trusts `X-Forwarded-For`/`X-Real-IP` (valid behind Vercel, but spoofable if hosted elsewhere without a trusted proxy). Public read endpoints (`/api/health`, `/api/properties`) are not rate-limited.
- **Authentication limits.** Credentials-only Auth.js v5 with bcrypt, JWT sessions (24 h maxAge), role re-read every 30 s, no email verification, no password reset, no MFA, no server-side session revocation besides secret rotation. Registration is open (rate-limited). Admin settings and role management are server-guarded; unauthenticated protected APIs return 401.
- **Cookies.** Observed production CSRF/callback cookies use `__Host-`/`__Secure-` prefixes with `Path=/; HttpOnly; Secure; SameSite=Lax`; the session cookie was observed as set over HTTPS (value never printed). This was not a full cookie/session audit.
- **Public API exposure.** `/api/properties` deliberately exposes 9 listings with agent contact email/phone; no password or private user fields were present. Protected endpoints reject anonymous requests.
- **Repository hygiene.** No `.env` or secrets are tracked; `.env.example` contains placeholders only.

## 5. Security and operational risks (summary)

| Severity | Risk | Status |
| --- | --- | --- |
| **Critical** | Seeded demo accounts (including ADMIN) active in production with default password | **Open — owner action required (remediation above)** |
| Medium | CSP is report-only; XSS mitigation depends on React escaping | Pre-existing, accepted limitation |
| Low | Accessibility label issues (toast container `aria-label` without role; search button and language trigger label-in-name mismatches; Lighthouse accessibility 97) | Open follow-up (small PR suggested in `PERFORMANCE-ACCESSIBILITY.md`) |
| Low | Login rate limiter fails open on DB errors; public read APIs not rate-limited | Pre-existing design; documented |
| Low | No MFA, email verification or password reset; JWT revocation needs secret rotation | Pre-existing scope limitation |
| Info | Vercel preview deployments are auth-protected; not inspected directly | Production inspected instead |
| Info | Firefox/WebKit/Safari and real screen readers untested | Documented gap |

## 6. Performance and accessibility

Full results and methodology: `discovery/release/PERFORMANCE-ACCESSIBILITY.md`. Raw Lighthouse JSON: `discovery/release/captures/lighthouse-home-mobile.json`, `lighthouse-home-desktop.json`.

- Lighthouse 13.9.1 on production homepage (single headless run): mobile Performance 73, Accessibility 97, Best Practices 100, SEO 100 (LCP 2.4 s, CLS 0, TBT 580 ms); desktop preset Performance 66, Accessibility 97, Best Practices 100, SEO 100 (LCP 0.4 s, CLS 0, TBT 620 ms). Main performance drag is Total Blocking Time / main-thread JavaScript work and unused/legacy JS; CLS is 0.
- Accessibility: keyboard language menu verified; DOM/ARIA labels, form labels, alt text and colour contrast pass Lighthouse except two label issues (`aria-prohibited-attr` on the toast container; `label-content-name-mismatch` on the header search button and language trigger). No screen-reader testing.
- Browser coverage: Chromium tested fully against production (53/53); Firefox and WebKit not verified (Playwright Firefox could not load pages from this host; Playwright WebKit lacks `libcurl.dll`/`psl-5.dll` on this host). Edge not tested separately.
- Not tested: field Core Web Vitals, load testing, authenticated-page Lighthouse, real mobile devices.

## 7. Final release decision

# NOT READY — ACTION REQUIRED

The engineering work is complete and verified: all six PRs were reviewed and merged in order into `main` (`f4bd542`), the merged code passes typecheck, lint, unit tests, E2E tests, Prisma checks, build and dependency audit, and the evolution UI (language switcher, hero search, theme flash fix, RTL, responsive layouts, dashboards) is live on `https://zkr-estate.vercel.app` with 53/53 production browser checks passing in Chromium.

The release is blocked by one **critical security issue**: the production deployment still accepts sign-in with the demo accounts created by `prisma/seed.ts`, including an ADMIN account with a default password that is public in the repository. This must be fixed by the owner using the remediation steps in section 4C — reassign the 9 listings, remove the demo users, rotate `AUTH_SECRET`, then re-verify. After that remediation, the product can move to **READY WITH DOCUMENTED LIMITATIONS** (report-only CSP, no MFA/password reset, untested Firefox/WebKit and screen readers, and the small accessibility label follow-up).
