# ZKR Estate — Mobile Responsiveness QA & Handoff

Date: 2026-12-26
Branch: `fix/mobile-responsive-experience` (base `main` @ `f4bd542`)
Pull request: **#12** — https://github.com/Zakariaa-Adli/ZKR-Estate/pull/12 (open for owner review; not merged)
Scope: frontend mobile responsiveness across the full product, all four languages, light and dark themes, without changing backend behavior, schema, auth logic, API contracts or the production deployment.
Production was inspected read-only only. Nothing was changed on production (accounts, data, credentials, `AUTH_SECRET`, deployment settings).

Related documents in this folder:

- `MOBILE-AUDIT.md` — prioritized audit taken before any code change.
- `RESPONSIVE-RULES.md` — design rules used for the implementation.
- `captures/` — before/after screenshots (`production-before-*`, `before-*`, `after-*`).
- `production-audit.json` — read-only production audit (68 entries).
- `before-local-audit.json`, `after-local-audit.json` — local audit before/after (120 page entries, 61–66 interaction checks each).
- `after-locales-audit.json` — FR/ES/AR audit with 77 entries and 4 checks.
- `after-desktop-audit.json` — desktop regression audit (44 entries).
- `after-extra-checks.txt` — final-build overflow sweep and targeted interaction checks.
- `lighthouse-after.json` — Lighthouse mobile summary (local production build).

## 1. Commits on this branch

| Commit | Message |
| --- | --- |
| `19ff972` | Improve global mobile touch targets, overlays and navigation |
| `2f056ee` | Refine mobile hero, property search, listings and detail |
| `7cd332e` | Improve auth, workspace and dashboard mobile layouts |
| `6b225ad` | Add mobile audit, QA evidence and screenshots |

User-owned files present before this task (`public/logo/zkr.jpg`, `AGENTS.md`, `discovery/m7/_inspect/`, local `.env`) were not staged or modified.

## 2. Exact files changed (29 source files)

### Global, navigation and UI primitives

- `src/app/globals.css` — hero search panel blur lowered to 12px below 640px (visual unchanged, less GPU work); dark/reduced-transparency behavior kept.
- `src/components/brand/logo.tsx` — brand link is at least 44×44.
- `src/components/ui/avatar.tsx` — initials never below 12px.
- `src/components/ui/button.tsx` — compact size stays 44px tall on touch widths.
- `src/components/ui/data-table.tsx` — stacked cards through tablet (`< lg`); semantic table only from 1024px; table wrapped in `overflow-x-auto`; desktop cell padding trimmed to fit 1024px.
- `src/components/ui/language-switch.tsx` — accessible name now starts with the visible code (`EN — Language: English`).
- `src/components/ui/modal.tsx` — bottom sheet content respects the bottom safe area.
- `src/components/providers/toast-provider.tsx` — region role for the labeled toast container.
- `src/components/layout/navbar.tsx` — drawer safe-area/bottom padding; search dialog Search button 44px; Search trigger accessible name includes visible "Search"; desktop Create account button 44px.
- `src/components/layout/footer.tsx` — footer links at least 44px tall and wide enough as hit areas.

### Homepage, search, listings and property detail

- `src/components/home/hero.tsx` — mobile H1 32px/36px (sm 52px, lg 64px) with balanced wrapping; tighter mobile spacing; CTAs unchanged visually.
- `src/components/search/hero-search.tsx` — 44px segmented buttons inside the 48px track; budget field padding tuned so the "2 500 000" placeholder fits down to 360px (83px available vs 79px needed).
- `src/components/search/property-filters.tsx` — segmented buttons 44px; budget/bed/bath fields single column below 360px; Reset/Apply moved to the modal footer so they stay visible; form linked to the footer submit.
- `src/components/property/property-card.tsx` — one grid contract; accurate `sizes`; badges reserve space for the favorite button; title link 48px hit height.
- `src/components/property/featured-properties.tsx` — removed `priority` from below-fold cards.
- `src/app/(main)/properties/page.tsx` — 1 column below 480px, 2 from 480px, 3 from 1280px; only first listing image preloaded; chips, Clear all and breadcrumb targets 44px.
- `src/app/(main)/properties/[id]/page.tsx` — bottom padding reserves the real 121px mobile bar plus safe area (`9rem`), `5.5rem` from 480px, `4rem` from 1024px; breadcrumb targets 44px; H1 32/36/48px.
- `src/components/property/agent-card.tsx` — fixed action bar hides while the footer intersects the viewport (IntersectionObserver), email/phone links 44px tall.

