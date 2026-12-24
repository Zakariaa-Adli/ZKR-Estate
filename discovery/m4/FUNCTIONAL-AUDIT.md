# M4 — Functional Audit

Date: 2026-12-24
Scope: live production build on `http://127.0.0.1:3000` with disposable
PostgreSQL 16.16 and seed data (`discovery/m4/ENVIRONMENT-SETUP.md`).

Method:

- HTTP/API assertions in `e2e/m0.e2e.test.ts` and the new
  `e2e/m4.e2e.test.ts` (35 tests total, all passing live).
- Real browser journeys in the Freebuff Chromium preview with the three seeded
  accounts, using the real login, registration, navigation, modals and forms.
- Database checks through Prisma after UI actions (cleanup verified).

## 1. Journeys verified live

### Public site

- Home renders 6 featured listings and city counts from PostgreSQL (3
  Casablanca, 2 Rabat, 2 Tangier, 1 Agadir, 1 Marrakech); `/properties` lists
  9 properties; property detail `/properties/seed-property-1` shows price
  `3.200.000 MAD`, facts (4 bedrooms, 3 baths, 300 m², Penthouse), photos,
  agent card and description.
- Search filters accept city, status, type, bedrooms, bathrooms, price range
  and keyword `q`; UI filter sheet applies `status=FOR_SALE` → 8 results, active
  filter chip, “Tout effacer” link, filter badge `1`.
- Invalid property IDs render the 404 screen; unknown IDs in APIs return safe
  404/400 JSON.
- Guest click on “Demander une visite” redirects to
  `/login?callbackUrl=%2Fproperties%2Fseed-property-1`; after signing in as the
  user, the browser returned to that property detail page.

### Authentication and sessions

- Registration creates a USER (`201`), ignores any attempt to elevate the role,
  returns `409` for duplicate emails including different letter case, and signs
  the new user in; malformed payloads return `400`.
- Correct credentials sign in through the real form; the signed-in avatar appears
  in the public header and `/dashboard` opens the matching role workspace.
- Wrong passwords return `401`; an expired JWT (created with `next-auth/jwt`
  `encode`, `maxAge: -60`) is rejected: protected pages redirect (`307`) and
  protected APIs return `401`.
- Logout from both desktop sidebar and mobile drawer clears the session and
  returns to `/login`; signed-in users visiting `/login` or `/register` are
  redirected to `/dashboard`.
- `callbackUrl` after login returns the user to the originally requested page.

### User workspace

- Overview: real counts (3 favorites, 3 appointments, 3 messages), next visit
  card, 30-day charts with show/hide data tables, recent activity.
- Favorites: 3 saved properties with heart toggle; real cards and photos.
- Appointments: tabs `À venir 2`, `Passés et annulés 1`, `Tous 3`; PENDING and
  CONFIRMED cards show agent and notes; cancelled card shows no cancel action.
- Messages: conversation list, thread bubbles, Enter-to-send composer;
  sending “Message QA M4 envoyé depuis l’interface.” from the UI created a real
  unread row from the user to the agent (verified by Prisma, then deleted).
- Profile: name, phone and avatar URL fields; `javascript:alert(1)` avatar URL
  was rejected inline with `role="alert"`, `aria-invalid="true"` and
  `aria-describedby` linking error + helper text.

### Agent workspace

- Overview shows the extra “Mes biens” navigation and 9 managed properties.
- Properties: table of 9 own listings with price, status, facts; “Ajouter un
  bien” modal with labelled required fields; empty-submit and price validation
  show inline errors and keep the modal open; Escape closes it.
- Appointments for own properties: 3 fixture requests; “Confirmer” changed the
  PENDING request to CONFIRMED in the database (restored to PENDING after QA);
  “Annuler le rendez-vous” opens an `alertdialog` with safe default focus on
  “Retour” and its description; “Refuser” is available for pending requests.
- Messages: conversation list with the user contact; thread is isolated to the
  signed-in agent.

### Admin workspace

- Overview: 3 users, 9 properties, 3 appointments, 3 messages, 1 agent,
  1 administrator; charts and recent platform activity.
- Users: 3 accounts, search and role filter; honest notice that role changes
  are database-only; table becomes labelled cards below `md`.
- Properties: 9 rows with status filter and sort options.
- Appointments: same 3 fixture requests with admin actions.
- Agents: 1 agent card with email, phone and 9 published properties.
- Messages: read-only supervision table of all 3 platform messages.
- Analytics: KPIs (3 accounts, 9 properties, 3 messages, 3 appointments),
  two charts, status split (8 sale / 1 rent), top cities bars.
