# M4 — Remaining Issues and Risks

Date: 2026-12-24
Status: no blocker found for this branch’s QA scope. Items below are either
intentional product gaps, minor UI observations, or engineering follow-ups.

## 1. Product features not implemented (by design, not M4 defects)

- E-mail verification and password reset flow.
- Role-management UI/API (current admin message says role changes are done in
  the database; the user must sign in again).
- Automatic maintenance-mode enforcement for visitors (the settings screen
  saves the flag and states it is not enforced yet).
- Public sorting/pagination controls on `/properties`; file upload (images are
  URLs); public agent profile pages.
- Read/unread badge behaviour beyond the conversation list preview.
- Third-party auth providers, payment or e-mail delivery services.

## 2. Minor UI observations left as-is

- **Register at 320×700:** the form and copyright line fit visually (form
  bottom ≈586px, copyright bottom 699px) but `document.scrollHeight` is 707px,
  giving a 7px vertical scroll. Already known from M3; no control is clipped.
- **Native `datetime-local` placeholder:** in this Chromium the placeholder is
  `mm/dd/yyyy --:-- --` while the helper text says “Heure de Casablanca”. This
  is browser-native control formatting, not a layout defect.
- **Mobile workspace top bar (<768px):** shows the logo mark only; the full
  “ZKR Estate” name is in the drawer. Chosen so the header fits 320px without
  clipping.
- **768–1023px sidebar:** intentional icon rail (labels via `title` and
  `aria-label`); the slide-over drawer is only available below 768px.
- **Dark chart bar accent:** dark bars use an arbitrary `#E58A5F` value
  (`text-terra` / `bg-terra` only cover `#B54E24`); if the design system later
  adds a light terra token, replace the arbitrary value.
- **Dark accent text contrast follow-up:** some accent text still uses
  `dark:text-terra` (`#B54E24`) on dark surfaces; contrast is close to 3:1 and
  borderline for small text. Left unchanged as a design-token decision.
- **Image preload warnings:** on the first home page load Chromium reports 4
  preload warnings for `property9`, the hero image and two other card images;
  no images were broken. Low-priority performance cleanup (preload only the
  likely LCP image or remove unused preload hints).

## 3. Engineering and security follow-ups

- CSP is report-only and includes `'unsafe-inline'` for script/style; enforce
  with nonces/hashes after validation.
- Rate limiter fails open on database errors and has no coverage on appointment
  status PATCH, favorites toggle or read endpoints.
- JWT name/avatar/role claims refresh only at next sign-in.
- Demo seed accounts share a local-only password; never use this seed in
  production.
- Next.js 16 build prints the pre-existing React 18 deprecation notice; lint
  reports 9 pre-existing warnings (0 errors). Neither was introduced by M4.
- E2E tests are API/HTTP-level; browser interactions, dialog focus and
  responsive/dark/RTL checks were manual in this pass. No CI run was executed
  remotely from this machine.
- Preview screenshot tool saved most captures at 660×866 (scaled canvas) and
  scored full-page sticky headers twice; native captures exist for the key
  home/detail/modal/dashboard/AR-dark screens. Layout facts were cross-checked
  with DOM measurements.

## 4. Not verified in M4

- Real mobile devices, iOS Safari, Firefox or Edge.
- Screen-reader testing and a complete keyboard Tab/Shift+Tab traversal of every
  screen; OS-level reduced-motion emulation.
- Lighthouse/Core Web Vitals, bundle analyzer, throttled-network or load tests.
- Production deployment, HTTPS/TLS termination, real SMTP/e-mail or third-party
  integrations.
- PostgreSQL versions other than the disposable 16.16 build.
- Concurrency races (e.g. simultaneous appointment status changes) beyond the
  existing E2E coverage.

## 5. User-owned files preserved

These were present before M4 and were not staged, reset or discarded:

- `D public/logo/zkr.jpg` (deleted in working tree by the user)
- `?? "public/logo/ZKR-Monochrome Black.jpg"`
- `?? AGENTS.md`
