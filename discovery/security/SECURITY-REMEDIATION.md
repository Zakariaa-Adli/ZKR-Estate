# ZKR Estate — Production Demo-Account Security Remediation

> **Portfolio update (2026-12-27):** The owner chose to keep the seeded demo accounts for the public portfolio demo. The production account-removal, property-transfer and `AUTH_SECRET` rotation steps below are therefore **not planned** for this portfolio release. The verified code safeguards remain in force: Argon2id password hashing, legacy bcrypt verification, and the production seed guard. No production database or secret was changed by the portfolio work.

Date: 2026-12-26
Branch: `security/production-demo-account-remediation` (from `main` @ `dd73417aa14b0af58b824982033cb07ca1205723`)
Pull request: **#13** — https://github.com/Zakariaa-Adli/ZKR-Estate/pull/13 (open; do not merge until production owner actions are complete and verified)
Code commits: `81c020c` (seed guard and security tests), `fa5941b` (documentation and owner runbook); this report's evidence files are in `discovery/security/evidence/`.
Production: `https://zkr-estate.vercel.app` (still deployed at `dd73417`; no production data or secrets were changed by this branch)

## 1. Status summary

| Item | Status | Evidence |
| --- | --- | --- |
| Production read-only baseline | **VERIFIED** | `/api/health` 200; `/api/properties` 200 with 9 listings, all owned by the demo AGENT; anonymous `/dashboard` and `/admin` 307 to `/login`; protected APIs 401; session null; security headers and cookie flags present. |
| Production demo accounts active before remediation | **VERIFIED (from PR #11; not re-logged in)** | PR #11 recorded successful sign-in for all three seeded roles on production. Production code and database state are unchanged since that report. This pass intentionally did not repeat sign-in attempts (login updates rate-limit rows). Public listing data still shows the demo AGENT as owner of all 9 listings. |
| Production seed guard | **VERIFIED** | Code guard refuses `NODE_ENV=production`, any `VERCEL_ENV`, and `VERCEL=1` before any database access. Unit tests (5), E2E seed-safety test, and CLI runs prove exit code 1, no DB writes, and local/test seeding still works. |
| Production demo sessions invalidated / `AUTH_SECRET` rotated | **PENDING OWNER ACTION** | No Vercel token/CLI or production environment access exists in this workspace. The rotation procedure is verified locally: a JWT signed with the previous secret is rejected after rotation; replacement accounts sign in again. |
| Replacement production ADMIN/AGENT accounts | **PENDING OWNER ACTION** | Requires owner-approved real email addresses and owner-controlled passwords. No placeholder accounts were created. |
| Production property transfer (9 listings) | **PENDING OWNER ACTION** | Read-only production check: 9 listings still owned by demo AGENT. Procedure rehearsed on a disposable database: 9/9 moved in a transaction, all other fields identical. |
| Production demo-account deletion/disablement | **PENDING OWNER ACTION** | No production database access. Procedure rehearsed locally: 3 demo roles deleted after transfer; all three logins rejected; 9 listings intact. |
| Production post-remediation verification (all 3 demo roles rejected, real accounts, 9 listings) | **NOT VERIFIED** | Cannot be tested until the owner completes the actions in section 6. |
| CSP enforcement | **NOT VERIFIED as safe — kept report-only** | Enforcing the current policy locally produced `script-src blocked eval` violations on `/login`, `/register`, and `/dashboard/properties` (7 of 21 browser checks). It remains report-only; see section 4. |
| Seed/public credential exposure in repo | **VERIFIED** | Local-only demo credentials are in `prisma/seed.ts`, `README.md`, tests, and historical discovery docs/history. History was not rewritten. Production prevention is the seed guard plus account removal and secret rotation. |

**Overall:** Production is **not security-remediated yet**. The code and tests that prevent recurrence are verified, but the owner-controlled production steps (real accounts, property transfer, demo account removal, `AUTH_SECRET` rotation, redeploy, post-check) remain **PENDING OWNER ACTION**.

## 2. Confirmed findings

### Critical — seeded demo accounts in production

- `prisma/seed.ts` creates three accounts (ADMIN, AGENT, USER) with one shared bcrypt hash of a public default password.
- PR #11 verified that all three signed in on `https://zkr-estate.vercel.app` with the default password; the admin overview showed 3 users, 9 properties, 1 agent, 1 admin.
- Production `/api/properties` (read again for this branch) returns 9 listings, all owned by the demo AGENT account. No password field is exposed.
- Because the repository is public, anyone can read the seed credentials and obtain ADMIN access while the demo accounts exist and the default password works.

### Critical data-loss hazard — cascade delete

- `Property.agentId` is declared `onDelete: Cascade`.
- Deleting the demo AGENT before moving its listings would delete all 9 properties (and cascade their favorites/appointments).
- Order is mandatory: backup → replacement accounts → verify accounts → dry-run → transfer all 9 properties in a transaction → verify → delete demo accounts → rotate `AUTH_SECRET` → verify.

### Sessions

- Credentials-only Auth.js v5, JWT sessions (24 h maxAge), no server-side session table usage for credentials.
- Roles/name/avatar are refreshed from the database at most every 30 s, but a deleted user's token is not revoked before expiry and the JWT callback keeps existing claims when the lookup returns no row.
- Rotating `AUTH_SECRET` invalidates every existing JWT. This is required after removing demo accounts so stolen demo admin sessions cannot survive.
- Local verification: a token signed with a different/previous secret is rejected (`/api/auth/session` null; `/dashboard` and `/admin` 307 to `/login`; protected API 401). Wrong-secret token test added to E2E.

### Authorization and authentication review (verified in source and tests)

- Public registration always creates `USER`; a supplied `role` is ignored (tested in E2E, including case-insensitive duplicates and invalid input).
- Profile `PATCH` allows only own profile and only name/phone/avatar; role fields are stripped by Zod (tested).
- Admin pages redirect non-admins to `/dashboard`; admin APIs return 401 for USER/AGENT; property create/update/delete and appointment status rules use `src/lib/authorization.ts` and are covered by unit and E2E tests.
- Passwords: bcrypt cost 10; hashes never returned by APIs; auth errors are generic. Minimum password length is 6 characters (pre-existing UX choice; not changed in this scope).
- Cookies observed on production: `__Host-authjs.csrf-token` and `__Secure-authjs.callback-url` with `Path=/; HttpOnly; Secure; SameSite=Lax`; session cookie over HTTPS (value not recorded).
- Rate limits in PostgreSQL: login 30/IP and 10/IP+email per 15 min, registration 5/IP/hour, plus per-user write limits. Limiter fails open on DB errors by design.
- CSRF protection is enforced by Auth.js; credential and sign-out POSTs without a valid CSRF token are rejected (tested).
- No admin role-management UI or API exists. Role changes are database-only (stated in the admin UI). Production replacement roles therefore need a reviewed database step by the owner.
- Not implemented (pre-existing scope limits, not expanded here): email verification, password reset, MFA, per-user session revocation UI, trusted-proxy enforcement outside Vercel.

### Content Security Policy

- `next.config.mjs` sends `Content-Security-Policy-Report-Only` with `'unsafe-inline'` scripts/styles.
- A local test with the same policy enforced was run on the production build across 21 browser sections (public pages, mobile drawer/language switch, theme toggle, login via UI, user dashboard, filter sheet, admin pages).
- Result: `script-src blocked eval` on `/login`, `/register`, and `/dashboard/properties` (the client form/validation stack). No feature broke in that run, but violating the policy is not safe enforcement.
- Decision: keep `Content-Security-Policy-Report-Only` and document exactly why. Safe enforcement requires nonce/hash work and removing eval-based validation; that is outside this remediation scope.
- Other headers present and verified: HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, Referrer-Policy, Permissions-Policy.

## 3. Changes in this branch

Seed production guard:

- `prisma/seed-guard.ts` — `assertDemoSeedAllowed(env)`: refuses `NODE_ENV=production`, any `VERCEL_ENV` (production, preview, development), and `VERCEL=1`. Throws `DemoSeedBlockedError` with a safe message and no credentials.
- `prisma/seed.ts` — calls the guard as the first statement of `main()`, before the "Starting seed" log or any database query. Local development and disposable test seeding are unchanged.
- `tests/seed-guard.test.ts` — 5 unit tests: allows local/test/unset environments; blocks NODE_ENV=production; blocks all Vercel markers; spawns `prisma/seed.ts` under production markers with an unreachable database URL and proves exit code 1, safe message, and no seed action.
- `e2e/security.e2e.test.ts` — 3 E2E tests: seed guard refuses all production markers without changing user/property counts; JWT signed with another secret is rejected by session, dashboard, admin and protected API; JWT signed with the current secret is accepted.
- `README.md` — documents the production guard, the cascade-delete hazard, and links this report. No production-state claim is made.
- `next.config.mjs` — comment only: records the CSP enforcement test result and keeps report-only policy.
- `discovery/security/SECURITY-REMEDIATION.md` — this report and owner runbook.

No schema, migration, API contract, auth provider, dependency, or production configuration changes.

### CI/CD seed safety review

- `.github/workflows/ci.yml` `verify` job: runs `npm ci`, `prisma generate`, typecheck, lint, unit tests, build. It does **not** run the seed.
- `.github/workflows/ci.yml` `e2e` job: runs migrations and `npm run db:seed` against disposable local PostgreSQL service containers with `NODE_ENV` unset and no Vercel markers. The guard allows this. No workflow targets production.
- `package.json` `build` script is `prisma generate && next build`; it does not seed. No Vercel build hook in the repository runs the seed.
- Even if a Vercel build/deploy step tried to run `db:seed`, both `VERCEL_ENV` and `VERCEL=1` would block it.

## 4. Local verification evidence

Environment: Windows host, Node 24, local production build, disposable embedded PostgreSQL 16 at `127.0.0.1:55432`. No production connection was used for tests or the rehearsal.

| Check | Result |
| --- | --- |
| `npm run typecheck` | 0 errors |
| `npm run lint` | 0 errors, 9 pre-existing warnings |
| `npm test` | **35/35 passed** (5 files); previously 30/30, adds 5 seed-guard tests |
| `npm run test:e2e` | **39/39 passed** (3 files); previously 36/36, adds 3 seed-guard/session-invalidation tests |
| `npm run build` | PASS |
| `npx prisma validate` | Schema valid |
| Migration checks | `prisma migrate status` up to date; `prisma migrate diff` no drift (see final run log) |
| Seed guard CLI | `NODE_ENV=production`, `VERCEL_ENV=production`, `VERCEL=1` each exit 1 with "Refusing to run the demo seed"; no "Starting seed" output; local `npm run db:seed` unchanged |
| CSP enforcement test | 21 sections: 7 `script-src blocked eval` violations on `/login`, `/register`, `/dashboard/properties` → kept report-only |
| Published E2E coverage | Existing 36 tests also cover: registration role-escalation rejection, duplicate/invalid registration, login/logout, expired JWT rejection, CSRF rejection, USER/AGENT admin-route and admin-API denial, property ownership rules, appointment status rules, safe profile fields, 9 seeded listings |

### Local remediation rehearsal (disposable schema `security_rehearsal`, dropped after run)

Script: local Node script using the same Next.js production build, a fresh PostgreSQL schema created with the repository migrations, local seed, and a server started on a separate free port with a newly generated random `AUTH_SECRET`. No secret, password, or token was written to any report or log file.

Result: **22/22 checks passed**.

- Local seed still created 3 demo accounts and 9 properties in the disposable schema.
- Replacement local accounts were created and elevated to ADMIN/AGENT/USER in the database; roles verified.
- Dry-run listed all 9 property IDs; replacement agent role was valid.
- Transaction updated exactly 9 `Property.agentId` rows; 9 properties remained; demo agent owned 0; every other field (title, description, price, city, type, bedrooms, bathrooms, area, images, status, featured, createdAt, updatedAt) was identical before and after.
- The 3 demo accounts were deleted only after transfer; 9 properties remained identical afterward.
- Server started with a rotated `AUTH_SECRET`; a JWT signed with the previous secret returned null session and `/admin` redirected to `/login`.
- All three demo roles (ADMIN, AGENT, USER) failed to sign in after deletion.
- Replacement ADMIN, AGENT, USER signed in with their intended roles.
- Replacement ADMIN got `/admin` 200, `/api/users` 200, `/api/admin/settings` 200.
- Replacement AGENT was redirected from `/admin`, got 401 from `/api/users` and admin settings PATCH, and loaded `/dashboard/properties` 200.
- Replacement USER was redirected from `/admin`, got 401 from `/api/users` and property creation, and loaded `/api/favorites` 200.
- Public `/api/properties` returned all 9 listings, owned only by the replacement agent; homepage still rendered "Current selection".

Rehearsal limitation: synthetic local addresses were used only in the disposable schema; they are not production identities. Production still needs real owner-approved accounts. Evidence files: `discovery/security/evidence/rehearsal-results.json`, `discovery/security/evidence/csp-enforcement-probe.json`, `discovery/security/evidence/verification-summary.txt`.

## 5. Database backup and transfer evidence

- **Production backup:** not taken because this workspace has no production database access. **PENDING OWNER ACTION** — take a provider backup before any change and record the backup timestamp/ID privately.
- **Production transfer:** not executed. Read-only baseline shows 9 listings, all owned by the demo AGENT. **PENDING OWNER ACTION**.
- **Local rehearsal:** transaction affected 9 records; all 9 properties and all non-owner fields verified identical before and after transfer and after demo-account deletion. Evidence: local run log `REHEARSAL_DONE 22/22 passed` in the temporary QA tools folder; no credentials or secrets are present in it.

## 6. Owner runbook — production remediation

Run these steps in order. Do not skip or reorder. Do not paste passwords, tokens, or connection strings into chat, tickets, Git, screenshots, or this repository.

### Step 1 — Backup production database

1. Open the production PostgreSQL provider dashboard (the provider behind the Vercel `DATABASE_URL`).
2. Create a backup/snapshot and confirm it completed. Record the backup ID/time privately.
3. Never run `prisma migrate reset`, `db push`, or `db:seed` against production.

### Step 2 — Create real replacement accounts

1. The owner chooses the real emails and strong unique passwords. Do not reuse demo passwords and do not use placeholder identities.
2. Register both accounts through the production `/register` form, or through the owner's secure provisioning workflow. Registration always creates `USER`.
3. In a secure database session (provider SQL console or local `psql` with `DATABASE_URL` exported only in that shell), verify the accounts and assign roles:

```sql
-- Identify the seeded demo addresses in prisma/seed.ts; use real owner emails below.
SELECT id, email, role FROM "User"
WHERE email IN ('<real-admin-email>', '<real-agent-email>');

UPDATE "User" SET role = 'ADMIN', "updatedAt" = NOW()
WHERE email = '<real-admin-email>';

UPDATE "User" SET role = 'AGENT', "updatedAt" = NOW()
WHERE email = '<real-agent-email>';

SELECT id, email, role FROM "User"
WHERE email IN ('<real-admin-email>', '<real-agent-email>');
-- Expect one ADMIN and one AGENT.
```

### Step 3 — Verify replacement accounts before moving data

1. Sign in at `/login` with each real account (do not record passwords).
2. ADMIN: `/admin` 200, `/api/admin/settings` 200. AGENT: `/dashboard/properties` 200, `/admin` redirects to `/dashboard`, `/api/users` 401.
3. Ask the new AGENT to open the site; do not continue if either account cannot sign in or has the wrong role.

### Step 4 — Dry run and transfer the 9 properties (transaction)

Find the demo IDs from the seed addresses and the replacement agent ID from Step 2. Run in one transaction:

```sql
BEGIN;

-- Dry run: expect exactly 9 rows, all owned by the demo AGENT.
SELECT p.id, p.title, p."agentId", u.email
FROM "Property" p JOIN "User" u ON u.id = p."agentId"
WHERE u.email = '<seeded-demo-agent-email>';

-- Confirm target is one AGENT.
SELECT id, email, role FROM "User" WHERE id = '<replacement-agent-id>';

-- Transfer ownership only; no other column is changed.
UPDATE "Property"
SET "agentId" = '<replacement-agent-id>'
WHERE "agentId" = '<demo-agent-id>';
-- Must report UPDATE 9.

COMMIT;
```

Verify before deleting anything:

```sql
SELECT count(*) FROM "Property"; -- expect 9
SELECT count(*) FROM "Property" WHERE "agentId" = '<replacement-agent-id>'; -- expect 9
SELECT count(*) FROM "Property" WHERE "agentId" = '<demo-agent-id>'; -- expect 0
```

Also open `/properties` and several detail pages to confirm listings, images, prices, descriptions, and availability are intact. If the update count is not 9 or any count differs, stop and restore from the backup; do not delete accounts.

### Step 5 — Remove the three demo accounts

Only after Step 4 is verified. The schema has no deactivation flag, so deletion is the supported removal path; the backup is the rollback. Take a pre-delete backup/export if desired. Delete the three seeded accounts by role/email from `prisma/seed.ts` inside a transaction, after inspecting dependent demo rows (favorites, messages, appointments) if any exist.

```sql
BEGIN;
SELECT id, email, role FROM "User"
WHERE email IN ('<demo-admin-email>', '<demo-agent-email>', '<demo-user-email>');
-- Expect 3 seeded demo accounts only.

DELETE FROM "User"
WHERE email IN ('<demo-admin-email>', '<demo-agent-email>', '<demo-user-email>');
-- Expect DELETE 3.

COMMIT;
```

Cascade note: deleting demo users cascades only their own favorites, messages, appointments, and accounts/sessions. Their properties must already be transferred (Step 4), otherwise the cascade would delete listings.

### Step 6 — Rotate `AUTH_SECRET`

1. Generate a new secret locally with a cryptographically secure tool, for example: `openssl rand -base64 32`. Do not paste it into chat, logs, Git, or reports.
2. In Vercel Dashboard → project `zkr-estate` → Settings → Environment Variables → **Production** → `AUTH_SECRET` → Edit → replace with the new value → Save.
3. Redeploy the current approved production commit from the Vercel dashboard (Deployments → latest production → Redeploy). This applies the new secret to the production runtime.
4. All existing JWT sessions become invalid. Legitimate users must sign in again.

### Step 7 — Post-remediation verification (owner-approved, read-only where possible)

1. Confirm the production deployment commit SHA equals the approved commit.
2. Try each demo role (ADMIN, AGENT, USER) at `/login`: all three must fail.
3. Sign in as the real ADMIN and AGENT: both must work and have the correct pages/permissions.
4. Confirm `https://zkr-estate.vercel.app/api/properties` returns 9 listings, all owned by the real agent, and detail pages render images/prices intact.
5. Confirm the old demo session cookie (if one was saved before rotation) is rejected: `/api/auth/session` returns `null` and `/admin` redirects to `/login`.
6. Confirm `/api/health` returns `{"status":"ok"}`, no console errors on home/properties/detail/login, and no unexpected account count changes.
7. Record the result.

## 7. Remaining limitations and owner actions

- **Owner action required before release:** Steps 1–7 above. Until then production still has active demo accounts and should not be treated as secure.
- **Owner-controlled credentials:** real ADMIN/AGENT emails and strong passwords, database access, Vercel environment-variable access and redeploy access are not available to this workspace and must not be guessed.
- **CSP:** stays report-only; enforcing requires nonce/hash work and removing eval-based form validation. Documented, not expanded here.
- **Password reset / MFA / email verification:** not implemented; existing limitation. Registration enforces a minimum password length of 6 characters (pre-existing).
- **Session revocation for deleted users:** relies on 24-hour JWT expiry and `AUTH_SECRET` rotation; no per-user token version exists. Admin role changes reach existing sessions within about 30 seconds, but revoked/deleted accounts are not cut off immediately without secret rotation.
- **Demo credentials in Git history:** pre-existing local dev credentials remain in history and docs/tests; they are local-only once production accounts are removed and the guard blocks seeding. History was not rewritten.
- **Preview deployments:** Vercel preview URLs are auth-protected; not inspected directly. CI preview checks are green when GitHub checks pass.
- **Browser coverage:** Chromium only; Firefox/WebKit/real devices untested.
