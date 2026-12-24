# M4 — Security Review

Date: 2026-12-24
Scope: source review of auth/authorization/validation/rate-limit code and API
routes plus live HTTP probes via the E2E suites. This is a focused review, not
a penetration test or a full threat model.

## 1. Controls verified live

| Area | Observed behaviour |
| --- | --- |
| Anonymous access | `/dashboard` and `/admin` redirect (307) to login; `/api/users` and `/api/admin/settings` return `401` |
| Role boundaries | USER and AGENT are redirected (307) from `/admin` pages and get `403` from admin APIs; ADMIN gets `200` on `/admin` and `/api/users` |
| Registration | Valid registration returns `201` and creates a `USER` even if a role is sent; duplicate e-mail returns `409` (case-insensitive check); malformed body returns `400` |
| Login/session | Wrong password rejected (`401`); expired signed session token rejected (protected API `401`, page `307`); logout clears the session |
| Ownership | Non-owner property mutation is refused and leaves the row unchanged; USER cannot access agent-only mutation paths (`401`/`403`) |
| Messaging | Conversation list/send only covers the signed-in participant’s thread; an agent cannot read another user’s thread. Admin messages view is explicitly read-only |
| Profile | Profile update rejects a `javascript:` avatar URL (`400`); responses expose only safe profile fields (no password/hash) |
| Invalid IDs | Unknown property ID returns 404 page / safe API error; invalid IDs return `400`/`404` without stack traces |
| Admin settings | Invalid e-mail rejected (`400`); valid update persisted (`200`) and baseline restored (`200`); no arbitrary keys are accepted by the settings API (source review + E2E) |
| Health endpoint | `GET /api/health` returns only `{"status":"ok"}` and not database/version details |

## 2. Response headers observed (`curl -sI`)

Both `/` and `/api/health` return:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains`
- `Content-Security-Policy-Report-Only: default-src 'self'; script-src 'self'
  'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:
  https://images.unsplash.com; font-src 'self' data:; connect-src 'self';
  frame-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'self';
  object-src 'none'`
- `Cache-Control` on the HTML page is `private, no-cache, no-store,
  max-age=0, must-revalidate`; API responses are not cached.

Notes:

- CSP is **report-only**. `'unsafe-inline'` is allowed for scripts and styles,
  so it would not stop an injected inline script if enforced as-is.
  `frame-ancestors 'none'` is also only in the report-only policy; clickjacking
  protection currently relies on the enforcing `X-Frame-Options: DENY`.
- HSTS is sent even on localhost HTTP (it has no effect until served over
  HTTPS). Production must be HTTPS with secure cookies.
- The only browser CSP reports during QA were caused by this harness evaluating
  JavaScript strings (no `'unsafe-eval'` in the policy); they are not evidence
  of an app vulnerability.

## 3. Known risks and incomplete controls (not changed in M4)

1. **CSP not enforced and uses `'unsafe-inline'`** — recommended next step:
   move to nonces/hashes for scripts and styles, then switch from
   `Report-Only` to enforcing after verifying Next.js and the allowed image
   host.
2. **Rate limiter is fail-open and not applied everywhere** — source review of
   `src/lib/rate-limit.ts` and the API routes shows limiter coverage on login/
   register/message/appointment creation paths, but appointment status PATCH,
   favorites toggle and read endpoints have no limiter; on limiter database
   failure the request is allowed through. Auth/message/appointment creation
   limits are exercised by the existing E2E suite. Consider adding coverage and
   an explicit fail-closed/degraded policy.
3. **JWT claims are a snapshot** — name, avatar and role are refreshed only at
   next sign-in. A database-side role change (the only supported role-change
   path) does not take effect until the user signs in again; admin UI and help
   text tell the operator this, but there is no token refresh/invalidation
   mechanism.
4. **Shared demo credentials** — `prisma/seed.ts` creates three accounts with a
   shared password for local demo use. It is documented as local-only but is a
   production risk if the seed is run there.
5. **Missing account features** — no e-mail verification, password reset,
   account lockout beyond throttling, MFA, role-management UI/API, or session
   management UI. These are product gaps, not regressions.
6. **Maintenance mode is stored but not enforced** — admin settings saves the
   flag; no middleware/route gate currently reads it. The UI states this
   explicitly.
7. **Local HTTP cookie** — the session cookie is non-secure on plain HTTP
   localhost; deployment must enforce HTTPS, `Secure` cookies and a strong
   `AUTH_SECRET` injected through the environment.
8. **Avatar/images** — only local paths and `https://images.unsplash.com` are
   accepted for avatars; unsupported schemes such as `javascript:` are
   rejected. There is no file upload, so no upload validation surface exists.

## 4. Secrets, dependencies and repository hygiene

- `.env` is ignored (`.gitignore:76`) and was never staged; the local
  `AUTH_SECRET` is random and the database password exists only in the ignored
  file/OS temp PostgreSQL instance.
- `.m4-local/` (PG launcher, fixture script, resize helper, logs) was deleted
  before commit.
- `embedded-postgres` was installed in the OS temp folder, is not in
  `package.json`/lockfile and is not a project dependency.
- `npm audit` (full tree) and `npm audit --omit=dev`: **found 0 vulnerabilities**
  at the time of this run.
- No secrets were present in tracked captures/reports; screenshots show only
  the seeded demo e-mail addresses and synthetic QA phone numbers.
- User-owned changes (`D public/logo/zkr.jpg`, untracked `ZKR Monochrome`
  logo file, `AGENTS.md`) were not staged or modified.

## 5. Review limits

- No DAST scanner, fuzzing, SAST tool, secret scanner or manual penetration
  test was run.
- Availability/DoS testing, CSV/upload handling, email header injection,
  third-party services and production infrastructure (TLS, proxy, DB roles)
  were not in scope.
