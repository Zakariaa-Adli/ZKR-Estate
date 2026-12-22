# ZKR Estate — M1 Figma Mockup Specification

Date: 2026-12-22
Status: Design specification and Figma creation plan. **No Figma file was created.** M1.1 update (2026-12-22): the Figma connector is now connected, but it exposes only file/node read tools, comments/webhooks/dev resources and variable management. It has no tool to create or duplicate a Design file or create/edit canvas nodes. See `M1.1-ACCESS-AND-COMPLETION-STATUS.md` section 2.2 and `M1.1-MOCKUP-BUILD-SPEC.md`.

---

## 1. Figma availability limitation (exact statement)

Verified 2026-12-22 (M1.1; full evidence in `M1.1-ACCESS-AND-COMPLETION-STATUS.md` section 2):

- **Connection works:** the owner connected Figma; the connected app is authenticated (`figma_busket-props`).
- **Capability limit:** the connector exposes file/node read, render/download, comments, webhooks, dev resources, token extraction and variable management only. It exposes **no tool to create or duplicate a Design file** and **no tool to create or edit frames, components, text, image fills or other canvas nodes**. Schema probes for `FIGMA_CREATE_FILE`, `FIGMA_CREATE_NODES`, `FIGMA_EXECUTE_CODE`, `FIGMA_USE_FIGMA`, `FIGMA_UPDATE_FILE`, `FIGMA_CREATE_FRAME` and `FIGMA_CREATE_COMPONENT` returned unavailable.
- Because no Design file can be created, there is no `fileKey`; the variable tool cannot be used either. File discovery without a URL/team/project ID returns no files, and Figma team/project IDs are not exposed.
- The official Figma `figma-generate-design` skill and `southleft/skills-for-figma` checks require a canvas-write Figma MCP/file; they could not be executed.
- Therefore **no Figma file, frame or URL exists**, and this document does not pretend a file was created. Do not use a placeholder URL as if it were real.
- To respect the design-only phase and the rule against unapproved frontend code or substitutes, no HTML/React mockups, screenshots or SVG drawings were built as a substitute.

To unblock: connect a Figma integration that can create or duplicate a Design file and write canvas nodes (for example official Figma MCP with `use_figma`), or provide an existing editable file plus canvas-write tools. Then verify create/edit, build the file with `M1.1-MOCKUP-BUILD-SPEC.md`, `MOCKUP-CONTENT-DECK.md` and `tokens/zkr-estate.tokens.json`, and add real frame links. Replace `[FIGMA_FILE_URL]` only with a real URL after the file exists.

---

## 2. Figma file structure

**File name:** `ZKR Estate — M1 Design Foundation (Atlantique Editorial) v1.0`
**File access:** design team + project owner (view for reviewers; edit for designers).

### 2.1 Pages

| Page | Name | Contents |
|---|---|---|
| 00 | `00 — Cover & Handoff` | Title, M1 status, design direction summary, links to this repo folder, legend (Existing `[E]` / Proposed `[P]` / state tags), asset reference board (logo, hero background, property photos — original assets shown, not modified), Figma setup notes. |
| 01 | `01 — Foundations` | Color variables light/dark, typography specimens Latin + Arabic, spacing, radii, borders, shadows, grids (1440/768/390/320), icons, image ratios, motion notes, data formatting examples (MAD, m², dates). |
| 02 | `02 — Components` | Component library sets with variants/states and documentation frames; see section 3. |
| 03 | `03 — Public Desktop 1440` | All public/auth screens at 1440px + flows/states (section 4.1). |
| 04 | `04 — Public Responsive (768 / 390 / 320)` | Responsive public/auth screens at 768px, 390px and 320px (section 4.1; M1.1 rules in `M1.1-MOCKUP-BUILD-SPEC.md`). |
| 05 | `05 — User Workspace` | User dashboard desktop + tablet + mobile frames (section 4.2). |
| 06 | `06 — Agent Workspace` | Agent dashboard desktop + tablet + mobile frames (section 4.3). |
| 07 | `07 — Admin Workspace` | Admin dashboard desktop + tablet + mobile frames + retained admin screens (section 4.4). |
| 08 | `08 — Arabic RTL` | RTL variants of key screens and components, bidi/icon/typography annotation board (section 4.5). |
| 09 | `09 — Flows & Prototype` | Prototype wiring and annotated interaction flows (section 5). |
| 10 | `10 — Accessibility & QA` | Contrast matrix, focus states, target sizes, icon mirroring do/don't, form states, review checklist snapshot (section 6). |
| 11 | `11 — Small Mobile 320 (optional index)` | Overflow index for 320px frames if they are not kept beside the 390 frames; every screen still needs `Small-320` frames per `M1.1-MOCKUP-BUILD-SPEC.md` section 3. |

### 2.2 Variables, styles and modes

Create variable collections (names match `DESIGN-SYSTEM.md`):

1. `ZKR / Color` with modes `Light` and `Dark`: primitives (white, chalk, mist, stone200–600, ink900, atlantique, terracotta steps, zellige steps, semantic fills/soft surfaces) and semantic aliases (`bg/page`, `bg/surface`, `bg/subtle`, `bg/ink`, `bg/overlay`, `text/primary`, `text/secondary`, `text/onInk`, `text/onInkMuted`, `text/link`, `border/hairline`, `border/control`, `action/primary`, `action/primaryHover`, `action/primaryActive`, `focus/ring`). Dark mode changes only semantic aliases (and `action/primary` to `#E08A5C` with text `#1A1210`).
2. `ZKR / Spacing` number variables: `space/0=0`, `space/half=4`, `space/1=8`, `space/2=12`, `space/3=16`, `space/4=20`, `space/5=24`, `space/6=32`, `space/7=40`, `space/8=48`, `space/9=64`, `space/10=80`, `space/11=96`, `space/12=128`.
3. `ZKR / Radius` number variables: `radius/xs=2`, `radius/sm=4`, `radius/md=6`, `radius/lg=8`, `radius/full=999`.
4. `ZKR / Dimensions` (optional): control heights 36/44/48/52, header heights 64/68/72, sidebar 248, rail 80, container 1240, modal widths 400/560/720, icon sizes 16/20/24/32/40.
5. `ZKR / Content` string variables for representative FR/AR labels if string-variant prototyping is wanted (e.g., `cta/search`, `status/sale`); otherwise use text components.

