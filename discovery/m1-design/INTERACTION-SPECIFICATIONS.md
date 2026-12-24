# ZKR Estate — M1 Interaction Specifications

Date: 2026-12-22
Scope: behavioral specification for Figma prototyping and M2 implementation. No runtime code is changed in M1.

Legend: `[E]` works with existing API/schema; `[U]` UI enhancement using existing API/data; `[P]` proposed — needs backend/schema/route work later (marked in roadmap).

---

## 1. Global principles

- Every interactive control has default, hover, focus-visible, active and disabled/loading logic where applicable.
- Actions are explicit and named with verbs; the action name is reused in the confirmation ("Enregistrer" → "Modifications enregistrées"; "Demander une visite" → "Demande envoyée").
- Preserve user input on validation/server errors; never clear a form silently.
- Feedback appears close to the action (inline errors/banners) or as a toast for global confirmations; no silent failures.
- Motion: 120–240ms, only for state feedback; respect `prefers-reduced-motion` (instant/opacity only); no scroll-triggered animation, auto-carousels or pulsing elements.
- Loading: buttons show spinner + busy state; full regions use layout skeletons after a short threshold (~150ms) to avoid flicker; never block the page with a full-screen spinner for small updates.
- No native `confirm()`/`alert()`; use the ConfirmDialog component.
- All destructive actions require confirmation and are disabled while pending.
- Existing security behavior from M0 (auth, roles, CSRF, rate limits, safe selects, URL validation) is preserved in every interaction.

---

## 2. Navigation behavior

### 2.1 Public header

- Static at top; becomes sticky with a bottom hairline after scrolling past hero start. No auto-hide. Height 72/68/64.
- Links: `Accueil` (`/`), `Biens` (`/properties`), `Acheter` (`/properties?status=FOR_SALE`), `Louer` (`/properties?status=FOR_RENT`). Active link determined by pathname + status query gets `aria-current="page"`.
- Logo + wordmark links to `/`; accessible name "ZKR Estate — Accueil".
- Guest: `Connexion` → `/login`; `Créer un compte` → `/register`. Authenticated: avatar menu with name/role header, `Tableau de bord`, `Profil`, `Favoris`, `Se déconnecter`.
- Clicking a protected action while guest (favorite/message/appointment) redirects to `/login?callbackUrl=<relative current path>`; callback is validated to be relative (existing behavior). After login, return to the property/result page; show a dismissible info toast "Connectez-vous pour continuer" only when arriving from such a redirect (optional [U]).
- Logout: calls existing NextAuth sign-out, clears session cookie, redirects to `/login` (or home) and closes menu; show no error unless network fails; keep it simple.
- Theme toggle: switches light/dark/system preference (existing provider), persists across pages, no flash (existing ThemeScript); label changes with state.
- Language switch [P]: `FR | AR` control in header and mobile drawer/footer; switching changes locale prefix/route and preserves path; sets `lang`/`dir`; focus remains on switch after navigation; no layout shift.

### 2.2 Global search palette (existing, refined)

- Trigger: search icon/button in header or `Ctrl/Cmd+K`; opens modal search dialog with input focused.
- Input has visible label (or SR label) "Rechercher un bien"; typing does not search until Enter in V1 (existing behavior; live suggestions are [P] because no search API endpoint exists).
- Enter navigates to `/properties?q=<encoded query>`; if query empty, navigates to `/properties`.
- Escape closes and returns focus to trigger; focus trap; background scroll lock; `role="dialog" aria-modal="true"`; no fake recent searches (not stored) — helper text "Appuyez sur Entrée pour rechercher dans tous les biens".
- Inside results page, the `q` value appears as text in the result summary/active chip and can be cleared; search panel field for `q` is optional [U].

### 2.3 Mobile drawer

- Hamburger button 44×44 labeled "Ouvrir le menu" opens drawer from inline-start (directional; in RTL from right), width min(320px, 88vw), 180ms slide; scrim fades; body scroll locked.
- Contains close button ("Fermer le menu"), logo, navigation links with active state, auth actions/account links, theme and language [P].
- Focus moves to close button or first link; trapped inside; Escape and scrim click close; closing returns focus to hamburger; navigating closes and page changes. Drawer is not a second always-visible navbar alongside a FAB (existing floating FAB removed in workspace).

