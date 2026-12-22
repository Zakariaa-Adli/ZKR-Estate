# ZKR Estate — M1 Design System

Date: 2026-12-22
Direction: Atlantique Editorial
Status: Specification for Figma and M2 implementation. No CSS/Tailwind/React code is written in M1.

Naming: tokens use `category.variant.step` (Figma variables and future CSS custom properties follow the same names). Component names are PascalCase and match the proposed implementation component names. `[E]` = existing capability, `[P]` = proposed (needs backend/schema support later).

---

## 1. Foundations

### 1.1 Color palette and semantic tokens

#### Brand and neutral primitives (Light mode)

| Token | Hex | Role | Contrast checks (computed) |
|---|---|---|---|
| `color.neutral.white` | `#FFFFFF` | Surface, inverse text on ink/terracotta | ink on white 16.72:1; muted on white 6.43:1 |
| `color.neutral.chalk` | `#F7F7F3` | Page background (cool chalk, not yellow cream) | ink on chalk 15.57:1; muted on chalk 5.98:1 |
| `color.neutral.mist` | `#EEF0EB` | Secondary surface, hover wash | neutral badge text on mist 8.54:1 |
| `color.neutral.stone200` | `#DFE3DC` | Decorative hairline / divider / card border | Decorative only (not a control boundary) |
| `color.neutral.stone300` | `#C5CCC4` | Subtle divider on strong surfaces | Decorative |
| `color.neutral.stone400` | `#8A9794` | Control border / icon default on light | 3.03:1 on white (meets 3:1 non-text) |
| `color.neutral.stone500` | `#56615E` | Secondary text, helper text | 5.98:1 on chalk; 6.43:1 on white |
| `color.neutral.stone600` | `#3B4643` | Strong secondary text / neutral badge text | > 7:1 on mist/white |
| `color.neutral.ink900` | `#14201F` | Primary text, primary icon | 15.57:1 on chalk; 16.72:1 on white |
| `color.brand.atlantique` | `#102A2E` | Masthead, footer, ink panels, dark surfaces | chalk/on-dark text 13.69–14.04:1; muted on ink 8.40:1 |
| `color.brand.terracotta` | `#B54E24` | Primary action, price signal, sale emphasis | white on terracotta 5.15:1 |
| `color.terracotta.hover` | `#9E421E` | Primary hover, terracotta links on chalk | white 6.01:1; on chalk 6.01:1 |
| `color.terracotta.active` | `#863718` | Primary active/pressed | white 8.16:1 |
| `color.terracotta.subtle` | `#F6E7DF` | Sale badge surface, selected filter wash | `#8A3819` on subtle 6.55:1 |
| `color.terracotta.deep` | `#8A3819` | Text/icon on terracotta subtle | 6.55:1 on `#F6E7DF` |
| `color.brand.zellige` | `#0E766E` | Links/active indicators/focus ring on light | 5.10:1 on chalk; 5.48:1 on white; white on zellige 5.10:1 |
| `color.zellige.dark` | `#0A5A54` | Hover/active teal, text on teal subtle | `#E2F1EF` pair 6.94:1 |
| `color.zellige.subtle` | `#E2F1EF` | Rent badge surface, info wash | `#0A5A54` on subtle 6.94:1 |
| `color.zellige.light` | `#7FD7CF` | Focus ring/highlight on ink/dark | 8.99:1 on `#102A2E`; 10.13:1 on `#0D1F22` |

#### Semantic colors (light mode)

| Semantic token | Foreground/fill | Soft surface | Text on soft | Contrast checks |
|---|---|---|---|---|
| Success | `#1F6B4B` | `#E6F2EB` | `#13503A` | white on fill 6.44:1; soft-text 8.17:1 |
| Warning | `#8A5600` | `#FBF0DD` | `#6B4300` | white on fill 6.16:1; soft-text 7.66:1 |
| Error | `#A32B2B` | `#FBEAEA` | `#842020` | white on fill 7.15:1; soft-text 8.18:1 |
| Info | `#1C5D8A` | `#E8F2F8` | `#164B70` | white on fill 7.04:1; soft-text 8.13:1 |
| Error hover (destructive) | `#842020` | — | — | white 9.51:1 |
| Disabled text (light) | `#56615E` on `#EEF0EB` | — | — | ~5.3:1 (do not use lighter 11px gray) |

Badges keep their soft light surfaces in both themes so status contrast stays stable. For inline semantic text on dark surfaces, use 300-level tints (success `#9FDDBB`, warning `#F2D08A`, error `#FFB4B4`, info `#A9D4F5`) and verify each in the Figma contrast audit before M2.

#### Semantic aliases (Light)

| Semantic token | Value | Use |
|---|---|---|
| `bg.page` | chalk `#F7F7F3` | App/page background |
| `bg.surface` | white `#FFFFFF` | Cards, panels, inputs |
| `bg.subtle` | mist `#EEF0EB` | Table header, skeleton base, quiet section |
| `bg.ink` | atlantique `#102A2E` | Header, footer, ink sidebar, inverse panels |
| `bg.overlay` | `rgba(11, 20, 24, 0.60)` | Modal/drawer scrim (solid fade, no blur) |
| `text.primary` | ink900 | Body and headings |
| `text.secondary` | stone500 | Helper/meta copy |
| `text.onInk` | `#F5F4EF` | Text on `bg.ink` (13.69:1) |
| `text.onInkMuted` | `#B8C4C1` | Secondary text on ink (8.40:1) |
| `text.link` | zellige dark/`#0E766E` | Inline links (underlined), 5.10:1 on chalk |
| `border.hairline` | stone200 | Card/dividers |
| `border.control` | stone400 | Inputs/buttons boundaries (3.03:1) |
| `border.inkSubtle` | `rgba(245, 244, 239, 0.16)` | Dividers on ink |
| `action.primary` | terracotta `#B54E24` | Primary buttons, price highlight |
| `action.primaryHover` | `#9E421E` | Hover |
| `action.primaryActive` | `#863718` | Pressed |
| `action.primaryFg` | white | Text/icon on primary |
| `action.secondaryBg` | white | Secondary button |
| `action.secondaryFg` | ink900 | Secondary button text |
| `focus.ring` | zellige `#0E766E` (light) / `#7FD7CF` (dark/ink) | 2px outline + 2px offset |
| `focus.offset` | page/surface color | Gap between control and ring |

