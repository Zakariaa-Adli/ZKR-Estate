# ZKR Estate — M1 Responsive Specifications

Date: 2026-12-22
Design sizes required (M1.1): Desktop 1440px, Tablet 768px, Mobile 390px, Small mobile 320px. 320px is a required Figma frame width for every screen, not only a reflow check. Also verify 768–1023 intermediate, 1280–1440 wide, and 200% browser zoom at 1280px (WCAG 1.4.10 / 1.4.4). Exact 320px rules are in `M1.1-MOCKUP-BUILD-SPEC.md` section 5.

---

## 1. Breakpoints, containers, grids

| Token | Range | Columns | Gutter | Side margin | Container |
|---|---|---|---|---|---|
| `base` | 320–479 | 4 | 16px | 16px | fluid |
| `sm` | 480–767 | 4 | 16px | 20px | fluid |
| `md` | 768–1023 | 8 | 20px | 24px | max 720px |
| `lg` | 1024–1279 | 12 | 24px | 32px | max 1120px |
| `xl` | 1280–1439 | 12 | 24px | 32px | max 1240px |
| `2xl` | ≥1440 | 12 | 24px | auto | max 1240px |

Figma frame widths: 1440×design height (desktop), 768×design height (tablet), 390×design height (mobile), 320×design height (small mobile; content width 288px, 16px margins). Auto layout for all sections; use "fill container" for fluid rows, "hug contents" for buttons/badges, fixed sizes only for avatars/icons/media ratios. Component-level responsive behavior should use container queries where a card/table sits in different columns (for example property card in a 3-col grid vs favorites list).

Global rules:

- Use `min-height: 100dvh` for mobile sheets/drawers/auth screens; never `100vh`.
- Reserve image/media boxes with `aspect-ratio` to prevent layout shift.
- Inputs: font-size ≥16px on mobile to prevent iOS zoom; min-height 48px on mobile (44px absolute minimum).
- Touch targets: 44×44px project target on mobile/tablet (WCAG 2.2 AA floor is 24×24px; spacing at least 8px between adjacent targets). Desktop icon buttons 40–44px.
- Safe areas: mobile sticky CTA and sheets use `env(safe-area-inset-bottom)`; header respects top safe area in standalone/PWA later.
- No horizontal page scroll at 320px; long words/emails wrap with `overflow-wrap: anywhere` where needed; tables switch to cards at <768. At 320px dashboard stat cards use one column, cards/forms use one column, and all modals use full-screen sheets (see `M1.1-MOCKUP-BUILD-SPEC.md` section 5).
- Headings scale with the type tokens in `DESIGN-SYSTEM.md`; no `clamp` below the specified minimums.

---

## 2. Shared shell behavior

### 2.1 Public header

| Size | Layout |
|---|---|
| 1440 | Height 72px, ink background. Logo tile 32px + wordmark; nav links Accueil / Biens / Acheter / Louer with 32px gaps; right: search button with `Ctrl/Cmd K` hint, language FR/AR [P], theme toggle, Connexion ghost, Créer un compte primary sm. |
| 768 | Height 68px. Logo + Accueil + Biens (Acheter/Louer accessible in menu or keep all 4 if fit with 20px gaps); right: search icon, theme, account/login, menu button if links overflow. No wrapping; drawer for overflow. |
| 390 | Height 64px. Logo tile 28px + wordmark, search icon, avatar/login icon, hamburger 44px; drawer opens from inline-end with all links (48px rows), FR/AR [P], theme, auth actions. |

Sticky behavior: header attaches to top after scroll, stays visible; add bottom hairline; no auto-hide; ensure focused anchors scroll with `scroll-padding-top: 72px` (mobile 64px) so focus is not obscured.

### 2.2 Footer

- 1440: ink panel; 4 columns (brand 4/12, Explorer 2.5/12, Compte 2.5/12, Contact 3/12); padding-block 64px; bottom legal row separated by hairline.
- 768: 2-column grid (brand spans both), links 2 columns, contact full width.
- 390: single column; headings 14px semibold; links 44px rows; social icon buttons 44px; legal row stacked with copyright then links.

### 2.3 Workspace shell (User / Agent / Admin)

