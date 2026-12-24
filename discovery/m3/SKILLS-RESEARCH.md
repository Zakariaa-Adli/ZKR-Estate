# M3 — Skills Research and Installation

Date: 2026-12-23
Scope: project-local skills in the ZKR Estate repository.

## 1. Method

1. Cloned all 18 candidate repositories shallowly to a temp folder to read their
   real `SKILL.md` files, frontmatter, license files and directory structure.
2. Read the official CLI instructions from `vercel-labs/skills`
   (`README.md`, `docs/commands.md`, `docs/agents.md`):
   - Install into the current project: `npx skills add <owner/repo> --skill <name> -a universal --copy -y`
   - Project path for the `universal` agent: `.agents/skills/<skill>/`
   - Lock file: `skills-lock.json` with source, pinned commit and computed hash.
   - Telemetry disabled for every command with `DISABLE_TELEMETRY=1`.
3. Installed 15 skills, then removed one (`forms`) after reading its non-standard
   license. Final count: **14 project-local skills**.
4. Verified with `npx skills list` (14 skills shown) and `npx skills check`
   ("All project skills are up to date"). Read the installed `SKILL.md` files
   before starting design work.

No installation scripts from the upstream repositories were executed.

## 2. Installed skills (`.agents/skills/<name>/SKILL.md`)

| # | Skill name | Repository | Install path | License | Purpose | How it is used in M3 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `frontend-design` | `anthropics/skills` | `.agents/skills/frontend-design/` | Apache-2.0 (`LICENSE.txt` included) | Distinctive visual direction, typography, copy restraint, self-critique. | Set the creative direction; rejected template tells (eyebrows, equal card kits, generic serif/terracotta default). |
| 2 | `web-design-guidelines` | `vercel-labs/agent-skills` | `.agents/skills/web-design-guidelines/` | No repo license file (public Vercel Labs repo) | Review UI against Web Interface Guidelines. | Pre-commit review checklist for markup, forms, focus and motion. |
| 3 | `vercel-react-best-practices` | `vercel-labs/agent-skills` | `.agents/skills/vercel-react-best-practices/` | MIT (frontmatter) | React/Next.js performance and component rules. | Checked that auth/home changes stay server-first, images use `next/image`, no new client boundaries. |
| 4 | `anti-slop-audit` | `taylorwinfield/ux-ui-skills` | `.agents/skills/anti-slop-audit/` | MIT | Eleven-item generic-UI detection checklist. | Ran against the initial screens (INITIAL-UI-AUDIT §5) and again after the redesign (§VISUAL-QA). |
| 5 | `grounding-before-designing` | `taylorwinfield/ux-ui-skills` | `.agents/skills/grounding-before-designing/` | MIT | Verify real tokens, components and data shapes before referencing them. | Used the verified token list in `tailwind.config.ts` and `globals.css`; no invented classes or fields. |
| 6 | `visual-hierarchy-and-type` | `taylorwinfield/ux-ui-skills` | `.agents/skills/visual-hierarchy-and-type/` | MIT | Assign a ranked focal order with real size/weight/colour/space signals. | Built the scan order for auth, property cards, search and workspace headers. |
| 7 | `designing-states-not-screens` | `taylorwinfield/ux-ui-skills` | `.agents/skills/designing-states-not-screens/` | MIT | Design empty, loading, error and partial states. | Restyled Empty/error states and verified auth error/loading states stay intact. |
| 8 | `ui-anti-slop-codex` | `victorbenazzi/ui-anti-slop-codex` | `.agents/skills/ui-anti-slop-codex/` | MIT | Visual contracts, token discipline, screenshot QA workflow. | Screenshot-based iteration loop at 1440/768/390/320 and RTL. |
| 9 | `hallmark` | `Nutlope/hallmark` | `.agents/skills/hallmark/` | MIT (license included) | Anti-AI-slop floor, critique, material honesty. | Applied the floor: real tokens, no invented metrics, no `transition: all`, no meaningless decoration; used `overflow-x: clip`, focus-visible and reduced-motion checks. |
| 10 | `impeccable` | `pbakaus/impeccable` | `.agents/skills/impeccable/` (68 files) | Apache-2.0 | Design critique and refinement workflow. | Used for the critique pass between visual batches (remove one accessory; tighten spacing). |
| 11 | `better-accessibility` | `jakubkrehel/skills` | `.agents/skills/better-accessibility/` | MIT | Focus, keyboard, hit areas, accessible forms/errors. | Checked auth labels, password toggle, focus order, 44px targets and error announcements. |
| 12 | `frontend-ui-engineering` | `addyosmani/agent-skills` | `.agents/skills/frontend-ui-engineering/` | MIT | Production-quality accessible responsive UI engineering. | Guided responsive auth layout, RTL-safe classes and image handling. |
| 13 | `modern-web-guidance` | `GoogleChrome/modern-web-guidance` | `.agents/skills/modern-web-guidance/` (218 files) | Apache-2.0 | Current web platform practices for forms, dialog, responsive and dark mode. | Checked modern CSS usage (`dvh`, focus-visible, reduced motion, native inputs) without adding dependencies. |
| 14 | `emil-design-eng` | `emilkowalski/skills` | `.agents/skills/emil-design-eng/` | MIT | Interaction polish, animation decisions and invisible details. | Kept transitions to local feedback only; no entrance animations or scroll effects; verified reduced motion. |

