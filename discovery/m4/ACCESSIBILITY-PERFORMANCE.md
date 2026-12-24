# M4 — Accessibility and Performance Review

Date: 2026-12-24
Scope: manual browser inspection (DOM + computed styles + scaled/native
captures) and live production HTTP measurements. No automated axe/Lighthouse
run was available or executed; results below are observations, not a formal
conformance audit.

## 1. Accessibility observations

### Structure, landmarks and names

- Skip link “Aller au contenu” / “تخطَّ إلى المحتوى” is first in the workspace;
  `<main id="main" tabIndex={-1}>`, `<aside>`, `<header>` and labelled `<nav>`
  are present.
- Workspace navigation uses `aria-current="page"` on the active link. The
  mobile drawer is `role="dialog"`, `aria-modal="true"`,
  `aria-label="Menu de navigation"`; opening it moves focus to “Fermer le
  menu”, sets body overflow hidden, and Escape closes it and returns focus to
  “Ouvrir le menu” (observed).
- Below 1024px the rail links now have `aria-label` and `title`; drawer links
  show their visible text (no `aria-label` override). Drawer headings, user
  name/role and logout text are visible at 320 and 390.
- Public mobile filter sheet is a labelled dialog (`aria-labelledby`), with a
  named close button and `aria-label`s on filter controls. Property form modal
  and appointment modal use `aria-labelledby` descriptions; alert dialog for
  cancelling an appointment uses `role="alertdialog"` with
  `aria-labelledby`/`aria-describedby`, initial focus on “Retour”.
- FAQ uses native `<details>/<summary>`; the summary exposes the question and
  expanded state.
- Tables: `caption` is `sr-only`, `<th scope="col">` headers on desktop; below
  `md` the table becomes stacked cards with visible labels from
  `data-label` (fixed in M4; verified computed `::before` content in Arabic
  RTL).

### Forms and errors

- Login/register: every input has a visible label; password visibility button
  has an accessible name (“Afficher le mot de passe”).
- Profile: invalid avatar URL shows a red inline error with an alert icon;
  the field gets `aria-invalid="true"` and `aria-describedby` pointing to both
  the error and the helper text (`role="alert"`). Verified live.
- Property form modal: all 10 fields have labels and `required`; submitting
  empty defaults shows specific inline errors and moves focus to the first
  invalid field (title). Modal stays open.
- Appointment modal: date/time has a visible label, required marker and
  helper; notes has a label and counter; initial focus is on
  `#appointment-date` (observed at 320).
- Admin settings switch: `role="switch"`, `aria-checked="false"`,
  `aria-labelledby="maintenance-label"`; the label text is “Mode maintenance”.
- Admin users filters: search and role select have `aria-label`s.

### Keyboard and focus

- Global `:focus-visible` style is a 2px solid outline using
  `--color-focus` (`#0e766e` light, `#7fd7cf` dark) with 2px offset; visible on
  the property modal title field and appointment date field in captures.
- Escape closes the drawer and modals; focus trap and focus return are
  implemented through `useDialogBehavior` and were observed working for the
  drawer, property modal opening focus, and alertdialog default focus.
- **Not done:** complete Tab/Shift+Tab traversal of every page, arrow-key tests
  for custom widgets, or a screen-reader pass (NVDA/OrcA). Native selects use
  browser behaviour.

### Targets, motion, contrast

- Measured touch targets: workspace header buttons 44×44px, drawer links
  44px tall (276px wide at 390), appointment tabs 44px tall, filter/CTA buttons
  ≥44px tall, property form form controls ≥44px. Some inline text links are
  smaller by design.
- Reduced motion: `src/app/globals.css` has a `prefers-reduced-motion: reduce`
  block that disables smooth scrolling, shortens all animation/transition
  durations to 0.01ms and removes `.motion-safe-transform` transforms
  (used by property card image hover). OS-level emulation was **not** run.
- Contrast observations: dark body text `rgb(245,244,239)` on `rgb(13,31,34)`
  and dark muted text `rgb(184,196,193)` on dark surfaces were visually clear;
  dark chart lines `rgb(127,215,207)` and bars `rgb(229,138,95)` are now
  distinct from the dark card background (previously fixed hex colours).
  Dark status/city analytics bars use the same light colours and dark
  variants for sale/rent/stone classes.
- **Potential follow-up:** some accent text still uses `dark:text-terra`
  (`#B54E24`) on dark surfaces; its luminance is close to 3:1, which is
  borderline for large text and below 4.5:1 for small text. This was not
  changed because it is a design-token decision. Fixed light chips
  (`bg-zellige-subtle text-zellige-dark`) remain intentionally dark-on-light.
- Decorative icons changed from fixed `text-zellige-dark` to
  `dark:text-zellige-light` in admin help and agents pages. The only remaining
  `text-zellige-dark` uses sit on light chip backgrounds or inside hover
  states.

## 2. Runtime console and network

- No application console errors, React hydration warnings or uncaught
  exceptions were seen in the browser during the QA walks; the server log for
  the visual-QA pass had 0 error lines.
- The only browser console entries were report-only CSP info messages caused by
  this QA harness evaluating JavaScript strings (CSP does not allow
  `'unsafe-eval'`); those are not app errors.
- On the first homepage load, Chromium logged 4 preload warnings for image
  preloads not used within a few seconds (`property9`, hero background,
  `property7`, `property8` at `/_next/image?...&w=640`). No broken image was
  found (`naturalWidth === 0` count 0 in checked pages). Network logs also show
  aborted `?_rsc=` prefetches (`net::ERR_ABORTED`) from Next `<Link>`
  prefetching; page/RSC requests returned 200.
- Server logs during the E2E run contained only the expected Auth.js
  `CredentialsSignin` / `JWTSessionError` entries from deliberate negative
  tests (wrong password, expired token).

## 3. Performance measurements (local production server)

Raw curl measurements against the production build on localhost (single
request each, no cache warm-up control, no network latency or CPU throttle):

| Route | HTTP | `time_total` | HTML bytes |
| --- | --- | --- | --- |
| `/` | 200 | 0.036 s | 113,800 |
| `/properties` | 200 | 0.040 s | 97,893 |
| `/properties/seed-property-1` | 200 | 0.028 s | 54,943 |
| `/login` | 200 | 0.077 s | 25,563 |
| `/register` | 200 | 0.024 s | 26,506 |
| `/api/health` | 200 | 0.009 s | 15 |

- Homepage SSR HTML contains 12 `<script src>` tags referencing 12 unique
  `/_next/static/chunks/*.js` chunk URLs (raw HTML count, not gzip/transfer
  size). Build output: Next.js 16.5.3, compiled successfully in 4.2 s;
  build prints the existing React 18 deprecation warning for Next 16 (not
  changed in M4).
- No Lighthouse/Core Web Vitals, bundle analyzer, image-weight accounting or
  throttled mobile profile was run.
- No speedup is claimed: M4 changed layout/styles and added no data-fetching
  or caching changes.