#### Dark mode primitives (optional theme, token parity)

| Semantic token | Value | Contrast checks |
|---|---|---|
| `bg.page` (dark) | `#0D1F22` | Text `#F5F4EF` 15.43:1; muted `#B8C4C1` 9.47:1 |
| `bg.surface` (dark) | `#13292D` | Text 13.79:1; muted 8.46:1 |
| `bg.elevated` (dark) | `#1A3438` | Popovers/modals |
| `border.hairline` (dark) | `#2D4447` | Decorative (1.47:1 on surface) |
| `border.control` (dark) | `#6F8885` | 4.00:1 on surface (meets 3:1) |
| `action.primary` (dark) | `#E08A5C` | Text `#1A1210` 6.99:1; hover `#F2A57E` |
| `focus.ring` (dark) | `#7FD7CF` | 8.99:1 on ink; 10.13:1 on dark page |

Dark mode is a token mode on the same components; it is not a separate product. Light is the default for public and all workspaces.

### 1.2 Typography

#### Families

| Token | Latin | Arabic (when `lang="ar"` / RTL) | Use |
|---|---|---|---|
| `font.display` | Fraunces (400/500/600) | Noto Naskh Arabic (500/600) | Hero heading, page titles, section titles, property titles |
| `font.sans` | Inter (400/500/600/700) | IBM Plex Sans Arabic (400/500/600) | UI, body, labels, buttons, tables, prices, inputs |

Rules: no synthetic italics/bold; Arabic never italic/uppercase/letter-spaced; use `font-variant-numeric: tabular-nums` for prices, dates and table figures; line length 60–75ch; no text below 12px (13px for Arabic captions).

#### Type scale and text styles (Figma style name → mobile / tablet / desktop)

| Style | Weight | Size / line-height / tracking | Font | Use |
|---|---|---|---|---|
| `Display/XL` | 500 | 36/44/1.12, -0.01em → 48/54/1.08, -0.015em → 64/68/1.04, -0.02em | Display | Home hero only |
| `Display/L` (H1) | 500 | 32/38/1.16 → 40/46/1.12 → 48/54/1.1, -0.015em | Display | Page titles, property detail title |
| `Heading/H2` | 500 | 28/34/1.2 → 34/40/1.16 → 40/46/1.12, -0.01em | Display | Section titles |
| `Heading/H3` | 500 | 22/28/1.25 → 24/30/1.22 → 28/34/1.18 | Display | Property card title, panel titles |
| `UI/Title` | 600 | 18/24/1.3 | Sans | Card/dialog/form section subtitles |
| `Body/L` | 400 | 17/27/1.6 → 18/29/1.6 | Sans | Lead paragraphs |
| `Body/M` | 400 | 15/24/1.55 → 16/26/1.55 | Sans | Default body |
| `UI/Body` | 400/500 | 14/21/1.45 | Sans | Controls, table cells, nav |
| `UI/Label` | 600 | 13/18/1.35 | Sans | Field labels, meta labels, badge text |
| `Caption` | 500 | 12/17/1.4 | Sans | Timestamps, helper/caption; 13/20 Arabic |
| `Price/Card` | 600 | 22/28/1.2, tabular | Sans | Property card price |
| `Price/Detail` | 600 | 28/34/1.15 → 32/38/1.15, tabular | Sans | Detail sidebar price |
| `Price/Compact` | 600 | 16/22/1.3, tabular | Sans | Dashboard/table rows |
| `Button/Label` | 600 | 14/20/1.2 | Sans | All button sizes (15 for lg) |

Arabic display/body styles keep the same semantic names but use 0 tracking, line-height 1.45–1.5 (display) and 1.65–1.8 (body); Arabic captions min 13px; no uppercase transform. Figma implements Arabic styles as a separate style group or component variant with `Lang=AR`.

### 1.3 Spacing scale

Base 4px micro-step, 8px layout rhythm. Tokens: `space.0=0`, `.5=4`, `1=8`, `2=12`, `3=16`, `4=20`, `5=24`, `6=32`, `7=40`, `8=48`, `9=64`, `10=80`, `11=96`, `12=128`.

Usage: icon gap 4–8; control padding-inline 12/16/20; card padding 16 (mobile) / 20 (tablet) / 24 (desktop); section vertical rhythm 48 mobile / 64 tablet / 80–96 desktop; page header bottom 24–32; form field gap 16; inline error top 8; grid gaps 16/20/24.

### 1.4 Grid, containers and layout widths

| Breakpoint | Token | Viewport | Columns | Gutter | Page margin | Content max |
|---|---|---|---|---|---|---|
| Mobile | `bp.base` | 320–767 (design 390) | 4 | 16px | 16px | 100% |
| Tablet | `bp.md` | 768–1023 | 8 | 20px | 24px | 720px |
| Desktop | `bp.lg` | 1024–1439 (design 1440) | 12 | 24px | 32px | 1240px |
| Wide | `bp.xl` | ≥ 1440 | 12 | 24px | auto | 1240px |

