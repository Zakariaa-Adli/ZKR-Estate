# ZKR Estate — M1 Accessibility & Arabic RTL Specifications

Date: 2026-12-22
Target: WCAG 2.2 Level AA for French (LTR) and Arabic (RTL). 44×44px touch target is the project target; 24×24px is the WCAG 2.2 AA minimum. No implementation in M1; these are design and implementation requirements.

References: W3C WCAG 2.2 "What's new" and Understanding documents (contrast, non-text contrast, focus visible, focus not obscured, target size, animation from interactions) and W3C i18n bidi/dir/logical-property guidance (URLs in `SKILLS-RESEARCH.md`).

---

## 1. Contrast (computed, WCAG 2.2 AA)

Formula used: WCAG relative luminance and `(L1 + 0.05) / (L2 + 0.05)`. AA requires 4.5:1 for normal text (<24px regular or <18.66px bold), 3:1 for large text (≥24px regular / ≥18.66px bold), and 3:1 for UI component boundaries and meaningful graphics (1.4.11). All pairs below were computed during M1 and pass unless marked.

| Pair | Ratio | Requirement | Result |
|---|---|---|---|
| Ink `#14201F` on Chalk `#F7F7F3` | 15.57:1 | 4.5 | Pass |
| Ink `#14201F` on White | 16.72:1 | 4.5 | Pass |
| Muted `#56615E` on Chalk | 5.98:1 | 4.5 | Pass |
| Muted `#56615E` on White | 6.43:1 | 4.5 | Pass |
| White on Terracotta `#B54E24` | 5.15:1 | 4.5 | Pass |
| White on Terracotta hover `#9E421E` | 6.01:1 | 4.5 | Pass |
| White on Terracotta active `#863718` | 8.16:1 | 4.5 | Pass |
| Terracotta deep `#8A3819` on subtle `#F6E7DF` | 6.55:1 | 4.5 | Pass |
| Zellige `#0E766E` on Chalk | 5.10:1 | 4.5 | Pass |
| Zellige `#0E766E` on White | 5.48:1 | 4.5 | Pass |
| White on Zellige `#0E766E` | 5.10:1 | 4.5 | Pass |
| `#0A5A54` on `#E2F1EF` | 6.94:1 | 4.5 | Pass |
| `#3B4643` on `#EEF0EB` | 8.54:1 | 4.5 | Pass |
| On-ink `#F5F4EF` on Atlantique `#102A2E` | 13.69:1 | 4.5 | Pass |
| On-ink muted `#B8C4C1` on Atlantique | 8.40:1 | 4.5 | Pass |
| Chalk on Atlantique `#102A2E` | 14.04:1 | 4.5 | Pass |
| Success fill `#1F6B4B` white text | 6.44:1 | 4.5 | Pass |
| Success text `#13503A` on `#E6F2EB` | 8.17:1 | 4.5 | Pass |
| Warning fill `#8A5600` white text | 6.16:1 | 4.5 | Pass |
| Warning text `#6B4300` on `#FBF0DD` | 7.66:1 | 4.5 | Pass |
| Error fill `#A32B2B` white text | 7.15:1 | 4.5 | Pass |
| Error hover `#842020` white text | 9.51:1 | 4.5 | Pass |
| Error text `#842020` on `#FBEAEA` | 8.18:1 | 4.5 | Pass |
| Info fill `#1C5D8A` white text | 7.04:1 | 4.5 | Pass |
| Info text `#164B70` on `#E8F2F8` | 8.13:1 | 4.5 | Pass |
| Stone400 `#8A9794` border on White | 3.03:1 | 3.0 (1.4.11) | Pass (control border) |
| Stone200 `#DFE3DC` card border on White | 1.38:1 | decorative | Pass (not a control boundary) |
| Dark focus `#7FD7CF` on `#102A2E` | 8.99:1 | 3.0 non-text | Pass |
| Dark focus `#7FD7CF` on `#0D1F22` | 10.13:1 | 3.0 non-text | Pass |
| Dark control border `#6F8885` on `#13292D` | 4.00:1 | 3.0 | Pass |
| Dark text `#F5F4EF` on `#0D1F22` | 15.43:1 | 4.5 | Pass |
| Dark muted `#B8C4C1` on `#0D1F22` | 9.47:1 | 4.5 | Pass |
| Dark muted `#B8C4C1` on `#13292D` | 8.46:1 | 4.5 | Pass |
| Dark primary `#E08A5C` with `#1A1210` | 6.99:1 | 4.5 | Pass |