### 2.4 Workspace navigation

- Desktop fixed ink sidebar 248px with grouped links per role; tablet 80px icon rail (icon + short label, accessible name, tooltip optional); mobile top bar + `Menu` button opening drawer; close on route change/Escape/scrim; focus trap; return focus.
- Active route highlighted with solid indicator + `aria-current="page"`; admin section only rendered for ADMIN (proxy/layout guards remain authoritative).
- Sidebar/rail displays account card with real name/role and logout; logout as above.
- Skip link "Aller au contenu" first focusable on workspace pages; route change focuses `<main>`/h1.
- No animated page transitions beyond a subtle content fade (120ms, disabled by reduced motion); no layout jump between pages.

---

## 3. Search and filters behavior

### 3.1 Source of truth and URL state

- URL query params are the source of truth for search: `city`, `status` (`FOR_SALE`/`FOR_RENT`), `type`, `bedrooms`, `bathrooms`, `minPrice`, `maxPrice`, `q`, plus future `neighborhood`, `minArea`, `condition`, `amenities`, `sort`, `page` [P].
- On `/properties` load, controls initialize from URL params (M3 fix — existing server reads params for query but UI controls currently do not repopulate from them [U]).
- Submitting the search form builds a clean query string (omit empty values) and navigates to `/properties?...` using `router.push` or replace for filter changes when appropriate; browser Back/Forward restores previous filters/results.
- Home hero search: submits to `/properties` with chosen params, preserving no unrelated params. Buy/Rent links in nav/header set `status`.
- Changing a filter resets pagination to page 1 [P]. Scroll to results heading on submit (not on every filter tick if using apply button).

### 3.2 Filter panel (desktop) and sheet (mobile/tablet)

- Groups: Transaction (segmented or radio), Type (select), Ville (input/select), Budget min/max (number inputs with MAD suffix), Chambres (min select), Salles de bain (min select). Future `Plus de filtres` group [P]: Quartier, Surface min, État, Aménités, Type de vendeur.
- Desktop: sticky sidebar; changes apply on submit/change:
  - Segmented transaction/radio/select changes apply immediately and update URL.
  - Price inputs apply on `Entrée`, on blur if valid, or via "Appliquer" button; show inline error if min > max or negative ("Le prix minimum ne peut pas dépasser le prix maximum."); do not navigate with invalid range.
  - "Réinitialiser" clears all filters and `q`, navigates to `/properties`; if already empty, disabled or quiet.
  - Active filter chips appear above results with readable labels ("Casablanca", "À louer", "Villa", "2+ chambres", "≤ 2 000 000 MAD", "Recherche : « vue mer »"), each with an X button removing that criterion (price range chip removes both min/max or each separately — remove whole budget range for clarity). Chips update URL immediately.
- Mobile/tablet: `Filtrer (n)` button opens drawer/full-screen sheet; fields stacked (tablet may use 2 columns); footer sticky with `Réinitialiser` (ghost/secondary) and `Appliquer` (primary, full-width on mobile). Applying closes sheet, updates URL, moves focus to results summary. Active count `n` reflects number of active criteria. Escape/scrim closes without applying changes made inside the sheet (draft state inside sheet; confirm if complex? Simple: sheet edits are local until Apply; closing discards; reset inside sheet clears local selection and applies on Apply). Sort [P] stays outside sheet in results toolbar.
- Loading: results area shows skeleton cards (or dim with busy state) during navigation; result count announces "9 biens trouvés" in a polite live region. Empty results state includes "Réinitialiser les filtres"; DB error state includes "Réessayer" (re-run query) and keeps filters.
- Server limits: existing API returns all matching properties; pagination/sort UI marked [P] until API supports them. Do not show fake page numbers working without backend; in Figma frames where Pagination/Sort appear, annotate `[P] M3`.

### 3.3 Text search and cities

- `q` searches title, city, type, description on server (existing). `ville` uses case-insensitive contains on `city`; help users with a datalist of known Moroccan cities (Casablanca, Rabat, Marrakech, Tanger, Agadir, Fès, Meknès, Oujda, Kénitra, Tétouan) without blocking free text [U].
- No map view, drawing or saved-search UI in V1; all marked [P].

---

## 4. Property gallery behavior