### Auth, workspace, dashboards and admin

- `src/app/(auth)/layout.tsx` — wordmark hidden below 360px so back/language/theme fit at 320px; 44px back link.
- `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx` — inline switch link 44×44.
- `src/components/dashboard/workspace-shell.tsx` — tablet icon rail shows the mark only (no clipped wordmark); drawer footer safe-area; workspace header rebalanced so every control (including Back to site) is 44×44 at 320px with no overflow.
- `src/components/dashboard/appointments-view.tsx` — appointment title link 48px hit height.
- `src/components/dashboard/charts-grid.tsx` — "Show data" target 44px.
- `src/app/dashboard/messages/page.tsx` — timestamps 12px instead of 11px.
- `src/app/dashboard/properties/page.tsx` — bedrooms/bathrooms two columns and surface area full row below 640px; property title link 48px hit height.
- `src/app/admin/help/page.tsx` — FAQ summary rows 44px.
- `src/app/admin/properties/page.tsx` — filters stack below 420px; property title link 48px hit height.
- `src/app/admin/settings/page.tsx` — maintenance switch keeps its 44×24 visual inside a 44×48 hit area; row vertically centered.

No new dependencies, no JavaScript/JSX files, no `any` added, no API/schema/auth changes.

## 3. Problems fixed, grouped

| Area | Problem before | After |
| --- | --- | --- |
| Auth header | Header content 336px wide in 320px; theme toggle clipped | Fits at 320px with all controls 44×44; no wrapper overflow from content |
| Auth forms | "Sign in" link 43px wide | 44×44 |
| Homepage hero | ES H1 235px tall at 390px; widely padded hero; CTAs pushed the search panel down | ES H1 160px at 390px; 177px at 320px; 32px base / 36px from 360px; tighter spacing, same visual identity |
| Hero search | Budget placeholder clipped at 360–375px; segmented buttons 40px | Placeholder fits at 320/360/375/390/430 (83px ≥ 79px at 360); 44px buttons in a 48px track |
| Mobile filters | Reset/Apply inside scroll area, below fold at 320×568; segmented buttons 40px | Sticky footer actions always visible (verified at 320); 44px segmented buttons; 1-column budget/spec fields below 360 |
| Listings grid | 2 columns from 420px only on `/properties`; cramped cards; badges could slide under the heart | Same grid everywhere: 1 col below 480, 2 from 480, 3 from 1280 |
| Property cards | Title link 28px tall; below-fold featured images preloaded; over-wide `sizes` | 48px title hit height; only LCP image preloaded; accurate `sizes`; badges reserve heart space |
| Property detail | Bar 121px vs 112px reserved; bar covered footer at page end | 144px reserved (plus safe area); bar hides when footer is visible (overlap 0) |
| Navbar/drawer | Drawer brand target 32px; search dialog Search button 36px; search trigger accessible name mismatch | Drawer brand 44px, safe-area padding; Search button 44px; name "Search — Search for a property" |
| Workspace/sidebar | 768–1023px icon rail clipped the "ZKR Estate" wordmark off-screen (`left = -27`); Back to site 36px wide | Mark only on the rail; all header controls 44×44 at 320px; no overflow |
| Tables | 768px table clipped inside `overflow-hidden`; actions column lost pixels | Stacked cards through tablet; desktop table only from 1024px and wrapped in `overflow-x-auto` |
| Dashboards/admin | 3-col numeric grid cramped at 320; admin contains two-column filters; switch 44×24; FAQ 32px; Show data 40px | Stacked/sized properly; switch 44×48 hit box; FAQ 44px; Show data 44px |
| Dialogs/sheets | No bottom safe-area on sheet content/drawer | Safe-area padding on modal content, modal footer, drawer footer |
| Text | 11px avatar initials and timestamps | 12px minimum |
| A11y names/roles | `label-content-name-mismatch` on language trigger; missing visible text in search name; `aria-prohibited-attr` on toast `aria-label` | All fixed in source; Lighthouse accessibility 100 on the four audited pages |
| Grid/color | — | Preserved light/dark tokens, hero and property photography, typography, copy and Arabic RTL direction |