| Size | Navigation | Content |
|---|---|---|
| 1440 | Fixed ink sidebar 248px full height (sticky); logo tile + wordmark top, grouped nav links (44px rows), AccountCard + logout bottom. Top header inside content 64px (breadcrumb/page context optional, theme, language [P], avatar menu). Content area max 1120px, padding 32px, chalk bg with white panels. | Page header (title + one primary action) at top; content grid/cards/tables below. |
| 768 | Ink icon rail 80px: each item icon 24 + 11–12px short label below, active indicator terracotta/zellige, tooltip + aria-label; logo tile only at top; account avatar/logout bottom (or top bar). Content padding 24px. | Same content; multi-column forms may stay 2-col where width fits (≥720px content) else 1-col; tables become cards if <768; at 768 exactly table may remain if readable, otherwise use card rows (decide per table; admin tables use card rows below 900px to avoid cramped 6-column tables). |
| 390 | Top bar 64px ink: logo tile, page title (truncated), avatar/menu + hamburger; drawer from inline-start (directional start; in RTL from right) 288px with grouped nav + account + logout; no floating FAB. | Single column, padding 16px; page header stacks title + primary action full-width; cards/rows stack; filters/search in full-width sheets; sticky primary actions on forms (save bar) with safe-area. |

Admin sidebar groups: "Espace personnel" (Vue d'ensemble, Profil, Favoris, Messages, Rendez-vous, Mes biens for agents), "Administration" (Vue d'ensemble, Biens, Utilisateurs, Agents, Messages, Rendez-vous, Statistiques, Paramètres, Aide). USER sees only personal group. Active link uses `aria-current="page"` with a solid light/terracotta indicator; no gradient icon backgrounds.

Mobile drawer: 180ms slide, scrim, focus trap, Escape closes, returns focus to hamburger, scroll lock, route change closes. Do not combine a floating FAB with a drawer.

---

## 3. Page-by-page responsive specifications

### 3.1 Homepage

**1440 (1440×~4200 depending on content)**

```
┌──────────────────────────────────────────────────────────────────────┐
│ Ink header: logo  ZKR Estate   Accueil Biens Acheter Louer  [search][FR|AR][theme][login][Sign up] │
├───────────────────────────────┬──────────────────────────────────────┤
│ Chalk editorial column (6col) │ Full-bleed photo 16:10 (6col)         │
│ H1 Display XL (2 lines)       │ existing hero/property imagery       │
│ Lead paragraph (max 52ch)     │ no text overlay                       │
│ Real trust line (optional)    │                                      │
│ ┌ Search card (spans 4 cols into photo edge) ─────────────────────┐ │
│ │ Acheter | Louer  | Ville | Type | Budget | Chambres | Rechercher │ │
│ └──────────────────────────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────────────────────────┤
│ Section: "Sélection du moment" + Voir tous les biens               │
│ 3-column PropertyCard grid (gap 24)                                │
├──────────────────────────────────────────────────────────────────────┤
│ Cities strip: Casablanca · Rabat · Marrakech · Tanger · Agadir · Fès│
├──────────────────────────────────────────────────────────────────────┤
│ Trust band: 3 factual capabilities (Messagerie directe, Demande de visite, Favoris) │
├──────────────────────────────────────────────────────────────────────┤
│ Ink footer                                                           │
```

- Hero height: ~640px content including search overlap; not full-viewport empty space. Headline real French copy e.g. "Trouvez le bien qui vous ressemble, au Maroc." (Fraunces, max 2–3 lines); lead 1–2 sentences.
- Trust line: only real values if available (e.g., dynamic listing count/agent count); otherwise omit. No `10K+`, `8K+`, `500+`, `98%`.
- Section spacing 80–96px; "Sélection du moment" displays real `featured` properties (or latest properties if none); max 6 on home (2 rows of 3) with link to all properties.
- Cities strip: text links to `/properties?city=...` for cities present; only show cities that exist or fixed list as quick links (existing city filter accepts any city); future neighborhoods [P].
- Homepage `[P]` optional: neighborhood discovery, testimonials/reviews only with real data, WhatsApp CTA (not present now).

**768**