Rules:

- Do not use stone200 hairlines as the only visible boundary of an input/control; interactive boundaries use stone400 (light) or `#6F8885` (dark), both ≥3:1. Focus adds a 2px ring, never relies on the border alone.
- Never place text directly over un-scrimmed photography. In the hero, text is on chalk; if a photo overlay is ever used, a solid ink/dark scrim must maintain ≥4.5:1 for all text (verify per image; avoid).
- Disabled controls are exempt from contrast requirements but must still be recognizable; use stone500 on mist (`~5.3:1`) rather than faint gray.
- Placeholder text must meet ≥4.5:1 if used (use stone500), but labels are always visible and placeholders only show examples.
- Status is never color-only: badge text + icon; errors include icon/text; links in body underlined.
- Charts (admin/agent analytics) need text summaries/table alternatives; never color-only series.

---

## 2. WCAG 2.2 AA requirements checklist

| Criterion | Requirement in ZKR Estate design |
|---|---|
| 1.1.1 Non-text Content | Meaningful images (property photos, avatars when alone) have descriptive alt; decorative icons/separators/images `alt=""`/`aria-hidden`. Image uploads not present; fallback has text. |
| 1.3.1 Info & Relationships | Semantic landmarks (`header`, `nav`, `main`, `footer`, `section` with headings), one `h1`/page, ordered heading levels, labels linked to inputs, tables with `<th scope>`/`<caption>`, lists for lists, `fieldset`/`legend` for groups. |
| 1.3.2 Meaningful Sequence | DOM order = visual order at all breakpoints and in RTL; do not reorder visual content with CSS in ways that change reading order. |
| 1.3.3 Sensory Characteristics | Instructions never rely on shape/color/position only ("use the terracotta button" is not used; labels say "Demander une visite"). |
| 1.3.5 Identify Input Purpose | `autocomplete` on name, email, password, tel; `inputmode` for phone/price. |
| 1.4.3 Contrast | Table above; all text ≥4.5:1 (large ≥3:1). |
| 1.4.4 Resize Text | 200% zoom at 1280px; no loss of content/function; relative text sizes/`rem`. |
| 1.4.10 Reflow | 320px CSS width no horizontal scrolling; tables become cards; galleries/headers reflow. |
| 1.4.11 Non-text Contrast | Control borders ≥3:1, focus ring ≥3:1, icons conveying meaning ≥3:1, status badges have contrast; hairline decorative borders not used alone for recognition. |
| 1.4.12 Text Spacing | Layout tolerates increased line-height/letter/word spacing without clipping (test with browser overrides/bookmarklet in M2). Avoid fixed-height text containers. |
| 1.4.13 Content on Hover/Focus | Tooltips (for tablet rail labels/desktop hints) are dismissible (Escape), hoverable, persistent; no critical info only on hover. Mobile rail has visible short labels. |
| 2.1.1 Keyboard | All interactive elements operable: links, buttons, menus, drawer, dialogs, tabs, gallery, lightbox, filters, search, toasts actions. |
| 2.1.2 No Keyboard Trap | Modal/drawer/lightbox trap focus while open and release on close (focus returns to trigger); Escape closes; no hidden traps. |
| 2.2.1 Timing Adjustable | No session countdown; appointment date no time pressure; rate-limit wait message gives retry timing; toast durations pause on hover/focus and errors stay until dismissed. |
| 2.2.2 Pause, Stop, Hide | No auto-advancing carousels/tickers/animations; motion only on interaction. Skeleton pulse disabled under reduced motion. |
| 2.3.3 Animation from Interactions | `prefers-reduced-motion: reduce` disables transforms/zoom/slide/smooth scroll; only essential/instant state changes remain (AAA criterion applied as best practice). |
| 2.4.1 Bypass Blocks | Skip link "Aller au contenu" first focusable on public and workspace pages; targets `<main id="main">`. |
| 2.4.2 Page Titled | Unique, descriptive page titles per route/locale (e.g., "Villa à Casablanca — ZKR Estate"; login "Connexion — ZKR Estate"). |
| 2.4.3 Focus Order | Logical top-to-bottom/inline-start-to-end; opening overlays moves focus inside, closing returns it; route changes move focus to main heading or announce. |
| 2.4.4 Link Purpose | Link text meaningful; avoid "Cliquez ici"; icon links have `aria-label`; property card title link includes property name; favorites/contact buttons include item context. |
| 2.4.6 Headings & Labels | Descriptive headings; form labels explain expected input; groups have legends. |
| 2.4.7 Focus Visible | 2px solid focus ring (`#0E766E` light / `#7FD7CF` on ink/dark) with 2px offset on every interactive element; no `outline: none` without equivalent. |
| 2.4.11 Focus Not Obscured (Minimum) | Sticky header/sidebar/bottom CTA/lightbox must not fully hide focused elements; use `scroll-padding-top/bottom` and test keyboard focus at all sizes. Toasts never steal focus. |
| 2.5.7 Dragging Movements (AA) | Gallery swipe/carousel always has prev/next buttons; no drag-only interaction (no reorderable lists/map drawing in current scope). |
| 2.5.8 Target Size (Minimum) | All targets ≥24×24px; project target 44×44px on touch and primary controls; 8px spacing; inline text links in prose exempt but touch contexts use padded links. |
| 3.2.3 Consistent Navigation | Same header/footer  order across public pages; same workspace nav order per role; language/theme controls in consistent locations. |
| 3.2.4 Consistent Identification | Same icon/label for same action (heart = favoris, calendar = rendez-vous, search = rechercher); one name per action through flow. |
| 3.2.6 Consistent Help (2.2) | Help/support entry (`Aide` in admin; support contact in footer) in a consistent relative location across pages where present; no help mechanism invented on public if not existing — footer contact is consistent. |
| 3.3.1 Error Identification | Errors described in text next to field and summary; `aria-invalid`/`aria-describedby`; icon + message; no raw server/DB errors. |
| 3.3.2 Labels or Instructions | Visible labels, required indication, examples/helper text (price in MAD, message limits, image URL rules); no placeholder-only labels. |
| 3.3.3 Error Suggestion | Errors say how to fix (email format, password min 6, dates in future, image host allowlist, message max 2000). |
| 3.3.4 Error Prevention (Legal/Financial/Data) | Destructive property delete uses confirmation dialog with item name and explicit destructive action; review before booking (confirmation state with summary); unsaved form close warns [future enhancement]. |
| 3.3.7 Redundant Entry (2.2) | Don't ask for the same info twice in one flow; login redirect preserves return property route; forms keep already-entered values on validation errors. |
| 3.3.8 Accessible Authentication (2.2) | No cognitive puzzles/CAPTCHA in current auth; password managers/paste allowed; `autocomplete="current-password"`/`"new-password"`; no blocking paste; allow showing password optionally. |
| 4.1.2 Name, Role, Value | Native controls with accessible names; custom menu/dialog/tabs/gallery/accordion have roles/states (`aria-expanded`, `aria-selected`, `aria-pressed`, `aria-current`, `aria-modal`); visible labels match accessible names. |
| 4.1.3 Status Messages | Toasts, result counts, gallery counter changes, save confirmations and form errors use appropriate live regions (`role="status"` polite / `role="alert"` for errors) without stealing focus. |