- Initial state shows first image (existing data `images[]`); if images missing/empty, show fallback block with home icon and "Photos indisponibles" (no broken image).
- Desktop grid: main 16:10 image + up to 4 thumbnails (1:1) in a 2×2 grid beside/below; if >5 images, last thumbnail has overlay "+{N} photos" (text contrast on dark scrim). Thumbnail click updates main image; main image click opens lightbox at current index; each thumb is a button with accessible label "Afficher la photo X sur N"; current thumb has selected state (`aria-current="true"` or `aria-pressed`).
- Mobile carousel: 4:3/16:10 swipeable images with prev/next 44px icon buttons, counter `1 / N` in a solid badge (2px radius), optional dot indicators (not sole control); swipe threshold ~40px, keyboard buttons always available; no auto-play. Counter updates and announces "Photo X sur N" via polite live region.
- Lightbox: opens on click/Enter; full-screen scrim ink 92%, image centered with max 90dvh, close button, prev/next buttons, counter, caption/alt visible below if useful; keyboard Left/Right/Home/End navigate, Escape closes, Tab trapped; background inert; closing returns focus to the element that opened it; closing lightbox returns to current image index on page. In RTL, arrow icons/placement mirror while previous/next still follow list order.
- Preload next/previous image; image loading shows skeleton/placeholder; error shows fallback icon and keeps controls; no download/original link (not needed).
- `images` data currently stores URLs (local or image.unsplash.com); no upload in V1 (upload is [P] M5/M6).

---

## 5. Favorite interactions

- Entry points: PropertyCard heart (must be a real button outside the link — M2 fix [U]), detail page favorite button (`Ajouter aux favoris` / `Retirer des favoris`), dashboard Favorites page (remove).
- Guest: click redirects to `/login?callbackUrl=<path+query>`; if using a button onClick, `router.push('/login?callbackUrl=...')`; show info banner/toast on login page if redirected for favorite [U].
- Authenticated:
  1. Click toggles optimistic visual state immediately (heart fill/spinner; `aria-pressed` updates only after settled response? Prefer update optimistically and roll back on error; set `aria-busy` while pending; prevent double-click).
  2. Call existing `POST /api/favorites` `{ propertyId }` (target existence checked server-side; returns `{ favorited: boolean }`).
  3. Success: keep new state across all instances of that property on the page (e.g., detail button + related cards), show toast "Ajouté aux favoris" / "Retiré des favoris"; on favorites page, removing a card happens after success with toast + optional "Annuler" action [P enhancement] that re-adds; if undo not implemented in M2, just remove and allow re-adding via browse.
  4. Error (401 session expired, 404 property deleted, 429/500/network): roll back visual state, show error toast/inline "Impossible de mettre à jour les favoris. Réessayez."; focus stays on button; no unhandled rejection.
- Accessibility: `aria-pressed` true/false, dynamic accessible name includes property title, icon decorative; 44×44 target; heart button has a solid white/chalk circle or square backing for contrast over photos; focus ring visible; no color-only indication (filled vs outline shape + label/state).
- Empty Favorites page: EmptyState "Aucun favori pour le moment." + primary "Explorer les biens" → `/properties`. Loading skeleton cards; error state with retry.

---

## 6. Form validation and feedback

### 6.1 Global form behavior

- Validate with shared Zod schemas on client and server (Zod 4 existing); client also enforces field constraints; server remains authoritative (unknown keys stripped; e.g., `role` stripped from registration).
- Timing: validate on blur and on submit; after first submit, re-validate on change to clear fixed errors; do not show errors while first typing a field.
- On submit failure: focus moves to error summary at top of form (links to fields) and first invalid field; field error below input with icon + message; `aria-invalid="true"`; `aria-describedby` points to helper/error IDs.
- Keep all entered values on error; disable submit while pending with spinner + label; re-enable on error; prevent double submit.
- Server error: map known messages (400 validation message, 401 session expired, 404 target missing, 409 email exists, 429 rate limit with retry-after, 500 generic) to UI; preserve values; never show raw stack/SQL details.
- Success: toast or inline confirmation + navigate/refresh as appropriate; clear password fields on success only.
- Password fields: type=password with show/hide toggle (labeled), `autocomplete` current-password/new-password, no paste blocking, no strength meter requirement (min 6 chars current); error message states min 6 characters.
- Mobile: inputs 16px font, 48px height; scroll focused field into view above keyboard; error summary not obscured by sticky bars.