- Header 68px; hero stacks: photo band (16:9 crop) with H1/lead below? Better conversion order: H1 + lead first, search card directly below, then photo 16:9, then content. In Figma tablet frame: H1 48px on chalk; search card in 2×2 grid; photo below hero at full container width; featured 2-col grid; cities wrap in 2 rows; trust band 2+1 columns; footer 2-col.

**390**

- Header 64px; H1 36px; lead 16px; primary button "Rechercher un bien" opens search sheet (fields stacked: transaction segmented, Ville, Type, Budget, Chambres, Rechercher full-width); photo 4:3 (cropped hero/property image); featured cards 1-col with 16px gap; horizontal scroll not used for cards; cities shown as 2-column text links; trust band stacked; footer 1-col.
- Sticky bottom CTA not used on home (search is the primary task).

### 3.2 Property search / results

**1440**

```
Title H1 "Biens au Maroc" + result count ("9 biens")      Breadcrumb
┌ Filters 3/12 (sticky 280px) ┐ ┌ Results 9/12 ───────────────────────┐
│ Transaction (radio/segment) │ │ Top bar: result count + [Trier par ▾]│
│ Type                        │ │ Active chips [x] [x] [Réinitialiser]  │
│ Ville                       │ │ 3-column PropertyCard grid (gap 24)  │
│ Budget min/max MAD          │ │ Pagination [P]                        │
│ Chambres / SdB              │ └──────────────────────────────────────┘
│ [Plus de filtres ▾] [P]     │
│ [Réinitialiser]             │
└─────────────────────────────┘
```

- Filter sidebar width 280px, sticky top 96px, sections separated by hairline; Apply behavior: auto-apply on change for selects/radios (desktop) with URL update; price inputs apply on blur/Enter + "Appliquer" small button; reset visible; active chips above results; result count live region.
- Sort select [P] in top bar ("Plus récents" default, "Prix croissant", "Prix décroissant"); pagination [P] below grid; if not available yet, design shows a "Afficher plus" placeholder? No — mark pagination/sort as PROPOSED annotations and keep V1 mockup showing only existing count/grid; see `FIGMA-MOCKUPS.md` for frame tags. (For the full design, include the controls with a PROPOSED tag and note M3 dependency.)
- V1 filters: city, status, type, bedrooms, bathrooms, price min/max, q; quartier/surface/état/aménités shown in a collapsed "Plus de filtres" area marked `[P]` in future-ready frames only.

**768**

- Filter sidebar hides; top row: result count + `Filtrer (n)` outline button + sort [P]; filter opens a drawer/sheet from inline-end (or full-screen bottom sheet) with 2-col field grid; active chips scroll/wrap; card grid 2 columns (gap 20); pagination/sort full-width row.

**390**

- Title H1 32px, breadcrumb scroll-free; sticky sub-bar below header (56px) with `Filtrer (n)` button + result count + sort icon/select [P]; filter opens full-screen sheet (90dvh) with stacked fields and sticky footer `Réinitialiser` + `Appliquer (n)`. Active chips horizontal scroll with left/right padding or wrap to 2 lines (no hidden clipped chips; wrap preferred).
- Cards 1-col; gap 16; pagination mobile simplified [P]; empty state with "Réinitialiser les filtres"; DB error state with "Réessayer".

### 3.3 Property details

**1440**

```
Breadcrumb: Accueil / Biens / Casablanca / {titre}
Badges [À vendre] [Coup de cœur]       H1 Display/L + location line (MapPin city, quartier [P])
┌ Gallery 8/12 ───────────────────────────┐ ┌ Sticky rail 4/12 (360px) ─────────────┐
│ Main image 16:10 + 2×2 thumbs 1:1        │ │ PriceDetail 1 250 000 MAD             │
│ (or 1 large + 4 thumbs + "+N")          │ │ Status badge + published date         │
└──────────────────────────────────────────┘ │ AgentCard (avatar, name, role, email/phone) │
┌ Key facts strip 8/12 (4 cells) ──────────┐ │ [Demander une visite] primary         │
│ Surface 420 m² | 4 ch. | 3 sdb | Villa   │ │ [Contacter] secondary                  │
└──────────────────────────────────────────┘ │ [Ajouter aux favoris] outline          │
┌ Description 8/12 (2 cols text optional) ─┐ └───────────────────────────────────────┘
│ H2 Description + body                    │
│ H2 Équipements [P] (only if data exists) │
│ H2 Localisation (city; map [P])          │
└──────────────────────────────────────────┘
Section: Biens similaires [P] (4-col cards or 3-col)
```