Figma grid styles: `Grid/Desktop 1440` (12 col, 24 gutter, 32 margin, content 1240 centered/100px side), `Grid/Tablet 768` (8 col, 20 gutter, 24 margin), `Grid/Mobile 390` (4 col, 16 gutter). Page-specific grids: home hero 6/6 split (or 7/5), featured 3 columns; results sidebar 3/12 + cards 9/12 (3 cards); details 8/12 + sticky 4/12; dashboards `sidebar 248px + content` with content max 1120px; admin tables full content width. Verify reflow at 320px and 200% zoom at 1280px (WCAG 1.4.10/1.4.4).

### 1.5 Borders, radii, shadows and elevation

| Token | Value | Use |
|---|---|---|
| `border.width.hairline` | 1px | Dividers, card outline |
| `border.width.control` | 1px | Inputs, selects, secondary buttons |
| `border.width.focus` | 2px outline + 2px offset | All focus-visible states |
| `radius.xs` | 2px | Status badges/tags, image counters |
| `radius.sm` | 4px | Buttons, inputs, selects, chips, small thumbs |
| `radius.md` | 6px | Cards, panels, search panel |
| `radius.lg` | 8px | Modals, drawers, large media, auth card |
| `radius.full` | 999px | Avatar, toggle knob, indicator dot only |
| `shadow.xs` | `0 1px 2px rgba(11,20,24,0.06)` | Dropdown/menu |
| `shadow.sm` | `0 4px 12px rgba(11,20,24,0.08)` | Popover, sticky search overlap |
| `shadow.md` | `0 12px 32px rgba(11,20,24,0.12)` | Modal, mobile bottom sheet/sticky bar |
| `shadow.none` | none | Cards/tables default (flat + hairline) |

No colored shadows, glows, inner shadows, or hover lift on cards.

### 1.6 Motion

| Token | Value | Use |
|---|---|---|
| `duration.fast` | 120ms | Buttons, inputs, menu fade |
| `duration.base` | 180ms | Drawer/modal enter-exit, tabs |
| `duration.media` | 240ms | Card image hover zoom (1.03 scale) |
| `ease.standard` | `cubic-bezier(0.2, 0, 0, 1)` | Enter/state transitions |
| `ease.exit` | `cubic-bezier(0.4, 0, 1, 1)` | Exit |

Motion is limited to feedback (focus, open/close, toast, favorite toggle, subtle image zoom). No scroll-triggered entrance animations, parallax, auto-playing carousels, pulsing dots or bouncing icons. With `prefers-reduced-motion: reduce`, remove transforms/scale/smooth scroll and use instant or opacity-only state changes; spinners may rotate slowly or use static progress text.

### 1.7 Iconography

- Family: lucide-react (existing; no new icon pack).
- Stroke: 1.5px for 24px icons, 1.75px for 20px, 2px for 16px; sizes 16 (inline/meta), 20 (controls/buttons), 24 (nav/features), 32–40 (empty/error states).
- Color follows text token; decorative icons `aria-hidden="true"`; meaningful icon-only controls need `aria-label` and tooltip if desktop-only.
- Inline pairing: icon at inline-start with 8px gap; directional icons are mirrored in RTL (see `ACCESSIBILITY-RTL.md`).

### 1.8 Image ratios and rules

| Context | Ratio | Widths / sizes | Notes |
|---|---|---|---|
| Property card cover | 4:3 | 390/800/1200 (`sizes`: 100vw / 50vw / 33vw) | `object-fit: cover`, fixed aspect box, lazy except first featured/LCP if needed |
| Property detail main/gallery | 16:10 | 800/1200/1600 | LCP preload for main image; thumbnails 1:1 |
| Home hero photo | 16:10 | 800/1200/1600 | Art-directed crop, subject-safe; no text over photo |
| Agent/agency cover [P] | 3:1 | 800/1600 | If cover exists; otherwise ink/chalk panel |
| Avatar | 1:1 circle | 24/32/40/56/96 | Initials fallback on zellige/ink surface |
| Auth side image | 3:4 portrait | 600/900 | Hidden below 768px |
| Property image in appointment/dashboard row | 4:3 or 1:1 thumb | 96/160 | Consistent crop |

Rules: aspect boxes reserve space (CLS 0); alt text descriptive; fallback background Mist + home icon; no upscaling; optimize to WebP/AVIF in M2; existing assets preserved.

### 1.9 Breakpoints and z-index

Breakpoints: `base 0–479`, `sm 480–767`, `md 768–1023`, `lg 1024–1279`, `xl 1280–1439`, `2xl 1440+`. Primary design frames: 390, 768, 1440.

Z-index: `base 0`, `sticky 10`, `header 20`, `drawer-scrim 30`, `drawer 40`, `modal-scrim 50`, `modal 55`, `toast 60`, `skip-link 70`.

### 1.10 Data formatting

- **Price:** `Intl.NumberFormat("fr-MA", { style: "currency", currency: "MAD", maximumFractionDigits: 0 })` → visual spec `1 250 000 MAD`; rent suffix `/mois` (FR) and `/شهر` (AR). `DH` may appear in explanatory copy only. Use `dir="ltr"`/`bdi` isolation in RTL; group with non-breaking spaces; never wrap amount and currency across lines.
- **Surface:** `420 m²` (non-breaking space), Western digits in both locales.
- **Numbers:** Latin digits (0–9) in both FR and AR for consistency with prices, phone and forms (Moroccan usage); `tabular-nums` for tables/prices.
- **Dates:** `Intl.DateTimeFormat("fr-MA", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Casablanca" })`; Arabic `ar-MA` with `numberingSystem: "latn"`; appointments include 24h time + time zone label "heure de Casablanca" where space permits.
- **Phone:** display `+212 6 57 51 63 01` with `dir="ltr"` isolation; `tel:` link.
- **Pluralization:** French singular/plural (`1 bien`, `9 biens`, `1 résultat`, `9 résultats`); use ICU-style messages in M2.
- **Empty values:** display `—` (em dash) with visually hidden "Non renseigné" when a value is missing; never show `null`/`undefined`/`$NaN`.

