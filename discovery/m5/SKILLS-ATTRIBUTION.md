# M5 — Third-party skill research and attribution

Existing skills in `.agents/skills/` were reviewed and reused:
`frontend-design`, `web-design-guidelines`, `visual-hierarchy-and-type`,
`grounding-before-designing`, `anti-slop-audit`, `impeccable`,
`better-accessibility`, `vercel-react-best-practices`.

Gap found: no installed skill covered Arabic/RTL typography or four-language
localization checks. Three skills were cloned, their source and license
inspected, and only the relevant skill folders copied into `.agents/skills/`.
No upstream install scripts were executed.

| Skill | GitHub repository | Upstream path | Pinned commit | License |
| --- | --- | --- | --- | --- |
| `rtl-ready` | https://github.com/essaadarbeh/rtl-ready | `plugins/rtl-ready/skills/rtl-ready/` (SKILL.md + references) | `42f803c5b6c60f95afa41a3c64609a039396f3ee` | MIT (copyright Essa Adarbeh; text in `.agents/skills/rtl-ready/LICENSE`) |
| `localize-design` | https://github.com/wxrks-builders/localization-skills | `skills/localize-design/` | `ea0ceaa95627363665681de8ac5f343e3c5b7873` | MIT (copyright wxrks; text in `.agents/skills/localize-design/LICENSE`) |
| `localize-code` | https://github.com/wxrks-builders/localization-skills | `skills/localize-code/` | `ea0ceaa95627363665681de8ac5f343e3c5b7873` | MIT (copyright wxrks; text in `.agents/skills/localize-code/LICENSE`) |

`skills-lock.json` and `.agents/skills/ATTRIBUTION.md` were updated with these
entries. Rejected/not installed: `i18nstack` (large 55-skill bundle, mostly
unrelated languages), `MasrKit` and `arabic-rtl-skill` (overlapping content;
`rtl-ready` + `localize-*` gave the best direct coverage for this stack),
calligraphy generators (out of scope).

How the skills were applied:

- `rtl-ready`: Arabic display and body font loading, no letter-spacing or
  italics on Arabic, 1.7+ body line height, `<bdi dir="ltr">` isolation for
  prices/phones, directional icon mirroring, logical CSS verification.
- `localize-design`: language switcher with native names, layouts that grow
  with translations, no fixed widths on text, translated validation/ARIA,
  font stacks per script, line height for Arabic marks.
- `localize-code`: all user-facing text in `t(en, fr, ar, es)`, `Intl` for
  dates/numbers/prices, `<html lang dir>` from the active locale, metadata per
  locale, regression check (`tests/i18n.test.ts`) for missing translations.