- Main column 8/12 (~800px), rail 4/12 (~380px) sticky top 96px; gallery main 16:10; thumbs 2×2 grid 1:1 with last thumb overlay "+N photos" if >5; clicking opens lightbox.
- Key facts strip: 4 equal cells with top/bottom hairline, icon+label+value; mobile 2×2 grid.
- Description body max 68ch; preserve line breaks from DB (safe text render); no fake amenities/conditions; future-ready sections marked [P].
- Related/similar listings [P] uses existing property list capabilities (same city/type) but needs M4 wiring; do not show in V1 if not implemented (or tag PROPOSED).
- Trust/safety copy ("Ne versez jamais d'argent avant d'avoir visité le bien") is a content addition [P copy]; optional aside in sidebar or below description, small muted text.

**768**

- Title + badges full width; gallery 4:3 full-width + thumbs row scroll or 4 thumbs; key facts 4 cells in one row (wrap to 2×2 if cramped); main content full width; agent card moves below description or into sticky bottom bar? At 768: agent card inline after description; sticky bottom CTA bar appears with price + "Demander une visite" + favorite icon. Contact form opens modal/sheet.

**390**

- Gallery full-bleed 4:3 carousel with counter `1 / N` and prev/next 44px buttons; swipe + buttons; badge overlay; breadcrumb collapsed "Biens / Casablanca"; title 32px; location line; key facts 2×2 grid; price + status; description; agent card; sticky bottom bar 64px + safe area with price (compact) + primary "Demander une visite" + favorite icon button 44px; contact sheet opens from bottom; lightbox full screen; ensure `scroll-padding-bottom: 88px` so focused elements aren't hidden behind sticky bar (WCAG 2.4.11).

### 3.4 Contact and appointment flows

- **Entry points:** AgentCard on details (`Contacter`, `Demander une visite`, favorite); mobile sticky CTA opens contact sheet; dashboard messages replies.
- **Guest state:** clicking contact/booking/favorite when logged out redirects to `/login?callbackUrl=/properties/{id}` (existing safe callback logic), showing a small info banner "Connectez-vous pour contacter l'agent." After login, user returns to the property; no form data is preserved across login (state reset) — inform user.
- **Contact (message) flow:** inline composer in desktop sidebar? To avoid cramped sidebar, use modal/sheet: desktop dialog 560px with property summary row (thumb + title + price), textarea label "Votre message" (placeholder example, max 2000, counter), primary "Envoyer le message", cancel/close. Success: dialog closes with toast "Message envoyé" and inline confirmation state if kept open; error keeps text and shows banner; 429 shows "Trop de messages. Réessayez dans {n} min."; 401 redirects login.
- **Appointment flow:** desktop modal 560px / mobile full-screen bottom sheet: property summary, date/time input (label "Date et heure de la visite", helper "Heure de Casablanca", min now, no past dates), notes optional textarea max 1000, primary "Demander une visite", secondary "Annuler". Success state replaces form with confirmation: check icon, "Demande de visite envoyée", summary (property, date/time), actions "Voir mes rendez-vous" (primary) and "Fermer"; API errors (404 property not found, 429 rate limit, 500) explained; retry safe. Existing API supports booking and rate limit; client currently validates date parse only — min-date/required UI validation is M2 enhancement.
- **Status management:** dashboard appointment cards let user cancel own booking (API already permits CANCELLED; UI wiring in M4), owning agent confirm/cancel, admin any status. Confirmation dialog for cancel; toast "Rendez-vous annulé/confirmé"; pending disables buttons.

### 3.5 Login & Registration

**1440:** split screen inside chalk page: left 6/12 editorial panel on ink with logo tile + short brand line + existing hero/property photo (3:4) or solid ink panel with subtle star glyph (no glass); right 6/12 chalk with centered form card max 420px, padding 40px, white surface, 1px hairline, radius 8px, no heavy shadow. Logo/wordmark above H1 "Bon retour" / "Créer un compte"; form fields; primary full-width 48px; secondary link to other auth page; legal/help microcopy. Registration has Full name, Email, Password only (no role selector — M0 security). Login has Email, Password; optional "Afficher le mot de passe" toggle [UI enhancement M2]; no "Mot de passe oublié" link (not implemented; mark as future in roadmap, do not show dead link).