Text styles: `Display/XL`, `Display/L`, `Heading/H2`, `Heading/H3`, `UI/Title`, `Body/L`, `Body/M`, `UI/Body`, `UI/Label`, `Caption`, `Price/Card`, `Price/Detail`, `Price/Compact`, `Button/Label`, plus `AR/...` variants for Arabic families/line-heights. Effect styles: `Shadow/xs`, `Shadow/sm`, `Shadow/md`; `Focus/Ring Light` (2px `#0E766E` + 2px offset) and `Focus/Ring Dark/Ink` (`#7FD7CF`). Grid styles: `Grid/Desktop 1440`, `Grid/Tablet 768`, `Grid/Mobile 390`.

### 2.3 Naming and annotation conventions

- Frame name: `[Area]/[Screen]/[Device]/[State]` for example `Public/Home/Desktop-1440/Default`, `User/Favorites/Mobile-390/Empty`.
- Proposed capability frames or layers get a visible badge/sticky annotation `[PROPOSED — M5/M6]` and the frame name ends with `-Proposed` (e.g., `Public/AgentProfile/Desktop-1440/Proposed`).
- Existing behavior backed by current API is `[EXISTING]`; new UI over existing API is `[UI-ENHANCEMENT]` (used in annotations).
- Annotation tags for handoff: `Data: <field/endpoint>`, `Validation: <rule>`, `A11y: <rule>`, `i18n: FR/AR`, `Motion: <duration>`, `Dependency: <M-phase>`.
- Every screen frame includes a top sticky annotation strip (outside the frame content or hidden in export) with the legend/status; use Figma sections to group frames by screen and device.
- Use auto layout for every section/component; no absolute-positioned card grids; resize tests at 320/390/768/1024/1440 before handoff.
- Use Figma variables bound to fills/strokes/padding/gap/corner radius; no raw hex values in components or screens.

---

## 3. Component library page (`02 — Components`)

Each item below is a component set with variants/states documented in `DESIGN-SYSTEM.md`. Create them before screens; place instances in frames.

**Priority 1 — primitives (build first):** `Button` (Variant: primary/secondary/ghost/inverse/destructive/link; Size: sm/md/lg; State: default/hover/active/focus/disabled/loading; Icon: none/start/end/only; Width: hug/full), `Input` (Type: text/email/password/tel/number/date; State: default/hover/focus/error/disabled/read-only; Size: md/compact; Addon: none/start/end), `Textarea` (State; Counter), `Select` (State; Size), `Badge` (Tone: sale/rent/neutral/pending/confirmed/cancelled/role/feature; Size: sm/md; Icon: none/start), `Avatar` (Size: 24/32/40/56/96; Content: image/initials), `FocusRing` annotation overlay.

**Priority 2 — layout and navigation:** `SiteHeader` (State: guest/auth/authenticated/scrolled; Device: desktop/tablet/mobile; Drawer: closed/open; Menu: closed/open), `SiteFooter` (Device), `WorkspaceShell` (Role: user/agent/admin; Device: desktop/tablet/mobile; Drawer: closed/open), `Breadcrumbs`, `Tabs` (Style: underline/segmented; State; Count: none/number), `Pagination` [P], `SectionHeader`, `StatCard`, `AccountCard`, `UserMenu`.

**Priority 3 — property and search:** `PropertyCard` (Layout: grid/compact; State: default/hover/focus/saved/loading/image-error; Status: sale/rent/sold/rented; Badge: featured/none; Device: desktop/tablet/mobile), `PriceDisplay` (Size: card/detail/compact; Period: none/month; Theme: light/onInk), `AgentCard` (Variant: sidebar/inline/profile [P]/admin-row; State: default/missing-avatar/missing-phone; Lang: FR/AR), `FavoriteButton` (State: off/on/pending; Placement: overlay/inline), `SearchPanel` (Variant: hero/results; Device: desktop/tablet/mobile; State: default/focused/error/loading), `FilterGroup` variants, `FilterChip`, `FilterSidebar`, `FilterSheet` (mobile/tablet), `SortSelect` [P], `PropertyGallery` (Device: desktop/mobile; State: default/lightbox/single/loading/error; Lang: FR/AR).

**Priority 4 — dialogs, feedback, data:** `Modal` (Size: sm/md/lg; Device: desktop/mobile-sheet; State: default/loading/error/success), `ConfirmDialog` (Tone: destructive/non-destructive; State: default/loading/error), `Toast` (Tone: success/error/info/warning; Action: none/undo; Device: desktop/mobile), `EmptyState` (Context: favorites/search/messages/appointments/properties/users), `ErrorState` (Context: page/form/field), `InlineBanner` (Tone; Icon), `Skeleton` (Card/TableRow/StatCard/Gallery/Text), `DataTable` (Context: properties/users/agents; Device: desktop/card-rows; State: default/loading/empty/error), `AppointmentCard` (Role: user/agent/admin; State: pending/confirmed/cancelled/loading/error), `MessageThread` + `MessageComposer` + `ConversationList` (Device: desktop/mobile; State: default/empty/loading/error/sending; Role: user/agent/admin-read-only), `ProfileForm` (State), `ImageUrlField`, `LanguageSwitch` [P], `ThemeToggle`, `Accordion/FAQRow`.

For each component, add a small documentation frame with: purpose, anatomy labels, variant property table, states matrix, tokens used, responsive behavior note, accessibility notes (role/label/keyboard/target), existing/proposed status. Do not detach instances; create component variants rather than overrides for repeated styles.

---