---

## 2. Components

Every component below is a Figma component set (or proposed component) with the listed variant properties. All focus states use the global focus ring. All interactive targets are at least 24×24 CSS px (WCAG 2.2 AA 2.5.8), with a 44×44px project target on touch and primary controls. Default status: `[E]` existing capability; `[P]` proposed or needs schema/API work.

### 2.1 SiteHeader / Navigation

**Anatomy:** skip link (outside header), ink bar with logo tile + wordmark, primary nav, utility actions (search, language [P], theme, account/login), mobile menu button; search dialog and mobile drawer.

**Variants:** `Public` (guest), `Public/Authenticated`, `TransparentOverlay` (not used — avoid contrast risk), `WorkspaceHeader` (dashboard mobile/tablet top bar). **Sizes:** desktop 72px, tablet 68px, mobile 64px; sticky after scroll with 1px `border.inkSubtle` and no height jump (or 64px sticky).

**States:** default, scrolled, active link (`aria-current="page"` + 2px terracotta bottom rule), hover (underline/soft lighten), focus-visible ring, mobile drawer open, profile menu open, search palette open, logged-out/logged-in.

**Content:** Logo `/logo/zkr.jpg` (28–32px tile, `object-cover`; alt "ZKR Estate — Accueil"), wordmark "ZKR Estate" in `font.sans` 600 18px. Nav FR: `Accueil`, `Biens`, `Acheter` (`/properties?status=FOR_SALE`), `Louer` (`/properties?status=FOR_RENT`). Utility: search button with label + `Ctrl/Cmd K` hint on desktop; language switch `FR | AR` [P]; theme toggle; when guest: `Connexion` (ghost/outline) + `Créer un compte` (primary small); when signed in: avatar menu with name/role, `Tableau de bord`, `Profil`, `Favoris`, `Se déconnecter`.

**Responsive:** ≥1024 full nav + utilities; 768–1023 compact logo + 2 primary links + search + account + menu (or full if fits; no wrapping); <768 logo + search icon + avatar/login + hamburger. Mobile drawer width `min(320px, 88vw)` from inline-end, full-height chalk/white, nav items 48px, utility controls, close button; scrim; body scroll lock.

**Accessibility:** `<header>` banner; `<nav aria-label="Navigation principale">`; skip link first focusable ("Aller au contenu"); 44px touch targets; logo link has accessible name; icon-only search/theme/menu buttons labeled; profile menu `aria-haspopup="menu"`, arrow-key navigation, Escape closes and returns focus; drawer is a modal dialog with focus trap; search palette reuses existing `Ctrl/Cmd+K`, initial focus, Escape, return focus; theme toggle `aria-pressed` or labeled; do not rely on hover.

### 2.2 SiteFooter

**Anatomy:** ink panel; top row brand column (logo tile + wordmark, short one-line description) + three link columns + contact/social row; bottom legal row with language/theme links.

**Variants:** public full footer; workspace minimal footer (inside dashboard content: support link + copyright, no marketing columns). **Sizes:** desktop 4-column grid (brand 4 cols + 3 columns), tablet 2×2, mobile stacked single column with clear headings (no accordions needed for 3–4 links).

**Content (real links only):** `Explorer`: Accueil, Tous les biens, Acheter, Louer. `Compte`: Connexion, Créer un compte, Tableau de bord. `Contact`: existing support/owner contact details from repository (email/WhatsApp/phone only if verified), link to `/admin/help`? (public help page does not exist — omit or mark [P]). Do not include dead "À propos / Agents / Contact" links. `[P]` future About/Contact/Agents pages. Social links from README (X, Instagram, WhatsApp, GitHub) with `aria-label`; external links open safely with `rel="noopener noreferrer"` in implementation.

**States:** link hover/focus underline in `zellige.light`/white; no movement. **Accessibility:** `<footer>` contentinfo; column headings; contrast on ink (`text.onInkMuted` 8.4:1); target height 44px mobile; no color-only hover.

### 2.3 Button

**Variants:** `primary` (terracotta fill, white label), `secondary` (white fill, ink label, 1px stone400), `ghost` (transparent, ink/zellige label, mist hover), `inverse` (chalk fill, ink label — for ink/dark/photo overlays), `destructive` (error fill, white), `link` (inline text button underlined). **Sizes:** `sm` 36px (dense desktop only; 44px on touch), `md` 44px default, `lg` 48–52px hero/primary CTA; padding-inline 12/16/20/24px; radius 4px; label `Button/Label`; icon 16/20px.

**States:** default, hover, active, focus-visible (2px zellige ring + 2px offset), disabled (mist bg, stone500 text, no pointer, `aria-disabled` or disabled), loading (spinner 16px + label "Envoi…"/existing label; `aria-busy`, minimum width preserved), full-width (mobile forms/sticky CTA). Primary hover `#9E421E`, active `#863718`; secondary hover mist; ghost hover mist; destructive hover `#842020`.

**Responsive:** forms and modal footers full-width on mobile; stacked with primary last in DOM/visual (or primary first? Use primary action at end on desktop right; mobile full-width primary at top or bottom consistently: footer stack with primary at bottom for thumb reach, cancel above); sticky mobile CTA full-width 52px + safe area.