**768:** single column (no side image), centered content max 440px, padding 32px, logo + form; background chalk.

**390:** single column, padding 16px; logo tile 40px + wordmark centered or start; H1 32px; card padding 20–24px (or flat white surface with hairline); inputs 48px/16px font; primary button full-width 48px; bottom link; errors inline + summary; rate-limit banner with clear retry timing; `dvh` min-height; keyboard does not hide submit (scrollable layout, no fixed footer).

### 3.6 Agent / agency profile [P — proposed route]

Not implemented today (no `/agents/[id]` or agency model). Frame is clearly tagged `[PROPOSED]`; content limited to existing User fields + listings.
- 1440: ink/chalk header band with 3:1 cover placeholder [P] or solid ink 160px; overlapping/adjacent profile row: avatar 96px, name H1, role "Agent immobilier" (real role), city? (no agent city field; omit), member since real `createdAt`, contact buttons email/phone when present; bio/agency description [P field] hidden in V1; listings grid 3-col below ("Biens de {name}"); no fake reviews/ratings/response rate. 768: same stacked; 390: avatar 72, buttons full-width, listing cards 1-col.

### 3.7 Dashboard — Overview (User / Agent / Admin)

**1440:** workspace shell (sidebar 248 + content). Header: "Bonjour, {prénom}" (H1 40) + date line; optional primary action by role (Agent: "Ajouter un bien"; Admin: "Voir les annonces"). Stat cards row 4 cols with real values: User (Favoris, Messages, Rendez-vous, Biens enregistrés? only 3 real for user; use 3 + account card) / Agent (Mes biens, Rendez-vous en attente, Messages, Favoris) / Admin (Biens, Utilisateurs, Rendez-vous, Messages). No fake trend %. Content grid: left 8 cols "Activité récente" (real latest messages/appointments/favorites; chronological list with icons and dates), right 4 cols "Actions rapides" (Explorer les biens, Voir mes favoris, Gérer mes rendez-vous; role-specific) + AccountCard. Agent/Admin may show compact real 30-day chart card [E data exists; redesign as flat line/bar on white card with accessible table/summary]. 768: stat cards 2×2; activity and quick actions stack; rail nav. 390: content 1-col; stat cards 2×2 compact; quick actions 2-col buttons or stacked; activity rows stacked; no floating FAB.

**Data truth:** remove fake `+12%`, `+5%`, `+24%`, `+8%`, "Profile Completion 85%", "Member since 2024" hard-coded; use actual `createdAt`/counts or omit. Existing 30-day charts can remain if computed from real data (they are, per M0 report) but labels must not claim trends.

### 3.8 Favorites

- 1440: header "Mes favoris" + count; 3-col property card grid (same PropertyCard with heart active); empty state; card remove optimistic with undo toast [P interaction enhancement] or immediate removal after success (M2 baseline: remove after API success, disable heart while pending).
- 768: 2-col grid; 390: 1-col; header count wraps; no horizontal overflow; skeleton cards while loading; DB error state with retry.

### 3.9 My appointments

- 1440: header + tabs (À venir / Passées / Toutes) + count; list of AppointmentCard rows in white panel (or grid of cards); each row: property thumbnail 96×72, title link, date/time, status badge, counterpart name, notes excerpt, actions right-aligned (Confirm/Annuler for agent; Annuler for user; admin any); pending state; toast.
- 768: row wraps actions below; 390: stacked cards with full-width actions; tabs scroll or fit 3 equally (`À venir`, `Passées`, `Toutes`); empty state per tab; loading skeleton rows; date grouping labels ("Cette semaine", etc.) optional.

### 3.10 Messages

