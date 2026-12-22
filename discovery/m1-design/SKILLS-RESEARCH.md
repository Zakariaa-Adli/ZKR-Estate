# ZKR Estate — M1 Design Skills Research

Date: 2026-12-22
Scope: research only. No skill repository was cloned, no install command was executed, and no dependency or project file was changed. Raw README/SKILL files from official and reputable repositories were reviewed, and the principles were applied by hand to the design deliverables in `discovery/m1-design/`.

Why no installation: M1 is a design-only phase; project rules forbid dependency/tooling changes in this phase. Unknown third-party install scripts are not executed. Every selected skill below is documented with its source, why it matters, how to install it when needed, the principles extracted, and its limits.

---

## 1. Selected skills

### 1.1 Figma design workflow — `figma-generate-design` (official Figma MCP guide)

- Source: https://github.com/figma/mcp-server-guide/blob/main/skills/figma-generate-design/SKILL.md
- Repository: https://github.com/figma/mcp-server-guide (official Figma repository; skills marked Beta)
- Related official docs: https://developers.figma.com/docs/figma-mcp-server/structure-figma-file/ ; https://help.figma.com/hc/en-us/articles/34855090823063-MCP-server-best-practices ; https://help.figma.com/hc/en-us/articles/15145852043927-Create-and-manage-variables-and-collections ; https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout-in-Figma
- Why selected: it is Figma's own workflow skill for building full screens/views inside Figma from a design system using components, variables and auto layout rather than drawing hard-coded primitives. It is directly relevant to turning this specification into real, editable Figma frames and later into implementation.
- Installation / use (documented, not run):
  - Connect a Figma MCP-capable client to the remote server `https://mcp.figma.com/mcp`:
    - Claude Code: `claude plugin install figma@claude-plugins-official` (or manual `claude mcp add --transport http figma https://mcp.figma.com/mcp`).
    - Cursor: `/add-plugin figma`.
    - VS Code: add HTTP MCP server `https://mcp.figma.com/mcp`.
  - Authenticate with a Figma account, create/open a Figma Design file, copy the file/frame link, and prompt the client with the file URL and the skill.
  - The skill also requires the `figma-use` skill before any `use_figma` call, and a published design-system library or target components in the file.
- Principles extracted:
  - Build editable layers (text, components, vectors, variables), never import a flattened screenshot as the deliverable.
  - Discover and reuse components, variables, text/effect styles and Code Connect mappings before creating anything.
  - Use auto layout to encode responsive intent; name layers/components semantically; bind colors, spacing and radii to variables.
  - Work section by section, return node IDs/counts/bounds as structural evidence, and take a composition screenshot for visual validation.
  - Preserve product font families (do not default to Inter; ZKR uses Fraunces + Inter + Arabic fallbacks).
- Limitations:
  - Beta feature; requires Figma MCP server connection, Figma account, and an existing file (`fileKey`).
  - Rate limits apply to read tools; Starter/View/Collab seats are limited to 6 calls/month; write-to-canvas is free during beta but planned as a paid feature.
  - Not used in this phase: no Figma canvas-write MCP or file key is available. M1.1 verified that the Figma connector is connected and authenticated, but it exposes no file-creation or canvas-write tools. The workflow is documented as the future Figma creation path.

### 1.2 Professional UI/UX direction — `frontend-design` (Anthropic Skills)

- Source: https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md
- Repository: https://github.com/anthropics/skills
- Why selected: a concise, reputable industrial-design-style brief for distinctive visual direction, typography, layout and copy that avoids templated AI aesthetics. It directly addresses the biggest risk for ZKR (generic warm-cream/terracotta cards, gradient SaaS look).
- Installation / use (documented, not run): use through the Anthropic skills/plugin workflow for the chosen agent (per repository documentation), then invoke the `frontend-design` skill with the brief. Only the raw SKILL.md was reviewed here.
- Principles extracted:
  - Ground choices in the real subject (Moroccan real estate, Atlantic architecture, existing ZKR logo and photos), not generic defaults.
  - One or two clearly distinct typefaces with an intentional scale; avoid default gradient-accent heroes, all-caps eyebrows, decorative numbering, and repeated rounded-card SaaS kits.
  - Spend boldness in one place; keep supporting UI quiet; avoid non-user-triggered animation and per-card hover entrances.
  - Copy is design material: plain active verbs, same action name through a flow, errors that explain and guide, empty states that invite the next action.
  - It explicitly flags the "warm cream + high-contrast serif + terracotta" look as a current AI default. This research caused the direction to move to a cooler chalk + deep Atlantic ink + teal/terracotta system rather than copying the M0 discovery's warm-paper/terracotta suggestion.