### 6.2 Validation rules mapped to existing schemas (`src/lib/validations.ts`)

| Form | Field | Rule / message (FR) |
|---|---|---|
| Login | email | Adresse email valide requise ("Adresse email invalide") |
| Login | password | Requis ("Le mot de passe est requis"); error "Email ou mot de passe incorrect" (generic) |
| Register | name | 2+ caractères ("Le nom doit contenir au moins 2 caractères") |
| Register | email | Email valide + unique serveur ("Cette adresse email est déjà utilisée" — 409) |
| Register | password | 6+ caractères ("Le mot de passe doit contenir au moins 6 caractères") |
| Register | role | Not exposed; server forces USER [E, M0] |
| Profile | name | 2+ caractères |
| Profile | phone | Max 30 caractères, optional ("+212 6 57 51 63 01") |
| Profile | avatar | Empty or local path/`https://images.unsplash.com` URL; otherwise "L'image doit être un chemin local ou une URL HTTPS d'un hébergeur autorisé" |
| Property | title | 5+ caractères |
| Property | description | 20+ caractères (counter) |
| Property | price | Number > 0 (MAD) |
| Property | city | 2+ caractères |
| Property | type | 2+ caractères (select list; future enum [P]) |
| Property | bedrooms/bathrooms/area | Integers ≥ 0; area in m² |
| Property | images | At least one URL; comma/newline list; each local path (`/properties/...`) or allowed HTTPS host; error lists offending item or general rule |
| Property | status | `FOR_SALE`, `FOR_RENT`, `SOLD`, `RENTED` |
| Message | content | 1–2000 caractères (counter), receiver exists (404 server) |
| Appointment | date | Valid date/time; UI enforces future date [U] (API validates parse only today); server error 400 on invalid |
| Appointment | notes | Optional, max 1000 caractères |
| Admin settings | siteName | 2+ caractères |
| Admin settings | supportEmail | Valid email |
| Admin settings | maintenanceMode | Boolean toggle; copy must not claim enforcement (not enforced in app today; future task) |

### 6.3 Auth and rate-limit errors

- Login invalid: inline banner "Email ou mot de passe incorrect." (same for unknown email/bad password); keep email, clear password? Keep email, clear password field is common; focus password or banner; announce alert.
- Rate limit: API returns 429 with `Retry-After` seconds. Show banner "Trop de tentatives. Réessayez dans {n} minutes." (or exact minutes/seconds rounded) and keep form usable after window; countdown optional; never pretend success. Login UI maps Auth.js `rate_limited` error to this message; registration/message/appointment show their own rate-limit messages.
- Network error: banner "Problème de connexion. Vérifiez votre réseau puis réessayez."; retry re-submits.
- Session expiry during action: redirect to login with callbackUrl and message "Votre session a expiré. Reconnectez-vous pour continuer."; preserve nothing sensitive.

---

## 7. Authentication flows

- **Login** (`/login`): already-authenticated users are redirected to `/dashboard` by proxy (existing). Form fields Email, Password, primary "Se connecter"; link "Créer un compte"; safe relative callbackUrl only (reject `//`, absolute URLs → `/dashboard`). On success navigate to callbackUrl and refresh session; loading state; rate-limit/invalid/network errors as above.
- **Registration** (`/register`): Full name, Email, Password, primary "Créer un compte"; link "Se connecter". Flow: `POST /api/users` (rate-limited per IP; always USER) → if 201, attempt sign-in with same credentials → redirect `/dashboard`; if sign-in fails after creation, show "Compte créé. Connectez-vous pour continuer." and navigate to `/login` (existing behavior). Duplicate email 409 banner; validation errors inline; no role selector; no forgotten-password link (not implemented — future task).
- **Logout**: menu action clears session via Auth.js sign-out, redirects to `/login`; no confirmation needed; disabled while pending.
- **Session-expired UI**: protected API 401 triggers redirect to login with return path; no infinite loops (if already on login, show banner).
- **Existing demo credentials** are documented for local dev only; not shown in production UI (never display demo passwords on login page). Login visual may include a quiet note in dev-only builds; not in mockups.

---

## 8. Contact and appointment flows

### 8.1 Contact agent (message) flow

Entry: property details AgentCard "Contacter" (secondary) or mobile contact sheet.

