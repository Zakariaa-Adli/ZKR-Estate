# Third-party skills attribution

These skills are installed in the project at `.agents/skills/` with the official
`skills` CLI (`npx skills add`, universal agent, copy mode). Source, pinned commit
and content hash for each skill are recorded in `skills-lock.json` at the repo
root.

| Installed skill | Source repository | Upstream path | License |
| --- | --- | --- | --- |
| `frontend-design` | `anthropics/skills` | `skills/frontend-design/SKILL.md` | Apache-2.0 (license text kept in `.agents/skills/frontend-design/LICENSE.txt`) |
| `web-design-guidelines` | `vercel-labs/agent-skills` | `skills/web-design-guidelines/SKILL.md` | No repository license file. Public Vercel Labs repository; attribution kept here. |
| `vercel-react-best-practices` | `vercel-labs/agent-skills` | `skills/react-best-practices/SKILL.md` | MIT (declared in the skill frontmatter). |
| `anti-slop-audit` | `taylorwinfield/ux-ui-skills` | `skills/anti-slop-audit/SKILL.md` | MIT |
| `grounding-before-designing` | `taylorwinfield/ux-ui-skills` | `skills/grounding-before-designing/SKILL.md` | MIT |
| `visual-hierarchy-and-type` | `taylorwinfield/ux-ui-skills` | `skills/visual-hierarchy-and-type/SKILL.md` | MIT |
| `designing-states-not-screens` | `taylorwinfield/ux-ui-skills` | `skills/designing-states-not-screens/SKILL.md` | MIT |
| `ui-anti-slop-codex` | `victorbenazzi/ui-anti-slop-codex` | `SKILL.md` | MIT |
| `hallmark` | `Nutlope/hallmark` | `skills/hallmark/SKILL.md` | MIT (license text kept in the skill folder) |
| `impeccable` | `pbakaus/impeccable` | `.agents/skills/impeccable/SKILL.md` | Apache-2.0 |
| `better-accessibility` | `jakubkrehel/skills` | `skills/better-accessibility/SKILL.md` | MIT |
| `frontend-ui-engineering` | `addyosmani/agent-skills` | `skills/frontend-ui-engineering/SKILL.md` | MIT |
| `modern-web-guidance` | `GoogleChrome/modern-web-guidance` | `skills/modern-web-guidance/SKILL.md` | Apache-2.0 |
| `emil-design-eng` | `emilkowalski/skills` | `skills/emil-design-eng/SKILL.md` | MIT |
| `rtl-ready` | `essaadarbeh/rtl-ready` | `plugins/rtl-ready/skills/rtl-ready/` | MIT (license text kept in `.agents/skills/rtl-ready/LICENSE`) |
| `localize-design` | `wxrks-builders/localization-skills` | `skills/localize-design/` | MIT (license text kept in `.agents/skills/localize-design/LICENSE`) |
| `localize-code` | `wxrks-builders/localization-skills` | `skills/localize-code/` | MIT (license text kept in `.agents/skills/localize-code/LICENSE`) |

`aladicf/better-web-ui` (`forms`) was removed because its license is not MIT and
requires derivatives to stay source-available and non-proprietary.

Upstream license texts remain in their repositories at the pinned commits in
`skills-lock.json`. No upstream install scripts were executed; the CLI only
cloned the repositories and copied the selected skill folders.
