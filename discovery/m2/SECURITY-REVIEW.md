# M2 — Security Review

Date: 2026-12-23
Scope: M2 frontend changes on branch `m2/frontend-design`
(commit `a3535fc`).

## Summary

No backend file was changed. All M0 security controls remain in place. Frontend
changes preserve server-side authorization, use existing validated APIs, and add
no new dependency or external script.

## M0 controls preserved

| Control | Status |
| --- | --- |
| Role checks and ownership checks in API routes | Unchanged (`/api/properties`, `/api/properties/[id]`, `/api/appointments`, `/api/messages`, `/api/users`, `/api/users/[id]`, `/api/admin/settings`, `/api/favorites`). |
| Auth.js credentials flow + JWT session | Unchanged. Login and register continue to use `signIn("credentials")` and `POST /api/users`; no session or verification logic was altered. |
| Login/register/message/appointment rate limits | Unchanged; UI shows localized messages for 429 responses and auth `rate_limited`. |
| Safe selects (no password hash) | Unchanged; frontend consumes existing endpoints and does not request extra fields. |
| Image URL allowlist (`/…` local or `https://images.unsplash.com`) | Unchanged on the server; property form and profile form validate against the same `isAllowedImageUrl` and show the same constraint. |
| Secure redirects | Login keeps the `startsWith("/") && !startsWith("//")` check on `callbackUrl`; default `/dashboard`. |
| Security headers / CSP report-only | `next.config.mjs` untouched. |
| `/dashboard` and `/admin` auth gate | Server layouts still call `auth()` and redirect (`/login`, or `/dashboard` for non-admin on `/admin`). |

## Frontend-specific review

- **No `dangerouslySetInnerHTML`** in the codebase; user content (titles, messages,
  descriptions, notes) is rendered as React text. Message bodies use
  `whitespace-pre-wrap` without HTML interpretation.
- **No secrets in client code.** No environment variables are read in client
  components. `i18n.ts` contains only public brand/contact constants.
- **Data exposure.** Error states show generic localized text; server error details
  are logged server-side only. Profile email is read-only; API still enforces own
  profile or admin.
- **Authorization in UI vs server.** UI hides agent CRUD for non-agents and shows a
  clear notice, but the API remains the enforcement point (`canCreateProperty`,
  `canManageProperty`, `canUpdateAppointmentStatus`). Appointment actions shown
  match server rules: agent/admin confirm/decline; booking user cancel only.
- **Favorites / messages / appointments** use only existing POST/PATCH endpoints
  with JSON bodies; no client-trusted role or ownership data is sent beyond IDs.
- **Images.** Property cards and gallery use `next/image` with `sizes`; the logo
  uses `next/image unoptimized` from a local path. Remote avatars are limited to the
  existing allowlist on write; `Avatar` renders initials when no URL exists.
- **External links** in the footer use `target="_blank" rel="noopener noreferrer"`.
- **New dependency risk:** none (`package.json` unchanged). Removed `zustand` usage
  remains as an unused dependency; no new package was installed.
- **Client error boundary** (`src/app/error.tsx`) logs the error and shows a static
  bilingual message; it does not expose stack traces to users.

## Findings / risks

1. **Logo asset is uncommitted.** Since the user's logo change was not committed,
   deploying the branch without `public/logo/ZKR-Monochrome Black.jpg` produces a
   missing image (no security impact). Commit the user asset before deploy.
2. **Missing `AUTH_SECRET` in local runs** makes Auth.js log `MissingSecret`; this is
   configuration, not code. Production must define `AUTH_SECRET` and `DATABASE_URL`.
3. **Admin help role text** explains that roles are changed in the database because
   no API/UI exists for role changes. No hidden/fake admin capability was added.
4. **Maintenance mode** is stored and displayed but not enforced; the UI states this
   clearly so admins are not misled.
5. **Password fields** use `type="password"` by default and only reveal on explicit
   toggle; `autoComplete` is set (`current-password` / `new-password`).
6. **No client-side logging of user content** beyond the generic console error on
   unhandled exceptions.

## Security conclusion

No new security regression was identified in the reviewed M2 diff. Live API
authorization and rate-limit behaviour were not re-executed because PostgreSQL is
unavailable; the existing E2E suite should be run against a seeded environment
before release.
