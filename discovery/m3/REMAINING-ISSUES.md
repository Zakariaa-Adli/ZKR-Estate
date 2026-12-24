# M3 — Remaining Issues and Risks

Date: 2026-12-23

## 1. Environment blocker: no database or auth secret

No local PostgreSQL, `DATABASE_URL` or `AUTH_SECRET` is configured in this
workspace. `/api/health` returned 503 in earlier checks, the homepage featured
section shows its database error state, and `/properties` shows its error state.
As a result:

- Property listings, search results and property detail pages could not be
  rendered with real data.
- The photo-plate property card, gallery, specification ledger and ink price /
  agent panel were verified by source review, typecheck and build only.
- User, agent and admin dashboards (overview, favourites, appointments,
  messages, profile, property CRUD, users, analytics, help, settings) could not
  be opened or screenshotted.
- Real sign-in, registration submission, role-aware navigation, search, filter
  application, favourites, booking, messaging and admin actions were not tested
  end-to-end.
- The server-error alert and loading states on auth were not exercised.

**Needed to close this gap:** a local database, `.env` with `DATABASE_URL` and
`AUTH_SECRET`, migrations/seed data and test accounts for each role. Then repeat
the visual QA at 1440/768/390/320, Arabic RTL and dark mode on detail, dashboard
and admin screens, especially features not yet seen live: property card plates,
agent price band, stat ledger, charts, data tables, property forms and the
mobile filter sheet with active filters.

## 2. Visual QA gaps

Screens or viewports not inspected are marked "—" or "S" in
`VISUAL-QA-REPORT.md §3`. In particular:

- Properties at 768 and 320 was not inspected.
- Home below the hero at 390 in light mode was not captured separately (Arabic
  390 cities and 320/768/1440 light sections were inspected). Home dark mode was
  not inspected visually.
- Register dark mode was not captured separately; the same dark link fix as
  login was applied and login dark was verified.
- Arabic was inspected at 390 (login, register, home, properties). Arabic at
  1440/768 and Arabic dark mode were not re-inspected in M3.
- 404 was inspected at 390 only (light and dark).
- Real browsers other than the Freebuff Chromium preview (Safari/iOS, Firefox)
  were not tested.
- Full keyboard tab-order traversal and OS-level reduced-motion were not run;
  focus ring, labels, error announcements and touch-target sizes were checked.

## 3. Minor known issues

- **Register at 320×700:** the card fits (64–675), but the copyright line pushes
  the document to 707px (7px vertical scroll). No form control is cut off.
- **Preview screenshot scaling:** the preview tool saves desktop pages scaled
  into a 660×866 PNG canvas. Layout checks at 1440 rely on DOM measurements
  together with those scaled screenshots; a native 1440 screenshot was not
  produced.
- **Charts in dark mode:** SVG stroke/fill colours in the workspace charts
  (#0E766E, #B54E24, etc.) were left unchanged from M2 and were not visually
  checked against the dark page. Review contrast when the dashboard can render.
- **Decorative icons in dark mode:** a few decorative `text-zellige-dark` icons
  remain (for example admin agents/help list icons) on dark surfaces; their
  adjacent text and links were fixed, but the icons could be lightened with
  `dark:text-zellige-light`.
- **Fixed light chips:** `bg-zellige-subtle text-zellige-dark` badges/avatars
  remain intentionally dark-on-light because the chip background stays light in
  dark mode.
- **Existing lint/build warnings:** lint reports 9 pre-existing warnings (0
  errors); build still prints the existing React 18 / Prisma 5.22 notices.
- **Skill source licensing:** `vercel-labs/agent-skills` has no repository
  LICENSE file; this is recorded in `.agents/skills/ATTRIBUTION.md` and
  `SKILLS-RESEARCH.md`. All other installed skills have MIT or Apache-2.0
  licenses.

## 4. Deliberately out of scope

- No backend, API, schema, auth-rule or dependency changes.
- No new brand assets, fonts, stock photography or palette tokens.
- Hero, navbar and footer identity were preserved; only a dark-mode role label
  class in the account dropdown was adjusted.
- No merge into `main` and no force push.

## 5. Recommended next steps

1. Provision PostgreSQL and env secrets, seed realistic Moroccan listings with
   varied title lengths and photo aspect ratios, and create user/agent/admin
   accounts.
2. Re-run the screenshot set for property detail (light/dark, 1440/390, Arabic),
   property cards in a populated grid, dashboards and admin tables/forms at
   1440/768/390/320.
3. Verify search/filter application, favourites, booking, messaging, property
   CRUD and admin actions; check loading/empty/error states with real requests.
4. Fix any contrast or density issues found on those screens, then reconsider
   the 7px 320 register overflow and the chart colours in dark mode.