**Accessibility:** native `<button>` with `type="button"` or `submit`; never div/span; loading keeps accessible name and prevents double submit; icon-only variant must have `aria-label` and min 44×44; disabled never used for explanatory validation errors (use message); no all-caps.

### 2.4 Input, Textarea, Select

**Variants:** `Input` (text, email, password, tel, number, date/time), `Textarea` (min 3 rows, auto-grow optional max 8), `Select` (native-first), `InputWithAddon` (prefix/suffix e.g. `MAD`, search icon), `Password` (show/hide toggle), `ImageUrlField` (URL text + preview). **Sizes:** default 44px height (mobile 48px), compact 36px only in dense toolbars; radius 4px; padding-inline 12px; text 16px mobile (prevents iOS zoom), 14–15px desktop; label above 13px semibold.

**Anatomy:** visible label + optional required indicator (text "obligatoire" or asterisk with explanation; never color only), control, optional helper text, optional error message with alert icon; optional prefix/suffix; character counter for textarea (announced gently, not every keystroke).

**States:** default (white bg, 1px stone400 border), hover (border ink), focus (2px zellige ring + border ink, offset 2px), filled, error (1px error border + error icon/message, `aria-invalid="true"`, `aria-describedby` points to message), disabled (mist bg, stone500 text, not focusable), read-only (no border? keep surface + helper), valid (no green border; optional check icon only if it adds value).

**Validation behavior:** validate after blur or submit; never error before interaction except server errors; error text says how to fix ("Indiquez une adresse email valide", "Le mot de passe doit contenir au moins 6 caractères"); keep values on error; server error summary at top of form with links to fields. No placeholder-as-label.

**Responsive:** full width in mobile/tablet forms; two-column grids collapse to one below 768; modal inputs full width; date/time input min-height 44px.

**Accessibility:** explicit `id`/`htmlFor`, `name`, `autocomplete` (`email`, `current-password`, `new-password`, `name`, `tel`), `inputmode` for numeric/phone, no paste blocking, password toggle labeled "Afficher le mot de passe"/"Masquer…" and not focus-trap; helper/error linked; `aria-required`; error summary `role="alert"`; labels and errors in FR/AR; RTL alignment `text-align: start`.

### 2.5 Search bar and filters

**Components:** `HeroSearchPanel` (white card overlapping/adjacent hero), `SearchControls` (results compact bar), `FilterSidebar` (desktop), `FilterSheet` (mobile bottom sheet), `ActiveFilterChips`, `SortSelect` [P], `Pagination` [P].

**Search fields (V1 [E] backed by current API unless marked):**
- Transaction segmented control: `Acheter` (`FOR_SALE`) / `Louer` (`FOR_RENT`) — existing status filter.
- Ville: text/select input with Moroccan city suggestions (`Casablanca`, `Rabat`, `Marrakech`, `Tanger`, `Agadir`, `Fès`, etc.) — existing `city` param (suggestions are UI enhancement; free text accepted).
- Type de bien: select (Appartement, Villa, Maison, Riad [P], Studio, Penthouse, Loft, Bureau [P], Terrain [P], Commercial [P]); current backend accepts any `type` string; seed uses English names — display labels mapped to current stored values until seed/data normalization [P].
- Chambres (min) and Salles de bain (min): numeric selects `1+`, `2+`, etc. — existing.
- Budget: min/max inputs with `MAD` suffix — existing `minPrice`/`maxPrice` (displayed in MAD; data currently numeric).
- Text query `q`: global search palette only / optional hidden query chip — existing.
- `[P]` future filters in "Plus de filtres": Quartier, Surface min (m²), État, Aménités, Type de vendeur (Agent/Propriétaire); clearly annotated as proposed and disabled/absent in V1 frames unless tagged.

**Search panel layout:** desktop hero: transaction toggle top, row of 4 controls + `Rechercher` button (primary); secondary link "Plus de filtres". Tablet: 2×2 grid + full-width button. Mobile: stacked fields inside a full-screen search sheet opened by a prominent "Rechercher un bien" button; results page has a sticky compact bar with `Filtrer (n)` + result count + sort [P].

**States:** default, field focus, panel loading/submit (button spinner "Recherche…"), chips (remove button `aria-label="Retirer le filtre …"`), active filter count, empty result, error (query validation: min price > max price shows inline error), no results suggestion. **Behavior:** URL is source of truth [E backend params exist; M3 wiring needed to read params back into controls]; Apply on submit/Enter; mobile sheet has `Appliquer` and `Réinitialiser` sticky footer; reset clears all filters and `q`; chips update URL immediately.

**Accessibility:** `<form role="search">` with visible labels (or visually hidden labels if compact with clear accessible names); fieldset/legend for radio/checkbox groups; native select on mobile; keyboard operable; focus moves to results heading after applying (announce count via polite live region); min/max validation linked to inputs; touch targets 44px; sheet is dialog with focus trap/Escape/return focus; chips are buttons; sort select labeled "Trier par".

### 2.6 PropertyCard

**Anatomy:** `<article>` with media (4:3 image, status badge top-start, favorite button top-end as sibling button, not nested in link), body: price (Price/Card), title link (Fraunces H3, 2-line clamp), location line (MapPin + city, optionally quartier [P]), spec strip (BedDouble chambres, Bath salles de bain, Ruler surface m², type), hairline divider, agent mini-row (avatar 24px + name + role label), optional feature tag.

**Variants:** `Grid` (3 cols desktop, 2 tablet, 1 mobile), `Compact` (horizontal row for dashboard appointment/message/property lists [E content, reused component]), `FavoriteActive` (filled heart, `aria-pressed="true"`), `NoAgent` optional; state modifiers: sale/rent/sold/rented badge tone; `[P]` "Vérifié" badge only when verification exists. **Sizes:** grid card media height by ratio; body padding 16/20; title 20–22; compact row 96×72 thumb.