## 4. Test results (verified)

Environment: local production build (`npm run build` + `npm run start -- -H 127.0.0.1 -p 3000`), disposable embedded PostgreSQL at `127.0.0.1:55432`, seeded with 3 users and 9 properties. System Chrome 143 (Puppeteer-Core) and Lighthouse 13.9.1 mobile preset.

| Check | Command / tool | Result |
| --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | **0 errors** |
| ESLint | `npm run lint` | **0 errors, 9 warnings** (same pre-existing `react-hooks/set-state-in-effect` warnings as baseline) |
| Unit tests | `npm test` | **30/30 passed** (4 files) |
| E2E tests | `E2E_BASE_URL=http://127.0.0.1:3000 npm run test:e2e` | **36/36 passed** (2 files, 11.59s) |
| Production build | `npm run build` | **PASS** (all routes compiled) |
| Production read-only audit | `production-audit.json` | **68 entries**, 0 document overflow, 0 console errors. Found clipped auth header and small targets. |
| Local audit — before | `before-local-audit.json` | 120 page entries, 0 overflow; **16/66 interaction checks failed** (16 failures listed in log) |
| Local audit — after | `after-local-audit.json` | **120 page entries**: 0 overflow, 0 horizontal offenders, 0 small targets, 0 tiny text, 0 table overflow, 0 console errors. **61/61 interaction checks passed** |
| Locale audit — after | `after-locales-audit.json` | **77 entries** (FR/ES/AR × 5 viewports × 5 public pages + FR/ES dark at 390): 0 overflow, 0 offenders, 0 small targets, 0 tiny text, 0 console errors; Arabic `lang=ar dir=rtl`, FR/ES `dir=ltr`; **4/4 checks passed** |
| Desktop regression — after | `after-desktop-audit.json` | **44 entries** (1024×768 and 1440×900, all public + user/agent/admin pages, plus AR light/dark at 1440): **0 overflow, 0 offenders, 0 console errors**; tables fit (710px in 712px wrapper at 1024; 1126px at 1440) |
| Final-build extra checks | `after-extra-checks.txt` | **24/24 passed**: 36-page overflow sweep at 7 viewports (EN) + FR/ES/AR at 390; budget placeholder fits at 5 widths; 768 header search dialog (fits, focused, 44px buttons, Escape returns focus); 320 language menu in viewport and EN→FR→AR→ES→EN switching via UI; 320 workspace header controls all ≥44×44; 320 detail bar reserve/footer; 320 filter sheet actions all visible |
| Lighthouse mobile — Home | Lighthouse (local) | Performance **91**, Accessibility **100**, Best Practices **100**, SEO **100**; FCP 0.8s, LCP 1.3s, TBT 370ms, CLS 0 |
| Lighthouse mobile — Properties | Lighthouse (local) | Performance **95**, Accessibility **100**, Best Practices **100**, SEO **100**; FCP 0.7s, LCP 1.4s, TBT 260ms, CLS 0 |
| Lighthouse mobile — Property detail | Lighthouse (local) | Performance **97**, Accessibility **100**, Best Practices **100**, SEO **100**; FCP 0.8s, LCP 1.4s, TBT 190ms, CLS 0 |
| Lighthouse mobile — Login | Lighthouse (local) | Performance **93**, Accessibility **100**, Best Practices **96**, SEO **100**; FCP 0.7s, LCP 0.7s, TBT 330ms, CLS 0 |