## 4. Frame inventory and screen specifications

The tables below list the core frame sets. **M1.1 extends this inventory:** every required screen also needs `Small-320` FR frames and Arabic RTL frames, and every screen gets 1440/768/390/320 base layouts with the state coverage defined in `M1.1-MOCKUP-BUILD-SPEC.md` sections 3–5. Use `MOCKUP-CONTENT-DECK.md` for the canonical sample listings, users, messages, cities and prices. `D` = full desktop 1440px frame set including listed states; `T`/`M`/`S` = tablet 768px / mobile 390px / small mobile 320px frames.

### 4.1 Public experience (page 03–04)

| # | Screen | Route | Frames (1440 / 768 / 390) | Existing/proposed |
|---|---|---|---|---|
| A1 | Homepage | `/` | `Public/Home/Desktop-1440/Default` [D]; `Tablet-768/Default` [T]; `Mobile-390/Default` [M]; optional `Mobile-390/SearchSheet-Open`. | [E] existing content; hero/copy/stats redesigned; real counts only. |
| A2 | Property search/results | `/properties` | `Public/Search/Desktop-1440/Default`, `Filters-Applied`, `Empty`, `Loading`, `Error`; `Tablet-768/Default`, `FilterSheet-Open`; `Mobile-390/Default`, `Filters-Open`, `Empty`. Sort/Pagination variants annotated `[P] M3`. | [E] existing filters; UI adds missing type/price, chips, URL sync [U]; sort/pagination/future filters [P]. |
| A3 | Property details | `/properties/[id]` | `Public/Property/Desktop-1440/Default`, `Gallery-Lightbox`, `Contact-Modal`, `Appointment-Modal`, `Appointment-Success`, `Login-Prompt`; `Tablet-768/Default`; `Mobile-390/Default`, `Gallery-Lightbox`, `Contact-Sheet`, `Appointment-Sheet`, `Appointment-Success`. | [E] details/gallery/favorite/message/appointment; gallery/lightbox [U]; related properties/amenities/map [P]. |
| A4 | Agent / agency profile | proposed `/agents/[id]` / `/agencies/[slug]` | `Public/AgentProfile/Desktop-1440/Proposed`, `Tablet-768/Proposed`, `Mobile-390/Proposed`. | **[P] M5** — route/model do not exist; uses existing User fields + listings only. |
| A5 | Login | `/login` | `Public/Login/Desktop-1440/Default`, `Error`, `RateLimited`, `Loading`; `Tablet-768/Default`; `Mobile-390/Default`, `Error`. | [E] auth; copy/UI redesign [U]; no forgot-password link (not implemented). |
| A6 | Register | `/register` | `Public/Register/Desktop-1440/Default`, `Error`, `DuplicateEmail`, `Loading`; `Tablet-768/Default`; `Mobile-390/Default`, `Error`. | [E] auth; role selector removed; copy/UI redesign [U]. |
| A7 | Contact & appointment flow | property details modal/sheet + dashboard destination | `Public/ContactFlow/Desktop-1440/Message-Modal`, `Message-Success`, `Message-Error`, `Appointment-Modal`, `Appointment-Validation`, `Appointment-Success`, `Appointment-RateLimited`, `Guest-Login-Redirect`; `Mobile-390/Contact-Sheet`, `Appointment-Sheet`, `Appointment-Success`. | [E] message + appointment APIs; confirmation/validation states [U]; notifications/WhatsApp/reschedule [P]. |

**A1 Homepage content and annotations**

