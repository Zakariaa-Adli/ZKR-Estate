# M3 — Visual QA Report

Date: 2026-12-23
App served from production build (`npm run start -- --hostname 127.0.0.1 --port 3123`).
Browser: Freebuff preview (Chromium), light and dark (`localStorage.theme`), locale
set with the `zkr-locale` cookie.
Screenshots: `discovery/m3/qa/` (30 files). Initial audit screenshots:
`discovery/m3/audit/` (7 files).

Note on the screenshot tool: the preview saves a 660×866 PNG canvas; at 1440px
the page is scaled down inside that canvas. Layout facts at 1440px were therefore
confirmed with DOM measurements (`innerWidth`, `scrollWidth`, element rects,
computed styles) in addition to the images. No mobile/tablet device emulation
beyond viewport resizing was used.

## 1. QA rounds and fixes

1. **Initial audit** (`discovery/m3/audit/`): captured login/register/ properties
   at 1440/390 and home at 390 before edits; problems recorded in
   `INITIAL-UI-AUDIT.md`.
2. **Auth batch review**: login/register at 1440 and 390 looked strong. At
   320×700 register measured 851px tall, so base spacing, top-bar height, main
   padding, card padding, heading scale and footer spacing were compressed.
3. **Public batch review**: home cities index/capability spread at 1440/768/320
   and Arabic 390; properties masthead/rail/empty state at 1440/390 and filter
   sheet at 390; 404 at 390. Grid gaps, rules and empty state looked consistent
   with the direction.
4. **Mobile backdrop round**: mobile auth backdrop read too flat; overlay was
   tuned to `0.74 / 0.56 / 0.88` and image focus to `66% 58%` so blurred
   architecture remains visible on the right/lower edge at 768/1440.
5. **Register field round**: at 768 and 1440 the two-column password row clipped
   the placeholder "6 caractères minimum". The register form was changed to a
   single full-width column; password and confirm are 387px wide at 1440, card
   452×694 fits 768×1024 (top 183, bottom 877) and 1440×900 (top 121, bottom 815).
6. **Dark round**: dark login at 390 showed low-contrast teal links/eyebrow. Auth
   links, page-header eyebrow, quick actions, activity feed, featured links,
   property filter reset, clear-all chip link, charts link, admin help link,
   messages link, button link, navbar dropdown role label and 404 eyebrow were
   changed to `text-zellige dark:text-zellige-light`. Verified computed link
   colour `rgb(127, 215, 207)` on card `rgb(19, 41, 45)` and dark 404 eyebrow
   `rgb(127, 215, 207)` on page `rgb(13, 31, 34)`.
7. **Focus round**: computed style on the email input showed `outline: none`
   because `.field-control` suppressed `focus-visible`. The override was removed
   in `globals.css`; verified email outline `rgb(14, 118, 110) solid 2px`,
   offsets 2px, and toggle button outline `solid 2px` offset 2px.

## 2. Screenshots inspected

| Group | Files in `discovery/m3/qa/` |
| --- | --- |
| Login | `login-1440.png`, `login-768.png`, `login-390.png`, `login-320.png`, `login-390-dark.png`, `login-ar-390.png`, `login-focus-390.png` |
| Register | `register-1440.png`, `register-768.png`, `register-390.png`, `register-320.png`, `register-ar-390.png` |
| Home | `home-1440.png`, `home-768.png`, `home-390.png`, `home-320.png`, `home-cities-1440.png`, `home-capabilities-1440.png`, `home-cities-768.png`, `home-cities-320.png`, `home-capabilities-320.png`, `home-ar-390.png`, `home-cities-ar-390.png` |
| Properties | `properties-1440.png`, `properties-390.png`, `properties-1440-dark.png`, `properties-ar-390.png`, `properties-filter-390.png` |
| 404 | `not-found-390.png`, `not-found-390-dark.png` |

## 3. Viewport coverage

Legend: ✓ inspected visually; ◐ partially inspected (see cell); S source-audited only
(typecheck/lint/build, no live render); — not inspected.