- Limitations:
  - Creative-direction guidance only; does not provide contrast measurements, responsive rules, WCAG criteria or Figma tooling.
  - License: complete terms in the repository `LICENSE.txt`; review before redistribution or productionisation.
  - Not a substitute for Moroccan market or accessibility research.

### 1.3 UI review and interaction quality — `web-design-guidelines` / Web Interface Guidelines (Vercel Labs)

- Source: https://github.com/vercel-labs/agent-skills ; https://github.com/vercel-labs/web-interface-guidelines ; rendered guide https://vercel.com/design/guidelines
- Why selected: Vercel's official collection includes `web-design-guidelines`, a practical audit checklist covering 100+ rules across accessibility, focus states, forms, animation, typography, images, navigation/state, dark mode, touch and locale/i18n. It is well suited to reviewing M2 implementation later.
- Installation / use (documented, not run):
  - `npx skills add vercel-labs/agent-skills` (or `npx skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines`). Requires Node.js 22.20+ for the skills CLI.
  - Use after implementation to audit UI code for compliance.
- Principles extracted:
  - Keyboard works everywhere; use WAI-ARIA Authoring Practices patterns.
  - URL reflects state and is deep-linkable (search filters, tabs, sort).
  - Visible focus states; labels and error handling for forms; `aria-invalid`/described-by behavior.
  - Respect `prefers-reduced-motion`; composer-friendly animation only.
  - Use `Intl.NumberFormat`/`Intl.DateTimeFormat`; use tabular numerals for prices; curly quotes and ellipses in prose; expose dimensions/alt/lazy loading for images.
  - Locale/i18n and dark-mode/theming are first-class review categories.
- Limitations:
  - It reviews code/UI, not design files or Figma frames; selected for later implementation review, not this documentation-only phase.
  - Non-exhaustive living guidelines; project requirements (French-first, RTL, WCAG 2.2 AA) are stricter/context-specific and take priority.
  - MIT licensed; not installed here to avoid tooling changes.

### 1.4 Responsive design — Modern Web Guidance `responsive-design` (Google Chrome)

- Source: https://github.com/GoogleChrome/modern-web-guidance
- Guide: https://github.com/GoogleChrome/modern-web-guidance/blob/main/skills/modern-web-guidance/guides/css/responsive-design.md
- Official course alternative: https://web.dev/learn/design/ (Learn Responsive Design, Google)
- Why selected: Google Chrome's open skill collection (stewarded with Edge, Firefox and MDN teams) gives modern responsive guidance: container queries, dynamic viewport units, aspect ratios, responsive typography, responsive tables and form-factor adaptation. It is a trustworthy complement to the project breakpoints in `RESPONSIVE-SPECIFICATIONS.md`.
- Installation / use (documented, not run):
  - `npx modern-web-guidance@latest install` (interactive wizard; Node.js 22+), or `npx skills add GoogleChrome/modern-web-guidance`; individual guide search with `npx modern-web-guidance@latest search "responsive design"`.
- Principles extracted:
  - Design components against their container width, not only viewport breakpoints; use container queries where a card/table sits in different columns.
  - Use aspect-ratio boxes to prevent layout shift; use dynamic viewport units (`dvh`) for mobile drawers/sheeting, not `100vh`.
  - Responsive tables must preserve header semantics and remain readable/navigable; on small screens use stacked definition lists/cards, not clipped tables.
  - Adapt controls/touch targets to form factor; avoid content hidden behind system UI; keep text readable at 200% zoom.
  - Responsive typography via fluid `clamp()` where appropriate, with min/max bounds from the type scale.
- Limitations:
  - Tooling targets implementation/code agents, with some optional anonymous telemetry; documentation-only phase so not installed.
  - Browser-support/Baseline advice must be reconciled with Next.js 16.5.3 and the project browser matrix; not a visual design system.
  - The provided guide is a technical reference; the project's explicit 1440/768/390/320 mockup sizes and RTL rules are defined in the project docs.