---

## 3. Keyboard, focus, and screen-reader specifications

### 3.1 Global keyboard map

| Context | Keys | Behavior |
|---|---|---|
| Skip link | Tab (first), Enter | Focus moves to `<main>`; skip link hidden until focus-visible. |
| Header/nav | Tab, Shift+Tab, Enter/Space | Standard link/button activation; active page `aria-current="page"`. |
| Search palette | `Ctrl/Cmd+K`, Tab, Shift+Tab, Escape | Opens dialog, focus input; result links tabbable; Escape closes + returns focus to search trigger; background inert. |
| User menu | Enter/Space/ArrowDown/ArrowUp/Escape | Opens menu, moves through items, Escape closes + returns focus; outside click closes. |
| Mobile drawer | Tab, Shift+Tab, Escape | Dialog focus trap; Escape closes; focus returns to hamburger; route change closes. |
| Tabs | Left/Right (logical in RTL), Home/End, Tab | Roving tabindex; move selection/activation as per ARIA tabs; panel content reachable with Tab. |
| PropertyCard | Tab | Title/media link first, then favorite button (separate focus target); Enter opens detail. |
| Gallery/lightbox | Tab, Enter/Space, Left/Right, Home/End, Escape | Thumbnails/arrows open/change slide; lightbox traps focus, Escape closes to trigger; Left/Right navigate slides. |
| Filter sidebar/sheet | Tab, Enter/Space, Escape | Native controls; sheet traps focus, Escape closes + returns focus to "Filtrer". |
| Modal/Confirm | Tab, Shift+Tab, Escape, Enter | Trap focus; Escape closes (confirm: cancels); default focus on first meaningful field (forms) or Cancel/least destructive (destructive confirm); return focus. |
| Composer | Enter = send, Shift+Enter = newline, Tab | Documented in helper if needed; send button also available; never hijack Enter in textarea during IME composition. |
| Dates/price inputs | Tab, Arrow keys in date picker/native | Native date/datetime input accessible; helper describes format; min date enforced; no custom drag date picker. |