Attribution and license notes are also stored in `.agents/skills/ATTRIBUTION.md`.
Every skill has a pinned commit and content hash in `skills-lock.json`.

## 3. How skills actively guided the work

- **Before coding:** `frontend-design`, `grounding-before-designing` and
  `visual-hierarchy-and-type` produced the creative direction and a verified token
  vocabulary (existing chalk/ink/terracotta/zellige tokens plus Fraunces/Inter).
- **During coding:** `frontend-ui-engineering`, `better-accessibility`,
  `web-design-guidelines`, `modern-web-guidance`, `emil-design-eng` and
  `vercel-react-best-practices` were applied to the auth layout, forms, cards and
  workspace components.
- **After each visual batch:** `ui-anti-slop-codex`, `impeccable`, `hallmark`,
  `designing-states-not-screens` and `anti-slop-audit` drove the screenshot
  review, the "remove one accessory" cuts and the final item-by-item checklist in
  `VISUAL-QA-REPORT.md`.

## 4. Considered and not installed

| Source / skill | Reason |
| --- | --- |
| `aladicf/better-web-ui` — `forms` (and other skills in that repo) | Installed then **removed**: the repo uses a custom source-available/non-proprietary license with copyleft-style conditions, not MIT. Not suitable for a private product. |
| `aladicf/better-web-ui` — `add-ui`, `adapt`, `arrange`, `animate`, `colorize`, `distill`, `empty-state` | Same non-standard license; overlapping guidance already covered by installed skills. |
| `Leonxlnx/taste-skill` | Useful art-direction subskills, but large duplicate of `frontend-design`/`hallmark`; not needed for a product UI refinement. |
| `nextlevelbuilder/ui-ux-pro-max-skill` | Its `design` skill mixes logo/CIP/slide generation and external AI image services; out of scope and adds risky tooling. |
| `VectorLabAU/skills` (`ux-audit`, forms, microcopy) | `ux-audit` is designed to audit against the whole VectorLab skill set; installing only part would leave missing dependencies. Guidance overlaps installed skills. |
| `pbakaus/impeccable` already covers critique; other impeccable variants | Single install with 68 reference files is sufficient. |
| `arez-xd/ux-ui-design-taste` | One general design-taste skill; overlap with `frontend-design` and `hallmark`. |
| `thakur698/universal-ui-skills` (`ui-visual-qa`, `ui-creative-director`, etc.) | Broad 26-skill bundle with overlapping QA/motion skills; visual QA is covered by `impeccable`/`hallmark` + the browser tools. |
| `finfin/awesome-frontend-skills` | Curated list only; no `SKILL.md` files found. |
| `taylorwinfield/ux-ui-skills` — `interaction-craft` | Motion/interaction covered by `emil-design-eng`; avoids duplicates. |

## 5. Verification

- `.agents/skills/` contains 14 skill folders with real `SKILL.md` files.
- `npx skills list`: shows all 14 installed skills with sources.
- `npx skills check`: "All project skills are up to date".
- `skills-lock.json`: 14 entries with pinned commits and computed hashes.
- `AGENTS.md` (user file) was not modified; no existing agent configuration was
  overwritten.
