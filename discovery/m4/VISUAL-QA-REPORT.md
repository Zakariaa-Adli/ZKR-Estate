# M4 — Visual QA Report

Date: 2026-12-24
Build: production build of `m4/full-product-qa` served on
`http://127.0.0.1:3000` with real PostgreSQL data and QA fixtures.

## 1. What was inspected

Viewports: **1440×900, 768×1024, 390×844, 320×700**.
Themes: light and dark (the app stores the theme explicitly; dark was toggled
with the real theme button).
Locales: French and Arabic RTL (`dir="rtl"`), including dark mode.
Roles: anonymous visitor, USER (`user@zkrestate.com`), AGENT
(`agent@zkrestate.com`), ADMIN (`admin@zkrestate.com`), using the shared local
demo password from `prisma/seed.ts`.

All 36 selected evidence images are in `discovery/m4/captures/`.

| Area | Screens inspected | Modes / viewports | Result |
| --- | --- | --- | --- |
| Home | Full page with 6 featured listings, cities, capabilities, footer | 1440 full page light; 390 light; 1440 dark; 1440 Arabic dark | Good; no overflow; images load |
| Search | `/properties` 9 cards, filter sheet, applied filter state | 1440 light; 390 light (sheet open, `status=FOR_SALE` → 8 results) | Good after filter apply; active chip and count correct |
| Property detail | Gallery, ledger, price band, agent card, description, sticky mobile bar, appointment modal | 1440 light; 390 light (before/after sticky fix); 320 after fix; appointment modal 320 | Defect fixed (sticky price wrap); otherwise good |
| Auth | Login, registration, validation error/notice, callback redirect | 1440 login light; 320 login; 320 register; modal login redirect | Good; register 320 has 7px document scroll (known minor, see below) |
| User dashboard | Overview, favourites, appointments (upcoming/past), messages list/thread, profile + error | 1440 light/dark; 390 overview/messages/thread; 320 profile/overview/drawer; 1440 AR dark | Good; drawer/header defects fixed |
| Agent | Overview, properties table, add-property modal (empty + validation errors), appointments with confirm/refuse/alertdialog, messages | 1440 light; modal at 1440; actions verified live | Good; modal and confirm dialog work |
| Admin | Overview, users, properties, appointments, agents, messages, analytics, help (closed/open FAQ), settings | 1440 light; 390 overview/drawer/users/settings; analytics 1440 dark; users 390 Arabic RTL dark | Good; dark chart/bar colours and mobile card labels fixed |
| Dialogs / states | Property form modal, appointment modal, cancel `alertdialog`, filter bottom sheet, profile error, empty messages placeholder, 404 | 1440, 390, 320 | Focus, labels and error text present; no clipping found |

No horizontal page overflow was found in any inspected screen except the fixed
320px workspace header and the fixed sticky price line. Broken images count was
0 on the checked home, detail and dashboard pages.

## 2. Defects confirmed and fixed

Before/after evidence:

- **Mobile drawer (before):** `captures/drawer-390-before.png` shows only
  icons, no labels, no account name and no logout label.
  **After:** `captures/drawer-390-fixed.png` (390) and
  `captures/dashboard-drawer-320-fixed.png` (320) show labels, current-page
  highlight, account name/role and “Se déconnecter”.
- **Workspace header at 320:** before, content was 342px wide in a 312px client
  area and the avatar/theme control was clipped; after,
  `captures/dashboard-user-320-fixed.png` shows the menu, logo mark, home, FR/AR,
  theme and avatar all inside the viewport. Brand text uses `whitespace-nowrap`
  in `src/components/brand/logo.tsx` so it cannot split in other headers.
- **Sticky visit bar on property detail:** at 390 the price rendered as
  “3.200.00 / 0 MAD”; fixed layout shown in
  `captures/property-detail-390-fixed.png` (one line price + heart, full-width
  CTA below) and `captures/property-detail-320-fixed.png`. From `sm` upward the
  bar remains a single row.
- **Dark charts / bars / icons:** before, the favorites line and bar charts used
  dark hex colours on the dark card surface; after,
  `captures/dashboard-user-dark-1440.png`,
  `captures/dashboard-user-ar-dark-1440.png` and
  `captures/admin-analytics-dark-1440.png` show light teal lines/bars and light
  orange bars. Computed values verified in the browser:
  line `rgb(127, 215, 207)`, bar `rgb(229, 138, 95)`; admin status/city bars
  `rgb(127, 215, 207)` / `rgb(229, 138, 95)`.
- **Mobile table cards:** before, cells showed “0” and “23 déc. 2026” with no
  field label; after, `captures/admin-users-390-fixed.png` (Arabic RTL dark)
  shows `المستخدم`, `الدور`, `العقارات`, `تاريخ التسجيل` above each value; the
  pseudo-element computed `content` was verified for each cell.

## 3. Theme, RTL and content checks

- **Dark mode:** page background `rgb(13, 31, 34)`, body text
  `rgb(245, 244, 239)`, muted text `rgb(184, 196, 193)`; sidebar stays ink and
  cards use dark surface. Light chips/badges keep dark text on light backgrounds
  by design.
- **Arabic RTL:** `html dir="rtl" lang="ar"`; sidebar moves to the right in the
  workspace; header/search/filters mirror; Arabic display font and line-height
  apply. Captures: `dashboard-user-ar-dark-1440.png`,
  `home-ar-dark-1440.png`, `admin-users-390-fixed.png`. No overflow in those
  checks; card counts and chart bars render.
- **Real content lengths:** long titles (e.g. “Sunset Hill Luxury Residence”)
  wrap in cards and detail headings; 9 listings, 3 favorites and 3 appointment
  states were all rendered with real data and real local images.
- **Property modal validation:** inline errors for empty title/city/price/
  description/images; first invalid field focused; modal stays open.
- **Profile error:** inline red error + red border, `aria-invalid` and helper
  still visible (`captures/profile-error-1440.png`).

## 4. Screenshot tool caveats (not product defects)

- Most preview captures are saved in a **660×866** panel canvas (desktop pages
  scaled; mobile captures show white space to the right). Native-resolution
  captures were obtained for the full home page (2148×5322), property detail
  1440, property form modal, and user/agent dashboards (2160×1350).
- The Freebuff “Freebuff” pill at the top-left of some screenshots is part of
  the preview overlay, not the app; in a few captures it covers the brand mark
  in the top-left corner.
- A full-page screenshot with sticky headers repeats the sticky bar mid-page in
  `captures/home-full-1440.jpg`; this is a capture artifact.
- Layout facts were checked in the DOM as well (scroll widths, client widths,
  computed styles, bounding boxes), not only by reading the scaled images.

## 5. Minor visual observations (not fixed)

- Register at 320×700: the card and submit button fit (form bottom 585.5px,
  copyright ends 699px), but the document is 707px tall, giving a 7px vertical
  scroll. This was already recorded in M3; no control is cut off.
- Native `datetime-local` input shows the browser-locale placeholder
  (`mm/dd/yyyy --:-- --` in this Chromium) while the helper text says
  “Heure de Casablanca”; this is native control formatting, not a layout bug.
- In the mobile workspace top bar (<768px) the brand text is hidden and only
  the logo mark is shown; the full “ZKR Estate” name remains in the drawer and
  desktop sidebar. This was chosen to fit 320px without clipping.
- The 768–1023px sidebar is an intentional icon rail; labels are available
  through native `title` tooltips and `aria-label`s, and the drawer is not
  available at those widths (mobile drawer is <768px only). This follows the
  existing M1–M3 design.