### 3.2 Focus specification

- Ring: `outline: 2px solid var(--focus-ring); outline-offset: 2px;` (light `#0E766E`, dark/ink `#7FD7CF`). On terracotta buttons, offset keeps a light gap so the ring remains visible; verify 3:1 against adjacent colors (5.48:1 on white/5.10:1 on chalk; focus on dark 8.99–10.13:1).
- Always visible for keyboard/focus-visible; do not remove for mouse users where `:focus-visible` unsupported (fallback `:focus`).
- Focus order follows DOM; never positive `tabindex`; dialogs set initial focus and restore previous focus; route navigation moves focus to main heading or wrapper (`tabindex="-1"`), and announces page context.
- Scroll offsets: `html { scroll-padding-top: 80px; }` (64px mobile) and bottom padding when mobile sticky CTA exists (sidebar/sticky rail should not cover focused items; test at 2.4.11).

### 3.3 Screen-reader semantics

- Landmarks: `header` (banner), `nav aria-label="Navigation principale"`, `main id="main"`, `footer`; workspace has nav label ("Navigation du tableau de bord" / "Administration"), aside for filters/sidebar with accessible name if complementary.
- One `<h1>` per page; sections use `h2`/`h3` in order. Page title follows h1. Don't skip heading levels for styling.
- Buttons vs links: navigation = `<a>/<Link>`, actions = `<button>`; never clickable `<div>`.
- Icon-only controls have `aria-label` (and title tooltip optional): menu, close, search, theme, favorite (`aria-pressed` + item name), gallery prev/next, pagination, password toggle, toast dismiss, table row action includes item name.
- Images: property photos descriptive alt, e.g., "Villa moderne avec piscine à Marrakech — photo 1 sur 5"; gallery images alt update or describe each; card decorative overlays get empty alt; logo alt "ZKR Estate — Accueil" when linking home; when logo is adjacent to wordmark, alt "ZKR Estate" on link or image; avoid duplicate "logo image" announcements.
- Live regions: result count after filtering (`role="status"`), gallery counter ("Photo 2 sur 5"), form error summary (`role="alert"`), toasts (status/alert), save/update confirmations, skeleton loading ("Chargement des biens…").
- Tables: visible or SR caption, `<th scope="col">`, row actions labeled with item context; responsive card rows keep labels visually (definition pairs).
- Modals: `role="dialog"` (`alertdialog` for destructive confirm where appropriate), `aria-modal="true"`, `aria-labelledby` title, `aria-describedby` summary if useful; background content inert while open.
- Tooltips/helper popovers: show on focus and hover, dismissible with Escape, persist while hovered; not the only location for labels.
- Reduced motion: CSS media query; no autoplay; respect `prefers-contrast` (optional enhancement) and forced-colors (use system colors/visible borders where feasible).
- Text spacing/zoom: avoid fixed heights on text blocks/buttons; test 200% zoom and increased spacing; content wraps.

---

## 4. Arabic RTL & multilingual readiness

### 4.1 Locale strategy

