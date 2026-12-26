# ZKR Estate — Performance, Accessibility and Browser Coverage (Release Phase 6)

Date: 2026-12-25
Target: production `https://zkr-estate.vercel.app` (deployment commit `f4bd5423d4c42c247cad0050e1607465f1ca0488`)
Tooling: Lighthouse 13.9.1 (headless system Chrome), Puppeteer + Chrome (production QA), Playwright Firefox/WebKit attempt.

## 1. Lighthouse (homepage, single run, simulated mobile and desktop presets)

Raw reports: `discovery/release/captures/lighthouse-home-mobile.json`, `discovery/release/captures/lighthouse-home-desktop.json`.

| Category | Mobile (default preset) | Desktop preset |
| --- | --- | --- |
| Performance | 73 | 66 |
| Accessibility | 97 | 97 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |

Core metrics:

| Metric | Mobile | Desktop |
| --- | --- | --- |
| First Contentful Paint | 1.8 s | 0.4 s |
| Largest Contentful Paint | 2.4 s | 0.4 s |
| Cumulative Layout Shift | 0 | 0 |
| Total Blocking Time | 580 ms | 620 ms |
| Speed Index | 11.7 s | 6.7 s |

Observations:

- CLS is 0 on both runs; LCP is good (≤2.5 s) on both runs. The main limit on the Performance score is Total Blocking Time and main-thread work (React hydration + client components: navbar, hero search, language switch, theme script), plus unused/legacy JavaScript and render-blocking CSS from the framework bundle. Lighthouse also reports low server-response/queue insight scores on this single run; these vary with network and cold starts.
- These are single-run lab measurements from a headless browser on a Windows workstation, not field Core Web Vitals from real users. Do not treat them as production RUM data.
- No code was changed to chase scores. No image, font or bundle optimization was added in the release phase.

## 2. Accessibility

Automated (Lighthouse, homepage):

- Passing: colour contrast, image alt text, form labels, document title, html lang, heading order checks, tap targets, link names, skip-link checks included in the audit.
- Failing audits (score 97/100):
  1. `aria-prohibited-attr`: the toast container `<div aria-label="Notifications">` in `src/components/providers/toast-provider.tsx` has an `aria-label` without a valid ARIA role. Pre-existing since 2026-12-24 (`e5f2d16`).
  2. `label-content-name-mismatch` (WCAG 2.5.3 Label in Name):
     - header search button: visible text `Search Ctrl K`, `aria-label="Search for a property"` (`src/components/layout/navbar.tsx`, pre-existing since `e5f2d16`);
     - language trigger: visible text `EN`, `aria-label="Language: English (EN)"` (`src/components/ui/language-switch.tsx`, introduced in PR #6).
- Suggested low-risk follow-up (separate PR, not done here): give the toast container `role="status"` / `aria-live="polite"` (or remove the label), include the visible text at the start of the search button's accessible name, and make the language trigger accessible name start with the visible locale code (for example `EN — Language: English`).

Manual checks performed in the production Chromium QA run (53/53 checks, `discovery/release/captures/production-qa-results.json`):

- Keyboard-only language menu: trigger has `aria-haspopup="menu"`, `aria-expanded`, `aria-controls`; Escape closes and returns focus to the trigger; ArrowDown opens and focuses a `menuitemradio`; all four languages are `role="menuitemradio"` with one `aria-checked="true"`; Home/End/ArrowUp/ArrowDown handled in code; outside pointer-down and Tab close the menu.
- Search form: `<form role="search">` with an accessible name; visible `<label>` elements for city, property type, bedrooms and max budget; Buy/Rent group uses `aria-pressed`; the numeric budget has `aria-describedby` pointing at the `MAD` unit.
- Skip link (`Skip to content` / localized) is the first keyboard target; `prefers-reduced-motion` and `prefers-reduced-transparency` CSS rules exist in `src/app/globals.css`.
- RTL usability: Arabic sets `lang="ar"`, `dir="rtl"`, mirrors the hero search panel, uses the Arabic display font, and has zero horizontal overflow at 1440, 390 and 320 px; admin dashboard in Arabic + dark mode has zero overflow.
- Visible focus styling and screen-reader announcements were not tested with a real screen reader (NVDA/VoiceOver); only DOM/ARIA attributes and keyboard behaviour were checked.

## 3. Responsive and theme checks (production, Chromium)

- Viewports tested: 1440×900, 1024×768, 390×844, 320×700. No horizontal overflow on home, properties, property detail, login, register, dashboards and admin.
- Languages: English, Français, العربية, Español via the real language menu; selection persists after reload through the locale cookie; Arabic RTL verified.
- Themes: stored dark applies the `dark` class before paint with no `light` class added during load (MutationObserver log); dark hero panel is solid with `backdrop-filter: none`; light panel uses `blur(20px) saturate(1.15)` on a translucent light surface; theme toggle persists light and dark across reload.
- Search: all 8 property types plus "All types", bedrooms Any–5+, max budget in MAD, Buy/Rent; submitting Rent + Tangier + Studio + 1+ bedrooms + 1,000,000 MAD navigated to `/properties?status=FOR_RENT&city=Tangier&type=Studio&bedrooms=1&maxPrice=1000000`, showed the matching listing, and an empty state rendered for an impossible budget (maxPrice=1).
- No console errors were recorded in the final production QA run.

## 4. Browser coverage

| Browser | Result |
| --- | --- |
| Chromium (system Google Chrome, headless, version current 2026-12) | Tested: full production QA, 53/53 checks; all captures. |
| Firefox | Not verified. Playwright Firefox 162.0.1 was installed and launched, but it could not load pages from this workstation (browser error page, no network request completed); no Firefox result is claimed. |
| WebKit / Safari | Not verified. Playwright WebKit 27.2 was downloaded but cannot launch on this host because Windows system libraries `libcurl.dll` and `psl-5.dll` are missing. Not tested on macOS Safari or iOS. |
| Edge | Not tested separately (same Chromium engine as tested Chrome). |

## 5. Not covered

- Field Core Web Vitals (no real-user monitoring), load testing, cold-start benchmarking.
- Real screen readers, zoom/reflow beyond 320 px, high-contrast/forced-colors mode.
- Firefox, WebKit/Safari, iOS/Android real devices, Edge.
- Lighthouse runs for authenticated dashboard/admin pages and property detail pages (only the public homepage was measured).