- 1440: two-pane white panel height calc(100dvh - header - padding), min 560px: left conversation list 320px with search? (search not supported; omit or [P]) and rows (avatar, name, last message preview, time, unread dot [P data]); right thread: header (other participant, role, property context if known [not stored on Message; property link cannot be inferred reliably — do not invent]), message list scrollable (bubbles start/end aligned by sender, sender name + timestamp, max-width 70%), composer at bottom (textarea label, counter, send button). Empty thread state "Sélectionnez une conversation."; admin read-only variant shows banner and no composer.
- 768: conversation list 260px + thread or switch to list; if too narrow use single-pane navigation; 390: list full-screen → tapping conversation opens full-screen thread with back button; composer fixed bottom with safe area; keyboard-aware (`dvh`); send disabled when empty/sending; error banner keeps text; 429 shows wait message; no fake unread counts unless `read` state is wired [P].

### 3.11 Profile settings

- 1440: content max 720px; white panel padding 32px; avatar preview 96px + URL field + hint allowed hosts; 2-col name/phone; email read-only with lock/helper "L'email ne peut pas être modifié"; save button primary; success inline/toast; no password change (not supported); no delete account (not supported).
- 768: same max 720; 390: 1-col, padding 20, avatar centered/top, buttons full-width; inputs 48px.

### 3.12 Agent — My Properties + Create/Edit property

- 1440: header "Mes biens" + count + primary "Ajouter un bien"; toolbar with status filter select (Tous / À vendre / À louer / Vendu / Loué — statuses existing) and local search [UI enhancement] on the right; table (or card grid): Bien (thumb 80×60 + title + city/type), Statut badge, Prix MAD, Caractéristiques (chambres/sdb/m²), Actions (Modifier outline sm, Supprimer ghost/danger icon+label). Delete opens ConfirmDialog ("Supprimer ce bien ?" + title, warning that action is irreversible), focus Cancel, destructive button "Supprimer le bien"; pending disables; success toast + row removed; error keeps dialog.
- Create/Edit: desktop modal `lg 720px` (mobile full-screen sheet) with sections: Informations (Titre, Description min 20 with counter, Type select, Statut select, Prix MAD number), Localisation (Ville select/text; Quartier [P] disabled/omitted), Détails (Chambres, Salles de bain, Surface m² — 3-col desktop, 1-col mobile), Photos (URLs textarea/list with helper: local `/properties/...` or only `images.unsplash.com` HTTPS; thumbnail previews; no upload [P]), Footer Annuler / Enregistrer (primary, loading). Validation inline with messages from Zod schema; keep values on error; server error banner. Edit prefilled with current values. `featured` not editable via API → omit/mark [P].
- 768: table can stay table if fits (4 columns + actions) else card rows; form modal 720 max = 100% minus 24 margins, fields 2-col/1-col as fits. 390: table → cards: title + status + price + specs + actions; create/edit full-screen sheet with sticky footer save button and safe area; photo URL field tall enough.

### 3.13 Agent/Admin appointments & messages

Reuse AppointmentCard, MessageThread, tabs and tables from above; agent scope = own properties, admin scope = all + read-only admin messages; no new mobile pattern.

### 3.14 Admin — Overview

- 1440: shell + header "Vue d'ensemble" + primary link "Gérer les biens"; stat cards 4 cols (Biens, Utilisateurs, Rendez-vous, Messages) real counts; charts row: 2 cards (Inscriptions 30 jours, Annonces 30 jours) from existing real analytics with accessible summary/table toggle; activity feed + "Voir les statistiques" link. No trends with fake percentages.
- 768: cards 2×2, charts stack, activity below; 390: cards 2×2 compact, charts 1-col (scrollable data? use summary text + simple bars), no horizontal overflow.

### 3.15 Admin — User management

- 1440: header "Utilisateurs" + count; toolbar: search input ("Rechercher par nom ou email…"), role filter select (Tous / VISITOR / USER / AGENT / ADMIN), reset; table: Utilisateur (avatar+name+email), Rôle badge, Biens (count), Inscrit le (date), no active edit/delete actions (not implemented). Read-only row actions omitted; optional details view [P] marked. Empty/loading/error.
- 768: table may show 3 columns; <900px switch to cards: name/email, role badge, listings count, joined date. 390: cards; toolbar search full-width + filter full-width or side by side if fit (>=360 each? stack at 390); pagination absent [P].

### 3.16 Admin — Property management

