# M5 — Reassessment of M4 remaining issues

Date: 2026-12-24. Source: `discovery/m4/REMAINING-ISSUES.md`,
`SECURITY-REVIEW.md`, `MERGE-READINESS.md`, plus source review.

## Severity classification and action

| Issue (M4) | Class | M5 decision |
| --- | --- | --- |
| CSP is report-only and allows `'unsafe-inline'` scripts/styles | **Medium** | Not changed. Enforcing CSP needs nonces/hashes for Next.js inline hydration and the inline theme script, plus a production HTTPS/CSP report decision. Remaining action: implement nonce middleware and test in a staging deployment before switching `Content-Security-Policy-Report-Only` to enforcing. Do not enforce as-is. |
| Rate limiter fail-open on database errors | Medium (accepted trade-off) | Not changed. The limiter is documented as fail-open so a DB outage does not lock users out; authentication still needs the DB. Remaining action: decide fail-closed or a local in-memory emergency bucket per deployment. |
| Rate limiter missing on appointment PATCH and favorites toggle | Medium | **Fixed** (`e5f2d16`): added `appointmentUpdateUser` (30 / 5 min per user) on `PATCH /api/appointments` and `favoriteUser` (60 / 5 min per user) on `POST /api/favorites`, returning 429 with `Retry-After`. Read endpoints remain unlimited by design. |
| JWT role/name/avatar only refreshed at sign-in | Medium | **Fixed** (`e5f2d16`): `jwt` callback reloads role, name, avatar and email from the database at most every 30 seconds and on every new sign-in keeps the existing immediate update. A deleted/missing user keeps the previous claims; the 30 s cache keeps DB load low. Help text still recommends re-signing in for immediate refresh. |
| Shared demo seed password (`password123`) | Medium (ops) | Not changed: local seed/demo only. Remaining action: never run this seed in production; rotate or disable demo accounts if a shared environment exists. |
| Maintenance mode stored but not enforced | Medium (product gap) | Not changed; the UI states it is not enforced. Needs a product decision on the visitor maintenance page and read path. |
| Register at 320×700 has a ~7 px document scroll | Low | Not changed; no control clipped. Rechecked typography at 320 Arabic/English without new overflow. |
| Native `datetime-local` placeholder uses browser locale | Low / accepted | Browser-native control; not changed. |
| Mobile workspace top bar shows logo mark only (<768) | Low / accepted | Intentional to fit 320; full name is in the drawer. |
| 768–1023 sidebar icon rail | Low / accepted | Intentional; rail controls keep `aria-label`/`title` (verified at 768: labels present, no overflow). |
| Dark chart accent arbitrary `#E58A5F` | Low | Not changed; replace when a light terra token exists. |
| Dark accent text contrast on `dark:text-terra` | Low | Not changed; borderline for small text, design-token decision. |
| Image preload warnings (property images/hero) | Low | Still present (4 image preload warnings on home). Font unused-preload warning was addressed by trimming Fraunces weights and not preloading Arabic families. Remaining action: tune `priority`/preload hints for card images. |
| React 18 deprecation notice, 9 eslint warnings | Low | Pre-existing; unchanged (lint 0 errors, 9 warnings). |
| E2E are API/HTTP-level; no remote CI run | Accepted limitation | Extended with a locale test (default EN + ES/FR/AR HTML); browser/DOM checks were manual in this pass. |
| Email verification, password reset, role-management UI/API, uploads, public agent profile, public sort/pagination, read/unread UI | Accepted product limitations | Out of scope; not changed. |

**Critical:** none found. **High:** none found.

## New M5 findings addressed

- Arabic hero/CTA/body copy in French was still English (`Find a place…`,
  `Browse properties`, `call home`, `List your property`, hero paragraph).
  Fixed with natural French translations; default locale is now English.
- Several UI strings bypassed `t()` (`toast-provider` aria-labels, modal close
  label, login/register email placeholder, dashboard spec abbreviations).
  Fixed and covered by the localization-completeness test.
- Default language was French; changed to English per requirement, with FR/AR
  preserved and ES added.

## Remaining security work (documented, not silently skipped)

1. CSP nonce/hash migration and enforcement in a real deployment.
2. Decide rate-limiter degraded mode; add monitoring on fail-open logs.
3. Production HTTPS, secure cookies, strong `AUTH_SECRET` via environment.
4. Production seed/demo credential policy.
5. Optional: rate-limit read endpoints if traffic abuse is observed.

No security control was weakened to make tests pass.