1. Guest → `/login?callbackUrl=/properties/{id}`; after login return to property (existing). Show helper "Connectez-vous pour envoyer un message."
2. Logged-in → modal (desktop 560px) or full-screen sheet (mobile) with property summary (thumbnail, title, city, price), recipient row (agent avatar/name), textarea "Votre message" (placeholder "Bonjour, je suis intéressé par ce bien…", max 2000, counter), primary "Envoyer le message", secondary "Annuler"/close.
3. Submit → button loading "Envoi…"; `POST /api/messages` `{ content, receiverId: agent.id }` (rate-limited 30/5min per user). Disable closing? Allow close but keep request state; simpler: disable actions while pending.
4. Success 201 → close modal + toast "Message envoyé" (or inline success state with "Voir mes messages" link if keeping modal); message appears in dashboard conversation; no automatic page navigation.
5. Errors: 400 validation inline (empty/too long), 401 login redirect, 404 "Destinataire introuvable", 429 "Trop de messages. Réessayez dans {n} minutes.", 500/network banner "Le message n'a pas pu être envoyé. Réessayez."; keep typed text; allow retry.

### 8.2 Appointment (visit request) flow

Entry: AgentCard "Demander une visite" primary on desktop rail; mobile sticky bottom CTA primary.

1. Guest → login redirect as above; after return, user reopens appointment sheet.
2. Logged-in → modal/sheet: property summary; field "Date et heure de la visite" (`datetime-local` with label and helper "Heure de Casablanca (GMT+1)"), min now/future validation [U], notes optional textarea max 1000, actions "Annuler" + "Demander une visite" (primary loading "Envoi…").
3. Submit → `POST /api/appointments` `{ date, notes, propertyId }` (rate-limited 10/hour per user; validates property exists; userId from session). Date serialized ISO from local input; UI shows local Casablanca time.
4. Success 201 → replace form with confirmation state: success icon, title "Demande de visite envoyée", summary (property title, date/time localized, status badge "En attente"), explanatory text "L'agent confirmera ou annulera votre demande. Suivez-la dans vos rendez-vous.", actions "Voir mes rendez-vous" (primary → `/dashboard/appointments`) and "Fermer" (secondary); optionally toast on close.
5. Errors: 400 invalid date ("Choisissez une date et une heure valides."), 401 login redirect, 404 property not found ("Ce bien n'est plus disponible."), 429 "Trop de demandes de visite. Réessayez plus tard.", 500/network retry banner; keep values.
6. Management: user sees request in `/dashboard/appointments`; can cancel own appointment (API already allows CANCELLED; UI wiring in M4) after confirmation "Annuler ce rendez-vous ?" with keep/confirm; agent owning property confirms or cancels (existing action, status rules enforced server-side; UI hides invalid actions); admin any status; status change button loading, success toast "Rendez-vous confirmé/annulé", error rollback/refresh; no reschedule (cancel + new request); no email/push notifications (future task).
7. No "payment", "deposit", "calendar sync" or "video visit" features in V1; not shown.

---

## 9. Property management (agent/admin) flows

- **List**: loads own properties for AGENT (existing `/dashboard/properties` fetches by `agentId` after M0; API returns all if no filter — UI keeps `agentId` filter); status filter and local search [U] filter client-side on loaded rows; empty state CTA "Ajouter un bien"; loading skeleton rows/cards; error state with retry.
- **Create**: opens modal/sheet blank; primary "Ajouter un bien"; validation per table above; submit `POST /api/properties` (requires AGENT or ADMIN); success closes + toast "Bien ajouté" + refresh/reload list; server error keeps values.
- **Edit**: prefilled from selected row (all fields correctly filled after M0; includes description, type, bathrooms, area, images, status, price, city, bedrooms); primary "Enregistrer"; `PATCH /api/properties/[id]` (owner/admin via `canManageProperty`); success toast "Modifications enregistrées" + refresh; 403/404 errors shown in dialog; if property deleted meanwhile (404), show message and refresh list.
- **Delete**: opens ConfirmDialog with property title; copy "Ce bien sera supprimé définitivement avec ses photos associées. Cette action est irréversible."; buttons "Conserver" (secondary) and "Supprimer le bien" (destructive, loading "Suppression…"); `DELETE /api/properties/[id]`; success removes row + toast "Bien supprimé"; error keeps dialog open and shows banner; no undo (deletion is permanent; related favorites/appointments are cascade-deleted by schema — warn clearly).
- **Images field [U]**: helper text and allowed-host validation; preview thumbnails for each URL; invalid URL shows inline error; uploads are [P] not shown as active control.
- **Featured/admin fields**: not editable in current UI/API (featured not accepted by property API; no verification field) — omit; mark [P].