- Default locale: **French (`fr`, LTR)**. Second locale: **Arabic (`ar`, RTL)**. English optional later; existing English UI strings move into locale dictionaries in M2 (implementation task; not done in M1).
- Document root gets `lang="fr" dir="ltr"` or `lang="ar" dir="rtl"`; never set base direction with CSS only. Components that switch locale update `html` attributes and preserve the current route/query.
- Language switch: visible text `FR | AR` in header (desktop/mobile drawer) and footer/account; current locale indicated with text + `aria-current="true"`/pressed state (not flag-only); switching keeps the same property/search query where possible. Proposed UI control + i18n wiring in M2.
- Arabic copy: provide representative Arabic (Modern Standard Arabic, clear and concise) for key screens in Figma RTL frames; final production copy needs native review. Do not invent translations for unimplemented features as if live.

### 4.2 Layout mirroring rules

- Use logical properties everywhere in M2: `margin-inline-start/end`, `padding-inline-start/end`, `inset-inline-start/end`, `border-inline-start`, `text-align: start/end`, `justify-content: flex-start/flex-end` (which follow direction), CSS Grid column order automatically mirrors with `direction: rtl` when using logical flow.
- Mirror automatically: header order (logo at inline-start = right in RTL, utilities at inline-end = left), nav item order, sidebar placement (left in LTR → right in RTL), breadcrumb separators and order, form label alignment/start, helper/error icon placement, carousel arrow placement, tabs order, toast placement, card meta alignment, tables columns order (start column on right).
- Do not mirror: media playback controls (play icon direction typically stays pointing right or app-specific; keep Lucide play as-is), clocks/timers, checkmarks, plus/minus, search magnifier, heart, star, camera, home, calendar, map-pin, phone, mail, trash, lock, settings gear, close X (same), hamburger (same). Mirror: arrows (left/right), chevrons, back/forward, reply/forward, undo/redo, send (paper plane), external-link arrow, indentation/list icons, "next/previous" gallery arrows (placement/icon mirror; semantic next/previous remains in content order).
- Numerals/prices in RTL: keep Western digits and currency symbols/codes left-to-right inside RTL text using `<bdi>`/`dir="ltr"` isolation on amounts, phone numbers, emails, URLs, reference codes, dates if mixed. Example: `فيلا 4 غرف — 420 m² — 1 250 000 MAD` where `1 250 000 MAD` and `420 m²` are isolated LTR runs; render aligned to start (right) in the RTL block.
- Mixed bidi: use markup (`dir="ltr"`, `<bdi>`) instead of CSS `direction` hacks or Unicode control characters; use logical text in DOM; avoid concatenated strings with numbers/punctuation in JS (use ICU messages with placeholders/isolated runs). Example message: "Votre rendez-vous du {date} à {time} pour {title}" / Arabic equivalent with placeholders.
- Icons with directional meaning inside buttons flip with the layout; icon-only buttons keep accessible names in the active language.
- Charts: axes/labels localize; chronological time axis stays left-to-right if culturally expected? For dates/time, use locale formatting; chart bars can mirror order in RTL, but time progression should remain clear with labels — test with native reviewer in M2.

### 4.3 Arabic typography rules

- Display: Noto Naskh Arabic 500/600; body/UI: IBM Plex Sans Arabic 400/500/600.
- No italic/synthetic oblique; no `text-transform: uppercase`; no positive `letter-spacing`; no text-shadow.
- Line heights: body 1.65–1.8; headings 1.4–1.5; captions 13/20; labels 14/21; buttons 15/22; inputs 16/24 mobile (min 16px font size on mobile).
- Font sizes: use the same scale but raise smallest styles (caption/min 12→13px; labels 13→14px) to preserve legibility of Arabic diacritics/shapes. Avoid very light weights (<400).
- Don't apply `font-feature-settings` Latin-only features to Arabic; keep default Arabic shaping/ligatures.
- French/Arabic code-switching: keep brand name "ZKR Estate" in Latin brand style (optionally with `lang="fr"`/`dir="ltr"` isolated), but do not translate the legal name; keep technical codes (MAD, m²) in LTR isolates.

### 4.4 RTL mockup coverage required in Figma

M1.1 coverage standard (`M1.1-MOCKUP-BUILD-SPEC.md` section 3.5): Arabic RTL base frames are required at 1440 and 390 for every required screen; 768 and 320 RTL frames are required for the priority flows marked `RTL+` (Home, Search, Details, Login/Register, Contact/Appointment, Workspace Overviews, Agent My Properties/PropertyForm, Admin Users/Properties).

Create Arabic (`Lang=AR`, RTL) variants for at least:

