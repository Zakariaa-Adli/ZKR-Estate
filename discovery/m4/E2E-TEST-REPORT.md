# M4 — E2E Test Report

Date: 2026-12-24
Environment: disposable PostgreSQL 16.16 on `127.0.0.1:55432`, production
build on `http://127.0.0.1:3000`, env exported from ignored `.env`.

## 1. Suites and results

| Suite | Command | Result |
| --- | --- | --- |
| Unit tests | `npm test` | 3 files, **25/25 passed** (authorization 8, rate-limit 6, validations 11) |
| Existing E2E | `npm run test:e2e` (`e2e/m0.e2e.test.ts`) | **25/25 passed**, 8748 ms |
| New M4 E2E | `npm run test:e2e -- e2e/m4.e2e.test.ts` | **10/10 passed**, 2215 ms |
| Combined E2E | `set -a; source .env; set +a; npm run test:e2e` | 2 files, **35/35 passed** |
| Baseline before M4 additions | same combined command on base branch/build | 1 file, 25/25 passed (8128 ms) |

Every suite was run against the live server and a real PostgreSQL database.
No test was skipped, no assertion was removed or relaxed, and no external
network service is used.

## 2. New coverage in `e2e/m4.e2e.test.ts`

Describe blocks and 10 tests:

**M4 public journeys**

1. Homepage renders real featured listings and city counts from the database.
2. Public search filters by city, status, keyword, bedrooms and price, including
   safe clamping and inverted-range swap.
3. Property detail renders price, facts and agent; unknown IDs return 404.

**M4 authentication and sessions**

4. Registers a USER, rejects duplicates (including case-insensitive), rejects
   role elevation and logs the new user in.
5. Rejects wrong passwords and expired session tokens (expired JWE built with
   `encode` from `next-auth/jwt`, `maxAge: -60`).
6. Blocks USER and AGENT from admin pages (`307` redirect) and admin APIs
   (`401` anonymous, `403` wrong role).

**M4 agent, admin and data journeys**

7. Delivers messages to the agent and keeps conversations isolated between
   participants.
8. Validates admin settings (`400` on invalid email), persists changes, and
   restores the baseline settings snapshot in `finally`.
9. Handles invalid IDs safely and returns only safe profile fields; invalid
   avatar URL is rejected (`400`).
10. Protects seeded agent data while allowing admin-only user listing; direct
    non-owner property/profile mutations are refused (`401`/`403`).

## 3. Test data and cleanup

- Each run uses a unique `RUN_ID`; all created emails contain it.
- `e2e/m4.e2e.test.ts` registers one user, creates messages via the API and
  removes its rows in `afterAll`.
- `e2e/m0.e2e.test.ts` previously left its users, properties, messages,
  appointments, favorites and limiter rows behind. For M4, an `afterAll` block
  was added that removes only rows containing the run `RUN_ID` and clears the
  rate-limit table (the suite already resets limiter counters in `beforeAll`).
  Seed accounts and properties are explicitly preserved.
- After the combined 35-test run (with visual-QA fixtures still present):
  `users 3`, `extraUsers 0`, `properties 9`, `messages 3`, `appointments 3`,
  `favorites 3`, `rateLimits 0`. The fixtures were not deleted by the suites.
- After visual QA the fixtures were removed and the DB was reset to seed-only:
  3 users, 9 properties, 0 favorites/messages/appointments/rate-limits.

## 4. Issues met while writing the M4 suite

- Initial assertion looked for spaces in the formatted price; `Intl.NumberFormat`
  with locale `fr-MA` renders `3.200.000 MAD` (dots, NBSP before MAD). The
  assertion now accepts the real `fr-MA` separators (`[.\s\u00A0\u202F]`), and
  the database/browser renders the same value.
- The first run failed only that assertion (9 passed, 1 failed); after the fix
  all 10 M4 tests passed, and two later full runs also passed.
- Server logs during the E2E run contain only the expected Auth.js
  `CredentialsSignin` / `JWTSessionError` entries from the deliberate
  wrong-password and expired-token tests; no unexpected runtime errors.

## 5. Coverage limits

- These suites exercise HTTP/API behaviour, not browser clicks; browser
  journeys, modals, focus, responsive layout and dark/RTL checks were verified
  manually and are documented in `VISUAL-QA-REPORT.md` and
  `ACCESSIBILITY-PERFORMANCE.md`.
- Rate limiting is tested for auth/register/message/appointment creation in the
  existing suite; appointment PATCH, favorites and read endpoints do not have
  limiter coverage because no limiter is implemented there (see
  `SECURITY-REVIEW.md`).
- No test exercises real email delivery, password reset or role-change APIs
  because those features do not exist in this codebase.