### 1.5 Accessibility — `skills-for-figma` quality/accessibility skills (southleft)

- Source: https://github.com/southleft/skills-for-figma
- Why selected: open-source (MIT) skills designed for the native Figma MCP server, including `lint-design-figma` (WCAG 2.2 and design-system lint: contrast failures, hard-coded colors/styles, detached components), `audit-accessibility-figma` (per-component interaction states, focus indicators, target size, color-blind simulation), `scan-code-accessibility-figma` (axe-core against HTML/JSDOM mapped to Figma) and `import-tokens-figma` (DTCG tokens into Figma variables). It directly supports the required Figma/accessibility QA workflow once Figma access exists.
- Installation / use (documented, not run):
  - `npx skills add southleft/skills-for-figma` (all skills) or `--skill lint-design-figma` / `--skill audit-accessibility-figma`; alternatively `/plugin marketplace add southleft/skills-for-figma` then `/plugin install skills-for-figma@skills-for-figma`.
  - Requires the Figma MCP server connected and the official `figma-use` skill; each skill runs through Figma MCP `use_figma` (Plugin API) and requires no plan-gated APIs for token reads.
- Principles extracted:
  - Check contrast against WCAG 2.2 AA (4.5:1 text, 3:1 large text and UI/graphics), focus indicator presence, and 24×24px minimum target size (with 44×44px as the stronger project target).
  - Audit every interactive state (default, hover, focus, active, disabled, error) and test color-blind simulation; avoid color-only meaning.
  - Lint design-system drift: hard-coded colors, detached components, missing token bindings.
- Limitations:
  - Community repository (not an official Figma product), requires Figma MCP and a Figma account/file; not installed/run here because Figma is unavailable.
  - Figma-only checks do not replace testing real HTML with axe/keyboard/screen reader; WCAG conformance also depends on implementation and content.

### 1.6 Supplemental accessibility review — `accessibility-review` (Anthropic knowledge-work-plugins)

- Source: https://github.com/anthropics/knowledge-work-plugins/blob/main/design/skills/accessibility-review/SKILL.md
- Why selected: provides a structured audit format (perceivable/operable/understandable/robust findings, contrast table, keyboard table, screen-reader table, priority fixes) useful for the page-by-page review checklist.
- Installation / use (documented, not run): available via the knowledge-work-plugins workflow/plugin; invoked as `/accessibility-review <URL or description>`.
- Principles extracted:
  - Start with contrast and keyboard; automated scans catch only about 30% of issues.
  - Test keyboard-only, VoiceOver/NVDA, 200% zoom, focus traps, labels/instructions, landmarks.
- Limitations:
  - Targets WCAG 2.1 AA, not 2.2 (no explicit target-size-minimum 24px, focus-not-obscured, accessible-authentication criteria); its 44px target matches WCAG 2.5.5 AAA rather than 2.5.8 AA.
  - Some connector placeholders; it is a review prompt, not a validator. Therefore W3C WCAG 2.2 official documents are the primary accessibility source for this project.

---

## 2. Official documentation used as fallback / source of truth

| Need | Official source | Use in this phase |
|---|---|---|
| Figma variables, modes, aliases | https://help.figma.com/hc/en-us/articles/14506821864087 ; https://help.figma.com/hc/en-us/articles/15145852043927 ; https://help.figma.com/hc/en-us/articles/15343816063383 | Defined the variable collections/modes and frame plan in `FIGMA-MOCKUPS.md` and token tables in `DESIGN-SYSTEM.md`. |
| Figma auto layout and file structure | https://help.figma.com/hc/en-us/articles/360040451373 ; https://developers.figma.com/docs/figma-mcp-server/structure-figma-file/ | Component sets, responsive auto layout, semantic naming, annotations. |
| Figma MCP setup/limitations | https://github.com/figma/mcp-server-guide | Figma creation plan and exact limitation statement (no Figma account/MCP/file created). |
| WCAG 2.2 AA criteria | https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/ ; https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html ; https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html ; https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html ; https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html ; https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html ; https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html ; https://www.w3.org/WAI/WCAG22/Techniques/css/C39 | Contrast table, target sizes, focus/focus-not-obscured, keyboard, motion, forms and error design in `ACCESSIBILITY-RTL.md`. |
| Arabic RTL and bidi | https://www.w3.org/International/tutorials/bidi-xhtml/ ; https://www.w3.org/International/questions/qa-html-dir ; https://www.w3.org/International/articles/inline-bidi-markup ; https://www.w3.org/International/articles/strings-and-bidi ; https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Logical_properties_and_values | `dir`/`lang`, logical properties, mirrored vs non-mirrored elements, mixed Arabic/number formatting in `ACCESSIBILITY-RTL.md`. |
| Responsive web design | https://web.dev/learn/design/ ; https://github.com/GoogleChrome/modern-web-guidance | Breakpoints, container behavior, responsive tables, reflow at 320px/200% zoom in `RESPONSIVE-SPECIFICATIONS.md`. |