- Help: 5 native `<details>/<summary>` FAQ items; opening one reveals the
  database-only role guidance; support link `mailto:support@zkrestate.com`.
- Settings: site name, support email, maintenance switch (`role="switch"`,
  `aria-checked`, linked to label) and honest note that maintenance mode is
  stored but not yet enforced; admin settings API validates, persists and
  restores (E2E).

### Permissions, ownership and data safety

- USER and AGENT are blocked from `/admin` pages (`307` redirect) and admin
  APIs (`401` without a session, `403` with USER/AGENT); only ADMIN gets `200`
  on `/admin` and `/api/users`.
- Property PATCH/DELETE by a non-owner returns `401/403` and leaves the row
  intact; agent property CRUD is scoped to ownership (existing E2E).
- Message send/list only exposes the signed-in participant’s conversation; an
  agent cannot read another user’s thread.
- Profile API returns only safe fields; no password/hash in responses.
- Admin settings baseline was restored after the E2E mutation.

## 2. Defects found and fixed in M4

No redesign, schema, API contract or dependency changes.

1. **Workspace navigation below 1024 px and in the mobile drawer**
   (`src/components/dashboard/workspace-shell.tsx`): labels and section
   headings were hidden at every width below `lg`, leaving icon-only links
   with no accessible names; the drawer also lost the account name/role and
   logout label. Fix: an `expanded` mode for the mobile drawer shows all
   labels, headings, user info and logout text; the collapsed 768–1023 px rail
   keeps icons but now has `aria-label` + `title` on every link and an
   `sr-only` logout label.
2. **Workspace header overflow at 320 px** (`workspace-shell.tsx`,
   `src/components/brand/logo.tsx`): at 320 px the header measured 342 px in a
   312 px client area and clipped the theme/profile controls; the brand text
   also wrapped at 390 px. Fix: reduced mobile header padding/gaps, kept the
   menu button at 44 px (`shrink-0`), show the logo mark only in the mobile
   workspace top bar (full brand stays in the drawer and desktop sidebar), and
   added `whitespace-nowrap` to brand text everywhere.
3. **Property detail sticky visit bar broke the price at ≤ 390 px**
   (`src/components/property/agent-card.tsx`): “3.200.000 MAD” wrapped to
   “3.200.00 / 0 MAD”. Fix: the bar wraps at base width, the price has
   `whitespace-nowrap`, and the visit button becomes full-width on its own row
   below `sm`; from `sm` up it stays a single row. Verified at 390 and 320.
4. **Dark-mode charts and analytics bars were too dark**
   (`src/components/dashboard/charts-grid.tsx`,
   `src/app/admin/analytics/page.tsx`): fixed `#0E766E` / `#B54E24` SVG colors
   and status-bar hex colors were invisible or low-contrast on the dark card
   surface. Fix: charts use `currentColor` with
   `text-zellige dark:text-zellige-light` and
   `text-terra dark:text-[#E58A5F]`; analytics bars use Tailwind classes with
   dark variants. Verified computed colors and screenshot in dark mode.
5. **Decorative icons on dark surfaces** (`src/app/admin/help/page.tsx`,
   `src/app/admin/agents/page.tsx`): `text-zellige-dark` icons had no dark
   variant; added `dark:text-zellige-light`.
6. **Unlabelled mobile table cards**
   (`src/components/ui/data-table.tsx`): below `md`, table headers are hidden
   and cards rely on `data-label` pseudo-elements, but no `content` rule existed,
   so values such as “0” and a date had no labels. Fix:
   `before:content-[attr(data-label)]`; verified pseudo-element content in the
   browser and with an Arabic RTL dark capture.
7. **E2E cleanup gap** (`e2e/m0.e2e.test.ts`): the original suite did not remove
   the test users/properties/messages/rate-limit rows it created. Added an
   `afterAll` cleanup that deletes only rows tied to the run’s `RUN_ID` and
   clears limiter rows; no assertions were weakened. Verified the database
   returns to seed + QA fixtures after a full run.

## 3. Not implemented in the product (out of scope, documented not fixed)

- Email verification, password reset flow, role-management UI/API.
- Automatic maintenance-mode enforcement for visitors (the settings screen says
  so explicitly).
- Public sort/pagination controls, file uploads, public agent profile pages.
- Read/unread state UI beyond the visible conversation list styling.
- No third-party auth provider, payment or email service is configured.

These are recorded again in `REMAINING-ISSUES.md`.
