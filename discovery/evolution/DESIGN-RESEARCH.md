# ZKR Estate — Design Research

Date: 2026-12-25
Scope: 2026 Premium Product Evolution — language selector and hero search panel.

## 1. Sources consulted

### Language selector

| Source | Principle taken |
| --- | --- |
| [U.S. Web Design System — Language selector (3+ languages)](https://designsystem.digital.gov/patterns/select-a-language/three-or-more-languages) | One labelled dropdown; write every language in its own language; order by native name; identify page language with `lang`. |
| [W3C WAI APG — Menu Button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button) | Enter/Space opens, arrow keys open and navigate, Escape closes and returns focus, `aria-expanded`/`aria-controls` on the trigger. |
| [NN/g — Improving language switchers](https://www.nngroup.com/articles/language-switching-ecommerce) | List the language in that language (English, Français, العربية, Español), never translated into the current UI language. |
| [Helios Design System — Language selection](https://helios.hashicorp.design/patterns/language-selection) | Globe icon on the trigger; avoid flags and emoji in language labels. |
| [Grove (New Jersey) — Language selector](https://grove.nj.gov/reference/languageselector) and [accessible language switcher notes](https://lgtranslate.com/articles/accessible-language-switcher-wcag) | Do not use flags or country codes for languages (Arabic is spoken in many countries); mark each name with `lang`; page-level `lang` (WCAG 3.1.1/3.1.2). |
| [better-design — Language selector dropdown](https://better-design.com/blog/language-selector-dropdown) | Native names; no flag icons; keyboard operability; do not change language on focus alone. |

### Real-estate and editorial visual direction

| Source | Principle taken |
| --- | --- |
| [How to design a luxury real estate website (midtide)](https://midtide.co/en/blog/designing-luxury-real-estate-websites) | Quiet, restrained typography; photography leads; generous space over heavy boxes. |
| [Award-winning real estate website examples](http://uidiscovery.com/websites/award-winning-real-estate) | Distinctive typography and layout, but search remains the core task. |
| [Best architecture and real estate websites (Anti Web Slop)](https://antiwebslop.com/en/blog/best-architecture-websites) | Let photographs carry the page; one restrained accent colour; small text over imagery only where contrast is strong. |
| [Harlow luxury real estate case study (mellon.design)](https://mellon.design/en-US/projects/harlow-luxury-real-estate-website-design) | Hero search with a clear Buy/Rent switch and a single obvious search action. |
| [Best real estate websites 2026 (Magier)](https://www.magier.com/blog/best-real-estate-website-design-examples) | Editorial restraint for luxury; reduced cognitive load for search (sticky search, clear labels, calm hierarchy). |
| [Carbon Design System — Search](https://www.carbondesignsystem.com/building-blocks/core/patterns/search) | Basic search submits to a distinct results page with filters; typed URL parameters remain the source of truth. |
| [Real estate UX patterns (UX Planet)](https://agency.uxplanet.org/blog/real-estate-ux) | Quick filters stay visible; filters are understandable one-tap controls. |

Award and inspiration galleries reviewed by category: Awwwards, SiteInspire, Godly and CSS Design Awards (premium editorial and architectural portfolio patterns), together with real-estate references such as Sotheby's International Realty, The Modern House and Harlow. These were used for **principles**, not copied layouts or assets.

### Accessibility and engineering

| Source | Principle taken |
| --- | --- |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [WAI Designing for Accessibility](https://www.w3.org/WAI/tips/designing) | Contrast, visible focus, keyboard operation, target size, status messages, labels. |
| Existing ZKR Estate design system (`discovery/m1-design/DESIGN-SYSTEM.md`) | Atlantique Editorial tokens: chalk `#F7F7F3`, surface `#FFFFFF`, ink `#14201F`/`#102A2E`, terracotta `#B54E24`, zellige `#0E766E`; 4/6/8 px radii; flat surfaces with hairlines; shadow only for overlays. |

## 2. Installed skills used (provenance checked)

All skills below were already installed in `.agents/skills/` by earlier milestones; their source repository, commit and hash are recorded in the committed `skills-lock.json` and `.agents/skills/ATTRIBUTION.md`. Their `SKILL.md` files were read before use. No new skill was installed and no skill script was executed.

| Skill | Source (from `skills-lock.json`) | Used for |
| --- | --- | --- |
| `frontend-design` | `anthropics/skills` | Avoid generic AI patterns; restraint; one memorable element; copy in the user's voice. |
| `web-design-guidelines` | `vercel-labs/web-interface-guidelines` (via Vercel) | Interface review checklist (focus, forms, overlays). |
| `vercel-react-best-practices` | Vercel Engineering | Keep client code small and avoid unnecessary effects/state. |
| `better-accessibility` | `jakubkrehel/skills` | Native button semantics, ARIA menu-button keyboard model, focus return, accessible names. |
| `rtl-ready` | installed skill | Logical CSS, LTR isolation for numbers, no Arabic italics/tracking, RTL mirroring rules. |
| `visual-hierarchy-and-type` | installed skill | Ranked focal order with named token signals. |
| `anti-slop-audit`, `emil-design-eng`, `grounding-before-designing` | `taylorwinfield/ux-ui-skills`, `emilkowalski/skills` | Restraint, grounding in existing tokens, avoid decoration without purpose. |

## 3. Design decisions

### Language selector (Phase 1)

- **Pattern:** one compact trigger (globe icon + current code + chevron) with a popover listing all four languages together. This replaces four separate boxed buttons that consumed header width and were hidden on phones.
- **Visual identifiers:** a small script glyph tile per language — `A` (English), `É` (Français), `ع` (العربية), `Ñ` (Español). Consistent in size and treatment, unmistakably language-specific, and **not country flags**.
- **Names:** native names only (`English`, `Français`, `العربية`, `Español`), each carrying its own `lang` attribute. A small label above the list uses the current UI language: Language / Langue / اللغة / Idioma.
- **Order:** kept the project's documented order `en, fr, ar, es` (default first), as required by `tests/i18n.test.ts` and `LOCALIZATION.md`. USWDS suggests alphabetical by native name; the stable project order was kept deliberately to match docs/tests.
- **State:** active row has a subtle surface, a teal-tinted glyph tile and a check mark; `role="menuitemradio"` + `aria-checked` carries the state for assistive tech.
- **Interaction:** click toggles; ArrowDown/ArrowUp on the trigger open at first/last; Enter/Space opens on the active language; ArrowUp/Down/Home/End move; Enter/Space select; Escape closes and returns focus; Tab and outside click close.
- **Placement:** desktop header, auth pages and workspace header open below the trigger aligned to inline end. The mobile drawer passes `placement="top" align="start"` so the popover stays inside the drawer even at 320 px. RTL mirrors automatically via logical properties and flex.
- **Architecture preserved:** `useLocale().setLocale` still writes `zkr-locale` cookie + localStorage and calls `router.refresh()`; no i18n architecture change.

### Hero search panel (Phase 2)

- **Visual problem:** the old panel was an opaque pure-white card on a dark photograph — harsh in light mode and visually separate from the hero.
- **Light-mode surface:** `rgba(249, 250, 251, 0.78)` (from `#F9FAFB`, cool tone matching the chalk/ink system) with `backdrop-filter: blur(20px) saturate(1.15)` and the standard `-webkit-` prefix, 1px ink-tinted border, inset white highlight and a layered soft shadow. It is translucent enough for the photograph to read behind the panel, but the ink text stays well above AA contrast.
- **Fallbacks:** `@supports not (backdrop-filter…)` uses `rgba(249, 250, 251, 0.95)`; `prefers-reduced-transparency: reduce` removes the blur and uses a near-solid surface.
- **Dark mode:** unchanged identity — solid `var(--color-surface)` (`#13292D`), theme border and a deep shadow. **No glass in dark mode.**
- **Hierarchy (ranked focal order):**
  1. Hero headline — Fraunces display, largest size, chalk on photo.
  2. Primary search row — City (widest field, 48 px, teal pin) and terracotta Search button; Buy/Rent segmented control uses the ink pill for the active option.
  3. Refinement row — Property type, Bedrooms, Max budget under a hairline divider, with the `MAD` unit inside the field at the physical right so it never overlaps typed digits in RTL.
  4. "Property search" folio label with the zellige star above the panel — ties the panel to the editorial system.
- **Layout:** desktop `lg` uses `[transaction auto] [city flexible] [button auto]` on the primary row and three equal refinements below; tablet stacks the primary row and keeps refinements 3-up; mobile stacks primary controls and shows refinements 2-up from 360 px, single column at 320 px.
- **Preserved behaviour:** exact query parameters (`status`, `city`, `type`, `bedrooms`, `maxPrice`), the same property types and bedroom options, city suggestions, `router.push("/properties?…")`, and all four translations.

### Additional QA fix (Phase 3)

- **Theme flash:** `ThemeProvider` wrote the default `light` class before reading `localStorage`, which could briefly overwrite the pre-paint dark class during hydration. It now reads the stored preference before applying the class (`hydrated` gate). No visual change in steady state; removes a dark→light→dark flash.

## 4. What was deliberately not done

- No country flags, no flag emoji, no novel icon set.
- No blur/glass on dark mode.
- No new dependency, icon library or animation library.
- No hero image, logo or property photo replacement.
- No backend, schema, API or query-parameter changes.
- No scroll-triggered animation, gradient text, 3D or decorative parallax.