**States:** default (flat white, 1px hairline, radius 6px), hover (border stone400, image scale 1.03 — no card lift), focus-within (ring on link/button), favorite loading (spinner/disabled heart), favorited, image error fallback, skeleton variant (media block + 3 text lines). Sold/rented cards keep image but may show disabled/less prominent status; do not hide.

**Content rules:** real price `1 250 000 MAD` (+ `/mois` if rent), `Villa` label, city from DB; no fabricated badge; no fake "Featured" unless `featured = true`; only show `Featured`/`Coup de cœur` if real data (current field exists). Spec icons have text/aria-labels; text truncation for long titles with full title accessible (title attribute not sufficient for SR; keep link text full or use line-clamp + aria-label). **Accessibility:** article labelled by title; image alt descriptive; favorite button 44×44 with `aria-pressed` and dynamic label ("Ajouter aux favoris : {title}" / "Retirer des favoris : {title}"); heart outside link; price grouped and screen-reader friendly; keyboard: image/title link then favorite; card is not a single giant clickable div; entire card hover doesn't trap focus.

### 2.7 Badges and status stamps

**Variants:** `Status/Property` — `À vendre` (terracotta subtle/text `#8A3819`, 6.55:1), `À louer` (zellige subtle `#0A5A54`, 6.94:1), `Vendu` (mist/stone600, 8.54:1), `Loué` (mist/stone600); `Status/Appointment` — `En attente` (warning soft), `Confirmé` (success soft), `Annulé` (error soft); `Role` — `Agent`, `Administrateur`, `Utilisateur`, `[P] Propriétaire`; `Feature` — `Coup de cœur` [E, real `featured` flag], `[P] Vérifié`; sizes `sm` 24px (card overlay), `md` 28px (detail/admin); radius 2px; label 12–13px semibold; optional 12px icon; no backdrop blur/translucency.

**States:** static only (not interactive); if a badge is used as a filter chip, use FilterChip component instead. **Responsive:** same size on mobile; card overlays sit on a solid light pill/stamp with 1px subtle border so they remain legible over photos (no translucent glass). **Accessibility:** text conveys status (not color only); icon decorative; contrast checked; don't use all caps; badge text localized.

### 2.8 PriceDisplay

**Variants:** `Card` (22px), `Detail` (32px desktop / 28 mobile), `Compact` (16px in tables/lists), `WithPeriod` (`MAD/mois`), `OnInk` (chalk text), `Muted` (price unavailable). **States:** default only; skeleton for loading. **Rules:** grouped with narrow/non-breaking space; `MAD` code visible; rent suffix in lighter weight on same line; `tabular-nums`; align start; in RTL wrap amount + currency in LTR isolation (`dir="ltr"`/`bdi`) while block alignment follows start; never split currency from amount; `aria-label` not needed if text order is logical (screen reader reads "1 250 000 MAD"). Use `font.sans` 600, not display serif.

### 2.9 AgentCard

**Variants:** `ContactSidebar` (property detail sticky card), `InlineMini` (property card row), `ProfileHeader` [P public profile], `AdminRow` (agent list); sizes full/compact. **Anatomy:** avatar (56/40/24), name, role label (real role: `Agent`, `Administrateur`), optional agency/verified [P only when data exists], email/phone links when present (existing User fields), contact actions: primary "Demander une visite", secondary "Contacter" (scroll/open message form), favorite toggle on detail, link "Voir le profil" [P]. No hard-coded "Verified Agent"; no WhatsApp button until per-agent WhatsApp/phone capability is supported [P].

**States:** default, loading contact form, success (message sent/appointment requested), rate-limited/error feedback; missing avatar → initials fallback on zellige/ink; missing phone → hide phone row, keep email/message. **Responsive:** sidebar card 360px width desktop sticky below header offset; mobile becomes inline section above description or bottom sticky CTA opens a contact sheet containing agent card. **Accessibility:** `<section aria-labelledby="agent-name">`, headings, avatar alt/decorative rule, phone/email links descriptive, buttons 44px, focus order logical, touch targets spaced.

### 2.10 Profile components

- `Avatar` (sizes 24/32/40/56/96; image or initials; `alt`/`aria-hidden` rules; optional online dot is not supported — omit).
- `UserMenu` (trigger avatar/name; menu items with icons; keyboard: Enter/Space/Arrow opens, Up/Down cycles, Escape closes and returns focus, outside click closes; `aria-expanded`, `aria-controls`).
- `AccountCard` (dashboard sidebar/footer mini card: avatar, name, real role, "Voir mon profil", "Se déconnecter").
- `ProfileForm` (avatar preview + URL field, name, phone, read-only email; existing API supports name/phone/avatar; save button loading/saved states; helper on avatar allowed hosts; JWT refresh on next sign-in note).
- `ProfileHeader` [P public profile] — avatar 96, name, role, member-since real `createdAt`, contact actions; no invented ratings.

**Accessibility:** form labels/errors as Input; read-only email has `aria-readonly`/disabled style and helper "L'email ne peut pas être modifié"; avoid disabled save unless no changes? Allow submit with validation; toast + inline success.

### 2.11 ImageGallery