- Public Home (header mirrored, hero text right-aligned, search fields right-to-left, featured cards, footer).
- Search results (filter sidebar on right, cards, chips, sort).
- Property details (breadcrumb, gallery arrows mirrored, facts strip, sidebar on left? In RTL the sticky contact rail sits at inline-end = left; mirror grid, price isolated).
- Login and Register (labels right-aligned, inputs, buttons, links).
- Contact/appointment modal/sheet (labels, date input, actions).
- Workspace shell + Overview (sidebar on right, mobile drawer from right, page header, stat cards, tables).
- At least one admin table/card mobile variant and one empty/error state.
- Components in `02 — Components` include `Lang=FR|AR` text variants where text length/shape differs; a dedicated "RTL & BiDi" frame shows price/phone/date isolation examples and icon mirroring do/don't.

### 4.5 Localization content rules

- Keep numbers, dates, prices, phone and addresses local: MAD, m², `Africa/Casablanca`, Moroccan cities, `+212` phone format.
- Use French typographic conventions (space before `:`/`;`/`?`/`!`, non-breaking spaces before `%`/`MAD`, « » or standard quotes consistently) and Arabic punctuation (، ؛ ؟) in Arabic copy; don't mix punctuation direction incorrectly — use `dir`/`bdi` for embedded LTR.
- Plurals/genders: French pluralization (`1 bien` / `2 biens`, `1 résultat` / `2 résultats`); Arabic plural forms need ICU plural rules in M2; avoid concatenating plural "s".
- Forms: placeholders in active language; validation messages from server may be French-only in M2 first pass — plan localized server/client validation messages (M2/M3).
- Dates/relative time: use absolute dates by default; relative time (e.g., "il y a 2 h") only as enhancement with accessible full date/title.
- Accessibility in Arabic: labels/errors/aria-labels localized; `lang="ar"` on Arabic content; `dir` set correctly; screen-reader test with Arabic voice in M7.

---

## 5. Page-by-page accessibility review checklist

Use this checklist per page in Figma and again in M2 implementation; detailed page inventory is in `DESIGN-REVIEW-CHECKLIST.md`.

- [ ] One `h1`, logical heading order, landmarks, skip link.
- [ ] All text/icon/UI contrasts meet table above; no text over unverified photos.
- [ ] Every input has visible label, `id`/`htmlFor`, autocomplete, helper/error association; error summary works.
- [ ] All controls keyboard reachable in logical order; focus visible on every state; no keyboard traps; overlays manage focus.
- [ ] Touch targets ≥44px mobile (≥24px everywhere); spacing ≥8px; zoom 200% and 320px reflow OK.
- [ ] Images have meaningful alt or are decorative; icon-only buttons labeled; favorite uses `aria-pressed`; menus/tabs/dialogs have correct roles/states.
- [ ] Status messages announced (toasts, result count, gallery counter, loading); errors are `role="alert"` and described in text.
- [ ] Reduced motion respected; no autoplay; no hover-only functionality.
- [ ] RTL frame: layout mirrored, logical properties, icons mirrored/non-mirrored correctly, Arabic typography rules, mixed numbers isolated, no truncated/clipped text.
- [ ] French and Arabic copy lengths do not break buttons/cards/tables; numbers/prices/dates use locale formatting.

---

## 6. Known accessibility limitations in current app to fix in M2 (recorded, not fixed in M1)

- Inputs historically accepted `label` but `id`/`htmlFor` were not wired; error text lacked `aria-invalid`/`aria-describedby` (M0 discovery).
- Modal lacked `role="dialog"`, `aria-modal`, focus trap and Escape handling.
- Icon-only buttons in dashboard/table rows lacked accessible names.
- Property card favorite heart was nested inside a link (invalid interactive nesting) and not wired on cards.
- Dashboard labels at 11px and `zinc-500` on near-black were low-contrast/small.
- No skip link, no reduced-motion rules, no route-level error/not-found states.
- Gallery showed only the first image; no keyboard/lightbox path.
- Root document hard-coded `lang="en"` and LTR; no locale/RTL support.
- Native `confirm()` was used for agent property delete instead of accessible dialog.
- Fake stats/badges ("Verified Agent") were misleading; remove/replace with truthful data.

All of these are addressed by the design system and listed for implementation in `IMPLEMENTATION-ROADMAP.md`; none were modified in M1.