| Screen | 1440 light | 768 light | 390 light | 320 light | Arabic 390 | Dark |
| --- | --- | --- | --- | --- | --- | --- |
| Sign In | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ 390 |
| Sign Up | ✓ | ✓ | ✓ | ✓ | ✓ | — (source fix only) |
| Home | ✓ hero, cities, capabilities | ✓ hero, cities (capabilities seen in capture) | ◐ hero only | ✓ hero, cities, capabilities | ✓ hero, cities | — |
| Properties | ✓ | — | ✓ + filter sheet | — | ✓ | ✓ 1440 |
| 404 | — | — | ✓ | — | — | ✓ 390 |
| Property detail / gallery / agent panel | S | S | S | S | S | S |
| User / agent dashboard, favorites, appointments, messages, profile | S | S | S | S | S | S |
| Admin (overview, users, properties, appointments, agents, help, analytics, settings) | S | S | S | S | S | S |

No database, `DATABASE_URL` or `AUTH_SECRET` exists locally, so authenticated
and data-backed screens could not be rendered. That includes the property
detail/agent panel, gallery, booking and contact flows, dashboards and admin.
The homepage featured section and properties page showed the real database-error
state, which was reviewed and restyled as a ruled block.

## 4. Measured layout facts

| Screen / viewport | Key measurements |
| --- | --- |
| Login 1440×900 | `innerWidth 1440`, `scrollWidth 1440`, `scrollHeight 900`; card left 494, top 202, 452×531, centre X 720; password toggle 44×44; background filter `blur(9px) saturate(0.82)`, image natural 1440×960 |
| Register 1440×900 | `scrollWidth 1440`, `scrollHeight 900`; card top 121, bottom 815, 452×694; password and confirm each 387 wide; background filter `blur(9px) saturate(0.82)` |
| Register 768×1024 | `scrollWidth 768`, `scrollHeight 1024`; card top 183, bottom 877, 452×694 |
| Register 320×700 | `innerWidth 320`, `scrollWidth 312`, `scrollHeight 707`; card top 64, bottom 675, 280×611; header 56; inputs 44 high; heading 24px |
| Login 390 Arabic | `lang=ar`, `dir=rtl`, `scrollWidth 390`, `scrollHeight 844`; card fits inside the 844px viewport |
| Register 390 Arabic | `lang=ar`, `dir=rtl`, `scrollWidth 390`, `scrollHeight 844`; card width 358; Arabic display font Noto Naskh Arabic |
| Login 390 dark | `dark` class true, `scrollWidth 390`; card background `rgb(19, 41, 45)`; link `rgb(127, 215, 207)` |
| Home 1440 | `scrollWidth 1432`; hero h 752 top 73, featured h 456, cities h 471, capabilities h 569; H1 72px Fraunces |
| Home 768 | `scrollWidth 760`, `scrollHeight 2881`; cities top 1303 |
| Home 320 | `scrollWidth 312`, `scrollHeight 3959`; hero h 1037, cities h 641, capabilities h 711; city names 24px |
| Home Arabic 390 | `lang=ar`, `dir=rtl`, `scrollWidth 382`, `scrollHeight 3551` |
| Properties 1440 | `scrollWidth 1432`; filter rail 272 wide, top 358 |
| Properties 390 | `scrollWidth 382`; H1 36px; filter sheet dialog opened, `scrollWidth 382`, `innerHeight 844` |
| Properties Arabic 390 | `dir=rtl`, `scrollWidth 382` |
| 404 dark 390 | `dark` true, `scrollWidth 390`, eyebrow `rgb(127, 215, 207)` |

Horizontal overflow was not observed on any inspected page (`scrollWidth` is at
or below `innerWidth`, accounting for the vertical scrollbar). The only residual
scroll is vertical on Register at 320×700 (7px, copyright line only).

## 5. Accessibility results

- **Labels and errors:** labels use `htmlFor`; login validation produced
  `role="alert"` messages "Saisissez une adresse e-mail valide." and "Le mot de
  passe est requis." with 2 `aria-invalid="true"` inputs. Register mismatch
  produced "Les mots de passe ne correspondent pas.", `aria-invalid="true"` on
  `#confirm-password`, `aria-describedby="confirm-password-error"` and focus on
  `#confirm-password`.
- **Password visibility:** click changed input type `password` → `text`,
  `aria-pressed="true"`, label "Masquer le mot de passe"; button is 44×44.