- Header ink with logo/wordmark/nav/search/language [P]/theme/login/join.
- Split hero on chalk/photo: headline "Trouvez le bien qui vous ressemble, au Maroc." (Fraunces Display XL), lead "Appartements, villas et riads à vendre ou à louer dans les grandes villes du Royaume. Échangez directement avec un agent et demandez une visite en ligne." (adapt to truthful capabilities; no "riads" if seed lacks? Riad is a valid Moroccan type, design copy can mention "appartements et villas" to align with existing types), real trust line optional (e.g., dynamic count "9 biens publiés"; if shown must come from DB).
- Search card: transaction segmented `Acheter / Louer`, `Ville`, `Type de bien`, `Budget max (MAD)`, `Chambres`, primary `Rechercher`; helper link `Plus de filtres` [U]; inputs display examples "Casablanca, Marrakech…" and budget placeholder "2 000 000".
- Featured section `Sélection du moment` (real `featured` flag; max 6 cards; link `Voir tous les biens`). City strip: `Casablanca · Rabat · Marrakech · Tanger · Agadir · Fès` linking to city search (only cities used as quick links; no invented counts).
- Trust band: three factual items: `Messagerie directe` (contacter l'agent), `Visite sur demande` (demander un rendez-vous), `Favoris synchronisés` (retrouver ses biens). No fake counters, no "Verified agents", no testimonials unless real data exists [P].
- Footer real links only; note About/Agents pages do not exist [P].
- States: hero/featured loading skeleton (SSR may avoid on first paint; design skeleton for client refresh), DB error in featured area shows quiet message + link to all properties; no fake fallback listings.

**A2 Search/results content and annotations**

- Header type already: H1 `Biens au Maroc`; subtitle result count dynamic (`9 biens trouvés` / `1 bien trouvé`; q: `Résultats pour « {q} »`), breadcrumb `Accueil / Biens`.
- Desktop filter rail sections: `Transaction` (Acheter/Louer), `Type de bien`, `Ville`, `Budget (MAD)` min/max, `Chambres` (Toutes, 1+, 2+, 3+, 4+), `Salles de bain` (Toutes, 1+, 2+, 3+), `Réinitialiser`. Collapsed `Plus de filtres` with `Quartier`, `Surface min`, `État`, `Aménités`, `Type de vendeur` marked `[P]` and visually disabled/future in V1 or shown only in a separate "future-ready" annotation frame.
- Toolbar: result count; `Trier par` select [P] (`Plus récents`, `Prix croissant`, `Prix décroissant`); active chips; card grid 3-col.
- Card example content (canonical p8/p9 in `MOCKUP-CONTENT-DECK.md`): `Villa avec piscine — Casablanca` `5 900 000 MAD`, `5 ch. · 4 sdb · 420 m²`, agent `Yasmine Benali`, badge `À vendre`, favorite off; rent example `Studio meublé — Tanger` `8 500 MAD/mois`. Use Moroccan city names and realistic MAD prices (mock values only, not real listings; label as example). Avoid USD/New York.
- Empty: `Aucun bien ne correspond à votre recherche.` + `Réinitialiser les filtres`; Error: `Impossible de charger les biens.` + `Réessayer`. Loading: 6 skeleton cards + busy status. Mobile sheet: filters stacked, sticky footer `Réinitialiser` / `Appliquer (2)`; sort lives in results toolbar.

**A3 Details content and annotations**

- Breadcrumb `Accueil / Biens / Casablanca / Villa avec piscine — Casablanca`; badges `À vendre`, optional `Coup de cœur` only when `featured=true`; title H1; location `Casablanca` (quartier [P]); published date real `createdAt` optional ("Publié le 12 décembre 2026").
- Gallery: existing `images` array; 1 large + 4 thumbs + "+N" overlay; lightbox; fallback when empty.
- Key facts: `420 m²`, `5 chambres`, `4 salles de bain`, `Villa` (canonical p8 data in `MOCKUP-CONTENT-DECK.md`; show fixture values only).
- Description: real DB text; section heading; preserve paragraphs.
- `Équipements` and `Localisation` blocks: `[P]` future-ready sections, not shown with fake items in V1 frames (annotation only).
- Sidebar: `5 900 000 MAD` (Price/Detail; rental suffix `/mois` when status FOR_RENT), status badge; AgentCard: avatar, name, role `Agent`, email and phone when present, **no "Verified Agent"**; primary `Demander une visite`, secondary `Contacter`, outline `Ajouter aux favoris`; trust microcopy optional (future copy) `Ne versez jamais d'argent avant d'avoir visité le bien.` tagged `[UI-COPY]` if included.
- Gallery/lightbox annotations: counter `1 / 6`, keyboard arrows/Escape, focus return, swipe + buttons mobile; no auto-play.
- Contact/appointment modal states as in `INTERACTION-SPECIFICATIONS.md`; property summary row in modal; success state with confirmation details.
- Mobile sticky bar: compact price + primary `Demander une visite` + favorite icon 44px; safe area; gallery 4:3 carousel; facts 2×2; agent card inline; contact sheet.

**A4 Agent/agency profile [P] content**

- Frame status banner `PROPOSED — no route/model yet (M5)`.
- Header: ink cover band 160px (solid ink with subtle star glyph or real cover if added later); avatar 96 overlapping; name (existing user name), role `Agent immobilier` (role AGENT; if user is ADMIN, label accordingly), member since real `createdAt`; contact buttons: email (`mailto:`), phone (`tel:` if `phone` exists), `Contacter` (requires login + property context? Without a property, message API accepts receiverId directly; a profile contact form can reuse messages API [E after route exists]); no fake stats/ratings/response rate. Bio/agency description placeholder hidden unless field added [P].
- Listings section `Biens de {name}` using PropertyCard grid filtered by `agentId` (existing `/api/properties?agentId=`); empty state if no listings.
- Agency profile layout note: no Agency model/branding; future `/agencies/[slug]` with logo, description, verified badge after data model exists.

**A5/A6 Auth content**

- Login split panel desktop: left ink editorial panel with logo tile 40px, wordmark, line "Votre prochain bien commence ici." and existing hero/property imagery in 3:4 or 4:5 crop; right chalk with form card 420px. H1 `Bon retour`; subcopy `Connectez-vous pour accéder à votre espace.`; fields Email, Mot de passe; primary `Se connecter`; footer `Pas encore de compte ? Créer un compte`. No demo credentials, no forgot-password link.
- Register: H1 `Créer un compte`; subcopy `Enregistrez vos favoris et demandez des visites en quelques clics.`; fields Nom complet, Email, Mot de passe (helper `Au moins 6 caractères`), no role selector; primary `Créer un compte`; link `Déjà un compte ? Se connecter`.
- Error states: inline field error, top banner for invalid credentials / duplicate email / rate limit / network; keep email; loading button; mobile 1-col with logo centered/start; tablet max 440 centered.

**A7 Contact/appointment flow frames**

- Message modal desktop 560px: property summary row, agent row, textarea `Votre message` (placeholder `Bonjour, je suis intéressé par ce bien…`, counter `0 / 2000`), primary `Envoyer le message`, secondary `Annuler`; states: sending, success (toast + close or inline), validation error, rate-limit/error banner.
- Appointment modal/sheet: property summary, `Date et heure de la visite` with helper `Heure de Casablanca`, notes `Précisions (optionnel)` counter `0 / 1000`, primary `Demander une visite`; validation error, loading, success confirmation screen (`Demande de visite envoyée`, summary, `Voir mes rendez-vous` primary, `Fermer` secondary), rate-limited banner.
- Guest login redirect frame: banner/info state explaining `Connectez-vous pour contacter l'agent.` with callback preserved; no form data retained across auth.

---

### 4.2 User workspace (page 05)

All frames use the WorkspaceShell for USER role: light chalk content, ink sidebar 248px on desktop, 80px rail on tablet, top bar + drawer on mobile. Sidebar links for USER: Vue d'ensemble, Profil, Favoris, Messages, Rendez-vous (no Mes biens, no Administration group).

| # | Screen | Route | Frames (1440 / 768 / 390) | Existing/proposed |
|---|---|---|---|---|
| B1 | Dashboard overview | `/dashboard` | `User/Overview/Desktop-1440/Default`, `Loading`, `EmptyActivity`; `Tablet-768/Default`; `Mobile-390/Default`, `Drawer-Open`. | [E] real counts/activity/charts; fake trends/profile completion removed; quick actions real links. |
| B2 | Favorites | `/dashboard/favorites` | `User/Favorites/Desktop-1440/Default`, `Empty`, `Loading`, `Error`; `Tablet-768/Default`, `Mobile-390/Default`, `Empty`. | [E] API; remove/heart toggle [U] optimized; undo toast [P optional]. |
| B3 | My appointments | `/dashboard/appointments` | `User/Appointments/Desktop-1440/Upcoming`, `Past`, `All`, `Empty`, `Cancel-Confirm`; `Tablet-768/Upcoming`; `Mobile-390/Upcoming`, `Cancel-Confirm`. | [E] GET/PATCH; user cancel UI [U] (API already allows CANCELLED); tabs client-side [U]. |
| B4 | Messages | `/dashboard/messages` | `User/Messages/Desktop-1440/Thread`, `No-Thread-Selected`, `Empty`, `Sending-Error`; `Tablet-768/Thread`; `Mobile-390/ConversationList`, `Thread`. | [E] API; accessible composer/error/empty [U]; unread state [P]. |
| B5 | Profile settings | `/dashboard/profile` | `User/Profile/Desktop-1440/Default`, `Saved`, `Error`; `Tablet-768/Default`; `Mobile-390/Default`. | [E] GET/PATCH; fields name/phone/avatar URL; email read-only; password change/upload [P]. |

**B1 content/details:** header `Bonjour, {prénom}` + subtitle date (`mardi 22 décembre 2026`); stat cards real values (Favoris, Messages, Rendez-vous — only values backed by API; do not show fake `+x%`); main grid: `Activité récente` (real latest messages/appointments/favorites with icons/dates; empty copy if none) and right column `Actions rapides` (Explorer les biens, Voir mes favoris, Gérer mes rendez-vous) + AccountCard (avatar, name, role `Utilisateur`, `Voir mon profil`, `Se déconnecter`). Existing 30-day charts may be shown only if meaningful for USER (existing dashboard has them; keep as compact real chart cards with accessible summary or omit for user to avoid noise; if retained, no fake percentages).

**B2 content/details:** H1 `Mes favoris` + count `4 biens enregistrés`; grid 3/2/1; PropertyCard favorite state active; clicking heart removes after success (toast with optional `Annuler` [P], or simple success toast in baseline); empty state `Aucun favori pour le moment.` + `Explorer les biens`.

**B3 content/details:** H1 `Mes rendez-vous` + count; tabs À venir / Passées / Toutes; AppointmentCard user variant (property thumb/title link, date/time localized, status badge, agent name, notes excerpt, action `Annuler` for upcoming non-cancelled). Cancel opens ConfirmDialog `Annuler ce rendez-vous ?` with details summary and buttons `Conserver` / `Annuler le rendez-vous` (destructive); pending/loading; toast; if API 403/404 show error. Empty tab copy `Aucun rendez-vous à venir.` + `Explorer les biens`. No reschedule/payment/calendar sync.

**B4 content/details:** desktop 2-pane: conversation list 320px + thread; list row avatar/initials, name, last message preview, time; active row highlight; thread bubbles with sender names/timestamps, composer `Votre message` + counter + send button. Mobile list → thread with back. Admin read-only is admin workspace, not here. No fake property tag or unread count.

**B5 content/details:** content max 720px; card with avatar preview 96px + initials fallback, `URL de la photo` field with allowed-host helper, `Nom complet`, `Téléphone` (`+212 6 57 51 63 01` placeholder), `Email` read-only with helper `L'email ne peut pas être modifié.`, primary `Enregistrer les modifications`; success inline/toast `Profil mis à jour`; note about header name/photo refresh after next sign-in.

### 4.3 Agent workspace (page 06)

Shell role AGENT/ADMIN (agent view includes admin links only if ADMIN): personal group + Mes biens. Same layout across devices as User workspace.

| # | Screen | Route | Frames (1440 / 768 / 390) | Existing/proposed |
|---|---|---|---|---|
| C1 | Agent overview | `/dashboard` | `Agent/Overview/Desktop-1440/Default`, `Loading`; `Tablet-768/Default`; `Mobile-390/Default`, `Drawer-Open`. | [E] real counts (Mes biens, Rendez-vous en attente, Messages, Favoris); real 30-day chart if kept; no fake trends. |
| C2 | My Properties | `/dashboard/properties` | `Agent/Properties/Desktop-1440/Default`, `Empty`, `Loading`, `Error`, `Delete-Confirm`; `Tablet-768/Default`; `Mobile-390/Default`, `Delete-Confirm`. | [E] list scoped by agentId, create/edit/delete; status filter/local search [U]; featured toggle/upload [P]. |
| C3 | Create/Edit property | modal from C2 | `Agent/PropertyForm/Desktop-1440/Create`, `Edit`, `Validation-Errors`, `Saving`, `Server-Error`; `Mobile-390/Create-Sheet`, `Edit-Sheet`, `Validation-Errors`. | [E] POST/PATCH with existing schema; prefilled edit; type list display [U]; quartier/amenities/featured/uploads [P]. |
| C4 | Appointments management | `/dashboard/appointments` | `Agent/Appointments/Desktop-1440/Upcoming`, `Pending-Confirm`, `Cancel-Confirm`, `Empty`; `Mobile-390/Upcoming`, `Confirm`. | [E] owns only own properties; Confirm/Cancel via PATCH (M0 rules); tabs [U]. |
| C5 | Messages | `/dashboard/messages` | `Agent/Messages/Desktop-1440/Thread`, `Empty`; `Mobile-390/ConversationList`, `Thread`. | [E] same messages component; unread [P]. |
| C6 | Profile settings | `/dashboard/profile` | `Agent/Profile/Desktop-1440/Default`, `Saved`; `Mobile-390/Default`. | [E] same ProfileForm; no agency/bio fields until [P]. |

**C2 details:** H1 `Mes biens` + count + primary `Ajouter un bien`; toolbar: status filter (Tous / À vendre / À louer / Vendu / Loué) + local search input [U]; desktop table columns `Bien` (thumb/title/city/type), `Statut`, `Prix` (MAD), `Caractéristiques` (chambres/sdb/m²), `Actions` (Modifier, Supprimer with accessible names including title); view toggle optional [P]. Empty: `Vous n'avez pas encore de bien.` + `Ajouter un bien`. Delete opens ConfirmDialog with title and irreversible warning (also removes favorites/appointments by schema cascade); loading/error states.

**C3 details:** modal size lg 720px desktop, full-screen sheet mobile. Sections: `Informations` (Titre, Description min 20 + counter, Type de bien select, Statut select, Prix (MAD) number), `Localisation` (Ville; Quartier [P] absent/disabled annotation), `Détails` (Chambres, Salles de bain, Surface (m²)), `Photos` (URLs textarea + allowed-host helper + preview thumbs; no upload [P]), footer `Annuler` / `Ajouter le bien` or `Enregistrer`. Validation errors inline + summary; edit prefill all current fields; saving disables actions; server errors keep form open. Use real schema limits exactly.

**C4 details:** AppointmentCard agent variant shows requester name/role, property link, date/time, notes, status; actions per state: PENDING → `Confirmer` primary sm + `Annuler` secondary/destructive ghost; CONFIRMED → `Annuler`; CANCELLED → no actions. Confirm/cancel calls PATCH; pending/loading; toast; server error keeps card and shows banner/toast.

### 4.4 Admin workspace (page 07)

Shell role ADMIN: personal group + `Administration` group with Vue d'ensemble, Biens, Utilisateurs, Agents, Messages, Rendez-vous, Statistiques, Paramètres, Aide et support. Admin can also access agent personal pages; screenshot frames show admin nav with Administration group.

| # | Screen | Route | Frames (1440 / 768 / 390) | Existing/proposed |
|---|---|---|---|---|
| D1 | Admin overview | `/admin` | `Admin/Overview/Desktop-1440/Default`, `Loading`, `Error`; `Tablet-768/Default`; `Mobile-390/Default`, `Drawer-Open`. | [E] real counts/charts/activity; no fake trends. |
| D2 | User management | `/admin/users` | `Admin/Users/Desktop-1440/Default`, `Filtered`, `Empty`, `Loading`, `Error`; `Tablet-768/CardRows`; `Mobile-390/CardRows`, `Empty`. | [E] list/search/role filter read-only; role change/suspend/delete [P] M5 (not shown as active). |
| D3 | Property management | `/admin/properties` | `Admin/Properties/Desktop-1440/Default`, `Filtered`, `Delete-Confirm`, `Empty`, `Loading`, `Error`; `Tablet-768/CardRows`; `Mobile-390/CardRows`, `Delete-Confirm`. | [E] search/status filter/sort/delete; edit/feature/verify [P] M5. |
| D4 | Appointment management | `/admin/appointments` | `Admin/Appointments/Desktop-1440/All`, `Confirm-Confirm`, `Empty`; `Mobile-390/All`, `Card`. | [E] all appointments; confirm/cancel; status filter [P optional]. |
| D5 | Help & Support management | `/admin/help` | `Admin/Help/Desktop-1440/Default`, `Empty-Support`, `Error`; `Tablet-768/Default`; `Mobile-390/Default`. | [E] read-only FAQ + support email + quick links; editable help/tickets [P] M5. |
| D6 | Retained: Agents | `/admin/agents` | `Admin/Agents/Desktop-1440/Default`, `Empty`; `Mobile-390/CardRows`. | [E] agent list + listing counts; public profile/verify [P]. |
| D7 | Retained: Messages oversight | `/admin/messages` | `Admin/Messages/Desktop-1440/ReadOnly`, `Empty`; `Mobile-390/ReadOnly`. | [E] read-only all messages; no composer. |
| D8 | Retained: Analytics | `/admin/analytics` | `Admin/Analytics/Desktop-1440/Default`, `Loading`, `Error`; `Mobile-390/Default`. | [E] real 30-day signups/listings, status mix, top cities; accessible summaries. |
| D9 | Retained: Settings | `/admin/settings` | `Admin/Settings/Desktop-1440/Default`, `Saved`, `Error`; `Mobile-390/Default`. | [E] siteName/supportEmail/maintenanceMode; truthful maintenance helper; enforcement [P]. |

**D1 details:** H1 `Vue d'ensemble`; primary link `Gérer les biens`; 4 real stat cards (Biens, Utilisateurs, Rendez-vous, Messages); 2 charts (Inscriptions 30 jours, Annonces 30 jours) with accessible summary/table; recent activity + `Voir les statistiques` link; loading/empty/error states per panel.

**D2 details:** H1 `Utilisateurs` + total count; toolbar search `Rechercher par nom ou email…`, role filter `Tous les rôles / VISITOR / USER / AGENT / ADMIN`, reset; desktop table columns Utilisateur (avatar+name+email), Rôle badge, Biens (count), Inscrit le (date); read-only (no active edit/delete controls); note annotation `Role management & suspension are proposed M5`; empty `Aucun utilisateur trouvé.`; loading skeleton rows; error retry. Mobile cards show same fields.

**D3 details:** H1 `Biens` + count; toolbar search `Rechercher par titre, ville ou agent…`, status filter, sort select (existing options: recent, price asc/desc), reset; table columns Bien (thumb/title), Agent, Statut, Prix (MAD), Ville, Actions (Voir lien public, Supprimer); delete ConfirmDialog with title; toast; no featured/edit in V1.

**D4 details:** same AppointmentCard admin variant; all records; actions per status; stats/tabs; empty/loading/error.

**D5 details:** H1 `Aide et support`; 2-col: left FAQ accordion (existing questions converted to FAQ rows, 44px triggers, chevron rotation, `aria-expanded`), right support card with support email from SiteSettings (`mailto:`), link `Ouvrir les paramètres`, admin quick links (Biens, Utilisateurs, Rendez-vous); note `La gestion éditable de l'aide et les tickets sont proposés (M5).`; no fake ticket list or form.

### 4.5 Arabic RTL frames (page 08)

| Frame name | Content |
|---|---|
| `RTL/Public/Home/Desktop-1440/Default` | Mirrored header/hero/sections/footer, right-aligned Arabic copy, Arabic fonts, search fields RTL, isolated LTR prices. |
| `RTL/Public/Search/Desktop-1440/Default` + `Mobile-390/Filters-Open` | Sidebar on inline-end (right in RTL), chips, cards, filters sheet, result count. |
| `RTL/Public/Property/Desktop-1440/Default` + `Mobile-390/Carousel` | Mirrored grid (contact rail on left), gallery arrows mirrored, facts strip, Arabic labels, `5 900 000 MAD` isolated LTR. |
| `RTL/Public/Login/Desktop-1440/Default` + `RTL/Public/Register/Mobile-390/Default` | Right-aligned labels/inputs/buttons, links, error banners. |
| `RTL/Public/ContactFlow/Mobile-390/Appointment-Sheet` + `Appointment-Success` | Arabic sheet labels, date/time helper, success copy, buttons. |
| `RTL/Workspace/Overview/Desktop-1440/Default` + `Mobile-390/Drawer-Open` | Sidebar on right, drawer from right, Arabic nav labels, stat cards/tables mirrored. |
| `RTL/Admin/Users/Desktop-1440/Default` + `RTL/Admin/Properties/Mobile-390/CardRows` | Table columns mirrored, Arabic badges, row actions, LTR numbers isolated. |
| `RTL/Examples/Bidi-and-Icons` | Do/don't: price, phone, date, email isolation; mirrored vs non-mirrored icons; typography rules (no italics/tracking, line-height). |

Arabic frames use illustrative Modern Standard Arabic copy (see `INTERACTION-SPECIFICATIONS.md` section 16); final production copy requires native review. All numeric values/dates use Latin digits with `dir="ltr"`/`bdi` isolation where mixed with Arabic text. Use Noto Naskh Arabic (display) and IBM Plex Sans Arabic (UI), zero letter-spacing, no uppercase/italic.

---

## 5. Prototype flows and interactions to wire in Figma (page 09)

Use Figma prototype links between existing components; annotate proposed links so reviewers do not mistake them for live behavior.

1. **Public navigation:** header links (Accueil → Home, Biens → Search, Acheter/Louer → Search pretagged), logo → Home, login/join → auth frames; mobile hamburger → drawer open/close; search icon → search palette dialog.
2. **Search/filter:** Home search → Search results; Search filter change → `Filters-Applied`; active chip X → remove; reset → `Default`/`Empty`; mobile `Filtrer` → sheet → Apply → result state; sort/pagination links marked `[P]` (link to annotation, not fake data).
3. **Property discovery:** card click → Details; gallery thumb/main → lightbox; mobile carousel next/prev; favorite off/on (guest → login prompt; logged in → saved state + toast); contact → message modal → sending → success/error; appointment → modal → validation → success; agent card → contact/appointment.
4. **Auth:** login success → `/dashboard`; invalid → error frame; rate limit → rate-limited frame; register success → dashboard; duplicate email → error; logout → login; guest protected-action → login banner/callback.
5. **Dashboard navigation:** sidebar/rail/drawer links between Overview/Favorites/Appointments/Messages/Profile/Properties/Admin sections; active states; mobile drawer open/close; account menu; logout.
6. **Workspace actions:** favorite removal → empty state; appointment cancel confirm → cancelled state; agent confirm → confirmed state; property create/edit save → toast/list; delete confirm → list without row/toast; messages send → appended bubble/sending/error; profile save → saved state; admin property delete confirm; settings save.
7. **States:** each screen links its default/loading/empty/error states via annotation hotspots (Figma component states or adjacent frames); success/error toasts are separate frames/variants.

Interaction behavior, validation, keyboard and copy details are authoritative in `INTERACTION-SPECIFICATIONS.md`, `ACCESSIBILITY-RTL.md` and `DESIGN-SYSTEM.md`.

---

## 6. Accessibility & QA page (`10 — Accessibility & QA`) and Figma creation plan

### 6.1 QA page contents

- Contrast board: primary text, secondary text, primary/inverse buttons, badges, links, focus rings, dark-mode core pairs with computed ratios from `ACCESSIBILITY-RTL.md` (pass/fail labels).
- Focus board: default/hover/focus/active/disabled for Button, Input, Select, Tabs, Card links, FavoriteButton, gallery arrows, drawer/dialog close; show 2px ring + 2px offset on light, ink and dark surfaces.
- Target-size board: 44×44 touch targets, 24×24 AA floor, 8px spacing; mobile inputs 48px/16px font; sticky CTA safe area.
- Forms board: labels, helper, error, error summary, loading, rate limit; password show/hide; read-only email.
- Icon mirroring board: mirror arrows/chevrons/send/external-link/undo vs keep search/heart/calendar/clock/check/close/hamburger/settings/phone/mail.
- Bidi board: price `1 250 000 MAD`, surface `420 m²`, phone `+212 6 57 51 63 01`, date `22 décembre 2026`, email/URL isolation inside Arabic text; font/line-height rules.
- Review checklist snapshot and frame coverage matrix.

### 6.2 Practical Figma creation plan (after access is granted)

**Phase 0 — Setup (30 min):** create Figma Design file with name above; create pages 00–10; enable team library publishing; confirm fonts available: Fraunces, Inter, Noto Naskh Arabic, IBM Plex Sans Arabic (install locally or enable Google Fonts in Figma); import original assets (`logo/zkr.jpg`, `hero/background.jpg`, property images) as a reference page only — do not replace assets.

**Phase 1 — Variables & styles (1–2 h):** import or create variables from `tokens/zkr-estate.tokens.json`; create `ZKR / Color` Light/Dark modes with primitives + aliases, `ZKR / Spacing`, `ZKR / Radius`, optional `ZKR / Dimensions`; create text styles and effect styles; create grid styles; create documentation frames in `01 — Foundations` showing tokens with names/hex/contrast. Optional: export DTCG tokens from these tables and use `import-tokens-figma` (southleft skill) if Figma MCP is connected, or create manually; no untrusted scripts.

**Phase 2 — Components (1–2 days):** build Priority 1 primitives with auto layout and variants (variant properties per section 3); add `Lang=FR|AR` text considerations; build Priority 2 navigation/shell (auto layout, drawer/mobile variants); Priority 3 property/search/gallery; Priority 4 dialogs/feedback/data/messages. Bind all fills/strokes/padding/gap/radius to variables; add component descriptions with a11y/responsive/proposed notes; run a contrast/focus/target-size review (Figma plugins or `lint-design-figma`/`audit-accessibility-figma` if MCP connected).

**Phase 3 — Foundations page (1–2 h):** document token tables, typography specimens Latin/Arabic, grids, spacing/radii, image ratios, icon set, motion, data formatting examples, asset reference board.

**Phase 4 — Public desktop frames (2–3 days):** build page 03 in order: Header/Footer, Home, Search (default/applied/empty/loading/error), Details (default/lightbox/contact/appointment/success), Login/Register (states), Contact flow states, Agent profile [P] labeled. Use instances only; no detached primitives; add annotation strips and data/validation labels. Run auto-layout resize stress tests (long French titles, MAD amounts, Arabic strings).

**Phase 5 — Workspace frames (2–3 days):** build page 05–07 in order: shell (desktop/tablet/mobile), user pages, agent pages (table/list/form/confirm), admin pages (overview/users/properties/appointments/help + retained screens). Use DataTable component desktop/card-rows; AppointmentCard variants; ProfileForm; MessageThread. Confirm every existing feature in section 4 has a frame/state.

**Phase 6 — Responsive frames (2–3 days):** build 768/390/320 FR base variants for all 27 required screens and the mobile/tablet state frames listed in `M1.1-MOCKUP-BUILD-SPEC.md` section 3. Build 320px frames for every screen (not a mental check); follow section 5 of that spec for 320px rules. Include filter sheets, mobile sheets, drawer, card rows, form errors and sticky bars.

**Phase 7 — Arabic RTL frames (1–2 days):** duplicate key frames as RTL; switch auto-layout direction, text alignment and font styles; mirror directional icons; apply bidi isolation examples; check Arabic copy lengths; add RTL/bidi board. Keep FR source frames unchanged.

**Phase 8 — Prototype wiring (half day):** create page 09 flows/hotspots per section 5; name flows; verify keyboard focus annotations are shown as notes (Figma prototype does not fully simulate ARIA).

**Phase 9 — Accessibility QA (half day):** page 10 boards; run contrast checks against computed table; check every interactive component has focus/disabled/error states; verify target sizes; run southleft `lint-design-figma`/`audit-accessibility-figma` if Figma MCP is available; fix failures and record results.

**Phase 10 — Handoff (30 min):** publish library; copy Figma file URL and per-frame links into `FIGMA-MOCKUPS.md` (replace placeholder section 1 note); capture review screenshots for handoff; record any deviations from this spec in a changelog section; request owner approval before M2.

### 6.3 Tooling notes (official / reviewed)

- Official Figma MCP workflow: connect `https://mcp.figma.com/mcp` in a compatible client, then use Figma's `figma-generate-design` skill + `figma-use` for component-based frame creation; requires Figma account/fileKey and beta availability; review output before use (see `SKILLS-RESEARCH.md`).
- Community `southleft/skills-for-figma` (MIT) can import DTCG tokens, lint WCAG 2.2/design-system issues and audit accessibility inside Figma via MCP; not executed here because Figma is unavailable.
- Manual fallback: build with Figma variables/components/auto layout as above; use any trusted contrast plugin for spot checks, plus the computed table in `ACCESSIBILITY-RTL.md` as source of truth.
- Required review evidence before handoff: Figma URL (real), component page link, frame links per screen, contrast/focus/target-size results, list of any frames not yet built.

---

## 7. Coverage summary (design specification)

- Public: Home, Search/results, Property details, Agent/agency profile [P], Login, Registration, Contact/Appointment flow — covered with desktop + priority tablet/mobile frames and states.
- User: Overview, Favorites, Appointments, Messages, Profile settings — covered.
- Agent: Overview, My Properties, Create/Edit property, Appointments management, Messages, Profile settings — covered.
- Admin: Overview, User management, Property management, Appointment management, Help/Support management + retained existing Agents, Messages, Analytics, Settings — covered.
- Responsive: 1440/768/390/320 planned for all required screens; priority Home/Search/Details/Contact/Appointment/Dashboard navigation fully specified. 320px frame rules are in `M1.1-MOCKUP-BUILD-SPEC.md` section 5 and reflow rules for 320–1440 in `RESPONSIVE-SPECIFICATIONS.md`.
- Interaction: navigation, search/filter, gallery, favorites, forms validation, appointment flow, dashboard navigation, loading/empty/error states — specified in `INTERACTION-SPECIFICATIONS.md` and mapped to prototype wiring.
- Accessibility/RTL: WCAG 2.2 AA with computed contrast, keyboard/focus/target rules, FR/AR bidi and RTL frames — specified in `ACCESSIBILITY-RTL.md` and RTL frame list above.
- Honest Figma status (updated M1.1): the Figma connector is connected, but it has no tool to create a file or write canvas nodes; no file/URL exists yet. This document plus `M1.1-MOCKUP-BUILD-SPEC.md`, `MOCKUP-CONTENT-DECK.md` and `tokens/zkr-estate.tokens.json` are the complete build specification and creation plan. M1.1 is not complete until real Figma frames exist and are approved.