Notes on exact counts:

- The local interaction suite dropped from 66 to 61 checks after the fix only because five checks targeted the old mobile search trigger label `"Search for a property"` at 768px; the desktop trigger now has the accessible name `Search — Search for a property` (to include its visible text). The 768 search dialog was re-verified in the 24 final-build extra checks (fit, focus, 44px buttons, Escape + focus return) — all passed.
- `after-local-audit.json` was captured on the build before the last 4px right-padding reduction of the hero budget input (`pr-12` → `pr-11`). That final change was verified on the final build by the 36-page overflow sweep, the budget-fit checks at 320/360/375/390/430, and the 360px search-panel capture. No other code changed after that audit.
- Lighthouse ran against the local production server, not production hosting, so performance numbers are local lab numbers, not field data. The `/login` Best Practices 96 comes from a pre-existing Chrome DevTools "Content security policy" inspector note; it is not caused by this change and does not block the form.

## 5. Viewports and coverage

| Viewport | Mobile layout audit | Overflow sweep (EN) | Locale audit (FR/ES/AR) | Special checks |
| --- | --- | --- | --- | --- |
| 320×568 | Yes (all public, auth, user, agent, admin pages) | Yes | Yes | Drawer, language switch, search dialog, filter sheet, detail bar/footer, modals, workspace header |
| 360×800 | Yes | Yes | Yes | Budget placeholder fit + capture |
| 375×812 | Yes | Yes | Yes | Budget placeholder fit |
| 390×844 | Yes | Yes | Yes (+ FR/ES dark) | Drawer, language menu, search, filter sheet, detail bar/footer, modals; AR light/dark captures |
| 414×896 | Yes | Yes | No | — |
| 430×932 | Yes | Yes | Yes | Budget placeholder fit |
| 768×1024 | Yes (incl. admin/user/agent, AR dark) | Yes | Yes | Desktop header search dialog |
| 1024×768 | Desktop regression | — | — | Tables, RTL (via audit), layout screenshots |
| 1440×900 | Desktop regression | — | Yes (AR light/dark) | Compare with release Phase 3 desktop baseline |

Languages: English, French, Arabic (RTL), Spanish. Theme: light and dark (320/390 admin/AR dark in main audit; FR/ES dark at 390; AR dark at 1440). Pages covered include `/`, `/properties`, `/properties/[id]`, `/login`, `/register`, `/dashboard`, `/dashboard/favorites`, `/dashboard/appointments`, `/dashboard/messages`, `/dashboard/profile`, `/dashboard/properties`, `/admin`, `/admin/users`, `/admin/properties`, `/admin/appointments`, `/admin/agents`, `/admin/messages`, `/admin/analytics`, `/admin/help`, `/admin/settings`.

## 6. Visual QA / screenshots

All in `discovery/mobile/captures/`:

- **Before:** `production-before-{home,properties,property-detail,login,register}-{320,360,375,390,414,430,768}-{en,ar,...}.jpg` (production, read-only), `before-{home,properties,detail,login,register,dashboard-user,dashboard-agent,admin,...}-{320,390,768}*.jpg` (local old build).
- **After mobile:** `after-{home,properties,detail,login,register,dashboard-user,dashboard-agent,...admin pages}-{320,390,768}-en.jpg`, plus `after-*-320-ar-dark.jpg` and the new `after-home-{320,390}-{fr,es,ar}.jpg`, `after-home-390-{fr,es}-dark.jpg`, `after-detail-390-ar.jpg`, `after-home-360-search-panel.jpg`.
- **After desktop:** `after-{home,properties,detail,login,dashboard-user,dashboard-agent,admin,admin-properties,messages}-{1024,1440}-en.jpg`, `after-{home,properties,detail}-1440-ar.jpg` and `after-{home,properties,detail}-1440-ar-dark.jpg`.