**Variants:** `Detail/Grid` (desktop: 8-col main 16:10 + up to 4 thumbs 1:1 in 2×2, "+N photos" button if more), `Detail/MobileCarousel` (full-width 4:3 or 16:10, swipe + prev/next buttons, counter `1 / 6`), `Lightbox` (full-screen dialog, centered image, caption/alt visible or SR, close, prev/next, thumbnails optional, counter), `Compact` (single thumb for lists). **States:** single image (hide controls/counter), loading skeleton, image error fallback (icon + text), lightbox open, first/last slide (disable/wrap? wrap is fine but announce; use buttons disabled at ends simpler), swipe. **Behaviors:** default shows images[0]; click main/thumb opens lightbox at selected index; keyboard Left/Right changes slide, Escape closes, Home/End optional; swipe with pointer events, never drag-only (buttons always present); no auto-advance; preload adjacent images; close returns focus to trigger. **Accessibility:** buttons labeled "Photo précédente"/"Photo suivante"/"Fermer la galerie"/"Voir la photo X sur N"; live region announces `Photo X sur N` on change; focus trap in lightbox; images have descriptive alt; buttons ≥44px; in RTL arrow icon direction mirrors but previous/next semantics remain local (next moves toward end of list; button placement mirrors).

### 2.12 Pagination [P]

**Status:** proposed; current API returns all rows without pagination. Design now, implement in M3.
**Anatomy:** `Précédent`, numbered pages with ellipsis, `Suivant`, optional "Page X sur Y" / results summary. **Sizes:** controls 44×44 min; current page terracotta/ink state (non-link `aria-current="page"`), disabled chevrons. **States:** default, current, disabled, loading (disable controls + spinner on target), many pages truncated. **Responsive:** desktop centered/right-aligned below results; mobile simplified `Précédent / Page 2 sur 5 / Suivant`; touch 44px. **Accessibility:** `<nav aria-label="Pagination">`, list semantics, current page announced, visible focus, no dead click area.

### 2.13 Breadcrumbs

**Anatomy:** `Accueil / Biens / Casablanca / {titre}` (on details; `Accueil / Biens` on results); home icon for first; chevron separator (mirrored in RTL); current page plain text `aria-current="page"`; intermediate links. **Sizes:** 14px UI text; 44px touch min height; truncate long title with CSS but keep accessible full label. **Responsive:** collapse middle items on mobile where needed; never wrap into 3 crowded lines; keep Home + parent + current. **Accessibility:** `<nav aria-label="Fil d'Ariane">`, ordered list, decorative separators `aria-hidden`, visible focus.

### 2.14 Tabs

**Variants:** `Underline` (page sections/filters like appointments: À venir / Passées / Toutes; admin messages etc.), `Segmented` (transaction toggle Acheter/Louer, dashboard ranges). **Sizes:** height 44px, padding-inline 12–16, radius 4px for segmented; underline 2px active in terracotta/ink; text 14px 600. **States:** default/hover/active (`aria-selected="true"`)/focus-visible/disabled; optional count badge in tab label (text count, not color only). **Responsive:** horizontal scroll with visible affordance if >3 tabs, no hidden scrollbar-only access; or wrap segmented control full-width on mobile (2 segments equal width). **Accessibility:** WAI-ARIA tabs pattern: `role="tablist"`, `role="tab"`, `aria-controls`, `role="tabpanel"`, `aria-labelledby`, roving tabindex, Left/Right/Home/End navigation (logical direction in RTL), Enter/Space activate if manual; panels focusable only if needed; don't use tabs for navigation between pages that have URLs (use links/underline nav).

### 2.15 Modal and Dialog