---

## 10. Messages flow

- **Desktop**: conversation list derived from messages where current user is sender or receiver, grouped by other participant; sorted by latest message; row shows avatar initials, name, last message excerpt (1 line, ellipsis), time (localized), optional unread dot [P data] not shown in V1. Selecting a conversation loads thread (or uses already-fetched messages); active row highlighted; thread header shows other participant name + role; messages ordered oldest→newest; bubbles aligned start (other) and end (self) with sender name/timestamp visible; date separators optional (localized day).
- **Compose/reply**: textarea label "Votre message" (placeholder optional), max 2000 counter, send button (icon + text on desktop, icon-only 44px labeled on mobile); Enter sends, Shift+Enter newline (IME-safe); empty/whitespace disabled; pending state spinner, input disabled or preserved; `POST /api/messages` with receiverId = other participant; success appends message + clears input + scrolls to bottom; error keeps draft and shows inline banner/toast with retry; 429 shows wait message.
- **Mobile**: list full-screen; row tap opens thread full-screen with back button ("Retour aux messages") returning to list preserving scroll; composer sticky bottom with safe area and `dvh`; keyboard doesn't cover input.
- **Empty states**: no conversations → EmptyState "Aucune conversation pour le moment." + "Explorer les biens"; no thread selected → "Sélectionnez une conversation pour lire et répondre."; new user with zero messages sees empty list; loading skeleton rows; fetch error with retry.
- **Admin Messages**: `/admin/messages` read-only oversight of all messages (`scope=all`); banner "Vue de supervision — lecture seule"; no composer; sender/receiver names and roles shown; empty/loading/error states. Replying as admin is not supported.
- **Unread/read**: `Message.read` column exists but API/UI do not update/read it; no fake unread counts; mark as [P] M4/M5.

---

## 11. Appointments management flow

- Fetch `GET /api/appointments` (scope: user own, agent own properties, admin all — M0 behavior). Group tabs: `À venir` (date ≥ now and status PENDING/CONFIRMED), `Passées` (date < now or status CANCELLED? define: past by date; cancelled grouped in "Toutes"/maybe a separate filter? Simpler tabs: `À venir` = date ≥ now & not cancelled; `Passées` = date < now or cancelled; `Toutes` = all. Document clearly in UI; counts computed client-side). Selected tab updates visible list without page navigation; optional URL param? Not required; tabs keyboard accessible with roving focus.
- Card contents: property thumb/title (link to property), date/time localized (`Africa/Casablanca`), status badge, requester/agent name (role-dependent), notes (preserve line breaks, clamp with expand if long), actions:
  - USER: `Annuler` only (own; status PENDING/CONFIRMED; confirm dialog; API allows CANCELLED; UI wiring [U]).
  - AGENT owning property: `Confirmer` (primary sm) when PENDING; `Annuler` when PENDING or CONFIRMED; status updates via `PATCH /api/appointments` `{ id, status }`; server enforces role rules (M0).
  - ADMIN: any status change allowed; show actions appropriately.
- Update behavior: action button loading, disable other actions for that card, optimistic or refetch; success toast "Rendez-vous confirmé." / "Rendez-vous annulé."; error toast/banner with reason (403/404/500); if 404 appointment gone, refresh list.
- Empty states per tab: "Aucun rendez-vous à venir." + CTA "Explorer les biens" / "Voir les biens"; errors with retry; loading skeleton rows; mobile cards stacked; no fake calendar availability (agent availability slots not modeled; user picks date/time via datetime input).

---

## 12. Profile settings flow