I visually reviewed the 320/390 phone captures (EN/FR/ES/AR, light/dark, auth, listings, detail, dashboards, admin) and the 1024/1440 desktop captures against the pre-existing Phase 3 desktop baseline. The desktop identity and layout are unchanged; the mobile pages keep the same hero image, logo, typography, palette and editorial composition.

Notes on captures: some below-fold property photos appear as neutral placeholders in full-page screenshots because lazy-loaded images were fetched after the scroll capture; this is a screenshot artifact, not missing content. Fixed action bars appear at the first-viewport position in full-page property detail captures; the bar's actual behavior was verified separately (bar height 121px, reserved padding 144px, hidden at footer, overlap 0).

## 7. Important design decisions

1. **One mobile listing rhythm.** All property grids use the same `1 → 2 (480px) → 3 (1280px)` columns instead of a special 420px breakpoint; 430px phones get large editorial 4:3 photography and comfortable price/type rows, matching the premium positioning.
2. **44px controls without changing the visual system.** Compact buttons, source text links and icon buttons grew through hit-area padding/min-size rather than new chrome; secondary text links stay visually inline.
3. **Tables become cards through tablet.** The workspace rail takes space at 768px, leaving tables too narrow; cards with labeled fields are more usable than a squeezed table. Real tables return at 1024px with a contained scroll guard.
4. **Bottom bars must earn their space.** The property action bar keeps its two-row phone layout and one-row ≥480px layout, reserves 144px/88px padding (plus safe area), and hides itself once the footer enters the viewport instead of covering it.
5. **Hero scale is editorial, not fixed.** Mobile H1 steps 32 → 36 → 52 → 64px, which reduces the Spanish heading from 235px to 160px at 390px and brings CTAs/search up without rewriting copy.
6. **Reduced blur, not glass removal.** The light hero panel keeps its translucent blur look; radius drops from 20px to 12px below 640px to reduce phone GPU cost. Dark mode remains solid.
7. **Safe areas and focus behavior are part of layout.** Drawers, bottom sheets and filter footers respect `env(safe-area-inset-bottom)`; Escape/focus return behaviors stay intact.
8. **Accessible names mirror visible labels.** Language and search triggers now start with the visible text, and the toast container has a valid region role.

## 8. Remaining limitations / unresolved

- No Firefox, Safari/WebKit, Edge, real iOS/Android device or screen-reader run on this Windows host; results are Chromium (headless system Chrome) plus Lighthouse mobile emulation.
- Lighthouse performance is a local lab measurement, not production field data; `/login` keeps a pre-existing non-blocking CSP DevTools note (Best Practices 96).
- The production deployment still runs `f4bd542`; this branch is for review and has not been merged or deployed.
- At 1024×768 the admin sidebar navigation scrolls internally (pre-existing; unchanged).
- `public/logo/zkr.jpg` deletion, `AGENTS.md` and `discovery/m7/_inspect/` were pre-existing user-owned working-tree items and were left untouched.
- Long real-world Arabic/French copy beyond the current catalogue and user-generated property titles/descriptions were not fuzzed; layouts wrap/clamp using existing rules.

## 9. Verification boundary

**Verified by execution:** TypeScript, ESLint, unit tests, E2E tests, production build, 120-page mobile audit and 61 interaction checks, 77-entry locale audit, 44-entry desktop audit, 24 final-build extra checks, Lighthouse mobile on four pages, visual review of representative before/after captures.

**Not executed:** production re-audit of the fixed code (deployment untouched), real-device/Safari/Firefox testing, screen-reader testing, load/field Core Web Vitals.