- 1440: header "Biens" + count; toolbar: search, status filter, sort select (existing client-side sort: recent/price ±; keep), reset; table columns Bien, Agent, Statut, Prix, Ville, Actions (Voir? details link is public `/properties/[id]`; Supprimer). Existing delete with ConfirmDialog + toast; no featured toggle/edit in current UI (mark [P] future).
- 768: card rows below 900px; 390: stacked cards with status/price/agent + delete button 44px; confirm dialog full-width/sheet; long titles truncate with full accessible name.

### 3.17 Admin — Appointments

Same AppointmentCard/list as dashboard but all records; tabs (À venir / Passées / Toutes); filters by status [P UI enhancement]; actions confirm/cancel; mobile stacked.

### 3.18 Admin — Help & Support management [existing read-only]

- 1440: header "Aide et support" + short description; 2-column: left 8/12 FAQ accordion/list (existing FAQ content) with categories, right 4/12 support card (support email from SiteSettings, link to Paramètres, quick admin guide links); no ticket creation/edit; editable help content/ticketing is `[P]` M5/M6.
- 768: FAQ + support card stack (support card below or top); 390: 1-col, accordion rows 48px min, email link wraps, no table.

### 3.19 Existing admin screens retained

Settings (`/admin/settings`: site name, support email, maintenance mode feature flag — note in UI copy that maintenance mode is not yet enforced? Existing copy says "Show a maintenance notice to visitors"; do not claim enforcement; future task), Agents (`/admin/agents`: card grid of agents + listing counts, search not present), Analytics (`/admin/analytics`: stats cards + charts + city/status lists), Admin Messages (read-only oversight). These use the same shell/components and are included in the Figma inventory as supplemental admin frames so existing functionality is not lost.

---

## 4. Responsive component behavior matrix

| Component | 1440 | 768 | 390 |
|---|---|---|---|
| SiteHeader | Full nav + utility | Compact nav/overflow menu | Logo + search + account + hamburger |
| PropertyCard grid | 3 columns | 2 columns | 1 column |
| PropertyCard compact | Horizontal row | Horizontal row | Stacked row with 96×72 thumb |
| SearchPanel | 4 fields + button row | 2×2 grid + full button | Full-screen sheet stacked |
| FilterSidebar | Sticky 3/12 sidebar | Hidden → drawer/sheet | Hidden → full-screen sheet |
| PropertyGallery | Main + 2×2 thumbs | Main + thumb row | Carousel + counter + swipe + lightbox |
| AgentCard | Sticky sidebar | Inline below content + sticky CTA | Inline + bottom sticky CTA / sheet |
| Modal/Dialog | Centered max-width | Centered max-width | Full-screen/bottom sheet, sticky actions |
| DataTable | Semantic table | Card rows (<900) or compact table | Card rows |
| Messages | 2-pane | 2-pane or switch to list | 1-pane push navigation |
| Dashboard shell | 248px sidebar | 80px icon rail | Top bar + drawer |
| Footer | 4 columns | 2 columns | 1 column |
| Pagination [P] | Numbers + prev/next | Numbers or compact | Prev / page count / next |
| Tabs | Inline | Inline/scroll | Wrap/equal-width segmented |

---

## 5. QA viewport checklist (to execute in Figma/M2)

- [ ] 1440, 768, 390 and 320 frames exist for all required screens; 1024 and 1280 spot-checked.
- [ ] 200% zoom at 1280px shows no clipped content or horizontal scroll (WCAG 1.4.4, 1.4.10).
- [ ] Long French text (20+ char title, "Salles de bain", "Demander une visite") and Arabic RTL equivalents do not overflow or collide.
- [ ] Price `1 250 000 MAD` and surface `420 m²` remain on one line/token in card, detail and tables.
- [ ] Sticky header/sidebar/bottom CTA never hides focused controls (`scroll-padding`, tested with keyboard).
- [ ] Mobile keyboard: forms and composers remain usable with on-screen keyboard (`dvh`, scrollable).
- [ ] Touch targets ≥44px (project target); no two targets closer than 8px.
- [ ] Tables switch to cards without losing columns/actions; empty/loading/error states adapt to each size.
- [ ] RTL frames mirror navigation/sidebar/breadcrumbs/icons correctly and keep LTR numeric isolation.