- Load profile via `GET /api/users/[id]` after session check (existing after M0.2); fields Name, Phone, Avatar URL with live preview (allowed hosts helper), read-only Email; save primary "Enregistrer les modifications"; loading skeleton; if fetch fails, error banner + retry.
- Save: `PATCH /api/users/[id]` `{ name, phone, avatar }` (own profile or admin; M0 safe); validation per schema; success inline + toast "Profil mis à jour"; note helper "Votre nom et votre photo apparaîtront après votre prochaine connexion dans l'en-tête (amélioration prévue)." (actual JWT refresh limitation) or neutral copy; no email edit, no password change, no avatar upload — future tasks explicitly listed in roadmap, not shown as working.
- Logout from profile/account card; unchanged.

---

## 13. Admin management flows

- **Overview**: read-only real metrics; links/cards navigate to management sections; charts use real 30-day data with accessible summary/table alternative; loading skeleton cards/charts; error state per panel or page with retry.
- **Users**: search filters loaded list client-side by name/email (existing), role filter select; reset; read-only rows (no edit/delete controls because not supported); role change/suspend [P] documented future; empty "Aucun utilisateur trouvé."; error/retry.
- **Properties**: search/sort/status filter client-side on loaded list (existing; sort options include recent/price); delete via ConfirmDialog (same as agent) — after delete, remove row + toast + optionally refresh; link "Voir" opens public detail page in new tab? Use normal link `/properties/[id]`; no edit/feature toggle in current UI [P].
- **Appointments**: as section 11 admin scope all.
- **Help & Support**: read-only FAQ (accordion: 44px trigger, `aria-expanded`, content) + support card showing `SiteSettings.supportEmail` (from GET settings existing) with mailto link and link to `/admin/settings`; no editing help, no tickets [P]; loading/error for settings fetch.
- **Settings**: form siteName, supportEmail, maintenanceMode toggle; save via existing API; validation + toast; note "Le mode maintenance n'est pas encore appliqué aux visiteurs." if not enforced (truthful helper; existing UI claims it shows notice but discovery says never enforced — correct the copy and document future enforcement).
- **Agents**: read-only list of agents with listing counts (existing); link to public profile only when [P] route exists — in V1 no link if not implemented; no "verify" action [P].
- **Analytics**: real counts 30d signups/listings, property status breakdown, top cities; charts + accessible numeric summaries; loading/empty/error; no fake KPI trend.
- **Messages**: read-only oversight as section 10.

---

## 14. Feedback catalog (loading / empty / error)

| Screen / region | Loading | Empty | Error |
|---|---|---|---|
| Home featured | Skeleton 3 cards | Hide section or show "Aucun bien en vedette pour le moment." with link to all (do not fake stats) | Section fallback text + "Voir tous les biens" (home remains usable) |
| Search results | Skeleton card grid (9) + busy status | "Aucun bien ne correspond à votre recherche." + Réinitialiser | "Impossible de charger les biens." + Réessayer (keep filters) |
| Property details | Route loading skeleton (breadcrumb, gallery block, title lines, sidebar) | N/A | 404 "Bien introuvable" + search CTA; DB error retry; sold/rented still shown with status |
| Login | Button spinner "Connexion…" | N/A | Invalid credentials banner; rate-limit banner; network banner |
| Register | Button spinner "Création…" | N/A | Field errors + summary; duplicate email; rate limit; sign-in failure fallback |
| Contact/appointment | Button spinner "Envoi…" | N/A | Inline modal banner; 429 wait; 404 property gone; retry keeps values |
| User/Agent/Admin overview | Stat/chart/activity skeletons | Panels show empty summaries ("Aucune activité récente.") | Panel/page error with retry; navigation still usable |
| Favorites | Skeleton card grid | EmptyState + Explorer | ErrorState + Réessayer |
| Appointments | Skeleton rows | Per-tab EmptyState | ErrorState + Réessayer; action errors via toast/dialog banner |
| Messages | Skeleton list/thread | List/thread empty states | Load error retry; send error keeps draft + banner/toast |
| Profile | Form skeleton | N/A (always existing user) | Load error retry; save error banner keeps values |
| My Properties | Skeleton table/cards | EmptyState + Ajouter un bien | Load error retry; delete error in ConfirmDialog |
| Admin tables | Skeleton rows/cards | Filter-aware empty state | Error + retry; action errors toast/dialog |
| Admin help/settings | Skeleton cards/form | Help FAQ always has content; settings defaults exist | Settings fetch error retry; save error banner |

---

## 15. Interaction dependency matrix (existing vs proposed)