---

## 3. Arabic typography research

- Existing Latin pairing: Fraunces (display) + Inter (UI/body). These are retained to preserve ZKR's existing identity.
- Arabic pairing proposed:
  - Display/editorial headings: **Noto Naskh Arabic** (weights 500/600), a calm calligraphic Naskh with good readability at heading sizes; used only where Fraunces is used in Latin.
  - UI/body: **IBM Plex Sans Arabic** (weights 400/500/600), a neutral, screen-friendly sans that pairs with Inter's rational UI tone.
  - Both are available on Google Fonts and can be loaded with `next/font/google` (arabic subset) in M2; self-hosted files later if privacy/performance requires. Font loading must not block rendering; use `display: swap` and preload only the needed Latin/Arabic weights.
- Rules captured: never use italic/synthesized oblique for Arabic, never apply uppercase/letter-spacing to Arabic, use line-height 1.6–1.8 for body and 1.4–1.5 for headings, avoid very light weights, allow slightly larger small sizes (caption min 13px in Arabic vs 12px in French), and do not apply Latin tracking values.

---

## 4. Skills considered but not selected

| Skill / repo | Why not selected |
|---|---|
| `nextlevelbuilder/ui-ux-pro-max-skill` (https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Large third-party design-intelligence generator with many rules; useful inspiration but less authoritative than official Figma/Google/Anthropic/Vercel sources and not needed for this phase; avoids adding an unreviewed plugin dependency. |
| `malvin-design-dev/figma-design-skill` | Comprehensive but unknown maintainer; not needed while official Figma MCP guide covers the workflow. |
| `Hosseinkm89/figma-skills` | Useful Figma cleanup/contrast helpers, but community project and Figma MCP is unavailable; southleft covers the QA need with MIT license. |
| `Qredence/skills` (Figma agent skills) | Broad collection; docs/trust not established enough compared with official references; RTL guidance is covered by W3C. |
| `AsadSumbul/mobile-responsive`, `kylezantos/responsive-craft` | Useful specialized responsive skills, but Google Chrome's Modern Web Guidance is an official cross-browser alternative; avoid extra unreviewed installs. |
| `sebastian-software/effective-ui-design-skill` | Good concrete UI-engine rules, but self-described as complementary engineering guidance; covered by Vercel guidelines + WCAG 2.2 + our system tables. |

---

## 5. Application in this M1 deliverable

- **Figma workflow**: `FIGMA-MOCKUPS.md` defines pages, variable modes, component sets, frame naming, auto-layout intent, annotations, prototype flows and a step-by-step creation plan aligned with official Figma practices. No Figma file was created: the Figma connector is connected, but the available tools cannot create a Design file or write canvas nodes (M1.1; see `M1.1-ACCESS-AND-COMPLETION-STATUS.md` section 2.2).
- **UI/UX**: `DESIGN-DIRECTION.md` applies the "ground in subject, avoid AI defaults, one bold move, quiet supporting UI, plain copy" guidance. The palette moved away from warm-cream + terracotta toward cool chalk, deep Atlantique ink and zellige teal, using terracotta as a signal.
- **Responsive**: `RESPONSIVE-SPECIFICATIONS.md` defines breakpoints, 320px reflow, container behavior, responsive tables, 44px touch targets and mobile sheets/navigation.
- **Accessibility**: `ACCESSIBILITY-RTL.md` uses WCAG 2.2 AA as primary, with computed contrast ratios, focus/keyboard/target-size rules and RTL/bidi handling; `DESIGN-REVIEW-CHECKLIST.md` turns these into page-by-page checks.
- **Scope compliance**: no skill was installed, no dependency was changed, and no frontend code was written or modified.