**Variants:** `ConfirmDialog` (destructive/non-destructive, sizes sm 400px), `FormDialog` (appointment booking, property create/edit: md 560, lg 720), `MobileSheet` (bottom sheet full width, max-height 92dvh, drag handle decorative, rounded top 8px, safe-area bottom padding), `Lightbox` (see gallery), `SearchPalette` (existing Cmd/Ctrl+K). **Anatomy:** scrim `bg.overlay` (solid 60% ink, no blur), centered dialog (desktop) or sheet (mobile), header title + close (icon button 44px), scrollable body, sticky footer actions; optional description. **States:** opening (120–180ms fade/translate; reduced motion instant), open, loading/submitting, error (inline banner keeps dialog open), success closes + toast/inline state. **Responsive:** desktop modals max-width per size, max-height 90dvh; <768 forms become full-screen sheets (property form full-screen editor, appointment/contact sheets bottom or full-screen); footer buttons stacked full-width primary at bottom; body scroll lock; virtual keyboard safe with `dvh`. **Accessibility:** `role="dialog"`/`alertdialog` for destructive, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`; focus moves to first meaningful control or dialog heading (confirm focuses cancel/least destructive), focus trap, Escape closes (unless submitting; confirm cancel), scrim click closes non-destructive only, return focus to trigger; no focus behind; background inert; labels.

### 2.16 Toast / Feedback

**Variants:** `success`, `error`, `info`, `warning`; optional action ("Annuler" for favorites [P interaction]); placement desktop bottom-end 24px (above sticky CTA), mobile top-center below header/full-width minus 16px margins; max 3 stacked; durations: success 5s, info 5s, error 8s (or persistent until dismissed for critical failures), pause on hover/focus, manual dismiss 44px button. **Styling:** white surface with 1px semantic border/stripe + semantic icon + ink text; dark mode dark surface; no color-only. **Responsive:** mobile full-width bar with readable contrast; avoid covering sticky CTA by offset. **Accessibility:** success/info `role="status"` / `aria-live="polite"`; error `role="alert"`; actions reachable by keyboard and within toast; don't auto-dismiss errors that need action; focus not stolen.

### 2.17 Empty states

**Anatomy:** simple lucide icon 40px in tonal circle (mist surface, ink icon), title (UI/Title), one-sentence description (text.secondary, max 42ch), optional primary + secondary action. **Variants:** favorites ("Aucun favori pour le moment." → "Explorer les biens"), search no results ("Aucun bien ne correspond à votre recherche." → "Réinitialiser les filtres"), messages ("Aucune conversation." → "Voir les biens"), appointments ("Aucun rendez-vous à venir." → "Explorer les biens"), my properties ("Vous n'avez pas encore de bien." → "Ajouter un bien" for agents), admin tables ("Aucun utilisateur trouvé."), error variants separate. **Sizes:** full-page state centered in content max 420px with min-height ~320px (not huge empty); in-card compact. **Accessibility:** heading level appropriate; action button; icon decorative; copy explains why and next step.

### 2.18 Loading states

**Variants:** `Skeleton/PropertyCard` (4:3 media + 3 lines), `Skeleton/TableRow` (avatar circle + 4 bars), `Skeleton/StatsCard`, `Skeleton/Gallery`, `Button spinner`, `RouteLoading` (shell header + content skeleton). **Styling:** mist base with subtle lighter pulse (or static in reduced motion), radius matching final element, no spinners for full pages unless quick. **Behavior:** preserve layout to avoid CLS; show after ~150ms delay if fast fetch can avoid flash (implementation detail M2); `aria-busy="true"` on region and visually hidden "Chargement…" status; table skeleton rows 5; gallery skeleton 16:10. **Accessibility:** skeleton decorative (`aria-hidden`) with one polite status; not focusable; reduced motion static.

### 2.19 Error states

**Variants:** `FieldError` (below input, icon + text, linked), `FormErrorSummary` (top of form, alert role, links to fields), `InlineBanner` (form/rate-limit/server error; error/success/info), `PageError` (e.g., "Impossible de charger les biens." + "Réessayer" button + secondary "Retour à l'accueil"), `NotFound` [P route boundary] (404, search CTA), `Permission` [P] (403-friendly copy with back to dashboard). **Rules:** never expose stack traces/Prisma details; retain input; explain cause and recovery; error copy in interface voice, no blame; retry button triggers same action with loading; offline/network message. **Accessibility:** error summary `role="alert"`, focus moves there on submit failure; field errors linked via `aria-describedby`/`aria-invalid`; icon + text not color only.

### 2.20 DataTable (dashboard/admin)

**Anatomy:** optional toolbar (search input, filter selects, primary action), semantic table (`<caption>` visually hidden or visible section heading, `<th scope="col">`), rows with hairline dividers, row actions; footer/pagination [P]. **Variants:** `Properties`, `Users`, `Agents`, `Messages admin`, `Appointments`; density comfortable 56px rows; compact only if needed. **States:** loading skeleton, empty, error, sorted, selected? no bulk selection currently. **Responsive:** ≥768 semantic table; <768 transform each row into a stacked card (`display:block` with data labels) preserving content/actions; horizontal scroll is a fallback only if unavoidable, never clip. **Accessibility:** header semantics, scope, caption, row action buttons labeled with item name ("Supprimer le bien {title}"), keyboard order, no icon-only unlabeled buttons; sort buttons (if added [P]) use `aria-sort` on th.

### 2.21 Supporting components

- `SectionHeader`: overline is NOT all-caps; title H2 + optional action link ("Voir tous les biens" underlined); zellige-star glyph decorative.
- `StatCard`: label, real value (tabular), optional icon; no fake trend arrows/percentages unless real comparison data exists; size 1 col mobile / 2 tablet / 4 desktop; accessible text "Favoris : 4".
- `FilterChip`: removable token with text + X button; 44px touch; active/sale/rent tones; keyboard focus; `aria-label` removal.
- `LanguageSwitch [P]`: visible `FR | AR` segmented/text toggle; current locale indicated + `lang`; placed in header and footer/account; uses links to same route in other locale; flags not used as sole labels; 44px targets.
- `ThemeToggle [E]`: existing light/dark/system support; labeled button with sun/moon icon and accessible name "Passer au thème sombre"; 44px target; respects system and no layout shift.
- `AppointmentCard`: property thumb + title, date/time (localized), status badge, participants (user/agent per view), notes excerpt, role-appropriate actions (user Cancel own; agent Confirm/Cancel owning; admin any); mobile stacked; actions disabled while pending, toasts.
- `MessageThread` / `MessageComposer`: two-pane desktop (conversation list 320px + thread), single-pane mobile with back button; message bubbles differentiated by alignment + sender name/timestamp (not color only); composer textarea labeled + send button; char count max 2000; Enter sends, Shift+Enter newline; pending/error states; admin read-only variant.
- `FavoriteButton`: icon button 44×44, heart outline/filled, `aria-pressed`, loading spinner, accessible label includes property title, optimistic state rollback on error; not nested in link.
- `SaveBar` (mobile sticky): price + primary CTA + safe-area padding; appears on detail scroll; must not obscure focused elements (scroll-padding-bottom).
- `ConfirmDialog`: dedicated destructive pattern using Modal, focus default on Cancel, explicit verb button ("Supprimer le bien"), never native `confirm()`.

---

## 3. Component governance

- Figma: every component is a component set with variants and a description (purpose, anatomy, tokens, accessibility notes, existing/proposed status). Instances must bind to variables/styles; no detached hard-coded hex values.
- Code (M2): map one Figma component to one shared component in `src/components/ui` or feature folder; no duplicate status maps; tokens in CSS variables/Tailwind theme; no ad-hoc hex colors in feature code.
- Naming: `ZKR / Color`, `ZKR / Spacing`, `ZKR / Radius`, `ZKR / Typography`; components PascalCase with properties kebab/lowercase (e.g., `Variant=Primary`, `Size=Md`, `State=Focus`, `Lang=FR|AR`).
- Deprecation: old rounded/glass/dark-gradient patterns are retired; new UI must use these components only.
- Change control: component changes after approval require a design review note and accessibility check (contrast, focus, target size, RTL).