| Interaction / UI element | Status | Backend/schema/route change needed |
|---|---|---|
| Login, register, logout, email/password validation, rate-limit messages | [E] existing API; UI polish [U] | None (M2 copy/i18n) |
| Search by city/status/type/bedrooms/bathrooms/min-max price/q via URL | Params [E]; controls repopulate from URL [U] | None (M3 wiring) |
| Filter chips, mobile filter sheet, reset, result count | [U] | None (M3) |
| Sort and pagination controls | [P] | Add sort/page params + pagination to `/api/properties`; maybe count query (M3) |
| Quartier, surface min, condition, amenities filters; property type enum | [P] | Prisma schema fields/enum + migrations + seed + validation + API (M6/M3) |
| Property gallery lightbox, carousel, keyboard | [U] | None (existing `images[]`); M4/M2 |
| Favorite toggle on cards/details, optimistic/toast/undo | API [E]; UI wiring [U] | Undo is pure UI; none |
| Message send/reply, conversation list | [E] API; UI polish [U] | None; read/unread status [P] needs API update |
| Appointment request + confirmation, agent confirm/cancel, user cancel UI | API [E]; user cancel UI [U] | Future-date UI validation [U]; no new endpoint |
| Public agent/agency profile, agency/owner model, verification badge | [P] | Routes `/agents/[id]`, `/agencies/[slug]`; schema Agency/verification/owner; moderation workflow; API (M5/M6) |
| WhatsApp contact, phone display | Phone field [E]; WhatsApp link [P] | Per-agent WhatsApp handling/consent, link formatting; map not present [P] |
| Unread message count, notifications, saved-search alerts | [P] | API read state/notification tables; email provider if added (M5/M6) |
| Editable help/tickets, role management/suspend, maintenance enforcement, featured/verification admin actions | [P] | Admin APIs/schema + audit (M5) |
| Password reset, email verification, photo uploads, map search, comparison, seasonal rent, English locale | [P] | Out of M1/M2/M3 baseline; evaluate M6+ (new services) |

---

## 16. Representative copy (French / Arabic)

Used for Figma mockups; final copy requires native review, and Arabic is illustrative for RTL layout.

| Key | French (default) | Arabic (RTL illustration) |
|---|---|---|
| Nav | Accueil · Biens · Acheter · Louer | الرئيسية · العقارات · للبيع · للإيجار |
| Search CTA | Rechercher | ابحث |
| Results count | 9 biens trouvés | تم العثور على 9 عقارات |
| Transaction | Acheter / Louer | شراء / كراء |
| Filters | Filtrer · Réinitialiser · Plus de filtres | تصفية · إعادة تعيين · المزيد من الخيارات |
| Property facts | 4 chambres · 3 salles de bain · 420 m² | 4 غرف · 3 حمامات · 420 م² |
| Price | 1 250 000 MAD / 12 500 MAD/mois | 1 250 000 MAD / 12 500 MAD/شهر |
| Badges | À vendre · À louer · Vendu · Loué · En attente · Confirmé · Annulé | للبيع · للإيجار · مُباع · مُكترى · قيد الانتظار · مؤكد · ملغى |
| Contact | Contacter · Demander une visite · Envoyer le message | تواصل · طلب زيارة · إرسال الرسالة |
| Booking success | Demande de visite envoyée | تم إرسال طلب الزيارة |
| Favorites | Ajouter aux favoris · Retirer des favoris · Aucun favori pour le moment. | إضافة إلى المفضلة · إزالة من المفضلة · لا توجد مفضلات حالياً. |
| Dashboard | Vue d'ensemble · Profil · Favoris · Messages · Rendez-vous · Mes biens | نظرة عامة · الملف الشخصي · المفضلة · الرسائل · المواعيد · عقاراتي |
| Admin | Utilisateurs · Biens · Agents · Statistiques · Paramètres · Aide et support | المستخدمون · العقارات · الوكلاء · الإحصائيات · الإعدادات · المساعدة والدعم |
| Errors | Email ou mot de passe incorrect. · Impossible de charger les biens. Réessayez. | البريد الإلكتروني أو كلمة المرور غير صحيحة. · تعذر تحميل العقارات. حاول مرة أخرى. |
| Empty | Aucun bien ne correspond à votre recherche. | لا يوجد عقار يطابق بحثك. |

No code or runtime behavior was changed by these specifications.
