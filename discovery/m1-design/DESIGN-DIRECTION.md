# ZKR Estate — M1 Design Direction

Date: 2026-12-22
Status: Design proposal for review — no frontend implementation in M1.

---

## 1. Concept: "Atlantique Editorial"

**A Moroccan real-estate atelier in the form of an architectural folio.**

ZKR Estate is designed as a calm, photo-led property catalogue from Atlantic Morocco: deep marine ink, cool chalk-white pages, terracotta used as a signal rather than wallpaper, and a restrained zellige-teal echo of the existing logo.

The product should feel like a well-made architectural monograph or a trusted agency's private portfolio — precise, warm in its words, quiet in its controls, and confident enough not to decorate every surface.

### Why this direction

- **Grounded in the real subject.** Morocco's Atlantic cities (Casablanca, Rabat, Tangier, Agadir) and modern/Mauresque architecture give a natural palette: deep sea/ink, chalk/limestone, terracotta earth, teal light. The existing logo already carries a nearly black tile with white and cyan-green light; the existing app already uses Fraunces + Inter and terracotta/navy tokens.
- **Not the default AI look.** Research (Anthropic's `frontend-design` skill) flags warm-cream `#F4F1EA` + high-contrast serif + terracotta `#D97757` as a current generic AI pattern. We keep ZKR's existing terracotta identity, but use a **cool chalk** ground (`#F7F7F3`, not yellow cream), a **deep Atlantic ink** (`#102A2E`), and **zellige teal** (`#0E766E`) as the digital/focus echo of the logo. Terracotta is limited to primary actions, price emphasis and sale signals.
- **Useful, not theatrical.** No glass, no blur blobs, no glow, no gradient text, no pulsing badges, no giant empty hero. Typography and photography do the expressive work; structure comes from grids, hairlines and honest data.
- **Preserves existing work.** Logo, hero imagery, property photography, Fraunces/Inter, lucide-react, existing routes, roles, and existing light/dark theme support remain. Nothing is replaced for convenience.

### Design pillars

1. **Photography first.** A listing is sold by its image and its facts. UI chrome stays quiet; photos are shown at consistent ratios, never buried under glass or gradient overlays.
2. **Trust through facts.** No invented `10K+`, `8K+`, `500+`, `98%`, no hard-coded "Verified Agent", no fake trends. Show real counts, real statuses, clear prices in MAD, and honest labels ("Agent", "Administrateur", or proposed "Propriétaire vérifié" only when moderation exists).
3. **Editorial hierarchy.** Fraunces display titles and prices/facts organized like a catalogue; generous white space, hairline rules, asymmetric photo/text compositions, low radii, single-layer borders.
4. **Local by design.** French-first copy; Arabic RTL readiness in layout, typography and numbers; MAD/DH pricing; m²; Moroccan cities and future quartiers; sale and rental journeys distinct.
5. **One coherent system.** Public site and all dashboards share tokens, type, buttons, tables and feedback. The workspace is a light, calm continuation of the brand — not a dark generic SaaS panel.
6. **Accessible by construction.** WCAG 2.2 AA, 44px touch targets, visible focus, real labels, keyboard paths, reduced motion, contrast checked numerically.

---

## 2. What we keep, refine, and retire

| Element | Decision | Reason |
|---|---|---|
| Existing logo `public/logo/zkr.jpg` | **Keep unchanged** | Established identity; dark tile with white/cyan-green mark is the anchor for the new ink/teal accents. It will sit on Atlantique ink headers/footers or on a light surface with its dark square intact; never recolour or crop the mark. |
| Existing hero `public/images/hero/background.jpg` and property photos | **Keep unchanged** | Useful existing assets; no asset replacement in M1. Optimize compression/format in M2. Future Moroccan-specific photo direction is proposed only with owner approval. |
| Fraunces + Inter | **Keep, refine scale** | Existing identity and good editorial pairing; add Noto Naskh Arabic + IBM Plex Sans Arabic for Arabic. |
| Existing terracotta `#C65A1E` | **Refine to accessible `#B54E24`** (hover `#9E421E`, active `#863718`) | White text contrast becomes 5.15:1 (AA) instead of borderline. Same brand family, calmer application. |
| Existing navy `#0F4C81` | **Replace with Atlantique ink `#102A2E`** and zellige teal `#0E766E` | Better match to logo's dark/teal light and the Atlantic concept; still gives a trust colour for links/focus/info. |
| Public light + dark toggle | **Keep** (light default) | Existing user feature; tokenize dark mode; default light everywhere. |
| Permanently dark dashboard/admin with gradient icons, glow, glass | **Retire** | Conflicting visual system and generic SaaS look; replace with unified light editorial workspace and optional dark mode. |
| Glassmorphism, gradient text, blur blobs, pulsing pills, heavy float shadows, 1.6rem/rounded-full cards | **Retire** | Unnecessary decoration that competes with photos and feels AI-generated. |
| Fake counters, fake trends, "Verified Agent" text, US copy/phone/address, New York placeholder, USD `$` | **Retire** | Misleading and off-market. Replace with real data or remove; French/MAD/Morocco. |
| Rounded card kit (same radius + same soft shadow on everything) | **Retire** | Use radius hierarchy (2/4/6/8px), hairline borders, flat surfaces; shadow only for true overlays. |

---

## 3. Visual direction

### 3.1 Palette (full values and contrast in `DESIGN-SYSTEM.md`)

- **Ground:** Chaux / Chalk `#F7F7F3` page background, white `#FFFFFF` surfaces, Mist `#EEF0EB` secondary surface.
- **Ink:** `#14201F` primary text; `#102A2E` Atlantique ink for header/footer/sidebar/hero panels; `#0D1F22` dark-mode base.
- **Signal:** Terre cuite `#B54E24` primary action / price / sale emphasis; deep hover `#9E421E`, active `#863718`.
- **Trust & digital:** Zellige `#0E766E` for links, active indicators, focus rings on light and info accents; bright `#7FD7CF` for focus/highlights on ink.
- **Neutrals:** warm-cool stone scale (`#DFE3DC` hairline, `#8A9794` control border at 3:1, `#56615E` secondary text, `#3B4643` strong secondary).
- **Semantic:** success `#1F6B4B`, warning `#8A5600`, error `#A32B2B`, info `#1C5D8A` with soft surfaces.

Color is never the only carrier of meaning: badges include text/icon, links are underlined in body copy, errors include icon + message.

### 3.2 Typography

- **Display:** Fraunces 400/500/600, tight tracking on large Latin sizes, used for hero headline, page titles, section titles and property titles. Not used for dense data.
- **Body/UI:** Inter 400/500/600/700; prices, dates and table figures use tabular numerals. Body line length 60–75 characters.
- **Arabic:** Noto Naskh Arabic 500/600 for display; IBM Plex Sans Arabic 400/500/600 for UI/body; no italics, no uppercase, no letter-spacing; line height 1.6–1.8 body / 1.4–1.5 headings.
- **Scale (mobile → desktop):** Display XL 36→64; H1 32→48; H2 28→40; H3 22→28; UI title 18→20; body L 17→18; body 15→16; UI label 14; caption 12 (minimum 12 Latin / 13 Arabic). No text below 12px in UI (replaces current 11px labels), no all-caps eyebrow labels.

### 3.3 Layout and shape

- **Grid:** 1240px max content; 12 columns desktop (gap 24), 8 columns tablet (gap 20), 4 columns mobile (gap 16); page gutters 32/24/16px.
- **Editorial asymmetry:** Home hero splits headline/search and a tall photo; property detail uses 8/4 columns with sticky contact rail; results page uses 3-column filter rail + 9-column listing grid. Avoid centered generic hero stacks and endless equal card grids where hierarchy matters.
- **Radius hierarchy:** 2px status stamps/tags, 4px controls/buttons/inputs, 6px cards, 8px media/modals/drawers, full round only for avatars and toggle knobs. No `rounded-full` buttons or pill badges.
- **Borders/shadows:** 1px stone hairline on cards/dividers; 1px stone-400 on controls (3:1); minimal shadow only on dropdowns, sticky panels, modals; no colored/glow shadows, no hover lift. Hover uses image scale (1.03, 240ms) and border darkening.
- **Motion:** 120–240ms, standard ease; only in response to user actions or subtle state changes; no scroll-triggered entrances; `prefers-reduced-motion` disables transforms/animations.

### 3.4 Signature elements

1. **Ink masthead + chalk page.** The dark Atlantique header/footer frames the bright catalogue and makes the existing dark logo tile feel native.
2. **The folio line.** Section headings sit above a 1px stone rule with a small 8-point zellige-star glyph (16px) at the start — one restrained geometric motif inspired by Moroccan zellige, not a background pattern. It is decorative (`aria-hidden`) and never replaces hierarchy.
3. **Spec strip.** Property facts (chambres, salles de bain, surface, type) are presented like an architectural catalogue: icon + label + value in a single hairline-separated row, not floating glass chips.
4. **Photography-led asymmetry.** Home hero: left editorial column on chalk + right full-height photo; mobile: compact headline + search + 4:3 photo. Details: large 16:10 gallery + 2×2 thumbnail mosaic.
5. **Terracotta signal.** Price and primary action share the same signal color; nothing decorative uses it. Sale/rental/status use semantic tonal badges with clear text.
6. **Calm workspace.** Light chalk background, white surfaces, ink sidebar/rail, clear page header with one primary action, data tables with hairline rows — closer to an agency ledger than a SaaS template.

---

## 4. Content and voice

- **Language:** French is the primary design language. Arabic is a first-class RTL locale; English is optional/later.
- **Tone:** calm, precise, hospitable. No exclamation marks, no inflated claims ("thousands of properties", "dream home", "verified" without verification).
- **Buttons are verbs and keep their name through the flow:** "Rechercher" → results; "Demander une visite" → "Demande envoyée"; "Enregistrer" → "Modifications enregistrées"; "Supprimer le bien" → "Bien supprimé".
- **Errors explain and direct:** "Impossible de charger les biens. Vérifiez votre connexion puis réessayez." with a "Réessayer" action; auth error stays generic ("Email ou mot de passe incorrect"); rate limit states when to retry.
- **Empty states invite action:** "Aucun favori pour le moment." + "Explorer les biens"; "Aucun rendez-vous à venir." + "Voir les biens".
- **Truthful labels:** "Agent", "Administrateur", "Utilisateur"; `Vérifié` only as a proposed future state backed by moderation.
- **Price display:** `1 250 000 MAD`; rent `12 500 MAD/mois`; Arabic keeps Western digits with isolated LTR amount (`1 250 000 MAD`) and Arabic unit word; surface `420 m²`; dates localized with `Africa/Casablanca`.

---

## 5. Imagery and asset strategy

- **Preserve:** logo, hero background, all nine property photos, README screenshots and existing icon library. No replacement in M1 or M2 without explicit approval.
- **Art direction:** landscape property photography, natural light, real architecture; hero crop 16:10 with subject-safe centre; cards 4:3; gallery main 16:10 and thumbs 1:1; agent avatars 1:1. Avoid stock collages, blue-toned corporate handshakes and text-in-image.
- **Consistency concern to resolve later (with approval):** current photos mix modern apartments with generic suburban houses (for example property1/property2), while seed titles/cities are Moroccan. In M2 optimize delivery (WebP/AVIF, responsive sizes, LCP priority only for hero, lazy for below-fold); in M6 propose a curated Moroccan photo set and updated Moroccan seed listings as a content task, not an M1 asset change.
- **Fallback:** Mist background + simple home/building line icon and alt text when an image fails or is missing; never leave empty white holes.
- **Alt text:** descriptive French/Arabic text including property type/location/feature when known; decorative images empty alt; agent avatar decorative when adjacent to name, otherwise alt "Photo de {name}".
- **Performance guardrails for M2:** hero ≤ ~250 KB modern format at served size; cards 4:3 responsive `sizes`; no CSS background hero without optimization; skeleton/background reserves image box to avoid CLS.

---

## 6. Existing vs proposed capability boundary

Every frame and component in the mockup plan carries one of two tags:

- **[EXISTING]** — backed by current routes, API and schema: authentication, registration (USER), property browsing/filtering by city/status/type/bedrooms/bathrooms/price/query, property details, favorites, messages, appointments (PENDING/CONFIRMED/CANCELLED with role rules), agent property CRUD, profile edit (name/phone/avatar URL), admin lists/delete/settings/help read, analytics from real data.
- **[PROPOSED]** — requires new data model, API, route or moderation work: neighborhood, condition/amenities, public agent/agency profiles, agency/owner model, verification badges, sort/pagination API, saved searches/alerts, WhatsApp contact, map, photo uploads, editable help/ticketing, role management, message unread UI, online/response-time trust metrics, English locale, dedicated contact page.

Proposed elements may appear in design-system component specs or annotated future-ready slots, but V1 page mockups must not present them as working features. See `FIGMA-MOCKUPS.md` and `IMPLEMENTATION-ROADMAP.md` for the screen-by-screen mapping.

---

## 7. Do and don't

**Do**

- Use photography, typography, spacing and hairlines to create hierarchy.
- Keep one primary action per screen/panel; use secondary outline/ghost for everything else.
- Use real counts and honest status labels; use `MAD`, `m²`, French copy and RTL-ready markup rules.
- Keep card/controls low-radius, flat and keyboard-accessible; show focus on every interactive element.
- Use the single zellige-star glyph sparingly (section marker/loading mark); keep the rest geometric and quiet.

**Don't**

- Don't add gradients, glow, glass blur, floating orbs, pulsing dots, gradient text or backdrop-blur cards.
- Don't use huge empty heroes, centered "hero + stats cards" boilerplate, or identical rounded cards for every content type.
- Don't use full-pill buttons, pill badges, every-card hover lift, or colored shadows.
- Don't use fake `10K+`, `8K+`, `500+`, `98%`, "+12%", "Verified Agent", reviews, response rates or credentials not backed by data.
- Don't use all-caps small labels, 11px text, italic Arabic, or letter-spaced Arabic.
- Don't put the favorite button inside a link, and don't rely on hover or color alone.
- Don't replace the logo, hero or property photos in this phase.

---

## 8. Direction approval criteria

This direction is ready to build when the reviewer agrees that:

1. "Atlantique Editorial" (chalk + deep Atlantic ink + zellige teal + terracotta signal) fits the ZKR Estate brand and Moroccan market.
2. Keeping Fraunces/Inter and adding Noto Naskh Arabic + IBM Plex Sans Arabic is accepted.
3. The light workspace direction (replacing permanently dark dashboards) with tokenized optional dark mode is accepted.
4. Preserving all current assets while optimizing delivery in M2, and proposing Moroccan photography/seed content only later with approval, is accepted.
5. The existing vs proposed capability boundary is clear and no unsupported feature is presented as live.
