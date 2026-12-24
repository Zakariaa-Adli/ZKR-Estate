# M5 — Premium Typography, Multilingual Polish & Final Review

Date: 2026-12-24
Branch: `m5/typography-multilingual`
Base: `m4/full-product-qa` @ `7a936f9` (`docs(m4): record QA commit hashes`)
Implementation commit: `e5f2d16f787321f34755195433e9dbafcccb30dc`
`main` / `origin/main`: `c589c1c` — not merged.

## 1. Type system

### Font research and final selection

| Role | Selected family | Source / license | Why |
| --- | --- | --- | --- |
| Latin display | **Fraunces** (400, 600 + italic; variable) | Google Fonts, SIL OFL | Kept: the high-contrast editorial serif of the approved Atlantique Editorial / Le Folio identity, with a true italic for the hero accent line. |
| Latin UI and body | **Inter** (variable) | Google Fonts, SIL OFL | Kept: neutral screen face, full Latin/accents coverage for EN/FR/ES, tabular figures for prices and statistics. |
| Arabic display | **Lalezar** (400) | Google Fonts, SIL OFL 1.1; designed by Borna Izadpanah | Replaced Noto Naskh Arabic. Heavy Persian/Arabic poster display face; bold, confident Arabic headlines with an editorial poster feel. |
| Arabic UI and body | **IBM Plex Sans Arabic** (400–700) | Google Fonts, SIL OFL | Kept: highly readable Arabic UI face; complete weights for real semibold/bold, no fake bold. |

**SHEKANJ request:** the typeface shown in the supplied reference is
[SHEKANJ](https://tptq-arabic.com/fonts/shekanj/about) by Amir Mahdi Moslehi /
TPTQ Arabic (Nastaʿlīq/Ruqʿah/Naskh display, TDC 2025 winner). It is a
**commercial font** sold at €96 per style with separate web licensing; no
open-source or free web files exist, so its `.woff2` files were **not**
downloaded, copied or embedded. **Lalezar** was chosen as the closest free,
license-safe Arabic display face with the same bold poster/editorial energy.
If the owner buys a SHEKANJ web license, only the `--font-ar-display`
declaration in `src/app/layout.tsx` and `src/app/globals.css` needs to change.

### Implemented typography changes

- Added and applied **semibold (600) display headings** across the app (previously medium 500), with optical sizing, kerning and lining numerals for `.font-display`; headings use `text-wrap: balance`.
- Arabic display now uses **Lalezar at its real 400 weight** (no synthetic bold: `font-synthesis-weight: none`); Arabic headings are heavier and more expressive than the previous Noto Naskh weight.
- Arabic body keeps IBM Plex Sans Arabic with 1.75 line height, `letter-spacing: 0`, no italics (`font-style: normal` on RTL italic/em), and `rtl` tracking resets.
- Latin pages preload only Latin font files; Arabic families are `preload: false` and load from the stylesheet when Arabic glyphs render.
- Fraunces weights trimmed to the used set (400, 600 + italic) to avoid unused font preloads.
- Type scale kept from the validated M3/M4 system and now paired with stronger weight contrast: hero 36–72 px, page titles 30–38 px, section titles 28–40 px (mobile→desktop), cards 20–30 px, prices 24–32 px, body 14–16 px. Arabic sizes follow the same scale; Lalezar's tall forms were checked at 320/390/1440.
- Responsive checks at 1440, 768, 390 and 320, light and dark.

## 2. Four-language localization

Languages: **English (default)**, **Français**, **العربية (RTL)**, **Español**.

- Translator signature is `t(en, fr, ar, es)`; **all 434 unique UI strings** and **36 dynamic/template strings** now carry four languages across public pages, auth, property detail/cards/filters, dashboards (user/agent/admin), forms, modals, toasts, empty/error states, labels, ARIA labels and metadata.
- New visitor default: `en`, `lang="en"`, `dir="ltr"`, English title and description. Cookie `zkr-locale` (1 year) + `localStorage` remember the choice. Changing language updates `<html lang dir>`, title, meta description, navigation and server-rendered content without losing the route or session.
- `LOCALIZATION.md` records languages, rules, un-translated names and the glossary.
- Dates, numbers and prices use `Intl`: `en-MA` (`3,200,000 MAD`), `fr-MA` (`3 200 000 MAD`), `es-ES` (`3.200.000 MAD`), `ar-MA-u-nu-latn-ca-gregory` (Western digits, Arabic month names); rental suffixes `/month`, `/mois`, `/شهر`, `/mes`.
- Language switch shows EN / FR / AR / ES with native-language accessible names (`English`, `Français`, `العربية`, `Español`).
- `tests/i18n.test.ts` fails if any `t()` call does not have four non-empty arguments and checks locale helpers and formatting.

## 3. Arabic RTL verification (browser)

- `html lang="ar" dir="rtl"`; `<title>` is Arabic; hero headline is Lalezar 400 at 72 px (desktop), 42 px (390), 36 px (320); `letter-spacing: normal`; body line-height 1.75; nav/search mirrored; no horizontal overflow (`scrollWidth - innerWidth = -8`, i.e. no overflow) at 1440, 390 and 320; no clipped interactive/text elements at 390/320.
- Arabic admin overview in dark mode at 1440 and 390: Lalezar headings, RTL sidebar on the right, charts/tables mirrored, no overflow.
- Arabic before/after captures: `home-ar-*-naskh.png` (Noto Naskh, before) vs `home-ar-*.png` (Lalezar, after); `admin-ar-dark-1440-naskh.png` vs `admin-ar-dark-1440.png` / `admin-ar-dark-390.png`.

## 4. Captures (`discovery/m5/captures/`)

| File | Shows |
| --- | --- |
| `home-en-1440.png` | English default home, Fraunces semibold hero |
| `home-fr-1440.png` | French home with translated hero and CTAs |
| `home-es-1440.png` | Spanish home |
| `home-ar-1440.png`, `home-ar-390.png`, `home-ar-320.png` | Arabic RTL home with Lalezar headlines |
| `home-ar-*-naskh.png` | Arabic before captures (Noto Naskh) |
| `admin-ar-dark-1440.png`, `admin-ar-dark-390.png`, `admin-ar-dark-1440-naskh.png` | Arabic dark admin before/after |
| `dashboard-fr-1440.png`, `dashboard-fr-768.png` | French user/admin dashboard and 768 icon rail |

Screenshots are taken with the local Chromium preview at 1440×1000 / 390×844 / 320×700; the capture canvas is scaled for some images, but DOM measurements were read at the real viewport sizes.

## 5. Final checks

See `VERIFICATION.md` and `ISSUE-REVIEW.md`. Skills sources/licences:
`SKILLS-ATTRIBUTION.md`. Known limitations are listed in `VERIFICATION.md`.