- **Focus:** global 2px focus ring (`--color-focus`, `#0E766E` light /
  `#7FD7CF` dark) restored on inputs; computed outline verified on the login
  email and password toggle. Full keyboard tab-order walkthrough was not
  performed.
- **Touch targets:** auth inputs measure 44px high at 320; password toggle
  44×44; the auth submit button uses `min-h-11` (44px).
- **RTL:** Arabic auth pages, home and properties render `dir="rtl"` with logical
  spacing, rotated arrows and no horizontal overflow at 390. Noto Naskh Arabic is
  used for display headings.
- **Contrast:** dark-mode link and eyebrow colours were corrected and computed
  colours confirmed. Ratios were not measured with a contrast tool.
- **Reduced motion and semantics:** existing `motion-safe`, reduced-motion
  handling and landmarks were kept; no new animations were added. Not re-tested
  with OS-level reduced motion.

## 6. Functional test results

Tested in the live production build through the preview browser:

| Test | Result |
| --- | --- |
| Login: invalid email "abc" + empty password, submit | Two inline alerts shown, two inputs marked invalid, no overflow at 390 |
| Register: matching rules + mismatched passwords, submit | "Les mots de passe ne correspondent pas." alert, focus moves to confirm field, `aria-describedby` set |
| Password visibility toggle (login) | Type toggles to text, `aria-pressed` true, label switches |
| Mobile filter sheet (properties 390) | Dialog opens (`role=dialog`), no horizontal overflow |
| Language/cookie switch to Arabic | Auth, home and properties render RTL with Arabic copy |
| Theme switch to dark | `dark` class applied, dark tokens and fixed link colour confirmed |
| Focus ring restoration | Computed 2px outline on input and toggle |

Not tested end-to-end (blocked by missing database/session, so not claimed):

- Real sign-in / registration submission and server-error alert display
- Property search execution, result counts and property detail
- Favourites, appointment booking, messaging, profile updates
- Agent property create/edit and admin actions
- Role-aware navigation after login
- Loading states with live requests

## 7. Anti-slop checklist re-run

`anti-slop-audit`, `hallmark`, `impeccable`, `ui-anti-slop-codex`,
`designing-states-not-screens` and `web-design-guidelines` were applied to the
final inspected screens:

| Check | Status | Evidence |
| --- | --- | --- |
| Auth card is not glassmorphism | Pass | Opaque `bg-surface` card (white / `#13292D`), 1px white border, 4px terracotta rule, no backdrop-filter |
| Hero photograph is the auth atmosphere | Pass | Computed `blur(9px) saturate(0.82)`; building legible at 768/1440, subtle on mobile |
| No teal eyebrow on every section | Pass | Section/city/capability use star/hairline and title-first headers; auth keeps one star + label as deliberate marker |
| Rules over boxes | Pass (inspected screens) | City and capability lists, filter rail, masthead, empty state, 404 |
| No identical three-card feature grid | Pass | Capabilities are an asymmetric 5/7 ruled list |
| No boxed dashed empty state / grey icon bubble | Pass | `Empty` is a left-aligned ruled block with plain muted icon |
| Photo plates, not boxed cards | Pass in source; data-backed cards not live-viewed | `property-card.tsx` border removed, 4:3 image, Fraunces title/price |
| Semantic colour and hierarchy | Pass | Terracotta reserved for CTA, active markers, prices; zellige for links/focus; status colours unchanged |
| No fake data, buttons or fields | Pass | No schema/API changes; auth fields limited to backend support |
| Dark-mode text contrast | Pass for inspected auth/properties/404; source fixes elsewhere | Computed dark link and eyebrow colours; remaining unverified dark screens listed |
| Visible focus and 44px controls | Pass | Computed 2px outline; 44px input/toggle measurements |
| Motion restraint | Pass (source) | Feedback transitions only; no new keyframes/scroll effects |
| RTL and overflow | Pass at inspected widths | Arabic 390 captures; `scrollWidth <= innerWidth` on all inspected pages |

## 8. Known gaps from QA

See `REMAINING-ISSUES.md`. The largest gaps are the absence of a live database
(dashboard, admin, detail, search results and agent panel not rendered), the 7px
copyright overflow on Register at 320×700, and viewports/screens marked "—" or
"S" in the coverage table above.
